/* =========================================================
   GIAI ĐOẠN 6 & 8.5 — TIẾN ĐỘ & PHÂN TÍCH (views/progress.js)
   Biểu đồ 7 ngày, So sánh tuần trước, Báo cáo tuần tự sinh,
   Nhận xét huấn luyện thông minh & Lịch sử theo ngày.
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.Progress = (function () {
  const esc = window.Aura.esc;
  let chartMetric = 'water';
  let selectedDate = null;
  let aiCoachInsight = '';

  const VI_DAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

  function asciiBar(ratio, len = 10) {
    const filled = Math.max(0, Math.min(len, Math.round(ratio * len)));
    return '█'.repeat(filled) + '░'.repeat(len - filled);
  }

  function getDayRange(startOffset, count) {
    const S = window.Aura.Storage;
    const days = [];
    for (let i = startOffset; i > startOffset - count; i--) {
      const key = S.isoDate(-i);
      const d = new Date();
      d.setDate(d.getDate() - i);
      const label = VI_DAYS[d.getDay()];
      days.push({ key, label, log: S.getDayLog(key) });
    }
    return days;
  }

  function getLast7Days() {
    return getDayRange(6, 7);
  }

  // Trung bình chỉ tính trên những ngày có ghi nhận chỉ số đó; null = chưa có dữ liệu
  function average(days, field) {
    const vals = days.map((d) => d.log[field] || 0).filter((v) => v > 0);
    return vals.length ? vals.reduce((a, v) => a + v, 0) / vals.length : null;
  }

  function summarizeRange(days) {
    const logged = days.filter((d) => window.Aura.Storage.isLogged(d.log));
    const steps = average(logged, 'steps');
    return {
      loggedDays: logged.length,
      avgWater: average(logged, 'water'),
      avgSteps: steps === null ? null : Math.round(steps),
      avgSleep: average(logged, 'sleep'),
      avgMood: average(logged, 'mood'),
      workoutsDone: logged.filter((d) => d.log.workoutDone).length,
      totalActivity: logged.reduce((a, d) => a + (d.log.activity || 0), 0)
    };
  }

  function buildSmartCoachNarrative(cur, prev, profile, weightDelta) {
    if (!cur.loggedDays) return 'Chưa có dữ liệu tuần này. Ghi nước, giấc ngủ hoặc một buổi tập để Aura bắt đầu phân tích nhé.';
    const wins = [];
    const focus = [];
    const hasPrev = prev.loggedDays > 0;

    if (cur.workoutsDone > 0 && cur.workoutsDone >= prev.workoutsDone) wins.push(`Hoàn thành ${cur.workoutsDone} buổi tập${hasPrev ? ` (tuần trước ${prev.workoutsDone})` : ''}.`);
    else if (cur.workoutsDone < prev.workoutsDone) focus.push(`Cố gắng thêm 1 buổi tập tạ tại nhà hoặc đi bộ nhanh tuần tới (giảm từ ${prev.workoutsDone} xuống ${cur.workoutsDone} buổi).`);
    else focus.push('Bắt đầu lại nhẹ nhàng với 1 buổi tập ngắn 20 phút tại nhà.');

    if (cur.avgSteps !== null) {
      if (prev.avgSteps !== null && cur.avgSteps > prev.avgSteps) wins.push(`Số bước trung bình tăng +${(cur.avgSteps - prev.avgSteps).toLocaleString('vi-VN')} lên ${cur.avgSteps.toLocaleString('vi-VN')} bước/ngày.`);
      if (cur.avgSteps < profile.stepsTarget) focus.push(`Đi bộ thêm 10 phút sau bữa trưa để chạm mốc ${profile.stepsTarget.toLocaleString('vi-VN')} bước/ngày.`);
    }

    if (cur.avgWater !== null) {
      if (prev.avgWater !== null && cur.avgWater > prev.avgWater) wins.push(`Lượng nước uống cải thiện lên ${cur.avgWater.toFixed(2)}L/ngày.`);
      if (cur.avgWater < profile.waterTargetL * 0.85) focus.push(`Để sẵn bình nước 750ml trên bàn làm việc để bù thêm ${(profile.waterTargetL - cur.avgWater).toFixed(1)}L mỗi ngày.`);
    }

    if (cur.avgSleep !== null) {
      if (cur.avgSleep < profile.sleepTargetH - 0.3) focus.push(`Giấc ngủ trung bình ${cur.avgSleep.toFixed(1)} giờ — tắt màn hình sớm hơn 30 phút sẽ giúp phục hồi tốt hơn.`);
      else wins.push(`Giấc ngủ đạt mức phục hồi tốt ${cur.avgSleep.toFixed(1)} giờ/đêm.`);
    }

    const kgToGoal = Math.max(0, (profile.weightKg - profile.targetWeightKg)).toFixed(1);
    const weightLine = weightDelta === null
      ? 'Chưa đủ hai lần cân để so sánh — cân 2–3 lần mỗi tuần vào buổi sáng nhé.'
      : weightDelta < 0
        ? `Đúng hướng (${weightDelta}kg so với 7 ngày trước).`
        : weightDelta === 0
          ? 'Giữ nguyên so với 7 ngày trước.'
          : `Tăng ${weightDelta}kg so với 7 ngày trước — có thể do nước, hãy xem xu hướng nhiều tuần.`;

    return [
      `🏆 Điểm sáng tuần này:\n${wins.map((w) => '• ' + w).join('\n') || '• Việc ghi nhận đều đặn mỗi ngày đã là nền tảng rất tốt rồi!'}`,
      `\n🎯 Trọng tâm tuần tới (còn ${kgToGoal}kg tới mục tiêu ${profile.targetWeightKg}kg):\n${focus.map((f) => '• ' + f).join('\n') || '• Tiếp tục tăng dần mức tạ nhẹ cho bài Squat tạ đơn & kéo xà trợ lực!'}`,
      `\n⚖️ Xu hướng cân nặng: ${weightLine}`
    ].join('\n');
  }

  function render() {
    const S = window.Aura.Storage;
    const profile = S.get('profile');
    const logs = S.get('dailyLogs');
    const streak = S.getHabitStreak();
    const days7 = getLast7Days();
    const prev7 = getDayRange(13, 7);
    if (!selectedDate) selectedDate = S.getTodayKey();

    const metricMeta = {
      water:    { label: 'Lượng nước uống 7 ngày (Lít)', short: 'Nước', max: Math.max(3.2, profile.waterTargetL), fill: 'linear-gradient(90deg, #6EA183 0%, #6EB4D4 100%)', fmt: (v) => v.toFixed(1) + 'L' },
      steps:    { label: 'Số bước chân 7 ngày', short: 'Bước chân', max: Math.max(10000, profile.stepsTarget), fill: 'linear-gradient(90deg, #5B8A6E 0%, #86BA98 100%)', fmt: (v) => (v >= 1000 ? (v / 1000).toFixed(1) + 'k' : String(v)) },
      sleep:    { label: 'Giấc ngủ 7 ngày (Giờ)', short: 'Giấc ngủ', max: 9.5, fill: 'linear-gradient(90deg, #7570A8 0%, #A4A0D6 100%)', fmt: (v) => v.toFixed(1) + 'g' },
      activity: { label: 'Thời gian vận động 7 ngày (Phút)', short: 'Vận động', max: 60, fill: 'linear-gradient(90deg, #C87E52 0%, #E2A97E 100%)', fmt: (v) => v + 'p' },
      mood:     { label: 'Điểm tâm trạng 7 ngày (1–10)', short: 'Tâm trạng', max: 10, fill: 'linear-gradient(90deg, #5B8A6E 0%, #9EC4AA 100%)', fmt: (v) => v + '/10' }
    };
    const m = metricMeta[chartMetric];

    const curSum = summarizeRange(days7);
    const prevSum = summarizeRange(prev7);
    const { avgWater, avgSteps, avgSleep, avgMood, workoutsDone, totalActivity } = curSum;

    // Cân nặng: lần cân mới nhất so với lần cân gần nhất từ 7 ngày trước trở về trước
    const weights = S.getWeightSeries();
    const endWeight = weights.length ? weights[weights.length - 1].kg : profile.weightKg;
    const weekAgo = S.isoDate(-7);
    const base = weights.filter((w) => w.date <= weekAgo).pop();
    const latest = weights[weights.length - 1];
    const weightDelta = base && latest.date > weekAgo ? Number((endWeight - base.kg).toFixed(1)) : null;
    const signedKg = weightDelta === null ? '' : `${weightDelta > 0 ? '+' : ''}${weightDelta}kg`;
    const sampleCount = Object.values(logs).filter((l) => l && l.sample).length;
    const show = (v, digits, unit = '') => (v === null ? '—' : v.toFixed(digits) + unit);
    const vsPrev = (a, b, digits) => (a === null || b === null ? null : Number((a - b).toFixed(digits)));
    const smartCoaching = aiCoachInsight || buildSmartCoachNarrative(curSum, prevSum, profile, weightDelta);

    const deltaBadge = (diff, unit = '') => {
      if (diff === null) return '<span class="badge badge-muted" style="font-size:11px; padding:2px 7px;">Chưa đủ để so sánh</span>';
      const sign = diff > 0 ? '+' : '';
      const cls = diff >= 0 ? 'badge' : 'badge badge-warm';
      return `<span class="${cls}" style="font-size:11px; padding:2px 7px;">${sign}${diff}${unit} so với tuần trước</span>`;
    };

    const reportText = [
      `BÁO CÁO TUẦN AURA — ${profile.name || 'Khanh'} (${days7[0].key} → ${days7[6].key}) · ${curSum.loggedDays}/7 ngày có ghi nhận`,
      `──────────────────────────────────────────────`,
      `Buổi tập   ${asciiBar(workoutsDone / 5)}  ${workoutsDone}/5 buổi mục tiêu`,
      `Nước uống  ${asciiBar(avgWater / profile.waterTargetL)}  ${show(avgWater, 2, 'L')} / ${profile.waterTargetL}L TB`,
      `Bước chân  ${asciiBar(avgSteps / profile.stepsTarget)}  ${avgSteps === null ? '—' : avgSteps.toLocaleString('vi-VN')} / ${profile.stepsTarget.toLocaleString('vi-VN')} TB`,
      `Giấc ngủ   ${asciiBar(avgSleep / profile.sleepTargetH)}  ${show(avgSleep, 1, 'g')} / ${profile.sleepTargetH}g TB`,
      `Tâm trạng  ${asciiBar(avgMood / 10)}  ${show(avgMood, 1)} / 10 TB`,
      `──────────────────────────────────────────────`,
      `Tổng vận động: ${totalActivity} phút · Chuỗi thói quen: ${streak} ngày`,
      `Cân nặng: ${endWeight}kg${signedKg ? ` (${signedKg} so với 7 ngày trước)` : ''}`,
      `Nhận xét: ${workoutsDone >= 4 ? 'Nhịp tập luyện rất ổn định! Tiếp tục uống đủ nước nhé.' : 'Nền tảng tốt — tuần tới thêm 1 buổi đi bộ 20 phút nhé.'}`
    ].join('\n');

    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const monthTitle = `Tháng ${month + 1}, ${year}`;
    const firstDow = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayKey = S.getTodayKey();
    const selLog = logs[selectedDate];
    const selFood = selLog ? S.nutritionTotals(selLog) : null;

    const calCells = [];
    for (let b = 0; b < firstDow; b++) calCells.push('<div></div>');
    for (let day = 1; day <= daysInMonth; day++) {
      const k = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const hasLog = S.isLogged(logs[k]);
      const isToday = k === todayKey;
      const isSel = k === selectedDate;
      calCells.push(`
        <button class="cal-day ${isToday ? 'today' : ''} ${isSel ? 'selected' : ''}" data-cal-day="${k}">
          <span>${day}</span>
          ${hasLog ? '<span class="cal-dot"></span>' : '<span style="height:5px;"></span>'}
        </button>
      `);
    }

    const STAT_ICONS = {
      workout: '<svg viewBox="0 0 24 24"><path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/></svg>',
      water: '<svg viewBox="0 0 24 24"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
      sleep: '<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
      weight: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 10.5a4.5 4.5 0 0 1 7 0"/><path d="M12 11l1.5-2"/></svg>',
      flame: '<svg viewBox="0 0 24 24" style="width:14px;height:14px;fill:currentColor;stroke:none;"><path d="M12.5 2c.7 3.8-2.6 5.8-2.6 9.6a4.8 4.8 0 0 0 9.6 0c0-2.9-1.9-4.9-3-6.7-.9 1.9-1.8 2.4-2.7 2.4-.7 0-1.1-1.4-1.3-5.3z"/></svg>'
    };

    return `
      <div class="stack-md">
        <div class="row-between">
          <div>
            <div class="section-eyebrow">THỐNG KÊ & PHÂN TÍCH</div>
            <h1 class="page-greeting" style="font-size:28px;">Tiến độ & Phân tích</h1>
          </div>
          <span class="streak-badge-warm">${STAT_ICONS.flame} Chuỗi ${streak} ngày</span>
        </div>

        ${sampleCount ? `<div class="card-soft tiny">${sampleCount} ngày dữ liệu mẫu của bản cũ không được tính vào thống kê.</div>` : ''}

        <section class="grid-4-desktop">
          <div class="analytics-stat-card">
            <div class="analytics-stat-head">${STAT_ICONS.workout}<span>Buổi tập 7 ngày</span></div>
            <div class="analytics-stat-num">${workoutsDone} <span class="stat-unit">buổi</span></div>
            <div>${deltaBadge(prevSum.loggedDays ? workoutsDone - prevSum.workoutsDone : null)}</div>
          </div>
          <div class="analytics-stat-card">
            <div class="analytics-stat-head">${STAT_ICONS.water}<span>Nước trung bình</span></div>
            <div class="analytics-stat-num">${show(avgWater, 1)} <span class="stat-unit">L</span></div>
            <div>${deltaBadge(vsPrev(avgWater, prevSum.avgWater, 1), 'L')}</div>
          </div>
          <div class="analytics-stat-card">
            <div class="analytics-stat-head">${STAT_ICONS.sleep}<span>Ngủ trung bình</span></div>
            <div class="analytics-stat-num">${show(avgSleep, 1)} <span class="stat-unit">giờ</span></div>
            <div>${deltaBadge(vsPrev(avgSleep, prevSum.avgSleep, 1), 'g')}</div>
          </div>
          <div class="analytics-stat-card">
            <div class="analytics-stat-head">${STAT_ICONS.weight}<span>Cân nặng</span></div>
            <div class="analytics-stat-num">${Number(endWeight).toFixed(1)} <span class="stat-unit">kg</span></div>
            <div><span class="badge ${signedKg ? '' : 'badge-muted'}" style="font-size:11px; padding:2px 7px;">${signedKg ? `${signedKg} trong 7 ngày` : 'Cần thêm lần cân'}</span></div>
          </div>
        </section>

        ${window.Aura.Views.Weight.render()}

        <div class="row-wrap" style="gap:8px;">
          ${Object.keys(metricMeta).map((k) => `
            <button class="chip ${chartMetric === k ? 'selected' : ''}" data-chart-metric="${k}">${metricMeta[k].short}</button>
          `).join('')}
        </div>

        <section class="card stack-md">
          <h2 class="section-title" style="font-size:17px;">${m.label}</h2>

          <div class="hbar-chart">
            ${days7.map((d) => {
              const val = Number(d.log[chartMetric] || 0);
              const pct = val > 0 ? Math.max(6, Math.min(100, Math.round((val / m.max) * 100))) : 0;
              return `
                <div class="hbar-row">
                  <div class="hbar-day">${d.label}</div>
                  <div class="hbar-track">
                    <div class="hbar-fill" style="width:${pct}%; background:${m.fill};"></div>
                  </div>
                  <div class="hbar-val">${val > 0 ? m.fmt(val) : '—'}</div>
                </div>
              `;
            }).join('')}
          </div>
        </section>

        <section class="card stack-md">
          <div class="row-between">
            <div>
              <h2 class="section-title" style="font-size:17.5px;">✦ Báo cáo tuần Aura</h2>
              <div class="tiny" style="margin-top:2px;">${days7[0].key} → ${days7[6].key} · ${curSum.loggedDays}/7 ngày có ghi nhận</div>
            </div>
            <div class="row" style="gap:6px;">
              <button class="btn btn-primary btn-sm" id="btn-gen-ai-report">✦ Làm mới</button>
              <button class="btn btn-soft btn-sm" id="btn-copy-report">Sao chép</button>
            </div>
          </div>

          <div class="card-soft stack-sm">
            ${[
              { lbl: 'Buổi tập', pct: (workoutsDone / 5) * 100, val: `${workoutsDone}/5 buổi`, col: 'var(--sage)' },
              { lbl: 'Nước uống', pct: (avgWater / profile.waterTargetL) * 100, val: `${show(avgWater, 1)} / ${profile.waterTargetL}L`, col: 'var(--water)' },
              { lbl: 'Bước chân', pct: (avgSteps / profile.stepsTarget) * 100, val: avgSteps === null ? '—' : `${avgSteps.toLocaleString('vi-VN')} bước`, col: 'var(--steps)' },
              { lbl: 'Giấc ngủ', pct: (avgSleep / profile.sleepTargetH) * 100, val: `${show(avgSleep, 1)} / ${profile.sleepTargetH}g`, col: 'var(--sleep)' },
              { lbl: 'Tâm trạng', pct: (avgMood / 10) * 100, val: `${show(avgMood, 1)} / 10`, col: 'var(--activity)' }
            ].map((row) => `
              <div class="report-metric-row">
                <span style="font-weight:600; color:var(--text-secondary);">${row.lbl}</span>
                <div class="progress-track" style="height:8px;">
                  <div class="progress-fill" style="width:${Math.min(100, Math.round(row.pct))}%; background:${row.col};"></div>
                </div>
                <span style="text-align:right; font-weight:650; font-variant-numeric:tabular-nums;">${row.val}</span>
              </div>
            `).join('')}
          </div>

          <pre id="weekly-report-text" style="display:none;">${esc(reportText)}</pre>
          <div class="card-soft" style="border-left:3px solid var(--sage); white-space:pre-line; font-size:13.5px; line-height:1.58;">${esc(smartCoaching)}</div>
        </section>

        <div class="grid-home-split">
          <section class="card stack-sm">
            <div class="row-between">
              <div>
                <div class="section-eyebrow">Lịch sử hoạt động</div>
                <h2 class="section-title">${monthTitle}</h2>
              </div>
              <span class="tiny">Chạm ngày bất kỳ để xem</span>
            </div>
            <div class="cal-grid">
              ${['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map((h) => `<div class="cal-head">${h}</div>`).join('')}
              ${calCells.join('')}
            </div>
          </section>

          <section class="card stack-sm">
            <div class="section-eyebrow">Chi tiết trong ngày</div>
            <h3 class="section-title">${selectedDate}${selLog && selLog.sample ? ' <span class="badge badge-muted">Dữ liệu mẫu</span>' : ''}</h3>
            ${selLog ? `
              <div class="grid-2">
                <div class="card-soft"><div class="tiny">💧 Nước uống</div><strong>${selLog.water || 0} L</strong></div>
                <div class="card-soft"><div class="tiny">👟 Bước chân</div><strong>${(selLog.steps || 0).toLocaleString('vi-VN')}</strong></div>
                <div class="card-soft"><div class="tiny">😴 Giấc ngủ</div><strong>${selLog.sleep || 0} giờ</strong></div>
                <div class="card-soft"><div class="tiny">🔥 Vận động</div><strong>${selLog.activity || 0} phút</strong></div>
                <div class="card-soft"><div class="tiny">⚖️ Cân nặng</div><strong>${selLog.weight || '—'} kg</strong></div>
                <div class="card-soft"><div class="tiny">😊 Tâm trạng</div><strong>${selLog.mood || '—'} / 10</strong></div>
              </div>
              <div class="card-soft stack-xs" style="font-size:13px;">
                <div><strong>Thói quen đã xong:</strong> ${(selLog.habits || []).length}</div>
                <div><strong>Hoàn thành bài tập:</strong> ${selLog.workoutDone ? 'Có ✓' : 'Nghỉ / Chưa tập'}</div>
                ${selLog.recovery ? `<div><strong>Phục hồi:</strong> ${esc(selLog.recovery)}</div>` : ''}
                ${(selLog.meals || []).length ? `<div><strong>Bữa ăn:</strong> ${esc(selLog.meals.map((x) => S.normalizeMeal(x).name).join(' · '))}</div>` : ''}
                ${selFood && selFood.kcal ? `<div><strong>Tổng ghi nhận:</strong> ${selFood.kcal.toLocaleString('vi-VN')} kcal · ${selFood.protein}g đạm</div>` : ''}
              </div>
            ` : '<div class="muted">Chưa có dữ liệu ghi nhận vào ngày này.</div>'}
          </section>
        </div>
      </div>
    `;
  }

  function bind(root, rerender) {
    window.Aura.Views.Weight.bind(root, rerender);

    root.querySelectorAll('[data-chart-metric]').forEach((b) => {
      b.addEventListener('click', () => {
        chartMetric = b.dataset.chartMetric;
        rerender();
      });
    });

    root.querySelectorAll('[data-cal-day]').forEach((b) => {
      b.addEventListener('click', () => {
        selectedDate = b.dataset.calDay;
        rerender();
      });
    });

    const aiRepBtn = root.querySelector('#btn-gen-ai-report');
    if (aiRepBtn) {
      aiRepBtn.addEventListener('click', async () => {
        const S = window.Aura.Storage;
        const ai = S.get('aiSettings');
        const reportText = root.querySelector('#weekly-report-text').textContent;
        aiRepBtn.textContent = 'Đang phân tích…';
        aiRepBtn.disabled = true;

        if (ai && ai.apiEndpoint && ai.apiKey) {
          try {
            const res = await fetch(ai.apiEndpoint, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${ai.apiKey}`
              },
              body: JSON.stringify({
                model: ai.model || 'gpt-4o-mini',
                messages: [
                  { role: 'system', content: 'Bạn là Aura, huấn luyện viên sống khỏe ấm áp. Trả lời ngắn gọn bằng tiếng Việt gồm 2 điểm làm tốt và 2 hành động cụ thể cho tuần tới dựa trên báo cáo tuần này.' },
                  { role: 'user', content: reportText }
                ]
              })
            });
            if (res.ok) {
              const json = await res.json();
              const txt = json.choices && json.choices[0] && json.choices[0].message && json.choices[0].message.content;
              if (txt) {
                aiCoachInsight = txt;
                window.Aura.App.toast('Đã cập nhật phân tích AI ✨');
                rerender();
                return;
              }
            }
          } catch (_e) {}
        }

        aiCoachInsight = '';
        window.Aura.App.toast('Đã làm mới nhận xét tuần 🌿');
        rerender();
      });
    }

    const copyBtn = root.querySelector('#btn-copy-report');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const text = root.querySelector('#weekly-report-text').textContent;
        window.Aura.App.copyText(text, 'Đã sao chép báo cáo tuần 📋');
      });
    }
  }

  function onNewDay() {
    selectedDate = null;
    aiCoachInsight = '';
  }

  return { render, bind, onNewDay };
})();
