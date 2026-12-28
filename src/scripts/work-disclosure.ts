import { duration, reducedMotion } from './motion';

export function initWorkDisclosure(details: HTMLDetailsElement) {
  const summary = details.querySelector('summary')!;
  const cards = details.querySelector<HTMLElement>('.work-grid')!;
  const first = cards.querySelector('img');

  // A closed details element normally defers its lazy images until the click.
  if (first && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      first.loading = 'eager';
      first.decode().catch(() => {});
    }, { rootMargin: '500px' });
    observer.observe(summary);
  }

  let active: Animation | undefined;
  function settle() {
    if (!active) return;
    details.open = !cards.inert;
    cards.inert = false;
    active.cancel();
    active = undefined;
    details.style.overflow = '';
  }

  summary.addEventListener('click', event => {
    if (reducedMotion.matches || event.defaultPrevented || !details.animate) return;
    event.preventDefault();
    // Read the in-flight height before cancelling so another click reverses in place.
    const start = details.getBoundingClientRect().height;
    const opening = !details.open || cards.inert;
    active?.cancel();
    details.open = true;
    cards.inert = !opening;
    details.style.overflow = 'clip';
    const expanded = details.getBoundingClientRect().height;
    const collapsed = summary.getBoundingClientRect().height;
    const target = opening ? expanded : collapsed;
    const fraction = Math.abs(target - start) / Math.max(1, expanded - collapsed);
    const animation = details.animate([{ height: start + 'px' }, { height: target + 'px' }], {
      duration: duration(opening ? 'work-open' : 'work-close') * Math.sqrt(fraction),
      easing: opening ? 'cubic-bezier(.34,0,.22,1)' : 'cubic-bezier(.4,0,.24,1)',
      fill: 'both',
    });
    active = animation;
    animation.onfinish = () => { if (active === animation) settle(); };
  });
  window.addEventListener('resize', settle);
  reducedMotion.addEventListener('change', settle);
}
