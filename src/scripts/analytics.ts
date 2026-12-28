// The canonical link comes from Astro.site. Never load the tracker on a preview.
const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
const browser = navigator as Navigator & { globalPrivacyControl?: boolean };
if (canonical && new URL(canonical.href).origin === location.origin &&
    !browser.globalPrivacyControl && !['1', 'yes'].includes(browser.doNotTrack ?? '')) {
  installAnalytics(new URL(canonical.href));
}

function installAnalytics(page: URL) {
  const client = window as Window & {
    umami?: { track: (event: string, data?: Record<string, number>) => void };
    umamiConfig?: { beforeSend: (type: string, payload: Record<string, unknown>) => unknown };
  };

  // Retain broad campaign attribution only. Never copy a form, link text or target URL.
  const query = new URLSearchParams(location.search);
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign']) {
    const value = query.get(key);
    if (value && /^[a-z0-9_-]{1,60}$/i.test(value)) page.searchParams.set(key, value);
  }
  client.umamiConfig = {
    beforeSend(type, payload) {
      if (type !== 'event') return false;
      const referrer = document.referrer ? new URL(document.referrer) : null;
      return { ...payload, url: page.href, referrer: referrer?.origin ?? '' };
    },
  };

  const tracker = document.createElement('script');
  tracker.src = 'https://cloud.umami.is/script.js';
  tracker.async = true;
  tracker.referrerPolicy = 'no-referrer';
  tracker.dataset.websiteId = '1763a8c1-1db8-4bae-998d-7158522a4894';
  tracker.dataset.domains = page.hostname;
  tracker.dataset.doNotTrack = 'true';
  tracker.dataset.excludeHash = 'true';
  document.head.append(tracker);

  const actions = [
    ['[data-open-modal]', 'contact-open'],
    ['.dock-cta', 'contact-link'],
    ['.b-hero-cta', 'prototype-click'],
    ['a[href^="mailto:"]', 'email-click'],
    ['a[href^="https://www.linkedin.com/"]', 'linkedin-click'],
  ] as const;
  document.addEventListener('click', event => {
    const link = event.target instanceof Element && event.target.closest('a');
    if (!link) return;
    const action = actions.find(([selector]) => link.matches(selector));
    if (action) client.umami?.track(action[1]);
  }, true);

  const study = document.querySelector<HTMLElement>('.case-study');
  if (!study) return;
  const milestones = [25, 50, 75, 90];
  function measure() {
    if (!study || !client.umami) return;
    const rect = study.getBoundingClientRect();
    const depth = 100 * (innerHeight - rect.top) / rect.height;
    while (milestones.length && depth >= milestones[0]) {
      client.umami.track('case-depth', { percent: milestones.shift()! });
    }
    if (!milestones.length) window.removeEventListener('scroll', measure);
  }
  window.addEventListener('scroll', measure, { passive: true });
  tracker.addEventListener('load', measure, { once: true });
}
