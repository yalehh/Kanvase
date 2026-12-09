// Perpustakaan Pose & Aksi: 42 pose dan siklus gerak dengan interpolasi sendi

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
  { id: 'jalan', nama: 'Siklus Jalan' },
  { id: 'lari', nama: 'Siklus Lari' },
  { id: 'melambai', nama: 'Melambai Berulang' },
  { id: 'bicara', nama: 'Gerak Tangan Bicara' },
  { id: 'loncat', nama: 'Loncat Berulang' },
  { id: 'tepuk-tangan', nama: 'Tepuk Tangan' },
  { id: 'berdansa', nama: 'Berdansa' },
  { id: 'mengangguk', nama: 'Mengangguk Setuju' }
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

export function evaluasiPosePadaWaktu(poseId, aksiId = 'idle', waktu = 0, kecepatan = 1) {
  const dasar = { ...ambilPose(poseId).sendi };
  const w = waktu * (kecepatan || 1);

  // Gerak idle bernapas halus untuk semua tokoh
  const napas = Math.sin(w * 2.4);
  dasar.badanY += napas * 1.4;

  if (aksiId === 'jalan' || (poseId === 'jalan' && aksiId === 'idle')) {
    const ayun = Math.sin(w * 6.5);
    dasar.bahuKiri = ayun * 34;
    dasar.bahuKanan = -ayun * 34;
    dasar.pinggulKiri = -ayun * 28;
    dasar.pinggulKanan = ayun * 28;
    dasar.lututKiri = Math.max(0, Math.cos(w * 6.5) * 26);
    dasar.lututKanan = Math.max(0, -Math.cos(w * 6.5) * 26);
    dasar.badanY += Math.abs(ayun) * -4;
  } else if (aksiId === 'lari' || (poseId === 'lari' && aksiId === 'idle')) {
    const ayun = Math.sin(w * 10);
    dasar.bahuKiri = ayun * 55;
    dasar.bahuKanan = -ayun * 55;
    dasar.pinggulKiri = -ayun * 46;
    dasar.pinggulKanan = ayun * 46;
    dasar.lututKiri = Math.max(0, Math.cos(w * 10) * 50);
    dasar.lututKanan = Math.max(0, -Math.cos(w * 10) * 50);
    dasar.badanY += Math.abs(ayun) * -7;
  } else if (aksiId === 'melambai' || (poseId === 'melambai' && aksiId === 'idle')) {
    dasar.sikuKanan = -35 + Math.sin(w * 8) * 24;
  } else if (aksiId === 'bicara' || (poseId === 'bicara' && aksiId === 'idle')) {
    dasar.bahuKanan += Math.sin(w * 5.2) * 14;
    dasar.sikuKanan += Math.cos(w * 6.4) * 16;
    dasar.leher += Math.sin(w * 3.1) * 4;
  } else if (aksiId === 'loncat' || (poseId === 'loncat' && aksiId === 'idle')) {
    const lompat = Math.abs(Math.sin(w * 4.5));
    dasar.badanY = -lompat * 24;
    dasar.bahuKiri = 60 + lompat * 85;
    dasar.bahuKanan = -(60 + lompat * 85);
  } else if (aksiId === 'tepuk-tangan' || (poseId === 'tepuk-tangan' && aksiId === 'idle')) {
    const tepuk = Math.sin(w * 11);
    dasar.sikuKiri = 82 + tepuk * 18;
    dasar.sikuKanan = -(82 + tepuk * 18);
  } else if (aksiId === 'berdansa' || (poseId === 'berdansa' && aksiId === 'idle')) {
    const goyang = Math.sin(w * 5.5);
    dasar.badanRot = goyang * 10;
    dasar.bahuKiri = 90 + goyang * 30;
    dasar.bahuKanan = -90 + goyang * 30;
  } else if (aksiId === 'mengangguk') {
    dasar.leher += Math.sin(w * 6) * 12;
  } else {
    // Goyang tangan kecil saat idle
    dasar.bahuKiri += napas * 2.5;
    dasar.bahuKanan -= napas * 2.5;
  }

  return dasar;
}
