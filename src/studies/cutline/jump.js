// The original paper study has 12 cutouts per jump. Each pair is the source
// frame and its horizontal position at 2x. Keep the holds at both apexes.
const poses = [
  [0, 192],
  [12, 174],
  [17, 159],
  [22, 196],
  [25, 267],
  [29, 351],
  [37, 508],
  [41, 582],
  [45, 665],
  [48, 741],
  [51, 820],
  [55, 778],
  [60, 798],
  [66, 783],
  [71, 820],
  [75, 905],
  [79, 978],
  [83, 1055],
  [87, 1132],
  [94, 1273],
  [97, 1357],
  [100, 1444],
  [104, 1402],
  [112, 1440],
];
const root = document.querySelector('.cut-jumps');
const canvas = root.querySelector('canvas'),
  c = canvas.getContext('2d');
const btn = root.querySelector('button'),
  slider = root.querySelector('input');
const sheet = new Image();
sheet.src = '/cutline/visuals/jumps.webp';
const theme = getComputedStyle(root);
const token = (name) => theme.getPropertyValue('--' + name).trim();
const ink = token('ink'),
  bg = token('bg');
// Match the light Cutline workspace, independent of the portfolio theme.
const suggestion = { fill: '#dfe9f6', edge: '#6d90c4', ink: '#3d5d8b' };
const possible = { fill: '#fff', edge: '#c06a2b', ink: '#8a4a20' };
const approved = { fill: '#dcf0e5', edge: '#378260', ink: '#205f43' };
const clamp = (t) => Math.max(0, Math.min(1, t));
const ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const phase = (t, a, b) => ease((t - a) / (b - a));
const X = (t) => 40 + 200 * t;
c.scale(2, 2);
function figure(frame, opacity) {
  if (opacity <= 0) return;
  const i = poses.findIndex(([f]) => f === frame);
  c.save();
  c.globalAlpha = opacity;
  c.drawImage(sheet, 520 * (i % 6), 600 * Math.floor(i / 6), 520, 600, poses[i][1] / 2, 0, 260, 300);
  c.restore();
}
function drawing(t) {
  for (let i = 1; i < poses.length; i++) {
    const a = poses[i - 1][0],
      b = poses[i][0];
    const hold = a === 37 || a === 87 ? 20 : b === 37 || b === 87 ? -20 : 0;
    if (t < (a + b) * 20 + hold) return a;
  }
  return poses.at(-1)[0];
}
function text(str, x, y, size, color = ink) {
  c.font = '500 ' + size + 'px ' + token('font-body');
  c.fillStyle = color;
  c.textAlign = 'center';
  c.fillText(str, x, y);
}
function box(x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function segment(center, title, caption, status, opacity) {
  if (opacity <= 0) return;
  const x = X(center);
  c.save();
  c.globalAlpha = opacity;
  c.beginPath();
  c.roundRect(x - 174, 334, 348, 54, 9);
  c.fillStyle = status.fill;
  c.fill();
  c.lineWidth = canvas.clientWidth < 600 ? 4 : 2.5;
  c.strokeStyle = status.edge;
  if (status === possible) c.setLineDash([11, 6]);
  c.stroke();
  text(title, x, 373, 35, status.ink);
  if (caption) text(caption, x, 424, canvas.clientWidth < 600 ? 32 : 25, status.ink);
  c.restore();
}
function scene(t) {
  const seek = phase(t, 5180, 6480);
  const firstClick = 2450,
    secondClick = 7130;
  const confirm = phase(t, secondClick, secondClick + 170);
  const elapsed = Math.min(5000, t) - 1500 * seek;
  const play = X(elapsed / 1000);
  const fade = phase(t, 0, 180) * (1 - phase(t, 9160, 9580));
  c.clearRect(0, 0, 1080, 430);
  figure(37, 0.19 * phase(elapsed, 1800, 2020) * fade);
  figure(87, 0.19 * phase(elapsed, 3800, 4020) * fade);
  figure(drawing(elapsed), fade);
  box(40, 285, 1000, 2, ink);
  for (let i = 0; i <= 50; i++) {
    const x = X(i / 10);
    box(x, 287, 1, i % 10 === 0 ? 13 : i % 5 === 0 ? 9 : 5, token('muted'));
    if (i % 10 === 0) text(i / 10 + 's', x, 323, canvas.clientWidth < 600 ? 28 : 21, token('muted'));
  }
  box(40, 334, 1000, 54, token('bg-3'));
  if (t < firstClick) {
    segment(1.5, 'Split jump', 'AI suggestion', suggestion, fade * phase(t, 720, 1190));
  } else {
    segment(1.5, '✓ Split jump', 'Approved by judge', approved, fade);
  }
  // The prompt and the decision refer to the same moment in the recording.
  segment(3.5, 'Possible element?', '', possible, phase(t, 4090, 4510) * (1 - confirm));
  segment(3.5, '✓ Sissone', 'Added by judge', approved, fade * confirm);
  c.save();
  c.globalAlpha = fade * (1 - 0.85 * phase(t, 6480, 6840));
  box(play - 1, 286, 2, 48, ink);
  c.translate(play, 286);
  c.fillStyle = ink;
  c.fill(new Path2D('M-6 0 L6 0 L0 9Z'));
  c.restore();
  // Approve the first suggestion on landing, then rewind to check the gap.
  pointer(
    t,
    firstClick,
    489 + 68 * (1 - phase(t, 1850, 2340)),
    374 + 38 * (1 - phase(t, 1850, 2340)) + 36 * phase(t, 2690, 3100),
    phase(t, 1850, 2130) * (1 - phase(t, 2770, 3140)),
  );
  pointer(
    t,
    secondClick,
    1040 - 300 * seek + 149 * phase(t, 6480, 7020),
    358 - 66 * phase(t, 4740, 5120) + 82 * phase(t, 6480, 7020) + 36 * phase(t, 7490, 8120),
    fade * phase(t, 4750, 5100) * (1 - phase(t, 8040, 8420)),
  );
}
function pointer(t, press, x, y, opacity) {
  if (!opacity) return;
  c.save();
  c.globalAlpha = opacity;
  c.translate(x, y);
  const click = phase(t, press - 110, press) - phase(t, press, press + 170);
  const scale = (canvas.clientWidth < 600 ? 1.55 : 1.1) * (1 - 0.25 * click);
  c.scale(scale, scale);
  const cursor = new Path2D('M0 0 L3 26 L9 20 L15 32 L20 29 L14 18 L23 17Z');
  c.strokeStyle = bg;
  c.lineWidth = 3;
  c.stroke(cursor);
  c.fillStyle = ink;
  c.fill(cursor);
  c.restore();
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let time = reduced.matches ? 8600 : 0,
  running = !reduced.matches,
  visible = false,
  last = 0,
  request;
function draw() {
  scene(time);
  slider.value = time;
  slider.setAttribute('aria-valuetext', (time / 1000).toFixed(1) + ' seconds');
}
function tick(now) {
  if (now - last >= 32) {
    time = (time + Math.min(60, now - last)) % 9600;
    last = now;
    draw();
  }
  request = requestAnimationFrame(tick);
}
function update() {
  cancelAnimationFrame(request);
  btn.textContent = running ? 'Pause' : 'Play';
  btn.setAttribute('aria-label', btn.textContent + ' animation');
  draw();
  if (visible && running) {
    last = performance.now();
    request = requestAnimationFrame(tick);
  }
}
function seek(t) {
  running = false;
  time = t;
  update();
}
function scrub(e) {
  seek(9500 * clamp(e.offsetX / canvas.clientWidth));
}
sheet.decode().then(() => {
  btn.onclick = () => {
    running = !running;
    update();
  };
  slider.oninput = () => seek(slider.valueAsNumber);
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    scrub(e);
  };
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) scrub(e);
  };
  reduced.addEventListener('change', () => {
    if (reduced.matches) seek(8600);
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(root);
  new ResizeObserver(draw).observe(canvas);
  document.fonts.ready.then(draw);
  update();
});
