import { readFileSync } from 'node:fs';
import postcss from 'postcss';
import { fontCSS } from '../src/styles/fonts.mjs';

export const sheets = ['tokens.css', 'semantic.css'];
export const css = [fontCSS, ...sheets.map(name => readFileSync('src/styles/' + name, 'utf8'))].join('\n');
export const tokens = new Map();
postcss.parse(css).walkDecls(({ prop, value }) => {
  if (prop.startsWith('--preview-')) throw Error('Keep project backgrounds on .work-preview');
  if (tokens.has(prop)) throw Error('Duplicate token ' + prop);
  tokens.set(prop, value);
});

// Resolve the simple var(--name) references used by the foundations.
export function resolveToken(key, path = []) {
  if (!tokens.has(key)) throw Error('Undefined token ' + key);
  if (path.includes(key)) throw Error('Token cycle ' + [...path, key].join(' → '));
  return tokens.get(key).replace(/var\(\s*(--[\w-]+)\s*\)/g,
    (_, ref) => resolveToken(ref, [...path, key]));
}
for (const key of tokens.keys()) resolveToken(key);
