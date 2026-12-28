export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function scrollBehavior(): ScrollBehavior {
  return reducedMotion.matches ? 'instant' : 'smooth';
}

// Read the active theme at the point of use. Browser libraries take milliseconds.
export function duration(role: 'plan' | 'plan-cycle' | 'gallery' | 'viewer-in' | 'viewer-out' | 'zoom' | 'work-open' | 'work-close') {
  if (reducedMotion.matches) return 0;
  const value = getComputedStyle(document.documentElement).getPropertyValue('--duration-' + role).trim();
  return parseFloat(value) * (value.endsWith('ms') ? 1 : 1000);
}
