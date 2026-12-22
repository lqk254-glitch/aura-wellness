/* =========================================================
   Cân nặng (views/weight.js)
   Nhập cân nhanh, đường xu hướng (trung bình 7 ngày),
   khoảng cách tới mục tiêu & ngày dự kiến đạt được.
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.Weight = (function () {
  const esc = window.Aura.esc;
  const DAY = 86400000;
  let range = 30;
  let onResize = null;

  const RANGES = [{ v: 30, label: '30 ngày' }, { v: 90, label: '90 ngày' }, { v: 0, label: 'Tất cả' }];
  const kgText = (v) => v.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  function dayNum(key) {
    const [y, m, d] = key.split('-').map(Number);
    return Math.round(Date.UTC(y, m - 1, d) / DAY);
  }

  function shortDate(num, withYear) {
    return new Date(num * DAY).toLocaleDateString('vi-VN', {
      day: 'numeric', month: 'numeric', ...(withYear ? { year: 'numeric' } : {}), timeZone: 'UTC'
    });
  }

  // Thêm trend = trung bình các lần cân trong 7 ngày tính tới ngày đó
  function withTrend(series) {
    const pts = series.map((s) => ({ x: dayNum(s.date), kg: s.kg }));
    return pts.map((p) => {
      const win = pts.filter((q) => q.x <= p.x && q.x > p.x - 7);
      return { ...p, trend: win.reduce((a, q) => a + q.kg, 0) / win.length };
    });
  }

  // Dự báo từ độ dốc 28 ngày gần nhất. Chỉ đưa ra khi có ≥ 4 lần cân trải trên ≥ 10 ngày.
  function forecast(points, target, today) {
    if (!points.length) return { status: 'empty' };
    const now = points[points.length - 1].trend;
    const remaining = now - target;
    if (Math.abs(remaining) < 0.05) return { status: 'reached', remaining: 0 };
    const recent = points.filter((p) => p.x > today - 28);
    if (recent.length < 4 || recent[recent.length - 1].x - recent[0].x < 10) return { status: 'need-data', remaining };
    const mx = recent.reduce((a, p) => a + p.x, 0) / recent.length;
    const my = recent.reduce((a, p) => a + p.kg, 0) / recent.length;
    const slope = recent.reduce((a, p) => a + (p.x - mx) * (p.kg - my), 0) /
      recent.reduce((a, p) => a + (p.x - mx) ** 2, 0);
    const perWeek = slope * 7;
    const days = -remaining / slope;
    if (Math.abs(perWeek) < 0.05 || days <= 0 || days > 730) return { status: 'off-track', remaining, perWeek };
    return { status: 'on-track', remaining, perWeek, eta: today + Math.ceil(days), fast: Math.abs(perWeek) > now * 0.01 };
  }

  function forecastText(f) {
    if (f.status === 'empty') return 'Nhập lần cân đầu tiên để bắt đầu đường xu hướng.';
    if (f.status === 'reached') return 'Bạn đang ở đúng mức mục tiêu. Tuyệt vời!';
    if (f.status === 'need-data') return 'Cần ít nhất 4 lần cân trải trên 10 ngày để dự báo.';
    const pace = `${f.perWeek > 0 ? '+' : '−'}${Math.abs(f.perWeek).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}kg/tuần`;
    if (f.status === 'off-track') return `Nhịp hiện tại ${pace}, chưa đủ rõ hướng tới mục tiêu để dự báo ngày đạt.`;
    return `Nhịp hiện tại ${pace}. Dự kiến đạt mục tiêu khoảng ${shortDate(f.eta, true)}.${f.fast ? ' Tốc độ này khá nhanh — nhớ ăn đủ đạm và nghỉ ngơi.' : ''}`;
  }

  function data() {
    const S = window.Aura.Storage;
    const all = withTrend(S.getWeightSeries());
    const today = dayNum(S.getTodayKey());
    return { all, today, shown: range ? all.filter((p) => p.x > today - range) : all };
  }

  function render() {
    const S = window.Aura.Storage;
    const p = S.get('profile');
    const { all, today, shown } = data();
    const f = forecast(all, p.targetWeightKg, today);
    const todayKg = S.getDayLog().weight;

    return `
      <section class="card stack-md" id="weight-card">
        <div class="row-between" style="flex-wrap:wrap;">
          <div>
            <h2 class="section-title" style="font-size:17.5px;">Cân nặng</h2>
            <div class="tiny" style="margin-top:2px;">${f.remaining ? `Còn ${kgText(Math.abs(f.remaining))}kg tới mục tiêu ${kgText(p.targetWeightKg)}kg` : `Mục tiêu ${kgText(p.targetWeightKg)}kg`}</div>
          </div>
          <div class="row-wrap" role="group" aria-label="Khoảng thời gian">
            ${RANGES.map((r) => `<button class="chip ${range === r.v ? 'selected' : ''}" data-weight-range="${r.v}">${r.label}</button>`).join('')}
          </div>
        </div>

        ${shown.length ? `
          <div class="weight-legend tiny">
            <span><i class="wl-line"></i>Trung bình 7 ngày</span>
            <span><i class="wl-dot"></i>Lần cân</span>
          </div>
          <div class="weight-chart" id="weight-chart" tabindex="0" role="img"
            aria-label="Biểu đồ cân nặng, ${shown.length} lần cân, trung bình gần nhất ${kgText(shown[shown.length - 1].trend)}kg. Dùng phím mũi tên trái phải để xem từng ngày."></div>
          <div class="tiny weight-readout" id="weight-readout" aria-live="polite">Chạm vào biểu đồ để xem từng lần cân.</div>
        ` : `<div class="card-soft tiny">${all.length ? 'Không có lần cân nào trong khoảng này.' : 'Chưa có lần cân nào.'}</div>`}

        <div class="card-soft" style="font-size:13.5px;">${forecastText(f)}</div>

        <form id="weight-form" class="row">
          <input class="input" type="number" inputmode="decimal" step="0.1" min="40" max="300" name="kg" required
            aria-label="Cân nặng hôm nay (kg)" placeholder="Cân hôm nay (kg)" value="${todayKg || ''}">
          <button class="btn btn-primary" type="submit" style="flex-shrink:0;">${todayKg ? 'Cập nhật' : 'Lưu cân'}</button>
        </form>

        ${shown.length ? `
          <details class="tiny">
            <summary>Xem dạng bảng</summary>
            <table class="weight-table">
              <thead><tr><th>Ngày</th><th>Cân (kg)</th><th>TB 7 ngày</th></tr></thead>
              <tbody>${shown.slice().reverse().map((q) => `<tr><td>${shortDate(q.x, true)}</td><td>${kgText(q.kg)}</td><td>${kgText(q.trend)}</td></tr>`).join('')}</tbody>
            </table>
          </details>
        ` : ''}
      </section>
    `;
  }

  // Bước chia trục tung tròn số, tối đa khoảng 5 vạch
  function niceStep(span) {
    return [0.5, 1, 2, 5, 10, 20, 50].find((s) => span / s <= 5) || 100;
  }

  function draw(root) {
    const box = root.querySelector('#weight-chart');
    if (!box) return;
    const target = window.Aura.Storage.get('profile').targetWeightKg;
    const { shown: pts, today } = data();
    if (!pts.length) return;

    const W = Math.max(260, box.clientWidth);
    const H = 220;
    const M = { l: 36, r: 46, t: 14, b: 26 };
    const x0 = range ? Math.min(pts[0].x, today - range + 1) : pts[0].x;
    const x1 = Math.max(today, x0 + 1);

    // 30 ngày: phóng sát dữ liệu để thấy thay đổi nhỏ; khoảng dài hơn: luôn kèm vạch mục tiêu
    const own = pts.flatMap((p) => [p.kg, p.trend]);
    const near = Math.min(...own.map((v) => Math.abs(v - target))) <= 2;
    const showTarget = range !== 30 || near;
    const vals = showTarget ? own.concat(target) : own;
    const step = niceStep(Math.max(...vals) - Math.min(...vals) || 1);
    const lo = Math.floor((Math.min(...vals) - step * 0.3) / step) * step;
    const hi = Math.ceil((Math.max(...vals) + step * 0.1) / step) * step;
    const X = (v) => M.l + ((v - x0) / (x1 - x0)) * (W - M.l - M.r);
    const Y = (v) => M.t + ((hi - v) / (hi - lo)) * (H - M.t - M.b);

    const ticks = [];
    for (let v = lo; v <= hi + 1e-6; v += step) ticks.push(v);
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.trend).toFixed(1)}`).join('');
    const last = pts[pts.length - 1];

    box.innerHTML = `
      <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
        ${ticks.map((v) => `
          <line x1="${M.l}" x2="${W - M.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--border)" stroke-width="1"/>
          <text x="${M.l - 8}" y="${Y(v) + 4}" text-anchor="end">${v.toLocaleString('vi-VN')}</text>`).join('')}
        <text x="${M.l}" y="${H - 6}">${shortDate(x0)}</text>
        <text x="${W - M.r}" y="${H - 6}" text-anchor="end">Hôm nay</text>
        ${showTarget ? `<line x1="${M.l}" x2="${W - M.r}" y1="${Y(target)}" y2="${Y(target)}" stroke="var(--text-secondary)" stroke-width="1.5" stroke-dasharray="6 4"/>
        <text x="${M.l + 6}" y="${Y(target) - 7}" class="strong">Mục tiêu ${esc(kgText(target))}</text>` : ''}
        <line id="w-cross" y1="${M.t}" y2="${H - M.b}" stroke="var(--border-strong)" stroke-width="1" visibility="hidden"/>
        ${pts.map((p) => `<circle cx="${X(p.x)}" cy="${Y(p.kg)}" r="${pts.length > 60 ? 2 : 3}" fill="var(--text-muted)" opacity="0.6"/>`).join('')}
        <path d="${line}" fill="none" stroke="var(--sage)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle id="w-mark" cx="${X(last.x)}" cy="${Y(last.trend)}" r="5" fill="var(--sage)" stroke="var(--surface-solid)" stroke-width="2"/>
        <text x="${X(last.x) + 10}" y="${Y(last.trend) + 4}" class="strong">${kgText(last.trend)}</text>
      </svg>`;

    const cross = box.querySelector('#w-cross');
    const mark = box.querySelector('#w-mark');
    const readout = root.querySelector('#weight-readout');
    let active = pts.length - 1;

    function select(i) {
      active = Math.max(0, Math.min(pts.length - 1, i));
      const p = pts[active];
      cross.setAttribute('x1', X(p.x));
      cross.setAttribute('x2', X(p.x));
      cross.setAttribute('visibility', 'visible');
      mark.setAttribute('cx', X(p.x));
      mark.setAttribute('cy', Y(p.trend));
      readout.textContent = `${shortDate(p.x, true)}: cân ${kgText(p.kg)}kg · trung bình 7 ngày ${kgText(p.trend)}kg`;
    }

    const pick = (e) => {
      const px = e.clientX - box.getBoundingClientRect().left;
      let best = 0;
      pts.forEach((p, i) => { if (Math.abs(X(p.x) - px) < Math.abs(X(pts[best].x) - px)) best = i; });
      select(best);
    };
    box.onpointerdown = pick;
    box.onpointermove = pick;
    box.onkeydown = (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      select(active + (e.key === 'ArrowLeft' ? -1 : 1));
    };
  }

  function bind(root, rerender) {
    draw(root);
    if (onResize) window.removeEventListener('resize', onResize);
    onResize = () => draw(root);
    window.addEventListener('resize', onResize);

    root.querySelectorAll('[data-weight-range]').forEach((b) => {
      b.addEventListener('click', () => {
        range = Number(b.dataset.weightRange);
        rerender();
      });
    });

    root.querySelector('#weight-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const kg = Math.round(parseFloat(e.target.elements.kg.value) * 10) / 10;
      if (!(kg >= 40 && kg <= 300)) return;
      window.Aura.Storage.updateDayLog({ weight: kg });
      window.Aura.App.toast(`Đã lưu ${kgText(kg)}kg hôm nay`);
      rerender();
    });
  }

  return { render, bind, withTrend, forecast, dayNum };
})();
