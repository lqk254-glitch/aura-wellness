const CACHE_NAME = 'aura-pwa-v1.6.0';
const ASSETS = [
  './',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './css/theme.css',
  './css/components.css',
  './js/storage.js',
  './js/weather.js',
  './js/sync.js',
  './js/data.js',
  './js/plan.js',
  './js/views/home.js',
  './js/views/fitness.js',
  './js/views/style.js',
  './js/views/wellness.js',
  './js/views/progress.js',
  './js/views/profile.js',
  './js/views/assistant.js',
  './js/app.js'
];

// Tạo bản Response sạch không dính cờ redirected (khắc phục triệt để lỗi Safari iOS/Mac)
async function cleanResponse(response) {
  if (!response) return response;
  if (!response.redirected) return response;
  const body = await response.blob();
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers
  });
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      for (const asset of ASSETS) {
        try {
          const res = await fetch(asset, { cache: 'no-store' });
          if (res && res.ok && !res.redirected) {
            await cache.put(asset, res);
          }
        } catch (_e) {}
      }
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Với navigation (mở trang HTML trên Safari/iPhone): ưu tiên mạng trước, không trả response có redirect
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then(async (res) => {
          const clean = await cleanResponse(res);
          if (clean && clean.ok) {
            const clone = clean.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./', clone));
          }
          return clean;
        })
        .catch(async () => {
          const cached = await caches.match('./');
          return cleanResponse(cached);
        })
    );
    return;
  }

  // Với tài nguyên tĩnh (CSS, JS, icon)
  event.respondWith(
    caches.match(event.request).then(async (cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic' && !response.redirected) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);

      if (cached && !cached.redirected) return cached;
      return networkFetch;
    })
  );
});
