import { theme } from './theme.mjs';

// Each family owns its local Latin WOFF2 files. Reusing a family doesn't load it twice.
const inter = { name: 'Inter', variable: '100 900', fallback: 'system-ui, sans-serif' };
const space = { name: 'Space Grotesk', variable: '300 700', fallback: 'sans-serif' };
const roles = theme === 'architectural' ? {
  heading: space, body: inter, wordmark: space,
  mono: { name: 'IBM Plex Mono', weights: [400, 500], fallback: 'monospace' },
} : {
  heading: { name: 'Instrument Serif', weights: [400], italic: true, fallback: 'serif' },
  body: inter,
  wordmark: { name: 'Poppins', weights: [600], fallback: 'system-ui, sans-serif' },
};

export const families = [...new Set(Object.values(roles))];
export const fontCSS = ':root {\n' + Object.entries(roles).map(([role, { name, fallback }]) =>
  `  --font-${role}: '${name}', ${fallback};`).join('\n') + '\n}';

export const faces = families.flatMap(({ name, variable, weights, italic }) => {
  const slug = name.toLowerCase().replaceAll(' ', '-');
  return (variable ? ['wght'] : weights).flatMap(weight =>
    (italic ? ['normal', 'italic'] : ['normal']).map(style => ({
      name, style, weight: variable || weight,
      url: `/fonts/${slug}/${weight}-${style}.woff2`,
    })));
});

export const faceCSS = faces.map(({ name, style, weight, url }) =>
  `@font-face{font-family:'${name}';font-weight:${weight};font-style:${style};font-display:block;src:url(${url}) format('woff2')}`).join('\n');
