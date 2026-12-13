/* Face ID: бет тану бағдарламасын (face-api + модельдер, ~8 МБ) телефонда сақтап қояды,
   келесі ашқанда интернеттен қайта жүктемейді. Басқа сұраныстарға (бет, база) тиіспейді. */
const CACHE = 'fg-models-v1';
const isHeavy = u => u.origin === self.location.origin &&
  (u.pathname.includes('/models/') || u.pathname.endsWith('/face-api.min.js'));

self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('fg-models-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (!isHeavy(u)) return; // қалғанының бәрі әдеттегідей желіден
  e.respondWith((async () => {
    try {
      const c = await caches.open(CACHE);
      const hit = await c.match(e.request, { ignoreSearch: true });
      if (hit) return hit;
      const r = await fetch(e.request);
      if (r && r.ok) { try { await c.put(e.request, r.clone()); } catch (_) {} }
      return r;
    } catch (_) {
      return fetch(e.request); // кэш істемесе — әдеттегідей желіден
    }
  })());
});
