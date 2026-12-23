// Cookie-free analytics: a random id per browser tab session, no personal data.
export function track(slug: string, type: 'page_view' | 'entry_started', path?: string) {
  try {
    let sid = sessionStorage.getItem('sv_sid');
    if (!sid) { sid = crypto.randomUUID(); sessionStorage.setItem('sv_sid', sid); }
    fetch('/api/track', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ slug, type, path: path ?? location.pathname, sid }) });
  } catch { /* analytics must never break the page */ }
}
