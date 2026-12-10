// Spesifikasi Preset Latar: dapur-nenek
import { prop } from './konstanta.js';

// BARU 2: Dapur Rumah Nenek
export const PRESET_DAPUR_NENEK = {
  id: 'dapur-nenek',
  nama: 'Dapur Rumah Nenek',
  ikon: '🍲',
  grup: 'Rumah',
  judulProyek: 'Masak Hangat di Dapur Rumah Nenek',
  deskripsi: 'Dapur tradisional bernuansa hangat dengan tungku, cobek, lemari kayu, dan aroma masakan rumah.',
  tipeRuang: 'dalam',
  varianWaktu: {
    pagi: { id: 'pagi', nama: 'Pagi', ikon: '🌅', dinding: '#E6F4EA', lantai: '#D4A373', sekunder: '#8D5B4C', aksen: '#F6C85F', langitAtas: '#7DD3FC', langitBawah: '#FEF3C7', lampuNyala: false, hujan: false, gelap: 0.04 },
    siang: { id: 'siang', nama: 'Siang', ikon: '☀️', dinding: '#F0F9F1', lantai: '#DDA15E', sekunder: '#9C6644', aksen: '#E4572E', langitAtas: '#38BDF8', langitBawah: '#E0F2FE', lampuNyala: false, hujan: false, gelap: 0 },
    sore: { id: 'sore', nama: 'Sore', ikon: '🌇', dinding: '#F5E6CA', lantai: '#BC6C25', sekunder: '#6D4C3D', aksen: '#F4A261', langitAtas: '#EA5837', langitBawah: '#FDBA74', lampuNyala: true, hujan: false, gelap: 0.14 },
    malam: { id: 'malam', nama: 'Malam', ikon: '🌙', dinding: '#3E4E42', lantai: '#5C4033', sekunder: '#3B281E', aksen: '#FDE047', langitAtas: '#0F172A', langitBawah: '#1E293B', lampuNyala: true, hujan: false, gelap: 0.28 },
    hujan: { id: 'hujan', nama: 'Hujan', ikon: '🌧️', dinding: '#C8DDD0', lantai: '#8B6F4E', sekunder: '#5C4033', aksen: '#F6C85F', langitAtas: '#475569', langitBawah: '#94A3B8', lampuNyala: true, hujan: true, gelap: 0.2 }
  },
  varianDefault: 'pagi',
  bidangWarna: [
    { key: 'warnaDinding', label: 'Dinding' },
    { key: 'warnaLantai', label: 'Lantai' },
    { key: 'warnaSekunder', label: 'Lemari' },
    { key: 'warnaAksen', label: 'Aksen' }
  ],
  polaPilihan: [
    { id: 'keramik-bunga', nama: 'Keramik Bunga' },
    { id: 'tegel-kuno', nama: 'Tegel Kuno' },
    { id: 'kayu', nama: 'Papan Kayu' },
    { id: 'wallpaper-bunga', nama: 'Wallpaper Bunga' },
    { id: 'cat-hijau', nama: 'Cat Hijau Muda' }
  ],
  polaDefault: 'cat-hijau',
  slotTokoh: {
    depanKompor: { id: 'depanKompor', nama: 'Di Depan Kompor', x: 26, y: 65, hadap: 'kiri' },
    mejaMakan: { id: 'mejaMakan', nama: 'Di Meja Makan', x: 52, y: 65, hadap: 'kanan' },
    kursiBambu: { id: 'kursiBambu', nama: 'Di Kursi / Dipan Bambu', x: 76, y: 66, hadap: 'kiri' },
    dekatJendela: { id: 'dekatJendela', nama: 'Dekat Jendela Kayu', x: 38, y: 64, hadap: 'kanan' },
    lantaiTikar: { id: 'lantaiTikar', nama: 'Di Lantai Tikar', x: 54, y: 73, hadap: 'kanan' }
  },
  slotDefault: 'mejaMakan',
  bidangTeks: [
    { key: 'kalenderTeks', label: 'Tulisan di Kalender', default: 'PASAR LEGI · JUMAT', max: 22 },
    { key: 'resepJudul', label: 'Judul Resep di Kertas', default: 'RESEP SAYUR LODEH', max: 22 },
    { key: 'resepBaris', label: 'Catatan Resep Nenek', tipe: 'textarea', default: ['1. Bawang & kemiri', '2. Santan hangat', '3. Masak api kecil'] }
  ],
  properti: [
    prop('jendelaKayu', 'Jendela Kayu Terbuka', 'Struktur & Dinding', 'FAR', 132, 118, 'jendela', { ukuran: 'sedang' }),
    prop('tiraiJendela', 'Tirai Jendela Kotak', 'Struktur & Dinding', 'FAR', 132, 96, 'tirai', { animasi: 'tirai' }),
    prop('kalenderLama', 'Kalender Sobek Lama', 'Dekorasi & Teks', 'FAR', 228, 118, 'kalender', { teksKey: 'kalenderTeks' }),
    prop('jamDindingBunga', 'Jam Dinding Bunga', 'Dekorasi & Teks', 'FAR', 292, 92, 'jam-dinding', { animasi: 'detak' }),
    prop('fotoKeluarga', 'Foto Keluarga Lama', 'Dekorasi & Teks', 'FAR', 66, 112, 'foto-keluarga'),
    prop('lampuGantung', 'Lampu Gantung Tengah', 'Pencahayaan', 'FAR', 184, 34, 'lampu-gantung', { animasi: 'lampu' }),
    prop('bawangGantungan', 'Bawang di Gantungan', 'Barang Harian', 'FAR', 268, 174, 'gantungan'),
    prop('cabaiKering', 'Cabai Kering Tergantung', 'Alam & Hewan', 'FAR', 298, 178, 'gantungan'),
    prop('rakBumbu', 'Rak Bumbu Dinding', 'Furnitur', 'FAR', 68, 212, 'rak-barang'),
    prop('lemariKayu', 'Lemari Kayu Lauk', 'Furnitur', 'MID', 298, 304, 'lemari', { ukuran: 'besar' }),
    prop('kulkasLama', 'Kulkas Lama Membulat', 'Elektronik & Alat', 'MID', 324, 354, 'kulkas', { ukuran: 'sedang' }),
    prop('rakPiring', 'Rak Piring Aluminium', 'Furnitur', 'MID', 238, 294, 'rak-piring', { ukuran: 'sedang' }),
    prop('tungku', 'Tungku Tanah Liat', 'Elektronik & Alat', 'MID', 42, 386, 'tungku', { animasi: 'api' }),
    prop('asapTipis', 'Asap Tipis dari Tungku', 'Alam & Hewan', 'MID', 44, 318, 'uap', { animasi: 'uap' }),
    prop('tumpukanKayuBakar', 'Tumpukan Kayu Bakar', 'Barang Harian', 'NEAR', 38, 456, 'kayu-bakar'),
    prop('komporGas', 'Kompor Gas Dua Tungku', 'Elektronik & Alat', 'MID', 108, 354, 'kompor'),
    prop('wajan', 'Wajan Penggorengan', 'Barang Harian', 'MID', 94, 336, 'wajan'),
    prop('panci', 'Panci Kuah Bertutup', 'Barang Harian', 'MID', 124, 336, 'panci', { animasi: 'uap' }),
    prop('dandang', 'Dandang Kukusan', 'Barang Harian', 'MID', 44, 354, 'panci', { animasi: 'uap' }),
    prop('panciStainless', 'Panci Stainless Mengkilap', 'Barang Harian', 'MID', 228, 326, 'panci'),
    prop('magicCom', 'Magic Com Hangat', 'Elektronik & Alat', 'MID', 158, 344, 'dispenser'),
    prop('blender', 'Blender Kaca di Meja', 'Elektronik & Alat', 'MID', 184, 342, 'blender'),
    prop('mejaMakanKecil', 'Meja Makan Kayu Kecil', 'Furnitur', 'MID', 176, 408, 'meja-kayu', { ukuran: 'besar' }),
    prop('tudungSaji', 'Tudung Saji Anyaman', 'Barang Harian', 'MID', 178, 378, 'tudung-saji'),
    prop('ulekan', 'Ulekan Batu', 'Barang Harian', 'MID', 142, 392, 'ulekan'),
    prop('cobek', 'Cobek Batu Sambal', 'Barang Harian', 'MID', 144, 400, 'cobek'),
    prop('gelasKaleng', 'Gelas Kaleng Lurik', 'Barang Harian', 'MID', 206, 394, 'gelas-kopi'),
    prop('tekoEnamel', 'Teko Enamel Blirik', 'Barang Harian', 'MID', 220, 386, 'teko'),
    prop('toplesKaca', 'Toples Kaca Keripik', 'Barang Harian', 'MID', 274, 276, 'toples'),
    prop('tampah', 'Tampah Bambu Bersandar', 'Barang Harian', 'NEAR', 248, 434, 'tampah'),
    prop('kursiKayu', 'Kursi Kayu Meja Makan', 'Furnitur', 'NEAR', 122, 444, 'kursi-kayu', { tempatTokoh: { id: 'mejaMakan', nama: 'Di Meja Makan', x: 52, y: 65, hadap: 'kanan' } }),
    prop('dipanBambu', 'Dipan Bambu Santai', 'Furnitur', 'NEAR', 292, 464, 'bangku-panjang', { ukuran: 'sedang', tempatTokoh: { id: 'kursiBambu', nama: 'Di Kursi / Dipan Bambu', x: 76, y: 66, hadap: 'kiri' } }),
    prop('galon', 'Galon Air Dapur', 'Barang Harian', 'NEAR', 328, 474, 'galon'),
    prop('keranjangSayur', 'Keranjang Sayur Segar', 'Barang Harian', 'NEAR', 194, 488, 'keranjang'),
    prop('radio', 'Radio Klasik Dapur', 'Elektronik & Alat', 'MID', 276, 354, 'radio'),
    prop('tanamanLidahBuaya', 'Tanaman Lidah Buaya', 'Alam & Hewan', 'NEAR', 78, 486, 'kaktus'),
    prop('potKecil', 'Pot Daun Bawang Kecil', 'Alam & Hewan', 'MID', 102, 162, 'pot-tanaman'),
    prop('sapuLidi', 'Sapu Lidi di Sudut', 'Barang Harian', 'NEAR', 342, 432, 'sapu'),
    prop('ember', 'Ember Plastik Dapur', 'Barang Harian', 'NEAR', 72, 526, 'ember'),
    prop('kainLap', 'Kain Lap Gantung', 'Barang Harian', 'MID', 152, 232, 'tirai'),
    prop('keset', 'Keset Kain Perca', 'Barang Harian', 'FOREGROUND', 176, 566, 'keset')
  ]
};
