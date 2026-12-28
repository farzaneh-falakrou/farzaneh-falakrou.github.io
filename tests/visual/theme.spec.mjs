import { routes } from '../../src/projects.mjs';
import { test, expect } from '@playwright/test';
import { theme } from '../../src/styles/theme.mjs';
import { resolveToken } from '../../scripts/tokens.mjs';
import { channels } from '../../scripts/contrast.mjs';

const rgb = key => 'rgb(' + channels(resolveToken(key)).join(', ') + ')';
const widths = [320, 360, 375, 390, 430, 640, 641, 700, 701, 768, 1024, 1100, 1101, 1280, 1281, 1440, 1920];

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
    for (const emphasis of await heading.locator('em').all()) {
      await expect(emphasis).toHaveCSS('font-style', resolveToken('--style-emphasis'));
    }
    const control = page.locator('.dock-cta');
    await expect(control).toHaveCSS('color', rgb('--on-accent'));
    const footer = page.locator('.footer, .case-footer');
    await expect(footer).toHaveCSS('background-color', rgb('--footer-bg'));

    if (route !== '/') {
      const suffix = viewport.width <= 700 ? '-small' : viewport.width > 1280 ? '-wide' : '';
      await expect(heading).toHaveCSS('max-width', resolveToken('--case-title-width'));
      await expect(heading).toHaveCSS('text-wrap-style', 'balance');
      await expect(heading).toHaveCSS('margin-bottom', resolveToken('--case-title-gap' + suffix));
      const cover = page.locator('.b-cover');
      const opening = page.locator(suffix ? '.b-opening' : '.b-hero');
      await expect(opening).toHaveCSS('padding-top', resolveToken('--case-intro-top' + suffix));
      if (suffix === '-wide') {
        await expect(opening).toHaveCSS('display', 'grid');
        await expect(cover).toHaveCSS('margin-top', '0px');
      } else {
        await expect(cover).toHaveCSS(suffix ? 'margin-bottom' : 'margin-top', resolveToken('--case-cover-gap' + suffix));
      }
      await expect(page.locator('.b-cover-image')).toBeInViewport();
      for (const card of await page.locator('.b-gap-card').all()) {
        const title = card.locator('.b-gap-title');
        await expect(title).toHaveCSS('color', rgb('--ink'));
        await expect(title).toHaveCSS('font-weight', resolveToken('--weight-heading'));
        await expect(card).toHaveCSS('border-radius', parseFloat(resolveToken('--radius-panel')) + 'px');
      }
    }
    if (route.includes('homelon')) {
      await expect(page.locator('.b-story-card .num')).toHaveCount(4);
      await expect(page.locator('.b-story-card :is(svg,img)')).toHaveCount(0);
    }
    if (route.includes('top_notch')) {
      await expect(page.locator('.b-persona img')).toHaveCount(2);
      await expect(page.locator('.b-story-card .num')).toHaveCount(0);
    }
    for (const width of widths.filter(w => (w <= 700) === (viewport.width <= 700))) {
      await page.setViewportSize({ width, height: 900 });
      if (route !== '/') {
        const [title, image, summary, meta] = await page.locator('.b-hero h1, .b-hero-sub, .b-cover, .b-meta')
          .evaluateAll(([title, summary, image, meta]) => [title, image, summary, meta].map(el => el.getBoundingClientRect().toJSON()));
        if (width > 1280) {
          expect(title.right).toBeLessThan(image.left);
          expect(image.bottom).toBeLessThan(meta.top);
          expect(title.left).toBeCloseTo(meta.left + parseFloat(await page.locator('.b-meta').evaluate(el => getComputedStyle(el).paddingLeft)), 0);
        } else if (width <= 700) {
          expect(title.bottom).toBeLessThan(image.top);
          expect(image.bottom).toBeLessThan(summary.top);
        } else {
          expect(summary.bottom).toBeLessThan(image.top);
          expect(title.left + title.width / 2).toBeCloseTo(width / 2, 0);
        }
      }
      const report = await page.evaluate(async () => {
        await document.fonts.ready;
        const h = document.querySelector('h1');
        const blocks = document.querySelectorAll('h1,h2,h3,h4,p,figcaption,.b-gap-card,.b-story-card,.b-persona,.b-quote,.b-aside,.b-table,.work-name,.b-meta,.b-section-mark,.case-footer-title,.contact-title');
        return {
          articleWidth: document.querySelector('.b-article')?.getBoundingClientRect().width,
          invalidResults: [...document.querySelectorAll('.b-table td:last-child')].filter(cell => {
            const range = document.createRange();
            range.selectNodeContents(cell);
            return range.getClientRects().length !== 1 || getComputedStyle(cell).textAlign !== 'right';
          }).map(cell => cell.textContent),
          lines: Math.round(h.offsetHeight / parseFloat(getComputedStyle(h).lineHeight)),
          overflow: [...blocks].filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 2)
            .map(el => el.textContent.trim().slice(0, 60)),
          fontErrors: [...document.fonts].filter(f => f.status === 'error').map(f => f.family),
        };
      });
      const label = theme + ' ' + route + ' at ' + width;
      if (route !== '/' && width > 1100) expect(report.articleWidth, label).toBeGreaterThan(650);
      expect(report.fontErrors, label).toEqual([]);
      expect(report.invalidResults, label).toEqual([]);
      expect(report.overflow, label).toEqual([]);
      if (route === '/' && theme === 'architectural') expect(report.lines, label).toBe(3);
    }
  });
}

// Prove a single theme-level override reaches every section, including new studies.
test('shared study classes respond to spacing and type tokens without project IDs', async ({ page, viewport }) => {
  await page.route(/vimeo\.com\//, route => route.abort());
  for (const route of routes.slice(1)) {
    await page.goto(route);
    const results = await page.evaluate(() => {
      const root = document.querySelector('.case-study');
      root.removeAttribute('id');
      const style = document.documentElement.style;
      style.setProperty('--section-label-gap', '19px');
      style.setProperty('--section-gap', '73px');
      style.setProperty('--section-gap-small', '47px');
      style.setProperty('--type-label', '15px');
      const marks = [...root.querySelectorAll('.b-section-mark')];
      const sections = [...root.querySelectorAll('.b-section + .b-section')];
      return {
        marks: marks.length,
        gaps: [...new Set(marks.map(mark => getComputedStyle(mark).marginBottom))],
        sizes: [...new Set(marks.map(mark => getComputedStyle(mark.querySelector('.label')).fontSize))],
        spacing: [...new Set(sections.map(section => getComputedStyle(section).marginTop))],
      };
    });
    expect(results.marks, route).toBeGreaterThan(0);
    expect(results.gaps, route).toEqual(['19px']);
    expect(results.sizes, route).toEqual(['15px']);
    expect(results.spacing, route).toEqual([viewport.width <= 700 ? '47px' : '73px']);
  }
});
