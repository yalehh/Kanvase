// Logika Preset Kualitas Video: validasi batas <= 60 fps, dimensi piksel, estimasi, peringatan berat, deteksi perangkat, & penyimpanan lokal
import { presetKualitas } from '../data/preset-kualitas.js';
import { bacaPengaturan, tulisPengaturan } from './storage.js';

export { presetKualitas };

const KUNCI_GLOBAL = 'kualitas-global';
const KUNCI_PER_TEMPLATE = 'kualitas-per-template';
const KUNCI_TERAKHIR = 'kualitas-terakhir';

export const KUALITAS_STANDAR = {
  rasio: '9:16',
  resolusi: 1080,
  fps: 60
};

// Pastikan nilai FPS tidak pernah melebihi 60 fps dari sumber mana pun
export function batasiFps(fps, bawaan = 30) {
  const n = Number(fps);
  if (!Number.isFinite(n) || n <= 0) return Math.min(presetKualitas.fpsMaksimum, Number(bawaan) || 30);
  return Math.min(presetKualitas.fpsMaksimum, Math.max(1, Math.round(n)));
}

// Normalisasi pilihan FPS ke daftar opsi resmi (24, 30, 60) dan tidak pernah > 60
export function normalisasiFpsOpsi(fps, bawaan = 30) {
  const dibatasi = batasiFps(fps, bawaan);
  const opsiNilai = presetKualitas.fps.map((f) => f.nilai).filter((v) => v <= presetKualitas.fpsMaksimum);
  if (opsiNilai.includes(dibatasi)) return dibatasi;
  if (dibatasi >= 45) return Math.min(60, opsiNilai[opsiNilai.length - 1] || 60);
  if (dibatasi >= 27) return opsiNilai.includes(30) ? 30 : opsiNilai[0] || 30;
  return opsiNilai[0] || 24;
}

export function normalisasiRasio(rasio, bawaan = '9:16') {
  const valid = presetKualitas.rasio.map((r) => r.id);
  if (valid.includes(rasio)) return rasio;
  if (valid.includes(bawaan)) return bawaan;
  return '9:16';
}

export function normalisasiResolusi(resolusi, bawaan = 1080) {
  const n = Number(resolusi);
  const valid = presetKualitas.resolusi.map((r) => r.id);
  if (valid.includes(n)) return n;
  if (Number.isFinite(n) && n > 0) {
    let terdekat = valid[0];
    let selisihMin = Infinity;
    for (const v of valid) {
      const d = Math.abs(v - n);
      if (d < selisihMin) {
        selisihMin = d;
        terdekat = v;
      }
    }
    return terdekat;
  }
  return valid.includes(Number(bawaan)) ? Number(bawaan) : 1080;
}

export function hitungDimensiPiksel(resolusiPendek = 1080, rasio = '9:16') {
  const sisi = normalisasiResolusi(resolusiPendek, 1080);
  const rasioSah = normalisasiRasio(rasio, '9:16');
  if (rasioSah === '16:9') {
    const w = Math.round((sisi * 16) / 9 / 2) * 2;
    return { w, h: sisi };
  }
  if (rasioSah === '1:1') {
    return { w: sisi, h: sisi };
  }
  const h = Math.round((sisi * 16) / 9 / 2) * 2;
  return { w: sisi, h };
}

export function hitungBitrateVideo(resolusiPendek = 1080, fps = 30) {
  const sisi = normalisasiResolusi(resolusiPendek, 1080);
  const fpsAman = batasiFps(fps, 30);
  const infoRes = presetKualitas.resolusi.find((r) => r.id === sisi);
  const faktorRes = infoRes ? infoRes.faktorBitrate : (sisi / 1080) ** 1.7;
  const faktorFps = Math.pow(fpsAman / 30, 0.72);
  return Math.round(5_000_000 * faktorRes * faktorFps);
}

export function deteksiPaketCepat(kualitas) {
  if (!kualitas) return 'kustom';
  const res = normalisasiResolusi(kualitas.resolusi);
  const fps = normalisasiFpsOpsi(kualitas.fps);
  const rasio = normalisasiRasio(kualitas.rasio);

  // Prioritaskan paket yang memiliki rasio spesifik dulu jika semua cocok
  for (const p of presetKualitas.paketCepat) {
    if (p.rasio && p.resolusi === res && p.fps === fps && p.rasio === rasio) {
      return p.id;
    }
  }
  // Paket tanpa rasio tetap (Hemat Cepat, Standar Sosmed) cocok bila resolusi & fps cocok
  for (const p of presetKualitas.paketCepat) {
    if (!p.rasio && p.resolusi === res && p.fps === fps) {
      return p.id;
    }
  }
  return 'kustom';
}

export function namaPaketCepat(paketId) {
  if (!paketId || paketId === 'kustom') return 'Kustom';
  return presetKualitas.paketCepat.find((p) => p.id === paketId)?.nama || 'Kustom';
}

export function normalisasiKualitasVideo(input = {}, fallback = KUALITAS_STANDAR) {
  const fb = fallback || KUALITAS_STANDAR;
  const rasio = normalisasiRasio(input?.rasio, fb.rasio);
  const resolusi = normalisasiResolusi(input?.resolusi, fb.resolusi);
  const fps = normalisasiFpsOpsi(input?.fps, fb.fps);
  const { w, h } = hitungDimensiPiksel(resolusi, rasio);
  const bitrate = hitungBitrateVideo(resolusi, fps);
  const paketTerdeteksi = deteksiPaketCepat({ rasio, resolusi, fps });
  const paketId =
    input?.paketId === 'kustom'
      ? 'kustom'
      : paketTerdeteksi;

  return {
    rasio,
    resolusi,
    fps,
    w,
    h,
    bitrate,
    paketId
  };
}

export function terapkanPaketCepat(paketId, kualitasSaatIni = KUALITAS_STANDAR) {
  const paket = presetKualitas.paketCepat.find((p) => p.id === paketId);
  if (!paket) return normalisasiKualitasVideo(kualitasSaatIni);
  const dasar = normalisasiKualitasVideo(kualitasSaatIni);
  const rasioBaru = paket.rasio || dasar.rasio;
  const hasil = normalisasiKualitasVideo({
    rasio: rasioBaru,
    resolusi: paket.resolusi,
    fps: batasiFps(paket.fps),
    paketId: paket.id
  });
  return { ...hasil, paketId: paket.id };
}

export function formatBadgeKualitas(kualitas) {
  const k = normalisasiKualitasVideo(kualitas);
  return `${k.resolusi}p ${k.fps}fps`;
}

export function formatBadgeKualitasLengkap(kualitas) {
  const k = normalisasiKualitasVideo(kualitas);
  return `${k.resolusi}p ${k.fps}fps · ${k.rasio}`;
}

export function formatUkuranPerkiraan(bytes) {
  const b = Math.max(0, Number(bytes || 0));
  if (b < 1024 * 1024) return `~${Math.max(1, Math.round(b / 1024))} KB`;
  const mb = b / (1024 * 1024);
  if (mb < 1024) return `~${mb >= 100 ? Math.round(mb) : mb.toFixed(1).replace('.', ',')} MB`;
  const gb = mb / 1024;
  return `~${gb.toFixed(2).replace('.', ',')} GB`;
}

export function formatWaktuPerkiraan(detik) {
  const d = Math.max(1, Math.round(Number(detik || 0)));
  if (d < 60) return `~${d} detik`;
  const menit = Math.floor(d / 60);
  const sisa = d % 60;
  return sisa > 0 ? `~${menit} mnt ${sisa} dtk` : `~${menit} menit`;
}

export function deteksiKemampuanPerangkat(lingkungan = null) {
  const nav = lingkungan?.navigator ?? (typeof navigator !== 'undefined' ? navigator : null);
  const win = lingkungan?.window ?? (typeof window !== 'undefined' ? window : null);

  const memoriGb = Number.isFinite(Number(nav?.deviceMemory)) ? Number(nav.deviceMemory) : null;
  const intiCpu = Number.isFinite(Number(nav?.hardwareConcurrency)) ? Number(nav.hardwareConcurrency) : null;
  const webCodecs = Boolean(win && typeof win.VideoEncoder !== 'undefined' && typeof win.VideoFrame !== 'undefined');
  const mediaRecorder = Boolean(win && typeof win.MediaRecorder !== 'undefined');

  let skorPerangkat = 'sedang';
  const alasan = [];

  if (memoriGb !== null && memoriGb <= 2) {
    skorPerangkat = 'lemah';
    alasan.push(`RAM perangkat terdeteksi ${memoriGb} GB`);
  }
  if (intiCpu !== null && intiCpu <= 2) {
    skorPerangkat = 'lemah';
    alasan.push(`jumlah inti CPU ${intiCpu}`);
  }
  if (!webCodecs) {
    if (skorPerangkat !== 'lemah') skorPerangkat = 'sedang';
    alasan.push('browser memakai perekam kanvas cadangan (tanpa WebCodecs)');
  }
  if (skorPerangkat !== 'lemah' && (memoriGb === null || memoriGb >= 8) && (intiCpu === null || intiCpu >= 6) && webCodecs) {
    skorPerangkat = 'kuat';
  }

  const tidakKuat = skorPerangkat === 'lemah' || !webCodecs;
  const rekomendasiPaketId = skorPerangkat === 'lemah' ? 'hemat-cepat' : !webCodecs ? 'standar-sosmed' : null;
  const rekomendasiKualitas =
    skorPerangkat === 'lemah'
      ? { resolusi: 480, fps: 24 }
      : !webCodecs
        ? { resolusi: 720, fps: 30 }
        : null;

  const pesanRekomendasi = tidakKuat
    ? `Perangkat dinilai ${skorPerangkat === 'lemah' ? 'ringan/terbatas' : 'menengah'} (${alasan.join(', ') || 'kapasitas terbatas'}). Disarankan memakai ${skorPerangkat === 'lemah' ? 'Hemat Cepat (480p 24fps)' : 'Standar Sosmed (720p 30fps)'}, namun kamu tetap bebas memilih kualitas apa pun.`
    : '';

  return {
    skorPerangkat,
    memoriGb,
    intiCpu,
    webCodecs,
    mediaRecorder,
    tidakKuat,
    rekomendasiPaketId,
    rekomendasiKualitas,
    pesanRekomendasi
  };
}

export function estimasiEksporVideo(opsi = {}, kemampuan = null) {
  const durasi = Math.max(1, Number(opsi.durasiDetik || 30));
  const kualitas = normalisasiKualitasVideo(opsi);
  const totalFrame = Math.max(1, Math.round(durasi * kualitas.fps));
  const bitrateAudio = 128_000;
  // Ukuran file = (bitrate video + audio) * durasi / 8, dengan faktor efisiensi kompresi ~0.88
  const perkiraanUkuranByte = Math.round(((kualitas.bitrate + bitrateAudio) * durasi / 8) * 0.88);

  const infoPerangkat = kemampuan || deteksiKemampuanPerangkat();
  const faktorResolusi = (kualitas.w * kualitas.h) / (1080 * 1920);
  // Estimasi waktu per frame di browser (SVG -> Canvas + encode):
  // ~14 ms untuk 1080p di perangkat sedang dengan WebCodecs, lebih lama untuk 4K atau tanpa WebCodecs
  const msPerFrameDasar = infoPerangkat.webCodecs ? 13 : 28;
  const faktorCpu =
    infoPerangkat.skorPerangkat === 'lemah' ? 1.8 : infoPerangkat.skorPerangkat === 'kuat' ? 0.72 : 1.0;
  const msPerFrame = Math.max(8, msPerFrameDasar * Math.max(0.35, Math.pow(faktorResolusi, 0.82)) * faktorCpu);
  const waktuRenderSaja = (totalFrame * msPerFrame) / 1000;
  // Bila pakai MediaRecorder tanpa WebCodecs, durasi rekam minimal sepanjang durasi video
  const perkiraanWaktuDetik = infoPerangkat.webCodecs
    ? Math.max(3, Math.round(waktuRenderSaja + Math.min(8, durasi * 0.05)))
    : Math.max(Math.round(durasi), Math.round(waktuRenderSaja));

  // Peringatan kombinasi berat
  let peringatanBerat = '';
  const is4k60 = kualitas.resolusi >= 2160 && kualitas.fps >= 60;
  const isDurasiPanjangTinggi = durasi > 180 && kualitas.resolusi >= 1440;
  const is4k = kualitas.resolusi >= 2160;
  const isQhd60 = kualitas.resolusi >= 1440 && kualitas.fps >= 60;

  if (is4k60) {
    peringatanBerat =
      'Kombinasi sangat berat: 2160p 4K pada 60 fps membutuhkan memori dan prosesor tinggi. Disarankan menurunkan ke 1080p 30 fps atau 720p agar render jauh lebih cepat dan stabil.';
  } else if (isDurasiPanjangTinggi) {
    peringatanBerat =
      `Kombinasi berat: durasi di atas 3 menit (${Math.round(durasi)} detik) dengan resolusi ${kualitas.resolusi}p akan memakan waktu render lama dan file besar. Disarankan menurunkan ke 1080p 30 fps.`;
  } else if (is4k) {
    peringatanBerat =
      'Resolusi 2160p 4K berat dan membutuhkan perangkat kuat. Pertimbangkan 1080p Full HD jika proses terasa lambat.';
  } else if (isQhd60) {
    peringatanBerat =
      'Kombinasi 1440p QHD dengan 60 fps cukup berat di browser. Pertimbangkan 1080p 60 fps atau 1440p 30 fps untuk hasil lebih ringan.';
  }

  return {
    kualitas,
    durasiDetik: durasi,
    totalFrame,
    perkiraanUkuranByte,
    perkiraanUkuranLabel: formatUkuranPerkiraan(perkiraanUkuranByte),
    perkiraanWaktuDetik,
    perkiraanWaktuLabel: formatWaktuPerkiraan(perkiraanWaktuDetik),
    peringatanBerat,
    adaPeringatanBerat: Boolean(peringatanBerat)
  };
}

// --- Penyimpanan Preferensi Pengguna ---

export function ambilKualitasGlobal() {
  const raw = bacaPengaturan(KUNCI_GLOBAL, null);
  if (!raw || typeof raw !== 'object') return null;
  return normalisasiKualitasVideo(raw);
}

export function simpanKualitasGlobal(kualitasAtauNull) {
  if (!kualitasAtauNull) {
    tulisPengaturan(KUNCI_GLOBAL, null);
    return null;
  }
  const norm = normalisasiKualitasVideo(kualitasAtauNull);
  tulisPengaturan(KUNCI_GLOBAL, norm);
  tulisPengaturan(KUNCI_TERAKHIR, norm);
  return norm;
}

export function ambilPetaKualitasTemplate() {
  const raw = bacaPengaturan(KUNCI_PER_TEMPLATE, {});
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
}

export function ambilOverrideTemplate(templateId) {
  if (!templateId) return null;
  const peta = ambilPetaKualitasTemplate();
  const entri = peta[templateId];
  return entri && typeof entri === 'object' ? normalisasiKualitasVideo(entri) : null;
}

export function simpanKualitasTemplate(templateId, kualitasAtauNull) {
  if (!templateId) return null;
  const peta = { ...ambilPetaKualitasTemplate() };
  if (!kualitasAtauNull) {
    delete peta[templateId];
    tulisPengaturan(KUNCI_PER_TEMPLATE, peta);
    return null;
  }
  const norm = normalisasiKualitasVideo(kualitasAtauNull);
  peta[templateId] = norm;
  tulisPengaturan(KUNCI_PER_TEMPLATE, peta);
  tulisPengaturan(KUNCI_TERAKHIR, norm);
  return norm;
}

export function ambilKualitasTerakhir() {
  const raw = bacaPengaturan(KUNCI_TERAKHIR, null);
  return raw && typeof raw === 'object' ? normalisasiKualitasVideo(raw) : null;
}

export function simpanKualitasTerakhir(kualitas) {
  const norm = normalisasiKualitasVideo(kualitas);
  tulisPengaturan(KUNCI_TERAKHIR, norm);
  return norm;
}

export function ambilKualitasEfektifTemplate(tpl) {
  const bawaan = normalisasiKualitasVideo(tpl?.kualitasBawaan || KUALITAS_STANDAR, KUALITAS_STANDAR);
  const override = ambilOverrideTemplate(tpl?.id);
  if (override) {
    return { ...override, sumber: 'kartu', samaDenganBawaan: samaKualitas(override, bawaan) };
  }
  const globalCfg = ambilKualitasGlobal();
  if (globalCfg) {
    return { ...globalCfg, sumber: 'global', samaDenganBawaan: samaKualitas(globalCfg, bawaan) };
  }
  return { ...bawaan, sumber: 'bawaan', samaDenganBawaan: true };
}

export function samaKualitas(a, b) {
  if (!a || !b) return false;
  const na = normalisasiKualitasVideo(a);
  const nb = normalisasiKualitasVideo(b);
  return na.rasio === nb.rasio && na.resolusi === nb.resolusi && na.fps === nb.fps;
}
