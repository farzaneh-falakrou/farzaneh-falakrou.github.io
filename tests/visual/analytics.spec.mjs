import { test, expect } from '@playwright/test';
import { routes } from '../../src/projects.mjs';

// Keep all tracker requests inside Playwright, including on configuration errors.
test.beforeEach(async ({ page }) => {
  await page.route('https://**', route => route.abort());
});

test('local previews never request Umami', async ({ page }) => {
  const requests = [];
  page.on('request', request => {
    if (request.url().includes('umami.is')) requests.push(request.url());
  });
  for (const path of routes) await page.goto(path);
  expect(requests).toEqual([]);
});

test('production analytics respect privacy and count case depth once', async ({ page, baseURL }) => {
  const events = [];
  let loads = 0;
  // Simulate the published origin without connecting to the live site.
  await page.route(baseURL + '/**', async route => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const response = await route.fetch();
    const html = await response.text();
    await route.fulfill({ response, body: html.replace(/(<link rel="canonical" href=")https:\/\/[^/]+/, '$1' + baseURL) });
  });
  await page.route('https://cloud.umami.is/script.js', route => {
    loads++;
    return route.fulfill({ contentType: 'application/javascript', body: `
      window.umami = { track(name, data) {
        const payload = window.umamiConfig.beforeSend('event', { name, data, url: location.href });
        return fetch('https://gateway.umami.is/api/send', { method: 'POST', body: JSON.stringify({payload}) });
      }};
      window.umami.track();
    ` });
  });
  await page.route('https://gateway.umami.is/api/send', route => {
    if (route.request().method() === 'POST') events.push(route.request().postDataJSON().payload);
    return route.fulfill({ json: {}, headers: { 'Access-Control-Allow-Origin': '*' } });
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'doNotTrack', { value: location.search === '?private' ? '1' : '0' });
  });
  await page.goto('/?private');
  expect(loads).toBe(0);
  await page.goto('/?utm_source=linkedin&email=private#work');
  await expect.poll(() => events.length).toBe(1);
  expect(events[0].url).toBe(baseURL + '/?utm_source=linkedin');
  await page.locator('.contact-cta').click();
  await expect.poll(() => events.map(e => e.name)).toContain('contact-open');
  await page.goto('/dino_studio_case_study/');
  await page.waitForFunction(() => window.umami);
  await page.locator('.b-hero-cta').evaluate(el => el.addEventListener('click', e => e.preventDefault()));
  await page.locator('.b-hero-cta').click();
  await expect.poll(() => events.map(e => e.name)).toContain('prototype-click');
  for (const end of [true, false, true]) {
    await page.evaluate(bottom => scrollTo({ top: bottom ? document.body.scrollHeight : 0, behavior: 'instant' }), end);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  }
  await expect.poll(() => events.filter(e => e.name === 'case-depth').map(e => e.data.percent).sort())
    .toEqual([25, 50, 75, 90]);
  expect(loads).toBe(2);
});
