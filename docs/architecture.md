# Architecture
LastUpdated: 2027-01-02 21:05 MSK

Статус: MVP реализован по этой архитектуре. Требования и их причины находятся в `docs/brief.md`, здесь только технические решения.

## Stack

- Astro со статической сборкой: компоненты на сервере сборки, в браузер уходит только HTML, CSS и один маленький скрипт. Причины выбора в `docs/decisions_log.md`.
- TypeScript для данных, чтобы опечатка в проекте или ссылке ломала сборку, а не страницу.
- Обычный CSS с design tokens. Без Tailwind, без UI-библиотек, без icon packs: стрелка `↗` это текст.
- Шрифты (advisory phase 2): Source Serif 4 Variable для заголовков, hero-строки и литературного текста, Manrope Variable для интерфейса и текста. Оба OFL-1.1, с кириллицей, self-hosted через `@fontsource-variable/*`, только ось wght (без opsz): около 126 KB woff2 на первый просмотр с кириллицей и латиницей.
- Node.js 22.23.4 или новее: этого требует Astro. Деплой и тесты берут версию из `.node-version`.

## Repository structure

Названия можно менять, принцип разделения нет.

```text
assets/logos/            исходники логотипов от владельца
docs/                    документация проекта
public/                  favicon, OG image, apple-touch-icon, CNAME
scripts/render-images.mjs  генерация OG image и иконки через Playwright
scripts/trace-logo.py    векторизация одноцветного логотипа в SVG
scripts/build-preview.sh копия dist/ для превью-артефакта
public/logos/            веб-версии логотипов
.github/workflows/deploy.yml  сборка и публикация на Pages
src/
  content.config.ts      схема коллекции projects (zod)
  content/projects.yaml  все проекты, тексты и внешние ссылки
  data/types.ts          типы, выведенные из схемы
  data/projects.ts       getProjects(): коллекция, отсортированная по order
  data/site.ts           заголовок сайта, hero, header, блок Work, footer, SEO
  components/            SiteHeader, Hero, ProjectList, ProjectSection,
                         ProjectActions, ProjectDetails, ActionLink,
                         Collaboration, SiteFooter
  scripts/about.ts       раскрывашки
  scripts/nav.ts         быстрая навигация: меню на узких экранах, активный раздел
  scripts/player.ts      плеер глав
  layouts/Base.astro     head, meta, Open Graph
  pages/index.astro      единственная страница MVP
  pages/404.astro        страница 404 для Pages
  styles/tokens.css      design tokens
  styles/global.css      база и типографика
```

## Content model

Источник контента и URL: Content Collection `projects` (`src/content/projects.yaml`, схема `src/content.config.ts`) и `src/data/site.ts`. Схема проверяет поля, `https://` у ссылок, slug, не больше четырёх абзацев About и подпись у проекта без ссылок. Журнал проверки ссылок и открытые вопросы: `docs/project_registry.md`.

```ts
type ProjectLink = {
  label: string
  url: string
  type: 'telegram' | 'website' | 'portfolio' | 'listen' | 'other'
  primary?: boolean
}

type Project = {
  id: string
  order: number
  slug: string
  title: string
  tags: string[]
  shortDescription: string
  longDescription?: string[]     // абзацы для About, не больше четырёх
  status: 'active' | 'coming-soon' | 'private'
  statusLabel?: string           // подпись вместо ссылок, если URL нет
  links: ProjectLink[]
  logo?: Asset                   // логотип вместо названия
  mark?: Asset                   // знак над названием
  detailPageEnabled: boolean     // в MVP всегда false
}
```

Правила:

- Номер на странице выводится из `order`, а не хранится текстом.
- Проект без публичного URL не получает ссылку-заглушку: `links` пустой, показывается `Coming soon` или ничего.
- `About` не выводится, если `longDescription` пуст.
- Если у проекта есть `mark`, знак выравнивается по площади: высота = `--mark-size` (2.6rem) / √(ширина/высота), поэтому широкая маска и квадратный WW/NN одинакового веса. Фото-знак (`photo: true`, у «Бессмысленности») — чёткий круг 240 px с тонким кольцом, `scale: 1.2`. Знак стоит в строке номера: на телефоне справа от номера, с 48rem под номером в левой колонке. `alt` пустой, название есть текстом.
- Сетка строки проекта: телефон одна колонка (meta, body, actions, details); с 48rem две колонки (8rem номер и знак | контент), индекс центрирован шириной `--index-width` (54rem), ссылки и раскрытые списки на всю ширину текста. Правая колонка действий убрана: в ней списки глав и проектов были узкими и неудобными.
- Если у проекта есть `logo`, вместо текста в `<h2>` выводится `<img>` с `alt` = `title`. Высота задаётся токеном `--logo-height`.
- Hero: портрет `site.hero.portrait` (главный логотип хаба), wordmark из `site.hero.logo` и одна строка `site.hero.line`. Портрет — центрированный титульный кадр: плотный вертикальный кроп 750×900, чёрный поднят до фона #0a0a0a, WebP без потерь. Небольшое лицо по центру (до 42vw / 11rem, на desktop 14rem), wordmark и строка по центру под ним, наложение кадра на wordmark до ~20% высоты, чтобы огонёк в кадре оставался над названием. Края растворяются эллиптической маской. Wordmark (SVG, `fetchpriority=high`), без логотипа выводится текст. Header содержит только ссылку Portfolio, имя не дублируется.
- В названии разрешён перенос перед внутренним `@` (`workflow@arsenynn`), посреди слова названия не рвутся.
- `slug` резервирует будущий маршрут. Страниц проектов в MVP нет.
- Тексты лежат отдельно от разметки, поэтому RU/EN можно добавить позже без переписывания компонентов. Переключателя языка в MVP нет.

## Parts and contents

- У @arsenynn «Часть I» и «Часть II» это ленты глав: вступление (текст части), затем видео строками `кадр 16:9 | номер слева и время справа над названием | ▶`, нажатие открывает плеер, без YouTube-ID остаётся ссылка на Telegram с ↗. Данные: `parts` в `projects.yaml` (label, labelEn, intro, chapters с thumb, youtube ID и accent). Кадры: `public/thumbs/arsenynn-<post>.webp` 288×162, выбраны из кадров YouTube (обложка и автокадры начала/середины/конца) по яркости, контрасту, цвету и резкости, цвет чуть приглушён. Без кадра — заглушка с номером главы. Соответствие постов и видео: `docs/references/youtube-arsenynn-map.txt`.
- Правила: один уровень раскрытия, одна ссылка на строку (вложенные аккордеоны и двойные цели в строке не используются).
- Кнопки частей и «Проекты» белые (`project-actions__toggle`), About серый.

## Intro reading

- Кнопка «Вступление» в заголовке части раскрывает полный текст введения (`introText`, дословно из постов 5 и 28) блоком `.reading`: Source Serif 4, мера 62ch, 18/19 px, line-height 1.62, `text-wrap: pretty`, первая буква красным, внизу «Читать в Telegram». На /en/ текста нет перевода, поэтому строка «Introduction (RU)» ведёт в Telegram (advisory: без смешанного языка).

## annFlow and workflow contents

- У annFlow и workflow@arsenynn лента «Проекты». У workflow — 11 работ канала (кадр, год слева и время справа, название), обложки из альбомов стоп-кадров перед каждым видео, работы открываются в плеере. У annFlow (EN Projects) раскрывает оглавление канала: проект, обложка серии из поста (оформленные заставки канала), подзаголовок, ссылка на первый пост. Поля строки: title, titleEn, meta, duration, note, noteEn, thumb, url, youtube, accent. Данные в `contents` проекта в `projects.yaml` (схема требует https), источник — пост канала «Навигация по проектам канала» и новые серии после него.
- Панель — `.disclosure` в `global.css`, тот же скрипт `about.ts` (data-about-toggle): без JS открыта, с JS свёрнута. Закрытая панель держит `content-visibility: hidden`, иначе lazy-кадры внутри грузятся сразу.
- Оглавление на /en/: `noteEn` и необязательное `titleEn`, имена собственные остаются как есть.
- Мир annFlow: коллекция `annflow` (`src/content/annflow/notes/*.md`), серии в `channel.json`, страницы `src/pages/annflow/`, данные и подсчёты в `src/lib/annflow.ts`, текст заметки в классе `.prose` в `global.css`. На страницах чтения нет клиентского JS, оглавление заметки в `<details>`. Страница серии показывает оглавление и под ним все посты, тело поста общее: `NoteBody.astro`. Ленты на главной: `ProjectStrip.astro` у всех `parts` и `contents`, поле `contentsAll` в `projects.yaml` добавляет ссылку «Все». Кадры в `public/thumbs/` 800×450. `Base.astro` принимает `title`, `description`, `ogTitle`, `ogType`. hreflang есть только у главной.
- Последние посты annFlow: `getPosts()` и `getLatestPosts()` в `src/lib/annflow.ts` собирают заметки всех серий по `publishedAt` (свежие сверху; первые посты серий живут на страницах серий и в ленту не входят), кадр — медиа заметки или обложка серии. Число карточек и путь архива — в `channel.json` (`latest: 6`, `posts: /annflow/posts/`), показ ленты на главной включает `latest: true` в `projects.yaml`. Лента `ProjectStrip` стоит над «Проектами» на главной и в `/annflow/`; «Все →» ведёт на архив `/annflow/posts/` (`PostsPage.astro`, RU/EN), где все заметки идут списком по дате.
- Проекты annFlow на главной: лента `contents-annflow` использует `contentsVariant: text` — узкие текстовые колонки без карточек и кадров (номер, название UI-шрифтом и краткое описание под ним, ширина до `13rem`), визуально отделённые от карточной ленты последних постов. Остальные ленты остаются карточками с кадрами (`variant` по умолчанию `cards`).
- Главы @arsenynn: тот же блок в режиме `film` (по порядку, 16:9), список `src/content/stream/arsenynn.json`, файлы на `workflowarsenynn.github.io/arsenynn-media/`. Карточка с `data-chapter` включает главу в блоке, плеер YouTube остался у workflow и подкаста.
- Английский мир annFlow: маршруты в `src/pages/en/annflow/`, страницы общие в `src/components/annflow/`, тексты в коллекции `annflowEn` (`src/content/annflow/en/`).
- Метрики: `Metrics.astro` и `src/scripts/metrics.ts`, адрес счётчика Umami в `site.metrics`. Блоки шлют событие `site-metric`.
- Контакт: `Contact.astro`, данные в `site.contact`, ведут к нему шапка и блок Work.
- Радио: `RadioFrame.astro`, адрес в поле `radio` проекта, iframe с сайтом эфира получает адрес, когда окно у экрана.
- Работы workflow: тот же блок, список `src/content/stream/workflow.json`. Файлы частью на складе, частью в `public/media/workflow/`: склад заполнен.
- Случайные посты: `PostStream.astro`, `src/scripts/stream.ts`, список `src/content/stream/bessmislennost.json` отдаётся как `/stream/bessmislennost.json`, файлы в `public/media/bis/`. Включается полем `stream` в `projects.yaml`.
- Автосинхронизация случайных постов: `scripts/telegram/sync-bessmislennost.mjs` читает записи с `channel: "bessmislennost"` из `ann_bot_2.0/database/content.json`, добавляет только посты, которых ещё нет в списке по номеру Telegram-поста. Оригиналы медиа скачивает `scripts/telegram/fetch-bessmislennost.py` через Telethon на приватной копии сессии ann_bot (живой бот держит SQLite-сессию открытой), затем ffmpeg/`cwebp` готовят те же форматы: видео до 720×1000, CRF 28, 30 fps, AAC 96k и постер WebP; картинки — WebP до 1080 px; аудио — m4a AAC 96k. Текст очищается от хэштегов и подписи канала, дата берётся из Telegram, при пустой подписи остаётся `title` из `content.json`.
- Запуск по расписанию: LaunchAgent `com.arsenynn.bessmislennost-sync` (`scripts/telegram/install-bessmislennost-sync.sh`) следит за `content.json` (`WatchPaths`) и дополнительно запускается раз в 5 минут. С `--auto` скрипт проверяет ветку `main`, делает `git fetch`, fast-forward только при чистом дереве, коммитит только манифест и новые файлы `public/media/bis/` и пушит в `origin main` без force; при грязном дереве или divergence пропускает запуск. Push запускает обычный deploy. Логи: `~/Library/Logs/arsenynn-bessmislennost-sync.log` и `.err.log`.
- Плеер: `VideoPlayer.astro` и `src/scripts/player.ts`. Строка главы или работы с `youtube` получает `data-video`, скрипт открывает `<dialog>` и создаёт iframe по нажатию. Без JS это ссылка на Telegram. Адреса провайдера в `site.video`.

## Languages

- Astro i18n: `ru` по умолчанию без префикса, `en` на `/en/` (`astro.config.mjs`). Общая разметка в `src/components/HomePage.astro`, страницы `src/pages/index.astro` и `src/pages/en/index.astro`.
- Язык компонента: `Astro.currentLocale`, служебные подписи в `src/lib/i18n.ts`, английские тексты сайта в `site.en`, проектов — в блоке `en` и `labelEn` в `projects.yaml`. Блок `en` обязателен в схеме: смешанного языка на странице быть не должно.
- Каждая страница отдаёт canonical, `hreflang` ru и en и `x-default` на русскую. 404 двуязычная, с `noindex`.
- Переключатель в header: «EN» на русской странице, «RU» на английской, зона 48 px.

## Quick navigation

- В `SiteHeader` слева от переключателя языка и «Контакты» интегрирована быстрая навигация по восьми разделам главной: порядок и подписи RU/EN хранятся в `site.nav` (`src/data/site.ts`), служебные подписи — в `ui[locale]` (`navLabel`, `navToggle`). Подписи в sentence case (первая буква заглавная, как у «Контакты» и «Проекты»), порядок согласован владельцем: Авторствую, VPN, Радио, Автоматизирую, Философствую, Снимаю на заказ, Путешествую, Сотрудничаю; EN: Making art, VPN, Radio, Automating, Philosophizing, Video production, Traveling, Collaborating.
- От `72rem` восемь ссылок идут одной строкой слева, язык и контакты остаются справа; высота шапки не меняется (56 px: 48 px цель + `--space-1` сверху), ссылки не уже 44 px. Ниже `72rem` вместо списка показывается широкая кнопка «Проекты ▾» / «Projects ▾», занимающая свободное место слева; меню раскрывается `position: absolute` под шапкой поверх контента, не сдвигая страницу (максимальная ширина 22rem, при нехватке высоты прокручивается внутри).
- `src/scripts/nav.ts` открывает и закрывает меню (`aria-expanded`, `data-open`), закрывает его по выбору раздела, клику вне меню и Escape с возвратом фокуса на кнопку, а также подсвечивает текущий раздел `aria-current="location"` фирменным красным. Ссылки — обычные якоря `#id`; плавная прокрутка задана CSS `scroll-behavior: smooth` с `scroll-margin-top` у секций и отключается при `prefers-reduced-motion`.

## Living index

- Порядок проектов на главной задаёт владелец полем `order` (2026-11-01: Party Protocol, annFlow, Without Streaming, @arsenynn, workflow, Бессмысленность, Travel Log), затем блок Work. Свежесть влияет только на огонёк, не на порядок.
- Свежесть: дата последнего поста публичного канала (`feed` в `projects.yaml`, страница `t.me/s/<канал>`, только `<time datetime>`), иначе ручная `updatedAt`. Код: `src/lib/activity.ts`, 3 попытки по 8 с при сборке.
- Сигнальный огонёк у номера: залитая точка — до 7 дней, кольцо — до 45 дней, пусто — тишина. Без анимации. Дата текстом только для экранных дикторов и в `title`.
- `deploy.yml` пересобирает сайт по расписанию каждые 6 часов (`17 */6 * * *`).
- Для чатов без публичной ленты (группа «Бессмысленность», канал Without Streaming) даты даёт бот: `.github/workflows/telegram-activity.yml` раз в час вызывает `scripts/telegram/activity.mjs` (getUpdates), пишет только дату в `src/content/activity.json`, коммитит и запускает `deploy.yml`. Без секрета `TELEGRAM_BOT_TOKEN` ничего не делает.

## About accordion

- Кнопка `About +` / `About −` с `aria-expanded` и `aria-controls`, клавиатура работает за счёт нативной кнопки.
- Анимация через `grid-template-rows` и `opacity`, 150–250 ms. При `prefers-reduced-motion` переход отключается.
- Один общий скрипт на страницу, без фреймворка, без `client:*` директив Astro.
- Без JavaScript текст About виден сразу. Inline-скрипт в `<head>` ставит `html.js`, и CSS сворачивает панели до первой отрисовки, поэтому нет скачка. `about.ts` синхронизирует `aria-expanded` и знак `+`/`−`, класс `about-ready` включает анимацию только после загрузки. Основные ссылки от скрипта не зависят.
- Раскрытие одной секции не закрывает другие.

## Styling

- Токены только для того, что реально будем менять: цвет фона, текста, muted, accent и line, шкала отступов, два шрифта, ширина контента. Ориентир: не больше 20 токенов.
- Сначала стили для 390 px, расширение только через `min-width`.
- Размеры текста из `docs/brief.md` раздел 13: body 17–18 px, descriptors не меньше 14 px, заголовок проекта 26–36 px.
- Touch target ссылки и кнопки не меньше 44 px, цель 48 px.
- Высота hero 62 `svh` с запасным значением `vh`, чтобы был виден следующий проект. Отступы учитывают `safe-area-inset-*`.
- Desktop от 48rem: колонка номера 8rem слева, контент справа, ширина текста до 38rem, контейнер до 72rem.
- Ссылки проектов и About: строки на всю ширину колонки (`.action-list`, `ActionLink` variant `row`), высота 56 px (`--tap-row`), название слева, стрелка или `+` справа, тонкие линии между строками, primary красная. На desktop строки стоят в правой колонке 16rem. Ссылка в header текстовая (variant `text`). About текстовая кнопка.
- Сборка инлайнит CSS в HTML (`inlineStylesheets: always`). Внешние запросы: favicon и woff2 Playfair нужного подмножества (кириллица или латиница, около 40–50 KB каждое).

## Hosting

GitHub Pages плюс DNS only запись в Cloudflare. Прокси Cloudflare запрещён: в РФ он обрезает ответы примерно на 16 KB, это уже проверено на Portfolio. Детали и порядок запуска в `docs/deploy.md`.

## Non-goals

Полный список в `docs/brief.md` раздел 50. Главное: никаких CMS, базы, встроенного плеера, Telegram-ленты, аналитики и сторонних трекеров в MVP.
