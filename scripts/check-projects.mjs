import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { projects } from '../src/projects.mjs';

const slugs = new Set();
const orders = new Set();
const text = value => typeof value === 'string' && value.trim().length > 0;
for (const project of projects) {
  const { slug, image, plan } = project;
  assert.match(slug, /^[a-z0-9][a-z0-9_-]*$/, 'Invalid project slug');
  assert.ok(!['index', 'portfolio', 'share'].includes(slug), 'Reserved route or share image name: ' + slug);
  assert.ok(!slugs.has(slug), 'Duplicate project slug: ' + slug);
  slugs.add(slug);
  assert.ok(existsSync('src/pages/' + slug + '.astro'), 'Missing src/pages/' + slug + '.astro');

  for (const field of ['name', 'summary', 'description', 'teaser', 'image', 'alt', 'year', 'stats', 'backdrop']) {
    assert.ok(text(project[field]), slug + ' needs a nonempty ' + field);
  }
  for (const field of ['name', 'description', 'teaser']) {
    assert.equal(project[field].split('*').length % 2, 1, slug + ' has unpaired emphasis in ' + field);
  }
  assert.ok(Array.isArray(project.tags) && project.tags.length && project.tags.every(text), slug + ' needs tags');
  assert.ok(Number.isFinite(project.scale) && project.scale > 0, slug + ' needs a positive artwork scale');
  assert.ok(!image.startsWith('/') && !image.split('/').includes('..'), slug + ' needs a project-relative image');
  assert.ok(existsSync('public/' + slug + '/' + image), 'Missing public/' + slug + '/' + image);

  if (!plan) continue;
  assert.ok(Number.isInteger(plan.order) && !orders.has(plan.order), slug + ' needs a unique integer plan order');
  orders.add(plan.order);
  assert.ok(Array.isArray(plan.layers) && plan.layers.length === 3 && plan.layers.every(text), slug + ' needs three plan labels');
  assert.ok(existsSync('src/assets/plans/' + plan.asset + '.svg'), slug + ' is missing its drawing');
}
console.log('Checked ' + slugs.size + ' project entries and ' + orders.size + ' drawings.');
