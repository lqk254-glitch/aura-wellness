const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadAura } = require('./helpers.js');

const { Plan, Data, Storage } = loadAura(); // 23/12/2026 là thứ Tư
const profile = Storage.get('profile');
const plan = (sleep, feeling = 'normal') => Plan.generateDailyPlan(profile, { sleep }, { feeling });

test('không bịa giấc ngủ khi chưa có dữ liệu', () => {
  assert.match(plan(0).adaptationNote, /Chưa có dữ liệu giấc ngủ/);
  assert.equal(plan(0).lowEnergy, false);
  assert.match(Plan.generateDailyPlan(profile, null, null).adaptationNote, /Chưa có dữ liệu/);
});

test('ngủ ít hoặc mệt thì giảm tải', () => {
  const full = plan(7.5).todaySession.duration;
  assert.equal(plan(5.5).lowEnergy, true);
  assert.ok(plan(5.5).todaySession.duration < full);
  assert.ok(plan(7.5, 'tired').todaySession.duration < full);
});

test('chọn đúng buổi tập theo thứ trong tuần', () => {
  assert.equal(plan(7.5).todaySession.day, 'T4');
});

test('id các mục kế hoạch là duy nhất', () => {
  const ids = plan(7.5).sections.flatMap((s) => s.items.map((i) => i.id));
  assert.equal(new Set(ids).size, ids.length);
});

test('mọi buổi tập trỏ tới bài có thật; ngày đau mỏi không giao bài nặng', () => {
  const known = new Set(Data.EXERCISES.map((e) => e.id));
  ['normal', 'tired', 'sore', 'energized'].forEach((f) => Data.getAdjustedWeeklyPlan(f, 40)
    .forEach((d) => d.exercises.forEach((id) => assert.ok(known.has(id), id))));
  assert.deepEqual(Data.getAdjustedWeeklyPlan('sore', 40)[0].exercises, ['ex_mobility_flow', 'ex_band_pullapart']);
});

test('buổi hiện tại theo giờ, qua nửa đêm vẫn là trước khi ngủ', () => {
  const at = (h, m = 0) => Plan.currentPeriod(new Date(2026, 11, 24, h, m));
  assert.deepEqual([at(3), at(6), at(11, 59), at(12), at(17, 30), at(21, 29), at(21, 30), at(0, 30)], [3, 0, 0, 1, 2, 2, 3, 3]);
});
