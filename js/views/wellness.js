/* =========================================================
   GIAI ĐOẠN 5 — DINH DƯỠNG & CHĂM SÓC TINH THẦN (views/wellness.js)
   Thực đơn Việt lành mạnh, Danh sách đi chợ, Nhật ký bữa ăn,
   Check-in tâm trạng, Bài tập thở, Hẹn giờ thiền & Nhật ký biết ơn.
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.Wellness = (function () {
  const esc = window.Aura.esc;
  let dietFilter = 'Tất cả';
  let allergyFilter = '';
  let breathMode = 'box';
  let breathRunning = false;
  let breathTimer = null;

  let medTotalSec = 300;
  let medRemSec = 300;
  let medRunning = false;
  let medTimer = null;

  function stopWellnessTimers() {
    if (breathTimer) { clearTimeout(breathTimer); breathTimer = null; }
    breathRunning = false;
    if (medTimer) { clearInterval(medTimer); medTimer = null; }
    medRunning = false;
  }

  const vi = (n) => n.toLocaleString('vi-VN');

  // ---- Calo & Đạm hôm nay ----
  function renderNutritionProgress(log, profile) {
    const S = window.Aura.Storage;
    const t = S.nutritionTargets(profile);
    const sum = S.nutritionTotals(log);
    const kcalNote = sum.kcal < t.kcalLow ? `Còn ${vi(t.kcalLow - sum.kcal)} kcal tới vùng mục tiêu`
      : sum.kcal <= t.kcalHigh ? 'Đang trong vùng mục tiêu' : `Vượt vùng mục tiêu ${vi(sum.kcal - t.kcalHigh)} kcal`;
    const proteinNote = sum.protein < t.protein ? `Còn ${vi(t.protein - sum.protein)}g` : 'Đã đủ đạm hôm nay';
    const row = (label, value, goal, unit, max, color, note, mark) => `
      <div class="nutri-row">
        <div class="row-between"><strong>${label}</strong><span class="nutri-value"><b>${vi(value)}</b> / ${goal}${unit}</span></div>
        <div class="progress-track nutri-track" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${Math.min(value, max)}" aria-valuetext="${vi(value)}${unit}. ${note}">
          <div class="progress-fill" style="width:${Math.min(100, (value / max) * 100).toFixed(1)}%; background:${color};"></div>
          ${mark ? `<span class="nutri-mark" style="left:${mark.toFixed(1)}%;"></span>` : ''}
        </div>
        <div class="tiny">${note}</div>
      </div>`;
    return `
      <section class="card stack-sm" id="nutrition-today">
        <h2 class="section-title">Dinh dưỡng hôm nay</h2>
        ${row('Calo', sum.kcal, `${vi(t.kcalLow)}–${vi(t.kcalHigh)}`, ' kcal', t.kcalHigh, sum.kcal > t.kcalHigh ? 'var(--activity)' : 'var(--sage)', kcalNote, (t.kcalLow / t.kcalHigh) * 100)}
        ${row('Đạm', sum.protein, vi(t.protein), 'g', t.protein, 'var(--water)', proteinNote)}
        ${sum.unknown ? `<div class="tiny">${sum.unknown} món chưa có số calo nên chưa được cộng.</div>` : ''}
        <div class="tiny">Ước tính theo hồ sơ ${vi(profile.weightKg)}kg → ${vi(profile.targetWeightKg)}kg, tự điều chỉnh khi cân nặng thay đổi.</div>
      </section>`;
  }

  function renderMealLog(log) {
    const S = window.Aura.Storage;
    const meals = (log.meals || []).map(S.normalizeMeal);
    return `
      <section class="card stack-sm">
        <div class="row-between">
          <h2 class="section-title">Nhật ký bữa ăn (${meals.length})</h2>
          <button class="btn btn-soft btn-sm" data-add-water-meal="0.3">+300ml nước</button>
        </div>
        <div class="stack-xs">
          ${meals.length ? meals.map((m, idx) => `
            <div class="row-between card-soft meal-row">
              <div style="min-width:0;">
                <div class="meal-name">${esc(m.name)}</div>
                <div class="tiny">${[m.time, m.kcal === null ? 'chưa có calo' : `${vi(m.kcal)} kcal`, m.protein === null ? '' : `${vi(m.protein)}g đạm`].filter(Boolean).join(' · ')}</div>
              </div>
              <button class="tiny meal-del" data-del-meal="${idx}" aria-label="Xóa ${esc(m.name)}">Xóa</button>
            </div>`).join('') : '<div class="tiny">Chưa ghi bữa nào. Chạm một món bên dưới để thêm nhanh.</div>'}
        </div>
        <div class="quick-foods" role="group" aria-label="Thêm nhanh món Việt">
          ${window.Aura.Data.QUICK_FOODS.map((q, i) => `<button class="chip" data-quick-food="${i}">${q.name} <span class="tiny">${q.kcal}</span></button>`).join('')}
        </div>
        <form id="custom-meal-form" class="meal-form">
          <input class="input" name="meal" maxlength="120" aria-label="Tên món" placeholder="Món khác, vd: Bún riêu" required>
          <input class="input" name="kcal" type="number" inputmode="numeric" min="0" max="5000" aria-label="Calo, không bắt buộc" placeholder="kcal">
          <input class="input" name="protein" type="number" inputmode="decimal" min="0" max="400" step="0.1" aria-label="Đạm (gam), không bắt buộc" placeholder="Đạm (g)">
          <button class="btn btn-primary" type="submit">Thêm</button>
        </form>
        <div class="tiny">Số trên món thêm nhanh là kcal ước tính cho một khẩu phần. Kcal và đạm khi nhập tay không bắt buộc.</div>
      </section>`;
  }

  // ---- BƯỚC 5.1: DINH DƯỠNG ----
  function renderNutrition() {
    const S = window.Aura.Storage;
    const D = window.Aura.Data;
    const profile = S.get('profile');
    const log = S.getDayLog();
    const grocery = S.get('groceryList');

    const excludedAllergens = allergyFilter.toLowerCase().split(',').map((s) => s.trim()).filter(Boolean);
    const filteredMeals = D.MEALS.filter((m) => {
      if (dietFilter === 'Món chay' && !m.veg) return false;
      if (dietFilter === 'Món mặn' && m.veg) return false;
      if (excludedAllergens.some((a) => m.allergens.includes(a))) return false;
      return true;
    });

    const slots = ['Bữa sáng', 'Bữa trưa', 'Bữa tối', 'Bữa phụ'];

    return `
      <div class="stack-md">
        ${renderNutritionProgress(log, profile)}

        ${renderMealLog(log)}

        <section class="card stack-sm">
          <div class="row-between">
            <div>
              <div class="section-eyebrow">Ăn uống lành mạnh chuẩn vị Việt</div>
              <h2 class="section-title">Gợi ý thực đơn hằng ngày</h2>
            </div>
            <span class="badge badge-water">💧 ${Number(log.water || 0).toFixed(2)} / ${profile.waterTargetL}L</span>
          </div>

          <div class="row-wrap">
            ${['Tất cả', 'Món chay', 'Món mặn'].map((f) => `
              <button class="chip ${dietFilter === f ? 'selected' : ''}" data-diet-filter="${f}">${f}</button>
            `).join('')}
            <input class="input" id="allergy-input" style="max-width:240px; padding:7px 11px; font-size:13px;" placeholder="Tránh dị ứng (vd: sữa, tôm, đậu nành)" value="${esc(allergyFilter)}">
          </div>
        </section>

        <div class="grid-2 grid-stack">
          ${slots.map((slot) => {
            const items = filteredMeals.filter((m) => m.slot === slot);
            return `
              <section class="card stack-sm">
                <h3 class="section-title">${slot}</h3>
                ${items.length === 0 ? '<div class="tiny">Không có món phù hợp bộ lọc hiện tại.</div>' : items.map((m) => `
                  <div class="card-soft stack-xs">
                    <div style="font-weight:600; font-size:13.8px;">${m.name}</div>
                    <div class="tiny">${m.en}</div>
                    <div class="row-wrap" style="margin-top:4px; justify-content:space-between;">
                      <span class="badge badge-muted">${m.kcal} kcal · ${m.protein}g đạm</span>
                      <button class="btn btn-soft btn-sm" data-log-meal="${m.id}" aria-label="Thêm ${m.name} vào nhật ký">Thêm vào nhật ký</button>
                    </div>
                  </div>
                `).join('')}
              </section>
            `;
          }).join('')}
        </div>

        <section class="card stack-sm">
          <div class="row-between">
            <h3 class="section-title">🛒 Danh sách đi chợ</h3>
            <span class="tiny">Đã mua ${grocery.filter((g) => g.done).length}/${grocery.length}</span>
          </div>
          <div class="stack-xs">
            ${grocery.map((g) => `
              <div class="check-item ${g.done ? 'done' : ''}" data-groc-toggle="${esc(g.id)}">
                <div class="check-box">${g.done ? '✓' : ''}</div>
                <div style="flex:1;">
                  <div class="check-title">${esc(g.name)}</div>
                  <div class="check-meta">${esc(g.category)}</div>
                </div>
              </div>
            `).join('')}
          </div>
          <form id="grocery-add-form" class="row" style="margin-top:6px;">
            <input class="input" name="item" placeholder="Thêm thực phẩm cần mua..." required>
            <button class="btn btn-soft btn-sm" type="submit">+ Thêm</button>
          </form>
        </section>
      </div>
    `;
  }

  function bindNutrition(root, rerender) {
    const S = window.Aura.Storage;

    root.querySelectorAll('[data-diet-filter]').forEach((b) => {
      b.addEventListener('click', () => {
        dietFilter = b.dataset.dietFilter;
        rerender();
      });
    });

    const allergyIn = root.querySelector('#allergy-input');
    if (allergyIn) {
      allergyIn.addEventListener('change', (e) => {
        allergyFilter = e.target.value;
        rerender();
      });
    }

    root.querySelectorAll('[data-log-meal]').forEach((b) => {
      b.addEventListener('click', () => {
        const meal = window.Aura.Data.MEALS.find((m) => m.id === b.dataset.logMeal);
        S.addMeal(meal);
        window.Aura.App.toast(`Đã thêm · ${meal.kcal} kcal, ${meal.protein}g đạm`);
        rerender();
      });
    });

    root.querySelectorAll('[data-quick-food]').forEach((b) => {
      b.addEventListener('click', () => {
        const food = window.Aura.Data.QUICK_FOODS[Number(b.dataset.quickFood)];
        S.addMeal(food);
        window.Aura.App.toast(`Đã thêm ${food.name}`);
        rerender();
      });
    });

    root.querySelectorAll('[data-del-meal]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = parseInt(b.dataset.delMeal, 10);
        S.updateDayLog((l) => {
          const next = [...(l.meals || [])];
          next.splice(idx, 1);
          return { ...l, meals: next };
        });
        rerender();
      });
    });

    const addWaterBtn = root.querySelector('[data-add-water-meal]');
    if (addWaterBtn) {
      addWaterBtn.addEventListener('click', () => {
        S.updateDayLog((l) => ({ ...l, water: Math.round(((l.water || 0) + 0.3) * 100) / 100 }));
        window.Aura.App.toast('Đã cộng +300ml nước 💧');
        rerender();
      });
    }

    const customMealForm = root.querySelector('#custom-meal-form');
    if (customMealForm) {
      customMealForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(customMealForm);
        const name = fd.get('meal').trim();
        if (!name) return;
        S.addMeal({ name, kcal: fd.get('kcal'), protein: fd.get('protein') });
        window.Aura.App.toast('Đã thêm bữa ăn 🍽️');
        rerender();
      });
    }

    root.querySelectorAll('[data-groc-toggle]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.dataset.grocToggle;
        S.update('groceryList', (list) => list.map((g) => g.id === id ? { ...g, done: !g.done } : g));
        rerender();
      });
    });

    const grocForm = root.querySelector('#grocery-add-form');
    if (grocForm) {
      grocForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = new FormData(grocForm).get('item').trim();
        if (!val) return;
        S.update('groceryList', (list) => [...list, { id: 'g_' + Date.now(), name: val, done: false, category: 'Tùy thêm' }]);
        rerender();
      });
    }
  }

  // ---- BƯỚC 5.2: CHĂM SÓC TINH THẦN ----
  function renderMentalWellness() {
    const S = window.Aura.Storage;
    const D = window.Aura.Data;
    const log = S.getDayLog();
    const ws = S.get('wellnessSettings');
    const quote = D.ENCOURAGEMENTS[(new Date().getDate() + 2) % D.ENCOURAGEMENTS.length];

    const mm = String(Math.floor(medRemSec / 60)).padStart(2, '0');
    const ss = String(medRemSec % 60).padStart(2, '0');

    return `
      <div class="stack-md">
        <section class="card stack-sm">
          <div class="section-eyebrow">Chăm sóc tinh thần & Cân bằng</div>
          <p style="margin:0; font-family:var(--font-serif); font-size:17px; color:var(--text);">"${quote}"</p>
          <div class="row-wrap" style="padding-top:6px;">
            <span class="tiny">Check-in tâm trạng nhanh:</span>
            ${[
              { v: 9, lbl: '😄 Rất tốt' },
              { v: 8, lbl: '😌 Bình an' },
              { v: 6, lbl: '😐 Bình thường' },
              { v: 4, lbl: '😔 Căng thẳng / Mệt' }
            ].map((m) => `
              <button class="chip ${log.mood === m.v ? 'selected' : ''}" data-mood-pick="${m.v}">${m.lbl}</button>
            `).join('')}
          </div>
        </section>

        <div class="grid-2">
          <section class="card stack-sm">
            <div class="row-between">
              <div>
                <div class="section-eyebrow">Bài tập thở hướng dẫn</div>
                <h3 class="section-title">Thư giãn hệ thần kinh</h3>
              </div>
              <div class="row" style="gap:4px;">
                <button class="chip ${breathMode === 'box' ? 'selected' : ''}" style="padding:4px 9px; font-size:11.5px;" data-bmode="box">Hộp 4-4-4-4</button>
                <button class="chip ${breathMode === 'calm' ? 'selected' : ''}" style="padding:4px 9px; font-size:11.5px;" data-bmode="calm">Ngủ ngon 4-7-8</button>
              </div>
            </div>

            <div class="breath-stage">
              <div id="breath-orb" class="breath-orb">Sẵn sàng</div>
              <div id="breath-cue" class="tiny">Nhấn Bắt đầu và hít thở chậm theo vòng tròn.</div>
              <button class="btn btn-primary" id="btn-breath-toggle">${breathRunning ? 'Dừng bài thở' : '▶ Bắt đầu thở'}</button>
            </div>
          </section>

          <section class="card stack-sm" style="justify-content:space-between;">
            <div class="stack-sm">
              <div class="section-eyebrow">Chánh niệm</div>
              <h3 class="section-title">Đồng hồ thiền</h3>
              <div class="row-wrap">
                ${[3, 5, 10, 15].map((mins) => `
                  <button class="chip ${medTotalSec === mins * 60 ? 'selected' : ''}" data-med-min="${mins}">${mins} phút</button>
                `).join('')}
              </div>
            </div>

            <div style="text-align:center; padding:18px 0;">
              <div id="med-digits" class="timer-digits">${mm}:${ss}</div>
              <div class="tiny" style="margin-top:4px;">Ngồi thẳng lưng, thả lỏng vai và hàm</div>
            </div>

            <div class="row-wrap" style="justify-content:center;">
              <button class="btn btn-primary" id="btn-med-toggle">${medRunning ? '⏸ Tạm dừng' : '▶ Bắt đầu'}</button>
              <button class="btn btn-outline" id="btn-med-reset">↺ Đặt lại</button>
            </div>
          </section>
        </div>

        <div class="grid-home-split">
          <section class="card stack-sm">
            <div>
              <div class="section-eyebrow">Suy ngẫm mỗi ngày</div>
              <h3 class="section-title">Nhật ký biết ơn</h3>
            </div>
            <form id="gratitude-form" class="stack-xs">
              <textarea class="textarea" name="entry" placeholder="Hôm nay có một điều nhỏ nào khiến Khanh thấy vui hoặc biết ơn?" required></textarea>
              <button class="btn btn-primary btn-sm" style="align-self:flex-start;" type="submit">+ Lưu ghi chú</button>
            </form>
            <div class="stack-xs">
              ${(log.gratitude || []).length === 0
                ? '<div class="tiny">Chưa có dòng nào hôm nay — chỉ 1 câu ngắn cũng giúp giải tỏa căng thẳng.</div>'
                : (log.gratitude || []).map((g) => `<div class="card-soft" style="font-size:13.5px;">🌿 ${esc(g)}</div>`).join('')}
            </div>
          </section>

          <form id="wellness-schedule-form" class="card stack-sm">
            <div>
              <div class="section-eyebrow">Vệ sinh giấc ngủ & Màn hình</div>
              <h3 class="section-title">Mục tiêu Screen-time & Lịch ngủ</h3>
            </div>
            <div class="field">
              <label>Giới hạn dùng điện thoại giải trí mỗi ngày (phút)</label>
              <input class="input" type="number" name="screenTimeGoalMin" value="${ws.screenTimeGoalMin}">
            </div>
            <div class="field">
              <label>Thời gian màn hình đã ghi nhận hôm nay (phút)</label>
              <input class="input" type="number" name="screenTimeMin" value="${log.screenTimeMin || 0}">
            </div>
            <div class="grid-2">
              <div class="field">
                <label>🌙 Giờ đi ngủ</label>
                <input class="input" type="time" name="bedtime" value="${esc(ws.bedtime)}">
              </div>
              <div class="field">
                <label>🌅 Giờ thức dậy</label>
                <input class="input" type="time" name="wakeTime" value="${esc(ws.wakeTime)}">
              </div>
            </div>
            <button class="btn btn-soft" type="submit">Lưu lịch sinh hoạt</button>
          </form>
        </div>
      </div>
    `;
  }

  function bindMentalWellness(root, rerender) {
    const S = window.Aura.Storage;

    root.querySelectorAll('[data-mood-pick]').forEach((b) => {
      b.addEventListener('click', () => {
        S.updateDayLog({ mood: parseInt(b.dataset.moodPick, 10) });
        window.Aura.App.toast('Đã lưu check-in tâm trạng 🌿');
        rerender();
      });
    });

    root.querySelectorAll('[data-bmode]').forEach((b) => {
      b.addEventListener('click', () => {
        stopWellnessTimers();
        breathMode = b.dataset.bmode;
        rerender();
      });
    });

    const breathBtn = root.querySelector('#btn-breath-toggle');
    if (breathBtn) {
      breathBtn.addEventListener('click', () => {
        const orb = root.querySelector('#breath-orb');
        const cue = root.querySelector('#breath-cue');
        if (breathRunning) {
          stopWellnessTimers();
          if (orb) { orb.className = 'breath-orb'; orb.textContent = 'Sẵn sàng'; }
          if (cue) cue.textContent = 'Đã tạm dừng bài thở.';
          breathBtn.textContent = '▶ Bắt đầu thở';
          return;
        }
        breathRunning = true;
        breathBtn.textContent = 'Dừng bài thở';
        const steps = breathMode === 'box'
          ? [
              { cls: 'inhale', text: 'Hít vào', hint: 'Hít vào chậm rãi bằng mũi (4 giây)', ms: 4000 },
              { cls: 'hold', text: 'Giữ hơi', hint: 'Giữ hơi nhẹ nhàng (4 giây)', ms: 4000 },
              { cls: 'exhale', text: 'Thở ra', hint: 'Thở ra từ từ thả lỏng vai (4 giây)', ms: 4000 },
              { cls: '', text: 'Nghỉ', hint: 'Thư giãn nhẹ (4 giây)', ms: 4000 }
            ]
          : [
              { cls: 'inhale', text: 'Hít vào', hint: 'Hít vào êm bằng mũi (4 giây)', ms: 4000 },
              { cls: 'hold', text: 'Giữ hơi', hint: 'Giữ hơi dịu nhẹ (7 giây)', ms: 7000 },
              { cls: 'exhale', text: 'Thở ra', hint: 'Thở ra chậm qua miệng (8 giây)', ms: 8000 }
            ];

        let idx = 0;
        function runStep() {
          if (!breathRunning || !document.getElementById('breath-orb')) {
            breathRunning = false;
            return;
          }
          const st = steps[idx % steps.length];
          const o = document.getElementById('breath-orb');
          const c = document.getElementById('breath-cue');
          o.className = 'breath-orb ' + st.cls;
          o.textContent = st.text;
          c.textContent = st.hint;
          idx++;
          breathTimer = setTimeout(runStep, st.ms);
        }
        runStep();
      });
    }

    root.querySelectorAll('[data-med-min]').forEach((b) => {
      b.addEventListener('click', () => {
        if (medTimer) clearInterval(medTimer);
        medRunning = false;
        medTotalSec = parseInt(b.dataset.medMin, 10) * 60;
        medRemSec = medTotalSec;
        rerender();
      });
    });

    const medToggle = root.querySelector('#btn-med-toggle');
    if (medToggle) {
      medToggle.addEventListener('click', () => {
        if (medRunning) {
          clearInterval(medTimer);
          medRunning = false;
          medToggle.textContent = '▶ Bắt đầu';
        } else {
          medRunning = true;
          medToggle.textContent = '⏸ Tạm dừng';
          // Tính theo giờ thực: vẫn đúng khi iPhone khóa màn hình rồi mở lại
          const endAt = Date.now() + medRemSec * 1000;
          medTimer = setInterval(() => {
            medRemSec = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
            const el = document.getElementById('med-digits');
            if (!el) { clearInterval(medTimer); medRunning = false; return; }
            if (medRemSec <= 0) {
              clearInterval(medTimer);
              medRunning = false;
              medRemSec = 0;
              el.textContent = '00:00';
              window.Aura.App.toast('Hoàn thành phiên thiền — tuyệt vời lắm 🧘');
              return;
            }
            el.textContent = `${String(Math.floor(medRemSec / 60)).padStart(2, '0')}:${String(medRemSec % 60).padStart(2, '0')}`;
          }, 500);
        }
      });
    }

    const medReset = root.querySelector('#btn-med-reset');
    if (medReset) {
      medReset.addEventListener('click', () => {
        if (medTimer) clearInterval(medTimer);
        medRunning = false;
        medRemSec = medTotalSec;
        rerender();
      });
    }

    const gratForm = root.querySelector('#gratitude-form');
    if (gratForm) {
      gratForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const entry = new FormData(gratForm).get('entry').trim();
        if (!entry) return;
        S.updateDayLog((l) => ({ ...l, gratitude: [entry, ...(l.gratitude || [])] }));
        window.Aura.App.toast('Đã lưu nhật ký biết ơn 🌿');
        rerender();
      });
    }

    const wsForm = root.querySelector('#wellness-schedule-form');
    if (wsForm) {
      wsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(wsForm);
        S.update('wellnessSettings', {
          screenTimeGoalMin: parseInt(fd.get('screenTimeGoalMin'), 10) || 120,
          bedtime: fd.get('bedtime') || '23:00',
          wakeTime: fd.get('wakeTime') || '06:30'
        });
        S.updateDayLog({ screenTimeMin: parseInt(fd.get('screenTimeMin'), 10) || 0 });
        window.Aura.App.toast('Đã lưu mục tiêu giấc ngủ & màn hình 🌙');
        rerender();
      });
    }
  }

  return {
    renderNutrition,
    bindNutrition,
    renderMentalWellness,
    bindMentalWellness,
    stopWellnessTimers
  };
})();
