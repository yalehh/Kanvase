// Perpustakaan Pose & Aksi: 45 pose dasar + 16 aksi kurva easing, squash & stretch, telinga, & idle
import { easeOutCubic, easeOutBounce, easeAnticipation, easeInOutSine } from './tokoh/animasi-aksi.js';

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

export const AKSI_LIST = [
  { id: 'idle', nama: 'Diam Bernapas (Idle)' },
  { id: 'jalan', nama: 'Jalan (Kiri/Kanan)' },
  { id: 'lari', nama: 'Lari Cepat' },
  { id: 'lompat', nama: 'Lompat (Squash & Stretch)' },
  { id: 'loncat', nama: 'Loncat Berulang' },
  { id: 'melambai', nama: 'Melambai Ramah' },
  { id: 'menunjuk', nama: 'Menunjuk' },
  { id: 'mengangguk', nama: 'Mengangguk Setuju' },
  { id: 'menggeleng', nama: 'Menggeleng Tidak' },
  { id: 'angkat-tangan', nama: 'Mengangkat Tangan' },
  { id: 'duduk', nama: 'Duduk Santai' },
  { id: 'membaca', nama: 'Membaca Buku' },
  { id: 'mengetik', nama: 'Mengetik' },
  { id: 'minum', nama: 'Minum' },
  { id: 'tertawa', nama: 'Tertawa' },
  { id: 'jatuh-barang', nama: 'Menjatuhkan Barang (Kaget)' },
  { id: 'menari', nama: 'Menari Sederhana' },
  { id: 'berdansa', nama: 'Berdansa' },
  { id: 'tepuk-tangan', nama: 'Tepuk Tangan' },
  { id: 'bicara', nama: 'Gerak Tangan Bicara' }
];

export function ambilPose(id) {
  return POSE_LIST.find((p) => p.id === id) || POSE_LIST[0];
}

export function interpolasiPose(poseA, poseB, t) {
  const f = Math.max(0, Math.min(1, t));
  const hasil = {};
  const sA = poseA.sendi || poseA;
  const sB = poseB.sendi || poseB;
  for (const k of Object.keys(sA)) {
    hasil[k] = (sA[k] || 0) + ((sB[k] || 0) - (sA[k] || 0)) * f;
  }
  return hasil;
}

export function evaluasiPosePadaWaktu(poseId, aksiId = 'idle', waktu = 0, kecepatan = 1, opsi = {}) {
  const dasar = {
    ...ambilPose(poseId).sendi,
    telingaKiri: 0,
    telingaKanan: 0,
    squashX: 1,
    stretchY: 1,
    xOffset: 0,
    barangJatuhY: 0,
    barangJatuhRot: 0,
    ekorAyun: 0,
    ledNyala: 1
  };

  if (opsi.kurangiGerak) {
    return dasar;
  }

  const w = Math.max(0, waktu) * (kecepatan || 1);
  const gayaIdle = opsi.gayaIdle || 'napas-telinga';

  // 1. IDLE ALAMI + GAYA IDLE KHAS PER PRESET
  const freqNapas = gayaIdle === 'mantul-ceria' ? 3.8 : gayaIdle === 'ayun-tenang' ? 1.8 : 2.5;
  const ampNapas = gayaIdle === 'mantul-ceria' ? 2.1 : gayaIdle === 'napas-rapi' ? 0.95 : 1.3;
  const napas = Math.sin(w * freqNapas);
  dasar.badanY += napas * ampNapas;
  dasar.stretchY = 1 + napas * (gayaIdle === 'mantul-ceria' ? 0.03 : 0.02);
  dasar.squashX = 1 - napas * (gayaIdle === 'mantul-ceria' ? 0.022 : 0.015);

  if (gayaIdle === 'goyang-ekor') {
    dasar.ekorAyun = Math.sin(w * 4.4) * 24;
  } else if (gayaIdle === 'telinga-lucu') {
    const pantul = Math.sin(w * 4.2);
    dasar.telingaKiri = -Math.abs(pantul) * 14;
    dasar.telingaKanan = Math.abs(pantul) * 14;
  } else if (gayaIdle === 'lenggok-halus') {
    dasar.badanRot += Math.sin(w * 2.1) * 3.5;
  } else if (gayaIdle === 'angguk-tenang') {
    dasar.leher += Math.sin(w * 2.0) * 4.5;
  } else if (gayaIdle === 'semangat-koki') {
    dasar.badanY += Math.abs(Math.sin(w * 3.4)) * -2.2;
  } else if (gayaIdle === 'kedip-led') {
    dasar.ledNyala = Math.sin(w * 5.5) > -0.2 ? 1 : 0.25;
  }

  // Kedut telinga beruang periodik tiap ~3.4 detik
  const faseTelinga = w % 3.4;
  if (faseTelinga < 0.45 && gayaIdle !== 'telinga-lucu') {
    const kedut = Math.sin((faseTelinga / 0.45) * Math.PI * 2) * 14;
    dasar.telingaKiri = -kedut;
    dasar.telingaKanan = kedut * 0.7;
  }

  // Kepala sesekali miring ringan saat idle
  const faseKepala = w % 5.2;
  if (faseKepala > 3.8) {
    dasar.leher += Math.sin(((faseKepala - 3.8) / 1.4) * Math.PI) * 7;
  }

  // 2. 16 AKSI UTAMA DENGAN EASING + SQUASH & STRETCH
  if (aksiId === 'jalan' || (poseId === 'jalan' && aksiId === 'idle')) {
    const ayun = Math.sin(w * 6.5);
    dasar.bahuKiri = ayun * 36;
    dasar.bahuKanan = -ayun * 36;
    dasar.sikuKiri = 18 + Math.max(0, ayun) * 14;
    dasar.sikuKanan = -18 - Math.max(0, -ayun) * 14;
    dasar.pinggulKiri = -ayun * 30;
    dasar.pinggulKanan = ayun * 30;
    dasar.lututKiri = Math.max(0, Math.cos(w * 6.5) * 28);
    dasar.lututKanan = Math.max(0, -Math.cos(w * 6.5) * 28);
    dasar.badanY += -Math.abs(ayun) * 4.5;
    dasar.xOffset = Math.sin(w * 1.4) * 16;
    dasar.stretchY = 1 + Math.abs(ayun) * 0.04;
    dasar.squashX = 1 - Math.abs(ayun) * 0.02;
  } else if (aksiId === 'lari' || (poseId === 'lari' && aksiId === 'idle')) {
    const ayun = Math.sin(w * 11);
    dasar.bahuKiri = ayun * 60;
    dasar.bahuKanan = -ayun * 60;
    dasar.sikuKiri = 65;
    dasar.sikuKanan = -65;
    dasar.pinggulKiri = -ayun * 48;
    dasar.pinggulKanan = ayun * 48;
    dasar.lututKiri = Math.max(0, Math.cos(w * 11) * 52);
    dasar.lututKanan = Math.max(0, -Math.cos(w * 11) * 52);
    dasar.badanRot = 12;
    dasar.badanY += -Math.abs(ayun) * 7.5;
    dasar.xOffset = Math.sin(w * 2.2) * 24;
    dasar.stretchY = 1 + Math.abs(ayun) * 0.06;
    dasar.squashX = 1 - Math.abs(ayun) * 0.04;
  } else if (aksiId === 'lompat' || aksiId === 'loncat' || (poseId === 'loncat' && aksiId === 'idle')) {
    const siklus = w % 1.2;
    const f = siklus / 1.2;
    if (f < 0.22) {
      // Anticipation jongkok sebelum lompat
      const k = easeOutCubic(f / 0.22);
      dasar.badanY = k * 8;
      dasar.squashX = 1 + k * 0.16;
      dasar.stretchY = 1 - k * 0.14;
      dasar.lututKiri = k * 34;
      dasar.lututKanan = k * 34;
      dasar.bahuKiri = 25 * (1 - k);
      dasar.bahuKanan = -25 * (1 - k);
    } else if (f < 0.72) {
      // Melayang ke atas (stretch vertikal)
      const udara = (f - 0.22) / 0.5;
      const tinggi = Math.sin(udara * Math.PI);
      dasar.badanY = -tinggi * 32;
      dasar.stretchY = 1 + tinggi * 0.14;
      dasar.squashX = 1 - tinggi * 0.09;
      dasar.bahuKiri = 55 + tinggi * 95;
      dasar.bahuKanan = -(55 + tinggi * 95);
      dasar.lututKiri = tinggi * 38;
      dasar.lututKanan = tinggi * 38;
      dasar.telingaKiri = -tinggi * 12;
      dasar.telingaKanan = tinggi * 12;
    } else {
      // Mendarat dengan bounce squash
      const darat = (f - 0.72) / 0.28;
      const pantul = 1 - easeOutBounce(darat);
      dasar.badanY = pantul * 7;
      dasar.squashX = 1 + pantul * 0.16;
      dasar.stretchY = 1 - pantul * 0.14;
    }
  } else if (aksiId === 'melambai' || (poseId === 'melambai' && aksiId === 'idle')) {
    const f = easeInOutSine(Math.min(1, w / 0.3));
    dasar.bahuKanan = -18 - 128 * f;
    dasar.sikuKanan = -35 + Math.sin(w * 8.5) * 26;
    dasar.leher += -4;
    dasar.badanRot = -3 + Math.sin(w * 4.2) * 2.5;
  } else if (aksiId === 'menunjuk') {
    const f = easeAnticipation(Math.min(1, w / 0.4));
    dasar.bahuKanan = -18 - 78 * f;
    dasar.sikuKanan = -6;
    dasar.leher += -3;
    dasar.badanRot = 4;
  } else if (aksiId === 'mengangguk') {
    dasar.leher = 4 + Math.sin(w * 7.5) * 14;
    dasar.telingaKiri = -Math.sin(w * 7.5) * 8;
    dasar.telingaKanan = Math.sin(w * 7.5) * 8;
  } else if (aksiId === 'menggeleng') {
    const geleng = Math.sin(w * 8.5);
    dasar.leher = geleng * 12;
    dasar.badanRot = -geleng * 4;
    dasar.telingaKiri = -geleng * 10;
    dasar.telingaKanan = -geleng * 10;
  } else if (aksiId === 'angkat-tangan') {
    const f = easeOutBounce(Math.min(1, w / 0.5));
    dasar.bahuKiri = 18 + 134 * f;
    dasar.bahuKanan = -18 - 134 * f;
    dasar.sikuKiri = 14;
    dasar.sikuKanan = -14;
    dasar.badanY -= f * 4;
    dasar.stretchY = 1 + f * 0.06;
  } else if (aksiId === 'duduk') {
    dasar.pinggulKiri = -82;
    dasar.lututKiri = 82;
    dasar.pinggulKanan = -78;
    dasar.lututKanan = 78;
    dasar.badanY += 16;
    dasar.bahuKiri = 24;
    dasar.bahuKanan = -24;
    dasar.sikuKiri = 36;
    dasar.sikuKanan = -36;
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
    dasar.stretchY = 1 - Math.abs(tawa) * 0.05;
    dasar.squashX = 1 + Math.abs(tawa) * 0.05;
  } else if (aksiId === 'jatuh-barang') {
    const prog = Math.min(1, w / 0.8);
    const kaget = easeOutBounce(prog);
    dasar.badanY += -Math.sin(prog * Math.PI) * 14;
    dasar.bahuKiri = 20 + kaget * 104;
    dasar.bahuKanan = -20 - kaget * 104;
    dasar.sikuKiri = 32;
    dasar.sikuKanan = -32;
    dasar.leher = -12;
    dasar.telingaKiri = -16;
    dasar.telingaKanan = 16;
    dasar.squashX = prog < 0.35 ? 0.9 : 1.08;
    dasar.stretchY = prog < 0.35 ? 1.12 : 0.94;
    dasar.barangJatuhY = easeOutBounce(Math.min(1, w / 0.9)) * 78;
    dasar.barangJatuhRot = Math.min(1, w / 0.9) * 65;
  } else if (aksiId === 'menari' || aksiId === 'berdansa' || (poseId === 'berdansa' && aksiId === 'idle')) {
    const goyang = Math.sin(w * 5.6);
    dasar.badanRot = goyang * 11;
    dasar.badanY += Math.abs(goyang) * -6;
    dasar.bahuKiri = 85 + goyang * 32;
    dasar.bahuKanan = -85 + goyang * 32;
    dasar.pinggulKiri = -goyang * 18;
    dasar.pinggulKanan = goyang * 18;
    dasar.telingaKiri = goyang * 10;
    dasar.telingaKanan = -goyang * 10;
  } else if (aksiId === 'tepuk-tangan' || (poseId === 'tepuk-tangan' && aksiId === 'idle')) {
    const tepuk = Math.sin(w * 12);
    dasar.bahuKiri = 68;
    dasar.bahuKanan = -68;
    dasar.sikuKiri = 82 + tepuk * 20;
    dasar.sikuKanan = -(82 + tepuk * 20);
    dasar.badanY += -Math.abs(tepuk) * 2.5;
  } else if (aksiId === 'bicara' || (poseId === 'bicara' && aksiId === 'idle')) {
    dasar.bahuKanan += Math.sin(w * 5.2) * 14;
    dasar.sikuKanan += Math.cos(w * 6.4) * 16;
    dasar.leher += Math.sin(w * 3.1) * 4;
  } else {
    // Goyang santai saat idle
    dasar.bahuKiri += napas * 2.8;
    dasar.bahuKanan -= napas * 2.8;
    dasar.badanRot += Math.sin(w * 1.2) * 2.2;
  }

  return dasar;
}
