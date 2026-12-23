// Works offline: always tries the internet first (so your pushed updates show up),
// and falls back to the saved copy when there is no connection.
const CACHE = 'scooter-test-v1';
const FILES = ['./', 'index.html', 'bank2026.json', 'bank2026-img.json', 'manifest.json',
  'correct.mp3', 'wrong.mp3', 'finished.mp3', 'completed.mp3', 'click.mp3', 'bao3d.js', 'bao-ride.webp', 'bao-go.webp', 'bao-win.webp', 'icon-192.png', 'icon-180.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
