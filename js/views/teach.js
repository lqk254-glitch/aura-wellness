/* =========================================================
   Giảng dạy (views/teach.js)
   Hôm nay · Lịch tuần · Bài dạy · Học viên · Việc
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.Teach = (function () {
  const esc = window.Aura.esc;
  const T = window.Aura.Teach;
  const App = () => window.Aura.App;
  const today = () => window.Aura.Storage.getTodayKey();

  const SUBS = [['today', 'Hôm nay'], ['week', 'Lịch tuần'], ['lessons', 'Bài dạy'], ['students', 'Học viên'], ['tasks', 'Việc']];
  const DOW = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const DOW_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

  let sub = 'today';
  let week = 0;
  let classFilter = 'all';
  let lessonFilter = 'open';

  const dm = (k) => { const d = T.parse(k); return `${d.getDate()}/${d.getMonth() + 1}`; };
  function dayName(k) {
    const t = today();
    if (k === t) return 'Hôm nay';
    if (k === T.addDays(t, 1)) return 'Ngày mai';
    if (k === T.addDays(t, -1)) return 'Hôm qua';
    return `${DOW_SHORT[T.parse(k).getDay()]} ${dm(k)}`;
  }
  const hours = (m) => `${(m / 60).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} giờ`;
  const dot = (c) => `<i class="cls-dot c${c.color}" aria-hidden="true"></i>`;
  const clsTag = (id) => { const c = T.find('classes', id); return c ? `<span class="cls-tag">${dot(c)}${esc(c.name)}</span>` : ''; };
  const STATUS_CLS = { draft: 'badge-warm', ready: '', taught: 'badge-muted' };
  const status = (l) => `<span class="badge ${STATUS_CLS[l.status]}">${T.STATUS[l.status]}</span>`;
  const title = (a, b, sub2, action = '') => `
    <div class="teach-head">
      <div><h1 class="page-greeting teach-title">${a} <em>${b}</em></h1>${sub2 ? `<p class="muted">${sub2}</p>` : ''}</div>
      ${action ? `<div class="row-wrap">${action}</div>` : ''}
    </div>`;
  const btn = (act, label, cls = 'btn-primary', id = '') => `<button class="btn ${cls}" data-t="${act}" data-id="${esc(id)}">${label}</button>`;
  const empty = (text, action = '') => `<div class="card teach-empty"><p class="muted">${text}</p>${action}</div>`;

  // ---- Thẻ lịch dạy (dùng ở Trang chủ và tab Hôm nay) ----
  const sid = (s) => `${s.classId}|${s.date}|${s.start}|${s.extraId}`;
  function sessionRow(s) {
    const now = new Date().getHours() * 60 + new Date().getMinutes();
    const isToday = s.date === today();
    const past = isToday && T.mins(s.end) <= now;
    const live = isToday && !past && T.mins(s.start) <= now;
    return `
      <div class="teach-slot ${past ? 'past' : ''}">
        <div class="teach-time"><strong>${s.start}</strong><span>đến ${s.end}</span></div>
        <div class="teach-slot-body">
          <strong>${s.lesson ? esc(s.lesson.title) : 'Chưa có bài dạy'}</strong>
          <span>${esc([s.cls.name, s.cls.room, live ? 'Đang diễn ra' : s.lesson ? T.STATUS[s.lesson.status] : ''].filter(Boolean).join(' · '))}</span>
        </div>
        <button class="hero-pill-btn ${s.lesson ? '' : 'solid'}" data-t="session-lesson" data-id="${esc(sid(s))}">${s.lesson ? 'Mở bài' : 'Soạn bài'}</button>
      </div>`;
  }

  function homeCard() {
    if (!T.list('classes').length) return '';
    const list = T.sessions(today());
    const due = T.dueTasks().length;
    const next = list.length ? null : T.nextSession();
    if (!list.length && !next && !due) return '';
    return `
      <section class="card-sage teach-hero" id="home-teach">
        <div class="row-between">
          <h2 class="teach-hero-title">${list.length ? 'Lịch dạy hôm nay' : 'Hôm nay không có lớp'}</h2>
          <button class="hero-pill-btn" data-nav="teach">${due ? `${due} việc đến hạn` : 'Mở'} →</button>
        </div>
        ${list.map(sessionRow).join('')}
        ${next ? `<p class="teach-next">Buổi kế tiếp: ${esc(next.cls.name)}, ${dayName(next.date).toLowerCase()} lúc ${next.start}</p>` : ''}
      </section>`;
  }

  // ---- Hôm nay ----
  function taskRow(t, full) {
    const late = t.due && t.due < today() && !t.doneAt;
    return `
      <div class="task-row ${t.doneAt ? 'done' : ''}">
        <button class="task-check" data-t="task-tick" data-id="${esc(t.id)}" role="checkbox" aria-checked="${!!t.doneAt}" aria-label="Xong: ${esc(t.title)}"><span class="check-box">${t.doneAt ? '✓' : ''}</span></button>
        <div class="task-body">
          <button class="task-title" data-t="task" data-id="${esc(t.id)}">${esc(t.title)}</button>
          <div class="task-meta">
            ${t.due ? `<span class="badge ${late ? 'badge-danger' : t.due === today() ? 'badge-warm' : 'badge-muted'}">${late ? `Quá hạn · ${dayName(t.due).toLowerCase()}` : dayName(t.due)}</span>` : ''}
            ${t.prio === 'high' ? '<span>Ưu tiên cao</span>' : ''}${clsTag(t.classId)}
          </div>
          ${full && t.subs.length ? `<div class="task-subs">${t.subs.map((s, i) => `<button class="task-sub ${s.done ? 'done' : ''}" data-t="sub-tick" data-id="${esc(t.id)}" data-i="${i}" role="checkbox" aria-checked="${s.done}"><span class="check-box">${s.done ? '✓' : ''}</span>${esc(s.t)}</button>`).join('')}</div>`
            : t.subs.length ? `<span class="tiny">${t.subs.filter((s) => s.done).length}/${t.subs.length} bước</span>` : ''}
        </div>
      </div>`;
  }

  function weekChart() {
    const days = T.weekOf(today());
    const m = days.map((d) => T.totalMins(T.sessions(d)));
    const max = Math.max(...m, 60);
    const sum = m.reduce((a, b) => a + b, 0);
    const busiest = m.indexOf(Math.max(...m));
    return `
      <section class="card stack-sm">
        <h2 class="section-title">Giờ dạy tuần này</h2>
        <div class="teach-big"><strong>${(sum / 60).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}</strong><span class="muted">giờ đứng lớp${sum ? `, nặng nhất ${DOW[T.parse(days[busiest]).getDay()]}` : ''}</span></div>
        <div class="load-chart" role="img" aria-label="${days.map((d, i) => `${DOW[T.parse(d).getDay()]} ${hours(m[i])}`).join(', ')}">
          ${days.map((d, i) => `<div class="${d === today() ? 'now' : ''}"><span>${m[i] ? (m[i] / 60).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) : ''}</span><i style="height:${Math.round((m[i] / max) * 74) + 3}px"></i><b>${DOW_SHORT[T.parse(d).getDay()]}</b></div>`).join('')}
        </div>
      </section>`;
  }

  function balanceCard(load) {
    if (!load) return '';
    const steps = [
      load.workoutAt && [load.workoutAt, 'Tập xong trước khi ăn'],
      load.dinnerBy && [load.dinnerBy, 'Ăn tối xong trước khi vào lớp'],
      load.dinnerAfter && load.dinnerAfter !== load.lastEnd && [load.dinnerAfter, 'Ăn tối trong giờ nghỉ giữa hai lớp'],
      load.late && [load.lastEnd, load.dinnerAfter === load.lastEnd ? 'Tan lớp, ăn nhẹ, hạ nhịp 10 phút' : 'Tan lớp, hạ nhịp 10 phút, chưa mở tin nhắn'],
      load.late && [window.Aura.Storage.get('wellnessSettings').bedtime || '23:00', 'Lên giường, bài chấm để sáng mai']
    ].filter(Boolean).sort((a, b) => a[0].localeCompare(b[0]));
    if (!steps.length) return '';
    return `
      <section class="card stack-sm">
        <h2 class="section-title">Giữ sức quanh giờ dạy</h2>
        <ol class="balance">${steps.map(([t, x]) => `<li><strong>${t}</strong><span>${x}</span></li>`).join('')}</ol>
        <p class="tiny" style="margin:0;">Aura đã đưa các mốc này vào Kế hoạch hôm nay ở Trang chủ.</p>
      </section>`;
  }

  function viewToday() {
    const d = new Date();
    const list = T.sessions(today());
    const due = T.dueTasks();
    const att = T.attention();
    const links = T.list('links');
    const noLesson = list.filter((s) => !s.lesson).length;
    const line = list.length
      ? `${list.length} buổi dạy, ${hours(T.totalMins(list))}.${noLesson ? ` ${noLesson} buổi chưa soạn bài.` : ' Bài đã có đủ.'}`
      : 'Hôm nay không có lớp.';
    const next = list.length ? null : T.nextSession();
    // Dùng đúng độ dài buổi tập của Kế hoạch hôm nay để hai nơi hiện cùng một giờ
    const S = window.Aura.Storage;
    const plan = window.Aura.Plan.generateDailyPlan(S.get('profile'), S.getDayLog(S.isoDate(-1)), S.getDayLog());
    const balance = balanceCard(T.dayLoad(undefined, plan.todaySession.duration));
    return `
      ${title(DOW[d.getDay()].split(' ')[0], `${DOW[d.getDay()].split(' ')[1] || ''}, ${d.getDate()} tháng ${d.getMonth() + 1}`, line, btn('task', 'Thêm việc'))}
      <div class="teach-main">
        <section class="card-sage teach-hero">
          <h2 class="teach-hero-title">Lịch dạy hôm nay</h2>
          ${list.length ? list.map(sessionRow).join('') : `<p class="teach-next">${next ? `Buổi kế tiếp: ${esc(next.cls.name)}, ${dayName(next.date).toLowerCase()} lúc ${next.start}` : 'Hai tuần tới chưa có buổi nào.'}</p>`}
        </section>
        <section class="card stack-xs">
          <div class="row-between"><h2 class="section-title">Việc đến hạn</h2><button class="link-btn" data-t="go" data-id="tasks">Tất cả việc</button></div>
          ${due.length ? due.slice(0, 5).map((t) => taskRow(t)).join('') : '<p class="muted" style="margin:0;">Không có việc nào đến hạn.</p>'}
        </section>
      </div>
      <div class="teach-three ${balance ? 'four' : ''}">
        ${balance}
        ${weekChart()}
        <section class="card stack-sm">
          <div class="row-between"><h2 class="section-title">Học viên cần để ý</h2><button class="link-btn" data-t="go" data-id="students">Tiến độ</button></div>
          ${att.length ? `<div>${att.slice(0, 4).map(({ st, why }) => `<button class="att-row" data-t="student" data-id="${esc(st.id)}"><span><strong>${esc(st.name)}</strong> ${clsTag(st.classId)}</span><span class="muted">${why.join(', ')}</span></button>`).join('')}</div>` : '<p class="muted" style="margin:0;">Chưa có ai cần kèm thêm.</p>'}
        </section>
        <section class="card stack-sm">
          <div class="row-between"><h2 class="section-title">Link hay mở</h2><button class="link-btn" data-t="link">Thêm</button></div>
          ${links.length ? `<div>${links.map((l) => `<div class="link-row"><a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.title)} ↗</a><button class="link-btn" data-t="link" data-id="${esc(l.id)}" aria-label="Sửa ${esc(l.title)}">Sửa</button></div>`).join('')}</div>` : '<p class="muted" style="margin:0;">Trang nộp bài, bảng điểm, Notion… để đây cho nhanh.</p>'}
        </section>
      </div>`;
  }

  // ---- Lịch tuần ----
  function viewWeek() {
    const days = T.weekOf(today(), week);
    const all = days.map((d) => T.sessions(d));
    return `
      ${title('Lịch', 'tuần', `${dm(days[0])} đến ${dm(days[6])}, ${hours(T.totalMins(all.flat()))} đứng lớp.`, btn('classes', 'Quản lý lớp', 'btn-outline') + btn('extra', 'Thêm buổi lẻ'))}
      <div class="row-wrap">
        ${[[-1, 'Tuần trước'], [0, 'Tuần này'], [1, 'Tuần sau']].map(([n, l]) => `<button class="chip ${week === n ? 'selected' : ''}" data-t="week" data-id="${n}">${l}</button>`).join('')}
      </div>
      <div class="week-grid">
        ${days.map((d, i) => {
          const off = T.cancelled(d);
          return `
          <section class="week-day ${d === today() ? 'now' : ''}">
            <header><strong>${DOW[T.parse(d).getDay()]}</strong><span>${dm(d)}</span></header>
            ${all[i].map((s) => `
              <button class="week-slot c${s.cls.color}" data-t="session" data-id="${esc(sid(s))}">
                <span class="week-time">${s.start}–${s.end}</span>
                <strong>${esc(s.cls.name)}</strong>
                ${s.cls.room ? `<span>${esc(s.cls.room)}</span>` : ''}
                <span class="week-lesson ${s.lesson ? '' : 'none'}">${s.lesson ? esc(s.lesson.title) : 'Chưa soạn bài'}</span>
              </button>`).join('') || '<span class="week-free">Trống</span>'}
            ${off ? `<button class="link-btn" data-t="restore" data-id="${d}">Khôi phục ${off} buổi nghỉ</button>` : ''}
          </section>`;
        }).join('')}
      </div>`;
  }

  // ---- Bài dạy ----
  const classChips = () => {
    const cs = T.list('classes');
    if (classFilter !== 'all' && !cs.some((c) => c.id === classFilter)) classFilter = 'all';
    return cs.length > 1 ? `<div class="tip-filters">
      <button class="chip ${classFilter === 'all' ? 'selected' : ''}" data-t="class-filter" data-id="all">Tất cả lớp</button>
      ${cs.map((c) => `<button class="chip ${classFilter === c.id ? 'selected' : ''}" data-t="class-filter" data-id="${esc(c.id)}">${dot(c)}${esc(c.name)}</button>`).join('')}</div>` : '';
  };
  const inClass = (x) => classFilter === 'all' || x.classId === classFilter;

  function viewLessons() {
    const chips = classChips();
    const mine = T.list('lessons').filter(inClass);
    const open = mine.filter((l) => l.status !== 'taught').sort((a, b) => a.date.localeCompare(b.date));
    const taught = mine.filter((l) => l.status === 'taught').sort((a, b) => b.date.localeCompare(a.date));
    const list = lessonFilter === 'open' ? open : taught;
    return `
      ${title('Bài', 'dạy', 'Mục tiêu, các bước và bài về nhà cho từng buổi.', btn('lesson', 'Thêm bài dạy'))}
      <div class="segmented">
        <button class="seg-btn ${lessonFilter === 'open' ? 'active' : ''}" data-t="lesson-filter" data-id="open">Sắp dạy (${open.length})</button>
        <button class="seg-btn ${lessonFilter === 'taught' ? 'active' : ''}" data-t="lesson-filter" data-id="taught">Đã dạy (${taught.length})</button>
      </div>
      ${chips}
      ${list.length ? `<div class="lesson-grid">${list.map((l) => `
        <article class="card lesson-card">
          <div class="lesson-top">${status(l)}<span>${dayName(l.date)}</span>${clsTag(l.classId)}</div>
          <h2>${esc(l.title)}</h2>
          ${l.goal ? `<p>${esc(l.goal)}</p>` : ''}
          ${l.steps ? `<ul>${l.steps.split('\n').filter((x) => x.trim()).slice(0, 5).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
          ${l.homework ? `<p><strong>Về nhà:</strong> ${esc(l.homework)}</p>` : ''}
          ${l.url ? `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">Mở tài liệu ↗</a>` : ''}
          <div class="row-wrap lesson-acts">
            ${btn('lesson', 'Sửa', 'btn-soft btn-sm', l.id)}
            ${btn('lesson-ai', 'Chép câu lệnh AI', 'btn-outline btn-sm', l.id)}
            ${btn('lesson-copy', 'Nhân bản', 'btn-outline btn-sm', l.id)}
          </div>
        </article>`).join('')}</div>` : empty(lessonFilter === 'open' ? 'Chưa có bài nào sắp dạy.' : 'Bài đã dạy sẽ nằm ở đây để dùng lại.')}`;
  }

  // ---- Học viên ----
  function viewStudents() {
    const chips = classChips();
    const list = T.list('students').filter(inClass);
    return `
      ${title('Học', 'viên', 'Chạm vào ô điểm để đổi mức 1 đến 4.', (list.length ? btn('homework', 'Chốt bài tập', 'btn-outline') : '') + btn('students-add', 'Thêm học viên'))}
      <div class="lv-legend">${[1, 2, 3, 4].map((n) => `<span><i class="lv lv${n}">${n}</i>${T.LEVELS[n]}</span>`).join('')}</div>
      ${chips}
      ${list.length ? `<div class="card st-list">${list.map((s) => {
        const low = s.hwTotal >= 3 && s.hwDone / s.hwTotal < 0.6;
        return `
        <div class="st-row">
          <button class="st-name" data-t="student" data-id="${esc(s.id)}"><strong>${esc(s.name)}</strong>${clsTag(s.classId)}</button>
          <div class="st-skills">${T.SKILLS.map(([k, n]) => `<button class="lv-btn" data-t="skill" data-id="${esc(s.id)}" data-k="${k}" aria-label="${n} của ${esc(s.name)}: ${T.LEVELS[s[k]]}"><small>${n}</small><i class="lv lv${s[k]}">${s[k] || '–'}</i></button>`).join('')}</div>
          <div class="st-info">${s.hwTotal ? `<span class="badge ${low ? 'badge-danger' : 'badge-muted'}">Bài tập ${s.hwDone}/${s.hwTotal}</span>` : ''}${s.note ? `<span class="muted">${esc(s.note)}</span>` : ''}</div>
          ${btn('student-ai', 'Câu lệnh AI', 'btn-outline btn-sm', s.id)}
        </div>`;
      }).join('')}</div>` : empty('Chưa có học viên nào. Dán cả danh sách tên một lần cũng được.')}`;
  }

  // ---- Việc ----
  function viewTasks() {
    const open = T.openTasks();
    const done = T.list('tasks').filter((t) => t.doneAt).sort((a, b) => b.doneAt.localeCompare(a.doneAt)).slice(0, 15);
    return `
      ${title('Việc', 'cần làm', open.length ? `${open.length} việc đang mở, ${T.dueTasks().length} việc đến hạn.` : '', btn('task', 'Thêm việc'))}
      ${open.length ? `<section class="card">${open.map((t) => taskRow(t, true)).join('')}</section>` : empty('Xong hết rồi. Nghỉ một chút nhé.')}
      ${done.length ? `<details class="card plan-period"><summary><strong>Đã xong</strong><span class="tiny">${done.length}</span></summary>${done.map((t) => taskRow(t)).join('')}</details>` : ''}`;
  }

  function render() {
    if (!T.list('classes').length) {
      return `<div class="stack-lg">
        ${title('Giảng', 'dạy', 'Lịch lớp, bài dạy, học viên và việc cần làm, ở cùng chỗ với sức khỏe.')}
        <section class="card-sage teach-hero teach-start">
          <h2 class="teach-hero-title">Bắt đầu từ lịch lớp</h2>
          <p>Nhập lớp và giờ dạy một lần. Aura tự lặp lại mỗi tuần, nhắc buổi chưa soạn, và dời bữa tối, giờ tập quanh giờ dạy.</p>
          <div class="row-wrap">
            <button class="hero-pill-btn solid" data-t="class">Thêm lớp đầu tiên</button>
            <label class="hero-pill-btn teach-import">Nhập từ tệp<input type="file" accept="application/json,.json" data-teach-file></label>
            <button class="hero-pill-btn" data-t="sample">Xem thử với dữ liệu mẫu</button>
          </div>
        </section></div>`;
    }
    const view = { today: viewToday, week: viewWeek, lessons: viewLessons, students: viewStudents, tasks: viewTasks }[sub] || viewToday;
    return `<div class="stack-lg teach">
      ${T.isSample() ? `<div class="card-soft row-between teach-sample"><span>Đang xem dữ liệu mẫu, tên hư cấu.</span>${btn('sample-clear', 'Xóa mẫu, nhập lớp của mình', 'btn-soft btn-sm')}</div>` : ''}
      <div class="segmented">${SUBS.map(([id, l]) => `<button class="seg-btn ${sub === id ? 'active' : ''}" data-t="go" data-id="${id}">${l}</button>`).join('')}</div>
      ${view()}
    </div>`;
  }

  // ---- Form trong modal ----
  const field = (label, html) => `<label class="field"><span class="field-label">${label}</span>${html}</label>`;
  const input = (name, val, attrs = '') => `<input class="input" name="${name}" value="${esc(val || '')}" autocomplete="off" ${attrs}>`;
  const area = (name, val, rows, ph = '') => `<textarea class="textarea" name="${name}" rows="${rows}" placeholder="${ph}">${esc(val || '')}</textarea>`;
  const classSelect = (val, none) => `<select class="select" name="classId">${none ? '<option value="">Không gắn lớp</option>' : ''}${T.list('classes').map((c) => `<option value="${esc(c.id)}" ${c.id === val ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>`;
  const options = (map, val) => Object.entries(map).map(([k, l]) => `<option value="${k}" ${k === val ? 'selected' : ''}>${l}</option>`).join('');

  function done(msg) {
    App().closeModal();
    App().render();
    if (msg) App().toast(msg);
  }

  // onSave trả về chuỗi lỗi, hoặc không trả gì khi đã lưu xong
  function form(heading, body, onSave, { del, extra = '', submit = 'Lưu', onBind } = {}) {
    App().openModal(`
      <form class="stack-md" novalidate>
        <div class="row-between"><h2 class="section-title" style="font-size:19px;">${heading}</h2><button type="button" class="btn-icon" data-close-modal="1" aria-label="Đóng">✕</button></div>
        ${body}
        <button class="btn btn-primary" type="submit" style="width:100%;">${submit}</button>
        ${del || extra ? `<div class="row-wrap">${extra}${del ? '<button type="button" class="btn btn-danger-soft btn-sm" data-del="1">Xóa</button>' : ''}</div>` : ''}
      </form>`, (sheet) => {
      const f = sheet.querySelector('form');
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const err = onSave(Object.fromEntries(new FormData(f)), f);
        if (err) App().toast(err, true); else done('Đã lưu');
      });
      const b = sheet.querySelector('[data-del]');
      if (b) {
        let sure = false;
        b.addEventListener('click', () => {
          if (!sure) { sure = true; b.textContent = del.ask || 'Bấm lần nữa để xóa'; return; }
          del.run();
          done('Đã xóa');
        });
      }
      if (onBind) onBind(sheet, f);
    });
  }

  function editClass(id) {
    const c = T.find('classes', id) || { name: '', room: '', color: T.list('classes').length % T.COLORS, slots: [] };
    const slots = c.slots.length ? c.slots : [{ dow: 1, start: '19:30', end: '21:00' }];
    const row = (s) => `
      <div class="slot-row">
        <select class="select" data-dow aria-label="Thứ">${WEEK_ORDER.map((d) => `<option value="${d}" ${d === s.dow ? 'selected' : ''}>${DOW[d]}</option>`).join('')}</select>
        <input class="input" type="time" data-start value="${s.start}" aria-label="Bắt đầu"><input class="input" type="time" data-end value="${s.end}" aria-label="Kết thúc">
        <button type="button" class="btn-icon" data-slot-del aria-label="Bỏ buổi này">✕</button>
      </div>`;
    form(id ? 'Sửa lớp' : 'Thêm lớp', `
      ${field('Tên lớp', input('name', c.name, 'maxlength="60" placeholder="Vd: Foundation"'))}
      ${field('Phòng hoặc Online', input('room', c.room, 'maxlength="60"'))}
      <div class="field"><span class="field-label">Màu</span><div class="row-wrap">${Array.from({ length: T.COLORS }, (_, i) => `<label class="color-pick"><input type="radio" name="color" value="${i}" ${i === c.color ? 'checked' : ''} aria-label="Màu ${i + 1}"><i class="cls-dot c${i}"></i></label>`).join('')}</div></div>
      <div class="field"><span class="field-label">Giờ dạy hằng tuần</span><div class="stack-xs" data-slots>${slots.map(row).join('')}</div><button type="button" class="btn btn-soft btn-sm" data-slot-add style="align-self:flex-start;">Thêm giờ</button><span class="tiny">Lớp không cố định thì bỏ hết giờ, rồi thêm buổi lẻ ở Lịch tuần.</span></div>
    `, (v, f) => {
      if (!v.name.trim()) return 'Nhập tên lớp nhé';
      const list = [...f.querySelectorAll('.slot-row')].map((r) => ({ dow: Number(r.querySelector('[data-dow]').value), start: r.querySelector('[data-start]').value, end: r.querySelector('[data-end]').value }));
      if (list.some((s) => !s.start || !s.end || s.start >= s.end)) return 'Giờ kết thúc phải sau giờ bắt đầu';
      return T.save('classes', { id, name: v.name, room: v.room, color: v.color, slots: list }) ? '' : 'Chưa lưu được';
    }, {
      del: id ? { ask: 'Xóa cả bài dạy và học viên của lớp?', run: () => T.remove('classes', id) } : null,
      onBind: (sheet) => {
        const box = sheet.querySelector('[data-slots]');
        sheet.querySelector('[data-slot-add]').addEventListener('click', () => {
          const last = box.lastElementChild;
          const s = last ? { dow: (Number(last.querySelector('[data-dow]').value) + 2) % 7, start: last.querySelector('[data-start]').value, end: last.querySelector('[data-end]').value } : { dow: 1, start: '19:30', end: '21:00' };
          box.insertAdjacentHTML('beforeend', row(s));
        });
        box.addEventListener('click', (e) => { const b = e.target.closest('[data-slot-del]'); if (b) b.parentElement.remove(); });
      }
    });
  }

  function manageClasses() {
    App().openModal(`
      <div class="stack-md">
        <div class="row-between"><h2 class="section-title" style="font-size:19px;">Các lớp</h2><button type="button" class="btn-icon" data-close-modal="1" aria-label="Đóng">✕</button></div>
        <div>${T.list('classes').map((c) => `<button class="att-row" data-c="${esc(c.id)}"><span class="cls-tag">${dot(c)}<strong>${esc(c.name)}</strong></span><span class="muted">${c.slots.map((s) => `${DOW_SHORT[s.dow]} ${s.start}`).join(', ') || 'Không có giờ cố định'}</span></button>`).join('')}</div>
        <button class="btn btn-primary" data-c="">Thêm lớp</button>
      </div>`, (sheet) => {
      sheet.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => editClass(b.dataset.c || undefined)));
    });
  }

  function editLesson(id, preset = {}) {
    const l = T.find('lessons', id) || { date: today(), status: 'draft', ...preset };
    form(id ? 'Sửa bài dạy' : 'Soạn bài dạy', `
      ${field('Tên bài', input('title', l.title, 'maxlength="160" placeholder="Vd: Task 1, viết overview"'))}
      <div class="form-2">${field('Lớp', classSelect(l.classId))}${field('Ngày dạy', input('date', l.date, 'type="date"'))}</div>
      ${field('Trạng thái', `<select class="select" name="status">${options(T.STATUS, l.status)}</select>`)}
      ${field('Mục tiêu', area('goal', l.goal, 2))}
      ${field('Các bước, mỗi dòng một bước', area('steps', l.steps, 5, 'Khởi động (5 phút)'))}
      ${field('Bài về nhà', area('homework', l.homework, 2))}
      ${field('Link tài liệu', input('url', l.url, 'type="url" inputmode="url" placeholder="https://"'))}
    `, (v) => {
      if (!v.title.trim()) return 'Nhập tên bài nhé';
      if (!v.date) return 'Chọn ngày dạy nhé';
      if (v.url.trim() && !T.safeUrl(v.url)) return 'Link cần bắt đầu bằng https://';
      return T.save('lessons', { ...v, id }) ? '' : 'Chưa lưu được';
    }, { del: id ? { run: () => T.remove('lessons', id) } : null });
  }

  const getSession = (key) => { const [c, d, st, x] = key.split('|'); return T.sessions(d).find((s) => s.classId === c && s.start === st && s.extraId === (x || '')); };
  function openSessionLesson(key) {
    const s = getSession(key);
    if (s) editLesson(s.lesson ? s.lesson.id : undefined, { classId: s.classId, date: s.date });
  }
  function openSession(key) {
    const s = getSession(key);
    if (!s) return;
    App().openModal(`
      <div class="stack-md">
        <div class="row-between"><h2 class="section-title" style="font-size:19px;">${esc(s.cls.name)}</h2><button type="button" class="btn-icon" data-close-modal="1" aria-label="Đóng">✕</button></div>
        <p class="muted" style="margin:0;">${DOW[T.parse(s.date).getDay()]} ${dm(s.date)}, ${s.start} đến ${s.end}${s.cls.room ? `, ${esc(s.cls.room)}` : ''}</p>
        ${s.lesson ? `<div class="card-soft"><strong>${esc(s.lesson.title)}</strong><div style="margin-top:6px;">${status(s.lesson)}</div></div>` : ''}
        <button class="btn btn-primary" data-a="lesson">${s.lesson ? 'Mở bài dạy' : 'Soạn bài'}</button>
        <div class="row-wrap"><button class="btn btn-outline btn-sm" data-a="class">Sửa giờ lớp</button><button class="btn btn-danger-soft btn-sm" data-a="off">Nghỉ buổi này</button></div>
      </div>`, (sheet) => sheet.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]');
      if (!b) return;
      if (b.dataset.a === 'lesson') openSessionLesson(key);
      else if (b.dataset.a === 'class') editClass(s.classId);
      else { T.cancelSession(s); done(s.extraId ? 'Đã bỏ buổi lẻ' : 'Đã cho nghỉ buổi này, các tuần khác giữ nguyên'); }
    }));
  }

  function addExtra() {
    form('Thêm buổi lẻ', `
      ${field('Lớp', classSelect())}
      ${field('Ngày', input('date', today(), 'type="date"'))}
      <div class="form-2">${field('Bắt đầu', input('start', '19:30', 'type="time"'))}${field('Kết thúc', input('end', '21:00', 'type="time"'))}</div>
    `, (v) => (T.save('extra', v) ? '' : 'Kiểm tra lại ngày và giờ nhé'));
  }

  function editTask(id) {
    const t = T.find('tasks', id) || { prio: 'mid', due: today(), subs: [] };
    form(id ? 'Sửa việc' : 'Thêm việc', `
      ${field('Việc cần làm', input('title', t.title, 'maxlength="160"'))}
      <div class="form-2">${field('Hạn', input('due', t.due, 'type="date"'))}${field('Ưu tiên', `<select class="select" name="prio">${options(T.PRIO, t.prio)}</select>`)}</div>
      ${field('Lớp', classSelect(t.classId, true))}
      ${field('Các bước nhỏ, mỗi dòng một bước', area('subs', t.subs.map((s) => s.t).join('\n'), 3))}
    `, (v) => {
      if (!v.title.trim()) return 'Nhập tên việc nhé';
      const subs = v.subs.split('\n').map((x) => x.trim()).filter(Boolean).map((x) => ({ t: x, done: t.subs.some((s) => s.t === x && s.done) }));
      return T.save('tasks', { ...v, subs, id }) ? '' : 'Chưa lưu được';
    }, { del: id ? { run: () => T.remove('tasks', id) } : null });
  }

  function addStudents() {
    form('Thêm học viên', `
      ${field('Lớp', classSelect(classFilter))}
      ${field('Tên, mỗi dòng một người', area('names', '', 6, 'Dán cả danh sách vào đây'))}
      <span class="tiny">Danh sách chỉ lưu trên máy này và trong bản sao lưu của bạn.</span>
    `, (v) => {
      const names = v.names.split('\n').map((x) => x.replace(/^\s*\d+[.)]\s*/, '').trim()).filter(Boolean);
      if (!names.length) return 'Nhập ít nhất một tên nhé';
      return T.addStudents(v.classId, names) ? '' : 'Chưa lưu được';
    });
  }

  function editStudent(id) {
    const s = T.find('students', id);
    if (!s) return;
    form(esc(s.name), `
      ${field('Tên', input('name', s.name, 'maxlength="80"'))}
      ${field('Lớp', classSelect(s.classId))}
      <div class="form-2">${T.SKILLS.map(([k, n]) => field(n, `<select class="select" name="${k}">${T.LEVELS.map((x, i) => `<option value="${i}" ${i === s[k] ? 'selected' : ''}>${i ? `${i} · ` : ''}${x}</option>`).join('')}</select>`)).join('')}
      ${field('Bài đã nộp', input('hwDone', String(s.hwDone), 'type="number" min="0" inputmode="numeric"'))}${field('Bài đã giao', input('hwTotal', String(s.hwTotal), 'type="number" min="0" inputmode="numeric"'))}</div>
      ${field('Ghi chú', area('note', s.note, 3))}
    `, (v) => (!v.name.trim() ? 'Nhập tên nhé' : T.save('students', { ...v, id }) ? '' : 'Chưa lưu được'), {
      del: { run: () => T.remove('students', id) }
    });
  }

  function closeHomework() {
    const cs = T.list('classes').filter((c) => T.list('students').some((s) => s.classId === c.id));
    if (!cs.length) return;
    const names = (cid) => T.list('students').filter((s) => s.classId === cid).map((s) => `<label class="hw-row"><input type="checkbox" value="${esc(s.id)}" checked>${esc(s.name)}</label>`).join('');
    const first = (cs.find((c) => c.id === classFilter) || cs[0]).id;
    form('Chốt bài tập', `
      ${field('Lớp', `<select class="select" name="cid">${cs.map((c) => `<option value="${esc(c.id)}" ${c.id === first ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>`)}
      <p class="muted" style="margin:0;">Bỏ tick bạn chưa nộp. Cả lớp được cộng 1 bài đã giao.</p>
      <div data-names>${names(first)}</div>
    `, (v, f) => (T.closeHomework(v.cid, [...f.querySelectorAll('.hw-row input:checked')].map((x) => x.value)) ? '' : 'Chưa lưu được'), {
      submit: 'Chốt bài này',
      onBind: (sheet, f) => f.elements.cid.addEventListener('change', () => { sheet.querySelector('[data-names]').innerHTML = names(f.elements.cid.value); })
    });
  }

  function editLink(id) {
    const l = T.find('links', id) || {};
    form(id ? 'Sửa link' : 'Thêm link', `
      ${field('Tên', input('title', l.title, 'maxlength="80" placeholder="Vd: Trang nộp bài"'))}
      ${field('Link', input('url', l.url, 'type="url" inputmode="url" placeholder="https://"'))}
    `, (v) => (T.save('links', { ...v, id }) ? '' : 'Cần tên và link bắt đầu bằng https://'), { del: id ? { run: () => T.remove('links', id) } : null });
  }

  function onClick(e, rerender) {
    const el = e.target.closest('[data-t]');
    if (!el) return;
    const id = el.dataset.id || undefined;
    const acts = {
      go: () => { sub = id; rerender(); window.scrollTo(0, 0); },
      week: () => { week = Number(id); rerender(); },
      'class-filter': () => { classFilter = id; rerender(); },
      'lesson-filter': () => { lessonFilter = id; rerender(); },
      class: () => editClass(id),
      classes: manageClasses,
      extra: addExtra,
      session: () => openSession(id),
      'session-lesson': () => openSessionLesson(id),
      restore: () => { T.restoreDay(id); rerender(); },
      lesson: () => editLesson(id),
      'lesson-copy': () => { const l = T.find('lessons', id); editLesson(undefined, { ...l, id: undefined, status: 'draft', date: today() }); },
      'lesson-ai': () => App().copyText(T.lessonPrompt(T.find('lessons', id)), 'Đã chép, dán vào Claude hoặc Gemini'),
      'student-ai': () => App().copyText(T.studentPrompt(T.find('students', id)), 'Đã chép, không kèm tên học viên'),
      student: () => editStudent(id),
      'students-add': addStudents,
      homework: closeHomework,
      skill: () => { const s = T.find('students', id); const k = el.dataset.k; T.save('students', { id, [k]: (s[k] % 4) + 1 }); rerender(); refocus(id, k); },
      task: () => editTask(id),
      'task-tick': () => { T.toggleTask(id); rerender(); },
      'sub-tick': () => { T.toggleSub(id, Number(el.dataset.i)); rerender(); },
      link: () => editLink(id),
      sample: () => { T.loadSample(); sub = 'today'; rerender(); },
      'sample-clear': () => { T.clearAll(); rerender(); editClass(); }
    };
    if (acts[el.dataset.t]) acts[el.dataset.t]();
  }
  function refocus(id, k) {
    const el = [...document.querySelectorAll('[data-t="skill"]')].find((b) => b.dataset.id === id && b.dataset.k === k);
    if (el) el.focus({ preventScroll: true });
  }

  // Chỉ nhận phần Giảng dạy trong tệp, không đụng tới nhật ký sức khỏe
  async function importFile(input, rerender) {
    try {
      const { teach } = JSON.parse(await input.files[0].text());
      if (!teach || !T.clean(teach).classes.length || !window.Aura.Storage.importAll({ teach })) throw new Error('invalid');
      sub = 'today';
      rerender();
      App().toast(`Đã nhập ${T.list('classes').length} lớp, ${T.list('students').length} học viên`);
    } catch (_e) {
      App().toast('Tệp này không có dữ liệu lớp học', true);
      input.value = '';
    }
  }
  function bind(root, rerender) {
    root.firstElementChild.addEventListener('click', (e) => onClick(e, rerender));
    const file = root.querySelector('[data-teach-file]');
    if (file) file.addEventListener('change', () => { if (file.files[0]) importFile(file, rerender); });
  }
  function bindHome(root, rerender) {
    const el = root.querySelector('#home-teach');
    if (el) el.addEventListener('click', (e) => onClick(e, rerender));
  }
  function setSub(s) { sub = s; week = 0; }

  return { render, bind, homeCard, bindHome, setSub };
})();
