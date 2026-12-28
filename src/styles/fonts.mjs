// Google Fonts axes must be supported by the selected family.
// Set axes to null for an installed system font.
const faces = [
  { role: 'heading', name: 'Instrument Serif', axes: 'ital@0;1', fallback: 'serif' },
  { role: 'body', name: 'Inter', axes: 'wght@300;400;500;600;700', fallback: 'system-ui, sans-serif' },
  { role: 'wordmark', name: 'Poppins', axes: 'wght@600', fallback: 'system-ui, sans-serif' },
];

const requests = faces.filter(face => face.axes !== null).map(({ name, axes }) =>
  'family=' + encodeURIComponent(name).replaceAll('%20', '+') + (axes ? ':' + axes : ''));
export const fontUrl = requests.length ? 'https://fonts.googleapis.com/css2?' + requests.join('&') + '&display=swap' : null;
export const fontCSS = ':root {\n' + faces.map(({ role, name, fallback }) =>
  `  --font-${role}: '${name}', ${fallback};`).join('\n') + '\n}';
