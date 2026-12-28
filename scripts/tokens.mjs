import { theme } from '../src/styles/theme.mjs';
import { readFileSync } from 'node:fs';
import postcss from 'postcss';
import { fontCSS } from '../src/styles/fonts.mjs';

export const sheets = ['tokens.css', 'semantic.css'];
const base = [fontCSS, ...sheets.map(name => readFileSync('src/styles/' + name, 'utf8'))].join('\n');
export const tokens = new Map();
postcss.parse(base).walkDecls(({ prop, value }) => {
  if (prop.startsWith('--preview-')) throw Error('Keep project backgrounds on .work-preview');
  if (tokens.has(prop)) throw Error('Duplicate token ' + prop);
  tokens.set(prop, value);
});

const preset = theme === 'default' ? '' : readFileSync('src/styles/themes/' + theme + '.css', 'utf8');
if (preset) {
  const rules = postcss.parse(preset).nodes.filter(n => n.type !== 'comment');
  if (rules.length !== 1 || rules[0].selector !== ':root[data-theme="' + theme + '"]')
    throw Error('A preset must contain one root rule');
  const seen = new Set();
  for (const decl of rules[0].nodes) {
    if (decl.type === 'comment') continue;
    if (decl.type !== 'decl' || decl.important || !tokens.has(decl.prop) || seen.has(decl.prop))
      throw Error('Expected a unique existing token in ' + theme + ' at ' + decl.source.start.line);
    seen.add(decl.prop);
    tokens.set(decl.prop, decl.value);
  }
}
export const css = base + '\n' + preset;

// Resolve the simple var(--name) references used by the foundations.
export function resolveToken(key, path = []) {
  if (!tokens.has(key)) throw Error('Undefined token ' + key);
  if (path.includes(key)) throw Error('Token cycle ' + [...path, key].join(' → '));
  return tokens.get(key).replace(/var\(\s*(--[\w-]+)\s*\)/g,
    (_, ref) => resolveToken(ref, [...path, key]));
}
for (const key of tokens.keys()) resolveToken(key);
