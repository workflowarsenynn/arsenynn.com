// Syncs posts with channel=bessmislennost from ann_bot content.json into the
// site: downloads original media through Telegram, compresses with ffmpeg and
// updates src/content/stream/bessmislennost.json + public/media/bis/.
// Idempotent: only posts missing from the site list are added.
//
// Usage:
//   node scripts/telegram/sync-bessmislennost.mjs [--dry-run] [--auto] [--limit N]
// --auto checks git main, commits the synced files and pushes origin main.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';

const ROOT = resolve(dirname(new URL(import.meta.url).pathname), '../..');
const CONTENT_PATH = resolve(
  process.env.BESS_CONTENT_JSON || join(process.env.HOME || '', 'Local documents/ann_bot_2.0/database/content.json'),
);
const ENV_FILE = resolve(process.env.ANN_BOT_ENV || join(process.env.HOME || '', 'Local documents/ann_bot_2.0/.env'));
const PYTHON = process.env.BESS_PYTHON || '/Users/arsey/.venvs/ann_bot_2.0_studio/bin/python';
const CWEBP = process.env.CWEBP || 'cwebp';
const MANIFEST_PATH = join(ROOT, 'src/content/stream/bessmislennost.json');
const MEDIA_DIR = join(ROOT, 'public/media/bis');
const MEDIA_URL = '/media/bis';

const args = new Set(process.argv.slice(2));
const dryRun = args.has('--dry-run');
const auto = args.has('--auto');
const limitArg = process.argv.indexOf('--limit');
const limit = limitArg !== -1 ? Number(process.argv[limitArg + 1]) : 0;

const now = () => new Date().toISOString();
const log = (...parts) => console.log(`[${now()}]`, ...parts);

function run(command, commandArgs, options = {}) {
  const result = spawnSync(command, commandArgs, {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    ...options,
  });
  if (result.error) throw result.error;
  return result;
}

function cmdOrThrow(command, commandArgs, options = {}) {
  const result = run(command, commandArgs, options);
  if (result.status !== 0) {
    throw new Error(
      `${command} ${commandArgs.join(' ')} failed (${result.status})\n${result.stderr || result.stdout || ''}`,
    );
  }
  return result.stdout.trim();
}

function git(commandArgs) {
  return run('git', commandArgs);
}

const MONTHS = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
];

function russianDate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  if (!match) throw new Error(`Bad Telegram date: ${iso}`);
  const [, year, month, day] = match;
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}

// Same cleanup as the original one-time import: drop Telegram hashtags and the
// channel signature line; fall back to the bot's title when nothing is left.
function cleanText(raw, fallbackTitle) {
  const lines = (raw || '')
    .normalize('NFC')
    .replace(/<br\s*\/?>/gi, '\n')
    .split(/\r?\n/)
    .map((line) => line.replace(/#\S+/g, '').trim())
    .filter((line) => line && line !== 'Бессмысленность и скоротечность');
  const text = lines.join('\n').trim();
  return text || (fallbackTitle || '').normalize('NFC').trim();
}

function probeSize(file) {
  const out = cmdOrThrow('ffprobe', [
    '-v', 'error',
    '-select_streams', 'v:0',
    '-show_entries', 'stream=width,height',
    '-of', 'csv=p=0',
    file,
  ]);
  const [w, h] = out.split(',').filter(Boolean).map(Number);
  if (!w || !h) throw new Error(`Cannot read dimensions of ${file}`);
  return { w, h };
}

function tempPng() {
  return join(tmpdir(), `bessmislennost-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.png`);
}

function pngToWebp(png, output) {
  try {
    cmdOrThrow(CWEBP, ['-quiet', '-q', '82', '-m', '4', png, '-o', output]);
  } finally {
    rmSync(png, { force: true });
  }
}

function convertImage(input, output) {
  const png = tempPng();
  try {
    cmdOrThrow('ffmpeg', [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-i', input,
      '-vf', "scale='min(1080,iw)':'min(1080,ih)':force_original_aspect_ratio=decrease",
      '-frames:v', '1',
      '-map_metadata', '-1',
      png,
    ]);
  } catch (error) {
    rmSync(png, { force: true });
    throw error;
  }
  pngToWebp(png, output);
  return probeSize(output);
}

function convertVideo(input, output, poster) {
  cmdOrThrow('ffmpeg', [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-i', input,
    '-map', '0:v:0', '-map', '0:a:0?',
    '-vf', "scale='min(720,iw)':'min(1000,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2",
    '-r', '30',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '28', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '96k',
    '-movflags', '+faststart',
    '-map_metadata', '-1',
    '-sn', '-dn',
    output,
  ]);
  const size = probeSize(output);
  const png = tempPng();
  try {
    cmdOrThrow('ffmpeg', [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-i', output,
      '-frames:v', '1',
      '-map_metadata', '-1',
      png,
    ]);
  } catch (error) {
    rmSync(png, { force: true });
    throw error;
  }
  pngToWebp(png, poster);
  return size;
}

function convertAudio(input, output) {
  cmdOrThrow('ffmpeg', [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-i', input,
    '-vn',
    '-c:a', 'aac', '-b:a', '96k',
    '-movflags', '+faststart',
    '-map_metadata', '-1',
    output,
  ]);
}

function readContentPosts() {
  const raw = JSON.parse(readFileSync(CONTENT_PATH, 'utf8'));
  if (!Array.isArray(raw)) throw new Error('content.json is not an array');
  const byPost = new Map();
  for (const item of raw) {
    if (!item || item.channel !== 'bessmislennost') continue;
    const match = /https?:\/\/t\.me\/bessmislennost\/(\d+)/.exec(String(item.link || ''));
    if (!match) {
      log('skip content entry without Telegram link:', item.id || '(no id)', item.link || '(no link)');
      continue;
    }
    const post = Number(match[1]);
    if (!byPost.has(post)) byPost.set(post, item);
  }
  return byPost;
}

function acquireLock() {
  const lockDir = join(tmpdir(), 'arsenynn-bessmislennost-sync.lock');
  try {
    mkdirSync(lockDir);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    try {
      const age = Date.now() - statSync(lockDir).mtimeMs;
      if (age > 2 * 60 * 60 * 1000) {
        rmSync(lockDir, { recursive: true, force: true });
        mkdirSync(lockDir);
      } else {
        return null;
      }
    } catch {
      return null;
    }
  }
  return () => rmSync(lockDir, { recursive: true, force: true });
}

function prepareAuto() {
  const branch = git(['rev-parse', '--abbrev-ref', 'HEAD']);
  if (branch.status !== 0 || branch.stdout.trim() !== 'main') {
    log('auto: skip, current branch is not main');
    return false;
  }
  const fetch = git(['fetch', 'origin', 'main']);
  if (fetch.status !== 0) {
    log('auto: skip, git fetch failed:', (fetch.stderr || '').trim());
    return false;
  }
  const dirty = git(['status', '--porcelain', '--untracked-files=no']);
  if (dirty.status !== 0 || dirty.stdout.trim()) {
    log('auto: skip, working tree has tracked changes');
    return false;
  }
  const counts = cmdOrThrow('git', ['rev-list', '--left-right', '--count', 'HEAD...origin/main']);
  const [ahead, behind] = counts.split(/\s+/).map(Number);
  if (behind > 0 && ahead === 0) {
    const ff = git(['merge', '--ff-only', 'origin/main']);
    if (ff.status !== 0) {
      log('auto: skip, fast-forward failed:', (ff.stderr || '').trim());
      return false;
    }
    log(`auto: fast-forwarded main (${behind} commit(s))`);
  } else if (behind > 0 && ahead > 0) {
    log(`auto: skip, local main diverged (ahead ${ahead}, behind ${behind})`);
    return false;
  }
  return true;
}

function finishAuto(addedPaths, addedPosts) {
  if (addedPosts.length) {
    const paths = [MANIFEST_PATH, ...addedPaths].map((path) => relative(ROOT, resolve(path)));
    const stage = git(['add', '--', ...paths]);
    if (stage.status !== 0) throw new Error(`git add failed: ${stage.stderr}`);
    const message = `content: sync bessmislennost posts (${addedPosts.length})`;
    const commit = git(['commit', '-m', message]);
    if (commit.status !== 0) throw new Error(`git commit failed: ${commit.stderr || commit.stdout}`);
    log(`auto: committed ${message}`);
  }
  const ahead = Number(cmdOrThrow('git', ['rev-list', '--count', 'origin/main..HEAD']));
  if (ahead > 0) {
    const push = git(['push', 'origin', 'main']);
    if (push.status !== 0) {
      throw new Error(`git push failed: ${(push.stderr || push.stdout || '').trim()}`);
    }
    log(`auto: pushed ${ahead} commit(s) to origin/main`);
  } else {
    log('auto: nothing to push');
  }
}

async function main() {
  const unlock = acquireLock();
  if (!unlock) {
    log('skip: another sync is already running');
    return;
  }
  try {
    let autoOk = false;
    if (auto) {
      autoOk = prepareAuto();
      if (!autoOk) return;
    }

    const contentPosts = readContentPosts();
    const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
    const existing = new Set(manifest.map((post) => Number(post.post)));
    let missingPosts = [...contentPosts.keys()].filter((post) => !existing.has(post)).sort((a, b) => a - b);
    if (limit > 0) missingPosts = missingPosts.slice(0, limit);
    log(`content posts: ${contentPosts.size}, site posts: ${existing.size}, missing: ${missingPosts.length}`);
    if (!missingPosts.length) {
      if (auto) finishAuto([], []);
      return;
    }
    if (dryRun) {
      log('dry-run, missing post ids:', missingPosts.join(', '));
      return;
    }

    const workDir = mkdtempSync(join(tmpdir(), 'bessmislennost-sync-'));
    let addedPaths = [];
    let addedPosts = [];
    try {
      log('fetching from Telegram:', missingPosts.join(', '));
      const fetched = run(PYTHON, [
        join(ROOT, 'scripts/telegram/fetch-bessmislennost.py'),
        '--env-file', ENV_FILE,
        '--out-dir', workDir,
        '--ids', missingPosts.join(','),
      ], { stdio: 'inherit' });
      if (fetched.status !== 0) throw new Error('Telegram fetch failed');

      const meta = JSON.parse(readFileSync(join(workDir, 'meta.json'), 'utf8'));
      const metaByPost = new Map(meta.map((item) => [Number(item.post), item]));
      mkdirSync(MEDIA_DIR, { recursive: true });

      for (const post of missingPosts) {
        const item = metaByPost.get(post);
        const content = contentPosts.get(post);
        if (!item || item.error) {
          log(`skip ${post}: ${item?.error || 'no Telegram metadata'}`);
          continue;
        }
        if (!item.file && item.kind !== 'text') {
          log(`skip ${post}: no downloaded media`);
          continue;
        }
        const text = cleanText(item.text, content.title);
        const date = russianDate(item.date);
        const webpPath = join(MEDIA_DIR, `${post}.webp`);
        const mp4Path = join(MEDIA_DIR, `${post}.mp4`);
        const m4aPath = join(MEDIA_DIR, `${post}.m4a`);
        let media = {};

        if (item.kind === 'image') {
          const { w, h } = convertImage(item.file, webpPath);
          media = { src: `${MEDIA_URL}/${post}.webp`, w, h };
          addedPaths.push(webpPath);
        } else if (item.kind === 'video') {
          const { w, h } = convertVideo(item.file, mp4Path, webpPath);
          media = { src: `${MEDIA_URL}/${post}.mp4`, poster: `${MEDIA_URL}/${post}.webp`, w, h };
          addedPaths.push(mp4Path, webpPath);
        } else if (item.kind === 'audio') {
          convertAudio(item.file, m4aPath);
          media = { src: `${MEDIA_URL}/${post}.m4a` };
          addedPaths.push(m4aPath);
        } else if (item.kind === 'text') {
          // text-only post: no media files
        } else {
          throw new Error(`Unsupported media kind for post ${post}: ${item.kind}`);
        }
        const entry = { post, text, date, kind: item.kind, ...media };
        manifest.push(entry);
        addedPosts.push(post);
        log(`added ${post}: ${entry.kind} "${text.split('\n')[0].slice(0, 60)}"`);
      }

      manifest.sort((a, b) => Number(b.post) - Number(a.post));
      if (addedPosts.length) {
        // De-duplicate defensively if the manifest was edited concurrently.
        const byPost = new Map();
        for (const post of manifest) if (!byPost.has(Number(post.post))) byPost.set(Number(post.post), post);
        const unique = [...byPost.values()].sort((a, b) => Number(b.post) - Number(a.post));
        writeFileSync(MANIFEST_PATH, JSON.stringify(unique, null, 1) + '\n', 'utf8');
        log(`written ${addedPosts.length} post(s); manifest now ${unique.length} posts`);
      } else {
        log('no posts added');
      }

      if (auto && addedPosts.length) finishAuto(addedPaths, addedPosts);
      else if (auto) finishAuto([], []);
    } finally {
      rmSync(workDir, { recursive: true, force: true });
    }
  } finally {
    unlock();
  }
}

main().catch((error) => {
  console.error(`[${now()}] ERROR:`, error?.stack || error);
  process.exitCode = 1;
});
