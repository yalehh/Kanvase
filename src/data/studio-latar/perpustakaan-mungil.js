// Spesifikasi Preset Latar: perpustakaan-mungil
import { prop } from './konstanta.js';

// BARU 6: Perpustakaan Mungil
export const PRESET_PERPUSTAKAAN_MUNGIL = {
  id: 'perpustakaan-mungil',
  nama: 'Perpustakaan Mungil',
  ikon: '📚',
  grup: 'Budaya dan Kreatif',
  judulProyek: 'Menjelajah Ilmu di Perpustakaan Mungil',
  deskripsi: 'Perpustakaan kayu yang tenang dengan rak buku tinggi, tangga geser, globe, dan sudut baca nyaman.',
  tipeRuang: 'dalam',
  varianWaktu: {
    pagi: { id: 'pagi', nama: 'Pagi', ikon: '🌅', dinding: '#F5EFE6', lantai: '#8D5B4C', sekunder: '#5C3A21', aksen: '#F6C85F', langitAtas: '#7DD3FC', langitBawah: '#FEF3C7', lampuNyala: false, hujan: false, gelap: 0.03 },
    siang: { id: 'siang', nama: 'Siang', ikon: '☀️', dinding: '#FBF7F0', lantai: '#9C6644', sekunder: '#6D4C3D', aksen: '#2A9D8F', langitAtas: '#38BDF8', langitBawah: '#BAE6FD', lampuNyala: false, hujan: false, gelap: 0 },
    sore: { id: 'sore', nama: 'Sore', ikon: '🌇', dinding: '#EBD5B3', lantai: '#7F4F24', sekunder: '#4A2E1B', aksen: '#F4A261', langitAtas: '#EA5837', langitBawah: '#FDBA74', lampuNyala: true, hujan: false, gelap: 0.14 },
    malam: { id: 'malam', nama: 'Malam', ikon: '🌙', dinding: '#28362B', lantai: '#4A3022', sekunder: '#2E1E14', aksen: '#FDE047', langitAtas: '#0F172A', langitBawah: '#1E293B', lampuNyala: true, hujan: false, gelap: 0.28 },
    hujan: { id: 'hujan', nama: 'Hujan', ikon: '🌧️', dinding: '#BAC5BC', lantai: '#6B4F3B', sekunder: '#433022', aksen: '#F6C85F', langitAtas: '#475569', langitBawah: '#94A3B8', lampuNyala: true, hujan: true, gelap: 0.2 }
  },
  varianDefault: 'pagi',
  bidangWarna: [
    { key: 'warnaDinding', label: 'Dinding' },
    { key: 'warnaLantai', label: 'Lantai' },
    { key: 'warnaSekunder', label: 'Rak' },
    { key: 'warnaAksen', label: 'Aksen' }
  ],
  polaPilihan: [
    { id: 'kayu-gelap', nama: 'Kayu Gelap' },
    { id: 'karpet-motif', nama: 'Karpet Motif' },
    { id: 'wallpaper-garis', nama: 'Wallpaper Garis' },
    { id: 'ubin-catur', nama: 'Ubin Catur' },
    { id: 'cat-hijau-tua', nama: 'Cat Hijau Tua' }
  ],
  polaDefault: 'cat-hijau-tua',
  slotTokoh: {
    mejaBaca: { id: 'mejaBaca', nama: 'Di Meja Baca', x: 52, y: 65, hadap: 'kanan' },
    antaraRak: { id: 'antaraRak', nama: 'Di Antara Rak Buku', x: 30, y: 64, hadap: 'kanan' },
    tangga: { id: 'tangga', nama: 'Di Dekat Tangga Geser', x: 22, y: 60, hadap: 'kanan' },
    sofaBaca: { id: 'sofaBaca', nama: 'Di Sofa Baca', x: 76, y: 66, hadap: 'kiri' },
    dekatJendela: { id: 'dekatJendela', nama: 'Di Dekat Jendela Besar', x: 46, y: 63, hadap: 'kanan' }
  },
  slotDefault: 'mejaBaca',
  bidangTeks: [
    { key: 'papanPengumuman', label: 'Tulisan Papan Pengumuman', default: 'HARAP TENANG · BACA YUK', max: 24 },
    { key: 'posterMembaca', label: 'Poster Motivasi Baca', default: 'BUKU JENDELA DUNIA', max: 22 }
  ],
  properti: [
    prop('jendelaBesar', 'Jendela Besar Perpustakaan', 'Struktur & Dinding', 'FAR', 180, 126, 'jendela', { ukuran: 'besar' }),
    prop('tiraiTebal', 'Tirai Tebal Samping', 'Struktur & Dinding', 'FAR', 124, 118, 'tirai', { animasi: 'tirai' }),
    prop('jamDinding', 'Jam Dinding Klasik', 'Dekorasi & Teks', 'FAR', 180, 56, 'jam-dinding', { animasi: 'detak' }),
    prop('petaDinding', 'Peta Dunia Dinding', 'Dekorasi & Teks', 'FAR', 284, 112, 'peta', { ukuran: 'sedang' }),
    prop('papanPengumuman', 'Papan Pengumuman Baca', 'Dekorasi & Teks', 'FAR', 68, 108, 'papan-pengumuman', { teksKey: 'papanPengumuman' }),
    prop('posterMembaca', 'Poster Gemar Membaca', 'Dekorasi & Teks', 'FAR', 286, 178, 'poster', { teksKey: 'posterMembaca' }),
    prop('lampuGantung', 'Lampu Gantung Hijau', 'Pencahayaan', 'FAR', 180, 28, 'lampu-gantung', { animasi: 'lampu' }),
    prop('rakBukuTinggi', 'Rak Buku Tinggi Kiri', 'Furnitur', 'MID', 54, 286, 'rak-tinggi', { ukuran: 'besar' }),
    prop('rakBukuPendek', 'Rak Buku Pendek Kanan', 'Furnitur', 'MID', 298, 326, 'rak-buku', { ukuran: 'sedang' }),
    prop('tanggaGeser', 'Tangga Geser Kayu', 'Furnitur', 'MID', 88, 294, 'tangga', { ukuran: 'sedang', tempatTokoh: { id: 'tangga', nama: 'Di Dekat Tangga Geser', x: 22, y: 60, hadap: 'kanan' } }),
    prop('kartuKatalog', 'Laci Kartu Katalog', 'Furnitur', 'MID', 248, 336, 'lemari-laci'),
    prop('lemariLaci', 'Lemari Laci Arsip', 'Furnitur', 'MID', 318, 368, 'lemari-laci'),
    prop('rakMajalah', 'Rak Majalah & Jurnal', 'Furnitur', 'MID', 112, 364, 'rak-barang'),
    prop('mejaResepsi', 'Meja Resepsi Pustakawan', 'Furnitur', 'MID', 64, 414, 'meja-kayu', { ukuran: 'sedang' }),
    prop('belMeja', 'Bel Meja Resepsi', 'Barang Harian', 'MID', 42, 394, 'bel'),
    prop('stempel', 'Stempel & Bantalan', 'Barang Harian', 'MID', 68, 396, 'kotak-kemasan'),
    prop('lonceng', 'Lonceng Kecil Sudut', 'Barang Harian', 'MID', 28, 186, 'lonceng'),
    prop('mesinTik', 'Mesin Tik Klasik', 'Elektronik & Alat', 'MID', 86, 392, 'mesin-tik'),
    prop('mejaBaca', 'Meja Baca Utama', 'Furnitur', 'MID', 182, 418, 'meja-kayu', { ukuran: 'besar' }),
    prop('kursiKayu', 'Kursi Kayu Baca', 'Furnitur', 'NEAR', 148, 456, 'kursi-kayu', { tempatTokoh: { id: 'mejaBaca', nama: 'Di Meja Baca', x: 52, y: 65, hadap: 'kanan' } }),
    prop('sofaBaca', 'Sofa Baca Nyaman', 'Furnitur', 'NEAR', 284, 456, 'sofa', { ukuran: 'sedang', tempatTokoh: { id: 'sofaBaca', nama: 'Di Sofa Baca', x: 76, y: 66, hadap: 'kiri' } }),
    prop('lampuBaca', 'Lampu Baca Meja', 'Pencahayaan', 'MID', 162, 386, 'lampu-meja', { animasi: 'lampu' }),
    prop('tumpukanBuku', 'Tumpukan Buku Tebal', 'Dekorasi & Teks', 'MID', 202, 394, 'buku-tumpuk'),
    prop('bukuTerbuka', 'Buku Terbuka di Meja', 'Dekorasi & Teks', 'MID', 180, 400, 'buku-terbuka'),
    prop('globe', 'Globe Dunia Kayu', 'Dekorasi & Teks', 'MID', 246, 294, 'globe'),
    prop('patungKecil', 'Patung Burung Hantu', 'Dekorasi & Teks', 'MID', 292, 276, 'patung'),
    prop('vasBunga', 'Vas Bunga Meja', 'Dekorasi & Teks', 'MID', 218, 392, 'vas'),
    prop('cangkirTeh', 'Cangkir Teh Hangat', 'Barang Harian', 'MID', 152, 404, 'gelas-kopi', { animasi: 'uap' }),
    prop('teko', 'Teko Porselen', 'Barang Harian', 'MID', 138, 400, 'teko'),
    prop('kacamata', 'Kacamata Baca di Buku', 'Barang Harian', 'MID', 176, 404, 'kacamata'),
    prop('karpet', 'Karpet Hangat Tengah', 'Furnitur', 'NEAR', 180, 526, 'karpet', { ukuran: 'besar' }),
    prop('bantal', 'Bantal Sofa Baca', 'Furnitur', 'NEAR', 274, 444, 'bantal'),
    prop('tanaman', 'Pot Tanaman Sudut', 'Alam & Hewan', 'NEAR', 38, 496, 'pot-tanaman'),
    prop('kaktusKecil', 'Kaktus Meja Baca', 'Alam & Hewan', 'MID', 224, 396, 'kaktus'),
    prop('kucingPerpustakaan', 'Kucing Penjaga Perpustakaan', 'Alam & Hewan', 'NEAR', 224, 514, 'kucing'),
    prop('tas', 'Tas Kain Buku', 'Barang Harian', 'NEAR', 124, 502, 'tas'),
    prop('topi', 'Topi di Sandaran', 'Barang Harian', 'NEAR', 298, 442, 'topi'),
    prop('payung', 'Payung di Keranjang', 'Barang Harian', 'NEAR', 332, 488, 'payung-tutup'),
    prop('tempatSampah', 'Tempat Sampah Kayu', 'Barang Harian', 'NEAR', 102, 516, 'ember'),
    prop('pembatasBuku', 'Kotak Pembatas Buku', 'Barang Harian', 'FOREGROUND', 252, 558, 'kotak-kemasan')
  ]
};
