// Glow Up Genius — Pass-Through Service Worker (v15.11)
// Neutralized: clears old caches, passes all requests through to network
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then(names => Promise.all(names.map(n => caches.delete(n)))));
});
self.addEventListener('fetch', (event) => event.respondWith(fetch(event.request)));
