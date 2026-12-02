/* Caches the app after the first visit so it opens again with no signal. */
const CACHE = 'open-door-v12';
const FILES = ['./', 'index.html', 'app.js', 'data/ui.json', 'data/jamaica.json'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))));
self.addEventListener('fetch', (e) => {
  // Network first so programme updates arrive; fall back to the cached copy when offline.
  e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
