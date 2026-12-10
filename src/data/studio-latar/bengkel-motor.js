// Spesifikasi Preset Latar: bengkel-motor
import { prop } from './konstanta.js';

// BARU 7: Bengkel Motor
export const PRESET_BENGKEL_MOTOR = {
  id: 'bengkel-motor',
  nama: 'Bengkel Motor',
  ikon: '🔧',
  grup: 'Usaha dan Tempat Kerja',
  judulProyek: 'Servis Cepat di Bengkel Motor',
  deskripsi: 'Bengkel motor lingkungan dengan dongkrak, kompresor, rak oli, kunci pas, dan kucing bengkel.',
  tipeRuang: 'semi-luar',
  varianWaktu: {
    pagi: { id: 'pagi', nama: 'Pagi', ikon: '🌅', dinding: '#E2E8F0', lantai: '#64748B', sekunder: '#DC2626', aksen: '#FACC15', langitAtas: '#7DD3FC', langitBawah: '#FEF3C7', lampuNyala: false, hujan: false, gelap: 0.04 },
    siang: { id: 'siang', nama: 'Siang', ikon: '☀️', dinding: '#F1F5F9', lantai: '#78716C', sekunder: '#EF4444', aksen: '#F59E0B', langitAtas: '#38BDF8', langitBawah: '#BAE6FD', lampuNyala: false, hujan: false, gelap: 0 },
    sore: { id: 'sore', nama: 'Sore', ikon: '🌇', dinding: '#CBD5E1', lantai: '#57534E', sekunder: '#B91C1C', aksen: '#FB923C', langitAtas: '#EA5837', langitBawah: '#FDBA74', lampuNyala: true, hujan: false, gelap: 0.14 },
    malam: { id: 'malam', nama: 'Malam', ikon: '🌙', dinding: '#1E293B', lantai: '#334155', sekunder: '#991B1B', aksen: '#FDE047', langitAtas: '#0F172A', langitBawah: '#1E293B', lampuNyala: true, hujan: false, gelap: 0.28 },
    hujan: { id: 'hujan', nama: 'Hujan', ikon: '🌧️', dinding: '#94A3B8', lantai: '#475569', sekunder: '#7F1D1D', aksen: '#FACC15', langitAtas: '#475569', langitBawah: '#94A3B8', lampuNyala: true, hujan: true, gelap: 0.2 }
  },
  varianDefault: 'siang',
  bidangWarna: [
    { key: 'warnaDinding', label: 'Dinding' },
    { key: 'warnaLantai', label: 'Lantai' },
    { key: 'warnaSekunder', label: 'Rak' },
    { key: 'warnaAksen', label: 'Aksen' }
  ],
  polaPilihan: [
    { id: 'semen-minyak', nama: 'Semen Berminyak' },
    { id: 'aspal', nama: 'Aspal Kasar' },
    { id: 'ubin-catur', nama: 'Ubin Hitam Putih' },
    { id: 'seng', nama: 'Pelat Seng Gelombang' },
    { id: 'bata', nama: 'Bata Ekspos Bengkel' }
  ],
  polaDefault: 'semen-minyak',
  slotTokoh: {
    sampingMotor: { id: 'sampingMotor', nama: 'Di Samping Motor', x: 46, y: 66, hadap: 'kiri' },
    jongkok: { id: 'jongkok', nama: 'Jongkok di Lantai', x: 34, y: 71, hadap: 'kanan' },
    mejaKerja: { id: 'mejaKerja', nama: 'Di Meja Kerja Alat', x: 76, y: 64, hadap: 'kiri' },
    kursi: { id: 'kursi', nama: 'Di Kursi / Bangku Tunggu', x: 18, y: 68, hadap: 'kanan' },
    pintuRolling: { id: 'pintuRolling', nama: 'Depan Pintu Rolling', x: 56, y: 64, hadap: 'kanan' }
  },
  slotDefault: 'sampingMotor',
  bidangTeks: [
    { key: 'spanduk', label: 'Spanduk Bengkel', default: 'BENGKEL JAYA MOTOR', max: 22 },
    { key: 'papanServis', label: 'Daftar Harga Servis', default: 'GANTI OLI · TUNE UP', max: 22 },
    { key: 'papanBan', label: 'Papan Tambal Ban', default: 'TAMBAL BAN TUBELESS', max: 22 }
  ],
  properti: [
    prop('pintuRolling', 'Pintu Rolling Besi', 'Struktur & Dinding', 'FAR', 180, 146, 'pintu-rolling', { ukuran: 'besar' }),
    prop('spanduk', 'Spanduk Bengkel Motor', 'Dekorasi & Teks', 'FAR', 180, 48, 'spanduk', { ukuran: 'besar', teksKey: 'spanduk' }),
    prop('papanHargaServis', 'Papan Harga Servis', 'Dekorasi & Teks', 'FAR', 68, 126, 'papan-menu', { ukuran: 'sedang', teksKey: 'papanServis' }),
    prop('posterMotor', 'Poster Suku Cadang', 'Dekorasi & Teks', 'FAR', 284, 128, 'poster'),
    prop('kalenderBengkel', 'Kalender Bengkel', 'Dekorasi & Teks', 'FAR', 238, 124, 'kalender'),
    prop('lampuNeonPanjang', 'Lampu Neon Panjang', 'Pencahayaan', 'FAR', 180, 26, 'lampu-neon', { animasi: 'lampu' }),
    prop('kipasBesar', 'Kipas Besar Berdiri', 'Elektronik & Alat', 'MID', 318, 304, 'kipas', { ukuran: 'sedang', animasi: 'kipas' }),
    prop('katrol', 'Katrol Besi Gantung', 'Elektronik & Alat', 'FAR', 132, 74, 'gantungan'),
    prop('helmBergantung', 'Helm Bergantung di Rak', 'Barang Harian', 'FAR', 102, 186, 'helm'),
    prop('rakSukuCadang', 'Rak Suku Cadang Besi', 'Furnitur', 'MID', 298, 268, 'rak-tinggi', { ukuran: 'sedang' }),
    prop('mejaKerja', 'Meja Kerja Mekanik', 'Furnitur', 'MID', 256, 366, 'meja-kayu', { ukuran: 'sedang' }),
    prop('petiPeralatan', 'Peti Peralatan Merah', 'Barang Harian', 'MID', 238, 344, 'peti-alat'),
    prop('kunciPas', 'Set Kunci Pas Dinding', 'Barang Harian', 'FAR', 262, 224, 'kunci-pas'),
    prop('lampuKerja', 'Lampu Kerja Gantung', 'Pencahayaan', 'MID', 162, 244, 'lampu-meja', { animasi: 'lampu' }),
    prop('radio', 'Radio Bengkel', 'Elektronik & Alat', 'MID', 282, 344, 'radio'),
    prop('tvKecil', 'TV Kecil Tunggu', 'Elektronik & Alat', 'MID', 48, 224, 'tv'),
    prop('dispenser', 'Dispenser Air Minum', 'Elektronik & Alat', 'MID', 36, 336, 'dispenser'),
    prop('gelasKopi', 'Gelas Kopi Mekanik', 'Barang Harian', 'MID', 264, 352, 'gelas-kopi', { animasi: 'uap' }),
    prop('rokok', 'Kotak Rokok di Meja', 'Barang Harian', 'MID', 272, 362, 'kotak-kemasan'),
    prop('kompresor', 'Kompresor Angin Merah', 'Elektronik & Alat', 'MID', 88, 376, 'kompresor', { ukuran: 'sedang' }),
    prop('selang', 'Selang Angin Melingkar', 'Barang Harian', 'MID', 114, 396, 'kabel-power'),
    prop('motorDongkrak', 'Motor di Dongkrak Servis', 'Elektronik & Alat', 'NEAR', 158, 434, 'motor', { ukuran: 'besar' }),
    prop('motorMenunggu', 'Motor Menunggu Antre', 'Elektronik & Alat', 'MID', 56, 404, 'motor', { ukuran: 'sedang' }),
    prop('tabungOli', 'Tabung Oli Mesin', 'Barang Harian', 'MID', 202, 386, 'tabung-oli'),
    prop('galonOli', 'Galon Oli Bekas', 'Barang Harian', 'NEAR', 220, 444, 'galon'),
    prop('jerigen', 'Jerigen Bensin/Solar', 'Barang Harian', 'NEAR', 244, 448, 'galon'),
    prop('aki', 'Aki Motor Cadangan', 'Elektronik & Alat', 'MID', 298, 344, 'kotak-kemasan'),
    prop('rantai', 'Rantai & Gir Gantung', 'Barang Harian', 'MID', 318, 252, 'kabel-power'),
    prop('knalpot', 'Knalpot Cadangan', 'Barang Harian', 'NEAR', 286, 466, 'knalpot'),
    prop('spion', 'Kaca Spion di Rak', 'Barang Harian', 'MID', 282, 286, 'kaca-cembung'),
    prop('tumpukanBan', 'Tumpukan Ban Bekas', 'Barang Harian', 'NEAR', 316, 464, 'ban', { ukuran: 'sedang' }),
    prop('banBekas', 'Ban Bekas Satuan', 'Barang Harian', 'NEAR', 28, 468, 'ban'),
    prop('papanBan', 'Papan Tambal Ban', 'Dekorasi & Teks', 'NEAR', 318, 392, 'papan-tulis', { teksKey: 'papanBan' }),
    prop('bangkuPanjang', 'Bangku Panjang Pelanggan', 'Furnitur', 'NEAR', 68, 488, 'bangku-panjang', { ukuran: 'sedang', tempatTokoh: { id: 'kursi', nama: 'Di Kursi / Bangku Tunggu', x: 18, y: 68, hadap: 'kanan' } }),
    prop('kursiPlastik', 'Kursi Plastik Mekanik', 'Furnitur', 'NEAR', 194, 496, 'kursi-plastik'),
    prop('kardusOnderdil', 'Kardus Onderdil', 'Barang Harian', 'NEAR', 268, 502, 'kardus'),
    prop('ember', 'Ember Air Cek Ban', 'Barang Harian', 'NEAR', 124, 514, 'ember'),
    prop('lapKotor', 'Kain Lap Bengkel', 'Barang Harian', 'NEAR', 138, 502, 'tisu'),
    prop('tikar', 'Tikar Karet Mekanik', 'Furnitur', 'NEAR', 158, 536, 'tikar'),
    prop('kucingBengkel', 'Kucing Bengkel Santai', 'Alam & Hewan', 'FOREGROUND', 44, 558, 'kucing')
  ]
};
