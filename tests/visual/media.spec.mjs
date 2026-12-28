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
    await image.hover();
    await expect(page.locator('.zoom-hint')).toHaveClass(/visible/);
    const viewer = page.locator('.pswp');
    await image.click();
    await expect(viewer.locator('.pswp__img').first()).toBeVisible();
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
