import { test, expect } from '@playwright/test';
import { readdirSync } from 'node:fs';

for (const file of readdirSync('dist', { recursive: true })) {
  if (file.split('/').length > 2 || !file.endsWith('index.html')) continue;
  const route = '/' + file.replace(/index\.html$/, '');
  const name = route.split('/')[1] || 'home';
  test(name, async ({ page }) => {
    await page.route(/vimeo\.com\//, route => route.abort());
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await page.addStyleTag({ content: '* { scroll-behavior: auto !important; }' });
    await page.evaluate(async () => {
      await document.fonts.ready;
      for (const face of document.fonts) {
        if (face.status === 'error') throw Error('Font failed to load: ' + face.family);
      }
    });
    await expect(page).toHaveScreenshot(name + '-opening.png');
    const sample = page.locator(route === '/' ? '.work-card' : '.b-article section').first();
    await sample.scrollIntoViewIfNeeded();
    await sample.evaluate(el => Promise.all([...el.querySelectorAll('img')].map(img => {
      img.loading = 'eager';
      return img.decode();
    })));
    await expect(sample).toHaveScreenshot(name + '-content.png');
  });
}
