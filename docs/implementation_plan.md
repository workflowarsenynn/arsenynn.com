# Implementation Plan
LastUpdated: 2027-01-02 21:05 MSK

## Todoist Sync
- Sync: manual
- Project: arsenynn.com
- ProjectKey: arsenynn-com
- StatusTask: task:6hvH5GRVH9X75cCX
- Mode: router+subtasks+comments
- Language: headings=en, content=ru
- RouterSummary: @arsenynn Website: минималистичный mobile-first авторский индекс семи проектов на arsenynn.com.
- ChecklistSource: Next
- SubtaskMaterialization: explicit-boundaries
- SubtaskBoundaryMarker: TODOIST:SUBTASK
- StatusCommentSource: Status
- LastUpdated: 2026-11-08
- ProjectPath: /Users/arsey/Documents/arsenynn.com
- ObsidianProjectPath: N/A
- PathRegistry: N/A
- PlanHook:
- CanvasHook:
- WorkspaceHook:

## GitHub Recovery
- Repository: workflowarsenynn/arsenynn.com
- Remote: origin
- Mode: direct
- Visibility: public
- PushPolicy: auto-safe

## Status
- Stage: Build (первый мир: annFlow на сайте, индекс в проде на https://arsenynn.com, последняя фаза 50)
- Направление задано `docs/Advisory/deep_research_and_implementation_direction.md`: оставить Astro и статику, развивать фазами, каждая фаза отдельным деплоем с точкой отката.
- Сейчас на проде: hero с портретом, индекс из семи проектов по центру, главы @arsenynn играют на сайте со склада `workflowarsenynn/arsenynn-media`, работы workflow в таком же блоке, подкаст 2.5 в плеере YouTube, RU и /en/, только тёмная тема. Новая стадия: весь канал annFlow на сайте, 7 серий. В annFlow на главной и в `/annflow/` над проектами идёт лента «Последние посты» (6 свежих заметок), «Все →» ведёт в архив `/annflow/posts/` (57 заметок по дате, RU/EN). Список проектов annFlow на главной — узкие текстовые колонки без карточек и кадров (`contentsVariant: text`, до `13rem`), визуально отделённые от ленты последних постов; остальные проекты не менялись.
- Travel Log: на проде вступление и материалы «Каталонии» — «Между автономией и суверенитетом» и «География представлений» (30.12.2026, два видео и фото); в карточке проекта на главной есть Telegram, About и лента серий. Публичное оглавление показывает только серии с вышедшими публикациями: будущие темы держатся в секрете до первой публикации.
- «Бессмысленность и скоротечность»: на сайте 214 случайных постов (все записи `channel: "bessmislennost"` из `ann_bot_2.0/database/content.json`, без дублей); новые досинхронизирует LaunchAgent `com.arsenynn.bessmislennost-sync` через `scripts/telegram/sync-bessmislennost.mjs --auto`.
- Быстрая навигация по восьми разделам главной: на desktop одна строка в существующей шапке слева от языка и контактов, ниже `72rem` — кнопка «проекты ▾» / «projects ▾» с меню поверх страницы; высота шапки прежняя (56 px), плавная прокрутка с `prefers-reduced-motion`, RU/EN, клавиатура и закрытие по Escape/вне меню/выбору.
- PARTS: согласован новый короткий текст, согласована фоновая тёмно-красная нить справа от композиции `#arsenynn`, вне текста; RU/EN, изменения в отдельной ветке для ревью.
- Передача проекта и рабочий цикл: `docs/handoff.md`.

## Rollback
- Точки отката: ветки `rollback/phase-N` на GitHub, каждая указывает на прод до начала фазы N+1.
- `rollback/phase-0`: прод до advisory (c67cab3).
- `rollback/phase-1`: прод после Phase 1, до Phase 1.1 (8256bd0).
- `rollback/phase-1-1`: прод после Phase 1.1, до Phase 2 (5086a8c).
- `rollback/phase-2`: прод после Phase 2, до Phase 3 (0eb5957).
- `rollback/phase-3`: прод со светлой темой (769b072), отменён владельцем.
- `rollback/phase-3r`: прод после отката к тёмной теме, до Phase 4 (7214de9).
- `rollback/phase-4`: прод после Phase 4, до Phase 5 (7919e86).
- `rollback/phase-5`: прод после Phase 5, до Phase 6 (c2f8ba2).
- `rollback/phase-6`: прод после Phase 6, до Phase 7 (24a7b08).
- `rollback/phase-7`: прод после Phase 7, до Phase 8 (9363dd8).
- `rollback/phase-8`: прод после Phase 8, до Phase 9 (46887f4).
- `rollback/phase-9`: прод после Phase 9, до Phase 10 (839ae2b), автосортировка по свежести.
- `rollback/phase-10`: порядок владельца, NN ещё у «Бессмысленности» (715dac1).
- `rollback/phase-11`: NN у @arsenynn, до портрета в hero (651388f).
- `rollback/phase-12`: портрет-логотип в hero и превью (5f8dfcc).
- `rollback/phase-13`, `-14`, `-15`: hero как титульный кадр, меньше портрет, новая строка (18385a3, 885ab43, 5a08c16).
- `rollback/phase-16`, `-17`: оглавление annFlow, главы частей @arsenynn (39f7e4a, 923f146).
- `rollback/phase-18`, `-19`: слоган и равные по весу знаки, превью ссылки (e76b100, 9ebd78e).
- `rollback/phase-20`, `-21`: кадры глав, логотип «Бессмысленности» (0149597, b550e15).
- `rollback/phase-22`: проекты workflow и обложки annFlow, включая PR 27 и 28 (1106327).
- `rollback/phase-23`: индекс по центру на desktop (b30c701).
- `rollback/phase-24`: вступления, favicon NN, знак ann, новые тексты (194becf).
- `rollback/phase-25`: ленивые кадры панелей, `titleEn`, синхронизация документации (89f2de6).
- `rollback/phase-26`: плеер глав @arsenynn, новый слоган, favicon NN (e21a7e0).
- `rollback/phase-27`: плеер у workflow, хиты красным, номер и время разведены (e7bd0a0).
- `rollback/phase-28`: мир annFlow, весь канал на сайте (0a7d9ef).
- `rollback/phase-29`: видео постов 89, 100 и 108 в заметках annFlow (fc9c7e0).
- `rollback/phase-30`: Node 22.23.4 закреплена в деплое и тестах (ca891a1).
- `rollback/phase-31`: лента проектов annFlow, посты под оглавлением, все видео на сайте (4bc7a4c).
- `rollback/phase-32`: ленты у @arsenynn и workflow, кадры 800 px (962b930).
- `rollback/phase-33`: случайные посты «Бессмысленности» на главной (e7fa4d7).
- `rollback/phase-34`: кнопка звука на кадре случайных постов (e24f3b6).
- `rollback/phase-35`: случайные посты без обрезки в Safari (3c9bfbc).
- `rollback/phase-36`: свайп по случайным постам (1235d4e).
- `rollback/phase-37`: стрелки на кадре для мыши (40afe31).
- `rollback/phase-38`: главы @arsenynn играют на сайте (2d07b70).
- `rollback/phase-39`: весь экран, Reflection 5 years, работы workflow на сайте (c9425b8).
- `rollback/phase-40`: управление плеером в ряд под кадром, свайп на постах с аудио (cfd1cb1).
- `rollback/phase-41`: окно радио и кнопка «Слушать эфир» (98febfa).
- `rollback/phase-42`: на сайте звучит что-то одно, кнопка VPN выключена (487084a).
- `rollback/phase-43`: кнопка пробного VPN включена (4ae7e31).
- `rollback/phase-44`: контакт, одно оглавление annFlow, английская главная (3222bd6).
- `rollback/phase-45`: мир annFlow на английском (af7330b).
- `rollback/phase-46`: контакты, порядок глав, номера частей, метрики за флагом (82f2596).
- `rollback/phase-47`: счётчик Umami на stats.arsenynn.com без баннера, код Яндекса убран (95127b6).
- `rollback/phase-48`: волна у кнопки радио, «Website» вместо «Слушать эфир», портрет без прямоугольника на любом мониторе (73b95d0).
- `rollback/phase-49`: выбранная глава играет дальше по порядку лент (7dfda9b).
- `rollback/phase-50`: почта проекта внизу About у workflow@arsenynn, annFlow и Party Protocol (afdb561).
- `rollback/phase-53`: прод перед автосинхронизацией «Бессмысленности» (1aa53d5).
- Откат: PR из revert-коммита фазы в `main` или `git revert <merge-commit>`; GitHub Actions пересоберёт сайт за 1–2 минуты.

## Done
- [x] Фундамент: MVP на Astro (About, SEO, OG, 404, QA 320–1440 px), дизайн v2 (Source Serif 4 + Manrope, тексты, логотипы и знаки), публичный репозиторий, Pages, DNS only в Cloudflare, сертификат и Enforce HTTPS (2026-11-04)
- [x] Advisory получен, Phase 0: точка отката, проверка внешних ссылок
- [x] Phase 1–1.1: hero, тексты, ссылки строками 56 px на всю ширину
- [x] Phase 2: Source Serif 4 + Manrope, шкала advisory; Phase 3 (светлая тема) сделана и отменена владельцем
- [x] Phase 4–6 + 10: тесты Playwright + axe, workflow Test, Content Collection со схемой, сигнальный огонёк, пересборка каждые 6 часов, порядок проектов
- [x] Phase 7–9: части @arsenynn, портфолио-хаб, английская версия /en/ с hreflang, workflow Telegram activity (ждёт токен)
- [x] Phase 12–22: портрет-логотип хаба, hero и оглавление annFlow, части @arsenynn с главами, знаки по площади, кадры, логотип ann, 11 работ workflow, обложки annFlow
- [x] Phase 23–24: индекс по центру на desktop, вступления, favicon NN, новые тексты, NFC
- [x] Базовые метрики прода (476 → 230 KB), `titleEn`, favicon NN с новым адресом, плеер в `<dialog>` у @arsenynn и workflow, хиты красным, новый слоган
- [x] Мир annFlow: импорт канала в Markdown, страницы серий и заметок, оглавления, файлы
- [x] Travel Log: вступление, серия «Каталония», Telegram, About и оглавление только опубликованных серий
- [x] «Бессмысленность и скоротечность»: все 214 постов на сайте и автосинхронизация из `content.json` через LaunchAgent
- [x] Быстрая навигация по проектам в существующей шапке: desktop-строка, компактное меню «проекты ▾» на узких экранах, RU/EN, плавная прокрутка и активный раздел
- [x] annFlow: лента «Последние посты» на главной и в `/annflow/`, архив `/annflow/posts/`, компактный список проектов без кадров на главной (RU/EN, тесты)

## In Progress
- PARTS: владелец согласовал вторую итерацию с финальными поправками (правее, лёгкая диагональ, меньшая яркость) и разрешил деплой. QA/публикация через GitHub CI (локальный Chromium ограничен sandbox).
- Social Preview: согласованный RU-текст и EN-перевод, оригинальные SVG и портрет (525 → 345 px), генерация PNG при сборке. Ожидается проверка CI, деплоя и Telegram.

## Next
<!-- Canonical planning checklist. Plain items DO NOT auto-create Todoist subtasks. Todoist child boundaries require explicit owner/canonical-plan approval under One Plan = One Subtask. -->
- [ ] Владелец: продлить домен `arsenynn.quest` до 2026-11-15 (Porkbun), на нём Listen и Website Party Protocol
- [ ] Владелец: прислать видео или анимацию радио для Without Streaming, блок не увеличивать
- [ ] Владелец: создать бота в @BotFather, добавить админом в @without_streaming и @bessmislennost, сохранить токен в секрет `TELEGRAM_BOT_TOKEN`
- [ ] Владелец: проверить переводы EN, сделанные агентом
- [ ] Владелец: решить судьбу ветки `docs/sync-live-status`
- [ ] Проверить на iPhone и из РФ-сети, включая плеер глав и автозапуск
- [ ] Если главы из РФ грузятся медленно: перенести на VK Видео
- [ ] Владелец: проверить скорость видео на телефоне без VPN
- [ ] Владелец: создать почту `arsenynn@arsenynn.com`, адрес уже показан на сайте
- [ ] Владелец: создать `workflow@arsenynn.com`, `annflow@arsenynn.com`, `support@partyproto.com` по `docs/email_setup.md`, адреса уже на сайте с 2026-11-08 (фаза 50)
- [ ] Владелец: проверить переводы annFlow, сделанные агентом
- [ ] Записать установку Umami в документацию Without Streaming (runbook хоста радио)
- [ ] Пополнять Travel Log по мере выхода материалов: новая серия появляется в оглавлении только после первой публикации на сайте

## Risks
- Автосинхронизация «Бессмысленности» зависит от Mac Studio, авторизованной Telethon-сессии ann_bot и пути к `content.json`: при истёкшей сессии или переносе папок новые посты не придут, пока не перезапустят `install-bessmislennost-sync.sh`; ошибки пишутся в `~/Library/Logs/arsenynn-bessmislennost-sync.err.log`.
- Каждый новый видео-пост «Бессмысленности» увеличивает вес сайта и время GitHub Pages deploy; при приближении к лимиту медиа нужно переносить на внешний склад/R2.
- Оглавления Travel Log собираются только из опубликованных на сайте материалов: новые серии и темы не анонсируются до выхода первой публикации. Автоматическая передача постов из Telegram требует отдельной интеграции.
- Генерация OG требует Chromium Playwright; тестовый и deploy workflow устанавливают его. После публикации Telegram может удерживать старую карточку до обновления через @WebpageBot.
- Домен `arsenynn.quest` истекает 2026-11-15 (whois 2026-11-04, продления ещё нет): без него перестанут работать Listen и Website Party Protocol.
- Огоньки зависят от публичной ленты t.me/s/: если Telegram не ответит при сборке, проект временно опустится в «тишину» до следующей пересборки.
- Telegram отдаёт урезанные страницы при частых запросах: проверку ссылок повторять несколько раз. Код 200 от t.me не доказывает, что пост существует.
- Ветка `docs/sync-live-status` с локального Mac не смержена и отстаёт от `main` на 66 коммитов: её правки документации конфликтуют с текущими.
- Проверка доступности ссылок выполнялась не из РФ-сети.
- Плеер глав зависит от YouTube, в РФ он работает с перебоями. Запасной путь: ссылка на Telegram под кадром.

## Todoist Intake
- 2027-01-02: local gate `todoist_token_missing`; read-only MCP fallback — у `task:6hvH5GRVH9X75cCX` нет активных подзадач; изменения в Todoist не внесены.
<!-- External Todoist active subtasks/descriptions that require review before becoming implementation work. -->
- 2026-12-30: локальный gate вернул `todoist_token_missing`; read-only fallback не подтвердил новые требования — intake частичный (warning), Todoist не изменялся.
<!-- Empty unless Todoist intake found new unresolved inputs or intake could not be completed. -->
- 2026-12-28: read-only `mcp_connector_fallback`, локальный gate без токена. Статус найден, активных подзадач нет.
- 2026-11-25: read-only MCP fallback, подзадач у `task:6hvH5GRVH9X75cCX` нет. Локальный gate недоступен в cloud-сессии. Todoist не изменён.
- 2026-11-04: intake через `td` CLI (путь `mcp_connector_fallback` не понадобился, local gate без токена). Подзадач у `task:6hvH5GRVH9X75cCX` нет, новых вводных нет. Статус в Todoist не менялся: запись только по запросу владельца.

---

## Problem
У @arsenynn семь разных проектов и нет одной точки входа. Человек с телефона должен за несколько секунд понять, что это за индекс, и одним нажатием перейти в нужное место.

## Goals
- Одна быстрая страница, удобная на iPhone, все ссылки доступны без раскрытия About.
- Контент и ссылки редактируются отдельно от вёрстки.
- Дизайн легко менять: первая версия намеренно provisional.
- Готовность добавлять страницы проектов по одной, без строительства их заранее.

## Non-goals
- Полный список в `docs/brief.md` раздел 50: CMS, база, поиск, встроенный плеер, Telegram-лента, аналитика, PWA.

## Architecture
См. `docs/architecture.md`. Деплой: `docs/deploy.md`. Работа в cloud: `docs/cloud_workflow.md`.

## Milestones
Порядок задан ТЗ: UX → hierarchy → typography → spacing → responsive → content → visual personality.

Критерии приёмки первой версии: `docs/brief.md` раздел 49.
