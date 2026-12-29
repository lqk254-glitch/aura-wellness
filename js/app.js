/* =========================================================
   Aura — Bộ điều khiển chính, Điều hướng, Giao diện & PWA
   ========================================================= */

window.Aura = window.Aura || {};

window.Aura.App = (function () {
  let currentTab = 'home';
  let modalCleanup = null;
  let toastTimeout = null;
  let toastErrorUntil = 0;
  let renderedDay = null;   // ngày của dữ liệu đang hiển thị
  let formDirty = false;    // đang nhập dở form → không tự render lại
  let lastFocus = null;

  const NAV_TABS = [
    { id: 'home', label: 'Trang chủ', icon: '<svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/></svg>' },
    { id: 'fitness', label: 'Thể chất', icon: '<svg viewBox="0 0 24 24"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>' },
    { id: 'style', label: 'Phong cách', icon: '<svg viewBox="0 0 24 24"><path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>' },
    { id: 'progress', label: 'Tiến độ', icon: '<svg viewBox="0 0 24 24"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>' },
    { id: 'profile', label: 'Hồ sơ', icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>' }
  ];

  // Có trong sidebar Mac; trên iPhone mở từ Trang chủ để thanh dưới vẫn đủ 5 mục
  const TIPS_TAB = { id: 'tips', label: 'Sổ mẹo', icon: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.7 10.7c.7.6 1.2 1.4 1.2 2.3h5c0-.9.5-1.7 1.2-2.3A6 6 0 0 0 12 3z"/></svg>' };

  const TEACH_TAB = { id: 'teach', label: 'Giảng dạy', icon: '<svg viewBox="0 0 24 24"><path d="M12 6.5C10 5 7 4.5 3 4.5v13c4 0 7 .5 9 2 2-1.5 5-2 9-2v-13c-4 0-7 .5-9 2z"/><path d="M12 6.5v13"/></svg>' };

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#101613' : '#557A62');
    document.querySelectorAll('[data-theme-icon]').forEach((el) => {
      el.textContent = theme === 'dark' ? '☀️' : '🌙';
    });
  }

  function toggleTheme() {
    const S = window.Aura.Storage;
    const next = S.get('theme') === 'dark' ? 'light' : 'dark';
    S.set('theme', next);
    applyTheme(next);
    toast(next === 'dark' ? 'Đã bật chế độ Tối Rừng Sâu 🌙' : 'Đã bật chế độ Sáng Xanh Sage 🌿');
    render();
  }

  function navigate(tab, sub) {
    if (window.Aura.Views.Wellness) window.Aura.Views.Wellness.stopWellnessTimers();
    currentTab = tab;
    if (tab === 'fitness' && sub) {
      window.Aura.Views.Fitness.setSub(sub);
    }
    if (tab === 'teach') window.Aura.Views.Teach.setSub(sub || 'today');
    render();
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }

  function toast(message, isError = false) {
    // Lỗi (vd: bộ nhớ đầy) không được để thông báo "Đã lưu" ngay sau đó che mất
    if (!isError && Date.now() < toastErrorUntil) return;
    toastErrorUntil = isError ? Date.now() + 4500 : 0;
    let el = document.getElementById('aura-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'aura-toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.style.display = 'block';
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => { el.style.display = 'none'; }, isError ? 4500 : 2600);
  }

  async function copyText(text, okMessage) {
    try {
      await navigator.clipboard.writeText(text);
      toast(okMessage);
    } catch (_e) {
      toast('Không sao chép được trên trình duyệt này', true);
    }
  }

  function closeModal() {
    if (typeof modalCleanup === 'function') {
      modalCleanup();
      modalCleanup = null;
    }
    const existing = document.getElementById('aura-modal-backdrop');
    if (!existing) return;
    existing.remove();
    document.documentElement.classList.remove('modal-open');
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    lastFocus = null;
    refreshOnNewDay();
  }

  function trapFocus(e, sheet) {
    if (e.key !== 'Tab') return;
    const items = [...sheet.querySelectorAll('button, input, select, textarea, summary, [tabindex="0"]')]
      .filter((el) => !el.disabled && el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === sheet)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function openModal(innerHtml, onBind, onClose) {
    closeModal();
    modalCleanup = onClose || null;
    lastFocus = document.activeElement;
    const backdrop = document.createElement('div');
    backdrop.id = 'aura-modal-backdrop';
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `<div class="modal-sheet" role="dialog" aria-modal="true" tabindex="-1">${innerHtml}</div>`;
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop || e.target.closest('[data-close-modal]')) {
        closeModal();
      }
    });
    document.body.appendChild(backdrop);
    document.documentElement.classList.add('modal-open');
    const sheet = backdrop.querySelector('.modal-sheet');
    sheet.addEventListener('keydown', (e) => trapFocus(e, sheet));
    if (typeof onBind === 'function') onBind(sheet);
    const heading = sheet.querySelector('h2');
    if (heading) sheet.setAttribute('aria-label', heading.textContent);
    sheet.focus({ preventScroll: true });
  }

  function updateNavHighlight() {
    document.querySelectorAll('[data-tab]').forEach((el) => {
      const on = el.dataset.tab === currentTab;
      el.classList.toggle('active', on);
      if (on) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });
    const pct = window.Aura.Storage.getDailyProgressPercent();
    const pill = document.getElementById('sidebar-progress-pct');
    if (pill) pill.textContent = `${pct}% hôm nay`;
  }

  // Khóa nhận dạng phần tử theo data-* để trả lại focus sau khi vẽ lại màn hình
  function focusKey(el) {
    if (!el || !el.matches('button, .check-item, [role="button"]')) return null;
    if (el.id) return `#${CSS.escape(el.id)}`;
    const attr = [...el.attributes].find((a) => a.name.startsWith('data-'));
    return attr ? `[${attr.name}="${CSS.escape(attr.value)}"]` : null;
  }

  // Checklist & thẻ bấm được: dùng được bằng bàn phím và VoiceOver
  function enhanceA11y(container) {
    container.querySelectorAll('.check-item, [role="button"]:not(button)').forEach((el) => {
      el.tabIndex = 0;
      if (el.classList.contains('check-item')) {
        el.setAttribute('role', 'checkbox');
        el.setAttribute('aria-checked', String(el.classList.contains('done')));
      }
      el.addEventListener('keydown', (e) => {
        if (e.target !== el || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        el.click();
      });
    });
    container.querySelectorAll('.chip, .seg-btn, .feeling-tile').forEach((el) => {
      el.setAttribute('aria-pressed', String(el.matches('.selected, .active')));
    });
  }

  function render() {
    const viewMap = {
      home: window.Aura.Views.Home,
      fitness: window.Aura.Views.Fitness,
      style: window.Aura.Views.Style,
      progress: window.Aura.Views.Progress,
      tips: window.Aura.Views.Tips,
      teach: window.Aura.Views.Teach,
      profile: window.Aura.Views.Profile
    };

    const view = viewMap[currentTab] || viewMap.home;
    const container = document.getElementById('app-view');
    if (!container) return;

    const oldSeg = container.querySelector('.segmented');
    const segScroll = oldSeg ? oldSeg.scrollLeft : 0;
    const refocus = container.contains(document.activeElement) ? focusKey(document.activeElement) : null;

    container.innerHTML = view.render();
    renderedDay = window.Aura.Storage.getTodayKey();
    formDirty = false;
    view.bind(container, render);
    enhanceA11y(container);

    // Giữ vị trí cuộn của thanh tab con, và đảm bảo tab đang chọn luôn nhìn thấy
    const seg = container.querySelector('.segmented');
    const activeSeg = seg && seg.querySelector('.seg-btn.active');
    if (activeSeg) {
      const left = activeSeg.offsetLeft - seg.offsetLeft;
      const min = left + activeSeg.offsetWidth + 24 - seg.clientWidth;
      seg.scrollLeft = Math.max(min, Math.min(segScroll, left - 24));
    }
    if (refocus) {
      const el = container.querySelector(refocus);
      if (el) el.focus({ preventScroll: true });
    }

    container.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', () => navigate(el.dataset.nav, el.dataset.sub));
    });
    container.querySelectorAll('[data-open-assistant]').forEach((el) => {
      el.addEventListener('click', () => window.Aura.Views.Assistant.open());
    });

    container.querySelectorAll('[data-paste-health]').forEach((el) => {
      el.addEventListener('click', () => window.Aura.Views.Health.paste());
    });

    updateNavHighlight();
  }

  const modalIsOpen = () => !!document.getElementById('aura-modal-backdrop');

  // iOS giữ app chạy nền qua đêm: sang ngày mới thì vẽ lại, trừ khi đang nhập dở
  function refreshOnNewDay() {
    if (!renderedDay || renderedDay === window.Aura.Storage.getTodayKey()) return;
    if (modalIsOpen() || formDirty) return;
    if (window.Aura.Views.Progress.onNewDay) window.Aura.Views.Progress.onNewDay();
    render();
  }

  async function refreshWeather() {
    if (!window.Aura.Weather) return;
    const updated = await window.Aura.Weather.refreshIfStale();
    if (updated && ['home', 'style'].includes(currentTab) && !modalIsOpen() && !formDirty) render();
  }

  function showUpdateBanner(worker) {
    if (document.getElementById('aura-update')) return;
    const el = document.createElement('div');
    el.id = 'aura-update';
    el.className = 'update-banner';
    el.setAttribute('role', 'status');
    el.innerHTML = '<span>Aura có bản mới</span><button class="btn btn-primary btn-sm" data-update-now>Cập nhật</button><button class="btn-icon" data-update-later aria-label="Để sau">✕</button>';
    el.querySelector('[data-update-later]').addEventListener('click', () => el.remove());
    el.querySelector('[data-update-now]').addEventListener('click', () => {
      // Chỉ tải lại khi người dùng đồng ý, không làm gián đoạn buổi tập / form đang nhập
      navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
      worker.postMessage('SKIP_WAITING');
    });
    document.body.appendChild(el);
  }

  let swRegistration = null;
  let lastUpdateCheck = Date.now();

  function registerSW() {
    if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
      swRegistration = reg;
      if (reg.waiting && navigator.serviceWorker.controller) showUpdateBanner(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const worker = reg.installing;
        if (!worker) return;
        worker.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) showUpdateBanner(worker);
        });
      });
    }).catch(() => {});
    // Lưu ảnh mẫu để xem offline, chạy sau khi app đã mở để không làm chậm việc cài đặt
    navigator.serviceWorker.ready.then((reg) => reg.active.postMessage('CACHE_IMAGES')).catch(() => {});
  }

  function onResume() {
    if (document.visibilityState !== 'visible') return;
    refreshOnNewDay();
    refreshWeather();
    if (swRegistration && Date.now() - lastUpdateCheck > 3600000) {
      lastUpdateCheck = Date.now();
      swRegistration.update().catch(() => {});
    }
  }

  function init() {
    const S = window.Aura.Storage;
    applyTheme(S.get('theme') || 'light');

    S.syncAutoHabits();
    const healthSynced = window.Aura.Sync ? window.Aura.Sync.ingestHealthUrlParams() : null;

    const sidebarNav = document.getElementById('sidebar-nav');
    const bottomNav = document.getElementById('bottom-nav');

    if (sidebarNav) {
      sidebarNav.innerHTML = [NAV_TABS[0], TEACH_TAB, ...NAV_TABS.slice(1, 4), TIPS_TAB, NAV_TABS[4]].map((t) => `
        <button class="sidebar-item" data-tab="${t.id}">
          <span class="nav-icon">${t.icon}</span>
          <span>${t.label}</span>
        </button>
      `).join('');
    }

    if (bottomNav) {
      bottomNav.innerHTML = NAV_TABS.map((t) => `
        <button class="nav-item" data-tab="${t.id}">
          <span class="nav-icon">${t.icon}</span>
          <span>${t.label}</span>
        </button>
      `).join('');
    }

    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.tab));
    });

    document.querySelectorAll('[data-toggle-theme]').forEach((btn) => {
      btn.addEventListener('click', toggleTheme);
    });

    document.querySelectorAll('[data-trigger-assistant]').forEach((btn) => {
      btn.addEventListener('click', () => window.Aura.Views.Assistant.open());
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });

    window.addEventListener('aura:storage-error', () => {
      toast('Bộ nhớ đầy — chưa lưu được. Hãy xóa bớt ảnh tủ đồ hoặc xuất sao lưu.', true);
    });
    document.getElementById('app-view').addEventListener('input', () => { formDirty = true; });
    document.addEventListener('visibilitychange', onResume);
    window.addEventListener('pageshow', (e) => { if (e.persisted) onResume(); });
    setInterval(refreshOnNewDay, 60000);

    // Xin trình duyệt giữ dữ liệu lâu dài, tránh bị tự dọn khi máy đầy
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

    render();
    registerSW();
    refreshWeather();
    if (healthSynced) {
      toast(`Đã nhập: ${healthSynced}`);
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  return { navigate, render, toggleTheme, toast, copyText, refreshWeather, openModal, closeModal };
})();
