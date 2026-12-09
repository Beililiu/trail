const C = 'trail-v3';
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (e.request.headers.has('range') || e.request.url.indexOf('/zh-audio/') > 0) return; // recorded voices go straight to the network
  e.respondWith(fetch(e.request).then((r) => { if (r && (r.ok || r.type === 'opaque')) { const c = r.clone(); caches.open(C).then((k) => k.put(e.request, c)).catch(() => { }); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((m) => m || Response.error())));
});
