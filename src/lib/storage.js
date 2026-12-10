// Penyimpanan lokal berbasis IndexedDB ("kanvas-cerita") dengan fallback localStorage
const NAMA_DB = 'kanvas-cerita';
const VERSI_DB = 4;
const DAFTAR_STORE = [
  'proyek',
  'kutipan',
  'aset',
  'cacheAudio',
  'brand',
  'seri',
  'kalender',
  'performa',
  'tautanBio',
  'presetPengguna',
  'cadangan',
  'pustakaSuara'
];
const PREFIX_PENGATURAN = 'kanvas-cerita:';

let dbPromise = null;
let pakaiFallback = false;

function bukaDB() {
  if (pakaiFallback || typeof indexedDB === 'undefined') {
    pakaiFallback = true;
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(NAMA_DB, VERSI_DB);
      req.onupgradeneeded = () => {
        const db = req.result;
        for (const namaStore of DAFTAR_STORE) {
          if (!db.objectStoreNames.contains(namaStore)) {
            db.createObjectStore(namaStore, { keyPath: 'id' });
          }
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        pakaiFallback = true;
        resolve(null);
      };
    } catch {
      pakaiFallback = true;
      resolve(null);
    }
  });
  return dbPromise;
}

function bacaFallback(store) {
  try {
    const raw = localStorage.getItem(`${PREFIX_PENGATURAN}store:${store}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function tulisFallback(store, daftar) {
  try {
    localStorage.setItem(`${PREFIX_PENGATURAN}store:${store}`, JSON.stringify(daftar));
  } catch (e) {
    console.warn('Penyimpanan lokal penuh:', e);
  }
}

export async function ambilSemua(store) {
  const db = await bukaDB();
  if (!db) return bacaFallback(store);

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(store, 'readonly');
      const req = tx.objectStore(store).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve(bacaFallback(store));
    } catch {
      resolve(bacaFallback(store));
    }
  });
}

export async function ambilSatu(store, id) {
  const db = await bukaDB();
  if (!db) {
    return bacaFallback(store).find((item) => item.id === id) || null;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(store, 'readonly');
      const req = tx.objectStore(store).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function simpanSatu(store, item) {
  const db = await bukaDB();
  if (!db) {
    const daftar = bacaFallback(store);
    const idx = daftar.findIndex((x) => x.id === item.id);
    if (idx >= 0) daftar[idx] = item;
    else daftar.push(item);
    tulisFallback(store, daftar);
    return item;
  }

  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).put(item);
      tx.oncomplete = () => resolve(item);
      tx.onerror = () => reject(tx.error);
    } catch (e) {
      reject(e);
    }
  });
}

export async function hapusSatu(store, id) {
  const db = await bukaDB();
  if (!db) {
    const daftar = bacaFallback(store).filter((x) => x.id !== id);
    tulisFallback(store, daftar);
    return true;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function kosongkanStore(store) {
  const db = await bukaDB();
  if (!db) {
    tulisFallback(store, []);
    return true;
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function hapusSemuaDataAplikasi() {
  for (const s of DAFTAR_STORE) {
    await kosongkanStore(s);
  }
  try {
    const kunciHapus = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX_PENGATURAN)) kunciHapus.push(k);
    }
    kunciHapus.forEach((k) => localStorage.removeItem(k));
  } catch {
    // Abaikan
  }
}

export async function cekStatusPersisten() {
  if (typeof navigator !== 'undefined' && navigator.storage?.persisted) {
    try {
      return await navigator.storage.persisted();
    } catch {
      return false;
    }
  }
  return false;
}

export async function mintaPenyimpananPersisten() {
  if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
    try {
      const sudah = await cekStatusPersisten();
      if (sudah) return { didukung: true, diizinkan: true };
      const diizinkan = await navigator.storage.persist();
      return { didukung: true, diizinkan: Boolean(diizinkan) };
    } catch {
      return { didukung: false, diizinkan: false };
    }
  }
  return { didukung: false, diizinkan: false };
}

export async function infoKuotaPenyimpanan() {
  const persisten = await cekStatusPersisten();
  if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
    try {
      const est = await navigator.storage.estimate();
      const dipakai = est.usage || 0;
      const kuota = est.quota || 0;
      const sisaByte = Math.max(0, kuota - dipakai);
      const persen = kuota > 0 ? Math.min(100, Math.round((dipakai / kuota) * 1000) / 10) : 0;
      const hampirPenuh = persen >= 80 || (kuota > 0 && sisaByte < 45 * 1024 * 1024);
      return { tersedia: true, dipakai, kuota, sisaByte, persen, persisten, hampirPenuh };
    } catch {
      // Lanjut fallback
    }
  }
  return {
    tersedia: false,
    dipakai: 0,
    kuota: 0,
    sisaByte: 0,
    persen: 0,
    persisten,
    hampirPenuh: false
  };
}

// Auto-cadangan bergulir (maksimal 5 versi terbaru di store 'cadangan')
export async function simpanCadanganOtomatis(label = 'Otomatis') {
  try {
    const [proyek, aset, brand, seri, kalender, performa, tautanBio, kutipan] = await Promise.all([
      ambilSemua('proyek'),
      ambilSemua('aset'),
      ambilSemua('brand'),
      ambilSemua('seri'),
      ambilSemua('kalender'),
      ambilSemua('performa'),
      ambilSemua('tautanBio'),
      ambilSemua('kutipan')
    ]);
    const id = `cad_${Date.now().toString(36)}`;
    const isi = {
      id,
      dibuat: new Date().toISOString(),
      label,
      ringkasan: `${proyek.length} proyek, ${aset.length} aset`,
      data: { proyek, aset, brand, seri, kalender, performa, tautanBio, kutipan }
    };
    await simpanSatu('cadangan', isi);

    const semua = (await ambilSemua('cadangan')).sort((a, b) => new Date(b.dibuat) - new Date(a.dibuat));
    if (semua.length > 5) {
      for (const lama of semua.slice(5)) {
        await hapusSatu('cadangan', lama.id);
      }
    }
    return isi;
  } catch {
    return null;
  }
}

// Log error lokal (maks 40 baris, menyaring teks sensitif agar tidak pernah mencatat API key)
export function samarkanTeksSensitif(teks) {
  return String(teks || '')
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [DISAMARKAN]')
    .replace(/([?&]key=)[^&\s]+/gi, '$1[DISAMARKAN]')
    .replace(/AIza[0-9A-Za-z\-_]{20,}/g, '[API_KEY_DISAMARKAN]')
    .replace(/sk-[0-9A-Za-z\-_]{16,}/g, '[API_KEY_DISAMARKAN]');
}

export function catatLogError(sumber, err) {
  try {
    const pesan = samarkanTeksSensitif(err?.message || String(err || 'Kesalahan tidak diketahui'));
    const daftar = bacaPengaturan('log-error', []);
    const baru = [
      { waktu: new Date().toISOString(), sumber: String(sumber || 'umum'), pesan },
      ...(Array.isArray(daftar) ? daftar : [])
    ].slice(0, 40);
    tulisPengaturan('log-error', baru);
  } catch {
    // Abaikan
  }
}

export function ambilLogError() {
  const daftar = bacaPengaturan('log-error', []);
  return Array.isArray(daftar) ? daftar : [];
}

export function hapusLogError() {
  tulisPengaturan('log-error', []);
}

export function sanitasiSvg(teksSvg) {
  const teks = String(teksSvg || '');
  if (!teks.trim()) return '';
  return teks
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '');
}

export function bersihkanTeksHtml(teks) {
  return String(teks || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Pengaturan aplikasi (tema, API key, endpoint AI, diagnostik) di localStorage
export function bacaPengaturan(kunci, nilaiBawaan = '') {
  try {
    const val = localStorage.getItem(`${PREFIX_PENGATURAN}${kunci}`);
    if (val === null) return nilaiBawaan;
    try {
      return JSON.parse(val);
    } catch {
      return val;
    }
  } catch {
    return nilaiBawaan;
  }
}

export function tulisPengaturan(kunci, nilai) {
  try {
    if (nilai === null || nilai === undefined) {
      localStorage.removeItem(`${PREFIX_PENGATURAN}${kunci}`);
    } else if (typeof nilai === 'string') {
      localStorage.setItem(`${PREFIX_PENGATURAN}${kunci}`, nilai);
    } else {
      localStorage.setItem(`${PREFIX_PENGATURAN}${kunci}`, JSON.stringify(nilai));
    }
  } catch {
    // Abaikan bila mode privat memblokir
  }
}

export function ambilPengaturanAI() {
  return {
    apiKey: bacaPengaturan('api-key', ''),
    endpoint: bacaPengaturan(
      'ai-endpoint',
      'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent'
    ),
    model: bacaPengaturan('ai-model', 'gemini-2.5-flash'),
    modeDemo: bacaPengaturan('mode-demo', true) !== false,
    ttsEndpoint: bacaPengaturan('tts-endpoint', ''),
    ttsApiKey: bacaPengaturan('tts-api-key', ''),
    modeRingan: bacaPengaturan('mode-ringan', false) === true
  };
}

export const DAFTAR_STORE_DB = DAFTAR_STORE;
