/* =========================================================
   Step 8.3 & 8.4 — Health Sync & Private Encrypted Cloud Backup (sync.js)
   - Apple Health / Apple Shortcuts URL Query Bridge (?sync_steps=...)
   - Apple Health XML & Smartwatch / Health Connect CSV Importer
   - Private-by-default AES-GCM Passphrase Encrypted Backup
   - Optional Cloud Sync Webhook / GitHub Gist Sync
   ========================================================= */

window.Aura = window.Aura || {};

window.Aura.Sync = (function () {
  // ---- STEP 8.3a: Số liệu từ Apple Shortcuts (dán văn bản hoặc link ?sync_steps=...) ----

  // Phím tắt xuất số theo ngôn ngữ máy: "8.432" (vi) = 8432 bước, "7,5" = 7.5 giờ
  function parseLocaleNumber(raw, isCount) {
    const t = raw.replace(/[.,]+$/, '');
    const lastSep = Math.max(t.lastIndexOf('.'), t.lastIndexOf(','));
    if (lastSep < 0) return Number(t);
    const mixed = t.includes('.') && t.includes(',');
    const grouped = /^\d{1,3}([.,]\d{3})+$/.test(t) && !mixed;
    const repeated = t.split(/[.,]/).length > 2 && !mixed;
    if ((isCount && grouped) || repeated) return Number(t.replace(/[.,]/g, ''));
    return Number(`${t.slice(0, lastSep).replace(/[.,]/g, '')}.${t.slice(lastSep + 1)}`);
  }

  const HEALTH_FIELDS = {
    steps:    { min: 1, max: 100000, digits: 0, label: (v) => `${v.toLocaleString('vi-VN')} bước` },
    sleep:    { min: 0.1, max: 24, digits: 1, label: (v) => `${v} giờ ngủ` },
    water:    { min: 0.01, max: 15, digits: 2, label: (v) => `${v}L nước` },
    weight:   { min: 40, max: 300, digits: 1, label: (v) => `${v}kg` },
    activity: { min: 1, max: 1440, digits: 0, label: (v) => `${v} phút vận động` }
  };

  // Trả về { patch, date, labels }; bỏ qua số 0 / ngoài khoảng hợp lý để không ghi đè số đúng
  function parseHealthText(text) {
    const src = String(text || '').slice(0, 2000);
    const patch = {};
    const re = /(?:^|[^a-z])(?:sync_)?(steps|sleep|water|weight|activity)\s*[=:]\s*(\d[\d.,]*)/gi;
    let m;
    while ((m = re.exec(src)) !== null) {
      const name = m[1].toLowerCase();
      const f = HEALTH_FIELDS[name];
      const v = parseLocaleNumber(m[2], f.digits === 0);
      if (!(v >= f.min && v <= f.max)) continue;
      patch[name] = Number(v.toFixed(f.digits));
    }
    const today = window.Aura.Storage.getTodayKey();
    const d = src.match(/(?:^|[^a-z])date\s*[=:]\s*(\d{4}-\d{2}-\d{2})/i);
    const date = d && d[1] <= today ? d[1] : today;
    return { patch, date, labels: Object.keys(patch).map((k) => HEALTH_FIELDS[k].label(patch[k])) };
  }

  function applyHealthText(text) {
    const { patch, date, labels } = parseHealthText(text);
    if (!labels.length) return null;
    const S = window.Aura.Storage;
    if (!S.updateDayLogs({ [date]: patch })) return null;
    const summary = labels.join(' · ') + (date === S.getTodayKey() ? '' : ` (${date})`);
    S.set('lastHealthSync', { source: 'Apple Health', at: new Date().toLocaleString('vi-VN'), summary });
    return summary;
  }

  // Link kèm tham số vẫn dùng được khi mở Aura trong chính trình duyệt đó
  function ingestHealthUrlParams() {
    if (!/[?&]sync_/.test(window.location.search)) return null;
    const summary = applyHealthText(window.location.search);
    window.history.replaceState({}, document.title, window.location.pathname);
    return summary;
  }

  // ---- STEP 8.3b: Smartwatch CSV / Apple Health XML File Importer ----
  // Supports simple CSV (date,steps,sleep,water,weight,activity) OR Apple Health export.xml snippets
  function importHealthFileText(text, filename = '') {
    const S = window.Aura.Storage;
    let importedDays = 0;

    if (filename.toLowerCase().endsWith('.xml') || text.trim().startsWith('<?xml') || text.includes('<Record ')) {
      // Lightweight streaming regex parser for Apple Health export.xml (safe for moderate snippets)
      const attr = (tag, name) => {
        const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`));
        return m ? m[1] : '';
      };
      const SUMMED = { StepCount: 'steps', AppleExerciseTime: 'activity', DietaryWater: 'water' };
      const totals = {}; // ngày → chỉ số → nguồn → tổng
      const patches = {};
      const recordRe = /<Record\s[^>]*>/g;
      let match;
      while ((match = recordRe.exec(text)) !== null) {
        const tag = match[0];
        // Khớp chính xác tên chỉ số: "BodyMass" không được lẫn với "BodyMassIndex" / "LeanBodyMass"
        const type = attr(tag, 'type').replace('HKQuantityTypeIdentifier', '');
        if (type !== 'BodyMass' && !SUMMED[type]) continue;
        const dateKey = attr(tag, 'startDate').slice(0, 10);
        let val = parseFloat(attr(tag, 'value'));
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || isNaN(val)) continue;
        const unit = attr(tag, 'unit').toLowerCase();

        if (type === 'BodyMass') {
          if (unit === 'lb') val *= 0.45359237;
          if (val >= 40 && val <= 300) patches[dateKey] = { ...patches[dateKey], weight: Math.round(val * 10) / 10 };
          continue;
        }
        if (type === 'DietaryWater' && (unit === 'ml' || (!unit && val > 20))) val /= 1000;
        const field = SUMMED[type];
        const src = attr(tag, 'sourceName');
        const day = (totals[dateKey] = totals[dateKey] || {});
        const bySource = (day[field] = day[field] || {});
        bySource[src] = (bySource[src] || 0) + val;
      }
      Object.keys(totals).forEach((d) => {
        patches[d] = patches[d] || {};
        Object.keys(totals[d]).forEach((field) => {
          // iPhone và Apple Watch cùng đếm một quãng đường → lấy nguồn cao nhất, không cộng dồn
          const best = Math.max(...Object.values(totals[d][field]));
          patches[d][field] = field === 'water' ? Math.round(best * 100) / 100 : Math.round(best);
        });
      });
      importedDays = Object.keys(patches).length;
      if (importedDays && !S.updateDayLogs(patches)) return 0;
    } else {
      // CSV format: date,steps,sleep,water,weight,activity
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) return 0;
      const patches = {};
      const headers = lines[0].toLowerCase().split(',').map((h) => h.trim());
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map((c) => c.trim());
        const row = {};
        headers.forEach((h, idx) => { row[h] = cols[idx]; });
        const dateKey = row.date || S.getTodayKey();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) continue;
        const patch = {};
        if (row.steps) patch.steps = parseInt(row.steps, 10) || 0;
        if (row.sleep) patch.sleep = parseFloat(row.sleep) || 0;
        if (row.water) patch.water = parseFloat(row.water) || 0;
        const kg = parseFloat(row.weight);
        if (kg >= 40 && kg <= 300) patch.weight = kg;
        if (row.activity) patch.activity = parseInt(row.activity, 10) || 0;
        if (Object.keys(patch).length > 0) {
          patches[dateKey] = { ...patches[dateKey], ...patch };
        }
      }
      importedDays = Object.keys(patches).length;
      if (importedDays && !S.updateDayLogs(patches)) return 0;
    }

    if (importedDays > 0) {
      S.set('lastHealthSync', {
        source: filename || 'Health File Import',
        at: new Date().toLocaleString('vi-VN'),
        summary: `đã nhập ${importedDays} ngày`
      });
    }
    return importedDays;
  }

  // ---- STEP 8.4: Private-by-Default AES-GCM Encrypted Backup ----
  async function deriveKey(passphrase, salt) {
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  function toB64(bytes) {
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin);
  }

  function fromB64(str) {
    const bin = atob(str);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function encryptExport(passphrase) {
    const data = JSON.stringify(window.Aura.Storage.exportAll({ includeSecrets: true }));
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(passphrase, salt);
    const cipherBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(data));

    return JSON.stringify({
      format: 'aura-encrypted-v1',
      alg: 'AES-256-GCM',
      salt: toB64(salt),
      iv: toB64(iv),
      payload: toB64(new Uint8Array(cipherBuf)),
      exportedAt: new Date().toISOString()
    }, null, 2);
  }

  async function decryptImport(fileText, passphrase) {
    const pkg = JSON.parse(fileText);
    if (pkg.format !== 'aura-encrypted-v1') throw new Error('Không phải file mã hóa của Aura');
    const salt = fromB64(pkg.salt);
    const iv = fromB64(pkg.iv);
    const cipher = fromB64(pkg.payload);
    const key = await deriveKey(passphrase, salt);
    const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher);
    const parsed = JSON.parse(new TextDecoder().decode(plainBuf));
    if (!window.Aura.Storage.importAll(parsed)) throw new Error('Bản sao lưu không hợp lệ hoặc bộ nhớ đầy');
    return true;
  }

  // Optional Private Cloud Sync via User's Personal GitHub Gist Token
  async function pushToCloudGist(token, existingGistId, passphrase) {
    const content = passphrase
      ? await encryptExport(passphrase)
      : JSON.stringify(window.Aura.Storage.exportAll(), null, 2);
    const filename = passphrase ? 'aura-vault.encrypted.json' : 'aura-backup.json';
    const url = existingGistId
      ? `https://api.github.com/gists/${existingGistId}`
      : 'https://api.github.com/gists';
    const method = existingGistId ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        description: 'Aura Personal Wellness Private Backup',
        public: false,
        files: { [filename]: { content } }
      })
    });
    if (!res.ok) throw new Error(`Đẩy lên Cloud thất bại (${res.status})`);
    const json = await res.json();
    window.Aura.Storage.update('cloudSettings', {
      gistId: json.id,
      lastSyncedAt: new Date().toLocaleString('vi-VN')
    });
    return json.id;
  }

  async function pullFromCloudGist(token, gistId, passphrase) {
    const res = await fetch(`https://api.github.com/gists/${gistId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github+json'
      }
    });
    if (!res.ok) throw new Error(`Kéo từ Cloud thất bại (${res.status})`);
    const json = await res.json();
    const files = json.files || {};
    const encFile = files['aura-vault.encrypted.json'];
    const plainFile = files['aura-backup.json'];

    if (encFile && encFile.content) {
      if (!passphrase) throw new Error('Cần nhập mật khẩu để giải mã bản trên Cloud');
      await decryptImport(encFile.content, passphrase);
    } else if (plainFile && plainFile.content) {
      if (!window.Aura.Storage.importAll(JSON.parse(plainFile.content))) throw new Error('Bản sao lưu không hợp lệ hoặc bộ nhớ đầy');
    } else {
      throw new Error('Không tìm thấy bản sao lưu Aura trong Gist');
    }
    window.Aura.Storage.update('cloudSettings', { lastSyncedAt: new Date().toLocaleString('vi-VN') });
    return true;
  }

  // Lưu file sao lưu JSON. App cài trên iPhone không tải file trực tiếp ổn định nên dùng bảng Chia sẻ → Lưu vào Tệp.
  async function saveBackupFile() {
    const S = window.Aura.Storage;
    const name = `aura-backup-${S.getTodayKey()}.json`;
    const text = JSON.stringify(S.exportAll(), null, 2);
    const file = new File([text], name, { type: 'application/json' });
    const touch = navigator.maxTouchPoints > 1;
    if (touch && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        S.markBackup();
        return true;
      } catch (err) {
        if (err && err.name === 'AbortError') return false; // người dùng tự đóng bảng Chia sẻ
      }
    }
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    S.markBackup();
    return true;
  }

  return {
    saveBackupFile,
    ingestHealthUrlParams,
    parseHealthText,
    applyHealthText,
    importHealthFileText,
    encryptExport,
    decryptImport,
    pushToCloudGist,
    pullFromCloudGist
  };
})();
