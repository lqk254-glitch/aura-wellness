/* =========================================================
   GIAI ĐOẠN 4 & 8 — PHONG CÁCH & CHĂM SÓC CÁ NHÂN (views/style.js)
   - Gợi ý outfit theo thời tiết trực tiếp Việt Nam (Bước 4.1 + 8.1)
   - Tủ đồ ảo có tải ảnh cục bộ & phối đồ tự động (Bước 4.2)
   - Phân tích selfie kiểu tóc riêng tư & Chu trình chăm sóc (Bước 4.3 + 8.2)
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.Style = (function () {
  const esc = window.Aura.esc;
  let activeSub = 'outfit';
  let wardrobeFilter = 'all';
  let generatedCombo = null; // [{ category, id }]
  let draft = {}; // món đồ đang nhập dở, giữ lại nếu màn hình vẽ lại sau khi mở camera
  let showFaceGuide = true;
  let selfieAiReport = '';

  // Nén ảnh trước khi lưu để không tràn localStorage. Chặn cả chiều cao cho ảnh dọc rất dài.
  function compressImage(file, maxWidth = 500, quality = 0.75) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Không đọc được file'));
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxWidth / img.width, (maxWidth * 1.6) / img.height);
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff'; // PNG nền trong suốt không bị thành nền đen
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = () => reject(new Error('Ảnh không đọc được'));
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function readPhoto(file) {
    try {
      return await compressImage(file);
    } catch (_e) {
      window.Aura.App.toast('Không đọc được ảnh này — thử ảnh JPG hoặc PNG', true);
      return '';
    }
  }

  const ICONS = {
    top: '<path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>',
    bottom: '<path d="M6 3h12l-1 18h-4l-1-9-1 9H7L6 3z"/>',
    shoes: '<path d="M3 16c0-2 1-3 3-3h4l3-4 2 2 4 1c1.2.4 2 1.4 2 2.7V17a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-1z"/>',
    accessory: '<circle cx="12" cy="12" r="5"/><path d="M9 7l1-4h4l1 4M9 17l1 4h4l1-4"/>',
    camera: '<path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.4"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4 3.5 2.5L16 12l4.5 4"/>'
  };
  const icon = (name, cls = 'line-icon') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.top}</svg>`;
  const CAT_LABEL = { top: 'Áo', bottom: 'Quần', shoes: 'Giày', accessory: 'Phụ kiện' };

  // Ảnh thật của món đồ; chưa có ảnh thì dùng icon trên nền màu của món
  const itemVisual = (item) => (item.photo
    ? `<img src="${esc(item.photo)}" alt="${esc(item.name)}">`
    : `<div class="item-placeholder" style="--item:${esc(item.color)};">${icon(item.category)}</div>`);

  // Ảnh mẫu có sẵn icon phía sau, lộ ra khi ảnh không tải được
  const samplePhoto = (src, alt, fallback) => `
    <div class="sample-photo">${icon(fallback)}<img src="./${src}" alt="${esc(alt)}" loading="lazy" decoding="async" data-sample-img></div>`;

  const searchLink = (url, label, cls = 'btn-soft') => `<a class="btn ${cls} btn-sm" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;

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
                  ${esc(lw.city)} · ${lw.tempC}°C
                </div>
                <div class="tiny" style="margin-top:2px; font-size:12.5px; color:var(--text-secondary);">
                  Cảm giác ${lw.feelsLikeC}°C · Độ ẩm ${lw.humidity}% · ${esc(lw.condition)}${lw.updatedAt && lw.source !== 'cached' ? ` · ${lw.source === 'stale' ? 'Số liệu lúc' : 'Lúc'} ${esc(lw.updatedAt)}` : ''}
                </div>
              </div>
            </div>
            <button class="btn btn-outline btn-sm" id="btn-sync-weather">Cập nhật</button>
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

        <section class="card stack-sm">
          <div>
            <h3 class="section-title">Ảnh mẫu tham khảo</h3>
            <div class="tiny">Cùng phong cách ${esc(look.styleTag)}, không nhất thiết trùng từng món ở trên.</div>
          </div>
          <div class="lookbook">
            ${look.lookbook.map((p) => `
              <figure>${samplePhoto(p.img, p.caption, 'top')}<figcaption class="tiny">${esc(p.caption)}</figcaption></figure>
            `).join('')}
          </div>
          <div class="row-wrap">
            ${searchLink(D.imageSearchUrl(`outfit nam ${look.title}`), 'Tìm thêm mẫu tương tự', 'btn-primary')}
            ${searchLink(D.pinterestUrl(`outfit nam ${look.title}`), 'Xem trên Pinterest')}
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
      { id: 'top', label: 'Áo' },
      { id: 'bottom', label: 'Quần' },
      { id: 'shoes', label: 'Giày' },
      { id: 'accessory', label: 'Phụ kiện' }
    ];
    const filtered = wardrobeFilter === 'all' ? wardrobe : wardrobe.filter((w) => w.category === wardrobeFilter);
    const combo = generatedCombo && generatedCombo.map((c) => ({ category: c.category, item: wardrobe.find((w) => w.id === c.id) || null }));
    const reused = combo && combo.some((c) => c.item && c.item.wornRecently);
    const option = (value, label, current) => `<option value="${value}" ${current === value ? 'selected' : ''}>${label}</option>`;

    return `
      <div class="stack-md">
        <section class="card stack-sm">
          <div class="row-between">
            <div>
              <div class="section-eyebrow">Tận dụng tủ đồ sẵn có</div>
              <h2 class="section-title">Phối đồ tự động từ tủ của bạn</h2>
            </div>
            <button class="btn btn-primary btn-sm" id="btn-gen-combo">Phối bộ mới</button>
          </div>

          ${combo ? `
            <div class="outfit-board">
              ${combo.map(({ category, item }) => `
                <figure class="board-cell">
                  <div class="board-photo">${item ? itemVisual(item) : `<div class="item-placeholder">${icon(category)}</div>`}</div>
                  <figcaption><span class="tiny">${CAT_LABEL[category]}</span>${item ? esc(item.name) : 'Chưa có món nào'}</figcaption>
                </figure>
              `).join('')}
            </div>
            <div class="row-between">
              <span class="tiny">${reused ? 'Có món mới mặc gần đây vì loại đó không còn món khác.' : 'Không có món nào mới mặc gần đây.'}</span>
              <button class="btn btn-soft btn-sm" id="btn-save-combo" style="flex-shrink:0;">♥ Lưu bộ này</button>
            </div>
          ` : '<div class="tiny">Aura chọn Áo + Quần + Giày + Phụ kiện từ tủ của bạn và tránh những món mới mặc gần đây.</div>'}
        </section>

        <form id="wardrobe-add-form" class="card stack-sm">
          <h3 class="section-title">Thêm món đồ vào tủ</h3>
          <div class="grid-2">
            <div class="field">
              <label>Tên món đồ</label>
              <input class="input" name="name" placeholder="VD: Áo sơ mi Linen xanh rêu" value="${esc(draft.name || '')}" required>
            </div>
            <div class="field">
              <label>Phân loại</label>
              <select class="select" name="category">
                ${Object.keys(CAT_LABEL).map((c) => option(c, CAT_LABEL[c], draft.category)).join('')}
              </select>
            </div>
            <div class="field">
              <label>Phong cách</label>
              <select class="select" name="style">
                ${['Smart casual', 'Casual', 'Formal'].map((v) => option(v, v, draft.style)).join('')}
              </select>
            </div>
            <div class="field">
              <label>Màu sắc chính</label>
              <input class="input" type="color" name="color" value="${esc(draft.color || '#6B8E76')}" style="height:42px; padding:4px;">
            </div>
          </div>
          <div class="field">
            <label>Ảnh món đồ</label>
            <div class="photo-drop ${draft.photo ? 'has-photo' : ''}" id="wardrobe-drop">
              <img class="photo-preview" alt="Ảnh món đồ vừa chọn" ${draft.photo ? `src="${esc(draft.photo)}"` : ''}>
              <label class="photo-drop-main">
                <input class="file-hidden" type="file" accept="image/*" capture="environment" data-item-photo aria-label="Chụp ảnh món đồ">
                ${icon('camera')}
                <strong class="when-empty">Chụp ảnh món đồ</strong>
                <strong class="when-photo">Chụp lại</strong>
                <span class="tiny when-empty">Ảnh được thu nhỏ và chỉ lưu trên máy này</span>
              </label>
              <div class="photo-drop-actions">
                <label class="btn btn-outline btn-sm">
                  <input class="file-hidden" type="file" accept="image/*" data-item-photo aria-label="Chọn ảnh từ thư viện">
                  Chọn từ thư viện
                </label>
                <button class="btn btn-danger-soft btn-sm when-photo" type="button" id="btn-photo-clear">Bỏ ảnh</button>
              </div>
            </div>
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
              <div class="wardrobe-thumb">
                ${itemVisual(item)}
                <label class="thumb-photo-btn">
                  <input class="file-hidden" type="file" accept="image/*" data-w-photo="${esc(item.id)}" aria-label="${item.photo ? 'Đổi ảnh' : 'Thêm ảnh'} ${esc(item.name)}">
                  ${icon('camera')}
                </label>
                ${item.wornRecently ? '<span class="badge badge-warm" style="position:absolute; top:8px; left:8px;">Mới mặc gần đây</span>' : ''}
              </div>
              <div class="wardrobe-body">
                <div style="font-weight:650; font-size:14px;">${esc(item.name)}</div>
                <div class="tiny">${esc(item.style)} · ${CAT_LABEL[item.category] || esc(item.category)}</div>
                <div class="row-wrap" style="margin-top:4px;">
                  <button class="btn btn-soft btn-sm" data-w-worn="${esc(item.id)}">${item.wornRecently ? '↺ Bỏ đánh dấu' : '✓ Đã mặc'}</button>
                  <button class="btn btn-outline btn-sm" data-w-fav="${esc(item.id)}">${item.favorite ? '♥' : '♡'}</button>
                  <button class="tiny" style="color:var(--danger); margin-left:auto;" data-w-del="${esc(item.id)}">Xóa</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>

        <section class="card stack-sm">
          <h3 class="section-title">♥ Bộ trang phục yêu thích (${favOutfits.length})</h3>
          ${favOutfits.map((fo) => `
            <div class="card-soft stack-xs">
              <div style="font-weight:650;">${esc(fo.name)}</div>
              <div class="tiny">${esc((fo.items || []).join(' + '))}</div>
              ${fo.note ? `<div class="tiny" style="color:var(--sage);">${esc(fo.note)}</div>` : ''}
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
              <div class="tiny">Lần cắt gần nhất: ${esc(g.lastHaircutDate)} (${daysSince} ngày trước)</div>
            </div>
            <div class="card-soft">
              <div class="tiny">Gợi ý tạo kiểu râu & đường hàm</div>
              <div style="font-weight:600; font-size:13.5px; margin-top:3px;">${esc(g.beardStyle)}</div>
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
                  <img src="${esc(g.selfiePhoto)}" alt="Ảnh selfie của bạn" style="width:100%; max-height:280px; object-fit:cover;">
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
                  <strong>✨ Phân tích kiểu tóc từ Aura:</strong>\n${esc(selfieAiReport)}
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
            <span class="badge">Tự cập nhật khi chọn</span>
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

          <div class="stack-sm">
            <div class="section-eyebrow">Kiểu tóc hợp với bạn</div>
            <div class="hair-grid">
              ${recs.map((r) => `
                <article class="hair-card">
                  ${samplePhoto(r.img, `Ảnh mẫu kiểu tóc ${r.name}`, 'image')}
                  <div class="hair-body">
                    <h4>${r.name}</h4>
                    ${r.lengthHint ? `<span class="badge badge-warm">${r.lengthHint}</span>` : ''}
                    <p>${r.why}</p>
                    <div class="barber-note"><strong>Nói với thợ</strong>${r.barberNote}</div>
                    <p class="tiny"><strong>Tạo kiểu:</strong> ${r.styling}</p>
                    ${searchLink(D.imageSearchUrl(r.query), 'Xem thêm góc chụp')}
                  </div>
                </article>
              `).join('')}
            </div>
          </div>
        </form>

        <!-- Checklist Chăm sóc sáng & tối -->
        <div class="grid-2 grid-stack">
          <section class="card stack-sm">
            <h3 class="section-title">🌅 Chăm sóc da & Tóc buổi sáng</h3>
            <div class="stack-xs">
              ${g.morningChecklist.map((c) => `
                <div class="check-item ${c.done ? 'done' : ''}" data-g-check="morning:${esc(c.id)}">
                  <div class="check-box">${c.done ? '✓' : ''}</div>
                  <div class="check-title">${esc(c.text)}</div>
                </div>
              `).join('')}
            </div>
          </section>

          <section class="card stack-sm">
            <h3 class="section-title">🌙 Vệ sinh & Dưỡng da buổi tối</h3>
            <div class="stack-xs">
              ${g.nightChecklist.map((c) => `
                <div class="check-item ${c.done ? 'done' : ''}" data-g-check="night:${esc(c.id)}">
                  <div class="check-box">${c.done ? '✓' : ''}</div>
                  <div class="check-title">${esc(c.text)}</div>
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
          S.update('styleContext', {
            [field]: e.target.value,
            ...(field === 'weather' ? { weatherManualDate: S.getTodayKey() } : {})
          });
          rerender();
        });
      }
    });

    // Lỗi tải ảnh mẫu: ẩn ảnh để lộ icon phía sau
    root.querySelectorAll('[data-sample-img]').forEach((img) => {
      img.addEventListener('error', () => { img.hidden = true; });
    });

    const genBtn = root.querySelector('#btn-gen-combo');
    if (genBtn) {
      genBtn.addEventListener('click', () => {
        const previous = (generatedCombo || []).map((c) => c.id);
        generatedCombo = window.Aura.Data.pickOutfit(S.get('wardrobe'), previous)
          .map(({ category, item }) => ({ category, id: item ? item.id : null }));
        rerender();
      });
    }

    const saveComboBtn = root.querySelector('#btn-save-combo');
    if (saveComboBtn && generatedCombo) {
      saveComboBtn.addEventListener('click', () => {
        const names = generatedCombo.map((c) => S.get('wardrobe').find((w) => w.id === c.id)).filter(Boolean).map((i) => i.name);
        if (!names.length) return;
        S.update('favoriteOutfits', (list) => [
          {
            id: 'fo_' + Date.now(),
            name: `Bộ phối · ${new Date().toLocaleDateString('vi-VN', { day: 'numeric', month: 'short' })}`,
            items: names,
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
      const drop = root.querySelector('#wardrobe-drop');
      const submitBtn = addForm.querySelector('[type="submit"]');
      const showPhoto = (photo) => {
        draft.photo = photo;
        drop.classList.toggle('has-photo', !!photo);
        const preview = drop.querySelector('.photo-preview');
        if (photo) preview.src = photo; else preview.removeAttribute('src');
      };
      const takePhoto = async (file) => {
        if (!file) return;
        submitBtn.disabled = true; // tránh lưu khi ảnh chưa nén xong
        const photo = await readPhoto(file);
        submitBtn.disabled = false;
        if (photo) showPhoto(photo);
      };

      addForm.addEventListener('input', () => {
        const { name, category, style, color } = addForm.elements;
        Object.assign(draft, { name: name.value, category: category.value, style: style.value, color: color.value });
      });
      drop.querySelectorAll('[data-item-photo]').forEach((input) => {
        input.addEventListener('change', async () => {
          await takePhoto(input.files[0]);
          input.value = ''; // chọn lại đúng ảnh cũ vẫn nhận
        });
      });
      drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('dragging'); });
      drop.addEventListener('dragleave', () => drop.classList.remove('dragging'));
      drop.addEventListener('drop', (e) => {
        e.preventDefault();
        drop.classList.remove('dragging');
        takePhoto(e.dataTransfer.files[0]);
      });
      root.querySelector('#btn-photo-clear').addEventListener('click', () => showPhoto(''));

      addForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const { name, category, style, color } = addForm.elements;
        if (!name.value.trim()) return;
        const item = {
          id: 'w_' + Date.now(),
          name: name.value.trim(),
          category: category.value,
          style: style.value,
          color: color.value || '#6B8E76',
          wornRecently: false,
          favorite: false,
          photo: draft.photo || ''
        };
        // Bộ nhớ đầy: app đã tự báo lỗi, giữ nguyên form để không mất công nhập lại
        if (!S.set('wardrobe', [item, ...S.get('wardrobe')])) return;
        draft = {};
        window.Aura.App.toast('Đã thêm vào Tủ đồ ảo');
        rerender();
      });
    }

    root.querySelectorAll('[data-w-photo]').forEach((input) => {
      input.addEventListener('change', async () => {
        const photo = input.files[0] && await readPhoto(input.files[0]);
        if (!photo) return;
        const saved = S.set('wardrobe', S.get('wardrobe').map((i) => (i.id === input.dataset.wPhoto ? { ...i, photo } : i)));
        if (!saved) return;
        window.Aura.App.toast('Đã lưu ảnh món đồ');
        rerender();
      });
    });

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
        let dataUrl;
        try {
          dataUrl = await compressImage(file, 420);
        } catch (_e) {
          window.Aura.App.toast('Không đọc được ảnh này — thử ảnh JPG hoặc PNG', true);
          return;
        }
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

        selfieAiReport = `• Tỷ lệ phù hợp (${g.faceShape} · ${g.hairTexture}): ${recs[0].why}\n• Kiểu tóc nên thử trước: "${recs[0].name}". Nói với thợ: ${recs[0].barberNote}\n• Mẹo khí hậu ẩm Việt Nam: Sấy dựng mái 30 giây + dùng sáp mờ (matte clay), tránh sáp bóng dễ bết.`;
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
      gpForm.addEventListener('submit', (e) => e.preventDefault());
      gpForm.addEventListener('change', () => {
        const fd = new FormData(gpForm);
        S.update('grooming', {
          faceShape: fd.get('faceShape'),
          hairLength: fd.get('hairLength'),
          hairTexture: fd.get('hairTexture'),
          maintenance: fd.get('maintenance')
        });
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
