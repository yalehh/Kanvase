// Perpustakaan Pose & Aksi: 46 pose dasar + 42 gerakan ekspresif ber-IK, Easing, Antisipasi, Follow-Through, & Squash-Stretch
import {
  PUSTAKA_GERAKAN,
  ambilInfoGerakan,
  terapkanKurvaEasing,
  ambilGayaGerakPreset,
  kuantisasiWaktuGayaGerak,
  normalisasiKonfigAnimasi,
  easeOutCubic,
  easeOutBounce,
  easeOutBack,
  easeOutElastic,
  easeSpring,
  easeAnticipation,
  easeInOutSine,
  easeInOutCubic
} from './tokoh/animasi-aksi.js';
import { terapkanIkDanKontakLantai } from './tokoh/kinematika.js';

export const POSE_LIST = [
  { id: 'berdiri', nama: 'Berdiri Santai', kategori: 'Dasar', sendi: { leher: 0, bahuKiri: 18, sikuKiri: 12, bahuKanan: -18, sikuKanan: -12, pinggulKiri: 4, lututKiri: 0, pinggulKanan: -4, lututKanan: 0, badanY: 0, badanRot: 0 } },
  { id: 'siap', nama: 'Siap Tegas', kategori: 'Dasar', sendi: { leher: 0, bahuKiri: 10, sikuKiri: 8, bahuKanan: -10, sikuKanan: -8, pinggulKiri: 6, lututKiri: 0, pinggulKanan: -6, lututKanan: 0, badanY: 0, badanRot: 0 } },
  { id: 'jalan', nama: 'Berjalan', kategori: 'Gerak', siklus: true, sendi: { leher: 2, bahuKiri: 32, sikuKiri: 25, bahuKanan: -32, sikuKanan: -20, pinggulKiri: -26, lututKiri: 18, pinggulKanan: 26, lututKanan: 10, badanY: -2, badanRot: 3 } },
  { id: 'lari', nama: 'Berlari Cepat', kategori: 'Gerak', siklus: true, sendi: { leher: 8, bahuKiri: 58, sikuKiri: 70, bahuKanan: -58, sikuKanan: -65, pinggulKiri: -48, lututKiri: 48, pinggulKanan: 45, lututKanan: 30, badanY: -5, badanRot: 12 } },
  { id: 'loncat', nama: 'Meloncat Girang', kategori: 'Gerak', siklus: true, sendi: { leher: -6, bahuKiri: 135, sikuKiri: 20, bahuKanan: -135, sikuKanan: -20, pinggulKiri: -25, lututKiri: 55, pinggulKanan: 25, lututKanan: 55, badanY: -18, badanRot: 0 } },
  { id: 'duduk', nama: 'Duduk Santai', kategori: 'Dasar', sendi: { leher: 2, bahuKiri: 22, sikuKiri: 35, bahuKanan: -22, sikuKanan: -35, pinggulKiri: -82, lututKiri: 82, pinggulKanan: -78, lututKanan: 78, badanY: 16, badanRot: -2 } },
  { id: 'duduk-kerja', nama: 'Duduk Mengetik', kategori: 'Aktivitas', sendi: { leher: 10, bahuKiri: 55, sikuKiri: 65, bahuKanan: -55, sikuKanan: -65, pinggulKiri: -85, lututKiri: 85, pinggulKanan: -85, lututKanan: 85, badanY: 16, badanRot: 5 } },
  { id: 'tunjuk', nama: 'Menunjuk', kategori: 'Ekspresi', sendi: { leher: -4, bahuKiri: 20, sikuKiri: 15, bahuKanan: -95, sikuKanan: 0, pinggulKiri: 6, lututKiri: 0, pinggulKanan: -8, lututKanan: 0, badanY: 0, badanRot: 4 } },
  { id: 'tunjuk-atas', nama: 'Tunjuk Ke Atas', kategori: 'Ekspresi', sendi: { leher: -12, bahuKiri: 18, sikuKiri: 15, bahuKanan: -155, sikuKanan: -5, pinggulKiri: 5, lututKiri: 0, pinggulKanan: -5, lututKanan: 0, badanY: -2, badanRot: -3 } },
  { id: 'melambai', nama: 'Melambai Sapa', kategori: 'Sosial', siklus: true, sendi: { leher: -5, bahuKiri: 20, sikuKiri: 12, bahuKanan: -145, sikuKanan: -35, pinggulKiri: 5, lututKiri: 0, pinggulKanan: -5, lututKanan: 0, badanY: 0, badanRot: -3 } },
  { id: 'angkat-tangan', nama: 'Angkat Kedua Tangan', kategori: 'Ekspresi', sendi: { leher: -8, bahuKiri: 150, sikuKiri: 15, bahuKanan: -150, sikuKanan: -15, pinggulKiri: 8, lututKiri: 0, pinggulKanan: -8, lututKanan: 0, badanY: -3, badanRot: 0 } },
  { id: 'berpikir', nama: 'Berpikir Mendalam', kategori: 'Ekspresi', sendi: { leher: 8, bahuKiri: 24, sikuKiri: 45, bahuKanan: -72, sikuKanan: -110, pinggulKiri: 4, lututKiri: 0, pinggulKanan: -6, lututKanan: 5, badanY: 0, badanRot: -2 } },
  { id: 'bingung', nama: 'Bingung Menggaruk', kategori: 'Ekspresi', sendi: { leher: 12, bahuKiri: 48, sikuKiri: 35, bahuKanan: -125, sikuKanan: -105, pinggulKiri: 6, lututKiri: 4, pinggulKanan: -6, lututKanan: 4, badanY: 0, badanRot: 4 } },
  { id: 'tertawa', nama: 'Tertawa Lepas', kategori: 'Ekspresi', siklus: true, sendi: { leher: -14, bahuKiri: 45, sikuKiri: 85, bahuKanan: -45, sikuKanan: -85, pinggulKiri: 8, lututKiri: 8, pinggulKanan: -8, lututKanan: 8, badanY: 2, badanRot: -6 } },
  { id: 'menangis', nama: 'Menangis Sedih', kategori: 'Ekspresi', siklus: true, sendi: { leher: 16, bahuKiri: 85, sikuKiri: 105, bahuKanan: -85, sikuKanan: -105, pinggulKiri: 4, lututKiri: 6, pinggulKanan: -4, lututKanan: 6, badanY: 4, badanRot: 8 } },
  { id: 'tepuk-tangan', nama: 'Bertepuk Tangan', kategori: 'Sosial', siklus: true, sendi: { leher: -4, bahuKiri: 68, sikuKiri: 88, bahuKanan: -68, sikuKanan: -88, pinggulKiri: 5, lututKiri: 0, pinggulKanan: -5, lututKanan: 0, badanY: -1, badanRot: 0 } },
  { id: 'mengetik', nama: 'Mengetik Cepat', kategori: 'Aktivitas', siklus: true, sendi: { leher: 12, bahuKiri: 50, sikuKiri: 82, bahuKanan: -50, sikuKanan: -82, pinggulKiri: 5, lututKiri: 0, pinggulKanan: -5, lututKanan: 0, badanY: 2, badanRot: 5 } },
  { id: 'membaca', nama: 'Membaca Buku', kategori: 'Aktivitas', sendi: { leher: 15, bahuKiri: 46, sikuKiri: 75, bahuKanan: -46, sikuKanan: -75, pinggulKiri: 4, lututKiri: 0, pinggulKanan: -4, lututKanan: 0, badanY: 0, badanRot: 4 } },
  { id: 'bicara', nama: 'Berbicara Aktif', kategori: 'Sosial', siklus: true, sendi: { leher: 2, bahuKiri: 38, sikuKiri: 55, bahuKanan: -58, sikuKanan: -45, pinggulKiri: 5, lututKiri: 0, pinggulKanan: -5, lututKanan: 0, badanY: 0, badanRot: 2 } },
  { id: 'presentasi', nama: 'Presentasi Meyakinkan', kategori: 'Sosial', siklus: true, sendi: { leher: -2, bahuKiri: 75, sikuKiri: 30, bahuKanan: -75, sikuKanan: -30, pinggulKiri: 6, lututKiri: 0, pinggulKanan: -6, lututKanan: 0, badanY: 0, badanRot: 0 } },
  { id: 'serahkan', nama: 'Menyerahkan Sesuatu', kategori: 'Sosial', sendi: { leher: 4, bahuKiri: 22, sikuKiri: 20, bahuKanan: -82, sikuKanan: -18, pinggulKiri: 10, lututKiri: 8, pinggulKanan: -8, lututKanan: 0, badanY: 2, badanRot: 8 } },
  { id: 'terbang', nama: 'Terbang / Melayang', kategori: 'Gerak', siklus: true, sendi: { leher: -10, bahuKiri: 118, sikuKiri: 18, bahuKanan: -118, sikuKanan: -18, pinggulKiri: -12, lututKiri: 18, pinggulKanan: 16, lututKanan: 12, badanY: -20, badanRot: 18 } },
  { id: 'jatuh', nama: 'Jatuh Terkejut', kategori: 'Gerak', sendi: { leher: -15, bahuKiri: 125, sikuKiri: 35, bahuKanan: -125, sikuKanan: -35, pinggulKiri: -40, lututKiri: 35, pinggulKanan: 35, lututKanan: 45, badanY: 18, badanRot: -28 } },
  { id: 'hormat', nama: 'Menunduk Hormat', kategori: 'Sosial', sendi: { leher: 22, bahuKiri: 18, sikuKiri: 35, bahuKanan: -18, sikuKanan: -35, pinggulKiri: 4, lututKiri: 0, pinggulKanan: -4, lututKanan: 0, badanY: 4, badanRot: 24 } },
  { id: 'salam-nusantara', nama: 'Salam Takzim', kategori: 'Budaya', sendi: { leher: 8, bahuKiri: 44, sikuKiri: 105, bahuKanan: -44, sikuKanan: -105, pinggulKiri: 4, lututKiri: 0, pinggulKanan: -4, lututKanan: 0, badanY: 0, badanRot: 5 } },
  { id: 'bersalaman', nama: 'Mengulurkan Jabat Tangan', kategori: 'Sosial', sendi: { leher: 2, bahuKiri: 16, sikuKiri: 12, bahuKanan: -72, sikuKanan: -14, pinggulKiri: 5, lututKiri: 0, pinggulKanan: -5, lututKanan: 0, badanY: 0, badanRot: 4 } },
  { id: 'debat', nama: 'Bertengkar Ringan', kategori: 'Ekspresi', siklus: true, sendi: { leher: -4, bahuKiri: 65, sikuKiri: 60, bahuKanan: -95, sikuKanan: -40, pinggulKiri: 12, lututKiri: 8, pinggulKanan: -12, lututKanan: 0, badanY: 0, badanRot: 10 } },
  { id: 'berdansa', nama: 'Berdansa Riang', kategori: 'Gerak', siklus: true, sendi: { leher: -6, bahuKiri: 112, sikuKiri: 45, bahuKanan: -72, sikuKanan: -65, pinggulKiri: -18, lututKiri: 26, pinggulKanan: 18, lututKanan: 18, badanY: -6, badanRot: -8 } },
  { id: 'silat-pasang', nama: 'Kuda-Kuda Silat', kategori: 'Budaya', sendi: { leher: 0, bahuKiri: 85, sikuKiri: 60, bahuKanan: -65, sikuKanan: -95, pinggulKiri: 32, lututKiri: 35, pinggulKanan: -32, lututKanan: 35, badanY: 10, badanRot: 6 } },
  { id: 'tari-tradisional', nama: 'Gerak Tari Lentik', kategori: 'Budaya', siklus: true, sendi: { leher: -8, bahuKiri: 98, sikuKiri: 52, bahuKanan: -98, sikuKanan: -52, pinggulKiri: 14, lututKiri: 22, pinggulKanan: -14, lututKanan: 22, badanY: 6, badanRot: 4 } },
  { id: 'kaget', nama: 'Kaget Melompat', kategori: 'Ekspresi', sendi: { leher: -10, bahuKiri: 115, sikuKiri: 55, bahuKanan: -115, sikuKanan: -55, pinggulKiri: 14, lututKiri: 18, pinggulKanan: -14, lututKanan: 18, badanY: -10, badanRot: -6 } },
  { id: 'jempol', nama: 'Acungkan Jempol', kategori: 'Ekspresi', sendi: { leher: -4, bahuKiri: 16, sikuKiri: 14, bahuKanan: -88, sikuKanan: -75, pinggulKiri: 5, lututKiri: 0, pinggulKanan: -5, lututKanan: 0, badanY: 0, badanRot: -2 } },
  { id: 'tolak', nama: 'Menolak Tegas', kategori: 'Ekspresi', sendi: { leher: -4, bahuKiri: 68, sikuKiri: 25, bahuKanan: -68, sikuKanan: -25, pinggulKiri: 8, lututKiri: 0, pinggulKanan: -8, lututKanan: 0, badanY: 0, badanRot: -8 } },
  { id: 'bisik', nama: 'Berbisik Rahasia', kategori: 'Sosial', sendi: { leher: 10, bahuKiri: 20, sikuKiri: 20, bahuKanan: -88, sikuKanan: -108, pinggulKiri: 6, lututKiri: 4, pinggulKanan: -6, lututKanan: 0, badanY: 2, badanRot: 10 } },
  { id: 'masak', nama: 'Memasak di Dapur', kategori: 'Aktivitas', siklus: true, sendi: { leher: 8, bahuKiri: 52, sikuKiri: 58, bahuKanan: -64, sikuKanan: -65, pinggulKiri: 6, lututKiri: 0, pinggulKanan: -6, lututKanan: 0, badanY: 0, badanRot: 4 } },
  { id: 'rekam-hp', nama: 'Merekam Video HP', kategori: 'Aktivitas', sendi: { leher: 2, bahuKiri: 18, sikuKiri: 12, bahuKanan: -95, sikuKanan: -55, pinggulKiri: 6, lututKiri: 0, pinggulKanan: -6, lututKanan: 0, badanY: 0, badanRot: -3 } },
  { id: 'mendengarkan', nama: 'Pasang Telinga', kategori: 'Ekspresi', sendi: { leher: -10, bahuKiri: 22, sikuKiri: 20, bahuKanan: -115, sikuKanan: -115, pinggulKiri: 5, lututKiri: 0, pinggulKanan: -5, lututKanan: 0, badanY: 0, badanRot: -6 } },
  { id: 'tidur-lelap', nama: 'Mengantuk Berat', kategori: 'Ekspresi', siklus: true, sendi: { leher: 26, bahuKiri: 12, sikuKiri: 14, bahuKanan: -12, sikuKanan: -14, pinggulKiri: 4, lututKiri: 8, pinggulKanan: -4, lututKanan: 8, badanY: 4, badanRot: 12 } },
  { id: 'peregangan', nama: 'Peregangan Pagi', kategori: 'Aktivitas', siklus: true, sendi: { leher: -10, bahuKiri: 165, sikuKiri: 10, bahuKanan: -165, sikuKanan: -10, pinggulKiri: 8, lututKiri: 0, pinggulKanan: -8, lututKanan: 0, badanY: -4, badanRot: 0 } },
  { id: 'angkat-beban', nama: 'Mengangkat Barang', kategori: 'Aktivitas', sendi: { leher: 6, bahuKiri: 68, sikuKiri: 75, bahuKanan: -68, sikuKanan: -75, pinggulKiri: 16, lututKiri: 26, pinggulKanan: -16, lututKanan: 26, badanY: 8, badanRot: 6 } },
  { id: 'rayakan', nama: 'Selebrasi Kemenangan', kategori: 'Sosial', siklus: true, sendi: { leher: -12, bahuKiri: 142, sikuKiri: 32, bahuKanan: -142, sikuKanan: -32, pinggulKiri: 12, lututKiri: 10, pinggulKanan: -12, lututKanan: 10, badanY: -8, badanRot: 0 } },
  { id: 'jongkok', nama: 'Jongkok Mengamati', kategori: 'Dasar', sendi: { leher: -8, bahuKiri: 40, sikuKiri: 65, bahuKanan: -40, sikuKanan: -65, pinggulKiri: -58, lututKiri: 112, pinggulKanan: -54, lututKanan: 108, badanY: 22, badanRot: 10 } }
];

export const AKSI_LIST = PUSTAKA_GERAKAN.map((g) => ({
  id: g.id,
  nama: g.nama,
  kategori: g.kategori
}));

export function ambilPose(id) {
  return POSE_LIST.find((p) => p.id === id) || POSE_LIST[0];
}

export function interpolasiPose(poseA, poseB, t, namaKurva = 'linear') {
  const f = namaKurva === 'linear' ? Math.max(0, Math.min(1, t)) : terapkanKurvaEasing(t, namaKurva);
  const hasil = {};
  const sA = poseA?.sendi || poseA || {};
  const sB = poseB?.sendi || poseB || {};
  const keys = new Set([...Object.keys(sA), ...Object.keys(sB)]);
  for (const k of keys) {
    const va = sA[k];
    const vb = sB[k];
    if (typeof va === 'number' && typeof vb === 'number') {
      hasil[k] = va + (vb - va) * f;
    } else if (typeof vb === 'number' && va === undefined) {
      hasil[k] = vb * f;
    } else if (typeof va === 'number' && vb === undefined) {
      hasil[k] = va * (1 - f);
    } else if (vb !== undefined) {
      hasil[k] = f >= 0.5 ? vb : va;
    } else {
      hasil[k] = va;
    }
  }
  return hasil;
}

function evaluasiPoseTunggal(poseId, aksiId, waktu, kecepatan, opsi, infoGerak) {
  const dasar = {
    ...ambilPose(poseId).sendi,
    pergelanganKiri: 0,
    pergelanganKanan: 0,
    pergelanganTanganKiri: 0,
    pergelanganTanganKanan: 0,
    telingaKiri: 0,
    telingaKanan: 0,
    rambutAyun: 0,
    pakaianAyun: 0,
    squashX: 1,
    stretchY: 1,
    xOffset: 0,
    barangJatuhY: 0,
    barangJatuhRot: 0,
    ekorAyun: 0,
    ledNyala: 1,
    pupilX: 0,
    pupilY: 0,
    izinkanTembusLantai: false
  };

  if (opsi.kurangiGerak) {
    return dasar;
  }

  const kehalusan = infoGerak.kehalusan;
  const gaya = infoGerak.gayaGerak;
  const seed = Number(opsi.seedTokoh || 1);
  const faseSeed = ((seed * 1.6180339) % 1) * Math.PI * 2;
  const wMentah = Math.max(0, Number(waktu) || 0) * (kecepatan || 1) * kehalusan.kecepatanGlobal * gaya.skalaKecepatan;
  const w = gaya.kuantisasiFps > 0 ? Math.floor(wMentah * gaya.kuantisasiFps) / gaya.kuantisasiFps : wMentah;

  const kurvaClip = opsi.kurvaEasing || ambilInfoGerakan(aksiId).kurvaDefault || gaya.kurvaDefault || 'easeInOut';
  const fSquashGlobal = kehalusan.squashStretchAktif ? kehalusan.intensitasSquashStretch * gaya.faktorSquash : 0;
  const fAnti = gaya.faktorAntisipasi;
  const gayaIdle = opsi.gayaIdle || 'napas-telinga';

  // 1. IDLE ALAMI + VARIASI SEED PER TOKOH (siklus napas 3-5 detik, pandang kecil, goyangan berat badan)
  if (kehalusan.napasAktif) {
    const periodeNapas = gayaIdle === 'mantul-ceria' ? 3.1 : gayaIdle === 'ayun-tenang' ? 4.8 : 3.6 + (seed % 5) * 0.32;
    const freqNapas = (Math.PI * 2) / periodeNapas;
    const ampNapas = gayaIdle === 'mantul-ceria' ? 1.9 : gayaIdle === 'napas-rapi' ? 0.9 : 1.25;
    const napas = Math.sin(w * freqNapas + faseSeed);
    dasar.badanY += napas * ampNapas;
    dasar.stretchY = 1 + napas * (gayaIdle === 'mantul-ceria' ? 0.028 : 0.018) * Math.min(1.2, 0.5 + fSquashGlobal * 0.5);
    dasar.squashX = 1 - napas * (gayaIdle === 'mantul-ceria' ? 0.022 : 0.014) * Math.min(1.2, 0.5 + fSquashGlobal * 0.5);
  }

  // Perubahan arah pandang kecil & natural saat diam
  if (!kehalusan.modeHemat) {
    const pandangSiklus = (w + seed * 0.9) % 6.4;
    if (pandangSiklus > 4.2 && pandangSiklus < 5.8) {
      const fP = Math.sin(((pandangSiklus - 4.2) / 1.6) * Math.PI);
      dasar.pupilX = (seed % 2 === 0 ? 1 : -1) * 1.4 * fP;
      dasar.pupilY = -0.4 * fP;
    }
  }

  if (gayaIdle === 'goyang-ekor') {
    dasar.ekorAyun = Math.sin(w * 4.2 + faseSeed) * 24;
  } else if (gayaIdle === 'telinga-lucu') {
    const pantul = Math.sin(w * 4.0 + faseSeed);
    dasar.telingaKiri = -Math.abs(pantul) * 14;
    dasar.telingaKanan = Math.abs(pantul) * 14;
  } else if (gayaIdle === 'lenggok-halus') {
    dasar.badanRot += Math.sin(w * 1.8 + faseSeed) * 3.2;
  } else if (gayaIdle === 'angguk-tenang') {
    dasar.leher += Math.sin(w * 1.9 + faseSeed) * 4.2;
  } else if (gayaIdle === 'semangat-koki') {
    dasar.badanY += Math.abs(Math.sin(w * 3.2 + faseSeed)) * -2.0;
  } else if (gayaIdle === 'kedip-led') {
    dasar.ledNyala = Math.sin(w * 5.2 + faseSeed) > -0.2 ? 1 : 0.28;
  }

  // Kedut telinga beruang periodik unik tiap karakter
  const periodeTelinga = 3.2 + (seed % 4) * 0.45;
  const faseTelinga = (w + seed * 0.7) % periodeTelinga;
  if (faseTelinga < 0.45 && gayaIdle !== 'telinga-lucu') {
    const kedut = Math.sin((faseTelinga / 0.45) * Math.PI * 2) * 13;
    dasar.telingaKiri = -kedut;
    dasar.telingaKanan = kedut * 0.72;
  }

  // Goyangan halus kepala & berat badan saat idle
  const faseKepala = (w + seed * 1.1) % 5.4;
  if (faseKepala > 3.7) {
    dasar.leher += Math.sin(((faseKepala - 3.7) / 1.7) * Math.PI) * 6.5;
  }
  dasar.xOffset += Math.sin(w * 1.1 + faseSeed) * 1.3;

  // Helper jalan / lari sinkron antara kecepatan ayunan kaki & perpindahan xOffset (anti-selip)
  const terapkanSiklusJalan = (omega, maxPinggulDeg, panjangAyunKaki, condongRot, bobbing, rentangGeser) => {
    const fSiklus = w * omega;
    const ayun = Math.sin(fSiklus);
    const cosF = Math.cos(fSiklus);
    // Panjang langkah horizontal sebanding dengan ayunan kaki & kecepatan efektif
    const kecepatanLokalX = Math.cos(w * (omega * 0.22)) * rentangGeser;
    const faktorGerak = Math.min(1.15, Math.abs(Math.cos(w * (omega * 0.22))) * 0.7 + 0.35);

    dasar.bahuKiri = ayun * (maxPinggulDeg * 1.12) * faktorGerak;
    dasar.bahuKanan = -ayun * (maxPinggulDeg * 1.12) * faktorGerak;
    dasar.sikuKiri = 20 + Math.max(0, ayun) * 18 * faktorGerak;
    dasar.sikuKanan = -20 - Math.max(0, -ayun) * 18 * faktorGerak;

    dasar.pinggulKiri = -ayun * maxPinggulDeg * faktorGerak;
    dasar.pinggulKanan = ayun * maxPinggulDeg * faktorGerak;
    dasar.lututKiri = Math.max(0, cosF * (maxPinggulDeg * 1.05)) * faktorGerak;
    dasar.lututKanan = Math.max(0, -cosF * (maxPinggulDeg * 1.05)) * faktorGerak;

    // Pinggul naik-turun di tengah langkah + sedikit miring berat badan mengikuti kaki tumpuan
    dasar.badanRot = condongRot + ayun * 2.2 * faktorGerak;
    dasar.badanY += -Math.abs(ayun) * bobbing * faktorGerak;
    // Perpindahan xOffset terintegrasi dari kecepatan langkah agar tidak selip terhadap lantai
    dasar.xOffset = Math.sin(w * (omega * 0.22)) * (panjangAyunKaki * (omega * 0.45));
    dasar.pergelanganKiri = -ayun * 8;
    dasar.pergelanganKanan = ayun * 8;
    dasar.stretchY = 1 + Math.abs(ayun) * 0.036 * fSquashGlobal;
    dasar.squashX = 1 - Math.abs(ayun) * 0.022 * fSquashGlobal;
    dasar.langkahFase = fSiklus;
    dasar.arahJalan = kecepatanLokalX >= 0 ? 1 : -1;
  };

  // 2. >= 40 GERAKAN LENGKAP (DASAR, AKSI, KOMUNIKASI, EMOSI)
  if (aksiId === 'jalan-pelan') {
    terapkanSiklusJalan(4.2, 22, 16, 1.5, 3.0, 10);
  } else if (aksiId === 'jalan' || (poseId === 'jalan' && (aksiId === 'idle' || aksiId === 'berdiri'))) {
    terapkanSiklusJalan(6.4, 30, 22, 3.2, 4.4, 16);
  } else if (aksiId === 'jalan-cepat') {
    terapkanSiklusJalan(8.4, 38, 25, 6.5, 5.8, 22);
  } else if (aksiId === 'lari' || (poseId === 'lari' && (aksiId === 'idle' || aksiId === 'berdiri'))) {
    terapkanSiklusJalan(11.0, 48, 28, 12.0, 7.6, 26);
    dasar.sikuKiri = 64;
    dasar.sikuKanan = -64;
  } else if (aksiId === 'berhenti-mendadak') {
    const p = Math.min(1, w / 0.9);
    if (p < 0.35) {
      const k = easeOutCubic(p / 0.35);
      dasar.xOffset = k * 14;
      dasar.badanRot = -14 * k;
      dasar.pinggulKiri = -24 * k;
      dasar.lututKiri = 28 * k;
      dasar.pinggulKanan = 18 * k;
      dasar.bahuKiri = 48 * k;
      dasar.bahuKanan = -48 * k;
      dasar.squashX = 1 + 0.08 * k * fSquashGlobal;
      dasar.stretchY = 1 - 0.07 * k * fSquashGlobal;
    } else {
      const pulih = 1 - easeOutBack((p - 0.35) / 0.65);
      dasar.xOffset = 14;
      dasar.badanRot = -14 * pulih;
      dasar.pinggulKiri = -24 * pulih;
      dasar.lututKiri = 28 * pulih;
      dasar.bahuKiri = 18 + 30 * pulih;
      dasar.bahuKanan = -18 - 30 * pulih;
    }
  } else if (aksiId === 'berbalik') {
    const p = Math.min(1, w / 0.95);
    if (p < 0.25) {
      const k = easeInOutSine(p / 0.25);
      dasar.leher = -12 * fAnti * k;
      dasar.badanRot = -6 * fAnti * k;
      dasar.badanY += 4 * k;
      dasar.lututKiri = 18 * k;
      dasar.lututKanan = 18 * k;
    } else {
      const putar = terapkanKurvaEasing((p - 0.25) / 0.75, 'easeInOutCubic');
      const lebarSiluet = Math.abs(Math.cos(putar * Math.PI));
      dasar.squashX = Math.max(0.28, lebarSiluet);
      dasar.leher = (1 - putar) * 10;
      dasar.badanRot = Math.sin(putar * Math.PI) * 8;
      dasar.bahuKiri = 18 + Math.sin(putar * Math.PI) * 34;
      dasar.bahuKanan = -18 - Math.sin(putar * Math.PI) * 34;
    }
  } else if (aksiId === 'duduk') {
    const f = terapkanKurvaEasing(Math.min(1, w / 0.55), kurvaClip);
    dasar.pinggulKiri = -82 * f;
    dasar.lututKiri = 82 * f;
    dasar.pinggulKanan = -78 * f;
    dasar.lututKanan = 78 * f;
    dasar.badanY += 16 * f;
    dasar.bahuKiri = 24;
    dasar.bahuKanan = -24;
    dasar.sikuKiri = 36;
    dasar.sikuKanan = -36;
  } else if (aksiId === 'berdiri') {
    dasar.badanRot += Math.sin(w * 1.4 + faseSeed) * 1.8;
    dasar.bahuKiri += Math.sin(w * 2.1) * 2.5;
    dasar.bahuKanan -= Math.sin(w * 2.1) * 2.5;
  } else if (aksiId === 'menunduk') {
    const f = terapkanKurvaEasing(Math.min(1, w / 0.55), kurvaClip);
    dasar.leher = 22 * f;
    dasar.badanRot = 24 * f;
    dasar.badanY += 4 * f;
    dasar.bahuKiri = 18;
    dasar.sikuKiri = 34 * f;
    dasar.bahuKanan = -18;
    dasar.sikuKanan = -34 * f;
  } else if (aksiId === 'lompat' || aksiId === 'loncat' || (poseId === 'loncat' && aksiId === 'idle')) {
    const siklus = w % 1.25;
    const f = siklus / 1.25;
    if (f < 0.22) {
      // Prinsip Antisipasi: menekuk lutut & jongkok sejenak
      const k = easeOutCubic(f / 0.22);
      dasar.badanY = 8.5 * k * Math.max(0.5, fAnti);
      dasar.squashX = 1 + k * 0.16 * fSquashGlobal;
      dasar.stretchY = 1 - k * 0.14 * fSquashGlobal;
      dasar.lututKiri = k * 36;
      dasar.lututKanan = k * 36;
      dasar.pinggulKiri = -k * 16;
      dasar.pinggulKanan = -k * 16;
      dasar.bahuKiri = 25 * (1 - k);
      dasar.bahuKanan = -25 * (1 - k);
    } else if (f < 0.72) {
      // Melayang melengkung ke atas dengan stretch vertikal
      const udara = (f - 0.22) / 0.5;
      const tinggi = Math.sin(udara * Math.PI);
      dasar.badanY = -tinggi * (aksiId === 'loncat' ? 28 : 34);
      dasar.stretchY = 1 + tinggi * 0.14 * fSquashGlobal;
      dasar.squashX = 1 - tinggi * 0.09 * fSquashGlobal;
      dasar.bahuKiri = 55 + tinggi * 95;
      dasar.bahuKanan = -(55 + tinggi * 95);
      dasar.lututKiri = tinggi * 38;
      dasar.lututKanan = tinggi * 38;
      dasar.telingaKiri = -tinggi * 12;
      dasar.telingaKanan = tinggi * 12;
    } else {
      // Pemberat mendarat: lutut menekuk lembut & squash-bounce
      const darat = (f - 0.72) / 0.28;
      const pantul = 1 - easeOutBounce(darat);
      dasar.badanY = pantul * 7.5;
      dasar.lututKiri = pantul * 32;
      dasar.lututKanan = pantul * 32;
      dasar.squashX = 1 + pantul * 0.16 * fSquashGlobal;
      dasar.stretchY = 1 - pantul * 0.14 * fSquashGlobal;
    }
  } else if (aksiId === 'jatuh') {
    const p = Math.min(1, w / 1.0);
    if (p < 0.2) {
      const a = easeInOutSine(p / 0.2);
      dasar.badanRot = 8 * fAnti * a;
      dasar.bahuKiri = 60 * a;
      dasar.bahuKanan = -60 * a;
    } else {
      const k = easeOutBounce((p - 0.2) / 0.8);
      dasar.badanRot = -72 * k;
      dasar.badanY = 24 * k;
      dasar.xOffset = -12 * k;
      dasar.pinggulKiri = -26 * k;
      dasar.lututKiri = 35 * k;
      dasar.pinggulKanan = 22 * k;
      dasar.lututKanan = 42 * k;
      dasar.bahuKiri = 128 * k;
      dasar.bahuKanan = -112 * k;
      dasar.izinkanTembusLantai = true;
      dasar.squashX = 1 + (1 - Math.abs(k - 0.85)) * 0.12 * fSquashGlobal;
      dasar.stretchY = 1 - (1 - Math.abs(k - 0.85)) * 0.1 * fSquashGlobal;
    }
  } else if (aksiId === 'bangun') {
    const p = Math.min(1, w / 1.15);
    const f = terapkanKurvaEasing(p, kurvaClip);
    const sisa = 1 - f;
    dasar.badanRot = -68 * sisa;
    dasar.badanY = 22 * sisa - Math.sin(f * Math.PI) * 4;
    dasar.pinggulKiri = -35 * sisa;
    dasar.lututKiri = 65 * sisa;
    dasar.pinggulKanan = -28 * sisa;
    dasar.lututKanan = 55 * sisa;
    dasar.bahuKiri = 18 + 80 * sisa;
    dasar.bahuKanan = -18 - 80 * sisa;
    dasar.izinkanTembusLantai = sisa > 0.35;
  } else if (aksiId === 'mengangkat') {
    // Antisipasi jongkok + IK meraih barang di lantai + mengangkat ke dada
    const p = Math.min(1, w / 1.4);
    if (p < 0.45) {
      const k = easeInOutCubic(p / 0.45);
      dasar.badanY = 18 * k;
      dasar.badanRot = 18 * k;
      dasar.pinggulKiri = -48 * k;
      dasar.lututKiri = 86 * k;
      dasar.pinggulKanan = -44 * k;
      dasar.lututKanan = 82 * k;
      dasar.ikTanganKiri = { x: -8, y: 34 };
      dasar.ikTanganKanan = { x: 8, y: 34 };
    } else {
      const angkat = easeOutBack((p - 0.45) / 0.55);
      dasar.badanY = 18 * (1 - angkat);
      dasar.badanRot = 18 * (1 - angkat) - 5 * angkat;
      dasar.pinggulKiri = -48 * (1 - angkat);
      dasar.lututKiri = 86 * (1 - angkat);
      dasar.pinggulKanan = -44 * (1 - angkat);
      dasar.lututKanan = 82 * (1 - angkat);
      dasar.ikTanganKiri = { x: -10, y: 34 - 22 * angkat };
      dasar.ikTanganKanan = { x: 10, y: 34 - 22 * angkat };
      dasar.squashX = 1 - Math.sin(angkat * Math.PI) * 0.06 * fSquashGlobal;
      dasar.stretchY = 1 + Math.sin(angkat * Math.PI) * 0.08 * fSquashGlobal;
    }
  } else if (aksiId === 'melempar') {
    const p = Math.min(1, w / 1.0);
    if (p < 0.35) {
      // Antisipasi tarik tangan jauh ke belakang
      const k = easeInOutSine(p / 0.35);
      dasar.badanRot = -14 * k * fAnti;
      dasar.bahuKanan = 52 * k;
      dasar.sikuKanan = -85 * k;
      dasar.leher = -6 * k;
    } else {
      // Arc lemparan cepat ke depan + follow-through
      const l = easeOutBack(Math.min(1, (p - 0.35) / 0.55));
      dasar.badanRot = -14 + 32 * l;
      dasar.bahuKanan = 52 - 175 * l;
      dasar.sikuKanan = -85 + 80 * l;
      dasar.bahuKiri = 22 + 28 * l;
      dasar.squashX = 1 - Math.sin(l * Math.PI) * 0.08 * fSquashGlobal;
      dasar.stretchY = 1 + Math.sin(l * Math.PI) * 0.08 * fSquashGlobal;
    }
  } else if (aksiId === 'menangkap') {
    const p = Math.min(1, w / 1.0);
    if (p < 0.45) {
      const r = easeOutCubic(p / 0.45);
      dasar.ikTanganKiri = { x: -18 - 10 * r, y: -2 };
      dasar.ikTanganKanan = { x: 18 + 10 * r, y: -2 };
      dasar.badanRot = 8 * r;
    } else {
      const tarik = easeSpring((p - 0.45) / 0.55);
      dasar.ikTanganKiri = { x: -12, y: 12 };
      dasar.ikTanganKanan = { x: 12, y: 12 };
      dasar.badanRot = 8 - 14 * tarik;
      dasar.badanY += 4 * Math.sin(tarik * Math.PI);
      dasar.lututKiri = 16 * tarik;
      dasar.lututKanan = 16 * tarik;
      dasar.squashX = 1 + 0.08 * Math.sin(tarik * Math.PI) * fSquashGlobal;
      dasar.stretchY = 1 - 0.07 * Math.sin(tarik * Math.PI) * fSquashGlobal;
    }
  } else if (aksiId === 'mengetuk') {
    // IK mengetuk berulang pada sasaran depan kanan
    const ketuk = Math.abs(Math.sin(w * 9.5));
    dasar.ikTanganKanan = { x: 26 + ketuk * 8, y: 2 - Math.cos(w * 9.5) * 4 };
    dasar.badanRot = 4 + ketuk * 3;
    dasar.leher = -3;
  } else if (aksiId === 'mendorong') {
    const dorong = Math.sin(w * 4.2);
    dasar.badanRot = 18 + dorong * 4;
    dasar.badanY += 4;
    dasar.pinggulKiri = 18;
    dasar.lututKiri = 18;
    dasar.pinggulKanan = -24;
    dasar.lututKanan = 22;
    dasar.ikTanganKiri = { x: -16 - dorong * 3, y: 6 };
    dasar.ikTanganKanan = { x: 28 + dorong * 4, y: 6 };
  } else if (aksiId === 'menarik') {
    const tarik = Math.sin(w * 4.2);
    dasar.badanRot = -18 - tarik * 5;
    dasar.badanY += 5;
    dasar.pinggulKiri = -22;
    dasar.lututKiri = 28;
    dasar.pinggulKanan = 16;
    dasar.lututKanan = 22;
    dasar.ikTanganKiri = { x: 16 - tarik * 5, y: 8 };
    dasar.ikTanganKanan = { x: 26 - tarik * 5, y: 10 };
  } else if (aksiId === 'melambai' || (poseId === 'melambai' && aksiId === 'idle')) {
    const f = terapkanKurvaEasing(Math.min(1, w / 0.35), kurvaClip);
    dasar.bahuKanan = -18 - 128 * f + Math.sin(w * 4.2) * 8;
    dasar.sikuKanan = -35 + Math.sin(w * 8.5 - 0.35) * 28; // overlap siku mengikuti bahu
    dasar.pergelanganTanganKanan = Math.sin(w * 8.5 - 0.7) * 16;
    dasar.leher += -4;
    dasar.badanRot = -3 + Math.sin(w * 4.2) * 2.5;
  } else if (aksiId === 'menunjuk') {
    const p = Math.min(1, w / 0.55);
    const f = p < 0.25 ? -0.15 * fAnti * easeInOutSine(p / 0.25) : terapkanKurvaEasing((p - 0.25) / 0.75, kurvaClip);
    dasar.bahuKanan = -18 - 78 * f;
    dasar.sikuKanan = p < 0.25 ? -45 : -6;
    dasar.leher += -3;
    dasar.badanRot = 4 * Math.max(0, f);
  } else if (aksiId === 'mengangguk') {
    const angguk = Math.sin(w * 7.5);
    dasar.leher = 4 + angguk * 14;
    dasar.telingaKiri = -Math.sin(w * 7.5 - 0.25) * 9;
    dasar.telingaKanan = Math.sin(w * 7.5 - 0.25) * 9;
  } else if (aksiId === 'menggeleng') {
    const geleng = Math.sin(w * 8.5);
    dasar.leher = geleng * 12;
    dasar.badanRot = -geleng * 4;
    dasar.telingaKiri = -Math.sin(w * 8.5 - 0.25) * 11;
    dasar.telingaKanan = -Math.sin(w * 8.5 - 0.25) * 11;
  } else if (aksiId === 'angkat-bahu') {
    const f = Math.sin(Math.min(1, w / 0.9) * Math.PI);
    dasar.bahuKiri = 18 + 38 * f;
    dasar.bahuKanan = -18 - 38 * f;
    dasar.sikuKiri = 12 + 88 * f;
    dasar.sikuKanan = -12 - 88 * f;
    dasar.leher = 4 * f;
    dasar.badanY -= 3 * f;
  } else if (aksiId === 'angkat-tangan') {
    const f = terapkanKurvaEasing(Math.min(1, w / 0.5), kurvaClip);
    dasar.bahuKiri = 18 + 134 * f;
    dasar.bahuKanan = -18 - 134 * f;
    dasar.sikuKiri = 14;
    dasar.sikuKanan = -14;
    dasar.badanY -= f * 4;
    dasar.stretchY = 1 + f * 0.06 * fSquashGlobal;
  } else if (aksiId === 'memeluk') {
    const p = Math.min(1, w / 1.1);
    if (p < 0.35) {
      // Antisipasi rentangkan kedua lengan
      const k = easeInOutSine(p / 0.35);
      dasar.bahuKiri = 18 + 78 * k;
      dasar.bahuKanan = -18 - 78 * k;
      dasar.sikuKiri = 8;
      dasar.sikuKanan = -8;
    } else {
      const peluk = easeInOutCubic((p - 0.35) / 0.65);
      dasar.ikTanganKiri = { x: 10 * peluk - 16 * (1 - peluk), y: 12 };
      dasar.ikTanganKanan = { x: -10 * peluk + 16 * (1 - peluk), y: 12 };
      dasar.leher = 6 * peluk;
      dasar.badanRot = 4 * peluk;
    }
  } else if (aksiId === 'silang-tangan') {
    const f = terapkanKurvaEasing(Math.min(1, w / 0.45), kurvaClip);
    dasar.bahuKiri = 18 + 38 * f;
    dasar.sikuKiri = 12 + 92 * f;
    dasar.bahuKanan = -18 - 38 * f;
    dasar.sikuKanan = -12 - 92 * f;
    dasar.badanRot = -3 * f;
  } else if (aksiId === 'membaca') {
    dasar.leher = 14 + Math.sin(w * 2) * 3;
    dasar.bahuKiri = 48;
    dasar.sikuKiri = 74;
    dasar.bahuKanan = -48;
    dasar.sikuKanan = -74;
    dasar.badanRot = 4;
  } else if (aksiId === 'mengetik') {
    const ketik = Math.sin(w * 16);
    dasar.leher = 11;
    dasar.bahuKiri = 50 + ketik * 6;
    dasar.bahuKanan = -50 + ketik * 6;
    dasar.sikuKiri = 84 - ketik * 14;
    dasar.sikuKanan = -84 - ketik * 14;
    dasar.badanRot = 5;
  } else if (aksiId === 'minum') {
    const fase = easeInOutSine((Math.sin(w * 2.4 - Math.PI / 2) + 1) / 2);
    dasar.bahuKanan = -22 - fase * 92;
    dasar.sikuKanan = -30 - fase * 88;
    dasar.leher = -fase * 14;
    dasar.badanRot = -fase * 4;
  } else if (aksiId === 'tertawa') {
    const tawa = Math.sin(w * 14);
    dasar.leher = -10 + tawa * 5;
    dasar.bahuKiri = 44 + tawa * 10;
    dasar.bahuKanan = -44 - tawa * 10;
    dasar.sikuKiri = 84;
    dasar.sikuKanan = -84;
    dasar.badanY += Math.abs(tawa) * 3;
    dasar.stretchY = 1 - Math.abs(tawa) * 0.05 * fSquashGlobal;
    dasar.squashX = 1 + Math.abs(tawa) * 0.05 * fSquashGlobal;
  } else if (aksiId === 'menangis') {
    const isak = Math.sin(w * 10);
    dasar.leher = 16 + isak * 3;
    dasar.bahuKiri = 84 + Math.abs(isak) * 6;
    dasar.sikuKiri = 108;
    dasar.bahuKanan = -84 - Math.abs(isak) * 6;
    dasar.sikuKanan = -108;
    dasar.badanY += 3 + Math.abs(isak) * 2.5;
    dasar.badanRot = 8;
  } else if (aksiId === 'kaget') {
    const p = Math.min(1, w / 0.85);
    const kaget = p < 0.25 ? easeOutCubic(p / 0.25) : 1 - easeOutElastic((p - 0.25) / 0.75) * 0.35;
    dasar.badanY -= kaget * 12;
    dasar.bahuKiri = 18 + kaget * 102;
    dasar.bahuKanan = -18 - kaget * 102;
    dasar.sikuKiri = 45 * kaget;
    dasar.sikuKanan = -45 * kaget;
    dasar.leher = -12 * kaget;
    dasar.squashX = 1 - kaget * 0.1 * fSquashGlobal;
    dasar.stretchY = 1 + kaget * 0.12 * fSquashGlobal;
  } else if (aksiId === 'marah') {
    const hentak = Math.abs(Math.sin(w * 7.2));
    dasar.badanRot = 10 + hentak * 4;
    dasar.badanY += hentak * 3;
    dasar.bahuKiri = 44;
    dasar.sikuKiri = 92;
    dasar.bahuKanan = -44;
    dasar.sikuKanan = -92;
    dasar.leher = 8;
  } else if (aksiId === 'takut') {
    const gemetar = Math.sin(w * 24);
    dasar.xOffset += gemetar * 1.8;
    dasar.badanRot = -9;
    dasar.badanY += 5;
    dasar.bahuKiri = 58;
    dasar.sikuKiri = 102;
    dasar.bahuKanan = -58;
    dasar.sikuKanan = -102;
    dasar.lututKiri = 24;
    dasar.lututKanan = 24;
  } else if (aksiId === 'malu') {
    const goyang = Math.sin(w * 3.5);
    dasar.leher = 14 + goyang * 4;
    dasar.badanRot = goyang * 4.5;
    dasar.bahuKiri = 32;
    dasar.sikuKiri = 82;
    dasar.bahuKanan = -58;
    dasar.sikuKanan = -104;
    dasar.pinggulKiri = 8 + goyang * 6;
  } else if (aksiId === 'bangga') {
    const f = terapkanKurvaEasing(Math.min(1, w / 0.5), kurvaClip);
    dasar.leher = -8 * f;
    dasar.badanRot = -5 * f;
    dasar.bahuKiri = 18 + 30 * f;
    dasar.sikuKiri = 86 * f;
    dasar.bahuKanan = -18 - 30 * f;
    dasar.sikuKanan = -86 * f;
    dasar.badanY -= 3 * f;
  } else if (aksiId === 'ngantuk') {
    const fase = (w % 2.4) / 2.4;
    if (fase < 0.78) {
      const terkulai = easeInOutSine(fase / 0.78);
      dasar.leher = 6 + terkulai * 24;
      dasar.badanRot = 4 + terkulai * 9;
    } else {
      const kagetBangun = easeOutBack((fase - 0.78) / 0.22);
      dasar.leher = 30 * (1 - kagetBangun);
      dasar.badanRot = 13 * (1 - kagetBangun);
    }
  } else if (aksiId === 'jatuh-barang') {
    const prog = Math.min(1, w / 0.85);
    const kaget = easeOutBounce(prog);
    dasar.badanY += -Math.sin(prog * Math.PI) * 14;
    dasar.bahuKiri = 20 + kaget * 104;
    dasar.bahuKanan = -20 - kaget * 104;
    dasar.sikuKiri = 32;
    dasar.sikuKanan = -32;
    dasar.leher = -12;
    dasar.telingaKiri = -16;
    dasar.telingaKanan = 16;
    dasar.squashX = prog < 0.35 ? 1 - 0.1 * fSquashGlobal : 1 + 0.08 * fSquashGlobal;
    dasar.stretchY = prog < 0.35 ? 1 + 0.12 * fSquashGlobal : 1 - 0.06 * fSquashGlobal;
    dasar.barangJatuhY = easeOutBounce(Math.min(1, w / 0.9)) * 78;
    dasar.barangJatuhRot = Math.min(1, w / 0.9) * 65;
  } else if (aksiId === 'menari' || aksiId === 'berdansa' || (poseId === 'berdansa' && aksiId === 'idle')) {
    const goyang = Math.sin(w * 5.6);
    dasar.badanRot = goyang * 11;
    dasar.badanY += Math.abs(goyang) * -6;
    dasar.bahuKiri = 85 + goyang * 32;
    dasar.bahuKanan = -85 + goyang * 32;
    dasar.sikuKiri = 35 + Math.sin(w * 5.6 - 0.4) * 20;
    dasar.sikuKanan = -35 + Math.sin(w * 5.6 - 0.4) * 20;
    dasar.pinggulKiri = -goyang * 18;
    dasar.pinggulKanan = goyang * 18;
    dasar.telingaKiri = Math.sin(w * 5.6 - 0.3) * 10;
    dasar.telingaKanan = -Math.sin(w * 5.6 - 0.3) * 10;
  } else if (aksiId === 'tepuk-tangan' || (poseId === 'tepuk-tangan' && aksiId === 'idle')) {
    const tepuk = Math.sin(w * 12);
    dasar.bahuKiri = 68;
    dasar.bahuKanan = -68;
    dasar.sikuKiri = 82 + tepuk * 20;
    dasar.sikuKanan = -(82 + tepuk * 20);
    dasar.badanY += -Math.abs(tepuk) * 2.5;
  } else if (aksiId === 'bicara' || (poseId === 'bicara' && aksiId === 'idle')) {
    dasar.bahuKanan += Math.sin(w * 5.2) * 14;
    dasar.sikuKanan += Math.cos(w * 6.4 - 0.25) * 16;
    dasar.bahuKiri += Math.sin(w * 3.8 + 1) * 7;
    dasar.leher += Math.sin(w * 3.1) * 4;
  } else {
    dasar.bahuKiri += Math.sin(w * 2.4 + faseSeed) * 2.6;
    dasar.bahuKanan -= Math.sin(w * 2.4 + faseSeed) * 2.6;
    dasar.badanRot += Math.sin(w * 1.2 + faseSeed) * 2.2;
  }

  return dasar;
}

export function evaluasiPosePadaWaktu(poseId, aksiId = 'idle', waktu = 0, kecepatan = 1, opsi = {}) {
  const kehalusan = normalisasiKonfigAnimasi(opsi.kehalusan || {});
  const gayaGerak = ambilGayaGerakPreset(opsi.gayaGerak || 'realistis');
  const infoGerak = { kehalusan, gayaGerak };

  const evaluasiAt = (pId, aId, tVal) => {
    const tEfektif = kuantisasiWaktuGayaGerak(tVal, gayaGerak.id);
    return evaluasiPoseTunggal(pId, aId, tEfektif, kecepatan, opsi, infoGerak);
  };

  let hasil = evaluasiAt(poseId, aksiId, waktu);

  // Blending halus antar klip gerakan (0.2 - 0.4 detik) bila transisi masih berlangsung
  if (!opsi.kurangiGerak && opsi.aksiSebelumnya && Number(opsi.blendFaktor ?? 1) < 0.999) {
    const sebelum = evaluasiAt(
      opsi.poseSebelumnya || poseId,
      opsi.aksiSebelumnya,
      opsi.waktuLokalSebelumnya ?? waktu
    );
    hasil = interpolasiPose(sebelum, hasil, opsi.blendFaktor, opsi.kurvaEasing || 'easeInOut');
  }

  // Ikut-susulan & Overlap Sekunder Deterministik (rambut, pakaian, telinga, ekor) dari selisih kecepatan
  if (!opsi.kurangiGerak && !kehalusan.modeHemat && !opsi.modeHemat) {
    const fSek = kehalusan.intensitasSekunder * gayaGerak.faktorFollowThrough;
    if (fSek > 0.01) {
      const wLag = Math.max(0, (Number(waktu) || 0) - 0.055);
      const seb = evaluasiAt(poseId, aksiId, wLag);
      const vx = hasil.xOffset - seb.xOffset;
      const vy = hasil.badanY - seb.badanY;
      const vRot = hasil.badanRot - seb.badanRot;

      const clamp = (val, lim) => Math.max(-lim, Math.min(lim, val));
      hasil.rambutAyun = clamp((-vx * 2.4 - vRot * 0.85 + Math.sin((Number(waktu) || 0) * 1.9) * 1.8) * fSek, 16);
      hasil.pakaianAyun = clamp((-vx * 1.8 - vRot * 0.6 + vy * 0.5) * fSek, 12);
      hasil.ekorAyun = clamp((hasil.ekorAyun || 0) + (-vx * 2.6 - vRot * 1.2) * fSek, 34);
      hasil.telingaKiri = clamp((hasil.telingaKiri || 0) + vy * 1.1 * fSek, 24);
      hasil.telingaKanan = clamp((hasil.telingaKanan || 0) - vy * 1.1 * fSek, 24);
    }

    // Terapkan IK 2-Sendi & Kontak Lantai
    const ukuran = opsi.ukuranTubuh || { wBahu: 44, hBadan: 46, pLengan: 24, pKaki: 28 };
    hasil = terapkanIkDanKontakLantai(hasil, ukuran);
  }

  return hasil;
}
