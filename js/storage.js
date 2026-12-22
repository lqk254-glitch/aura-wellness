/* =========================================================
   Bước 1.2 — Hệ thống lưu trữ cục bộ (storage.js)
   Lưu hồ sơ, nhật ký ngày, thói quen, bài tập, tủ đồ, bữa ăn,
   chăm sóc cá nhân, nhật ký biết ơn, chủ đề và cài đặt.
   ========================================================= */

window.Aura = window.Aura || {};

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
      condition: 'Nắng ấm & ẩm',
      icon: '🌤️',
      styleBucket: 'Nóng ẩm (32°C VN)',
      updatedAt: 'Sẵn sàng đồng bộ',
      source: 'cached'
    },

    lastHealthSync: null,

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

  function seedDailyLogsIfEmpty() {
    const existing = getRaw('dailyLogs');
    if (existing && Object.keys(existing).length > 0) return existing;

    const logs = {};
    const sample = [
      { off: -13, water: 2.0, steps: 6200, sleep: 6.5, weight: 96.1, mood: 6, energy: 6, activity: 25, workoutDone: true, habits: ['h_water', 'h_skincare'], meals: ['Phở gà ức', 'Cơm văn phòng ít dầu'], feeling: 'normal' },
      { off: -12, water: 2.1, steps: 6800, sleep: 6.7, weight: 96.0, mood: 7, energy: 6, activity: 30, workoutDone: true, habits: ['h_water', 'h_workout', 'h_skincare'], meals: ['Trứng ốp la', 'Cơm gà luộc'], feeling: 'normal' },
      { off: -11, water: 1.9, steps: 5400, sleep: 6.0, weight: 96.0, mood: 6, energy: 5, activity: 15, workoutDone: false, habits: ['h_skincare'], meals: ['Bánh mì trứng', 'Bún chả nạc'], feeling: 'tired' },
      { off: -10, water: 2.3, steps: 7100, sleep: 7.0, weight: 95.9, mood: 7, energy: 7, activity: 35, workoutDone: true, habits: ['h_water', 'h_workout', 'h_protein'], meals: ['Yến mạch sữa chua', 'Cơm gạo lứt ức gà'], feeling: 'normal' },
      { off: -9,  water: 2.2, steps: 6900, sleep: 6.9, weight: 95.8, mood: 7, energy: 7, activity: 30, workoutDone: false, habits: ['h_water', 'h_skincare'], meals: ['Phở gà', 'Gỏi cuốn tôm thịt'], feeling: 'normal' },
      { off: -8,  water: 2.4, steps: 7600, sleep: 7.2, weight: 95.7, mood: 7, energy: 7, activity: 35, workoutDone: true, habits: ['h_water', 'h_walk', 'h_workout', 'h_skincare'], meals: ['Trứng luộc', 'Canh chua cá lóc'], feeling: 'normal' },
      { off: -7,  water: 2.3, steps: 6500, sleep: 7.1, weight: 95.7, mood: 7, energy: 7, activity: 20, workoutDone: false, habits: ['h_skincare', 'h_sleep'], meals: ['Bún thịt nướng nạc', 'Salad ức gà'], feeling: 'normal' },
      { off: -6, water: 2.5, steps: 7400, sleep: 6.8, weight: 95.6, mood: 7, energy: 7, activity: 35, workoutDone: true, habits: ['h_water', 'h_workout', 'h_skincare'], meals: ['Phở gà ức ít bánh', 'Cơm gạo lứt ức gà áp chảo', 'Canh chua cá lóc & rau'], feeling: 'normal', recovery: 'Giãn cơ nhẹ 10 phút' },
      { off: -5, water: 2.8, steps: 8900, sleep: 7.4, weight: 95.5, mood: 8, energy: 8, activity: 45, workoutDone: true, habits: ['h_water', 'h_walk', 'h_workout', 'h_protein', 'h_skincare'], meals: ['Trứng ốp la & bánh mì nguyên cám', 'Bún thịt nướng ít mỡ', 'Gỏi cuốn tôm thịt'], feeling: 'energized', recovery: 'Lăn ống thả lỏng bắp chân' },
      { off: -4, water: 2.2, steps: 6100, sleep: 6.1, weight: 95.4, mood: 6, energy: 5, activity: 20, workoutDone: false, habits: ['h_skincare', 'h_protein'], meals: ['Yến mạch sữa chua hạt chia', 'Cơm tấm sườn nạc bỏ bì ít cơm', 'Đậu hũ sốt cà chua'], feeling: 'tired', recovery: 'Nghỉ phục hồi + đi bộ nhẹ' },
      { off: -3, water: 3.0, steps: 9200, sleep: 7.8, weight: 95.3, mood: 8, energy: 8, activity: 45, workoutDone: true, habits: ['h_water', 'h_walk', 'h_workout', 'h_protein', 'h_skincare', 'h_sleep'], meals: ['Bánh mì trứng ốp la + dưa leo', 'Cơm gạo lứt cá hồi áp chảo', 'Salad ức gà mè rang'], feeling: 'energized', recovery: 'Giãn khớp vai 8 phút' },
      { off: -2, water: 2.7, steps: 8300, sleep: 7.2, weight: 95.1, mood: 7, energy: 7, activity: 40, workoutDone: true, habits: ['h_water', 'h_workout', 'h_protein', 'h_skincare'], meals: ['Phở gà ức ít bánh', 'Cơm gạo lứt bò xào bông cải', 'Sữa chua Hy Lạp & ổi'], feeling: 'normal', recovery: 'Giãn lưng mở ngực' },
      { off: -1, water: 2.6, steps: 7900, sleep: 7.1, weight: 95.0, mood: 8, energy: 7, activity: 35, workoutDone: true, habits: ['h_water', 'h_walk', 'h_protein', 'h_skincare', 'h_sleep'], meals: ['Trứng luộc + chuối + cà phê đen ít sữa', 'Bún gà xé phay rau răm', 'Cá lóc hấp bầu'], feeling: 'normal', recovery: 'Đi bộ tối 15 phút' },
      { off: 0,  water: 1.2, steps: 3200, sleep: 7.3, weight: 95.0, mood: 8, energy: 7, activity: 15, workoutDone: false, habits: ['h_skincare'], meals: ['Trứng ốp la + bánh mì nguyên cám + cà phê đen'], feeling: 'normal', recovery: '', screenTimeMin: 65, gratitude: [], planChecks: {} }
    ];

    sample.forEach((s) => {
      const k = isoDate(s.off);
      logs[k] = {
        date: k,
        water: s.water,
        steps: s.steps,
        sleep: s.sleep,
        weight: s.weight,
        mood: s.mood,
        energy: s.energy,
        activity: s.activity,
        workoutDone: s.workoutDone,
        habits: s.habits,
        meals: s.meals,
        feeling: s.feeling,
        recovery: s.recovery || '',
        screenTimeMin: s.screenTimeMin || 95,
        gratitude: s.gratitude || [],
        planChecks: s.planChecks || {}
      };
    });

    setRaw('dailyLogs', logs);
    return logs;
  }

  function get(key) {
    if (key === 'dailyLogs') return seedDailyLogsIfEmpty();
    const val = getRaw(key);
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

  function getDayLog(dateKey = isoDate(0)) {
    const logs = get('dailyLogs');
    if (!logs[dateKey]) {
      const profile = get('profile');
      logs[dateKey] = {
        date: dateKey,
        water: 0,
        steps: 0,
        sleep: 0,
        weight: profile.weightKg || 95,
        mood: 7,
        energy: 7,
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
      set('dailyLogs', logs);
    }
    return logs[dateKey];
  }

  function updateDayLog(patch, dateKey = isoDate(0)) {
    const logs = get('dailyLogs');
    const current = getDayLog(dateKey);
    const next = typeof patch === 'function' ? patch(current) : { ...current, ...patch };
    logs[dateKey] = next;
    set('dailyLogs', logs);
    if (dateKey === isoDate(0) && next.weight && next.weight > 30) {
      update('profile', { weightKg: next.weight });
    }
    return next;
  }

  function toggleHabit(habitId, dateKey = isoDate(0)) {
    return updateDayLog((log) => {
      const list = Array.isArray(log.habits) ? [...log.habits] : [];
      const idx = list.indexOf(habitId);
      if (idx >= 0) list.splice(idx, 1);
      else list.push(habitId);
      return { ...log, habits: list };
    }, dateKey);
  }

  function getHabitStreak() {
    const logs = get('dailyLogs');
    let streak = 0;
    for (let i = 0; i < 60; i++) {
      const k = isoDate(-i);
      const log = logs[k];
      const count = log && Array.isArray(log.habits) ? log.habits.length : 0;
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
    const habitPct = habits.length ? Math.min(1, (log.habits || []).length / habits.length) : 0;

    const score = (waterPct * 0.2 + stepsPct * 0.2 + sleepPct * 0.15 + actPct * 0.2 + habitPct * 0.25) * 100;
    return Math.round(score);
  }

  function exportAll() {
    const dump = {};
    Object.keys(localStorage).forEach((k) => {
      if (k.startsWith(PREFIX)) {
        dump[k.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(k));
      }
    });
    return dump;
  }

  function importAll(obj) {
    if (!obj || typeof obj !== 'object') return false;
    Object.keys(obj).forEach((k) => setRaw(k, obj[k]));
    return true;
  }

  function resetAll() {
    Object.keys(localStorage).forEach((k) => {
      if (k.startsWith(PREFIX)) localStorage.removeItem(k);
    });
    setRaw('migrated_vi_khanh_v1', true);
    seedDailyLogsIfEmpty();
  }

  return {
    isoDate,
    getTodayKey,
    get,
    set,
    update,
    getDayLog,
    updateDayLog,
    toggleHabit,
    getHabitStreak,
    getDailyProgressPercent,
    exportAll,
    importAll,
    resetAll
  };
})();
