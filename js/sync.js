/* =========================================================
   Step 8.3 & 8.4 — Health Sync & Private Encrypted Cloud Backup (sync.js)
   - Apple Health / Apple Shortcuts URL Query Bridge (?sync_steps=...)
   - Apple Health XML & Smartwatch / Health Connect CSV Importer
   - Private-by-default AES-GCM Passphrase Encrypted Backup
   - Optional Cloud Sync Webhook / GitHub Gist Sync
   ========================================================= */

window.Aura = window.Aura || {};

window.Aura.Sync = (function () {
  // ---- STEP 8.3a: Apple Shortcuts / Health URL Parameter Bridge ----
  // Lets an iPhone Apple Shortcut read Apple Health and open:
  // http://<aura-url>/?sync_steps=8400&sync_sleep=7.4&sync_water=2.6&sync_weight=94.6&sync_activity=38
  function ingestHealthUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const patch = {};
    const syncedFields = [];

    if (params.has('sync_steps')) {
      const v = parseInt(params.get('sync_steps'), 10);
      if (!isNaN(v) && v >= 0) { patch.steps = v; syncedFields.push(`${v.toLocaleString('vi-VN')} bước`); }
    }
    if (params.has('sync_sleep')) {
      const v = parseFloat(params.get('sync_sleep'));
      if (!isNaN(v) && v >= 0) { patch.sleep = Math.round(v * 10) / 10; syncedFields.push(`${patch.sleep}g ngủ`); }
    }
    if (params.has('sync_water')) {
      const v = parseFloat(params.get('sync_water'));
      if (!isNaN(v) && v >= 0) { patch.water = Math.round(v * 100) / 100; syncedFields.push(`${patch.water}L nước`); }
    }
    if (params.has('sync_weight')) {
      const v = parseFloat(params.get('sync_weight'));
      if (!isNaN(v) && v >= 40 && v <= 300) { patch.weight = Math.round(v * 10) / 10; syncedFields.push(`${patch.weight}kg`); }
    }
    if (params.has('sync_activity')) {
      const v = parseInt(params.get('sync_activity'), 10);
      if (!isNaN(v) && v >= 0) { patch.activity = v; syncedFields.push(`${v}p vận động`); }
    }

    if (syncedFields.length > 0) {
      const S = window.Aura.Storage;
      S.updateDayLog(patch);
      S.set('lastHealthSync', {
        source: 'Apple Health / Shortcuts',
        at: new Date().toLocaleString('vi-VN'),
        summary: syncedFields.join(' · ')
      });
      // Clean URL without reloading
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
      return syncedFields.join(' · ');
    }
    return null;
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

  return {
    ingestHealthUrlParams,
    importHealthFileText,
    encryptExport,
    decryptImport,
    pushToCloudGist,
    pullFromCloudGist
  };
})();
