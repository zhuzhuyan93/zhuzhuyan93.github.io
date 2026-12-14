(() => {
  'use strict';
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const preferred = matchMedia('(prefers-color-scheme: dark)');
  function load(key) {
    try { return localStorage.getItem('meridian-' + key); } catch { return null; }
  }
  function save(key, value) {
    try { localStorage.setItem('meridian-' + key, value); } catch { /* Private contexts still work for this visit. */ }
  }
  const requested = params.get('lang');
  let lang = (['zh', 'en'].includes(requested) ? requested : load('lang')) ||
    (/^en\b/i.test(navigator.language) ? 'en' : 'zh');
  let theme = load('theme') || (preferred.matches ? 'dark' : 'light');
  root.lang = lang === 'en' ? 'en' : 'zh-CN';
  root.dataset.theme = theme;

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('theme');
    const language = document.getElementById('language');
    const labels = Array.from(document.querySelectorAll('[data-label]'), el => [el, el.getAttribute('aria-label')]);
    const description = document.querySelector('meta[name="description"]');
    const zhDescription = description.content;
    const zhTitle = document.title;
    const anchors = [...document.querySelectorAll('nav a')];
    const sections = anchors.map(a => document.querySelector(a.hash));
    document.querySelector('.utilities').hidden = false;
    function refresh() {
      const english = lang === 'en', dark = theme === 'dark';
      root.lang = english ? 'en' : 'zh-CN';
      root.dataset.theme = theme;
      document.title = english ? '-Meridian · Open source & data analysis' : zhTitle;
      description.content = english ? 'Explore ManualGraph, Native Diagram Skill and data analysis projects by -Meridian.' : zhDescription;
      document.querySelector('meta[name="theme-color"]').content = dark ? '#141923' : '#fafbfd';
      labels.forEach(([el, zh]) => el.setAttribute('aria-label', english ? el.dataset.label : zh));
      language.title = english ? '切换为中文' : 'Switch to English';
      language.setAttribute('aria-label', english ? '中文 · 切换为中文' : 'EN · Switch to English');
      button.title = english ? (dark ? 'Use light theme' : 'Use dark theme') : (dark ? '切换到浅色' : '切换到深色');
      button.setAttribute('aria-label', button.title);
      button.querySelector('use').setAttribute('href', dark ? '#sun' : '#moon');
    }
    function track() {
      const end = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
      const target = sections.findIndex(el => '#' + el.id === location.hash);
      let active = 0;
      sections.forEach((el, i) => { if (el.getBoundingClientRect().top <= 140) active = i; });
      if (end && window.scrollY > 0) {
        const anchor = document.getElementById(location.hash.slice(1));
        active = target >= 2 ? target : (anchor?.closest('#projects') && anchor.getBoundingClientRect().top >= 0 ? 1 : sections.length - 1);
      }
      anchors.forEach((a,i) => i === active ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
    }
    language.addEventListener('click', () => {
      const current = [...document.querySelectorAll('main section, article, .topics')].reverse()
        .find(el => el.getBoundingClientRect().top <= 140);
      const oldTop = current?.getBoundingClientRect().top;
      lang = lang === 'en' ? 'zh' : 'en';
      save('lang', lang);
      const url = new URL(location.href);
      url.searchParams.set('lang', lang);
      try { history.replaceState(null, '', url); } catch { /* A local preview may have an opaque origin. */ }
      refresh();
      if (current) window.scrollBy({top: current.getBoundingClientRect().top - oldTop, behavior: 'instant'});
      track();
    });
    button.addEventListener('click', () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      save('theme', theme);
      refresh();
    });
    preferred.addEventListener?.('change', e => {
      if (!load('theme')) { theme = e.matches ? 'dark' : 'light'; refresh(); }
    });
    refresh();
    track();
    window.addEventListener('scroll', track, {passive:true});
    window.addEventListener('resize', track);
    window.addEventListener('hashchange', track);
  });
})();
