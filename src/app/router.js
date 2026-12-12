// History-API router. Internal links carry data-link; the server falls back to index.html.
const routes = [];
let handler = null;
export function route(pattern, fn) { const keys = []; const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '/?$'); routes.push({ re, keys, fn }); }
export function navigate(url, { replace = false } = {}) {
  if (url === location.pathname + location.search) { resolve(); return; }
  history[replace ? 'replaceState' : 'pushState']({}, '', url);
  resolve();
}
export function setQuery(params) {
  const u = new URL(location.href);
  for (const [k, v] of Object.entries(params)) { if (v == null) u.searchParams.delete(k); else u.searchParams.set(k, v); }
  history.replaceState({}, '', u.pathname + u.search);
}
export function resolve() {
  const path = decodeURIComponent(location.pathname);
  const q = Object.fromEntries(new URLSearchParams(location.search));
  for (const r of routes) {
    const m = path.match(r.re);
    if (m) { const params = Object.fromEntries(r.keys.map((k, i) => [k, m[i + 1]])); r.fn(params, q); return; }
  }
  handler?.(path);
}
export function startRouter(notFound) {
  handler = notFound;
  addEventListener('popstate', resolve);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-link]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
    e.preventDefault(); navigate(a.getAttribute('href'));
  });
  resolve();
}
