// Makes the app work offline and open fast.
//  page:      the saved copy at once; the newest one is fetched behind it, for the next time (and version.json tells the page if it should open it now)
//  questions: saved per build (?b68), so a page always gets the questions that belong to it
//  pictures, sounds, font: the saved copy. They are never fetched again, so a changed file needs a new name
const V = 'b139', APP = 'scooter-app', MEDIA = 'scooter-media';
const DATA = ['bank2026.json', 'hazard2026.json', 'situ2026.json', 'signs2026.json', 'why2026.json', 'ride2026.json'].map(f => f + '?' + V);
const FILES = ["snd/ok.mp3", "snd/ok2.mp3", "snd/ok3.mp3", "snd/ok4.mp3", "snd/ok5.mp3", "snd/bad.mp3", "snd/cheer.mp3", "snd/pop.mp3", "snd/win.mp3", "snd/done.mp3", "snd/streak.mp3", "baov-cup.webp", "baov-fix.webp", "baov-go.webp", "baov-hi.webp", "baov-mini.webp", "baov-no2.webp", "baov-ok.webp", "baov-ride.webp", "baov-think.webp", "baov-win.webp", "baov-yes.webp", "scoot-top2.webp", "guide-airway.webp", "guide-ambulance.webp", "guide-ballroad.webp", "guide-bleeding-leg.webp", "guide-bleeding.webp", "guide-brakes.webp", "guide-cabd.webp", "guide-cargo.webp", "guide-check3.webp", "guide-cpr.webp", "guide-crosswalk.webp", "guide-curve.webp", "guide-flash.webp", "guide-gap.webp", "guide-heimlich.webp", "guide-lanes.webp", "guide-leftright.webp", "guide-lowbeam.webp", "guide-mainroad.webp", "guide-merge.webp", "guide-nopass.webp", "guide-oncoming.webp", "guide-pass.webp", "guide-posture.webp", "guide-rail.webp", "guide-rail36.webp", "guide-recovery2.webp", "guide-redstop.webp", "guide-roundabout.webp", "guide-samelane.webp", "guide-sidegap.webp", "guide-signal30.webp", "guide-slope.webp", "guide-stopdist.webp", "guide-tenm.webp", "guide-truckblind.webp", "guide-turnstraight.webp", "guide-twostage.webp", "nunito.woff2", "bao3d-7.js", "manifest.json", "icon-192.png", "icon-180.png", "icon-32.png"];
// the 120 situation pictures (3.5 MB) are saved quietly after the page is open
const PICS = Array.from({ length: 120 }, (_, i) => 'st/' + (2001 + i) + '.webp');
let picsOn = false;
async function pics() {
  if (picsOn) return; picsOn = true;
  const m = await caches.open(MEDIA);
  for (const f of PICS) if (!await m.match(f)) try { const r = await fetch(f); if (r.status === 200) await m.put(f, r); } catch (x) { picsOn = false; return; }
}
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil((async () => {
  const a = await caches.open(APP), m = await caches.open(MEDIA);
  const get = async (c, f, o) => { const r = await fetch(f, o); if (!r.ok) throw new Error(f); await c.put(f, r); };
  await Promise.all([get(a, './', { cache: 'reload' }), ...DATA.map(async f => { if (!await a.match(f)) await get(a, f, { cache: 'reload' }); }), get(m, 'manifest.json', { cache: 'reload' }).catch(() => {})]);
  const todo = FILES.slice();   // four at a time, so that the page itself still gets its share of a slow line
  await Promise.all([1, 2, 3, 4].map(async () => { for (let f; (f = todo.shift());) if (!await m.match(f)) await get(m, f).catch(() => {}); }));
})()); });
self.addEventListener('activate', e => { e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('scooter') && k !== APP && k !== MEDIA) await caches.delete(k);
  const a = await caches.open(APP);
  for (const r of await a.keys()) { const s = new URL(r.url).search; if (s && s !== '?' + V) await a.delete(r); }
  const m = await caches.open(MEDIA); for (const f of ['bao3d.js', 'bao3d-2.js', 'bao3d-3.js', 'bao3d-4.js', 'bao3d-5.js', ...['no', 'cup', 'fix', 'go', 'hi', 'no2', 'ok', 'ride', 'think', 'win', 'yes'].map(n => `bao-${n}.webp`)]) await m.delete(f);
  for (const r of await m.keys()) if (new URL(r.url).pathname.includes('/film/')) await m.delete(r);   // the app screens of the film belong to one build
  await self.clients.claim();
})()); });
async function page(e, q) {
  const a = await caches.open(APP), old = await a.match('./'), want = new URL(q.url).searchParams.has('v');
  const net = fetch(q).then(async r => { if (r.ok) await a.put('./', r.clone()).catch(() => {}); return r; });
  if (!old) return net;
  e.waitUntil(net.catch(() => {}));
  if (!want) return old;   // ?v=... is the page asking for the newest build: internet first, the saved copy after 3 seconds
  return Promise.race([net.then(r => r.ok ? r : old, () => old), new Promise(r => setTimeout(() => r(old), 3000))]);
}
async function data(q) {
  const a = await caches.open(APP), hit = await a.match(q); if (hit) return hit;
  try { const r = await fetch(q); if (r.ok) a.put(q, r.clone()).catch(() => {}); return r; }
  catch (x) { const o = await a.match(q, { ignoreSearch: true }); if (o) return o; throw x; }
}
async function media(q) {
  const m = await caches.open(MEDIA), hit = await m.match(q); if (hit) return hit;
  const r = await fetch(q); if (r.status === 200) m.put(q, r.clone()).catch(() => {}); return r;
}
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || q.headers.has('range') || u.pathname.endsWith('version.json')) return;
  if (q.mode === 'navigate') e.waitUntil(new Promise(r => setTimeout(r, 6000)).then(pics).catch(() => {}));
  e.respondWith(q.mode === 'navigate' ? page(e, q) : u.search ? data(q) : media(q));
});
