import { faceCSS } from '../src/styles/fonts.mjs';
import { theme } from '../src/styles/theme.mjs';
import { contrastPairs, contrastRatio } from './contrast.mjs';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { load } from 'cheerio';
import { css, tokens, resolveToken } from './tokens.mjs';
import assert from 'node:assert/strict';

const read = path => readFileSync(path, 'utf8');
const family = role => resolveToken('--font-' + role).split(',')[0].replaceAll("'", '');
const fonts = '<style>' + faceCSS.replace(/url\(([^)]+)\)/g, (_, url) =>
  'url(data:font/woff2;base64,' + readFileSync('dist' + url, 'base64') + ')') + '</style>';
const home = load(read('dist/index.html'));
const study = load(read('dist/splitsmart-case-study/index.html'));
assert.equal(home('html').attr('data-theme'), theme, 'Rebuild with the selected theme before generating the guide');
const sample = ($, selector, base = '/') => {
  const block = $(selector).first().clone();
  assert(block.length, 'Missing guide example ' + selector);
  block.find('img').each((_, el) => {
    const path = new URL($(el).attr('src'), 'https://portfolio.local' + base).pathname;
    const mime = /\.jpe?g$/i.test(path) ? 'image/jpeg' : 'image/png';
    const data = readFileSync('dist' + path).toString('base64');
    $(el).removeAttr('srcset sizes').attr('src', 'data:' + mime + ';base64,' + data);
  });
  return $.html(block);
};

// Embed Astro's compiled styles and fragments without executing page scripts.
function frame($, title, body) {
  const styles = $('link[rel=stylesheet][href^="/_astro/"]').toArray()
    .map(link => read('dist' + $(link).attr('href'))).join('\n') + $('style').text().replace(faceCSS, '');
  const doc = `<!doctype html><html lang="en" data-theme="${theme}"><head><meta charset="utf-8">${fonts}
    <style>${styles}html,body{min-height:0}body{display:flow-root}#demo{display:flow-root}
    .work-card{margin:18px}.b-article{margin:40px auto;padding:0 20px}</style>
    </head><body><div id="demo">${body}</div></body></html>`;
  return `<iframe title="${title}" sandbox="allow-same-origin" srcdoc="${doc.replaceAll('&','&amp;').replaceAll('"','&quot;')}"></iframe>`;
}
const hero = frame(home, "Homepage project drawings", sample(home,".hero"));
const homeFooter = frame(home, 'Homepage footer', sample(home,'.footer'));
const preview = frame(home, 'Homepage project card', sample(home,'.work-card'));
const moreWork = home('.work-more').length
  ? frame(home, 'More projects disclosure', sample(home, '.work-more'))
  : '';
const article = frame(study, 'Case study opening and article', `<div class="case-study case-study--serif-emphasis">
  ${sample(study,'.b-opening','/splitsmart-case-study/')}${sample(study,'.b-meta')}
  <article class="b-article">${sample(study,'.b-article section')}</article></div>`);
const beauty = load(read('dist/top_notch_case_study/index.html'));
const property = load(read('dist/homelon_case_study/index.html'));
const evidence = frame(study, 'Field note, results and participant quotes', `<div class="case-study case-study--serif-emphasis"><article class="b-article">
  ${sample(study,'.b-aside')}${sample(study,'.b-table')}${sample(study,'.b-quotes')}
</article></div>`);
const cards = frame(beauty, 'Research, stories and personas', `<div class="case-study"><article class="b-article">
  ${sample(beauty,'.b-gaps')}${sample(beauty,'.b-quote')}${sample(property,'.b-stories')}
  ${sample(beauty,'.b-stories','/top_notch_case_study/')}
</article></div>`);
const footer = frame(study, 'Next project and links', sample(study,'.case-footer'));
const dock = frame(home, 'Navigation', '<div style="height:140px">' + sample(home,'.brand') + sample(home,'.dock') + '</div>');
const list = (test, render) => [...tokens].filter(([key,v]) => test(key,v)).map(([key,v]) => render(key,v)).join('');
// Opt in by role so a utility or a project color cannot become a brand swatch.
const palette = [
  ['bg', 'Canvas'], ['surface', 'Card surface'], ['ink', 'Text and dark sections'],
  ['accent', 'Graphic accent'], ['accent-display', 'Large type'], ['accent-text', 'Small accents'], ['muted', 'Secondary text'], ['line', 'Divider'],
];
const swatches = palette.map(([name, label]) => {
  const key = '--' + name;
  assert(tokens.has(key), 'Missing palette token ' + key);
  return `<div><div class="color" style="background:var(${key})"></div>
    <strong>${label}</strong><br><code>${key}</code><br>${resolveToken(key)}</div>`;
}).join('');
const spacing = list(k => k.startsWith('--space-'), (k,v) =>
  `<div><code>${k}</code><div class="measure" style="width:var(${k})"></div></div>`);
const corners = list(k => k.startsWith('--radius-'), (k,v) =>
  `<div><div class="corner" style="border-radius:var(${k})"></div><code>${k}</code></div>`);
const inventory = list(() => true, (k,v) => `<div><code>${k}</code><span>${v}</span></div>`);
const contrast = contrastPairs.flatMap(([a, backgrounds]) => backgrounds.map(b => {
  const ratio = contrastRatio(resolveToken('--' + a), resolveToken('--' + b));
  return `<div><code>${a} on ${b}</code><span>${ratio.toFixed(2)}:1 · ${ratio>=4.5?'Normal text':ratio>=3?'Large text only':'Below 3:1'}</span></div>`;
})).join('');
const page = `<!doctype html><html lang="en" data-theme="${theme}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Farzaneh Falakrou · Design system</title>
${fonts}
<style>${css}${read('scripts/guide.css')}</style>
<header><b>farzaneh<i>.</i></b><small>Design system &nbsp; / &nbsp; Local reference</small></header>
<h1>Portfolio <em>foundations</em></h1>
<p>Current styles from the homepage and published case studies. The components below come from the built site. Links are disabled in this reference.</p>
<nav><a href="#color">Color</a><a href="#type">Type</a><a href="#space">Spacing &amp; shape</a><a href="#components">Components</a><a href="#review">Review</a><a href="#tokens">All ${tokens.size} tokens</a></nav>
<section id="color"><h2>01 &nbsp; Website palette · ${theme}</h2><p>Use <code>--accent-text</code> for labels and links on light backgrounds. Reserve <code>--accent-display</code> for large text and <code>--accent-indicator</code> for controls on light backgrounds. Use <code>--accent-on-dark</code> on ink. Pair fills with <code>--on-accent</code>. The accent generator edits the default palette only. Preview a replacement with <code>npm run theme:accent -- "#126ac5" --dry-run</code>. Remove <code>--dry-run</code> to update the palette. Change typefaces in <code>src/styles/fonts.mjs</code>.</p>
<div class="grid">${swatches}</div>
<p>Product interfaces keep their own colors. Edit card artwork, order and next links in <code>src/projects.mjs</code>. Those colors stay with the project.</p>
<details><summary>Supporting interface colors</summary><p>Additional neutrals, navigation states, form feedback and the image viewer have specific uses. Find their values in the token inventory below.</p></details></section>
<section id="type"><h2>02 &nbsp; Typography</h2>
<p>Article headings use ${resolveToken('--type-article-heading')} on desktop and ${resolveToken('--type-article-heading-small')} up to 700px. Use ${family('caption')} at ${resolveToken('--type-caption')} for captions and ${family('label')} at ${resolveToken('--type-label')} for labels.</p>
<div class="type"><code>${family('heading')} · Display</code><div class="display">Selected <em>work</em></div>
<code>${family('body')} · Article</code><p class="copy">Three of five participants expected to clear everything in one pass.</p>
<code>${family('wordmark')} · Wordmark</code><b>farzaneh<i>.</i></b></div></section>
<section id="space"><h2>03 &nbsp; Spacing and corners</h2><p>Spacing bars render at their actual CSS width. The card uses a ${resolveToken('--radius-card')} radius and its image uses ${resolveToken('--radius-preview')}. Both existing pill radii are retained.</p>
<h3>Shared study sections</h3>
<p>CaseStudy generates the article and Contents from one section list. Edit .b-section-mark for numbered labels across all studies. The gap between sections is ${resolveToken('--section-gap')} on desktop and ${resolveToken('--section-gap-small')} up to 700px. Labels have ${resolveToken('--section-label-gap')} below them.</p>
<h3>Case study openings</h3>
<p>Above 1280px, CaseOpening shares the homepage gutters and places the artwork beside the title. From 701px to 1280px, the centred layout leaves ${resolveToken('--case-cover-gap')} before the artwork. At 700px and below, the artwork follows the title with ${resolveToken('--case-cover-gap-small')} before the summary. Use .b-sentence for mobile phrases and .b-line for wide headline breaks.</p>
<h3>Case study media</h3>
<p>Use <code>CaseFigure</code> for a single image or embed and <code>CaseGallery</code> for slides with shared controls.</p>
<p>Use ${resolveToken('--radius-media')} corners and ${resolveToken('--media-space')} around media groups, reduced to ${resolveToken('--media-space-small')} at 600px and below. Leave ${resolveToken('--caption-gap')} above captions. Align with the image edge and centre gallery captions under controls.</p>
<p>Select an image or press Enter to inspect it in PhotoSwipe. Drag to pan, pinch or scroll to zoom, and press Escape to return. The build generates responsive previews. PhotoSwipe opens the original. Gallery markers use --gallery-dot inside --gallery-target hit areas.</p>
<div class="grid">${spacing}</div><div class="grid">${corners}</div></section>
<section id="components"><h2>04 &nbsp; Components in context</h2>
<p>Contents moves from the sidebar to the dock at 1100px. The homepage introduction and About section stack at 900px. Project cards use compact columns from 760px through 960px and stack below 760px.</p>
<p>Research cards, stories and notes share ${resolveToken('--panel-padding')} padding, reduced to ${resolveToken('--panel-padding-small')} at 700px and below. Keep result values short. Use a portrait and name for personas and a number for stories. Grouped quotes use ${resolveToken('--type-quote-group')} type.</p>
<div id="widths"><button aria-pressed="true" data-size="100%">Full width</button><button data-size="768px">Tablet</button><button data-size="390px">Phone</button></div>
<div id="samples">${dock}${hero}${preview}${moreWork}${homeFooter}${article}${evidence}${cards}${footer}</div></section>
<section id="review"><h2>05 &nbsp; For review</h2><p>Selected text contrast pairs, calculated from the palette. These are existing values. Check actual text sizes and states before changing them.</p><div class="list">${contrast}</div>
<p>The hero rotates every ${resolveToken('--duration-plan-cycle')}. Each fold takes ${resolveToken('--duration-plan')}. The static example below uses the first drawing from the project registry. Test pause, arrow keys and all project links on the homepage. Reduced motion disables folding and autoplay.</p>
<p>Gallery transitions take ${resolveToken('--duration-gallery')}. The viewer opens in ${resolveToken('--duration-viewer-in')} and closes in ${resolveToken('--duration-viewer-out')}. Edit the duration tokens to change these across all projects.</p>
<p>Reduced motion keeps skills static, stops pin and status pulses and skips animated navigation. Check the skills pause button with motion enabled. Check the dialog with Tab and Escape from each contact link.</p></section>
<section id="tokens"><h2>06 &nbsp; Token inventory</h2><input aria-label="Filter tokens" placeholder="Find a name or value"><div class="list">${inventory}</div></section>
<script>
for(const f of document.querySelectorAll('iframe')){
 function size(){
   const doc=f.contentDocument, target=doc?.getElementById('demo')
   if(!target||target.dataset.ready)return
   target.dataset.ready='true'
   doc.addEventListener('click',e=>{ if (!e.target.closest('.work-more summary')) e.preventDefault() })
   const dot=doc.querySelector('.brand-dot')
   const update=()=>{
     f.style.height=Math.ceil(target.getBoundingClientRect().height)+'px'
     if(dot){
       const box=doc.querySelector('.brand-word').getBoundingClientRect()
       const left=doc.querySelector('.brand-end').getBoundingClientRect().left-box.left+dot.offsetWidth*.55
       dot.style.left=left+'px'
       dot.style.top=(box.height*.74-dot.offsetWidth/2)+'px'
       dot.style.setProperty('--dx-h',(-dot.offsetWidth*1.55-left)+'px')
     }
   }
   new ResizeObserver(update).observe(target)
   doc.fonts.ready.then(update)
   update()
 }
 f.addEventListener('load',size);size()
}
document.querySelectorAll('button').forEach(button=>button.onclick=()=>{
 document.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',el===button))
 document.querySelector('#samples').style.width=button.dataset.size
})
document.querySelector('input').oninput=e=>document.querySelectorAll('#tokens .list div').forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(e.target.value.toLowerCase()))
</script></html>`;
mkdirSync('.design-guide', { recursive: true });
writeFileSync('.design-guide/index.html', page);
console.log('Local guide generated in .design-guide/index.html');
