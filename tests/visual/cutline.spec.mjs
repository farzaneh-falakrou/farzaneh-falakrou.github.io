import { test, expect } from '@playwright/test';

test('Cutline keeps the two jumps, review examples and prototype links usable', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/cutline/');
  const hero = page.locator('.cut-jumps');
  const control = hero.getByRole('slider');
  await expect(control).toHaveAttribute('aria-valuetext', '8.6 seconds');
  await hero.getByRole('button', { name: 'Play animation' }).click();
  await expect(control).not.toHaveValue('8600');
  await hero.getByRole('button', { name: 'Pause animation' }).click();
  await control.press('Home');
  await expect(control).toHaveValue('0');
  await hero.locator('canvas').click();
  await expect(control).not.toHaveValue('0');
  await page.getByRole('button', { name: 'Replay both' }).click();
  await expect(page.locator('#judge .current')).toHaveCount(2);
  await page.getByRole('button', { name: 'Show landings' }).press('Enter');
  await expect(page.locator('#judge .current').first()).toHaveAttribute('src', /landing-4/);
  await expect(page.locator('#judge .current').last()).toHaveAttribute('src', /landing-6/);
  await page.locator('.review-evidence summary').click();
  await expect(page.locator('.audit-example:visible')).toHaveCount(3);
  const timeline = page.locator('cutline-view[data-part="full"]');
  await timeline.locator('#zoomFit').click();
  await expect(timeline.locator('#overview')).toHaveAttribute('aria-valuemax', '0.00');
  await timeline.locator('#zoomIn').click();
  await expect(timeline.locator('#overview')).not.toHaveAttribute('aria-valuemax', '0.00');
  await page.locator('[data-scenario="panel"]').click();
  await expect(page.locator('[data-story="panel"]')).toBeVisible();
  await page.getByText('Listen to the forest', { exact: true }).click();
  await page.locator('#birds').evaluate((el) => (el.muted = true));
  for (const bird of await page.locator('.forest-calls button').all()) {
    await bird.click();
    await expect(bird).toHaveClass(/sounding/);
    await page.locator('#birds').evaluate((el) => el.pause());
  }
  await page.locator('summary').filter({ hasText: 'detector' }).click();
  await page.locator('[data-seek="10.8"]').click();
  await page.locator('#apply-mark').click();
  await expect(page.locator('#apply-mark')).toHaveText('Undo');
  await page.locator('.b-hero-cta').click();
  await expect(page).toHaveURL(/#prototype$/);
  for (const field of ['birds', 'brain', 'beam']) {
    await page.locator('[data-studio="' + field + '"]').click();
    await expect(page.locator('.try-access .launch')).toHaveAttribute(
      'href',
      'https://cutline-review.vercel.app/' + field + '/',
    );
    await expect
      .poll(() => page.locator('.try-shot img').evaluate((el) => el.currentSrc))
      .toContain('try-' + field);
  }
  await page.locator('.try-shot img').click();
  await expect(page.locator('.pswp')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.try-shot img')).toBeFocused();
  expect(errors).toEqual([]);
});

test('Cutline keeps replay and review examples compact in narrow windows', async ({ page, viewport }) => {
  const widths = viewport.width === 390 ? [390, 485, 584] : [620, 621, 768];
  await page.goto('/cutline/');
  await page.evaluate(() => document.fonts.ready);
  for (const width of widths) {
    await page.setViewportSize({ width, height: 800 });
    const [video, other] = await Promise.all(
      (await page.locator('.judge-video').all()).map((el) => el.boundingBox()),
    );
    expect(video.height).toBeLessThan(330);
    expect(other.y).toBe(video.y);
    expect(other.x).toBeGreaterThan(video.x);
    for (const mode of ['single', 'panel']) {
      await page.locator('[data-scenario="' + mode + '"]').press('Enter');
      const panel = await page.locator('#review-example').boundingBox();
      expect(panel.height).toBeLessThan(mode === 'single' ? 500 : 590);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});
