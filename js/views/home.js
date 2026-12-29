/* =========================================================
   GIAI ĐOẠN 2 (v2.0 LUXURY REDESIGN) — TRANG CHỦ (views/home.js)
   Oura Ring Readiness Ring + Apple Health Metric Rings + Calm Glass
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.Home = (function () {
  const esc = window.Aura.esc;
  // Buổi nào người dùng tự mở / gập thì giữ nguyên khi vẽ lại; sang buổi mới thì tính lại
  let periodToggles = {};
  let periodSeen = -1;

  function getTimeGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Chào buổi sáng';
    if (h < 18) return 'Chào buổi chiều';
    return 'Chào buổi tối';
  }

  // Minimalist thin-stroke SVG icons (Apple Health × Oura style)
  const ICONS = {
    water: '<svg viewBox="0 0 24 24"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
    steps: '<svg viewBox="0 0 24 24"><path d="M13 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 21l3-6 2 2v4m4-7l-3-3 1-3 3 2 2-1"/></svg>',
    sleep: '<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    activity: '<svg viewBox="0 0 24 24"><path d="M12 2c.5 4-3 6-3 10a5 5 0 0 0 10 0c0-3-2-5-3-7-1 2-2 2.5-3 2.5C13 5 12.5 3.5 12 2z"/></svg>'
  };

  function miniRing(pct, color, softBg, iconSvg) {
    const r = 20;
    const c = 2 * Math.PI * r;
    const clamped = Math.max(0, Math.min(100, pct));
    const offset = c * (1 - clamped / 100);
    return `
      <div class="mini-ring-wrap" style="color:${color};">
        <svg class="mini-ring-svg" viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="${r}" fill="${softBg}" stroke="var(--border)" stroke-width="3.6"></circle>
          <circle cx="24" cy="24" r="${r}" fill="none" stroke="${color}" stroke-width="3.6"
            stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
            style="transition:stroke-dashoffset 0.65s cubic-bezier(0.22,1,0.36,1);"></circle>
        </svg>
        <div class="mini-ring-icon">${iconSvg}</div>
      </div>
    `;
  }

  function render() {
    const S = window.Aura.Storage;
    const D = window.Aura.Data;
    const profile = S.get('profile');
    const todayKey = S.getTodayKey();
    const todayLog = S.getDayLog(todayKey);
    const yesterdayLog = S.getDayLog(S.isoDate(-1));
    const habits = S.get('habits');
    const streak = S.getHabitStreak();
    const progressPct = S.getDailyProgressPercent(todayKey);

    const dailyPlan = window.Aura.Plan.generateDailyPlan(profile, yesterdayLog, todayLog);
    const styleCtx = S.get('styleContext');
    const liveWeather = S.get('liveWeather');
    const outfit = D.getOutfitRecommendation(styleCtx, profile);
    const quote = D.ENCOURAGEMENTS[new Date().getDate() % D.ENCOURAGEMENTS.length];

    const planChecks = todayLog.planChecks || {};
    const nowPeriod = window.Aura.Plan.currentPeriod();
    if (nowPeriod !== periodSeen) { periodSeen = nowPeriod; periodToggles = {}; }
    const totalPlanItems = dailyPlan.sections.reduce((acc, s) => acc + s.items.length, 0);
    const donePlanItems = dailyPlan.sections.reduce((acc, s) => acc + s.items.filter((i) => planChecks[i.id]).length, 0);

    // Oura-style Hero Progress Ring geometry
    const heroR = 52;
    const heroC = 2 * Math.PI * heroR;
    const heroOffset = heroC * (1 - Math.min(100, progressPct) / 100);

    const waterPct = Math.round(((todayLog.water || 0) / (profile.waterTargetL || 3)) * 100);
    const stepsPct = Math.round(((todayLog.steps || 0) / (profile.stepsTarget || 8500)) * 100);
    const sleepPct = Math.round(((todayLog.sleep || 0) / (profile.sleepTargetH || 7.5)) * 100);
    const actPct   = Math.round(((todayLog.activity || 0) / (profile.activityTargetM || 40)) * 100);

    return `
      <div class="stack-lg">
        <!-- Luxury Oura × Calm Hero Readiness Card -->
        <section class="card-sage stack-md">
          <div class="hero-aura-grid">
            <div class="stack-sm" style="flex:1;">
              <div class="row-wrap" style="gap:8px;">
                <span style="font-size:12px; opacity:0.9; font-weight:550; background:rgba(255,255,255,0.14); padding:4px 11px; border-radius:999px;">
                  ${dailyPlan.dateLabel} · ${esc(liveWeather && ['live', 'stale'].includes(liveWeather.source) ? `${liveWeather.city} ${liveWeather.tempC}°C` : (profile.city || profile.country))}
                </span>
                <span style="font-size:12px; font-weight:600; background:rgba(255,255,255,0.16); padding:4px 11px; border-radius:999px;">
                  ✦ Chuỗi ${streak} ngày
                </span>
              </div>

              <div>
                <h1 class="page-greeting" style="color:#FAF8F3;">${getTimeGreeting()}, ${esc(profile.name || 'Khanh')}</h1>
                <p style="margin:6px 0 0; font-size:13.5px; opacity:0.86; max-width:440px;">
                  ${progressPct >= 75 ? 'Nhịp sống hôm nay rất cân bằng và tràn đầy năng lượng.' : 'Mỗi bước nhỏ đều đặn hôm nay đều nuôi dưỡng sức khỏe bền lâu.'}
                </p>
              </div>

              <div class="row-wrap" style="padding-top:4px;">
                <button class="hero-pill-btn" data-nav="fitness" data-sub="nutrition">Bữa ăn & Đi chợ</button>
                <button class="hero-pill-btn" data-nav="fitness" data-sub="wellness">Thư giãn & Thở</button>
                <button class="hero-pill-btn" data-nav="teach">Giảng dạy</button>
                <button class="hero-pill-btn" data-nav="tips">Sổ mẹo</button>
                <button class="hero-pill-btn" data-paste-health="1">Dán Apple Health</button>
                <button class="hero-pill-btn solid" data-open-assistant="1">✦ Hỏi Aura</button>
              </div>
            </div>

            <!-- Glowing Oura Wellness Progress Ring -->
            <div class="hero-ring-container" aria-label="Điểm sống khỏe ${progressPct}%">
              <div class="hero-ring-glow"></div>
              <svg class="hero-ring-svg" viewBox="0 0 126 126">
                <defs>
                  <linearGradient id="auraHeroGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#FFFDF8"/>
                    <stop offset="100%" stop-color="#CFE3D5"/>
                  </linearGradient>
                </defs>
                <circle cx="63" cy="63" r="${heroR}" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="8"></circle>
                <circle cx="63" cy="63" r="${heroR}" fill="none" stroke="url(#auraHeroGrad)" stroke-width="8"
                  stroke-linecap="round" stroke-dasharray="${heroC.toFixed(1)}" stroke-dashoffset="${heroOffset.toFixed(1)}"
                  style="transition:stroke-dashoffset 0.8s cubic-bezier(0.22,1,0.36,1);"></circle>
              </svg>
              <div class="hero-ring-center">
                <div class="hero-ring-pct">${progressPct}%</div>
                <div class="hero-ring-lbl">Sống khỏe</div>
              </div>
            </div>
          </div>
        </section>

        <!-- 4 Apple Health × Glassmorphism Metric Ring Cards -->
        <section class="grid-4-desktop">
          <div class="stat-widget">
            <div class="row-between">
              ${miniRing(waterPct, 'var(--water)', 'var(--water-soft)', ICONS.water)}
              <button class="btn btn-soft btn-sm" data-quick-water="0.25">+0.25L</button>
            </div>
            <div>
              <div class="tiny">Nước uống</div>
              <div class="stat-val" style="margin-top:2px;">${Number(todayLog.water || 0).toFixed(2)} <span class="stat-unit">/ ${profile.waterTargetL}L</span></div>
            </div>
          </div>

          <div class="stat-widget">
            <div class="row-between">
              ${miniRing(stepsPct, 'var(--steps)', 'var(--steps-soft)', ICONS.steps)}
              <button class="btn btn-soft btn-sm" data-quick-steps="500">+500</button>
            </div>
            <div>
              <div class="tiny">Bước chân</div>
              <div class="stat-val" style="margin-top:2px;">${Number(todayLog.steps || 0).toLocaleString('vi-VN')} <span class="stat-unit">/ ${(profile.stepsTarget || 8500).toLocaleString('vi-VN')}</span></div>
            </div>
          </div>

          <div class="stat-widget">
            <div class="row-between">
              ${miniRing(sleepPct, 'var(--sleep)', 'var(--sleep-soft)', ICONS.sleep)}
              <button class="btn btn-soft btn-sm" data-nav="fitness" data-sub="trackers">Sửa</button>
            </div>
            <div>
              <div class="tiny">Giấc ngủ</div>
              <div class="stat-val" style="margin-top:2px;">${Number(todayLog.sleep || 0).toFixed(1)} <span class="stat-unit">/ ${profile.sleepTargetH}g</span></div>
            </div>
          </div>

          <div class="stat-widget">
            <div class="row-between">
              ${miniRing(actPct, 'var(--activity)', 'var(--activity-soft)', ICONS.activity)}
              <button class="btn btn-soft btn-sm" data-quick-activity="10">+10p</button>
            </div>
            <div>
              <div class="tiny">Vận động</div>
              <div class="stat-val" style="margin-top:2px;">${Number(todayLog.activity || 0)} <span class="stat-unit">/ ${profile.activityTargetM}p</span></div>
            </div>
          </div>
        </section>

        ${window.Aura.Views.Teach.homeCard()}

        <!-- Bố cục 2 cột thoáng đãng: Kế hoạch hôm nay + Thói quen & Phong cách -->
        <div class="grid-home-split">
          <section class="card stack-md">
            <div class="row-between">
              <div>
                <div class="section-eyebrow">Nhịp điệu trong ngày</div>
                <h2 class="section-title">Kế hoạch hôm nay · ${donePlanItems}/${totalPlanItems}</h2>
              </div>
              <select class="select" id="home-feeling-select" aria-label="Cảm nhận hôm nay" style="padding:7px 12px; font-size:12.5px; width:auto; border-radius:999px;">
                <option value="energized" ${todayLog.feeling === 'energized' ? 'selected' : ''}>⚡ Sung sức</option>
                <option value="normal" ${todayLog.feeling === 'normal' ? 'selected' : ''}>🌿 Cân bằng</option>
                <option value="tired" ${todayLog.feeling === 'tired' ? 'selected' : ''}>😴 Hơi mệt</option>
                <option value="sore" ${todayLog.feeling === 'sore' ? 'selected' : ''}>🩹 Đau mỏi cơ</option>
              </select>
            </div>

            <div class="card-soft" style="font-size:13px; color:var(--text-secondary); border-left:3px solid var(--sage);">
              ${dailyPlan.adaptationNote}
            </div>

            ${dailyPlan.teachNote ? `<div class="card-soft teach-note">${dailyPlan.teachNote}</div>` : ''}

            <div class="stack-md">
              ${dailyPlan.sections.map((sec, idx) => `
                <details class="plan-period" data-period="${idx}" ${(idx in periodToggles ? periodToggles[idx] : idx === nowPeriod) ? 'open' : ''}>
                  <summary>
                    <strong>${sec.period}</strong>
                    ${idx === nowPeriod ? '<span class="badge">Bây giờ</span>' : ''}
                    <span class="tiny">${sec.items.filter((i) => planChecks[i.id]).length}/${sec.items.length}<span class="plan-time"> · ${sec.time}</span></span>
                  </summary>
                  <div class="stack-xs">
                  ${sec.items.map((item) => {
                    const checked = !!planChecks[item.id];
                    return `
                      <div class="check-item ${checked ? 'done' : ''}" data-plan-check="${item.id}">
                        <div class="check-box">${checked ? '✓' : ''}</div>
                        <div>
                          <div class="check-title">${item.title}</div>
                          <div class="check-meta">${item.meta}</div>
                        </div>
                      </div>
                    `;
                  }).join('')}
                  </div>
                </details>
              `).join('')}
            </div>
          </section>

          <div class="stack-md">
            ${S.backupDue() ? `
              <section class="card stack-sm" id="backup-card">
                <div>
                  <h2 class="section-title">Sao lưu nhật ký</h2>
                  <p class="muted" style="margin:6px 0 0; font-size:13.5px;">Dữ liệu chỉ nằm trên máy này. Lưu một bản vào Tệp hoặc iCloud để không mất khi đổi máy hay xóa app.</p>
                </div>
                <div class="row-wrap">
                  <button class="btn btn-primary btn-sm" id="btn-backup-now">Sao lưu ngay</button>
                  <button class="btn btn-outline btn-sm" id="btn-backup-later">Để tuần sau</button>
                </div>
              </section>` : ''}
            ${window.Aura.Views.Tips.homeCard()}

            <section class="card stack-sm">
              <div class="row-between">
                <div>
                  <div class="section-eyebrow">Duy trì đều đặn</div>
                  <h2 class="section-title">Thói quen hằng ngày</h2>
                </div>
                <button class="btn btn-soft btn-sm" id="btn-edit-habits">Chỉnh sửa</button>
              </div>
              <div class="stack-xs">
                ${habits.length ? '' : '<div class="tiny">Chưa có thói quen nào — chạm Chỉnh sửa để thêm.</div>'}
                ${habits.map((h) => {
                  const done = (todayLog.habits || []).includes(h.id);
                  return `
                    <div class="check-item ${done ? 'done' : ''}" data-habit-toggle="${esc(h.id)}">
                      <div class="check-box">${done ? '✓' : ''}</div>
                      <div style="flex:1;">
                        <div class="check-title">${esc(h.title)}</div>
                        <div class="check-meta">${esc(h.category || 'Cá nhân')}${h.auto !== false && S.autoHabitLabel(h.id) ? ` · tự đánh dấu khi ${S.autoHabitLabel(h.id)}` : ''}</div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </section>

            <section class="card stack-sm">
              <div class="row-between">
                <div>
                  <span class="badge" style="margin-bottom:6px;">✦ Phong cách hôm nay</span>
                  <h2 class="section-title" style="font-family:var(--font-serif); font-size:19px;">${outfit.title}</h2>
                </div>
                <button class="btn btn-soft btn-sm" data-nav="style">Chi tiết →</button>
              </div>
              <div class="tiny">${esc(styleCtx.weather)} · ${esc(styleCtx.occasion)}</div>
              <div class="outfit-detail-list">
                <div class="outfit-detail-row" style="padding:9px 0;">
                  <span class="outfit-row-icon"><svg viewBox="0 0 24 24"><path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg></span>
                  <div><strong>Áo:</strong> ${outfit.top}</div>
                </div>
                <div class="outfit-detail-row" style="padding:9px 0;">
                  <span class="outfit-row-icon"><svg viewBox="0 0 24 24"><path d="M6 3h12l-1 18h-4l-1-9-1 9H7L6 3z"/></svg></span>
                  <div><strong>Quần:</strong> ${outfit.bottom}</div>
                </div>
                <div class="outfit-detail-row" style="padding:9px 0;">
                  <span class="outfit-row-icon"><svg viewBox="0 0 24 24"><path d="M3 16c0-2 1-3 3-3h4l3-4 2 2 4 1c1.2.4 2 1.4 2 2.7V17a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-1z"/></svg></span>
                  <div><strong>Giày:</strong> ${outfit.shoes}</div>
                </div>
              </div>
              <div class="palette-dots-row" style="padding-top:4px;">
                <div class="palette-dots">
                  ${outfit.palette.map((c) => `<span class="palette-dot-lg" title="${c.name}" style="background:${c.hex};"></span>`).join('')}
                </div>
                <span class="tiny">Phom gọn gàng, thoáng khí</span>
              </div>
            </section>

            <section class="card stack-xs" style="background:linear-gradient(135deg, var(--surface), var(--sage-soft));">
              <div class="section-eyebrow">Lời nhắn an yên</div>
              <p style="margin:0; font-family:var(--font-serif); font-size:15.5px; line-height:1.58; color:var(--text);">“${quote}”</p>
            </section>
          </div>
        </div>
      </div>
    `;
  }

  function bind(root, rerender) {
    const S = window.Aura.Storage;

    root.querySelectorAll('[data-quick-water]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const add = parseFloat(btn.dataset.quickWater);
        S.updateDayLog((l) => ({ ...l, water: Math.round(((l.water || 0) + add) * 100) / 100 }));
        window.Aura.App.toast(`Đã cộng +${add}L nước 💧`);
        rerender();
      });
    });

    root.querySelectorAll('[data-quick-steps]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const add = parseInt(btn.dataset.quickSteps, 10);
        S.updateDayLog((l) => ({ ...l, steps: (l.steps || 0) + add }));
        window.Aura.App.toast(`Đã cộng +${add} bước chân`);
        rerender();
      });
    });

    root.querySelectorAll('[data-quick-activity]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const add = parseInt(btn.dataset.quickActivity, 10);
        S.updateDayLog((l) => ({ ...l, activity: (l.activity || 0) + add }));
        window.Aura.App.toast(`Đã cộng +${add} phút vận động`);
        rerender();
      });
    });

    const feelingSel = root.querySelector('#home-feeling-select');
    if (feelingSel) {
      feelingSel.addEventListener('change', (e) => {
        S.updateDayLog({ feeling: e.target.value });
        window.Aura.App.toast('Đã điều chỉnh kế hoạch theo năng lượng hôm nay');
        rerender();
      });
    }

    root.querySelectorAll('[data-plan-check]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.dataset.planCheck;
        S.updateDayLog((l) => {
          const checks = { ...(l.planChecks || {}) };
          checks[id] = !checks[id];
          return { ...l, planChecks: checks };
        });
        rerender();
      });
    });

    window.Aura.Views.Tips.bindHome(root, rerender);
    window.Aura.Views.Teach.bindHome(root, rerender);

    root.querySelectorAll('.plan-period > summary').forEach((el) => {
      // Ghi lại khi bấm (không dùng sự kiện toggle vì nó cũng chạy lúc vẽ lại)
      el.addEventListener('click', () => { periodToggles[el.parentElement.dataset.period] = !el.parentElement.open; });
    });

    const backupNow = root.querySelector('#btn-backup-now');
    if (backupNow) {
      backupNow.addEventListener('click', async () => {
        if (await window.Aura.Sync.saveBackupFile()) {
          window.Aura.App.toast('Đã tạo bản sao lưu');
          rerender();
        }
      });
      root.querySelector('#btn-backup-later').addEventListener('click', () => { S.snoozeBackup(); rerender(); });
    }

    root.querySelector('#btn-edit-habits').addEventListener('click', () => window.Aura.Views.Habits.open());

    root.querySelectorAll('[data-habit-toggle]').forEach((el) => {
      el.addEventListener('click', () => {
        S.toggleHabit(el.dataset.habitToggle);
        rerender();
      });
    });
  }

  return { render, bind };
})();
