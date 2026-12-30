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

  const siteTitle = document.title;
  function showSection(id) {
    const reading = id.startsWith('blog/');
    const panel = document.getElementById(id);
    root.classList.toggle('reading', reading);
    document.title = reading ? panel.querySelector('h1')?.textContent || siteTitle : siteTitle;
    panels.forEach(panel => {
      const active = panel.id === id;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });
    document.querySelectorAll('.nav-link').forEach(button => {
      const active = button.dataset.section === id.split('/')[0];
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
    });
    history.replaceState(null, '', `#${id}`);
    navMenu(false);
    if (reading || id === 'blog') {
      panel.scrollTop = 0;
      window.scrollTo(0, 0);
    }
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

  const imagePreview = document.querySelector('.image-preview');
  const previewImage = imagePreview.querySelector('.image-preview-img');

  document.querySelector('.section-viewport').addEventListener('click', event => {
    const link = event.target.closest('#publications a.entry-art, #projects a.entry-art');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        typeof imagePreview.showModal !== 'function') return;

    previewImage.alt = link.querySelector('img')?.alt ?? '';
    previewImage.src = link.href;
    imagePreview.showModal();
    event.preventDefault();
  });

  imagePreview.addEventListener('click', event => {
    if (event.target === imagePreview) imagePreview.close();
  });

  imagePreview.addEventListener('close', () => {
    if (!imagePreview.open) previewImage.removeAttribute('src');
  });

  function renderTimeline(target) {
    const items = [];
    let category = "";
    for (const element of target.querySelectorAll(":scope > h3, :scope > ul > li")) {
      if (element.tagName === "H3") {
        category = element.textContent.replace(/^[^\p{L}]+/u, "").trim();
        continue;
      }
      const date = element.querySelector(".entry-period time");
      if (!date) return;
      items.push({ element, category, date });
    }
    if (!items.length) return;

    items.sort((a, b) => b.date.dateTime.localeCompare(a.date.dateTime));
    const timeline = document.createElement("ul");
    timeline.className = "timeline";
    timeline.setAttribute("role", "list");

    const groupByYear = target.closest("#awards") !== null;
    let previousYear;
    let group;
    for (const { element, category, date } of items) {
      if (!groupByYear || date.dateTime !== previousYear) {
        group = document.createElement("li");
        group.className = "timeline-item";
        const label = date.cloneNode(true);
        label.className = "timeline-date";
        group.append(label);
        timeline.append(group);
        previousYear = date.dateTime;
      }

      const description = document.createElement("div");
      description.className = "timeline-entry";
      if (category) {
        const label = document.createElement("span");
        label.className = "timeline-category";
        label.textContent = category;
        description.append(label);
      }
      const content = element.cloneNode(true);
      content.querySelector(".entry-period").replaceWith(".");
      description.append(...content.childNodes);
      group.append(description);
    }
    target.replaceChildren(timeline);
  }

  document.querySelectorAll('[data-markdown]').forEach(async target => {
    const path = target.dataset.markdown;
    try {
      if (!window.marked || typeof window.marked.parse !== 'function') throw new Error('Markdown renderer is unavailable');
      const response = await fetch(path);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      target.innerHTML = window.marked.parse(await response.text());
      if (target.closest('.reader')) {
        const heading = target.querySelector('h1');
        const meta = document.createElement('p');
        meta.className = 'byline';
        meta.textContent = 'Runqi Wang (Allen) · Dec 27, 2026 · 约 6 分钟阅读';
        heading.after(meta);
        if (target.closest('.is-active')) document.title = heading.textContent;
      }
      if (target.closest("#experience, #awards, #talks")) renderTimeline(target);
    } catch (error) {
      target.textContent = `Could not load ${path}. Open this page through a local web server or GitHub Pages.`;
      console.error(`Could not render ${path}:`, error);
    }
  });
})();
