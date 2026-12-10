// Spesifikasi Preset Latar: ruang-tamu-lesehan
import { prop } from './konstanta.js';

// BARU 3: Ruang Tamu Lesehan
export const PRESET_RUANG_TAMU_LESEHAN = {
  id: 'ruang-tamu-lesehan',
  nama: 'Ruang Tamu Lesehan',
  ikon: '🛋️',
  grup: 'Rumah',
  judulProyek: 'Kumpul Santai di Ruang Tamu Lesehan',
  deskripsi: 'Ruang tamu keluarga ala Nusantara dengan karpet, bantal duduk, kaligrafi, dan pajangan wayang.',
  tipeRuang: 'dalam',
  varianWaktu: {
    pagi: { id: 'pagi', nama: 'Pagi', ikon: '🌅', dinding: '#FFF8EB', lantai: '#E3B778', sekunder: '#C05621', aksen: '#F6C85F', langitAtas: '#7DD3FC', langitBawah: '#FEF3C7', lampuNyala: false, hujan: false, gelap: 0.03 },
    siang: { id: 'siang', nama: 'Siang', ikon: '☀️', dinding: '#FFFDF7', lantai: '#E7C8A0', sekunder: '#D97706', aksen: '#E4572E', langitAtas: '#38BDF8', langitBawah: '#BAE6FD', lampuNyala: false, hujan: false, gelap: 0 },
    sore: { id: 'sore', nama: 'Sore', ikon: '🌇', dinding: '#F5DFBB', lantai: '#C68B59', sekunder: '#9C4221', aksen: '#F4A261', langitAtas: '#EA5837', langitBawah: '#FDBA74', lampuNyala: true, hujan: false, gelap: 0.12 },
    malam: { id: 'malam', nama: 'Malam', ikon: '🌙', dinding: '#3B2F4A', lantai: '#5E4534', sekunder: '#7C2D12', aksen: '#FDE047', langitAtas: '#0F172A', langitBawah: '#1E293B', lampuNyala: true, hujan: false, gelap: 0.28 },
    hujan: { id: 'hujan', nama: 'Hujan', ikon: '🌧️', dinding: '#D8DEE9', lantai: '#8D7B68', sekunder: '#6B7280', aksen: '#F6C85F', langitAtas: '#475569', langitBawah: '#94A3B8', lampuNyala: true, hujan: true, gelap: 0.18 }
  },
  varianDefault: 'sore',
  bidangWarna: [
    { key: 'warnaDinding', label: 'Dinding' },
    { key: 'warnaLantai', label: 'Lantai' },
    { key: 'warnaSekunder', label: 'Karpet' },
    { key: 'warnaAksen', label: 'Aksen' }
  ],
  polaPilihan: [
    { id: 'batik-parang', nama: 'Batik Parang' },
    { id: 'batik-kawung', nama: 'Batik Kawung' },
    { id: 'kayu-jati', nama: 'Kayu Jati' },
    { id: 'tegel-abu', nama: 'Tegel Abu' },
    { id: 'wallpaper-bunga', nama: 'Wallpaper Bunga' }
  ],
  polaDefault: 'batik-kawung',
  slotTokoh: {
    lesehanKiri: { id: 'lesehanKiri', nama: 'Duduk Lesehan Kiri', x: 30, y: 71, hadap: 'kanan' },
    lesehanKanan: { id: 'lesehanKanan', nama: 'Duduk Lesehan Kanan', x: 66, y: 71, hadap: 'kiri' },
    kursiTamu: { id: 'kursiTamu', nama: 'Di Kursi Tamu / Sofa', x: 48, y: 63, hadap: 'kanan' },
    depanTv: { id: 'depanTv', nama: 'Di Depan TV', x: 24, y: 65, hadap: 'kanan' },
    ambangPintu: { id: 'ambangPintu', nama: 'Di Ambang Pintu', x: 80, y: 65, hadap: 'kiri' }
  },
  slotDefault: 'lesehanKiri',
  bidangTeks: [
    { key: 'kaligrafi', label: 'Tulisan Kaligrafi / Salam', default: 'SELAMAT DATANG', max: 22 },
    { key: 'kalender', label: 'Catatan Kalender Keluarga', default: 'ARISAN MINGGU PAGI', max: 22 }
  ],
  properti: [
    prop('jendelaNako', 'Jendela Nako Kaca', 'Struktur & Dinding', 'FAR', 68, 128, 'jendela', { ukuran: 'sedang' }),
    prop('tirai', 'Tirai Kain Panjang', 'Struktur & Dinding', 'FAR', 68, 118, 'tirai', { animasi: 'tirai' }),
    prop('kaligrafi', 'Bingkai Kaligrafi Dinding', 'Dekorasi & Teks', 'FAR', 184, 98, 'kaligrafi', { ukuran: 'sedang', teksKey: 'kaligrafi' }),
    prop('fotoPernikahan', 'Foto Pernikahan Bingkai', 'Dekorasi & Teks', 'FAR', 268, 112, 'foto-keluarga'),
    prop('fotoKeluarga', 'Foto Keluarga Besar', 'Dekorasi & Teks', 'FAR', 316, 118, 'foto-keluarga'),
    prop('lukisanPemandangan', 'Lukisan Sawah & Gunung', 'Dekorasi & Teks', 'FAR', 184, 178, 'lukisan', { ukuran: 'sedang' }),
    prop('jamDinding', 'Jam Dinding Ruang Tamu', 'Dekorasi & Teks', 'FAR', 124, 78, 'jam-dinding', { animasi: 'detak' }),
    prop('jamBandul', 'Jam Bandul Kayu Klasik', 'Dekorasi & Teks', 'MID', 326, 266, 'jam-bandul', { ukuran: 'sedang', animasi: 'detak' }),
    prop('kalender', 'Kalender Dinding', 'Dekorasi & Teks', 'FAR', 258, 192, 'kalender', { teksKey: 'kalender' }),
    prop('cermin', 'Cermin Dinding Oval', 'Dekorasi & Teks', 'FAR', 38, 224, 'cermin'),
    prop('lampuGantung', 'Lampu Hias Gantung', 'Pencahayaan', 'FAR', 184, 34, 'lampu-gantung', { animasi: 'lampu' }),
    prop('sofa', 'Sofa Tamu Empuk', 'Furnitur', 'MID', 176, 368, 'sofa', { ukuran: 'besar', tempatTokoh: { id: 'kursiTamu', nama: 'Di Kursi Tamu / Sofa', x: 48, y: 63, hadap: 'kanan' } }),
    prop('kursiRotan', 'Kursi Rotan Sudut', 'Furnitur', 'MID', 292, 384, 'kursi-rotan', { ukuran: 'sedang' }),
    prop('lemariHias', 'Lemari Hias Kaca', 'Furnitur', 'MID', 284, 294, 'lemari', { ukuran: 'sedang' }),
    prop('pajanganWayang', 'Pajangan Wayang Kulit', 'Dekorasi & Teks', 'MID', 274, 266, 'wayang'),
    prop('patungKayu', 'Patung Kayu Ukir', 'Dekorasi & Teks', 'MID', 296, 272, 'patung'),
    prop('rakTv', 'Rak TV Kayu Jati', 'Furnitur', 'MID', 64, 382, 'rak-barang', { ukuran: 'sedang' }),
    prop('tv', 'TV Layar Lebar', 'Elektronik & Alat', 'MID', 64, 342, 'tv'),
    prop('radio', 'Radio Klasik di Rak', 'Elektronik & Alat', 'MID', 42, 386, 'radio'),
    prop('kipasAngin', 'Kipas Angin Berdiri', 'Elektronik & Alat', 'MID', 238, 342, 'kipas', { animasi: 'kipas' }),
    prop('lampuMeja', 'Lampu Meja Hangat', 'Pencahayaan', 'MID', 246, 366, 'lampu-meja', { animasi: 'lampu' }),
    prop('rakBukuKecil', 'Rak Buku & Majalah', 'Furnitur', 'MID', 112, 342, 'rak-buku'),
    prop('dispenser', 'Dispenser Air Tamu', 'Elektronik & Alat', 'MID', 332, 368, 'dispenser'),
    prop('tikarPandan', 'Tikar Pandan Anyaman', 'Furnitur', 'NEAR', 180, 526, 'tikar', { ukuran: 'besar' }),
    prop('karpetGulung', 'Karpet Lesehan Bermotif', 'Furnitur', 'NEAR', 176, 514, 'karpet', { ukuran: 'besar', tempatTokoh: { id: 'lesehanKiri', nama: 'Duduk Lesehan Kiri', x: 30, y: 71, hadap: 'kanan' } }),
    prop('mejaPendek', 'Meja Pendek Lesehan', 'Furnitur', 'NEAR', 178, 476, 'meja-pendek', { ukuran: 'sedang' }),
    prop('bantalDuduk', 'Bantal Duduk Lesehan', 'Furnitur', 'NEAR', 114, 496, 'bantal', { tempatTokoh: { id: 'lesehanKanan', nama: 'Duduk Lesehan Kanan', x: 66, y: 71, hadap: 'kiri' } }),
    prop('toplesKue', 'Toples Kue Lebaran', 'Barang Harian', 'NEAR', 162, 460, 'toples'),
    prop('nampan', 'Nampan Sajian Tamu', 'Barang Harian', 'NEAR', 194, 464, 'nampan'),
    prop('tekoDanGelas', 'Teko & Gelas Teh', 'Barang Harian', 'NEAR', 186, 452, 'teko', { animasi: 'uap' }),
    prop('vasBunga', 'Vas Bunga Keramik', 'Dekorasi & Teks', 'MID', 142, 342, 'vas'),
    prop('bungaPlastik', 'Rangkaian Bunga Warna', 'Alam & Hewan', 'MID', 142, 326, 'anggrek'),
    prop('remote', 'Remote TV di Meja', 'Elektronik & Alat', 'NEAR', 152, 468, 'remote'),
    prop('tisu', 'Kotak Tisu di Meja', 'Barang Harian', 'NEAR', 208, 466, 'tisu'),
    prop('kipasAnyaman', 'Kipas Anyaman Bambu', 'Barang Harian', 'NEAR', 124, 512, 'tampah'),
    prop('tumpukanKoran', 'Tumpukan Koran Lama', 'Dekorasi & Teks', 'NEAR', 92, 474, 'koran'),
    prop('rakSepatu', 'Rak Sepatu Dekat Pintu', 'Furnitur', 'NEAR', 318, 496, 'rak-sepatu'),
    prop('sandalSudut', 'Sandal Tamu di Sudut', 'Barang Harian', 'NEAR', 298, 536, 'sandal'),
    prop('payung', 'Payung Lipat di Rak', 'Barang Harian', 'NEAR', 342, 474, 'payung-tutup'),
    prop('potTanaman', 'Pot Tanaman Sudut', 'Alam & Hewan', 'FOREGROUND', 32, 556, 'pot-tanaman')
  ]
};
