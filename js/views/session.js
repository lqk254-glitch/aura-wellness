/* =========================================================
   Buổi tập có hướng dẫn (views/session.js)
   Chạy lần lượt các bài, đếm theo giờ thực, giữ sáng màn hình,
   ghi mức tạ × số lần và nhắc lại kết quả buổi trước.
   ========================================================= */

window.Aura = window.Aura || {};
window.Aura.Views = window.Aura.Views || {};

window.Aura.Views.Session = (function () {
  const RING = 2 * Math.PI * 86;
  let audioCtx = null;

  // iOS chỉ cho phát âm thanh nếu AudioContext được mở ngay trong lần chạm
  function unlockAudio() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state !== 'running') audioCtx.resume();
    } catch (_e) {}
  }

  function chime() {
    if (!audioCtx || audioCtx.state !== 'running') return;
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, t);
    osc.frequency.exponentialRampToValueAtTime(660, t + 0.35);
    gain.gain.setValueAtTime(0.16, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(t + 0.8);
  }

  function targetSets(ex, light) {
    const m = ex.sets.match(/(\d+)\s*(hiệp|vòng)/);
    const n = m ? Number(m[1]) : 1;
    return light ? Math.max(1, n - 1) : n;
  }

  const usesKg = (ex) => ex.equipment === 'Tạ đơn';
  const usesReps = (ex) => /lần/.test(ex.sets);
  const defaultReps = (ex) => Number((ex.sets.match(/×\s*(\d+)/) || [])[1]) || null;

  function setText(ex, s) {
    const parts = [];
    if (usesKg(ex) && s.kg) parts.push(`${s.kg.toLocaleString('vi-VN')}kg`);
    if (usesReps(ex) && s.reps) parts.push(`${s.reps} lần`);
    return parts.join(' × ') || '✓';
  }

  function lastSets(exId) {
    const logs = window.Aura.Storage.get('workoutLogs');
    for (let i = logs.length - 1; i >= 0; i--) {
      const e = logs[i].exercises.find((x) => x.id === exId);
      if (e && e.sets.length) return { date: logs[i].date, sets: e.sets };
    }
    return null;
  }

  // "Lần trước (20/12): 10kg × 12 lần · 10kg × 11 lần"
  function lastSummary(exId) {
    const ex = window.Aura.Data.EXERCISES.find((e) => e.id === exId);
    const prev = lastSets(exId);
    if (!ex || !prev || !(usesKg(ex) || usesReps(ex))) return '';
    const [, m, d] = prev.date.split('-');
    return `Lần trước (${Number(d)}/${Number(m)}): ${prev.sets.map((s) => setText(ex, s)).join(' · ')}`;
  }

  function saveLog(state) {
    const exercises = Object.keys(state.logs)
      .filter((id) => state.logs[id].length)
      .map((id) => ({ id, sets: state.logs[id] }));
    if (!exercises.length) return;
    window.Aura.Storage.update('workoutLogs', (l) => [...l, {
      date: state.date, title: state.title, minutes: Math.round(state.activeMs / 60000), exercises,
      ...(state.light ? { light: true } : {})
    }].slice(-400));
  }

  function open(ids, { title, light = false } = {}) {
    const S = window.Aura.Storage;
    const App = window.Aura.App;
    const list = ids.map((id) => window.Aura.Data.EXERCISES.find((e) => e.id === id)).filter(Boolean);
    if (!list.length) return;

    // Buổi tập dở trong ngày thì tiếp tục; buổi dở khác thì cất vào lịch sử để không mất hiệp đã ghi
    const key = list.map((e) => e.id).join('|');
    const today = S.getTodayKey();
    let state = S.get('activeSession');
    const resumed = !!state && state.key === key && state.date === today;
    if (!resumed) {
      if (state) saveLog(state);
      S.set('activeSession', null);
      state = { key, date: today, title: title || list[0].name, idx: 0, logs: {}, activeMs: 0, light };
    }

    let phase = 'work'; // work | rest | done
    let running = false;
    let duration = 0;
    let remaining = 0;
    let endAt = 0;
    let ticker = null;
    let wakeLock = null;
    let finished = false;

    const ex = () => list[state.idx];
    const sets = (e = ex()) => (state.logs[e.id] = state.logs[e.id] || []);
    const isComplete = (e) => sets(e).length >= targetSets(e, light);
    const hasSets = () => list.some((e) => sets(e).length);
    const persist = () => { if (hasSets()) S.set('activeSession', state); };

    function nextIncomplete() {
      for (let i = 1; i < list.length; i++) {
        const j = (state.idx + i) % list.length;
        if (!isComplete(list[j])) return j;
      }
      return -1;
    }

    async function holdScreen() {
      try {
        if (running && !wakeLock && navigator.wakeLock) {
          wakeLock = await navigator.wakeLock.request('screen');
          wakeLock.addEventListener('release', () => { wakeLock = null; });
          if (!running) releaseScreen();
        }
      } catch (_e) { wakeLock = null; }
    }

    function releaseScreen() {
      if (wakeLock) wakeLock.release().catch(() => {});
      wakeLock = null;
    }

    function setPhase(p, sec) {
      phase = p;
      duration = sec * 1000;
      remaining = duration;
    }

    function start(late = 0) {
      running = true;
      remaining = Math.max(0, remaining - late);
      endAt = Date.now() + remaining;
      holdScreen();
    }

    function pause() {
      if (running) remaining = Math.max(0, endAt - Date.now());
      running = false;
      releaseScreen();
    }

    // Cộng thời gian đã trôi của pha hiện tại vào tổng phút vận động
    function bankTime() {
      const left = running ? Math.max(0, endAt - Date.now()) : remaining;
      state.activeMs += duration - left;
    }

    function readyNext() {
      pause();
      if (isComplete(ex())) {
        const n = nextIncomplete();
        if (n < 0) { setPhase('done', 0); return; }
        state.idx = n;
      }
      setPhase('work', ex().durationSec);
    }

    function completeSet(late = 0) {
      const f = readInputs();
      bankTime();
      sets().push(f);
      running = false;
      if (isComplete(ex()) && nextIncomplete() < 0) {
        releaseScreen();
        setPhase('done', 0);
      } else if (ex().restSec > 0 && late < ex().restSec * 1000) {
        setPhase('rest', ex().restSec);
        start(late);
      } else {
        readyNext();
      }
      persist();
    }

    function endRest(late = 0) {
      bankTime();
      const sameExercise = !isComplete(ex());
      readyNext();
      // Cùng bài thì vào hiệp luôn; đổi bài hoặc vừa mở khóa máy thì chờ bạn sẵn sàng
      if (sameExercise && phase === 'work' && late < 2000) start(late);
      persist();
    }

    let sheet = null;
    const $ = (sel) => sheet.querySelector(sel);

    function readInputs() {
      const kg = parseFloat($('#s-kg').value);
      const reps = parseInt($('#s-reps').value, 10);
      return {
        kg: usesKg(ex()) && kg > 0 ? kg : null,
        reps: usesReps(ex()) && reps > 0 ? reps : null
      };
    }

    let filledFor = '';

    // Chỉ điền lại khi sang hiệp / bài khác, để không ghi đè số bạn vừa gõ
    function fillInputs() {
      const done = sets();
      const now = `${state.idx}|${phase}|${done.length}`;
      if (now === filledFor) return;
      filledFor = now;
      const prev = lastSets(ex().id);
      const from = phase === 'rest' && done.length
        ? done[done.length - 1]
        : done[done.length - 1] || (prev && prev.sets[0]) || { reps: defaultReps(ex()) };
      $('#s-kg').value = from.kg || '';
      $('#s-reps').value = from.reps || '';
    }

    const fmt = (ms) => {
      const sec = Math.ceil(ms / 1000);
      return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    };

    function paintTimer() {
      const left = running ? Math.max(0, endAt - Date.now()) : remaining;
      $('#s-digits').textContent = phase === 'done' ? 'Xong' : fmt(left);
      $('#s-ring').setAttribute('stroke-dashoffset', String(duration ? RING * (1 - left / duration) : 0));
    }

    // Vẽ lại phần thay đổi theo trạng thái ngay trong modal (không gọi lại openModal)
    function paint() {
      const e = ex();
      const done = sets();
      const total = targetSets(e, light);
      const resting = phase === 'rest';
      const isDone = phase === 'done';

      $('#s-name').textContent = e.name;
      $('#s-sub').textContent = `Bài ${state.idx + 1}/${list.length} · ${e.muscles}`;
      const badge = $('#s-badge');
      badge.className = `badge ${resting ? 'badge-sleep' : ''}`;
      badge.textContent = isDone ? 'Hoàn thành cả buổi'
        : resting ? `Nghỉ · đã xong ${done.length}/${total} hiệp`
          : `Hiệp ${done.length + 1}/${Math.max(total, done.length + 1)}`;
      $('#s-status').textContent = isDone ? 'Làm tốt lắm!' : running ? (resting ? 'Thả lỏng, thở sâu' : 'Giữ nhịp thở đều') : remaining === duration ? 'Sẵn sàng' : 'Đang tạm dừng';
      $('#s-ring').setAttribute('stroke', resting ? 'var(--sleep)' : 'var(--sage)');

      $('#s-toggle').hidden = isDone;
      $('#s-toggle').textContent = running ? 'Tạm dừng' : remaining < duration ? 'Tiếp tục' : 'Bắt đầu';
      $('#s-next').hidden = isDone;
      $('#s-next').textContent = resting ? 'Bỏ qua nghỉ' : 'Xong hiệp';
      $('#s-undo').hidden = !done.length;

      const showInputs = usesKg(e) || usesReps(e);
      $('#s-inputs').hidden = !showInputs;
      $('#s-kg-field').hidden = !usesKg(e);
      $('#s-reps-field').hidden = !usesReps(e);
      $('#s-inputs-label').textContent = resting || isDone ? 'Hiệp vừa xong' : 'Hiệp này';
      $('#s-prev').textContent = lastSummary(e.id);
      $('#s-suggest').textContent = light ? '' : window.Aura.Views.History.suggestText(e);
      $('#s-sets').innerHTML = done.map((s, i) => `<span class="badge badge-muted">${i + 1}. ${setText(e, s)}</span>`).join('');

      $('#s-list').innerHTML = list.length < 2 ? '' : list.map((x, i) => `
        <button type="button" class="chip ${i === state.idx ? 'selected' : ''}" data-s-go="${i}" aria-pressed="${i === state.idx}">${isComplete(x) ? '✓ ' : ''}${x.name}</button>
      `).join('');
      $('#s-steps').innerHTML = e.steps.map((t) => `<li>${t}</li>`).join('');
      $('#s-tip').textContent = e.tip;
      $('#s-finish').textContent = hasSets() ? 'Kết thúc & lưu buổi tập' : 'Đánh dấu đã tập (+10 phút)';
      fillInputs();
      paintTimer();
    }

    function tick() {
      if (!running) return;
      const late = Date.now() - endAt;
      if (late < 0) { paintTimer(); return; }
      chime();
      if (phase === 'work') completeSet(late);
      else endRest(late);
      paint();
    }

    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      tick();
      holdScreen();
    };

    function cleanup() {
      clearInterval(ticker);
      document.removeEventListener('visibilitychange', onVisible);
      if (!finished && hasSets()) {
        bankTime();
        persist();
        App.toast('Đã giữ buổi tập dở — mở lại trong hôm nay để tiếp tục');
      }
      running = false;
      releaseScreen();
    }

    function finish() {
      if (phase !== 'done') bankTime();
      let minutes = 10;
      let prCount = 0;
      if (hasSets()) {
        // Tập không bật đồng hồ thì ước tính theo số hiệp
        const est = list.reduce((a, e) => a + sets(e).length * (e.durationSec + e.restSec), 0) * 1000;
        state.activeMs = Math.max(state.activeMs, est * 0.6);
        minutes = Math.max(1, Math.round(state.activeMs / 60000));
        saveLog(state);
        prCount = window.Aura.Views.History.analyze(S.get('workoutLogs')).broken.pop().length;
      }
      S.set('activeSession', null);
      S.updateDayLog((l) => ({ ...l, activity: (l.activity || 0) + minutes, workoutDone: true }));
      finished = true;
      App.closeModal();
      App.toast(prCount ? `Đã lưu buổi tập · ${prCount} kỷ lục mới!` : `Đã lưu buổi tập (+${minutes} phút vận động)`);
      App.render();
    }

    App.openModal(`
      <div class="stack-md">
        <div class="row-between">
          <div>
            <h2 class="section-title" id="s-name" style="font-size:19px;"></h2>
            <div class="tiny" id="s-sub"></div>
          </div>
          <button class="btn-icon" data-close-modal="1" aria-label="Đóng">✕</button>
        </div>

        <div class="session-list" id="s-list"></div>

        <div class="card-soft" style="text-align:center;">
          <span id="s-badge" class="badge" aria-live="polite"></span>
          <div class="timer-ring-wrap">
            <svg class="timer-ring-svg" viewBox="0 0 200 200" aria-hidden="true">
              <circle cx="100" cy="100" r="86" fill="none" stroke="var(--border)" stroke-width="11"></circle>
              <circle id="s-ring" cx="100" cy="100" r="86" fill="none" stroke-width="11" stroke-linecap="round" stroke-dasharray="${RING}"></circle>
            </svg>
            <div class="timer-center">
              <div id="s-digits" class="timer-digits"></div>
              <div id="s-status" class="tiny"></div>
            </div>
          </div>
          <div class="row-wrap" style="justify-content:center; margin-top:6px;">
            <button class="btn btn-primary" id="s-toggle"></button>
            <button class="btn btn-soft" id="s-next"></button>
          </div>
        </div>

        <div class="stack-xs">
          <div id="s-inputs" class="session-inputs">
            <span class="tiny" id="s-inputs-label"></span>
            <label class="field-box" id="s-kg-field"><span class="tiny">Mức tạ (kg)</span>
              <input id="s-kg" type="number" inputmode="decimal" min="0" max="200" step="0.5" placeholder="0"></label>
            <label class="field-box" id="s-reps-field"><span class="tiny">Số lần</span>
              <input id="s-reps" type="number" inputmode="numeric" min="0" max="200" placeholder="0"></label>
          </div>
          <div class="tiny" id="s-prev"></div>
          <div class="tiny" id="s-suggest" style="color:var(--text-secondary);"></div>
          <div class="row-wrap"><span id="s-sets" class="row-wrap"></span>
            <button class="tiny" id="s-undo" style="padding:8px; font-weight:600;">Xóa hiệp cuối</button></div>
        </div>

        <details>
          <summary style="font-weight:600; font-size:14px;">Hướng dẫn kỹ thuật</summary>
          <ol id="s-steps" class="session-steps"></ol>
          <div id="s-tip" class="card-soft" style="font-size:13px;"></div>
        </details>

        <button class="btn btn-primary" id="s-finish" style="width:100%;"></button>
      </div>
    `, (el) => {
      sheet = el;
      readyNext();
      paint();
      ticker = setInterval(tick, 250);
      document.addEventListener('visibilitychange', onVisible);
      if (resumed) App.toast('Tiếp tục buổi tập đang dở');

      $('#s-toggle').addEventListener('click', () => {
        unlockAudio();
        if (running) pause();
        else start();
        paint();
      });
      $('#s-next').addEventListener('click', () => {
        unlockAudio();
        if (phase === 'work') completeSet();
        else endRest();
        paint();
      });
      $('#s-undo').addEventListener('click', () => {
        sets().pop();
        pause();
        setPhase('work', ex().durationSec);
        if (hasSets()) persist();
        else S.set('activeSession', null);
        paint();
      });
      $('#s-list').addEventListener('click', (e) => {
        const b = e.target.closest('[data-s-go]');
        if (!b) return;
        if (phase !== 'done') bankTime();
        pause();
        state.idx = Number(b.dataset.sGo);
        setPhase('work', ex().durationSec);
        paint();
      });
      // Trong lúc nghỉ, sửa số kg / số lần là sửa hiệp vừa xong
      ['#s-kg', '#s-reps'].forEach((id) => $(id).addEventListener('input', () => {
        if (phase === 'work' || !sets().length) return;
        sets()[sets().length - 1] = readInputs();
        persist();
        $('#s-sets').innerHTML = sets().map((s, i) => `<span class="badge badge-muted">${i + 1}. ${setText(ex(), s)}</span>`).join('');
      }));
      $('#s-finish').addEventListener('click', finish);
    }, cleanup);
  }

  return { open, lastSummary };
})();
