import { test, expect } from '@playwright/test';
import { theme } from '../../src/styles/theme.mjs';
import { resolveToken } from '../../scripts/tokens.mjs';
import { channels } from '../../scripts/contrast.mjs';

const rgb = key => 'rgb(' + channels(resolveToken(key)).join(', ') + ')';
const widths = [320, 360, 375, 390, 430, 640, 641, 700, 701, 768, 1024, 1280, 1440, 1920];
const routes = ['/', '/splitsmart-case-study/', '/dino_studio_case_study/', '/homelon_case_study/', '/top_notch_case_study/'];

for (const route of routes) {
  test('theme roles and responsive text ' + route, async ({ page, viewport }) => {
    await page.route(/vimeo\.com\//, route => route.abort());
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await page.evaluate(() => document.fonts.ready);
    const heading = page.locator('h1').first();
    const family = resolveToken('--font-heading').split(',')[0].replaceAll("'", '');
    expect(await heading.evaluate(el => getComputedStyle(el).fontFamily)).toContain(family);
    await expect(heading).toHaveCSS('font-weight', resolveToken('--weight-heading'));
    await expect(heading.locator('em')).toHaveCSS('font-style', resolveToken('--style-emphasis'));
    const control = page.locator('.dock-cta');
    await expect(control).toHaveCSS('color', rgb('--on-accent'));
    const footer = page.locator('.footer, .case-footer');
    await expect(footer).toHaveCSS('background-color', rgb('--footer-bg'));

    for (const width of widths.filter(w => (w <= 700) === (viewport.width <= 700))) {
      await page.setViewportSize({ width, height: 900 });
      const report = await page.evaluate(async () => {
        await document.fonts.ready;
        const h = document.querySelector('h1');
        const blocks = document.querySelectorAll('h1,h2,h3,h4,p,figcaption,.b-gap-card,.work-name,.b-meta,.b-section-mark,.case-footer-title,.contact-title');
        return {
          lines: Math.round(h.offsetHeight / parseFloat(getComputedStyle(h).lineHeight)),
          overflow: [...blocks].filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 2)
            .map(el => el.textContent.trim().slice(0, 60)),
          fontErrors: [...document.fonts].filter(f => f.status === 'error').map(f => f.family),
        };
      });
      const label = theme + ' ' + route + ' at ' + width;
      expect(report.fontErrors, label).toEqual([]);
      expect(report.overflow, label).toEqual([]);
      if (route === '/' && theme === 'architectural') expect(report.lines, label).toBe(3);
    }
  });
}
