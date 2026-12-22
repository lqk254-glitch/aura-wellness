/* =========================================================
   Quản lý thói quen (views/habits.js)
   Thêm / sửa tên / xóa trong một modal; chỉ ghi khi bấm Lưu.
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.Habits = (function () {
  const esc = window.Aura.esc;
  const MAX = 20;

  function open() {
    const S = window.Aura.Storage;
    const App = window.Aura.App;
    let draft = S.get('habits').map((h) => ({ ...h }));
    let seq = 0;

    App.openModal(`
      <form class="stack-md" id="habits-form">
        <div class="row-between">
          <h2 class="section-title" style="font-size:19px;">Thói quen của bạn</h2>
          <button type="button" class="btn-icon" data-close-modal="1" aria-label="Đóng">✕</button>
        </div>
        <div class="stack-xs" id="habit-rows"></div>
        <div class="row">
          <input class="input" id="habit-new" maxlength="80" autocomplete="off" enterkeyhint="done" aria-label="Thói quen mới" placeholder="Thêm thói quen, vd: Đọc sách 15 phút">
          <button type="button" class="btn btn-soft" id="habit-add" style="flex-shrink:0;">Thêm</button>
        </div>
        <div class="row-wrap" id="habit-restore"></div>
        <button class="btn btn-primary" type="submit" style="width:100%;">Lưu thay đổi</button>
      </form>
    `, (sheet) => {
      const rows = sheet.querySelector('#habit-rows');
      const input = sheet.querySelector('#habit-new');

      function paint() {
        rows.innerHTML = draft.length ? draft.map((h) => {
          const auto = S.autoHabitLabel(h.id);
          return `
            <div class="card-soft habit-row" data-id="${esc(h.id)}">
              <div class="row">
                <input class="input" maxlength="80" data-habit-title value="${esc(h.title)}" aria-label="Tên thói quen">
                <button type="button" class="btn btn-danger-soft btn-sm" data-habit-del aria-label="Xóa ${esc(h.title)}">Xóa</button>
              </div>
              ${auto ? `<label class="habit-auto"><input type="checkbox" data-habit-auto ${h.auto === false ? '' : 'checked'}> Tự đánh dấu khi ${auto}</label>` : ''}
            </div>`;
        }).join('') : '<div class="tiny">Chưa có thói quen nào. Thêm một việc nhỏ để bắt đầu nhé.</div>';

        const missing = S.defaultHabits().filter((d) => !draft.some((h) => h.id === d.id));
        sheet.querySelector('#habit-restore').innerHTML = missing.length
          ? `<span class="tiny">Thêm lại:</span>${missing.map((d) => `<button type="button" class="chip" data-habit-restore="${d.id}">${d.title}</button>`).join('')}`
          : '';
      }

      function add(h) {
        if (draft.length >= MAX) {
          App.toast(`Tối đa ${MAX} thói quen — ít mà đều sẽ dễ giữ hơn`);
          return false;
        }
        draft.push(h);
        paint();
        return true;
      }

      function addTyped() {
        const title = input.value.trim();
        if (!title) return;
        if (add({ id: `c_${Date.now()}_${seq++}`, title, category: 'Cá nhân', icon: '' })) input.value = '';
      }

      rows.addEventListener('input', (e) => {
        const h = draft.find((x) => x.id === e.target.closest('.habit-row').dataset.id);
        if (e.target.matches('[data-habit-title]')) h.title = e.target.value;
        else h.auto = e.target.checked;
      });
      rows.addEventListener('click', (e) => {
        if (!e.target.closest('[data-habit-del]')) return;
        const id = e.target.closest('.habit-row').dataset.id;
        draft = draft.filter((h) => h.id !== id);
        paint();
      });
      sheet.querySelector('#habit-restore').addEventListener('click', (e) => {
        const b = e.target.closest('[data-habit-restore]');
        if (b) add(S.defaultHabits().find((d) => d.id === b.dataset.habitRestore));
      });
      sheet.querySelector('#habit-add').addEventListener('click', addTyped);
      input.addEventListener('keydown', (e) => {
        // isComposing: đang gõ dấu tiếng Việt, Enter chỉ để chốt chữ
        if (e.key !== 'Enter' || e.isComposing) return;
        e.preventDefault();
        addTyped();
      });
      sheet.querySelector('#habits-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (input.value.trim()) addTyped();
        const before = S.get('habits');
        const next = draft.map((h) => {
          const old = before.find((b) => b.id === h.id);
          const title = h.title.trim() || (old && old.title) || '';
          return { ...h, title };
        }).filter((h) => h.title);
        if (!S.set('habits', next)) return;
        S.syncAutoHabits();
        App.closeModal();
        App.toast('Đã lưu thói quen');
        App.render();
      });
      paint();
    });
  }

  return { open };
})();
