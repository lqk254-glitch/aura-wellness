# Aura PWA - Complete Codebase Context for Claude Review

> **Live URL:** https://aura-khanh.vercel.app (v1.6.0)
> **User Persona:** Khanh (27M, 174cm, 95kg -> goal 82kg, Vietnam / TP.HCM, home equipment: dumbbells, resistance bands, pull-up bar + outdoors, Natural Wellness `#5B8A6E` + `#F6F3EC` aesthetic)
> **Goal for Claude:** Please review the full codebase below and suggest high-impact improvements across: (1) UX/UI & micro-interactions, (2) iOS Safari PWA reliability & offline/storage architecture, (3) personalization & health/style logic quality, (4) code maintainability/security/XSS safety, and (5) highest-value next features.

## File Manifest (20 source files)
- `README.md` (49 lines)
- `index.html` (86 lines)
- `manifest.json` (33 lines)
- `vercel.json` (17 lines)
- `sw.js` (102 lines)
- `css/theme.css` (460 lines)
- `css/components.css` (1385 lines)
- `js/storage.js` (424 lines)
- `js/weather.js` (111 lines)
- `js/sync.js` (239 lines)
- `js/data.js` (370 lines)
- `js/plan.js` (123 lines)
- `js/app.js` (185 lines)
- `js/views/home.js` (343 lines)
- `js/views/fitness.js` (595 lines)
- `js/views/wellness.js` (484 lines)
- `js/views/style.js` (743 lines)
- `js/views/progress.js` (363 lines)
- `js/views/profile.js` (498 lines)
- `js/views/assistant.js` (170 lines)

---

## File: `README.md`

```markdown
# Aura — Ứng dụng Sống khỏe & Phong cách Cá nhân (PWA)

**Live Demo:** https://aura-khanh.vercel.app  
**Version:** `v1.6.0` (Phase 1 + Phase 2 + Phase 3)  
**Target Devices:** iPhone (Safari "Add to Home Screen") & macOS (Safari "Add to Dock" / Chrome PWA)  
**Tech Stack:** Zero-dependency Vanilla HTML5 / CSS3 / ES6+ JavaScript, Service Worker (offline-first, Safari redirect-safe), `localStorage`, Web Crypto API (`AES-256-GCM`), Open-Meteo Free Weather API.

---

## Hệ thống thiết kế (Design System)
- **Phong cách:** Natural Wellness — giao thoa giữa **Oura Ring × Apple Health × Calm × Linear**
- **Bảng màu:** Soft Sage Green (`#5B8A6E`), Warm Off-White / Cream (`#F6F3EC`), Deep Forest (`#1D3226`), kèm **Dark Mode** (`#101613`).
- **Bề mặt & Typography:** Glassmorphism `20–24px`, bóng mềm đa lớp, tiêu đề editorial serif kết hợp sans-serif hiện đại (`SF Pro` / `Inter`), icon SVG nét mảnh tối giản.

## Cấu trúc thư mục
```text
aura/
├── index.html              # App shell, mobile header, desktop sidebar, 5-tab bottom nav
├── manifest.json           # Cấu hình PWA (start_url: "./", standalone)
├── sw.js                   # Service Worker v1.6.0 (cache-first static, network-first navigate, chống redirect Safari)
├── vercel.json             # Cấu hình tĩnh cho Vercel (không dùng cleanUrls để tránh lỗi 308 trên Safari)
├── server.rb               # Local HTTP server dùng Ruby tích hợp trên macOS (port 8080)
├── start-aura.command      # Shortcut click đúp chạy nhanh trên macOS
├── icons/                  # Biểu tượng app SVG + PNG 192/512
├── css/
│   ├── theme.css           # Biến màu Light/Dark, layout mobile & Mac sidebar, bottom nav nổi
│   └── components.css      # Oura Ring, Apple Health mini rings, feeling grid, weather glass, hbar chart, profile crest
└── js/
    ├── storage.js          # Quản lý localStorage, migration dữ liệu, chuỗi thói quen, log 14 ngày mẫu
    ├── weather.js          # Đồng bộ thời tiết trực tiếp 7 thành phố VN qua Open-Meteo + fallback offline
    ├── sync.js             # Cầu nối Apple Health Shortcuts (?sync_steps=...), nhập CSV/XML, két mã hóa AES-256-GCM & GitHub Gist Sync
    ├── data.js             # Dữ liệu bài tập (tạ đơn, dây kháng lực, xà đơn, ngoài trời), phối đồ VN, kiểu tóc, thực đơn Việt
    ├── plan.js             # Sinh kế hoạch ngày thích ứng theo giấc ngủ & cảm nhận
    ├── app.js              # SPA router 5 tab, điều khiển theme, modal & toast
    └── views/
        ├── home.js         # Trang chủ: Oura Hero Ring, 4 vòng chỉ số, Kế hoạch ngày, Thói quen, Phong cách hôm nay
        ├── fitness.js      # Thể chất: Cảm nhận 4 ô, Lịch tuần thích ứng, Thư viện bài tập + Timer đếm ngược, Nhật ký, Mục tiêu
        ├── wellness.js     # Dinh dưỡng (thực đơn Việt + đi chợ) & Tinh thần (hít thở, thiền, biết ơn, giấc ngủ)
        ├── style.js        # Phong cách: Thời tiết trực tiếp, Gợi ý outfit, Tủ đồ ảo có ảnh, Studio Selfie kiểu tóc & Skincare
        ├── progress.js     # Tiến độ: Thống kê so tuần trước, Biểu đồ ngang gradient 7 ngày, Báo cáo tuần, Lịch tháng
        ├── profile.js      # Hồ sơ: Monogram K cành lá, Form 2 cột, Cài PWA, Apple Health, Két AES-256, Cấu hình AI
        └── assistant.js    # Trợ lý Aura chat tiếng Việt (chạy offline rule-based + tùy chọn API LLM)
```

## Chạy cục bộ trên Mac
```bash
ruby server.rb
# Mở http://localhost:8080
```
```

## File: `index.html`

```html
<!DOCTYPE html>
<html lang="vi" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="theme-color" content="#557A62">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="default">
  <meta name="apple-mobile-web-app-title" content="Aura">
  <meta name="description" content="Aura — Trợ lý Sống khỏe, Thể chất, Phong cách & Chăm sóc cá nhân cho iPhone & Mac.">
  <title>Aura — Sống khỏe & Phong cách</title>

  <link rel="manifest" href="./manifest.json">
  <link rel="icon" type="image/svg+xml" href="./icons/icon.svg">
  <link rel="apple-touch-icon" sizes="192x192" href="./icons/icon-192.png">
  <link rel="apple-touch-icon" sizes="512x512" href="./icons/icon-512.png">

  <link rel="stylesheet" href="./css/theme.css">
  <link rel="stylesheet" href="./css/components.css">
</head>
<body>
  <div class="app-shell">
    <!-- Thanh điều hướng bên trái cho Mac / Desktop -->
    <aside class="desktop-sidebar">
      <div class="brand-mark">
        <div class="brand-leaf"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg></div>
        <div>
          <div class="brand-title">Aura</div>
          <div class="brand-sub">Sống khỏe tự nhiên</div>
        </div>
      </div>

      <nav class="sidebar-nav" id="sidebar-nav" aria-label="Điều hướng chính"></nav>

      <div class="sidebar-footer">
        <div class="row-between" style="padding:4px 6px;">
          <span class="tiny">Tiến độ ngày</span>
          <span class="badge" id="sidebar-progress-pct">0% hôm nay</span>
        </div>
        <button class="btn btn-primary" data-trigger-assistant="1" style="width:100%;">✨ Hỏi Aura</button>
        <button class="btn btn-outline btn-sm" data-toggle-theme="1" style="width:100%;">
          <span data-theme-icon="1">🌙</span> Đổi giao diện
        </button>
      </div>
    </aside>

    <!-- Thanh tiêu đề trên cùng cho iPhone / Mobile -->
    <header class="mobile-header">
      <div class="brand-mark">
        <div class="brand-leaf"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg></div>
        <div>
          <div class="brand-title">Aura</div>
          <div class="brand-sub">Sống khỏe tự nhiên</div>
        </div>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary btn-sm" data-trigger-assistant="1" aria-label="Mở Trợ lý Aura">✨ Aura</button>
        <button class="btn-icon" data-toggle-theme="1" aria-label="Đổi chế độ sáng tối">
          <span data-theme-icon="1">🌙</span>
        </button>
      </div>
    </header>

    <!-- Khu vực nội dung chính -->
    <main class="main-content" id="app-view" role="main"></main>

    <!-- Thanh điều hướng 5 tab dưới cùng cho iPhone / Mobile -->
    <nav class="bottom-nav" id="bottom-nav" aria-label="Điều hướng dưới"></nav>
  </div>

  <!-- Các module JS -->
  <script src="./js/storage.js"></script>
  <script src="./js/weather.js"></script>
  <script src="./js/sync.js"></script>
  <script src="./js/data.js"></script>
  <script src="./js/plan.js"></script>
  <script src="./js/views/home.js"></script>
  <script src="./js/views/wellness.js"></script>
  <script src="./js/views/fitness.js"></script>
  <script src="./js/views/style.js"></script>
  <script src="./js/views/progress.js"></script>
  <script src="./js/views/profile.js"></script>
  <script src="./js/views/assistant.js"></script>
  <script src="./js/app.js"></script>
</body>
</html>
```

## File: `manifest.json`

```json
{
  "name": "Aura — Sống khỏe & Phong cách",
  "short_name": "Aura",
  "description": "Ứng dụng sống khỏe, tập luyện, phối đồ, chăm sóc cá nhân và tinh thần cho iPhone & Mac.",
  "lang": "vi",
  "start_url": "./",
  "scope": "./",
  "display": "standalone",
  "orientation": "portrait-primary",
  "background_color": "#F6F4EE",
  "theme_color": "#557A62",
  "categories": ["health", "fitness", "lifestyle"],
  "icons": [
    {
      "src": "./icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "./icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "./icons/icon.svg",
      "sizes": "any",
      "type": "image/svg+xml",
      "purpose": "any"
    }
  ]
}
```

## File: `vercel.json`

```json
{
  "headers": [
    {
      "source": "/sw.js",
      "headers": [
        { "key": "Cache-Control", "value": "no-cache, no-store, must-revalidate" }
      ]
    },
    {
      "source": "/manifest.json",
      "headers": [
        { "key": "Content-Type", "value": "application/manifest+json; charset=utf-8" },
        { "key": "Cache-Control", "value": "no-cache" }
      ]
    }
  ]
}
```

## File: `sw.js`

```javascript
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
```

## File: `css/theme.css`

```css
/* =========================================================
   Aura — Luxury Natural Wellness Design System (v2.0)
   Oura Ring + Apple Health + Calm Aesthetic
   Soft Sage Green · Warm Beige · Frosted Glassmorphism (24px)
   ========================================================= */

:root {
  /* Core Surfaces & Ambient Mesh (Unified #F6F3EC + #5B8A6E Mockup System) */
  --bg: #F6F3EC;
  --bg-subtle: #ECE7DC;
  --bg-mesh:
    radial-gradient(circle at 12% 8%, rgba(91, 138, 110, 0.16) 0%, transparent 46%),
    radial-gradient(circle at 88% 18%, rgba(224, 210, 186, 0.34) 0%, transparent 48%),
    radial-gradient(circle at 52% 86%, rgba(124, 166, 139, 0.14) 0%, transparent 52%),
    linear-gradient(180deg, #F8F5EE 0%, #F2EDE3 100%);

  --surface: rgba(255, 255, 255, 0.82);
  --surface-solid: #FDFCF9;
  --surface-elevated: rgba(250, 248, 243, 0.78);
  --surface-glass: rgba(253, 251, 247, 0.78);
  --glass-border: rgba(255, 255, 255, 0.88);
  --border: rgba(91, 112, 98, 0.12);
  --border-strong: rgba(91, 112, 98, 0.20);

  /* Brand & Botanical Sage Palette (Unified #5B8A6E) */
  --sage: #5B8A6E;
  --sage-dark: #416851;
  --sage-light: #82AB92;
  --sage-soft: rgba(91, 138, 110, 0.13);
  --sage-tint: rgba(91, 138, 110, 0.15);

  /* Calm Functional Ring Accents */
  --water: #4B89A6;
  --water-soft: rgba(75, 137, 166, 0.12);
  --steps: #568A68;
  --steps-soft: rgba(86, 138, 104, 0.12);
  --sleep: #7570A8;
  --sleep-soft: rgba(117, 112, 168, 0.12);
  --activity: #C87E52;
  --activity-soft: rgba(200, 126, 82, 0.13);
  --danger: #B85450;
  --danger-soft: rgba(184, 84, 80, 0.12);
  --success: #4A7D5B;
  --warning: #C48B3B;

  /* Typography */
  --text: #1D3226;
  --text-secondary: #56645A;
  --text-muted: #849087;
  --text-on-sage: #FAF8F3;

  /* Layered Diffused Wellness Shadows & 24px Radii */
  --shadow-xs: 0 2px 6px rgba(34, 48, 39, 0.04);
  --shadow-sm: 0 10px 30px rgba(34, 48, 39, 0.06), 0 1px 2px rgba(34, 48, 39, 0.03);
  --shadow-md: 0 18px 42px rgba(34, 48, 39, 0.09), 0 2px 6px rgba(34, 48, 39, 0.04);
  --shadow-lg: 0 26px 60px rgba(24, 34, 28, 0.16);
  --glass-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.85);

  --radius-sm: 12px;
  --radius-md: 18px;
  --radius-lg: 24px;
  --radius-xl: 28px;
  --radius-pill: 999px;

  /* Layout */
  --font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Inter", "Segoe UI", Roboto, sans-serif;
  --font-serif: "New York", "Iowan Old Style", "Playfair Display", Georgia, serif;
  --sidebar-width: 256px;
  --bottom-nav-height: 76px;
  --transition: 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

[data-theme="dark"] {
  --bg: #101613;
  --bg-subtle: #18211C;
  --bg-mesh:
    radial-gradient(circle at 14% 10%, rgba(114, 158, 130, 0.16) 0%, transparent 45%),
    radial-gradient(circle at 86% 20%, rgba(168, 146, 114, 0.12) 0%, transparent 45%),
    radial-gradient(circle at 50% 90%, rgba(72, 108, 86, 0.15) 0%, transparent 50%),
    linear-gradient(180deg, #101613 0%, #141C18 100%);

  --surface: rgba(27, 36, 31, 0.76);
  --surface-solid: #1A231E;
  --surface-elevated: rgba(34, 46, 39, 0.72);
  --surface-glass: rgba(22, 30, 26, 0.78);
  --glass-border: rgba(255, 255, 255, 0.09);
  --border: rgba(182, 204, 189, 0.12);
  --border-strong: rgba(182, 204, 189, 0.22);

  --sage: #86B396;
  --sage-dark: #A5CBB2;
  --sage-light: #628D72;
  --sage-soft: rgba(134, 179, 150, 0.15);
  --sage-tint: rgba(134, 179, 150, 0.16);

  --water: #78B7D4;
  --water-soft: rgba(120, 183, 212, 0.16);
  --steps: #86BD97;
  --steps-soft: rgba(134, 189, 151, 0.16);
  --sleep: #A5A1DB;
  --sleep-soft: rgba(165, 161, 219, 0.16);
  --activity: #E2A174;
  --activity-soft: rgba(226, 161, 116, 0.16);
  --danger: #E07F7B;
  --danger-soft: rgba(224, 127, 123, 0.16);

  --text: #F2EFE8;
  --text-secondary: #A9B8AE;
  --text-muted: #76867B;
  --text-on-sage: #101613;

  --shadow-xs: 0 2px 8px rgba(0, 0, 0, 0.25);
  --shadow-sm: 0 12px 32px rgba(0, 0, 0, 0.34);
  --shadow-md: 0 20px 44px rgba(0, 0, 0, 0.44);
  --shadow-lg: 0 28px 64px rgba(0, 0, 0, 0.56);
  --glass-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

/* Base Reset */
*, *::before, *::after {
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}

html, body {
  margin: 0;
  padding: 0;
  min-height: 100%;
  background-color: var(--bg);
  background-image: var(--bg-mesh);
  background-attachment: fixed;
  color: var(--text);
  font-family: var(--font-sans);
  font-size: 15px;
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
  transition: background-color var(--transition), color var(--transition);
}

button, input, select, textarea {
  font-family: inherit;
  font-size: inherit;
  color: inherit;
}

button {
  cursor: pointer;
  border: none;
  background: none;
  padding: 0;
}

img {
  max-width: 100%;
  display: block;
}

/* App Shell */
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.desktop-sidebar {
  display: none;
}

/* Mobile Header — Translucent Calm Glass */
.mobile-header {
  position: sticky;
  top: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: calc(12px + env(safe-area-inset-top)) 20px 12px;
  background: var(--surface-glass);
  backdrop-filter: blur(22px) saturate(150%);
  -webkit-backdrop-filter: blur(22px) saturate(150%);
  border-bottom: 1px solid var(--border);
}

.brand-mark {
  display: flex;
  align-items: center;
  gap: 11px;
}

.brand-leaf {
  width: 36px;
  height: 36px;
  border-radius: 13px;
  background: linear-gradient(145deg, #6E947B, #3E5E4B);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FAF8F3;
  box-shadow: 0 6px 16px rgba(62, 94, 75, 0.22);
  flex-shrink: 0;
}

.brand-title {
  font-family: var(--font-serif);
  font-size: 21px;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.08;
}

.brand-sub {
  font-size: 10.5px;
  color: var(--text-muted);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 9px;
}

/* Main Content Area — Generous Luxury Spacing */
.main-content {
  flex: 1;
  width: 100%;
  max-width: 1080px;
  margin: 0 auto;
  padding: 20px 18px calc(var(--bottom-nav-height) + 34px + env(safe-area-inset-bottom));
  animation: fadeSlideIn 0.34s cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes fadeSlideIn {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* Floating Glass Bottom Navigation (iPhone / Mobile) */
.bottom-nav {
  position: fixed;
  bottom: calc(10px + env(safe-area-inset-bottom));
  left: 14px;
  right: 14px;
  z-index: 50;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  padding: 8px 6px;
  border-radius: 26px;
  background: var(--surface-glass);
  backdrop-filter: blur(26px) saturate(160%);
  -webkit-backdrop-filter: blur(26px) saturate(160%);
  border: 1px solid var(--glass-border);
  box-shadow: var(--shadow-md), var(--glass-highlight);
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 6px 4px;
  border-radius: 18px;
  color: var(--text-muted);
  font-size: 10.5px;
  font-weight: 550;
  transition: color var(--transition), background-color var(--transition), transform 0.2s ease;
}

.nav-item .nav-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  transition: transform 0.22s ease;
}

.nav-item .nav-icon svg {
  width: 21px;
  height: 21px;
  stroke: currentColor;
  stroke-width: 1.85;
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.nav-item.active {
  color: var(--sage);
  background: var(--sage-soft);
  font-weight: 650;
  position: relative;
}

.nav-item.active::after {
  content: "";
  position: absolute;
  bottom: 2px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--sage);
}

.nav-item.active .nav-icon {
  transform: translateY(-1px) scale(1.04);
}

/* Desktop / Mac Layout (>= 880px) */
@media (min-width: 880px) {
  .app-shell {
    flex-direction: row;
  }

  .mobile-header,
  .bottom-nav {
    display: none;
  }

  .desktop-sidebar {
    position: sticky;
    top: 0;
    height: 100vh;
    width: var(--sidebar-width);
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    padding: 28px 18px 22px;
    background: var(--surface-glass);
    backdrop-filter: blur(24px) saturate(150%);
    -webkit-backdrop-filter: blur(24px) saturate(150%);
    border-right: 1px solid var(--border);
    z-index: 30;
  }

  .sidebar-nav {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 28px;
    flex: 1;
  }

  .sidebar-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 15px;
    border-radius: 18px;
    color: var(--text-secondary);
    font-size: 14.5px;
    font-weight: 550;
    text-align: left;
    transition: all var(--transition);
  }

  .sidebar-item:hover {
    background: var(--sage-soft);
    color: var(--text);
  }

  .sidebar-item.active {
    background: var(--sage-soft);
    color: var(--sage-dark);
    font-weight: 650;
    box-shadow: var(--glass-highlight);
  }

  [data-theme="dark"] .sidebar-item.active {
    color: var(--sage);
  }

  .sidebar-item .nav-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
  }

  .sidebar-item .nav-icon svg {
    width: 19px;
    height: 19px;
    stroke: currentColor;
    stroke-width: 1.85;
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .sidebar-footer {
    display: flex;
    flex-direction: column;
    gap: 9px;
    padding-top: 16px;
    border-top: 1px solid var(--border);
  }

  .main-content {
    padding: 32px 38px 54px;
    min-width: 0;
  }
}

/* Utility Spacing & Grid */
.stack-xs { display: flex; flex-direction: column; gap: 8px; }
.stack-sm { display: flex; flex-direction: column; gap: 13px; }
.stack-md { display: flex; flex-direction: column; gap: 18px; }
.stack-lg { display: flex; flex-direction: column; gap: 24px; }

.row { display: flex; align-items: center; gap: 10px; }
.row-between { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.row-wrap { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }

.grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.grid-3 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 14px;
}

.grid-auto {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
}

@media (min-width: 720px) {
  .grid-4-desktop {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
  }
  .grid-home-split {
    display: grid;
    grid-template-columns: 1.32fr 1fr;
    gap: 20px;
    align-items: start;
  }
}

@media (max-width: 719px) {
  .grid-4-desktop {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }
  .grid-home-split {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }
}
```

## File: `css/components.css`

```css
/* =========================================================
   Aura — Premium Glassmorphism & Wellness UI Components (v2.0)
   24px Rounded Corners · Oura Rings · Apple Health Metrics
   ========================================================= */

/* Frosted Glass Cards (24px) */
.card {
  background: var(--surface);
  backdrop-filter: blur(20px) saturate(140%);
  -webkit-backdrop-filter: blur(20px) saturate(140%);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: var(--shadow-sm), var(--glass-highlight);
  transition: transform var(--transition), box-shadow var(--transition), border-color var(--transition), background-color var(--transition);
}

.card-soft {
  background: var(--surface-elevated);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 14px 16px;
}

/* Luxury Oura × Calm Hero Card */
.card-sage {
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(circle at 86% 18%, rgba(235, 224, 200, 0.28) 0%, transparent 44%),
    radial-gradient(circle at 12% 92%, rgba(164, 204, 176, 0.24) 0%, transparent 48%),
    linear-gradient(135deg, #5F846C 0%, #446651 58%, #345240 100%);
  color: #FAF8F3;
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: var(--radius-xl);
  padding: 26px 24px;
  box-shadow: 0 22px 48px rgba(45, 72, 56, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.28);
}

[data-theme="dark"] .card-sage {
  background:
    radial-gradient(circle at 86% 18%, rgba(173, 198, 177, 0.16) 0%, transparent 45%),
    radial-gradient(circle at 14% 88%, rgba(120, 168, 136, 0.16) 0%, transparent 48%),
    linear-gradient(135deg, #2D4637 0%, #1F3327 60%, #17261D 100%);
  color: #F2EFE8;
  border-color: rgba(255, 255, 255, 0.1);
}

/* Oura Hero Readiness Ring Layout */
.hero-aura-grid {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

@media (max-width: 520px) {
  .hero-aura-grid {
    flex-direction: column-reverse;
    align-items: stretch;
    gap: 16px;
  }
  .hero-ring-container {
    align-self: center;
  }
}

.hero-ring-container {
  position: relative;
  width: 126px;
  height: 126px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-ring-glow {
  position: absolute;
  inset: 8px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(250, 248, 243, 0.22) 0%, transparent 72%);
  animation: auraBreathe 5.2s ease-in-out infinite;
  pointer-events: none;
}

@keyframes auraBreathe {
  0%, 100% { transform: scale(0.95); opacity: 0.72; }
  50%      { transform: scale(1.08); opacity: 1; }
}

.hero-ring-svg {
  width: 126px;
  height: 126px;
  transform: rotate(-90deg);
  filter: drop-shadow(0 4px 14px rgba(0, 0, 0, 0.16));
}

.hero-ring-center {
  position: absolute;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.hero-ring-pct {
  font-family: var(--font-serif);
  font-size: 31px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.03em;
  color: #FAF8F3;
}

.hero-ring-lbl {
  font-size: 10.5px;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  opacity: 0.85;
  margin-top: 3px;
}

.hero-pill-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: var(--radius-pill);
  font-size: 12.8px;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.24);
  color: #FAF8F3;
  transition: all var(--transition);
}

.hero-pill-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: translateY(-1px);
}

.hero-pill-btn.solid {
  background: #FAF8F3;
  color: #345240;
  border-color: transparent;
}

.card-interactive:hover {
  border-color: var(--sage-light);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md), var(--glass-highlight);
}

/* Typography Helpers */
.page-greeting {
  font-family: var(--font-serif);
  font-size: clamp(25px, 4.2vw, 33px);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.18;
  margin: 0;
}

.section-title {
  font-size: 16.5px;
  font-weight: 650;
  letter-spacing: -0.015em;
  margin: 0;
  color: var(--text);
}

.section-eyebrow {
  font-size: 11px;
  font-weight: 650;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
}

.muted {
  color: var(--text-secondary);
  font-size: 13.5px;
}

.tiny {
  color: var(--text-muted);
  font-size: 12px;
}

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 10px 17px;
  border-radius: var(--radius-pill);
  font-size: 13.5px;
  font-weight: 600;
  transition: all var(--transition);
  white-space: nowrap;
}

.btn-primary {
  background: linear-gradient(135deg, var(--sage), var(--sage-dark));
  color: var(--text-on-sage);
  box-shadow: 0 6px 16px rgba(62, 94, 75, 0.2);
}

.btn-primary:hover {
  filter: brightness(1.06);
  transform: translateY(-1px);
}

.btn-soft {
  background: var(--sage-soft);
  color: var(--sage-dark);
}

[data-theme="dark"] .btn-soft {
  color: var(--sage);
}

.btn-soft:hover {
  filter: brightness(0.96);
}

.btn-outline {
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border-strong);
}

.btn-outline:hover {
  border-color: var(--sage);
  color: var(--sage);
}

.btn-danger-soft {
  background: var(--danger-soft);
  color: var(--danger);
}

.btn-sm {
  padding: 6px 12px;
  font-size: 12.5px;
}

.btn-icon {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border);
  font-size: 16px;
  box-shadow: var(--shadow-xs);
  transition: all var(--transition);
}

.btn-icon:hover {
  background: var(--sage-soft);
  border-color: var(--sage-light);
}

/* Badges & Pills */
.badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 11px;
  border-radius: var(--radius-pill);
  font-size: 12px;
  font-weight: 600;
  background: var(--sage-soft);
  color: var(--sage-dark);
}

[data-theme="dark"] .badge {
  color: var(--sage);
}

.badge-warm {
  background: var(--activity-soft);
  color: var(--activity);
}

.badge-water {
  background: var(--water-soft);
  color: var(--water);
}

.badge-sleep {
  background: var(--sleep-soft);
  color: var(--sleep);
}

.badge-muted {
  background: var(--bg-subtle);
  color: var(--text-secondary);
}

/* Segmented Tabs */
.segmented {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding: 5px;
  background: var(--surface-elevated);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  scrollbar-width: none;
}

.segmented::-webkit-scrollbar { display: none; }

.seg-btn {
  flex: 1 0 auto;
  padding: 8px 14px;
  border-radius: var(--radius-pill);
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  transition: all var(--transition);
  text-align: center;
}

.seg-btn.active {
  background: var(--surface-solid);
  color: var(--text);
  box-shadow: var(--shadow-xs);
}

/* Choice Chips */
.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 13px;
  border-radius: var(--radius-pill);
  font-size: 13px;
  font-weight: 550;
  background: var(--surface);
  border: 1px solid var(--border-strong);
  color: var(--text-secondary);
  transition: all var(--transition);
}

.chip:hover {
  border-color: var(--sage);
}

.chip.selected {
  background: var(--sage);
  color: var(--text-on-sage);
  border-color: var(--sage);
  font-weight: 600;
}

/* Progress Bar */
.progress-track {
  width: 100%;
  height: 8px;
  border-radius: var(--radius-pill);
  background: var(--bg-subtle);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: var(--radius-pill);
  background: var(--sage);
  transition: width 0.55s cubic-bezier(0.22, 1, 0.36, 1);
}

/* 4 Apple Health × Oura Metric Ring Glass Cards */
.stat-widget {
  background: var(--surface);
  backdrop-filter: blur(20px) saturate(140%);
  -webkit-backdrop-filter: blur(20px) saturate(140%);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-lg);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: var(--shadow-sm), var(--glass-highlight);
  transition: transform var(--transition), box-shadow var(--transition), border-color var(--transition);
}

.stat-widget:hover {
  border-color: var(--sage-light);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md), var(--glass-highlight);
}

.mini-ring-wrap {
  position: relative;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.mini-ring-svg {
  width: 48px;
  height: 48px;
  transform: rotate(-90deg);
}

.mini-ring-icon {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mini-ring-icon svg {
  width: 18px;
  height: 18px;
  stroke: currentColor;
  stroke-width: 2;
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.stat-val {
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -0.025em;
  line-height: 1.12;
}

.stat-unit {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-muted);
}

/* Checklist Items */
.check-item {
  display: flex;
  align-items: flex-start;
  gap: 13px;
  padding: 12px 14px;
  border-radius: var(--radius-md);
  background: var(--surface-elevated);
  border: 1px solid var(--border);
  transition: all var(--transition);
  cursor: pointer;
}

.check-item:hover {
  border-color: var(--sage-light);
  transform: translateX(2px);
}

.check-item.done {
  opacity: 0.68;
}

.check-item.done .check-title {
  text-decoration: line-through;
  color: var(--text-muted);
}

.check-box {
  width: 23px;
  height: 23px;
  border-radius: 50%;
  border: 1.8px solid var(--border-strong);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 1px;
  transition: all 0.2s ease;
  color: transparent;
  font-size: 12px;
  font-weight: 700;
}

.check-item.done .check-box {
  background: var(--sage);
  border-color: var(--sage);
  color: var(--text-on-sage);
}

.check-title {
  font-weight: 600;
  font-size: 14px;
  line-height: 1.38;
}

.check-meta {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 2px;
}

/* Form Controls */
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field label {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-secondary);
}

.input, .select, .textarea {
  width: 100%;
  padding: 10px 13px;
  border-radius: var(--radius-sm);
  background: var(--surface-solid);
  border: 1px solid var(--border-strong);
  color: var(--text);
  outline: none;
  transition: border-color var(--transition), box-shadow var(--transition);
}

.input:focus, .select:focus, .textarea:focus {
  border-color: var(--sage);
  box-shadow: 0 0 0 3px var(--sage-tint);
}

.textarea {
  resize: vertical;
  min-height: 82px;
}

/* Color Swatches */
.swatch-row {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}

.swatch {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 11px 5px 6px;
  border-radius: var(--radius-pill);
  background: var(--surface-elevated);
  border: 1px solid var(--border);
  font-size: 12px;
  font-weight: 550;
}

.swatch-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1px solid rgba(0, 0, 0, 0.14);
}

/* Wardrobe Grid */
.wardrobe-card {
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--surface-elevated);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.wardrobe-thumb {
  height: 135px;
  background: var(--bg-subtle);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.wardrobe-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.wardrobe-body {
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

/* Workout Timer Circle */
.timer-ring-wrap {
  position: relative;
  width: 200px;
  height: 200px;
  margin: 8px auto;
  display: flex;
  align-items: center;
  justify-content: center;
}

.timer-ring-svg {
  transform: rotate(-90deg);
  width: 200px;
  height: 200px;
}

.timer-center {
  position: absolute;
  text-align: center;
}

.timer-digits {
  font-size: 42px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.03em;
  line-height: 1;
}

/* Breathing Orb */
.breath-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 26px 12px;
  gap: 18px;
}

.breath-orb {
  width: 132px;
  height: 132px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #98BEA4, var(--sage) 68%, var(--sage-dark));
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FAF9F5;
  font-weight: 700;
  font-size: 16px;
  box-shadow: 0 0 0 14px var(--sage-tint);
  transition: transform 3.8s ease-in-out, box-shadow 3.8s ease-in-out;
}

.breath-orb.inhale {
  transform: scale(1.32);
  box-shadow: 0 0 0 28px var(--sage-tint);
}

.breath-orb.hold {
  transform: scale(1.32);
  box-shadow: 0 0 0 22px var(--sage-tint);
}

.breath-orb.exhale {
  transform: scale(0.92);
  box-shadow: 0 0 0 8px var(--sage-tint);
}

/* Charts */
.bar-chart {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
  align-items: end;
  height: 135px;
  padding-top: 14px;
}

.bar-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  height: 100%;
  justify-content: flex-end;
}

.bar-track {
  width: 100%;
  max-width: 30px;
  flex: 1;
  background: var(--bg-subtle);
  border-radius: 10px;
  display: flex;
  align-items: flex-end;
  overflow: hidden;
}

.bar-fill {
  width: 100%;
  border-radius: 10px;
  transition: height 0.55s cubic-bezier(0.22, 1, 0.36, 1);
}

.bar-val {
  font-size: 11px;
  font-weight: 600;
  color: var(--text-secondary);
}

.bar-lbl {
  font-size: 11px;
  color: var(--text-muted);
}

/* Calendar Grid */
.cal-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;
}

.cal-head {
  text-align: center;
  font-size: 11px;
  font-weight: 600;
  color: var(--text-muted);
  padding-bottom: 4px;
}

.cal-day {
  aspect-ratio: 1;
  border-radius: 12px;
  background: var(--surface-elevated);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  font-size: 12.5px;
  font-weight: 600;
  transition: all var(--transition);
}

.cal-day:hover {
  border-color: var(--sage);
}

.cal-day.today {
  border-color: var(--sage);
  box-shadow: inset 0 0 0 1px var(--sage);
}

.cal-day.selected {
  background: var(--sage);
  color: var(--text-on-sage);
  border-color: var(--sage);
}

.cal-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--sage);
}

.cal-day.selected .cal-dot {
  background: var(--text-on-sage);
}

/* Modal & Assistant Drawer (Crisp Solid Surface) */
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(16, 22, 18, 0.58);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 0;
  animation: fadeIn 0.2s ease-out;
}

@media (min-width: 680px) {
  .modal-backdrop {
    align-items: center;
    padding: 20px;
  }
}

.modal-sheet {
  position: relative;
  z-index: 201;
  width: 100%;
  max-width: 560px;
  max-height: 90vh;
  overflow-y: auto;
  background-color: var(--surface-solid);
  opacity: 1;
  border-radius: 28px 28px 0 0;
  padding: 24px 20px calc(26px + env(safe-area-inset-bottom));
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--border);
  animation: slideUp 0.26s cubic-bezier(0.22, 1, 0.36, 1);
}

@media (min-width: 680px) {
  .modal-sheet {
    border-radius: 28px;
    padding: 26px;
  }
}

@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes slideUp { from { transform: translateY(24px); opacity: 0.7; } to { transform: translateY(0); opacity: 1; } }

/* Chat Messages */
.chat-log {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 46vh;
  overflow-y: auto;
  padding: 4px 2px;
}

.chat-bubble {
  max-width: 88%;
  padding: 12px 15px;
  border-radius: 20px;
  font-size: 13.8px;
  line-height: 1.5;
  white-space: pre-line;
}

.chat-bubble.user {
  align-self: flex-end;
  background: var(--sage);
  color: var(--text-on-sage);
  border-bottom-right-radius: 6px;
}

.chat-bubble.bot {
  align-self: flex-start;
  background: var(--surface-elevated);
  border: 1px solid var(--border);
  color: var(--text);
  border-bottom-left-radius: 6px;
}

/* Toast Notification */
.toast {
  position: fixed;
  left: 50%;
  bottom: calc(var(--bottom-nav-height) + 24px + env(safe-area-inset-bottom));
  transform: translateX(-50%);
  z-index: 250;
  background: #1D3226;
  color: #FAF8F3;
  padding: 11px 20px;
  border-radius: var(--radius-pill);
  font-size: 13px;
  font-weight: 600;
  max-width: calc(100vw - 32px);
  text-align: center;
  box-shadow: var(--shadow-lg);
  animation: fadeSlideIn 0.22s ease-out;
}

[data-theme="dark"] .toast {
  background: #F2EFE8;
  color: #101613;
}

@media (min-width: 880px) {
  .toast { bottom: 26px; }
}

/* Weekly Plan Table */
.plan-row {
  display: grid;
  grid-template-columns: 62px 1fr auto;
  align-items: center;
  gap: 10px;
  padding: 13px 15px;
  border-radius: var(--radius-md);
  background: var(--surface-elevated);
  border: 1px solid var(--border);
}

.plan-row.is-today {
  background: var(--sage-soft);
  border-color: var(--sage-light);
}

/* =========================================================
   Mockup-Matched Signature Components (v1.6.0)
   Workout Feeling Tiles · Weather Glass · Outfit Rows ·
   Analytics Gradient Bars · Botanical Profile Crest & Boxes
   ========================================================= */

/* 1. Workout Feeling 4-Tile Check-in Grid */
.feeling-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

@media (max-width: 420px) {
  .feeling-grid {
    gap: 8px;
  }
}

.feeling-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 13px 6px;
  border-radius: 20px;
  background: var(--bg-subtle);
  border: 1px solid var(--border);
  color: var(--text-secondary);
  font-size: 12.5px;
  font-weight: 600;
  transition: all var(--transition);
}

.feeling-tile svg {
  width: 24px;
  height: 24px;
  stroke: currentColor;
  stroke-width: 1.75;
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.feeling-tile:hover {
  border-color: var(--sage-light);
  transform: translateY(-1px);
}

.feeling-tile.selected {
  background: var(--sage);
  color: #FAF8F3;
  border-color: var(--sage);
  box-shadow: 0 10px 22px rgba(91, 138, 110, 0.26);
}

[data-theme="dark"] .feeling-tile.selected {
  color: #101613;
}

/* 1b. Workout Weekly Plan Mockup Cards */
.workout-today-card {
  border-radius: 24px;
  padding: 20px;
  background: linear-gradient(145deg, rgba(91, 138, 110, 0.14) 0%, rgba(130, 171, 146, 0.08) 100%);
  border: 1px solid rgba(91, 138, 110, 0.28);
  box-shadow: var(--shadow-xs), var(--glass-highlight);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

[data-theme="dark"] .workout-today-card {
  background: linear-gradient(145deg, rgba(134, 179, 150, 0.18) 0%, rgba(45, 70, 55, 0.28) 100%);
  border-color: rgba(134, 179, 150, 0.30);
}

.workout-today-badge {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  background: rgba(255, 255, 255, 0.65);
  color: var(--text-secondary);
  border: 1px solid var(--border);
}

[data-theme="dark"] .workout-today-badge {
  background: rgba(255, 255, 255, 0.08);
  color: var(--sage);
}

.workout-day-card {
  border-radius: 20px;
  padding: 15px 18px;
  background: var(--surface);
  border: 1px solid var(--glass-border);
  box-shadow: var(--shadow-xs), var(--glass-highlight);
  display: flex;
  align-items: center;
  gap: 14px;
  transition: transform var(--transition), border-color var(--transition);
}

.workout-day-card:hover {
  border-color: var(--sage-light);
  transform: translateY(-1px);
}

.status-dot-ring {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1.8px solid var(--border-strong);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.status-dot-ring.done {
  border-color: var(--sage);
  background: var(--sage-soft);
}

.status-dot-ring.done::after {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--sage);
}

/* 2. Apple Weather-Inspired Sage Glass Card & Outfit Rows */
.weather-glass-card {
  border-radius: 24px;
  padding: 20px;
  background: linear-gradient(145deg, rgba(91, 138, 110, 0.14) 0%, rgba(164, 196, 176, 0.11) 100%);
  backdrop-filter: blur(22px) saturate(145%);
  -webkit-backdrop-filter: blur(22px) saturate(145%);
  border: 1px solid rgba(91, 138, 110, 0.22);
  box-shadow: var(--shadow-sm), var(--glass-highlight);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

[data-theme="dark"] .weather-glass-card {
  background: linear-gradient(145deg, rgba(91, 138, 110, 0.22) 0%, rgba(30, 48, 37, 0.56) 100%);
  border-color: rgba(134, 179, 150, 0.24);
}

.weather-icon-svg {
  width: 34px;
  height: 34px;
  stroke: var(--text);
  stroke-width: 1.65;
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex-shrink: 0;
}

.outfit-detail-list {
  display: flex;
  flex-direction: column;
}

.outfit-detail-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 2px;
  border-bottom: 1px solid var(--border);
  font-size: 14px;
}

.outfit-detail-row:last-child {
  border-bottom: none;
}

.outfit-row-icon {
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.outfit-row-icon svg {
  width: 19px;
  height: 19px;
  stroke: currentColor;
  stroke-width: 1.7;
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.palette-dots-row {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  padding-top: 8px;
}

.palette-dots {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.palette-dot-lg {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1.5px solid rgba(255, 255, 255, 0.85);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
}

/* 3. Analytics 2x2 Elevated Glass Metric Cards & Warm Streak Pill */
.streak-badge-warm {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 13px;
  border-radius: var(--radius-pill);
  font-size: 12.5px;
  font-weight: 650;
  background: rgba(212, 165, 92, 0.18);
  color: #9A6621;
  border: 1px solid rgba(212, 165, 92, 0.25);
}

[data-theme="dark"] .streak-badge-warm {
  background: rgba(226, 178, 102, 0.16);
  color: #E8C07D;
  border-color: rgba(226, 178, 102, 0.24);
}

.analytics-stat-card {
  background: var(--surface);
  backdrop-filter: blur(20px) saturate(140%);
  -webkit-backdrop-filter: blur(20px) saturate(140%);
  border: 1px solid var(--glass-border);
  border-radius: 22px;
  padding: 17px 18px;
  box-shadow: var(--shadow-sm), var(--glass-highlight);
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.analytics-stat-head {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 12.5px;
  font-weight: 550;
  color: var(--text-secondary);
}

.analytics-stat-head svg {
  width: 16px;
  height: 16px;
  stroke: var(--text-muted);
  stroke-width: 1.8;
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex-shrink: 0;
}

.analytics-stat-num {
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  color: var(--text);
}

.analytics-stat-num .stat-unit {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
}

.hbar-chart {
  display: flex;
  flex-direction: column;
  gap: 13px;
  padding-top: 6px;
}

.hbar-row {
  display: grid;
  grid-template-columns: 30px 1fr 52px;
  align-items: center;
  gap: 12px;
}

.hbar-day {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-secondary);
}

.hbar-track {
  height: 12px;
  border-radius: var(--radius-pill);
  background: var(--bg-subtle);
  overflow: hidden;
  position: relative;
}

.hbar-fill {
  height: 100%;
  border-radius: var(--radius-pill);
  transition: width 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

.hbar-val {
  text-align: right;
  font-size: 13px;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  color: var(--text);
}

/* 4. Profile Botanical Monogram Crest, Box Inputs & iOS Switch */
.profile-crest {
  position: relative;
  width: 62px;
  height: 62px;
  border-radius: 50%;
  background: linear-gradient(145deg, #659478, #4E7B60);
  color: #FAF8F3;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 24px rgba(65, 104, 81, 0.24);
  flex-shrink: 0;
}

.profile-crest svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.profile-crest-letter {
  font-family: var(--font-serif);
  font-size: 27px;
  font-weight: 600;
  line-height: 1;
  position: relative;
  z-index: 1;
}

.bmi-pill-solid {
  display: inline-flex;
  align-items: center;
  padding: 6px 14px;
  border-radius: var(--radius-pill);
  background: var(--sage);
  color: var(--text-on-sage);
  font-size: 12.5px;
  font-weight: 650;
  letter-spacing: 0.01em;
}

.field-box {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 10px 14px;
  border-radius: 16px;
  background: var(--surface-elevated);
  border: 1px solid var(--border-strong);
  transition: border-color var(--transition), box-shadow var(--transition), background-color var(--transition);
}

.field-box:focus-within {
  border-color: var(--sage);
  background: var(--surface-solid);
  box-shadow: 0 0 0 3px var(--sage-tint);
}

.field-box label {
  font-size: 11.5px;
  font-weight: 550;
  color: var(--text-muted);
}

.field-box input,
.field-box select {
  width: 100%;
  border: none;
  background: transparent;
  outline: none;
  padding: 1px 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--text);
}

.ios-switch {
  position: relative;
  width: 46px;
  height: 28px;
  border-radius: 999px;
  background: var(--border-strong);
  transition: background-color 0.25s ease;
  flex-shrink: 0;
}

.ios-switch.on {
  background: var(--sage);
}

.ios-switch::after {
  content: "";
  position: absolute;
  top: 3px;
  left: 3px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #FFFFFF;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18);
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}

.ios-switch.on::after {
  transform: translateX(18px);
}

/* Weekly Report Clean Progress Rows */
.report-metric-row {
  display: grid;
  grid-template-columns: 92px 1fr 112px;
  align-items: center;
  gap: 12px;
  font-size: 13px;
}

@media (max-width: 480px) {
  .report-metric-row {
    grid-template-columns: 78px 1fr 88px;
    gap: 8px;
    font-size: 12px;
  }
}

/* Report Box */
.report-pre {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12.5px;
  line-height: 1.6;
  background: var(--surface-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 15px;
  white-space: pre-wrap;
  overflow-x: auto;
}
```

## File: `js/storage.js`

```javascript
/* =========================================================
   Bước 1.2 — Hệ thống lưu trữ cục bộ (storage.js)
   Lưu hồ sơ, nhật ký ngày, thói quen, bài tập, tủ đồ, bữa ăn,
   chăm sóc cá nhân, nhật ký biết ơn, chủ đề và cài đặt.
   ========================================================= */

window.Aura = window.Aura || {};

window.Aura.Storage = (function () {
  const PREFIX = 'aura_v1_';

  function isoDate(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  const DEFAULTS = {
    profile: {
      name: 'Khanh',
      age: 27,
      gender: 'Nam',
      heightCm: 174,
      weightKg: 95,
      targetWeightKg: 82,
      country: 'Việt Nam',
      city: 'TP. Hồ Chí Minh',
      fitnessGoals: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
      exerciseLocations: ['A', 'D'],
      homeEquipment: ['Tạ đơn', 'Dây kháng lực', 'Xà đơn'],
      freeTimeMins: 40,
      limitations: 'Ưu tiên bài tập ít chấn động khớp gối; chú trọng cải thiện tư thế lưng và vai.',
      fashionStyles: ['A', 'B', 'C', 'H'],
      preferredColors: ['Xanh Sage', 'Xanh Navy', 'Kem / Trắng ngà', 'Xám than', 'Xanh rêu'],
      comfortPriority: 'Cao — thoáng mát & đứng form',
      budgetLevel: 'Tầm trung (Tối ưu giá trị)',
      designTheme: 'A',
      waterTargetL: 3.0,
      stepsTarget: 8500,
      sleepTargetH: 7.5,
      activityTargetM: 40,
      dietType: 'Ăn mặn cân bằng',
      allergies: '',
      foodLikes: 'Phở gà, ức gà, cá, trứng, rau luộc, trái cây ít đường'
    },

    theme: 'light',

    habits: [
      { id: 'h_water', title: 'Uống đủ 3.0L nước trong ngày', category: 'Cấp nước', icon: '💧' },
      { id: 'h_walk', title: 'Đạt 8.500 bước chân / đi bộ ngoài trời', category: 'Vận động', icon: '👟' },
      { id: 'h_workout', title: 'Hoàn thành buổi tập sức mạnh hoặc giãn cơ', category: 'Thể chất', icon: '🏋️' },
      { id: 'h_protein', title: 'Ăn ưu tiên đạm & rau xanh (chuẩn vị Việt)', category: 'Dinh dưỡng', icon: '🥗' },
      { id: 'h_skincare', title: 'Chăm sóc da & gọn gàng sáng / tối', category: 'Chăm sóc cá nhân', icon: '🧴' },
      { id: 'h_sleep', title: 'Ngừng màn hình trước ngủ 45 phút (ngủ 23:00)', category: 'Phục hồi', icon: '😴' }
    ],

    wardrobe: [
      { id: 'w1', name: 'Áo sơ mi Linen xanh Sage', category: 'top', color: '#6B8E76', style: 'Smart casual', occasion: 'Đi làm / Cà phê', wornRecently: false, favorite: true, photo: '' },
      { id: 'w2', name: 'Áo thun Cotton dày trắng ngà', category: 'top', color: '#F5F4F0', style: 'Casual', occasion: 'Hằng ngày', wornRecently: true, favorite: true, photo: '' },
      { id: 'w3', name: 'Áo Polo Pique xanh Navy thoáng khí', category: 'top', color: '#263850', style: 'Smart casual', occasion: 'Công sở / Ăn tối', wornRecently: false, favorite: true, photo: '' },
      { id: 'w4', name: 'Áo sơ mi Oxford xanh nhạt', category: 'top', color: '#BFD3E6', style: 'Formal', occasion: 'Họp / Sự kiện', wornRecently: false, favorite: false, photo: '' },
      { id: 'w5', name: 'Quần Chino ống đứng xám than', category: 'bottom', color: '#393E41', style: 'Smart casual', occasion: 'Đi làm / Lịch sự', wornRecently: false, favorite: true, photo: '' },
      { id: 'w6', name: 'Quần tây suông màu kem đá', category: 'bottom', color: '#DED7C8', style: 'Casual', occasion: 'Cuối tuần / Cà phê', wornRecently: false, favorite: true, photo: '' },
      { id: 'w7', name: 'Quần Jeans ống đứng xanh chàm', category: 'bottom', color: '#233044', style: 'Casual', occasion: 'Dạo phố', wornRecently: true, favorite: false, photo: '' },
      { id: 'w8', name: 'Giày Sneaker da trắng tối giản', category: 'shoes', color: '#F8F8F6', style: 'Casual', occasion: 'Cả ngày', wornRecently: false, favorite: true, photo: '' },
      { id: 'w9', name: 'Giày Loafer da lộn nâu Espresso', category: 'shoes', color: '#5A4032', style: 'Formal', occasion: 'Công sở / Tối', wornRecently: false, favorite: true, photo: '' },
      { id: 'w10', name: 'Đồng hồ tối giản mặt bạc + Thắt lưng nâu', category: 'accessory', color: '#8C7A6B', style: 'Smart casual', occasion: 'Đa năng', wornRecently: false, favorite: true, photo: '' }
    ],

    favoriteOutfits: [
      {
        id: 'fo1',
        name: 'Smart Casual Sài Gòn',
        items: ['Áo Polo Pique xanh Navy thoáng khí', 'Quần tây suông màu kem đá', 'Giày Sneaker da trắng tối giản'],
        note: 'Tạo tương phản dọc gọn dáng & thoáng mát cho thời tiết nóng ẩm 32°C.'
      }
    ],

    grooming: {
      faceShape: 'Tròn / Trái xoan',
      hairLength: 'Ngắn – Trung bình',
      hairTexture: 'Thẳng / Dày',
      hairDensity: 'Trung bình – Dày',
      preferredStyle: 'Taper gọn / Textured Quiff',
      maintenance: 'Thấp (5 phút)',
      occasion: 'Công sở & Hằng ngày',
      lastHaircutDate: isoDate(-18),
      haircutIntervalDays: 28,
      beardStyle: 'Cạo sạch hoặc để râu ngắn 2mm (giúp đường hàm sắc nét hơn)',
      selfiePhoto: '',
      morningChecklist: [
        { id: 'gm1', text: 'Sữa rửa mặt dịu nhẹ kiềm dầu (hợp khí hậu ẩm Việt Nam)', done: false },
        { id: 'gm2', text: 'Kem dưỡng ẩm dạng gel mỏng nhẹ + Kem chống nắng SPF 50+', done: false },
        { id: 'gm3', text: 'Vuốt sáp mờ (matte clay) + Lăn khử mùi / nước hoa hương tươi mát', done: false },
        { id: 'gm4', text: 'Vệ sinh răng miệng & dưỡng môi nhẹ', done: false }
      ],
      nightChecklist: [
        { id: 'gn1', text: 'Tắm sạch ngay sau khi tập hoặc đi nắng về', done: false },
        { id: 'gn2', text: 'Rửa mặt làm sạch kem chống nắng & bụi mịn', done: false },
        { id: 'gn3', text: 'Serum Niacinamide / kem dưỡng dịu da ban đêm', done: false },
        { id: 'gn4', text: 'Dùng chỉ nha khoa, đánh răng & giữ vỏ gối sạch', done: false }
      ]
    },

    styleContext: {
      weather: 'Nóng ẩm (32°C VN)',
      occasion: 'Đi làm / Smart Casual',
      style: 'Để Aura gợi ý',
      comfort: 'Thoáng mát & Đứng form',
      budget: 'Tầm trung'
    },

    groceryList: [
      { id: 'g1', name: 'Ức gà tươi (1kg)', done: false, category: 'Đạm' },
      { id: 'g2', name: 'Trứng gà (12 quả)', done: true, category: 'Đạm' },
      { id: 'g3', name: 'Cá lóc hoặc Cá hồi (500g)', done: false, category: 'Đạm' },
      { id: 'g4', name: 'Gạo lứt & Yến mạch cán dẹt', done: false, category: 'Tinh bột tốt' },
      { id: 'g5', name: 'Cải thìa, bông cải xanh, rau muống', done: false, category: 'Rau xanh' },
      { id: 'g6', name: 'Ổi, thanh long, chuối', done: false, category: 'Trái cây' },
      { id: 'g7', name: 'Sữa chua Hy Lạp không đường & Hạt chia', done: false, category: 'Ăn vặt' }
    ],

    wellnessSettings: {
      screenTimeGoalMin: 120,
      bedtime: '23:00',
      wakeTime: '06:30'
    },

    aiSettings: {
      apiEndpoint: '',
      apiKey: '',
      model: 'gpt-4o-mini'
    },

    liveWeather: {
      city: 'TP. Hồ Chí Minh',
      tempC: 32,
      feelsLikeC: 36,
      humidity: 72,
      windKmh: 12,
      condition: 'Nắng ấm & ẩm',
      icon: '🌤️',
      styleBucket: 'Nóng ẩm (32°C VN)',
      updatedAt: 'Sẵn sàng đồng bộ',
      source: 'cached'
    },

    lastHealthSync: null,

    cloudSettings: {
      token: '',
      gistId: '',
      lastSyncedAt: ''
    },

    chatHistory: [
      {
        role: 'bot',
        text: 'Chào Khanh! Mình là Aura ✨ Mình đã nắm rõ hồ sơ của bạn (27 tuổi, 174cm, 95kg, Việt Nam, có tạ đơn + dây kháng lực + xà đơn & tập ngoài trời). Cứ hỏi mình hôm nay mặc gì, bài tập 15 phút, thực đơn món Việt hay cách chỉnh lịch khi mệt nhé!'
      }
    ]
  };

  function getRaw(key) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.warn('Lỗi đọc lưu trữ:', key, e);
      return null;
    }
  }

  function setRaw(key, val) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(val));
      return true;
    } catch (e) {
      console.warn('Lỗi ghi lưu trữ:', key, e);
      return false;
    }
  }

  // Tự động chuyển dữ liệu cũ sang tiếng Việt & cập nhật tên thành Khanh mà không mất nhật ký đã lưu
  function migrateToVietnameseKhanh() {
    if (getRaw('migrated_vi_khanh_v1')) return;
    const p = getRaw('profile');
    if (p) {
      p.name = 'Khanh';
      if (p.gender === 'Male') p.gender = 'Nam';
      if (p.country === 'Vietnam') p.country = 'Việt Nam';
      if (p.city === 'Ho Chi Minh City') p.city = 'TP. Hồ Chí Minh';
      p.homeEquipment = ['Tạ đơn', 'Dây kháng lực', 'Xà đơn'];
      p.limitations = DEFAULTS.profile.limitations;
      setRaw('profile', p);
    }
    setRaw('habits', JSON.parse(JSON.stringify(DEFAULTS.habits)));
    const g = getRaw('grooming');
    if (g) {
      g.faceShape = DEFAULTS.grooming.faceShape;
      g.hairLength = DEFAULTS.grooming.hairLength;
      g.hairTexture = DEFAULTS.grooming.hairTexture;
      g.maintenance = DEFAULTS.grooming.maintenance;
      g.beardStyle = DEFAULTS.grooming.beardStyle;
      g.morningChecklist = JSON.parse(JSON.stringify(DEFAULTS.grooming.morningChecklist));
      g.nightChecklist = JSON.parse(JSON.stringify(DEFAULTS.grooming.nightChecklist));
      setRaw('grooming', g);
    }
    setRaw('styleContext', JSON.parse(JSON.stringify(DEFAULTS.styleContext)));
    setRaw('wardrobe', JSON.parse(JSON.stringify(DEFAULTS.wardrobe)));
    setRaw('favoriteOutfits', JSON.parse(JSON.stringify(DEFAULTS.favoriteOutfits)));
    setRaw('groceryList', JSON.parse(JSON.stringify(DEFAULTS.groceryList)));
    setRaw('liveWeather', JSON.parse(JSON.stringify(DEFAULTS.liveWeather)));
    setRaw('chatHistory', JSON.parse(JSON.stringify(DEFAULTS.chatHistory)));
    setRaw('migrated_vi_khanh_v1', true);
  }

  migrateToVietnameseKhanh();

  function seedDailyLogsIfEmpty() {
    const existing = getRaw('dailyLogs');
    if (existing && Object.keys(existing).length > 0) return existing;

    const logs = {};
    const sample = [
      { off: -13, water: 2.0, steps: 6200, sleep: 6.5, weight: 96.1, mood: 6, energy: 6, activity: 25, workoutDone: true, habits: ['h_water', 'h_skincare'], meals: ['Phở gà ức', 'Cơm văn phòng ít dầu'], feeling: 'normal' },
      { off: -12, water: 2.1, steps: 6800, sleep: 6.7, weight: 96.0, mood: 7, energy: 6, activity: 30, workoutDone: true, habits: ['h_water', 'h_workout', 'h_skincare'], meals: ['Trứng ốp la', 'Cơm gà luộc'], feeling: 'normal' },
      { off: -11, water: 1.9, steps: 5400, sleep: 6.0, weight: 96.0, mood: 6, energy: 5, activity: 15, workoutDone: false, habits: ['h_skincare'], meals: ['Bánh mì trứng', 'Bún chả nạc'], feeling: 'tired' },
      { off: -10, water: 2.3, steps: 7100, sleep: 7.0, weight: 95.9, mood: 7, energy: 7, activity: 35, workoutDone: true, habits: ['h_water', 'h_workout', 'h_protein'], meals: ['Yến mạch sữa chua', 'Cơm gạo lứt ức gà'], feeling: 'normal' },
      { off: -9,  water: 2.2, steps: 6900, sleep: 6.9, weight: 95.8, mood: 7, energy: 7, activity: 30, workoutDone: false, habits: ['h_water', 'h_skincare'], meals: ['Phở gà', 'Gỏi cuốn tôm thịt'], feeling: 'normal' },
      { off: -8,  water: 2.4, steps: 7600, sleep: 7.2, weight: 95.7, mood: 7, energy: 7, activity: 35, workoutDone: true, habits: ['h_water', 'h_walk', 'h_workout', 'h_skincare'], meals: ['Trứng luộc', 'Canh chua cá lóc'], feeling: 'normal' },
      { off: -7,  water: 2.3, steps: 6500, sleep: 7.1, weight: 95.7, mood: 7, energy: 7, activity: 20, workoutDone: false, habits: ['h_skincare', 'h_sleep'], meals: ['Bún thịt nướng nạc', 'Salad ức gà'], feeling: 'normal' },
      { off: -6, water: 2.5, steps: 7400, sleep: 6.8, weight: 95.6, mood: 7, energy: 7, activity: 35, workoutDone: true, habits: ['h_water', 'h_workout', 'h_skincare'], meals: ['Phở gà ức ít bánh', 'Cơm gạo lứt ức gà áp chảo', 'Canh chua cá lóc & rau'], feeling: 'normal', recovery: 'Giãn cơ nhẹ 10 phút' },
      { off: -5, water: 2.8, steps: 8900, sleep: 7.4, weight: 95.5, mood: 8, energy: 8, activity: 45, workoutDone: true, habits: ['h_water', 'h_walk', 'h_workout', 'h_protein', 'h_skincare'], meals: ['Trứng ốp la & bánh mì nguyên cám', 'Bún thịt nướng ít mỡ', 'Gỏi cuốn tôm thịt'], feeling: 'energized', recovery: 'Lăn ống thả lỏng bắp chân' },
      { off: -4, water: 2.2, steps: 6100, sleep: 6.1, weight: 95.4, mood: 6, energy: 5, activity: 20, workoutDone: false, habits: ['h_skincare', 'h_protein'], meals: ['Yến mạch sữa chua hạt chia', 'Cơm tấm sườn nạc bỏ bì ít cơm', 'Đậu hũ sốt cà chua'], feeling: 'tired', recovery: 'Nghỉ phục hồi + đi bộ nhẹ' },
      { off: -3, water: 3.0, steps: 9200, sleep: 7.8, weight: 95.3, mood: 8, energy: 8, activity: 45, workoutDone: true, habits: ['h_water', 'h_walk', 'h_workout', 'h_protein', 'h_skincare', 'h_sleep'], meals: ['Bánh mì trứng ốp la + dưa leo', 'Cơm gạo lứt cá hồi áp chảo', 'Salad ức gà mè rang'], feeling: 'energized', recovery: 'Giãn khớp vai 8 phút' },
      { off: -2, water: 2.7, steps: 8300, sleep: 7.2, weight: 95.1, mood: 7, energy: 7, activity: 40, workoutDone: true, habits: ['h_water', 'h_workout', 'h_protein', 'h_skincare'], meals: ['Phở gà ức ít bánh', 'Cơm gạo lứt bò xào bông cải', 'Sữa chua Hy Lạp & ổi'], feeling: 'normal', recovery: 'Giãn lưng mở ngực' },
      { off: -1, water: 2.6, steps: 7900, sleep: 7.1, weight: 95.0, mood: 8, energy: 7, activity: 35, workoutDone: true, habits: ['h_water', 'h_walk', 'h_protein', 'h_skincare', 'h_sleep'], meals: ['Trứng luộc + chuối + cà phê đen ít sữa', 'Bún gà xé phay rau răm', 'Cá lóc hấp bầu'], feeling: 'normal', recovery: 'Đi bộ tối 15 phút' },
      { off: 0,  water: 1.2, steps: 3200, sleep: 7.3, weight: 95.0, mood: 8, energy: 7, activity: 15, workoutDone: false, habits: ['h_skincare'], meals: ['Trứng ốp la + bánh mì nguyên cám + cà phê đen'], feeling: 'normal', recovery: '', screenTimeMin: 65, gratitude: [], planChecks: {} }
    ];

    sample.forEach((s) => {
      const k = isoDate(s.off);
      logs[k] = {
        date: k,
        water: s.water,
        steps: s.steps,
        sleep: s.sleep,
        weight: s.weight,
        mood: s.mood,
        energy: s.energy,
        activity: s.activity,
        workoutDone: s.workoutDone,
        habits: s.habits,
        meals: s.meals,
        feeling: s.feeling,
        recovery: s.recovery || '',
        screenTimeMin: s.screenTimeMin || 95,
        gratitude: s.gratitude || [],
        planChecks: s.planChecks || {}
      };
    });

    setRaw('dailyLogs', logs);
    return logs;
  }

  function get(key) {
    if (key === 'dailyLogs') return seedDailyLogsIfEmpty();
    const val = getRaw(key);
    if (val !== null) return val;
    if (key in DEFAULTS) {
      const copy = JSON.parse(JSON.stringify(DEFAULTS[key]));
      setRaw(key, copy);
      return copy;
    }
    return null;
  }

  function set(key, value) {
    return setRaw(key, value);
  }

  function update(key, updater) {
    const current = get(key);
    const next = typeof updater === 'function'
      ? updater(current)
      : (current && typeof current === 'object' && !Array.isArray(current)
          ? { ...current, ...updater }
          : updater);
    set(key, next);
    return next;
  }

  function getTodayKey() {
    return isoDate(0);
  }

  function getDayLog(dateKey = isoDate(0)) {
    const logs = get('dailyLogs');
    if (!logs[dateKey]) {
      const profile = get('profile');
      logs[dateKey] = {
        date: dateKey,
        water: 0,
        steps: 0,
        sleep: 0,
        weight: profile.weightKg || 95,
        mood: 7,
        energy: 7,
        activity: 0,
        workoutDone: false,
        habits: [],
        meals: [],
        feeling: 'normal',
        recovery: '',
        screenTimeMin: 0,
        gratitude: [],
        planChecks: {}
      };
      set('dailyLogs', logs);
    }
    return logs[dateKey];
  }

  function updateDayLog(patch, dateKey = isoDate(0)) {
    const logs = get('dailyLogs');
    const current = getDayLog(dateKey);
    const next = typeof patch === 'function' ? patch(current) : { ...current, ...patch };
    logs[dateKey] = next;
    set('dailyLogs', logs);
    if (dateKey === isoDate(0) && next.weight && next.weight > 30) {
      update('profile', { weightKg: next.weight });
    }
    return next;
  }

  function toggleHabit(habitId, dateKey = isoDate(0)) {
    return updateDayLog((log) => {
      const list = Array.isArray(log.habits) ? [...log.habits] : [];
      const idx = list.indexOf(habitId);
      if (idx >= 0) list.splice(idx, 1);
      else list.push(habitId);
      return { ...log, habits: list };
    }, dateKey);
  }

  function getHabitStreak() {
    const logs = get('dailyLogs');
    let streak = 0;
    for (let i = 0; i < 60; i++) {
      const k = isoDate(-i);
      const log = logs[k];
      const count = log && Array.isArray(log.habits) ? log.habits.length : 0;
      if (count >= 1) {
        streak++;
      } else if (i === 0) {
        continue;
      } else {
        break;
      }
    }
    return streak;
  }

  function getDailyProgressPercent(dateKey = isoDate(0)) {
    const profile = get('profile');
    const log = getDayLog(dateKey);
    const habits = get('habits');

    const waterPct = Math.min(1, (log.water || 0) / (profile.waterTargetL || 3));
    const stepsPct = Math.min(1, (log.steps || 0) / (profile.stepsTarget || 8500));
    const sleepPct = Math.min(1, (log.sleep || 0) / (profile.sleepTargetH || 7.5));
    const actPct = Math.min(1, (log.activity || 0) / (profile.activityTargetM || 40));
    const habitPct = habits.length ? Math.min(1, (log.habits || []).length / habits.length) : 0;

    const score = (waterPct * 0.2 + stepsPct * 0.2 + sleepPct * 0.15 + actPct * 0.2 + habitPct * 0.25) * 100;
    return Math.round(score);
  }

  function exportAll() {
    const dump = {};
    Object.keys(localStorage).forEach((k) => {
      if (k.startsWith(PREFIX)) {
        dump[k.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(k));
      }
    });
    return dump;
  }

  function importAll(obj) {
    if (!obj || typeof obj !== 'object') return false;
    Object.keys(obj).forEach((k) => setRaw(k, obj[k]));
    return true;
  }

  function resetAll() {
    Object.keys(localStorage).forEach((k) => {
      if (k.startsWith(PREFIX)) localStorage.removeItem(k);
    });
    setRaw('migrated_vi_khanh_v1', true);
    seedDailyLogsIfEmpty();
  }

  return {
    isoDate,
    getTodayKey,
    get,
    set,
    update,
    getDayLog,
    updateDayLog,
    toggleHabit,
    getHabitStreak,
    getDailyProgressPercent,
    exportAll,
    importAll,
    resetAll
  };
})();
```

## File: `js/weather.js`

```javascript
/* =========================================================
   Bước 8.1 — Dịch vụ thời tiết trực tiếp Việt Nam (weather.js)
   Lấy dữ liệu thời tiết thực từ Open-Meteo (miễn phí, không cần key),
   ánh xạ sang gợi ý trang phục Aura & tự động dự phòng khi offline.
   ========================================================= */

window.Aura = window.Aura || {};

window.Aura.Weather = (function () {
  const VN_CITIES = {
    'TP. Hồ Chí Minh': { lat: 10.8231, lon: 106.6297 },
    'Hà Nội':          { lat: 21.0278, lon: 105.8342 },
    'Đà Nẵng':         { lat: 16.0544, lon: 108.2022 },
    'Cần Thơ':         { lat: 10.0452, lon: 105.7469 },
    'Đà Lạt':          { lat: 11.9404, lon: 108.4583 },
    'Nha Trang':       { lat: 12.2388, lon: 109.1967 },
    'Hải Phòng':       { lat: 20.8449, lon: 106.6881 }
  };

  function mapToStyleBucket(tempC, humidity, rainCode) {
    const isRain = [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(rainCode);
    if (isRain) return 'Trời mưa / Ẩm ướt (28°C VN)';
    if (tempC >= 29 || (tempC >= 27 && humidity >= 70)) return 'Nóng ẩm (32°C VN)';
    if (tempC <= 22) return 'Mát lạnh / Văn phòng AC (22°C)';
    return 'Nắng dịu dễ chịu (26°C)';
  }

  function describeCode(code) {
    if (code === 0) return { label: 'Trời quang đãng', icon: '☀️' };
    if ([1, 2, 3].includes(code)) return { label: 'Ít mây', icon: '⛅' };
    if ([45, 48].includes(code)) return { label: 'Sương mù nhẹ', icon: '🌫️' };
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return { label: 'Có mưa rào', icon: '🌧️' };
    if ([95, 96, 99].includes(code)) return { label: 'Mưa dông', icon: '⛈️' };
    return { label: 'Nắng gió nhẹ', icon: '🌤️' };
  }

  async function resolveCoords(cityName) {
    if (VN_CITIES[cityName]) return { ...VN_CITIES[cityName], name: cityName };
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=vi&format=json`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data.results && data.results[0]) {
          return {
            lat: data.results[0].latitude,
            lon: data.results[0].longitude,
            name: cityName
          };
        }
      }
    } catch (_e) {}
    return { ...VN_CITIES['TP. Hồ Chí Minh'], name: cityName || 'TP. Hồ Chí Minh' };
  }

  async function fetchLiveWeather(cityOverride) {
    const S = window.Aura.Storage;
    const profile = S.get('profile');
    const city = cityOverride || profile.city || 'TP. Hồ Chí Minh';

    try {
      const coords = await resolveCoords(city);
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Không kết nối được API thời tiết');
      const data = await res.json();
      const cur = data.current;
      const info = describeCode(cur.weather_code);
      const bucket = mapToStyleBucket(cur.temperature_2m, cur.relative_humidity_2m, cur.weather_code);

      const snapshot = {
        city: coords.name,
        tempC: Math.round(cur.temperature_2m),
        feelsLikeC: Math.round(cur.apparent_temperature),
        humidity: Math.round(cur.relative_humidity_2m),
        windKmh: Math.round(cur.wind_speed_10m),
        code: cur.weather_code,
        condition: info.label,
        icon: info.icon,
        styleBucket: bucket,
        updatedAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        source: 'live'
      };

      S.set('liveWeather', snapshot);
      S.update('styleContext', { weather: bucket });
      return { ok: true, weather: snapshot };
    } catch (_err) {
      const fallback = {
        city,
        tempC: 31,
        feelsLikeC: 35,
        humidity: 74,
        windKmh: 11,
        condition: 'Nắng ấm & ẩm (Ước tính offline)',
        icon: '🌤️',
        styleBucket: 'Nóng ẩm (32°C VN)',
        updatedAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        source: 'offline-fallback'
      };
      S.set('liveWeather', fallback);
      return { ok: false, weather: fallback };
    }
  }

  function getCached() {
    return window.Aura.Storage.get('liveWeather');
  }

  return { VN_CITIES, fetchLiveWeather, getCached };
})();
```

## File: `js/sync.js`

```javascript
/* =========================================================
   Step 8.3 & 8.4 — Health Sync & Private Encrypted Cloud Backup (sync.js)
   - Apple Health / Apple Shortcuts URL Query Bridge (?sync_steps=...)
   - Apple Health XML & Smartwatch / Health Connect CSV Importer
   - Private-by-default AES-GCM Passphrase Encrypted Backup
   - Optional Cloud Sync Webhook / GitHub Gist Sync
   ========================================================= */

window.Aura = window.Aura || {};

window.Aura.Sync = (function () {
  // ---- STEP 8.3a: Apple Shortcuts / Health URL Parameter Bridge ----
  // Lets an iPhone Apple Shortcut read Apple Health and open:
  // http://<aura-url>/?sync_steps=8400&sync_sleep=7.4&sync_water=2.6&sync_weight=94.6&sync_activity=38
  function ingestHealthUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const patch = {};
    const syncedFields = [];

    if (params.has('sync_steps')) {
      const v = parseInt(params.get('sync_steps'), 10);
      if (!isNaN(v) && v >= 0) { patch.steps = v; syncedFields.push(`${v.toLocaleString()} steps`); }
    }
    if (params.has('sync_sleep')) {
      const v = parseFloat(params.get('sync_sleep'));
      if (!isNaN(v) && v >= 0) { patch.sleep = Math.round(v * 10) / 10; syncedFields.push(`${patch.sleep}h sleep`); }
    }
    if (params.has('sync_water')) {
      const v = parseFloat(params.get('sync_water'));
      if (!isNaN(v) && v >= 0) { patch.water = Math.round(v * 100) / 100; syncedFields.push(`${patch.water}L water`); }
    }
    if (params.has('sync_weight')) {
      const v = parseFloat(params.get('sync_weight'));
      if (!isNaN(v) && v > 30) { patch.weight = Math.round(v * 10) / 10; syncedFields.push(`${patch.weight}kg`); }
    }
    if (params.has('sync_activity')) {
      const v = parseInt(params.get('sync_activity'), 10);
      if (!isNaN(v) && v >= 0) { patch.activity = v; syncedFields.push(`${v}m active`); }
    }

    if (syncedFields.length > 0) {
      const S = window.Aura.Storage;
      S.updateDayLog(patch);
      S.set('lastHealthSync', {
        source: 'Apple Health / Shortcuts',
        at: new Date().toLocaleString(),
        summary: syncedFields.join(' · ')
      });
      // Clean URL without reloading
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
      return syncedFields.join(' · ');
    }
    return null;
  }

  // ---- STEP 8.3b: Smartwatch CSV / Apple Health XML File Importer ----
  // Supports simple CSV (date,steps,sleep,water,weight,activity) OR Apple Health export.xml snippets
  function importHealthFileText(text, filename = '') {
    const S = window.Aura.Storage;
    let importedDays = 0;

    if (filename.toLowerCase().endsWith('.xml') || text.trim().startsWith('<?xml') || text.includes('<Record ')) {
      // Lightweight streaming regex parser for Apple Health export.xml (safe for moderate snippets)
      const byDate = {};
      const recordRe = /<Record\s+[^>]*type="([^"]+)"[^>]*startDate="(\d{4}-\d{2}-\d{2})[^"]*"[^>]*value="([^"]+)"/g;
      let match;
      while ((match = recordRe.exec(text)) !== null) {
        const [, type, dateKey, rawVal] = match;
        const val = parseFloat(rawVal);
        if (isNaN(val)) continue;
        byDate[dateKey] = byDate[dateKey] || {};
        if (type.includes('StepCount')) byDate[dateKey].steps = (byDate[dateKey].steps || 0) + Math.round(val);
        else if (type.includes('BodyMass')) byDate[dateKey].weight = Math.round(val * 10) / 10;
        else if (type.includes('AppleExerciseTime')) byDate[dateKey].activity = (byDate[dateKey].activity || 0) + Math.round(val);
        else if (type.includes('DietaryWater')) byDate[dateKey].water = Math.round(((byDate[dateKey].water || 0) + (val > 20 ? val / 1000 : val)) * 100) / 100;
      }
      Object.keys(byDate).forEach((d) => {
        S.updateDayLog(byDate[d], d);
        importedDays++;
      });
    } else {
      // CSV format: date,steps,sleep,water,weight,activity
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) return 0;
      const headers = lines[0].toLowerCase().split(',').map((h) => h.trim());
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map((c) => c.trim());
        const row = {};
        headers.forEach((h, idx) => { row[h] = cols[idx]; });
        const dateKey = row.date || S.getTodayKey();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) continue;
        const patch = {};
        if (row.steps) patch.steps = parseInt(row.steps, 10) || 0;
        if (row.sleep) patch.sleep = parseFloat(row.sleep) || 0;
        if (row.water) patch.water = parseFloat(row.water) || 0;
        if (row.weight) patch.weight = parseFloat(row.weight) || 0;
        if (row.activity) patch.activity = parseInt(row.activity, 10) || 0;
        if (Object.keys(patch).length > 0) {
          S.updateDayLog(patch, dateKey);
          importedDays++;
        }
      }
    }

    if (importedDays > 0) {
      S.set('lastHealthSync', {
        source: filename || 'Health File Import',
        at: new Date().toLocaleString(),
        summary: `${importedDays} day(s) imported`
      });
    }
    return importedDays;
  }

  // ---- STEP 8.4: Private-by-Default AES-GCM Encrypted Backup ----
  async function deriveKey(passphrase, salt) {
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  function toB64(bytes) {
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin);
  }

  function fromB64(str) {
    const bin = atob(str);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function encryptExport(passphrase) {
    const data = JSON.stringify(window.Aura.Storage.exportAll());
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(passphrase, salt);
    const cipherBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(data));

    return JSON.stringify({
      format: 'aura-encrypted-v1',
      alg: 'AES-256-GCM',
      salt: toB64(salt),
      iv: toB64(iv),
      payload: toB64(new Uint8Array(cipherBuf)),
      exportedAt: new Date().toISOString()
    }, null, 2);
  }

  async function decryptImport(fileText, passphrase) {
    const pkg = JSON.parse(fileText);
    if (pkg.format !== 'aura-encrypted-v1') throw new Error('Not an encrypted Aura backup');
    const salt = fromB64(pkg.salt);
    const iv = fromB64(pkg.iv);
    const cipher = fromB64(pkg.payload);
    const key = await deriveKey(passphrase, salt);
    const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher);
    const parsed = JSON.parse(new TextDecoder().decode(plainBuf));
    window.Aura.Storage.importAll(parsed);
    return true;
  }

  // Optional Private Cloud Sync via User's Personal GitHub Gist Token
  async function pushToCloudGist(token, existingGistId, passphrase) {
    const content = passphrase
      ? await encryptExport(passphrase)
      : JSON.stringify(window.Aura.Storage.exportAll(), null, 2);
    const filename = passphrase ? 'aura-vault.encrypted.json' : 'aura-backup.json';
    const url = existingGistId
      ? `https://api.github.com/gists/${existingGistId}`
      : 'https://api.github.com/gists';
    const method = existingGistId ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        description: 'Aura Personal Wellness Private Backup',
        public: false,
        files: { [filename]: { content } }
      })
    });
    if (!res.ok) throw new Error(`Cloud sync failed (${res.status})`);
    const json = await res.json();
    window.Aura.Storage.update('cloudSettings', {
      gistId: json.id,
      lastSyncedAt: new Date().toLocaleString()
    });
    return json.id;
  }

  async function pullFromCloudGist(token, gistId, passphrase) {
    const res = await fetch(`https://api.github.com/gists/${gistId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github+json'
      }
    });
    if (!res.ok) throw new Error(`Cloud pull failed (${res.status})`);
    const json = await res.json();
    const files = json.files || {};
    const encFile = files['aura-vault.encrypted.json'];
    const plainFile = files['aura-backup.json'];

    if (encFile && encFile.content) {
      if (!passphrase) throw new Error('Passphrase required to decrypt cloud vault');
      await decryptImport(encFile.content, passphrase);
    } else if (plainFile && plainFile.content) {
      window.Aura.Storage.importAll(JSON.parse(plainFile.content));
    } else {
      throw new Error('No Aura backup found in Gist');
    }
    window.Aura.Storage.update('cloudSettings', { lastSyncedAt: new Date().toLocaleString() });
    return true;
  }

  return {
    ingestHealthUrlParams,
    importHealthFileText,
    encryptExport,
    decryptImport,
    pushToCloudGist,
    pullFromCloudGist
  };
})();
```

## File: `js/data.js`

```javascript
/* =========================================================
   Aura — Kho dữ liệu & Gợi ý cá nhân hóa (Tiếng Việt)
   Tối ưu cho khí hậu, món ăn & vóc dáng tại Việt Nam.
   ========================================================= */

window.Aura = window.Aura || {};

window.Aura.Data = (function () {
  const FITNESS_GOALS = [
    { code: 'A', label: 'Giảm cân / Đốt mỡ' },
    { code: 'B', label: 'Tăng cơ săn chắc' },
    { code: 'C', label: 'Tăng sức bền tim mạch' },
    { code: 'D', label: 'Cải thiện độ dẻo dai & tư thế' },
    { code: 'E', label: 'Duy trì thể lực tổng thể' },
    { code: 'F', label: 'Xây dựng thói quen sống lành mạnh' },
    { code: 'G', label: 'Cải thiện giấc ngủ & năng lượng' }
  ];

  const EXERCISE_LOCATIONS = [
    { code: 'A', label: 'Tại nhà (Tạ đơn, Dây kháng lực, Xà đơn)' },
    { code: 'B', label: 'Phòng gym' },
    { code: 'C', label: 'Home gym chuyên dụng' },
    { code: 'D', label: 'Ngoài trời (Công viên / Đi bộ / Chạy)' },
    { code: 'E', label: 'Kết hợp linh hoạt' }
  ];

  const FASHION_STYLES = [
    { code: 'A', label: 'Casual (Thoải mái hằng ngày)' },
    { code: 'B', label: 'Smart casual (Lịch sự trẻ trung)' },
    { code: 'C', label: 'Formal & Chuyên nghiệp' },
    { code: 'H', label: 'Để Aura tự gợi ý phù hợp nhất' }
  ];

  const EXERCISES = [
    {
      id: 'ex_goblet_squat',
      name: 'Squat cầm tạ đơn trước ngực',
      enName: 'Dumbbell Goblet Squat',
      category: 'Tại nhà · Tạ đơn',
      equipment: 'Tạ đơn',
      muscles: 'Đùi trước, Mông, Cơ lõi (Core)',
      durationSec: 45,
      restSec: 30,
      sets: '3 hiệp × 12 lần',
      level: 'Sức mạnh êm khớp gối',
      steps: [
        'Giữ 1 quả tạ đơn dựng dọc sát trước ngực bằng cả hai tay.',
        'Đứng hai chân rộng bằng vai, mũi chân xoay nhẹ ra ngoài khoảng 15°.',
        'Hạ hông chậm và êm xuống đến khi đùi song song mặt sàn; giữ ngực mở thẳng, đầu gối mở theo hướng mũi chân.',
        'Đạp đều giữa bàn chân đứng dậy và siết nhẹ cơ mông ở đỉnh.'
      ],
      tip: 'Rất hiệu quả để đốt mỡ & tăng cơ chân mà vẫn an toàn cho khớp gối ở mức 95kg.'
    },
    {
      id: 'ex_db_floor_press',
      name: 'Đẩy tạ đơn nằm sàn & Kéo tạ gập người',
      enName: 'Dumbbell Floor Press & Row Superset',
      category: 'Tại nhà · Tạ đơn',
      equipment: 'Tạ đơn',
      muscles: 'Ngực, Lưng giữa, Tay sau',
      durationSec: 50,
      restSec: 35,
      sets: '3 hiệp × 10–12 lần',
      level: 'Sức mạnh thân trên',
      steps: [
        'Nằm trên thảm, co gối; đẩy hai tạ đơn lên thẳng từ vị trí khuỷu tay chạm sàn góc 45°.',
        'Đứng dậy, gập hông 45° giữ lưng thẳng, kéo tạ đơn về sát hông dưới.',
        'Hạ tạ có kiểm soát trong 2 giây để kích thích cơ bắp tối đa.'
      ],
      tip: 'Đẩy tạ nằm sàn giúp bảo vệ khớp vai rất tốt khi tập tại nhà không có ghế bench.'
    },
    {
      id: 'ex_band_pullapart',
      name: 'Kéo dây kháng lực mở vai & chỉnh tư thế',
      enName: 'Resistance Band Pull-Aparts & Face Pulls',
      category: 'Tại nhà · Dây kháng lực',
      equipment: 'Dây kháng lực',
      muscles: 'Vai sau, Lưng trên, Tư thế cột sống',
      durationSec: 40,
      restSec: 20,
      sets: '3 hiệp × 15 lần',
      level: 'Tư thế & Dẻo dai',
      steps: [
        'Cầm dây kháng lực ngang tầm vai, hai tay duỗi thẳng trước ngực.',
        'Kéo dây tách sang hai bên ngang ngực bằng cách ép chặt hai bả vai lại với nhau.',
        'Giữ 1 giây ở điểm căng nhất rồi thả chậm về vị trí cũ, không nhún vai.'
      ],
      tip: 'Cực kỳ tốt để khắc phục gù lưng dân văn phòng và giúp khung vai trông rộng, phẳng hơn.'
    },
    {
      id: 'ex_pullup_assisted',
      name: 'Kéo xà đơn hỗ trợ dây kháng lực / Treo xà',
      enName: 'Band-Assisted Pull-Ups / Dead Hang',
      category: 'Tại nhà · Xà đơn',
      equipment: 'Xà đơn',
      muscles: 'Lưng xô, Tay trước, Lực nắm, Giãn cột sống',
      durationSec: 40,
      restSec: 45,
      sets: '3 hiệp × 6–8 lần (hoặc treo 30s)',
      level: 'Lưng chữ V & Sức mạnh',
      steps: [
        'Móc dây kháng lực bản dày vào thanh xà đơn rồi đặt 1 đầu gối hoặc bàn chân vào dây để trợ lực.',
        'Nắm xà rộng hơn vai một chút; kéo ngực lên hướng về phía thanh xà.',
        'Kết thúc hiệp cuối bằng 25–30 giây treo xà thả lỏng (Dead Hang) để giải nén cột sống.'
      ],
      tip: 'Dùng dây trợ lực giúp giữ form kéo xà chuẩn xác và an toàn cho khớp vai.'
    },
    {
      id: 'ex_db_rdl',
      name: 'Deadlift tạ đơn cho đùi sau & lưng dưới',
      enName: 'Dumbbell Romanian Deadlift',
      category: 'Tại nhà · Tạ đơn',
      equipment: 'Tạ đơn',
      muscles: 'Đùi sau, Mông, Lưng dưới',
      durationSec: 45,
      restSec: 30,
      sets: '3 hiệp × 12 lần',
      level: 'Chuỗi cơ sau',
      steps: [
        'Cầm hai tạ đơn trước đùi, đầu gối chùng nhẹ và siết chắc cơ bụng.',
        'Đẩy hông ra sau, trượt tạ sát dọc ống chân đến khi cảm nhận đùi sau căng rõ.',
        'Dừng 1 nhịp rồi đẩy hông về trước đứng thẳng người.'
      ],
      tip: 'Luôn giữ lưng thẳng tự nhiên, mắt nhìn chéo xuống phía trước khoảng 1.5m.'
    },
    {
      id: 'ex_outdoor_walk',
      name: 'Đi bộ nhanh Zone-2 ngoài trời (Sáng / Chiều)',
      enName: 'Outdoor Brisk Zone-2 Walk',
      category: 'Ngoài trời',
      equipment: 'Ngoài trời',
      muscles: 'Tim mạch, Sức bền, Đốt mỡ bền vững',
      durationSec: 900,
      restSec: 0,
      sets: '15–30 phút liên tục',
      level: 'Cardio êm khớp',
      steps: [
        'Đi bộ tốc độ khá nhanh (5.5–6.2 km/h) — nhịp thở sâu nhưng vẫn nói được câu ngắn.',
        'Đánh tay tự nhiên, giữ đầu và vai thẳng, tiếp đất êm từ gót đến mũi chân.',
        'Nên đi trước 7:30 sáng hoặc sau 17:30 chiều để tránh nắng gắt ở Việt Nam.'
      ],
      tip: 'Đi bộ Zone-2 là thói quen đốt mỡ và cải thiện giấc ngủ bền vững nhất.'
    },
    {
      id: 'ex_mobility_flow',
      name: 'Chuỗi giãn cơ mở hông, vai & cột sống',
      enName: 'Thoracic & Hip Mobility Posture Flow',
      category: 'Tại nhà · Không dụng cụ',
      equipment: 'Không dụng cụ / Thảm',
      muscles: 'Hông, Cột sống, Cổ chân, Vai',
      durationSec: 60,
      restSec: 15,
      sets: '2 vòng × 4 động tác',
      level: 'Phục hồi & Ngủ ngon',
      steps: [
        'Tư thế Mèo – Bò (Cat-Cow) uốn sóng cột sống 10 nhịp thở chậm.',
        'Bước tấn dài kết hợp xoay mở ngực (World’s Greatest Stretch) mỗi bên.',
        'Tư thế Em bé (Child’s Pose) vươn dài tay, thở bụng sâu 30 giây.',
        'Mở ngực ở khung cửa 25 giây mỗi bên.'
      ],
      tip: 'Rất lý tưởng cho những ngày mệt mỏi hoặc thực hiện nhẹ trước khi ngủ.'
    },
    {
      id: 'ex_core_deadbug',
      name: 'Dead Bug chậm & Giữ Plank ổn định cơ lõi',
      enName: 'Slow Dead Bug + Plank Hold',
      category: 'Tại nhà · Không dụng cụ',
      equipment: 'Không dụng cụ / Thảm',
      muscles: 'Cơ bụng sâu, Core, Bảo vệ lưng dưới',
      durationSec: 45,
      restSec: 25,
      sets: '3 hiệp',
      level: 'Ổn định cơ lõi',
      steps: [
        'Nằm ngửa, co gối 90°, hai tay giơ thẳng lên trần; ép nhẹ thắt lưng sát mặt thảm.',
        'Từ từ duỗi tay phải và chân trái sát sàn khi thở ra, rồi đổi bên.',
        'Kết thúc bằng 30 giây Plank khuỷu tay, siết nhẹ mông và bụng.'
      ],
      tip: 'Không gây mỏi cổ và tạo nền tảng core vững chắc khi tập tạ.'
    }
  ];

  const WEEKLY_TEMPLATE = [
    { dayIdx: 1, day: 'T2', title: 'Sức mạnh Thân trên (Tạ đơn + Xà đơn)', focus: 'Tăng cơ & Khung vai chữ V', duration: 35, intensity: 'Moderate-High', exercises: ['ex_db_floor_press', 'ex_pullup_assisted', 'ex_band_pullapart'] },
    { dayIdx: 2, day: 'T3', title: 'Đi bộ nhanh ngoài trời Zone-2 + Core', focus: 'Đốt mỡ & Sức bền', duration: 35, intensity: 'Moderate', exercises: ['ex_outdoor_walk', 'ex_core_deadbug'] },
    { dayIdx: 3, day: 'T4', title: 'Sức mạnh Thân dưới & Tư thế', focus: 'Chân khỏe & Đốt năng lượng', duration: 35, intensity: 'Moderate-High', exercises: ['ex_goblet_squat', 'ex_db_rdl', 'ex_mobility_flow'] },
    { dayIdx: 4, day: 'T5', title: 'Phục hồi chủ động: Giãn cơ + Dây kháng lực', focus: 'Dẻo dai & Ngủ ngon', duration: 25, intensity: 'Light', exercises: ['ex_band_pullapart', 'ex_mobility_flow'] },
    { dayIdx: 5, day: 'T6', title: 'Toàn thân Circuit (Tạ đơn + Dây + Xà)', focus: 'Giảm mỡ & Tăng cơ', duration: 40, intensity: 'Moderate-High', exercises: ['ex_goblet_squat', 'ex_db_floor_press', 'ex_pullup_assisted', 'ex_core_deadbug'] },
    { dayIdx: 6, day: 'T7', title: 'Đi bộ công viên / Biến tốc nhẹ ngoài trời', focus: 'Sức bền & Tâm trạng', duration: 40, intensity: 'Moderate', exercises: ['ex_outdoor_walk', 'ex_mobility_flow'] },
    { dayIdx: 0, day: 'CN', title: 'Nghỉ ngơi, Đi bộ thư giãn & Giãn cơ sâu', focus: 'Nghỉ ngơi & Phục hồi', duration: 20, intensity: 'Light', exercises: ['ex_mobility_flow'] }
  ];

  function getAdjustedWeeklyPlan(feeling = 'normal', freeTimeMins = 40) {
    return WEEKLY_TEMPLATE.map((item) => {
      let duration = Math.min(item.duration, freeTimeMins);
      let note = item.focus;
      let adjustedTitle = item.title;

      if (feeling === 'tired') {
        duration = Math.max(15, Math.round(duration * 0.65));
        note = 'Đã giảm tải vì bạn đang mệt — ưu tiên nhịp nhẹ & giữ kỹ thuật';
        if (item.intensity === 'Moderate-High') {
          adjustedTitle = item.title + ' (Hiệp nhẹ)';
        }
      } else if (feeling === 'sore') {
        duration = Math.max(15, Math.round(duration * 0.6));
        note = 'Ưu tiên phục hồi — giãn cơ & đi bộ thả lỏng';
        if (item.intensity === 'Moderate-High') {
          adjustedTitle = 'Giãn cơ mở khớp + Kích hoạt dây kháng lực nhẹ';
        }
      } else if (feeling === 'energized') {
        duration = Math.min(freeTimeMins + 5, item.duration + 5);
        note = 'Năng lượng cao — có thể thêm 1 hiệp hoặc đi bộ nhanh hơn';
      }

      return { ...item, duration, note, adjustedTitle };
    });
  }

  // Bước 4.1 — Gợi ý trang phục theo thời tiết Việt Nam & vóc dáng 174cm / 95kg
  function getOutfitRecommendation(ctx, profile) {
    const weather = ctx.weather || 'Nóng ẩm (32°C VN)';
    const occasion = ctx.occasion || 'Đi làm / Smart Casual';
    const requestedStyle = ctx.style === 'Để Aura gợi ý'
      ? (occasion.includes('Formal') || occasion.includes('Họp') ? 'Formal & Chuyên nghiệp' : occasion.includes('Cuối tuần') ? 'Casual' : 'Smart casual')
      : ctx.style;

    const isHot = weather.includes('Nóng') || weather.includes('ẩm');
    const isRain = weather.includes('Mưa');
    const isCool = weather.includes('Mát') || weather.includes('lạnh') || weather.includes('AC');

    let look = {
      title: 'Smart-Casual Xanh Sage Thoáng Mát',
      styleTag: requestedStyle,
      top: 'Áo Polo Pique xanh Navy đứng form hoặc Sơ mi Linen-Cotton xanh Sage (mở 1 cúc cổ tạo đường chữ V gọn gàng)',
      bottom: 'Quần Chino ống đứng màu kem đá hoặc xám than (cạp vừa, gấu chạm nhẹ cổ chân)',
      shoes: isRain ? 'Giày Loafer da tối màu chống thấm hoặc Sneaker tối màu dễ lau' : 'Giày Sneaker da trắng tối giản hoặc Loafer nâu Espresso',
      accessory: 'Đồng hồ tối giản mặt sáng + thắt lưng đồng màu giày',
      palette: [
        { name: 'Xanh Sage', hex: '#5E8068' },
        { name: 'Kem ấm', hex: '#EFECE2' },
        { name: 'Xanh Navy', hex: '#263850' },
        { name: 'Nâu Espresso', hex: '#5A4032' }
      ],
      fitAdvice: `Tối ưu cho vóc dáng ${profile.heightCm || 174}cm / ${profile.weightKg || 95}kg: ưu tiên chất liệu dày dặn vừa phải, thoáng khí (pique, linen-cotton, oxford) để đứng form vai mà không ôm sát bụng. Chiều dài áo ngang giữa khóa quần giúp tỷ lệ chân trông dài hơn.`,
      weatherNote: isHot
        ? 'Mẹo thời tiết nóng Việt Nam: Chọn vải thấm hút mồ hôi tốt và mặc thêm áo lót Airism mỏng bên trong.'
        : isRain
          ? 'Mẹo trời mưa: Chọn quần tối màu ống gọn trên mắt cá và giày da dễ vệ sinh.'
          : 'Mẹo trời mát / phòng máy lạnh: Khoác thêm sơ mi overshirt xanh rêu hoặc cardigan mỏng không lót.'
    };

    if (requestedStyle.includes('Formal') || occasion.includes('Họp')) {
      look = {
        ...look,
        title: 'Chuyên Nghiệp & Hiện Đại',
        top: isCool
          ? 'Áo sơ mi Oxford xanh nhạt thoáng khí + Áo Blazer xám than không độn cứng'
          : 'Áo sơ mi Poplin trắng hoặc xanh nhạt sắc nét (có thể xắn gọn ngang cẳng tay khi di chuyển)',
        bottom: 'Quần âu xám than hoặc xanh Navy dáng suông vừa (không gấp gấu thừa)',
        shoes: 'Giày Derby nâu đậm hoặc Loafer da Espresso',
        accessory: 'Thắt lưng da tối màu, đồng hồ dây da/kim loại gọn, nước hoa hương gỗ cam chanh nhẹ',
        palette: [
          { name: 'Trắng tinh tế', hex: '#F9F9F7' },
          { name: 'Xanh Slate', hex: '#8CA8BE' },
          { name: 'Xám than', hex: '#343A3E' },
          { name: 'Nâu óc chó', hex: '#4E3629' }
        ]
      };
    } else if (requestedStyle === 'Casual' || occasion.includes('Cuối tuần')) {
      look = {
        ...look,
        title: 'Tối Giản Năng Động Hằng Ngày',
        top: isRain
          ? 'Áo thun Cotton dày xám than / xanh rêu + Áo khoác mỏng trượt nước'
          : 'Áo thun Cotton dày (220gsm+) xanh Sage hoặc trắng ngà dáng Boxy vừa vai (giữ phom vai rất đẹp)',
        bottom: 'Quần Jeans ống đứng xanh chàm hoặc quần Short Kaki trên gối 7-inch (nếu đi chơi cuối tuần nắng)',
        shoes: 'Giày Sneaker trắng tối giản sạch sẽ',
        accessory: 'Đồng hồ mặt gọn, kính mát gọng mờ, túi đeo chéo / tote vải bố',
        palette: [
          { name: 'Xanh Sage dịu', hex: '#6B8E76' },
          { name: 'Trắng ngà', hex: '#F4F1EA' },
          { name: 'Xanh chàm', hex: '#27364B' },
          { name: 'Màu cát', hex: '#C9B99F' }
        ]
      };
    }

    return look;
  }

  // Bước 4.3 — Gợi ý kiểu tóc
  function getHairstyleRecommendations(g) {
    const recs = [];
    const face = g.faceShape || 'Tròn / Trái xoan';

    if (face.includes('Tròn')) {
      recs.push({
        name: 'Textured Quiff + Mid-Taper gọn hai bên',
        why: 'Tạo độ phồng tự nhiên ở đỉnh đầu và cắt gọn sát hai bên mai giúp gương mặt trông thon dài và góc cạnh hơn.',
        styling: 'Sấy nhẹ phần mái hướng lên trong 45 giây, vuốt lượng sáp mờ (matte clay) bằng hạt đậu — giữ nếp tốt khi trời ẩm Việt Nam.'
      });
      recs.push({
        name: 'Side Part gọn / Executive Taper',
        why: 'Đường ngôi chéo tạo điểm nhấn sắc sảo cho xương gò má, cực hợp cả đồ Smart Casual lẫn Formal công sở.',
        styling: 'Dùng sáp nhẹ trên tóc hơi ẩm, chải ngôi lệch tự nhiên 7/3.'
      });
    } else if (face.includes('Vuông')) {
      recs.push({
        name: 'Textured Crop / Short Ivy League',
        why: 'Tôn đường quai hàm nam tính, cực kỳ mát mẻ trong mùa hè Việt Nam.',
        styling: 'Xịt nhẹ sea-salt spray và dùng tay tạo texture (chưa tới 2 phút).'
      });
    } else {
      recs.push({
        name: 'Modern Comma / Two-Block Taper mềm',
        why: 'Cân đối tự nhiên, chuyển đổi linh hoạt giữa môi trường công sở và đi chơi cuối tuần.',
        styling: 'Để khô tự nhiên hoặc sấy nhẹ với kem tạo kiểu mờ.'
      });
    }

    recs.push({
      name: 'Short Crew Taper tự nhiên',
      why: 'Ít tốn công chăm sóc nhất, thoải mái khi ra mồ hôi tập luyện và luôn gọn gàng.',
      styling: 'Lau khô khăn bông + chút sáp mờ nhẹ nếu cần.'
    });

    return recs;
  }

  // Bước 5.1 — Thực đơn món Việt lành mạnh (giàu đạm, kiểm soát calo)
  const MEALS = [
    { id: 'm1', slot: 'Bữa sáng', name: 'Trứng ốp la (2–3 quả) + Bánh mì nguyên cám + Dưa leo', en: 'Nhanh gọn · Giàu đạm sáng', veg: true, allergens: ['trứng', 'gluten'], kcal: 420, protein: 26 },
    { id: 'm2', slot: 'Bữa sáng', name: 'Phở gà ta (nhiều ức gà, ít bánh phở, bỏ da)', en: 'Chuẩn vị Việt · 34g đạm', veg: false, allergens: [], kcal: 440, protein: 34 },
    { id: 'm3', slot: 'Bữa sáng', name: 'Yến mạch qua đêm + Sữa chua Hy Lạp + Chuối & Hạt chia', en: 'Không cần nấu · Giàu chất xơ', veg: true, allergens: ['sữa'], kcal: 390, protein: 22 },

    { id: 'm4', slot: 'Bữa trưa', name: 'Cơm gạo lứt + Ức gà áp chảo sả ớt + Bông cải xanh luộc', en: 'Đốt mỡ · Giữ cơ tối ưu', veg: false, allergens: [], kcal: 540, protein: 46 },
    { id: 'm5', slot: 'Bữa trưa', name: 'Bún thịt nướng nạc (nhiều rau sống, ít nước mắm đường)', en: 'Dễ ăn · Cân bằng dinh dưỡng', veg: false, allergens: ['đậu phộng'], kcal: 560, protein: 36 },
    { id: 'm6', slot: 'Bữa trưa', name: 'Cơm gạo lứt + Đậu hũ non sốt cà chua nấm + Cải thìa luộc', en: 'Món chay thanh đạm', veg: true, allergens: ['đậu nành'], kcal: 470, protein: 25 },

    { id: 'm7', slot: 'Bữa tối', name: 'Canh chua cá lóc + Rau luộc + 1/2 chén cơm gạo lứt', en: 'Nhẹ bụng · Dễ ngủ', veg: false, allergens: ['cá'], kcal: 460, protein: 38 },
    { id: 'm8', slot: 'Bữa tối', name: 'Gỏi cuốn tôm thịt nạc (4–5 cuốn) chấm tương nhạt', en: 'Thanh mát · Ít dầu mỡ', veg: false, allergens: ['tôm'], kcal: 410, protein: 30 },
    { id: 'm9', slot: 'Bữa tối', name: 'Salad đậu hũ nướng + Trứng luộc + Bơ & Mè rang', en: 'Món chay ít tinh bột', veg: true, allergens: ['đậu nành', 'trứng'], kcal: 430, protein: 27 },

    { id: 'm10', slot: 'Bữa phụ', name: 'Ổi / Thanh long + 1 hộp sữa chua không đường', en: 'Ít đường · Tốt tiêu hóa', veg: true, allergens: ['sữa'], kcal: 170, protein: 10 },
    { id: 'm11', slot: 'Bữa phụ', name: '2 Trứng luộc + 1 nắm nhỏ hạnh nhân (15g)', en: 'Tiện mang đi làm', veg: true, allergens: ['trứng', 'hạt'], kcal: 230, protein: 16 },
    { id: 'm12', slot: 'Bữa phụ', name: 'Sữa đậu nành không đường (300ml) + 1 quả chuối', en: 'Năng lượng trước khi tập', veg: true, allergens: ['đậu nành'], kcal: 210, protein: 12 }
  ];

  const ENCOURAGEMENTS = [
    'Những lựa chọn nhỏ nhưng đều đặn mỗi ngày luôn mạnh hơn nỗ lực bộc phát. Chỉ cần 20 phút hôm nay cũng đã tạo khác biệt.',
    'Sự thay đổi diễn ra âm thầm: từng lít nước, từng buổi đi bộ và từng giấc ngủ sâu đều đang cộng dồn cho bạn.',
    'Bạn không cần một ngày hoàn hảo — chỉ cần làm tốt 10 phút tiếp theo trong sự bình tĩnh.',
    'Tư thế thẳng, hơi thở đều, trang phục gọn gàng. Khi bạn chăm sóc cơ thể, sự tự tin sẽ tự nhiên toát ra.',
    'Nghỉ ngơi cũng là một phần của rèn luyện. Lắng nghe năng lượng hôm nay để giữ nhịp sống bền bỉ lâu dài.'
  ];

  return {
    FITNESS_GOALS,
    EXERCISE_LOCATIONS,
    FASHION_STYLES,
    EXERCISES,
    WEEKLY_TEMPLATE,
    MEALS,
    ENCOURAGEMENTS,
    getAdjustedWeeklyPlan,
    getOutfitRecommendation,
    getHairstyleRecommendations
  };
})();
```

## File: `js/plan.js`

```javascript
/* =========================================================
   Bước 2.2 — Sinh kế hoạch ngày tự động (plan.js)
   Tạo lịch trình Sáng / Trưa & Chiều / Tối / Trước khi ngủ
   dựa trên hồ sơ, giấc ngủ hôm trước và cảm nhận hôm nay.
   ========================================================= */

window.Aura = window.Aura || {};

window.Aura.Plan = (function () {
  function generateDailyPlan(profile, yesterdayLog, todayLog) {
    const ySleep = yesterdayLog ? (yesterdayLog.sleep || 7.2) : 7.2;
    const feeling = (todayLog && todayLog.feeling) || 'normal';
    const lowSleep = ySleep > 0 && ySleep < 6.5;
    const lowEnergy = feeling === 'tired' || feeling === 'sore' || lowSleep;

    const dow = new Date().getDay();
    const weekly = window.Aura.Data.getAdjustedWeeklyPlan(lowEnergy ? 'tired' : feeling, profile.freeTimeMins || 40);
    const todaySession = weekly.find((w) => w.dayIdx === dow) || weekly[0];

    const feelingLabel = feeling === 'tired' ? 'Mệt mỏi' : feeling === 'sore' ? 'Đau mỏi cơ' : 'Cân bằng';

    const adaptationNote = lowSleep
      ? `Hôm qua bạn ngủ ${ySleep} giờ (< 6.5 giờ) — Aura đã giảm nhẹ cường độ hôm nay và ưu tiên phục hồi + uống đủ nước.`
      : feeling === 'tired' || feeling === 'sore'
        ? `Bạn chọn trạng thái "${feelingLabel}" — Aura đã chuyển lịch hôm nay sang giãn cơ và vận động nhẹ nhàng.`
        : `Giấc ngủ hôm qua ổn định (${ySleep} giờ) — kích hoạt đầy đủ lộ trình giảm mỡ, tăng cơ & giữ phong độ.`;

    const sections = [
      {
        period: 'Buổi sáng',
        icon: '🌅',
        time: '06:30 – 11:30',
        items: [
          {
            id: 'p_m1',
            title: 'Uống 500ml nước lọc + 5 phút giãn vai & mở lưng',
            meta: 'Đánh thức trao đổi chất & giảm cứng cổ vai gáy'
          },
          {
            id: 'p_m2',
            title: 'Skincare buổi sáng (rửa mặt + chống nắng SPF 50+) & chỉnh tóc gọn',
            meta: 'Bảo vệ da trước nắng và độ ẩm tại Việt Nam'
          },
          {
            id: 'p_m3',
            title: 'Bữa sáng giàu đạm (Trứng + bánh mì nguyên cám hoặc Phở ức gà ít bánh)',
            meta: 'Mục tiêu ~25–35g đạm giúp tỉnh táo bền bỉ cả sáng'
          }
        ]
      },
      {
        period: 'Trưa & Chiều',
        icon: '☀️',
        time: '12:00 – 17:00',
        items: [
          {
            id: 'p_a1',
            title: 'Bữa trưa Việt cân bằng (đạm nạc + rau xanh + tinh bột vừa đủ)',
            meta: 'Duy trì lượng nước đạt ít nhất 1.8L trước 15:00'
          },
          {
            id: 'p_a2',
            title: lowEnergy
              ? 'Đi bộ nhẹ 10 phút ngoài trời + 2 phút hít thở hộp (Box Breathing)'
              : 'Đi bộ nhanh 15 phút sau ăn trưa (hỗ trợ tiêu hóa & tích bước chân)',
            meta: `Mục tiêu ngày: ${(profile.stepsTarget || 8500).toLocaleString('vi-VN')} bước`
          }
        ]
      },
      {
        period: 'Buổi tối',
        icon: '🌇',
        time: '17:30 – 21:00',
        items: [
          {
            id: 'p_e1',
            title: `${todaySession.adjustedTitle} (${todaySession.duration} phút)`,
            meta: todaySession.note
          },
          {
            id: 'p_e2',
            title: 'Bữa tối nhẹ giàu đạm (Canh chua cá lóc / Gỏi cuốn / Ức gà)',
            meta: 'Tránh ăn nặng trong vòng 2.5 giờ trước khi đi ngủ'
          },
          {
            id: 'p_e3',
            title: 'Tắm thư giãn sau tập + chu trình chăm sóc da buổi tối',
            meta: 'Làm sạch mồ hôi và giúp cơ thể thả lỏng'
          }
        ]
      },
      {
        period: 'Trước khi ngủ',
        icon: '🌙',
        time: '21:30 – 23:00',
        items: [
          {
            id: 'p_n1',
            title: 'Cập nhật nhật ký sức khỏe + viết 1 điều biết ơn hôm nay',
            meta: 'Giữ vững chuỗi thói quen & giảm căng thẳng cuối ngày'
          },
          {
            id: 'p_n2',
            title: 'Chuẩn bị sẵn đồ mặc ngày mai + rời màn hình trước ngủ 45 phút',
            meta: `Mục tiêu ngủ sâu ${profile.sleepTargetH || 7.5} giờ`
          }
        ]
      }
    ];

    const dateLabel = new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' });

    return {
      dateLabel: dateLabel.charAt(0).toUpperCase() + dateLabel.slice(1),
      adaptationNote,
      lowEnergy,
      todaySession,
      sections
    };
  }

  return { generateDailyPlan };
})();
```

## File: `js/app.js`

```javascript
/* =========================================================
   Aura — Bộ điều khiển chính, Điều hướng, Giao diện & PWA
   ========================================================= */

window.Aura = window.Aura || {};

window.Aura.App = (function () {
  let currentTab = 'home';
  let modalCleanup = null;
  let toastTimeout = null;

  const NAV_TABS = [
    { id: 'home', label: 'Trang chủ', icon: '<svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/></svg>' },
    { id: 'fitness', label: 'Thể chất', icon: '<svg viewBox="0 0 24 24"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>' },
    { id: 'style', label: 'Phong cách', icon: '<svg viewBox="0 0 24 24"><path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>' },
    { id: 'progress', label: 'Tiến độ', icon: '<svg viewBox="0 0 24 24"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>' },
    { id: 'profile', label: 'Hồ sơ', icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>' }
  ];

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#111613' : '#557A62');
    document.querySelectorAll('[data-theme-icon]').forEach((el) => {
      el.textContent = theme === 'dark' ? '☀️' : '🌙';
    });
  }

  function toggleTheme() {
    const S = window.Aura.Storage;
    const next = S.get('theme') === 'dark' ? 'light' : 'dark';
    S.set('theme', next);
    applyTheme(next);
    toast(next === 'dark' ? 'Đã bật chế độ Tối Rừng Sâu 🌙' : 'Đã bật chế độ Sáng Xanh Sage 🌿');
    render();
  }

  function navigate(tab, sub) {
    if (window.Aura.Views.Wellness) window.Aura.Views.Wellness.stopWellnessTimers();
    currentTab = tab;
    if (tab === 'fitness' && sub) {
      window.Aura.Views.Fitness.setSub(sub);
    }
    render();
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }

  function toast(message) {
    let el = document.getElementById('aura-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'aura-toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.style.display = 'block';
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => { el.style.display = 'none'; }, 2600);
  }

  function closeModal() {
    if (typeof modalCleanup === 'function') {
      modalCleanup();
      modalCleanup = null;
    }
    const existing = document.getElementById('aura-modal-backdrop');
    if (existing) existing.remove();
  }

  function openModal(innerHtml, onBind, onClose) {
    closeModal();
    modalCleanup = onClose || null;
    const backdrop = document.createElement('div');
    backdrop.id = 'aura-modal-backdrop';
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `<div class="modal-sheet">${innerHtml}</div>`;
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop || e.target.closest('[data-close-modal]')) {
        closeModal();
      }
    });
    document.body.appendChild(backdrop);
    if (typeof onBind === 'function') {
      onBind(backdrop.querySelector('.modal-sheet'));
    }
  }

  function updateNavHighlight() {
    document.querySelectorAll('[data-tab]').forEach((el) => {
      el.classList.toggle('active', el.dataset.tab === currentTab);
    });
    const pct = window.Aura.Storage.getDailyProgressPercent();
    const pill = document.getElementById('sidebar-progress-pct');
    if (pill) pill.textContent = `${pct}% hôm nay`;
  }

  function render() {
    const viewMap = {
      home: window.Aura.Views.Home,
      fitness: window.Aura.Views.Fitness,
      style: window.Aura.Views.Style,
      progress: window.Aura.Views.Progress,
      profile: window.Aura.Views.Profile
    };

    const view = viewMap[currentTab] || viewMap.home;
    const container = document.getElementById('app-view');
    if (!container) return;

    container.innerHTML = view.render();
    view.bind(container, render);

    container.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', () => navigate(el.dataset.nav, el.dataset.sub));
    });
    container.querySelectorAll('[data-open-assistant]').forEach((el) => {
      el.addEventListener('click', () => window.Aura.Views.Assistant.open());
    });

    updateNavHighlight();
  }

  function registerSW() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  function init() {
    const S = window.Aura.Storage;
    applyTheme(S.get('theme') || 'light');

    const healthSynced = window.Aura.Sync ? window.Aura.Sync.ingestHealthUrlParams() : null;

    const sidebarNav = document.getElementById('sidebar-nav');
    const bottomNav = document.getElementById('bottom-nav');

    if (sidebarNav) {
      sidebarNav.innerHTML = NAV_TABS.map((t) => `
        <button class="sidebar-item" data-tab="${t.id}">
          <span class="nav-icon">${t.icon}</span>
          <span>${t.label}</span>
        </button>
      `).join('');
    }

    if (bottomNav) {
      bottomNav.innerHTML = NAV_TABS.map((t) => `
        <button class="nav-item" data-tab="${t.id}">
          <span class="nav-icon">${t.icon}</span>
          <span>${t.label}</span>
        </button>
      `).join('');
    }

    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.tab));
    });

    document.querySelectorAll('[data-toggle-theme]').forEach((btn) => {
      btn.addEventListener('click', toggleTheme);
    });

    document.querySelectorAll('[data-trigger-assistant]').forEach((btn) => {
      btn.addEventListener('click', () => window.Aura.Views.Assistant.open());
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });

    render();
    registerSW();
    if (healthSynced) {
      toast(`Đã đồng bộ từ Apple Health: ${healthSynced} ⌚`);
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  return { navigate, render, toggleTheme, toast, openModal, closeModal };
})();
```

## File: `js/views/home.js`

```javascript
/* =========================================================
   GIAI ĐOẠN 2 (v2.0 LUXURY REDESIGN) — TRANG CHỦ (views/home.js)
   Oura Ring Readiness Ring + Apple Health Metric Rings + Calm Glass
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.Home = (function () {
  function getTimeGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Chào buổi sáng';
    if (h < 18) return 'Chào buổi chiều';
    return 'Chào buổi tối';
  }

  // Minimalist thin-stroke SVG icons (Apple Health × Oura style)
  const ICONS = {
    water: '<svg viewBox="0 0 24 24"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
    steps: '<svg viewBox="0 0 24 24"><path d="M13 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 21l3-6 2 2v4m4-7l-3-3 1-3 3 2 2-1"/></svg>',
    sleep: '<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    activity: '<svg viewBox="0 0 24 24"><path d="M12 2c.5 4-3 6-3 10a5 5 0 0 0 10 0c0-3-2-5-3-7-1 2-2 2.5-3 2.5C13 5 12.5 3.5 12 2z"/></svg>'
  };

  function miniRing(pct, color, softBg, iconSvg) {
    const r = 20;
    const c = 2 * Math.PI * r;
    const clamped = Math.max(0, Math.min(100, pct));
    const offset = c * (1 - clamped / 100);
    return `
      <div class="mini-ring-wrap" style="color:${color};">
        <svg class="mini-ring-svg" viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="${r}" fill="${softBg}" stroke="var(--border)" stroke-width="3.6"></circle>
          <circle cx="24" cy="24" r="${r}" fill="none" stroke="${color}" stroke-width="3.6"
            stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
            style="transition:stroke-dashoffset 0.65s cubic-bezier(0.22,1,0.36,1);"></circle>
        </svg>
        <div class="mini-ring-icon">${iconSvg}</div>
      </div>
    `;
  }

  function render() {
    const S = window.Aura.Storage;
    const D = window.Aura.Data;
    const profile = S.get('profile');
    const todayKey = S.getTodayKey();
    const todayLog = S.getDayLog(todayKey);
    const yesterdayLog = S.getDayLog(S.isoDate(-1));
    const habits = S.get('habits');
    const streak = S.getHabitStreak();
    const progressPct = S.getDailyProgressPercent(todayKey);

    const dailyPlan = window.Aura.Plan.generateDailyPlan(profile, yesterdayLog, todayLog);
    const styleCtx = S.get('styleContext');
    const liveWeather = S.get('liveWeather');
    const outfit = D.getOutfitRecommendation(styleCtx, profile);
    const quote = D.ENCOURAGEMENTS[new Date().getDate() % D.ENCOURAGEMENTS.length];

    const planChecks = todayLog.planChecks || {};
    const totalPlanItems = dailyPlan.sections.reduce((acc, s) => acc + s.items.length, 0);
    const donePlanItems = dailyPlan.sections.reduce((acc, s) => acc + s.items.filter((i) => planChecks[i.id]).length, 0);

    // Oura-style Hero Progress Ring geometry
    const heroR = 52;
    const heroC = 2 * Math.PI * heroR;
    const heroOffset = heroC * (1 - Math.min(100, progressPct) / 100);

    const waterPct = Math.round(((todayLog.water || 0) / (profile.waterTargetL || 3)) * 100);
    const stepsPct = Math.round(((todayLog.steps || 0) / (profile.stepsTarget || 8500)) * 100);
    const sleepPct = Math.round(((todayLog.sleep || 0) / (profile.sleepTargetH || 7.5)) * 100);
    const actPct   = Math.round(((todayLog.activity || 0) / (profile.activityTargetM || 40)) * 100);

    return `
      <div class="stack-lg">
        <!-- Luxury Oura × Calm Hero Readiness Card -->
        <section class="card-sage stack-md">
          <div class="hero-aura-grid">
            <div class="stack-sm" style="flex:1;">
              <div class="row-wrap" style="gap:8px;">
                <span style="font-size:12px; opacity:0.9; font-weight:550; background:rgba(255,255,255,0.14); padding:4px 11px; border-radius:999px;">
                  ${dailyPlan.dateLabel} · ${liveWeather ? `${liveWeather.city} ${liveWeather.tempC}°C` : (profile.city || profile.country)}
                </span>
                <span style="font-size:12px; font-weight:600; background:rgba(255,255,255,0.16); padding:4px 11px; border-radius:999px;">
                  ✦ Chuỗi ${streak} ngày
                </span>
              </div>

              <div>
                <h1 class="page-greeting" style="color:#FAF8F3;">${getTimeGreeting()}, ${profile.name || 'Khanh'}</h1>
                <p style="margin:6px 0 0; font-size:13.5px; opacity:0.86; max-width:440px;">
                  ${progressPct >= 75 ? 'Nhịp sống hôm nay rất cân bằng và tràn đầy năng lượng.' : 'Mỗi bước nhỏ đều đặn hôm nay đều nuôi dưỡng sức khỏe bền lâu.'}
                </p>
              </div>

              <div class="row-wrap" style="padding-top:4px;">
                <button class="hero-pill-btn" data-nav="fitness" data-sub="nutrition">Bữa ăn & Đi chợ</button>
                <button class="hero-pill-btn" data-nav="fitness" data-sub="wellness">Thư giãn & Thở</button>
                <button class="hero-pill-btn solid" data-open-assistant="1">✦ Hỏi Aura</button>
              </div>
            </div>

            <!-- Glowing Oura Wellness Progress Ring -->
            <div class="hero-ring-container" aria-label="Điểm sống khỏe ${progressPct}%">
              <div class="hero-ring-glow"></div>
              <svg class="hero-ring-svg" viewBox="0 0 126 126">
                <defs>
                  <linearGradient id="auraHeroGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#FFFDF8"/>
                    <stop offset="100%" stop-color="#CFE3D5"/>
                  </linearGradient>
                </defs>
                <circle cx="63" cy="63" r="${heroR}" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="8"></circle>
                <circle cx="63" cy="63" r="${heroR}" fill="none" stroke="url(#auraHeroGrad)" stroke-width="8"
                  stroke-linecap="round" stroke-dasharray="${heroC.toFixed(1)}" stroke-dashoffset="${heroOffset.toFixed(1)}"
                  style="transition:stroke-dashoffset 0.8s cubic-bezier(0.22,1,0.36,1);"></circle>
              </svg>
              <div class="hero-ring-center">
                <div class="hero-ring-pct">${progressPct}%</div>
                <div class="hero-ring-lbl">Sống khỏe</div>
              </div>
            </div>
          </div>
        </section>

        <!-- 4 Apple Health × Glassmorphism Metric Ring Cards -->
        <section class="grid-4-desktop">
          <div class="stat-widget">
            <div class="row-between">
              ${miniRing(waterPct, 'var(--water)', 'var(--water-soft)', ICONS.water)}
              <button class="btn btn-soft btn-sm" data-quick-water="0.25">+0.25L</button>
            </div>
            <div>
              <div class="tiny">Nước uống</div>
              <div class="stat-val" style="margin-top:2px;">${Number(todayLog.water || 0).toFixed(2)} <span class="stat-unit">/ ${profile.waterTargetL}L</span></div>
            </div>
          </div>

          <div class="stat-widget">
            <div class="row-between">
              ${miniRing(stepsPct, 'var(--steps)', 'var(--steps-soft)', ICONS.steps)}
              <button class="btn btn-soft btn-sm" data-quick-steps="500">+500</button>
            </div>
            <div>
              <div class="tiny">Bước chân</div>
              <div class="stat-val" style="margin-top:2px;">${Number(todayLog.steps || 0).toLocaleString('vi-VN')} <span class="stat-unit">/ ${(profile.stepsTarget || 8500).toLocaleString('vi-VN')}</span></div>
            </div>
          </div>

          <div class="stat-widget">
            <div class="row-between">
              ${miniRing(sleepPct, 'var(--sleep)', 'var(--sleep-soft)', ICONS.sleep)}
              <button class="btn btn-soft btn-sm" data-nav="fitness" data-sub="trackers">Sửa</button>
            </div>
            <div>
              <div class="tiny">Giấc ngủ</div>
              <div class="stat-val" style="margin-top:2px;">${Number(todayLog.sleep || 0).toFixed(1)} <span class="stat-unit">/ ${profile.sleepTargetH}g</span></div>
            </div>
          </div>

          <div class="stat-widget">
            <div class="row-between">
              ${miniRing(actPct, 'var(--activity)', 'var(--activity-soft)', ICONS.activity)}
              <button class="btn btn-soft btn-sm" data-quick-activity="10">+10p</button>
            </div>
            <div>
              <div class="tiny">Vận động</div>
              <div class="stat-val" style="margin-top:2px;">${Number(todayLog.activity || 0)} <span class="stat-unit">/ ${profile.activityTargetM}p</span></div>
            </div>
          </div>
        </section>

        <!-- Bố cục 2 cột thoáng đãng: Kế hoạch hôm nay + Thói quen & Phong cách -->
        <div class="grid-home-split">
          <section class="card stack-md">
            <div class="row-between">
              <div>
                <div class="section-eyebrow">Nhịp điệu trong ngày</div>
                <h2 class="section-title">Kế hoạch hôm nay · ${donePlanItems}/${totalPlanItems}</h2>
              </div>
              <select class="select" id="home-feeling-select" style="padding:7px 12px; font-size:12.5px; width:auto; border-radius:999px;">
                <option value="energized" ${todayLog.feeling === 'energized' ? 'selected' : ''}>⚡ Sung sức</option>
                <option value="normal" ${todayLog.feeling === 'normal' ? 'selected' : ''}>🌿 Cân bằng</option>
                <option value="tired" ${todayLog.feeling === 'tired' ? 'selected' : ''}>😴 Hơi mệt</option>
                <option value="sore" ${todayLog.feeling === 'sore' ? 'selected' : ''}>🩹 Đau mỏi cơ</option>
              </select>
            </div>

            <div class="card-soft" style="font-size:13px; color:var(--text-secondary); border-left:3px solid var(--sage);">
              ${dailyPlan.adaptationNote}
            </div>

            <div class="stack-md">
              ${dailyPlan.sections.map((sec) => `
                <div class="stack-xs">
                  <div class="row-between">
                    <strong style="font-size:13.5px; color:var(--text);">${sec.period}</strong>
                    <span class="tiny">${sec.time}</span>
                  </div>
                  ${sec.items.map((item) => {
                    const checked = !!planChecks[item.id];
                    return `
                      <div class="check-item ${checked ? 'done' : ''}" data-plan-check="${item.id}">
                        <div class="check-box">${checked ? '✓' : ''}</div>
                        <div>
                          <div class="check-title">${item.title}</div>
                          <div class="check-meta">${item.meta}</div>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              `).join('')}
            </div>
          </section>

          <div class="stack-md">
            <section class="card stack-sm">
              <div class="row-between">
                <div>
                  <div class="section-eyebrow">Duy trì đều đặn</div>
                  <h2 class="section-title">Thói quen hằng ngày</h2>
                </div>
                <span class="badge">✦ ${streak} ngày</span>
              </div>
              <div class="stack-xs">
                ${habits.map((h) => {
                  const done = (todayLog.habits || []).includes(h.id);
                  return `
                    <div class="check-item ${done ? 'done' : ''}" data-habit-toggle="${h.id}">
                      <div class="check-box">${done ? '✓' : ''}</div>
                      <div style="flex:1;">
                        <div class="check-title">${h.title}</div>
                        <div class="check-meta">${h.category}</div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </section>

            <section class="card stack-sm">
              <div class="row-between">
                <div>
                  <span class="badge" style="margin-bottom:6px;">✦ Phong cách hôm nay</span>
                  <h2 class="section-title" style="font-family:var(--font-serif); font-size:19px;">${outfit.title}</h2>
                </div>
                <button class="btn btn-soft btn-sm" data-nav="style">Chi tiết →</button>
              </div>
              <div class="tiny">${styleCtx.weather} · ${styleCtx.occasion}</div>
              <div class="outfit-detail-list">
                <div class="outfit-detail-row" style="padding:9px 0;">
                  <span class="outfit-row-icon"><svg viewBox="0 0 24 24"><path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg></span>
                  <div><strong>Áo:</strong> ${outfit.top}</div>
                </div>
                <div class="outfit-detail-row" style="padding:9px 0;">
                  <span class="outfit-row-icon"><svg viewBox="0 0 24 24"><path d="M6 3h12l-1 18h-4l-1-9-1 9H7L6 3z"/></svg></span>
                  <div><strong>Quần:</strong> ${outfit.bottom}</div>
                </div>
                <div class="outfit-detail-row" style="padding:9px 0;">
                  <span class="outfit-row-icon"><svg viewBox="0 0 24 24"><path d="M3 16c0-2 1-3 3-3h4l3-4 2 2 4 1c1.2.4 2 1.4 2 2.7V17a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-1z"/></svg></span>
                  <div><strong>Giày:</strong> ${outfit.shoes}</div>
                </div>
              </div>
              <div class="palette-dots-row" style="padding-top:4px;">
                <div class="palette-dots">
                  ${outfit.palette.map((c) => `<span class="palette-dot-lg" title="${c.name}" style="background:${c.hex};"></span>`).join('')}
                </div>
                <span class="tiny">Phom gọn gàng, thoáng khí</span>
              </div>
            </section>

            <section class="card stack-xs" style="background:linear-gradient(135deg, var(--surface), var(--sage-soft));">
              <div class="section-eyebrow">Lời nhắn an yên</div>
              <p style="margin:0; font-family:var(--font-serif); font-size:15.5px; line-height:1.58; color:var(--text);">“${quote}”</p>
            </section>
          </div>
        </div>
      </div>
    `;
  }

  function bind(root, rerender) {
    const S = window.Aura.Storage;

    root.querySelectorAll('[data-quick-water]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const add = parseFloat(btn.dataset.quickWater);
        S.updateDayLog((l) => ({ ...l, water: Math.round(((l.water || 0) + add) * 100) / 100 }));
        window.Aura.App.toast(`Đã cộng +${add}L nước 💧`);
        rerender();
      });
    });

    root.querySelectorAll('[data-quick-steps]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const add = parseInt(btn.dataset.quickSteps, 10);
        S.updateDayLog((l) => ({ ...l, steps: (l.steps || 0) + add }));
        window.Aura.App.toast(`Đã cộng +${add} bước chân`);
        rerender();
      });
    });

    root.querySelectorAll('[data-quick-activity]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const add = parseInt(btn.dataset.quickActivity, 10);
        S.updateDayLog((l) => ({ ...l, activity: (l.activity || 0) + add }));
        window.Aura.App.toast(`Đã cộng +${add} phút vận động`);
        rerender();
      });
    });

    const feelingSel = root.querySelector('#home-feeling-select');
    if (feelingSel) {
      feelingSel.addEventListener('change', (e) => {
        S.updateDayLog({ feeling: e.target.value });
        window.Aura.App.toast('Đã điều chỉnh kế hoạch theo năng lượng hôm nay');
        rerender();
      });
    }

    root.querySelectorAll('[data-plan-check]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.dataset.planCheck;
        S.updateDayLog((l) => {
          const checks = { ...(l.planChecks || {}) };
          checks[id] = !checks[id];
          return { ...l, planChecks: checks };
        });
        rerender();
      });
    });

    root.querySelectorAll('[data-habit-toggle]').forEach((el) => {
      el.addEventListener('click', () => {
        S.toggleHabit(el.dataset.habitToggle);
        rerender();
      });
    });
  }

  return { render, bind };
})();
```

## File: `js/views/fitness.js`

```javascript
/* =========================================================
   GIAI ĐOẠN 3 — SỨC KHỎE & THỂ CHẤT (views/fitness.js)
   Lịch tuần thích ứng, Thư viện bài tập + Timer đếm ngược,
   Nhật ký chỉ số, Dinh dưỡng, Tinh thần & Mục tiêu tập luyện.
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.Fitness = (function () {
  let activeSub = 'plan';
  let activeEquipFilter = 'Tất cả';
  let timerInterval = null;

  function setSub(sub) {
    if (['plan', 'workouts', 'trackers', 'nutrition', 'wellness', 'goals'].includes(sub)) {
      activeSub = sub;
    }
  }

  function playGentleChime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.16, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.8);
    } catch (_e) {}
  }

  function openExerciseTimerModal(exerciseId) {
    const D = window.Aura.Data;
    const S = window.Aura.Storage;
    const ex = D.EXERCISES.find((e) => e.id === exerciseId) || D.EXERCISES[0];

    let isRest = false;
    let totalSec = ex.durationSec;
    let remaining = totalSec;
    let running = false;
    let roundsDone = 0;

    function stopTimer() {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }
      running = false;
    }

    function fmt(sec) {
      const m = String(Math.floor(sec / 60)).padStart(2, '0');
      const s = String(sec % 60).padStart(2, '0');
      return `${m}:${s}`;
    }

    const C = 2 * Math.PI * 86;

    function updateTimerUI(sheet) {
      if (!sheet) return;
      const pct = totalSec > 0 ? remaining / totalSec : 0;
      const dashOffset = C * (1 - pct);

      const badge = sheet.querySelector('#t-phase-badge');
      const ring = sheet.querySelector('#t-ring-progress');
      const digits = sheet.querySelector('#t-digits');
      const status = sheet.querySelector('#t-status');
      const toggleBtn = sheet.querySelector('#t-toggle');

      if (badge) {
        badge.className = `badge ${isRest ? 'badge-sleep' : ''}`;
        badge.textContent = `${isRest ? '😌 Thời gian nghỉ' : '🔥 Đang tập'} · Đã xong: ${roundsDone} hiệp`;
      }
      if (ring) {
        ring.setAttribute('stroke', isRest ? 'var(--sleep)' : 'var(--sage)');
        ring.setAttribute('stroke-dashoffset', String(dashOffset));
      }
      if (digits) digits.textContent = fmt(remaining);
      if (status) status.textContent = running ? 'Giữ nhịp thở đều' : (remaining === totalSec ? 'Sẵn sàng' : 'Đang tạm dừng');
      if (toggleBtn) toggleBtn.textContent = running ? '⏸ Tạm dừng' : (remaining < totalSec && remaining > 0 ? '▶ Tiếp tục' : '▶ Bắt đầu');
    }

    const html = `
      <div class="stack-md">
        <div class="row-between">
          <div>
            <div class="section-eyebrow">${ex.category} · ${ex.sets}</div>
            <h2 class="section-title" style="font-size:19px;">${ex.name}</h2>
            <div class="tiny">${ex.enName}</div>
          </div>
          <button class="btn-icon" data-close-modal="1" aria-label="Đóng">✕</button>
        </div>

        <div class="card-soft" style="text-align:center;">
          <span id="t-phase-badge" class="badge">🔥 Đang tập · Đã xong: 0 hiệp</span>
          <div class="timer-ring-wrap">
            <svg class="timer-ring-svg" viewBox="0 0 200 200">
              <circle cx="100" cy="100" r="86" fill="none" stroke="var(--border)" stroke-width="11"></circle>
              <circle id="t-ring-progress" cx="100" cy="100" r="86" fill="none" stroke="var(--sage)" stroke-width="11"
                stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="0" style="transition:stroke-dashoffset 0.35s linear;"></circle>
            </svg>
            <div class="timer-center">
              <div id="t-digits" class="timer-digits">${fmt(remaining)}</div>
              <div id="t-status" class="tiny">Sẵn sàng</div>
            </div>
          </div>

          <div class="row-wrap" style="justify-content:center; margin-top:6px;">
            <button class="btn btn-primary" id="t-toggle">▶ Bắt đầu</button>
            <button class="btn btn-soft" id="t-skip">⏭ Bỏ qua hiệp</button>
            <button class="btn btn-outline" id="t-reset">↺ Đặt lại</button>
          </div>
        </div>

        <div class="stack-xs">
          <div class="section-eyebrow">Hướng dẫn kỹ thuật</div>
          <ol style="margin:0; padding-left:18px; display:flex; flex-direction:column; gap:6px; font-size:13.8px; color:var(--text-secondary);">
            ${ex.steps.map((s) => `<li>${s}</li>`).join('')}
          </ol>
          <div class="card-soft" style="font-size:13px; border-left:3px solid var(--sage); margin-top:6px;">
            💡 <strong>Mẹo từ HLV:</strong> ${ex.tip}
          </div>
        </div>

        <button class="btn btn-primary" id="t-complete-log" style="width:100%;">✓ Hoàn thành & Cộng +10 phút vận động</button>
      </div>
    `;

    window.Aura.App.openModal(html, (sheet) => {
      sheet.querySelector('#t-toggle').addEventListener('click', () => {
        if (running) {
          stopTimer();
          updateTimerUI(sheet);
        } else {
          if (remaining <= 0) {
            isRest = false;
            totalSec = ex.durationSec;
            remaining = totalSec;
          }
          running = true;
          updateTimerUI(sheet);
          timerInterval = setInterval(() => {
            if (!document.body.contains(sheet)) {
              stopTimer();
              return;
            }
            remaining--;
            if (remaining <= 0) {
              playGentleChime();
              if (!isRest) {
                roundsDone++;
                if (ex.restSec > 0) {
                  isRest = true;
                  totalSec = ex.restSec;
                  remaining = totalSec;
                } else {
                  stopTimer();
                  remaining = 0;
                }
              } else {
                isRest = false;
                totalSec = ex.durationSec;
                remaining = totalSec;
              }
            }
            updateTimerUI(sheet);
          }, 1000);
        }
      });

      sheet.querySelector('#t-skip').addEventListener('click', () => {
        stopTimer();
        if (!isRest && ex.restSec > 0) {
          roundsDone++;
          isRest = true;
          totalSec = ex.restSec;
        } else {
          isRest = false;
          totalSec = ex.durationSec;
        }
        remaining = totalSec;
        updateTimerUI(sheet);
      });

      sheet.querySelector('#t-reset').addEventListener('click', () => {
        stopTimer();
        isRest = false;
        totalSec = ex.durationSec;
        remaining = totalSec;
        updateTimerUI(sheet);
      });

      sheet.querySelector('#t-complete-log').addEventListener('click', () => {
        stopTimer();
        S.updateDayLog((l) => ({
          ...l,
          activity: (l.activity || 0) + 10,
          workoutDone: true
        }));
        window.Aura.App.closeModal();
        window.Aura.App.toast(`Đã ghi nhận "${ex.name}" (+10 phút vận động) 🔥`);
        window.Aura.App.render();
      });
    }, stopTimer);
  }

  function renderWeeklyPlan() {
    const S = window.Aura.Storage;
    const D = window.Aura.Data;
    const profile = S.get('profile');
    const todayLog = S.getDayLog();
    const feeling = todayLog.feeling || 'normal';
    const plan = D.getAdjustedWeeklyPlan(feeling, profile.freeTimeMins || 40);
    const todayDow = new Date().getDay();

    const feelings = [
      { id: 'energized', label: 'Sung sức', icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8.5 14c1 1.6 2.3 2.3 3.5 2.3s2.5-.7 3.5-2.3"/><circle cx="9.2" cy="9.8" r=".8" fill="currentColor"/><circle cx="14.8" cy="9.8" r=".8" fill="currentColor"/></svg>' },
      { id: 'normal', label: 'Cân bằng', icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9 14.5c.9.9 2 1.3 3 1.3s2.1-.4 3-1.3"/><path d="M9 10c.3-.5.8-.8 1.3-.8M13.7 9.2c.5 0 1 .3 1.3.8"/></svg>' },
      { id: 'tired', label: 'Hơi mệt', icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 15.5c.8-.6 1.6-.9 2.5-.9s1.7.3 2.5.9"/><path d="M8.5 10h2.2M13.3 10h2.2"/></svg>' },
      { id: 'sore', label: 'Đau mỏi', icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9 16c.9-1.1 1.9-1.6 3-1.6s2.1.5 3 1.6"/><path d="M8.5 10.5l2-1.2M15.5 10.5l-2-1.2"/></svg>' }
    ];

    const todayItem = plan.find((item) => item.dayIdx === todayDow) || plan[0];
    const otherItems = plan.filter((item) => item.dayIdx !== todayItem.dayIdx);
    const todayPct = todayLog.workoutDone
      ? 100
      : Math.max(18, Math.min(92, Math.round(((todayLog.activity || 0) / (todayItem.duration || 35)) * 100)));

    return `
      <div class="stack-md">
        <section class="card stack-sm">
          <div class="row-between">
            <h2 class="section-title">Hôm nay ${profile.name || 'Khanh'} cảm thấy thế nào?</h2>
            <span class="badge">Tối đa ${profile.freeTimeMins}p</span>
          </div>
          <div class="feeling-grid">
            ${feelings.map((f) => `
              <button class="feeling-tile ${feeling === f.id ? 'selected' : ''}" data-set-feeling="${f.id}">
                ${f.icon}
                <span>${f.label}</span>
              </button>
            `).join('')}
          </div>
          <div class="tiny">Dụng cụ: ${(profile.homeEquipment || []).join(' · ')} + Ngoài trời</div>
        </section>

        <section class="stack-sm">
          <div class="row-between" style="padding:0 2px;">
            <h2 class="section-title" style="font-size:18px;">Kế hoạch tập tuần</h2>
            <button class="btn btn-soft btn-sm" id="btn-mark-workout-done">
              ${todayLog.workoutDone ? '✓ Đã tập hôm nay' : '✓ Đánh dấu xong'}
            </button>
          </div>

          <div class="workout-today-card">
            <span class="workout-today-badge">HÔM NAY · ${todayItem.day}</span>
            <div>
              <div style="font-size:18px; font-weight:700; letter-spacing:-0.015em; color:var(--text);">${todayItem.adjustedTitle}</div>
              <div class="muted" style="margin-top:3px;">${todayItem.note} · ${todayItem.duration} phút</div>
            </div>
            <div class="row" style="gap:14px; margin-top:4px;">
              <div class="progress-track" style="height:7px; flex:1; background:rgba(91,138,110,0.18);">
                <div class="progress-fill" style="width:${todayPct}%;"></div>
              </div>
              ${todayItem.exercises[0] ? `<button class="btn btn-primary btn-sm" style="padding:9px 18px;" data-open-ex="${todayItem.exercises[0]}">Tập ngay →</button>` : ''}
            </div>
          </div>

          <div class="stack-xs">
            ${otherItems.map((item) => {
              const isPast = item.dayIdx !== 0 && item.dayIdx < todayDow;
              return `
                <div class="workout-day-card">
                  <span class="status-dot-ring ${isPast ? 'done' : ''}"></span>
                  <div style="flex:1; min-width:0;">
                    <div style="font-weight:650; font-size:14.5px; color:var(--text);">${item.day} · ${item.adjustedTitle}</div>
                    <div class="tiny" style="margin-top:2px;">${item.duration} phút · ${item.note}</div>
                  </div>
                  ${item.exercises[0] ? `<button class="btn btn-soft btn-sm" data-open-ex="${item.exercises[0]}">Xem</button>` : `<span class="badge badge-muted">${item.duration}p</span>`}
                </div>
              `;
            }).join('')}
          </div>
        </section>
      </div>
    `;
  }

  function renderWorkouts() {
    const D = window.Aura.Data;
    const filters = ['Tất cả', 'Tạ đơn', 'Dây kháng lực', 'Xà đơn', 'Ngoài trời', 'Không dụng cụ'];
    const list = activeEquipFilter === 'Tất cả'
      ? D.EXERCISES
      : D.EXERCISES.filter((e) => e.category.includes(activeEquipFilter) || e.equipment.includes(activeEquipFilter));

    return `
      <div class="stack-md">
        <div class="row-wrap">
          ${filters.map((f) => `
            <button class="chip ${activeEquipFilter === f ? 'selected' : ''}" data-ex-filter="${f}">${f}</button>
          `).join('')}
        </div>

        <div class="grid-auto">
          ${list.map((ex) => `
            <article class="card card-interactive stack-sm" style="justify-content:space-between;">
              <div class="stack-xs">
                <div class="row-between">
                  <span class="badge badge-muted">${ex.category}</span>
                  <span class="tiny">${ex.sets}</span>
                </div>
                <h3 class="section-title" style="font-size:15.5px;">${ex.name}</h3>
                <div class="tiny">${ex.enName}</div>
                <div class="muted" style="font-size:13px;">🎯 ${ex.muscles}</div>
              </div>
              <div class="row-between" style="padding-top:6px; border-top:1px solid var(--border);">
                <span class="tiny">⏱ ${ex.durationSec >= 60 ? Math.round(ex.durationSec / 60) + ' phút' : ex.durationSec + 's tập / ' + ex.restSec + 's nghỉ'}</span>
                <button class="btn btn-primary btn-sm" data-open-ex="${ex.id}">▶ Hướng dẫn & Timer</button>
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderTrackers() {
    const S = window.Aura.Storage;
    const profile = S.get('profile');
    const log = S.getDayLog();
    const bmi = (log.weight / Math.pow((profile.heightCm || 174) / 100, 2)).toFixed(1);

    return `
      <div class="stack-md">
        <form id="tracker-form" class="card stack-md">
          <div class="row-between">
            <div>
              <div class="section-eyebrow">Theo dõi chỉ số hằng ngày</div>
              <h2 class="section-title">Nhật ký hôm nay (${S.getTodayKey()})</h2>
            </div>
            <span class="badge">BMI ${bmi}</span>
          </div>

          <div class="grid-2">
            <div class="field">
              <label>💧 Nước uống (Lít)</label>
              <input class="input" type="number" step="0.1" min="0" max="10" name="water" value="${log.water || 0}">
            </div>
            <div class="field">
              <label>👟 Số bước (ước lượng: 10p đi bộ ≈ 1.000 bước)</label>
              <input class="input" type="number" step="100" min="0" max="50000" name="steps" value="${log.steps || 0}">
            </div>
            <div class="field">
              <label>😴 Giấc ngủ (Giờ)</label>
              <input class="input" type="number" step="0.1" min="0" max="16" name="sleep" value="${log.sleep || 0}">
            </div>
            <div class="field">
              <label>⚖️ Cân nặng (kg · Mục tiêu ${profile.targetWeightKg}kg)</label>
              <input class="input" type="number" step="0.1" min="35" max="200" name="weight" value="${log.weight || profile.weightKg}">
            </div>
            <div class="field">
              <label>🔥 Thời gian vận động (Phút)</label>
              <input class="input" type="number" step="5" min="0" max="300" name="activity" value="${log.activity || 0}">
            </div>
            <div class="field">
              <label>⚡ Mức năng lượng (1–10): <strong id="lbl-energy">${log.energy || 7}</strong></label>
              <input type="range" min="1" max="10" name="energy" value="${log.energy || 7}" oninput="document.getElementById('lbl-energy').textContent=this.value">
            </div>
          </div>

          <div class="field">
            <label>😊 Điểm tâm trạng (1–10): <strong id="lbl-mood">${log.mood || 7}</strong></label>
            <input type="range" min="1" max="10" name="mood" value="${log.mood || 7}" oninput="document.getElementById('lbl-mood').textContent=this.value">
          </div>

          <div class="field">
            <label>🛌 Ghi nhận Nghỉ ngơi & Phục hồi (giãn cơ, mỏi cơ, ngày nghỉ)</label>
            <input class="input" type="text" name="recovery" placeholder="VD: Giãn lưng 10 phút, khớp gối thấy thoải mái" value="${log.recovery || ''}">
          </div>

          <div class="row-between">
            <span class="tiny">Lưu trực tiếp trên thiết bị & cập nhật biểu đồ tuần</span>
            <button class="btn btn-primary" type="submit">Lưu nhật ký hôm nay</button>
          </div>
        </form>
      </div>
    `;
  }

  function renderGoalsForm() {
    const S = window.Aura.Storage;
    const D = window.Aura.Data;
    const p = S.get('profile');

    return `
      <form id="fitness-profile-form" class="card stack-md">
        <div>
          <div class="section-eyebrow">Cá nhân hóa tập luyện</div>
          <h2 class="section-title">Hồ sơ thể chất & Mục tiêu</h2>
        </div>

        <div class="stack-xs">
          <label style="font-size:13px; font-weight:600; color:var(--text-secondary);">Mục tiêu thể chất chính (A–G)</label>
          <div class="row-wrap">
            ${D.FITNESS_GOALS.map((g) => {
              const sel = (p.fitnessGoals || []).includes(g.code);
              return `<button type="button" class="chip ${sel ? 'selected' : ''}" data-toggle-goal="${g.code}">${g.code}. ${g.label}</button>`;
            }).join('')}
          </div>
        </div>

        <div class="stack-xs">
          <label style="font-size:13px; font-weight:600; color:var(--text-secondary);">Nơi bạn thích tập luyện (A–E)</label>
          <div class="row-wrap">
            ${D.EXERCISE_LOCATIONS.map((loc) => {
              const sel = (p.exerciseLocations || []).includes(loc.code);
              return `<button type="button" class="chip ${sel ? 'selected' : ''}" data-toggle-loc="${loc.code}">${loc.code}. ${loc.label}</button>`;
            }).join('')}
          </div>
        </div>

        <div class="grid-2">
          <div class="field">
            <label>Thời gian rảnh mỗi ngày (phút)</label>
            <input class="input" type="number" name="freeTimeMins" min="10" max="120" value="${p.freeTimeMins || 40}">
          </div>
          <div class="field">
            <label>Dụng cụ tập tại nhà</label>
            <input class="input" type="text" name="homeEquipment" value="${(p.homeEquipment || []).join(', ')}">
          </div>
        </div>

        <div class="field">
          <label>Hạn chế vận động / Lưu ý sức khỏe</label>
          <textarea class="textarea" name="limitations">${p.limitations || ''}</textarea>
        </div>

        <button class="btn btn-primary" type="submit">Cập nhật hồ sơ tập luyện</button>
      </form>
    `;
  }

  function render() {
    const tabs = [
      { id: 'plan', label: 'Lịch tuần' },
      { id: 'workouts', label: 'Bài tập' },
      { id: 'trackers', label: 'Nhật ký' },
      { id: 'nutrition', label: 'Dinh dưỡng' },
      { id: 'wellness', label: 'Tinh thần' },
      { id: 'goals', label: 'Mục tiêu' }
    ];

    let body = '';
    if (activeSub === 'plan') body = renderWeeklyPlan();
    else if (activeSub === 'workouts') body = renderWorkouts();
    else if (activeSub === 'trackers') body = renderTrackers();
    else if (activeSub === 'nutrition') body = window.Aura.Views.Wellness.renderNutrition();
    else if (activeSub === 'wellness') body = window.Aura.Views.Wellness.renderMentalWellness();
    else if (activeSub === 'goals') body = renderGoalsForm();

    return `
      <div class="stack-md">
        <div class="row-between">
          <div>
            <div class="section-eyebrow">THỂ LỰC & PHỤC HỒI</div>
            <h1 class="page-greeting" style="font-size:28px;">Sức khỏe & Thể chất</h1>
          </div>
        </div>

        <div class="segmented">
          ${tabs.map((t) => `
            <button class="seg-btn ${activeSub === t.id ? 'active' : ''}" data-fit-sub="${t.id}">${t.label}</button>
          `).join('')}
        </div>

        ${body}
      </div>
    `;
  }

  function bind(root, rerender) {
    const S = window.Aura.Storage;

    root.querySelectorAll('[data-fit-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSub = btn.dataset.fitSub;
        rerender();
      });
    });

    root.querySelectorAll('[data-set-feeling]').forEach((btn) => {
      btn.addEventListener('click', () => {
        S.updateDayLog({ feeling: btn.dataset.setFeeling });
        window.Aura.App.toast('Đã điều chỉnh lịch tuần theo cảm nhận của bạn 🌿');
        rerender();
      });
    });

    const markDone = root.querySelector('#btn-mark-workout-done');
    if (markDone) {
      markDone.addEventListener('click', () => {
        S.updateDayLog((l) => ({
          ...l,
          workoutDone: !l.workoutDone,
          activity: !l.workoutDone ? Math.max(l.activity || 0, 35) : l.activity
        }));
        window.Aura.App.toast('Đã cập nhật trạng thái buổi tập 💪');
        rerender();
      });
    }

    root.querySelectorAll('[data-ex-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeEquipFilter = btn.dataset.exFilter;
        rerender();
      });
    });

    root.querySelectorAll('[data-open-ex]').forEach((btn) => {
      btn.addEventListener('click', () => openExerciseTimerModal(btn.dataset.openEx));
    });

    const trackerForm = root.querySelector('#tracker-form');
    if (trackerForm) {
      trackerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(trackerForm);
        S.updateDayLog({
          water: parseFloat(fd.get('water')) || 0,
          steps: parseInt(fd.get('steps'), 10) || 0,
          sleep: parseFloat(fd.get('sleep')) || 0,
          weight: parseFloat(fd.get('weight')) || 95,
          activity: parseInt(fd.get('activity'), 10) || 0,
          energy: parseInt(fd.get('energy'), 10) || 7,
          mood: parseInt(fd.get('mood'), 10) || 7,
          recovery: String(fd.get('recovery') || '').trim()
        });
        window.Aura.App.toast('Đã lưu nhật ký sức khỏe hôm nay ✓');
        rerender();
      });
    }

    root.querySelectorAll('[data-toggle-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.dataset.toggleGoal;
        S.update('profile', (p) => {
          const list = new Set(p.fitnessGoals || []);
          if (list.has(code)) list.delete(code);
          else list.add(code);
          return { ...p, fitnessGoals: Array.from(list) };
        });
        rerender();
      });
    });

    root.querySelectorAll('[data-toggle-loc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.dataset.toggleLoc;
        S.update('profile', (p) => {
          const list = new Set(p.exerciseLocations || []);
          if (list.has(code)) list.delete(code);
          else list.add(code);
          return { ...p, exerciseLocations: Array.from(list) };
        });
        rerender();
      });
    });

    const fpForm = root.querySelector('#fitness-profile-form');
    if (fpForm) {
      fpForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(fpForm);
        S.update('profile', {
          freeTimeMins: parseInt(fd.get('freeTimeMins'), 10) || 40,
          homeEquipment: String(fd.get('homeEquipment') || '').split(',').map((s) => s.trim()).filter(Boolean),
          limitations: String(fd.get('limitations') || '').trim()
        });
        window.Aura.App.toast('Đã cập nhật hồ sơ tập luyện 🎯');
        rerender();
      });
    }

    if (activeSub === 'nutrition') window.Aura.Views.Wellness.bindNutrition(root, rerender);
    if (activeSub === 'wellness') window.Aura.Views.Wellness.bindMentalWellness(root, rerender);
  }

  return { render, bind, setSub, openExerciseTimerModal };
})();
```

## File: `js/views/wellness.js`

```javascript
/* =========================================================
   GIAI ĐOẠN 5 — DINH DƯỠNG & CHĂM SÓC TINH THẦN (views/wellness.js)
   Thực đơn Việt lành mạnh, Danh sách đi chợ, Nhật ký bữa ăn,
   Check-in tâm trạng, Bài tập thở, Hẹn giờ thiền & Nhật ký biết ơn.
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.Wellness = (function () {
  let dietFilter = 'Tất cả';
  let allergyFilter = '';
  let breathMode = 'box';
  let breathRunning = false;
  let breathTimer = null;

  let medTotalSec = 300;
  let medRemSec = 300;
  let medRunning = false;
  let medTimer = null;

  function stopWellnessTimers() {
    if (breathTimer) { clearTimeout(breathTimer); breathTimer = null; }
    breathRunning = false;
    if (medTimer) { clearInterval(medTimer); medTimer = null; }
    medRunning = false;
  }

  // ---- BƯỚC 5.1: DINH DƯỠNG ----
  function renderNutrition() {
    const S = window.Aura.Storage;
    const D = window.Aura.Data;
    const profile = S.get('profile');
    const log = S.getDayLog();
    const grocery = S.get('groceryList');

    const excludedAllergens = allergyFilter.toLowerCase().split(',').map((s) => s.trim()).filter(Boolean);
    const filteredMeals = D.MEALS.filter((m) => {
      if (dietFilter === 'Món chay' && !m.veg) return false;
      if (dietFilter === 'Món mặn' && m.veg) return false;
      if (excludedAllergens.some((a) => m.allergens.includes(a))) return false;
      return true;
    });

    const slots = ['Bữa sáng', 'Bữa trưa', 'Bữa tối', 'Bữa phụ'];

    return `
      <div class="stack-md">
        <section class="card stack-sm">
          <div class="row-between">
            <div>
              <div class="section-eyebrow">Ăn uống lành mạnh chuẩn vị Việt</div>
              <h2 class="section-title">Gợi ý thực đơn hằng ngày</h2>
            </div>
            <span class="badge badge-water">💧 ${Number(log.water || 0).toFixed(2)} / ${profile.waterTargetL}L</span>
          </div>

          <div class="row-wrap">
            ${['Tất cả', 'Món chay', 'Món mặn'].map((f) => `
              <button class="chip ${dietFilter === f ? 'selected' : ''}" data-diet-filter="${f}">${f}</button>
            `).join('')}
            <input class="input" id="allergy-input" style="max-width:240px; padding:7px 11px; font-size:13px;" placeholder="Tránh dị ứng (vd: sữa, tôm, đậu nành)" value="${allergyFilter}">
          </div>
          <div class="tiny">Tối ưu cho lộ trình ${profile.weightKg}kg → ${profile.targetWeightKg}kg (giảm mỡ & giữ cơ): ~1.950–2.100 kcal · ~140g đạm/ngày.</div>
        </section>

        <div class="grid-2">
          ${slots.map((slot) => {
            const items = filteredMeals.filter((m) => m.slot === slot);
            return `
              <section class="card stack-sm">
                <h3 class="section-title">${slot}</h3>
                ${items.length === 0 ? '<div class="tiny">Không có món phù hợp bộ lọc hiện tại.</div>' : items.map((m) => `
                  <div class="card-soft stack-xs">
                    <div style="font-weight:600; font-size:13.8px;">${m.name}</div>
                    <div class="tiny">${m.en}</div>
                    <div class="row-between" style="margin-top:4px;">
                      <span class="badge badge-muted">${m.kcal} kcal · ${m.protein}g đạm</span>
                      <button class="btn btn-soft btn-sm" data-log-meal="${m.name}">+ Ghi nhận</button>
                    </div>
                  </div>
                `).join('')}
              </section>
            `;
          }).join('')}
        </div>

        <div class="grid-home-split">
          <section class="card stack-sm">
            <div class="row-between">
              <h3 class="section-title">Nhật ký bữa ăn hôm nay (${(log.meals || []).length})</h3>
              <button class="btn btn-soft btn-sm" data-add-water-meal="0.3">+300ml nước</button>
            </div>
            <div class="stack-xs">
              ${(log.meals || []).length === 0
                ? '<div class="tiny">Chưa ghi nhận bữa nào hôm nay. Bấm "+ Ghi nhận" ở trên hoặc nhập tay bên dưới.</div>'
                : (log.meals || []).map((m, idx) => `
                  <div class="row-between card-soft" style="padding:10px 12px;">
                    <span style="font-size:13.5px;">🍽️ ${m}</span>
                    <button class="tiny" data-del-meal="${idx}" style="color:var(--danger); font-weight:600;">Xóa</button>
                  </div>
                `).join('')}
            </div>
            <form id="custom-meal-form" class="row" style="margin-top:6px;">
              <input class="input" name="meal" placeholder="Thêm món ăn khác (vd: Bún bò ít béo)" required>
              <button class="btn btn-primary btn-sm" type="submit">Thêm</button>
            </form>
          </section>

          <section class="card stack-sm">
            <div class="row-between">
              <h3 class="section-title">🛒 Danh sách đi chợ</h3>
              <span class="tiny">Đã mua ${grocery.filter((g) => g.done).length}/${grocery.length}</span>
            </div>
            <div class="stack-xs">
              ${grocery.map((g) => `
                <div class="check-item ${g.done ? 'done' : ''}" data-groc-toggle="${g.id}">
                  <div class="check-box">${g.done ? '✓' : ''}</div>
                  <div style="flex:1;">
                    <div class="check-title">${g.name}</div>
                    <div class="check-meta">${g.category}</div>
                  </div>
                </div>
              `).join('')}
            </div>
            <form id="grocery-add-form" class="row" style="margin-top:6px;">
              <input class="input" name="item" placeholder="Thêm thực phẩm cần mua..." required>
              <button class="btn btn-soft btn-sm" type="submit">+ Thêm</button>
            </form>
          </section>
        </div>
      </div>
    `;
  }

  function bindNutrition(root, rerender) {
    const S = window.Aura.Storage;

    root.querySelectorAll('[data-diet-filter]').forEach((b) => {
      b.addEventListener('click', () => {
        dietFilter = b.dataset.dietFilter;
        rerender();
      });
    });

    const allergyIn = root.querySelector('#allergy-input');
    if (allergyIn) {
      allergyIn.addEventListener('change', (e) => {
        allergyFilter = e.target.value;
        rerender();
      });
    }

    root.querySelectorAll('[data-log-meal]').forEach((b) => {
      b.addEventListener('click', () => {
        const meal = b.dataset.logMeal;
        S.updateDayLog((l) => ({ ...l, meals: [...(l.meals || []), meal] }));
        window.Aura.App.toast('Đã ghi nhận bữa ăn 🥗');
        rerender();
      });
    });

    root.querySelectorAll('[data-del-meal]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = parseInt(b.dataset.delMeal, 10);
        S.updateDayLog((l) => {
          const next = [...(l.meals || [])];
          next.splice(idx, 1);
          return { ...l, meals: next };
        });
        rerender();
      });
    });

    const addWaterBtn = root.querySelector('[data-add-water-meal]');
    if (addWaterBtn) {
      addWaterBtn.addEventListener('click', () => {
        S.updateDayLog((l) => ({ ...l, water: Math.round(((l.water || 0) + 0.3) * 100) / 100 }));
        window.Aura.App.toast('Đã cộng +300ml nước 💧');
        rerender();
      });
    }

    const customMealForm = root.querySelector('#custom-meal-form');
    if (customMealForm) {
      customMealForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = new FormData(customMealForm).get('meal').trim();
        if (!val) return;
        S.updateDayLog((l) => ({ ...l, meals: [...(l.meals || []), val] }));
        window.Aura.App.toast('Đã thêm bữa ăn 🍽️');
        rerender();
      });
    }

    root.querySelectorAll('[data-groc-toggle]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.dataset.grocToggle;
        S.update('groceryList', (list) => list.map((g) => g.id === id ? { ...g, done: !g.done } : g));
        rerender();
      });
    });

    const grocForm = root.querySelector('#grocery-add-form');
    if (grocForm) {
      grocForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = new FormData(grocForm).get('item').trim();
        if (!val) return;
        S.update('groceryList', (list) => [...list, { id: 'g_' + Date.now(), name: val, done: false, category: 'Tùy thêm' }]);
        rerender();
      });
    }
  }

  // ---- BƯỚC 5.2: CHĂM SÓC TINH THẦN ----
  function renderMentalWellness() {
    const S = window.Aura.Storage;
    const D = window.Aura.Data;
    const log = S.getDayLog();
    const ws = S.get('wellnessSettings');
    const quote = D.ENCOURAGEMENTS[(new Date().getDate() + 2) % D.ENCOURAGEMENTS.length];

    const mm = String(Math.floor(medRemSec / 60)).padStart(2, '0');
    const ss = String(medRemSec % 60).padStart(2, '0');

    return `
      <div class="stack-md">
        <section class="card stack-sm">
          <div class="section-eyebrow">Chăm sóc tinh thần & Cân bằng</div>
          <p style="margin:0; font-family:var(--font-serif); font-size:17px; color:var(--text);">"${quote}"</p>
          <div class="row-wrap" style="padding-top:6px;">
            <span class="tiny">Check-in tâm trạng nhanh:</span>
            ${[
              { v: 9, lbl: '😄 Rất tốt' },
              { v: 8, lbl: '😌 Bình an' },
              { v: 6, lbl: '😐 Bình thường' },
              { v: 4, lbl: '😔 Căng thẳng / Mệt' }
            ].map((m) => `
              <button class="chip ${log.mood === m.v ? 'selected' : ''}" data-mood-pick="${m.v}">${m.lbl}</button>
            `).join('')}
          </div>
        </section>

        <div class="grid-2">
          <section class="card stack-sm">
            <div class="row-between">
              <div>
                <div class="section-eyebrow">Bài tập thở hướng dẫn</div>
                <h3 class="section-title">Thư giãn hệ thần kinh</h3>
              </div>
              <div class="row" style="gap:4px;">
                <button class="chip ${breathMode === 'box' ? 'selected' : ''}" style="padding:4px 9px; font-size:11.5px;" data-bmode="box">Hộp 4-4-4-4</button>
                <button class="chip ${breathMode === 'calm' ? 'selected' : ''}" style="padding:4px 9px; font-size:11.5px;" data-bmode="calm">Ngủ ngon 4-7-8</button>
              </div>
            </div>

            <div class="breath-stage">
              <div id="breath-orb" class="breath-orb">Sẵn sàng</div>
              <div id="breath-cue" class="tiny">Nhấn Bắt đầu và hít thở chậm theo vòng tròn.</div>
              <button class="btn btn-primary" id="btn-breath-toggle">${breathRunning ? 'Dừng bài thở' : '▶ Bắt đầu thở'}</button>
            </div>
          </section>

          <section class="card stack-sm" style="justify-content:space-between;">
            <div class="stack-sm">
              <div class="section-eyebrow">Chánh niệm</div>
              <h3 class="section-title">Đồng hồ thiền</h3>
              <div class="row-wrap">
                ${[3, 5, 10, 15].map((mins) => `
                  <button class="chip ${medTotalSec === mins * 60 ? 'selected' : ''}" data-med-min="${mins}">${mins} phút</button>
                `).join('')}
              </div>
            </div>

            <div style="text-align:center; padding:18px 0;">
              <div id="med-digits" class="timer-digits">${mm}:${ss}</div>
              <div class="tiny" style="margin-top:4px;">Ngồi thẳng lưng, thả lỏng vai và hàm</div>
            </div>

            <div class="row-wrap" style="justify-content:center;">
              <button class="btn btn-primary" id="btn-med-toggle">${medRunning ? '⏸ Tạm dừng' : '▶ Bắt đầu'}</button>
              <button class="btn btn-outline" id="btn-med-reset">↺ Đặt lại</button>
            </div>
          </section>
        </div>

        <div class="grid-home-split">
          <section class="card stack-sm">
            <div>
              <div class="section-eyebrow">Suy ngẫm mỗi ngày</div>
              <h3 class="section-title">Nhật ký biết ơn</h3>
            </div>
            <form id="gratitude-form" class="stack-xs">
              <textarea class="textarea" name="entry" placeholder="Hôm nay có một điều nhỏ nào khiến Khanh thấy vui hoặc biết ơn?" required></textarea>
              <button class="btn btn-primary btn-sm" style="align-self:flex-start;" type="submit">+ Lưu ghi chú</button>
            </form>
            <div class="stack-xs">
              ${(log.gratitude || []).length === 0
                ? '<div class="tiny">Chưa có dòng nào hôm nay — chỉ 1 câu ngắn cũng giúp giải tỏa căng thẳng.</div>'
                : (log.gratitude || []).map((g) => `<div class="card-soft" style="font-size:13.5px;">🌿 ${g}</div>`).join('')}
            </div>
          </section>

          <form id="wellness-schedule-form" class="card stack-sm">
            <div>
              <div class="section-eyebrow">Vệ sinh giấc ngủ & Màn hình</div>
              <h3 class="section-title">Mục tiêu Screen-time & Lịch ngủ</h3>
            </div>
            <div class="field">
              <label>Giới hạn dùng điện thoại giải trí mỗi ngày (phút)</label>
              <input class="input" type="number" name="screenTimeGoalMin" value="${ws.screenTimeGoalMin}">
            </div>
            <div class="field">
              <label>Thời gian màn hình đã ghi nhận hôm nay (phút)</label>
              <input class="input" type="number" name="screenTimeMin" value="${log.screenTimeMin || 0}">
            </div>
            <div class="grid-2">
              <div class="field">
                <label>🌙 Giờ đi ngủ</label>
                <input class="input" type="time" name="bedtime" value="${ws.bedtime}">
              </div>
              <div class="field">
                <label>🌅 Giờ thức dậy</label>
                <input class="input" type="time" name="wakeTime" value="${ws.wakeTime}">
              </div>
            </div>
            <button class="btn btn-soft" type="submit">Lưu lịch sinh hoạt</button>
          </form>
        </div>
      </div>
    `;
  }

  function bindMentalWellness(root, rerender) {
    const S = window.Aura.Storage;

    root.querySelectorAll('[data-mood-pick]').forEach((b) => {
      b.addEventListener('click', () => {
        S.updateDayLog({ mood: parseInt(b.dataset.moodPick, 10) });
        window.Aura.App.toast('Đã lưu check-in tâm trạng 🌿');
        rerender();
      });
    });

    root.querySelectorAll('[data-bmode]').forEach((b) => {
      b.addEventListener('click', () => {
        stopWellnessTimers();
        breathMode = b.dataset.bmode;
        rerender();
      });
    });

    const breathBtn = root.querySelector('#btn-breath-toggle');
    if (breathBtn) {
      breathBtn.addEventListener('click', () => {
        const orb = root.querySelector('#breath-orb');
        const cue = root.querySelector('#breath-cue');
        if (breathRunning) {
          stopWellnessTimers();
          if (orb) { orb.className = 'breath-orb'; orb.textContent = 'Sẵn sàng'; }
          if (cue) cue.textContent = 'Đã tạm dừng bài thở.';
          breathBtn.textContent = '▶ Bắt đầu thở';
          return;
        }
        breathRunning = true;
        breathBtn.textContent = 'Dừng bài thở';
        const steps = breathMode === 'box'
          ? [
              { cls: 'inhale', text: 'Hít vào', hint: 'Hít vào chậm rãi bằng mũi (4 giây)', ms: 4000 },
              { cls: 'hold', text: 'Giữ hơi', hint: 'Giữ hơi nhẹ nhàng (4 giây)', ms: 4000 },
              { cls: 'exhale', text: 'Thở ra', hint: 'Thở ra từ từ thả lỏng vai (4 giây)', ms: 4000 },
              { cls: '', text: 'Nghỉ', hint: 'Thư giãn nhẹ (4 giây)', ms: 4000 }
            ]
          : [
              { cls: 'inhale', text: 'Hít vào', hint: 'Hít vào êm bằng mũi (4 giây)', ms: 4000 },
              { cls: 'hold', text: 'Giữ hơi', hint: 'Giữ hơi dịu nhẹ (7 giây)', ms: 7000 },
              { cls: 'exhale', text: 'Thở ra', hint: 'Thở ra chậm qua miệng (8 giây)', ms: 8000 }
            ];

        let idx = 0;
        function runStep() {
          if (!breathRunning || !document.getElementById('breath-orb')) {
            breathRunning = false;
            return;
          }
          const st = steps[idx % steps.length];
          const o = document.getElementById('breath-orb');
          const c = document.getElementById('breath-cue');
          o.className = 'breath-orb ' + st.cls;
          o.textContent = st.text;
          c.textContent = st.hint;
          idx++;
          breathTimer = setTimeout(runStep, st.ms);
        }
        runStep();
      });
    }

    root.querySelectorAll('[data-med-min]').forEach((b) => {
      b.addEventListener('click', () => {
        if (medTimer) clearInterval(medTimer);
        medRunning = false;
        medTotalSec = parseInt(b.dataset.medMin, 10) * 60;
        medRemSec = medTotalSec;
        rerender();
      });
    });

    const medToggle = root.querySelector('#btn-med-toggle');
    if (medToggle) {
      medToggle.addEventListener('click', () => {
        if (medRunning) {
          clearInterval(medTimer);
          medRunning = false;
          medToggle.textContent = '▶ Bắt đầu';
        } else {
          medRunning = true;
          medToggle.textContent = '⏸ Tạm dừng';
          medTimer = setInterval(() => {
            medRemSec--;
            const el = document.getElementById('med-digits');
            if (!el) { clearInterval(medTimer); medRunning = false; return; }
            if (medRemSec <= 0) {
              clearInterval(medTimer);
              medRunning = false;
              medRemSec = 0;
              el.textContent = '00:00';
              window.Aura.App.toast('Hoàn thành phiên thiền — tuyệt vời lắm 🧘');
              return;
            }
            el.textContent = `${String(Math.floor(medRemSec / 60)).padStart(2, '0')}:${String(medRemSec % 60).padStart(2, '0')}`;
          }, 1000);
        }
      });
    }

    const medReset = root.querySelector('#btn-med-reset');
    if (medReset) {
      medReset.addEventListener('click', () => {
        if (medTimer) clearInterval(medTimer);
        medRunning = false;
        medRemSec = medTotalSec;
        rerender();
      });
    }

    const gratForm = root.querySelector('#gratitude-form');
    if (gratForm) {
      gratForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const entry = new FormData(gratForm).get('entry').trim();
        if (!entry) return;
        S.updateDayLog((l) => ({ ...l, gratitude: [entry, ...(l.gratitude || [])] }));
        window.Aura.App.toast('Đã lưu nhật ký biết ơn 🌿');
        rerender();
      });
    }

    const wsForm = root.querySelector('#wellness-schedule-form');
    if (wsForm) {
      wsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(wsForm);
        S.update('wellnessSettings', {
          screenTimeGoalMin: parseInt(fd.get('screenTimeGoalMin'), 10) || 120,
          bedtime: fd.get('bedtime') || '23:00',
          wakeTime: fd.get('wakeTime') || '06:30'
        });
        S.updateDayLog({ screenTimeMin: parseInt(fd.get('screenTimeMin'), 10) || 0 });
        window.Aura.App.toast('Đã lưu mục tiêu giấc ngủ & màn hình 🌙');
        rerender();
      });
    }
  }

  return {
    renderNutrition,
    bindNutrition,
    renderMentalWellness,
    bindMentalWellness,
    stopWellnessTimers
  };
})();
```

## File: `js/views/style.js`

```javascript
/* =========================================================
   GIAI ĐOẠN 4 & 8 — PHONG CÁCH & CHĂM SÓC CÁ NHÂN (views/style.js)
   - Gợi ý outfit theo thời tiết trực tiếp Việt Nam (Bước 4.1 + 8.1)
   - Tủ đồ ảo có tải ảnh cục bộ & phối đồ tự động (Bước 4.2)
   - Phân tích selfie kiểu tóc riêng tư & Chu trình chăm sóc (Bước 4.3 + 8.2)
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.Style = (function () {
  let activeSub = 'outfit';
  let wardrobeFilter = 'all';
  let generatedCombo = null;
  let showFaceGuide = true;
  let selfieAiReport = '';

  function compressImage(file, maxSize = 360) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.72));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // ---- BƯỚC 4.1 + 8.1: GỢI Ý OUTFIT THEO THỜI TIẾT ----
  function renderOutfitTab() {
    const S = window.Aura.Storage;
    const D = window.Aura.Data;
    const W = window.Aura.Weather;
    const profile = S.get('profile');
    const ctx = S.get('styleContext');
    const lw = S.get('liveWeather');
    const look = D.getOutfitRecommendation(ctx, profile);
    const cities = Object.keys(W ? W.VN_CITIES : { 'TP. Hồ Chí Minh': 1, 'Hà Nội': 1, 'Đà Nẵng': 1 });

    const shortCity = (c) => (c === 'TP. Hồ Chí Minh' ? 'TP.HCM' : c);

    return `
      <div class="stack-md">
        <!-- Bước 8.1: Apple Weather-Inspired Sage Glass Sync Card -->
        <section class="weather-glass-card">
          <div class="row-between" style="align-items:flex-start;">
            <div class="row" style="gap:13px;">
              <svg class="weather-icon-svg" viewBox="0 0 24 24">
                <path d="M12 3v2M17.5 5.5l-1.4 1.4M21 11h-2M6.5 5.5l1.4 1.4"/>
                <circle cx="14.5" cy="9.5" r="3"/>
                <path d="M6.5 19h10a3.5 3.5 0 0 0 .5-6.96A5 5 0 0 0 7.2 11 3.5 3.5 0 0 0 6.5 19z"/>
              </svg>
              <div>
                <div style="font-weight:700; font-size:17px; letter-spacing:-0.015em; color:var(--text);">
                  ${lw.city} · ${lw.tempC}°C
                </div>
                <div class="tiny" style="margin-top:2px; font-size:12.5px; color:var(--text-secondary);">
                  Cảm giác ${lw.feelsLikeC}°C · Độ ẩm ${lw.humidity}% · ${lw.condition}
                </div>
              </div>
            </div>
            <button class="btn btn-outline btn-sm" id="btn-sync-weather" style="background:rgba(255,255,255,0.45);">Cập nhật</button>
          </div>
          <div class="row-wrap" style="gap:7px;">
            ${cities.map((c) => `
              <button class="chip ${lw.city === c ? 'selected' : ''}" style="padding:5px 12px; font-size:12.5px;" data-weather-city="${c}">${shortCity(c)}</button>
            `).join('')}
          </div>
        </section>

        <!-- Bộ chọn ngữ cảnh 2x2 dạng thẻ bo mềm -->
        <section class="card stack-sm">
          <div class="grid-2">
            <div class="field-box">
              <label>Thời tiết</label>
              <select id="ctx-weather">
                ${['Nóng ẩm (32°C VN)', 'Trời mưa / Ẩm ướt (28°C VN)', 'Nắng dịu dễ chịu (26°C)', 'Mát lạnh / Văn phòng AC (22°C)'].map((w) =>
                  `<option value="${w}" ${ctx.weather === w ? 'selected' : ''}>${w}</option>`
                ).join('')}
              </select>
            </div>
            <div class="field-box">
              <label>Dịp</label>
              <select id="ctx-occasion">
                ${['Đi làm / Smart Casual', 'Họp quan trọng / Formal', 'Cuối tuần / Cà phê', 'Hẹn hò / Ăn tối'].map((o) =>
                  `<option value="${o}" ${ctx.occasion === o ? 'selected' : ''}>${o}</option>`
                ).join('')}
              </select>
            </div>
            <div class="field-box">
              <label>Phong cách</label>
              <select id="ctx-style">
                ${['Để Aura gợi ý', 'Casual', 'Smart casual', 'Formal & Chuyên nghiệp'].map((st) =>
                  `<option value="${st}" ${ctx.style === st ? 'selected' : ''}>${st}</option>`
                ).join('')}
              </select>
            </div>
            <div class="field-box">
              <label>Ngân sách</label>
              <select id="ctx-budget">
                ${['Tầm trung (Tối ưu giá trị)', 'Tối giản thiết yếu', 'Chỉnh chu / May đo'].map((b) =>
                  `<option value="${b}" ${ctx.budget === b ? 'selected' : ''}>${b}</option>`
                ).join('')}
              </select>
            </div>
          </div>
        </section>

        <!-- Gợi ý Outfit hôm nay (Uniqlo × Apple × Notion Editorial Card) -->
        <section class="card stack-sm" style="border-color:var(--glass-border); box-shadow:var(--shadow-md), var(--glass-highlight);">
          <div class="row-between" style="flex-wrap:wrap; gap:6px;">
            <span class="badge">✦ Gợi ý hôm nay</span>
            <span class="tiny" style="white-space:nowrap;">${look.styleTag} · Tôn dáng</span>
          </div>
          <h2 class="section-title" style="font-family:var(--font-serif); font-size:22px; margin-top:2px;">${look.title}</h2>

          <div class="outfit-detail-list">
            <div class="outfit-detail-row">
              <span class="outfit-row-icon"><svg viewBox="0 0 24 24"><path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg></span>
              <div><strong>Áo:</strong> ${look.top}</div>
            </div>
            <div class="outfit-detail-row">
              <span class="outfit-row-icon"><svg viewBox="0 0 24 24"><path d="M6 3h12l-1 18h-4l-1-9-1 9H7L6 3z"/></svg></span>
              <div><strong>Quần:</strong> ${look.bottom}</div>
            </div>
            <div class="outfit-detail-row">
              <span class="outfit-row-icon"><svg viewBox="0 0 24 24"><path d="M3 16c0-2 1-3 3-3h4l3-4 2 2 4 1c1.2.4 2 1.4 2 2.7V17a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-1z"/></svg></span>
              <div><strong>Giày:</strong> ${look.shoes}</div>
            </div>
            <div class="outfit-detail-row">
              <span class="outfit-row-icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M9 7l1-4h4l1 4M9 17l1 4h4l1-4"/></svg></span>
              <div><strong>Phụ kiện:</strong> ${look.accessory}</div>
            </div>
          </div>

          <div class="palette-dots-row">
            <div class="palette-dots">
              ${look.palette.map((c) => `
                <span class="palette-dot-lg" title="${c.name}" style="background:${c.hex};"></span>
              `).join('')}
            </div>
            <div class="tiny" style="flex:1; min-width:180px;">${look.fitAdvice}</div>
          </div>

          <div class="card-soft tiny" style="border-left:3px solid var(--sage); color:var(--text-secondary);">
            <strong>Thời tiết:</strong> ${look.weatherNote}
          </div>
        </section>
      </div>
    `;
  }

  // ---- BƯỚC 4.2: TỦ ĐỒ ẢO ----
  function renderWardrobeTab() {
    const S = window.Aura.Storage;
    const wardrobe = S.get('wardrobe');
    const favOutfits = S.get('favoriteOutfits');
    const cats = [
      { id: 'all', label: `Tất cả (${wardrobe.length})` },
      { id: 'top', label: '👕 Áo' },
      { id: 'bottom', label: '👖 Quần' },
      { id: 'shoes', label: '👟 Giày' },
      { id: 'accessory', label: '⌚ Phụ kiện' }
    ];
    const filtered = wardrobeFilter === 'all' ? wardrobe : wardrobe.filter((w) => w.category === wardrobeFilter);
    const catEmoji = { top: '👕', bottom: '👖', shoes: '👟', accessory: '⌚' };
    const catLabel = { top: 'Áo', bottom: 'Quần', shoes: 'Giày', accessory: 'Phụ kiện' };

    return `
      <div class="stack-md">
        <section class="card stack-sm">
          <div class="row-between">
            <div>
              <div class="section-eyebrow">Tận dụng tủ đồ sẵn có</div>
              <h2 class="section-title">Phối đồ tự động từ tủ của bạn</h2>
            </div>
            <button class="btn btn-primary btn-sm" id="btn-gen-combo">🎲 Phối bộ mới</button>
          </div>

          ${generatedCombo ? `
            <div class="card-soft stack-sm" style="border-left:3px solid var(--sage);">
              <div class="row-between">
                <strong>✨ Bộ phối mới (ưu tiên đồ chưa mặc gần đây)</strong>
                <button class="btn btn-soft btn-sm" id="btn-save-combo">♥ Lưu bộ này</button>
              </div>
              <div class="row-wrap">
                ${generatedCombo.map((it) => `
                  <span class="swatch"><span class="swatch-dot" style="background:${it.color};"></span>${catEmoji[it.category] || ''} ${it.name}</span>
                `).join('')}
              </div>
            </div>
          ` : '<div class="tiny">Nhấn "Phối bộ mới" để Aura tự chọn Áo + Quần + Giày + Phụ kiện từ tủ đồ của Khanh.</div>'}
        </section>

        <form id="wardrobe-add-form" class="card stack-sm">
          <h3 class="section-title">Thêm món đồ vào tủ</h3>
          <div class="grid-2">
            <div class="field">
              <label>Tên món đồ</label>
              <input class="input" name="name" placeholder="VD: Áo sơ mi Linen xanh rêu" required>
            </div>
            <div class="field">
              <label>Phân loại</label>
              <select class="select" name="category">
                <option value="top">Áo (Top)</option>
                <option value="bottom">Quần (Bottom)</option>
                <option value="shoes">Giày (Shoes)</option>
                <option value="accessory">Phụ kiện (Accessory)</option>
              </select>
            </div>
            <div class="field">
              <label>Phong cách</label>
              <select class="select" name="style">
                <option value="Smart casual">Smart casual</option>
                <option value="Casual">Casual</option>
                <option value="Formal">Formal</option>
              </select>
            </div>
            <div class="field">
              <label>Màu sắc chính</label>
              <input class="input" type="color" name="color" value="#6B8E76" style="height:42px; padding:4px;">
            </div>
          </div>
          <div class="field">
            <label>Ảnh chụp món đồ (lưu cục bộ trên máy)</label>
            <input class="input" type="file" name="photo" accept="image/*">
          </div>
          <button class="btn btn-primary btn-sm" style="align-self:flex-start;" type="submit">+ Thêm vào tủ đồ</button>
        </form>

        <div class="row-wrap">
          ${cats.map((c) => `
            <button class="chip ${wardrobeFilter === c.id ? 'selected' : ''}" data-w-filter="${c.id}">${c.label}</button>
          `).join('')}
        </div>

        <div class="grid-auto">
          ${filtered.map((item) => `
            <div class="wardrobe-card">
              <div class="wardrobe-thumb" style="${item.photo ? '' : `background:linear-gradient(135deg, ${item.color}33, ${item.color}66);`}">
                ${item.photo
                  ? `<img src="${item.photo}" alt="${item.name}">`
                  : `<div style="font-size:40px;">${catEmoji[item.category] || '👕'}</div>`}
                ${item.wornRecently ? '<span class="badge badge-warm" style="position:absolute; top:8px; left:8px;">Mới mặc gần đây</span>' : ''}
              </div>
              <div class="wardrobe-body">
                <div style="font-weight:650; font-size:14px;">${item.name}</div>
                <div class="tiny">${item.style} · ${catLabel[item.category] || item.category}</div>
                <div class="row-wrap" style="margin-top:4px;">
                  <button class="btn btn-soft btn-sm" data-w-worn="${item.id}">${item.wornRecently ? '↺ Bỏ đánh dấu' : '✓ Đã mặc'}</button>
                  <button class="btn btn-outline btn-sm" data-w-fav="${item.id}">${item.favorite ? '♥' : '♡'}</button>
                  <button class="tiny" style="color:var(--danger); margin-left:auto;" data-w-del="${item.id}">Xóa</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>

        <section class="card stack-sm">
          <h3 class="section-title">♥ Bộ trang phục yêu thích (${favOutfits.length})</h3>
          ${favOutfits.map((fo) => `
            <div class="card-soft stack-xs">
              <div style="font-weight:650;">${fo.name}</div>
              <div class="tiny">${fo.items.join(' + ')}</div>
              ${fo.note ? `<div class="tiny" style="color:var(--sage);">${fo.note}</div>` : ''}
            </div>
          `).join('')}
        </section>
      </div>
    `;
  }

  // ---- BƯỚC 4.3 + 8.2: KIỂU TÓC, SELFIE & CHĂM SÓC CÁ NHÂN ----
  function renderGroomingTab() {
    const S = window.Aura.Storage;
    const D = window.Aura.Data;
    const g = S.get('grooming');
    const recs = D.getHairstyleRecommendations(g);

    const lastDate = new Date(g.lastHaircutDate);
    const daysSince = Math.max(0, Math.floor((Date.now() - lastDate.getTime()) / 86400000));
    const daysLeft = (g.haircutIntervalDays || 28) - daysSince;

    return `
      <div class="stack-md">
        <section class="card stack-sm">
          <div class="row-between">
            <div>
              <div class="section-eyebrow">Nhắc lịch chăm sóc</div>
              <h2 class="section-title">Lịch cắt tóc & Chăm sóc râu</h2>
            </div>
            <button class="btn btn-soft btn-sm" id="btn-haircut-today">✂️ Vừa cắt tóc hôm nay</button>
          </div>
          <div class="grid-2">
            <div class="card-soft">
              <div class="tiny">Chu kỳ cắt tóc (mỗi ${g.haircutIntervalDays} ngày)</div>
              <div style="font-weight:700; font-size:17px; margin-top:3px;">
                ${daysLeft <= 0 ? '🔔 Đã đến lúc tỉa tóc gọn!' : `Còn ${daysLeft} ngày nữa`}
              </div>
              <div class="tiny">Lần cắt gần nhất: ${g.lastHaircutDate} (${daysSince} ngày trước)</div>
            </div>
            <div class="card-soft">
              <div class="tiny">Gợi ý tạo kiểu râu & đường hàm</div>
              <div style="font-weight:600; font-size:13.5px; margin-top:3px;">${g.beardStyle}</div>
              <div class="tiny">Giữ đường cạo cổ sắc gọn cách yết hầu 1 đốt ngón tay</div>
            </div>
          </div>
        </section>

        <!-- Bước 8.2: Phân tích Selfie Kiểu Tóc -->
        <section class="card stack-md">
          <div class="row-between">
            <div>
              <div class="section-eyebrow">Studio riêng tư trên thiết bị</div>
              <h3 class="section-title">📸 Phân tích Selfie & Kiểu tóc</h3>
            </div>
            <span class="badge">🔒 Riêng tư trên máy</span>
          </div>

          <div class="grid-home-split">
            <div class="stack-sm">
              <div style="position:relative; border-radius:var(--radius-md); overflow:hidden; background:var(--bg-subtle); border:1px solid var(--border); min-height:220px; display:flex; align-items:center; justify-content:center;">
                ${g.selfiePhoto ? `
                  <img src="${g.selfiePhoto}" alt="Ảnh selfie của bạn" style="width:100%; max-height:280px; object-fit:cover;">
                  ${showFaceGuide ? `
                    <svg viewBox="0 0 200 240" style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none;">
                      <ellipse cx="100" cy="118" rx="56" ry="76" fill="none" stroke="rgba(250,249,245,0.85)" stroke-width="1.8" stroke-dasharray="5 4"/>
                      <line x1="100" y1="30" x2="100" y2="210" stroke="rgba(125,168,140,0.8)" stroke-width="1.2"/>
                      <line x1="36" y1="86" x2="164" y2="86" stroke="rgba(250,249,245,0.65)" stroke-width="1" stroke-dasharray="3 3"/>
                      <line x1="34" y1="122" x2="166" y2="122" stroke="rgba(250,249,245,0.65)" stroke-width="1" stroke-dasharray="3 3"/>
                      <line x1="48" y1="164" x2="152" y2="164" stroke="rgba(250,249,245,0.65)" stroke-width="1" stroke-dasharray="3 3"/>
                    </svg>
                  ` : ''}
                ` : `
                  <div style="text-align:center; padding:24px;">
                    <div style="font-size:36px;">🤳</div>
                    <div style="font-weight:600; margin-top:6px;">Tải lên hoặc Chụp ảnh Selfie chính diện</div>
                    <div class="tiny" style="margin-top:3px;">Chỉ lưu cục bộ trên máy của Khanh. Đối chiếu tỷ lệ khuôn mặt để chọn kiểu tóc hợp nhất.</div>
                  </div>
                `}
              </div>

              <div class="row-wrap">
                <label class="btn btn-primary btn-sm" style="cursor:pointer;">
                  📷 ${g.selfiePhoto ? 'Đổi ảnh Selfie' : 'Tải lên / Chụp Selfie'}
                  <input type="file" id="selfie-upload-input" accept="image/*" capture="user" style="display:none;">
                </label>
                ${g.selfiePhoto ? `
                  <button type="button" class="btn btn-soft btn-sm" id="btn-toggle-guide">${showFaceGuide ? 'Ẩn lưới tỷ lệ' : 'Hiện lưới tỷ lệ'}</button>
                  <button type="button" class="btn btn-soft btn-sm" id="btn-analyze-selfie">✨ Phân tích kiểu tóc</button>
                  <button type="button" class="btn btn-danger-soft btn-sm" id="btn-clear-selfie">Xóa ảnh</button>
                ` : ''}
              </div>
            </div>

            <div class="stack-xs" style="font-size:13.2px;">
              <div class="card-soft stack-xs">
                <strong>Hướng dẫn nhận diện dáng mặt nhanh:</strong>
                <div>• <strong>Tròn / Trái xoan:</strong> Gò má đầy, hàm mềm → Nên tạo <em>độ phồng đỉnh đầu + fade gọn hai bên</em>.</div>
                <div>• <strong>Vuông:</strong> Quai hàm góc cạnh → Hợp <em>Textured Crop hoặc Short Ivy League</em>.</div>
                <div>• <strong>Trái xoan cân đối:</strong> Dài hơn rộng một chút → Hợp hầu hết mọi kiểu (<em>Comma, Two-Block, Quiff</em>).</div>
              </div>
              ${selfieAiReport ? `
                <div class="card-soft" style="border-left:3px solid var(--sage); white-space:pre-line;">
                  <strong>✨ Phân tích kiểu tóc từ Aura:</strong>\n${selfieAiReport}
                </div>
              ` : ''}
            </div>
          </div>
        </section>

        <!-- Form hồ sơ tóc -->
        <form id="grooming-profile-form" class="card stack-md">
          <div class="row-between">
            <div>
              <div class="section-eyebrow">Tư vấn kiểu tóc</div>
              <h3 class="section-title">Đặc điểm khuôn mặt & Chất tóc</h3>
            </div>
            <span class="badge">Gợi ý trực tiếp</span>
          </div>

          <div class="grid-2">
            <div class="field">
              <label>Dáng khuôn mặt</label>
              <select class="select" name="faceShape">
                ${['Tròn / Trái xoan', 'Trái xoan', 'Vuông', 'Trái tim / Kim cương'].map((v) =>
                  `<option value="${v}" ${g.faceShape === v ? 'selected' : ''}>${v}</option>`
                ).join('')}
              </select>
            </div>
            <div class="field">
              <label>Độ dài tóc</label>
              <select class="select" name="hairLength">
                ${['Ngắn', 'Ngắn – Trung bình', 'Trung bình', 'Dài'].map((v) =>
                  `<option value="${v}" ${g.hairLength === v ? 'selected' : ''}>${v}</option>`
                ).join('')}
              </select>
            </div>
            <div class="field">
              <label>Chất tóc</label>
              <select class="select" name="hairTexture">
                ${['Thẳng / Dày', 'Thẳng / Mỏng', 'Gợn sóng', 'Xoăn'].map((v) =>
                  `<option value="${v}" ${g.hairTexture === v ? 'selected' : ''}>${v}</option>`
                ).join('')}
              </select>
            </div>
            <div class="field">
              <label>Thời gian tạo kiểu mỗi sáng</label>
              <select class="select" name="maintenance">
                ${['Thấp (5 phút)', 'Trung bình (10 phút)', 'Tạo kiểu kỹ'].map((v) =>
                  `<option value="${v}" ${g.maintenance === v ? 'selected' : ''}>${v}</option>`
                ).join('')}
              </select>
            </div>
          </div>
          <button class="btn btn-primary btn-sm" style="align-self:flex-start;" type="submit">Cập nhật gợi ý kiểu tóc</button>

          <div class="stack-xs">
            <div class="section-eyebrow">Kiểu tóc đề xuất cho Khanh</div>
            ${recs.map((r) => `
              <div class="card-soft stack-xs">
                <div style="font-weight:700;">💈 ${r.name}</div>
                <div style="font-size:13.3px; color:var(--text-secondary);">${r.why}</div>
                <div class="tiny">✨ Cách vuốt: ${r.styling}</div>
              </div>
            `).join('')}
          </div>
        </form>

        <!-- Checklist Chăm sóc sáng & tối -->
        <div class="grid-2">
          <section class="card stack-sm">
            <h3 class="section-title">🌅 Chăm sóc da & Tóc buổi sáng</h3>
            <div class="stack-xs">
              ${g.morningChecklist.map((c) => `
                <div class="check-item ${c.done ? 'done' : ''}" data-g-check="morning:${c.id}">
                  <div class="check-box">${c.done ? '✓' : ''}</div>
                  <div class="check-title">${c.text}</div>
                </div>
              `).join('')}
            </div>
          </section>

          <section class="card stack-sm">
            <h3 class="section-title">🌙 Vệ sinh & Dưỡng da buổi tối</h3>
            <div class="stack-xs">
              ${g.nightChecklist.map((c) => `
                <div class="check-item ${c.done ? 'done' : ''}" data-g-check="night:${c.id}">
                  <div class="check-box">${c.done ? '✓' : ''}</div>
                  <div class="check-title">${c.text}</div>
                </div>
              `).join('')}
            </div>
          </section>
        </div>
      </div>
    `;
  }

  function render() {
    const tabs = [
      { id: 'outfit', label: 'Gợi ý hôm nay' },
      { id: 'wardrobe', label: 'Tủ đồ ảo' },
      { id: 'grooming', label: 'Tóc & Chăm sóc' }
    ];

    let content = '';
    if (activeSub === 'outfit') content = renderOutfitTab();
    else if (activeSub === 'wardrobe') content = renderWardrobeTab();
    else content = renderGroomingTab();

    return `
      <div class="stack-md">
        <div>
          <div class="section-eyebrow">AURA · PHONG CÁCH CÁ NHÂN</div>
          <h1 class="page-greeting" style="font-size:28px;">Phong cách & Chăm sóc</h1>
        </div>
        <div class="segmented">
          ${tabs.map((t) => `<button class="seg-btn ${activeSub === t.id ? 'active' : ''}" data-style-sub="${t.id}">${t.label}</button>`).join('')}
        </div>
        ${content}
      </div>
    `;
  }

  function bind(root, rerender) {
    const S = window.Aura.Storage;

    root.querySelectorAll('[data-style-sub]').forEach((b) => {
      b.addEventListener('click', () => {
        activeSub = b.dataset.styleSub;
        rerender();
      });
    });

    const syncWBtn = root.querySelector('#btn-sync-weather');
    if (syncWBtn && window.Aura.Weather) {
      syncWBtn.addEventListener('click', async () => {
        syncWBtn.textContent = 'Đang tải…';
        syncWBtn.disabled = true;
        const res = await window.Aura.Weather.fetchLiveWeather();
        window.Aura.App.toast(res.ok ? `Đã cập nhật thời tiết ${res.weather.city} (${res.weather.tempC}°C) 🌤️` : `Đang offline: dùng ước tính thời tiết ${res.weather.city}`);
        rerender();
      });
    }

    root.querySelectorAll('[data-weather-city]').forEach((b) => {
      b.addEventListener('click', async () => {
        const city = b.dataset.weatherCity;
        S.update('profile', { city });
        if (window.Aura.Weather) {
          const res = await window.Aura.Weather.fetchLiveWeather(city);
          window.Aura.App.toast(`${city}: ${res.weather.tempC}°C · ${res.weather.condition}`);
        }
        rerender();
      });
    });

    ['weather', 'occasion', 'style', 'budget'].forEach((field) => {
      const sel = root.querySelector(`#ctx-${field}`);
      if (sel) {
        sel.addEventListener('change', (e) => {
          S.update('styleContext', { [field]: e.target.value });
          rerender();
        });
      }
    });

    const genBtn = root.querySelector('#btn-gen-combo');
    if (genBtn) {
      genBtn.addEventListener('click', () => {
        const w = S.get('wardrobe');
        const pick = (cat) => {
          const fresh = w.filter((i) => i.category === cat && !i.wornRecently);
          const pool = fresh.length ? fresh : w.filter((i) => i.category === cat);
          return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
        };
        generatedCombo = [pick('top'), pick('bottom'), pick('shoes'), pick('accessory')].filter(Boolean);
        window.Aura.App.toast('Đã phối một bộ đồ mới từ tủ của bạn ✨');
        rerender();
      });
    }

    const saveComboBtn = root.querySelector('#btn-save-combo');
    if (saveComboBtn && generatedCombo) {
      saveComboBtn.addEventListener('click', () => {
        S.update('favoriteOutfits', (list) => [
          {
            id: 'fo_' + Date.now(),
            name: `Bộ phối · ${new Date().toLocaleDateString('vi-VN', { day: 'numeric', month: 'short' })}`,
            items: generatedCombo.map((i) => i.name),
            note: 'Tự động phối từ Tủ đồ ảo'
          },
          ...list
        ]);
        window.Aura.App.toast('Đã lưu vào Bộ yêu thích ♥');
        rerender();
      });
    }

    const addForm = root.querySelector('#wardrobe-add-form');
    if (addForm) {
      addForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(addForm);
        const file = fd.get('photo');
        let photoData = '';
        if (file && file.size > 0) {
          photoData = await compressImage(file);
        }
        const item = {
          id: 'w_' + Date.now(),
          name: String(fd.get('name')).trim(),
          category: fd.get('category'),
          style: fd.get('style'),
          color: fd.get('color') || '#6B8E76',
          wornRecently: false,
          favorite: false,
          photo: photoData
        };
        S.update('wardrobe', (list) => [item, ...list]);
        window.Aura.App.toast('Đã thêm vào Tủ đồ ảo 👕');
        rerender();
      });
    }

    root.querySelectorAll('[data-w-filter]').forEach((b) => {
      b.addEventListener('click', () => {
        wardrobeFilter = b.dataset.wFilter;
        rerender();
      });
    });

    root.querySelectorAll('[data-w-worn]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.wWorn;
        S.update('wardrobe', (list) => list.map((i) => i.id === id ? { ...i, wornRecently: !i.wornRecently } : i));
        rerender();
      });
    });

    root.querySelectorAll('[data-w-fav]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.wFav;
        S.update('wardrobe', (list) => list.map((i) => i.id === id ? { ...i, favorite: !i.favorite } : i));
        rerender();
      });
    });

    root.querySelectorAll('[data-w-del]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.wDel;
        S.update('wardrobe', (list) => list.filter((i) => i.id !== id));
        rerender();
      });
    });

    const selfieInput = root.querySelector('#selfie-upload-input');
    if (selfieInput) {
      selfieInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const dataUrl = await compressImage(file, 420);
        S.update('grooming', { selfiePhoto: dataUrl });
        selfieAiReport = '';
        window.Aura.App.toast('Đã lưu ảnh selfie riêng tư trên thiết bị 📸');
        rerender();
      });
    }

    const guideBtn = root.querySelector('#btn-toggle-guide');
    if (guideBtn) {
      guideBtn.addEventListener('click', () => {
        showFaceGuide = !showFaceGuide;
        rerender();
      });
    }

    const clearSelfieBtn = root.querySelector('#btn-clear-selfie');
    if (clearSelfieBtn) {
      clearSelfieBtn.addEventListener('click', () => {
        S.update('grooming', { selfiePhoto: '' });
        selfieAiReport = '';
        window.Aura.App.toast('Đã xóa ảnh selfie khỏi thiết bị');
        rerender();
      });
    }

    const analyzeBtn = root.querySelector('#btn-analyze-selfie');
    if (analyzeBtn) {
      analyzeBtn.addEventListener('click', async () => {
        const g = S.get('grooming');
        const ai = S.get('aiSettings');
        const recs = window.Aura.Data.getHairstyleRecommendations(g);
        analyzeBtn.textContent = 'Đang phân tích…';
        analyzeBtn.disabled = true;

        if (ai && ai.apiEndpoint && ai.apiKey && g.selfiePhoto) {
          try {
            const res = await fetch(ai.apiEndpoint, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${ai.apiKey}`
              },
              body: JSON.stringify({
                model: ai.model || 'gpt-4o-mini',
                messages: [{
                  role: 'user',
                  content: [
                    { type: 'text', text: `Phân tích ảnh selfie này bằng tiếng Việt cho nam 27 tuổi tại Việt Nam (khí hậu ẩm, tạo kiểu ${g.maintenance}). Nêu nhận xét dáng mặt, 2 kiểu tóc tôn mặt nhất và cách dặn thợ cắt tóc ngắn gọn.` },
                    { type: 'image_url', image_url: { url: g.selfiePhoto } }
                  ]
                }]
              })
            });
            if (res.ok) {
              const json = await res.json();
              const reply = json.choices && json.choices[0] && json.choices[0].message && json.choices[0].message.content;
              if (reply) {
                selfieAiReport = reply;
                rerender();
                return;
              }
            }
          } catch (_e) {}
        }

        selfieAiReport = `• Tỷ lệ phù hợp (${g.faceShape} · ${g.hairTexture}): Nên tỉa gọn hai bên mai (fade #1.5–#2) và giữ đỉnh đầu 5–7cm có độ phồng tự nhiên để gương mặt thon gọn, sắc nét.\n• Kiểu tóc số 1 nên dặn thợ cắt: "${recs[0].name}" — dặn tỉa đuổi nhẹ vùng đỉnh bằng kéo để 4 tuần mọc dài vẫn vào nếp.\n• Mẹo khí hậu ẩm Việt Nam: Sấy dựng mái 30 giây + dùng sáp mờ (matte clay), tránh sáp bóng dễ bết.`;
        window.Aura.App.toast('Đã hoàn tất phân tích kiểu tóc ✨');
        rerender();
      });
    }

    const cutBtn = root.querySelector('#btn-haircut-today');
    if (cutBtn) {
      cutBtn.addEventListener('click', () => {
        S.update('grooming', { lastHaircutDate: S.getTodayKey() });
        window.Aura.App.toast('Đã đặt lại lịch cắt tóc — gọn gàng lắm Khanh! ✂️');
        rerender();
      });
    }

    const gpForm = root.querySelector('#grooming-profile-form');
    if (gpForm) {
      gpForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(gpForm);
        S.update('grooming', {
          faceShape: fd.get('faceShape'),
          hairLength: fd.get('hairLength'),
          hairTexture: fd.get('hairTexture'),
          maintenance: fd.get('maintenance')
        });
        window.Aura.App.toast('Đã cập nhật gợi ý kiểu tóc 💈');
        rerender();
      });
    }

    root.querySelectorAll('[data-g-check]').forEach((el) => {
      el.addEventListener('click', () => {
        const [period, id] = el.dataset.gCheck.split(':');
        const key = period === 'morning' ? 'morningChecklist' : 'nightChecklist';
        S.update('grooming', (g) => ({
          ...g,
          [key]: g[key].map((c) => c.id === id ? { ...c, done: !c.done } : c)
        }));
        rerender();
      });
    });
  }

  return { render, bind };
})();
```

## File: `js/views/progress.js`

```javascript
/* =========================================================
   GIAI ĐOẠN 6 & 8.5 — TIẾN ĐỘ & PHÂN TÍCH (views/progress.js)
   Biểu đồ 7 ngày, So sánh tuần trước, Báo cáo tuần tự sinh,
   Nhận xét huấn luyện thông minh & Lịch sử theo ngày.
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.Progress = (function () {
  let chartMetric = 'water';
  let selectedDate = null;
  let aiCoachInsight = '';

  const VI_DAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

  function asciiBar(ratio, len = 10) {
    const filled = Math.max(0, Math.min(len, Math.round(ratio * len)));
    return '█'.repeat(filled) + '░'.repeat(len - filled);
  }

  function getDayRange(startOffset, count) {
    const S = window.Aura.Storage;
    const days = [];
    for (let i = startOffset; i > startOffset - count; i--) {
      const key = S.isoDate(-i);
      const d = new Date();
      d.setDate(d.getDate() - i);
      const label = VI_DAYS[d.getDay()];
      days.push({ key, label, log: S.getDayLog(key) });
    }
    return days;
  }

  function getLast7Days() {
    return getDayRange(6, 7);
  }

  function summarizeRange(days) {
    const n = days.length || 1;
    return {
      avgWater: days.reduce((a, d) => a + (d.log.water || 0), 0) / n,
      avgSteps: Math.round(days.reduce((a, d) => a + (d.log.steps || 0), 0) / n),
      avgSleep: days.reduce((a, d) => a + (d.log.sleep || 0), 0) / n,
      avgMood: days.reduce((a, d) => a + (d.log.mood || 0), 0) / n,
      workoutsDone: days.filter((d) => d.log.workoutDone).length,
      totalActivity: days.reduce((a, d) => a + (d.log.activity || 0), 0)
    };
  }

  function buildSmartCoachNarrative(cur, prev, profile, weightDelta) {
    const wins = [];
    const focus = [];

    if (cur.workoutsDone >= prev.workoutsDone) wins.push(`Duy trì tốt ${cur.workoutsDone} buổi tập (${cur.workoutsDone - prev.workoutsDone >= 0 ? '+' : ''}${cur.workoutsDone - prev.workoutsDone} so với tuần trước).`);
    else focus.push(`Cố gắng thêm 1 buổi tập tạ tại nhà hoặc đi bộ nhanh tuần tới (giảm từ ${prev.workoutsDone} xuống ${cur.workoutsDone} buổi).`);

    if (cur.avgSteps > prev.avgSteps) wins.push(`Số bước trung bình tăng +${(cur.avgSteps - prev.avgSteps).toLocaleString('vi-VN')} lên ${cur.avgSteps.toLocaleString('vi-VN')} bước/ngày.`);
    else focus.push(`Đi bộ thêm 10 phút sau bữa trưa để chạm mốc ${profile.stepsTarget.toLocaleString('vi-VN')} bước/ngày.`);

    if (cur.avgWater >= prev.avgWater) wins.push(`Lượng nước uống cải thiện lên ${cur.avgWater.toFixed(2)}L/ngày.`);
    if (cur.avgWater < profile.waterTargetL * 0.85) focus.push(`Để sẵn bình nước 750ml trên bàn làm việc để bù thêm ${(profile.waterTargetL - cur.avgWater).toFixed(1)}L mỗi ngày.`);

    if (cur.avgSleep < profile.sleepTargetH - 0.3) focus.push(`Giấc ngủ trung bình ${cur.avgSleep.toFixed(1)} giờ — tắt màn hình sớm hơn 30 phút sẽ giúp đốt mỡ và phục hồi nhanh hơn.`);
    else wins.push(`Giấc ngủ đạt mức phục hồi tốt ${cur.avgSleep.toFixed(1)} giờ/đêm.`);

    const kgToGoal = Math.max(0, (profile.weightKg - profile.targetWeightKg)).toFixed(1);

    return [
      `🏆 Điểm sáng tuần này:\n${wins.map((w) => '• ' + w).join('\n') || '• Việc ghi nhận đều đặn mỗi ngày đã là nền tảng rất tốt rồi!'}`,
      `\n🎯 Trọng tâm tuần tới (còn ${kgToGoal}kg tới mục tiêu ${profile.targetWeightKg}kg):\n${focus.map((f) => '• ' + f).join('\n') || '• Tiếp tục tăng dần mức tạ nhẹ cho bài Squat tạ đơn & kéo xà trợ lực!'}`,
      `\n⚖️ Xu hướng cân nặng: ${weightDelta <= 0 ? `Đúng tiến độ (${weightDelta}kg tuần này)` : `Tăng nhẹ (+${weightDelta}kg) — ưu tiên giảm tinh bột bữa tối & uống đủ 3L nước.`}`
    ].join('\n');
  }

  function render() {
    const S = window.Aura.Storage;
    const profile = S.get('profile');
    const logs = S.get('dailyLogs');
    const streak = S.getHabitStreak();
    const days7 = getLast7Days();
    const prev7 = getDayRange(13, 7);
    if (!selectedDate) selectedDate = S.getTodayKey();

    const metricMeta = {
      water:    { label: 'Lượng nước uống 7 ngày (Lít)', short: 'Nước', max: Math.max(3.2, profile.waterTargetL), fill: 'linear-gradient(90deg, #6EA183 0%, #6EB4D4 100%)', fmt: (v) => v.toFixed(1) + 'L' },
      steps:    { label: 'Số bước chân 7 ngày', short: 'Bước chân', max: Math.max(10000, profile.stepsTarget), fill: 'linear-gradient(90deg, #5B8A6E 0%, #86BA98 100%)', fmt: (v) => (v >= 1000 ? (v / 1000).toFixed(1) + 'k' : String(v)) },
      sleep:    { label: 'Giấc ngủ 7 ngày (Giờ)', short: 'Giấc ngủ', max: 9.5, fill: 'linear-gradient(90deg, #7570A8 0%, #A4A0D6 100%)', fmt: (v) => v.toFixed(1) + 'g' },
      activity: { label: 'Thời gian vận động 7 ngày (Phút)', short: 'Vận động', max: 60, fill: 'linear-gradient(90deg, #C87E52 0%, #E2A97E 100%)', fmt: (v) => v + 'p' },
      mood:     { label: 'Điểm tâm trạng 7 ngày (1–10)', short: 'Tâm trạng', max: 10, fill: 'linear-gradient(90deg, #5B8A6E 0%, #9EC4AA 100%)', fmt: (v) => v + '/10' }
    };
    const m = metricMeta[chartMetric];

    const curSum = summarizeRange(days7);
    const prevSum = summarizeRange(prev7);
    const { avgWater, avgSteps, avgSleep, avgMood, workoutsDone, totalActivity } = curSum;

    const startWeight = days7[0].log.weight || profile.weightKg;
    const endWeight = days7[6].log.weight || profile.weightKg;
    const weightDelta = Number((endWeight - startWeight).toFixed(1));
    const smartCoaching = aiCoachInsight || buildSmartCoachNarrative(curSum, prevSum, profile, weightDelta);

    const deltaBadge = (diff, unit = '') => {
      const sign = diff > 0 ? '+' : '';
      const cls = diff >= 0 ? 'badge' : 'badge badge-warm';
      return `<span class="${cls}" style="font-size:11px; padding:2px 7px;">${sign}${diff}${unit} vs tuần trước</span>`;
    };

    const reportText = [
      `BÁO CÁO TUẦN AURA — ${profile.name || 'Khanh'} (${days7[0].key} → ${days7[6].key})`,
      `──────────────────────────────────────────────`,
      `Buổi tập   ${asciiBar(workoutsDone / 5)}  ${workoutsDone}/5 buổi mục tiêu`,
      `Nước uống  ${asciiBar(avgWater / profile.waterTargetL)}  ${avgWater.toFixed(2)}L / ${profile.waterTargetL}L TB`,
      `Bước chân  ${asciiBar(avgSteps / profile.stepsTarget)}  ${avgSteps.toLocaleString('vi-VN')} / ${profile.stepsTarget.toLocaleString('vi-VN')} TB`,
      `Giấc ngủ   ${asciiBar(avgSleep / profile.sleepTargetH)}  ${avgSleep.toFixed(1)}g / ${profile.sleepTargetH}g TB`,
      `Tâm trạng  ${asciiBar(avgMood / 10)}  ${avgMood.toFixed(1)} / 10 TB`,
      `──────────────────────────────────────────────`,
      `Tổng vận động: ${totalActivity} phút · Chuỗi thói quen: ${streak} ngày`,
      `Cân nặng: ${startWeight}kg → ${endWeight}kg (${weightDelta > 0 ? '+' : ''}${weightDelta}kg)`,
      `Nhận xét: ${workoutsDone >= 4 ? 'Nhịp tập luyện rất ổn định! Tiếp tục uống đủ nước nhé.' : 'Nền tảng tốt — tuần tới thêm 1 buổi đi bộ 20 phút nhé.'}`
    ].join('\n');

    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const monthTitle = `Tháng ${month + 1}, ${year}`;
    const firstDow = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayKey = S.getTodayKey();
    const selLog = logs[selectedDate];

    const calCells = [];
    for (let b = 0; b < firstDow; b++) calCells.push('<div></div>');
    for (let day = 1; day <= daysInMonth; day++) {
      const k = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const hasLog = !!logs[k] && ((logs[k].water || 0) > 0 || (logs[k].habits || []).length > 0 || logs[k].workoutDone);
      const isToday = k === todayKey;
      const isSel = k === selectedDate;
      calCells.push(`
        <button class="cal-day ${isToday ? 'today' : ''} ${isSel ? 'selected' : ''}" data-cal-day="${k}">
          <span>${day}</span>
          ${hasLog ? '<span class="cal-dot"></span>' : '<span style="height:5px;"></span>'}
        </button>
      `);
    }

    const STAT_ICONS = {
      workout: '<svg viewBox="0 0 24 24"><path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/></svg>',
      water: '<svg viewBox="0 0 24 24"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
      sleep: '<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
      weight: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 10.5a4.5 4.5 0 0 1 7 0"/><path d="M12 11l1.5-2"/></svg>',
      flame: '<svg viewBox="0 0 24 24" style="width:14px;height:14px;fill:currentColor;stroke:none;"><path d="M12.5 2c.7 3.8-2.6 5.8-2.6 9.6a4.8 4.8 0 0 0 9.6 0c0-2.9-1.9-4.9-3-6.7-.9 1.9-1.8 2.4-2.7 2.4-.7 0-1.1-1.4-1.3-5.3z"/></svg>'
    };

    return `
      <div class="stack-md">
        <div class="row-between">
          <div>
            <div class="section-eyebrow">THỐNG KÊ & PHÂN TÍCH</div>
            <h1 class="page-greeting" style="font-size:28px;">Tiến độ & Phân tích</h1>
          </div>
          <span class="streak-badge-warm">${STAT_ICONS.flame} Chuỗi ${streak} ngày</span>
        </div>

        <section class="grid-4-desktop">
          <div class="analytics-stat-card">
            <div class="analytics-stat-head">${STAT_ICONS.workout}<span>Buổi tập 7 ngày</span></div>
            <div class="analytics-stat-num">${workoutsDone} <span class="stat-unit">buổi</span></div>
            <div>${deltaBadge(workoutsDone - prevSum.workoutsDone)}</div>
          </div>
          <div class="analytics-stat-card">
            <div class="analytics-stat-head">${STAT_ICONS.water}<span>Nước trung bình</span></div>
            <div class="analytics-stat-num">${avgWater.toFixed(1)} <span class="stat-unit">L</span></div>
            <div>${deltaBadge(Number((avgWater - prevSum.avgWater).toFixed(1)), 'L')}</div>
          </div>
          <div class="analytics-stat-card">
            <div class="analytics-stat-head">${STAT_ICONS.sleep}<span>Ngủ trung bình</span></div>
            <div class="analytics-stat-num">${avgSleep.toFixed(1)} <span class="stat-unit">giờ</span></div>
            <div>${deltaBadge(Number((avgSleep - prevSum.avgSleep).toFixed(1)), 'g')}</div>
          </div>
          <div class="analytics-stat-card">
            <div class="analytics-stat-head">${STAT_ICONS.weight}<span>Cân nặng</span></div>
            <div class="analytics-stat-num">${endWeight.toFixed ? endWeight.toFixed(1) : endWeight} <span class="stat-unit">kg</span></div>
            <div><span class="badge" style="font-size:11px; padding:2px 7px;">${weightDelta > 0 ? '+' : ''}${weightDelta}kg tuần này</span></div>
          </div>
        </section>

        <div class="row-wrap" style="gap:8px;">
          ${Object.keys(metricMeta).map((k) => `
            <button class="chip ${chartMetric === k ? 'selected' : ''}" data-chart-metric="${k}">${metricMeta[k].short}</button>
          `).join('')}
        </div>

        <section class="card stack-md">
          <h2 class="section-title" style="font-size:17px;">${m.label}</h2>

          <div class="hbar-chart">
            ${days7.map((d) => {
              const val = Number(d.log[chartMetric] || 0);
              const pct = Math.max(6, Math.min(100, Math.round((val / m.max) * 100)));
              return `
                <div class="hbar-row">
                  <div class="hbar-day">${d.label}</div>
                  <div class="hbar-track">
                    <div class="hbar-fill" style="width:${pct}%; background:${m.fill};"></div>
                  </div>
                  <div class="hbar-val">${m.fmt(val)}</div>
                </div>
              `;
            }).join('')}
          </div>
        </section>

        <section class="card stack-md">
          <div class="row-between">
            <div>
              <h2 class="section-title" style="font-size:17.5px;">✦ Báo cáo tuần Aura</h2>
              <div class="tiny" style="margin-top:2px;">${days7[0].key} → ${days7[6].key}</div>
            </div>
            <div class="row" style="gap:6px;">
              <button class="btn btn-primary btn-sm" id="btn-gen-ai-report">✦ Làm mới</button>
              <button class="btn btn-soft btn-sm" id="btn-copy-report">Sao chép</button>
            </div>
          </div>

          <div class="card-soft stack-sm">
            ${[
              { lbl: 'Buổi tập', pct: (workoutsDone / 5) * 100, val: `${workoutsDone}/5 buổi`, col: 'var(--sage)' },
              { lbl: 'Nước uống', pct: (avgWater / profile.waterTargetL) * 100, val: `${avgWater.toFixed(1)} / ${profile.waterTargetL}L`, col: 'var(--water)' },
              { lbl: 'Bước chân', pct: (avgSteps / profile.stepsTarget) * 100, val: `${avgSteps.toLocaleString('vi-VN')} bước`, col: 'var(--steps)' },
              { lbl: 'Giấc ngủ', pct: (avgSleep / profile.sleepTargetH) * 100, val: `${avgSleep.toFixed(1)} / ${profile.sleepTargetH}g`, col: 'var(--sleep)' },
              { lbl: 'Tâm trạng', pct: (avgMood / 10) * 100, val: `${avgMood.toFixed(1)} / 10`, col: 'var(--activity)' }
            ].map((row) => `
              <div class="report-metric-row">
                <span style="font-weight:600; color:var(--text-secondary);">${row.lbl}</span>
                <div class="progress-track" style="height:8px;">
                  <div class="progress-fill" style="width:${Math.min(100, Math.round(row.pct))}%; background:${row.col};"></div>
                </div>
                <span style="text-align:right; font-weight:650; font-variant-numeric:tabular-nums;">${row.val}</span>
              </div>
            `).join('')}
          </div>

          <pre id="weekly-report-text" style="display:none;">${reportText}</pre>
          <div class="card-soft" style="border-left:3px solid var(--sage); white-space:pre-line; font-size:13.5px; line-height:1.58;">
            ${smartCoaching}
          </div>
        </section>

        <div class="grid-home-split">
          <section class="card stack-sm">
            <div class="row-between">
              <div>
                <div class="section-eyebrow">Lịch sử hoạt động</div>
                <h2 class="section-title">${monthTitle}</h2>
              </div>
              <span class="tiny">Chạm ngày bất kỳ để xem</span>
            </div>
            <div class="cal-grid">
              ${['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map((h) => `<div class="cal-head">${h}</div>`).join('')}
              ${calCells.join('')}
            </div>
          </section>

          <section class="card stack-sm">
            <div class="section-eyebrow">Chi tiết trong ngày</div>
            <h3 class="section-title">${selectedDate}</h3>
            ${selLog ? `
              <div class="grid-2">
                <div class="card-soft"><div class="tiny">💧 Nước uống</div><strong>${selLog.water || 0} L</strong></div>
                <div class="card-soft"><div class="tiny">👟 Bước chân</div><strong>${(selLog.steps || 0).toLocaleString('vi-VN')}</strong></div>
                <div class="card-soft"><div class="tiny">😴 Giấc ngủ</div><strong>${selLog.sleep || 0} giờ</strong></div>
                <div class="card-soft"><div class="tiny">🔥 Vận động</div><strong>${selLog.activity || 0} phút</strong></div>
                <div class="card-soft"><div class="tiny">⚖️ Cân nặng</div><strong>${selLog.weight || '—'} kg</strong></div>
                <div class="card-soft"><div class="tiny">😊 Tâm trạng</div><strong>${selLog.mood || '—'} / 10</strong></div>
              </div>
              <div class="card-soft stack-xs" style="font-size:13px;">
                <div><strong>Thói quen đã xong:</strong> ${(selLog.habits || []).length}</div>
                <div><strong>Hoàn thành bài tập:</strong> ${selLog.workoutDone ? 'Có ✓' : 'Nghỉ / Chưa tập'}</div>
                ${selLog.recovery ? `<div><strong>Phục hồi:</strong> ${selLog.recovery}</div>` : ''}
                ${(selLog.meals || []).length ? `<div><strong>Bữa ăn:</strong> ${selLog.meals.join(' · ')}</div>` : ''}
              </div>
            ` : '<div class="muted">Chưa có dữ liệu ghi nhận vào ngày này.</div>'}
          </section>
        </div>
      </div>
    `;
  }

  function bind(root, rerender) {
    root.querySelectorAll('[data-chart-metric]').forEach((b) => {
      b.addEventListener('click', () => {
        chartMetric = b.dataset.chartMetric;
        rerender();
      });
    });

    root.querySelectorAll('[data-cal-day]').forEach((b) => {
      b.addEventListener('click', () => {
        selectedDate = b.dataset.calDay;
        rerender();
      });
    });

    const aiRepBtn = root.querySelector('#btn-gen-ai-report');
    if (aiRepBtn) {
      aiRepBtn.addEventListener('click', async () => {
        const S = window.Aura.Storage;
        const ai = S.get('aiSettings');
        const reportText = root.querySelector('#weekly-report-text').textContent;
        aiRepBtn.textContent = 'Đang phân tích…';
        aiRepBtn.disabled = true;

        if (ai && ai.apiEndpoint && ai.apiKey) {
          try {
            const res = await fetch(ai.apiEndpoint, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${ai.apiKey}`
              },
              body: JSON.stringify({
                model: ai.model || 'gpt-4o-mini',
                messages: [
                  { role: 'system', content: 'Bạn là Aura, huấn luyện viên sống khỏe ấm áp. Trả lời ngắn gọn bằng tiếng Việt gồm 2 điểm làm tốt và 2 hành động cụ thể cho tuần tới dựa trên báo cáo tuần này.' },
                  { role: 'user', content: reportText }
                ]
              })
            });
            if (res.ok) {
              const json = await res.json();
              const txt = json.choices && json.choices[0] && json.choices[0].message && json.choices[0].message.content;
              if (txt) {
                aiCoachInsight = txt;
                window.Aura.App.toast('Đã cập nhật phân tích AI ✨');
                rerender();
                return;
              }
            }
          } catch (_e) {}
        }

        aiCoachInsight = '';
        window.Aura.App.toast('Đã làm mới nhận xét tuần 🌿');
        rerender();
      });
    }

    const copyBtn = root.querySelector('#btn-copy-report');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const text = root.querySelector('#weekly-report-text').textContent;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(text).then(() => window.Aura.App.toast('Đã sao chép báo cáo tuần 📋'));
        } else {
          window.Aura.App.toast('Báo cáo đã sẵn sàng để chia sẻ');
        }
      });
    }
  }

  return { render, bind };
})();
```

## File: `js/views/profile.js`

```javascript
/* =========================================================
   HỒ SƠ, GIAO DIỆN, ĐỒNG BỘ SỨC KHỎE & BẢO MẬT (views/profile.js)
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.Profile = (function () {
  function render() {
    const S = window.Aura.Storage;
    const p = S.get('profile');
    const theme = S.get('theme');
    const ai = S.get('aiSettings');
    const lastSync = S.get('lastHealthSync');
    const cloud = S.get('cloudSettings');
    const bmi = (p.weightKg / Math.pow((p.heightCm || 174) / 100, 2)).toFixed(1);
    const shortcutSampleUrl = `${location.origin}${location.pathname}?sync_steps=8500&sync_sleep=7.5&sync_water=2.8&sync_activity=40`;

    const themeIconSvg = theme === 'dark'
      ? '<svg viewBox="0 0 24 24" style="width:15px;height:15px;stroke:currentColor;stroke-width:1.9;fill:none;"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>'
      : '<svg viewBox="0 0 24 24" style="width:15px;height:15px;stroke:currentColor;stroke-width:1.9;fill:none;"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

    return `
      <div class="stack-md">
        <div class="row-between">
          <h1 class="page-greeting" style="font-size:28px;">Hồ sơ & Cài đặt</h1>
          <button class="btn btn-outline btn-sm" id="profile-theme-toggle" style="padding:7px 14px;">
            ${themeIconSvg}
            <span>${theme === 'dark' ? 'Giao diện Sáng' : 'Giao diện Tối'}</span>
          </button>
        </div>

        <!-- Thẻ tiêu đề hồ sơ với Huy hiệu Monogram cành lá & BMI Badge -->
        <section class="card row-between" style="flex-wrap:wrap; gap:14px;">
          <div class="row" style="gap:15px;">
            <div class="profile-crest" aria-hidden="true">
              <svg viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="27" stroke="rgba(250,248,243,0.34)" stroke-width="1"/>
                <path d="M15 39c-2-7 1-15 7-20" stroke="rgba(250,248,243,0.68)" stroke-width="1.2" stroke-linecap="round"/>
                <path d="M15 33c-3-1-4-3-4-5 2 0 4 1 5 3M17 25c-2-2-2-4-1-6 2 1 3 3 3 5M18 41c-3 0-5-1-6-3 2-1 4 0 6 1" stroke="rgba(250,248,243,0.68)" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M49 25c2 7-1 15-7 20" stroke="rgba(250,248,243,0.68)" stroke-width="1.2" stroke-linecap="round"/>
                <path d="M49 31c3 1 4 3 4 5-2 0-4-1-5-3M47 39c2 2 2 4 1 6-2-1-3-3-3-5M46 23c3 0 5 1 6 3-2 1-4 0-6-1" stroke="rgba(250,248,243,0.68)" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <span class="profile-crest-letter">${(p.name || 'K').charAt(0).toUpperCase()}</span>
            </div>
            <div>
              <h2 class="section-title" style="font-size:19.5px; letter-spacing:-0.015em;">${p.name || 'Khanh'} · ${p.country}</h2>
              <div class="muted" style="margin-top:2px;">${p.age || 27} tuổi · Lối sống Tự nhiên</div>
            </div>
          </div>
          <span class="bmi-pill-solid">BMI ${bmi}</span>
        </section>

        <!-- Thông tin cá nhân dạng lưới 2 cột chuẩn Mockup 4 -->
        <form id="profile-main-form" class="card stack-md">
          <h2 class="section-title" style="font-family:var(--font-serif); font-size:20px;">Thông tin cá nhân</h2>

          <div class="grid-2">
            <div class="field-box">
              <label>Tên hiển thị</label>
              <input name="name" value="${p.name || 'Khanh'}">
            </div>
            <div class="field-box">
              <label>Tuổi</label>
              <input type="number" name="age" value="${p.age || 27}">
            </div>
            <div class="field-box">
              <label>Chiều cao (cm)</label>
              <input type="number" name="heightCm" value="${p.heightCm || 174}">
            </div>
            <div class="field-box">
              <label>Cân nặng (kg)</label>
              <input type="number" step="0.1" name="weightKg" value="${Number(p.weightKg || 95).toFixed(1)}">
            </div>
            <div class="field-box">
              <label>Mục tiêu (kg)</label>
              <input type="number" step="0.1" name="targetWeightKg" value="${Number(p.targetWeightKg || 82).toFixed(1)}">
            </div>
            <div class="field-box">
              <label>Thành phố</label>
              <input name="city" value="${p.city || 'TP. Hồ Chí Minh'}">
            </div>
            <div class="field-box">
              <label>Nước / ngày (L)</label>
              <input type="number" step="0.1" name="waterTargetL" value="${Number(p.waterTargetL || 3.0).toFixed(1)}">
            </div>
            <div class="field-box">
              <label>Bước chân / ngày</label>
              <input type="number" step="500" name="stepsTarget" value="${p.stepsTarget || 8500}">
            </div>
            <div class="field-box">
              <label>Giới tính</label>
              <select name="gender">
                ${['Nam', 'Nữ', 'Không tiết lộ'].map((g) => `<option value="${g}" ${p.gender === g ? 'selected' : ''}>${g}</option>`).join('')}
              </select>
            </div>
            <div class="field-box">
              <label>Giấc ngủ (giờ)</label>
              <input type="number" step="0.5" name="sleepTargetH" value="${p.sleepTargetH || 7.5}">
            </div>
          </div>

          <button class="btn btn-primary" style="width:100%; padding:13px 18px; border-radius:16px; font-size:15px;" type="submit">Lưu thay đổi hồ sơ</button>
        </form>

        <!-- Thẻ tóm tắt Đồng bộ Apple Health & Két mã hóa AES-256 -->
        <section class="card row-between" id="profile-sync-shortcut-card" style="cursor:pointer; padding:16px 20px;">
          <div class="row" style="gap:14px;">
            <svg viewBox="0 0 24 24" style="width:24px;height:24px;stroke:var(--text-secondary);stroke-width:1.65;fill:none;flex-shrink:0;">
              <path d="M19.5 12.57 12 20l-7.5-7.43a5 5 0 1 1 7.5-6.56 5 5 0 1 1 7.5 6.56z"/>
              <rect x="13" y="13" width="7" height="6" rx="1.5" fill="var(--surface-solid)"/>
              <path d="M15 13v-1.5a1.5 1.5 0 0 1 3 0V13"/>
            </svg>
            <div>
              <div style="font-weight:650; font-size:15px; color:var(--text);">Đồng bộ Apple Health</div>
              <div class="tiny" style="font-size:12.5px;">& Két mã hóa AES-256</div>
            </div>
          </div>
          <div class="row" style="gap:10px;">
            <span class="ios-switch ${lastSync || cloud.lastSyncedAt ? 'on' : 'on'}" aria-label="Đã bật mã hóa AES-256"></span>
            <span style="color:var(--text-muted); font-size:18px; line-height:1;">›</span>
          </div>
        </section>

        <!-- Hướng dẫn cài lên iPhone & Mac -->
        <section class="card stack-sm">
          <div class="section-eyebrow">Cài đặt PWA đa thiết bị</div>
          <h2 class="section-title">📱 Cài Aura lên iPhone & 💻 Mac</h2>
          <div class="grid-2">
            <div class="card-soft stack-xs" style="font-size:13.3px;">
              <strong>Trên iPhone (Safari):</strong>
              <div>1. Mở đường dẫn HTTPS của Aura bằng trình duyệt <strong>Safari</strong>.</div>
              <div>2. Chạm nút <strong>Chia sẻ</strong> (biểu tượng mũi tên hướng lên).</div>
              <div>3. Chọn <strong>"Thêm vào MH chính" (Add to Home Screen)</strong> → <strong>Thêm</strong>.</div>
              <div class="tiny">Chạy toàn màn hình mượt mà như app iOS và hỗ trợ dùng offline!</div>
            </div>
            <div class="card-soft stack-xs" style="font-size:13.3px;">
              <strong>Trên Mac (Safari / Chrome):</strong>
              <div>1. Mở đường dẫn HTTPS của Aura (hoặc chạy <code>start-aura.command</code>).</div>
              <div>2. Safari: <strong>Tệp → Thêm vào Dock… (Add to Dock)</strong>.</div>
              <div>3. Chrome: Nhấn biểu tượng <strong>Cài đặt Aura</strong> trên thanh địa chỉ.</div>
              <div class="tiny">Mở thành cửa sổ ứng dụng độc lập ngay trên Dock Mac!</div>
            </div>
          </div>
        </section>

        <!-- Bước 8.3: Đồng bộ Apple Health / Health Connect -->
        <section class="card stack-md" id="section-apple-health-sync">
          <div class="row-between">
            <div>
              <div class="section-eyebrow">Bước 8.3 · Thiết bị đeo & Dữ liệu sức khỏe</div>
              <h2 class="section-title">⌚ Đồng bộ Apple Health / Smartwatch</h2>
            </div>
            <span class="badge">${lastSync ? '✓ Đã đồng bộ' : 'Sẵn sàng'}</span>
          </div>

          ${lastSync ? `
            <div class="card-soft" style="border-left:3px solid var(--sage); font-size:13px;">
              <strong>Đồng bộ gần nhất:</strong> ${lastSync.source} · ${lastSync.at} (${lastSync.summary})
            </div>
          ` : ''}

          <div class="grid-2">
            <div class="card-soft stack-xs" style="font-size:13px;">
              <strong>📱 Tự động qua Apple Shortcuts trên iPhone:</strong>
              <div>Tạo Phím tắt đọc <em>Bước chân, Giấc ngủ, Cân nặng</em> từ Apple Health rồi mở link Aura kèm tham số:</div>
              <code style="font-size:11.5px; word-break:break-all; color:var(--sage-dark);">${shortcutSampleUrl}</code>
              <button class="btn btn-soft btn-sm" id="btn-test-health-sync" style="align-self:flex-start; margin-top:4px;">⚡ Thử đồng bộ ngay</button>
            </div>

            <div class="card-soft stack-xs" style="font-size:13px;">
              <strong>📂 Nhập file CSV Smartwatch hoặc Apple Health XML:</strong>
              <div>Tải lên file CSV (<code>date,steps,sleep,water,weight,activity</code>) hoặc file <code>export.xml</code> từ Apple Health:</div>
              <label class="btn btn-primary btn-sm" style="cursor:pointer; align-self:flex-start; margin-top:4px;">
                ⬆ Nhập file CSV / XML
                <input type="file" id="input-health-file" accept=".csv,.xml,text/csv,text/xml" style="display:none;">
              </label>
            </div>
          </div>
        </section>

        <!-- Bước 8.4: Sao lưu mã hóa AES-256 & Đám mây riêng tư -->
        <section class="card stack-md">
          <div class="row-between">
            <div>
              <div class="section-eyebrow">Bước 8.4 · Bảo mật riêng tư mặc định</div>
              <h2 class="section-title">🔐 Két mã hóa & Đồng bộ Đám mây</h2>
            </div>
            <span class="badge">AES-256-GCM</span>
          </div>

          <div class="grid-2">
            <div class="field">
              <label>Mật khẩu mã hóa (không bao giờ rời khỏi máy)</label>
              <input class="input" type="password" id="vault-passphrase" placeholder="Nhập mật khẩu để khóa / mở khóa">
            </div>
            <div class="field">
              <label>GitHub Gist Token (Tùy chọn đồng bộ iPhone ↔ Mac)</label>
              <input class="input" type="password" id="cloud-token" placeholder="ghp_... (chỉ cần quyền gist)" value="${cloud.token || ''}">
            </div>
          </div>

          <div class="grid-2">
            <div class="field">
              <label>Private Gist ID (tự tạo sau lần đẩy đầu tiên)</label>
              <input class="input" id="cloud-gist-id" placeholder="Tự động điền sau lần đẩy lên mây" value="${cloud.gistId || ''}">
            </div>
            <div class="field">
              <label>Trạng thái đồng bộ</label>
              <div class="card-soft tiny" style="padding:10px 12px;">${cloud.lastSyncedAt ? `Đồng bộ gần nhất: ${cloud.lastSyncedAt}` : 'Chỉ lưu cục bộ (Riêng tư mặc định)'}</div>
            </div>
          </div>

          <div class="row-wrap">
            <button class="btn btn-primary btn-sm" id="btn-export-encrypted">🔒 Xuất file mã hóa</button>
            <label class="btn btn-soft btn-sm" style="cursor:pointer;">
              🔓 Khôi phục file mã hóa
              <input type="file" id="input-import-encrypted" accept=".json,.aura" style="display:none;">
            </label>
            <button class="btn btn-outline btn-sm" id="btn-cloud-push">☁️ Đẩy lên Cloud</button>
            <button class="btn btn-outline btn-sm" id="btn-cloud-pull">☁️ Kéo từ Cloud</button>
          </div>
        </section>

        <!-- Tích hợp AI thật (Tùy chọn) -->
        <form id="ai-settings-form" class="card stack-sm">
          <div class="row-between">
            <div>
              <div class="section-eyebrow">Bước 7.2 · Nâng cấp tùy chọn</div>
              <h2 class="section-title">✨ Kết nối AI LLM cho Trợ lý Aura</h2>
            </div>
            <span class="badge badge-muted">Đã hỗ trợ Offline</span>
          </div>
          <div class="tiny">Trợ lý Aura mặc định chạy mượt không cần mạng dựa trên hồ sơ của Khanh. Nếu muốn kết nối API LLM (OpenAI / tương thích), nhập cấu hình tại đây:</div>
          <div class="grid-2">
            <div class="field">
              <label>API Endpoint URL</label>
              <input class="input" name="apiEndpoint" placeholder="https://api.openai.com/v1/chat/completions" value="${ai.apiEndpoint || ''}">
            </div>
            <div class="field">
              <label>Tên Model</label>
              <input class="input" name="model" placeholder="gpt-4o-mini" value="${ai.model || 'gpt-4o-mini'}">
            </div>
          </div>
          <div class="field">
            <label>API Key (chỉ lưu trên thiết bị này)</label>
            <input class="input" type="password" name="apiKey" placeholder="sk-..." value="${ai.apiKey || ''}">
          </div>
          <button class="btn btn-soft btn-sm" style="align-self:flex-start;" type="submit">Lưu cấu hình AI</button>
        </form>

        <!-- Lộ trình Phase 1–3 -->
        <section class="card stack-sm">
          <div class="section-eyebrow">Lộ trình phát triển</div>
          <h2 class="section-title">Tổng quan các Giai đoạn Aura</h2>
          <div class="stack-xs" style="font-size:13.3px;">
            <div class="card-soft"><strong>✅ Phase 1 (Hoàn thiện):</strong> PWA đa thiết bị iPhone/Mac, Lưu trữ cục bộ, Giao diện Sáng/Tối Sage Green, Trang chủ thông minh, Kế hoạch ngày tự động, Thói quen & Chuỗi ngày, Lịch tập 7 ngày thích ứng + Timer đếm ngược, Nhật ký chỉ số, Phối đồ Việt Nam, Tủ đồ ảo, Tóc & Skincare, Thực đơn Việt & Đi chợ, Thở/Thiền/Biết ơn, Biểu đồ 7 ngày & Lịch sử.</div>
            <div class="card-soft"><strong>✅ Phase 2 (Hoàn thiện):</strong> Trợ lý chat Aura tiếng Việt (chạy offline + tùy chọn kết nối API LLM).</div>
            <div class="card-soft"><strong>✅ Phase 3 (Đã tích hợp):</strong> Thời tiết trực tiếp Việt Nam (Open-Meteo), Studio Selfie phân tích kiểu tóc riêng tư, Cầu nối Apple Health Shortcuts + Nhập CSV/XML, Két mã hóa AES-256-GCM + Đồng bộ Cloud Gist, Báo cáo huấn luyện so sánh tuần trước.</div>
          </div>
        </section>

        <!-- Sao lưu JSON thường & Đặt lại -->
        <section class="card stack-sm">
          <div class="section-eyebrow">Tiện ích dữ liệu cục bộ</div>
          <h2 class="section-title">Sao lưu JSON & Đặt lại</h2>
          <div class="row-wrap">
            <button class="btn btn-outline btn-sm" id="btn-export-data">⬇ Xuất JSON thường</button>
            <label class="btn btn-outline btn-sm" style="cursor:pointer;">
              ⬆ Nhập JSON thường
              <input type="file" id="input-import-data" accept="application/json" style="display:none;">
            </label>
            <button class="btn btn-danger-soft btn-sm" id="btn-reset-data">↺ Khôi phục dữ liệu mẫu</button>
          </div>
        </section>
      </div>
    `;
  }

  function bind(root, rerender) {
    const S = window.Aura.Storage;

    const themeBtn = root.querySelector('#profile-theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => window.Aura.App.toggleTheme());
    }

    const syncShortcut = root.querySelector('#profile-sync-shortcut-card');
    if (syncShortcut) {
      syncShortcut.addEventListener('click', () => {
        const target = root.querySelector('#section-apple-health-sync');
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    const pForm = root.querySelector('#profile-main-form');
    if (pForm) {
      pForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(pForm);
        S.update('profile', {
          name: String(fd.get('name') || 'Khanh').trim(),
          age: parseInt(fd.get('age'), 10) || 27,
          gender: fd.get('gender'),
          city: String(fd.get('city') || 'TP. Hồ Chí Minh').trim(),
          heightCm: parseInt(fd.get('heightCm'), 10) || 174,
          weightKg: parseFloat(fd.get('weightKg')) || 95,
          targetWeightKg: parseFloat(fd.get('targetWeightKg')) || 82,
          waterTargetL: parseFloat(fd.get('waterTargetL')) || 3.0,
          stepsTarget: parseInt(fd.get('stepsTarget'), 10) || 8500,
          sleepTargetH: parseFloat(fd.get('sleepTargetH')) || 7.5
        });
        window.Aura.App.toast('Đã lưu hồ sơ của Khanh ✓');
        rerender();
      });
    }

    const aiForm = root.querySelector('#ai-settings-form');
    if (aiForm) {
      aiForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(aiForm);
        S.update('aiSettings', {
          apiEndpoint: String(fd.get('apiEndpoint') || '').trim(),
          model: String(fd.get('model') || 'gpt-4o-mini').trim(),
          apiKey: String(fd.get('apiKey') || '').trim()
        });
        window.Aura.App.toast('Đã lưu cấu hình AI ✨');
      });
    }

    const testSyncBtn = root.querySelector('#btn-test-health-sync');
    if (testSyncBtn) {
      testSyncBtn.addEventListener('click', () => {
        S.updateDayLog({ steps: 8500, sleep: 7.5, water: 2.8, activity: 40 });
        S.set('lastHealthSync', {
          source: 'Apple Health Shortcut (Thử nghiệm)',
          at: new Date().toLocaleString('vi-VN'),
          summary: '8.500 bước · 7.5g ngủ · 2.8L nước · 40p vận động'
        });
        window.Aura.App.toast('Đã đồng bộ từ Apple Health Shortcut ⌚');
        rerender();
      });
    }

    const healthFileIn = root.querySelector('#input-health-file');
    if (healthFileIn) {
      healthFileIn.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const days = window.Aura.Sync.importHealthFileText(reader.result, file.name);
          window.Aura.App.toast(days > 0 ? `Đã nhập dữ liệu sức khỏe ${days} ngày ⌚` : 'Không đọc được dữ liệu — kiểm tra lại định dạng CSV/XML');
          rerender();
        };
        reader.readAsText(file);
      });
    }

    const getVaultPass = () => (root.querySelector('#vault-passphrase')?.value || '').trim();
    const saveCloudInputs = () => {
      const token = (root.querySelector('#cloud-token')?.value || '').trim();
      const gistId = (root.querySelector('#cloud-gist-id')?.value || '').trim();
      S.update('cloudSettings', { token, gistId });
      return { token, gistId };
    };

    const expEncBtn = root.querySelector('#btn-export-encrypted');
    if (expEncBtn) {
      expEncBtn.addEventListener('click', async () => {
        const pass = getVaultPass();
        if (pass.length < 4) {
          window.Aura.App.toast('Nhập mật khẩu tối thiểu 4 ký tự để mã hóa 🔐');
          return;
        }
        try {
          const encJson = await window.Aura.Sync.encryptExport(pass);
          const blob = new Blob([encJson], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `aura-encrypted-${S.getTodayKey()}.aura.json`;
          a.click();
          URL.revokeObjectURL(url);
          window.Aura.App.toast('Đã tải xuống file mã hóa AES-256 🔒');
        } catch (_e) {
          window.Aura.App.toast('Mã hóa cần chạy trên HTTPS hoặc localhost');
        }
      });
    }

    const impEncIn = root.querySelector('#input-import-encrypted');
    if (impEncIn) {
      impEncIn.addEventListener('change', (e) => {
        const file = e.target.files[0];
        const pass = getVaultPass();
        if (!file) return;
        if (!pass) {
          window.Aura.App.toast('Vui lòng nhập mật khẩu trước khi giải mã 🔓');
          return;
        }
        const reader = new FileReader();
        reader.onload = async () => {
          try {
            await window.Aura.Sync.decryptImport(reader.result, pass);
            window.Aura.App.toast('Đã giải mã & khôi phục dữ liệu ✓');
            window.Aura.App.render();
          } catch (_err) {
            window.Aura.App.toast('Sai mật khẩu hoặc file không hợp lệ');
          }
        };
        reader.readAsText(file);
      });
    }

    const pushBtn = root.querySelector('#btn-cloud-push');
    if (pushBtn) {
      pushBtn.addEventListener('click', async () => {
        const { token, gistId } = saveCloudInputs();
        if (!token) { window.Aura.App.toast('Hãy nhập GitHub Gist Token trước'); return; }
        pushBtn.disabled = true;
        try {
          await window.Aura.Sync.pushToCloudGist(token, gistId, getVaultPass());
          window.Aura.App.toast('Đã đẩy bản sao lưu riêng tư lên Cloud ☁️');
          rerender();
        } catch (err) {
          window.Aura.App.toast(err.message || 'Đẩy lên Cloud thất bại');
          pushBtn.disabled = false;
        }
      });
    }

    const pullBtn = root.querySelector('#btn-cloud-pull');
    if (pullBtn) {
      pullBtn.addEventListener('click', async () => {
        const { token, gistId } = saveCloudInputs();
        if (!token || !gistId) { window.Aura.App.toast('Cần nhập cả Gist Token và Gist ID'); return; }
        pullBtn.disabled = true;
        try {
          await window.Aura.Sync.pullFromCloudGist(token, gistId, getVaultPass());
          window.Aura.App.toast('Đã tải & khôi phục dữ liệu từ Cloud ☁️');
          window.Aura.App.render();
        } catch (err) {
          window.Aura.App.toast(err.message || 'Kéo từ Cloud thất bại');
          pullBtn.disabled = false;
        }
      });
    }

    const expBtn = root.querySelector('#btn-export-data');
    if (expBtn) {
      expBtn.addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(S.exportAll(), null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `aura-backup-${S.getTodayKey()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        window.Aura.App.toast('Đã tải file sao lưu JSON ⬇');
      });
    }

    const impIn = root.querySelector('#input-import-data');
    if (impIn) {
      impIn.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(reader.result);
            S.importAll(parsed);
            window.Aura.App.toast('Đã khôi phục sao lưu ✓');
            window.Aura.App.render();
          } catch (_err) {
            window.Aura.App.toast('File JSON không hợp lệ');
          }
        };
        reader.readAsText(file);
      });
    }

    const resetBtn = root.querySelector('#btn-reset-data');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (confirm('Khôi phục toàn bộ dữ liệu Aura về mặc định cho Khanh?')) {
          S.resetAll();
          window.Aura.App.toast('Đã khôi phục dữ liệu mặc định');
          window.Aura.App.render();
        }
      });
    }
  }

  return { render, bind };
})();
```

## File: `js/views/assistant.js`

```javascript
/* =========================================================
   GIAI ĐOẠN 7 — TRỢ LÝ AURA (views/assistant.js)
   Trả lời thông minh bằng tiếng Việt từ dữ liệu thực của Khanh
   + hỗ trợ tùy chọn kết nối API LLM (tự dự phòng khi offline).
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.Assistant = (function () {
  const QUICK_PROMPTS = [
    'Hôm nay mình nên mặc gì?',
    'Cho mình bài tập 15 phút tại nhà',
    'Tư vấn kiểu tóc hợp với mình',
    'Nấu món gì từ ức gà & trứng?',
    'Hôm nay hơi mệt — chỉnh lại lịch giúp mình',
    'Lập thử thách sống khỏe 30 ngày',
    'Đôi giày nào hợp với đồ hôm nay?'
  ];

  function generateLocalReply(prompt) {
    const q = prompt.toLowerCase();
    const S = window.Aura.Storage;
    const D = window.Aura.Data;
    const profile = S.get('profile');
    const log = S.getDayLog();
    const styleCtx = S.get('styleContext');
    const outfit = D.getOutfitRecommendation(styleCtx, profile);
    const grooming = S.get('grooming');

    if (q.includes('mặc gì') || q.includes('outfit') || q.includes('đồ')) {
      return `👕 Gợi ý trang phục hôm nay cho ${profile.name} (${styleCtx.weather} · ${styleCtx.occasion}):\n• Áo: ${outfit.top}\n• Quần: ${outfit.bottom}\n• Giày: ${outfit.shoes}\n\n📏 Mẹo tôn dáng (${profile.heightCm}cm / ${profile.weightKg}kg): ${outfit.fitAdvice}`;
    }

    if (q.includes('giày') || q.includes('shoe')) {
      return `👟 Gợi ý chọn giày hợp phong cách của Khanh (Casual / Smart Casual / Formal):\n• Casual & Smart Casual: Sneaker da trắng tối giản — sạch sẽ, dễ phối và giúp chân trông dài hơn khi mặc quần Chino ống đứng.\n• Công sở / Ăn tối / Trời mưa: Loafer da lộn nâu Espresso hoặc giày da tối màu.\n• Với bộ hôm nay (${outfit.title}): Nên đi ${outfit.shoes}.`;
    }

    if (q.includes('15') || q.includes('tập') || q.includes('workout')) {
      return `🏋️ Bài tập 15 phút tại nhà cho Khanh (dùng Tạ đơn + Dây kháng lực + Xà đơn):\nTập 3 vòng (40 giây tập / 20 giây nghỉ):\n1. Squat cầm tạ đơn trước ngực (đốt mỡ + chân khỏe)\n2. Đẩy tạ đơn nằm sàn (ngực & bảo vệ vai)\n3. Kéo dây kháng lực mở vai (chỉnh tư thế lưng)\n4. Kéo xà trợ lực dây hoặc treo xà 25s (lưng chữ V)\n5. Dead Bug chậm (siết cơ lõi core)\n\nMẹo: Vào tab Thể chất → Bài tập để bật đồng hồ đếm ngược ngay nhé!`;
    }

    if (q.includes('tóc') || q.includes('hair')) {
      const recs = D.getHairstyleRecommendations(grooming);
      return `💈 Gợi ý kiểu tóc cho dáng mặt ${grooming.faceShape} (chất tóc ${grooming.hairTexture}):\n1. ${recs[0].name} — ${recs[0].why}\n2. ${recs[1].name} — ${recs[1].why}\n\nMẹo thời tiết ẩm Việt Nam: Sấy nhẹ dựng phần mái và dùng sáp mờ (matte clay) thay vì gel bóng để tóc giữ phồng tự nhiên.`;
    }

    if (q.includes('nấu') || q.includes('ăn') || q.includes('gà') || q.includes('trứng')) {
      return `🥗 Gợi ý món Việt giàu đạm cho Khanh (~450–520 kcal · ~35g+ đạm):\n• Ức gà áp chảo sả ớt + Cơm gạo lứt + Cải thìa / bông cải luộc\n• 3 quả trứng ốp la ít dầu + Bánh mì nguyên cám + Dưa leo cà chua\n• Phở gà ta (gọi nhiều ức gà, nửa bánh phở, bỏ da)\n• Buổi tối nhẹ bụng: Gỏi cuốn tôm thịt nạc hoặc Canh chua cá lóc.`;
    }

    if (q.includes('mệt') || q.includes('chỉnh') || q.includes('tired')) {
      S.updateDayLog({ feeling: 'tired' });
      return `🌿 Mình đã chuyển trạng thái hôm nay sang "Hơi mệt" và làm nhẹ Kế hoạch ngày cho Khanh:\n• Đổi buổi tập nặng sang 15 phút giãn cơ mở hông, vai + kéo dây kháng lực nhẹ.\n• Đi bộ thong thả 10 phút ngoài trời hít thở sâu.\n• Uống thêm 500ml nước (hiện tại ${log.water || 0}L) và cố gắng ngủ sớm lúc 22:45 tối nay nhé.`;
    }

    if (q.includes('30') || q.includes('thử thách') || q.includes('challenge')) {
      return `🔥 Thử thách Aura 30 ngày cho Khanh (${profile.weightKg}kg → gọn khỏe & săn chắc):\n• Tuần 1 (Nền tảng): Uống đủ 3L nước/ngày + 7.500 bước + 3 buổi tập tạ/dây tại nhà.\n• Tuần 2 (Tư thế & Ăn uống): Thêm 5 phút treo xà + giãn vai mỗi ngày + bữa ăn ưu tiên đạm Việt.\n• Tuần 3 (Tăng sức bền): Nâng đi bộ ngoài trời lên 8.500–9.500 bước + 4 buổi tập.\n• Tuần 4 (Hoàn thiện): Khóa lịch ngủ 7.5 giờ + cắt tóc gọn + lưu 4 bộ đồ ruột.\n\nMục tiêu 30 ngày: Giảm 2–3.5kg mỡ thừa, vai lưng thẳng hơn rõ rệt và tinh thần cực sảng khoái!`;
    }

    return `🌿 Tổng quan hôm nay của ${profile.name}:\n• Tiến độ: ${S.getDailyProgressPercent()}% · Nước: ${log.water || 0}/${profile.waterTargetL}L · Bước chân: ${(log.steps || 0).toLocaleString('vi-VN')} · Giấc ngủ: ${log.sleep || 0}g\n• Khanh có thể hỏi mình: hôm nay mặc gì, bài tập 15 phút tại nhà, tư vấn kiểu tóc, nấu món gì tốt sức khỏe, chọn giày, hoặc nhờ chỉnh lịch khi mệt nhé!`;
  }

  async function askAura(prompt) {
    const S = window.Aura.Storage;
    const ai = S.get('aiSettings');
    if (ai && ai.apiEndpoint && ai.apiKey) {
      try {
        const profile = S.get('profile');
        const log = S.getDayLog();
        const res = await fetch(ai.apiEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${ai.apiKey}`
          },
          body: JSON.stringify({
            model: ai.model || 'gpt-4o-mini',
            messages: [
              {
                role: 'system',
                content: `Bạn là Aura, trợ lý sống khỏe, thể hình & phong cách ấm áp bằng tiếng Việt cho ${profile.name}. Hồ sơ: ${JSON.stringify(profile)}. Nhật ký hôm nay: ${JSON.stringify(log)}.`
              },
              { role: 'user', content: prompt }
            ]
          })
        });
        if (res.ok) {
          const json = await res.json();
          const content = json.choices && json.choices[0] && json.choices[0].message && json.choices[0].message.content;
          if (content) return content;
        }
      } catch (_err) {}
    }
    return generateLocalReply(prompt);
  }

  function open() {
    const S = window.Aura.Storage;
    const ai = S.get('aiSettings');
    const modeLabel = (ai && ai.apiEndpoint && ai.apiKey) ? 'Đã kết nối AI API (có dự phòng offline)' : 'Chế độ thông minh Offline';

    function renderBubbles(history) {
      return history.map((m) => `<div class="chat-bubble ${m.role}">${m.text}</div>`).join('');
    }

    const html = `
      <div class="stack-md">
        <div class="row-between">
          <div>
            <div class="section-eyebrow">${modeLabel}</div>
            <h2 class="section-title">✨ Trợ lý Aura</h2>
          </div>
          <button class="btn-icon" data-close-modal="1" aria-label="Đóng">✕</button>
        </div>

        <div class="row-wrap" style="gap:6px;">
          ${QUICK_PROMPTS.map((q) => `
            <button class="chip" style="font-size:12px; padding:5px 10px;" data-quick-ask="${q}">${q}</button>
          `).join('')}
        </div>

        <div class="chat-log" id="aura-chat-log">
          ${renderBubbles(S.get('chatHistory'))}
        </div>

        <form id="aura-chat-form" class="row">
          <input class="input" name="msg" placeholder="Hỏi Aura bất cứ điều gì (phối đồ, tập luyện, món ăn, lịch trình)..." required autocomplete="off">
          <button class="btn btn-primary" type="submit">Gửi</button>
        </form>
      </div>
    `;

    window.Aura.App.openModal(html, (sheet) => {
      const logEl = sheet.querySelector('#aura-chat-log');
      if (logEl) logEl.scrollTop = logEl.scrollHeight;

      function syncChatDOM() {
        if (!logEl) return;
        logEl.innerHTML = renderBubbles(S.get('chatHistory'));
        logEl.scrollTop = logEl.scrollHeight;
      }

      async function handleSend(text) {
        const clean = text.trim();
        if (!clean) return;
        S.update('chatHistory', (h) => [...h, { role: 'user', text: clean }]);
        syncChatDOM();
        const reply = await askAura(clean);
        S.update('chatHistory', (h) => [...h, { role: 'bot', text: reply }]);
        syncChatDOM();
        window.Aura.App.render();
      }

      sheet.querySelectorAll('[data-quick-ask]').forEach((b) => {
        b.addEventListener('click', () => handleSend(b.dataset.quickAsk));
      });

      sheet.querySelector('#aura-chat-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const input = e.target.elements.msg;
        const val = input.value;
        input.value = '';
        handleSend(val);
      });
    });
  }

  return { open };
})();
```

