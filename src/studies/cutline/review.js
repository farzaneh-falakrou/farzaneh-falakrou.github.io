const pictures = {
  'try-beam': '/cutline/visuals/try-beam.jpg',
  'try-birds': '/cutline/visuals/try-birds.jpg',
  'try-brain': '/cutline/visuals/try-brain.jpg',
  'bird-gaps': '/cutline/visuals/bird-gaps.jpg',
};
const el = (id) => document.getElementById(id);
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
