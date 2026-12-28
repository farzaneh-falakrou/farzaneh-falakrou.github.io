import { contrastRatio } from './contrast.mjs';
import { sheets, tokens, resolveToken } from './tokens.mjs';
import { readFileSync, readdirSync } from 'node:fs';
import postcss from 'postcss';

const dir = 'src/styles/';
const parse = name => postcss.parse(readFileSync(dir + name, 'utf8'), { from: dir + name });
const errors = [];

for (const name of readdirSync(dir).filter(n => n.endsWith('.css') && !sheets.includes(n))) {
  const sheet = parse(name);
  sheet.walkDecls(decl => {
    const { prop, value } = decl;
    const fail = msg => errors.push(name + ':' + decl.source.start.line + ' ' + msg);
    for (const [, token] of value.matchAll(/var\(\s*(--[\w-]+)/g)) {
      // Popover arrows and the wordmark dot are positioned in JavaScript.
      if (!tokens.has(token) && !['--dx-h', '--arrow-x'].includes(token)) fail('Undefined ' + token);
    }
    const previewBackground = name === 'home.css' && prop === 'background' &&
      /^\.work-preview(?:\[data-project="[\w-]+"\])?$/.test(decl.parent.selector);
    if (!previewBackground && /#[a-f\d]{3,8}\b/i.test(value)) fail('Use a color token for ' + value);
    if (['font-family', 'font'].includes(prop) && value !== 'inherit' && !value.includes('var('))
      fail('Use a shared font role');
    if (prop === 'font-style' && value === 'italic') fail('Use --style-emphasis');
    if (prop === 'color' && /var\(\s*--accent\s*[,)]/.test(value))
      fail('Use --accent-text, --accent-display or --accent-on-dark for text');
    if (['font-size','border-radius'].includes(prop) && /\dpx/.test(value)) fail('Use a token for ' + prop);
    if (/^(margin|padding|gap|column-gap|row-gap)(-|$)/.test(prop)) {
      for (const [, size] of value.matchAll(/(?:^|\s)(\d+)px/g)) {
        if (tokens.has('--space-' + size)) fail('Use --space-' + size);
      }
    }
  });
  if (!['case-study.css', 'case-layout.css'].includes(name)) {
    sheet.walkRules(rule => {
      if (/\.(b-hero|b-meta|b-toc|case-footer)(?:\s|$)/.test(rule.selector) && rule.parent.type === 'root')
        errors.push(name + ' duplicates a shared selector ' + rule.selector);
    });
  }
}
for (const [foreground, backgrounds, minimum] of [
  ['accent-text', ['bg', 'surface'], 4.5],
  ['accent-display', ['bg', 'surface'], 3],
  ['accent-indicator', ['bg', 'surface'], 3],
  ['accent-on-dark', ['ink', 'ink-2'], 4.5],
  ['on-accent', ['accent'], 4.5],
  ['ink', ['dock-hover'], 4.5],
  ['footer-text', ['footer-bg'], 4.5],
  ['footer-accent', ['footer-bg'], 4.5],
  ['accent-text', ['accent-soft'], 3],
]) {
  for (const background of backgrounds) {
    const ratio = contrastRatio(resolveToken('--' + foreground), resolveToken('--' + background));
    if (ratio < minimum) errors.push(foreground + ' on ' + background + ' needs ' + minimum + ':1 contrast');
  }
}
if (errors.length) throw Error(errors.join('\n'));
console.log('Design checks passed for ' + tokens.size + ' tokens.');
