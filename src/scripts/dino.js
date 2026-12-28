import { scrollBehavior } from './motion';

// Annotated-figure popovers: a pin opens a shared popover per figure,
// filled with that pin's finding and positioned beside it (flipping side
// to stay on-screen). Below 640px the popover becomes a fixed bottom
// sheet instead (see CSS) — same open/close logic either way.
(function () {
  // Real hover devices get open-on-hover in addition to click; touch
  // devices only get click (there's no hover to speak of, and a "hover"
  // that fires on tap would just make the first tap always open it).
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let hoverCloseTimer = null;

  document.querySelectorAll('.b-annotated').forEach((figure) => {
    const frame = figure.querySelector('.b-figure-frame');
    const popover = figure.querySelector('.b-popover');
    const pins = [...figure.querySelectorAll('.b-pin')];
    if (!frame || !popover || !pins.length) return;

    let openPin = null;

    function close() {
      if (!openPin) return;
      openPin.setAttribute('aria-expanded', 'false');
      popover.classList.remove('is-open');
      openPin = null;
    }

    function openFor(pin) {
      clearTimeout(hoverCloseTimer);
      if (openPin && openPin !== pin) close();
      popover.textContent = pin.dataset.note;
      popover.classList.add('is-open');
      pin.setAttribute('aria-expanded', 'true');
      openPin = pin;
      pin.classList.add('is-seen');

      const pinTop = pin.offsetTop, pinHeight = pin.offsetHeight;
      const pinLeft = pin.offsetLeft, pinWidth = pin.offsetWidth;
      const pinCenterX = pinLeft + pinWidth / 2;

      if (window.innerWidth <= 640) {
        // Not enough side room on a narrow frame, so the popover stacks
        // above or below the pin instead of floating to its left/right —
        // still anchored right next to the number, not detached to a sheet.
        popover.style.left = 'auto';
        popover.style.right = 'auto';
        requestAnimationFrame(() => {
          const popW = popover.offsetWidth, popH = popover.offsetHeight;
          let left = pinCenterX - popW / 2;
          left = Math.max(4, Math.min(left, frame.clientWidth - popW - 4));
          popover.style.left = left + 'px';
          // Arrow points at the pin's actual x-position, not the popover's
          // own center, since clamping can shift the box without moving the pin.
          const arrowX = Math.max(10, Math.min(pinCenterX - left, popW - 10));
          popover.style.setProperty('--arrow-x', arrowX + 'px');

          const spaceBelow = frame.clientHeight - (pinTop + pinHeight);
          const openBelow = spaceBelow >= popH + 14 || pinTop < popH + 14;
          const side = openBelow ? 'bottom' : 'top';
          popover.dataset.side = side;
          popover.style.top = openBelow
            ? (pinTop + pinHeight + 14) + 'px'
            : Math.max(4, pinTop - popH - 14) + 'px';
        });
        return;
      }

      // Pins can sit anywhere now (not just the right edge), so open away
      // from whichever half of the frame the pin is actually in.
      const side = pinCenterX > frame.clientWidth / 2 ? 'left' : 'right';
      popover.dataset.side = side;
      popover.style.top = Math.max(0, pinTop - popover.offsetHeight / 2 + pinHeight / 2) + 'px';
      if (side === 'left') {
        popover.style.right = (frame.clientWidth - pinLeft + 14) + 'px';
        popover.style.left = 'auto';
      } else {
        popover.style.left = (pinLeft + pinWidth + 14) + 'px';
        popover.style.right = 'auto';
      }
      // Clamp so the popover itself never runs past the frame's top/bottom.
      requestAnimationFrame(() => {
        const maxTop = frame.clientHeight - popover.offsetHeight - 4;
        const top = parseFloat(popover.style.top);
        if (top > maxTop) popover.style.top = Math.max(4, maxTop) + 'px';
      });
    }

    // A short delay on hover-out (rather than closing instantly) means
    // moving the pointer from the pin to the popover itself — to read a
    // longer note, say — doesn't slam it shut mid-transit.
    function scheduleClose() {
      clearTimeout(hoverCloseTimer);
      hoverCloseTimer = setTimeout(close, 220);
    }

    pins.forEach((pin) => {
      // The visual popover repeats this description and stays out of the accessibility tree.
      pin.setAttribute('aria-description', pin.dataset.note);
      pin.addEventListener('click', (e) => {
        e.stopPropagation();
        if (openPin === pin) { close(); return; }
        openFor(pin);
      });
      if (canHover) {
        pin.addEventListener('mouseenter', () => openFor(pin));
        pin.addEventListener('mouseleave', scheduleClose);
      }
    });
    if (canHover) {
      popover.addEventListener('mouseenter', () => clearTimeout(hoverCloseTimer));
      popover.addEventListener('mouseleave', scheduleClose);
    }
    document.addEventListener('click', (e) => {
      if (openPin && !popover.contains(e.target)) close();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    window.addEventListener('resize', close);
  });
})();

// Dark/light screenshot carousel — dots jump the track, scrolling or
// swiping updates which dot is active.
(function() {
  document.querySelectorAll('.b-theme-carousel').forEach((carousel) => {
    const track = carousel.querySelector('.b-theme-track');
    const dots = [...carousel.querySelectorAll('.b-theme-dot')];
    if (!track || !dots.length) return;

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        track.scrollTo({ left: track.clientWidth * i, behavior: scrollBehavior() });
      });
    });

    let scrollTimer = null;
    track.addEventListener('scroll', () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        const index = Math.round(track.scrollLeft / track.clientWidth);
        dots.forEach((dot, i) => {
          const isActive = i === index;
          dot.classList.toggle('is-active', isActive);
          dot.setAttribute('aria-pressed', String(isActive));
        });
      }, 80);
    });
  });
})();
