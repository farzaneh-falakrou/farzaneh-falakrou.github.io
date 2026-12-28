export function channels(hex) {
  if (!/^#([a-f0-9]{3}|[a-f0-9]{6})$/i.test(hex)) throw Error('Expected an opaque hex color, got ' + hex);
  const digits = hex.length === 4 ? hex.slice(1).replace(/./g, '$&$&') : hex.slice(1);
  return digits.match(/../g).map(pair => parseInt(pair, 16));
}

function luminance(hex) {
  return channels(hex).reduce((sum, channel, i) => {
    const x = channel / 255;
    return sum + [0.2126, 0.7152, 0.0722][i] * (x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4);
  }, 0);
}

export function contrastRatio(a, b) {
  const [low, high] = [luminance(a), luminance(b)].sort((x,y) => x-y);
  return (high + .05) / (low + .05);
}

export const contrastPairs = [
  ['accent-text', ['bg', 'surface'], 4.5],
  ['accent-display', ['bg', 'surface'], 3],
  ['accent-indicator', ['bg', 'surface'], 3],
  ['accent-on-dark', ['ink', 'ink-2'], 4.5],
  ['on-accent', ['accent'], 4.5],
  ['ink', ['dock-hover'], 4.5],
  ['footer-text', ['footer-bg'], 4.5],
  ['footer-accent', ['footer-bg'], 4.5],
  ['accent-text', ['accent-soft'], 3],
  ['muted-2', ['bg-2', 'surface'], 4.5],
  ['success', ['surface'], 4.5],
  ['error', ['surface'], 4.5],
  ['on-dark-faint', ['footer-bg'], 4.5],
  ['ink', ['bg'], 4.5],
  ['muted', ['surface'], 4.5],
];
