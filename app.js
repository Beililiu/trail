/* Starlight Trail: daily practice flow, rewards, saving, parent view. */
(() => {
  const { SK, ALG, ri, pick, shuffle } = GEN, { CARDS, head, scene, paintScene, I } = ART;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app'), LS = 'starlight-trail-v1';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plain = (s) => String(s).replace(/<sup>(.*?)<\/sup>/g, '^$1').replace(/<br>/g, ' ').replace(/<\/t[dh]>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => iso(new Date());
  const dayDiff = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const CLEAR = 12, COST = 60, PARTS = [['f', 'Fact sprint', '12 quick facts'], ['w', 'Warm-up', '3 number skills'], ['a', 'Algebra', '5 questions']];

  /* ---------- state ---------- */
  const RESET = 2; /* raise by one to wipe all progress everywhere (settings are kept) */
  const fresh = () => ({ v: 1, rs: RESET, ts: 0, placed: false, shards: 0, life: 0, stars: 0, hearts: 0, free: 0, streak: { n: 0, best: 0, last: '' }, days: {}, facts: {}, sprint: { best: 0, runs: 0 }, sk: {}, alg: { u: 0, units: {} }, miss: [], cards: [], pin: '', sound: true, ans: 'mc', zh: {}, lv: { n: 0, log: [] } });
  const wipe = (s) => s; /* parent rule (Dec 2026): an update never takes progress away. Only the parent view's Erase button does. */
  const fix = (s) => { s = wipe(s); const f = fresh(); for (const k in f) if (s[k] === undefined || s[k] === null) s[k] = f[k]; s.alg.units = s.alg.units || {}; return s; };
  let S = fresh(), db = null, dbTimer = 0, dbBusy = false, dbDirty = false, syncState = 'local', screen = 'home';
  /* Safari can drop a page's localStorage, so progress is kept in three places on the device (two localStorage keys and IndexedDB) and the newest copy wins at start-up. */
  let lsOK = true, idbOK = false, hadLocal = false, backFrom = '';
  const KEEP = {
    d: null,
    open() { return new Promise((res) => { try { const r = indexedDB.open('starlight-trail', 1); r.onupgradeneeded = () => { try { r.result.createObjectStore('kv'); } catch (e) { } }; r.onsuccess = () => { KEEP.d = r.result; idbOK = true; res(true); }; r.onerror = () => res(false); r.onblocked = () => res(false); } catch (e) { res(false); } }); },
    put(j) { try { if (KEEP.d) KEEP.d.transaction('kv', 'readwrite').objectStore('kv').put(j, 'state'); } catch (e) { } },
    get() { return new Promise((res) => { try { const q = KEEP.d.transaction('kv').objectStore('kv').get('state'); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); } catch (e) { res(null); } }); }
  };
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); } catch (e) { }
  try { if (!localStorage.getItem(LS)) { const c = localStorage.getItem(LS + '-copy'); if (c) { localStorage.setItem(LS, c); backFrom = 'copy'; } } } catch (e) { }
  try { hadLocal = !!localStorage.getItem(LS); } catch (e) { lsOK = false; }
  try { const raw = localStorage.getItem(LS); if (raw) { const o = JSON.parse(raw), old = (o.rs || 0) < RESET; S = fix(o); if (old) localStorage.setItem(LS, JSON.stringify(S)); } } catch (e) { }
  function save() {
    S.ts = Date.now(); store();
    if (cloudOn()) { cDirty = true; cSoon(); }
    if (db) { dbDirty = true; clearTimeout(dbTimer); dbTimer = setTimeout(push, 2500); }
  }
  function store() {
    const j = JSON.stringify(S);
    try { localStorage.setItem(LS, j); lsOK = localStorage.getItem(LS) === j; } catch (e) { lsOK = false; }
    try { localStorage.setItem(LS + '-copy', j); } catch (e) { }
    KEEP.put(j); try { setTag(); } catch (e) { }
  }
  /* ---------- shared saving (the stand-alone copy only) ----------
     One small online record, named by a long private family code that rides in the link (#k-code). Every device opened
     with that link reads the record at start-up and writes to it after each change. Stars never go down through this:
     when two copies differ they are combined with merge(), which keeps the larger numbers. */
  const CLOUD = { pid: 'starlight-trail' };
  let fam = '', cDirty = false, cBusy = false, cT = 0, cState = 'off', cLast = 0;
  const cHost = () => /(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
  function famCode() { if (fam) return fam; try { const m = /^#k-([A-Za-z0-9]{20,64})$/.exec(location.hash); if (m) { fam = m[1]; localStorage.setItem(LS + '-fam', fam); } else fam = localStorage.getItem(LS + '-fam') || ''; } catch (e) { } return fam; }
  const cloudOn = () => CLOUD.pid.charAt(0) !== '_' && cHost() && !!famCode();
  const cUrl = (q) => 'https://firestore.googleapis.com/v1/projects/' + CLOUD.pid + '/databases/(default)/documents/trails/' + fam + (q ? '?' + q : '');
  const cNum = (f) => +(f && (f.integerValue || f.doubleValue)) || 0;
  const tfetch = (u, o) => { let c = null, t = 0; try { c = new AbortController(); t = setTimeout(() => c.abort(), 12000); } catch (e) { } return fetch(u, Object.assign({}, o, c ? { signal: c.signal } : {})).then((r) => { clearTimeout(t); return r; }, (e) => { clearTimeout(t); throw e; }); };
  async function cGet(light) {
    const r = await tfetch(cUrl(light ? 'mask.fieldPaths=ts&mask.fieldPaths=life' : ''), { cache: 'no-store' }); if (r.status === 404) return null; if (!r.ok) throw new Error('get ' + r.status);
    const f = (await r.json()).fields || {}; return { ts: cNum(f.ts), life: cNum(f.life), json: f.json ? f.json.stringValue : '' };
  }
  async function cPut() {
    const r = await tfetch(cUrl(''), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: { ts: { integerValue: String(S.ts) }, life: { integerValue: String(Math.round(S.life || 0)) }, json: { stringValue: JSON.stringify(S) } } }) });
    if (!r.ok) throw new Error('put ' + r.status);
  }
  const cHas = () => (S.life || 0) > 0 || S.placed;
  const cShow = () => { try { const e = document.getElementById('cst'); if (e) e.textContent = !cloudOn() ? '' : cState === 'ok' ? 'Saved online ✓' : cState === 'offline' ? 'Saved on this device ✓ It will join the online copy when the internet is back' : 'Checking online copy…'; } catch (e) { } };
  function cSoon() { clearTimeout(cT); cT = setTimeout(cPush, 3000); }
  function cTake(c) { // bring the online copy in; combine when this device has changes the online copy has not seen
    const o = fix(JSON.parse(c.json)), mine = (S.ts || 0) > (S.sy || 0) && cHas();
    if (mine) { const pin = S.pin; S = merge(S, o); S.pin = S.pin || pin; S.ts = Date.now(); cDirty = true; } else { const pin = S.pin, snd = S.sound; S = o; if (!S.pin) S.pin = pin; S.sound = snd; }
    S.sy = c.ts; store(); try { hud(); if (screen === 'home') home(); } catch (e) { }
  }
  async function cPull() {
    if (!cloudOn() || cBusy) return; cBusy = true;
    try {
      const c = await cGet(false);
      if (c && c.json && (c.ts > (S.sy || 0) || c.life > (S.life || 0))) cTake(c);
      else if (cHas() && (!c || (S.ts || 0) > c.ts)) cDirty = true;
      cState = 'ok'; cLast = Date.now();
    } catch (e) { cState = 'offline'; }
    cBusy = false; cShow(); if (cDirty) cSoon();
  }
  async function cPush() {
    if (!cloudOn() || !cDirty) return; if (cBusy) return cSoon(); cBusy = true; cDirty = false;
    try {
      const c = await cGet(true);
      if (c && (c.ts > (S.sy || 0) || c.life > (S.life || 0))) { const full = await cGet(false); if (full && full.json) { S.ts = Math.max(S.ts || 0, (S.sy || 0) + 1); cTake(full); cDirty = false; } }
      if (cHas()) { await cPut(); S.sy = S.ts; store(); }
      cState = 'ok'; cLast = Date.now();
    } catch (e) { cDirty = true; cState = 'offline'; }
    cBusy = false; cShow(); if (cDirty) { clearTimeout(cT); cT = setTimeout(cPush, cState === 'ok' ? 3000 : 20000); }
  }
  addEventListener('online', () => { if (cDirty) cSoon(); else cPull(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (cDirty) cPush(); } else if (screen === 'home' && Date.now() - cLast > 20000) cPull(); });
  async function push() {
    if (!db || dbBusy || !dbDirty) return; dbBusy = true; dbDirty = false;
    try { await db.doc('trail/progress').set({ json: JSON.stringify(S), ts: S.ts }); syncState = 'synced'; } catch (e) { syncState = 'local'; }
    dbBusy = false; if (dbDirty) dbTimer = setTimeout(push, 2500);
  }
  (async () => {
    try {
      if (!window.claude || !window.claude.use) return; db = await window.claude.use('db'); if (!db) return;
      const snap = await Promise.race([db.doc('trail/progress').get(), new Promise((_, r) => setTimeout(() => r(new Error('slow')), 10000))]);
      syncState = 'synced';
      const d = snap && snap.exists ? snap.data() : null;
      const rj = d && d.json ? JSON.parse(d.json) : null;
      if (rj && (rj.rs || 0) >= RESET && (+d.ts || 0) > (S.ts || 0)) { S = fix(rj); try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { } hud(); if (screen === 'home') home(); }
      else if (S.ts || rj) { if (!S.ts) S.ts = Date.now(); dbDirty = true; push(); }
    } catch (e) { db = null; }
  })();
  KEEP.open().then(async (ok) => {
    if (!ok) return; const j = await KEEP.get(); let o = null; try { o = j && JSON.parse(j); } catch (e) { }
    if (o && typeof o.shards === 'number' && (+o.ts || 0) > (S.ts || 0)) {
      S = fix(o); backFrom = 'second copy'; try { localStorage.setItem(LS, JSON.stringify(S)); localStorage.setItem(LS + '-copy', JSON.stringify(S)); } catch (e) { }
      try { hud(); if (screen === 'home') home(); } catch (e) { }
    } else if (S.ts) KEEP.put(JSON.stringify(S));
  });
  const day = () => S.days[today()] || (S.days[today()] = { secs: 0, q: 0, ok: 0, sh: 0, parts: {} });
  const skS = (id) => S.sk[id] || (S.sk[id] = { lv: 1, n: 0, ok: 0, run: 0 });
  const unS = (id) => S.alg.units[id] || (S.alg.units[id] = { lv: 1, n: 0, ok: 0, run: 0, pts: 0 });
  function touchStreak() {
    const t = today(), st = S.streak; if (st.last === t) return;
    st.n = st.last && dayDiff(st.last, t) <= 2 ? st.n + 1 : 1; if (st.n === 1) st.id = t; st.last = t; st.best = Math.max(st.best, st.n);
    if (st.n % 7 === 0) S.free++;
  }
  const liveStreak = () => S.streak.last && dayDiff(S.streak.last, today()) <= 2 ? S.streak.n : 0;

  /* ---------- effects ---------- */
  const fx = $('#fx'), fc = fx.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let parts = [], raf = 0;
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); for (const c of [fx, $('#sky')]) { c.width = innerWidth * d; c.height = innerHeight * d; } fc.setTransform(d, 0, 0, d, 0, 0); drawSky(); };
  // the page backdrop is the cover painting itself (without the fox, who sits beside the questions)
  function drawSky() { ART.paintScene($('#sky'), true); }
  /* Reward bursts: each one picks the next theme from a shuffled bag, so the shapes change every time. */
  const THEMES = {
    stars: { k: ['spark', 'star'], c: ['#ffc23d', '#ffd23f', '#fff3c4', '#ffe27a', '#fff'] },
    hearts: { k: ['heart'], c: ['#ff7a6b', '#ffb199', '#ffd978', '#fff'] },
    petals: { k: ['petal'], c: ['#ffffff', '#d6ecff', '#9fd0ff', '#ffe3c2'], g: .05, v: .7 },
    candy: { k: ['candy', 'lolly'], c: ['#1fc3e8', '#ffc23d', '#49e0a0', '#a78bfa', '#ff8a5c'] },
    gems: { k: ['gem'], c: ['#1fc3e8', '#7db4ff', '#49e0a0', '#ffc23d', '#c4a5ff'] },
    flowers: { k: ['flower'], c: ['#ffffff', '#bfe3ff', '#ffd978', '#8fd0ff'], g: .09, v: .85 },
    bubbles: { k: ['bubble'], c: ['#bfeaff', '#ffffff', '#9fd0ff'], g: -.03, v: .6 },
    party: { k: ['spark', 'heart', 'candy', 'petal', 'gem', 'flower', 'star'], c: ['#ffc23d', '#1fc3e8', '#ff8a5c', '#49e0a0', '#a78bfa', '#fff'] },
  };
  let tbag = [];
  function burst(x, y, n = 18, kind, big = 1) {
    if (calm) n = Math.min(n, 6);
    if (kind === 'star') kind = null;
    if (!kind || !THEMES[kind + 's'] && !THEMES[kind]) { if (!tbag.length) tbag = shuffle(Object.keys(THEMES).filter((t) => t !== 'hearts').concat(['party'])); kind = tbag.pop(); }
    const T = THEMES[kind] || THEMES[kind + 's'];
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (2 + Math.random() * 6) * (T.v || 1) * Math.sqrt(big); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, r: (5 + Math.random() * 8) * big, c: pick(T.c), life: 1, k: pick(T.k), rot: Math.random() * 6, g: T.g == null ? .16 : T.g, sp: (Math.random() - .5) * .2, ph: Math.random() * 6 }); }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function shape(p) {
    const r = p.r, g = fc; g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalAlpha = Math.min(1, Math.max(p.life, 0) * 1.6); g.fillStyle = p.c; g.beginPath();
    const shine = (x, y, w, h) => { g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(x, y, w, h, -.5, 0, 7); g.fill(); };
    if (p.k === 'heart') { g.moveTo(0, r * .9); g.bezierCurveTo(-r * 1.4, -r * .2, -r * .6, -r * 1.2, 0, -r * .4); g.bezierCurveTo(r * .6, -r * 1.2, r * 1.4, -r * .2, 0, r * .9); g.fill(); shine(-r * .4, -r * .35, r * .2, r * .12); }
    else if (p.k === 'spark') { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * .32 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); }
    else if (p.k === 'star') { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); shine(-r * .2, -r * .2, r * .2, r * .1); }
    else if (p.k === 'petal') { g.moveTo(0, -r); g.bezierCurveTo(r * .9, -r * .6, r * .7, r * .6, 0, r); g.bezierCurveTo(-r * .7, r * .6, -r * .9, -r * .6, 0, -r); g.fill(); g.strokeStyle = 'rgba(90,150,220,.35)'; g.lineWidth = .8; g.beginPath(); g.moveTo(0, -r * .7); g.lineTo(0, r * .8); g.stroke(); }
    else if (p.k === 'candy') { g.ellipse(0, 0, r * .75, r * .55, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-r * .7, 0); g.lineTo(-r * 1.4, -r * .5); g.lineTo(-r * 1.4, r * .5); g.closePath(); g.moveTo(r * .7, 0); g.lineTo(r * 1.4, -r * .5); g.lineTo(r * 1.4, r * .5); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = r * .16; g.beginPath(); g.moveTo(-r * .25, -r * .5); g.lineTo(-r * .45, r * .5); g.moveTo(r * .3, -r * .5); g.lineTo(r * .1, r * .5); g.stroke(); }
    else if (p.k === 'lolly') { g.arc(0, -r * .3, r * .7, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = r * .16; g.beginPath(); g.arc(0, -r * .3, r * .38, .4, 4.6); g.stroke(); g.strokeStyle = '#f4f7ff'; g.lineWidth = r * .18; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, r * .4); g.lineTo(0, r * 1.3); g.stroke(); }
    else if (p.k === 'gem') { g.moveTo(0, -r); g.lineTo(r * .75, -r * .25); g.lineTo(0, r); g.lineTo(-r * .75, -r * .25); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.moveTo(0, -r); g.lineTo(r * .75, -r * .25); g.lineTo(0, -r * .1); g.closePath(); g.fill(); g.fillStyle = 'rgba(10,30,80,.18)'; g.beginPath(); g.moveTo(-r * .75, -r * .25); g.lineTo(0, -r * .1); g.lineTo(0, r); g.closePath(); g.fill(); }
    else if (p.k === 'flower') { for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.moveTo(Math.cos(a) * r * .55 + r * .45, Math.sin(a) * r * .55); g.arc(Math.cos(a) * r * .55, Math.sin(a) * r * .55, r * .45, 0, 7); } g.fill(); g.fillStyle = '#ffb347'; g.beginPath(); g.arc(0, 0, r * .3, 0, 7); g.fill(); }
    else if (p.k === 'bubble') { g.globalAlpha *= .45; g.arc(0, 0, r, 0, 7); g.fill(); g.globalAlpha /= .45; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1; g.stroke(); shine(-r * .35, -r * .4, r * .25, r * .14); }
    g.restore();
  }
  function tick() {
    fc.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter((p) => p.life > 0); for (const p of parts) { p.ph += .12; p.x += p.vx + (p.g < .12 ? Math.sin(p.ph) * .9 : 0); p.y += p.vy; p.vy += p.g; if (p.g < .12) p.vy *= .97; p.vx *= .985; p.life -= p.g < .12 ? .011 : .015; p.rot += p.sp; shape(p); }
    raf = parts.length ? requestAnimationFrame(tick) : 0;
  }
  const burstAt = (el, n, kind, big) => { const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 3, width: 0, height: 0 }; burst(r.left + r.width / 2, r.top + r.height / 2, n, kind, big); };
  const bigBurst = () => { for (let i = 0; i < 6; i++) setTimeout(() => burst(innerWidth * (.15 + Math.random() * .7), innerHeight * (.15 + Math.random() * .45), 24, i % 3 === 2 ? 'heart' : null), i * 170); };
  let ac = null;
  /* Huli does not speak. It sits and breathes, celebrates a right answer with a random move, and sits still after a miss. */
  const POSES = ['sit', 'happy', 'proud', 'stand', 'wag', 'jump', 'bow', 'roll', 'lie']; POSES.forEach((n) => { const im = new Image(); im.src = 'poses/' + n + '.webp'; });
  // each move is a short run of real poses: [pose, milliseconds, motion]
  // each move is one or two real poses, cross-faded: [pose, milliseconds held, motion]
  // each right answer shows one new still pose; it stays until the next answer
  const MOVES = ['happy', 'proud', 'stand', 'wag', 'jump', 'bow', 'roll', 'lie'];
  let mbag = [], mT = 0;
  const pose = (n, cls) => { const f = document.querySelector('.gface'); if (!f) return false; const ims = [...f.querySelectorAll('.himg')], cur = ims.find((x) => x.classList.contains('on')), nxt = ims.find((x) => x !== cur);
    if (cur && cur.dataset.p !== n && nxt) { nxt.src = 'poses/' + n + '.webp'; nxt.dataset.p = n; nxt.classList.add('on'); cur.classList.remove('on'); }
    f.className = 'gface' + (n === 'sit' ? '' : ' posed') + (cls ? ' ' + cls : ''); return true; };
  const celebrate = () => { const f = document.querySelector('.gface'); if (!f) return; clearTimeout(mT); const cur = (f.querySelector('.himg.on') || {}).dataset;
    if (!mbag.length) mbag = shuffle(MOVES.slice()); let n = mbag.pop(); if (cur && cur.p === n) { if (!mbag.length) mbag = shuffle(MOVES.filter((x) => x !== n)); const o = mbag.pop(); mbag.unshift(n); n = o; } pose(n); };
  const sitStill = () => { clearTimeout(mT); pose('sit', 'still'); };
  // browsers (iPad Safari above all) only allow sound after a touch: wake the audio on the first tap or key press
  // iPad and iPhone mute page sounds when Silent Mode is on, yet let media (like videos) play. A silent looping clip, started on a tap, puts the page in the media group so the bells are heard
  let hush = null; const SIL = 'data:audio/wav;base64,UklGRsQPAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YaAPAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
  const media = () => { try { if (!S.sound) { if (hush) hush.pause(); return; } if (!hush) { hush = new Audio(SIL); hush.loop = true; hush.setAttribute('playsinline', ''); hush.volume = 1; } if (hush.paused) { const pr = hush.play(); if (pr && pr.catch) pr.catch(() => { }); } } catch (e) { } };
  const wake = () => { media(); try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); const o = ac.createOscillator(), g = ac.createGain(); g.gain.value = .0001; o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + .03); } catch (e) { } };
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach((ev) => addEventListener(ev, wake, { passive: true }));
  const BUILD = 'Dec 11 · 14:10';
  // a loud test beep as a plain audio clip (the kind of sound a muted iPad still plays)
  const beepURI = () => { const sr = 8000, n = sr * .7 | 0, b = new Uint8Array(44 + n * 2), dv = new DataView(b.buffer), W = (o, s) => { for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); };
    W(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); W(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, sr, true); dv.setUint32(28, sr * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); W(36, 'data'); dv.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) { const t = i / sr, f = t < .35 ? 784 : 1175, env = Math.min(1, i / 200) * Math.min(1, (n - i) / 1500); dv.setInt16(44 + i * 2, Math.sin(2 * Math.PI * f * t) * 22000 * env, true); }
    let s = ''; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return 'data:audio/wav;base64,' + btoa(s); };
  function soundCheck() {
    const ov = document.createElement('div'); ov.className = 'ov';
    ov.innerHTML = '<div class="card" style="text-align:left"><h3 style="margin-top:0">Sound check</h3><p class="mute" style="margin:0 0 10px">You should hear two sounds: first a loud <b>beep</b>, then a soft <b>bell</b> about a second later.</p><div id="sckLog" style="font:14px/1.6 ui-monospace,Menlo,monospace;white-space:pre-wrap;background:rgba(0,0,0,.28);border-radius:12px;padding:10px"></div><div class="row" style="margin-top:12px"><button class="btn primary" id="sckGo">Play again</button><button class="btn" id="sckX">Close</button></div></div>';
    document.body.appendChild(ov);
    const L = ov.querySelector('#sckLog'), log = (s) => { L.textContent += s + '\n'; };
    const run = () => {
      L.textContent = ''; log('version: ' + BUILD); log('sound switch: ' + (S.sound ? 'on' : 'OFF')); log('saving: main ' + (lsOK ? 'ok' : 'FAILED') + ', second copy ' + (idbOK ? 'ok' : 'none') + (backFrom ? ', restored from ' + backFrom : '') + (cloudOn() ? ', online copy ' + cState + (cLast ? ' at ' + new Date(cLast).toLocaleTimeString() : '') : location.hash.indexOf('#p1-') === 0 ? ', address copy ok' : ', address copy none') + (S.ts ? ', last saved ' + new Date(S.ts).toLocaleString() : ', nothing saved yet'));
      try { const a = new Audio(beepURI()); a.volume = 1; const pr = a.play(); if (pr && pr.then) pr.then(() => log('beep clip: playing'), (e) => log('beep clip: BLOCKED (' + (e && e.name) + ')')); else log('beep clip: started'); } catch (e) { log('beep clip: error ' + e); }
      try { log('quiet helper clip: ' + (hush ? (hush.paused ? 'paused' : 'running') : 'not started')); } catch (e) { }
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)(); log('bell engine before: ' + ac.state);
        const pr = ac.resume(); if (pr && pr.then) pr.then(() => log('bell engine after: ' + ac.state), (e) => log('bell engine resume failed: ' + (e && e.name)));
        const t = ac.currentTime + 1.1; [784, 988, 1175].forEach((f, k) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.0001, t + k * .12); g.gain.exponentialRampToValueAtTime(.3, t + k * .12 + .02); g.gain.exponentialRampToValueAtTime(.0001, t + k * .12 + .8); o.connect(g).connect(ac.destination); o.start(t + k * .12); o.stop(t + k * .12 + .9); });
        setTimeout(() => log('bell engine 2 s later: ' + ac.state), 2000);
      } catch (e) { log('bell engine error: ' + e); }
      try { log('voices on this device: ' + ('speechSynthesis' in window ? speechSynthesis.getVoices().length : 'none')); } catch (e) { }
    };
    ov.querySelector('#sckGo').onclick = run; ov.querySelector('#sckX').onclick = () => ov.remove(); run();
  }
  addEventListener('click', (e) => { if (e.target && e.target.closest && e.target.closest('#sck')) soundCheck(); });
  function sound(kind) {
    if (!S.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      // soft bells: a sine with a quiet octave above it and a long, gentle fade
      const SET = { ok: [[784, 0], [988, .09], [1175, .18]], heart: [[659, 0], [523, .16], [784, .32]], big: [[523, 0], [659, .1], [784, .2], [1047, .3], [1319, .42], [1568, .56]], tap: [[880, 0]] };
      const notes = SET[kind] || SET.ok, vol = kind === 'tap' ? .06 : kind === 'big' ? .2 : .17, len = kind === 'tap' ? .18 : kind === 'heart' ? .9 : .7;
      notes.forEach(([f, dt]) => { const t = ac.currentTime + dt; [[f, 1], [f * 2, .22], [f * 3, .06]].forEach(([fr, k]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = fr; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol * k, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .05); }); });
    } catch (e) { }
  }
  function hud(popId) {
    try { dockUp(); } catch (e) { }
    $('#cShards').innerHTML = I.star + '<span>' + lvNow().have + '</span>'; /* stars earned on this level: only goes up, starts again at each new level */ { const g = canClaim(), c = $('#cShards'); c.classList.toggle('gift', g); if (g) c.insertAdjacentHTML('beforeend', '<em class="gdot">🎁</em>'); c.title = g ? 'A badge is ready. Tap to open it.' : 'Stars earned on this level'; }
    $('#cHearts').innerHTML = I.heart + '<span>' + S.hearts + '</span>'; { const w = worked(), c = $('#cStreak'); c.innerHTML = DAYPOW(w); c.title = w + (w === 1 ? ' day' : ' days') + ' practiced' + (liveStreak() > 1 ? ', ' + liveStreak() + ' in a row' : ''); }
    if (popId) { const e = $('#' + popId); e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }
  }
  const ICON = { star: '<svg viewBox="0 0 24 24"><path d="M12 1.800l3 6.500 7 .900-5.200 4.900 1.400 7-6.200-3.500-6.200 3.500 1.400-7L2 9.200l7-.900z" fill="#ffd23f" stroke="#f0a020" stroke-width="1" stroke-linejoin="round"/></svg>', heart: '<svg viewBox="0 0 24 24"><path d="M12 21C5 15 2 11.500 2 7.800 2 5 4.200 3 6.800 3c2 0 3.800 1.100 5.200 3 1.400-1.900 3.200-3 5.200-3C19.800 3 22 5 22 7.800c0 3.700-3 7.200-10 13.200z" fill="#ff5d6c"/></svg>' };
  /* A few stars or hearts fly from where she earned them up to the counter, which pops as each one lands. */
  /* One big star or heart pops up where she earned it, with the number, then fades. */
  function popAt(kind, el, txt) { const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    const d = document.createElement('i'); d.className = 'bigpop ' + kind; d.innerHTML = ICON[kind] + '<b>' + txt + '</b>'; d.style.left = Math.max(70, Math.min(innerWidth - 70, r.left + r.width / 2)) + 'px'; d.style.top = Math.max(80, r.top + r.height / 2) + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 1300); }
  function flyTo(kind, el, chipId, n) {
    const chip = document.getElementById(chipId); if (!chip || calm) { hud(chipId); return; }
    const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 }, c = chip.getBoundingClientRect();
    const x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, x1 = c.left + 16, y1 = c.top + c.height / 2;
    for (let i = 0; i < n; i++) { const d = document.createElement('i'); d.className = 'fly'; d.innerHTML = ICON[kind]; document.body.appendChild(d);
      const sx = x0 + (Math.random() - .5) * 90, sy = y0 + (Math.random() - .5) * 50, mx = (sx + x1) / 2 + (Math.random() - .5) * 160, my = Math.min(sy, y1) - 60 - Math.random() * 60;
      const an = d.animate([{ transform: `translate(${x0}px,${y0}px) scale(.2) rotate(0)`, opacity: 0 }, { transform: `translate(${sx}px,${sy}px) scale(1.5) rotate(40deg)`, opacity: 1, offset: .22 }, { transform: `translate(${mx}px,${my}px) scale(1.1) rotate(200deg)`, opacity: 1, offset: .6 }, { transform: `translate(${x1}px,${y1}px) scale(.5) rotate(360deg)`, opacity: .9 }], { duration: 850 + i * 110, delay: i * 70, easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'both' });
      an.onfinish = () => { d.remove(); chip.classList.remove('pop'); void chip.offsetWidth; chip.classList.add('pop'); }; }
  }
  /* ---------- levels: every 500 stars EARNED (spending never counts against her) she graduates; the level counter starts again ---------- */
  const STEP = 500, PAY = '$5', LVN = ['Spark', 'Stargazer', 'Moon Fox', 'Comet Chaser', 'Aurora Rider', 'Sky Painter', 'Constellation Keeper', 'Nova', 'Galaxy Guide', 'Starlight Legend'];
  const lvName = (k) => k <= LVN.length ? LVN[k - 1] : 'Starlight Legend ' + (k - LVN.length + 1);
  const lvNow = () => ({ k: Math.floor((S.life || 0) / STEP) + 1, have: (S.life || 0) % STEP });
  const LEVEL = () => { const L = lvNow(); return `<section class="lvcard" aria-label="Your level"><div class="lvbadge"><small>LEVEL</small><b>${L.k}</b></div><div class="lvmid"><div class="lvname">${lvName(L.k)}</div><div class="bar lvbar"><i style="width:${Math.max(L.have / STEP * 100, 1.5)}%"></i></div><div class="lvsub"><b>${L.have}</b> of ${STEP} stars earned on this level. Finish it to earn <b class="payin">${PAY}</b> and reach <b>Level ${L.k + 1} · ${lvName(L.k + 1)}</b></div></div></section>`; };
  function showGrad(k) {
    const ov = document.createElement('div'); ov.className = 'ov grad';
    ov.innerHTML = `<div class="card gradcard"><div class="gradstar">${I.star}</div><div class="gradtag">LEVEL UP</div><h2>You graduated Level ${k}!</h2><p class="gradline"><b>${lvName(k)}</b> is complete. ${STEP} stars earned.</p><div class="gradnew"><small>You are now</small><b>Level ${k + 1} · ${lvName(k + 1)}</b></div><p class="soft" style="margin:10px 0 0">Your level count starts fresh for the new level. Every star you can spend is still yours.</p><div class="paybox"><div class="payburst"><b>${PAY}</b></div><p class="gradshow">You earned <b>${PAY}</b>! Show this to a parent to collect it.</p></div><button class="btn primary" id="gradOk">Keep going</button></div>`;
    document.body.appendChild(ov); ov.querySelector('#gradOk').onclick = () => { ov.remove(); if (screen === 'home') home(); };
    try { sound('big'); const r = ov.querySelector('.gradstar'); burstAt(r, 50, 'stars', 2); setTimeout(() => burstAt(r, 40, 'gems', 1.8), 450); const pb = ov.querySelector('.payburst'); setTimeout(() => { try { burstAt(pb, 44, 'stars', 2); sound('ok'); for (let q = 0; q < 14; q++) { const m = document.createElement('i'); m.className = 'payfly'; m.textContent = PAY; const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 190; m.style.setProperty('--dx', Math.cos(a) * d + 'px'); m.style.setProperty('--dy', Math.sin(a) * d - 60 + 'px'); m.style.animationDelay = (q * 45) + 'ms'; pb.appendChild(m); setTimeout(() => m.remove(), 2600); } } catch (e) { } }, 900); } catch (e) { }
  }
  function gradCheck() {
    S.lv = S.lv || { n: 0, log: [] }; const g = Math.floor((S.life || 0) / STEP), fresh = [];
    while (S.lv.n < g) { S.lv.n++; S.lv.log.push({ l: S.lv.n, d: today(), r: 0 }); fresh.push(S.lv.n); }
    if (fresh.length) { save(); setTimeout(() => showGrad(fresh[fresh.length - 1]), 1500); }
  }
  function award(n, el) { if (!n) return; S.shards += n; S.life += n; gradCheck(); day().sh += n; save(); hud('cShards'); if (el !== false) { burstAt(el, Math.min(26 + n * 6, 50), 'stars', 1.7); popAt('star', el, '+' + n); flyTo('star', el, 'cShards', Math.min(n + 4, 9)); } }
  function heart(el) { S.hearts++; save(); hud('cHearts'); burstAt(el, 36, 'heart', 1.9); popAt('heart', el, '+1'); flyTo('heart', el, 'cHearts', 6); setTimeout(() => sound('heart'), 260); }
  const yuzu = '<div class="hin"><img class="himg on" src="poses/sit.webp" data-p="sit" alt="Huli" draggable="false"><img class="himg" src="poses/happy.webp" data-p="happy" alt="" draggable="false"><i class="lid" style="left:62.3%;top:26.2%;transform:rotate(12deg)"></i><i class="lid" style="left:73.6%;top:25.7%;transform:rotate(-12deg)"></i></div>';
  const PRAISE = ['Correct!', 'Yes!', 'Good job!', 'Keep going!', 'That’s it!', 'Exactly right!', 'Nailed it!', 'Spot on!', 'Brilliant!', 'You got it!', 'Perfect!', 'Nice work!', 'Well done!', 'Right on target!', 'Sharp thinking!', 'Great job!', 'Yes, that’s right!', 'Beautiful!', 'Way to go!', 'Lovely work!', 'Bullseye!', 'Awesome!', 'Fantastic!', 'You’re on a roll!', 'Smart move!', 'Excellent!', 'Superb!', 'Right again!', 'Wonderful!', 'Clean work!'];
  let bag = []; let run = 0; const noRun = () => { run = 0; sitStill(); };
  /* Hearts float up out of Huli on a right answer: 1, then 2, then 3 while the run of right answers continues. */
  const floatHearts = (n) => { const f = document.querySelector('.gface'); if (!f) return; const r = f.getBoundingClientRect();
    for (let i = 0; i < n; i++) { const h = document.createElement('i'); h.className = 'fheart'; h.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 21C5 15 2 11.500 2 7.800 2 5 4.200 3 6.800 3c2 0 3.800 1.100 5.200 3 1.400-1.900 3.200-3 5.200-3C19.800 3 22 5 22 7.800c0 3.700-3 7.200-10 13.200z" fill="#ff5d6c"/><ellipse cx="7.500" cy="7.500" rx="2.200" ry="1.400" transform="rotate(-35 7.500 7.500)" fill="#fff" opacity=".7"/></svg>';
      h.style.left = (r.left + r.width * (.74 + (i - (n - 1) / 2) * .26) - 13) + 'px'; h.style.top = (r.top - 14) + 'px'; h.style.animationDelay = (i * .16) + 's'; h.style.setProperty('--dx', ((i - (n - 1) / 2) * 16) + 'px');
      document.body.appendChild(h); setTimeout(() => h.remove(), 1900 + i * 160); } };
  const praise = () => { if (!bag.length) bag = shuffle(PRAISE.slice()); run++; celebrate(); floatHearts(Math.min(run, 3)); return bag.pop(); };
  const TRYT = ['Missed! Try again, or tap <b>Teach me</b>.', 'Not this time. One more go, or tap <b>Teach me</b>!', 'Oops, missed. Want help? Tap <b>Teach me</b>.', 'Missed it. Try once more, or let me <b>teach</b> you!'];
  const RETRY = ['Missed! Peek at the hint and try again.', 'Not this time. One more go!', 'Oops, missed. You can get it!', 'Missed it. Try once more!', 'Nope, not yet. Hint’s below!', 'Missed. Shake it off and try again!'];
  const MISS = ['Missed this one. Onward!', 'Oops, missed. Next one’s yours!', 'Not this time. Keep going!', 'Missed it. No big deal!', 'That one got away. On we go!'];
  const WALK = ['Missed this one. Here’s how it works!', 'Not this time. Check the steps!', 'Missed it. Look, here’s the trick!', 'That one got away. Steps are below!'];

  /* ---------- keypad + answer helpers ---------- */
  let keyH = null;
  document.addEventListener('keydown', (e) => {
    if (!keyH || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key; let m = null;
    if (/^[0-9]$/.test(k) || k === '.' || k === '/') m = k; else if (k === '-') m = '-'; else if (k === 'Backspace') m = 'back'; else if (k === 'Enter') m = 'enter';
    if (m) { e.preventDefault(); keyH(m); }
  });
  function padHTML(simple) {
    const ks = simple ? ['7', '8', '9', '4', '5', '6', '1', '2', '3', 'back', '0', ''] : ['7', '8', '9', 'back', '4', '5', '6', '-', '1', '2', '3', '/', '0', '.'];
    return '<div class="pad" style="' + (simple ? 'grid-template-columns:repeat(3,1fr)' : '') + '">' + ks.map((k) => k === '' ? '<span></span>' : '<button type="button" data-k="' + k + '" class="' + (/\d/.test(k) ? '' : 'fn') + '"' + (k === '0' && !simple ? ' style="grid-column:span 2"' : '') + ' aria-label="' + (k === 'back' ? 'Delete' : k === '-' ? 'Negative' : k) + '">' + (k === 'back' ? '⌫' : k === '-' ? '(−)' : k === '/' ? '⁄' : k) + '</button>').join('') + '</div>';
  }
  function editBuf(buf, k, max = 9) {
    if (k === 'back') return buf.slice(0, -1);
    if (k === '-') return buf[0] === '-' ? buf.slice(1) : '-' + buf;
    if (buf.replace('-', '').length >= max) return buf;
    if (k === '.' && (/\.\d*$/.test(buf) || buf.includes('/') && /\/.*\./.test(buf))) return buf;
    if (k === '/' && (buf.includes('/') || !/\d$/.test(buf))) return buf;
    return buf + k;
  }
  function parseAns(s) {
    s = s.trim(); if (!s || s === '-') return null;
    if (s.includes('/')) { const [a, b] = s.split('/'); if (!a || !b || a === '-') return null; const A = +a, B = +b; return isFinite(A) && isFinite(B) && B !== 0 ? A / B : null; }
    const v = +s; return isFinite(v) ? v : null;
  }
  const showBuf = (b) => b.replace('-', '−').replace('/', ' ⁄ ');
  const unsimplified = (b) => { if (!b.includes('/')) return false; const [a, c] = b.split('/').map((v) => Math.abs(+v)); return Number.isInteger(a) && Number.isInteger(c) && GEN.gcd(a, c) > 1; };

  /* ---------- screens ---------- */
  function set(html, name) { screen = name; const hc = document.getElementById('homeChip'); if (hc) hc.hidden = name === 'home'; const zc = document.getElementById('zhChip'); if (zc) zc.hidden = name === 'zh' || !window.ChineseCorner; const mc = document.getElementById('mathChip'); if (mc) mc.hidden = name !== 'zh'; keyH = null; if (zhOn) { try { window.ChineseCorner.unmount(); } catch (e) { } zhOn = false; } app.innerHTML = html; scrollTo(0, 0); dockUp(); }
  let zhOn = false;
  const curUnit = () => ALG[Math.min(S.alg.u, ALG.length - 1)];

  /* Days worked (never lost), the comic bubble that shows them, and prizes at round numbers. */
  const MILES = [[10, 20], [30, 40], [60, 60], [100, 100], [150, 100], [200, 150], [300, 150], [365, 300]];
  const worked = () => Object.values(S.days).filter((d) => d && ((d.parts && Object.keys(d.parts).length) || d.q > 0)).length;
  const nextMile = () => MILES.find((m) => m[0] > worked());
  const burstPts = (n, rx, ry, k) => { let s = ''; for (let i = 0; i < n * 2; i++) { const t = i / (n * 2) * 6.2832 - 1.5708, q = i % 2 ? k : 1; s += (100 + Math.cos(t) * rx * q).toFixed(1) + ',' + (70 + Math.sin(t) * ry * q).toFixed(1) + ' '; } return s; };
  const DAYPOW = (w) => `<svg viewBox="0 0 200 140" preserveAspectRatio="none" aria-hidden="true"><polygon points="${burstPts(12, 97, 67, .8)}" fill="#ffd23f" stroke="#12254f" stroke-width="5" stroke-linejoin="round"/></svg><b>${w}</b><span>${w === 1 ? 'DAY' : 'DAYS'}</span>`;
  const POW = () => { const w = worked(), st = liveStreak(); if (!w) return '';
    return `<div class="pow" role="img" aria-label="${w} days worked${st > 1 ? ', ' + st + ' in a row' : ''}"><svg viewBox="0 0 200 140" aria-hidden="true"><polygon points="${burstPts(14, 96, 66, .78)}" fill="#12254f" transform="translate(5 6)"/><polygon points="${burstPts(14, 96, 66, .78)}" fill="#ffd23f" stroke="#12254f" stroke-width="4" stroke-linejoin="round"/><polygon points="${burstPts(14, 80, 52, .8)}" fill="#fff8dc"/></svg>
<div class="powt"><b>${w === 1 ? 'DAY 1!' : w + ' DAYS!'}</b><span>${w === 1 ? 'You started!' : st > 1 ? st + ' in a row' : 'on the trail'}</span></div></div>`; };
  function checkMiles() { const w = worked(); S.miles = S.miles || {}; const m = MILES.filter((x) => w >= x[0] && !S.miles[x[0]]).pop(); if (!m) return checkHearts();
    MILES.forEach((x) => { if (w >= x[0]) S.miles[x[0]] = 1; }); S.free++; award(m[1], false); save();
    const o = overlay(`<div class="pow big"><svg viewBox="0 0 200 140" aria-hidden="true"><polygon points="${burstPts(16, 96, 66, .74)}" fill="#12254f" transform="translate(5 6)"/><polygon points="${burstPts(16, 96, 66, .74)}" fill="#ffd23f" stroke="#12254f" stroke-width="4" stroke-linejoin="round"/><polygon points="${burstPts(16, 80, 52, .78)}" fill="#fff8dc"/></svg><div class="powt"><b>${m[0]} DAYS!</b><span>WOW!</span></div></div>
<h2 style="font-size:28px;margin-top:6px">${m[0]} days of practice!</h2>
<p class="soft" style="margin:0">That is real dedication. Here is your prize.</p>
<div class="tally"><div class="tile"><b>+${m[1]}</b><span>bonus stars</span></div><div class="tile"><b>+1</b><span>bonus badge</span></div></div>
<button class="btn" id="mok">Yay!</button>`);
    bigBurst(); sound('big'); o.querySelector('#mok').onclick = () => { o.remove(); home(); }; }
  const HMILES = [10, 25, 50, 100, 150, 200, 300, 400, 500];
  const nextHeart = () => HMILES.find((m) => m > S.hearts);
  function checkHearts() { S.hmiles = S.hmiles || {}; const m = HMILES.filter((x) => S.hearts >= x && !S.hmiles[x]).pop(); if (!m) return;
    HMILES.forEach((x) => { if (S.hearts >= x) S.hmiles[x] = 1; }); S.free++; save();
    const o = overlay(`<div class="bigheart">${I.heart}<b>${m}</b></div>
<h2 style="font-size:28px;margin-top:6px">${m} courage hearts!</h2>
<p class="soft" style="margin:0">Every one of those is a time you kept going. A hidden badge is waiting for you.</p>
<div class="tally"><div class="tile"><b>+1</b><span>bonus badge</span></div></div>
<button class="btn" id="mok">Yay!</button>`);
    for (let i = 0; i < 5; i++) setTimeout(() => burst(innerWidth * (.2 + Math.random() * .6), innerHeight * (.2 + Math.random() * .4), 22, 'heart'), i * 170);
    sound('big'); o.querySelector('#mok').onclick = () => { o.remove(); home(); }; }
  /* a prize she can open right now: enough stars for a sketchbook animal, or a free discovery */
  /* Badges are free: one for every COST stars earned. S.spent counts the star badges already opened
     (older saves paid with stars, so it starts as the number they bought). The star number never goes down. */
  const spentOf = (x) => typeof x.spent === 'number' ? x.spent : Math.max(0, Math.floor(((x.life || 0) - (x.shards || 0)) / COST));
  const due = () => { if (typeof S.spent !== 'number') S.spent = spentOf(S); return Math.max(0, Math.floor((S.life || 0) / COST) - S.spent); };
  const toNext = () => COST - ((S.life || 0) % COST);
  const canClaim = () => (S.free > 0 || due() > 0) && CARDS.some((c) => !S.cards.includes(c.id));
  const PRIZE = () => canClaim() ? `<section class="prize"><div class="pgift">🎁</div><div class="ptxt"><b>A badge is ready!</b><span>${S.free ? 'You earned a bonus badge.' : 'Every ' + COST + ' stars earns a badge.'} Open it to see what you got: an animal, a treat, an instrument or mog friend.</span></div><button type="button" class="btn claim">Open my badge</button></section>` : '';
  /* friends she has collected sit on the home picture with Huli (newest first) */
  /* Badge collection: every animal she has found stays in view as a round badge at the foot of each page.
     Foxes come first on math pages and cats first in the Chinese corner. Tap a badge to see its card. */
  let dockKey = '';
  function dockUp(force) {
    const el = document.getElementById('dock'); if (!el) return;
    const W = document.documentElement.clientWidth, key = screen + '|' + (S.placed ? 1 : 0) + '|' + S.cards.join(',') + '|' + W; if (key === dockKey && !force) return; dockKey = key;
    if (screen === 'parent' || !S.placed) { el.hidden = true; return; }
    const pref = screen === 'zh' ? 'cat' : '';
    let got = S.cards.map((id) => CARDS.find((c) => c.id === id)).filter(Boolean).reverse(); if (pref) got = got.filter((c) => c.k === pref).concat(got.filter((c) => c.k !== pref));
    el.hidden = false; el.dataset.screen = screen;
    const cs = getComputedStyle(el), size = parseFloat(cs.getPropertyValue('--bs')) || 46, gap = 8, inner = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const per = Math.max(3, Math.floor((inner + gap) / (size + gap))), room = per * 2 - 2, left = CARDS.length - got.length;   // two rows at most, the same on every device
    const show = got.slice(0, got.length > room ? room - 1 : room);
    const items = [`<a href="#" class="bdg n seebook"><span>Badges<b>${got.length}/${CARDS.length}</b></span></a>`];
    show.forEach((c) => items.push(`<button type="button" class="bdg" data-badge="${c.id}" aria-label="${esc(c.name)}" title="${esc(c.name)}">${head(c)}</button>`));
    if (got.length > show.length) items.push(`<a href="#" class="bdg q seebook">+${got.length - show.length}</a>`);
    else if (left) items.push(`<span class="bdg q" title="More to find">?</span>`);
    el.innerHTML = items.join('');
  }
  addEventListener('resize', () => dockUp(true));
  document.addEventListener('click', (e) => { const t = e.target.closest && e.target.closest('.seebook'); if (!t) return; e.preventDefault(); if (screen !== 'home') home(); setTimeout(() => { const b = document.getElementById('book'); if (b && b.scrollIntoView) b.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80); });
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-badge]'); if (!b) return; const c = CARDS.find((x) => x.id === b.dataset.badge); if (c) showCard(c); });
  const FRIENDS = () => { const got = S.cards.map((id) => CARDS.find((c) => c.id === id)).filter(Boolean).reverse(); if (!got.length) return ''; const show = got.slice(0, 5); return `<div class="friends" aria-label="Friends you have found"><small>My badges · ${got.length} of ${CARDS.length}</small><div class="frow">${show.map((c) => `<button type="button" class="fr" data-card="${c.id}" aria-label="${c.name}">${head(c)}</button>`).join('')}${got.length > show.length ? `<a href="#" class="fr more seebook">+${got.length - show.length}</a>` : ''}</div></div>`; };
  const LEGEND = () => LEVEL() + `<section class="keyrow" aria-label="What you collect">
<div class="lg">${I.star}<div><b>Stars</b><span>1 for a right answer, 2 if you’re quick, and a few more for finishing. They only go up, and start again at each new level. Every 60 stars earns a new badge. <a href="#" class="seebook">See the sketchbook</a></span></div></div>
<div class="lg">${I.heart}<div><b>Courage hearts</b><span>For getting it right after a miss, and for finishing a Chinese chat.${nextHeart() ? ' Reach <b>' + nextHeart() + '</b> to find a hidden badge.' : ''}</span></div></div>
<div class="lg"><span class="chip daypow mini">${DAYPOW(worked())}</span><div><b>Days</b><span>Every day you practice counts, and the count never goes down.${nextMile() ? ' Reach <b>' + nextMile()[0] + '</b> for a prize.' : ''}${liveStreak() > 1 ? ' Now <b>' + liveStreak() + ' in a row</b>.' : ''}</span></div></div>
</section>`;
  function home() {
    if (!S.placed) return welcome();
    hud();
    const d = day(), allDone = PARTS.every((p) => d.parts[p[0]]), hr = new Date().getHours(), u = curUnit(), us = unS(u.id);
    const hello = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
    const nextP = PARTS.find((p) => !d.parts[p[0]]);
    const zh = window.ChineseCorner;
    set(`${!lsOK && !idbOK ? '<div class="tip" style="border-color:var(--gold)"><b>This tab cannot save progress.</b> Open the app in a normal Safari tab (not Private) so stars are kept.</div>' : ''}${PRIZE()}<section class="hero">
<div class="heroL"><span class="eyebrow">${hello}</span>
<h1>${allDone ? 'Today’s trail is complete.' : 'Tonight’s trail is ready.'}</h1>
<p class="say">${allDone ? 'Huli is proud of you. Come back tomorrow, or play a bonus round if you feel like it.' : 'Three short stops, about 12 minutes. Huli walks with you the whole way.'}</p>
${nextMile() && worked() ? `<p class="mile"><span>${nextMile()[0] - worked()} more day${nextMile()[0] - worked() === 1 ? '' : 's'} to your <b>${nextMile()[0]}-day prize</b></span></p>` : ''}
<div class="steps">${PARTS.map((p) => `<div class="step ${d.parts[p[0]] ? 'done' : ''}"><b>${p[1]}</b><span>${p[2]}</span></div>`).join('')}</div>
<div class="duo">${allDone ? `<div class="big math done"><b>Math</b><span>Done today ✓</span></div>` : `<button class="big math" id="go"><b>Math</b><span>${d.parts.f || d.parts.w ? 'Continue: ' + nextP[1] : 'Start today’s trail'}</span></button>`}${zh ? `<button class="big zh" id="zh"><b>中文 Chinese</b><span>${d.parts.z ? 'Done today ✓ Chat again?' : 'Chat with 小月 and 小白'}</span></button>` : ''}</div>${allDone ? `<div class="row">${PARTS.map((p) => `<button class="btn sm" data-bonus="${p[0]}">Bonus: ${p[1]}</button>`).join('')}</div>` : ''}
</div><div class="scene">${scene()}<i class="comet"></i></div></section>${LEGEND()}
<section class="card trail"><div class="row between"><h2 style="font-size:22px">Constellation trail</h2><span class="mute">Algebra I, ${S.alg.u} of ${ALG.length} constellations lit</span></div>${trailSVG()}
<div class="cap"><b id="capN">${u.name}</b><div class="meter" aria-label="Progress in this unit"><i id="capM" style="width:${Math.min(100, us.pts / CLEAR * 100)}%"></i></div><span class="mute" id="capT">${S.alg.u >= ALG.length ? 'All lit' : Math.min(CLEAR, Math.floor(us.pts)) + ' of ' + CLEAR + ' to light it'}</span></div></section>
<section class="card" id="book"><div class="row between" style="margin-bottom:12px"><div><h2 style="font-size:22px">Field sketchbook</h2><span class="mute">${S.cards.length} of ${CARDS.length} badges found</span></div>
<button class="btn gold sm" id="summon" ${due() || S.free ? '' : 'disabled'}>${due() || S.free ? 'Open a new badge (' + (due() + S.free) + ')' : 'Next badge in ' + toNext() + ' stars'}</button></div>
<div class="cardrow">${CARDS.map((c) => S.cards.includes(c.id) ? `<button class="mini" data-card="${c.id}" aria-label="${c.name}">${head(c)}</button>` : `<div class="mini lock">?</div>`).join('')}</div></section>
<div class="foot"><button id="snd">Sound: ${S.sound ? 'on' : 'off'}</button><button id="par">Parent view</button><button id="sck">Sound check</button><span id="cst" class="soft" style="margin-left:8px;font-size:13px"></span><span id="ost" class="soft" style="display:block;width:100%;font-size:13px;margin-top:6px"></span></div>`, 'home');
    paintScene($('.scn')); cShow();
    setTimeout(checkMiles, 500);
    const go = $('#go'); if (go) go.onclick = () => { sound('tap'); startNext(); };
    $$('[data-bonus]').forEach((b) => b.onclick = () => runPart(b.dataset.bonus, true));
    $$('[data-card]').forEach((b) => b.onclick = () => showCard(CARDS.find((c) => c.id === b.dataset.card)));
    $('#summon').onclick = summon; $('#par').onclick = pinGate;
    $('#snd').onclick = () => $('#sndChip').click();
    if (zh) $('#zh').onclick = openZh;
    $$('.node').forEach((nd) => nd.onclick = () => { const i = +nd.dataset.i, un = ALG[i], st = unS(un.id); $('#capN').textContent = un.name; $('#capM').style.width = (i < S.alg.u ? 100 : Math.min(100, st.pts / CLEAR * 100)) + '%'; $('#capT').textContent = i < S.alg.u ? 'Lit. It still comes back for review.' : i === S.alg.u ? Math.min(CLEAR, Math.floor(st.pts)) + ' of ' + CLEAR + ' to light it' : 'Further up the trail'; });
  }
  function trailSVG() {
    const n = ALG.length, W = 960, H = 176, pts = ALG.map((_, i) => [40 + i * (W - 80) / (n - 1), 75 + Math.sin(i * 1.25) * 38 + (i % 2 ? 10 : -10)]);
    let o = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Algebra units as a constellation">`;
    for (let i = 1; i < n; i++) o += `<line x1="${pts[i - 1][0]}" y1="${pts[i - 1][1]}" x2="${pts[i][0]}" y2="${pts[i][1]}" stroke="${i <= S.alg.u ? '#ffc23d' : '#ffffff'}" stroke-opacity="${i <= S.alg.u ? .8 : .22}" stroke-width="2" stroke-dasharray="${i <= S.alg.u ? '' : '3 7'}"/>`;
    pts.forEach(([x, y], i) => {
      const lit = i < S.alg.u, cur = i === S.alg.u;
      o += `<g class="node" data-i="${i}" tabindex="0" role="button" aria-label="${ALG[i].name}"><circle cx="${x}" cy="${y}" r="26" fill="transparent"/>` + (cur ? `<circle cx="${x}" cy="${y}" r="17" fill="none" stroke="#1fc3e8" stroke-width="2.5"><animate attributeName="r" values="15;21;15" dur="2.4s" repeatCount="indefinite"/></circle>` : '') +
        `<path transform="translate(${x} ${y}) scale(${lit ? 1.25 : cur ? 1.05 : .8})" d="M0-12L2.800-2.800 12 0 2.800 2.800 0 12-2.800 2.800-12 0-2.800-2.800z" fill="${lit ? '#ffc23d' : cur ? '#fff' : '#9fbbe6'}" opacity="${lit || cur ? 1 : .55}"/><text x="${x}" y="${y + 38}" text-anchor="middle" font-size="13" fill="#bcd0ee" font-weight="700">${i + 1}</text></g>`;
    });
    return o + '</svg>';
  }

  function welcome() {
    set(`<section class="hero"><div class="heroL"><span class="eyebrow">Welcome</span><h1>A short walk under the evening sky.</h1>
<p class="say">I’m Huli. Before we set off, I’d like to see what you already know so the trail starts in the right place. It takes about five minutes and it is not a test. Just give each one your best try.</p>
<div class="duo"><button class="big math" id="go"><b>Math</b><span>Find my starting point</span></button>${window.ChineseCorner ? `<button class="big zh" id="zh"><b>中文 Chinese</b><span>Chat with 小月 and 小白</span></button>` : ''}</div></div>
<div class="scene">${scene()}<i class="comet"></i></div></section>${LEGEND()}<div class="foot"><button id="par">Parent view</button><button id="sck">Sound check</button><span id="cst" class="soft" style="margin-left:8px;font-size:13px"></span><span id="ost" class="soft" style="display:block;width:100%;font-size:13px;margin-top:6px"></span></div>`, 'home');
    paintScene($('.scn')); $('#go').onclick = placement; $('#par').onclick = pinGate; if ($('#zh')) $('#zh').onclick = openZh;
  }

  /* ---------- session flow ---------- */
  /* Tricky ones: kinds of question she recently missed or needed Teach me for. Two or three of them open the next day's
     warm-up and algebra with new numbers, in place of regular questions, so the session stays the same length. */
  const tricky = () => { if (!S.tricky) { S.tricky = []; (S.miss || []).slice(0, 12).reverse().forEach((m) => { const n = String(m.t || '').replace(' (review)', ''), s = SK.find((x) => x.name === n), u = ALG.find((x) => x.name === n); if (s || u) trickyAdd(s ? s.id : u.id, s ? 'w' : 'a', m.d); }); } return S.tricky; };
  function trickyAdd(id, k, d) { const t = (S.tricky || (S.tricky = [])).filter((x) => x.id !== id); t.unshift({ id, k, d: d || today() }); S.tricky = t.slice(0, 12); }
  function startNext() { const d = day(), p = PARTS.find((q) => !d.parts[q[0]]); if (!p) return home(); runPart(p[0], false); }
  function runPart(p, bonus) {
    if (p === 'f') return sprint(bonus);
    if (p === 'w') {
      const order = SK.map((s) => ({ s, w: Math.random() + (skS(s.id).n ? 1 - skS(s.id).ok / skS(s.id).n : .6) })).sort((a, b) => b.w - a.w).slice(0, 3).map((o) => o.s);
      const wi = shuffle(order).map((s) => ({ g: s.g[skS(s.id).lv - 1], id: s.id, name: s.name, sk: true }));
      const tw = tricky().filter((x) => x.k === 'w' && x.d !== today()).map((x) => SK.find((s) => s.id === x.id)).filter(Boolean)[0];
      if (tw) { const at = wi.findIndex((x) => x.id === tw.id); if (at >= 0) wi.splice(at, 1); else wi.pop(); wi.unshift({ g: tw.g[skS(tw.id).lv - 1], id: tw.id, name: tw.name, sk: true, tricky: true }); }
      return runRound({ kind: 'w', bonus, title: 'Warm-up', items: wi });
    }
    const ui = Math.min(S.alg.u, ALG.length - 1), u = ALG[ui], st = unS(u.id), items = [];
    for (let i = 0; i < 4; i++) { const lv = i === 0 ? Math.max(1, st.lv - 1) : st.lv; items.push({ g: u.g[lv - 1], id: u.id, name: u.name, lv }); }
    if (ui > 0) { const r = ALG[ri(0, ui - 1)]; items.splice(2, 0, { g: r.g[ri(1, 2)], id: r.id, name: r.name + ' (review)', lv: 2, review: true }); }
    else items.push({ g: u.g[st.lv - 1], id: u.id, name: u.name, lv: st.lv });
    tricky().filter((x) => x.k === 'a' && x.d !== today()).map((x) => ALG.findIndex((q) => q.id === x.id)).filter((n) => n >= 0 && n <= ui).slice(0, 2).forEach((n, j) => {
      const r = ALG[n], cur = n === ui, lv = cur ? st.lv : Math.min(2, unS(r.id).lv || 1); items[j] = { g: r.g[lv - 1], id: r.id, name: r.name, lv, review: !cur, tricky: true };
    });
    runRound({ kind: 'a', bonus, title: 'Algebra: ' + u.name, items });
  }
  function finishPart(p, bonus, res) {
    const d = day(); if (!bonus) d.parts[p] = 1; touchStreak();
    const stars = res.q ? (res.first / res.q >= .85 ? 3 : res.first / res.q >= .6 ? 2 : 1) : 1; S.stars += stars;
    let unitUp = null;
    if (p === 'a') { const u = curUnit(), st = unS(u.id); if (S.alg.u < ALG.length && st.pts >= CLEAR) { unitUp = u; S.alg.u++; S.free++; } }
    save(); hud();
    const last = PARTS.every((q) => d.parts[q[0]]) && !bonus, title = PARTS.find((q) => q[0] === p)[1];
    set(`<section class="card center"><span class="eyebrow">${title} complete</span>
<div class="bigstars">${[0, 1, 2].map(() => I.star).join('')}</div>
<h2 style="font-size:30px">${stars === 3 ? 'Brilliant work.' : stars === 2 ? 'Strong round.' : 'You finished it. That counts.'}</h2>
<p class="soft" style="max-width:46ch;margin:0">${res.note || (res.stuck ? 'The ones that were tricky today will come back, and they get easier every time you meet them.' : 'Every answer landed. Huli’s tail is wagging.')}</p>
<div class="tally"><div class="tile"><b>${res.first} / ${res.q}</b><span>right first try</span></div><div class="tile"><b>+${res.sh + stars * 2}</b><span>stars</span></div>${res.hearts ? `<div class="tile"><b>+${res.hearts}</b><span>courage hearts</span></div>` : ''}${res.extra || ''}</div>
${PRIZE()}${unitUp ? `<div class="tip"><b>New constellation lit: ${unitUp.star}.</b> You finished ${unitUp.name}. A free sketchbook discovery is waiting on the home screen.</div>` : ''}
<div class="row" style="justify-content:center"><button class="btn primary" id="nx" style="font-size:19px">${last ? 'Finish today’s trail' : bonus || PARTS.every((q) => d.parts[q[0]]) ? 'Back to the trail' : 'Next stop'}</button></div></section>`, 'end');
    award(stars * 2, false);
    $$('.bigstars svg').forEach((s, i) => { if (i < stars) setTimeout(() => { s.classList.add('on'); burstAt(s, 14); sound('ok'); }, 350 + i * 380); });
    if (unitUp) setTimeout(() => { bigBurst(); sound('big'); }, 1500);
    $('#nx').onclick = () => last ? sessionEnd() : bonus ? home() : startNext();
    keyH = (k) => { if (k === 'enter') $('#nx').click(); };
  }
  function sessionEnd() {
    const d = day(); if (!d.bonus) { d.bonus = 1; award(10, false); }
    set(`<section class="card center"><span class="eyebrow">Trail complete</span><h1 style="font-size:36px">That’s today done.</h1>
<p class="soft" style="max-width:44ch;margin:0">About ${Math.max(1, Math.round(d.secs / 60))} minutes of real practice. Small walks like this, most days, are exactly how it gets easier.</p>
<div class="tally"><div class="tile"><b>${liveStreak()}</b><span>day streak</span></div><div class="tile"><b>+10</b><span>finishing bonus</span></div><div class="tile"><b>${d.sh}</b><span>stars earned today</span></div></div>
<div class="row" style="justify-content:center"><button class="btn primary" id="nx">Back to the trail</button></div></section>`, 'end');
    bigBurst(); sound('big'); $('#nx').onclick = home; keyH = (k) => { if (k === 'enter') home(); };
  }

  /* ---------- fact sprint ---------- */
  function pickFacts() {
    const pool = [];
    for (let a = 2; a <= 12; a++) for (let b = a; b <= 12; b++) { pool.push({ k: a + 'x' + b, a, b, d: 0 }); pool.push({ k: a * b + '/' + a, a, b, d: 1 }); if (a !== b) pool.push({ k: a * b + '/' + b, a: b, b: a, d: 1 }); }
    const w = (f) => { const s = S.facts[f.k], easy = [2, 5, 10, 11].includes(f.a) || [2, 5, 10, 11].includes(f.b) ? .5 : 1; return easy * (s ? .4 + 3 * (1 - s.o / s.n) + Math.min(Math.max((s.t - 2500) / 2000, 0), 2) : 1.5); };
    const take = (arr, n) => { const out = []; arr = arr.slice(); while (out.length < n && arr.length) { let tot = arr.reduce((t, f) => t + w(f), 0), r = Math.random() * tot, i = 0; for (; i < arr.length - 1; i++) { r -= w(arr[i]); if (r <= 0) break; } out.push(arr.splice(i, 1)[0]); } return out; };
    return shuffle([...take(pool.filter((f) => !f.d), 8), ...take(pool.filter((f) => f.d), 4)]).map((f) => f.d ? { k: f.k, t: f.a * f.b + ' ÷ ' + f.a, a: f.b, full: f.a * f.b + ' ÷ ' + f.a + ' = ' + f.b } : (Math.random() < .5 ? { k: f.k, t: f.a + ' × ' + f.b, a: f.a * f.b, full: f.a + ' × ' + f.b + ' = ' + f.a * f.b } : { k: f.k, t: f.b + ' × ' + f.a, a: f.a * f.b, full: f.b + ' × ' + f.a + ' = ' + f.a * f.b }));
  }
  function sprint(bonus) {
    const q = pickFacts(), total = q.length, res = { q: total, first: 0, sh: 0, hearts: 0, stuck: 0 }; let i = 0, buf = '', t0 = 0, lock = false, times = [], swift = 0; const again = [], revisit = [];
    set(`<section class="card"><div class="rhead"><h2>Fact sprint</h2><span class="mute" id="cnt"></span><button class="btn sm" id="quit">Leave</button></div>
<div class="bar" style="margin:12px 0"><i id="pb" style="width:0"></i></div>
<div class="rgrid"><div><div class="guide"><div class="gface">${yuzu}</div><div class="bubble" id="bub">No timer. Just go for it!</div></div>
<div class="fact" id="fact"></div><div class="factnote" id="note"></div><div id="fteach"></div></div>
<div class="acol"><div class="ans" id="ans"></div>${padHTML(true)}</div></div></section>`, 'sprint');
    $('#quit').onclick = home;
    let retry = false;
    const fTeach = (f) => {
      const m = f.t.match(/^(\d+) (.) (\d+)$/), x = +m[1], y = +m[3], div = m[2] === '÷';
      const rows = div ? f.a : x, cols = y, cnt = []; for (let k = 1; k <= rows; k++) cnt.push(k * cols);
      const dots = Array.from({ length: rows }, () => '<span class="dr">' + '<span class="dd"></span>'.repeat(cols) + '</span>').join('');
      const seq = div ? cnt.join(', ') : cnt.slice(0, -1).join(', ') + ', <b>?</b>';
      $('#fteach').innerHTML = `<div class="teach fte"><div class="thead"><b>Huli shows you how</b></div><div class="tx">${div ? `Think: <b>${y} × ? = ${x}</b>. Count by ${y}s until you reach ${x}.` : `${x} × ${y} means <b>${x} rows of ${y}</b>. Count by ${y}s, one for each row.`}</div><div class="tdots" style="--c:${cols}">${dots}</div><div class="seq">${seq}</div><div class="tyou">${div ? 'How many numbers did you count? That is your answer.' : 'What comes next? That is your answer.'}</div></div>`;
      $('#bub').textContent = 'Watch this. Then your turn!';
    };
    const show = () => { const f = q[i]; $('#fact').textContent = f.t; buf = ''; draw(); $('#fteach').innerHTML = ''; $('#cnt').textContent = Math.min(i + 1, total) + ' of ' + total + (i >= total ? ' (second look)' : ''); $('#pb').style.width = Math.min(i, total) / total * 100 + '%'; t0 = Date.now(); lock = false; retry = false; };
    const draw = () => { $('#ans').className = 'ans'; $('#ans').innerHTML = buf ? esc(buf) + '<i class="caret"></i>' : '<i class="caret"></i>'; };
    const done = () => {
      const okT = times.length ? times.reduce((a, b) => a + b, 0) / times.length / 1000 : 0; S.sprint.runs++;
      let best = false; if (res.first >= 9 && okT && (!S.sprint.best || okT < S.sprint.best)) { best = S.sprint.best > 0; S.sprint.best = +okT.toFixed(2); }
      res.note = best ? 'New personal best speed. Your facts are getting quicker.' : revisit.length ? 'Worth another look: ' + [...new Set(revisit)].join(', ') + '. They will show up again soon.' : 'Every fact right on the first go.';
      res.extra = `<div class="tile"><b>${okT ? okT.toFixed(1) + 's' : '-'}</b><span>average per fact</span></div><div class="tile"><b>${swift}</b><span>lightning answers</span></div>`;
      res.stuck = revisit.length; finishPart('f', bonus, res);
    };
    const next = () => { i++; if (i >= q.length) return done(); show(); };
    keyH = (k) => {
      if (lock || k === 'enter' || k === '-' || k === '.' || k === '/') return;
      buf = k === 'back' ? buf.slice(0, -1) : (buf + k).slice(0, 3); draw(); const f = q[i];
      if (buf.length < String(f.a).length) return;
      lock = true; const ms = Math.min(Date.now() - t0, 15000), ok = +buf === f.a, st = S.facts[f.k] || (S.facts[f.k] = { n: 0, o: 0, t: 0 }), second = i >= total, d = day();
      if (!second && !retry) { st.n++; if (ok) st.o++; st.t = st.n === 1 ? ms : Math.round(st.t * .6 + ms * .4); d.q++; d.secs += Math.round(ms / 1000) + 1; }
      if (ok) {
        $('#ans').classList.add('good'); const fast = ms < 3000; if (!second && !retry) { res.first++; d.ok++; times.push(ms); if (fast) swift++; }
        const sh = second || retry ? 1 : fast ? 2 : 1; $('#bub').textContent = praise(); res.sh += sh; award(sh, $('#ans')); sound('ok'); if (second || retry) { res.hearts++; heart($('#ans')); }
        $('#note').textContent = fast && !second && !retry ? 'Lightning!' : second || retry ? 'Got it this time.' : ''; setTimeout(next, calm ? 250 : 420);
      } else if (!retry) {
        retry = true; $('#ans').classList.add('retry'); $('#note').textContent = ''; $('#bub').textContent = (noRun(), pick(['Missed! Try again, or tap Teach me.', 'Not this time. One more go, or tap Teach me!', 'Oops, missed. Want help? Tap Teach me.']));
        if (!second) revisit.push(f.full);
        $('#fteach').innerHTML = '<button type="button" class="btn teachb" id="fT"><span class="tbulb">💡</span> Teach me <small>show me how</small></button>'; $('#fT').onclick = () => fTeach(f);
        setTimeout(() => { buf = ''; draw(); $('#ans').classList.remove('retry'); lock = false; }, 650);
      } else {
        $('#ans').classList.add('retry'); $('#note').textContent = f.full; $('#bub').textContent = (noRun(), 'Missed! It’s ' + f.full + '.'); setTimeout(() => { const an = $('#ans'); if (an && lock) { an.className = 'ans good'; an.textContent = f.a; } }, 600);
        if (!second) { again.push(f); q.push(f); }
        save(); setTimeout(next, 1900);
      }
    };
    $('.pad').onclick = (e) => { const b = e.target.closest('button'); if (b) keyH(b.dataset.k); };
    show();
  }

  /* ---------- question rounds ---------- */
  function runRound(cfg) {
    const items = cfg.items.slice(), res = { q: 0, first: 0, sh: 0, hearts: 0, stuck: 0 }, marks = []; let i = 0, twins = 0, misses = 0;
    const place = cfg.kind === 'p';
    const finish = () => cfg.done ? cfg.done(res, marks) : finishPart(cfg.kind, cfg.bonus, res);
    const next = () => { i++; if (i >= items.length || (cfg.stop && cfg.stop(marks, items[i]))) return finish(); showQ(); };
    function showQ() {
      const it = items[i], q = toChoices(it.g()); let tries = 0, hints = 0, buf = '', sel = -1, done = false, saw = false; const t0 = Date.now(), wrongs = [];
      set(`<section class="glass"><div class="rhead" style="margin-bottom:14px"><h2>${esc(cfg.title)}</h2><div class="dots">${items.map((_, j) => `<i class="${j < i ? marks[j] ? 'ok' : 'try' : j === i ? 'now' : ''}"></i>`).join('')}</div><button class="btn sm" id="quit">Leave</button></div>
<div class="rgrid"><div><div class="guide"><div class="gface">${yuzu}</div><div class="bubble" id="bub">${place ? pick(['Give it a go!', 'Your turn!', 'Try this one!', 'Next up!']) : it.twin ? 'A twin of that tricky one. You’ve got this!' : it.tricky ? 'This kind tricked you before. <b>Teach me</b> is right here if you want it!' : i === 0 ? 'Here we go! Hints are free.' : pick(['Next one!', 'Your turn!', 'Try this one!', 'Here’s another!', 'Ready? Go!'])}</div></div>
<div class="card qcard"><button type="button" class="btn sm sjump" id="sj">✎ Scratch pad</button><span class="qtag">${esc(it.name)}${it.twin ? ' · second chance' : it.tricky ? ' · tricky one from before' : ''}</span><div class="qtext">${q.q}</div>${q.note ? `<span class="mute">${q.note}</span>` : ''}<div id="hints" style="display:flex;flex-direction:column;gap:8px"></div></div>
<div class="acol" style="margin-top:12px">${q.kind === 'mc' ? `<div class="choices${q.ch.some((c) => plain(c).length > 9) ? ' long' : ''}">${q.ch.map((c, j) => `<button type="button" class="choice" data-j="${j}">${c}</button>`).join('')}</div>` : `<div class="ans" id="ans"></div>${padHTML(false)}`}
<div class="acts"><button class="btn" id="hb" ${place ? 'style="visibility:hidden"' : ''}>Hint</button><button class="btn primary" id="go">Check</button></div></div></div>
<div class="rcol"><div class="scratch" id="scr"><div class="shead"><b>Scratch pad</b><span style="margin-left:auto"></span><button type="button" class="btn sm" id="sUndo">Undo</button><button type="button" class="btn sm" id="sEr">Eraser</button><button type="button" class="btn sm" id="sCl">Clear</button><button type="button" class="btn sm" id="sBig">Bigger</button><button type="button" class="btn sm sjump" id="sq">↑ Question</button></div><canvas id="scv"></canvas></div><div id="teach"></div></div></section>`, 'round');
      const bub = (t) => { $('#bub').innerHTML = t; }, hb = $('#hb'), go = $('#go');
      $('#quit').onclick = () => { save(); home(); };
      const draw = () => { if (q.kind === 'mc') return; const a = $('#ans'); a.className = 'ans'; a.innerHTML = (q.pre ? '<span>' + q.unit + '</span>' : '') + (buf ? '<span>' + showBuf(buf) + '</span>' : '') + '<i class="caret"></i>' + (!buf ? '<span class="ph">' + (q.frac ? 'type a fraction like 3/4' : 'type your answer') + '</span>' : '') + (q.unit && !q.pre ? '<span>' + q.unit + '</span>' : ''); };
      const addHint = () => { if (hints >= 2) return; $('#hints').insertAdjacentHTML('beforeend', `<div class="hint"><b class="l">Hint ${hints + 1}</b>${q.h[hints]}</div>`); hints++; if (!hb.classList.contains('teachb')) { if (hints >= 2) toTeach(); else hb.textContent = 'Another hint'; } };
      let tN = 0, tOpen = false;
      const hold = q.s.length >= 2 ? q.s.length - 1 : q.s.length;
      const tDraw = () => {
        const t = $('#teach'); if (!t) return;
        const li = q.s.slice(0, tN).map((s, k) => `<li${k === tN - 1 ? ' class="new"' : ''}>${s}</li>`).join('');
        const more = tN < hold;
        t.innerHTML = `<div class="teach"><div class="thead"><b>Huli shows you how</b><span class="mute">${done ? '' : 'step ' + Math.min(tN, hold) + ' of ' + hold}</span></div><ol>${li}</ol>` +
          (done ? '' : more ? '<button type="button" class="btn tnext" id="tNext">Next step</button>' : hold < q.s.length ? '<div class="tyou">Your turn! Finish the last step and pick your answer.</div>' : '<div class="tyou">Now pick your answer.</div>') + '</div>';
        const b = $('#tNext'); if (b) b.onclick = () => { tN++; sound('tap'); tDraw(); if (tN >= hold) bub('Your turn. You’ve got this!'); };
      };
      const teach = () => {
        if (tOpen || done) return; tOpen = true; saw = true; tN = 1; hb.style.display = 'none'; tDraw(); bub('Watch this. One step at a time!');
        const t = $('#teach'); if (t && t.scrollIntoView) setTimeout(() => t.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
      };
      const tEnd = () => { if (tOpen) { tN = q.s.length; tDraw(); } };
      const toTeach = () => { hb.innerHTML = '<span class="tbulb">💡</span> Teach me <small>show me how</small>'; hb.classList.add('teachb'); hb.parentNode.classList.add('tm'); };
      if (it.tricky && !place) toTeach();
      const steps = () => { saw = true; if (tOpen) return tEnd(); $('#hints').insertAdjacentHTML('beforeend', `<div class="stepsbox"><b>Step by step</b><ol>${q.s.map((s) => '<li>' + s + '</li>').join('')}</ol></div>`); };
      const record = (first, ok) => {
        const d = day(); d.q++; if (first) d.ok++; d.secs += Math.min(Math.round((Date.now() - t0) / 1000), 150); marks[i] = first; res.q++; if (first) res.first++;
        if (place) return;
        if (!it.twin) { if (!first || saw) trickyAdd(it.id, it.sk ? 'w' : 'a'); else if (it.tricky) S.tricky = tricky().filter((x) => x.id !== it.id); }
        const st = it.sk ? skS(it.id) : unS(it.id); st.n++;
        if (first) { st.ok++; st.run++; if (st.run >= 3 && st.lv < 3 && !it.review) { st.lv++; st.run = 0; } } else { st.run = 0; if (!ok && st.lv > 1 && !it.review) st.lv--; }
        if (!it.sk && !it.review) st.pts += first ? (it.lv || 1) : ok ? .5 : 0;
        if (!ok) { res.stuck++; misses++; S.miss.unshift({ d: today(), t: it.name, q: plain(q.q).slice(0, 160), y: wrongs.join(', ') || 'asked for the steps', c: plain(q.show) }); S.miss = S.miss.slice(0, 40); if (!it.twin && twins < 2) { twins++; items.push(Object.assign({}, it, { twin: true })); } }
      };
      const lock = (label) => { done = true; tEnd(); hb.disabled = true; go.textContent = label; $$('.choice').forEach((c) => c.style.pointerEvents = 'none'); };
      const win = () => {
        const first = tries === 0 && !saw; let sh = place ? 1 : first && !hints ? 2 : 1; record(first, true);
        if (q.kind === 'mc') $$('.choice')[q.ci].classList.add('good'); else $('#ans').classList.add('good');
        res.sh += sh; award(sh, q.kind === 'mc' ? $$('.choice')[q.ci] : $('#ans')); sound('ok');
        if (tries > 0 || (!place && it.twin)) { res.hearts++; heart(go); }
        bub((place ? praise() : tries > 0 || it.twin ? praise() + ' Courage heart for sticking with it!' : praise()) + (q.kind === 'num' && q.frac && unsimplified(buf) ? ' In simplest form that is ' + q.show + '.' : ''));
        lock(i + 1 >= items.length ? 'Finish' : 'Next'); save();
        // parent 2026-12-08: after a right answer move on by itself (a short beat for the cheer and the stars). Not after Teach me, so she can read the last step
        if (!tOpen) { const slow = tries > 0 || (q.kind === 'num' && q.frac && unsimplified(buf)); go.classList.add('autogo'); go.style.setProperty('--ag', (slow ? 3000 : 1900) + 'ms'); setTimeout(() => { if (done && document.body.contains(go)) next(); }, slow ? 3000 : 1900); }
      };
      const giveUp = () => { record(false, false); if (q.kind === 'mc' && sel >= 0 && sel !== q.ci) { const c = $$('.choice')[sel]; c.classList.remove('sel'); c.classList.add('out'); } if (q.kind === 'mc') { const g = $$('.choice')[q.ci]; if (g) g.classList.add('good', 'shown'); } if (place) { noRun(); bub(pick(MISS)); } else { if (!saw) steps(); noRun(); bub(pick(WALK)); if (q.kind !== 'mc') { buf = ''; $('#ans').innerHTML = '<span>' + q.show + '</span>'; } } lock(place ? 'Next' : 'Got it, next'); save(); };
      const check = () => {
        if (done) return next();
        let ok;
        if (q.kind === 'mc') { if (sel < 0) return bub('Tap an answer first!'); ok = sel === q.ci; if (!ok) wrongs.push(plain(q.ch[sel])); }
        else { const v = parseAns(buf); if (v === null) return bub(buf.includes('/') ? 'Finish the fraction first!' : 'Type an answer first. Guesses welcome!'); ok = Math.abs(v - q.a) < 1e-6; if (!ok) wrongs.push(showBuf(buf)); var near = Math.abs(v + q.a) < 1e-6 && q.a !== 0; }
        if (ok) return win();
        tries++;
        if (tries >= 2 || saw) return giveUp();
        if (q.kind === 'mc') { const c = $$('.choice')[sel]; c.classList.remove('sel'); c.classList.add('out'); sel = -1; } else { $('#ans').classList.add('retry'); buf = ''; setTimeout(draw, 380); }
        if (hints < 2 && !place) addHint();
        if (!place) toTeach();
        bub(place ? (noRun(), pick(['Missed! Try once more.', 'Not this time. One more go!', 'Oops, missed. Try again!'])) : near ? (noRun(), 'So close! Check the sign. Or tap <b>Teach me</b>.') : (noRun(), pick(TRYT)));
      };
      hb.onclick = () => { if (done) return; if (place) return giveUp(); if (hb.classList.contains('teachb')) return teach(); if (hints < 2) { addHint(); bub(hints === 1 ? 'Good call! Here’s a nudge.' : 'Here’s the first step!'); } else teach(); };
      go.onclick = check;
      const jump = (el) => { if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
      $('#sj').onclick = () => jump($('#scr')); $('#sq').onclick = () => jump($('.guide'));
      if (q.kind === 'mc') $$('.choice').forEach((c) => c.onclick = () => { if (done) return; $$('.choice').forEach((x) => x.classList.remove('sel')); c.classList.add('sel'); sel = +c.dataset.j; sound('tap'); });
      else $('.pad').onclick = (e) => { const b = e.target.closest('button'); if (b) keyH(b.dataset.k); };
      keyH = (k) => { if (k === 'enter') return check(); if (done || q.kind === 'mc') return; buf = editBuf(buf, k); draw(); };
      draw(); scratch();
    }
    showQ();
  }

  /* turn a type-in question into four tap choices built from likely slips */
  function toChoices(q) {
    if (q.kind !== 'num' || S.ans === 'type') return q;
    const a = q.a, neg = a < 0 || q.q.indexOf('−') >= 0, vals = new Map(), key = (v) => (+v.toFixed(6)).toString();
    const wrap = (h) => (q.pre ? q.unit : '') + h + (q.unit && !q.pre ? q.unit : '');
    const add = (v, h) => { if (!isFinite(v) || (!neg && v < 0) || Math.abs(v - a) < 1e-9) return; const k = key(v); if (!vals.has(k)) vals.set(k, { v, h: wrap(h) }); };
    if (q.frac) {
      let d = 1; while (d < 400 && Math.abs(a * d - Math.round(a * d)) > 1e-7) d++; const nu = Math.round(a * d), f = (x, y) => add(x / y, GEN.R(x, y));
      shuffle([[nu + 1, d], [nu - 1, d], [nu, d + 1], [nu, d - 1 || d + 2], [d, nu || 1], [-nu, d], [nu + d, d], [nu * 2, d], [nu, d * 2], [nu + 2, d + 1]]).forEach(([x, y]) => { if (x !== 0 && y !== 0) f(y < 0 ? -x : x, Math.abs(y)); });
    } else if (Number.isInteger(a)) {
      const st = Math.abs(a) >= 100 ? 10 : 1; shuffle([-a, a + st, a - st, a + 2 * st, a - 2 * st, a + 10, a - 10, a * 2, a % 2 ? a + 3 : a / 2, a + 5]).forEach((v) => add(v, GEN.n(v)));
    } else {
      const dp = (String(+a.toFixed(6)).split('.')[1] || '').length, u = Math.pow(10, -dp); shuffle([a * 10, a / 10, a + u, a - u, a + 10 * u, a - 10 * u, -a, a + 2 * u, a * 2]).forEach((v) => add(+v.toFixed(6), GEN.n(+v.toFixed(6))));
    }
    const ch = [{ v: a, h: wrap(q.show) }, ...[...vals.values()].slice(0, 3)].sort((x, y) => x.v - y.v);
    return Object.assign({}, q, { kind: 'mc', ch: ch.map((c) => c.h), ci: ch.findIndex((c) => c.v === a), show: wrap(q.show), note: '' });
  }

  /* ---------- scratch pad ---------- */
  let padBig = false;
  function scratch() {
    const box = $('#scr'), cv = $('#scv'); if (!cv) return; const g = cv.getContext('2d'); let strokes = [], cur = null, erase = false;
    const fit = () => { const d = Math.min(devicePixelRatio || 1, 2), r = cv.getBoundingClientRect(); if (!r.width) return; cv.width = r.width * d; cv.height = r.height * d; g.setTransform(d, 0, 0, d, 0, 0); paint(); };
    const line = (st) => { g.globalCompositeOperation = st.e ? 'destination-out' : 'source-over'; g.strokeStyle = '#fdf6e3'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = st.e ? 26 : 2.6; g.beginPath(); const p = st.p; g.moveTo(p[0][0], p[0][1]); if (p.length === 1) g.lineTo(p[0][0] + .1, p[0][1] + .1); for (let i = 1; i < p.length; i++) { const m = [(p[i - 1][0] + p[i][0]) / 2, (p[i - 1][1] + p[i][1]) / 2]; g.quadraticCurveTo(p[i - 1][0], p[i - 1][1], m[0], m[1]); } g.stroke(); };
    const paint = () => { g.clearRect(0, 0, cv.width, cv.height); strokes.forEach(line); g.globalCompositeOperation = 'source-over'; };
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.onpointerdown = (e) => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { } cur = { e: erase, p: [pos(e)] }; strokes.push(cur); paint(); };
    cv.onpointermove = (e) => { if (!cur) return; e.preventDefault(); const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; for (const ev of evs.length ? evs : [e]) cur.p.push(pos(ev)); paint(); };
    cv.onpointerup = cv.onpointercancel = () => { cur = null; };
    $('#sUndo').onclick = () => { strokes.pop(); paint(); };
    $('#sCl').onclick = () => { strokes = []; paint(); };
    $('#sEr').onclick = (e) => { erase = !erase; e.target.textContent = erase ? 'Pen' : 'Eraser'; cv.style.cursor = erase ? 'cell' : 'crosshair'; };
    const big = () => { box.classList.toggle('big', padBig); $('#sBig').textContent = padBig ? 'Smaller' : 'Bigger'; fit(); };
    $('#sBig').onclick = () => { padBig = !padBig; big(); };
    big(); onFit = fit;
  }
  let onFit = null; addEventListener('resize', () => { if (onFit && $('#scv')) onFit(); });

  /* ---------- placement ---------- */
  function placement() {
    const sk = ['fradd', 'dec', 'int', 'pct'].map((id) => SK.find((s) => s.id === id)), items = sk.map((s) => ({ g: s.g[1], id: s.id, name: s.name, sk: true }));
    for (let u = 0; u < 8; u++) items.push({ g: ALG[u].g[1], id: ALG[u].id, name: ALG[u].name, u });
    runRound({ kind: 'p', title: 'Finding your starting point', items,
      stop: (marks) => marks.slice(4).filter((m) => m === false).length >= 2,
      done: (res, marks) => {
        sk.forEach((s, j) => { skS(s.id).lv = marks[j] ? 2 : 1; });
        let start = marks.slice(4).findIndex((m) => m === false); if (start < 0) start = Math.min(marks.length - 4, 7);
        setUnit(start); S.placed = true; touchStreak(); save();
        set(`<section class="card center"><span class="eyebrow">All set</span><h1 style="font-size:34px">Your trail starts at ${ALG[start].name}.</h1>
<p class="soft" style="max-width:46ch;margin:0">Thank you for showing me what you know. Each day has three short stops: a fact sprint, a warm-up, and algebra. Here are your first stars.</p>
<div class="tally"><div class="tile"><b>+${res.sh + 12}</b><span>stars</span></div></div><button class="btn primary" id="nx">See the trail</button></section>`, 'end');
        award(12, false); bigBurst(); sound('big'); $('#nx').onclick = home;
      } });
  }
  function setUnit(start) { S.alg.u = start; ALG.forEach((u, j) => { const st = unS(u.id); if (j < start) { st.pts = Math.max(st.pts, CLEAR); st.lv = Math.max(st.lv, 2); } else if (j > start) { st.pts = Math.min(st.pts, CLEAR - 1); } else st.pts = Math.min(st.pts, CLEAR - 1); }); }

  /* ---------- cards ---------- */
  function overlay(html) { const o = document.createElement('div'); o.className = 'ov'; o.innerHTML = '<div class="card center">' + html + '</div>'; document.body.appendChild(o); o.addEventListener('click', (e) => { if (e.target === o) o.remove(); }); return o; }
  function showCard(c, fresh) {
    const o = overlay(`${fresh ? '<span class="eyebrow">New in your sketchbook</span>' : ''}<div class="bigcard">${head(c)}</div><h2 style="font-size:28px">${c.name}</h2><p class="soft" style="margin:0">${c.fact}</p>${c.tip ? `<div class="tip"><b>Drawing tip.</b> ${c.tip}</div>` : ''}<button class="btn primary">Close</button>`);
    $('button', o).onclick = () => { o.remove(); if (fresh) { if (screen === 'home') home(); else { const pb = $('.prize'); if (pb) pb.outerHTML = PRIZE(); } } };
  }
  addEventListener('click', (e) => { const t = e.target && e.target.closest ? e.target.closest('.claim, #cShards.gift') : null; if (t) { e.preventDefault(); summon(); } });
  function summon() {
    const left = CARDS.filter((c) => !S.cards.includes(c.id)); if (!left.length) return overlay('<h2>The sketchbook is full.</h2><p class="soft">Every badge has been found. More are on the way.</p>');
    if (S.free) S.free--; else if (due() > 0) { S.spent++; S.shards = Math.max(0, (S.life || 0) - S.spent * COST); } else return;
    const fresh2 = left.filter((x) => x.svg), c = pick(fresh2.length ? fresh2 : left); S.cards.push(c.id); save(); hud(); showCard(c, true); bigBurst(); sound('big');
  }

  /* ---------- Chinese corner plug-in ---------- */
  function openZh() {
    const z = window.ChineseCorner; if (!z) return;
    set('<div id="zhroot"></div>', 'zh'); zhOn = true;
    z.mount($('#zhroot'), { state: S.zh, save, award: (n) => award(n), heart: () => heart(), burst, sound, home, today, dayDone: () => { day().parts.z = 1; touchStreak(); save(); hud(); } });
  }

  /* ---------- parent view ---------- */
  function pinGate() {
    const setting = !S.pin; let buf = '', first = '';
    const o = overlay(`<span class="eyebrow">Parent view</span><h2 id="pt" style="font-size:24px">${setting ? 'Choose a 4-digit PIN' : 'Enter your PIN'}</h2><p class="mute" id="pm" style="margin:0">${setting ? 'This keeps the progress report for grown-ups.' : ''}</p><div class="pin">${'<i></i>'.repeat(4)}</div><div style="width:100%;max-width:280px">${padHTML(true)}</div><button class="btn sm" id="pc">Cancel</button>`);
    const prev = keyH, close = () => { o.remove(); keyH = prev; }; $('#pc', o).onclick = close;
    const draw = () => $$('.pin i', o).forEach((d, j) => d.classList.toggle('on', j < buf.length));
    keyH = (k) => {
      if (k === 'back') buf = buf.slice(0, -1); else if (/^\d$/.test(k) && buf.length < 4) buf += k; draw(); if (buf.length < 4) return;
      if (setting && !first) { first = buf; buf = ''; $('#pt', o).textContent = 'Type it once more'; return setTimeout(draw, 150); }
      if (setting) { if (buf === first) { S.pin = buf; save(); close(); return parent(); } first = ''; buf = ''; $('#pt', o).textContent = 'Those didn’t match. Choose a PIN'; return setTimeout(draw, 150); }
      if (buf === S.pin) { close(); return parent(); } buf = ''; $('#pm', o).textContent = 'That PIN didn’t match. Try again.'; setTimeout(draw, 150);
    };
    $('.pad', o).onclick = (e) => { const b = e.target.closest('button'); if (b) keyH(b.dataset.k); };
  }
  const tt = $('#tt');
  function tips(rootEl) {
    const showT = (e) => { const t = e.target.closest('[data-tip]'); if (!t) { tt.style.display = 'none'; return; } tt.textContent = t.dataset.tip; tt.style.display = 'block'; const x = (e.touches ? e.touches[0].clientX : e.clientX), y = (e.touches ? e.touches[0].clientY : e.clientY); tt.style.left = Math.min(x + 12, innerWidth - 250) + 'px'; tt.style.top = Math.max(8, y - 44) + 'px'; };
    rootEl.addEventListener('pointermove', showT); rootEl.addEventListener('pointerdown', showT); rootEl.addEventListener('pointerleave', () => tt.style.display = 'none');
  }
  function lastDays(n) { const out = []; for (let i = n - 1; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = iso(d); out.push({ k, d, r: S.days[k] }); } return out; }
  function parent() {
    const d14 = lastDays(14), d7 = d14.slice(7), act = d7.filter((x) => x.r && x.r.q), tq = Object.values(S.days).reduce((t, r) => t + r.q, 0), tok = Object.values(S.days).reduce((t, r) => t + r.ok, 0);
    const mins = (r) => r ? Math.round(r.secs / 60 * 10) / 10 : 0, maxM = Math.max(20, ...d14.map((x) => mins(x.r)));
    const W = 640, H = 190, L = 34, B = 26, bw = (W - L - 8) / 14, y = (m) => 10 + (H - B - 10) * (1 - m / maxM);
    const chart = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Minutes practised per day, last 14 days">` + [0, 5, 10, 15, 20].filter((m) => m <= maxM).map((m) => `<line x1="${L}" x2="${W - 4}" y1="${y(m)}" y2="${y(m)}" stroke="#fff" stroke-opacity="${m === 10 ? .5 : .1}" ${m === 10 ? 'stroke-dasharray="4 4"' : ''}/><text x="${L - 6}" y="${y(m) + 4}" text-anchor="end">${m}</text>`).join('') + `<text x="${W - 6}" y="${y(10) - 5}" text-anchor="end">10 min goal</text>` +
      d14.map((x, i) => { const m = mins(x.r), bx = L + i * bw + 3; return `<g data-tip="${x.d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}: ${m} min, ${x.r ? x.r.ok + ' of ' + x.r.q + ' right first try' : 'no practice'}"><rect x="${bx}" y="10" width="${bw - 6}" height="${H - B - 10}" fill="transparent"/>${m ? `<rect x="${bx}" y="${y(m)}" width="${bw - 6}" height="${Math.max(2, H - B - y(m))}" rx="4" fill="#58b7f0"/>` : ''}<text x="${bx + (bw - 6) / 2}" y="${H - 8}" text-anchor="middle">${x.d.getDate()}</text></g>`; }).join('') + '</svg>';
    const row = (name, st, extra) => { const a = pct(st.ok, st.n); return `<div class="rowm"><span>${esc(name)}${st.n >= 5 && a < 70 ? '<span class="pill">needs practice</span>' : ''}</span><div class="meter" data-tip="${st.ok} of ${st.n} right on the first try"><i style="width:${a}%"></i></div><span class="v">${st.n ? a + '% of ' + st.n : 'not yet'}${extra || ''}</span></div>`; };
    const ramp = ['#e6f4ff', '#a9d6f7', '#58b7f0', '#2a86c8', '#1a5a94'];
    let grid = '<span></span>' + Array.from({ length: 11 }, (_, i) => `<span class="hd">${i + 2}</span>`).join('');
    const slow = [];
    for (let a = 2; a <= 12; a++) { grid += `<span class="hd">${a}</span>`; for (let b = 2; b <= 12; b++) { const lo = Math.min(a, b), hi = Math.max(a, b), ks = [lo + 'x' + hi, lo * hi + '/' + lo, lo * hi + '/' + hi].map((k) => S.facts[k]).filter(Boolean); if (!ks.length) { grid += `<span class="c" style="background:rgba(255,255,255,.06)" data-tip="${a} × ${b}: not seen yet"></span>`; continue; } const n = ks.reduce((t, s) => t + s.n, 0), o = ks.reduce((t, s) => t + s.o, 0), t = ks.reduce((s, k) => s + k.t * k.n, 0) / n / 1000, lvl = t < 2.5 ? 0 : t < 4 ? 1 : t < 6 ? 2 : t < 9 ? 3 : 4; if (a <= b) slow.push({ f: a + ' × ' + b, t, n, o }); grid += `<span class="c" style="background:${ramp[lvl]};${lvl > 2 ? 'color:#fff' : ''}" data-tip="${a} × ${b} (and its division facts): ${t.toFixed(1)}s average, ${o} of ${n} right">${o < n ? '·' : ''}</span>`; } }
    slow.sort((p, q) => (q.t + (1 - q.o / q.n) * 6) - (p.t + (1 - p.o / p.n) * 6));
    const z = window.ChineseCorner; let zsum = ''; try { zsum = z && z.parentSummary ? z.parentSummary({ state: S.zh, save }) : ''; } catch (e) { }
    set(`<section class="row between"><div><span class="eyebrow">Parent view</span><h1 style="font-size:32px">Progress report</h1></div><button class="btn sm" id="back">Back to the app</button></section>
<section class="pgrid"><div class="tile"><b>${liveStreak()} day${liveStreak() === 1 ? '' : 's'}</b><span>current streak (best ${S.streak.best})</span></div><div class="tile"><b>${act.length} of 7</b><span>days practised this week</span></div><div class="tile"><b>${act.length ? (act.reduce((t, x) => t + mins(x.r), 0) / act.length).toFixed(1) : 0} min</b><span>average on practice days</span></div><div class="tile"><b>${pct(tok, tq)}%</b><span>right first try, ${tq} questions so far</span></div></section>
<section class="card sec chart"><h3>Minutes per day</h3><p class="mute" style="margin:0 0 8px">Last 14 days. Math only. Time counts only while a question is on screen. A day with just Chinese still keeps the streak.</p>${chart}</section>
<section class="card sec"><h3>Algebra I</h3><p class="mute" style="margin:0 0 10px">She is working on <b style="color:var(--ink)">${curUnit().name}</b> (unit ${Math.min(S.alg.u + 1, ALG.length)} of ${ALG.length}). If class has moved on, pick the unit to work on:</p>
<div class="row" style="margin-bottom:12px"><select id="unit" aria-label="Current algebra unit">${ALG.map((u, i) => `<option value="${i}" ${i === Math.min(S.alg.u, ALG.length - 1) ? 'selected' : ''}>${i + 1}. ${u.name}</option>`).join('')}</select></div>
<div class="rows">${ALG.map((u) => row(u.name, unS(u.id), unS(u.id).n ? ', L' + unS(u.id).lv : '')).join('')}</div></section>
<section class="card sec"><h3>Number skills</h3><p class="mute" style="margin:0 0 10px">The warm-up fills gaps from after Kumon Level D. L1 to L3 is the difficulty level she has reached.</p><div class="rows">${SK.map((s) => row(s.name, skS(s.id), ', L' + skS(s.id).lv)).join('')}</div></section>
<section class="card sec"><h3>Multiplication and division speed</h3><p class="mute" style="margin:0 0 10px">Each square is one times-table fact with its matching division facts. A dot means at least one miss. ${S.sprint.best ? 'Best sprint average: ' + S.sprint.best + 's per fact over ' + S.sprint.runs + ' sprints.' : ''}</p>
<div class="fgridw"><div class="fgrid">${grid}</div></div><div class="legend" style="margin-top:10px"><span>Faster</span>${ramp.map((c) => `<i style="background:${c}"></i>`).join('')}<span>Slower (under 2.5s, 4s, 6s, 9s, over 9s)</span></div>
${slow.length ? `<p style="margin:10px 0 0;font-size:15px"><b>Slowest right now:</b> ${slow.slice(0, 8).map((s) => s.f + ' (' + s.t.toFixed(1) + 's)').join(', ')}</p>` : ''}</section>
<section class="card sec"><h3>Where she got stuck</h3><p class="mute" style="margin:0 0 10px">Questions she missed twice or asked to see worked out. Each one came back later with new numbers.</p>
<div class="stuck">${S.miss.length ? S.miss.slice(0, 12).map((m) => `<div><span class="mute">${esc(m.d)} · ${esc(m.t)}</span><br>${esc(m.q)}<br><span class="soft">Her answers: ${esc(m.y)}. Correct: ${esc(m.c)}</span></div>`).join('') : '<span class="soft">Nothing yet.</span>'}</div></section>
${zsum ? `<section class="card sec"><h3>${esc(z.title || 'Chinese corner')}</h3>${zsum}</section>` : ''}
<section class="card sec"><h3>Levels and rewards</h3><p class="mute" style="margin:0 0 10px">A level is ${STEP} stars earned in math and Chinese together. Each finished level earns ${PAY}. Badges are free: one for every 60 stars earned. Now on <b>Level ${lvNow().k} · ${lvName(lvNow().k)}</b>, ${lvNow().have} of ${STEP}.</p>${(S.lv && S.lv.log.length) ? '<div class="lvlog">' + S.lv.log.map((x) => `<div class="lvrow"><span><b>Level ${x.l} · ${lvName(x.l)}</b> finished on ${x.d} · ${PAY} earned</span><button class="btn sm lvr${x.r ? ' on' : ''}" data-l="${x.l}">${x.r ? PAY + ' given ✓' : 'Mark ' + PAY + ' given'}</button></div>`).join('') + '</div>' : '<p class="soft" style="margin:0">No level finished yet. The first graduation comes at ' + STEP + ' stars.</p>'}</section>
<section class="card sec"><h3>Share and back up</h3><p class="mute" style="margin:0 0 10px">${cloudOn() ? '<b style="color:var(--ink)">Shared saving is on.</b> Every device opened with your family link shows the same stars' + (cLast ? ' (last checked ' + new Date(cLast).toLocaleTimeString() + ').' : '.') + ' <button class="btn sm" id="fl">Copy the family link</button>' : syncState === 'synced' ? 'Signed in to Claude on this device: progress is also saved to your Claude account.' : 'Progress is saved in this browser on this device only.'} To carry progress to another device, copy the progress code here and paste it there.</p>
<div class="row"><button class="btn sm primary" id="xsh">Send progress to a parent</button><button class="btn sm" id="xs">Copy results for Google Sheets</button><button class="btn sm" id="xc">Copy progress code</button><button class="btn sm" id="xi">Paste a progress code</button></div><div id="xo" style="margin-top:10px"></div></section>
<section class="card sec"><h3>Give back lost progress</h3><p class="mute" style="margin:0 0 10px">If stars went missing on this device, put them back here. Stars are added to what is here now and count toward the level. Days are added before today, so the day count and the streak carry on.</p>
<div class="row"><label class="soft">Stars <input id="gbS" type="number" inputmode="numeric" min="0" max="5000" value="${S.life ? 80 : 170}" style="width:90px"></label><label class="soft">Days practiced before today <input id="gbD" type="number" inputmode="numeric" min="0" max="60" value="1" style="width:70px"></label><button class="btn sm primary" id="gb">Give back</button><span id="gbM" class="soft"></span></div></section>
<section class="card sec"><h3>Settings</h3><div class="row"><button class="btn sm" id="am">Answers: ${S.ans === 'type' ? 'typed on a number pad' : 'tap one of four choices'}</button><button class="btn sm" id="np">Change PIN</button><button class="btn sm" id="rp">Redo the starting check</button><button class="btn sm" id="rs">Erase all progress</button></div><div id="so" style="margin-top:10px"></div></section>`, 'parent');
    tips(app); $('#back').onclick = home;
    $$('.lvr').forEach((b) => b.onclick = () => { const x = S.lv.log.find((y) => y.l === +b.dataset.l); if (x) { x.r = x.r ? 0 : 1; save(); parent(); } });
    $('#unit').onchange = (e) => { setUnit(+e.target.value); save(); parent(); };
    const out = (txt, msg) => { $('#xo').innerHTML = `<p class="mute" style="margin:0 0 6px">${msg}</p><textarea id="xt" readonly></textarea>`; $('#xt').value = txt; $('#xt').select(); };
    const copy = (txt, what) => { const fb = () => out(txt, 'Copying was blocked here. Select all of this text and copy it:'); try { navigator.clipboard.writeText(txt).then(() => { $('#xo').innerHTML = '<p class="soft" style="margin:0">' + what + '</p>'; }, fb); } catch (e) { fb(); } };
    $('#xs').onclick = () => copy(['Date\tMinutes\tQuestions\tRight first try\tAccuracy %\tStars earned\tFact sprint\tWarm-up\tAlgebra\tChinese'].concat(Object.keys(S.days).sort().map((k) => { const r = S.days[k]; return [k, mins(r), r.q, r.ok, pct(r.ok, r.q), r.sh, r.parts.f ? 'yes' : '', r.parts.w ? 'yes' : '', r.parts.a ? 'yes' : '', r.parts.z ? 'yes' : ''].join('\t'); })).join('\n'), 'Copied. Click cell A1 in a Google Sheet and paste.');
    $('#xc').onclick = () => copy('TRAIL1:' + btoa(unescape(encodeURIComponent(JSON.stringify(S)))), 'Progress code copied. Send it to the other device (Notes, email or AirDrop), then use “Paste a progress code” there.');
    $('#xsh').onclick = () => { const code = 'TRAIL1:' + btoa(unescape(encodeURIComponent(JSON.stringify(S)))); const fb = () => copy(code, 'Progress code copied. Paste it into a message to your parent. They open Starlight Trail, go to the parent view and use “Paste a progress code”.'); try { if (navigator.share) navigator.share({ title: 'Starlight Trail progress', text: code }).catch((e) => { if (!e || e.name !== 'AbortError') fb(); }); else fb(); } catch (e) { fb(); } };
    $('#xi').onclick = () => { $('#xo').innerHTML = '<p class="mute" style="margin:0 0 6px">Paste the code from the other device, then press Load. The two are combined, so nothing is lost on either side.</p><textarea id="xt"></textarea><div class="row" style="margin-top:8px"><button class="btn sm primary" id="xl">Load</button><span id="xm" class="soft"></span></div>'; try { navigator.clipboard.readText().then((t) => { if (t && t.trim().startsWith('TRAIL1:') && $('#xt') && !$('#xt').value) $('#xt').value = t.trim(); }, () => { }); } catch (e) { }
      $('#xl').onclick = () => { try { const raw = $('#xt').value.trim(); if (!raw.startsWith('TRAIL1:')) throw 0; const o = fix(JSON.parse(decodeURIComponent(escape(atob(raw.slice(7)))))); if (typeof o.shards !== 'number' || !o.days) throw 0; S = merge(S, o); save(); hud(); parent(); } catch (e) { $('#xm').textContent = 'That code could not be read. Copy the whole code and try again.'; } }; };
    $('#gb').onclick = () => {
      const n = Math.max(0, Math.min(5000, Math.round(+$('#gbS').value || 0))), d = Math.max(0, Math.min(60, Math.round(+$('#gbD').value || 0))); if (!n && !d) return;
      let add = 0; for (let i = d; i >= 1; i--) { const k = iso(new Date(Date.now() - i * 864e5)); if (!S.days[k]) { S.days[k] = { secs: 0, q: 1, ok: 1, sh: i === 1 ? n : 0, parts: { f: 1 }, back: 1 }; add++; } }
      if (add) { const st = S.streak, t = today(); if (st.last === t) st.n += add; else { st.n = (st.last && dayDiff(st.last, t) <= d + 2 ? st.n : 0) + add; st.last = iso(new Date(Date.now() - 864e5)); } st.best = Math.max(st.best, st.n); }
      S.shards += n; S.life += n; (S.back = S.back || []).push({ d: today(), n, days: add }); gradCheck(); save(); hud(); parent();
      const m = $('#gbM'); if (m) m.textContent = 'Done: ' + n + ' stars and ' + add + ' day' + (add === 1 ? '' : 's') + ' added.';
    };
    if ($('#fl')) $('#fl').onclick = () => copy(location.origin + location.pathname + '#k-' + fam, 'Family link copied. Open it once on each device and save it there.');
    $('#am').onclick = () => { S.ans = S.ans === 'type' ? 'mc' : 'type'; save(); parent(); };
    $('#np').onclick = () => { S.pin = ''; pinGate(); };
    $('#rp').onclick = () => { S.placed = false; save(); home(); };
    $('#rs').onclick = () => { $('#so').innerHTML = '<span class="soft">This erases stars, cards and all history on this device. </span><button class="btn sm" id="rs2" style="border-color:var(--pink)">Yes, erase everything</button>'; $('#rs2').onclick = () => { const pin = S.pin; S = fresh(); S.pin = pin; save(); hud(); home(); }; };
  }

  function merge(a, b) { // combine two devices' progress without losing anything
    const newer = (b.ts || 0) > (a.ts || 0) ? b : a, older = newer === a ? b : a, o = fix(JSON.parse(JSON.stringify(newer)));
    const more = (x, y) => !x ? y : !y ? x : (y.n || y.q || 0) > (x.n || x.q || 0) ? y : x;
    for (const k of new Set([...Object.keys(a.days), ...Object.keys(b.days)])) { const x = a.days[k], y = b.days[k]; o.days[k] = x && y ? Object.assign({}, more(x, y), { parts: Object.assign({}, x.parts, y.parts), sh: Math.max(x.sh || 0, y.sh || 0) }) : (x || y); }
    for (const f of ['facts', 'sk']) for (const k of new Set([...Object.keys(a[f]), ...Object.keys(b[f])])) o[f][k] = more(a[f][k], b[f][k]);
    for (const k of new Set([...Object.keys(a.alg.units), ...Object.keys(b.alg.units)])) o.alg.units[k] = more(a.alg.units[k], b.alg.units[k]);
    o.alg.u = Math.max(a.alg.u, b.alg.u); o.placed = a.placed || b.placed; o.cards = [...new Set([...a.cards, ...b.cards])];
    { const la = a.lv || { n: 0, log: [] }, lb = b.lv || { n: 0, log: [] }, m = {}; [...la.log, ...lb.log].forEach((x) => { const y = m[x.l]; m[x.l] = y ? { l: x.l, d: x.d < y.d ? x.d : y.d, r: Math.max(x.r || 0, y.r || 0) } : x; }); o.lv = { n: Math.max(la.n, lb.n), log: Object.values(m).sort((x, y) => x.l - y.l) }; }
    for (const k of ['shards', 'life', 'stars', 'hearts', 'free']) o[k] = Math.max(a[k] || 0, b[k] || 0);
    o.spent = Math.max(spentOf(a), spentOf(b));
    o.streak = (a.streak.last || '') >= (b.streak.last || '') ? a.streak : b.streak; o.streak.best = Math.max(a.streak.best, b.streak.best);
    o.sprint = { best: a.sprint.best && b.sprint.best ? Math.min(a.sprint.best, b.sprint.best) : a.sprint.best || b.sprint.best, runs: Math.max(a.sprint.runs, b.sprint.runs) };
    { const tk = new Set(); o.tricky = [...(a.tricky || []), ...(b.tricky || [])].sort((x, y) => y.d < x.d ? -1 : 1).filter((x) => !tk.has(x.id) && tk.add(x.id)).slice(0, 12); }
    const seen = new Set(); o.miss = [...a.miss, ...b.miss].filter((m) => { const k = m.d + m.q + m.y; if (seen.has(k)) return false; seen.add(k); return true; }).sort((x, y) => y.d < x.d ? -1 : 1).slice(0, 40);
    o.miles = Object.assign({}, a.miles, b.miles); o.hmiles = Object.assign({}, a.hmiles, b.hmiles); o.smiles = Object.assign({}, a.smiles, b.smiles);
    o.pin = a.pin || b.pin; o.zh = JSON.stringify(older.zh || {}).length > JSON.stringify(newer.zh || {}).length ? older.zh : newer.zh;
    return o;
  }
  /* ---------- boot ---------- */
  $('#homeBtn').onclick = () => { if (screen === 'round' || screen === 'sprint') return; home(); };
  $('#zhChip').onclick = () => { document.querySelectorAll('.ov').forEach((o) => o.remove()); save(); openZh(); };
  $('#mathChip').onclick = () => { document.querySelectorAll('.ov').forEach((o) => o.remove()); save(); if (!S.placed) return home(); startNext(); };
  const sndUI = () => { const c = $('#sndChip'); if (!c) return; c.classList.toggle('off', !S.sound); c.querySelector('span').textContent = S.sound ? 'Sound on' : 'Sound off'; c.setAttribute('aria-pressed', S.sound ? 'true' : 'false'); const f = $('#snd'); if (f) f.textContent = 'Sound: ' + (S.sound ? 'on' : 'off'); };
  $('#sndChip').onclick = () => { S.sound = !S.sound; save(); sndUI(); media(); if (S.sound) sound('ok'); }; sndUI();

  /* ---------- progress carried in the page address ----------
     Safari on a signed-out iPad does not keep this page's storage, so a short summary of the progress also rides in the
     address after "#". Reloading or reopening the same tab brings the progress back. Letters, digits and hyphens only. */
  const T0 = Date.UTC(2026, 0, 1), dnum = (k) => k ? Math.floor((Date.parse(k + 'T12:00:00Z') - T0) / 864e5) : 0, dkey = (n) => new Date(T0 + n * 864e5).toISOString().slice(0, 10);
  const b36 = (n) => Math.max(0, Math.round(+n || 0)).toString(36), n36 = (x) => { const v = parseInt(x, 36); return isFinite(v) ? v : 0; };
  function packTag() {
    const t = today(), d = S.days[t], pm = d ? PARTS.reduce((m, q, i) => m | (d.parts[q[0]] ? 1 << i : 0), 0) | (d.parts.z ? 8 : 0) : 0;
    const cu = S.alg.units[(ALG[Math.min(S.alg.u, ALG.length - 1)] || {}).id] || {};
    const cards = CARDS.reduce((m, c, i) => S.cards.includes(c.id) ? m + Math.pow(2, i) : m, 0);
    const lvr = ((S.lv && S.lv.log) || []).reduce((m, x) => x.r ? m + Math.pow(2, x.l - 1) : m, 0);
    const sk = SK.map((k) => Math.min(9, (S.sk[k.id] ? S.sk[k.id].lv : 1) || 1)).join('');
    return ['p1', b36(S.shards), b36(S.life), b36(S.hearts), b36(S.free), b36(S.streak.n), b36(S.streak.best), b36(dnum(S.streak.last)), b36(worked()), S.placed ? 1 : 0, b36(S.alg.u), b36(cu.lv || 1), b36(cu.pts || 0), sk, b36(cards), b36((S.lv && S.lv.n) || 0), b36(lvr), b36(dnum(t)), b36(pm), b36(d ? d.sh : 0)].join('-');
  }
  function unpackTag(h) {
    const a = String(h || '').replace(/^#/, '').split('-'); if (a[0] !== 'p1' || a.length < 20) return null;
    const o = fresh(), v = (i) => n36(a[i]);
    o.shards = v(1); o.life = Math.max(v(2), o.shards); o.hearts = v(3); o.free = v(4);
    const last = v(7) ? dkey(v(7)) : '', W = Math.min(v(8), 2000);
    o.streak = { n: v(5), best: Math.max(v(6), v(5)), last };
    const end = v(7) || v(17); for (let i = 0; i < W; i++) o.days[dkey(end - i)] = { secs: 0, q: 1, ok: 1, sh: 0, parts: { f: 1 }, back: 1 };
    if (v(17)) { const k = dkey(v(17)), pm = v(18), parts = {}; PARTS.forEach((q, i) => { if (pm & (1 << i)) parts[q[0]] = 1; }); if (pm & 8) parts.z = 1; if (pm || o.days[k]) o.days[k] = { secs: 0, q: pm ? 1 : 0, ok: pm ? 1 : 0, sh: v(19), parts, back: 1 }; }
    o.placed = a[9] === '1'; o.alg.u = Math.min(v(10), ALG.length);
    ALG.forEach((u, i) => { if (i < o.alg.u) o.alg.units[u.id] = { lv: 2, n: 0, ok: 0, run: 0, pts: CLEAR }; else if (i === o.alg.u) o.alg.units[u.id] = { lv: Math.max(1, v(11)), n: 0, ok: 0, run: 0, pts: v(12) }; });
    SK.forEach((k, i) => { const l = +String(a[13] || '').charAt(i) || 1; o.sk[k.id] = { lv: l, n: 0, ok: 0, run: 0 }; });
    const cm = v(14); CARDS.forEach((c, i) => { if (Math.floor(cm / Math.pow(2, i)) % 2) o.cards.push(c.id); });
    const ln = Math.min(v(15), 200), lr = v(16); o.lv = { n: ln, log: [] }; for (let l = 1; l <= ln; l++) o.lv.log.push({ l, d: 'earlier', r: Math.floor(lr / Math.pow(2, l - 1)) % 2 });
    o.miles = {}; MILES.forEach((x) => { if (W >= x[0]) o.miles[x[0]] = 1; }); o.hmiles = {}; HMILES.forEach((x) => { if (o.hearts >= x) o.hmiles[x] = 1; });
    return o;
  }
  let tagT = 0, tagOK = '';
  function setTag() { clearTimeout(tagT); tagT = setTimeout(() => { try { if (cloudOn()) return; if (!S.life && !S.placed) { if (location.hash.indexOf('#p1-') === 0) location.replace('#start'); return; } const h = '#' + packTag(); if (location.hash !== h) location.replace(h); tagOK = h; } catch (e) { } }, 900); }
  function readTag() {
    try {
      const o = unpackTag(location.hash); if (!o) return false;
      if (!(o.life > (S.life || 0) || (o.placed && !S.placed && o.life >= (S.life || 0)))) return false;
      const k = S; S = o; S.pin = k.pin; S.sound = k.sound; S.ans = k.ans; S.zh = k.zh; if (Object.keys(k.facts || {}).length) { S.facts = k.facts; S.sprint = k.sprint; } if (k.miss && k.miss.length) S.miss = k.miss;
      backFrom = 'page address'; save(); hud(); if (screen === 'home') home(); return true;
    } catch (e) { return false; }
  }
  addEventListener('hashchange', readTag);
  $('#homeChip').onclick = () => { document.querySelectorAll('.ov').forEach((o) => o.remove()); save(); home(); };
  addEventListener('resize', () => { size(); paintScene($('.scn')); }); size(); hud(); home(); readTag(); setTimeout(readTag, 1500); setTimeout(readTag, 5000); famCode(); cPull();
  window.Trail = { showGrad, home, award, heart, burst, sound, state: () => S, tag: packTag, cloud: () => ({ on: cloudOn(), state: cState, dirty: cDirty, last: cLast }), sync: () => cPush() };
})();
