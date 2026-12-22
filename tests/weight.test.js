const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadAura } = require('./helpers.js');

const { Views: { Weight: W } } = loadAura();
const TODAY = W.dayNum('2026-12-23');
const dateOf = (n) => new Date(n * 86400000).toISOString().slice(0, 10);
// n lần cân, cách nhau `gap` ngày, lần cuối là hôm nay
const series = (n, gap, f) => W.withTrend(Array.from({ length: n }, (_, i) => ({ date: dateOf(TODAY - (n - 1 - i) * gap), kg: f(i) })));

test('trung bình 7 ngày chỉ lấy các lần cân trong 7 ngày gần nhất', () => {
  const pts = W.withTrend([{ date: '2026-12-01', kg: 96 }, { date: '2026-12-07', kg: 94 }, { date: '2026-12-08', kg: 95 }]);
  assert.deepEqual(pts.map((p) => p.trend), [96, 95, 94.5]);
});

test('khoảng cách ngày đúng khi qua tháng và qua năm', () => {
  assert.equal(W.dayNum('2027-01-01') - W.dayNum('2026-12-31'), 1);
  assert.equal(W.dayNum('2028-03-01') - W.dayNum('2028-02-28'), 2);
});

test('dự báo ngày đạt mục tiêu khi giảm đều 0,7kg/tuần', () => {
  const f = W.forecast(series(9, 3, (i) => 95 - i * 0.3), 82, TODAY);
  assert.equal(f.status, 'on-track');
  assert.ok(Math.abs(f.perWeek + 0.7) < 1e-6);
  assert.ok(Math.abs((f.eta - TODAY) - f.remaining / 0.1) <= 1);
  assert.equal(f.fast, false);
});

test('không dự báo khi thiếu dữ liệu, đi ngang hoặc đi ngược hướng', () => {
  const status = (pts) => W.forecast(pts, 82, TODAY).status;
  assert.equal(status([]), 'empty');
  assert.equal(status(series(3, 7, () => 95)), 'need-data');
  assert.equal(status(series(6, 1, (i) => 95 - i)), 'need-data');
  assert.equal(status(series(9, 3, () => 95)), 'off-track');
  assert.equal(status(series(9, 3, (i) => 95 + i * 0.3)), 'off-track');
});

test('nhận biết đã đạt mục tiêu và giảm quá nhanh', () => {
  assert.equal(W.forecast(series(5, 3, () => 82), 82, TODAY).status, 'reached');
  assert.equal(W.forecast(series(9, 3, (i) => 95 - i * 0.6), 82, TODAY).fast, true);
});
