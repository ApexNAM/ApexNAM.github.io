document.querySelectorAll('[data-post-browser]').forEach(browser => {
  const buttons = browser.querySelectorAll('[data-view]');
  const collection = browser.querySelector('[data-post-collection]');
  const storageKey = browser.dataset.storageKey || 'skago-post-view';
  const apply = view => {
    collection.dataset.layout = view;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === view)));
  };
  let saved;
  try { saved = localStorage.getItem(storageKey); } catch {}
  apply(saved === 'list' || saved === 'gallery' ? saved : (browser.dataset.defaultView || 'gallery'));
  buttons.forEach(button => button.addEventListener('click', () => {
    apply(button.dataset.view);
    try { localStorage.setItem(storageKey, button.dataset.view); } catch {}
  }));
});
// jekyll-paginate는 목록 하나(/post/)만 나눌 수 있어서, 공지사항은 여기서 나눈다. (?page=2)
document.querySelectorAll('[data-page-size]').forEach(collection => {
  const cards = [...collection.children];
  const size = Number(collection.dataset.pageSize);
  const total = Math.ceil(cards.length / size);
  if (!(total > 1)) return;
  const nav = document.createElement('nav');
  nav.className = 'archive-pagination';
  nav.setAttribute('aria-label', '페이지 이동');
  collection.after(nav);
  const href = page => page === 1 ? location.pathname : '?page=' + page;
  const show = () => {
    const wanted = Number(new URLSearchParams(location.search).get('page'));
    const current = Number.isInteger(wanted) ? Math.min(Math.max(wanted, 1), total) : 1;
    cards.forEach((card, i) => { card.hidden = Math.floor(i / size) + 1 !== current; });
    nav.replaceChildren();
    const add = (page, label, rel) => {
      const link = document.createElement('a');
      link.href = href(page);
      link.textContent = label;
      if (rel) link.rel = rel; else link.setAttribute('aria-label', page + '페이지');
      if (!rel && page === current) link.setAttribute('aria-current', 'page');
      nav.append(link);
    };
    if (current > 1) add(current - 1, '← 이전', 'prev');
    for (let page = 1; page <= total; page++) {
      if (page === 1 || page === total || Math.abs(page - current) <= 2) add(page, String(page));
      else if (Math.abs(page - current) === 3) nav.append(Object.assign(document.createElement('span'), { textContent: '…' }));
    }
    if (current < total) add(current + 1, '다음 →', 'next');
  };
  nav.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.pushState(null, '', link.href);
    show();
    nav.querySelector('[aria-current]').focus({ preventScroll: true });
    collection.closest('[data-post-browser]').querySelector('.archive-toolbar').scrollIntoView();
  });
  addEventListener('popstate', show);
  show();
});
document.querySelectorAll('.navBar__menu a').forEach(link => {
  if (location.pathname.startsWith(new URL(link.href).pathname)) link.setAttribute('aria-current', 'page');
  link.addEventListener('pointermove', event => {
    const box = link.getBoundingClientRect();
    link.style.setProperty('--glow-x', (event.clientX - box.left) + 'px');
    link.style.setProperty('--glow-y', (event.clientY - box.top) + 'px');
  });
});

document.querySelectorAll('.navBar__logo a').forEach(logo => {
  logo.addEventListener('pointerdown', () => logo.classList.add('logo-touched'));
  const release = () => logo.classList.remove('logo-touched');
  logo.addEventListener('pointerup', release);
  logo.addEventListener('pointercancel', release);
  logo.addEventListener('pointerleave', release);
});

// The three brand colors stay the same; their emphasis follows Korean local time.
let themeTimer;
const updateTimeTheme = () => {
  clearTimeout(themeTimer);
  const hour = Number(new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Seoul', hour: '2-digit', hourCycle: 'h23'
  }).format(new Date()));
  const theme = hour >= 6 && hour < 12 ? 'morning' : hour >= 12 && hour < 18 ? 'afternoon' : 'night';
  if (document.documentElement.dataset.timeTheme !== theme) {
    document.documentElement.dataset.timeTheme = theme;
    document.dispatchEvent(new CustomEvent('skago-themechange', { detail: theme }));
  }
  if (!document.hidden) themeTimer = setTimeout(updateTimeTheme, 60000 - Date.now() % 60000);
};
document.addEventListener('visibilitychange', updateTimeTheme);
updateTimeTheme();
