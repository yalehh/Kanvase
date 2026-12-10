// Mesin Utama Pustaka Suara Permanen
// Mengelola 4 sumber (AI Online, Model Lokal WASM, Suara Perangkat, Rekaman Sendiri),
// penyimpanan permanen IndexedDB + Cache Storage, cadangan otomatis berurutan,
// pengganti terdekat untuk template, serta ekspor/impor berkas cadangan.

import {
  SUMBER_SUARA,
  JENIS_SUARA,
  WARNA_SUARA_REKAMAN,
  KATALOG_AI_ONLINE,
  KATALOG_MODEL_LOKAL,
  petakanPresetKeIdPustaka
} from '../../data/katalog-pustaka-suara.js';
import {
  ambilSemua,
  ambilSatu,
  simpanSatu,
  hapusSatu,
  bacaPengaturan,
  tulisPengaturan,
  ambilPengaturanAI
} from '../storage.js';
import {
  cekModelLokalTersimpan,
  pasangModelLokalKeCache,
  hapusModelLokalDariCache,
  sintesisWasmKeBuffer
} from './wasm-tts.js';
import { normalisasiTeksIndonesia } from './pustaka.js';

const STORE_PUSTAKA = 'pustakaSuara';
const STORE_CACHE_AUDIO = 'cacheAudio';
const KUNCI_BAWAAN = 'suara-bawaan-id';

let statusServerAiCache = { dicekPada: 0, online: true, serverTersedia: false };
const cacheDecodedSample = new Map();

export { SUMBER_SUARA, JENIS_SUARA, WARNA_SUARA_REKAMAN };

export function base64KeUint8Array(base64) {
  const bersih = String(base64 || '').replace(/^data:[^;]+;base64,/, '').trim();
  if (!bersih) return new Uint8Array(0);
  if (typeof atob === 'function') {
    const bin = atob(bersih);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  return new Uint8Array(Buffer.from(bersih, 'base64'));
}

export function uint8ArrayKeBase64(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0);
  if (typeof btoa === 'function') {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < arr.length; i += chunk) {
      bin += String.fromCharCode(...arr.subarray(i, i + chunk));
    }
    return btoa(bin);
  }
  return Buffer.from(arr).toString('base64');
}

export async function blobKeBase64(blob) {
  if (!blob) return '';
  if (typeof blob.arrayBuffer === 'function') {
    const ab = await blob.arrayBuffer();
    return uint8ArrayKeBase64(new Uint8Array(ab));
  }
  return '';
}

function tebakJenisDariNamaSuara(nama = '') {
  const s = String(nama).toLowerCase();
  if (/child|kid|anak|bocah|girl|boy|leda|raka|nisa/.test(s)) return 'anak';
  if (/elder|grand|kakek|nenek|mbah|senior|orus/.test(s)) return 'lansia';
  if (/female|woman|wanita|perempuan|sari|wati|damayanti|gadis|siti|putri|ayu|kore|aoede|zephyr|zira|aria|jenny/.test(s)) {
    return 'wanita';
  }
  return 'pria';
}

export function ambilSuaraPerangkatBrowser() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  const voices = window.speechSynthesis.getVoices() || [];
  return voices.map((v, idx) => {
    const slug = `${v.voiceURI || v.name || idx}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);
    return {
      id: `perangkat-${slug || idx}`,
      nama: `${v.name} (Perangkat)`,
      jenis: tebakJenisDariNamaSuara(v.name),
      bahasa: v.lang || 'id-ID',
      sumber: 'Perangkat',
      voiceUri: v.voiceURI || v.name,
      voiceNameAsli: v.name,
      localService: Boolean(v.localService),
      ukuranByte: 0,
      ukuranLabel: 'Bawaan browser',
      tersediaPenuh: true,
      butuhInternet: false,
      catatan: v.localService
        ? 'Suara sistem perangkat yang berjalan lokal.'
        : 'Suara bawaan browser (beberapa suara sistem memerlukan koneksi jaringan).'
    };
  });
}

export function formatUkuranSuara(bytes) {
  const n = Number(bytes || 0);
  if (!n) return 'Bawaan / 0 MB';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export async function ambilDaftarPustakaSuara(filter = {}) {
  const tersimpan = await ambilSemua(STORE_PUSTAKA);
  const mapTersimpan = new Map((tersimpan || []).map((x) => [x.id, x]));
  const bawaanId = bacaPengaturan(KUNCI_BAWAAN, '');

  const hasil = [];

  // 1. Model Lokal WebAssembly
  for (const m of KATALOG_MODEL_LOKAL) {
    const rec = mapTersimpan.get(m.id);
    const adaDiCache = m.tersediaPenuh !== false ? await cekModelLokalTersimpan(m.id) : false;
    const terpasang = Boolean(m.tersediaPenuh !== false && (rec?.terpasang || adaDiCache));
    hasil.push({
      ...m,
      terpasang,
      bawaan: Boolean(rec?.bawaan || (bawaanId && bawaanId === m.id && terpasang)),
      status: terpasang ? 'Terpasang' : 'Belum dipasang',
      diCacheStorage: adaDiCache,
      dipasangPada: rec?.dipasangPada || null
    });
  }

  // 2. AI Online (Gemini TTS)
  for (const a of KATALOG_AI_ONLINE) {
    const rec = mapTersimpan.get(a.id);
    const terpasang = Boolean(rec?.terpasang);
    hasil.push({
      ...a,
      instruksiGaya: rec?.instruksiGaya || a.instruksiGaya,
      terpasang,
      bawaan: Boolean(rec?.bawaan || (bawaanId && bawaanId === a.id && terpasang)),
      status: terpasang ? 'Terpasang' : 'Belum dipasang',
      dipasangPada: rec?.dipasangPada || null
    });
  }

  // 3. Suara Perangkat Browser (live + yang pernah disimpan permanen)
  const perangkatLive = ambilSuaraPerangkatBrowser();
  const mapPerangkatLive = new Map(perangkatLive.map((p) => [p.id, p]));
  for (const p of perangkatLive) {
    const rec = mapTersimpan.get(p.id);
    const terpasang = Boolean(rec?.terpasang);
    hasil.push({
      ...p,
      terpasang,
      bawaan: Boolean(rec?.bawaan || (bawaanId && bawaanId === p.id && terpasang)),
      status: terpasang ? 'Terpasang' : 'Belum dipasang',
      dipasangPada: rec?.dipasangPada || null
    });
  }
  for (const rec of tersimpan || []) {
    if (rec.sumber === 'Perangkat' && rec.terpasang && !mapPerangkatLive.has(rec.id)) {
      hasil.push({
        ...rec,
        terpasang: true,
        bawaan: Boolean(rec.bawaan || (bawaanId && bawaanId === rec.id)),
        status: 'Terpasang',
        perangkatSedangTidakAktif: true,
        catatan: 'Profil suara perangkat tersimpan (periksa ketersediaan suara browser saat ini).'
      });
    }
  }

  // 4. Rekaman Sendiri (Profil Suara Permanen)
  for (const rec of tersimpan || []) {
    if (rec.sumber === 'Rekaman Sendiri') {
      const terpasang = rec.terpasang !== false;
      hasil.push({
        ...rec,
        ukuranLabel: rec.ukuranLabel || formatUkuranSuara(rec.ukuranByte || 0),
        terpasang,
        bawaan: Boolean(rec.bawaan || (bawaanId && bawaanId === rec.id && terpasang)),
        status: terpasang ? 'Terpasang' : 'Belum dipasang',
        tersediaPenuh: true,
        butuhInternet: false
      });
    }
  }

  return hasil.filter((item) => {
    if (filter.filterSumber && filter.filterSumber !== 'semua' && item.sumber !== filter.filterSumber) {
      return false;
    }
    if (filter.filterJenis && filter.filterJenis !== 'semua' && item.jenis !== filter.filterJenis) {
      return false;
    }
    if (filter.filterStatus === 'terpasang' && !item.terpasang) return false;
    if (filter.filterStatus === 'belum' && item.terpasang) return false;
    if (filter.cari) {
      const q = String(filter.cari).toLowerCase();
      const hay = `${item.nama} ${item.jenis} ${item.bahasa} ${item.sumber} ${item.catatan || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export async function ambilSuaraTerpasang() {
  const semua = await ambilDaftarPustakaSuara();
  return semua.filter((s) => s.terpasang);
}

export async function ambilSuaraBawaan() {
  const terpasang = await ambilSuaraTerpasang();
  const bawaanId = bacaPengaturan(KUNCI_BAWAAN, '');
  return (
    terpasang.find((s) => s.bawaan || s.id === bawaanId) ||
    terpasang[0] ||
    null
  );
}

export async function pasangSuara(id, onProgress) {
  const semua = await ambilDaftarPustakaSuara();
  const target = semua.find((s) => s.id === id);
  if (!target) {
    throw new Error('Suara tidak ditemukan di Pustaka Suara.');
  }
  if (target.tersediaPenuh === false) {
    throw new Error(target.catatan || 'Bahasa model lokal ini belum tersedia secara penuh.');
  }

  let ukuranTersimpan = target.ukuranByte || 0;
  if (target.sumber === 'Model Lokal') {
    const info = await pasangModelLokalKeCache(target.id, onProgress);
    ukuranTersimpan = info.ukuranTersimpan;
  } else if (target.sumber === 'AI Online') {
    if (onProgress) onProgress(0.4, `Menambahkan profil AI Online ${target.nama}...`);
    const status = await cekStatusAiOnline(true);
    if (!status.online) {
      if (onProgress) onProgress(0.8, 'Sedang offline — profil tetap dipasang dan siap pakai saat online.');
    }
  } else if (target.sumber === 'Perangkat') {
    if (onProgress) onProgress(0.5, `Menyimpan profil suara perangkat ${target.nama}...`);
  }

  const recordLama = await ambilSatu(STORE_PUSTAKA, target.id);
  const catatanSimpan = {
    ...(recordLama || {}),
    id: target.id,
    nama: target.nama,
    jenis: target.jenis,
    bahasa: target.bahasa,
    sumber: target.sumber,
    voiceName: target.voiceName,
    voiceUri: target.voiceUri,
    voiceNameAsli: target.voiceNameAsli,
    model: target.model,
    instruksiGaya: recordLama?.instruksiGaya || target.instruksiGaya || '',
    ukuranByte: ukuranTersimpan,
    ukuranLabel: target.ukuranLabel,
    tersediaPenuh: true,
    butuhInternet: Boolean(target.butuhInternet),
    terpasang: true,
    bawaan: Boolean(recordLama?.bawaan),
    dipasangPada: new Date().toISOString()
  };

  await simpanSatu(STORE_PUSTAKA, catatanSimpan);
  if (onProgress) onProgress(1, `${target.nama} berhasil dipasang.`);
  return { ...target, ...catatanSimpan, status: 'Terpasang' };
}

export async function hapusSuara(id) {
  const record = await ambilSatu(STORE_PUSTAKA, id);
  const modelMeta = KATALOG_MODEL_LOKAL.find((m) => m.id === id);

  if (modelMeta || record?.sumber === 'Model Lokal') {
    await hapusModelLokalDariCache(id);
  }
  await hapusSatu(STORE_PUSTAKA, id);

  if (bacaPengaturan(KUNCI_BAWAAN, '') === id) {
    tulisPengaturan(KUNCI_BAWAAN, '');
    const sisa = await ambilSuaraTerpasang();
    if (sisa[0]) {
      await jadikanSuaraBawaan(sisa[0].id);
    }
  }
  return true;
}

export async function jadikanSuaraBawaan(id) {
  const semua = await ambilDaftarPustakaSuara();
  const target = semua.find((s) => s.id === id);
  if (!target) {
    throw new Error('Suara tidak ditemukan.');
  }
  if (target.tersediaPenuh === false) {
    throw new Error(target.catatan || 'Suara ini belum tersedia untuk dijadikan bawaan.');
  }

  if (!target.terpasang) {
    await pasangSuara(id);
  }

  const semuaSimpan = await ambilSemua(STORE_PUSTAKA);
  for (const item of semuaSimpan) {
    if (item.bawaan && item.id !== id) {
      await simpanSatu(STORE_PUSTAKA, { ...item, bawaan: false });
    }
  }

  const rec = (await ambilSatu(STORE_PUSTAKA, id)) || {
    id: target.id,
    nama: target.nama,
    jenis: target.jenis,
    bahasa: target.bahasa,
    sumber: target.sumber,
    terpasang: true
  };
  await simpanSatu(STORE_PUSTAKA, { ...rec, terpasang: true, bawaan: true });
  tulisPengaturan(KUNCI_BAWAAN, id);
  return { ...target, ...rec, terpasang: true, bawaan: true, status: 'Terpasang' };
}

export async function perbaruiProfilSuara(id, patch = {}) {
  const semua = await ambilDaftarPustakaSuara();
  const target = semua.find((s) => s.id === id);
  if (!target) throw new Error('Profil suara tidak ditemukan.');
  const lama = (await ambilSatu(STORE_PUSTAKA, id)) || {};
  const baru = {
    ...lama,
    id: target.id,
    nama: patch.nama !== undefined ? String(patch.nama).trim() || target.nama : lama.nama || target.nama,
    jenis: patch.jenis || lama.jenis || target.jenis,
    bahasa: patch.bahasa || lama.bahasa || target.bahasa,
    sumber: lama.sumber || target.sumber,
    terpasang: lama.terpasang ?? target.terpasang,
    pitch: patch.pitch !== undefined ? Math.max(0.65, Math.min(1.55, Number(patch.pitch))) : lama.pitch,
    warnaSuara: patch.warnaSuara || lama.warnaSuara,
    instruksiGaya:
      patch.instruksiGaya !== undefined ? String(patch.instruksiGaya) : lama.instruksiGaya ?? target.instruksiGaya
  };
  await simpanSatu(STORE_PUSTAKA, baru);
  return baru;
}

// Simpan profil suara "Rekaman Sendiri" ke IndexedDB secara permanen
export async function simpanProfilRekamanSendiri({
  id,
  nama,
  jenis = 'pria',
  bahasa = 'id-ID',
  pitch = 1.0,
  warnaSuara = 'asli',
  audioBlob = null,
  audioBase64 = '',
  mimeType = 'audio/wav',
  durasiSampel = 0
} = {}) {
  const namaBersih = String(nama || '').trim();
  if (!namaBersih) {
    throw new Error('Nama profil suara wajib diisi.');
  }

  let base64Final = String(audioBase64 || '').replace(/^data:[^;]+;base64,/, '');
  let tipeFinal = mimeType || 'audio/wav';
  if (!base64Final && audioBlob) {
    base64Final = await blobKeBase64(audioBlob);
    if (audioBlob.type) tipeFinal = audioBlob.type;
  }
  if (!base64Final) {
    throw new Error('Rekaman atau berkas contoh suara wajib disediakan.');
  }

  const bytes = base64KeUint8Array(base64Final);
  const idFinal = id || `rekam-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const profil = {
    id: idFinal,
    nama: namaBersih,
    jenis: JENIS_SUARA.includes(jenis) ? jenis : 'pria',
    bahasa: String(bahasa || 'id-ID'),
    sumber: 'Rekaman Sendiri',
    terpasang: true,
    bawaan: false,
    pitch: Math.max(0.65, Math.min(1.55, Number(pitch || 1))),
    warnaSuara: WARNA_SUARA_REKAMAN.some((w) => w.id === warnaSuara) ? warnaSuara : 'asli',
    sampelBase64: base64Final,
    mimeType: tipeFinal,
    ukuranByte: bytes.byteLength,
    ukuranLabel: formatUkuranSuara(bytes.byteLength),
    durasiSampel: Number(durasiSampel || 0),
    tersediaPenuh: true,
    butuhInternet: false,
    catatan: 'Profil suara rekaman sendiri tersimpan permanen di perangkat ini.',
    dipasangPada: new Date().toISOString()
  };

  cacheDecodedSample.delete(idFinal);
  await simpanSatu(STORE_PUSTAKA, profil);
  return { ...profil, status: 'Terpasang' };
}

// ============================================================
// AI ONLINE TTS + CACHE AUDIO PERMANEN
// ============================================================

export function buatKunciCacheAiOnline({ teks, voiceName = 'Kore', instruksiGaya = '', model = 'gemini-3.8-flash-lite-tts' }) {
  const bahan = `${model}|${voiceName}|${String(instruksiGaya || '').trim()}|${String(teks || '').trim()}`;
  let h = 2166136261;
  for (let i = 0; i < bahan.length; i++) {
    h ^= bahan.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `ai_tts_${voiceName.toLowerCase()}_${(h >>> 0).toString(36)}_${bahan.length}`;
}

export async function cekStatusAiOnline(paksa = false) {
  const online = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
  if (!online) {
    statusServerAiCache = { dicekPada: Date.now(), online: false, serverTersedia: false };
    return statusServerAiCache;
  }

  const sekarang = Date.now();
  if (!paksa && sekarang - statusServerAiCache.dicekPada < 12000) {
    return statusServerAiCache;
  }

  const cfg = ambilPengaturanAI();
  if (cfg.ttsEndpoint && cfg.ttsApiKey) {
    statusServerAiCache = { dicekPada: sekarang, online: true, serverTersedia: true, mode: 'custom-endpoint' };
    return statusServerAiCache;
  }

  if (typeof fetch !== 'function') {
    statusServerAiCache = { dicekPada: sekarang, online: true, serverTersedia: false };
    return statusServerAiCache;
  }

  try {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 2200) : null;
    const resp = await fetch('/api/tts/status', { signal: ctrl?.signal });
    if (timer) clearTimeout(timer);
    if (resp.ok) {
      const json = await resp.json();
      statusServerAiCache = {
        dicekPada: sekarang,
        online: true,
        serverTersedia: Boolean(json?.tersedia),
        modelDefault: json?.modelDefault || 'gemini-3.8-flash-lite-tts'
      };
      return statusServerAiCache;
    }
  } catch {
    // Endpoint belum aktif / offline
  }

  statusServerAiCache = { dicekPada: sekarang, online, serverTersedia: false };
  return statusServerAiCache;
}

export async function ambilStatistikCacheAiOnline() {
  const semua = await ambilSemua(STORE_CACHE_AUDIO);
  const daftarAi = (semua || []).filter((x) => String(x.id || '').startsWith('ai_tts_'));
  const totalByte = daftarAi.reduce((acc, item) => acc + Number(item.ukuranByte || 0), 0);
  return { jumlahKlip: daftarAi.length, totalByte, ukuranLabel: formatUkuranSuara(totalByte) };
}

export async function bersihkanCacheAiOnline() {
  const semua = await ambilSemua(STORE_CACHE_AUDIO);
  let dihapus = 0;
  for (const item of semua || []) {
    if (String(item.id || '').startsWith('ai_tts_')) {
      await hapusSatu(STORE_CACHE_AUDIO, item.id);
      dihapus++;
    }
  }
  return dihapus;
}

export async function mintaAudioAiOnline({
  teks,
  voiceName = 'Kore',
  instruksiGaya = '',
  model = 'gemini-3.8-flash-lite-tts'
}) {
  const teksBersih = normalisasiTeksIndonesia(teks || '').trim();
  if (!teksBersih) throw new Error('Teks narasi kosong.');

  const kunci = buatKunciCacheAiOnline({ teks: teksBersih, voiceName, instruksiGaya, model });
  const cached = await ambilSatu(STORE_CACHE_AUDIO, kunci);
  if (cached?.audioBase64 || cached?.data) {
    const bytes = cached.audioBase64
      ? base64KeUint8Array(cached.audioBase64)
      : new Uint8Array(cached.data);
    return {
      kunci,
      dariCache: true,
      mimeType: cached.mimeType || 'audio/wav',
      audioBase64: cached.audioBase64 || uint8ArrayKeBase64(bytes),
      arrayBuffer: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
    };
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('Mode AI Online membutuhkan koneksi internet untuk membuat suara baru.');
  }

  const cfg = ambilPengaturanAI();
  let audioBase64 = '';
  let mimeType = 'audio/wav';

  if (cfg.ttsEndpoint && cfg.ttsApiKey) {
    const resp = await fetch(cfg.ttsEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.ttsApiKey}`
      },
      body: JSON.stringify({ text: teksBersih, voiceName, styleInstruction: instruksiGaya })
    });
    if (!resp.ok) throw new Error('Endpoint AI Online TTS gagal merespons.');
    const ab = await resp.arrayBuffer();
    audioBase64 = uint8ArrayKeBase64(new Uint8Array(ab));
  } else {
    const resp = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: teksBersih,
        voiceName,
        styleInstruction: instruksiGaya,
        model
      })
    });
    const json = await resp.json().catch(() => ({}));
    if (!resp.ok || !json?.audioBase64) {
      throw new Error(json?.error || 'AI Online TTS tidak tersedia saat ini.');
    }
    audioBase64 = json.audioBase64;
    mimeType = json.mimeType || 'audio/wav';
  }

  const bytes = base64KeUint8Array(audioBase64);
  await simpanSatu(STORE_CACHE_AUDIO, {
    id: kunci,
    voiceName,
    instruksiGaya,
    teks: teksBersih.slice(0, 120),
    mimeType,
    audioBase64,
    ukuranByte: bytes.byteLength,
    dibuat: Date.now()
  });

  return {
    kunci,
    dariCache: false,
    mimeType,
    audioBase64,
    arrayBuffer: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
  };
}

// ============================================================
// SINTESIS REKAMAN SENDIRI (PITCH + WARNA SUARA + KALIMAT)
// ============================================================

function decodeWavManual(uint8) {
  if (!uint8 || uint8.length < 44) return null;
  const view = new DataView(uint8.buffer, uint8.byteOffset, uint8.byteLength);
  const riff = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
  const wave = String.fromCharCode(view.getUint8(8), view.getUint8(9), view.getUint8(10), view.getUint8(11));
  if (riff !== 'RIFF' || wave !== 'WAVE') return null;

  let offset = 12;
  let channels = 1;
  let sampleRate = 48000;
  let bitsPerSample = 16;
  let dataStart = -1;
  let dataSize = 0;

  while (offset + 8 <= uint8.length) {
    const id = String.fromCharCode(
      view.getUint8(offset),
      view.getUint8(offset + 1),
      view.getUint8(offset + 2),
      view.getUint8(offset + 3)
    );
    const size = view.getUint32(offset + 4, true);
    if (id === 'fmt ') {
      channels = view.getUint16(offset + 10, true);
      sampleRate = view.getUint32(offset + 12, true);
      bitsPerSample = view.getUint16(offset + 22, true);
    } else if (id === 'data') {
      dataStart = offset + 8;
      dataSize = Math.min(size, uint8.length - dataStart);
      break;
    }
    offset += 8 + size + (size % 2);
  }

  if (dataStart < 0 || dataSize <= 0 || bitsPerSample !== 16) return null;
  const frameCount = Math.floor(dataSize / (2 * channels));
  const pcm = new Float32Array(frameCount);
  for (let i = 0; i < frameCount; i++) {
    let sum = 0;
    for (let ch = 0; ch < channels; ch++) {
      const sample = view.getInt16(dataStart + (i * channels + ch) * 2, true);
      sum += sample / 32768;
    }
    pcm[i] = sum / channels;
  }
  return { pcm, sampleRate };
}

export async function sintesisDariRekamanSendiri(ctx, profil, teks, opsi = {}) {
  const bytes = base64KeUint8Array(profil?.sampelBase64 || '');
  if (!bytes.length) return null;

  let sumberPcm = null;
  let sumberSr = 48000;

  const kunciMem = `${profil.id}_${bytes.length}`;
  if (cacheDecodedSample.has(kunciMem)) {
    const c = cacheDecodedSample.get(kunciMem);
    sumberPcm = c.pcm;
    sumberSr = c.sampleRate;
  } else {
    const wav = decodeWavManual(bytes);
    if (wav) {
      sumberPcm = wav.pcm;
      sumberSr = wav.sampleRate;
    } else if (ctx && typeof ctx.decodeAudioData === 'function') {
      try {
        const dec = await ctx.decodeAudioData(
          bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
        );
        sumberPcm = new Float32Array(dec.getChannelData(0));
        sumberSr = dec.sampleRate;
      } catch {
        sumberPcm = null;
      }
    }
    if (sumberPcm) {
      cacheDecodedSample.set(kunciMem, { pcm: sumberPcm, sampleRate: sumberSr });
    }
  }

  if (!sumberPcm || !sumberPcm.length) return null;

  // Potong hening awal/akhir sampel agar segmen vokal padat
  let mulai = 0;
  let akhir = sumberPcm.length - 1;
  while (mulai < akhir - 400 && Math.abs(sumberPcm[mulai]) < 0.012) mulai++;
  while (akhir > mulai + 400 && Math.abs(sumberPcm[akhir]) < 0.012) akhir--;
  const intiPcm = sumberPcm.subarray(mulai, akhir + 1);
  if (intiPcm.length < 256) return null;

  const srOut = ctx.sampleRate || 48000;
  const kataList = normalisasiTeksIndonesia(teks || 'Halo selamat datang')
    .split(/\s+/)
    .filter(Boolean);
  const pitch = Math.max(0.65, Math.min(1.55, Number(opsi.pitch ?? profil.pitch ?? 1)));
  const laju = Math.max(0.7, Math.min(1.45, Number(opsi.rate || 1)));
  const warna = opsi.warnaSuara || profil.warnaSuara || 'asli';

  const targetDur = Math.max(
    0.8,
    Math.min(Number(opsi.durasiMaks || 25), (kataList.length / (2.5 * laju)) + 0.35)
  );
  const totalSampel = Math.max(1024, Math.floor(targetDur * srOut));
  const outBuf = ctx.createBuffer(1, totalSampel, srOut);
  const out = outBuf.getChannelData(0);

  // Susun potongan suku kata dari rekaman pengguna dengan pitch shift & crossfade antar fragmen
  const rasioPitch = (sumberSr / srOut) * pitch;
  const jumlahButir = Math.max(1, kataList.length);
  const stepOut = Math.floor(totalSampel / jumlahButir);
  const grainLen = Math.min(stepOut, Math.floor(srOut * 0.42));

  for (let g = 0; g < jumlahButir; g++) {
    const posOut = g * stepOut;
    const offsetInti = Math.floor(((g * 0.37) % 0.72) * Math.max(1, intiPcm.length - grainLen));
    const adaKomaTitik = /[.,!?]$/.test(kataList[g] || '');
    const panjangAktif = Math.min(totalSampel - posOut, adaKomaTitik ? Math.floor(grainLen * 0.86) : grainLen);

    for (let i = 0; i < panjangAktif; i++) {
      const idxSrc = offsetInti + i * rasioPitch;
      const i0 = Math.floor(idxSrc) % intiPcm.length;
      const i1 = (i0 + 1) % intiPcm.length;
      const frac = idxSrc - Math.floor(idxSrc);
      const val = intiPcm[i0] * (1 - frac) + intiPcm[i1] * frac;

      const envIn = Math.min(1, i / Math.max(1, srOut * 0.016));
      const envOut = Math.min(1, (panjangAktif - i) / Math.max(1, srOut * 0.022));
      out[posOut + i] += val * envIn * envOut;
    }
  }

  // Terapkan pewarnaan karakter suara sederhana (hangat / cerah / dalam / radio / lembut)
  let prev = 0;
  let prevHp = 0;
  let prevIn = 0;
  for (let i = 0; i < out.length; i++) {
    let s = out[i];
    if (warna === 'hangat' || warna === 'dalam') {
      const alpha = warna === 'dalam' ? 0.22 : 0.38;
      prev = prev + alpha * (s - prev);
      s = prev * 1.15;
    } else if (warna === 'cerah') {
      const hp = 0.88 * (prevHp + s - prevIn);
      prevHp = hp;
      prevIn = s;
      s = s * 0.65 + hp * 0.45;
    } else if (warna === 'radio') {
      const hp = 0.82 * (prevHp + s - prevIn);
      prevHp = hp;
      prevIn = s;
      prev = prev + 0.35 * (hp - prev);
      s = Math.tanh(prev * 1.6) * 0.75;
    } else if (warna === 'lembut') {
      prev = prev + 0.3 * (s - prev);
      s = prev * 0.78;
    }
    out[i] = Math.max(-0.92, Math.min(0.92, s));
  }

  const nFade = Math.min(Math.floor(out.length * 0.1), Math.round(srOut * 0.012));
  for (let i = 0; i < nFade; i++) {
    const f = i / Math.max(1, nFade);
    out[i] *= f;
    out[out.length - 1 - i] *= f;
  }

  return outBuf;
}

// ============================================================
// CADANGAN OTOMATIS BERURUTAN & PENGGANTI TERDEKAT TEMPLATE
// ============================================================

export async function pilihSuaraDenganCadangan(prefId, opsi = {}) {
  const semua = await ambilDaftarPustakaSuara();
  const terpasang = semua.filter((s) => s.terpasang);
  const bawaan = await ambilSuaraBawaan();
  const statusAi = opsi.cekAi === false ? { online: false, serverTersedia: false } : await cekStatusAiOnline();
  const butuhOffline = Boolean(opsi.butuhOffline);
  const punyaSpeechApi = typeof window !== 'undefined' && 'speechSynthesis' in window && ambilSuaraPerangkatBrowser().length > 0;

  const apakahBisaJalan = (s) => {
    if (!s || s.tersediaPenuh === false) return false;
    if (s.sumber === 'AI Online') {
      if (butuhOffline) return false;
      return statusAi.online && statusAi.serverTersedia;
    }
    if (s.sumber === 'Model Lokal') return Boolean(s.terpasang);
    if (s.sumber === 'Rekaman Sendiri') return Boolean(s.sampelBase64);
    if (s.sumber === 'Perangkat') return punyaSpeechApi;
    return false;
  };

  const idDiminta = prefId || '';
  const kandidatDiminta =
    semua.find((s) => s.id === idDiminta) ||
    semua.find((s) => s.id === petakanPresetKeIdPustaka(idDiminta, opsi.jenis));

  const daftarPercobaan = [];
  if (kandidatDiminta) {
    daftarPercobaan.push(kandidatDiminta.id);
    if (apakahBisaJalan(kandidatDiminta)) {
      return {
        profil: kandidatDiminta,
        sumberDigunakan: kandidatDiminta.sumber,
        diganti: false,
        suaraDimintaId: idDiminta,
        alasan: '',
        daftarPercobaan
      };
    }
  }

  // Urutan cadangan otomatis: AI Online -> Model Lokal -> Perangkat -> Rekaman Sendiri
  const prioritas = ['AI Online', 'Model Lokal', 'Perangkat', 'Rekaman Sendiri'];
  const kandidatCadangan = [
    ...(bawaan ? [bawaan] : []),
    ...prioritas.flatMap((src) => terpasang.filter((s) => s.sumber === src)),
    // Jika belum ada yang dipasang dari Model Lokal / Perangkat, cek perangkat browser langsung
    ...semua.filter((s) => s.sumber === 'Perangkat')
  ];

  for (const cand of kandidatCadangan) {
    if (!daftarPercobaan.includes(cand.id)) daftarPercobaan.push(cand.id);
    if (apakahBisaJalan(cand)) {
      const namaMinta = kandidatDiminta?.nama || idDiminta || 'suara pilihan';
      return {
        profil: cand,
        sumberDigunakan: cand.sumber,
        diganti: Boolean(idDiminta && cand.id !== kandidatDiminta?.id),
        suaraDimintaId: idDiminta,
        alasan:
          kandidatDiminta && !kandidatDiminta.terpasang
            ? `${namaMinta} belum dipasang, memakai cadangan ${cand.nama} (${cand.sumber}).`
            : `${namaMinta} tidak tersedia saat ini, otomatis beralih ke ${cand.nama} (${cand.sumber}).`,
        daftarPercobaan
      };
    }
  }

  // Cadangan terakhir: sintesis formant lokal (tidak pernah gagal)
  return {
    profil: kandidatDiminta || {
      id: 'sintesis-lokal-bawaan',
      nama: 'Sintesis Formant Lokal 48 kHz',
      jenis: opsi.jenis || 'pria',
      bahasa: 'id-ID',
      sumber: 'Sintesis Lokal',
      terpasang: true
    },
    sumberDigunakan: 'Sintesis Lokal',
    diganti: Boolean(idDiminta),
    suaraDimintaId: idDiminta,
    alasan: idDiminta
      ? 'Belum ada suara terpasang yang aktif di mode ini; menggunakan sintesis formant lokal 48 kHz.'
      : '',
    daftarPercobaan
  };
}

export async function cariPenggantiTerdekatTerpasang(targetId, petunjuk = {}) {
  const semua = await ambilDaftarPustakaSuara();
  const terpasang = semua.filter((s) => s.terpasang);

  const dipetakanId = semua.some((s) => s.id === targetId)
    ? targetId
    : petakanPresetKeIdPustaka(targetId, petunjuk.jenis);

  const target = semua.find((s) => s.id === dipetakanId) || semua.find((s) => s.id === targetId);
  if (target && target.terpasang) {
    return { suara: target, diganti: false, suaraDiminta: target.nama, pemberitahuan: '' };
  }

  const jenisDicari = target?.jenis || petunjuk.jenis || 'pria';
  const bahasaDicari = String(target?.bahasa || petunjuk.bahasa || 'id').slice(0, 2).toLowerCase();

  const skor = (s) => {
    let sc = 0;
    if (s.jenis === jenisDicari) sc += 10;
    else if (
      (jenisDicari === 'anak' && s.jenis === 'wanita') ||
      (jenisDicari === 'lansia' && s.jenis === 'pria')
    ) {
      sc += 4;
    }
    if (String(s.bahasa || '').toLowerCase().startsWith(bahasaDicari)) sc += 5;
    if (s.bawaan) sc += 3;
    if (s.sumber === 'Model Lokal') sc += 2;
    if (s.sumber === 'Rekaman Sendiri') sc += 1;
    return sc;
  };

  if (terpasang.length > 0) {
    const urut = [...terpasang].sort((a, b) => skor(b) - skor(a));
    const dipilih = urut[0];
    const namaMinta = target?.nama || targetId;
    return {
      suara: dipilih,
      diganti: true,
      suaraDiminta: namaMinta,
      pemberitahuan: `Suara "${namaMinta}" belum dipasang. Otomatis memakai pengganti terdekat "${dipilih.nama}".`
    };
  }

  // Belum ada suara yang dipasang sama sekali: pakai profil katalog / perangkat sementara dengan pemberitahuan jelas
  const perangkat = semua.find((s) => s.sumber === 'Perangkat');
  const pengganti = perangkat || target || KATALOG_MODEL_LOKAL[0];
  return {
    suara: pengganti,
    diganti: true,
    suaraDiminta: target?.nama || targetId,
    pemberitahuan: `Belum ada suara yang dipasang di Pustaka Suara. Menggunakan "${pengganti.nama}" sementara — pasang suara di Pustaka Suara agar permanen.`
  };
}

export async function isiSuaraTemplateOtomatis(tpl, opsi = {}) {
  const pemberitahuan = [];
  const narasiMinta = opsi.narasiSuaraId || tpl?.narasiSuaraId || tpl?.presetSuara || 'lokal-id-bayu';
  const resNarasi = await cariPenggantiTerdekatTerpasang(narasiMinta, { jenis: 'pria' });
  if (resNarasi.diganti && resNarasi.pemberitahuan) {
    pemberitahuan.push(resNarasi.pemberitahuan);
  }

  const suaraTokohMap = { ...(opsi.suaraTokohMap || {}) };
  for (const tokohId of tpl?.tokohIds || []) {
    const diminta = suaraTokohMap[tokohId] || tpl?.suaraTokohDefault?.[tokohId] || narasiMinta;
    const jenisT = /nisa|sari|wati|ibu|nenek|mila|tari|rina/i.test(tokohId)
      ? 'wanita'
      : /raka|anak|bocah/i.test(tokohId)
        ? 'anak'
        : /jarwo|mbah|kakek/i.test(tokohId)
          ? 'lansia'
          : 'pria';
    const resTokoh = await cariPenggantiTerdekatTerpasang(diminta, { jenis: jenisT });
    suaraTokohMap[tokohId] = resTokoh.suara?.id || diminta;
    if (resTokoh.diganti && resTokoh.pemberitahuan && !pemberitahuan.includes(resTokoh.pemberitahuan)) {
      pemberitahuan.push(resTokoh.pemberitahuan);
    }
  }

  return {
    narasiSuaraId: resNarasi.suara?.id || narasiMinta,
    suaraTokohMap,
    pemberitahuan
  };
}

export async function ambilDaftarDropdownSuara() {
  const semua = await ambilDaftarPustakaSuara();
  const terpasang = semua.filter((s) => s.terpasang);
  const belum = semua.filter((s) => !s.terpasang && s.tersediaPenuh !== false);
  return { semua, terpasang, belum };
}

// ============================================================
// EKSPOR & IMPOR PUSTAKA SUARA (BERKAS CADANGAN PORTABEL)
// ============================================================

export async function eksporPustakaSuara() {
  const semuaSimpan = await ambilSemua(STORE_PUSTAKA);
  const bawaanId = bacaPengaturan(KUNCI_BAWAAN, '');
  const statistikCacheAi = await ambilStatistikCacheAiOnline();

  return {
    format: 'kanvas-cerita-pustaka-suara',
    versi: 1,
    dieksporPada: new Date().toISOString(),
    bawaanId,
    jumlahProfil: (semuaSimpan || []).length,
    statistikCacheAi,
    profil: semuaSimpan || []
  };
}

export async function imporPustakaSuara(input, opsi = { mode: 'gabung' }) {
  const data = typeof input === 'string' ? JSON.parse(input) : input;
  if (!data || data.format !== 'kanvas-cerita-pustaka-suara' || !Array.isArray(data.profil)) {
    throw new Error('Format berkas cadangan Pustaka Suara tidak dikenali.');
  }

  if (opsi.mode === 'ganti') {
    const lama = await ambilSemua(STORE_PUSTAKA);
    for (const item of lama) {
      await hapusSuara(item.id);
    }
  }

  let jumlahDiimpor = 0;
  for (const item of data.profil) {
    if (!item?.id || !item?.sumber) continue;
    const recordBaru = {
      ...item,
      terpasang: item.terpasang !== false,
      diimporPada: new Date().toISOString()
    };
    await simpanSatu(STORE_PUSTAKA, recordBaru);

    // Pastikan model lokal langsung dipulihkan ke Cache Storage agar siap offline
    if (recordBaru.sumber === 'Model Lokal' && recordBaru.terpasang) {
      try {
        await pasangModelLokalKeCache(recordBaru.id);
      } catch {
        // Lewati jika model tidak tersedia penuh
      }
    }
    jumlahDiimpor++;
  }

  if (data.bawaanId) {
    tulisPengaturan(KUNCI_BAWAAN, data.bawaanId);
  }

  return {
    jumlahDiimpor,
    bawaanDipulihkan: data.bawaanId || ''
  };
}
