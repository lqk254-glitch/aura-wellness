/* =========================================================
   Sổ mẹo (views/tips.js)
   Dán mẹo từ TikTok / Facebook → kiểm chứng → thử 7 ngày → giữ hoặc bỏ
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.Tips = (function () {
  const esc = window.Aura.esc;
  const T = window.Aura.Tips;
  let tab = null;       // 'mine' | 'library'
  let filter = 'all';
  let query = '';

  const App = () => window.Aura.App;
  const PLUS = '<svg class="line-icon tip-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  const LEAF = '<svg class="line-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/></svg>';

  const thumb = (catId) => {
    const c = T.cat(catId);
    return c.img ? `<img class="tip-thumb" src="${c.img}" alt="" width="400" height="400" loading="lazy">` : `<span class="tip-thumb tip-thumb-icon">${LEAF}</span>`;
  };
  const badge = (v) => `<span class="badge ${T.verdict(v).cls}">${T.verdict(v).label}</span>`;
  const STATUS = { trying: 'Đang thử', kept: 'Đã giữ thành thói quen', dropped: 'Đã thử, không giữ' };

  function dots(info) {
    return `<span class="tip-dots" role="img" aria-label="Đã làm ${info.count} trên ${T.TRIAL_DAYS} ngày">${info.marks.map((m, i) => `<i class="${m ? 'on' : ''} ${i === info.day - 1 ? 'now' : ''}"></i>`).join('')}</span>`;
  }

  // Dùng chung cho Trang chủ và Sổ mẹo
  function trialCard(tip) {
    const info = T.trialInfo(tip);
    const name = esc(tip.action || tip.title);
    if (info.over) {
      return `
        <div class="card-soft tip-trial">
          <div class="check-title">${name}</div>
          <div class="row-between">${dots(info)}<span class="check-meta">Làm được ${info.count}/${T.TRIAL_DAYS} ngày</span></div>
          <div class="tiny">Hết 7 ngày thử. Bạn thấy có ích không?</div>
          <div class="row-wrap">
            <button class="btn btn-primary btn-sm" data-tip-keep="${esc(tip.id)}">Giữ thành thói quen</button>
            <button class="btn btn-outline btn-sm" data-tip-drop="${esc(tip.id)}">Không giữ</button>
          </div>
        </div>`;
    }
    return `
      <div class="check-item tip-tick ${info.doneToday ? 'done' : ''}" data-tip-tick="${esc(tip.id)}">
        <div class="check-box">${info.doneToday ? '✓' : ''}</div>
        <div style="flex:1; min-width:0;">
          <div class="check-title">${name}</div>
          <div class="tip-trial-line">${dots(info)}<span class="check-meta">Ngày ${info.day}/${T.TRIAL_DAYS}</span></div>
        </div>
      </div>`;
  }

  function homeCard() {
    const trying = T.trials();
    const day = T.tipOfDay();
    return `
      <section class="card stack-sm" id="home-tips">
        <div class="row-between">
          <div>
            <div class="section-eyebrow">Kiểm chứng rồi thử</div>
            <h2 class="section-title">Sổ mẹo</h2>
          </div>
          <button class="btn btn-soft btn-sm" data-nav="tips">Mở sổ →</button>
        </div>
        ${trying.length ? `<div class="stack-xs">${trying.map(trialCard).join('')}</div>` : ''}
        <button class="tip-day" data-tip-lib="${day.id}">
          ${thumb(day.cat)}
          <span class="tip-day-body">
            <span class="tiny">${day.verdict === 'avoid' ? 'Đừng vội tin' : 'Mẹo hôm nay'}</span>
            <strong>${day.title}</strong>
            ${badge(day.verdict)}
          </span>
        </button>
        <button class="btn btn-primary" data-tip-add="1">${PLUS} Dán mẹo từ TikTok, Facebook</button>
      </section>`;
  }

  function tipCard(tip, isLib) {
    const saved = isLib ? T.findByLib(tip.id) : tip;
    const status = saved && STATUS[saved.status] ? STATUS[saved.status] : (isLib && saved ? 'Đã lưu vào sổ' : '');
    const attr = isLib ? `data-tip-lib="${tip.id}"` : `data-tip-open="${esc(tip.id)}"`;
    const flag = !isLib && tip.verdict === 'unchecked' ? T.redFlags(`${tip.title} ${tip.text || ''}`)[0] : null;
    return `
      <button class="tip-card" ${attr} data-cat="${esc(tip.cat)}" data-verdict="${esc(tip.verdict)}" data-search="${esc(T.fold([tip.title, tip.why, tip.text, tip.how, T.cat(tip.cat).label].join(' ')))}">
        ${thumb(tip.cat)}
        <span class="tip-card-body">
          <span class="tip-card-top">${badge(tip.verdict)}<span class="tiny">${esc([tip.source, T.cat(tip.cat).label].filter(Boolean).join(' · '))}</span></span>
          <strong>${esc(tip.title)}</strong>
          ${flag ? `<span class="tip-flag">${esc(flag.msg)}</span>` : (tip.why ? `<span class="tip-why">${esc(tip.why)}</span>` : '')}
          ${status ? `<span class="tip-status">${status}</span>` : ''}
        </span>
      </button>`;
  }

  function render() {
    const mine = T.all();
    const showing = tab || (mine.length ? 'mine' : 'library');
    const trying = T.trials();
    const source = showing === 'library' ? T.LIBRARY : mine;
    const cats = T.CATS.filter((c) => source.some((t) => t.cat === c.id));
    const avoid = source.filter((t) => t.verdict === 'avoid').length;
    if (filter !== 'all' && !(filter === 'avoid' && avoid) && !cats.some((c) => c.id === filter)) filter = 'all';

    return `
      <div class="stack-lg">
        <section class="stack-sm">
          <div class="row-between tip-head">
            <div>
              <div class="section-eyebrow">Thấy hay thì thử</div>
              <h1 class="page-greeting">Sổ mẹo</h1>
            </div>
            <button class="btn btn-primary" data-tip-add="1">${PLUS} Dán mẹo mới</button>
          </div>
          <p class="muted" style="margin:0; max-width:58ch;">Lưu mẹo hay từ TikTok, Facebook. Kiểm tra đúng sai rồi thử 7 ngày, thấy hợp mới đưa vào thói quen.</p>
        </section>

        ${trying.length ? `
          <section class="card stack-sm">
            <h2 class="section-title">Đang thử</h2>
            <div class="tip-trials">${trying.map(trialCard).join('')}</div>
          </section>` : ''}

        <section class="stack-sm">
          <div class="segmented">
            <button class="seg-btn ${showing === 'mine' ? 'active' : ''}" data-tip-tab="mine">Của mình (${mine.length})</button>
            <button class="seg-btn ${showing === 'library' ? 'active' : ''}" data-tip-tab="library">Aura đã kiểm (${T.LIBRARY.length})</button>
          </div>
          ${source.length > 5 ? `<input class="input" type="search" id="tip-search" value="${esc(query)}" placeholder="Tìm mẹo, vd: chuoi, tuong, ngu" aria-label="Tìm mẹo" autocomplete="off" enterkeyhint="search">` : ''}
          ${cats.length > 1 || avoid ? `
            <div class="tip-filters">
              <button class="chip ${filter === 'all' ? 'selected' : ''}" data-tip-filter="all">${avoid ? 'Nên thử' : 'Tất cả'}</button>
              ${avoid ? `<button class="chip ${filter === 'avoid' ? 'selected' : ''}" data-tip-filter="avoid">Nên tránh (${avoid})</button>` : ''}
              ${cats.map((c) => `<button class="chip ${filter === c.id ? 'selected' : ''}" data-tip-filter="${c.id}">${c.label}</button>`).join('')}
            </div>` : ''}
          ${source.length ? `<div class="tip-grid">${source.map((t) => tipCard(t, showing === 'library')).join('')}</div><p class="muted" id="tip-none" hidden>Chưa có mẹo nào khớp. Thử từ khác, hoặc dán mẹo mới để kiểm.</p>` : `
            <div class="card tip-empty">
              <img src="./img/tips/work.jpg" alt="" width="400" height="400">
              <strong>Sổ còn trống</strong>
              <span class="muted">Lần tới thấy mẹo hay, bấm Chia sẻ → Sao chép liên kết, rồi quay lại đây dán vào.</span>
            </div>`}
        </section>
      </div>`;
  }

  // ---- Dán mẹo mới ----
  let titleReq = 0;
  // Chỉ YouTube trả về tên video cho app; TikTok và Facebook thì không
  async function youtubeTitle(url) {
    try {
      const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`, { credentials: 'omit' });
      return res.ok ? String((await res.json()).title || '') : '';
    } catch (_e) {
      return '';
    }
  }

  async function pasteInto(field) {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) { App().toast('Chưa có gì để dán'); return; }
      field.value = text;
      field.dispatchEvent(new Event('input', { bubbles: true }));
    } catch (_e) {
      field.focus();
      App().toast('Chạm giữ vào ô rồi chọn Dán nhé');
    }
  }

  function openAdd() {
    App().openModal(`
      <form class="stack-md" id="tip-form">
        <div class="row-between">
          <h2 class="section-title" style="font-size:19px;">Dán mẹo mới</h2>
          <button type="button" class="btn-icon" data-close-modal="1" aria-label="Đóng">✕</button>
        </div>
        <div class="field">
          <div class="row-between">
            <label for="tip-paste">Link hoặc nội dung mẹo</label>
            <button type="button" class="btn btn-soft btn-sm" id="tip-paste-btn">Dán</button>
          </div>
          <textarea class="textarea" id="tip-paste" rows="3" placeholder="Dán link TikTok, Facebook, YouTube hoặc phần chữ của bài"></textarea>
          <span class="tiny" id="tip-source" aria-live="polite"></span>
        </div>
        <div class="field">
          <label for="tip-title">Mẹo này nói gì?</label>
          <input class="input" id="tip-title" maxlength="160" autocomplete="off" placeholder="Vd: Uống 1 ly nước ngay khi ngủ dậy">
        </div>
        <div class="field">
          <label for="tip-cat">Nhóm</label>
          <select class="select" id="tip-cat">${T.CATS.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</select>
        </div>
        <div id="tip-warn" aria-live="polite"></div>
        <button class="btn btn-primary" type="submit" style="width:100%;">Lưu vào sổ</button>
      </form>
    `, (sheet) => {
      const $ = (s) => sheet.querySelector(s);
      const paste = $('#tip-paste');
      const title = $('#tip-title');
      const catSel = $('#tip-cat');
      let titleTouched = false;
      let catTouched = false;
      catSel.value = 'life';

      function sync() {
        const p = T.parsePaste(paste.value);
        const text = `${title.value} ${p.text}`;
        if (!catTouched) catSel.value = T.guessCat(text);
        const src = p.source;
        $('#tip-source').textContent = !src ? '' : `Link từ ${src}${['TikTok', 'Facebook', 'Instagram', 'Threads'].includes(src) && !title.value ? ` — ${src} không cho app đọc video, bạn ghi giúp một câu bên dưới` : ''}`;
        const flags = T.redFlags(text);
        $('#tip-warn').innerHTML = flags.length ? `<div class="tip-alert ${flags.some((f) => f.level === 'stop') ? 'stop' : ''}">${flags.map((f) => `<div>${esc(f.msg)}</div>`).join('')}</div>` : '';
      }

      paste.addEventListener('input', async () => {
        const p = T.parsePaste(paste.value);
        if (!titleTouched) title.value = p.title;
        sync();
        if (p.source !== 'YouTube' || p.title || titleTouched) return;
        const req = ++titleReq;
        const name = await youtubeTitle(p.url);
        if (name && req === titleReq && !titleTouched && document.contains(title)) { title.value = name.slice(0, 160); sync(); }
      });
      title.addEventListener('input', () => { titleTouched = !!title.value; sync(); });
      catSel.addEventListener('change', () => { catTouched = true; });
      $('#tip-paste-btn').addEventListener('click', () => pasteInto(paste));
      $('#tip-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const p = T.parsePaste(paste.value);
        const res = T.add({ title: title.value, url: p.url, text: p.text, cat: catSel.value });
        if (res.error) { App().toast(res.error, true); title.focus(); return; }
        tab = 'mine';
        filter = 'all';
        App().render();
        openDetail(res.tip.id);
        if (res.duplicate) App().toast('Mẹo này đã có trong sổ');
      });
    });
  }

  // ---- Chi tiết ----
  function actions(tip, isLib) {
    const saved = isLib ? T.findByLib(tip.id) : tip;
    const id = saved ? esc(saved.id) : '';
    if (saved && saved.status === 'trying') return `<div class="tip-status">Đang thử — đánh dấu mỗi ngày ở Trang chủ</div><button class="btn btn-outline btn-sm" data-act="stop" data-id="${id}">Dừng thử</button>`;
    if (saved && saved.status === 'kept') return '<div class="tip-status">Đã nằm trong Thói quen hằng ngày</div>';
    if (tip.once && tip.verdict !== 'avoid') return saved ? '<div class="tip-status">Đã lưu, mở lại khi cần dùng</div>' : '<button class="btn btn-primary" data-act="save">Lưu vào sổ</button>';
    const block = T.trialBlock(tip);
    if (block) return `<div class="tip-alert stop">${esc(block)}</div>`;
    const again = saved && saved.status === 'dropped';
    const main = !isLib && tip.verdict === 'unchecked'
      ? `<button class="btn btn-primary" data-act="check" data-id="${id}">Kiểm chứng với Gemini</button><button class="btn btn-outline" data-act="try">Thử luôn 7 ngày</button>`
      : `<button class="btn btn-primary" data-act="try">${again ? 'Thử lại 7 ngày' : 'Thử 7 ngày'}</button>`;
    return `${main}${isLib && !saved ? '<button class="btn btn-soft" data-act="save">Lưu vào sổ</button>' : ''}`;
  }

  function showDetail(tip, isLib) {
    const flags = isLib || tip.lib || tip.verdict !== 'unchecked' ? [] : T.redFlags(`${tip.title} ${tip.text || ''}`);
    const url = T.safeUrl(tip.url);
    const ref = tip.ref && T.safeUrl(tip.ref.url) ? tip.ref : null;
    const row = (label, v) => (v ? `<div class="tip-row"><strong>${label}</strong><p>${esc(v)}</p></div>` : '');
    App().openModal(`
      <div class="stack-md">
        <div class="tip-detail-head">
          ${thumb(tip.cat)}
          <div style="flex:1; min-width:0;">
            <div class="row-between" style="align-items:flex-start;">${badge(tip.verdict)}<button type="button" class="btn-icon" data-close-modal="1" aria-label="Đóng">✕</button></div>
            <h2 class="section-title tip-detail-title">${esc(tip.title)}</h2>
          </div>
        </div>
        ${flags.length ? `<div class="tip-alert ${flags.some((f) => f.level === 'stop') ? 'stop' : ''}">${flags.map((f) => `<div>${esc(f.msg)}</div>`).join('')}</div>` : ''}
        ${row('Vì sao', tip.why)}${row(tip.verdict === 'avoid' ? 'Nên làm gì' : 'Cách làm', tip.how)}${row('Thận trọng', tip.caution)}
        ${!tip.why && tip.text && tip.text !== tip.title ? row('Nội dung đã dán', tip.text) : ''}
        ${ref || url ? `<div class="stack-xs tip-links">
          ${ref ? `<a href="${esc(T.safeUrl(ref.url))}" target="_blank" rel="noopener noreferrer">${esc(ref.name)} ↗</a>` : ''}
          ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Xem lại bài gốc trên ${esc(tip.source || 'web')} ↗</a>` : ''}
        </div>` : ''}
        ${tip.by === 'gemini' ? '<div class="tiny">Kết quả do Gemini trả lời, có thể sai. Mở nguồn để xem lại trước khi tin.</div>' : ''}
        <div class="tip-actions">${actions(tip, isLib)}</div>
        ${isLib ? '' : `<div class="row-wrap">${!tip.lib && tip.verdict !== 'unchecked' ? `<button class="btn btn-outline btn-sm" data-act="check" data-id="${esc(tip.id)}">Kiểm chứng lại</button>` : ''}<button class="btn btn-danger-soft btn-sm" data-act="del">Xóa khỏi sổ</button></div>`}
      </div>
    `, (sheet) => {
      let sure = false;
      sheet.addEventListener('click', (e) => {
        const b = e.target.closest('[data-act]');
        if (!b) return;
        const act = b.dataset.act;
        if (act === 'check') { openCheck(b.dataset.id); return; }
        if (act === 'del') {
          if (!sure) { sure = true; b.textContent = 'Bấm lần nữa để xóa'; return; }
          T.remove(tip.id);
          done('Đã xóa khỏi sổ');
          return;
        }
        if (act === 'stop') { T.finish(b.dataset.id, false); done('Đã dừng thử'); return; }
        let id = tip.id;
        if (isLib) {
          const res = T.addFromLibrary(tip.id);
          if (res.error) { App().toast(res.error, true); return; }
          id = res.tip.id;
        }
        if (act === 'save') { done('Đã lưu vào sổ mẹo'); return; }
        const res = T.startTrial(id);
        if (res.error) { App().toast(res.error, true); return; }
        done('Bắt đầu thử! Đánh dấu mỗi ngày ở Trang chủ');
      });
    });
  }

  function done(msg) {
    App().closeModal();
    App().render();
    App().toast(msg);
  }

  function openDetail(id) {
    const tip = T.find(id);
    if (tip) showDetail(tip, false);
  }
  function openLib(id) {
    const tip = T.libItem(id);
    if (tip) showDetail(tip, true);
  }

  // ---- Kiểm chứng bằng Gemini: sao chép câu hỏi → mở Gemini → dán câu trả lời ----
  function openCheck(id) {
    const tip = T.find(id);
    if (!tip) return;
    App().openModal(`
      <form class="stack-md" id="check-form">
        <div class="row-between">
          <h2 class="section-title" style="font-size:19px;">Kiểm chứng với Gemini</h2>
          <button type="button" class="btn-icon" data-close-modal="1" aria-label="Đóng">✕</button>
        </div>
        <ol class="tip-steps">
          <li><span>Sao chép câu hỏi Aura viết sẵn</span><button type="button" class="btn btn-primary btn-sm" id="check-copy">Sao chép</button></li>
          <li><span>Dán vào Gemini và gửi. Có ảnh chụp màn hình thì gửi kèm</span><a class="btn btn-outline btn-sm" href="https://gemini.google.com/app" target="_blank" rel="noopener noreferrer">Mở Gemini ↗</a></li>
          <li><span>Sao chép câu trả lời, quay lại đây</span><button type="button" class="btn btn-outline btn-sm" id="check-paste">Dán</button></li>
        </ol>
        <textarea class="textarea" id="check-answer" rows="6" aria-label="Câu trả lời của Gemini" placeholder="KẾT LUẬN: …"></textarea>
        <button class="btn btn-primary" type="submit" style="width:100%;">Lưu kết quả</button>
      </form>
    `, (sheet) => {
      const answer = sheet.querySelector('#check-answer');
      sheet.querySelector('#check-copy').addEventListener('click', () => App().copyText(T.geminiPrompt(tip), 'Đã sao chép, mở Gemini rồi dán vào'));
      sheet.querySelector('#check-paste').addEventListener('click', () => pasteInto(answer));
      sheet.querySelector('#check-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const parsed = T.parseAnswer(answer.value);
        if (!parsed) { App().toast('Chưa đọc được. Dán cả câu trả lời, bắt đầu từ dòng KẾT LUẬN', true); return; }
        if (!T.applyAnswer(id, parsed)) return;
        App().render();
        openDetail(id);
      });
    });
  }

  function onClick(e, rerender) {
    const hit = (name) => { const el = e.target.closest(`[data-tip-${name}]`); return el ? el.getAttribute(`data-tip-${name}`) : null; };
    let v;
    if (hit('add')) openAdd();
    else if ((v = hit('tab'))) { tab = v; filter = 'all'; query = ''; rerender(); }
    else if ((v = hit('filter'))) { filter = v; query = ''; rerender(); }
    else if ((v = hit('tick'))) { T.toggleToday(v); rerender(); }
    else if ((v = hit('keep')) || (v = hit('drop'))) {
      const keep = !!hit('keep');
      const res = T.finish(v, keep);
      rerender();
      App().toast(res.error || (keep ? 'Đã thêm vào Thói quen hằng ngày' : 'Không sao, đã thử là biết. Mẹo vẫn nằm trong sổ'), !!res.error);
    } else if ((v = hit('open'))) openDetail(v);
    else if ((v = hit('lib'))) openLib(v);
  }

  // Gắn vào phần tử con được vẽ lại mỗi lần, nên không bị gắn trùng
  function bindTo(el, rerender) {
    if (el) el.addEventListener('click', (e) => onClick(e, rerender));
  }
  // Lọc ngay trên màn hình để ô tìm không mất con trỏ. Đang tìm thì tìm trong mọi nhóm.
  function applyFilter(root) {
    const words = T.fold(query).split(/\s+/).filter(Boolean);
    const cards = [...root.querySelectorAll('.tip-card')];
    cards.forEach((el) => {
      const { cat, verdict, search } = el.dataset;
      el.hidden = words.length ? !words.every((w) => search.includes(w))
        : filter === 'avoid' ? verdict !== 'avoid' : verdict === 'avoid' || (filter !== 'all' && cat !== filter);
    });
    const none = root.querySelector('#tip-none');
    if (none) none.hidden = cards.some((el) => !el.hidden);
  }
  function bind(root, rerender) {
    bindTo(root.firstElementChild, rerender);
    const box = root.querySelector('#tip-search');
    if (box) box.addEventListener('input', () => { query = box.value; applyFilter(root); });
    applyFilter(root);
  }
  const bindHome = (root, rerender) => bindTo(root.querySelector('#home-tips'), rerender);

  return { render, bind, homeCard, bindHome, openAdd };
})();
