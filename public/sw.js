// GlowRate — Safe Pass-Through Service Worker (v15.13)
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then(names => Promise.all(names.map(n => caches.delete(n)))));
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Do not intercept cross-origin requests.
  // Browser handles fonts, analytics, Supabase, etc. directly under page CSP.
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request).catch(() => {
      return Response.error();
    })
  );
});
