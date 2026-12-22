const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { loadAura } = require('./helpers.js');

const rec = (type, value, extra = '', date = '2026-12-20') =>
  `<Record type="HKQuantityTypeIdentifier${type}" ${extra} startDate="${date} 08:00:00 +0700" endDate="${date} 08:10:00 +0700" value="${value}"/>`;

describe('dán số liệu từ Phím tắt', () => {
  const { Sync } = loadAura();
  const cases = [
    ['steps=8.432&sleep=7,5&weight=94,2', { steps: 8432, sleep: 7.5, weight: 94.2 }],
    ['steps: 8,432.7\nactivity: 38', { steps: 8433, activity: 38 }],
    ['?sync_steps=8400&sync_sleep=7.4&sync_water=2.6', { steps: 8400, sleep: 7.4, water: 2.6 }],
    ['steps=8432.123', { steps: 8432 }],
    ['steps=1.234.567', {}],
    ['steps=&sleep=0&weight=12', {}],
    ['xin chào', {}]
  ];
  cases.forEach(([text, want]) => test(JSON.stringify(text), () => assert.deepEqual(Sync.parseHealthText(text).patch, want)));
});

test('áp dụng số liệu: giữ chỉ số khác, không nhận ngày tương lai', () => {
  const { Sync, Storage: S } = loadAura();
  S.updateDayLog({ water: 1.5 });
  Sync.applyHealthText('steps=9000 date=2030-01-01');
  assert.equal(S.getDayLog().steps, 9000);
  assert.equal(S.getDayLog().water, 1.5);
  Sync.applyHealthText('steps=5000 date=2026-12-20');
  assert.equal(S.getDayLog('2026-12-20').steps, 5000);
  assert.equal(Sync.applyHealthText('không có gì'), null);
});

describe('nhập file Apple Health', () => {
  test('BMI và khối nạc không ghi đè cân nặng', () => {
    const { Sync, Storage: S } = loadAura();
    Sync.importHealthFileText(rec('BodyMass', 94.6, 'unit="kg"') + rec('BodyMassIndex', 31.2) + rec('LeanBodyMass', 65), 'export.xml');
    assert.equal(S.getDayLog('2026-12-20').weight, 94.6);
  });

  test('đổi đơn vị lb → kg, mL → L', () => {
    const { Sync, Storage: S } = loadAura();
    Sync.importHealthFileText(rec('BodyMass', 200, 'unit="lb"') + rec('DietaryWater', 750, 'unit="mL"'), 'export.xml');
    assert.equal(S.getDayLog('2026-12-20').weight, 90.7);
    assert.equal(S.getDayLog('2026-12-20').water, 0.75);
  });

  test('bước chân từ iPhone và Watch không bị cộng đôi', () => {
    const { Sync, Storage: S } = loadAura();
    Sync.importHealthFileText(rec('StepCount', 3000, 'sourceName="iPhone"') + rec('StepCount', 2000, 'sourceName="iPhone"') + rec('StepCount', 5600, 'sourceName="Watch"'), 'export.xml');
    assert.equal(S.getDayLog('2026-12-20').steps, 5600);
  });

  test('CSV: bỏ dòng sai ngày, trả về số ngày đã nhập', () => {
    const { Sync, Storage: S } = loadAura();
    const n = Sync.importHealthFileText('date,steps,sleep\n2026-12-20,7000,7.2\nhôm qua,1,1\n2026-12-21,8000,', 'a.csv');
    assert.equal(n, 2);
    assert.equal(S.getDayLog('2026-12-20').sleep, 7.2);
  });
});

test('sao lưu mã hóa: đúng mật khẩu thì khôi phục, sai thì báo lỗi', async () => {
  const { Sync, Storage: S } = loadAura();
  S.updateDayLog({ water: 2.2 });
  const file = await Sync.encryptExport('mat-khau');
  assert.ok(!file.includes('water'));
  S.updateDayLog({ water: 0.5 });
  await assert.rejects(Sync.decryptImport(file, 'sai'));
  assert.equal(S.getDayLog().water, 0.5);
  await Sync.decryptImport(file, 'mat-khau');
  assert.equal(S.getDayLog().water, 2.2);
});
