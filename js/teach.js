/* =========================================================
   Giảng dạy (teach.js) — lớp, buổi dạy, bài dạy, học viên, việc, link
   Dữ liệu chỉ nằm trên máy (khóa aura_v1_teach). Không ghi tên học viên vào mã nguồn.
   Bài dạy gắn với buổi dạy qua classId + ngày.
   ========================================================= */

window.Aura = window.Aura || {};

window.Aura.Teach = (function () {
  const S = window.Aura.Storage;

  const SKILLS = [['l', 'Nghe'], ['s', 'Nói'], ['r', 'Đọc'], ['w', 'Viết']];
  const LEVELS = ['Chưa chấm', 'Cần hỗ trợ', 'Đang lên', 'Đạt', 'Vượt mục tiêu'];
  const STATUS = { draft: 'Đang soạn', ready: 'Sẵn sàng', taught: 'Đã dạy' };
  const PRIO = { high: 'Ưu tiên cao', mid: 'Ưu tiên vừa', low: 'Khi rảnh' };
  const COLORS = 6;
  const LISTS = ['classes', 'lessons', 'tasks', 'students', 'links', 'extra', 'off'];

  let seq = 0;
  const uid = (p) => `${p}_${Date.now().toString(36)}${(seq++).toString(36)}`;

  const pad = (n) => String(n).padStart(2, '0');
  const parse = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); };
  const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (key, n) => { const d = parse(key); d.setDate(d.getDate() + n); return toKey(d); };
  const mins = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const hhmm = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
  const nowMins = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

  const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v);
  const isTime = (v) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
  const goodSpan = (x) => isTime(x.start) && isTime(x.end) && x.start < x.end;
  const str = (v, n = 400) => String(v === null || v === undefined ? '' : v).trim().slice(0, n);
  const int = (v, max) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));

  function safeUrl(u) {
    try {
      const url = new URL(String(u || '').trim());
      return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
    } catch (_e) { return ''; }
  }

  // Làm sạch dữ liệu nhập từ bản sao lưu: sai kiểu thì bỏ, không để hỏng màn hình
  const CLEAN = {
    classes: (c) => str(c.name) && {
      id: str(c.id), name: str(c.name, 60), room: str(c.room, 60), color: int(c.color, COLORS - 1),
      slots: (Array.isArray(c.slots) ? c.slots : []).filter((s) => isObj(s) && goodSpan(s) && s.dow >= 0 && s.dow <= 6)
        .map((s) => ({ dow: int(s.dow, 6), start: s.start, end: s.end }))
    },
    lessons: (l) => str(l.title) && isDate(l.date) && {
      id: str(l.id), classId: str(l.classId), date: l.date, title: str(l.title, 160), goal: str(l.goal), steps: str(l.steps, 2000),
      homework: str(l.homework, 1200), url: safeUrl(l.url), status: STATUS[l.status] ? l.status : 'draft'
    },
    tasks: (t) => str(t.title) && {
      id: str(t.id), title: str(t.title, 160), due: isDate(t.due) ? t.due : '', prio: PRIO[t.prio] ? t.prio : 'mid', classId: str(t.classId),
      subs: (Array.isArray(t.subs) ? t.subs : []).filter((s) => isObj(s) && str(s.t)).map((s) => ({ t: str(s.t, 160), done: !!s.done })),
      doneAt: isDate(t.doneAt) ? t.doneAt : ''
    },
    students: (s) => str(s.name) && {
      id: str(s.id), name: str(s.name, 80), classId: str(s.classId), l: int(s.l, 4), s: int(s.s, 4), r: int(s.r, 4), w: int(s.w, 4),
      hwDone: Math.min(int(s.hwDone, 999), int(s.hwTotal, 999)), hwTotal: int(s.hwTotal, 999), note: str(s.note)
    },
    links: (l) => str(l.title) && safeUrl(l.url) && { id: str(l.id), title: str(l.title, 80), url: safeUrl(l.url) },
    extra: (x) => isDate(x.date) && goodSpan(x) && { id: str(x.id), classId: str(x.classId), date: x.date, start: x.start, end: x.end }
  };

  function clean(v) {
    const src = isObj(v) ? v : {};
    const out = {};
    LISTS.forEach((k) => {
      const list = Array.isArray(src[k]) ? src[k] : [];
      out[k] = k === 'off' ? list.filter((x) => typeof x === 'string')
        : list.filter((x) => isObj(x) && str(x.id)).map(CLEAN[k]).filter(Boolean);
    });
    return out;
  }

  const data = () => ({ ...Object.fromEntries(LISTS.map((k) => [k, []])), ...S.get('teach') });
  const list = (kind) => data()[kind];
  const find = (kind, id) => list(kind).find((x) => x.id === id) || null;
  const write = (patch) => S.set('teach', { ...data(), ...patch });

  // Thêm mới hoặc sửa theo id. Trả về bản ghi đã làm sạch, hoặc null nếu thiếu thông tin / bộ nhớ đầy.
  function save(kind, item) {
    const old = item.id ? find(kind, item.id) : null;
    const next = CLEAN[kind]({ ...old, ...item, id: item.id || uid(kind[0]) });
    if (!next) return null;
    const all = list(kind);
    return write({ [kind]: old ? all.map((x) => (x.id === next.id ? next : x)) : [...all, next] }) ? next : null;
  }

  // Ghi cả danh sách một lần: hoặc lưu hết, hoặc không lưu ai
  function addStudents(classId, names) {
    const add = names.map((name) => CLEAN.students({ id: uid('s'), name, classId })).filter(Boolean);
    return write({ students: [...list('students'), ...add] });
  }

  function remove(kind, id) {
    const d = data();
    const patch = { [kind]: d[kind].filter((x) => x.id !== id) };
    if (kind === 'classes') {
      // Xóa lớp: bỏ lịch, bài dạy và học viên của lớp; việc thì giữ lại nhưng không gắn lớp
      ['lessons', 'students', 'extra'].forEach((k) => { patch[k] = d[k].filter((x) => x.classId !== id); });
      patch.off = d.off.filter((k) => !k.startsWith(`${id}|`));
      patch.tasks = d.tasks.map((t) => (t.classId === id ? { ...t, classId: '' } : t));
    }
    return write(patch);
  }

  // ---- Buổi dạy ----
  const offKey = (s) => `${s.classId}|${s.date}|${s.start}`;

  function sessions(date) {
    const d = data();
    const dow = parse(date).getDay();
    const lessonOf = (id) => d.lessons.find((l) => l.classId === id && l.date === date) || null;
    const make = (cls, slot, extraId) => ({ classId: cls.id, cls, date, start: slot.start, end: slot.end, extraId, lesson: lessonOf(cls.id) });
    const weekly = d.classes.flatMap((c) => c.slots.filter((s) => s.dow === dow).map((s) => make(c, s, '')));
    const extra = d.extra.filter((x) => x.date === date)
      .map((x) => { const c = d.classes.find((k) => k.id === x.classId); return c && make(c, x, x.id); }).filter(Boolean);
    return [...weekly.filter((s) => !d.off.includes(offKey(s))), ...extra].sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
  }

  function cancelSession(s) {
    if (s.extraId) return remove('extra', s.extraId);
    return write({ off: [...list('off'), offKey(s)] });
  }
  const cancelled = (date) => list('off').filter((k) => k.split('|')[1] === date).length;
  const restoreDay = (date) => write({ off: list('off').filter((k) => k.split('|')[1] !== date) });

  function weekOf(date, shift = 0) {
    const monday = addDays(date, -((parse(date).getDay() + 6) % 7) + shift * 7);
    return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  }

  const totalMins = (arr) => arr.reduce((a, s) => a + mins(s.end) - mins(s.start), 0);

  function nextSession(from = S.getTodayKey()) {
    const now = nowMins();
    for (let i = 0; i < 14; i++) {
      const hit = sessions(addDays(from, i)).find((s) => i > 0 || mins(s.end) > now);
      if (hit) return hit;
    }
    return null;
  }

  // ---- Việc & học viên ----
  const RANK = { high: 0, mid: 1, low: 2 };
  function openTasks() {
    return list('tasks').filter((t) => !t.doneAt)
      .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999') || RANK[a.prio] - RANK[b.prio]);
  }
  const dueTasks = (date = S.getTodayKey()) => openTasks().filter((t) => t.due && t.due <= date);
  function toggleTask(id) {
    const t = find('tasks', id);
    return t && save('tasks', { id, doneAt: t.doneAt ? '' : S.getTodayKey() });
  }
  function toggleSub(id, i) {
    const t = find('tasks', id);
    return t && t.subs[i] && save('tasks', { id, subs: t.subs.map((s, k) => (k === i ? { ...s, done: !s.done } : s)) });
  }

  // Cần để ý: có kỹ năng mức 1, hoặc nộp dưới 60% khi đã giao từ 3 bài
  function concerns(st) {
    const weak = SKILLS.filter(([k]) => st[k] === 1).map(([, n]) => `${n} cần hỗ trợ`);
    if (st.hwTotal >= 3 && st.hwDone / st.hwTotal < 0.6) weak.push(`Nộp ${st.hwDone}/${st.hwTotal} bài`);
    return weak;
  }
  const attention = () => list('students').map((st) => ({ st, why: concerns(st) })).filter((x) => x.why.length).sort((a, b) => b.why.length - a.why.length);

  // Chốt một bài tập cho cả lớp: ai nộp thì +1, cả lớp +1 bài đã giao
  function closeHomework(classId, doneIds) {
    return write({ students: list('students').map((s) => (s.classId !== classId ? s
      : { ...s, hwTotal: s.hwTotal + 1, hwDone: s.hwDone + (doneIds.includes(s.id) ? 1 : 0) })) });
  }

  // ---- Nối lịch dạy với kế hoạch sống khỏe ----
  // Buổi tập kết thúc 45 phút trước bữa ăn; lớp tan từ 20:30 tính là muộn.
  function dayLoad(date = S.getTodayKey(), workoutMins = 40) {
    const all = sessions(date);
    if (!all.length) return null;
    const last = all.reduce((a, s) => (s.end > a.end ? s : a));
    const evening = all.find((s) => mins(s.end) > 18 * 60 + 30);
    const load = { count: all.length, minutes: totalMins(all), first: all[0].start, lastEnd: last.end, late: mins(last.end) >= 20 * 60 + 30, dinnerBy: '', dinnerAfter: '', workoutAt: '' };
    if (evening) {
      const start = mins(evening.start);
      const busy = (from, to) => all.some((s) => from < mins(s.end) && to > mins(s.start));
      // Ưu tiên ăn xong trước lớp 60 phút; sát lớp trước thì dùng giờ nghỉ; không kịp thì ăn sau lớp
      const by = start < 17 * 60 ? undefined : [start - 60, start - 15].find((x) => !busy(x - 30, x));
      if (by !== undefined) load.dinnerBy = hhmm(by);
      else load.dinnerAfter = hhmm([mins(evening.end), mins(last.end)].find((x) => !busy(x, x + 30)));
      const before = Math.floor(((by === undefined ? start : by) - 45 - workoutMins) / 15) * 15;
      const slot = [before, 6 * 60 + 30].find((x) => (x >= 15 * 60 || x === 6 * 60 + 30) && !busy(x - 30, x + workoutMins + 30));
      load.workoutAt = slot === undefined ? '' : hhmm(slot);
    }
    return load;
  }

  // ---- Câu lệnh AI viết sẵn (không kèm tên học viên) ----
  function lessonPrompt(l) {
    const c = find('classes', l.classId);
    return [
      `Bạn là giáo viên tiếng Anh nhiều kinh nghiệm. Giúp tôi hoàn thiện bài dạy "${l.title}"${c ? ` cho lớp ${c.name}` : ''}.`,
      l.goal && `Mục tiêu: ${l.goal}`, l.steps && `Các bước hiện có:\n${l.steps}`, l.homework && `Bài về nhà: ${l.homework}`,
      'Hãy: (1) góp ý chỗ chưa ổn; (2) viết lại các bước kèm số phút; (3) gợi ý 1 hoạt động mở đầu và 1 câu hỏi kiểm tra cuối giờ; (4) một cách hỗ trợ học viên yếu và một thử thách cho học viên giỏi.'
    ].filter(Boolean).join('\n');
  }
  function studentPrompt(st) {
    const c = find('classes', st.classId);
    const lv = SKILLS.filter(([k]) => st[k]).map(([k, n]) => `${n}: ${st[k]}/4 (${LEVELS[st[k]]})`).join(', ');
    return [
      `Tôi dạy tiếng Anh${c ? ` lớp ${c.name}` : ''}. Một học viên có tình hình như sau:`,
      lv && `Mức kỹ năng: ${lv}.`, st.hwTotal && `Bài tập đã nộp: ${st.hwDone}/${st.hwTotal}.`, st.note && `Ghi chú: ${st.note}`,
      'Hãy gợi ý: (1) nguyên nhân có thể có; (2) kế hoạch kèm 2 tuần, mỗi ngày 15 phút; (3) một lời nhắn ngắn, ấm áp để tôi gửi học viên.'
    ].filter(Boolean).join('\n');
  }

  // Dữ liệu mẫu để xem thử, tên hư cấu; xóa sạch bằng clearAll()
  function loadSample() {
    const t = S.getTodayKey();
    const dow = (n) => parse(addDays(t, n)).getDay();
    const slot = (n, start, end) => ({ dow: dow(n), start, end });
    return write(clean({
      classes: [
        { id: 'x1', name: 'IELTS 5.5', room: 'Phòng 2', color: 0, slots: [slot(0, '17:45', '19:15'), slot(2, '17:45', '19:15'), slot(4, '17:45', '19:15')] },
        { id: 'x2', name: 'Foundation', room: 'Online', color: 1, slots: [slot(0, '20:00', '22:00'), slot(5, '20:00', '22:00')] },
        { id: 'x3', name: 'Lớp 10', room: 'Phòng 1', color: 2, slots: [slot(1, '15:00', '16:30'), slot(3, '15:00', '16:30')] }
      ],
      lessons: [
        { id: 'y1', classId: 'x1', date: t, title: 'Task 1: viết overview rộng', goal: 'Viết overview 2 câu, không chép số liệu', steps: 'Khởi động: đoán xu hướng (5 phút)\nPhân tích 2 bài mẫu (15 phút)\nViết theo cặp (25 phút)\nSửa chung (15 phút)', homework: 'Viết overview cho 2 biểu đồ', status: 'ready' },
        { id: 'y2', classId: 'x3', date: addDays(t, 1), title: 'Danh động từ và to V', goal: 'Phân biệt nghĩa stop / remember / try', status: 'draft' },
        { id: 'y3', classId: 'x1', date: addDays(t, 2), title: 'Matching Headings', goal: 'Tìm ý chính, tránh bẫy chi tiết', status: 'draft' }
      ],
      tasks: [
        { id: 'z1', title: 'Chấm Writing tuần này', due: t, prio: 'high', classId: 'x1', subs: [{ t: 'Task 1', done: true }, { t: 'Task 2' }] },
        { id: 'z2', title: 'Nộp kế hoạch tháng', due: addDays(t, -1), prio: 'high' },
        { id: 'z3', title: 'In phiếu ngữ pháp', due: addDays(t, 1), prio: 'mid', classId: 'x3' }
      ],
      students: [
        { id: 's1', name: 'Học viên A', classId: 'x1', l: 3, s: 2, r: 3, w: 2, hwDone: 7, hwTotal: 8 },
        { id: 's2', name: 'Học viên B', classId: 'x1', l: 2, s: 3, r: 1, w: 2, hwDone: 4, hwTotal: 8, note: 'Hay kẹt câu dài, đọc theo từ khoá' },
        { id: 's3', name: 'Học viên C', classId: 'x2', l: 2, s: 2, r: 2, w: 1, hwDone: 5, hwTotal: 6, note: 'Viết thiếu động từ to be' },
        { id: 's4', name: 'Học viên D', classId: 'x3', l: 4, s: 3, r: 4, w: 3, hwDone: 6, hwTotal: 6 }
      ],
      links: [{ id: 'k1', title: 'Quizlet', url: 'https://quizlet.com' }, { id: 'k2', title: 'Gemini', url: 'https://gemini.google.com/app' }]
    }));
  }
  const isSample = () => list('classes').some((c) => /^x[1-3]$/.test(c.id));
  const clearAll = () => S.set('teach', clean({}));

  return {
    SKILLS, LEVELS, STATUS, PRIO, COLORS, safeUrl, clean, list, find, save, addStudents, remove, parse, addDays, mins, sessions, cancelSession, cancelled, restoreDay,
    weekOf, totalMins, nextSession, openTasks, dueTasks, toggleTask, toggleSub, concerns, attention, closeHomework, dayLoad,
    lessonPrompt, studentPrompt, loadSample, isSample, clearAll
  };
})();
