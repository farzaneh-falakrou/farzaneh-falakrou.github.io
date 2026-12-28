import { duration, reducedMotion } from './motion';

const number = (n: number) => String(n).padStart(2, '0');

// Move the plates with their callouts. Only the artwork inside each plate changes.
function fold(from: HTMLAnchorElement, to: HTMLAnchorElement, time: number) {
  const previous = from.querySelectorAll('.plan-detail');
  to.querySelectorAll('.plan-plate').forEach((plate, index) => {
    const detail = plate.querySelector('.plan-detail')!;
    const ghost = previous[index].cloneNode(true) as SVGElement;
    ghost.classList.add('plan-ghost');
    detail.before(ghost);

    // Bottom, middle and top travel along the CAD projection's vertical axis.
    const distance = [-62, -5, 64][index];
    const delay = [.032, .018, 0][index] * time;
    const move = (amount: number) => `translateY(${amount}px)`;
    plate.animate([
      { transform: move(0), easing: 'cubic-bezier(.39,0,.32,1)' },
      { transform: move(distance), offset: .39, easing: 'cubic-bezier(.34,0,.2,1)' },
      { transform: move(-distance * .045), offset: .78, easing: 'cubic-bezier(.3,0,.2,1)' },
      { transform: move(0) },
    ], { duration: time, delay });
    const fade = ghost.animate({ opacity: [1, 0] }, {
      delay: time * .24 + delay, duration: time * .236, easing: 'ease-in-out', fill: 'both',
    });
    fade.onfinish = () => ghost.remove();
    detail.animate({ opacity: [0, 1] }, {
      delay: time * .275 + delay, duration: time * .296, easing: 'ease-out', fill: 'backwards',
    });
  });
  to.querySelector('.plan-key')!.animate({ opacity: [0, 1] }, {
    delay: time * .30, duration: time * .31, fill: 'backwards',
  });
}

export function initPlans(root: HTMLElement) {
  const plans = Array.from(root.querySelectorAll<HTMLAnchorElement>('.product-plan'));
  if (plans.length < 2) return;
  const controls = root.querySelector<HTMLElement>('.plan-controls')!;
  const toggle = controls.querySelector<HTMLButtonElement>('.plan-toggle')!;
  const caption = root.querySelector<HTMLElement>('.plan-nav span')!;
  const title = caption.querySelector('a')!;
  let index = 0;
  let playing = !reducedMotion.matches;
  let visible = false;
  let hovering = false;
  let timer: number;
  let labelTimer: number;

  function schedule() {
    clearTimeout(timer);
    const interval = duration('plan-cycle');
    const run = playing && visible && !hovering && !document.hidden && interval > 0;
    caption.setAttribute('aria-live', run ? 'off' : 'polite');
    if (run) timer = window.setTimeout(() => select(1), interval);
  }

  function play(value: boolean) {
    playing = value && !reducedMotion.matches;
    toggle.hidden = reducedMotion.matches;
    toggle.title = playing ? 'Pause automatic rotation' : 'Start automatic rotation';
    toggle.setAttribute('aria-label', toggle.title);
    toggle.querySelector('path')!.setAttribute('d', playing ? 'M3 2h3v12H3zM10 2h3v12h-3z' : 'M4 1l10 7-10 7z');
    schedule();
  }

  function updateCaption() {
    title.textContent = plans[index].dataset.name + ' ↗';
    title.href = plans[index].getAttribute('href')!;
    caption.querySelector('small')!.textContent = number(index + 1) + ' / ' + number(plans.length);
  }

  function settle() {
    clearTimeout(labelTimer);
    root.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    root.querySelectorAll('.plan-ghost').forEach(el => el.remove());
  }

  function select(step: number) {
    settle();
    const from = plans[index];
    const focused = from === document.activeElement;
    index = (index + step + plans.length) % plans.length;
    const to = plans[index];
    from.hidden = true;
    to.hidden = false;
    if (focused) to.focus({ preventScroll: true });
    const time = duration('plan');
    if (time > 0) {
      fold(from, to, time);
      caption.animate([{ opacity: 1 }, { offset: .44, opacity: 0 }, { offset: .52, opacity: 0 }, { opacity: 1 }],
        { duration: time * .655 });
      labelTimer = window.setTimeout(updateCaption, time * .317);
    } else updateCaption();
    schedule();
  }

  controls.hidden = false;
  toggle.addEventListener('click', () => { hovering = false; play(!playing); });
  controls.querySelectorAll<HTMLButtonElement>('[data-step]').forEach(button => {
    button.addEventListener('click', () => { play(false); select(Number(button.dataset.step)); });
  });
  root.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    play(false);
    select(event.key === 'ArrowLeft' ? -1 : 1);
  });
  root.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { hovering = true; schedule(); }
  });
  root.addEventListener('pointerleave', () => { hovering = false; schedule(); });
  root.addEventListener('focusin', event => { if (event.target !== toggle) play(false); });
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', () => { settle(); updateCaption(); play(false); });
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .25;
    schedule();
  }, { threshold: .25 }).observe(root);
  play(playing);
}
