/* =========================================================
   Bước 8.1 — Dịch vụ thời tiết trực tiếp Việt Nam (weather.js)
   Lấy dữ liệu thời tiết thực từ Open-Meteo (miễn phí, không cần key),
   ánh xạ sang gợi ý trang phục Aura & tự động dự phòng khi offline.
   ========================================================= */

window.Aura = window.Aura || {};

window.Aura.Weather = (function () {
  const VN_CITIES = {
    'TP. Hồ Chí Minh': { lat: 10.8231, lon: 106.6297 },
    'Hà Nội':          { lat: 21.0278, lon: 105.8342 },
    'Đà Nẵng':         { lat: 16.0544, lon: 108.2022 },
    'Cần Thơ':         { lat: 10.0452, lon: 105.7469 },
    'Đà Lạt':          { lat: 11.9404, lon: 108.4583 },
    'Nha Trang':       { lat: 12.2388, lon: 109.1967 },
    'Hải Phòng':       { lat: 20.8449, lon: 106.6881 }
  };

  function mapToStyleBucket(tempC, humidity, rainCode) {
    const isRain = [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(rainCode);
    if (isRain) return 'Trời mưa / Ẩm ướt (28°C VN)';
    if (tempC >= 29 || (tempC >= 27 && humidity >= 70)) return 'Nóng ẩm (32°C VN)';
    if (tempC <= 22) return 'Mát lạnh / Văn phòng AC (22°C)';
    return 'Nắng dịu dễ chịu (26°C)';
  }

  function describeCode(code) {
    if (code === 0) return { label: 'Trời quang đãng', icon: '☀️' };
    if ([1, 2, 3].includes(code)) return { label: 'Ít mây', icon: '⛅' };
    if ([45, 48].includes(code)) return { label: 'Sương mù nhẹ', icon: '🌫️' };
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return { label: 'Có mưa rào', icon: '🌧️' };
    if ([95, 96, 99].includes(code)) return { label: 'Mưa dông', icon: '⛈️' };
    return { label: 'Nắng gió nhẹ', icon: '🌤️' };
  }

  async function resolveCoords(cityName) {
    if (VN_CITIES[cityName]) return { ...VN_CITIES[cityName], name: cityName };
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=vi&format=json`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data.results && data.results[0]) {
          return {
            lat: data.results[0].latitude,
            lon: data.results[0].longitude,
            name: cityName
          };
        }
      }
    } catch (_e) {}
    return { ...VN_CITIES['TP. Hồ Chí Minh'], name: cityName || 'TP. Hồ Chí Minh' };
  }

  async function fetchLiveWeather(cityOverride, { auto = false } = {}) {
    const S = window.Aura.Storage;
    const profile = S.get('profile');
    const city = cityOverride || profile.city || 'TP. Hồ Chí Minh';

    try {
      const coords = await resolveCoords(city);
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Không kết nối được API thời tiết');
      const data = await res.json();
      const cur = data.current;
      const info = describeCode(cur.weather_code);
      const bucket = mapToStyleBucket(cur.temperature_2m, cur.relative_humidity_2m, cur.weather_code);

      const snapshot = {
        city: coords.name,
        tempC: Math.round(cur.temperature_2m),
        feelsLikeC: Math.round(cur.apparent_temperature),
        humidity: Math.round(cur.relative_humidity_2m),
        windKmh: Math.round(cur.wind_speed_10m),
        code: cur.weather_code,
        condition: info.label,
        icon: info.icon,
        styleBucket: bucket,
        updatedAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        fetchedAt: Date.now(),
        source: 'live'
      };

      S.set('liveWeather', snapshot);
      // Không ghi đè lựa chọn thời tiết bạn tự chỉnh trong hôm nay
      if (!auto || S.get('styleContext').weatherManualDate !== S.getTodayKey()) {
        S.update('styleContext', { weather: bucket, weatherManualDate: '' });
      }
      return { ok: true, weather: snapshot };
    } catch (_err) {
      // Offline: giữ số liệu thật gần nhất của cùng thành phố, không ghi đè bằng ước tính
      const last = S.get('liveWeather');
      if (last && last.city === city && (last.source === 'live' || last.source === 'stale')) {
        const stale = { ...last, source: 'stale' };
        S.set('liveWeather', stale);
        return { ok: false, weather: stale };
      }
      const fallback = {
        city,
        tempC: 31,
        feelsLikeC: 35,
        humidity: 74,
        windKmh: 11,
        condition: 'Ước tính, chưa có dữ liệu thật',
        icon: '🌤️',
        styleBucket: 'Nóng ẩm (32°C VN)',
        updatedAt: '',
        source: 'offline-fallback'
      };
      S.set('liveWeather', fallback);
      return { ok: false, weather: fallback };
    }
  }

  // Tự cập nhật khi mở / quay lại app, tối đa 1 lần mỗi giờ. Trả về true nếu có số liệu mới.
  async function refreshIfStale() {
    const S = window.Aura.Storage;
    const last = S.get('liveWeather');
    const city = S.get('profile').city;
    const age = Date.now() - ((last && last.fetchedAt) || 0);
    if (last && last.source === 'live' && last.city === city && age >= 0 && age < 3600000) return false;
    const res = await fetchLiveWeather(city, { auto: true });
    return res.ok;
  }

  function getCached() {
    return window.Aura.Storage.get('liveWeather');
  }

  return { VN_CITIES, fetchLiveWeather, refreshIfStale, getCached };
})();
