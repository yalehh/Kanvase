// Spesifikasi Preset Latar: studio-podcast
import { prop } from './konstanta.js';

// BARU 10: Studio Musik dan Podcast Rumahan
export const PRESET_STUDIO_PODCAST = {
  id: 'studio-podcast',
  nama: 'Studio Musik dan Podcast Rumahan',
  ikon: '🎙️',
  grup: 'Budaya dan Kreatif',
  judulProyek: 'Rekaman Seru di Studio Rumahan',
  deskripsi: 'Studio kreatif dengan busa akustik, mikrofon boom arm, neon ON AIR, gitar, dan perlengkapan rekaman.',
  tipeRuang: 'dalam',
  varianWaktu: {
    malam: { id: 'malam', nama: 'Malam', ikon: '🌙', dinding: '#1E1B4B', lantai: '#312E81', sekunder: '#4338CA', aksen: '#FF4D8D', langitAtas: '#0F172A', langitBawah: '#1E1B4B', lampuNyala: true, hujan: false, gelap: 0.24 },
    pagi: { id: 'pagi', nama: 'Pagi', ikon: '🌅', dinding: '#E2E8F0', lantai: '#94A3B8', sekunder: '#475569', aksen: '#3B82F6', langitAtas: '#7DD3FC', langitBawah: '#FEF3C7', lampuNyala: false, hujan: false, gelap: 0.04 },
    siang: { id: 'siang', nama: 'Siang', ikon: '☀️', dinding: '#F1F5F9', lantai: '#CBD5E1', sekunder: '#64748B', aksen: '#E4572E', langitAtas: '#38BDF8', langitBawah: '#BAE6FD', lampuNyala: false, hujan: false, gelap: 0 },
    sore: { id: 'sore', nama: 'Sore', ikon: '🌇', dinding: '#312E81', lantai: '#4C1D95', sekunder: '#5B21B6', aksen: '#F4A261', langitAtas: '#EA5837', langitBawah: '#FDBA74', lampuNyala: true, hujan: false, gelap: 0.14 }
  },
  varianDefault: 'malam',
  bidangWarna: [
    { key: 'warnaDinding', label: 'Dinding' },
    { key: 'warnaLantai', label: 'Lantai' },
    { key: 'warnaSekunder', label: 'Busa' },
    { key: 'warnaAksen', label: 'Aksen' }
  ],
  polaPilihan: [
    { id: 'busa-akustik', nama: 'Busa Akustik' },
    { id: 'kayu', nama: 'Panel Kayu' },
    { id: 'karpet-abu', nama: 'Karpet Abu' },
    { id: 'panel-hitam', nama: 'Panel Hitam' },
    { id: 'wallpaper-garis', nama: 'Wallpaper Garis' }
  ],
  polaDefault: 'busa-akustik',
  slotTokoh: {
    depanMic: { id: 'depanMic', nama: 'Di Depan Mikrofon', x: 48, y: 64, hadap: 'kanan' },
    kursi: { id: 'kursi', nama: 'Di Kursi Gaming Studio', x: 56, y: 63, hadap: 'kiri' },
    sofa: { id: 'sofa', nama: 'Di Sofa Tamu Podcast', x: 24, y: 66, hadap: 'kanan' },
    depanGitar: { id: 'depanGitar', nama: 'Di Depan Rak Gitar', x: 78, y: 64, hadap: 'kiri' },
    depanLayar: { id: 'depanLayar', nama: 'Di Depan Layar Monitor', x: 42, y: 65, hadap: 'kanan' }
  },
  slotDefault: 'depanMic',
  bidangTeks: [
    { key: 'papanOnAir', label: 'Tulisan Papan "ON AIR"', default: 'ON AIR', max: 14 },
    { key: 'lampuNeonTulisan', label: 'Lampu Neon Tulisan', default: 'PODCAST STUDIO', max: 18 }
  ],
  properti: [
    prop('busaAkustik', 'Panel Busa Akustik Kiri', 'Struktur & Dinding', 'FAR', 72, 134, 'busa-akustik', { ukuran: 'sedang' }),
    prop('panelAkustik', 'Panel Akustik Kayu Kanan', 'Struktur & Dinding', 'FAR', 284, 134, 'panel-akustik', { ukuran: 'sedang' }),
    prop('tiraiTebal', 'Tirai Kedap Suara', 'Struktur & Dinding', 'FAR', 28, 174, 'tirai', { animasi: 'tirai' }),
    prop('papanOnAir', 'Papan Lampu "ON AIR"', 'Pencahayaan', 'FAR', 180, 56, 'neon-on-air', { animasi: 'neon', teksKey: 'papanOnAir' }),
    prop('lampuNeonTulisan', 'Lampu Neon Tulisan', 'Pencahayaan', 'FAR', 180, 102, 'spanduk', { animasi: 'neon', teksKey: 'lampuNeonTulisan' }),
    prop('lampuLedStrip', 'Lampu LED Strip Dinding', 'Pencahayaan', 'FAR', 180, 26, 'lampu-neon', { animasi: 'lampu' }),
    prop('jamDinding', 'Jam Dinding Studio', 'Dekorasi & Teks', 'FAR', 318, 72, 'jam-dinding', { animasi: 'detak' }),
    prop('posterBand', 'Poster Band & Musik', 'Dekorasi & Teks', 'FAR', 66, 206, 'poster'),
    prop('piringanHitam', 'Piringan Hitam Pajangan', 'Dekorasi & Teks', 'FAR', 124, 148, 'piringan-hitam'),
    prop('vinylDinding', 'Koleksi Vinyl Dinding', 'Dekorasi & Teks', 'FAR', 238, 152, 'piringan-hitam'),
    prop('stiker', 'Stiker Logo Studio', 'Dekorasi & Teks', 'FAR', 180, 186, 'stiker'),
    prop('rakBuku', 'Rak Buku Referensi', 'Furnitur', 'MID', 48, 294, 'rak-buku', { ukuran: 'sedang' }),
    prop('rakCd', 'Rak CD & Kaset', 'Furnitur', 'MID', 312, 268, 'rak-barang'),
    prop('kipasAngin', 'Kipas Angin Senyap', 'Elektronik & Alat', 'FAR', 324, 178, 'kipas', { animasi: 'kipas' }),
    prop('mejaKerja', 'Meja Kerja Produksi', 'Furnitur', 'MID', 182, 376, 'meja-kayu', { ukuran: 'besar' }),
    prop('monitorBesar', 'Monitor Besar DAW', 'Elektronik & Alat', 'MID', 182, 314, 'monitor', { ukuran: 'sedang' }),
    prop('laptop', 'Laptop Rekaman', 'Elektronik & Alat', 'MID', 124, 348, 'laptop'),
    prop('soundcard', 'Soundcard & Mixer Audio', 'Elektronik & Alat', 'MID', 236, 356, 'soundcard'),
    prop('keyboardMidi', 'Keyboard MIDI 49-Key', 'Elektronik & Alat', 'MID', 182, 362, 'keyboard-midi', { ukuran: 'sedang' }),
    prop('speakerMonitor', 'Speaker Monitor Studio', 'Elektronik & Alat', 'MID', 102, 326, 'speaker'),
    prop('boomArm', 'Lengan Boom Arm Mic', 'Elektronik & Alat', 'MID', 148, 304, 'boom-arm'),
    prop('mikrofon', 'Mikrofon Kondensor', 'Elektronik & Alat', 'MID', 158, 326, 'mikrofon', { tempatTokoh: { id: 'depanMic', nama: 'Di Depan Mikrofon', x: 48, y: 64, hadap: 'kanan' } }),
    prop('popFilter', 'Pop Filter Bulat', 'Elektronik & Alat', 'MID', 166, 326, 'pop-filter'),
    prop('headphone', 'Headphone Monitoring', 'Elektronik & Alat', 'MID', 214, 344, 'headphone'),
    prop('ringLight', 'Ring Light Berdiri', 'Pencahayaan', 'MID', 274, 296, 'ring-light', { animasi: 'lampu' }),
    prop('kamera', 'Kamera Podcast', 'Elektronik & Alat', 'MID', 274, 304, 'kamera'),
    prop('tripod', 'Tripod Kamera', 'Elektronik & Alat', 'MID', 274, 368, 'tripod'),
    prop('kopi', 'Gelas Kopi Studio', 'Barang Harian', 'MID', 252, 356, 'gelas-kopi', { animasi: 'uap' }),
    prop('tumbler', 'Tumbler Air di Meja', 'Barang Harian', 'MID', 108, 354, 'tumbler'),
    prop('kursiGaming', 'Kursi Gaming Ergonomis', 'Furnitur', 'NEAR', 194, 444, 'kursi-gaming', { ukuran: 'sedang', tempatTokoh: { id: 'kursi', nama: 'Di Kursi Gaming Studio', x: 56, y: 63, hadap: 'kiri' } }),
    prop('sofa', 'Sofa Tamu Podcast', 'Furnitur', 'NEAR', 68, 456, 'sofa', { ukuran: 'sedang', tempatTokoh: { id: 'sofa', nama: 'Di Sofa Tamu Podcast', x: 24, y: 66, hadap: 'kanan' } }),
    prop('beanBag', 'Bean Bag Santai', 'Furnitur', 'NEAR', 124, 488, 'bean-bag'),
    prop('karpet', 'Karpet Akustik Studio', 'Furnitur', 'NEAR', 180, 526, 'karpet', { ukuran: 'besar' }),
    prop('gitarAkustik', 'Gitar Akustik Stand', 'Elektronik & Alat', 'MID', 318, 356, 'gitar', { tempatTokoh: { id: 'depanGitar', nama: 'Di Depan Rak Gitar', x: 78, y: 64, hadap: 'kiri' } }),
    prop('gitarListrik', 'Gitar Listrik Merah', 'Elektronik & Alat', 'MID', 338, 356, 'gitar-listrik'),
    prop('bass', 'Gitar Bass 4-Senar', 'Elektronik & Alat', 'NEAR', 298, 424, 'gitar-listrik'),
    prop('drumMini', 'Drum Mini / Cajon', 'Elektronik & Alat', 'NEAR', 324, 466, 'kendang'),
    prop('kabelMenjuntai', 'Kabel Audio Menjuntai', 'Barang Harian', 'NEAR', 162, 434, 'kabel-power'),
    prop('kabelPower', 'Terminal Kabel Power', 'Barang Harian', 'NEAR', 228, 496, 'kabel-power'),
    prop('tanaman', 'Pot Tanaman Sudut', 'Alam & Hewan', 'FOREGROUND', 32, 556, 'pot-tanaman')
  ]
};
