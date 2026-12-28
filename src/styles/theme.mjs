// One selection for Astro, design checks, local guide and browser tests.
export const theme = process.env.PORTFOLIO_THEME || 'default';
if (!['default', 'architectural'].includes(theme)) {
  throw Error('Unknown PORTFOLIO_THEME: ' + theme);
}
