// Spesifikasi Preset Latar: rooftop-kafe-senja
import { prop } from './konstanta.js';

// BARU 9: Rooftop Kafe Senja
export const PRESET_ROOFTOP_KAFE_SENJA = {
  id: 'rooftop-kafe-senja',
  nama: 'Rooftop Kafe Senja',
  ikon: '🌇',
  grup: 'Luar Ruangan',
  judulProyek: 'Cerita Senja di Rooftop Kafe',
  deskripsi: 'Kafe di atap gedung terbuka dengan lampu string, payung tenda, layar proyektor, dan langit senja.',
  tipeRuang: 'luar',
  varianWaktu: {
    sore: { id: 'sore', nama: 'Sore', ikon: '🌇', dinding: '#EA5837', lantai: '#B5835A', sekunder: '#334155', aksen: '#FDE047', langitAtas: '#9D174D', langitBawah: '#FB923C', lampuNyala: true, hujan: false, gelap: 0.08 },
    pagi: { id: 'pagi', nama: 'Pagi', ikon: '🌅', dinding: '#7DD3FC', lantai: '#D4A373', sekunder: '#475569', aksen: '#F6C85F', langitAtas: '#38BDF8', langitBawah: '#FEF3C7', lampuNyala: false, hujan: false, gelap: 0.02 },
    siang: { id: 'siang', nama: 'Siang', ikon: '☀️', dinding: '#38BDF8', lantai: '#DDA15E', sekunder: '#64748B', aksen: '#E4572E', langitAtas: '#0284C7', langitBawah: '#BAE6FD', lampuNyala: false, hujan: false, gelap: 0 },
    malam: { id: 'malam', nama: 'Malam', ikon: '🌙', dinding: '#0F172A', lantai: '#475569', sekunder: '#1E293B', aksen: '#FACC15', langitAtas: '#0B1638', langitBawah: '#2A1859', lampuNyala: true, hujan: false, gelap: 0.28 },
    hujan: { id: 'hujan', nama: 'Hujan', ikon: '🌧️', dinding: '#475569', lantai: '#64748B', sekunder: '#334155', aksen: '#F6C85F', langitAtas: '#334155', langitBawah: '#64748B', lampuNyala: true, hujan: true, gelap: 0.22 }
  },
  varianDefault: 'sore',
  bidangWarna: [
    { key: 'warnaDinding', label: 'Langit/Atas' },
    { key: 'warnaLantai', label: 'Lantai' },
    { key: 'warnaSekunder', label: 'Pagar' },
    { key: 'warnaAksen', label: 'Aksen' }
  ],
  polaPilihan: [
    { id: 'kayu-dek', nama: 'Kayu Dek' },
    { id: 'beton', nama: 'Beton Halus' },
    { id: 'ubin-teracotta', nama: 'Ubin Teracotta' },
    { id: 'rumput-sintetis', nama: 'Rumput Sintetis' },
    { id: 'kerikil', nama: 'Lantai Kerikil' }
  ],
  polaDefault: 'kayu-dek',
  slotTokoh: {
    meja: { id: 'meja', nama: 'Di Meja Rooftop', x: 30, y: 66, hadap: 'kanan' },
    pagar: { id: 'pagar', nama: 'Di Tepi Pagar Pemandangan', x: 54, y: 63, hadap: 'kanan' },
    sofa: { id: 'sofa', nama: 'Di Sofa / Bean Bag', x: 76, y: 67, hadap: 'kiri' },
    tangga: { id: 'tangga', nama: 'Di Tangga Besi', x: 16, y: 64, hadap: 'kanan' },
    tengah: { id: 'tengah', nama: 'Di Tengah Dek', x: 50, y: 68, hadap: 'kanan' }
  },
  slotDefault: 'tengah',
  bidangTeks: [
    { key: 'spandukKafe', label: 'Nama Kafe Rooftop', default: 'SENJA ATAP KAFE', max: 22 },
    { key: 'menuPapan', label: 'Menu Papan Rooftop', default: 'ES KOPI SENJA · 18K', max: 22 }
  ],
  properti: [
    prop('matahariTerbenam', 'Matahari Terbenam Bulat', 'Alam & Hewan', 'FAR', 284, 152, 'matahari'),
    prop('bintang', 'Bintang Senja & Malam', 'Alam & Hewan', 'FAR', 112, 64, 'bintang'),
    prop('awan', 'Awan Senja Mengambang', 'Alam & Hewan', 'FAR', 92, 102, 'awan', { animasi: 'melayang' }),
    prop('balon', 'Balon Udara Kejauhan', 'Dekorasi & Teks', 'FAR', 214, 92, 'balon', { animasi: 'melayang' }),
    prop('bangunanLatarKota', 'Siluet Gedung Kota', 'Struktur & Dinding', 'FAR', 180, 232, 'gedung-latar', { ukuran: 'besar' }),
    prop('tandonAir', 'Tandon Air Atap', 'Struktur & Dinding', 'FAR', 38, 224, 'tandon'),
    prop('antena', 'Antena Atap Gedung', 'Elektronik & Alat', 'FAR', 56, 174, 'antena'),
    prop('burungDara', 'Burung Dara Terbang', 'Alam & Hewan', 'FAR', 194, 132, 'burung', { animasi: 'melayang' }),
    prop('kabelLampu', 'Kabel Lampu String', 'Pencahayaan', 'FAR', 180, 72, 'kabel-lampu'),
    prop('lampuString', 'Deretan Lampu String', 'Pencahayaan', 'FAR', 180, 82, 'lampu-string', { animasi: 'lampu' }),
    prop('bendera', 'Bendera Segitiga Hias', 'Dekorasi & Teks', 'FAR', 180, 118, 'umbul-umbul', { animasi: 'tirai' }),
    prop('pagarBesi', 'Pagar Besi Pembatas', 'Struktur & Dinding', 'MID', 180, 314, 'pagar-besi', { ukuran: 'besar', tempatTokoh: { id: 'pagar', nama: 'Di Tepi Pagar Pemandangan', x: 54, y: 63, hadap: 'kanan' } }),
    prop('tanggaBesi', 'Tangga Besi Atap', 'Struktur & Dinding', 'MID', 26, 336, 'tangga', { tempatTokoh: { id: 'tangga', nama: 'Di Tangga Besi', x: 16, y: 64, hadap: 'kanan' } }),
    prop('jemuran', 'Tali & Kain Bendera Samping', 'Barang Harian', 'MID', 42, 266, 'jemuran'),
    prop('spandukKafe', 'Spanduk Rooftop Kafe', 'Dekorasi & Teks', 'MID', 180, 236, 'spanduk', { ukuran: 'sedang', teksKey: 'spandukKafe' }),
    prop('layarPutih', 'Layar Putih Nonton Bareng', 'Elektronik & Alat', 'MID', 268, 244, 'layar-proyektor', { ukuran: 'sedang' }),
    prop('proyektor', 'Proyektor Mini di Meja', 'Elektronik & Alat', 'MID', 224, 386, 'proyektor'),
    prop('payungTenda', 'Payung Tenda Besar', 'Furnitur', 'MID', 92, 294, 'payung-tenda', { ukuran: 'besar' }),
    prop('tanamanRambat', 'Tanaman Rambat Pagar', 'Alam & Hewan', 'MID', 124, 306, 'tanaman-rambat'),
    prop('menuPapan', 'Papan Menu Berdiri', 'Dekorasi & Teks', 'MID', 148, 356, 'papan-menu', { teksKey: 'menuPapan' }),
    prop('mesinKopiMini', 'Mesin Kopi Portabel', 'Elektronik & Alat', 'MID', 194, 366, 'mesin-kopi'),
    prop('mejaKayu', 'Meja Bar Kayu', 'Furnitur', 'MID', 194, 396, 'meja-kayu', { ukuran: 'sedang' }),
    prop('speaker', 'Speaker Bluetooth Kafe', 'Elektronik & Alat', 'MID', 214, 376, 'speaker'),
    prop('mejaBulat', 'Meja Bulat Pelanggan', 'Furnitur', 'NEAR', 98, 444, 'meja-bundar', { tempatTokoh: { id: 'meja', nama: 'Di Meja Rooftop', x: 30, y: 66, hadap: 'kanan' } }),
    prop('kursiBesi', 'Kursi Besi Lipat', 'Furnitur', 'NEAR', 68, 456, 'kursi-besi'),
    prop('kursiSantai', 'Kursi Santai Kayu', 'Furnitur', 'NEAR', 132, 456, 'kursi-rotan'),
    prop('sofaLuar', 'Sofa Luar Nyaman', 'Furnitur', 'NEAR', 284, 444, 'sofa', { ukuran: 'sedang', tempatTokoh: { id: 'sofa', nama: 'Di Sofa / Bean Bag', x: 76, y: 67, hadap: 'kiri' } }),
    prop('beanBag', 'Bean Bag Warna', 'Furnitur', 'NEAR', 228, 476, 'bean-bag'),
    prop('karpetLuar', 'Karpet Luar Bermotif', 'Furnitur', 'NEAR', 248, 514, 'karpet', { ukuran: 'sedang' }),
    prop('gelasKopi', 'Gelas Kopi Senja', 'Barang Harian', 'NEAR', 94, 428, 'gelas-kopi', { animasi: 'uap' }),
    prop('kue', 'Piring Kue Croissant', 'Barang Harian', 'NEAR', 108, 432, 'piring'),
    prop('laptop', 'Laptop Pekerja Kreatif', 'Elektronik & Alat', 'NEAR', 82, 428, 'laptop'),
    prop('buku', 'Buku Catatan Senja', 'Dekorasi & Teks', 'NEAR', 112, 436, 'buku-terbuka'),
    prop('selimut', 'Selimut Hangat di Sofa', 'Barang Harian', 'NEAR', 298, 444, 'tirai'),
    prop('bantal', 'Bantal Kursi Luar', 'Furnitur', 'NEAR', 268, 438, 'bantal'),
    prop('gitarAkustik', 'Gitar Akustik Rooftop', 'Elektronik & Alat', 'NEAR', 324, 446, 'gitar'),
    prop('lampuLentera', 'Lampu Lentera Lantai', 'Pencahayaan', 'NEAR', 162, 496, 'lampu-lentera', { animasi: 'lampu' }),
    prop('anglo', 'Anglo Penghangat Kecil', 'Pencahayaan', 'NEAR', 184, 514, 'tungku', { animasi: 'api' }),
    prop('kucing', 'Kucing Rooftop', 'Alam & Hewan', 'NEAR', 256, 526, 'kucing'),
    prop('potTanamanBesar', 'Pot Tanaman Besar Sudut', 'Alam & Hewan', 'FOREGROUND', 34, 548, 'pot-tanaman', { ukuran: 'sedang' })
  ]
};
