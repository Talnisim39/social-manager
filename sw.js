// The "מנהל הסושיאל" app was retired. A phone that still has its service worker
// gets this one: it removes that app's caches only and unregisters itself.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter((k) => k.startsWith('sm-')).map((k) => caches.delete(k)));
    await self.registration.unregister();
  })());
});
