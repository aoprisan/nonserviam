/* Offline support. tools/build_site.py fills FILES with { path: sha256 } when it builds the published site.
   Published: every file is stored on install and served from the store. Each is kept under its own hash, so an
   update downloads only what changed, and it takes over once every open copy of the old game is closed.
   Unbuilt (just serve): the network comes first, so edits show at once; the store is only a fallback. */
const FILES = {};
const ROOT = self.registration.scope, STORE = 'nonserviam', built = Object.keys(FILES).length > 0;
const key = f => `${ROOT}${f}?v=${encodeURIComponent(FILES[f])}`;

async function get(f) { // the hash check stops a half-deployed or stale file from being stored
  const integrity = 'sha256-' + FILES[f];
  try { return await fetch(ROOT + f, { integrity }); } catch { return fetch(key(f), { integrity, cache: 'no-store' }); }
}
async function install() {
  const c = await caches.open(STORE);
  await Promise.all(Object.keys(FILES).map(async f => { if (!await c.match(key(f), { ignoreVary: true })) await c.put(key(f), await get(f)); }));
}
async function clean() { const c = await caches.open(STORE), keep = new Set(Object.keys(FILES).map(key)); for (const r of await c.keys()) if (!keep.has(r.url)) await c.delete(r); }
async function stored(f, req) { return await (await caches.open(STORE)).match(key(f), { ignoreVary: true }) || fetch(req); }
async function fresh(req) {
  const c = await caches.open(STORE);
  try { const r = await fetch(req); if (r.ok) await c.put(req, r.clone()); return r; } catch (e) { const r = await c.match(req, { ignoreSearch: true, ignoreVary: true }); if (r) return r; throw e; }
}

self.addEventListener('install', e => { if (built) e.waitUntil(install()); });
self.addEventListener('activate', e => { if (built) e.waitUntil(clean()); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(ROOT)) return;
  if (!built) return e.respondWith(fresh(e.request));
  let f = u.pathname.slice(new URL(ROOT).pathname.length); if (f === 'index.html') f = ''; // the page is stored as ./
  if (Object.hasOwn(FILES, f)) e.respondWith(stored(f, e.request));
});
