import { test, expect } from '@playwright/test';
import { readdirSync } from 'node:fs';

for (const file of readdirSync('dist', { recursive: true })) {
  if (file.split('/').length > 2 || !file.endsWith('index.html')) continue;
  const route = '/' + file.replace(/index\.html$/, '');
  const name = route.split('/')[1] || 'home';
  test(name, async ({ page }) => {
    await page.route(/vimeo\.com\//, route => route.abort());
    await page.goto(route);
    await page.addStyleTag({ content: '* { scroll-behavior: auto !important; }' });
    await page.evaluate(async () => {
      // Wait for the actual page faces, including weights used outside the dock.
      const styles = new Set([...document.querySelectorAll('body *')]
        .filter(el => el.getClientRects().length && el.textContent.trim())
        .map(el => {
          const s = getComputedStyle(el);
          return [s.fontStyle, s.fontWeight, s.fontSize, s.fontFamily].join(' ');
        }));
      await Promise.all([...styles].map(font => document.fonts.load(font)));
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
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
