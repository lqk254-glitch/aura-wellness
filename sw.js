const CACHE_NAME = 'aura-pwa-v1.13.0';
// Phải trùng với ?v=... trong index.html
const VERSION = CACHE_NAME.replace('aura-pwa-v', '');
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
  './js/tips.js',
  './js/teach.js',
  './js/views/history.js',
  './js/views/habits.js',
  './js/views/session.js',
  './js/views/weight.js',
  './js/views/health.js',
  './js/views/tips.js',
  './js/views/teach.js',
  './js/views/home.js',
  './js/views/fitness.js',
  './js/views/style.js',
  './js/views/wellness.js',
  './js/views/progress.js',
  './js/views/profile.js',
  './js/views/assistant.js',
  './js/app.js'
].map((a) => (/\.(css|js)$/.test(a) ? `${a}?v=${VERSION}` : a));

// Ảnh mẫu nằm ở bộ nhớ đệm riêng, giữ qua các phiên bản để không phải tải lại mỗi lần cập nhật.
// Thay ảnh thì đặt tên file mới (hoặc tăng số ở IMAGE_CACHE).
const IMAGE_CACHE = 'aura-images-v1';
const IMAGES = [
  './img/hair/crew-taper.jpg',
  './img/hair/ivy-league.jpg',
  './img/hair/side-part.jpg',
  './img/hair/side-swept.jpg',
  './img/hair/textured-crop.jpg',
  './img/hair/textured-quiff.jpg',
  './img/hair/two-block.jpg',
  './img/look/casual-1.jpg',
  './img/look/casual-2.jpg',
  './img/look/casual-3.jpg',
  './img/look/formal-1.jpg',
  './img/look/formal-2.jpg',
  './img/look/formal-3.jpg',
  './img/look/smart-1.jpg',
  './img/look/smart-2.jpg',
  './img/look/smart-3.jpg',
  './img/tips/food.jpg',
  './img/tips/life.jpg',
  './img/tips/mind.jpg',
  './img/tips/move.jpg',
  './img/tips/skin.jpg',
  './img/tips/sleep.jpg',
  './img/tips/work.jpg'
];

// Tải các ảnh còn thiếu; lỗi ảnh không được làm hỏng việc cài app
async function cacheImages() {
  const cache = await caches.open(IMAGE_CACHE);
  await Promise.allSettled(IMAGES.map(async (src) => {
    if (await cache.match(src)) return;
    const res = await fetch(src);
    if (res.ok && !res.redirected) await cache.put(src, res);
  }));
}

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

// Chỉ cài khi tải đủ mọi file; thiếu một file thì hủy và giữ nguyên bản đang chạy offline được
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const responses = await Promise.all(ASSETS.map(async (asset) => {
      const res = await fetch(asset, { cache: 'no-store' });
      if (!res.ok || res.redirected) throw new Error(`Không tải được ${asset}`);
      return res;
    }));
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(ASSETS.map((asset, i) => cache.put(asset, responses[i])));

    // Bản ≤ 1.6 chưa có nút "Cập nhật" nên phải tự chuyển sang bản mới
    const keys = await caches.keys();
    if (keys.some((k) => /^aura-pwa-v1\.[0-6]\./.test(k))) await self.skipWaiting();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
  if (event.data === 'CACHE_IMAGES') event.waitUntil(cacheImages());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => /^aura-(pwa|images)-/.test(k) && k !== CACHE_NAME && k !== IMAGE_CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

const NAV_TIMEOUT_MS = 4000;

// Mở app: ưu tiên mạng, nhưng mạng quá chậm / lỗi máy chủ thì dùng bản đã lưu
async function handleNavigate(request) {
  const cached = await (await caches.open(CACHE_NAME)).match('./');
  const network = fetch(request).then(cleanResponse);
  if (!cached) return network;
  const timeout = new Promise((resolve) => setTimeout(() => resolve(null), NAV_TIMEOUT_MS));
  try {
    const res = await Promise.race([network, timeout]);
    if (res && res.status < 500) return res;
  } catch (_e) {}
  network.catch(() => {});
  return cleanResponse(cached);
}

// CSS / JS / icon: lấy từ bộ nhớ đệm của đúng phiên bản này
async function handleAsset(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached && !cached.redirected) return cached;
  const image = await (await caches.open(IMAGE_CACHE)).match(request);
  if (image) return image;
  try {
    return await fetch(request);
  } catch (err) {
    const fallback = await cache.match(request, { ignoreSearch: true });
    if (fallback) return fallback;
    throw err;
  }
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(event.request.mode === 'navigate' ? handleNavigate(event.request) : handleAsset(event.request));
});
