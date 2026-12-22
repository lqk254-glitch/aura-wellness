// Kiểm tra gói phát hành: phiên bản đồng bộ, đủ file offline, giữ các chốt an toàn cho Safari.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { read, ROOT } = require('./helpers.js');

const sw = read('sw.js');
const html = read('index.html');
const version = sw.match(/CACHE_NAME = 'aura-pwa-v([\d.]+)'/)[1];
const linked = [...html.matchAll(/(?:href|src)="\.\/((?:css|js)\/[^"?]+)(?:\?v=([\d.]+))?"/g)];
const assets = [...sw.matchAll(/^\s+'\.\/([^']*)'/gm)].map((m) => m[1]);

test('?v= trong index.html trùng CACHE_NAME của sw.js', () => {
  assert.ok(linked.length > 10);
  linked.forEach(([, file, v]) => assert.equal(v, version, file));
});

test('phiên bản trong tài liệu khớp', () => {
  ['README.md', 'CLAUDE.md'].forEach((f) => assert.ok(read(f).includes(`\`v${version}\``), f));
});

test('mọi file index.html dùng đều có trong ASSETS và tồn tại', () => {
  linked.forEach(([, file]) => assert.ok(assets.includes(file), `${file} thiếu trong ASSETS`));
  assets.filter(Boolean).forEach((f) => assert.ok(fs.existsSync(path.join(ROOT, f)), f));
});

test('mọi file JS đều được index.html nạp', () => {
  const all = ['js', 'js/views'].flatMap((d) => fs.readdirSync(path.join(ROOT, d)).filter((f) => f.endsWith('.js')).map((f) => `${d}/${f}`));
  assert.deepEqual(linked.map((l) => l[1]).filter((f) => f.endsWith('.js')).sort(), all.sort());
});

test('chốt an toàn Safari PWA', () => {
  assert.notEqual(JSON.parse(read('vercel.json')).cleanUrls, true);
  assert.equal(JSON.parse(read('manifest.json')).start_url, './');
  assert.match(sw, /cleanResponse/);
  assert.match(sw, /res\.redirected/);
});
