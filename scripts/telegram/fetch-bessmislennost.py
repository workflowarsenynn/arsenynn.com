#!/usr/bin/env python3
"""Download original Telegram media and metadata for Bessmyslennost posts.

Run with the ann_bot_2.0 virtualenv (Telethon + python-dotenv):
  python fetch-bessmislennost.py --env-file <ann_bot/.env> --out-dir <dir> --ids 1,2,3

Reads the live Telethon session from the ann_bot environment, but works on a
private copy so it does not fight with the running bot for the SQLite lock.
Writes meta.json (post id, date, text, kind, downloaded file) into --out-dir.
"""
import argparse
import asyncio
import json
import logging
import os
import shutil
import sys
import tempfile
from pathlib import Path

from dotenv import load_dotenv
from telethon import TelegramClient


def resolve_session(raw: str | None, env_dir: Path) -> str:
    s = (raw or "ann_telethon").strip()
    if s.endswith(".session"):
        s = s[:-8]
    if os.path.sep in s or s.startswith("~"):
        return str(Path(s).expanduser())
    candidates = [env_dir / "tg_export" / s, env_dir / s]
    for candidate in candidates:
        if Path(str(candidate) + ".session").exists():
            return str(candidate)
    return str(candidates[0])


def media_kind(message) -> str:
    document = getattr(message, "document", None)
    mime = (getattr(document, "mime_type", "") or "").lower()
    if getattr(message, "photo", None):
        return "image"
    if getattr(message, "video", None) or mime.startswith("video"):
        return "video"
    if getattr(message, "audio", None) or getattr(message, "voice", None) or mime.startswith("audio"):
        return "audio"
    if document and mime.startswith("image"):
        return "image"
    return "text"


async def run(args):
    env_file = Path(args.env_file).expanduser().resolve()
    load_dotenv(env_file)
    api_id_raw = (os.getenv("TG_API_ID") or os.getenv("API_ID") or "").strip()
    api_hash = (os.getenv("TG_API_HASH") or os.getenv("API_HASH") or "").strip()
    if not api_id_raw or not api_hash:
        raise SystemExit("Telegram API_ID/API_HASH missing in env file")
    try:
        api_id = int(api_id_raw.split()[0])
    except ValueError as exc:
        raise SystemExit(f"Bad Telegram API_ID: {api_id_raw!r}") from exc

    session_base = resolve_session(os.getenv("TG_SESSION") or os.getenv("SESSION_NAME"), env_file.parent)
    src_session = Path(session_base + ".session")
    if not src_session.exists():
        raise SystemExit(f"Telethon session not found: {src_session}")

    out_dir = Path(args.out_dir).expanduser().resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    # The running bot keeps the live session open; a private copy connects cleanly.
    temp_root = Path(tempfile.mkdtemp(prefix="bessmislennost-tg-"))
    os.chmod(temp_root, 0o700)
    client = None
    try:
        copied = temp_root / "session"
        shutil.copy2(src_session, Path(str(copied) + ".session"))
        for suffix in ("-journal", "-wal", "-shm"):
            sidecar = Path(str(src_session) + suffix)
            if sidecar.exists():
                shutil.copy2(sidecar, Path(str(copied) + suffix))

        client = TelegramClient(str(copied), api_id, api_hash)
        await client.connect()
        if not await client.is_user_authorized():
            raise SystemExit("Telethon session is not authorized; re-login ann_bot session first")

        ids = [int(x) for x in args.ids.split(",") if x.strip()]
        meta = []
        for start in range(0, len(ids), 50):
            chunk = ids[start : start + 50]
            messages = await client.get_messages(args.channel, ids=chunk)
            if not isinstance(messages, (list, tuple)):
                messages = [messages]
            for post_id, message in zip(chunk, messages):
                if message is None:
                    meta.append({"post": post_id, "error": "message_not_found"})
                    continue
                kind = media_kind(message)
                downloaded = ""
                if kind != "text":
                    path = await client.download_media(message, file=str(out_dir / str(post_id)))
                    if not path:
                        meta.append({"post": post_id, "error": "download_failed"})
                        continue
                    downloaded = str(path)
                meta.append(
                    {
                        "post": post_id,
                        "date": message.date.isoformat() if getattr(message, "date", None) else "",
                        "text": getattr(message, "message", None) or "",
                        "kind": kind,
                        "file": downloaded,
                    }
                )
        (out_dir / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"fetched {len([m for m in meta if 'error' not in m])}/{len(ids)} posts")
    finally:
        if client is not None:
            try:
                await client.disconnect()
            except Exception:
                pass
        shutil.rmtree(temp_root, ignore_errors=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--env-file", required=True, help="Path to ann_bot_2.0 .env")
    parser.add_argument("--out-dir", required=True, help="Directory for downloaded media and meta.json")
    parser.add_argument("--channel", default="bessmislennost", help="Telegram channel/chat username")
    parser.add_argument("--ids", required=True, help="Comma-separated Telegram message ids")
    args = parser.parse_args()
    logging.getLogger("telethon").setLevel(logging.ERROR)
    asyncio.run(run(args))


if __name__ == "__main__":
    main()
