/* Minimal service worker: enables installability + speeds repeat visits.
   Strategy: network-first for navigations/API (never serve stale content),
   stale-while-revalidate for versioned static assets and images. */
const STATIC_CACHE = 'iportfolio-static-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== STATIC_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return;

  const isStatic =
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/images/') ||
    url.pathname === '/icon' ||
    url.pathname === '/apple-icon' ||
    url.pathname.startsWith('/pwa-icons/') ||
    url.pathname === '/manifest.webmanifest';

  if (!isStatic) return; // navigations + API: plain network, no caching.

  event.respondWith(
    caches.open(STATIC_CACHE).then((cache) =>
      cache.match(req).then((hit) => {
        const network = fetch(req).then((res) => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        }).catch(() => hit);
        return hit || network;
      })
    )
  );
});
