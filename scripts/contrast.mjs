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
