/* =========================================================
   Bước 1.2 — Hệ thống lưu trữ cục bộ (storage.js)
   Lưu hồ sơ, nhật ký ngày, thói quen, bài tập, tủ đồ, bữa ăn,
   chăm sóc cá nhân, nhật ký biết ơn, chủ đề và cài đặt.
   ========================================================= */

window.Aura = window.Aura || {};

// Escape mọi nội dung do người dùng / file nhập / AI cung cấp trước khi chèn vào innerHTML
window.Aura.esc = function (v) {
  return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
};

window.Aura.Storage = (function () {
  const PREFIX = 'aura_v1_';

  function isoDate(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  const DEFAULTS = {
    profile: {
      name: 'Khanh',
      age: 27,
      gender: 'Nam',
      heightCm: 174,
      weightKg: 95,
      targetWeightKg: 82,
      country: 'Việt Nam',
      city: 'TP. Hồ Chí Minh',
      fitnessGoals: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
      exerciseLocations: ['A', 'D'],
      homeEquipment: ['Tạ đơn', 'Dây kháng lực', 'Xà đơn'],
      freeTimeMins: 40,
      limitations: 'Ưu tiên bài tập ít chấn động khớp gối; chú trọng cải thiện tư thế lưng và vai.',
      fashionStyles: ['A', 'B', 'C', 'H'],
      preferredColors: ['Xanh Sage', 'Xanh Navy', 'Kem / Trắng ngà', 'Xám than', 'Xanh rêu'],
      comfortPriority: 'Cao — thoáng mát & đứng form',
      budgetLevel: 'Tầm trung (Tối ưu giá trị)',
      designTheme: 'A',
      waterTargetL: 3.0,
      stepsTarget: 8500,
      sleepTargetH: 7.5,
      activityTargetM: 40,
      dietType: 'Ăn mặn cân bằng',
      allergies: '',
      foodLikes: 'Phở gà, ức gà, cá, trứng, rau luộc, trái cây ít đường'
    },

    theme: 'light',

    habits: [
      { id: 'h_water', title: 'Uống đủ 3.0L nước trong ngày', category: 'Cấp nước', icon: '💧' },
      { id: 'h_walk', title: 'Đạt 8.500 bước chân / đi bộ ngoài trời', category: 'Vận động', icon: '👟' },
      { id: 'h_workout', title: 'Hoàn thành buổi tập sức mạnh hoặc giãn cơ', category: 'Thể chất', icon: '🏋️' },
      { id: 'h_protein', title: 'Ăn ưu tiên đạm & rau xanh (chuẩn vị Việt)', category: 'Dinh dưỡng', icon: '🥗' },
      { id: 'h_skincare', title: 'Chăm sóc da & gọn gàng sáng / tối', category: 'Chăm sóc cá nhân', icon: '🧴' },
      { id: 'h_sleep', title: 'Ngừng màn hình trước ngủ 45 phút (ngủ 23:00)', category: 'Phục hồi', icon: '😴' }
    ],

    wardrobe: [
      { id: 'w1', name: 'Áo sơ mi Linen xanh Sage', category: 'top', color: '#6B8E76', style: 'Smart casual', occasion: 'Đi làm / Cà phê', wornRecently: false, favorite: true, photo: '' },
      { id: 'w2', name: 'Áo thun Cotton dày trắng ngà', category: 'top', color: '#F5F4F0', style: 'Casual', occasion: 'Hằng ngày', wornRecently: true, favorite: true, photo: '' },
      { id: 'w3', name: 'Áo Polo Pique xanh Navy thoáng khí', category: 'top', color: '#263850', style: 'Smart casual', occasion: 'Công sở / Ăn tối', wornRecently: false, favorite: true, photo: '' },
      { id: 'w4', name: 'Áo sơ mi Oxford xanh nhạt', category: 'top', color: '#BFD3E6', style: 'Formal', occasion: 'Họp / Sự kiện', wornRecently: false, favorite: false, photo: '' },
      { id: 'w5', name: 'Quần Chino ống đứng xám than', category: 'bottom', color: '#393E41', style: 'Smart casual', occasion: 'Đi làm / Lịch sự', wornRecently: false, favorite: true, photo: '' },
      { id: 'w6', name: 'Quần tây suông màu kem đá', category: 'bottom', color: '#DED7C8', style: 'Casual', occasion: 'Cuối tuần / Cà phê', wornRecently: false, favorite: true, photo: '' },
      { id: 'w7', name: 'Quần Jeans ống đứng xanh chàm', category: 'bottom', color: '#233044', style: 'Casual', occasion: 'Dạo phố', wornRecently: true, favorite: false, photo: '' },
      { id: 'w8', name: 'Giày Sneaker da trắng tối giản', category: 'shoes', color: '#F8F8F6', style: 'Casual', occasion: 'Cả ngày', wornRecently: false, favorite: true, photo: '' },
      { id: 'w9', name: 'Giày Loafer da lộn nâu Espresso', category: 'shoes', color: '#5A4032', style: 'Formal', occasion: 'Công sở / Tối', wornRecently: false, favorite: true, photo: '' },
      { id: 'w10', name: 'Đồng hồ tối giản mặt bạc + Thắt lưng nâu', category: 'accessory', color: '#8C7A6B', style: 'Smart casual', occasion: 'Đa năng', wornRecently: false, favorite: true, photo: '' }
    ],

    favoriteOutfits: [
      {
        id: 'fo1',
        name: 'Smart Casual Sài Gòn',
        items: ['Áo Polo Pique xanh Navy thoáng khí', 'Quần tây suông màu kem đá', 'Giày Sneaker da trắng tối giản'],
        note: 'Tạo tương phản dọc gọn dáng & thoáng mát cho thời tiết nóng ẩm 32°C.'
      }
    ],

    grooming: {
      faceShape: 'Tròn / Trái xoan',
      hairLength: 'Ngắn – Trung bình',
      hairTexture: 'Thẳng / Dày',
      hairDensity: 'Trung bình – Dày',
      preferredStyle: 'Taper gọn / Textured Quiff',
      maintenance: 'Thấp (5 phút)',
      occasion: 'Công sở & Hằng ngày',
      lastHaircutDate: isoDate(-18),
      haircutIntervalDays: 28,
      beardStyle: 'Cạo sạch hoặc để râu ngắn 2mm (giúp đường hàm sắc nét hơn)',
      selfiePhoto: '',
      checklistDate: isoDate(0),
      morningChecklist: [
        { id: 'gm1', text: 'Sữa rửa mặt dịu nhẹ kiềm dầu (hợp khí hậu ẩm Việt Nam)', done: false },
        { id: 'gm2', text: 'Kem dưỡng ẩm dạng gel mỏng nhẹ + Kem chống nắng SPF 50+', done: false },
        { id: 'gm3', text: 'Vuốt sáp mờ (matte clay) + Lăn khử mùi / nước hoa hương tươi mát', done: false },
        { id: 'gm4', text: 'Vệ sinh răng miệng & dưỡng môi nhẹ', done: false }
      ],
      nightChecklist: [
        { id: 'gn1', text: 'Tắm sạch ngay sau khi tập hoặc đi nắng về', done: false },
        { id: 'gn2', text: 'Rửa mặt làm sạch kem chống nắng & bụi mịn', done: false },
        { id: 'gn3', text: 'Serum Niacinamide / kem dưỡng dịu da ban đêm', done: false },
        { id: 'gn4', text: 'Dùng chỉ nha khoa, đánh răng & giữ vỏ gối sạch', done: false }
      ]
    },

    styleContext: {
      weather: 'Nóng ẩm (32°C VN)',
      occasion: 'Đi làm / Smart Casual',
      style: 'Để Aura gợi ý',
      comfort: 'Thoáng mát & Đứng form',
      budget: 'Tầm trung'
    },

    groceryList: [
      { id: 'g1', name: 'Ức gà tươi (1kg)', done: false, category: 'Đạm' },
      { id: 'g2', name: 'Trứng gà (12 quả)', done: true, category: 'Đạm' },
      { id: 'g3', name: 'Cá lóc hoặc Cá hồi (500g)', done: false, category: 'Đạm' },
      { id: 'g4', name: 'Gạo lứt & Yến mạch cán dẹt', done: false, category: 'Tinh bột tốt' },
      { id: 'g5', name: 'Cải thìa, bông cải xanh, rau muống', done: false, category: 'Rau xanh' },
      { id: 'g6', name: 'Ổi, thanh long, chuối', done: false, category: 'Trái cây' },
      { id: 'g7', name: 'Sữa chua Hy Lạp không đường & Hạt chia', done: false, category: 'Ăn vặt' }
    ],

    wellnessSettings: {
      screenTimeGoalMin: 120,
      bedtime: '23:00',
      wakeTime: '06:30'
    },

    aiSettings: {
      apiEndpoint: '',
      apiKey: '',
      model: 'gpt-4o-mini'
    },

    liveWeather: {
      city: 'TP. Hồ Chí Minh',
      tempC: 32,
      feelsLikeC: 36,
      humidity: 72,
      windKmh: 12,
      condition: 'Chưa cập nhật',
      icon: '🌤️',
      styleBucket: 'Nóng ẩm (32°C VN)',
      updatedAt: 'Sẵn sàng đồng bộ',
      source: 'cached'
    },

    lastHealthSync: null,

    // Sổ mẹo: xem js/tips.js
    tips: [],

    // Giảng dạy: xem js/teach.js
    teach: { classes: [], lessons: [], tasks: [], students: [], links: [], extra: [], off: [] },

    // Lịch sử buổi tập: [{ date, title, minutes, exercises: [{ id, sets: [{ kg, reps }] }] }]
    workoutLogs: [],
    // Buổi tập đang dở trong ngày (null nếu không có)
    activeSession: null,

    cloudSettings: {
      token: '',
      gistId: '',
      lastSyncedAt: ''
    },

    chatHistory: [
      {
        role: 'bot',
        text: 'Chào Khanh! Mình là Aura ✨ Mình đã nắm rõ hồ sơ của bạn (27 tuổi, 174cm, 95kg, Việt Nam, có tạ đơn + dây kháng lực + xà đơn & tập ngoài trời). Cứ hỏi mình hôm nay mặc gì, bài tập 15 phút, thực đơn món Việt hay cách chỉnh lịch khi mệt nhé!'
      }
    ]
  };

  function getRaw(key) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.warn('Lỗi đọc lưu trữ:', key, e);
      return null;
    }
  }

  function setRaw(key, val) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(val));
      return true;
    } catch (e) {
      console.warn('Lỗi ghi lưu trữ:', key, e);
      if (window.dispatchEvent) window.dispatchEvent(new Event('aura:storage-error'));
      return false;
    }
  }

  // Tự động chuyển dữ liệu cũ sang tiếng Việt & cập nhật tên thành Khanh mà không mất nhật ký đã lưu
  function migrateToVietnameseKhanh() {
    if (getRaw('migrated_vi_khanh_v1')) return;
    const p = getRaw('profile');
    if (p) {
      p.name = 'Khanh';
      if (p.gender === 'Male') p.gender = 'Nam';
      if (p.country === 'Vietnam') p.country = 'Việt Nam';
      if (p.city === 'Ho Chi Minh City') p.city = 'TP. Hồ Chí Minh';
      p.homeEquipment = ['Tạ đơn', 'Dây kháng lực', 'Xà đơn'];
      p.limitations = DEFAULTS.profile.limitations;
      setRaw('profile', p);
    }
    setRaw('habits', JSON.parse(JSON.stringify(DEFAULTS.habits)));
    const g = getRaw('grooming');
    if (g) {
      g.faceShape = DEFAULTS.grooming.faceShape;
      g.hairLength = DEFAULTS.grooming.hairLength;
      g.hairTexture = DEFAULTS.grooming.hairTexture;
      g.maintenance = DEFAULTS.grooming.maintenance;
      g.beardStyle = DEFAULTS.grooming.beardStyle;
      g.morningChecklist = JSON.parse(JSON.stringify(DEFAULTS.grooming.morningChecklist));
      g.nightChecklist = JSON.parse(JSON.stringify(DEFAULTS.grooming.nightChecklist));
      setRaw('grooming', g);
    }
    setRaw('styleContext', JSON.parse(JSON.stringify(DEFAULTS.styleContext)));
    setRaw('wardrobe', JSON.parse(JSON.stringify(DEFAULTS.wardrobe)));
    setRaw('favoriteOutfits', JSON.parse(JSON.stringify(DEFAULTS.favoriteOutfits)));
    setRaw('groceryList', JSON.parse(JSON.stringify(DEFAULTS.groceryList)));
    setRaw('liveWeather', JSON.parse(JSON.stringify(DEFAULTS.liveWeather)));
    setRaw('chatHistory', JSON.parse(JSON.stringify(DEFAULTS.chatHistory)));
    setRaw('migrated_vi_khanh_v1', true);
  }

  migrateToVietnameseKhanh();

  // Bản ≤ 1.6 tự nạp 14 ngày dữ liệu mẫu. Các dòng dưới chỉ dùng để nhận ra những log mẫu
  // chưa bị chỉnh sửa và gắn cờ `sample` (không xóa), để không tính vào thống kê thật.
  // [nước, bước, ngủ, cân nặng, vận động, thói quen, bữa ăn]
  const LEGACY_SAMPLES = new Set([
    [2, 6200, 6.5, 96.1, 25, ['h_water', 'h_skincare'], ['Phở gà ức', 'Cơm văn phòng ít dầu']],
    [2.1, 6800, 6.7, 96, 30, ['h_water', 'h_workout', 'h_skincare'], ['Trứng ốp la', 'Cơm gà luộc']],
    [1.9, 5400, 6, 96, 15, ['h_skincare'], ['Bánh mì trứng', 'Bún chả nạc']],
    [2.3, 7100, 7, 95.9, 35, ['h_water', 'h_workout', 'h_protein'], ['Yến mạch sữa chua', 'Cơm gạo lứt ức gà']],
    [2.2, 6900, 6.9, 95.8, 30, ['h_water', 'h_skincare'], ['Phở gà', 'Gỏi cuốn tôm thịt']],
    [2.4, 7600, 7.2, 95.7, 35, ['h_water', 'h_walk', 'h_workout', 'h_skincare'], ['Trứng luộc', 'Canh chua cá lóc']],
    [2.3, 6500, 7.1, 95.7, 20, ['h_skincare', 'h_sleep'], ['Bún thịt nướng nạc', 'Salad ức gà']],
    [2.5, 7400, 6.8, 95.6, 35, ['h_water', 'h_workout', 'h_skincare'], ['Phở gà ức ít bánh', 'Cơm gạo lứt ức gà áp chảo', 'Canh chua cá lóc & rau']],
    [2.8, 8900, 7.4, 95.5, 45, ['h_water', 'h_walk', 'h_workout', 'h_protein', 'h_skincare'], ['Trứng ốp la & bánh mì nguyên cám', 'Bún thịt nướng ít mỡ', 'Gỏi cuốn tôm thịt']],
    [2.2, 6100, 6.1, 95.4, 20, ['h_skincare', 'h_protein'], ['Yến mạch sữa chua hạt chia', 'Cơm tấm sườn nạc bỏ bì ít cơm', 'Đậu hũ sốt cà chua']],
    [3, 9200, 7.8, 95.3, 45, ['h_water', 'h_walk', 'h_workout', 'h_protein', 'h_skincare', 'h_sleep'], ['Bánh mì trứng ốp la + dưa leo', 'Cơm gạo lứt cá hồi áp chảo', 'Salad ức gà mè rang']],
    [2.7, 8300, 7.2, 95.1, 40, ['h_water', 'h_workout', 'h_protein', 'h_skincare'], ['Phở gà ức ít bánh', 'Cơm gạo lứt bò xào bông cải', 'Sữa chua Hy Lạp & ổi']],
    [2.6, 7900, 7.1, 95, 35, ['h_water', 'h_walk', 'h_protein', 'h_skincare', 'h_sleep'], ['Trứng luộc + chuối + cà phê đen ít sữa', 'Bún gà xé phay rau răm', 'Cá lóc hấp bầu']],
    [1.2, 3200, 7.3, 95, 15, ['h_skincare'], ['Trứng ốp la + bánh mì nguyên cám + cà phê đen']]
  ].map((r) => JSON.stringify(r)));

  function flagLegacySamples() {
    const logs = getRaw('dailyLogs');
    if (!logs) return;
    let changed = false;
    Object.keys(logs).forEach((k) => {
      const l = logs[k];
      if (!l || l.sample) return;
      if (LEGACY_SAMPLES.has(JSON.stringify([l.water, l.steps, l.sleep, l.weight, l.activity, l.habits, l.meals]))) {
        l.sample = true;
        changed = true;
      }
    });
    if (changed) setRaw('dailyLogs', logs);
  }

  flagLegacySamples();

  function get(key) {
    const val = getRaw(key);
    if (key === 'dailyLogs') return val || {};
    if (key === 'grooming' && val && val.checklistDate !== isoDate(0)) {
      // Sang ngày mới: bỏ đánh dấu checklist chăm sóc sáng / tối
      ['morningChecklist', 'nightChecklist'].forEach((f) => {
        val[f] = (val[f] || []).map((c) => ({ ...c, done: false }));
      });
      val.checklistDate = isoDate(0);
      setRaw(key, val);
    }
    if (val !== null) return val;
    if (key in DEFAULTS) {
      const copy = JSON.parse(JSON.stringify(DEFAULTS[key]));
      setRaw(key, copy);
      return copy;
    }
    return null;
  }

  function set(key, value) {
    return setRaw(key, value);
  }

  function update(key, updater) {
    const current = get(key);
    const next = typeof updater === 'function'
      ? updater(current)
      : (current && typeof current === 'object' && !Array.isArray(current)
          ? { ...current, ...updater }
          : updater);
    set(key, next);
    return next;
  }

  function getTodayKey() {
    return isoDate(0);
  }

  function emptyLog(dateKey) {
    return {
      date: dateKey,
      water: 0,
      steps: 0,
      sleep: 0,
      weight: null,
      mood: null,
      energy: null,
      activity: 0,
      workoutDone: false,
      habits: [],
      meals: [],
      feeling: 'normal',
      recovery: '',
      screenTimeMin: 0,
      gratitude: [],
      planChecks: {}
    };
  }

  // Chỉ đọc: KHÔNG ghi log rỗng vào bộ nhớ (tránh tạo ngày "ảo" làm sai thống kê)
  function readLog(logs, dateKey) {
    const l = logs[dateKey];
    return l && !l.sample ? { ...emptyLog(dateKey), ...l } : emptyLog(dateKey);
  }

  function getDayLog(dateKey = isoDate(0)) {
    return readLog(get('dailyLogs'), dateKey);
  }

  // Ngày có ghi nhận thật. Log rỗng do bản cũ tự tạo (tâm trạng 7, mọi thứ = 0) không được tính.
  function isLogged(l) {
    if (!l || l.sample) return false;
    return !!((l.water || 0) > 0 || (l.steps || 0) > 0 || (l.sleep || 0) > 0 || (l.activity || 0) > 0 ||
      (l.screenTimeMin || 0) > 0 || l.workoutDone || l.weightLogged || l.recovery ||
      (l.habits || []).length || (l.meals || []).length || (l.gratitude || []).length ||
      Object.values(l.planChecks || {}).some(Boolean) ||
      (l.feeling && l.feeling !== 'normal') || (l.mood && l.mood !== 7) || (l.energy && l.energy !== 7));
  }

  // Các lần cân thật theo thứ tự ngày: [{ date, kg }]
  function getWeightSeries() {
    const logs = get('dailyLogs');
    return Object.keys(logs).sort()
      .filter((k) => isLogged(logs[k]) && logs[k].weight >= 40 && logs[k].weight <= 300)
      .map((k) => ({ date: k, kg: Number(logs[k].weight) }));
  }

  // patches: { 'YYYY-MM-DD': object | (log) => log } — ghi một lần duy nhất
  function updateDayLogs(patches) {
    const logs = get('dailyLogs');
    const habits = get('habits');
    const profile = get('profile');
    let weightChanged = false;
    Object.keys(patches).forEach((dateKey) => {
      const current = readLog(logs, dateKey);
      const patch = patches[dateKey];
      const next = typeof patch === 'function' ? patch(current) : { ...current, ...patch };
      const gaveWeight = next.weight && (next.weight !== current.weight || (typeof patch === 'object' && patch.weight));
      if (gaveWeight) {
        next.weightLogged = true;
        weightChanged = true;
      }
      logs[dateKey] = withAutoHabits(next, habits, profile);
    });
    if (!set('dailyLogs', logs)) return false;
    if (weightChanged) {
      // Hồ sơ luôn theo lần cân mới nhất, chỉ khi cân nặng thực sự được nhập
      const series = getWeightSeries();
      if (series.length) update('profile', { weightKg: series[series.length - 1].kg });
    }
    return true;
  }

  function updateDayLog(patch, dateKey = isoDate(0)) {
    updateDayLogs({ [dateKey]: patch });
    return getDayLog(dateKey);
  }

  // ---- Bữa ăn: { name, kcal, protein, time }. Log cũ là chuỗi tên món, vẫn đọc được. ----
  const posNum = (v) => (v !== null && v !== '' && Number(v) >= 0 && Number.isFinite(Number(v)) ? Number(v) : null);

  function normalizeMeal(m) {
    const src = typeof m === 'string' ? { name: m } : (m || {});
    const meal = {
      name: String(src.name || '').trim() || 'Món chưa đặt tên',
      kcal: src.kcal === undefined ? null : posNum(src.kcal),
      protein: src.protein === undefined ? null : posNum(src.protein),
      time: /^\d{2}:\d{2}$/.test(src.time) ? src.time : ''
    };
    // Chuỗi cũ trùng tên món trong thực đơn Aura → lấy lại đúng số liệu
    if (typeof m === 'string' && window.Aura.Data) {
      const known = window.Aura.Data.MEALS.find((x) => x.name === meal.name);
      if (known) Object.assign(meal, { kcal: known.kcal, protein: known.protein });
    }
    return meal;
  }

  function addMeal({ name, kcal, protein }) {
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const meal = normalizeMeal({ name, kcal, protein, time });
    return updateDayLogs({ [isoDate(0)]: (l) => ({ ...l, meals: [...(l.meals || []), meal] }) });
  }

  // unknown = số món chưa có calo nên chưa cộng được
  function nutritionTotals(log) {
    const meals = ((log && log.meals) || []).map(normalizeMeal);
    return {
      kcal: Math.round(meals.reduce((a, m) => a + (m.kcal || 0), 0)),
      protein: Math.round(meals.reduce((a, m) => a + (m.protein || 0), 0)),
      unknown: meals.filter((m) => m.kcal === null).length
    };
  }

  // Mifflin–St Jeor × 1.375 (vận động nhẹ), thâm hụt ~600 kcal khi giảm mỡ; đạm 1.7g/kg cân mục tiêu.
  // 95kg → 82kg, 174cm, 27 tuổi: 1.950–2.100 kcal & 140g đạm.
  function nutritionTargets(p) {
    const kg = Number(p.weightKg) || 95;
    const goal = Number(p.targetWeightKg) || kg;
    const sex = p.gender === 'Nam' ? 5 : p.gender === 'Nữ' ? -161 : -78;
    const tdee = (10 * kg + 6.25 * (Number(p.heightCm) || 174) - 5 * (Number(p.age) || 27) + sex) * 1.375;
    const shift = goal < kg - 0.5 ? -600 : goal > kg + 0.5 ? 250 : 0;
    const floor = p.gender === 'Nam' ? 1500 : 1200;
    const low = Math.max(floor, Math.round((tdee + shift - 75) / 50) * 50);
    return { kcalLow: low, kcalHigh: low + 150, protein: Math.round((goal * 1.7) / 5) * 5 };
  }

  // ---- Thói quen tự đánh dấu khi chỉ số đạt mục tiêu ----
  const AUTO_HABITS = {
    h_water: {
      met: (l, p) => (l.water || 0) >= (p.waterTargetL || 3),
      label: (p) => `uống đủ ${(p.waterTargetL || 3).toLocaleString('vi-VN')}L nước`
    },
    h_walk: {
      met: (l, p) => (l.steps || 0) >= (p.stepsTarget || 8500),
      label: (p) => `đạt ${(p.stepsTarget || 8500).toLocaleString('vi-VN')} bước`
    },
    h_workout: { met: (l) => !!l.workoutDone, label: () => 'hoàn thành buổi tập' }
  };

  function autoHabitLabel(habitId) {
    return Object.hasOwn(AUTO_HABITS, habitId) ? AUTO_HABITS[habitId].label(get('profile')) : '';
  }

  // Chỉ thêm dấu tick, không bao giờ gỡ. Thói quen bạn tự bỏ tick (habitsOff) thì không tick lại.
  function withAutoHabits(log, habits, profile) {
    const done = Array.isArray(log.habits) ? log.habits : [];
    const off = log.habitsOff || [];
    const add = habits.filter((h) => Object.hasOwn(AUTO_HABITS, h.id) && h.auto !== false &&
      !done.includes(h.id) && !off.includes(h.id) && AUTO_HABITS[h.id].met(log, profile)).map((h) => h.id);
    return add.length ? { ...log, habits: [...done, ...add] } : log;
  }

  // Dùng khi mục tiêu hoặc danh sách thói quen thay đổi mà nhật ký thì không
  function syncAutoHabits() {
    const log = getDayLog();
    if (withAutoHabits(log, get('habits'), get('profile')) !== log) updateDayLog({});
  }

  const defaultHabits = () => JSON.parse(JSON.stringify(DEFAULTS.habits));

  function toggleHabit(habitId, dateKey = isoDate(0)) {
    return updateDayLog((log) => {
      const list = Array.isArray(log.habits) ? [...log.habits] : [];
      const idx = list.indexOf(habitId);
      const off = (log.habitsOff || []).filter((id) => id !== habitId);
      if (idx >= 0) {
        list.splice(idx, 1);
        off.push(habitId);
      } else {
        list.push(habitId);
      }
      return { ...log, habits: list, habitsOff: off };
    }, dateKey);
  }

  function getHabitStreak() {
    const logs = get('dailyLogs');
    let streak = 0;
    for (let i = 0; i < 3650; i++) {
      const k = isoDate(-i);
      const log = logs[k];
      const count = log && !log.sample && Array.isArray(log.habits) ? log.habits.length : 0;
      if (count >= 1) {
        streak++;
      } else if (i === 0) {
        continue;
      } else {
        break;
      }
    }
    return streak;
  }

  function getDailyProgressPercent(dateKey = isoDate(0)) {
    const profile = get('profile');
    const log = getDayLog(dateKey);
    const habits = get('habits');

    const waterPct = Math.min(1, (log.water || 0) / (profile.waterTargetL || 3));
    const stepsPct = Math.min(1, (log.steps || 0) / (profile.stepsTarget || 8500));
    const sleepPct = Math.min(1, (log.sleep || 0) / (profile.sleepTargetH || 7.5));
    const actPct = Math.min(1, (log.activity || 0) / (profile.activityTargetM || 40));
    // Chỉ đếm thói quen còn trong danh sách; đã xóa hết thì chia lại trọng số cho 4 chỉ số kia
    const metrics = waterPct * 0.2 + stepsPct * 0.2 + sleepPct * 0.15 + actPct * 0.2;
    const doneCount = habits.filter((h) => (log.habits || []).includes(h.id)).length;
    const score = (habits.length ? metrics + (doneCount / habits.length) * 0.25 : metrics / 0.75) * 100;
    return Math.round(score);
  }

  // ---- Nhắc sao lưu: có từ 5 ngày nhật ký thật và 14 ngày chưa sao lưu ----
  function backupDue() {
    const logs = get('dailyLogs');
    if (Object.keys(logs).filter((k) => isLogged(logs[k])).length < 5) return false;
    const next = getRaw('backupNext');
    return !next || next <= isoDate(0);
  }
  const markBackup = () => setRaw('backupNext', isoDate(14));
  const snoozeBackup = () => setRaw('backupNext', isoDate(7));

  // Mặc định loại token / API key. Chỉ bản sao lưu mã hóa mới được kèm khóa bí mật.
  function exportAll({ includeSecrets = false } = {}) {
    const dump = {};
    Object.keys(DEFAULTS).concat('dailyLogs').forEach((k) => {
      const v = getRaw(k);
      if (v !== null) dump[k] = v;
    });
    if (!includeSecrets) {
      if (dump.aiSettings) dump.aiSettings.apiKey = '';
      if (dump.cloudSettings) dump.cloudSettings.token = '';
    }
    return dump;
  }

  const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

  // Ép các trường số trong file nhập về đúng kiểu số
  function coerceNumbers(shape, val) {
    const out = { ...val };
    Object.keys(shape).forEach((f) => {
      if (typeof shape[f] === 'number' && f in out) out[f] = Number(out[f]) || 0;
    });
    return out;
  }

  const validWorkout = (w) => isObj(w) && /^\d{4}-\d{2}-\d{2}$/.test(w.date) && Array.isArray(w.exercises);
  const cleanWorkout = (w) => ({
    ...w,
    title: String(w.title || ''),
    minutes: Number(w.minutes) || 0,
    exercises: w.exercises.filter((e) => isObj(e) && Array.isArray(e.sets)).map((e) => ({
      id: String(e.id),
      sets: e.sets.filter(isObj).map((s) => ({ kg: Number(s.kg) || null, reps: Number(s.reps) || null }))
    }))
  });

  const validTip = (t) => isObj(t) && !!t.id && !!(t.title || t.lib);
  const cleanTip = (t) => {
    const start = isObj(t.trial) && /^\d{4}-\d{2}-\d{2}$/.test(t.trial.start) ? t.trial.start : null;
    const trial = start ? { start, done: (Array.isArray(t.trial.done) ? t.trial.done : []).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)) } : null;
    const status = ['saved', 'trying', 'kept', 'dropped'].includes(t.status) && (t.status !== 'trying' || trial) ? t.status : 'saved';
    return { ...t, id: String(t.id), title: String(t.title || ''), text: String(t.text || ''), status, trial };
  };

  // Nhập toàn bộ hoặc không gì cả: file sai / bộ nhớ đầy thì khôi phục nguyên trạng
  function importAll(obj) {
    if (!isObj(obj)) return false;
    const next = {};
    for (const k of Object.keys(obj)) {
      const v = obj[k];
      if (k === 'dailyLogs') {
        if (!isObj(v)) return false;
        next[k] = {};
        Object.keys(v).forEach((d) => {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !isObj(v[d])) return;
          const log = coerceNumbers({ water: 0, steps: 0, sleep: 0, activity: 0, screenTimeMin: 0 }, v[d]);
          ['weight', 'mood', 'energy'].forEach((f) => { log[f] = Number(log[f]) || null; });
          ['habits', 'meals', 'gratitude', 'habitsOff'].forEach((f) => { if (!Array.isArray(log[f])) log[f] = []; });
          log.meals = log.meals.filter((x) => typeof x === 'string' || isObj(x)).map((x) => (isObj(x) ? normalizeMeal(x) : x));
          next[k][d] = log;
        });
      } else if (k in DEFAULTS) {
        const def = DEFAULTS[k];
        if (k === 'activeSession') continue;
        if (Array.isArray(def)) {
          if (!Array.isArray(v)) return false;
          next[k] = k === 'workoutLogs' ? v.filter(validWorkout).map(cleanWorkout)
            : k === 'tips' ? v.filter(validTip).map(cleanTip)
            : k === 'habits' ? v.filter((h) => isObj(h) && h.id && h.title).map((h) => ({ ...h, id: String(h.id), title: String(h.title) }))
              : v;
        } else if (isObj(def)) {
          if (!isObj(v)) return false;
          next[k] = k === 'teach' ? window.Aura.Teach.clean(v) : coerceNumbers(def, { ...def, ...v });
        } else if (def === null || typeof v === typeof def) {
          next[k] = v;
        }
      }
    }
    if (!Object.keys(next).length) return false;
    // File sao lưu thường không chứa khóa bí mật → giữ khóa đang có trên máy
    if (next.aiSettings && !next.aiSettings.apiKey) next.aiSettings.apiKey = get('aiSettings').apiKey;
    if (next.cloudSettings && !next.cloudSettings.token) next.cloudSettings.token = get('cloudSettings').token;

    const before = {};
    const keys = Object.keys(next);
    keys.forEach((k) => { before[k] = localStorage.getItem(PREFIX + k); });
    if (!keys.every((k) => setRaw(k, next[k]))) {
      keys.forEach((k) => localStorage.removeItem(PREFIX + k));
      keys.forEach((k) => { if (before[k] !== null) localStorage.setItem(PREFIX + k, before[k]); });
      return false;
    }
    setRaw('migrated_vi_khanh_v1', true);
    flagLegacySamples();
    return true;
  }

  function resetAll() {
    Object.keys(localStorage).forEach((k) => {
      if (k.startsWith(PREFIX)) localStorage.removeItem(k);
    });
    setRaw('migrated_vi_khanh_v1', true);
  }

  return {
    isoDate,
    getTodayKey,
    get,
    set,
    update,
    getDayLog,
    updateDayLog,
    updateDayLogs,
    isLogged,
    getWeightSeries,
    toggleHabit,
    normalizeMeal,
    addMeal,
    nutritionTotals,
    nutritionTargets,
    autoHabitLabel,
    syncAutoHabits,
    defaultHabits,
    getHabitStreak,
    getDailyProgressPercent,
    exportAll,
    backupDue,
    markBackup,
    snoozeBackup,
    importAll,
    resetAll
  };
})();
