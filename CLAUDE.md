# CLAUDE.md — Engineering & Design Guide for Aura PWA

This repository contains **Aura**, a personal Health, Fitness, Style & Wellness Progressive Web App (PWA) crafted specifically for **Khanh** (27M, 174cm, 95kg → goal 82kg, Vietnam / TP.HCM; home equipment: dumbbells, resistance bands, pull-up bar + outdoors).

- **Live Production URL:** https://aura-khanh.vercel.app
- **Repository:** https://github.com/lqk254-glitch/aura-wellness
- **Current Version:** `v1.13.0` (Phases 1–3 complete)
- **Language:** Vietnamese (`vi-VN`), warm, encouraging, concise copy with accurate Vietnamese diacritics.

---

## 1. Architecture & Zero-Dependency Constraint

Aura is intentionally a **zero-dependency Vanilla HTML5 / CSS3 / ES6+ JavaScript SPA/PWA** (no bundler, no `node_modules`, no framework build step). Keep it buildless unless Khanh explicitly asks to migrate.

- `index.html` — App shell (mobile glass header, Mac desktop sidebar, floating 5-tab mobile bottom nav).
- `css/theme.css` — Design tokens (Light & Dark mode), responsive layout (`>= 880px` Mac sidebar, `< 880px` iPhone mobile).
- `css/components.css` — All UI components (Oura Hero Ring, Apple Health mini rings, 4-tile feeling check-in grid, Apple Weather sage glass card, outfit detail rows, horizontal gradient 7-day bar chart, circular botanical monogram crest, floating-label `.field-box`, modals, toasts).
- `js/storage.js` — `localStorage` persistence under `aura_v1_*` keys, safe defaults, data migration, habit streak & auto-tick, meal totals and nutrition targets. Meals are `{ name, kcal, protein, time }` but old logs hold plain strings: always read them through `normalizeMeal()`.
- `js/weather.js` — Live Vietnam weather via Open-Meteo (7 cities) + offline fallback.
- `js/sync.js` — Apple Health Shortcuts text paste + URL bridge (`?sync_steps=...`; iOS isolates Safari storage from the installed PWA, so paste is the primary path), CSV/XML importer, Web Crypto `AES-256-GCM` encrypted vault & optional private GitHub Gist sync.
- `js/data.js` — Exercise library (home equipment + outdoor), Vietnam outfit recommendations, hairstyle recommendations, Vietnamese meals & encouragement quotes.
- `js/plan.js` — Adaptive daily plan generator (adjusts intensity based on sleep + feeling check-in).
- `js/tips.js` + `js/views/tips.js` — Sổ mẹo (tips Khanh sees on TikTok / Facebook). `LIBRARY` entries must each cite a source that was actually opened; `RED_FLAGS` with `level: 'stop'` block the 7-day trial; `once: true` marks one-off household tips (save only, no trial). Saved library tips store only `lib` (id) and are hydrated at read time, so never rename a library id. Gemini checking is copy–paste (no API key). TikTok / Facebook do not expose captions to the app; only YouTube titles can be fetched.
- `js/teach.js` + `js/views/teach.js` — Giảng dạy (classes, weekly sessions, lessons, students, tasks, links) in one `teach` key. Repo may be public: never commit real student names. `Teach.dayLoad()` feeds `plan.js`, which moves dinner / workout and adds a wind-down on teaching days. Opened from Home on iPhone; the bottom nav stays at 5 tabs.
- `js/app.js` — 5-tab SPA router (`home`, `fitness`, `style`, `progress`, `profile`), modal lifecycle (`openModal` / `closeModal` with cleanup callback), toast notifications, theme toggle, Service Worker registration.
- `js/views/*.js` — Screen modules (`home.js`, `fitness.js`, `wellness.js`, `style.js`, `progress.js`, `profile.js`, `assistant.js`, `session.js` guided workout, `weight.js` weight trend, `health.js` Apple Health paste, `history.js` workout history / PRs / progressive overload, `habits.js` habit editor).
- `sw.js` — Offline-first Service Worker (`CACHE_NAME = 'aura-pwa-v1.13.0'`).
- `img/hair`, `img/look` — bundled sample photos (sources in `img/CREDITS.md`), listed in `IMAGES` in `sw.js` and cached separately in `aura-images-v1`, best-effort. When replacing a photo use a new filename. Look at every photo before adding it: it must actually show the haircut / outfit it illustrates.
- `server.rb` — Local zero-dependency Ruby HTTP server (`ruby server.rb` → `http://localhost:8080`).

---

## 2. Unified Design System (Do Not Break Consistency)

- **Aesthetic:** Oura Ring × Apple Health × Calm × Linear.
- **Light Mode:** Background `#F6F3EC` (warm cream mesh), Primary Accent `#5B8A6E` (soft sage green), Deep Forest Text `#1D3226`, Frosted Glass cards (`20–24px` radius, hairline glass border, multi-layer soft shadows).
- **Dark Mode (`[data-theme="dark"]`):** Deep Forest `#101613`, Accent `#86B396`, Warm Off-White Text `#F2EFE8`. Always test both Light & Dark modes when adding UI.
- **Typography:** Editorial Serif (`New York` / `Playfair Display` / `Georgia`) for titles & hero numbers; clean Sans (`SF Pro` / `Inter`) with `font-variant-numeric: tabular-nums` for metrics.
- **Icons:** Prefer clean minimalist thin-stroke inline SVGs (`stroke-width: 1.7–1.9`, `stroke-linecap: round`) over cluttered emojis.

---

## 3. Critical iOS / macOS Safari PWA Safeguards (MUST PRESERVE)

1. **NEVER enable `"cleanUrls": true` in `vercel.json`** and **NEVER change `start_url` away from `"./"` in `manifest.json`**. Enabling `cleanUrls` causes Vercel to 308-redirect `/index.html` → `/`, which triggers Safari's fatal PWA error: *"Response served by service worker has redirections"*.
2. **Keep `cleanResponse()` and `!res.redirected` guards in `sw.js`**, and keep navigation requests (`event.request.mode === 'navigate'`) network-first.
3. **Always bump `CACHE_NAME` in `sw.js`** (e.g., `aura-pwa-v1.13.0` → `aura-pwa-v1.14.0`) on every CSS/JS update so installed iPhone & Mac PWAs immediately refresh their cache, **and set the same version in every `?v=` query in `index.html`** (it must match `VERSION` in `sw.js`). A new file must be added to both `index.html` and `ASSETS`; install fails if any asset is missing.
4. **Preserve `localStorage` schema compatibility** in `js/storage.js` — migrate cleanly without wiping Khanh's existing logs, wardrobe photos, or settings.
5. **Do not call `openModal()` inside timer intervals or chat loops** — update modal DOM elements in-place (calling `openModal()` invokes `closeModal()` → `modalCleanup()`, which stops active timers and flickers animations).

---

## 4. Local Preview & Verification

```bash
ruby server.rb
# Open http://localhost:8080
```

Before pushing changes:
- Run `node --test` (zero dependencies, needs Node 20+) — covers core calculations plus version sync between `sw.js`, `index.html` and docs. All tests must pass.
- Verify zero JS console errors and zero horizontal overflow on a `390×844` mobile viewport (iPhone) and desktop (`>= 880px`).
- Check both Light Mode and Dark Mode across all 5 tabs (`Trang chủ`, `Thể chất`, `Phong cách`, `Tiến độ`, `Hồ sơ`).
- Verify `sw.js` `CACHE_NAME` is bumped if any static asset changed.
