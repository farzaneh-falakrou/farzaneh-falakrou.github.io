import { scrollBehavior } from './motion';
import { initWorkDisclosure } from './work-disclosure';

document.querySelectorAll('.work-more').forEach(initWorkDisclosure);

const motionToggle = document.querySelector('.motion-toggle');
motionToggle.addEventListener('click', () => {
  const paused = motionToggle.closest('.marquee').classList.toggle('paused');
  motionToggle.textContent = paused ? '▶' : 'Ⅱ';
  motionToggle.setAttribute('aria-label', paused ? 'Play skills animation' : 'Pause skills animation');
});
// ─── Dock active section tracking ───
(function() {
  const links = document.querySelectorAll('#dock a[data-anchor]');
  window.addEventListener('scroll', () => {
    const y = window.scrollY + window.innerHeight / 3;
    let current = null;
    links.forEach(link => {
      const target = document.getElementById(link.dataset.anchor);
      if (target && y >= target.offsetTop) current = link;
    });
    if (current) {
      links.forEach(l => l.classList.remove('active'));
      current.classList.add('active');
    }
  });
  links.forEach(link => {
    link.addEventListener('click', () => {
      const target = document.getElementById(link.dataset.anchor);
      if (target) target.scrollIntoView({ behavior: scrollBehavior() });
    });
  });
})();

// ─── Brand-mark color flip on dark sections ───
(function() {
  const darkSections = document.querySelectorAll('[data-darken]');
  window.addEventListener('scroll', () => {
    const y = window.scrollY + 80;
    let inDark = false;
    darkSections.forEach(s => {
      const top = s.offsetTop;
      const bottom = top + s.offsetHeight;
      if (y >= top && y < bottom) inDark = true;
    });
    document.body.classList.toggle('dark-section', inDark);
  });
})();

// ─── Contact modal (Web3Forms) ───
document.addEventListener('DOMContentLoaded', function() {
  const modal = document.getElementById('contactModal');
  if (!modal) return;
  const form = document.getElementById('contactForm');
  const status = document.getElementById('cmStatus');
  const btn = form.querySelector('.mform-submit');
  let opener;
  document.querySelectorAll('[data-open-modal]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      opener = link;
      modal.showModal();
      modal.scrollTop = 0;
    });
  });
  modal.querySelector('[data-close-modal]').addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => {
    if (event.target === modal) modal.close();
  });
  modal.addEventListener('close', () => opener?.focus({ preventScroll: true }));

  form.addEventListener('submit', function(e) {
    e.preventDefault();
    status.className = 'mform-status';
    status.textContent = 'Sending…';
    btn.disabled = true;
    const data = Object.fromEntries(new FormData(form).entries());
    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    })
    .then(r => r.json())
    .then(res => {
      if (res.success) {
        status.className = 'mform-status ok';
        status.textContent = "Thanks — your message is on its way. I'll be in touch soon.";
        form.reset();
      } else {
        status.className = 'mform-status err';
        status.textContent = res.message || 'Something went wrong. Please try again.';
      }
      btn.disabled = false;
    })
    .catch(() => {
      status.className = 'mform-status err';
      status.textContent = 'Network error. Please try again in a moment.';
      btn.disabled = false;
    });
  });
});
