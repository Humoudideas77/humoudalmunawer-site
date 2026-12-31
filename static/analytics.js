/*! First-party analytics — aligned with /api/collect.
 * page_view = page actually loaded (never from lang-switch click alone)
 * content_view = article/guide page load (reader template), not nav/CTA clicks
 * ui_click = language switch, hero CTAs, in-page nav that isn't an outbound/content open
 * guide_open / build_open = explicit object opens (data-analytics)
 * *_outbound / contact_action = destination clicks
 * UTM flat; session attribution; qa:true for exclusion from organic reports
 */
(() => {
  'use strict';

  const ENDPOINT = '/api/collect';
  const dnt =
    navigator.doNotTrack === '1' ||
    window.doNotTrack === '1' ||
    navigator.msDoNotTrack === '1';

  window.dataLayer = window.dataLayer || [];
  if (dnt) return;

  // Campaign tags are limited to short labels. Do not retain general query text.
  const campaign = value => typeof value === 'string' &&
    /^[\p{L}\p{N}._+~-]{1,80}$/u.test(value) ? value : undefined;
  const publicUrl = (value, originOnly = false) => {
    if (!value) return undefined;
    try {
      const url = new URL(value, location.origin);
      if (!['https:', 'http:'].includes(url.protocol)) return undefined;
      return originOnly ? url.origin : url.origin + url.pathname;
    } catch { return undefined; }
  };

  function parseUtm() {
    const params = new URLSearchParams(location.search);
    const out = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach((k) => {
      const v = campaign(params.get(k));
      if (v) out[k] = v;
    });
    return out;
  }

  function loadUtm() {
    let utm = parseUtm();
    if (Object.keys(utm).length) {
      try { sessionStorage.setItem('ha_utm', JSON.stringify(utm)); } catch (_) {}
      return utm;
    }
    try { return JSON.parse(sessionStorage.getItem('ha_utm') || '{}') || {}; }
    catch (_) { return {}; }
  }

  const storedUtm = loadUtm();

  function isQa(utm) {
    const s = String((utm && utm.utm_source) || '').toLowerCase();
    return (
      s === 'qa' ||
      s.includes('cutover') ||
      s.includes('root-fix') ||
      s === 'site-qa' ||
      s === 'analytics-qa'
    );
  }

  function push(event, payload) {
    const utm = storedUtm || {};
    const row = {
      event,
      ts: new Date().toISOString(),
      path: location.pathname,
      lang: document.documentElement.lang || '',
      referrer: publicUrl(document.referrer, true),
      utm_source: campaign(utm.utm_source),
      utm_medium: campaign(utm.utm_medium),
      utm_campaign: campaign(utm.utm_campaign),
      utm_term: campaign(utm.utm_term),
      utm_content: campaign(utm.utm_content),
      qa: isQa(utm) || undefined,
      ...payload,
    };
    window.dataLayer.push(row);
    // Send no cookies or raw Referer header. Reporting never blocks navigation.
    try {
      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(row),
        keepalive: true,
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      }).catch(() => {});
    } catch (_) {}
  }

  // Actual page load only
  push('page_view', { title: document.title });

  if (document.querySelector('main.reader:not(.reader--work):not(.reader--archive) .rd-prose')) {
    push('content_view', { title: document.title, content_kind: 'page' });
  }

  try {
    const key = 'ha_pages';
    const prev = JSON.parse(sessionStorage.getItem(key) || '[]');
    if (!prev.includes(location.pathname)) {
      prev.push(location.pathname);
      sessionStorage.setItem(key, JSON.stringify(prev));
      if (prev.length === 2) push('second_page', { pages: prev.slice(0, 8) });
    }
  } catch (_) {}

  function mapClick(raw, href) {
    const v = (raw || '').toLowerCase().replace(/-/g, '_');
    if (v.includes('lang')) return 'ui_click';
    if (v.includes('contact') || v.includes('whatsapp')) return 'contact_action';
    if (v === 'outbound_social' || v === 'cta_note_x') {
      let host = '';
      try { host = new URL(href).hostname; } catch {}
      if (/(^|\.)linkedin\.com$/.test(host)) return 'linkedin_outbound';
      if (/(^|\.)instagram\.com$/.test(host)) return 'instagram_outbound';
      if (/(^|\.)medium\.com$/.test(host)) return 'medium_outbound';
      if (/(^|\.)(x|twitter)\.com$/.test(host)) return 'x_outbound';
      return 'ui_click';
    }
    if (v.includes('cta')) return 'ui_click';
    if (v.includes('guide')) return 'guide_open';
    if (v.includes('build') || v === 'object_open') return 'build_open';
    // content_open on cards that navigate to articles = guide_open/content intent click, NOT content_view
    if (v.includes('content') || v.includes('library') || v.includes('insight')) return 'ui_click';
    if (v.includes('github') || v === 'outbound_github') return 'github_outbound';
    if (v.includes('ventram') || v === 'outbound_ventram') return 'ventram_outbound';
    if (v.includes('fann') || v === 'outbound_fann') return 'fann_outbound';
    if (v.includes('linkedin')) return 'linkedin_outbound';
    if (v.includes('medium')) return 'medium_outbound';
    if (v.includes('instagram')) return 'instagram_outbound';
    return 'ui_click';
  }

  document.addEventListener(
    'click',
    (e) => {
      const el = e.target.closest('[data-analytics]');
      if (!el) return;
      const raw = el.getAttribute('data-analytics');
      const href = el.href || el.getAttribute('href') || '';
      const event = mapClick(raw, href);
      const contact = event === 'contact_action';
      const channel = /^mailto:/i.test(href) ? 'email' :
        /^https?:\/\/(?:wa\.me|(?:\w+\.)?whatsapp\.com)\//i.test(href) ? 'whatsapp' : 'contact';
      push(event, {
        label: el.getAttribute('data-analytics-label') || (contact ? channel : raw),
        href: contact ? undefined : publicUrl(href),
        object_type: el.getAttribute('data-object-type') || '',
        click_kind: raw || '',
      });
    },
    true
  );
})();
