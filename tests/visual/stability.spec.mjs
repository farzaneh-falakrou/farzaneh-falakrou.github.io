import { test, expect } from '@playwright/test';
import { faces } from '../../src/styles/fonts.mjs';
import { routes } from '../../src/projects.mjs';

test('openings use the local theme faces and stay stable', async ({ page }) => {
  await page.addInitScript(() => {
    window.shifts = 0;
    new PerformanceObserver(list => {
      for (const shift of list.getEntries()) if (!shift.hadRecentInput) window.shifts += shift.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  for (const route of routes) {
    await page.goto(route);
    const metrics = await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return { shifts: window.shifts, fonts: [...document.querySelectorAll('link[as=font]')].map(l => l.getAttribute('href')) };
    });
    expect(metrics.fonts).toEqual(faces.map(face => face.url));
    expect(metrics.shifts, route).toBeLessThan(0.05);
  }
});

test('returning to work clears the visible dock', async ({ page }) => {
  for (const width of [320, 390, 600, 601, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/splitsmart-case-study/');
    await page.locator('.case-footer a[href="/#work"]').click();
    await expect(page).toHaveURL(/\/#work$/);
    await page.evaluate(() => document.fonts.ready);
    await expect.poll(() => page.evaluate(() => {
      const title = document.querySelector('.work-title').getBoundingClientRect();
      const dock = document.querySelector('#dock');
      const strip = document.querySelector('.marquee').getBoundingClientRect();
      if (strip.bottom > 1 || title.top > innerHeight / 3) return 0;
      return title.top - dock.offsetTop - dock.offsetHeight;
    }), { message: String(width) }).toBeGreaterThan(5);
  }
});

test('diagrams reserve space before the first image arrives', async ({ page }) => {
  await page.goto('/splitsmart-case-study/');
  const flow = page.locator('.b-flow-scroller');
  const before = await flow.boundingBox();
  expect(before.height).toBeGreaterThan(400);
  await flow.scrollIntoViewIfNeeded();
  await expect(() => flow.locator('img').evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())))).toPass({ timeout: 5000 });
  expect((await flow.boundingBox()).height).toBeCloseTo(before.height, 0);
});

test('video waits for activation and retains a direct fallback', async ({ page }) => {
  const requests = [];
  await page.route(/player\.vimeo\.com/, route => {
    requests.push(route.request().url());
    return route.abort();
  });
  await page.goto('/dino_studio_case_study/');
  const video = page.locator('.b-video');
  await video.scrollIntoViewIfNeeded();
  await expect(() => video.locator('img').evaluate(img => img.decode())).toPass({ timeout: 5000 });
  expect(requests).toHaveLength(0);
  const height = (await video.boundingBox()).height;
  await video.getByRole('link').press('Enter');
  await expect.poll(() => requests.length).toBe(1);
  await expect(video.locator('iframe')).toBeVisible();
  expect((await video.boundingBox()).height).toBeCloseTo(height, 0);
  await expect(page.locator('.b-video-link')).toHaveAttribute('href', 'https://vimeo.com/959470985');
  await expect(page.locator('.b-video-link')).toBeVisible();
});
