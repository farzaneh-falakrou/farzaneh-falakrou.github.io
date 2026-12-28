import { scrollBehavior } from './motion';

// Flow scroller — pagination dots (show position, tap to jump)
(function() {
  const scroller = document.querySelector('.b-flow-scroller');
  const wrap = document.querySelector('[data-flow-dots]');
  if (!scroller || !wrap) return;
  const figs = [...scroller.querySelectorAll('figure')];
  if (figs.length < 2) return;
  figs.forEach((_, i) => {
    const d = document.createElement('button');
    d.type = 'button';
    d.setAttribute('aria-label', figs[i].querySelector('figcaption').textContent);
    d.addEventListener('click', () => {
      const left = figs[i].offsetLeft - (scroller.clientWidth - figs[i].offsetWidth) / 2;
      scroller.scrollTo({ left: Math.max(0, left), behavior: scrollBehavior() });
    });
    wrap.appendChild(d);
  });
  const dots = [...wrap.children];
  function update() {
    const center = scroller.scrollLeft + scroller.clientWidth / 2;
    let idx = 0, best = Infinity;
    figs.forEach((f, i) => {
      const d = Math.abs((f.offsetLeft + f.offsetWidth / 2) - center);
      if (d < best) { best = d; idx = i; }
    });
    dots.forEach((d, i) => d.setAttribute('aria-current', String(i === idx)));
  }
  scroller.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
