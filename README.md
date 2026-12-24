# Aura — Ứng dụng Sống khỏe & Phong cách Cá nhân (PWA)

**Live Demo:** https://aura-khanh.vercel.app  
**Version:** `v1.12.0` (Phase 1 + Phase 2 + Phase 3)  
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
├── sw.js                   # Service Worker v1.12.0 (cache-first static, network-first navigate, chống redirect Safari)
├── vercel.json             # Cấu hình tĩnh cho Vercel (không dùng cleanUrls để tránh lỗi 308 trên Safari)
├── server.rb               # Local HTTP server dùng Ruby tích hợp trên macOS (port 8080)
├── start-aura.command      # Shortcut click đúp chạy nhanh trên macOS
├── icons/                  # Biểu tượng app SVG + PNG 192/512
├── img/                    # Ảnh mẫu outfit & kiểu tóc (nguồn: img/CREDITS.md)
├── css/
│   ├── theme.css           # Biến màu Light/Dark, layout mobile & Mac sidebar, bottom nav nổi
│   └── components.css      # Oura Ring, Apple Health mini rings, feeling grid, weather glass, hbar chart, profile crest
└── js/
    ├── storage.js          # Quản lý localStorage, migration dữ liệu, chuỗi thói quen, log 14 ngày mẫu
    ├── weather.js          # Đồng bộ thời tiết trực tiếp 7 thành phố VN qua Open-Meteo + fallback offline
    ├── sync.js             # Cầu nối Apple Health Shortcuts (?sync_steps=...), nhập CSV/XML, két mã hóa AES-256-GCM & GitHub Gist Sync
    ├── data.js             # Dữ liệu bài tập (tạ đơn, dây kháng lực, xà đơn, ngoài trời), phối đồ VN, kiểu tóc, thực đơn Việt
    ├── tips.js             # Sổ mẹo: thư viện mẹo có nguồn, cảnh báo đỏ, thử 7 ngày, câu hỏi & đọc trả lời Gemini
    ├── plan.js             # Sinh kế hoạch ngày thích ứng theo giấc ngủ & cảm nhận
    ├── app.js              # SPA router 5 tab, điều khiển theme, modal & toast
    └── views/
        ├── home.js         # Trang chủ: Oura Hero Ring, 4 vòng chỉ số, Kế hoạch ngày, Thói quen, Phong cách hôm nay
        ├── fitness.js      # Thể chất: Cảm nhận 4 ô, Lịch tuần thích ứng, Thư viện bài tập + Timer đếm ngược, Nhật ký, Mục tiêu
        ├── wellness.js     # Dinh dưỡng (thực đơn Việt + đi chợ) & Tinh thần (hít thở, thiền, biết ơn, giấc ngủ)
        ├── style.js        # Phong cách: Thời tiết trực tiếp, Gợi ý outfit, Tủ đồ ảo có ảnh, Studio Selfie kiểu tóc & Skincare
        ├── progress.js     # Tiến độ: Thống kê so tuần trước, Biểu đồ ngang gradient 7 ngày, Báo cáo tuần, Lịch tháng
        ├── profile.js      # Hồ sơ: Monogram K cành lá, Form 2 cột, Cài PWA, Apple Health, Két AES-256, Cấu hình AI
        ├── session.js      # Buổi tập có hướng dẫn: đếm giờ, ghi kg × số lần
        ├── history.js      # Lịch sử tập, kỷ lục cá nhân, gợi ý tăng tiến
        ├── weight.js       # Biểu đồ cân nặng & dự báo
        ├── habits.js       # Thêm / sửa / xóa thói quen
        ├── tips.js         # Sổ mẹo: dán link TikTok / Facebook, kiểm chứng, thử 7 ngày
        ├── health.js       # Dán số liệu Apple Health
        └── assistant.js    # Trợ lý Aura chat tiếng Việt (chạy offline rule-based + tùy chọn API LLM)
```

## Chạy cục bộ trên Mac
```bash
node --test       # chạy toàn bộ kiểm thử (Node 20+, không cần cài gì thêm)
ruby server.rb
# Mở http://localhost:8080
```
