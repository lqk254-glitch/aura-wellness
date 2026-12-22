const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { loadAura, read } = require('./helpers.js');

const { Data: D, Storage: S } = loadAura();
const item = (id, category, wornRecently = false) => ({ id, category, wornRecently });
const FACES = ['Tròn / Trái xoan', 'Trái xoan', 'Vuông', 'Trái tim / Kim cương'];

describe('phối đồ từ tủ', () => {
  const ids = (combo) => combo.map((c) => c.item && c.item.id);

  test('không bao giờ chọn món mới mặc khi còn món khác', () => {
    const wardrobe = S.get('wardrobe');
    for (let i = 0; i < 300; i += 1) {
      const combo = D.pickOutfit(wardrobe);
      assert.deepEqual(combo.map((c) => c.category), ['top', 'bottom', 'shoes', 'accessory']);
      assert.ok(combo.every((c) => c.item && !c.item.wornRecently));
    }
  });

  test('cả loại đều mới mặc thì vẫn phối được; loại trống trả về null', () => {
    assert.deepEqual(ids(D.pickOutfit([item('a', 'top', true)])), ['a', null, null, null]);
    assert.deepEqual(ids(D.pickOutfit([])), [null, null, null, null]);
  });

  test('phối lại thì đổi món nếu có món khác', () => {
    const w = [item('a', 'top'), item('b', 'top'), item('q', 'bottom'), item('worn', 'bottom', true)];
    for (let i = 0; i < 50; i += 1) assert.deepEqual(ids(D.pickOutfit(w, ['a', 'q'])).slice(0, 2), ['b', 'q']);
  });
});

describe('kiểu tóc', () => {
  test('mọi dáng mặt × độ dài đều có ít nhất 2 kiểu hợp dáng mặt', () => {
    FACES.forEach((faceShape) => D.HAIR_LENGTHS.forEach((hairLength) => {
      const recs = D.getHairstyleRecommendations({ faceShape, hairLength });
      assert.ok(recs.length >= 2, `${faceShape} ${hairLength}`);
      recs.forEach((r) => {
        assert.ok(r.faces.includes(faceShape));
        assert.equal(r.lengthHint === '', r.lengths.includes(hairLength));
      });
    }));
  });

  test('đổi độ dài thì gợi ý đổi theo, có báo khi cần cắt ngắn hoặc nuôi dài', () => {
    const get = (faceShape, hairLength) => D.getHairstyleRecommendations({ faceShape, hairLength });
    assert.deepEqual(get(FACES[0], 'Ngắn').map((r) => r.id), ['textured-crop', 'ivy-league']);
    assert.deepEqual(get(FACES[0], 'Dài').map((r) => r.id), ['two-block', 'side-swept']);
    assert.equal(get('Vuông', 'Dài')[1].lengthHint, 'Cần cắt ngắn hơn');
  });

  test('hồ sơ trống hoặc giá trị lạ không gây lỗi', () => {
    assert.ok(D.getHairstyleRecommendations({}).length >= 2);
    assert.ok(D.getHairstyleRecommendations({ faceShape: 'x', hairLength: 'y' }).length >= 2);
  });

  test('kiểu nào cũng có ảnh, lời dặn thợ và từ khóa tìm ảnh', () => {
    D.HAIRSTYLES.forEach((h) => assert.ok(h.img && h.barberNote && h.query && h.why && h.styling, h.id));
  });
});

test('lookbook đi đúng phong cách đang gợi ý', () => {
  const look = (style, occasion = 'Đi làm / Smart Casual') => D.getOutfitRecommendation({ style, occasion }, S.get('profile'));
  assert.equal(look('Để Aura gợi ý').lookbook, D.LOOKBOOK.smart);
  assert.equal(look('Casual').lookbook, D.LOOKBOOK.casual);
  assert.equal(look('Formal & Chuyên nghiệp').lookbook, D.LOOKBOOK.formal);
  assert.equal(look('Để Aura gợi ý', 'Họp quan trọng / Formal').lookbook, D.LOOKBOOK.formal);
});

test('mọi ảnh mẫu đều nằm trong danh sách lưu offline và có ghi nguồn', () => {
  const sw = read('sw.js');
  const credits = read('img/CREDITS.md');
  [...Object.values(D.LOOKBOOK).flat(), ...D.HAIRSTYLES].forEach(({ img }) => {
    assert.ok(sw.includes(`'./${img}'`), img);
    assert.ok(credits.includes(img.replace('img/', '')), img);
  });
});

test('link tìm ảnh mã hóa đúng tiếng Việt', () => {
  assert.equal(new URL(D.imageSearchUrl('outfit nam Tối Giản & Đẹp')).searchParams.get('q'), 'outfit nam Tối Giản & Đẹp');
});
