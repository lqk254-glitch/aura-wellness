const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadAura, ROOT } = require('./helpers.js');

describe('thư viện mẹo', () => {
  const { Tips: T } = loadAura();
  test('mỗi mẹo đủ nội dung, có nguồn https; mẹo không nên thì không có việc làm', () => {
    assert.equal(new Set(T.LIBRARY.map((l) => l.id)).size, T.LIBRARY.length);
    T.LIBRARY.forEach((l) => {
      ['title', 'why', 'how', 'caution'].forEach((f) => assert.ok(l[f], `${l.id}.${f}`));
      assert.match(l.ref.url, /^https:\/\//, l.id);
      assert.ok(T.CATS.some((c) => c.id === l.cat) && T.VERDICTS[l.verdict], l.id);
      assert.equal(l.verdict === 'avoid', l.action === '', l.id);
      assert.ok(l.action.length <= 80, l.id);
      assert.equal(!!T.trialBlock(l), l.verdict === 'avoid' || !!l.once, l.id);
    });
    T.CATS.filter((c) => c.img).forEach((c) => assert.ok(fs.existsSync(path.join(ROOT, c.img)), c.img));
  });
});

describe('dán mẹo', () => {
  const { Tips: T } = loadAura();
  test('tách link, nguồn và nội dung', () => {
    const p = T.parsePaste('Đi bộ sau ăn 10 phút #suckhoe #fyp\nhttps://vt.tiktok.com/ZSabc123/?k=1.');
    assert.equal(p.url, 'https://vt.tiktok.com/ZSabc123/?k=1');
    assert.equal(p.source, 'TikTok');
    assert.equal(p.title, 'Đi bộ sau ăn 10 phút');
    assert.equal(T.parsePaste('https://www.facebook.com/reel/123').source, 'Facebook');
    assert.equal(T.parsePaste('https://www.facebook.com/reel/123').title, '');
    assert.equal(T.sourceOf('https://nottiktok.com/x'), 'nottiktok.com');
  });
  test('link lạ bị chặn', () => {
    assert.equal(T.safeUrl('javascript:alert(1)'), '');
    assert.equal(T.safeUrl('abc'), '');
  });
  test('đoán nhóm', () => {
    assert.equal(T.guessCat('Mẹo ngủ ngon hơn'), 'sleep');
    assert.equal(T.guessCat('Cách trị mụn cho da dầu'), 'skin');
    assert.equal(T.guessCat('xyz'), 'life');
  });
  test('dán lại cùng video thì không lưu trùng', () => {
    const a = loadAura().Tips;
    const first = a.add({ title: 'A', url: 'https://www.tiktok.com/@x/video/1?_r=1&_t=abc' });
    assert.equal(a.add({ title: 'B', url: 'https://www.tiktok.com/@x/video/1' }).tip.id, first.tip.id);
    a.add({ title: 'C', url: 'https://www.youtube.com/watch?v=1' });
    assert.ok(!a.add({ title: 'D', url: 'https://www.youtube.com/watch?v=2' }).duplicate);
    assert.equal(a.all().length, 3);
    assert.ok(a.add({ title: '  ' }).error);
  });
});

describe('cảnh báo đỏ', () => {
  const { Tips: T } = loadAura();
  const lv = (s) => T.redFlags(s).map((f) => f.level);
  test('chặn mẹo nguy hiểm', () => {
    ['Lá này chữa khỏi tiểu đường', 'Bỏ thuốc huyết áp nhờ uống nước này', 'Nhịn ăn 7 ngày để reset cơ thể', 'Dán miệng khi ngủ', 'Băng keo dán kín miệng', 'Trị dứt điểm viêm xoang']
      .forEach((s) => assert.ok(lv(s).includes('stop'), s));
  });
  test('nhắc nhẹ mẹo đáng ngờ', () => {
    ['Nước detox buổi sáng', 'Uống giấm táo mỗi sáng', 'Giảm 5kg trong 1 tuần', 'Đắp chanh lên mặt'].forEach((s) => assert.deepEqual(lv(s), ['warn'], s));
  });
  test('không báo nhầm mẹo bình thường', () => {
    ['Uống 1 ly nước khi ngủ dậy', 'Đi bộ 10 phút sau ăn', 'Gấp áo thun gọn hơn', 'Lau bếp bằng giấm', 'Serum peptide dưỡng da', 'Ăn chanh dây với sữa chua', 'Dán giấy nhớ lên bàn', 'Dậy sớm viết 3 điều biết ơn'].forEach((s) => assert.deepEqual(lv(s), [], s));
  });
});

describe('thử 7 ngày', () => {
  test('đánh dấu, qua đêm, hết hạn, giữ thành thói quen', () => {
    const A = loadAura({ now: '2026-12-29T22:00:00' });
    const { Tips: T, Storage: S } = A;
    const { tip } = T.addFromLibrary('l_postmeal');
    assert.ok(T.startTrial(tip.id).ok);
    T.toggleToday(tip.id);
    assert.equal(T.trialInfo(T.find(tip.id)).doneToday, true);
    T.toggleToday(tip.id);
    assert.equal(T.trialInfo(T.find(tip.id)).count, 0);
    T.toggleToday(tip.id);
    A.setNow('2027-01-01T00:10:00');
    let i = T.trialInfo(T.find(tip.id));
    assert.deepEqual([i.day, i.count, i.doneToday, i.over], [4, 1, false, false]);
    A.setNow('2027-01-04T08:00:00');
    assert.equal(T.trialInfo(T.find(tip.id)).over, false);
    A.setNow('2027-01-05T08:00:00');
    i = T.trialInfo(T.find(tip.id));
    assert.equal(i.over, true);
    assert.equal(T.toggleToday(tip.id), false);
    const before = S.get('habits').length;
    assert.ok(T.finish(tip.id, true).ok);
    T.finish(tip.id, true);
    assert.equal(S.get('habits').length, before + 1);
    assert.equal(T.find(tip.id).status, 'kept');
  });
  test('tối đa 2 mẹo; mẹo không nên hoặc nguy hiểm thì không cho thử', () => {
    const { Tips: T } = loadAura();
    const start = (lib) => T.startTrial(T.addFromLibrary(lib).tip.id);
    assert.ok(start('l_steps').ok);
    assert.ok(start('l_sigh').ok);
    assert.match(start('l_bath').error, /2 mẹo/);
    assert.ok(start('l_tape').error);
    assert.ok(T.startTrial(T.add({ title: 'Uống lá này khỏi cần thuốc' }).tip.id).error);
  });
});

describe('Gemini', () => {
  const { Tips: T } = loadAura();
  const good = '**KẾT LUẬN:** CÓ CƠ SỞ\n**VIỆC LÀM:** Đi bộ 10 phút sau ăn\n1. **VÌ SAO:** Có tổng quan nghiên cứu.\nThêm một dòng.\nCÁCH LÀM: Đi chậm.\nTHẬN TRỌNG: Đau khớp.\nNHÓM: Vận động\nNGUỒN: [WHO](https://www.who.int/x)';
  test('đọc câu trả lời có định dạng', () => {
    const r = T.parseAnswer(good);
    assert.deepEqual([r.verdict, r.action, r.why, r.cat, r.ref.url], ['good', 'Đi bộ 10 phút sau ăn', 'Có tổng quan nghiên cứu. Thêm một dòng.', 'move', 'https://www.who.int/x']);
  });
  test('ba kết luận, chữ tổ hợp dấu (NFD) vẫn đọc được', () => {
    assert.equal(T.parseAnswer(good.replace('CÓ CƠ SỞ', 'KHÔNG NÊN').normalize('NFD')).verdict, 'avoid');
    assert.equal(T.parseAnswer(good.replace('CÓ CƠ SỞ', 'CHƯA CHẮC CHẮN')).verdict, 'mixed');
  });
  test('dán nhầm câu hỏi hoặc chữ linh tinh thì báo chưa đọc được', () => {
    assert.equal(T.parseAnswer(T.geminiPrompt({ title: 'x' })), null);
    assert.equal(T.parseAnswer('xin chào'), null);
  });
  test('nguồn không phải link web thì bỏ', () => {
    assert.equal(T.parseAnswer(good.replace(/NGUỒN:.*/, 'NGUỒN: javascript:alert(1)')).ref, null);
  });
});

test('sao lưu rồi nhập lại giữ nguyên sổ mẹo, dữ liệu hỏng thì sửa', () => {
  const A = loadAura();
  A.Tips.add({ title: 'Mẹo A' });
  const dump = JSON.parse(JSON.stringify(A.Storage.exportAll()));
  dump.tips.push({ id: 5, title: 'B', status: 'trying' }, null, { title: 'thiếu id' });
  const B = loadAura();
  assert.ok(B.Storage.importAll(dump));
  assert.deepEqual(B.Tips.all().map((t) => [t.title, t.status]), [['Mẹo A', 'saved'], ['B', 'saved']]);
});

test('bỏ dấu để tìm', () => {
  const { Tips: T } = loadAura();
  assert.equal(T.fold('Đặt CHUỐI chín'), 'dat chuoi chin');
});
