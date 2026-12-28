import { routes } from '../../src/projects.mjs';
import { test, expect } from '@playwright/test';
import { resolveToken } from '../../scripts/tokens.mjs';

const accents = ['accent', 'accent-display', 'accent-text', 'accent-on-dark', 'dock-hover']
  .map(name => resolveToken('--' + name));

async function checkAccents(page) {
  const report = await page.evaluate(values => {
    const probe = document.createElement('span');
    document.body.append(probe);
    const colors = values.map(value => {
      probe.style.color = value;
      return getComputedStyle(probe).color;
    });
    probe.remove();
    const luminance = rgb => rgb.match(/\d+/g).slice(0, 3).reduce((sum, channel, i) => {
      const c = Number(channel) / 255;
      return sum + [0.2126, 0.7152, 0.0722][i] * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    }, 0);
    const failures = [];
    let checked = 0;
    for (const el of document.querySelectorAll('body *')) {
      if (!el.getClientRects().length || ![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
      const { color, fontSize } = getComputedStyle(el);
      let bg = 'transparent';
      for (let parent = el; parent; parent = parent.parentElement) {
        bg = getComputedStyle(parent).backgroundColor;
        if (bg.startsWith('rgb(')) break;
      }
      if (!colors.includes(color) && !colors.includes(bg)) continue;
      const [dark, light] = [color, bg].map(luminance).sort((a,b) => a-b);
      const ratio = (light + 0.05) / (dark + 0.05);
      checked++;
      if (!(ratio >= (parseFloat(fontSize) >= 24 ? 3 : 4.5))) {
        failures.push({ text: el.textContent.trim().slice(0, 50), color, bg, fontSize, ratio });
      }
    }
    return { checked, failures };
  }, accents);
  expect(report.checked).toBeGreaterThan(0);
  expect(report.failures).toEqual([]);
}

for (const route of routes) {
  test('accent text and controls ' + route, async ({ page }) => {
    await page.route(/vimeo\.com\//, route => route.abort());
    await page.goto(route);
    await page.addStyleTag({ content: '* { transition: none !important; scroll-behavior: auto !important; }' });
    await checkAccents(page);
    const control = page.locator('.b-hero-cta, .phone-slider-nav[data-slider-next], .footer-col a').first();
    await (await control.count() ? control : page.locator('.case-footer-cta')).hover();
    await checkAccents(page);
    if (route === '/') {
      await page.locator('.contact-cta').click();
      await expect(page.locator('.modal-eyebrow')).toBeVisible();
      await checkAccents(page);
    }
  });
}
