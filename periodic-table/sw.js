// Offline cache so the app works on the train without signal
const CACHE = 'ys-elements-v4';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', '../ys-sync.js'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ys-elements') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
// Network first (gets updates), cache fallback (works offline)
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(ca => ca.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
