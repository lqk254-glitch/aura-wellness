/* =========================================================
   Lịch sử tập & Tăng tiến (views/history.js)
   Tổng kết buổi tập, kỷ lục cá nhân theo bài và gợi ý mức tạ /
   số lần cho buổi tới, tính từ workoutLogs.
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.History = (function () {
  const esc = window.Aura.esc;
  const PAGE = 10;
  let visible = PAGE;

  const findEx = (id) => window.Aura.Data.EXERCISES.find((e) => e.id === id);
  const usesKg = (ex) => ex.equipment === 'Tạ đơn';
  const usesReps = (ex) => /lần/.test(ex.sets);
  const num = (v) => Number(v).toLocaleString('vi-VN', { maximumFractionDigits: 1 });

  // "3 hiệp × 10–12 lần" → { sets: 3, low: 10, high: 12 }
  function repTarget(ex) {
    const s = ex.sets.match(/(\d+)\s*(?:hiệp|vòng)/);
    const r = ex.sets.match(/×\s*(\d+)(?:\s*[–-]\s*(\d+))?\s*lần/);
    if (!r) return null;
    return { sets: s ? Number(s[1]) : 1, low: Number(r[1]), high: Number(r[2] || r[1]) };
  }

  function setText(ex, s) {
    const parts = [];
    if (ex && usesKg(ex) && s.kg) parts.push(`${num(s.kg)}kg`);
    if (ex && usesReps(ex) && s.reps) parts.push(`${s.reps} lần`);
    return parts.join(' × ') || '✓';
  }

  // Tổng số hiệp & khối lượng (kg × số lần) của một buổi
  function sessionTotals(log) {
    const sets = log.exercises.flatMap((e) => e.sets);
    return {
      sets: sets.length,
      volume: sets.reduce((a, s) => a + (s.kg || 0) * (s.reps || 0), 0)
    };
  }

  // Hiệp tốt nhất: bài có tạ xét kg rồi tới số lần; bài không tạ xét số lần
  function beats(ex, a, b) {
    if (!b) return true;
    if (usesKg(ex)) return a.kg > b.kg || (a.kg === b.kg && (a.reps || 0) > (b.reps || 0));
    return a.reps > b.reps;
  }

  function bestSet(ex, sets) {
    return sets
      .filter((s) => (usesKg(ex) ? s.kg > 0 : usesReps(ex) && s.reps > 0))
      .reduce((best, s) => (beats(ex, s, best) ? s : best), null);
  }

  // Đi từ cũ tới mới: records = kỷ lục hiện tại, broken[i] = các bài lập kỷ lục mới ở buổi i.
  // Lần đầu tập một bài là mốc khởi điểm, chưa tính là phá kỷ lục.
  function analyze(logs) {
    const records = {};
    const broken = logs.map((log) => {
      const ids = [];
      log.exercises.forEach((e) => {
        const ex = findEx(e.id);
        if (!ex) return;
        const best = bestSet(ex, e.sets);
        const old = records[e.id];
        if (!best || !beats(ex, best, old)) return;
        if (old) ids.push(e.id);
        records[e.id] = { kg: best.kg, reps: best.reps, date: log.date };
      });
      return ids;
    });
    return { records, broken };
  }

  // Tăng tiến kép: đủ số lần ở mọi hiệp rồi mới tăng tạ. Buổi "hiệp nhẹ" không dùng để xét.
  function suggest(ex, logs) {
    const t = repTarget(ex);
    if (!t) return null;
    let last = null;
    for (let i = logs.length - 1; i >= 0 && !last; i--) {
      if (logs[i].light) continue;
      const e = logs[i].exercises.find((x) => x.id === ex.id);
      if (e && e.sets.length) last = e.sets;
    }
    if (!last) return null;
    const goal = `${t.sets} hiệp × ${t.high} lần`;
    const reachedReps = last.length >= t.sets && last.every((s) => s.reps >= t.high);

    if (usesKg(ex)) {
      const kgs = last.map((s) => s.kg || 0);
      const low = Math.min(...kgs);
      const top = Math.max(...kgs);
      if (!top) return { type: 'record', text: 'Ghi mức tạ ở buổi tới để Aura gợi ý tăng tiến.' };
      if (!reachedReps) return { type: 'hold', kg: top, text: `Giữ ${num(top)}kg, nhắm đủ ${goal}.` };
      if (low < top) return { type: 'level', kg: top, text: `Đủ số lần rồi — thử ${num(top)}kg cho cả ${t.sets} hiệp.` };
      const step = top < 10 ? 1 : 2;
      return {
        type: 'up',
        kg: top + step,
        text: `Đủ ${goal} — buổi tới thử ${num(top + step)}kg (+${step}kg)${t.low < t.high ? `, bắt đầu từ ${t.low} lần` : ''}. Tạ chưa có mức này thì thêm 1–2 lần mỗi hiệp.`
      };
    }

    const min = Math.min(...last.map((s) => s.reps || 0));
    if (!reachedReps) return { type: 'hold', text: `Tiếp tục nhắm đủ ${goal}.` };
    return {
      type: 'up',
      reps: min + 1,
      text: `Đủ ${goal} — buổi tới thử ${min + 1}–${min + 2} lần mỗi hiệp${ex.equipment === 'Dây kháng lực' ? ' hoặc dây nặng hơn' : ex.equipment === 'Xà đơn' ? ' hoặc dây trợ lực nhẹ hơn' : ''}.`
    };
  }

  const suggestText = (ex) => {
    const s = suggest(ex, window.Aura.Storage.get('workoutLogs'));
    return s ? s.text : '';
  };

  const ICON_PR = '<svg viewBox="0 0 24 24" class="pr-icon" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0V4z"/><path d="M8 5H5v1.5A3 3 0 0 0 8 9.5M16 5h3v1.5a3 3 0 0 1-3 3M12 13v4M8.5 20h7M10 17h4"/></svg>';

  function dateText(key) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('vi-VN', { weekday: 'short', day: 'numeric', month: 'numeric', year: 'numeric' });
  }

  function render() {
    const S = window.Aura.Storage;
    // sort ổn định: nhiều buổi trong một ngày vẫn đúng thứ tự đã lưu
    const logs = S.get('workoutLogs').slice().sort((a, b) => a.date.localeCompare(b.date));
    if (!logs.length) {
      return `
        <section class="card stack-sm">
          <h2 class="section-title">Lịch sử buổi tập</h2>
          <p class="muted" style="margin:0;">Chưa có buổi tập nào. Vào Lịch tuần, chạm “Tập ngay” và ghi mức tạ từng hiệp — kỷ lục cùng gợi ý tăng tiến sẽ hiện ở đây.</p>
        </section>`;
    }

    const { records, broken } = analyze(logs);
    const feeling = S.getDayLog().feeling;
    const easyDay = feeling === 'tired' || feeling === 'sore';
    const recordIds = Object.keys(records).sort((a, b) => records[b].date.localeCompare(records[a].date));
    const shown = logs.map((log, i) => ({ log, prs: broken[i] })).reverse();

    return `
      <div class="stack-md">
        ${recordIds.length ? `
          <section class="card stack-sm">
            <h2 class="section-title">Kỷ lục & buổi tới</h2>
            ${easyDay ? '<div class="card-soft tiny">Hôm nay bạn đang mệt hoặc đau mỏi — cứ giữ mức cũ, để dành gợi ý tăng cho buổi sau.</div>' : ''}
            <div class="grid-2 grid-stack">
              ${recordIds.map((id) => {
                const ex = findEx(id);
                const next = suggest(ex, logs);
                return `
                  <div class="card-soft stack-xs">
                    <div style="font-weight:650; font-size:14px;">${ex.name}</div>
                    <div class="row-wrap"><span class="badge badge-warm pr-badge">${ICON_PR}${setText(ex, records[id])}</span><span class="tiny">${dateText(records[id].date)}</span></div>
                    ${next ? `<div class="tiny" style="color:var(--text-secondary);">${next.text}</div>` : ''}
                  </div>`;
              }).join('')}
            </div>
          </section>` : ''}

        <section class="card stack-sm">
          <div class="row-between">
            <h2 class="section-title">Các buổi gần đây</h2>
            <span class="tiny">${logs.length} buổi</span>
          </div>
          ${shown.slice(0, visible).map(({ log, prs }) => {
            const t = sessionTotals(log);
            return `
              <details class="card-soft history-item">
                <summary>
                  <span class="history-head">
                    <strong>${esc(log.title || 'Buổi tập')}</strong>
                    ${prs.length ? `<span class="badge badge-warm pr-badge">${ICON_PR}${prs.length > 1 ? `${prs.length} kỷ lục` : 'Kỷ lục'}</span>` : ''}
                  </span>
                  <span class="tiny">${dateText(log.date)} · ${num(log.minutes || 0)} phút · ${t.sets} hiệp${t.volume ? ` · ${num(t.volume)}kg tổng` : ''}</span>
                </summary>
                <div class="stack-xs" style="padding-top:10px;">
                  ${log.exercises.map((e) => {
                    const ex = findEx(e.id);
                    return `
                      <div>
                        <div style="font-size:13.5px; font-weight:600;">${ex ? ex.name : esc(e.id)}${prs.includes(e.id) ? ' · <span class="tiny">kỷ lục mới</span>' : ''}</div>
                        <div class="tiny">${e.sets.map((s) => setText(ex, s)).join(' · ')}</div>
                      </div>`;
                  }).join('')}
                </div>
              </details>`;
          }).join('')}
          ${shown.length > visible ? '<button class="btn btn-soft btn-sm" id="btn-history-more" style="align-self:center;">Xem thêm</button>' : ''}
          <div class="tiny">Tổng kg = mức tạ × số lần, cộng mọi hiệp.</div>
        </section>
      </div>`;
  }

  function bind(root, rerender) {
    const more = root.querySelector('#btn-history-more');
    if (more) {
      more.addEventListener('click', () => {
        visible += PAGE;
        rerender();
      });
    }
  }

  return { render, bind, repTarget, sessionTotals, analyze, suggest, suggestText };
})();
