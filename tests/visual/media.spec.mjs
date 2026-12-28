import { test, expect } from '@playwright/test';

for (const [route, selector] of [
  ['splitsmart-case-study', 'img[src*="app-dashboard"]'],
  ['dino_studio_case_study', 'img[src*="usability-01"]'],
  ['homelon_case_study', '.phone-coverflow .swiper-slide-active img'],
  ['top_notch_case_study', '.sheet-slider .swiper-slide-active img'],
]) {
  test(route + ' opens and closes an image in place', async ({ page }) => {
    await page.route(/vimeo\.com\//, route => route.abort());
    await page.goto('/' + route + '/');
    await page.addStyleTag({ content: '* { scroll-behavior: auto !important; }' });
    const image = page.locator(selector).first();
    await expect(image).toHaveAttribute('aria-haspopup', 'dialog');
    await image.evaluate(el => el.scrollIntoView({ block: 'center' }));
    await expect(() => image.evaluate(el => el.decode())).toPass({ timeout: 5000 });
    const original = await image.evaluate(el => el.src);
    expect(await image.evaluate(el => el.currentSrc)).toContain('/_previews/');
    await image.hover();
    await expect(page.locator('.zoom-hint')).toHaveClass(/visible/);
    const viewer = page.locator('.pswp');
    await image.click();
    await expect(viewer.locator('.pswp__img').first()).toBeVisible();
    await expect(viewer.locator('img.pswp__img').last()).toHaveAttribute('src', original);
    await page.keyboard.press('Escape');
    await expect(viewer).toHaveCount(0);
    await expect(image).toBeFocused();
    await image.press('Enter');
    await viewer.locator('.pswp__button--close').click();
    await expect(viewer).toHaveCount(0);
    if (route.startsWith('dino')) {
      const pin = page.locator('.b-pin').first();
      await pin.focus();
      await pin.press('Enter');
      await expect(pin).toHaveAttribute('aria-expanded', 'true');
      await expect(viewer).toHaveCount(0);
    }
    if (selector.includes('slider') || selector.includes('coverflow')) {
      const gallery = page.locator('.phone-slider, .sheet-slider').first();
      const caption = gallery.locator('[data-slider-caption]');
      const before = await caption.innerText();
      await gallery.locator('[data-slider-next]').click();
      await expect(caption).not.toHaveText(before);
      await expect(viewer).toHaveCount(0);
    }
  });
}

test('skills can be paused and respect reduced motion', async ({ page }) => {
  await page.goto('/');
  const track = page.locator('.marquee-track');
  await expect(track).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.pulse-dot').first()).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.motion-toggle')).toBeHidden();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.getByRole('button', { name: 'Pause skills animation' }).click();
  await expect(track).toHaveCSS('animation-play-state', 'paused');
  await page.getByRole('button', { name: 'Play skills animation' }).click();
  await expect(track).toHaveCSS('animation-play-state', 'running');
});

test('gallery targets and reduced motion across studies', async ({ page }) => {
  await page.route(/vimeo\.com\//, route => route.abort());
  await page.setViewportSize({ width: 390, height: 900 });
  for (const [path, selector] of [
    ['splitsmart-case-study', '.b-flow-dots button'],
    ['dino_studio_case_study', '.b-theme-dot'],
    ['homelon_case_study', '.swiper-pagination-bullet'],
    ['top_notch_case_study', '.swiper-pagination-bullet'],
  ]) {
    await page.goto('/' + path + '/');
    const buttons = page.locator(selector);
    await expect(buttons.first()).toBeVisible();
    for (const [w, h] of await buttons.evaluateAll(els => els.map(el => [el.offsetWidth, el.offsetHeight]))) {
      expect(Math.min(w, h)).toBeGreaterThanOrEqual(24);
    }
    if (path.startsWith('split')) {
      const flow = page.locator('.b-flow-scroller img').first();
      await flow.scrollIntoViewIfNeeded();
      await expect(() => flow.evaluate(el => el.decode())).toPass({ timeout: 5000 });
      expect((await flow.boundingBox()).width).toBeGreaterThan(320);
    } else if (path.startsWith('dino')) {
      const pin = page.locator('.b-pin').first();
      await expect(pin).toHaveAccessibleDescription(await pin.getAttribute('data-note'));
      expect(await pin.evaluate(el => getComputedStyle(el, '::before').animationName)).toBe('none');
      await buttons.nth(1).press('Enter');
      await expect(buttons.nth(1)).toHaveAttribute('aria-pressed', 'true');
    } else {
      await buttons.nth(1).press('Enter');
      await expect(buttons.nth(1)).toHaveClass(/bullet-active/);
    }
  }
});

for (const project of ['homelon_case_study', 'top_notch_case_study']) {
  test(project + ' keeps every gallery in sync when motion preferences change', async ({ page }) => {
    await page.goto('/' + project + '/');
    const galleries = page.locator('[data-gallery]');
    await expect(galleries).toHaveCount(project.startsWith('top') ? 6 : 3);
    await page.addStyleTag({ content: ':root[data-theme] { --duration-gallery: 75ms }' });
    for (const gallery of await galleries.all()) {
      const slides = gallery.locator('.swiper-slide');
      const caption = gallery.locator('[data-slider-caption]');
      const speed = () => gallery.locator('.swiper').evaluate(el => el.swiper.params.speed);
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await expect.poll(speed).toBe(75);
      await gallery.locator('[data-slider-next]').press('Enter');
      await expect(caption).toHaveText(await slides.nth(1).getAttribute('data-caption'));
      await expect(slides.nth(1)).toHaveClass(/swiper-slide-active/);
      if (await gallery.getAttribute('data-auto-height') !== null) {
        await expect(page.locator('[data-slider-title]')).toHaveText(await slides.nth(1).getAttribute('data-title'));
        await expect(page.locator('[data-slider-text]')).toContainText(await slides.nth(1).getAttribute('data-objective'));
      }
      if (await gallery.getAttribute('data-sharp') !== null) {
        await expect(gallery.locator('.phone-slide-sharp')).toBeVisible();
        await expect.poll(() => gallery.locator('.phone-slide-sharp').evaluate(el => el.src))
          .toBe(await slides.nth(1).locator('img').evaluate(el => el.currentSrc));
      }
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect.poll(speed).toBe(0);
      await gallery.locator('[data-slider-prev]').click();
      await expect(caption).toHaveText(await slides.first().getAttribute('data-caption'));
    }
  });
}

test('four-stage comparisons use one zoom target and show both halves on phones', async ({ page, viewport }) => {
  await page.goto('/top_notch_case_study/');
  const groups = page.locator('.b-stages');
  await expect(groups).toHaveCount(3);
  for (const group of await groups.all()) {
    await expect(group).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(group.locator('[tabindex]')).toHaveCount(0);
    await expect(group.locator('span:visible')).toHaveCount(viewport.width <= 700 ? 2 : 1);
  }
  const group = groups.first();
  await group.scrollIntoViewIfNeeded();
  await expect(() => group.locator('img').first().evaluate(img => img.decode())).toPass({ timeout: 5000 });
  if (viewport.width <= 700) {
    for (const [index, row] of (await group.locator('span').all()).entries()) {
      const img = row.locator('img');
      await expect(() => img.evaluate(el => el.decode())).toPass({ timeout: 5000 });
      const box = await row.boundingBox();
      const bounds = await img.boundingBox();
      expect(bounds.width).toBeCloseTo(2 * box.width, 0);
      expect(bounds.x).toBeCloseTo(box.x - index * box.width, 0);
      await row.click();
      const full = page.locator('.pswp__img').last();
      await expect(full).toBeVisible();
      await expect.poll(async () => {
        const rect = await full.boundingBox();
        return Math.floor(2 * (viewport.width / 2 - rect.x) / rect.width);
      }).toBe(index);
      await page.keyboard.press('Escape');
      await expect(page.locator('.pswp')).toHaveCount(0);
    }
  }
  await group.press('Enter');
  await expect(page.locator('.pswp')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(group).toBeFocused();
});

test.describe('Touch annotations', () => {
  test.use({ hasTouch: true });
  test('Dino annotations keep their full touch area around the smaller disc', async ({ page }) => {
    await page.goto('/dino_studio_case_study/');
    const pin = page.locator('.b-pin').first();
    for (const width of [320, 390, 700, 701, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const dimensions = await pin.evaluate(el => [
        el.offsetWidth, el.offsetHeight, getComputedStyle(el, '::after').width,
      ]);
      expect(dimensions).toEqual([40, 40, width <= 700 ? '32px' : '40px']);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await pin.scrollIntoViewIfNeeded();
    await pin.tap({ position: { x: 2, y: 20 } });
    await expect(pin).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.b-popover.is-open')).toBeInViewport();
  });
});
