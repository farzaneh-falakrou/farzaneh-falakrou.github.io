(() => {
  const root = document.querySelector('#forest'),
    video = root.querySelector('video');
  const strip = root.querySelector('.forest-stage div');
  const calls = [...root.querySelectorAll('button')];
  // The spectrogram scrolls through a fixed ten-second window.
  function draw(t) {
    strip.style.transform = 'translateX(' + -10 * t + '%)';
    const current = calls.findIndex((b) => t < Number(b.dataset.end));
    calls.forEach((b, i) => {
      const selected = i === current;
      b.setAttribute('aria-current', String(selected));
      strip.children[i].classList.toggle('selected', selected);
      b.classList.toggle('sounding', selected && t >= Number(b.dataset.start));
    });
  }
  function frame() {
    draw(video.currentTime);
    if (!video.paused) requestAnimationFrame(frame);
  }
  video.addEventListener('play', frame);
  for (const event of ['seeked', 'pause', 'loadedmetadata'])
    video.addEventListener(event, () => draw(video.currentTime));
  calls.forEach(
    (b) =>
      (b.onclick = () => {
        video.currentTime = Math.max(0, Number(b.dataset.start) - 0.45);
        draw(video.currentTime);
        video.play().catch(() => video.pause());
      }),
  );
  root.parentElement.addEventListener('toggle', () => {
    if (!root.parentElement.open) video.pause();
  });
  draw(0);
})();
