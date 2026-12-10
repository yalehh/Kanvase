// Spesifikasi Preset Latar: warung-kopi-pagi
import { prop } from './konstanta.js';

// BARU 1: Warung Kopi Pagi
export const PRESET_WARUNG_KOPI_PAGI = {
  id: 'warung-kopi-pagi',
  nama: 'Warung Kopi Pagi',
  ikon: '☕',
  grup: 'Usaha dan Tempat Kerja',
  judulProyek: 'Obrolan Hangat di Warung Kopi Pagi',
  deskripsi: 'Warung kopi sederhana bernuansa kayu tua, etalase gorengan, dan aroma kopi pagi.',
  tipeRuang: 'semi-luar',
  varianWaktu: {
    pagi: { id: 'pagi', nama: 'Pagi', ikon: '🌅', dinding: '#F5E6CA', lantai: '#D4A373', sekunder: '#8D5B4C', aksen: '#F6C85F', langitAtas: '#7DD3FC', langitBawah: '#FEF3C7', lampuNyala: false, hujan: false, gelap: 0.04 },
    siang: { id: 'siang', nama: 'Siang', ikon: '☀️', dinding: '#FFF8EC', lantai: '#DDB892', sekunder: '#9C6644', aksen: '#E4572E', langitAtas: '#38BDF8', langitBawah: '#BAE6FD', lampuNyala: false, hujan: false, gelap: 0 },
    sore: { id: 'sore', nama: 'Sore', ikon: '🌇', dinding: '#F2CC8F', lantai: '#B57C52', sekunder: '#6D4C3D', aksen: '#F4A261', langitAtas: '#EA5837', langitBawah: '#FDBA74', lampuNyala: true, hujan: false, gelap: 0.12 },
    malam: { id: 'malam', nama: 'Malam', ikon: '🌙', dinding: '#3D2C2E', lantai: '#5C4033', sekunder: '#2B1E1A', aksen: '#FDE047', langitAtas: '#0F172A', langitBawah: '#1E293B', lampuNyala: true, hujan: false, gelap: 0.3 },
    hujan: { id: 'hujan', nama: 'Hujan', ikon: '🌧️', dinding: '#CBD5E1', lantai: '#78716C', sekunder: '#57534E', aksen: '#F6C85F', langitAtas: '#475569', langitBawah: '#94A3B8', lampuNyala: true, hujan: true, gelap: 0.22 }
  },
  varianDefault: 'pagi',
  bidangWarna: [
    { key: 'warnaDinding', label: 'Dinding' },
    { key: 'warnaLantai', label: 'Lantai' },
    { key: 'warnaSekunder', label: 'Meja' },
    { key: 'warnaAksen', label: 'Aksen' }
  ],
  polaPilihan: [
    { id: 'kayu-tua', nama: 'Kayu Tua' },
    { id: 'tegel-kuning', nama: 'Ubin Tegel Kuning' },
    { id: 'anyaman-bambu', nama: 'Anyaman Bambu' },
    { id: 'bata-ekspos', nama: 'Bata Ekspos' },
    { id: 'cat-kusam', nama: 'Cat Putih Kusam' }
  ],
  polaDefault: 'kayu-tua',
  slotTokoh: {
    balikMeja: { id: 'balikMeja', nama: 'Di Balik Meja Warung', x: 32, y: 63, hadap: 'kanan' },
    bangkuKiri: { id: 'bangkuKiri', nama: 'Bangku Panjang Kiri', x: 24, y: 67, hadap: 'kanan' },
    bangkuKanan: { id: 'bangkuKanan', nama: 'Bangku Kanan', x: 74, y: 67, hadap: 'kiri' },
    depanPintu: { id: 'depanPintu', nama: 'Depan Pintu Warung', x: 52, y: 66.5, hadap: 'kanan' },
    kursiPlastik: { id: 'kursiPlastik', nama: 'Di Kursi Plastik', x: 64, y: 69, hadap: 'kiri' }
  },
  slotDefault: 'depanPintu',
  bidangTeks: [
    { key: 'spanduk', label: 'Nama Warung di Spanduk', default: 'WARKOP PAK DHE', max: 22 },
    { key: 'menuJudul', label: 'Judul Papan Menu', default: 'MENU PAGI', max: 18 },
    { key: 'menuBaris', label: 'Daftar Menu & Harga (maks 3 baris)', tipe: 'textarea', default: ['Kopi Tubruk · 4rb', 'Teh Hangat · 3rb', 'Gorengan · 1rb'] },
    { key: 'papanHarga', label: 'Papan Tulis Harga', default: 'KOPI + PISANG 6RB', max: 22 }
  ],
  properti: [
    prop('spanduk', 'Spanduk Nama Warung', 'Dekorasi & Teks', 'FAR', 180, 48, 'spanduk', { ukuran: 'besar', teksKey: 'spanduk' }),
    prop('papanMenu', 'Papan Menu Dinding', 'Dekorasi & Teks', 'FAR', 72, 128, 'papan-menu', { ukuran: 'sedang', teksKey: 'menuJudul' }),
    prop('posterKopi', 'Poster Kopi Nusantara', 'Dekorasi & Teks', 'FAR', 168, 134, 'poster'),
    prop('kalender', 'Kalender Bergambar', 'Dekorasi & Teks', 'FAR', 252, 132, 'kalender'),
    prop('jamDinding', 'Jam Dinding Warung', 'Dekorasi & Teks', 'FAR', 308, 96, 'jam-dinding', { animasi: 'detak' }),
    prop('kipasAngin', 'Kipas Angin Dinding', 'Elektronik & Alat', 'FAR', 312, 178, 'kipas', { animasi: 'kipas' }),
    prop('lampuBohlam', 'Lampu Bohlam Gantung', 'Pencahayaan', 'FAR', 124, 92, 'lampu-gantung', { animasi: 'lampu' }),
    prop('lampuNeon', 'Lampu Neon Panjang', 'Pencahayaan', 'FAR', 238, 72, 'lampu-neon', { animasi: 'lampu' }),
    prop('tiraiKain', 'Tirai Kain Pintu', 'Struktur & Dinding', 'FAR', 292, 232, 'tirai', { animasi: 'tirai' }),
    prop('stikerDinding', 'Stiker Dinding Promo', 'Dekorasi & Teks', 'FAR', 112, 198, 'stiker'),
    prop('gantunganKunci', 'Gantungan Kunci Dinding', 'Barang Harian', 'FAR', 224, 212, 'gantungan'),
    prop('loncengPintu', 'Lonceng Pintu Masuk', 'Barang Harian', 'FAR', 274, 182, 'lonceng'),
    prop('kulkasMini', 'Kulkas Mini Minuman', 'Elektronik & Alat', 'MID', 310, 326, 'kulkas', { ukuran: 'sedang' }),
    prop('rakGelas', 'Rak Gelas Aluminium', 'Furnitur', 'MID', 54, 226, 'rak-barang', { ukuran: 'sedang' }),
    prop('tvTabung', 'TV Tabung Jadul', 'Elektronik & Alat', 'MID', 262, 246, 'tv'),
    prop('radioTua', 'Radio Tua di Rak', 'Elektronik & Alat', 'MID', 94, 268, 'radio'),
    prop('mejaKayuPanjang', 'Meja Kayu Panjang', 'Furnitur', 'MID', 152, 376, 'meja-panjang', { ukuran: 'besar', tempatTokoh: { id: 'balikMeja', nama: 'Di Balik Meja Warung', x: 32, y: 63, hadap: 'kanan' } }),
    prop('etalaseGorengan', 'Etalase Kaca Gorengan', 'Furnitur', 'MID', 186, 336, 'etalase', { ukuran: 'sedang' }),
    prop('komporKecil', 'Kompor Kecil Seduh', 'Elektronik & Alat', 'MID', 62, 342, 'kompor'),
    prop('tekoAluminium', 'Teko Aluminium Panas', 'Barang Harian', 'MID', 76, 322, 'teko', { animasi: 'uap' }),
    prop('termos', 'Termos Air Panas', 'Barang Harian', 'MID', 108, 332, 'termos'),
    prop('toplesKerupuk', 'Toples Kerupuk Kaleng', 'Barang Harian', 'MID', 228, 332, 'toples'),
    prop('stoplesPermen', 'Stoples Permen Kaca', 'Barang Harian', 'MID', 142, 344, 'toples'),
    prop('gelasKopi', 'Gelas Kopi Tubruk', 'Barang Harian', 'MID', 156, 362, 'gelas-kopi', { animasi: 'uap' }),
    prop('sendokGelas', 'Sendok Dalam Gelas', 'Barang Harian', 'MID', 124, 362, 'gelas-kopi'),
    prop('asbakKeramik', 'Asbak Keramik Kecil', 'Barang Harian', 'MID', 202, 366, 'piring'),
    prop('tumpukanPiring', 'Tumpukan Piring Gorengan', 'Barang Harian', 'MID', 172, 368, 'piring'),
    prop('galonAir', 'Galon Air Minum', 'Barang Harian', 'MID', 32, 412, 'galon'),
    prop('dispenser', 'Dispenser Air Panas', 'Elektronik & Alat', 'MID', 34, 376, 'dispenser'),
    prop('bangkuPanjang', 'Bangku Panjang Kayu', 'Furnitur', 'NEAR', 92, 464, 'bangku-panjang', { ukuran: 'besar', tempatTokoh: { id: 'bangkuKiri', nama: 'Bangku Panjang Kiri', x: 24, y: 67, hadap: 'kanan' } }),
    prop('kursiPlastik', 'Kursi Plastik Pelanggan', 'Furnitur', 'NEAR', 248, 462, 'kursi-plastik', { tempatTokoh: { id: 'kursiPlastik', nama: 'Di Kursi Plastik', x: 64, y: 69, hadap: 'kiri' } }),
    prop('papanTulisHarga', 'Papan Tulis Harga Harian', 'Dekorasi & Teks', 'NEAR', 298, 444, 'papan-tulis', { teksKey: 'papanHarga' }),
    prop('koran', 'Koran Pagi di Bangku', 'Dekorasi & Teks', 'NEAR', 112, 454, 'koran'),
    prop('tikar', 'Tikar Anyaman Sudut', 'Furnitur', 'NEAR', 176, 536, 'tikar', { ukuran: 'sedang' }),
    prop('sepedaTersandar', 'Sepeda Onthel Tersandar', 'Elektronik & Alat', 'NEAR', 316, 466, 'sepeda', { ukuran: 'sedang' }),
    prop('payungTergantung', 'Payung Tergantung', 'Barang Harian', 'MID', 274, 294, 'payung-tutup'),
    prop('keranjangPlastik', 'Keranjang Plastik Bawah', 'Barang Harian', 'NEAR', 54, 514, 'keranjang'),
    prop('tumpukanKardus', 'Tumpukan Kardus Kopi', 'Barang Harian', 'NEAR', 324, 526, 'kardus'),
    prop('ember', 'Ember Cuci Gelas', 'Barang Harian', 'NEAR', 22, 536, 'ember'),
    prop('potTanaman', 'Pot Tanaman Hijau Depan', 'Alam & Hewan', 'FOREGROUND', 38, 566, 'pot-tanaman')
  ]
};
