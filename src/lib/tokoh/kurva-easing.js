// Pustaka Kurva Easing, Gaya Gerak Karakter (4 Preset), & Konfigurasi Kehalusan Animasi
import { bacaPengaturan, tulisPengaturan } from '../storage.js';

export const KUNCI_ANIMASI_GLOBAL = 'animasi-kehalusan-global';

export function linear(t) {
  return Math.max(0, Math.min(1, Number(t) || 0));
}

export function easeInOutSine(t) {
  const x = linear(t);
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

export function easeInOutCubic(t) {
  const x = linear(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutCubic(t) {
  const x = linear(t);
  return 1 - Math.pow(1 - x, 3);
}

export function easeOutBack(t, overshoot = 1.70158) {
  const x = linear(t);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2);
}

export function easeAnticipation(t) {
  return easeOutBack(t, 1.70158);
}

export function easeOutElastic(t) {
  const x = linear(t);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const c4 = (2 * Math.PI) / 3.4;
  return Math.pow(2, -9 * x) * Math.sin((x * 10 - 0.75) * c4) + 1;
}

export function easeSpring(t, kekakuan = 0.9, redaman = 6.2) {
  const x = linear(t);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const amp = Math.exp(-redaman * x);
  return 1 - amp * (Math.cos(x * Math.PI * 3.2 * kekakuan) + 0.28 * Math.sin(x * Math.PI * 3.2 * kekakuan));
}

export function easeOutBounce(t) {
  let x = linear(t);
  const n1 = 7.5625;
  const d1 = 2.75;
  if (x < 1 / d1) return n1 * x * x;
  if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
  if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
  return n1 * (x -= 2.625 / d1) * x + 0.984375;
}

export const KURVA_EASING_LIST = [
  { id: 'easeInOut', nama: 'Halus Alami (Ease In-Out)', fn: easeInOutSine },
  { id: 'easeInOutCubic', nama: 'Melengkung Lembut (Cubic)', fn: easeInOutCubic },
  { id: 'easeOutCubic', nama: 'Cepat Lalu Tenang (Ease Out)', fn: easeOutCubic },
  { id: 'easeOutBack', nama: 'Membal Ringan (Back)', fn: easeOutBack },
  { id: 'easeOutElastic', nama: 'Elastik Ringan (Elastic)', fn: easeOutElastic },
  { id: 'spring', nama: 'Pegas Alami (Spring)', fn: easeSpring },
  { id: 'easeAnticipation', nama: 'Antisipasi Sebelum Gerak', fn: easeAnticipation },
  { id: 'easeOutBounce', nama: 'Memantul Mendarat (Bounce)', fn: easeOutBounce },
  { id: 'linear', nama: 'Konstan (Linear)', fn: linear }
];

const PETA_KURVA = new Map(KURVA_EASING_LIST.map((k) => [k.id, k.fn]));
PETA_KURVA.set('easeInOutSine', easeInOutSine);

export function terapkanKurvaEasing(t, namaKurva = 'easeInOut') {
  const fn = PETA_KURVA.get(namaKurva) || easeInOutSine;
  return fn(linear(t));
}

export const GAYA_GERAK_PRESETS = [
  {
    id: 'realistis',
    nama: 'Realistis',
    deskripsi: 'Gerak proporsional dengan antisipasi dan lenturan lembut.',
    kurvaDefault: 'easeInOutCubic',
    faktorAntisipasi: 0.65,
    faktorSquash: 0.48,
    faktorFollowThrough: 0.72,
    skalaKecepatan: 0.96,
    kuantisasiFps: 0
  },
  {
    id: 'kartun-lentur',
    nama: 'Kartun Lentur',
    deskripsi: 'Squash & stretch hidup, overshoot membal, penuh ekspresi.',
    kurvaDefault: 'easeOutBack',
    faktorAntisipasi: 1.35,
    faktorSquash: 1.38,
    faktorFollowThrough: 1.35,
    skalaKecepatan: 1.05,
    kuantisasiFps: 0
  },
  {
    id: 'kaku-boneka',
    nama: 'Kaku Boneka (stop-motion)',
    deskripsi: 'Langkah patah bergaya stop-motion 8 ketukan per detik.',
    kurvaDefault: 'easeOutCubic',
    faktorAntisipasi: 0.35,
    faktorSquash: 0.16,
    faktorFollowThrough: 0.28,
    skalaKecepatan: 1.0,
    kuantisasiFps: 8
  },
  {
    id: 'cepat-lincah',
    nama: 'Cepat Lincah',
    deskripsi: 'Respons gesit dengan pegas tajam dan energi tinggi.',
    kurvaDefault: 'spring',
    faktorAntisipasi: 0.92,
    faktorSquash: 1.05,
    faktorFollowThrough: 1.15,
    skalaKecepatan: 1.24,
    kuantisasiFps: 0
  }
];

export function ambilGayaGerakPreset(id = 'realistis') {
  return GAYA_GERAK_PRESETS.find((g) => g.id === id) || GAYA_GERAK_PRESETS[0];
}

export function kuantisasiWaktuGayaGerak(waktu, gayaGerakId = 'realistis') {
  const preset = ambilGayaGerakPreset(gayaGerakId);
  const w = Math.max(0, Number(waktu) || 0);
  if (preset.kuantisasiFps > 0) {
    return Math.floor(w * preset.kuantisasiFps) / preset.kuantisasiFps;
  }
  return w;
}

export const TINGKAT_KEHALUSAN_LIST = [
  { id: 'standar', nama: 'Standar', blendDetik: 0.22, intensitasSekunder: 0.72, intensitasSquash: 0.75 },
  { id: 'halus', nama: 'Halus', blendDetik: 0.3, intensitasSekunder: 1.0, intensitasSquash: 1.0 },
  { id: 'sangat-halus', nama: 'Sangat Halus', blendDetik: 0.38, intensitasSekunder: 1.25, intensitasSquash: 1.15 }
];

export const KONFIG_KEHALUSAN_BAWAAN = {
  tingkatKehalusan: 'halus',
  intensitasSekunder: 1.0,
  intensitasSquashStretch: 1.0,
  kecepatanGlobal: 1.0,
  napasAktif: true,
  kedipAktif: true,
  squashStretchAktif: true,
  modeHemat: false,
  modePengembang: false
};

export function normalisasiKonfigAnimasi(input = {}) {
  const tingkat = TINGKAT_KEHALUSAN_LIST.find((t) => t.id === input?.tingkatKehalusan) || TINGKAT_KEHALUSAN_LIST[1];
  const clampNum = (v, min, max, fallback) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  };
  return {
    tingkatKehalusan: tingkat.id,
    blendDetik: clampNum(input?.blendDetik, 0.2, 0.45, tingkat.blendDetik),
    intensitasSekunder: clampNum(input?.intensitasSekunder, 0, 1.8, tingkat.intensitasSekunder),
    intensitasSquashStretch: clampNum(input?.intensitasSquashStretch, 0, 1.8, tingkat.intensitasSquash),
    kecepatanGlobal: clampNum(input?.kecepatanGlobal, 0.25, 2.0, 1.0),
    napasAktif: input?.napasAktif !== false,
    kedipAktif: input?.kedipAktif !== false,
    squashStretchAktif: input?.squashStretchAktif !== false,
    modeHemat: Boolean(input?.modeHemat),
    modePengembang: Boolean(input?.modePengembang)
  };
}

export function bacaKonfigAnimasiGlobal() {
  return normalisasiKonfigAnimasi(bacaPengaturan(KUNCI_ANIMASI_GLOBAL, {}));
}

export function simpanKonfigAnimasiGlobal(cfg) {
  const norm = normalisasiKonfigAnimasi(cfg);
  tulisPengaturan(KUNCI_ANIMASI_GLOBAL, norm);
  return norm;
}

export function ambilKonfigAnimasiProyek(proyek, opsi = {}) {
  const globalCfg = bacaKonfigAnimasiGlobal();
  const proyekCfg = proyek?.animasi || {};
  return normalisasiKonfigAnimasi({
    ...globalCfg,
    ...proyekCfg,
    ...opsi
  });
}
