# Adding a case study

Start in an isolated worktree based on the latest development branch, `origin/astro`. Check `git status -sb` and `git worktree list` first. The live site deploys from `main`. Keep drafts out of published routes and assets. Everything pushed to the public repository is visible, including work on development branches.

## 1. Connect three places

Pick a unique slug such as `example-study`. Use lowercase letters, digits and hyphens for new routes. Preserve old URLs, including underscores.

| Edit | What it controls |
| --- | --- |
| `public/example-study/visuals/` | Place the approved card, cover and article images here. The example uses `card.png`, `cover.png` and `detail.png`. Match filename case exactly for Linux. |
| `src/projects.mjs` | Insert the object below in the desired Work order. Replace all example values. |
| `src/pages/example-study.astro` | Copy [the starter](templates/case-study.astro.example) here. Replace the ID, metadata, headings, copy, paths, descriptions and section keys. |

```js
{
  slug: 'example-study',
  name: '*Example*',
  summary: 'A unique plain-text description of the work for search and sharing.',
  year: '2026',
  tags: ['Web app', 'Product design'],
  stats: 'Independent project',
  image: 'visuals/card.png',
  alt: 'Describe the product and task shown on the card',
  backdrop: '#e8ebe6',
  scale: 1,
  description: 'Explain the problem and *your contribution* on the homepage.',
  teaser: 'Give readers a reason to open *this project* from the preceding study.',
},
```

Place a project in the first three slots to feature it. Later entries appear under “Show more projects” and stay in the CAD rotation if they have drawings. The cutoff is `featuredCount` in the registry.

The registry drives numbering, alternating homepage cards, the circular next-study links, routes, sitemap, social images and route-based tests. The first four cards also supply the homepage sharing image. Use paired asterisks only in name, description and teaser. Product backdrops belong here. Keep the portfolio accent and typography in the [design system](README.md#design-system).

A CAD drawing is optional. Omit `plan` until the SVG is ready. To add one, see [homepage layout](README.md#homepage-layout). Drawings follow the homepage Work order automatically. Never add a separate `plan.order`.

## 2. Compose with shared parts

- Keep `Layout → CaseStudy → CaseOpening`. They supply search metadata, analytics, the dock, one heading, the index, zoom and next-study footer. Never duplicate those in the page.
- The opening uses five metadata cells on wide screens. Use accurate labels. Use an array for a multiline value. Add the optional `action={{ href, label }}` only for a working public prototype.
- Add a key in `sections` and one matching `Fragment slot` per section. The keys are public anchors. Reorder the record to reorder the page. A closing `reflection` is optional. Choose sections to fit the evidence.
- Use [shared cards and tables](README.md#case-study-content-blocks) and [existing media components](README.md#case-study-media). Use `wide` to fill a figure and `featured` for the larger mobile treatment. Keep labels, alt text and captions meaningful. A gallery, custom CSS and a new diagram are all optional.
- If a pattern repeats, improve the shared component. Isolate a genuinely unique interaction behind a class and test keyboard, touch and reduced motion. Keep product illustrations and frozen palettes independent of site themes.

## 3. Check before release

1. Run `npm test` and `PORTFOLIO_THEME=architectural npm test`. The latter matches production. Open the generated `.design-guide/index.html` and run `npm run preview` to review built images.
2. Run `npm run test:layouts` with Chrome installed. This checks both themes without requiring screenshot baselines. See [visual checks](README.md#local-visual-checks) for intentional snapshot reviews.
3. Review the homepage card, the preceding footer, the new page and its next link. Check the last-to-first wrap. Inspect the new share image at `/share/example-study.jpg` and `/sitemap.xml`. Recheck the homepage preview if ordering changed.
4. Review small phones, tablet, desktop and both sides of 700, 1100 and 1280px. Check title wrapping, readable media, line alignment, dock behaviour, linked sections, zoom and focus return. Validate factual claims, rights, alt text and external links manually.
5. Keep content, shared framework changes and deployment in separate commits. Follow [publishing](README.md#publishing) only when asked to release.
