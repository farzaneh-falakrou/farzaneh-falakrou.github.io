import { theme } from '../src/styles/theme.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import postcss from 'postcss';
import { channels, contrastRatio } from './contrast.mjs';
import { resolveToken } from './tokens.mjs';

if (theme !== 'default') throw Error('This command updates the default palette. Edit the selected preset in src/styles/themes instead.');
const args = process.argv.slice(2);
const [seed, ...extra] = args.filter(arg => arg !== '--dry-run');
if (!seed || extra.length) throw Error('Usage: npm run theme:accent -- "#126ac5" [--dry-run]');
const source = channels(seed);
const token = name => resolveToken('--' + name);
const hex = values => '#' + values.map(n => Math.round(n).toString(16).padStart(2, '0')).join('');

// Move only as far toward white or black as needed for each background.
function shade(target, backgrounds, minimum) {
  for (let step = 0; step <= 255; step++) {
    const candidate = hex(source.map(n => n + (target - n) * step / 255));
    if (backgrounds.every(bg => contrastRatio(candidate, bg) >= minimum)) return candidate;
  }
  throw Error('No matching shade for ' + backgrounds.join(', '));
}
const accent = shade(255, [token('ink'), token('ink-2')], 4.5);
const tint = amount => hex(channels(accent).map(n => n + (255 - n) * amount));
const light = [token('bg'), token('surface')];
const colors = new Map([
  ['--accent', accent],
  ['--accent-display', shade(0, light, 3.25)],
  ['--accent-text', shade(0, [...light, tint(.76)], 4.6)],
  ['--accent-soft', tint(.76)],
  ['--dock-hover', tint(.45)],
]);
const file = 'src/styles/tokens.css';
const sheet = postcss.parse(readFileSync(file, 'utf8'));
for (const [name, value] of colors) {
  let found = false;
  sheet.walkDecls(name, decl => { found = true; decl.value = value; });
  if (!found) throw Error('Missing token ' + name);
  console.log(name, resolveToken(name), '→', value);
}
if (!args.includes('--dry-run')) writeFileSync(file, sheet.toString());
