// Быстрая навигация: раскрывающееся меню на узких экранах и подсветка текущего раздела.
const nav = document.querySelector<HTMLElement>('[data-site-nav]');
const toggle = nav?.querySelector<HTMLButtonElement>('[data-nav-toggle]');
const links = nav ? [...nav.querySelectorAll<HTMLAnchorElement>('[data-nav-link]')] : [];
const desktop = window.matchMedia('(min-width: 72rem)');

function setNavOpen(open: boolean) {
  if (!nav || !toggle) return;
  nav.toggleAttribute('data-open', open);
  toggle.setAttribute('aria-expanded', String(open));
}

if (nav && toggle) {
  toggle.addEventListener('click', () => {
    setNavOpen(!nav.hasAttribute('data-open'));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.hasAttribute('data-open')) {
      setNavOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener('pointerdown', (event) => {
    if (nav.hasAttribute('data-open') && !nav.contains(event.target as Node)) setNavOpen(false);
  });

  links.forEach((link) => link.addEventListener('click', () => setNavOpen(false)));
  desktop.addEventListener('change', () => {
    if (desktop.matches) setNavOpen(false);
  });
}

// Подсветка раздела, который сейчас вверху экрана. Секции берём в порядке документа.
const sections = [...document.querySelectorAll<HTMLElement>('article.project[id], #work')];
const linkById = new Map(links.map((link) => [link.dataset.navLink ?? '', link]));
let ticking = false;

function setCurrent(id?: string) {
  linkById.forEach((link, key) => {
    if (key === id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

function updateCurrent() {
  ticking = false;
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  let current: string | undefined;
  if (atBottom) {
    current = sections.at(-1)?.id;
  } else {
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= 96) current = section.id;
      else break;
    }
  }
  setCurrent(current && linkById.has(current) ? current : undefined);
}

function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(updateCurrent);
}

if (sections.length) {
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('hashchange', onScroll);
  updateCurrent();
}
