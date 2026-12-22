/* =========================================================
   GIAI ĐOẠN 3 — SỨC KHỎE & THỂ CHẤT (views/fitness.js)
   Lịch tuần thích ứng, Thư viện bài tập + Timer đếm ngược,
   Nhật ký chỉ số, Dinh dưỡng, Tinh thần & Mục tiêu tập luyện.
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.Fitness = (function () {
  const esc = window.Aura.esc;
  let activeSub = 'plan';
  let activeEquipFilter = 'Tất cả';
  let timerInterval = null;

  function setSub(sub) {
    if (['plan', 'workouts', 'trackers', 'nutrition', 'wellness', 'goals'].includes(sub)) {
      activeSub = sub;
    }
  }

  function playGentleChime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.16, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.8);
    } catch (_e) {}
  }

  function openExerciseTimerModal(exerciseId) {
    const D = window.Aura.Data;
    const S = window.Aura.Storage;
    const ex = D.EXERCISES.find((e) => e.id === exerciseId) || D.EXERCISES[0];

    let isRest = false;
    let totalSec = ex.durationSec;
    let remaining = totalSec;
    let running = false;
    let roundsDone = 0;

    function stopTimer() {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }
      running = false;
    }

    function fmt(sec) {
      const m = String(Math.floor(sec / 60)).padStart(2, '0');
      const s = String(sec % 60).padStart(2, '0');
      return `${m}:${s}`;
    }

    const C = 2 * Math.PI * 86;

    function updateTimerUI(sheet) {
      if (!sheet) return;
      const pct = totalSec > 0 ? remaining / totalSec : 0;
      const dashOffset = C * (1 - pct);

      const badge = sheet.querySelector('#t-phase-badge');
      const ring = sheet.querySelector('#t-ring-progress');
      const digits = sheet.querySelector('#t-digits');
      const status = sheet.querySelector('#t-status');
      const toggleBtn = sheet.querySelector('#t-toggle');

      if (badge) {
        badge.className = `badge ${isRest ? 'badge-sleep' : ''}`;
        badge.textContent = `${isRest ? '😌 Thời gian nghỉ' : '🔥 Đang tập'} · Đã xong: ${roundsDone} hiệp`;
      }
      if (ring) {
        ring.setAttribute('stroke', isRest ? 'var(--sleep)' : 'var(--sage)');
        ring.setAttribute('stroke-dashoffset', String(dashOffset));
      }
      if (digits) digits.textContent = fmt(remaining);
      if (status) status.textContent = running ? 'Giữ nhịp thở đều' : (remaining === totalSec ? 'Sẵn sàng' : 'Đang tạm dừng');
      if (toggleBtn) toggleBtn.textContent = running ? '⏸ Tạm dừng' : (remaining < totalSec && remaining > 0 ? '▶ Tiếp tục' : '▶ Bắt đầu');
    }

    const html = `
      <div class="stack-md">
        <div class="row-between">
          <div>
            <div class="section-eyebrow">${ex.category} · ${ex.sets}</div>
            <h2 class="section-title" style="font-size:19px;">${ex.name}</h2>
            <div class="tiny">${ex.enName}</div>
          </div>
          <button class="btn-icon" data-close-modal="1" aria-label="Đóng">✕</button>
        </div>

        <div class="card-soft" style="text-align:center;">
          <span id="t-phase-badge" class="badge">🔥 Đang tập · Đã xong: 0 hiệp</span>
          <div class="timer-ring-wrap">
            <svg class="timer-ring-svg" viewBox="0 0 200 200">
              <circle cx="100" cy="100" r="86" fill="none" stroke="var(--border)" stroke-width="11"></circle>
              <circle id="t-ring-progress" cx="100" cy="100" r="86" fill="none" stroke="var(--sage)" stroke-width="11"
                stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="0" style="transition:stroke-dashoffset 0.35s linear;"></circle>
            </svg>
            <div class="timer-center">
              <div id="t-digits" class="timer-digits">${fmt(remaining)}</div>
              <div id="t-status" class="tiny">Sẵn sàng</div>
            </div>
          </div>

          <div class="row-wrap" style="justify-content:center; margin-top:6px;">
            <button class="btn btn-primary" id="t-toggle">▶ Bắt đầu</button>
            <button class="btn btn-soft" id="t-skip">⏭ Bỏ qua hiệp</button>
            <button class="btn btn-outline" id="t-reset">↺ Đặt lại</button>
          </div>
        </div>

        <div class="stack-xs">
          <div class="section-eyebrow">Hướng dẫn kỹ thuật</div>
          <ol style="margin:0; padding-left:18px; display:flex; flex-direction:column; gap:6px; font-size:13.8px; color:var(--text-secondary);">
            ${ex.steps.map((s) => `<li>${s}</li>`).join('')}
          </ol>
          <div class="card-soft" style="font-size:13px; border-left:3px solid var(--sage); margin-top:6px;">
            💡 <strong>Mẹo từ HLV:</strong> ${ex.tip}
          </div>
        </div>

        <button class="btn btn-primary" id="t-complete-log" style="width:100%;">✓ Hoàn thành & Cộng +10 phút vận động</button>
      </div>
    `;

    window.Aura.App.openModal(html, (sheet) => {
      sheet.querySelector('#t-toggle').addEventListener('click', () => {
        if (running) {
          stopTimer();
          updateTimerUI(sheet);
        } else {
          if (remaining <= 0) {
            isRest = false;
            totalSec = ex.durationSec;
            remaining = totalSec;
          }
          running = true;
          updateTimerUI(sheet);
          timerInterval = setInterval(() => {
            if (!document.body.contains(sheet)) {
              stopTimer();
              return;
            }
            remaining--;
            if (remaining <= 0) {
              playGentleChime();
              if (!isRest) {
                roundsDone++;
                if (ex.restSec > 0) {
                  isRest = true;
                  totalSec = ex.restSec;
                  remaining = totalSec;
                } else {
                  stopTimer();
                  remaining = 0;
                }
              } else {
                isRest = false;
                totalSec = ex.durationSec;
                remaining = totalSec;
              }
            }
            updateTimerUI(sheet);
          }, 1000);
        }
      });

      sheet.querySelector('#t-skip').addEventListener('click', () => {
        stopTimer();
        if (!isRest && ex.restSec > 0) {
          roundsDone++;
          isRest = true;
          totalSec = ex.restSec;
        } else {
          isRest = false;
          totalSec = ex.durationSec;
        }
        remaining = totalSec;
        updateTimerUI(sheet);
      });

      sheet.querySelector('#t-reset').addEventListener('click', () => {
        stopTimer();
        isRest = false;
        totalSec = ex.durationSec;
        remaining = totalSec;
        updateTimerUI(sheet);
      });

      sheet.querySelector('#t-complete-log').addEventListener('click', () => {
        stopTimer();
        S.updateDayLog((l) => ({
          ...l,
          activity: (l.activity || 0) + 10,
          workoutDone: true
        }));
        window.Aura.App.closeModal();
        window.Aura.App.toast(`Đã ghi nhận "${ex.name}" (+10 phút vận động) 🔥`);
        window.Aura.App.render();
      });
    }, stopTimer);
  }

  function renderWeeklyPlan() {
    const S = window.Aura.Storage;
    const D = window.Aura.Data;
    const profile = S.get('profile');
    const todayLog = S.getDayLog();
    const feeling = todayLog.feeling || 'normal';
    const plan = D.getAdjustedWeeklyPlan(feeling, profile.freeTimeMins || 40);
    const todayDow = new Date().getDay();

    const feelings = [
      { id: 'energized', label: 'Sung sức', icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8.5 14c1 1.6 2.3 2.3 3.5 2.3s2.5-.7 3.5-2.3"/><circle cx="9.2" cy="9.8" r=".8" fill="currentColor"/><circle cx="14.8" cy="9.8" r=".8" fill="currentColor"/></svg>' },
      { id: 'normal', label: 'Cân bằng', icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9 14.5c.9.9 2 1.3 3 1.3s2.1-.4 3-1.3"/><path d="M9 10c.3-.5.8-.8 1.3-.8M13.7 9.2c.5 0 1 .3 1.3.8"/></svg>' },
      { id: 'tired', label: 'Hơi mệt', icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 15.5c.8-.6 1.6-.9 2.5-.9s1.7.3 2.5.9"/><path d="M8.5 10h2.2M13.3 10h2.2"/></svg>' },
      { id: 'sore', label: 'Đau mỏi', icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9 16c.9-1.1 1.9-1.6 3-1.6s2.1.5 3 1.6"/><path d="M8.5 10.5l2-1.2M15.5 10.5l-2-1.2"/></svg>' }
    ];

    const todayItem = plan.find((item) => item.dayIdx === todayDow) || plan[0];
    const otherItems = plan.filter((item) => item.dayIdx !== todayItem.dayIdx);
    const todayPct = todayLog.workoutDone
      ? 100
      : Math.max(18, Math.min(92, Math.round(((todayLog.activity || 0) / (todayItem.duration || 35)) * 100)));

    return `
      <div class="stack-md">
        <section class="card stack-sm">
          <div class="row-between">
            <h2 class="section-title">Hôm nay ${esc(profile.name || 'Khanh')} cảm thấy thế nào?</h2>
            <span class="badge">Tối đa ${profile.freeTimeMins}p</span>
          </div>
          <div class="feeling-grid">
            ${feelings.map((f) => `
              <button class="feeling-tile ${feeling === f.id ? 'selected' : ''}" data-set-feeling="${f.id}">
                ${f.icon}
                <span>${f.label}</span>
              </button>
            `).join('')}
          </div>
          <div class="tiny">Dụng cụ: ${esc((profile.homeEquipment || []).join(' · '))} + Ngoài trời</div>
        </section>

        <section class="stack-sm">
          <div class="row-between" style="padding:0 2px;">
            <h2 class="section-title" style="font-size:18px;">Kế hoạch tập tuần</h2>
            <button class="btn btn-soft btn-sm" id="btn-mark-workout-done">
              ${todayLog.workoutDone ? '✓ Đã tập hôm nay' : '✓ Đánh dấu xong'}
            </button>
          </div>

          <div class="workout-today-card">
            <span class="workout-today-badge">HÔM NAY · ${todayItem.day}</span>
            <div>
              <div style="font-size:18px; font-weight:700; letter-spacing:-0.015em; color:var(--text);">${todayItem.adjustedTitle}</div>
              <div class="muted" style="margin-top:3px;">${todayItem.note} · ${todayItem.duration} phút</div>
            </div>
            <div class="row" style="gap:14px; margin-top:4px;">
              <div class="progress-track" style="height:7px; flex:1; background:rgba(91,138,110,0.18);">
                <div class="progress-fill" style="width:${todayPct}%;"></div>
              </div>
              ${todayItem.exercises[0] ? `<button class="btn btn-primary btn-sm" style="padding:9px 18px;" data-open-ex="${todayItem.exercises[0]}">Tập ngay →</button>` : ''}
            </div>
          </div>

          <div class="stack-xs">
            ${otherItems.map((item) => {
              const isPast = item.dayIdx !== 0 && item.dayIdx < todayDow;
              return `
                <div class="workout-day-card">
                  <span class="status-dot-ring ${isPast ? 'done' : ''}"></span>
                  <div style="flex:1; min-width:0;">
                    <div style="font-weight:650; font-size:14.5px; color:var(--text);">${item.day} · ${item.adjustedTitle}</div>
                    <div class="tiny" style="margin-top:2px;">${item.duration} phút · ${item.note}</div>
                  </div>
                  ${item.exercises[0] ? `<button class="btn btn-soft btn-sm" data-open-ex="${item.exercises[0]}">Xem</button>` : `<span class="badge badge-muted">${item.duration}p</span>`}
                </div>
              `;
            }).join('')}
          </div>
        </section>
      </div>
    `;
  }

  function renderWorkouts() {
    const D = window.Aura.Data;
    const filters = ['Tất cả', 'Tạ đơn', 'Dây kháng lực', 'Xà đơn', 'Ngoài trời', 'Không dụng cụ'];
    const list = activeEquipFilter === 'Tất cả'
      ? D.EXERCISES
      : D.EXERCISES.filter((e) => e.category.includes(activeEquipFilter) || e.equipment.includes(activeEquipFilter));

    return `
      <div class="stack-md">
        <div class="row-wrap">
          ${filters.map((f) => `
            <button class="chip ${activeEquipFilter === f ? 'selected' : ''}" data-ex-filter="${f}">${f}</button>
          `).join('')}
        </div>

        <div class="grid-auto">
          ${list.map((ex) => `
            <article class="card card-interactive stack-sm" style="justify-content:space-between;">
              <div class="stack-xs">
                <div class="row-between">
                  <span class="badge badge-muted">${ex.category}</span>
                  <span class="tiny">${ex.sets}</span>
                </div>
                <h3 class="section-title" style="font-size:15.5px;">${ex.name}</h3>
                <div class="tiny">${ex.enName}</div>
                <div class="muted" style="font-size:13px;">🎯 ${ex.muscles}</div>
              </div>
              <div class="row-between" style="padding-top:6px; border-top:1px solid var(--border);">
                <span class="tiny">⏱ ${ex.durationSec >= 60 ? Math.round(ex.durationSec / 60) + ' phút' : ex.durationSec + 's tập / ' + ex.restSec + 's nghỉ'}</span>
                <button class="btn btn-primary btn-sm" data-open-ex="${ex.id}">▶ Hướng dẫn & Timer</button>
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderTrackers() {
    const S = window.Aura.Storage;
    const profile = S.get('profile');
    const log = S.getDayLog();
    const bmi = ((log.weight || profile.weightKg) / Math.pow((profile.heightCm || 174) / 100, 2)).toFixed(1);

    return `
      <div class="stack-md">
        <form id="tracker-form" data-date="${S.getTodayKey()}" class="card stack-md">
          <div class="row-between">
            <div>
              <div class="section-eyebrow">Theo dõi chỉ số hằng ngày</div>
              <h2 class="section-title">Nhật ký hôm nay (${S.getTodayKey()})</h2>
            </div>
            <span class="badge">BMI ${bmi}</span>
          </div>

          <div class="grid-2">
            <div class="field">
              <label>💧 Nước uống (Lít)</label>
              <input class="input" type="number" step="0.1" min="0" max="10" name="water" value="${log.water || 0}">
            </div>
            <div class="field">
              <label>👟 Số bước (ước lượng: 10p đi bộ ≈ 1.000 bước)</label>
              <input class="input" type="number" step="100" min="0" max="50000" name="steps" value="${log.steps || 0}">
            </div>
            <div class="field">
              <label>😴 Giấc ngủ (Giờ)</label>
              <input class="input" type="number" step="0.1" min="0" max="16" name="sleep" value="${log.sleep || 0}">
            </div>
            <div class="field">
              <label>⚖️ Cân nặng (kg · Mục tiêu ${profile.targetWeightKg}kg)</label>
              <input class="input" type="number" step="0.1" min="40" max="300" inputmode="decimal" name="weight" value="${log.weight || ''}" placeholder="Gần nhất: ${profile.weightKg}">
            </div>
            <div class="field">
              <label>🔥 Thời gian vận động (Phút)</label>
              <input class="input" type="number" step="5" min="0" max="300" name="activity" value="${log.activity || 0}">
            </div>
            <div class="field">
              <label>⚡ Mức năng lượng (1–10): <strong id="lbl-energy">${log.energy || 'chưa ghi'}</strong></label>
              <input type="range" min="1" max="10" name="energy" value="${log.energy || 7}" oninput="this.dataset.touched='1';document.getElementById('lbl-energy').textContent=this.value">
            </div>
          </div>

          <div class="field">
            <label>😊 Điểm tâm trạng (1–10): <strong id="lbl-mood">${log.mood || 'chưa ghi'}</strong></label>
            <input type="range" min="1" max="10" name="mood" value="${log.mood || 7}" oninput="this.dataset.touched='1';document.getElementById('lbl-mood').textContent=this.value">
          </div>

          <div class="field">
            <label>🛌 Ghi nhận Nghỉ ngơi & Phục hồi (giãn cơ, mỏi cơ, ngày nghỉ)</label>
            <input class="input" type="text" name="recovery" placeholder="VD: Giãn lưng 10 phút, khớp gối thấy thoải mái" value="${esc(log.recovery || '')}">
          </div>

          <div class="row-between">
            <span class="tiny">Lưu trực tiếp trên thiết bị & cập nhật biểu đồ tuần</span>
            <button class="btn btn-primary" type="submit">Lưu nhật ký hôm nay</button>
          </div>
        </form>
      </div>
    `;
  }

  function renderGoalsForm() {
    const S = window.Aura.Storage;
    const D = window.Aura.Data;
    const p = S.get('profile');

    return `
      <form id="fitness-profile-form" class="card stack-md">
        <div>
          <div class="section-eyebrow">Cá nhân hóa tập luyện</div>
          <h2 class="section-title">Hồ sơ thể chất & Mục tiêu</h2>
        </div>

        <div class="stack-xs">
          <label style="font-size:13px; font-weight:600; color:var(--text-secondary);">Mục tiêu thể chất chính (A–G)</label>
          <div class="row-wrap">
            ${D.FITNESS_GOALS.map((g) => {
              const sel = (p.fitnessGoals || []).includes(g.code);
              return `<button type="button" class="chip ${sel ? 'selected' : ''}" data-toggle-goal="${g.code}">${g.code}. ${g.label}</button>`;
            }).join('')}
          </div>
        </div>

        <div class="stack-xs">
          <label style="font-size:13px; font-weight:600; color:var(--text-secondary);">Nơi bạn thích tập luyện (A–E)</label>
          <div class="row-wrap">
            ${D.EXERCISE_LOCATIONS.map((loc) => {
              const sel = (p.exerciseLocations || []).includes(loc.code);
              return `<button type="button" class="chip ${sel ? 'selected' : ''}" data-toggle-loc="${loc.code}">${loc.code}. ${loc.label}</button>`;
            }).join('')}
          </div>
        </div>

        <div class="grid-2">
          <div class="field">
            <label>Thời gian rảnh mỗi ngày (phút)</label>
            <input class="input" type="number" name="freeTimeMins" min="10" max="120" value="${p.freeTimeMins || 40}">
          </div>
          <div class="field">
            <label>Dụng cụ tập tại nhà</label>
            <input class="input" type="text" name="homeEquipment" value="${esc((p.homeEquipment || []).join(', '))}">
          </div>
        </div>

        <div class="field">
          <label>Hạn chế vận động / Lưu ý sức khỏe</label>
          <textarea class="textarea" name="limitations">${esc(p.limitations || '')}</textarea>
        </div>

        <button class="btn btn-primary" type="submit">Cập nhật hồ sơ tập luyện</button>
      </form>
    `;
  }

  function render() {
    const tabs = [
      { id: 'plan', label: 'Lịch tuần' },
      { id: 'workouts', label: 'Bài tập' },
      { id: 'trackers', label: 'Nhật ký' },
      { id: 'nutrition', label: 'Dinh dưỡng' },
      { id: 'wellness', label: 'Tinh thần' },
      { id: 'goals', label: 'Mục tiêu' }
    ];

    let body = '';
    if (activeSub === 'plan') body = renderWeeklyPlan();
    else if (activeSub === 'workouts') body = renderWorkouts();
    else if (activeSub === 'trackers') body = renderTrackers();
    else if (activeSub === 'nutrition') body = window.Aura.Views.Wellness.renderNutrition();
    else if (activeSub === 'wellness') body = window.Aura.Views.Wellness.renderMentalWellness();
    else if (activeSub === 'goals') body = renderGoalsForm();

    return `
      <div class="stack-md">
        <div class="row-between">
          <div>
            <div class="section-eyebrow">THỂ LỰC & PHỤC HỒI</div>
            <h1 class="page-greeting" style="font-size:28px;">Sức khỏe & Thể chất</h1>
          </div>
        </div>

        <div class="segmented">
          ${tabs.map((t) => `
            <button class="seg-btn ${activeSub === t.id ? 'active' : ''}" data-fit-sub="${t.id}">${t.label}</button>
          `).join('')}
        </div>

        ${body}
      </div>
    `;
  }

  function bind(root, rerender) {
    const S = window.Aura.Storage;

    root.querySelectorAll('[data-fit-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSub = btn.dataset.fitSub;
        rerender();
      });
    });

    root.querySelectorAll('[data-set-feeling]').forEach((btn) => {
      btn.addEventListener('click', () => {
        S.updateDayLog({ feeling: btn.dataset.setFeeling });
        window.Aura.App.toast('Đã điều chỉnh lịch tuần theo cảm nhận của bạn 🌿');
        rerender();
      });
    });

    const markDone = root.querySelector('#btn-mark-workout-done');
    if (markDone) {
      markDone.addEventListener('click', () => {
        S.updateDayLog((l) => ({
          ...l,
          workoutDone: !l.workoutDone,
          activity: !l.workoutDone ? Math.max(l.activity || 0, 35) : l.activity
        }));
        window.Aura.App.toast('Đã cập nhật trạng thái buổi tập 💪');
        rerender();
      });
    }

    root.querySelectorAll('[data-ex-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeEquipFilter = btn.dataset.exFilter;
        rerender();
      });
    });

    root.querySelectorAll('[data-open-ex]').forEach((btn) => {
      btn.addEventListener('click', () => openExerciseTimerModal(btn.dataset.openEx));
    });

    const trackerForm = root.querySelector('#tracker-form');
    if (trackerForm) {
      trackerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(trackerForm);
        const patch = {
          water: parseFloat(fd.get('water')) || 0,
          steps: parseInt(fd.get('steps'), 10) || 0,
          sleep: parseFloat(fd.get('sleep')) || 0,
          activity: parseInt(fd.get('activity'), 10) || 0,
          recovery: String(fd.get('recovery') || '').trim()
        };
        // Chỉ lưu cân nặng / năng lượng / tâm trạng khi thật sự được nhập
        const kg = parseFloat(fd.get('weight'));
        if (kg) patch.weight = kg;
        ['energy', 'mood'].forEach((f) => {
          if (trackerForm.elements[f].dataset.touched) patch[f] = parseInt(fd.get(f), 10);
        });
        // Lưu đúng ngày ghi trên form, kể cả khi vừa qua nửa đêm
        S.updateDayLog(patch, trackerForm.dataset.date);
        window.Aura.App.toast('Đã lưu nhật ký sức khỏe hôm nay ✓');
        rerender();
      });
    }

    root.querySelectorAll('[data-toggle-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.dataset.toggleGoal;
        S.update('profile', (p) => {
          const list = new Set(p.fitnessGoals || []);
          if (list.has(code)) list.delete(code);
          else list.add(code);
          return { ...p, fitnessGoals: Array.from(list) };
        });
        rerender();
      });
    });

    root.querySelectorAll('[data-toggle-loc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.dataset.toggleLoc;
        S.update('profile', (p) => {
          const list = new Set(p.exerciseLocations || []);
          if (list.has(code)) list.delete(code);
          else list.add(code);
          return { ...p, exerciseLocations: Array.from(list) };
        });
        rerender();
      });
    });

    const fpForm = root.querySelector('#fitness-profile-form');
    if (fpForm) {
      fpForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(fpForm);
        S.update('profile', {
          freeTimeMins: parseInt(fd.get('freeTimeMins'), 10) || 40,
          homeEquipment: String(fd.get('homeEquipment') || '').split(',').map((s) => s.trim()).filter(Boolean),
          limitations: String(fd.get('limitations') || '').trim()
        });
        window.Aura.App.toast('Đã cập nhật hồ sơ tập luyện 🎯');
        rerender();
      });
    }

    if (activeSub === 'nutrition') window.Aura.Views.Wellness.bindNutrition(root, rerender);
    if (activeSub === 'wellness') window.Aura.Views.Wellness.bindMentalWellness(root, rerender);
  }

  return { render, bind, setSub, openExerciseTimerModal };
})();
