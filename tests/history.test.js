const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { loadAura } = require('./helpers.js');

const { Views: { History: H }, Data } = loadAura();
const ex = (id) => Data.EXERCISES.find((e) => e.id === id);
const squat = ex('ex_goblet_squat'); // 3 hiệp × 12 lần
const press = ex('ex_db_floor_press'); // 3 hiệp × 10–12 lần
const band = ex('ex_band_pullapart'); // 3 hiệp × 15 lần
const log = (e, sets, more = {}) => ({ date: '2026-12-20', title: 'T', minutes: 20, exercises: [{ id: e.id, sets: sets.map(([kg, reps]) => ({ kg, reps })) }], ...more });

test('đọc mục tiêu hiệp × số lần', () => {
  assert.deepEqual(H.repTarget(squat), { sets: 3, low: 12, high: 12 });
  assert.deepEqual(H.repTarget(press), { sets: 3, low: 10, high: 12 });
  assert.deepEqual(H.repTarget(ex('ex_pullup_assisted')), { sets: 3, low: 6, high: 8 });
  assert.equal(H.repTarget(ex('ex_outdoor_walk')), null);
});

test('tổng hiệp và khối lượng', () => {
  assert.deepEqual(H.sessionTotals(log(squat, [[10, 12], [10, 10], [null, 8]])), { sets: 3, volume: 220 });
});

test('kỷ lục: lần đầu là mốc, bằng mốc không tính, vượt mới tính', () => {
  const { records, broken } = H.analyze([
    log(squat, [[10, 12]]), log(squat, [[10, 12]]), log(squat, [[10, 13]]), log(squat, [[12, 8]]), log(squat, [[10, 20]])
  ]);
  assert.deepEqual(broken.map((b) => b.length), [0, 0, 1, 1, 0]);
  assert.equal(records[squat.id].kg, 12);
});

test('bài không dùng tạ xét theo số lần; bài lạ được bỏ qua', () => {
  const { records, broken } = H.analyze([log(band, [[null, 15]]), log(band, [[null, 18]]), log({ id: 'bai_la' }, [[5, 5]])]);
  assert.equal(records[band.id].reps, 18);
  assert.deepEqual(broken[1], [band.id]);
  assert.equal(records.bai_la, undefined);
});

describe('gợi ý tăng tiến', () => {
  const s = (e, sets, more) => H.suggest(e, [log(e, sets, more)]);
  test('đủ số lần mọi hiệp → +1kg dưới 10kg, +2kg từ 10kg', () => {
    assert.equal(s(squat, [[8, 12], [8, 12], [8, 12]]).kg, 9);
    assert.equal(s(squat, [[10, 12], [10, 12], [10, 13]]).kg, 12);
  });
  test('thiếu lần hoặc thiếu hiệp → giữ mức tạ', () => {
    assert.equal(s(squat, [[10, 12], [10, 12], [10, 11]]).type, 'hold');
    assert.equal(s(squat, [[10, 12], [10, 12]]).type, 'hold');
    assert.equal(s(press, [[10, 10], [10, 10], [10, 10]]).type, 'hold');
  });
  test('mức tạ chưa đều → đưa mọi hiệp lên mức cao nhất trước', () => {
    const r = s(squat, [[8, 12], [10, 12], [10, 12]]);
    assert.deepEqual([r.type, r.kg], ['level', 10]);
  });
  test('bài không tạ → +1–2 lần', () => {
    const r = s(band, [[null, 15], [null, 15], [null, 16]]);
    assert.deepEqual([r.type, r.reps], ['up', 16]);
  });
  test('chưa ghi tạ, chưa tập, hoặc chỉ có buổi nhẹ', () => {
    assert.equal(s(squat, [[null, 12], [null, 12], [null, 12]]).type, 'record');
    assert.equal(H.suggest(squat, []), null);
    assert.equal(s(squat, [[10, 12], [10, 12]], { light: true }), null);
  });
});
