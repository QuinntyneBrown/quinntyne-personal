/* mock.js — tiny runtime for HTML mocks. No framework, no build step.
   - theme: ?theme=light|dark, localStorage, the mock bar toggle, or the `t` key
   - chrome: ?chrome=0 hides the mock bar and notes (used for screenshots)
   - data-state links: elements with [data-set-state] swap data-state on a target
   Everything degrades gracefully when JavaScript is off. */
(function () {
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);

  function readStored(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* private mode */ } }

  function currentTheme() {
    if (root.dataset.theme === 'dark' || root.dataset.theme === 'light') return root.dataset.theme;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function applyTheme(theme, persist) {
    root.dataset.theme = theme;
    if (persist) store('mock-theme', theme);
    document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
      button.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      button.textContent = theme === 'dark' ? '☀ Light' : '☾ Dark';
      button.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    });
  }

  var requested = params.get('theme');
  if (requested === 'light' || requested === 'dark') applyTheme(requested, false);
  else if (readStored('mock-theme')) applyTheme(readStored('mock-theme'), false);
  else applyTheme(currentTheme(), false);

  if (params.get('chrome') === '0') root.dataset.chrome = 'off';

  document.addEventListener('click', function (event) {
    var toggle = event.target.closest('[data-theme-toggle]');
    if (toggle) { applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true); return; }
    var chrome = event.target.closest('[data-chrome-toggle]');
    if (chrome) { root.dataset.chrome = root.dataset.chrome === 'off' ? 'on' : 'off'; return; }
    var setter = event.target.closest('[data-set-state]');
    if (setter) {
      var target = document.querySelector(setter.getAttribute('data-target') || 'body');
      if (target) target.dataset.state = setter.getAttribute('data-set-state');
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.target.matches('input, textarea, select, [contenteditable]')) return;
    if (event.key === 't' && !event.metaKey && !event.ctrlKey && !event.altKey) applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
    if (event.key === 'Escape') {
      var open = document.querySelector('[data-dismiss-on-escape]');
      if (open) open.hidden = true;
    }
  });

  // Carry the current theme across sibling-state links so a review stays consistent.
  document.querySelectorAll('.mock-bar a[href]').forEach(function (link) {
    link.addEventListener('click', function () {
      try {
        var url = new URL(link.href);
        url.searchParams.set('theme', currentTheme());
        if (root.dataset.chrome === 'off') url.searchParams.set('chrome', '0');
        link.href = url.toString();
      } catch (e) { /* relative file URLs in some viewers */ }
    });
  });
})();

/* Local review controls. Product changes are links to static examples. */
(function () {
  const one = selector => document.querySelector(selector);
  const side = one('.q .side');
  if (!side) return;
  const modal = one('.modal');
  const opener = one('[aria-label="Open menu"]');
  const close = one('[data-close]');
  const active = one('.mock-bar [aria-current]');
  if (active) active.parentElement.scrollLeft = active.offsetLeft - active.parentElement.offsetLeft;
  function menu(open) {
    side.classList.toggle('show', open);
    opener.setAttribute('aria-expanded', String(open));
    side.nextElementSibling.inert = open || !!modal;
    (open ? one('[aria-label="Close menu"]') : opener).focus();
  }
  opener.setAttribute('aria-expanded', 'false');
  opener.onclick = () => menu(true);
  one('[aria-label="Close menu"]').onclick = () => menu(false);
  window.matchMedia('(min-width:1024px)').onchange = () => {
    if (side.classList.contains('show')) menu(false);
  };
  document.addEventListener('keydown', e => {
    const panel = modal || (side.classList.contains('show') && side);
    if (!panel && (e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      one('[aria-label="Search"]').click();
    }
    if (!panel) return;
    if (e.key === 'Escape') modal ? close.click() : menu(false);
    if (e.key === 'Tab') {
      const items = Array.from(panel.querySelectorAll('a[href],button:enabled,input:enabled,select:enabled,textarea:enabled')).filter(x => x.offsetWidth);
      const n = items.indexOf(document.activeElement);
      if (n === -1 || (e.shiftKey ? n === 0 : n === items.length - 1)) {
        e.preventDefault();
        items[e.shiftKey ? items.length - 1 : 0].focus();
      }
    }
  });
  document.querySelectorAll('[data-dismiss]').forEach(link => link.onclick = event => {
    event.preventDefault();
    const region = link.closest('.notice');
    link.closest('article').remove();
    if (!region.children.length) {region.remove(); one('[aria-label="Review approvals"]').focus();}
    else region.querySelector('a').focus();
  });
  if (modal) {
    (modal.querySelector('[aria-invalid], input:enabled,textarea:enabled') || close).focus({preventScroll:true});
    const visibility = modal.querySelector('select[aria-label="Repository visibility"]');
    const github = modal.querySelector('input[aria-label="GitHub URL"]');
    if (visibility && github) {
      const syncVisibility = () => {
        github.closest('label').hidden = visibility.value === 'Local only';
      };
      visibility.addEventListener('change', syncVisibility);
      syncVisibility();
    }
    const search = modal.querySelector('[placeholder="Find a page or bot"]');
    if (search && modal.querySelector('.item')) {
      const items = Array.from(modal.querySelectorAll('.item'));
      const status = document.createElement('p');
      status.setAttribute('role', 'status');
      search.after(status);
      search.oninput = () => {
        const query = search.value.trim().toLowerCase();
        items.forEach(item => item.hidden = !item.textContent.toLowerCase().includes(query));
        status.textContent = items.every(item => item.hidden) ? 'No matches. Try a shorter name.' : '';
        status.hidden = !status.textContent;
      };
      search.oninput();
    }
  } else {
    one('[role="alert"][tabindex]')?.focus();
    const trigger = location.hash && document.getElementById(location.hash.slice(1));
    if (trigger) trigger.focus();
  }
})();

/* Keyboard shortcuts and switches that have a matching static view. */
(function () {
  const main = document.querySelector('.q main');
  if (!main) return;
  const screen = document.querySelector('meta[name="mock:screen"]').content;
  const links = Array.from(document.querySelectorAll('.mock-bar__states a'));
  const visit = state => links.find(link => link.getAttribute('href') === state + '.html')?.click();
  main.querySelectorAll('select').forEach(field => {
    field.addEventListener('change', () => {
      const value = field.value;
      if (field.getAttribute('aria-label') === 'Assignment') visit(value === 'oak' ? 'default' : value);
      if (field.getAttribute('aria-label') === 'Order repositories') visit(value === 'Name' ? 'alphabetical' : 'default');
      if (field.getAttribute('aria-label') === 'Filter by status') visit({'Open':'default','Closed':'closed','Any status':'any-status'}[value]);
      if (field.getAttribute('aria-label') === 'Filter by project') visit(value === 'All projects' ? 'default' : value);
    });
  });
  if (screen === 'photograph') document.addEventListener('keydown', event => {
    if (document.querySelector('.side.show') || event.altKey || event.ctrlKey || event.metaKey) return;
    const selector = {ArrowLeft:'[aria-label="Previous photograph"]',ArrowRight:'[aria-label="Next photograph"]',p:'.heading [aria-pressed]'}[event.key];
    if (selector) main.querySelector(selector)?.click();
  });
  const dialog = document.querySelector('.modal');
  if (dialog) {
    dialog.addEventListener('keydown', event => {
      if (event.key === 'Enter' && event.target.matches('input:not([type=file])')) {
        const action = dialog.querySelector('a.bt:not(.line)');
        if (action && !event.target.value.trim()) visit('invalid');
        else (action || dialog.querySelector('a.item:not([hidden])'))?.click();
      }
    });
  }
  document.querySelectorAll('.q a[href$=".html"],.q a[href*=".html#"]').forEach(link => {
    link.addEventListener('click', () => {
      const url = new URL(link.href);
      if (url.protocol !== location.protocol || url.host !== location.host) return;
      url.searchParams.set('theme',document.documentElement.dataset.theme);
      if (document.documentElement.dataset.chrome === 'off') url.searchParams.set('chrome','0');
      link.href = url.toString();
    });
  });
})();
