import { theme } from '../src/styles/theme.mjs';
import { readFileSync, readdirSync } from 'node:fs';
import { load } from 'cheerio';
import assert from 'node:assert/strict';

const files = new Set(readdirSync('dist', { recursive: true }));
const routes = [
  'index.html',
  'dino_studio_case_study/index.html',
  'homelon_case_study/index.html',
  'splitsmart-case-study/index.html',
  'top_notch_case_study/index.html',
];
const pages = new Map(routes.map(path => [path, load(readFileSync('dist/' + path))]));
const errors = [];
let checked = 0;
for (const [path, $] of pages) {
  assert.equal($('html').attr('data-theme'), theme, path + ' theme differs from build setting');
  const page = new URL(path, 'https://portfolio.local/');
  for (const selector of ['title', 'h1', 'nav#dock', path === 'index.html' ? '#contactForm' : '.case-footer']) {
    assert.equal($(selector).length, 1, path + ' requires one ' + selector);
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
