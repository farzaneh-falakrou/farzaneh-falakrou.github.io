import { test, expect } from '@playwright/test';
import { routes } from '../../src/projects.mjs';

test('skip link moves focus past navigation on every route', async ({ page }) => {
  for (const route of routes) {
    await page.goto(route);
    const skip = page.getByRole('link', { name: 'Skip to main content' });
    await skip.focus();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
  }
});

test('one Enter opens a named viewer before the preview loads', async ({ page }) => {
  await page.route('**/_previews/**', route => route.abort());
  await page.goto('/dino_studio_case_study/');
  const image = page.locator('img[src*="usability-01"]').first();
  await image.scrollIntoViewIfNeeded();
  await expect(image).toHaveJSProperty('naturalWidth', 0);
  await image.press('Enter');
  const dialog = page.getByRole('dialog', { name: await image.getAttribute('alt') });
  await expect(dialog).toBeVisible();
  await expect.poll(() => dialog.locator('img.pswp__img').last().evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  await expect(image).toBeFocused();
});

test('full taxonomy tree supports keyboard scrolling', async ({ page }) => {
  await page.goto('/dino_studio_case_study/visuals/dino-taxonomy.html', { waitUntil: 'domcontentloaded' });
  await page.locator('#mFull').press('Enter');
  const panel = page.getByRole('region', { name: 'Dinosaur taxonomy diagram' });
  await panel.focus();
  await expect(panel).toBeFocused();
  await panel.evaluate(el => el.scrollLeft = 0);
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => panel.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
});
