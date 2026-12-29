const pictures = {
  'try-beam': '/cutline/visuals/try-beam.jpg',
  'try-birds': '/cutline/visuals/try-birds.jpg',
  'try-brain': '/cutline/visuals/try-brain.jpg',
  'bird-gaps': '/cutline/visuals/bird-gaps.jpg',
};
const el = (id) => document.getElementById(id);
const brain = el('brain');
brain.closest('details').addEventListener('toggle', (e) => {
  if (!e.currentTarget.open) brain.pause();
});
const players = [brain, el('birds')];
players.forEach((video) =>
  video.addEventListener('play', () => {
    players.forEach((other) => {
      if (other !== video) other.pause();
    });
  }),
);
function connect(video, control, label, draw) {
  let request;
  function paint() {
    draw();
    if (!video.paused) request = requestAnimationFrame(paint);
  }
  video.addEventListener('play', () => {
    control.textContent = 'Ⅱ Pause';
    cancelAnimationFrame(request);
    paint();
  });
  video.addEventListener('pause', () => {
    control.textContent = label;
    cancelAnimationFrame(request);
    draw();
  });
  video.addEventListener('seeked', draw);
  control.onclick = () => {
    if (!video.paused) return video.pause();
    if (video.ended) video.currentTime = 0;
    video.play().catch(() => {
      control.textContent = 'Retry playback';
    });
  };
}
function initialFrame(video, t) {
  if (video.readyState) video.currentTime = t;
  else video.addEventListener('loadedmetadata', () => (video.currentTime = t), { once: true });
}
const traceImage = new Image();
traceImage.onload = plot;
traceImage.src = '/cutline/visuals/traces.png';
const eeg = el('eeg'),
  pen = eeg.getContext('2d');
function plot() {
  const w = eeg.clientWidth,
    h = eeg.clientHeight,
    dpr = window.devicePixelRatio || 1;
  if (!w) return;
  if (eeg.width !== Math.round(w * dpr) || eeg.height !== Math.round(h * dpr)) {
    eeg.width = Math.round(w * dpr);
    eeg.height = Math.round(h * dpr);
  }
  pen.setTransform(dpr, 0, 0, dpr, 0, 0);
  pen.clearRect(0, 0, w, h);
  const left = w < 500 ? 65 : 94,
    span = w - left - 14,
    x = (t) => left + (span * t) / 15;
  pen.font = (w < 500 ? '10' : '12') + 'px monospace';
  function line(a, b, c, d, color) {
    pen.beginPath();
    pen.strokeStyle = color;
    pen.moveTo(a, b);
    pen.lineTo(c, d);
    pen.stroke();
  }
  for (let i = 0; i <= 15; i++) {
    line(x(i), 44, x(i), h - 30, '#26322e');
    if (i % (w < 500 ? 5 : 3) === 0) {
      pen.fillStyle = '#b9cac3';
      pen.textAlign = 'center';
      pen.fillText(56 + i + 's', x(i), h - 10);
    }
  }
  pen.fillStyle = '#ffa5850d';
  pen.fillRect(x(4), 44, x(10.8) - x(4), h - 74);
  if (traceImage.naturalWidth) pen.drawImage(traceImage, left, 0, span, h);
  ['LC01-LC02', 'LC02-LC03', 'LC03-LC04', 'RB01-RB02', 'RB02-RB03', 'RB03-RB04'].forEach((name, i) => {
    const y = 70 + i * 50;
    pen.fillStyle = '#e2e8e4';
    pen.textAlign = 'left';
    pen.fillText(name.replace(/-../, '–'), 6, y + 4);
  });
  for (const [t, label, color] of [
    [4, '60.0 s', '#9be0ca'],
    [10.8, '66.8 s', '#ffb590'],
  ]) {
    line(x(t), 34, x(t), h - 30, color);
    pen.fillStyle = color;
    pen.textAlign = 'center';
    pen.fillText(label, x(t), 24);
  }
  line(x(4), 39, x(10.8), 39, '#aaa');
  line(x(brain.currentTime), 44, x(brain.currentTime), h - 30, '#fff');
  el('seek').value = brain.currentTime;
  el('clock').value = (56 + brain.currentTime).toFixed(2) + ' s';
}
new ResizeObserver(plot).observe(eeg);
connect(brain, el('review-play'), '▶ Play', plot);
initialFrame(brain, 4);
function seekTo(t) {
  brain.pause();
  brain.currentTime = t;
  document
    .querySelectorAll('[data-seek]')
    .forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.seek) === t));
  el('signals').dataset.side = t === 4 ? 'right' : t === 10.8 ? 'left' : '';
  plot();
}
el('apply-mark').onclick = () => {
  const correct = el('apply-mark').textContent === 'Use the experts’ answer';
  seekTo(correct ? 4 : 10.8);
  el('onset').textContent = correct
    ? 'Corrected: right side, 60.0 s'
    : 'Detector’s answer: left side, 66.8 s';
  el('apply-mark').textContent = correct ? 'Undo' : 'Use the experts’ answer';
};
brain.addEventListener('play', () => {
  el('signals').dataset.side = '';
  document.querySelectorAll('[data-seek]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
});
el('seek').oninput = (e) => seekTo(+e.target.value);
document.querySelectorAll('[data-seek]').forEach((b) => (b.onclick = () => seekTo(+b.dataset.seek)));
const previews = {
  beam: [
    'Open beam demo',
    'After the guided landing, look for a missing leap around 01:00 in this new routine.',
    'The beam editor shows a pose overlay and the timing of the first landing.',
  ],
  birds: [
    'Open birdsong demo',
    'The suggested call starts one frame early. Listen as the note crosses the white line.',
    'The first call of a greenish elaenia appears on a scrolling spectrogram.',
  ],
  brain: [
    'Open signals demo',
    'Move the start to 60 seconds and see what changes in the traces.',
    'The brain editor shows the proposed onset in a recording with 113 traces.',
  ],
};
const picks = document.querySelectorAll('[data-studio]');
for (const pick of picks) {
  pick.addEventListener('click', () => {
    const field = pick.dataset.studio;
    const [label, caption, alt] = previews[field];
    for (const choice of picks) choice.setAttribute('aria-pressed', String(choice === pick));
    const image = document.querySelector('.try-shot img');
    image.removeAttribute('srcset');
    image.src = pictures['try-' + field];
    image.alt = alt;
    el('try-caption').textContent = caption;
    const link = document.querySelector('.launch');
    link.href = 'https://cutline-review.vercel.app/' + field + '/';
    link.firstElementChild.textContent = label;
  });
}

// Problem section: a judge checks one right label and one wrong label.
{
  const box = el('judge'),
    toggle = el('judge-toggle'),
    ring = box.querySelector('i');
  const shots = [...box.querySelectorAll('img')],
    rows = [...box.querySelectorAll('li')],
    tabs = [...box.querySelectorAll('.judge-tabs button')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cases = [
    { air: 2, run: [0, 1, 2, 3], foot: [38, 71], sees: 'It lands on two feet.', does: 'Approve it.' },
    {
      air: 4,
      run: [3, 4, 5],
      foot: [55, 68],
      sees: 'It lands on one foot.',
      does: 'Choose Sissone and approve it.',
    },
  ];
  let timer,
    now = 0,
    seen = true,
    on = !calm,
    loop = true;
  const wait = (ms, next) => {
    clearTimeout(timer);
    timer = setTimeout(next, ms);
  };
  const frame = (n) => shots.forEach((s, k) => s.classList.toggle('on', k === n));
  // blue: suggested, orange: unsure between two, cross: one ruled out, green: approved
  const states = {
    blue: 'Suggested by the AI',
    orange: 'The AI is unsure. Which is it?',
    cross: 'The judge rules one out',
    green: 'Approved by the judge',
  };
  const paint = (look) => {
    const label = el('judge-label'),
      [first, second] = label.children,
      two = now === 1;
    if (label.dataset.look === look && second.hidden === !two) return;
    label.dataset.look = look;
    second.hidden = !two;
    el('judge-state').textContent = states[look];
    const out = two && (look === 'cross' || look === 'green'),
      chosen = two ? second : first;
    first.innerHTML = out ? '<s>Split jump</s>' : (look === 'green' ? '✓ ' : '') + 'Split jump';
    first.className = 'tag ' + (out ? 'out' : look);
    second.textContent = (look === 'green' ? '✓ ' : '') + 'Sissone';
    second.className = 'tag ' + (look === 'cross' ? 'orange' : look);
    if (!calm && look === 'green')
      chosen.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.09)' }, { transform: 'scale(1)' }], {
        duration: 450,
        easing: 'ease-out',
      });
  };
  const step = (n) => {
    rows.forEach((row, k) => row.classList.toggle('on', k <= n));
    ring.classList.toggle('on', n > 0);
  };
  const load = (n) => {
    now = n;
    const c = cases[n];
    tabs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === n)));
    el('judge-sees').textContent = c.sees;
    el('judge-does').textContent = c.does;
    // Reproject the landing from the portrait crop to the full 560 × 316 frame.
    const x = c.foot[0];
    ring.style.setProperty('--crop-x', x + '%');
    ring.style.setProperty('--frame-x', 54.5 + ((x - 54.5) * (170 / 158)) / (560 / 316) + '%');
    ring.style.top = c.foot[1] + '%';
  };
  const finish = () => {
    clearTimeout(timer);
    frame(cases[now].run.at(-1));
    step(2);
    paint('green');
  };
  const setOn = (v) => {
    on = v;
    toggle.textContent = v ? 'Pause' : 'Play';
  };
  const start = (n) => {
    load(n);
    const c = cases[n];
    frame(c.air);
    step(0);
    paint(n === 0 ? 'blue' : 'orange');
    wait(1800, function replay(k = 0) {
      frame(c.run[k]);
      if (k < c.run.length - 1) wait(420, () => replay(k + 1));
      else {
        step(1);
        wait(1900, () => {
          step(2);
          const approve = () => {
            paint('green');
            wait(2600, () => (loop ? start(1 - n) : setOn(false)));
          };
          if (n === 0) wait(500, approve);
          else
            wait(500, () => {
              paint('cross');
              wait(1100, approve);
            });
        });
      }
    });
  };
  const play = (n) => {
    setOn(true);
    start(n);
  };
  tabs.forEach(
    (b, n) =>
      (b.onclick = () => {
        loop = false;
        if (calm) {
          load(n);
          finish();
        } else play(n);
      }),
  );
  toggle.onclick = () => {
    if (on) {
      setOn(false);
      finish();
    } else {
      loop = true;
      play(now);
    }
  };
  load(0);
  finish();
  setOn(on);
  new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting === seen && timer) return;
      seen = e.isIntersecting;
      clearTimeout(timer);
      if (on && seen) start(now);
    },
    { threshold: 0.35 },
  ).observe(box);
}
