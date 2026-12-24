const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { loadAura } = require('./helpers.js');

const TODAY = '2026-12-23';

describe('nhật ký ngày', () => {
  test('đọc ngày trống không tạo log ảo', () => {
    const { Storage: S } = loadAura();
    assert.equal(S.getDayLog('2026-12-01').water, 0);
    assert.equal(S.isLogged(S.getDayLog('2026-12-01')), false);
    assert.deepEqual(S.get('dailyLogs'), {});
  });

  test('sửa hồ sơ rồi thêm nước không làm cân nặng bị hoàn lại', () => {
    const { Storage: S } = loadAura({ stored: { dailyLogs: { [TODAY]: { water: 1, weight: 95 } } } });
    S.update('profile', { weightKg: 93 });
    S.updateDayLog((l) => ({ ...l, water: 1.25 }));
    assert.equal(S.get('profile').weightKg, 93);
  });

  test('nhập cân ngày cũ không ghi đè lần cân mới nhất', () => {
    const { Storage: S } = loadAura();
    S.updateDayLog({ weight: 93.4 });
    S.updateDayLog({ weight: 97 }, '2026-11-01');
    assert.equal(S.get('profile').weightKg, 93.4);
    assert.deepEqual(S.getWeightSeries().map((w) => w.kg), [97, 93.4]);
  });

  test('log rỗng do bản cũ tự tạo không được tính', () => {
    const { Storage: S } = loadAura();
    assert.equal(S.isLogged({ water: 0, steps: 0, sleep: 0, mood: 7, energy: 7, weight: 95, habits: [], meals: [], feeling: 'normal' }), false);
  });

  test('dữ liệu mẫu bản cũ được gắn cờ và không tính chuỗi ngày', () => {
    const { Storage: S } = loadAura({ stored: { dailyLogs: { '2026-12-22': {
      water: 2, steps: 6200, sleep: 6.5, weight: 96.1, activity: 25, habits: ['h_water', 'h_skincare'], meals: ['Phở gà ức', 'Cơm văn phòng ít dầu']
    } } } });
    assert.equal(S.get('dailyLogs')['2026-12-22'].sample, true);
    assert.equal(S.getHabitStreak(), 0);
  });

  test('checklist chăm sóc tự đặt lại khi sang ngày mới', () => {
    const { Storage: S, setNow } = loadAura();
    S.update('grooming', (g) => ({ ...g, morningChecklist: g.morningChecklist.map((c) => ({ ...c, done: true })) }));
    assert.ok(S.get('grooming').morningChecklist.every((c) => c.done));
    setNow('2026-12-24T07:00:00');
    assert.ok(S.get('grooming').morningChecklist.every((c) => !c.done));
  });
});

describe('dinh dưỡng', () => {
  test('mục tiêu theo hồ sơ của Khanh: 1.950–2.100 kcal & 140g đạm', () => {
    const { Storage: S } = loadAura();
    assert.deepEqual(S.nutritionTargets(S.get('profile')), { kcalLow: 1950, kcalHigh: 2100, protein: 140 });
  });

  test('mục tiêu có mức sàn an toàn', () => {
    const { Storage: S } = loadAura();
    const low = S.nutritionTargets({ gender: 'Nữ', weightKg: 45, targetWeightKg: 42, heightCm: 150, age: 60 });
    assert.equal(low.kcalLow, 1200);
  });

  test('đọc được bữa ăn dạng chuỗi cũ, kể cả trộn với dạng mới', () => {
    const { Storage: S, Data } = loadAura();
    const known = Data.MEALS[0];
    const log = { meals: ['Bún riêu', known.name, { name: 'Phở', kcal: 450, protein: 28, time: '07:30' }] };
    assert.deepEqual(S.normalizeMeal('Bún riêu'), { name: 'Bún riêu', kcal: null, protein: null, time: '' });
    assert.deepEqual(S.nutritionTotals(log), { kcal: known.kcal + 450, protein: known.protein + 28, unknown: 1 });
  });

  test('dữ liệu bữa ăn hỏng không gây lỗi', () => {
    const { Storage: S } = loadAura();
    assert.deepEqual(S.nutritionTotals({ meals: [null, {}, { name: 'x', kcal: 'abc', protein: -3 }] }), { kcal: 0, protein: 0, unknown: 3 });
    assert.deepEqual(S.nutritionTotals(undefined), { kcal: 0, protein: 0, unknown: 0 });
  });

  test('addMeal lưu { name, kcal, protein, time } và giữ món cũ', () => {
    const { Storage: S } = loadAura({ stored: { dailyLogs: { [TODAY]: { meals: ['Bún riêu'] } } } });
    S.addMeal({ name: ' Phở bò ', kcal: '450', protein: '' });
    assert.deepEqual(S.getDayLog().meals, ['Bún riêu', { name: 'Phở bò', kcal: 450, protein: null, time: '09:30' }]);
  });
});

describe('thói quen tự động', () => {
  test('tự tick khi đạt mục tiêu, không tick khi chưa đạt', () => {
    const { Storage: S } = loadAura();
    S.updateDayLog({ water: 2.9, steps: 8499 });
    assert.deepEqual(S.getDayLog().habits, []);
    S.updateDayLog({ water: 3, steps: 8500, workoutDone: true });
    assert.deepEqual(S.getDayLog().habits, ['h_water', 'h_walk', 'h_workout']);
  });

  test('không gỡ tick khi chỉ số giảm, dù tick tay hay tự động', () => {
    const { Storage: S } = loadAura();
    S.toggleHabit('h_walk');
    S.updateDayLog({ water: 3 });
    S.updateDayLog({ water: 1, steps: 100 });
    assert.deepEqual(S.getDayLog().habits, ['h_walk', 'h_water']);
  });

  test('người dùng tự bỏ tick thì không bị tick lại; tick tay lại vẫn được', () => {
    const { Storage: S } = loadAura();
    S.updateDayLog({ water: 3 });
    S.toggleHabit('h_water');
    S.updateDayLog({ water: 3.5 });
    assert.deepEqual(S.getDayLog().habits, []);
    S.toggleHabit('h_water');
    assert.deepEqual(S.getDayLog().habits, ['h_water']);
  });

  test('tôn trọng thói quen đã xóa hoặc đã tắt tự động', () => {
    const { Storage: S } = loadAura();
    S.update('habits', (l) => l.filter((h) => h.id !== 'h_walk').map((h) => (h.id === 'h_water' ? { ...h, auto: false } : h)));
    S.updateDayLog({ water: 4, steps: 9999 });
    assert.deepEqual(S.getDayLog().habits, []);
  });

  test('hạ mục tiêu thì syncAutoHabits cập nhật hôm nay', () => {
    const { Storage: S } = loadAura();
    S.updateDayLog({ water: 2.5 });
    S.update('profile', { waterTargetL: 2.5 });
    S.syncAutoHabits();
    assert.deepEqual(S.getDayLog().habits, ['h_water']);
  });

  test('id thói quen lạ không gây lỗi', () => {
    const { Storage: S } = loadAura();
    S.set('habits', [{ id: 'constructor', title: 'x' }]);
    S.updateDayLog({ water: 3 });
    assert.equal(S.autoHabitLabel('constructor'), '');
  });

  test('điểm ngày chỉ đếm thói quen còn trong danh sách', () => {
    const { Storage: S } = loadAura();
    S.set('habits', [{ id: 'c1', title: 'Đọc sách' }]);
    S.updateDayLog({ habits: ['da_xoa'] });
    assert.equal(S.getDailyProgressPercent(), 0);
    S.set('habits', []);
    S.updateDayLog({ water: 3, steps: 8500, sleep: 7.5, activity: 40 });
    assert.equal(S.getDailyProgressPercent(), 100);
  });
});

describe('sao lưu & khôi phục', () => {
  test('bản xuất thường không có khóa bí mật; nhập lại giữ khóa trên máy', () => {
    const { Storage: S } = loadAura();
    S.update('cloudSettings', { token: 'T' });
    S.update('aiSettings', { apiKey: 'K' });
    const dump = S.exportAll();
    assert.equal(dump.cloudSettings.token + dump.aiSettings.apiKey, '');
    assert.equal(S.importAll(dump), true);
    assert.equal(S.get('cloudSettings').token, 'T');
    assert.equal(S.exportAll({ includeSecrets: true }).aiSettings.apiKey, 'K');
  });

  test('xuất rồi nhập giữ nguyên bữa ăn, thói quen và buổi tập', () => {
    const a = loadAura().Storage;
    a.set('habits', [{ id: 'c1', title: 'Đọc sách' }]);
    a.set('workoutLogs', [{ date: TODAY, title: 'A', minutes: 20, light: true, exercises: [{ id: 'ex_db_rdl', sets: [{ kg: 10, reps: 12 }] }] }]);
    a.updateDayLog({ meals: ['Bún riêu', { name: 'Phở', kcal: 450, protein: 28, time: '07:30' }] });
    const dump = JSON.parse(JSON.stringify(a.exportAll()));
    const b = loadAura().Storage;
    assert.equal(b.importAll(dump), true);
    ['habits', 'workoutLogs'].forEach((k) => assert.deepEqual(b.get(k), a.get(k)));
    assert.deepEqual(b.getDayLog().meals, a.getDayLog().meals);
  });

  test('file sai định dạng bị từ chối, dữ liệu cũ còn nguyên', () => {
    const { Storage: S } = loadAura();
    S.updateDayLog({ water: 2 });
    [null, [], {}, { dailyLogs: [] }, { profile: { weightKg: 1 }, wardrobe: 'x' }].forEach((bad) => assert.equal(S.importAll(bad), false));
    assert.equal(S.getDayLog().water, 2);
    assert.equal(S.get('profile').weightKg, 95);
  });

  test('bộ nhớ đầy: báo thất bại và giữ dữ liệu cũ', () => {
    const { Storage: S, localStorage } = loadAura();
    S.updateDayLog({ water: 2 });
    localStorage.full = true;
    assert.equal(S.updateDayLogs({ [TODAY]: { water: 9 } }), false);
    localStorage.full = false;
    assert.equal(S.getDayLog().water, 2);
  });
});

test('nhắc sao lưu: đủ 5 ngày nhật ký thật, sao lưu xong im 14 ngày, để sau im 7 ngày', () => {
  const log = (d) => [d, { date: d, water: 2 }];
  const days = ['2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21'];
  assert.equal(loadAura({ stored: { dailyLogs: Object.fromEntries(days.map(log)) } }).Storage.backupDue(), false);
  const A = loadAura({ stored: { dailyLogs: Object.fromEntries([...days, '2026-12-22'].map(log)) } });
  assert.equal(A.Storage.backupDue(), true);
  A.Storage.markBackup();
  assert.equal(A.Storage.backupDue(), false);
  A.setNow('2027-01-06T09:00:00');
  assert.equal(A.Storage.backupDue(), true);
  A.Storage.snoozeBackup();
  A.setNow('2027-01-12T09:00:00');
  assert.equal(A.Storage.backupDue(), false);
});
