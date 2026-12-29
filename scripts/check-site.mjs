import config from '../astro.config.mjs';
import sharp from 'sharp';
import { projects, routes as urls } from '../src/projects.mjs';
import { theme } from '../src/styles/theme.mjs';
import { readFileSync, readdirSync } from 'node:fs';
import { load } from 'cheerio';
import assert from 'node:assert/strict';

const files = new Set(readdirSync('dist', { recursive: true }));
const routes = urls.map(url => url.slice(1) + 'index.html');
const pages = new Map(routes.map(path => [path, load(readFileSync('dist/' + path))]));
const absolute = path => new URL(path, config.site).href;
const sitemap = load(readFileSync('dist/sitemap.xml'), { xml: true });
assert.deepEqual(sitemap('loc').toArray().map(el => sitemap(el).text()), urls.map(absolute));
assert.ok(readFileSync('dist/robots.txt', 'utf8').includes('Sitemap: ' + absolute('/sitemap.xml')));
const errors = [];
const descriptions = new Set();
const titles = new Set();
let checked = 0;
for (const [path, $] of pages) {
  assert.equal($('html').attr('data-theme'), theme, path + ' theme differs from build setting');
  const ids = $('[id]').toArray().map(el => el.attribs.id);
  assert.equal(new Set(ids).size, ids.length, path + ' contains duplicate IDs');
  assert.equal($('main#main[tabindex="-1"]').length, 1, path + ' needs a focusable main landmark');
  const canonical = absolute('/' + path.replace(/index\.html$/, ''));
  const description = $('meta[name="description"]').attr('content')?.trim();
  assert.ok(description && !descriptions.has(description), path + ' requires a unique description');
  descriptions.add(description);
  const title = $('title').text().trim();
  assert.ok(title && !titles.has(title), path + ' requires a unique title');
  titles.add(title);
  assert.equal($('link[rel="canonical"]').attr('href'), canonical);
  assert.equal($('meta[property="og:url"]').attr('content'), canonical);
  const verification = $('head meta[name="google-site-verification"]');
  assert.equal(verification.length, path === 'index.html' ? 1 : 0, path + ' Search Console tag count');
  if (verification.length) assert.ok(verification.attr('content')?.trim(), 'Missing Search Console token');
  const slug = path === 'index.html' ? 'portfolio' : path.split('/')[0];
  const preview = '/share/' + slug + '.jpg';
  for (const [field, value] of Object.entries({ title, description, image: absolute(preview) })) {
    assert.equal($('meta[property="og:' + field + '"]').attr('content'), value);
    assert.equal($('meta[name="twitter:' + field + '"]').attr('content'), value);
  }
  assert.ok($('meta[property="og:image:alt"]').attr('content'));
  const { width, height, format } = await sharp('dist' + preview).metadata();
  assert.deepEqual([width, height, format], [1200, 630, 'jpeg']);
  const page = new URL(path, 'https://portfolio.local/');
  for (const selector of ['title', 'h1', 'main#main h1', 'a.skip-link[href="#main"]', 'nav#dock', path === 'index.html' ? '#contactForm' : '.case-footer']) {
    assert.equal($(selector).length, 1, path + ' requires one ' + selector);
  }
  if (path === 'index.html') {
    const work = $('.work-cta').toArray().map(el => $(el).attr('href'));
    assert.deepEqual(work, urls.slice(1));
    const withPlans = new Set(projects.filter(p => p.plan).map(p => '/' + p.slug + '/'));
    assert.deepEqual($('.product-plan').toArray().map(el => $(el).attr('href')),
      work.filter(href => withPlans.has(href)), 'CAD rotation must follow homepage Work order');
  } else {
    for (const selector of ['.b-opening h1', '.b-cover .b-cover-image', '.b-hero-sub', '.b-meta', '.b-toc', '.b-article', '.zoom-hint']) {
      assert.equal($(selector).length, 1, path + ' requires one ' + selector);
    }
    const artwork = $('.b-cover .b-cover-image');
    assert.ok(artwork.is('img, [role="img"]'), path + ' needs an accessible cover');
    const label = artwork.attr(artwork.is('img') ? 'alt' : 'aria-label');
    assert.ok(label?.trim(), path + ' needs descriptive cover alt text');
    const next = routes.indexOf(path) % projects.length;
    const nextLink = $('.case-footer-cta');
    assert.equal(nextLink.length, 1, path + ' needs one next case study link');
    assert.equal(nextLink.attr('href'), urls[next + 1]);
    assert.equal(nextLink.clone().children().remove().end().text().trim(),
      'View ' + projects[next].name.replaceAll('*', ''), path + ' next study label');
    for (const figure of $('figure.b-figure')) {
      assert.equal($(figure).children('figcaption').length, 1, path + ' requires one caption per figure');
    }
    for (const gallery of $('[data-gallery]')) {
      const slides = $(gallery).find('.swiper-slide');
      assert.ok(slides.length > 1, path + ' needs at least two slides');
      assert.equal($(gallery).find('[data-slider-caption]').text(), slides.first().attr('data-caption'));
      assert.equal($(gallery).find('[data-slider-next]').length, 1);
      assert.equal($(gallery).find('[data-slider-prev]').length, 1);
    }
    const sections = $('.case-study .b-article > .b-section');
    const links = $('.case-study .b-toc-list a');
    assert.ok(sections.length && sections.length === links.length, path + ' section index mismatch');
    sections.each((index, section) => {
      const target = $(section).is('.b-reflection') ? $(section) : $(section).children('.b-section-mark');
      assert.equal(links.eq(index).attr('href'), '#' + target.attr('id'), path + ' section order');
      assert.equal(links.eq(index).find('.num').text(), String(index + 1).padStart(2, '0'));
    });
  }
  for (const el of $('img')) {
    const img = $(el);
    assert.ok(img.is('[alt]'), path + ' missing alt attribute for ' + img.attr('src'));
    const cover = img.closest('.b-cover').length > 0;
    assert.ok(+img.attr('width') && +img.attr('height'), path + ' missing image dimensions');
    assert.equal(img.attr('loading'), cover ? 'eager' : 'lazy');
    if (cover || img.closest('.work-preview').length) assert.ok(img.attr('srcset'), path + ' missing previews');
    for (const variant of (img.attr('srcset') || '').split(',').filter(Boolean)) {
      const preview = variant.trim().split(' ')[0];
      assert.ok(files.has(preview.slice(1)), 'Missing preview ' + preview);
    }
  }
  for (const el of $('[src], [href], [poster]')) {
    for (const key of ['src', 'href', 'poster']) {
      const value = $(el).attr(key);
      if (!value) continue;
      const url = new URL(value, page);
      if (url.origin !== page.origin) continue;
      const target = decodeURIComponent(url.pathname.slice(1)) + (url.pathname.endsWith('/') ? 'index.html' : '');
      checked++;
      if (!files.has(target)) errors.push(path + ' → ' + value);
      const doc = pages.get(target);
      if (doc && url.hash && !doc('[id]').toArray().some(node => node.attribs.id === decodeURIComponent(url.hash.slice(1)))) {
        errors.push(path + ' → ' + value);
      }
    }
  }
}
assert.deepEqual(errors, [], 'Broken local references: ' + errors.join(', '));
console.log(`Verified ${pages.size} pages and ${checked} local references.`);
