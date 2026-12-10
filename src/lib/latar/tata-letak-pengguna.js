// Manajemen Penyimpanan Lokal: Tata Letak Saya, Preferensi Studio Terakhir, & Undo/Redo
import { bacaPengaturan, tulisPengaturan } from '../storage.js';

export const KUNCI_TATA_LETAK_PENGGUNA = 'tata-letak-latar-pengguna';
export const KUNCI_STUDIO_TERAKHIR = 'studio-latar-terakhir';

export function bacaSemuaTataLetakPengguna() {
  const raw = bacaPengaturan(KUNCI_TATA_LETAK_PENGGUNA, {});
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
}

export function daftarTataLetakPengguna(presetId) {
  if (!presetId) return [];
  const semua = bacaSemuaTataLetakPengguna();
  const list = semua[presetId];
  return Array.isArray(list) ? list : [];
}

export function simpanTataLetakPengguna(presetId, nama, konfigurasi) {
  if (!presetId || !konfigurasi) return null;
  const namaBersih = String(nama || '').trim() || `Tata Letak ${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`;
  const semua = bacaSemuaTataLetakPengguna();
  const list = Array.isArray(semua[presetId]) ? [...semua[presetId]] : [];
  const idx = list.findIndex((item) => item.nama.toLowerCase() === namaBersih.toLowerCase());
  const entri = {
    id: idx >= 0 ? list[idx].id : `tl_${Date.now().toString(36)}`,
    nama: namaBersih,
    preset: presetId,
    diperbarui: new Date().toISOString(),
    konfigurasi: structuredClone(konfigurasi)
  };
  if (idx >= 0) {
    list[idx] = entri;
  } else {
    list.unshift(entri);
  }
  semua[presetId] = list.slice(0, 20);
  tulisPengaturan(KUNCI_TATA_LETAK_PENGGUNA, semua);
  return entri;
}

export function muatTataLetakPengguna(presetId, namaAtauId) {
  const list = daftarTataLetakPengguna(presetId);
  if (!list.length) return null;
  if (!namaAtauId) return list[0]?.konfigurasi ? structuredClone(list[0].konfigurasi) : null;
  const target = String(namaAtauId).trim().toLowerCase();
  const ketemu = list.find(
    (item) => item.id === namaAtauId || item.nama.toLowerCase() === target
  );
  return ketemu?.konfigurasi ? structuredClone(ketemu.konfigurasi) : null;
}

export function hapusTataLetakPengguna(presetId, namaAtauId) {
  const semua = bacaSemuaTataLetakPengguna();
  const list = Array.isArray(semua[presetId]) ? semua[presetId] : [];
  const target = String(namaAtauId || '').trim().toLowerCase();
  semua[presetId] = list.filter(
    (item) => item.id !== namaAtauId && item.nama.toLowerCase() !== target
  );
  tulisPengaturan(KUNCI_TATA_LETAK_PENGGUNA, semua);
  return semua[presetId];
}

export function bacaPreferensiStudioLatar() {
  const raw = bacaPengaturan(KUNCI_STUDIO_TERAKHIR, null);
  if (!raw || typeof raw !== 'object') return { preset: 'kamar-belajar-malam', stateByPreset: {} };
  return {
    preset: typeof raw.preset === 'string' ? raw.preset : 'kamar-belajar-malam',
    stateByPreset: raw.stateByPreset && typeof raw.stateByPreset === 'object' ? raw.stateByPreset : {}
  };
}

export function simpanPreferensiStudioLatar(preset, cfg) {
  const saatIni = bacaPreferensiStudioLatar();
  const next = {
    preset: preset || saatIni.preset || 'kamar-belajar-malam',
    stateByPreset: {
      ...saatIni.stateByPreset
    }
  };
  if (preset && cfg && typeof cfg === 'object') {
    next.stateByPreset[preset] = structuredClone(cfg);
  }
  tulisPengaturan(KUNCI_STUDIO_TERAKHIR, next);
  return next;
}

// Pengelola riwayat Undo/Redo ringkas untuk editor latar
export function buatRiwayatUndoRedo(maksLangkah = 25) {
  let undoStack = [];
  let redoStack = [];
  let terakhirJson = '';

  return {
    catat(state) {
      const snap = JSON.stringify(state || {});
      if (snap === terakhirJson) return;
      if (terakhirJson) {
        undoStack.push(terakhirJson);
        if (undoStack.length > maksLangkah) undoStack.shift();
      }
      terakhirJson = snap;
      redoStack = [];
    },
    inisialisasi(state) {
      terakhirJson = JSON.stringify(state || {});
      undoStack = [];
      redoStack = [];
    },
    bisaUndo() {
      return undoStack.length > 0;
    },
    bisaRedo() {
      return redoStack.length > 0;
    },
    undo(saatIni) {
      if (undoStack.length === 0) return null;
      const cur = JSON.stringify(saatIni || {});
      redoStack.push(cur);
      const prev = undoStack.pop();
      terakhirJson = prev;
      return JSON.parse(prev);
    },
    redo(saatIni) {
      if (redoStack.length === 0) return null;
      const cur = JSON.stringify(saatIni || {});
      undoStack.push(cur);
      const next = redoStack.pop();
      terakhirJson = next;
      return JSON.parse(next);
    }
  };
}
