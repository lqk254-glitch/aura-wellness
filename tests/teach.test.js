const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadAura } = require('./helpers.js');

// 23/12/2026 là thứ Tư (dow 3)
const cls = (slots, id = 'c1') => ({ id, name: 'Lớp thử', color: 0, slots });
const aura = (teach, now) => loadAura({ stored: { teach }, now });
const planOf = (A) => A.Plan.generateDailyPlan(A.Storage.get('profile'), null, null);
const ids = (p) => p.sections.map((s) => s.items.map((i) => i.id));

test('không có lớp thì kế hoạch ngày giữ nguyên', () => {
  const A = loadAura();
  assert.equal(A.Teach.dayLoad(), null);
  assert.equal(planOf(A).teachNote, '');
  assert.ok(!ids(planOf(A)).flat().includes('p_t1'));
});

test('lịch lặp theo thứ, nghỉ một buổi, khôi phục và buổi lẻ', () => {
  const { Teach } = aura({ classes: [cls([{ dow: 3, start: '20:00', end: '22:00' }])] });
  assert.equal(Teach.sessions('2026-12-23').length, 1);
  assert.equal(Teach.sessions('2026-12-30').length, 1);
  assert.equal(Teach.sessions('2026-12-24').length, 0);
  Teach.cancelSession(Teach.sessions('2026-12-23')[0]);
  assert.equal(Teach.sessions('2026-12-23').length, 0);
  assert.equal(Teach.sessions('2026-12-30').length, 1);
  Teach.restoreDay('2026-12-23');
  assert.equal(Teach.sessions('2026-12-23').length, 1);
  Teach.save('extra', { classId: 'c1', date: '2026-12-24', start: '09:00', end: '10:00' });
  assert.equal(Teach.sessions('2026-12-24').length, 1);
});

test('tuần bắt đầu thứ Hai, qua năm mới vẫn đúng', () => {
  const { Teach } = loadAura();
  assert.deepEqual([Teach.weekOf('2027-01-03')[0], Teach.weekOf('2027-01-03')[6]], ['2026-12-28', '2027-01-03']);
  assert.equal(Teach.weekOf('2026-12-28', 1)[0], '2027-01-04');
});

test('lớp 20:00–22:00: ăn trước 19:00, tập trước đó, thêm bước hạ nhịp', () => {
  const A = aura({ classes: [cls([{ dow: 3, start: '20:00', end: '22:00' }])] });
  const load = A.Teach.dayLoad('2026-12-23', 40);
  assert.deepEqual([load.dinnerBy, load.workoutAt, load.late], ['19:00', '17:30', true]);
  const p = planOf(A);
  assert.match(p.teachNote, /19:00/);
  assert.equal(ids(p)[3][0], 'p_t2');
  assert.equal(ids(p).flat().filter((i) => i === 'p_e1').length, 1);
});

test('dạy kín từ chiều thì đẩy buổi tập sang sáng, kín cả ngày thì chỉ giãn cơ', () => {
  const A = aura({ classes: [cls([{ dow: 3, start: '14:00', end: '17:00' }, { dow: 3, start: '17:45', end: '21:15' }])] });
  assert.equal(A.Teach.dayLoad('2026-12-23', 40).workoutAt, '06:30');
  const B = aura({ classes: [cls([{ dow: 3, start: '07:00', end: '11:00' }, { dow: 3, start: '14:00', end: '17:00' }, { dow: 3, start: '17:45', end: '21:15' }])] });
  assert.equal(B.Teach.dayLoad('2026-12-23', 40).workoutAt, '');
  assert.match(planOf(B).teachNote, /giãn cơ/);
});

test('buổi dạy sáng không đụng tới bữa tối', () => {
  const load = aura({ classes: [cls([{ dow: 3, start: '08:00', end: '09:30' }])] }).Teach.dayLoad('2026-12-23');
  assert.deepEqual([load.dinnerBy, load.late], ['', false]);
});

test('buổi kế tiếp bỏ qua lớp đã tan', () => {
  const t = { classes: [cls([{ dow: 3, start: '08:00', end: '09:00' }, { dow: 5, start: '18:00', end: '19:00' }])] };
  assert.equal(aura(t).Teach.nextSession().date, '2026-12-25');
});

test('việc quá hạn lên đầu, đánh dấu xong rồi mở lại được', () => {
  const { Teach } = loadAura();
  const a = Teach.save('tasks', { title: 'Mai', due: '2026-12-24', prio: 'high' });
  const b = Teach.save('tasks', { title: 'Hôm qua', due: '2026-12-22', prio: 'low' });
  Teach.save('tasks', { title: 'Không hạn' });
  assert.deepEqual(Teach.openTasks().map((t) => t.title), ['Hôm qua', 'Mai', 'Không hạn']);
  assert.deepEqual(Teach.dueTasks().map((t) => t.id), [b.id]);
  Teach.toggleTask(a.id);
  assert.equal(Teach.openTasks().length, 2);
  Teach.toggleTask(a.id);
  assert.equal(Teach.openTasks().length, 3);
});

test('chốt bài tập và học viên cần để ý', () => {
  const { Teach } = aura({ classes: [cls([])] });
  const a = Teach.save('students', { name: 'A', classId: 'c1', hwDone: 1, hwTotal: 2, r: 3 });
  const b = Teach.save('students', { name: 'B', classId: 'c1', hwDone: 2, hwTotal: 2, w: 1 });
  Teach.closeHomework('c1', [b.id]);
  assert.deepEqual([Teach.find('students', a.id).hwDone, Teach.find('students', a.id).hwTotal], [1, 3]);
  assert.equal(Teach.find('students', b.id).hwDone, 3);
  assert.deepEqual(Teach.attention().map((x) => x.why[0]).sort(), ['Nộp 1/3 bài', 'Viết cần hỗ trợ']);
});

test('câu lệnh AI không kèm tên học viên', () => {
  const { Teach } = aura({ classes: [cls([])] });
  const p = Teach.studentPrompt(Teach.save('students', { name: 'Tên Riêng', classId: 'c1', l: 2 }));
  assert.ok(!p.includes('Tên Riêng'));
  assert.match(p, /Nghe: 2\/4/);
});

test('xóa lớp dọn bài dạy, học viên; việc được giữ lại', () => {
  const { Teach } = loadAura();
  Teach.loadSample();
  Teach.remove('classes', 'x1');
  assert.ok(!Teach.list('lessons').some((l) => l.classId === 'x1'));
  assert.equal(Teach.find('tasks', 'z1').classId, '');
});

test('sao lưu và nhập lại; dữ liệu hỏng bị loại', () => {
  const A = loadAura();
  A.Teach.loadSample();
  const dump = JSON.parse(JSON.stringify(A.Storage.exportAll()));
  const B = loadAura();
  assert.ok(B.Storage.importAll(dump));
  assert.deepEqual(B.Teach.list('classes'), A.Teach.list('classes'));
  assert.ok(B.Storage.importAll({ teach: { classes: 'x', links: [{ id: 'k', title: 't', url: 'javascript:alert(1)' }], lessons: [null, { id: 1 }], extra: [{ id: 'e', date: '2026-12-23', start: '22:00', end: '20:00' }] } }));
  assert.deepEqual([B.Teach.list('classes'), B.Teach.list('links'), B.Teach.list('lessons'), B.Teach.list('extra')], [[], [], [], []]);
});

test('bữa tối không đè lên lớp chiều kéo sang tối', () => {
  const at = (slots) => aura({ classes: [cls(slots.map(([start, end]) => ({ dow: 3, start, end })))] });
  const A = at([['16:30', '19:00']]);
  assert.deepEqual([A.Teach.dayLoad('2026-12-23', 40).dinnerBy, A.Teach.dayLoad('2026-12-23', 40).dinnerAfter], ['', '19:00']);
  assert.match(planOf(A).teachNote, /sau lớp lúc 19:00/);
  assert.equal(at([['16:30', '19:00'], ['19:15', '21:00']]).Teach.dayLoad('2026-12-23').dinnerAfter, '21:00');
  assert.equal(at([['15:00', '17:00'], ['17:45', '19:15']]).Teach.dayLoad('2026-12-23').dinnerBy, '17:30');
});

test('ăn sớm thì bữa tối nằm trong nhóm Trưa & Chiều', () => {
  const p = planOf(aura({ classes: [cls([{ dow: 3, start: '17:45', end: '19:15' }])] }));
  assert.ok(ids(p)[1].includes('p_e2') && !ids(p)[2].includes('p_e2'));
});

test('dán danh sách học viên: bộ nhớ đầy thì không lưu nửa chừng', () => {
  const A = aura({ classes: [cls([])] });
  A.localStorage.full = true;
  assert.equal(A.Teach.addStudents('c1', ['A', 'B']), false);
  A.localStorage.full = false;
  assert.equal(A.Teach.list('students').length, 0);
  assert.ok(A.Teach.addStudents('c1', ['A', 'B']));
  assert.equal(A.Teach.list('students').length, 2);
});
