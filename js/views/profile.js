/* =========================================================
   HỒ SƠ, GIAO DIỆN, ĐỒNG BỘ SỨC KHỎE & BẢO MẬT (views/profile.js)
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.Profile = (function () {
  const esc = window.Aura.esc;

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
              <span class="profile-crest-letter">${esc((p.name || 'K').charAt(0).toUpperCase())}</span>
            </div>
            <div>
              <h2 class="section-title" style="font-size:19.5px; letter-spacing:-0.015em;">${esc(p.name || 'Khanh')} · ${esc(p.country)}</h2>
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
              <input name="name" value="${esc(p.name || 'Khanh')}">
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
              <input name="city" value="${esc(p.city || 'TP. Hồ Chí Minh')}">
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
        <section class="card row-between" id="profile-sync-shortcut-card" role="button" style="cursor:pointer; padding:16px 20px;">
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
            <span class="badge ${lastSync || cloud.lastSyncedAt ? '' : 'badge-muted'}">${lastSync || cloud.lastSyncedAt ? 'Đã đồng bộ' : 'Chưa đồng bộ'}</span>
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
              <strong>Đồng bộ gần nhất:</strong> ${esc(lastSync.source)} · ${esc(lastSync.at)} (${esc(lastSync.summary)})
            </div>
          ` : ''}

          <div class="grid-2">
            <div class="card-soft stack-xs" style="font-size:13px;">
              <strong>📱 Tự động qua Apple Shortcuts trên iPhone:</strong>
              <div>Tạo Phím tắt đọc <em>Bước chân, Giấc ngủ, Cân nặng</em> từ Apple Health rồi mở link Aura kèm tham số:</div>
              <code style="font-size:11.5px; word-break:break-all; color:var(--sage-dark);">${shortcutSampleUrl}</code>
              <button class="btn btn-soft btn-sm" id="btn-test-health-sync" style="align-self:flex-start; margin-top:4px;">Sao chép link mẫu</button>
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
              <input class="input" type="password" id="cloud-token" placeholder="ghp_... (chỉ cần quyền gist)" value="${esc(cloud.token || '')}">
            </div>
          </div>

          <div class="grid-2">
            <div class="field">
              <label>Private Gist ID (tự tạo sau lần đẩy đầu tiên)</label>
              <input class="input" id="cloud-gist-id" placeholder="Tự động điền sau lần đẩy lên mây" value="${esc(cloud.gistId || '')}">
            </div>
            <div class="field">
              <label>Trạng thái đồng bộ</label>
              <div class="card-soft tiny" style="padding:10px 12px;">${cloud.lastSyncedAt ? `Đồng bộ gần nhất: ${esc(cloud.lastSyncedAt)}` : 'Chỉ lưu cục bộ (Riêng tư mặc định)'}</div>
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
              <input class="input" name="apiEndpoint" placeholder="https://api.openai.com/v1/chat/completions" value="${esc(ai.apiEndpoint || '')}">
            </div>
            <div class="field">
              <label>Tên Model</label>
              <input class="input" name="model" placeholder="gpt-4o-mini" value="${esc(ai.model || 'gpt-4o-mini')}">
            </div>
          </div>
          <div class="field">
            <label>API Key (chỉ lưu trên thiết bị này)</label>
            <input class="input" type="password" name="apiKey" placeholder="sk-..." value="${esc(ai.apiKey || '')}">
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
            <button class="btn btn-outline btn-sm" id="btn-export-data">⬇ Xuất JSON (không kèm khóa bí mật)</button>
            <label class="btn btn-outline btn-sm" style="cursor:pointer;">
              ⬆ Nhập JSON thường
              <input type="file" id="input-import-data" accept="application/json" style="display:none;">
            </label>
            <button class="btn btn-danger-soft btn-sm" id="btn-reset-data">Xóa dữ liệu & bắt đầu lại</button>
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
        const before = S.get('profile');
        const kg = parseFloat(fd.get('weightKg'));
        S.update('profile', {
          name: String(fd.get('name') || 'Khanh').trim(),
          age: parseInt(fd.get('age'), 10) || 27,
          gender: fd.get('gender'),
          city: String(fd.get('city') || 'TP. Hồ Chí Minh').trim(),
          heightCm: parseInt(fd.get('heightCm'), 10) || 174,
          targetWeightKg: parseFloat(fd.get('targetWeightKg')) || 82,
          waterTargetL: parseFloat(fd.get('waterTargetL')) || 3.0,
          stepsTarget: parseInt(fd.get('stepsTarget'), 10) || 8500,
          sleepTargetH: parseFloat(fd.get('sleepTargetH')) || 7.5
        });
        // Sửa cân nặng ở Hồ sơ = một lần cân hôm nay, để hai nơi luôn khớp nhau
        if (kg >= 40 && kg <= 300 && kg !== before.weightKg) S.updateDayLog({ weight: kg });
        window.Aura.App.toast('Đã lưu hồ sơ của Khanh ✓');
        rerender();
        if (S.get('profile').city !== before.city) window.Aura.App.refreshWeather();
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
        const url = `${location.origin}${location.pathname}?sync_steps=8500&sync_sleep=7.5&sync_water=2.8&sync_activity=40`;
        window.Aura.App.copyText(url, 'Đã sao chép link mẫu');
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
            if (!S.importAll(parsed)) throw new Error('invalid');
            window.Aura.App.toast('Đã khôi phục sao lưu ✓');
            window.Aura.App.render();
          } catch (_err) {
            window.Aura.App.toast('File không hợp lệ hoặc bộ nhớ đầy — dữ liệu cũ được giữ nguyên', true);
          }
        };
        reader.readAsText(file);
      });
    }

    const resetBtn = root.querySelector('#btn-reset-data');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (confirm('Xóa toàn bộ nhật ký, tủ đồ, ảnh và cài đặt Aura trên máy này? Không thể hoàn tác — nên xuất bản sao lưu trước.')) {
          S.resetAll();
          window.Aura.App.toast('Đã đặt lại Aura');
          window.Aura.App.render();
        }
      });
    }
  }

  return { render, bind };
})();
