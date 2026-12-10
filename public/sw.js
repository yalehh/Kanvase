// Service Worker ringan untuk Kanvas Cerita (caching offline cangkang & data JSON lokal)
const NAMA_CACHE = 'kanvas-cerita-v1';
const ASET_INTI = ['/', '/index.html', '/manifest.webmanifest', '/icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(NAMA_CACHE).then((cache) => cache.addAll(ASET_INTI)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== NAMA_CACHE && !k.startsWith('kanvas-cerita-model-suara'))
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  // Network-first untuk skrip & JSON agar pembaruan langsung aktif, dengan fallback cache saat offline
  event.respondWith(
    fetch(req)
      .then((resp) => {
        if (resp && resp.status === 200) {
          const salin = resp.clone();
          caches.open(NAMA_CACHE).then((cache) => cache.put(req, salin)).catch(() => {});
        }
        return resp;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('/index.html')))
  );
});
