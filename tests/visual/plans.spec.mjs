import { test, expect } from '@playwright/test';
import { projects } from '../../src/projects.mjs';

const ordered = projects.filter(p => p.plan);
const planName = index => ordered[index % ordered.length].name.replaceAll('*', '');

test('drawing order, links, visible guide and keyboard with reduced motion', async ({ page }) => {
  await page.goto('/');
  const root = page.locator('.project-plans');
  const current = root.locator('.product-plan:visible');
  await expect(root.locator('.plan-toggle')).toBeHidden();
  await expect(root.locator('[data-step="1"]')).toBeVisible();
  for (const width of [320, 390, 759, 760, 900, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const height = (await root.boundingBox()).height;
    for (const project of ordered) {
      await expect(current).toHaveAttribute('href', '/' + project.slug + '/');
      await expect(root.locator('.plan-nav a')).toHaveAttribute('href', '/' + project.slug + '/');
      await expect(current.locator('.plan-plate .plan-detail')).toHaveCount(3);
      await expect(current.locator('.plan-plate + g[stroke-dasharray] path')).toHaveCount(1);
      expect((await root.boundingBox()).height).toBe(height);
      expect(await root.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      await current.press('ArrowRight');
      await expect(current).toBeFocused();
      await expect(root.locator('.plan-ghost')).toHaveCount(0);
    }
  }
});

test('animated plans fold, pause, restart and respond to motion preferences', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install();
  await page.goto('/');
  const root = page.locator('.project-plans');
  const toggle = root.locator('.plan-toggle');
  const current = root.locator('.product-plan:visible');
  await expect(toggle).toBeVisible();
  await root.scrollIntoViewIfNeeded();
  await root.hover();
  await page.clock.fastForward(8000);
  await expect(current).toHaveAttribute('data-name', planName(0));
  await page.mouse.move(1, 1);
  await page.clock.fastForward(8000);
  await expect(current).toHaveAttribute('data-name', planName(1));
  await expect(root.locator('.plan-ghost')).toHaveCount(3);
  await toggle.click();
  await page.mouse.move(1, 1);
  await page.clock.fastForward(8000);
  await expect(current).toHaveAttribute('data-name', planName(1));
  await toggle.click();
  await page.clock.fastForward(8000);
  await expect(current).toHaveAttribute('data-name', planName(2));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(toggle).toBeHidden();
  await expect(root.locator('.plan-ghost')).toHaveCount(0);
  await expect(root.locator('.plan-nav a')).toHaveText(planName(2) + ' ↗');
});
