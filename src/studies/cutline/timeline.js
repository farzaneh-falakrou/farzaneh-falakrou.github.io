import ui from './views.json';
const styles =
  ui.css.replaceAll(':root', ':host') +
  `
:host{display:block;color:var(--ink);font:13px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:white;border-radius:9px;overflow:hidden;text-align:left}
.timeline{margin:0;border:0;padding:16px}
.timeline-head,.overview-heading{flex-wrap:wrap;gap:8px}
/* Focus this illustration on the decision controls. */
.inspector{border:0;overflow:visible;--s5:12px;--s4:12px;--s3:8px;--s2:6px}
.review-filter,.sign-list{display:none}
#parts{padding-top:var(--s1)}
.part{padding:var(--s1) 0}
.part-head{margin-bottom:var(--s1)}
.name-line h3{font-size:17px}
.review-action{position:static;margin-top:var(--s2)}
#scroller{scrollbar-width:none;touch-action:pan-y}
#track{touch-action:pan-y}
#track button,.handle,#track #ruler,.overview-segment{pointer-events:none}
#track .tiny::before{display:none}
#track .possible{display:block;padding:0 3px}
#track .segment{padding:0 2px}
#scroller.explore,#scroller.explore #track{cursor:grab}
#scroller.explore:active #track{cursor:grabbing}
#overview:focus-visible{outline:2px solid #234f90;outline-offset:2px}
#overview{height:32px}
.overview-segment{top:10px}
#scroller svg{max-width:none}
@media(max-width:740px){.timeline{padding:12px}.legend{gap:6px}.zoom-tools{margin-left:auto}}
`;
class CutlineView extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: 'open' }),
      key = this.dataset.part;
    const find = (s) => root.querySelector(s);
    if (key === 'panel') {
      const container = this.closest('.compare-review');
      const buttons = [...container.querySelectorAll('[data-scenario]')];
      root.innerHTML = '<style>.state[aria-hidden=true]{display:none}</style><div class="stack"></div>';
      // Isolate duplicate control IDs and let only the selected panel set the height.
      const panels = buttons.map((button) => {
        const state = document.createElement('div');
        state.className = 'state';
        const view = state.attachShadow({ mode: 'open' });
        view.innerHTML =
          '<style>' + styles + ':host{display:grid}</style>' + ui[button.dataset.scenario].html;
        view.querySelector('#inspector').inert = true;
        find('.stack').append(state);
        return state;
      });
      const show = (scenario) => {
        panels.forEach((panel, i) =>
          panel.setAttribute('aria-hidden', String(buttons[i].dataset.scenario !== scenario)),
        );
        this.setAttribute('role', 'img');
        this.setAttribute(
          'aria-label',
          scenario === 'single'
            ? 'Cutline review panel with a single switch leap suggestion marked To check.'
            : 'Cutline review panel with two split jump suggestions, marked Unsure, and the Turn field highlighted.',
        );
        for (const button of buttons)
          button.setAttribute('aria-pressed', String(button.dataset.scenario === scenario));
        for (const text of container.querySelectorAll('[data-story]'))
          text.hidden = text.dataset.story !== scenario;
      };
      for (const button of buttons) button.onclick = () => show(button.dataset.scenario);
      show('single');
      return;
    }
    root.innerHTML = '<style>' + styles + '</style>' + ui[key].html;
    const track = find('#track'),
      sc = find('#scroller'),
      over = find('#overview'),
      win = find('#overviewWindow');
    const px0 = key === 'full' ? 120 : 180,
      length = parseFloat(track.style.width) / px0;
    const marks = [...track.querySelectorAll('.segment,.possible,#playhead')].map((e) => [
      e,
      parseFloat(e.style.left) / px0,
      parseFloat(e.style.width) / px0,
    ]);
    find('#segments').inert = true;
    track.querySelectorAll('.timeline-gap,.handle').forEach((e) => e.remove());
    const fmt = (t) =>
      String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(Math.floor(t % 60)).padStart(2, '0');
    let px = px0,
      center = key === 'full' ? 27.15 : 31.9,
      span = key === 'full' ? 11.7 : 4.9;
    function move(t) {
      center = Math.max(span / 2, Math.min(length - span / 2, t));
      const start = center - span / 2,
        end = center + span / 2;
      sc.scrollLeft = start * px;
      for (const tick of track.querySelectorAll('.tick')) {
        const left = parseFloat(tick.style.left) - sc.scrollLeft;
        tick.style.visibility = left < 0 || left + tick.offsetWidth > sc.clientWidth ? 'hidden' : 'visible';
      }
      win.style.left = (start / length) * 100 + '%';
      win.style.width = (span / length) * 100 + '%';
      over.setAttribute('aria-valuemax', Math.max(0, length - span).toFixed(2));
      over.setAttribute('aria-valuenow', start.toFixed(2));
      const range = fmt(start) + ' – ' + fmt(end);
      over.setAttribute('aria-valuetext', range);
      rangeLabel.textContent = 'Viewing ' + range + ' · ' + Number(span.toFixed(1)) + ' s';
    }
    function draw() {
      const w = sc.clientWidth;
      if (!w) return;
      if (key === 'hint') span = Math.min(4.9, w / 155);
      span = Math.max(w / 550, Math.min(length, span));
      px = w / span;
      track.style.width = length * px + 'px';
      for (const [e, x, width] of marks) {
        e.style.left = x * px + 'px';
        if (width) {
          const space = width * px;
          e.style.width = Math.max(3, space) + 'px';
          if (!e.dataset.original) e.dataset.original = e.textContent;
          const short = e.matches('.possible')
            ? space > 66
              ? 'Possible?'
              : '?'
            : e.matches('.done')
              ? '✓'
              : '';
          const compact = e.dataset.original
            .replace('split jump with 0.5 turn', 'Split jump')
            .replace(/salto sideward.*/, 'Salto');
          e.textContent =
            space < 18
              ? ''
              : space < 48 || (e.matches('.possible') && space < 111)
                ? short
                : space < 148
                  ? compact
                  : e.dataset.original;
          if (e.matches('.unsure')) e.classList.toggle('tiny', space < 18);
        }
      }
      find('#motion').style.width = length * px + 'px';
      const step = [0.5, 1, 2, 5, 10, 20, 30, 60, 120].find((s) => s * px >= 58) || 120;
      find('#ruler').innerHTML = Array.from(
        { length: Math.floor(length / step) + 1 },
        (_, i) =>
          '<span class="tick" style="left:' +
          i * step * px +
          'px">' +
          fmt(i * step) +
          (step < 1 ? (i % 2 ? '.50' : '.00') : '') +
          '</span>',
      ).join('');
      move(center);
    }
    let offset = 0;
    const at = (e) =>
      (length * (e.clientX - over.getBoundingClientRect().left)) / over.getBoundingClientRect().width;
    over.onpointerdown = (e) => {
      offset = Math.abs(at(e) - center) < span / 2 ? at(e) - center : 0;
      over.setPointerCapture(e.pointerId);
      move(at(e) - offset);
    };
    over.onpointermove = (e) => {
      if (over.hasPointerCapture(e.pointerId)) move(at(e) - offset);
    };
    over.onkeydown = (e) => {
      const times = { ArrowLeft: center - 1, ArrowRight: center + 1, Home: 0, End: length };
      if (e.key in times) {
        e.preventDefault();
        move(times[e.key]);
      }
    };
    let anchor;
    sc.onpointerdown = (e) => {
      sc.setPointerCapture(e.pointerId);
      anchor = center + e.clientX / px;
    };
    sc.onpointermove = (e) => {
      if (sc.hasPointerCapture(e.pointerId)) move(anchor - e.clientX / px);
    };
    sc.style.overflowX = 'hidden';
    for (const [id, f] of [
      ['zoomIn', 1 / 1.5],
      ['zoomOut', 1.5],
      ['zoomFit', 0],
    ]) {
      find('#' + id).onclick = () => {
        span = f ? span * f : length;
        draw();
      };
    }
    if (key !== 'full') {
      find('.timeline-head').remove();
      find('.overview-section').remove();
      sc.style.border = 0;
      this.setAttribute('role', 'img');
      this.setAttribute('aria-label', 'Possible element above a rise in movement at 32 seconds');
      sc.onpointerdown = sc.onpointermove = null;
      find('.timeline').inert = true;
    }
    if (key === 'full') sc.className = 'explore';
    const rangeLabel = over.parentElement.querySelector('#viewingRange');
    this.observer = new ResizeObserver(draw);
    this.observer.observe(sc);
    draw();
  }
  disconnectedCallback() {
    this.observer?.disconnect();
  }
}
customElements.define('cutline-view', CutlineView);
