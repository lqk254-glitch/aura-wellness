/* =========================================================
   Dán số liệu Apple Health (views/health.js)
   iOS tách bộ nhớ của Safari và app trên màn hình chính, nên link
   ?sync_steps=... mở trong Safari không tới được app đã cài.
   Phím tắt sao chép số liệu → chạm "Dán từ Apple Health" trong Aura.
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.Health = (function () {
  const SAMPLE = 'steps=8500&sleep=7.5&weight=94.2&activity=40';

  function apply(text) {
    const summary = window.Aura.Sync.applyHealthText(text);
    if (!summary) return false;
    window.Aura.App.closeModal();
    window.Aura.App.toast(`Đã nhập: ${summary}`);
    window.Aura.App.render();
    return true;
  }

  async function paste() {
    let text = '';
    try {
      text = await navigator.clipboard.readText();
    } catch (_e) {}
    if (!apply(text)) openManual(text ? 'Bộ nhớ tạm chưa có số liệu sức khỏe.' : '');
  }

  function openManual(note) {
    window.Aura.App.openModal(`
      <div class="stack-md">
        <div class="row-between">
          <h2 class="section-title" style="font-size:19px;">Dán từ Apple Health</h2>
          <button class="btn-icon" data-close-modal="1" aria-label="Đóng">✕</button>
        </div>
        ${note ? `<div class="card-soft" style="font-size:13.5px;">${note}</div>` : ''}
        <form id="health-paste-form" class="stack-sm">
          <textarea class="textarea" name="text" aria-label="Số liệu sức khỏe" placeholder="${SAMPLE}" required></textarea>
          <div class="tiny" id="health-paste-error" role="alert"></div>
          <button class="btn btn-primary" type="submit">Nhập số liệu</button>
        </form>
        <details ${note ? 'open' : ''}>
          <summary style="font-weight:600; font-size:14px;">Cách tạo Phím tắt trên iPhone</summary>
          ${steps()}
        </details>
      </div>
    `, (sheet) => {
      sheet.querySelector('#health-paste-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (!apply(e.target.elements.text.value)) {
          sheet.querySelector('#health-paste-error').textContent = `Không tìm thấy số liệu hợp lệ. Mẫu đúng: ${SAMPLE}`;
        }
      });
    });
  }

  function steps() {
    return `
      <ol class="session-steps">
        <li>Mở app <strong>Phím tắt</strong>, tạo phím tắt mới tên “Aura”.</li>
        <li>Thêm tác vụ tìm mẫu sức khỏe: loại <strong>Số bước</strong>, ngày bắt đầu là <strong>hôm nay</strong>.</li>
        <li>Thêm tác vụ tính thống kê, chọn <strong>Tổng</strong>.</li>
        <li>Lặp lại cho cân nặng (lấy mẫu mới nhất) hoặc phút tập nếu muốn.</li>
        <li>Thêm tác vụ <strong>Văn bản</strong>: <code>steps=[kết quả]&amp;weight=[kết quả]</code>. Dùng được: steps, sleep (giờ), water (lít), weight (kg), activity (phút).</li>
        <li>Thêm tác vụ <strong>Sao chép vào bộ nhớ tạm</strong>.</li>
        <li>Chạy phím tắt, mở Aura rồi chạm <strong>Dán từ Apple Health</strong>.</li>
      </ol>`;
  }

  return { paste, steps };
})();
