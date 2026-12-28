import { resolveToken } from '../../scripts/tokens.mjs';
import { theme } from '../../src/styles/theme.mjs';
import { featuredCount, slugs } from '../../src/projects.mjs';
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route(/vimeo\.com\//, route => route.abort());
});

test('each contact link opens a keyboard-accessible dialog', async ({ page }) => {
  await page.goto('/');
  const dialog = page.getByRole('dialog');
  for (const link of await page.locator('[data-open-modal]').all()) {
    await link.click();
    await expect(dialog).toBeVisible();
    await expect(page.locator('#cmName')).toBeFocused();
    for (const id of ['cmEmail', 'cmMsg']) {
      await page.keyboard.press('Tab');
      await expect(page.locator('#' + id)).toBeFocused();
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(link).toBeFocused();
  }
});

test('Work disclosure reveals full-size cards in project order', async ({ page }) => {
  await page.goto('/');
  const summary = page.locator('.work-more summary');
  const visible = page.locator('.work-card:visible');
  await expect(visible).toHaveCount(Math.min(featuredCount, slugs.length));
  if (slugs.length <= featuredCount) return expect(summary).toHaveCount(0);

  await expect(summary).toHaveAccessibleName('Show more projects');
  await summary.press('Enter');
  await expect(summary).toHaveAccessibleName('Show fewer projects');
  await expect(visible).toHaveCount(slugs.length);
  const widths = await visible.evaluateAll(cards => cards.map(card => card.offsetWidth));
  expect(new Set(widths).size).toBe(1);
  await page.keyboard.press('Tab');
  await expect(visible.nth(featuredCount).locator('.work-cta')).toBeFocused();
  await summary.press('Space');
  await expect(visible).toHaveCount(featuredCount);
  await summary.click({ position: { x: 5, y: 25 } });
  await expect(visible).toHaveCount(slugs.length);
});

test('stacked cards align and the homepage keeps its reading width', async ({ page }) => {
  await page.goto('/');
  if (slugs.length > featuredCount) await page.locator('.work-more summary').click();
  for (const width of [320, 390, 640, 641, 759, 760, 768, 820, 900]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(page.locator('#dock a[href="#about"]')).toBeVisible();
    const columns = await page.locator('.work-card').evaluateAll(cards => cards.map(card =>
      ['.work-name', '.work-preview'].map(sel => card.querySelector(sel).getBoundingClientRect().left)));
    for (const [index, [title, image]] of columns.entries()) {
      if (width < 760) expect(title).toBeCloseTo(image, 0);
      else expect(title > image).toBe(index % 2 === 0);
    }
    for (const selector of ['.about-text', '.hero-sub-text']) {
      expect((await page.locator(selector).boundingBox()).width).toBeGreaterThan(width * .78);
    }
  }
});

test('case studies keep the article centered and clear the dock', async ({ page }) => {
  for (const path of slugs) {
    await page.goto('/' + path + '/', { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => document.fonts.ready);
    for (const width of [390, 701, 760, 761, 768, 1100]) {
      await page.setViewportSize({ width, height: 800 });
      const article = await page.locator('.b-article').boundingBox();
      const dock = await page.locator('#dock').boundingBox();
      const label = await page.locator('.b-hero-eyebrow').boundingBox();
      expect(label.y - dock.y - dock.height).toBeGreaterThan(15);
      expect(article.width).toBeGreaterThan(Math.min(700, width * .85));
      expect(article.x + article.width / 2).toBeCloseTo(width / 2, 0);
    }
  }
});

test('SplitSmart flow diagrams fit and can be selected by keyboard', async ({ page }) => {
  await page.goto('/splitsmart-case-study/');
  for (const width of [761, 760, 390]) {
    await page.setViewportSize({ width, height: 700 });
    const image = await page.locator('.b-flow-scroller img').first().boundingBox();
    expect(image.height).toBeLessThanOrEqual(490);
  }
  const next = page.locator('.b-flow-dots button').last();
  await next.press('Enter');
  await expect(next).toHaveAttribute('aria-current', 'true');
});

test('compact cards and About adapt across tablet boundaries', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  if (slugs.length > featuredCount) await page.locator('.work-more summary').click();
  for (const width of [760, 768, 820, 900, 901, 960, 961]) {
    await page.setViewportSize({ width, height: 900 });
    const cards = await page.locator('.work-card').evaluateAll(nodes => nodes.map(card => ({
      padding: getComputedStyle(card).paddingLeft,
      height: card.offsetHeight,
      fits: [...card.querySelectorAll('.work-footer, .work-tags')].every(el => el.scrollWidth <= el.clientWidth),
    })));
    for (const card of cards) {
      expect(card.fits).toBe(true);
      expect(card.padding).toBe(width <= 960 ? '16px' : '24px');
    }
    if (width <= 960) expect(cards[0].height + cards[1].height, String(width)).toBeLessThan(884);
  }
  for (const width of [1100, 1101, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const natural = width <= 1100 || theme === 'architectural';
    await expect(page.locator('.about-title br').first()).toHaveCSS('display', natural ? 'none' : 'inline');
    await expect(page.locator('.about-title')).toHaveCSS('text-wrap', natural ? 'balance' : 'wrap');
  }
});

test('homepage footer keeps navigation compact and contact accessible', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const footer = page.locator('.footer');
  await expect(footer.locator('[data-open-modal]')).toHaveCount(1);
  await expect(footer.locator('a[href="#contact"]')).toHaveCount(0);
  for (const width of [320, 370, 371, 390, 590, 640, 641, 900, 901, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const layout = await footer.evaluate(el => {
      const grid = el.querySelector('.footer-inner');
      return {
        columns: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
        overflow: [...el.querySelectorAll('.footer-inner, .footer-col, .footer-meta')]
          .some(item => item.scrollWidth > item.clientWidth + 1),
      };
    });
    expect(layout, String(width)).toEqual({ columns: width <= 370 ? 2 : width <= 900 ? 3 : 4, overflow: false });
  }
});

test('desktop study blocks align with dividers and mobile artwork keeps its inset', async ({ page, viewport }) => {
  for (const slug of slugs) {
    await page.goto('/' + slug + '/');
    const article = page.locator('.b-article');
    const width = async locator => (await locator.boundingBox()).width;
    if (viewport.width > 1100) {
      for (const size of [resolveToken('--width-case-content'), '820px']) {
        if (size === '820px') {
          await page.evaluate(value => document.documentElement.style.setProperty('--width-case-content', value), size);
        }
        await expect(article).toHaveCSS('width', size);
        const misaligned = await article.evaluate(root => {
          const { left, right } = root.querySelector('.b-section-mark').getBoundingClientRect();
          return [...root.querySelectorAll('.b-section > *')].filter(el => {
            const box = el.getBoundingClientRect();
            return box.width && (Math.abs(box.left - left) > 1 || Math.abs(box.right - right) > 1);
          }).map(el => el.className || el.localName);
        });
        expect(misaligned, slug).toEqual([]);
      }
    } else {
      const expected = viewport.width <= 700
        ? viewport.width - 2 * parseFloat(resolveToken('--feature-gutter-small'))
        : await width(article);
      for (const feature of await page.locator('.b-section > .b-feature').all()) {
        expect(await width(feature)).toBeCloseTo(expected, 0);
      }
      const paragraph = page.locator('.b-section > p').first();
      if (await paragraph.count()) expect(await width(paragraph)).toBe(await width(article));
    }
  }
});

test('Work fold keeps its label steady and reverses mid-animation', async ({ page }) => {
  test.skip(slugs.length <= featuredCount, 'No additional projects');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const fold = page.locator('.work-more');
  const summary = fold.locator('summary');
  await summary.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready);
  const widths = await summary.evaluate(el => {
    const details = el.parentElement;
    const label = el.firstElementChild;
    const before = label.getBoundingClientRect().width;
    el.click();
    const animation = details.getAnimations()[0];
    animation.pause();
    animation.currentTime = animation.effect.getTiming().duration / 2;
    const during = label.getBoundingClientRect().width;
    const height = details.offsetHeight;
    el.click();
    return { before, during, height, reversed: details.offsetHeight, closed: el.offsetHeight };
  });
  expect(widths.before).toBe(widths.during);
  expect(widths.height).toBeGreaterThan(widths.closed);
  expect(widths.reversed).toBe(widths.height);
  await expect(fold).not.toHaveAttribute('open');
  await summary.press('Enter');
  await expect(summary).toHaveAccessibleName('Show fewer projects');
  await expect(fold.locator('.work-grid')).not.toHaveAttribute('inert');
  await expect.poll(() => fold.evaluate(el => el.getAnimations().length)).toBe(0);
  await summary.press('Enter');
  await expect(fold).not.toHaveAttribute('open');
});
