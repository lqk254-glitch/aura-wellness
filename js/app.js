/* =========================================================
   Aura — Bộ điều khiển chính, Điều hướng, Giao diện & PWA
   ========================================================= */

window.Aura = window.Aura || {};

window.Aura.App = (function () {
  let currentTab = 'home';
  let modalCleanup = null;
  let toastTimeout = null;

  const NAV_TABS = [
    { id: 'home', label: 'Trang chủ', icon: '<svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/></svg>' },
    { id: 'fitness', label: 'Thể chất', icon: '<svg viewBox="0 0 24 24"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>' },
    { id: 'style', label: 'Phong cách', icon: '<svg viewBox="0 0 24 24"><path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>' },
    { id: 'progress', label: 'Tiến độ', icon: '<svg viewBox="0 0 24 24"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>' },
    { id: 'profile', label: 'Hồ sơ', icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>' }
  ];

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#111613' : '#557A62');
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
    render();
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }

  function toast(message) {
    let el = document.getElementById('aura-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'aura-toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.style.display = 'block';
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => { el.style.display = 'none'; }, 2600);
  }

  function closeModal() {
    if (typeof modalCleanup === 'function') {
      modalCleanup();
      modalCleanup = null;
    }
    const existing = document.getElementById('aura-modal-backdrop');
    if (existing) existing.remove();
  }

  function openModal(innerHtml, onBind, onClose) {
    closeModal();
    modalCleanup = onClose || null;
    const backdrop = document.createElement('div');
    backdrop.id = 'aura-modal-backdrop';
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `<div class="modal-sheet">${innerHtml}</div>`;
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop || e.target.closest('[data-close-modal]')) {
        closeModal();
      }
    });
    document.body.appendChild(backdrop);
    if (typeof onBind === 'function') {
      onBind(backdrop.querySelector('.modal-sheet'));
    }
  }

  function updateNavHighlight() {
    document.querySelectorAll('[data-tab]').forEach((el) => {
      el.classList.toggle('active', el.dataset.tab === currentTab);
    });
    const pct = window.Aura.Storage.getDailyProgressPercent();
    const pill = document.getElementById('sidebar-progress-pct');
    if (pill) pill.textContent = `${pct}% hôm nay`;
  }

  function render() {
    const viewMap = {
      home: window.Aura.Views.Home,
      fitness: window.Aura.Views.Fitness,
      style: window.Aura.Views.Style,
      progress: window.Aura.Views.Progress,
      profile: window.Aura.Views.Profile
    };

    const view = viewMap[currentTab] || viewMap.home;
    const container = document.getElementById('app-view');
    if (!container) return;

    container.innerHTML = view.render();
    view.bind(container, render);

    container.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', () => navigate(el.dataset.nav, el.dataset.sub));
    });
    container.querySelectorAll('[data-open-assistant]').forEach((el) => {
      el.addEventListener('click', () => window.Aura.Views.Assistant.open());
    });

    updateNavHighlight();
  }

  function registerSW() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  function init() {
    const S = window.Aura.Storage;
    applyTheme(S.get('theme') || 'light');

    const healthSynced = window.Aura.Sync ? window.Aura.Sync.ingestHealthUrlParams() : null;

    const sidebarNav = document.getElementById('sidebar-nav');
    const bottomNav = document.getElementById('bottom-nav');

    if (sidebarNav) {
      sidebarNav.innerHTML = NAV_TABS.map((t) => `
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

    render();
    registerSW();
    if (healthSynced) {
      toast(`Đã đồng bộ từ Apple Health: ${healthSynced} ⌚`);
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  return { navigate, render, toggleTheme, toast, openModal, closeModal };
})();
