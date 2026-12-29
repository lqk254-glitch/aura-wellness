// Nạp các module trình duyệt của Aura vào Node với localStorage giả và đồng hồ cố định.
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');

function fakeStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  const api = {
    full: false, // true = giả lập bộ nhớ đầy
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => {
      if (api.full) throw new Error('QuotaExceededError');
      data.set(k, String(v));
    },
    removeItem: (k) => { data.delete(k); }
  };
  // Object.keys(localStorage) phải trả về các khóa đang lưu
  return new Proxy(api, {
    ownKeys: () => [...data.keys()],
    getOwnPropertyDescriptor: (t, k) => (data.has(k)
      ? { enumerable: true, configurable: true, value: data.get(k) }
      : undefined)
  });
}

/**
 * @param {object} opts
 * @param {object} [opts.stored]  dữ liệu có sẵn, khóa không kèm tiền tố aura_v1_
 * @param {string} [opts.now]     giờ địa phương, vd '2026-12-23T09:30:00'
 */
function loadAura({ stored = {}, now = '2026-12-23T09:30:00' } = {}) {
  const clock = { now: new Date(now).getTime() };
  class FakeDate extends Date {
    constructor(...args) {
      if (args.length) super(...args);
      else super(clock.now);
    }
    static now() { return clock.now; }
  }
  const localStorage = fakeStorage(Object.fromEntries(
    Object.entries({ migrated_vi_khanh_v1: true, ...stored }).map(([k, v]) => [`aura_v1_${k}`, JSON.stringify(v)])
  ));
  const window = { location: { search: '', pathname: '/' }, history: { replaceState() {} } };
  const quiet = { ...console, warn() {} };
  ['storage', 'sync', 'data', 'plan', 'tips', 'teach', 'views/history', 'views/weight'].forEach((name) => {
    const src = `${read(`js/${name}.js`)}\n//# sourceURL=js/${name}.js`;
    new Function('window', 'localStorage', 'Date', 'console', 'document', src)(window, localStorage, FakeDate, quiet, { title: '' });
  });
  return {
    ...window.Aura,
    window,
    localStorage,
    setNow: (t) => { clock.now = new Date(t).getTime(); }
  };
}

module.exports = { loadAura, read, ROOT };
