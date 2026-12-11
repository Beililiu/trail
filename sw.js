const C = 'trail-v4', A = 'trail-audio-az2', STAMP = 'fc6b5a6a82', CORE = ["./", "index.html", "app.js", "art.js", "badges.js", "chinese.js", "gen.js", "huli-face.webp", "huli.webp", "icon-180.png", "icon-192.png", "icon-512.png", "poses/bow.webp", "poses/clouds.svg", "poses/happy.webp", "poses/jump.webp", "poses/lie.webp", "poses/proud.webp", "poses/roll.webp", "poses/sit.webp", "poses/stand.webp", "poses/wag.webp"];
/* Works with no internet: every app file is stored on the device at install, recorded voices are stored by the page.
   App files: try the network for 3 seconds (so updates arrive), otherwise use the stored copy. Voices and fonts: stored copy first. */
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((k) => Promise.all(CORE.map((u) => fetch(u, { cache: 'reload' }).then((r) => r.ok ? k.put(u, r) : 0).catch(() => 0))))); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C && k !== A).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
const timed = (req, ms) => new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('slow')), ms); fetch(req).then((r) => { clearTimeout(t); res(r); }, (x) => { clearTimeout(t); rej(x); }); });
async function ranged(req, res) {
  const h = req.headers.get('range'); if (!h) return res;
  const buf = await res.arrayBuffer(), m = /bytes=(\d*)-(\d*)/.exec(h) || [0, '', '']; let s = m[1] ? +m[1] : 0, en = m[2] ? +m[2] : buf.byteLength - 1;
  if (!m[1] && m[2]) { s = Math.max(0, buf.byteLength - +m[2]); en = buf.byteLength - 1; } en = Math.min(en, buf.byteLength - 1);
  return new Response(buf.slice(s, en + 1), { status: 206, headers: { 'Content-Type': 'audio/mp4', 'Accept-Ranges': 'bytes', 'Content-Range': 'bytes ' + s + '-' + en + '/' + buf.byteLength, 'Content-Length': String(en - s + 1) } });
}
self.addEventListener('fetch', (e) => {
  const q = e.request; if (q.method !== 'GET') return; const u = new URL(q.url);
  if (/firestore\.googleapis\.com$/.test(u.hostname)) return;
  if (u.pathname.indexOf('/zh-audio/') >= 0 && /\.m4a$/.test(u.pathname)) return e.respondWith(caches.open(A).then((k) => k.match(q, { ignoreSearch: true })).then((m) => m ? ranged(q, m) : fetch(q)));
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return e.respondWith(caches.match(q).then((m) => m || timed(q, 4000).then((r) => { if (r && (r.ok || r.type === 'opaque')) { const c = r.clone(); caches.open(C).then((k) => k.put(q, c)).catch(() => { }); } return r; }).catch(() => new Response('', { headers: { 'Content-Type': 'text/css' } }))));
  if (u.origin !== location.origin || q.headers.has('range')) return;
  e.respondWith((async () => {
    const hit = await caches.match(q, { ignoreSearch: true });
    try { const r = await (hit ? timed(q, 3000) : fetch(q)); if (r && r.ok) { const c = r.clone(); caches.open(C).then((k) => k.put(q, c)).catch(() => { }); } return r; }
    catch (x) { return hit || Response.error(); }
  })());
});
