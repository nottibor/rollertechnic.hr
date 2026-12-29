// Build injects only paths that exist in the public sitemap. No values entered
// by a visitor can become a URL, ID or property in the analytics payload.
(() => {
  'use strict';
  const key = 'rt_analytics_v1';
  // A previous "yes" only covered page counts. Ask again for new events.
  // Keep a previous refusal and never require analytics for an enquiry.
  const granted = 'counts2';
  let blocked = false;
  const preference = () => {
    if (blocked) return 'no';
    try { return document.cookie.split('; ').find(item => item.startsWith(key + '='))?.split('=')[1]; }
    catch { return 'no'; }
  };
  const settings = document.getElementById('rt-settings');
  const panel = document.getElementById('rt-consent');
  const routes = new Set(__PUBLIC_ROUTES__);
  const locales = new Set(__LANGUAGES__);
  const site = 'https://rollertechnic.hr';
  const acceptedOnLoad = preference() === granted;

  function route(url) {
    if (!url || url.origin !== site || url.searchParams.getAll('type').includes('glasses') ||
        /^#for-uvex(?:-|$)/i.test(url.hash)) return null;
    const parts = url.pathname.split('/');
    const locale = locales.has(parts[1]) ? parts[1] : 'en';
    const path = locale === 'en' ? url.pathname : url.pathname.slice(3);
    if (!routes.has(path)) return null;
    return {locale, path};
  }

  function source() {
    // Keep only a validated public path from the same language edition.
    // No raw referrer, location parameters, visitor ID or session storage.
    if (!acceptedOnLoad || !document.referrer) return null;
    try { return route(new URL(document.referrer)); } catch { return null; }
  }

  const current = route(new URL(document.querySelector('link[rel="canonical"]').href));
  const prior = source();
  const isTool = path => path.startsWith('/tools/') && path.endsWith('.html');
  const isForm = path => path === '/contact-and-quote.html' || path === '/tools/multi-roller-quote.html';
  let counted = false, used = false, includeSource = acceptedOnLoad;
  function count(event, destination) {
    try {
      if (!current || preference() !== granted || !route(new URL(location.href)) ||
          document.querySelector('.rt-glasses-quote')) return false;
      const published = (current.locale === 'en' ? '' : '/' + current.locale) + current.path;
      const properties = {
        $host: 'rollertechnic.hr', $pathname: published, $current_url: site + published,
        $process_person_profile: false, $geoip_disable: true,
        language: current.locale, page: current.path
      };
      if (destination) properties.target_page = destination.path;
      if (event === 'rt_quote_sent' && includeSource && prior?.locale === current.locale && !isForm(prior.path))
        properties.source_page = prior.path;
      fetch('https://eu.i.posthog.com/i/v0/e/', {
        method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true,
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({api_key: 'phc_HsDE0feJKmX5sRhgtR1CfScMCtgicPcFP3UilbV6gGr', event, distinct_id: crypto.randomUUID(), properties})
      }).catch(() => {});
      return true;
    } catch { return false; } // A blocked counter must not affect form delivery.
  }

  document.addEventListener('click', e => {
    if (!current || preference() !== granted) return;
    const link = e.target.closest?.('a[href]');
    if (link && !link.hasAttribute('hreflang')) {
      const target = route(new URL(link.href, location.href));
      if (!target || target.path === current.path) return;
      if (isForm(target.path)) count('rt_quote_click', target);
      else if (isTool(target.path)) count('rt_tool_click', target);
    } else if (!used && isTool(current.path) && !isForm(current.path) &&
               e.target.closest?.('.et-app button, #rs-builder button')) {
      used = count('rt_tool_used');
    }
  }, true);
  document.addEventListener('change', e => {
    if (!used && current && isTool(current.path) && !isForm(current.path) &&
        e.target.closest?.('.et-app, #rs-builder')) used = count('rt_tool_used');
  });
  // Explicit events carry no details. Receipt counts only follow Worker acceptance.
  document.addEventListener('rt:quote-sent', () => {
    if (current && isForm(current.path)) count('rt_quote_sent');
  });
  document.addEventListener('rt:spec-attached', () => {
    if (current && (isTool(current.path) || current.path.startsWith('/services/industrial-knives')))
      count('rt_tool_quote');
  });

  let fromFooter = false;
  function refresh() {
    fromFooter = false;
    const value = preference();
    panel.hidden = value === granted || value === 'no';
    settings.setAttribute('aria-expanded', String(!panel.hidden));
    if (!counted) counted = count('$pageview');
  }
  settings.onclick = () => {
    panel.hidden = false;
    settings.setAttribute('aria-expanded', 'true');
    fromFooter = true;
    panel.querySelector('button').focus({preventScroll: true});
  };
  for (const button of panel.querySelectorAll('button')) {
    button.onclick = () => {
      const value = button.value === 'yes' ? granted : 'no';
      if (value === 'no') includeSource = false;
      // If storage is blocked, dismiss the prompt but keep analytics off.
      blocked = false;
      try {
        document.cookie = key + '=' + value + '; Max-Age=15552000; Path=/; SameSite=Lax; Secure';
        blocked = preference() !== value;
      } catch { blocked = true; }
      if (fromFooter) settings.focus({preventScroll: true});
      refresh();
    };
  }
  addEventListener('pageshow', refresh);
  refresh();
})();
