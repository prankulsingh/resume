// Retire the previous site's app shell for visitors with a cached copy.
self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    await caches.delete(`sw-precache-v3-sw-precache-webpack-plugin-${self.registration.scope}`);
    await self.registration.unregister();
  })());
});
