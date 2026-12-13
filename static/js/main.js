(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector('.theme-toggle');
  const menuButton = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  const navItems = [...document.querySelectorAll('[data-section]')];
  const panels = [...document.querySelectorAll('[role="tabpanel"]')];

  function setTheme(theme) {
    root.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch (_) { /* Storage is optional. */ }
    const next = theme === 'dark' ? 'light' : 'dark';
    themeButton.setAttribute('aria-label', `Switch to ${next} mode`);
    themeButton.querySelector('span').textContent = next === 'light' ? 'Light' : 'Dark';
  }
  let savedTheme;
  try { savedTheme = localStorage.getItem('theme'); } catch (_) { /* Storage is optional. */ }
  setTheme(savedTheme === 'light' ? 'light' : 'dark');
  themeButton.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

  function showSection(id) {
    panels.forEach(panel => {
      const active = panel.id === id;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });
    document.querySelectorAll('.nav-link').forEach(button => {
      const active = button.dataset.section === id;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
    });
    history.replaceState(null, '', `#${id}`);
    navMenu(false);
  }
  function navMenu(open) {
    menuButton.setAttribute('aria-expanded', String(open));
    navLinks.classList.toggle('is-open', open);
  }
  navItems.forEach(item => item.addEventListener('click', event => {
    event.preventDefault();
    showSection(item.dataset.section);
  }));
  menuButton.addEventListener('click', () => navMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  window.addEventListener('hashchange', () => {
    const id = location.hash.slice(1);
    if (panels.some(panel => panel.id === id)) showSection(id);
  });
  const initial = location.hash.slice(1);
  if (panels.some(panel => panel.id === initial)) showSection(initial);

  document.querySelectorAll('[data-markdown]').forEach(async target => {
    const path = target.dataset.markdown;
    try {
      if (!window.marked || typeof window.marked.parse !== 'function') throw new Error('Markdown renderer is unavailable');
      const response = await fetch(path);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      target.innerHTML = window.marked.parse(await response.text());
    } catch (error) {
      target.textContent = `Could not load ${path}. Open this page through a local web server or GitHub Pages.`;
      console.error(`Could not render ${path}:`, error);
    }
  });
})();