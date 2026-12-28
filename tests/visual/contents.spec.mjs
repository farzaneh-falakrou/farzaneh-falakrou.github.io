import { slugs } from '../../src/projects.mjs';
import { test, expect } from '@playwright/test';

for (const path of slugs) {
  test('responsive dock and section jumps /' + path, async ({ page, viewport }) => {
    await page.route(/vimeo\.com\//, route => route.abort());
    await page.goto('/' + path + '/');
    await page.evaluate(() => document.fonts.ready);
    const dock = page.locator('#dock');
    const trigger = dock.getByRole('button', { name: 'Contents' });
    const menu = page.locator('.b-toc');
    if (viewport.width > 1100) {
      await expect(trigger).toBeHidden();
      await expect(menu).toBeVisible();
      for (const width of [320, 340, 360, 600, 601, 700, 701, 768, 960, 961, 1024, 1100]) {
        await page.setViewportSize({ width, height: 560 });
        await expect(trigger).toBeVisible();
        expect(await dock.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
        await trigger.press('Enter');
        await expect(menu).toBeVisible();
        await expect(menu.locator('a').first()).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(trigger).toBeFocused();
      }
      await trigger.press('Enter');
      await page.setViewportSize({ width: 1101, height: 900 });
      await expect(trigger).toBeHidden();
      await expect(menu).toBeVisible();
      await expect(menu).not.toHaveAttribute('popover');
      await page.setViewportSize({ width: 768, height: 900 });
      await expect(trigger).toBeVisible();
      await expect(menu).toBeHidden();
    }
    await page.evaluate(() => scrollTo(0, 500));
    await expect(dock).not.toBeInViewport();
    const links = menu.locator('a');
    for (const link of await links.all()) {
      await page.evaluate(() => scrollBy(0, -40));
      await expect(trigger).toBeInViewport();
      await trigger.click();
      await expect(menu).toBeVisible();
      const id = await link.getAttribute('href');
      await link.click();
      await expect(menu).toBeHidden();
      await expect(page.locator(id)).toBeFocused();
      await expect(dock).not.toBeInViewport();
      const { y } = await page.locator(id).boundingBox();
      expect(y).toBeGreaterThan(viewport.width > 1100 ? 90 : 115);
      expect(y).toBeLessThan(400);
    }
    await page.evaluate(() => scrollBy(0, -60));
    await trigger.click();
    await expect(menu.locator('[aria-current]')).toHaveCount(1);
    await page.mouse.click(5, 5);
    await expect(menu).toBeHidden();
    await page.evaluate(() => scrollBy(0, 30));
    await expect(dock).not.toBeInViewport();
  });
}
