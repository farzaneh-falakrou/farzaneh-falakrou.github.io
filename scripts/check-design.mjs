import { readFileSync, readdirSync } from 'node:fs';
import postcss from 'postcss';

const dir = 'src/styles/';
const parse = name => postcss.parse(readFileSync(dir + name, 'utf8'), { from: dir + name });
const tokens = new Map();
const errors = [];
parse('tokens.css').walkDecls(({ prop, value }) => {
  if (prop.startsWith('--preview-')) errors.push('Keep project backgrounds on .work-preview');
  if (tokens.has(prop)) errors.push('Duplicate token ' + prop);
  tokens.set(prop, value);
});

for (const name of readdirSync(dir).filter(n => n.endsWith('.css') && n !== 'tokens.css')) {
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
if (errors.length) throw Error(errors.join('\n'));
console.log('Design checks passed for ' + tokens.size + ' tokens.');
