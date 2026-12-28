# Farzaneh Falakrou — portfolio

Astro generates a static homepage and case studies. The public site lives at the root of farzaneh-falakrou.github.io. The existing project directory names and explicit index.html URLs are preserved in the build.

## Local development

Use Node 26 (see `.nvmrc`) and npm. From the repository root run

```sh
npm ci
npm run dev
```

Open the local address printed by Astro. Use the directory paths during development, for example `/splitsmart-case-study/`.

- `npm run check` checks Astro and TypeScript.
- `npm run check:projects` checks registry entries, page files, card images and optional CAD artwork.
- `npm test` runs the project, design and Astro checks, builds the site and checks the published routes, local links, anchors and asset references.
- `npm run preview` serves the last build from `dist/`. Run `npm test` again after edits.

## Search and sharing

Set the production origin once in `astro.config.mjs`. The layout uses it for canonical and social links. The sitemap and robots endpoints use that same origin. Only the homepage and projects listed in `src/projects.mjs` appear in the sitemap.

Edit the homepage title and description in `src/layouts/Layout.astro`. Each project supplies its own `summary` for search and sharing. The build reuses the project name, artwork, alt text and product backdrop to create a 1200 × 630 JPEG at `/share/<slug>.jpg`. The first four projects form the homepage preview at `/share/portfolio.jpg`. Both portfolio themes share these product images.

## Accessibility

Every page uses the skip link in `Navigation.astro` and one focusable `main#main`. Keep navigation and the footer outside that landmark. Research cards default to h3. Use `heading="h4"` under an h3. The shared title class sets the typography at either level.

The image build supplies dimensions so the shared viewer can open even while a preview loads. Run `npx playwright test accessibility.spec.mjs` against a fresh build to check keyboard navigation, zoom and taxonomy panning.

## Editing the portfolio

| Location | Purpose |
| --- | --- |
| `src/pages/index.astro` | Homepage and contact form |
| `src/projects.mjs` | Ordered list for cards, numbering, next links and tested routes |
| `src/scripts/` | Shared motion and gallery behavior, plus page interactions |
| `src/pages/<slug>.astro` | Individual case studies and page-specific behavior |
| `src/components/` | Navigation, project cards, case structure, figures, galleries and zoom viewer |
| `src/layouts/Layout.astro` | Document head, fonts and global styles |
| `src/styles/global.css` | Base rules and navigation |
| `src/styles/` | Individual page styles |
| `public/` | Files copied directly into the published site, including interactive demos, media and Dino wireframes |
| `scripts/check-site.mjs` | Published URL inventory and static checks |

Only put public files in `public/`. Keep drafts, logs and backup files outside it. The original project notes remain at the repository root in their project folders. Never edit generated files in `dist/`.

Start with [Adding a case study](CASE_STUDIES.md) for the page template, registry example and release checklist. Move the entry to reorder cards and the circular next-project links together. Use paired asterisks for emphasis. Add tests for custom interactions. SplitSmart and Dino Studio link to live prototypes maintained in separate repositories.

## Publishing

Develop on `astro`. Pull requests and pushes to `astro` run the build and site checks. Only successful pushes to `main` deploy the generated `dist/` directory through GitHub Actions. Keep the Pages source set to GitHub Actions and allow `main` in the github-pages environment. The repository root contains Astro sources.

For a rollback to the static site, select the saved `archive/go-live-before-migration` branch at the repository root in Pages settings and allow that branch in the deployment environment. Restore GitHub Actions before deploying Astro again.

Review the contact form, media, interactive demos and external prototype links before a release. The static checks do not submit forms or test external services.

## Design system

Run `npm run guide` and open `.design-guide/index.html`. This local HTML reference includes the built components, searchable CSS values, responsive previews and contrast notes. The guide embeds the local fonts. The generated guide is ignored by Git and sits outside the Pages artifact. Regenerate it after changes. Never put it in public or dist.

| File in src/styles | Responsibility |
| --- | --- |
| fonts.mjs | Heading, body and wordmark families, fallback stacks and local preload list |
| semantic.css | Shared typography roles, case study gutters, project card padding, gap and corners |
| tokens.css | Portfolio colors, type sizes, spacing, widths, corners, elevation and durations |
| global.css | Base elements, wordmark, navigation and responsive dock |
| home.css | Homepage, ProjectCard and contact form |
| case-study.css | Shared hero, metadata, article, contents and footer |
| case-blocks.css | Shared cards, quotes, evidence tables and field notes |
| case-layout.css | Shared responsive layout for all studies |
| phone-studies.css | Homelon and Top-notch galleries and research figures |
| dino.css, splitsmart.css, top.css | Local variations, including SplitSmart’s flow diagrams |

### Theme presets

GitHub Actions builds and publishes the architectural preset using `PORTFOLIO_THEME` in `.github/workflows/portfolio.yml`. Local builds without that variable use the original design. Select a preset for one process with `PORTFOLIO_THEME=architectural npm run dev` or `PORTFOLIO_THEME=architectural npm run guide`. Restart the dev server to switch. Run `npm run guide` to rebuild the original site and local documentation. Each page preloads only the active preset’s WOFF2 files.

- `theme.mjs` selects the preset. `fonts.mjs` maps its font roles. The base settings live in `tokens.css` and `semantic.css`. The architectural palette and type settings live in `themes/architectural.css`.
- A preset may override existing custom properties in one root rule. Keep all component selectors in shared styles. Use `--weight-heading`, `--style-emphasis`, `--tracking-heading` and `--leading-heading` for display typography. A value of `initial` on an optional custom property activates its local CSS fallback. Keep product art independent.
- Pair `--accent` with `--on-accent` for controls. Set `--footer-bg`, `--footer-text` and `--footer-accent` together. Review shadows, rules, portraits and corners at both widths.
- Run `npm run test:themes` after installing both screenshot baselines. It tests both presets at 17 widths including the 640/641, 700/701 and 1100/1101 boundaries, checks interaction and contrast, compares both sets of screenshots and finishes with the default build and guide. Review line breaks and artwork manually.

### Case study content blocks

Use `ResearchCard` with a title and optional marker inside `.b-gaps`. Use `StoryCard` with a number for a user story or a name, description and portrait for a persona. Keep the text in the slot. Use `.b-quote` on a blockquote and `.b-quotes` to group short responses. The `.b-table` format expects two columns with short results.

Change panel padding, grid gaps, quote insets, type sizes and result weight in `semantic.css`. Check the live examples in the guide at all three widths. Both themes use the same markup and stylesheet.

### Shared case study structure

Keep the reading column aligned with dividers and artwork. The approved desktop maximum is 944px, with 17px body text and 1.7 line height. Tablet content caps at 720px. Adjust the shared width tokens and `--type-article` / `--leading-article` if this changes. Avoid page-specific padding corrections.

Use `CaseStudy.astro` for every study. It supplies the `.case-study` class, shared styles, navigation, project details, numbered sections, Contents and image zoom. Project IDs are for links only. Keep special interactions such as Dino pins and phone galleries in their own styles.

- Set `metadata` to an ordered record of labels and values. Use an array for multiple lines.
- Add a stable key and title to `sections`, for example `"hb-audit": "Competitive audit"`. Put the content in `<Fragment slot="hb-audit">…</Fragment>`. The order of the record controls the article and Contents. Preserve existing keys when renaming a title.
- Pass the closing key as `reflection` for the conclusion treatment. Use `serifEmphasis` for the larger emphasis style used by SplitSmart and Dino.
- Use `--section-divider` and `--type-section-number` for numbered labels. The gap after featured artwork uses `--feature-gap` or `--feature-gap-small`. Featured captions use `--type-feature-caption` and sentence case. Change `--section-gap`, `--section-gap-small` and `--section-label-gap` in semantic.css for vertical spacing. Keep appearance changes out of page markup.

### Case study openings

Use `<CaseOpening slot="opening">` with a title slot, summary, eyebrow, cover path and alt text. Pass an optional action for a prototype link. Use `em` for emphasis and a span with `keep` for short names or `keep-wide` for phrases that can wrap at 700px and below. Group sentences in `.b-sentence` spans for phones and phrases in `.b-line` spans for wide screens. Keep spaces between spans so the centred heading reads naturally.

Above 1280px the opening uses `--case-columns` and shares the homepage width, gutters and gaps. At 701–1280px the opening stays centred. At 700px and below the artwork follows the title and metadata uses labelled rows. Choose `measure="long"` or `measure="longest"` for longer lines. The type scales with its column and can wrap when fonts change. Use `insetArtwork` only for images with extra whitespace inside the file.

Edit `--type-case`, `--type-case-wide`, `--type-case-long`, `--type-case-longest` and `--type-case-small` in tokens.css or the preset. The shared title width, top padding and title, action and cover gaps live in semantic.css. Check the generated guide and both themes when changing fonts.

### Homepage layout

`ProjectPlans.astro` renders the CAD hero from the optional `plan` entries in `src/projects.mjs`. The rotation follows the homepage Work order and skips entries without drawings. Reorder projects only in the registry. The three `layers` label the plates from top to bottom. Keep the SVG in `src/assets/plans` with three `.plan-plate` groups in **bottom-to-top paint order**, each containing its own callout and one `.plan-detail` for the changing artwork. Keep the nearest dashed guide after the plates so it stays visible. Use `currentColor`, `--bg`, `--plan-fill`, `--plan-mid` and `--plan-wash` in the SVG. The guide shows the static first drawing.

Adjust `--plan-ink`, the drawing fills, grid, `--hero-width` and `--hero-columns` in semantic.css. The hero stacks below 760px. Use `--duration-plan` for the full fold and `--duration-plan-cycle` for the interval between starts in tokens.css. Keep the interval longer than the fold. Hover temporarily pauses rotation. Keyboard focus on the drawing or project link and manual navigation stop it until play is pressed. Reduced motion keeps the arrows and skips autoplay and transitions.

The first `featuredCount` projects in `src/projects.mjs` are visible immediately (currently three). The remaining cards sit inside a native `details` disclosure. It disappears when all projects fit. The divider toggles the full list without JavaScript. The homepage adds reversible motion with `--duration-work-open`, `--duration-work-close` and `--duration-work-chevron`. The static guide and reduced-motion mode use native expansion. Keep the same `ProjectCard` component and use its overall number for the alternating layout across the fold.

Cards stack below 760px. At 760–960px the alternating columns use `--card-padding-compact` and `--card-gap-compact`. Wider cards use the standard spacing. Keep the portrait in color in both themes. The introduction and About stack at 900px. For a typeface that needs natural wrapping on desktop, set `--about-breaks` to none and `--about-wrap` to balance in the preset.

The homepage footer uses four columns above 900px. At 900px and below, the name spans the full width above three link groups. At 370px and below, Contact moves to its own row. Adjust `--footer-gap-compact` and `--footer-divider` in semantic.css. The divider follows the active footer text colour.

### Case study navigation

The shared component generates `.b-toc` from the section titles. At 1100px and below, Navigation uses that same list as a native popover in the dock. The dock hides on downward scroll past 200px and reappears on upward scroll. Keep it visible during keyboard navigation and while Contents is open. If the dock moves, check `--contents-top` and `--contents-top-small` for menu and fragment clearance. Test both sides of 600px and 1100px. Browsers without popover support keep the inline section list.

### Case study media

Use the shared PhotoSwipe hover and focus treatment. Keep screenshots free of decorative browser frames and permanent Expand buttons.

Use `<CaseFigure wide src="visuals/example.png" alt="…" caption="…" />` for one image. Omit `wide` for an inset image. For a detailed screenshot, flow or comparison, add `featured` to a direct child of a study section (or `b-feature` on a gallery wrapper). Above 1100px, `--width-case-content` sets the shared desktop width for dividers, text, cards and media. The centered tablet column still uses `--width-article`. On phones, featured artwork uses `--feature-gutter-small`. Use `fourStages` on a featured image with four evenly spaced screens and a clear midpoint to show two rows up to 700px. Both rows open the original in PhotoSwipe. For annotation pins, `--annotation-target` controls the button and `--annotation-inset-small` reduces only the painted disc on phones. For annotations and embeds, supply the media inside the component instead of passing src.

Use `CaseVideo` with vimeoId, poster, title and caption to defer the player until activation and keep a direct link available. Diagram previews use their build-time dimensions and --diagram-height to reserve space. The Work anchor uses the shared dock clearance minus --home-section-inset.

Use `<CaseGallery slides={slides} />` for multiple images. Each slide needs src, alt and caption. Use phone for device frames, sharp for the flat overlay on the centered phone, and autoHeight for variable heights. For narrated slides, supply title, objective and success on every slide. Controls and captions are generated automatically.

Set --duration-* values in tokens.css or the theme preset. Use ms or s. `src/scripts/motion.ts` reads these for Swiper and PhotoSwipe and respects reduced motion.

Write local images with a public src and alt text. The Astro build hook in `scripts/images.mjs` adds dimensions, eager case covers, lazy offscreen media and cached WebP previews for larger raster images. It preserves vectors, animations and original URLs. Use `npm run build` and `npm run preview` to test delivery. The dev server uses the originals. The local guide embeds originals for offline use.

Gallery buttons share `--gallery-target` and `--gallery-dot` in semantic.css. Keep targets at least 24px wide and high. Motion preferences apply to the skills list, pulses, scroll jumps and gallery transitions. Add text and surface pairs to `scripts/contrast.mjs` for both the guide and the checker.

`CaseStudy` includes `ImageZoom.astro` once. It enhances images in `.b-figure` and Swiper slides, excluding logo specifications and generated screen overlays. Use descriptive alt text. Keep annotation positions in percentages relative to the image. Phone bezels stay in the gallery. PhotoSwipe loads on first use.

Edit `--media-space`, `--media-space-small`, `--radius-media` and `--caption-gap` in semantic.css. Shared figure and caption rules live in case-study.css. Viewer controls live in image-zoom.css.

### Changing the site

- Preview a new accent with `npm run theme:accent -- "#126ac5" --dry-run`. Omit `--dry-run` to replace the five accent values in tokens.css. A dark seed may be lightened for ink buttons and a light seed darkened for text. The command generates a starting palette. Keep a Git checkpoint to recover manually tuned shades. No page edits are needed. Rebuild the guide with `npm run guide`.

- To switch a font, set its name, variable weight range or static weights, italic availability and fallback in `fonts.mjs`. Keep licensed Latin WOFF2 files in `public/fonts/<family-slug>/` with the license. Use names such as `wght-normal.woff2` or `400-italic.woff2`. The layout and guide share the generated CSS. Check long titles, italic emphasis and the wordmark dot after switching.
- To change a use across the site, edit its mapping in `semantic.css`. For example, set `--type-caption` to `var(--text-15)` or `--radius-card` to `var(--radius-20)`. Check the image corners alongside the card. Responsive exceptions stay in the relevant page styles.
- For site colors, display sizes, widths or motion, edit the named settings in `tokens.css`. Use opaque hex for the guide’s contrast pairs. Run `npm test` and refresh the local guide after changes.

Use `--accent-display` for large headline emphasis on light surfaces and `--accent-text` for smaller accent labels. Use `--accent-on-dark` for text on ink, `--accent-indicator` for active dots and focus borders on light surfaces, and `--accent` for decoration and fills paired with `--on-accent`. Case study typography shares a 700px breakpoint even where the page grids change at different widths.

Use the tokens by role. For example, the 24px card radius, 24px text size and 24px gap use distinct tokens. New CSS should reuse an existing value in its category. Keep product palettes in their own products and screenshots. Project card backgrounds and image scales live with the artwork in src/projects.mjs. The guide lists website colors by role and keeps utility values in the inventory. Reuse the current arrows, numbering and image treatments in the Astro components.

The CSS inventory records existing decisions. It does not imply that every use passes accessibility checks. Keep contrast, keyboard focus, motion, small image legibility and alternative text on the manual review list. Check the dock and project cards by keyboard. Check navigation with reduced motion and case studies with long titles at both sides of their responsive breakpoints.

Run `npm run check:design` for token references, raw hex colors, pixel font sizes and radii, repeated spacing values and selected duplicate selectors. These checks cover src/styles. They do not lint inline markup, verify cascade order or compare screenshots. Run `npm test` before publishing. The full command also rebuilds the guide.

### Local visual checks

Run `npm run test:layouts` with Chrome for responsive and interaction checks in both themes without screenshot comparisons. This works before new pages have baselines.

With Chrome installed and an internet connection, run `npm run test:visual` to compare each page opening and its first project card or article section at 390px and 1440px. The test builds the site and starts its own preview. Video embeds are blocked. Check the rest of long pages and interactions manually.

On an approved revision, create missing local baselines and verify both themes with

```sh
npm run test:visual -- pages.spec --update-snapshots=missing
PORTFOLIO_THEME=architectural npm run test:visual -- pages.spec --update-snapshots=missing
npm run test:themes
```
Review the images under `tests/visual/baseline`. Use --update-snapshots=all only for intentional changes. Screenshots stay local because rendering varies by machine. Inspect failures in `test-results`.

## Portfolio analytics

The layout loads `src/scripts/analytics.ts` on all portfolio pages. It requests Umami Cloud only on the canonical origin and skips browsers signalling Do Not Track or Global Privacy Control. Change the public website ID in that module if you move dashboards. Local previews and the design guide should never send visits.

Umami handles page views. The shared listener counts `prototype-click`, `contact-link`, `contact-open`, `email-click` and `linkedin-click`. These measure intent, not delivered messages. Each case study emits `case-depth` once per 25, 50, 75 and 90 percent threshold reached by the viewport bottom. Jumping to a section can cross multiple thresholds. Depth does not prove reading time.

Use broad campaign links such as `/?utm_source=linkedin&utm_medium=profile&utm_campaign=portfolio`. Only these three UTM fields are retained with letters, digits, underscores or hyphens up to 60 characters. Never put personal or recipient identifiers in campaign labels. Referrers are reduced to their origin. No form values, distinct IDs or session recordings are configured.
