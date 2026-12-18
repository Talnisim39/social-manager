// Caches the app shell so it opens fast and offline. API calls are never cached.
const CACHE = 'nfx-v9';
const SHELL = ['./', 'index.html', 'theme.css?v=10', '../styles.css?v=10', '../app.js?v=10', 'manifest.webmanifest', 'logo.jpg', 'sky.jpg', 'icons/icon-192.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Leave video to the browser: Safari streams it in byte ranges, which a cached copy cannot answer
  if (url.pathname.endsWith('.mp4') || e.request.headers.has('range')) return;
  // Network first, so updates arrive at once; cache when offline.
  e.respondWith(fetch(e.request).then((r) => {
    // Keep only good answers, so a failed load is never served again from the cache
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request).then((r) => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
