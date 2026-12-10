// Spesifikasi Preset Latar: toko-kelontong
import { prop } from './konstanta.js';

// BARU 4: Toko Kelontong
export const PRESET_TOKO_KELONTONG = {
  id: 'toko-kelontong',
  nama: 'Toko Kelontong',
  ikon: '🏪',
  grup: 'Usaha dan Tempat Kerja',
  judulProyek: 'Ramai Pembeli di Toko Kelontong',
  deskripsi: 'Warung sembako dan toko kelontong khas lingkungan dengan rak mi, karung beras, dan etalase.',
  tipeRuang: 'semi-luar',
  varianWaktu: {
    pagi: { id: 'pagi', nama: 'Pagi', ikon: '🌅', dinding: '#E0F2FE', lantai: '#F1F5F9', sekunder: '#1D4ED8', aksen: '#FACC15', langitAtas: '#7DD3FC', langitBawah: '#FEF3C7', lampuNyala: false, hujan: false, gelap: 0.03 },
    siang: { id: 'siang', nama: 'Siang', ikon: '☀️', dinding: '#F0F9FF', lantai: '#FFFFFF', sekunder: '#2563EB', aksen: '#E4572E', langitAtas: '#38BDF8', langitBawah: '#BAE6FD', lampuNyala: false, hujan: false, gelap: 0 },
    sore: { id: 'sore', nama: 'Sore', ikon: '🌇', dinding: '#FEF3C7', lantai: '#E2E8F0', sekunder: '#1E40AF', aksen: '#F97316', langitAtas: '#EA5837', langitBawah: '#FDBA74', lampuNyala: true, hujan: false, gelap: 0.1 },
    malam: { id: 'malam', nama: 'Malam', ikon: '🌙', dinding: '#1E293B', lantai: '#475569', sekunder: '#0F172A', aksen: '#4ADE80', langitAtas: '#0F172A', langitBawah: '#1E293B', lampuNyala: true, hujan: false, gelap: 0.26 },
    hujan: { id: 'hujan', nama: 'Hujan', ikon: '🌧️', dinding: '#CBD5E1', lantai: '#94A3B8', sekunder: '#334155', aksen: '#FACC15', langitAtas: '#475569', langitBawah: '#94A3B8', lampuNyala: true, hujan: true, gelap: 0.18 }
  },
  varianDefault: 'siang',
  bidangWarna: [
    { key: 'warnaDinding', label: 'Dinding' },
    { key: 'warnaLantai', label: 'Lantai' },
    { key: 'warnaSekunder', label: 'Rak' },
    { key: 'warnaAksen', label: 'Aksen' }
  ],
  polaPilihan: [
    { id: 'keramik-putih', nama: 'Keramik Putih' },
    { id: 'semen-kasar', nama: 'Semen Kasar' },
    { id: 'kayu', nama: 'Papan Kayu' },
    { id: 'ubin-geometris', nama: 'Ubin Geometris' },
    { id: 'cat-biru', nama: 'Cat Biru Toko' }
  ],
  polaDefault: 'keramik-putih',
  slotTokoh: {
    balikKasir: { id: 'balikKasir', nama: 'Di Balik Meja Kasir', x: 26, y: 63, hadap: 'kanan' },
    depanEtalase: { id: 'depanEtalase', nama: 'Depan Etalase', x: 46, y: 66, hadap: 'kiri' },
    lorong: { id: 'lorong', nama: 'Di Lorong Rak', x: 64, y: 65, hadap: 'kanan' },
    depanPintu: { id: 'depanPintu', nama: 'Di Depan Pintu', x: 80, y: 66.5, hadap: 'kiri' },
    bangkuPelanggan: { id: 'bangkuPelanggan', nama: 'Duduk di Bangku Pelanggan', x: 70, y: 69, hadap: 'kiri' }
  },
  slotDefault: 'depanEtalase',
  bidangTeks: [
    { key: 'spandukPromo', label: 'Nama Toko & Promo Spanduk', default: 'TOKO BERKAH · HEMAT', max: 22 },
    { key: 'posterHarga', label: 'Poster Harga Sembako', default: 'BERAS 13RB · GULA 16RB', max: 24 },
    { key: 'papanTulis', label: 'Catatan Papan Toko', default: 'BUKA 06.00 - 21.00', max: 22 }
  ],
  properti: [
    prop('spandukPromo', 'Spanduk Promo Toko', 'Dekorasi & Teks', 'FAR', 180, 48, 'spanduk', { ukuran: 'besar', teksKey: 'spandukPromo' }),
    prop('posterHarga', 'Poster Harga Harian', 'Dekorasi & Teks', 'FAR', 66, 128, 'poster', { teksKey: 'posterHarga' }),
    prop('kalender', 'Kalender Toko', 'Dekorasi & Teks', 'FAR', 152, 124, 'kalender'),
    prop('jamDinding', 'Jam Dinding Toko', 'Dekorasi & Teks', 'FAR', 224, 98, 'jam-dinding', { animasi: 'detak' }),
    prop('kacaCembung', 'Kaca Cembung Pemantau', 'Elektronik & Alat', 'FAR', 312, 82, 'kaca-cembung'),
    prop('lampuNeon', 'Lampu Neon Panjang', 'Pencahayaan', 'FAR', 180, 26, 'lampu-neon', { animasi: 'lampu' }),
    prop('kipasAngin', 'Kipas Angin Dinding', 'Elektronik & Alat', 'FAR', 274, 124, 'kipas', { animasi: 'kipas' }),
    prop('loncengPintu', 'Lonceng Pintu Masuk', 'Barang Harian', 'FAR', 306, 152, 'lonceng'),
    prop('kantongPlastik', 'Kantong Plastik Gantung', 'Barang Harian', 'FAR', 34, 178, 'gantungan'),
    prop('mainanGantung', 'Rencengan Mainan Gantung', 'Barang Harian', 'FAR', 112, 178, 'gantungan'),
    prop('payungDijual', 'Payung Gantung Dijual', 'Barang Harian', 'FAR', 332, 174, 'payung-tutup'),
    prop('rakMiInstan', 'Rak Mi Instan Warna', 'Furnitur', 'MID', 62, 248, 'rak-tinggi', { ukuran: 'sedang' }),
    prop('rakSnack', 'Rak Snack & Biskuit', 'Furnitur', 'MID', 132, 248, 'rak-tinggi', { ukuran: 'sedang' }),
    prop('rakMinyak', 'Rak Minyak Goreng', 'Furnitur', 'MID', 202, 256, 'rak-barang', { ukuran: 'sedang' }),
    prop('rakSabun', 'Rak Sabun & Detergen', 'Furnitur', 'MID', 262, 256, 'rak-barang', { ukuran: 'sedang' }),
    prop('kulkasMinuman', 'Kulkas Kaca Minuman', 'Elektronik & Alat', 'MID', 318, 286, 'kulkas', { ukuran: 'besar' }),
    prop('lemari', 'Lemari Stok Belakang', 'Furnitur', 'MID', 28, 306, 'lemari'),
    prop('mejaKasir', 'Meja Kasir Toko', 'Furnitur', 'MID', 88, 376, 'meja-panjang', { ukuran: 'besar', tempatTokoh: { id: 'balikKasir', nama: 'Di Balik Meja Kasir', x: 26, y: 63, hadap: 'kanan' } }),
    prop('etalaseRokok', 'Etalase Kaca Barang', 'Furnitur', 'MID', 164, 356, 'etalase', { ukuran: 'sedang' }),
    prop('timbangan', 'Timbangan Duduk Jarum', 'Elektronik & Alat', 'MID', 56, 352, 'timbangan'),
    prop('kalkulator', 'Kalkulator Kasir', 'Elektronik & Alat', 'MID', 94, 356, 'remote'),
    prop('bukuCatatanHutang', 'Buku Catatan Bon', 'Dekorasi & Teks', 'MID', 118, 358, 'buku-terbuka'),
    prop('stoplesPermen', 'Stoples Permen Warna', 'Barang Harian', 'MID', 142, 344, 'toples'),
    prop('tvKecil', 'TV Kecil Kasir', 'Elektronik & Alat', 'MID', 34, 224, 'tv'),
    prop('radio', 'Radio Kasir', 'Elektronik & Alat', 'MID', 74, 356, 'radio'),
    prop('rakTelur', 'Rak Telur Puyuh & Ayam', 'Barang Harian', 'MID', 202, 384, 'rak-telur'),
    prop('papanTulis', 'Papan Informasi Toko', 'Dekorasi & Teks', 'MID', 256, 366, 'papan-tulis', { teksKey: 'papanTulis' }),
    prop('galon', 'Galon Air Isi Ulang', 'Barang Harian', 'NEAR', 24, 466, 'galon'),
    prop('karungBeras', 'Karung Beras 25kg', 'Barang Harian', 'NEAR', 152, 464, 'karung', { ukuran: 'sedang' }),
    prop('tumpukanKardus', 'Tumpukan Kardus Stok', 'Barang Harian', 'NEAR', 298, 466, 'kardus'),
    prop('kotakKemasan', 'Kotak Kemasan Teh', 'Barang Harian', 'NEAR', 184, 474, 'kotak-kemasan'),
    prop('bangkuPanjang', 'Bangku Panjang Pelanggan', 'Furnitur', 'NEAR', 238, 478, 'bangku-panjang', { ukuran: 'sedang', tempatTokoh: { id: 'bangkuPelanggan', nama: 'Duduk di Bangku Pelanggan', x: 70, y: 69, hadap: 'kiri' } }),
    prop('kursiPlastik', 'Kursi Plastik Kasir', 'Furnitur', 'NEAR', 68, 468, 'kursi-plastik'),
    prop('keranjangBelanja', 'Keranjang Belanja Merah', 'Barang Harian', 'NEAR', 112, 502, 'keranjang'),
    prop('sepedaAngin', 'Sepeda Angin Pengantar', 'Elektronik & Alat', 'NEAR', 324, 496, 'sepeda', { ukuran: 'sedang' }),
    prop('tanggaLipat', 'Tangga Lipat Ambil Stok', 'Barang Harian', 'MID', 342, 356, 'tangga'),
    prop('tikar', 'Tikar Kecil Penjaga', 'Furnitur', 'NEAR', 88, 526, 'tikar'),
    prop('ember', 'Ember Lap Toko', 'Barang Harian', 'NEAR', 32, 536, 'ember'),
    prop('gayung', 'Gayung Plastik', 'Barang Harian', 'NEAR', 44, 532, 'gayung'),
    prop('pel', 'Alat Pel Lantai', 'Barang Harian', 'FOREGROUND', 346, 512, 'pel')
  ]
};
