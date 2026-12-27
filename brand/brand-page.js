/* The parts are small pages of their own: they take the colour of this page and the height they need. */
(function () {
  const frames = [...document.querySelectorAll('.part iframe')], root = document.documentElement;
  const paint = (f) => { const d = f.contentDocument; if (d && d.documentElement) d.documentElement.dataset.theme = root.dataset.theme; };
  const fit = (f) => { const b = f.contentDocument && f.contentDocument.body; if (b && b.classList.contains('pv')) f.style.height = Math.ceil(b.getBoundingClientRect().height) + 4 + 'px'; };
  const ready = (f) => { const b = f.contentDocument && f.contentDocument.body; if (!b || f.dataset.ok || !b.classList.contains('pv')) return; f.dataset.ok = 1; paint(f); fit(f); new f.contentWindow.ResizeObserver(() => fit(f)).observe(b); };
  frames.forEach((f) => { f.addEventListener('load', () => ready(f)); if (f.contentDocument && f.contentDocument.readyState === 'complete') ready(f); });
  addEventListener('ink', () => frames.forEach(paint));
  const links = [...document.querySelectorAll('.toc a')], o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.hash === '#' + e.target.id)); }), { rootMargin: '-20% 0px -75% 0px' });
  document.querySelectorAll('main section').forEach((s) => o.observe(s));
})();
