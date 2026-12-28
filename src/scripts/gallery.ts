import Swiper from 'swiper';
import { A11y, EffectCoverflow, Navigation, Pagination } from 'swiper/modules';
import { duration, reducedMotion } from './motion';

// A flat copy keeps the centred screenshot sharp outside the transformed 3D layer.
function sharpen(swiper: Swiper, wrap: HTMLElement) {
  const copy = document.createElement('img');
  copy.className = 'phone-slide-img phone-slide-sharp';
  copy.alt = '';
  wrap.appendChild(copy);
  function place() {
    const image = swiper.slides[swiper.activeIndex]?.querySelector('img');
    if (!image) return;
    if (!image.currentSrc) {
      image.addEventListener('load', place, { once: true });
      return;
    }
    const box = image.getBoundingClientRect();
    const parent = wrap.getBoundingClientRect();
    const snap = (value: number) => Math.round(value * devicePixelRatio) / devicePixelRatio;
    copy.src = image.currentSrc;
    copy.style.left = snap(box.left) - parent.left + 'px';
    copy.style.top = snap(box.top) - parent.top + 'px';
    copy.style.visibility = 'visible';
  }
  const hide = () => { copy.style.visibility = 'hidden'; };
  swiper.on('touchStart', hide);
  swiper.on('transitionStart', hide);
  swiper.on('transitionEnd', place);
  swiper.on('resize', place);
  swiper.on('touchEnd', () => requestAnimationFrame(() => { if (!swiper.animating) place(); }));
  place();
}

for (const root of document.querySelectorAll<HTMLElement>('[data-gallery]')) {
  const phone = root.hasAttribute('data-phone-slider');
  const caption = root.querySelector<HTMLElement>('[data-slider-caption]')!;
  const swiper = new Swiper(root.querySelector<HTMLElement>('.swiper')!, {
    modules: [A11y, Navigation, Pagination, EffectCoverflow],
    speed: duration('gallery'),
    grabCursor: true,
    effect: phone ? 'coverflow' : 'slide',
    centeredSlides: phone,
    slidesPerView: phone ? 'auto' : 1,
    spaceBetween: phone ? 0 : 24,
    autoHeight: root.hasAttribute('data-auto-height'),
    coverflowEffect: { rotate: 32, stretch: 0, depth: 180, modifier: 1, slideShadows: false },
    pagination: { el: root.querySelector<HTMLElement>('.swiper-pagination')!, clickable: true },
    navigation: {
      nextEl: root.querySelector<HTMLElement>('[data-slider-next]')!,
      prevEl: root.querySelector<HTMLElement>('[data-slider-prev]')!,
    },
    on: {
      slideChange(sw) {
        const data = sw.slides[sw.activeIndex].dataset;
        caption.textContent = data.caption!;
        if (data.title) {
          const text = root.previousElementSibling!;
          text.previousElementSibling!.textContent = data.title;
          const [objective, success] = text.querySelectorAll('span');
          objective.textContent = data.objective!;
          success.textContent = data.success!;
        }
      },
    },
  });
  reducedMotion.addEventListener('change', () => { swiper.params.speed = duration('gallery'); });
  if (root.hasAttribute('data-sharp')) sharpen(swiper, root.querySelector('.phone-coverflow-wrap')!);
}
