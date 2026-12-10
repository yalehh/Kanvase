// Spesifikasi Preset Latar: pendopo-desa
import { prop } from './konstanta.js';

// BARU 8: Pendopo Desa
export const PRESET_PENDOPO_DESA = {
  id: 'pendopo-desa',
  nama: 'Pendopo Desa',
  ikon: '🏛️',
  grup: 'Budaya dan Kreatif',
  judulProyek: 'Pagelaran Hangat di Pendopo Desa',
  deskripsi: 'Pendopo kayu joglo terbuka dengan seperangkat gamelan, umbul-umbul, gunungan, dan tumpeng.',
  tipeRuang: 'semi-luar',
  varianWaktu: {
    pagi: { id: 'pagi', nama: 'Pagi', ikon: '🌅', dinding: '#F5E6CA', lantai: '#D4A373', sekunder: '#7F4F24', aksen: '#F6C85F', langitAtas: '#7DD3FC', langitBawah: '#FEF3C7', lampuNyala: false, hujan: false, gelap: 0.04 },
    siang: { id: 'siang', nama: 'Siang', ikon: '☀️', dinding: '#FFF8EC', lantai: '#DDA15E', sekunder: '#8D5B4C', aksen: '#E4572E', langitAtas: '#38BDF8', langitBawah: '#BAE6FD', lampuNyala: false, hujan: false, gelap: 0 },
    sore: { id: 'sore', nama: 'Sore', ikon: '🌇', dinding: '#F2CC8F', lantai: '#B57C52', sekunder: '#6D4C3D', aksen: '#F4A261', langitAtas: '#EA5837', langitBawah: '#FDBA74', lampuNyala: true, hujan: false, gelap: 0.14 },
    malam: { id: 'malam', nama: 'Malam', ikon: '🌙', dinding: '#3D2C2E', lantai: '#5C4033', sekunder: '#2B1E1A', aksen: '#FDE047', langitAtas: '#0F172A', langitBawah: '#1E293B', lampuNyala: true, hujan: false, gelap: 0.28 },
    hujan: { id: 'hujan', nama: 'Hujan', ikon: '🌧️', dinding: '#CBD5E1', lantai: '#8B6F4E', sekunder: '#5C4033', aksen: '#F6C85F', langitAtas: '#475569', langitBawah: '#94A3B8', lampuNyala: true, hujan: true, gelap: 0.2 }
  },
  varianDefault: 'sore',
  bidangWarna: [
    { key: 'warnaDinding', label: 'Dinding' },
    { key: 'warnaLantai', label: 'Lantai' },
    { key: 'warnaSekunder', label: 'Tiang' },
    { key: 'warnaAksen', label: 'Aksen' }
  ],
  polaPilihan: [
    { id: 'kayu-jati', nama: 'Kayu Jati' },
    { id: 'ubin-tegel', nama: 'Ubin Tegel Klasik' },
    { id: 'batik', nama: 'Motif Batik' },
    { id: 'anyaman', nama: 'Anyaman Bambu' },
    { id: 'bambu', nama: 'Bilah Bambu' }
  ],
  polaDefault: 'ubin-tegel',
  slotTokoh: {
    tengah: { id: 'tengah', nama: 'Di Tengah Pendopo', x: 50, y: 65, hadap: 'kanan' },
    tangga: { id: 'tangga', nama: 'Di Tangga Pendopo', x: 50, y: 74, hadap: 'kanan' },
    depanGamelan: { id: 'depanGamelan', nama: 'Di Depan Gamelan', x: 28, y: 66, hadap: 'kanan' },
    sudutKiri: { id: 'sudutKiri', nama: 'Di Sudut Kiri', x: 20, y: 64, hadap: 'kanan' },
    sudutKanan: { id: 'sudutKanan', nama: 'Di Sudut Kanan', x: 78, y: 64, hadap: 'kiri' }
  },
  slotDefault: 'tengah',
  bidangTeks: [
    { key: 'spandukAcara', label: 'Judul Acara di Spanduk', default: 'PENTAS BUDAYA DESA', max: 22 },
    { key: 'papanDesa', label: 'Nama Balai / Pendopo', default: 'PENDOPO SUKAMAJU', max: 20 }
  ],
  properti: [
    prop('atapJoglo', 'Atap Joglo & Ukiran', 'Struktur & Dinding', 'FAR', 180, 62, 'atap-joglo', { ukuran: 'besar' }),
    prop('gentengTanahLiat', 'Deretan Genteng Tanah Liat', 'Struktur & Dinding', 'FAR', 180, 26, 'genteng', { ukuran: 'besar' }),
    prop('pohonBeringin', 'Pohon Beringin Latar', 'Alam & Hewan', 'FAR', 38, 178, 'pohon', { ukuran: 'besar' }),
    prop('burung', 'Burung Terbang di Langit', 'Alam & Hewan', 'FAR', 284, 86, 'burung', { animasi: 'melayang' }),
    prop('tiangKayu', 'Tiang Kayu Saka Guru', 'Struktur & Dinding', 'MID', 68, 246, 'tiang-kayu', { ukuran: 'besar' }),
    prop('spandukAcara', 'Spanduk Acara Desa', 'Dekorasi & Teks', 'FAR', 180, 96, 'spanduk', { ukuran: 'besar', teksKey: 'spandukAcara' }),
    prop('papanDesa', 'Papan Nama Pendopo', 'Dekorasi & Teks', 'FAR', 180, 144, 'papan-menu', { teksKey: 'papanDesa' }),
    prop('lampuGantung', 'Lampu Gantung Kencana', 'Pencahayaan', 'FAR', 180, 118, 'lampu-gantung', { animasi: 'lampu' }),
    prop('umbulUmbul', 'Umbul-Umbul Warna', 'Dekorasi & Teks', 'FAR', 26, 224, 'umbul-umbul', { animasi: 'tirai' }),
    prop('bendera', 'Bendera Merah Putih', 'Dekorasi & Teks', 'FAR', 332, 186, 'bendera'),
    prop('kainBatikGantung', 'Kain Batik Gantung', 'Dekorasi & Teks', 'FAR', 124, 174, 'tirai', { animasi: 'tirai' }),
    prop('gunungan', 'Gunungan Wayang Tengah', 'Dekorasi & Teks', 'MID', 180, 254, 'gunungan', { ukuran: 'sedang' }),
    prop('wayangKayu', 'Wayang Kayu Pajangan', 'Dekorasi & Teks', 'MID', 132, 266, 'wayang'),
    prop('kerisPajangan', 'Keris Pajangan Dinding', 'Dekorasi & Teks', 'FAR', 228, 224, 'keris'),
    prop('topeng', 'Topeng Tradisional', 'Dekorasi & Teks', 'FAR', 262, 224, 'topeng'),
    prop('lukisan', 'Lukisan Pemandangan Desa', 'Dekorasi & Teks', 'FAR', 92, 224, 'lukisan'),
    prop('patung', 'Patung Penjaga Pendopo', 'Dekorasi & Teks', 'MID', 316, 336, 'patung'),
    prop('tirai', 'Tirai Panggung Samping', 'Struktur & Dinding', 'MID', 324, 246, 'tirai', { animasi: 'tirai' }),
    prop('gamelan', 'Rancak Gamelan Utama', 'Elektronik & Alat', 'MID', 78, 376, 'gamelan', { ukuran: 'besar', tempatTokoh: { id: 'depanGamelan', nama: 'Di Depan Gamelan', x: 28, y: 66, hadap: 'kanan' } }),
    prop('gong', 'Gong Besar Gantung', 'Elektronik & Alat', 'MID', 38, 336, 'gong', { ukuran: 'sedang' }),
    prop('kendang', 'Kendang Jawa', 'Elektronik & Alat', 'MID', 128, 396, 'kendang'),
    prop('saron', 'Saron Bilah Perunggu', 'Elektronik & Alat', 'MID', 68, 412, 'saron'),
    prop('bonang', 'Bonang Pencon', 'Elektronik & Alat', 'MID', 102, 414, 'bonang'),
    prop('payungOrnamen', 'Payung Agung Ornamen', 'Dekorasi & Teks', 'MID', 298, 286, 'payung-terbuka'),
    prop('lampuMinyak', 'Lampu Minyak Hangat', 'Pencahayaan', 'MID', 224, 344, 'lampu-minyak', { animasi: 'api' }),
    prop('lampuObor', 'Obor Bambu Halaman', 'Pencahayaan', 'NEAR', 34, 466, 'lampu-obor', { animasi: 'api' }),
    prop('tikarBesar', 'Tikar Besar Pendopo', 'Furnitur', 'NEAR', 180, 502, 'tikar', { ukuran: 'besar' }),
    prop('karpetMerah', 'Karpet Merah Upacara', 'Furnitur', 'NEAR', 180, 526, 'karpet', { ukuran: 'besar' }),
    prop('mejaPanjang', 'Meja Panjang Jamuan', 'Furnitur', 'MID', 248, 394, 'meja-panjang', { ukuran: 'sedang' }),
    prop('bangkuPanjang', 'Bangku Panjang Warga', 'Furnitur', 'NEAR', 268, 444, 'bangku-panjang', { ukuran: 'sedang', tempatTokoh: { id: 'sudutKanan', nama: 'Di Sudut Kanan', x: 78, y: 64, hadap: 'kiri' } }),
    prop('bantalDuduk', 'Bantal Duduk Lesehan', 'Furnitur', 'NEAR', 148, 496, 'bantal'),
    prop('tumpeng', 'Nasi Tumpeng Kuning', 'Barang Harian', 'MID', 248, 366, 'tumpeng'),
    prop('nampan', 'Nampan Jajanan Pasar', 'Barang Harian', 'MID', 278, 376, 'nampan'),
    prop('teko', 'Teko Kuningan', 'Barang Harian', 'MID', 216, 376, 'teko'),
    prop('gelas', 'Gelas Air Putih', 'Barang Harian', 'MID', 228, 382, 'gelas-kopi'),
    prop('kipas', 'Kipas Tangan Bambu', 'Barang Harian', 'NEAR', 164, 512, 'tampah'),
    prop('dupa', 'Dupa Harum & Asap', 'Barang Harian', 'NEAR', 202, 474, 'dupa', { animasi: 'uap' }),
    prop('sesajen', 'Bunga & Wadah Sesajen', 'Barang Harian', 'NEAR', 184, 476, 'piring'),
    prop('bungaMelati', 'Untaian Bunga Melati', 'Alam & Hewan', 'MID', 180, 186, 'gantungan'),
    prop('potBesar', 'Pot Tanaman Pendopo', 'Alam & Hewan', 'FOREGROUND', 322, 548, 'pot-tanaman')
  ]
};
