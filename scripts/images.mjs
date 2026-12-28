import sharp from 'sharp';
import { resolveToken } from './tokens.mjs';
import { load } from 'cheerio';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Public URLs also serve as downloads and zoom sources. Add previews only
// to the static portfolio pages, leaving standalone demos and originals intact.
export async function buildImages({ dir, pages }) {
  const dist = fileURLToPath(dir);
  const caseWidth = resolveToken('--width-case-content');
  const cache = 'node_modules/.cache/portfolio-images';
  const output = join(dist, '_previews');
  await Promise.all([cache, output].map(path => mkdir(path, { recursive: true })));
  for (const { pathname } of pages) {
    const file = join(dist, pathname, 'index.html');
    let html = await readFile(file, 'utf8');
    const $ = load(html, { sourceCodeLocationInfo: true });
    // Work backwards so source offsets stay valid without reserializing scripts.
    for (const el of $('img[src]').toArray().reverse()) {
      const img = $(el);
      const url = new URL(img.attr('src'), 'https://portfolio.local/' + pathname);
      if (url.origin !== 'https://portfolio.local') continue;
      const bytes = await readFile(join(dist, decodeURIComponent(url.pathname)));
      const { width, height, format, pages: frames } = await sharp(bytes).metadata();
      const cover = img.closest('.b-cover').length > 0;
      if (!img.attr('width')) img.attr({ width: String(width), height: String(height) });
      img.attr({ loading: cover ? 'eager' : 'lazy', decoding: 'async' });
      if (cover) img.attr('fetchpriority', 'high');
      if (!img.attr('srcset') && ['png','jpeg','webp'].includes(format) && !(frames > 1) && width > 320) {
        const phone = img.hasClass('phone-slide-img');
        const maxWidth = img.closest('.b-article').length ? caseWidth : resolveToken('--width-article');
        const sizes = phone ? '193px' : cover ? 'min(100vw, 1100px)' : `min(100vw, ${maxWidth})`;
        const widths = phone ? [200, 400, 600] : [400, 800, 1200, cover ? 2200 : 1600];
        const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
        const variants = [];
        const quality = 90;
        for (const w of new Set(widths.map(w => Math.min(width, w)))) {
          const name = hash + '-' + w + '-q' + quality + '.webp';
          const path = join(cache, name);
          if (!existsSync(path)) await sharp(bytes).resize(w).webp({ quality }).toFile(path);
          await copyFile(path, join(output, name));
          variants.push('/_previews/' + name + ' ' + w + 'w');
        }
        // Intrinsically sized flow diagrams collapse to 300px under sizes=auto.
        const flow = img.closest('.b-flow-scroller').length > 0;
        img.attr({ srcset: variants.join(', '), sizes: flow ? '360px' : cover ? sizes : 'auto, ' + sizes });
      }
      const { startOffset, endOffset } = el.sourceCodeLocation;
      html = html.slice(0, startOffset) + $.html(el) + html.slice(endOffset);
    }
    await writeFile(file, html);
  }
}
