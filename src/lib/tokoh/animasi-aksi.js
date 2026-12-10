// Sistem Animasi Karakter: Pustaka Gerakan (>= 40 Gerakan), Easing, Ekspresi Parametrik, Lip-Sync Halus, & Blending Timeline
import { bacaPengaturan, tulisPengaturan } from '../storage.js';
import {
  linear,
  easeInOutSine,
  easeInOutCubic,
  easeOutCubic,
  easeOutBack,
  easeAnticipation,
  easeOutElastic,
  easeSpring,
  easeOutBounce,
  KURVA_EASING_LIST,
  terapkanKurvaEasing,
  GAYA_GERAK_PRESETS,
  ambilGayaGerakPreset,
  kuantisasiWaktuGayaGerak,
  TINGKAT_KEHALUSAN_LIST,
  KONFIG_KEHALUSAN_BAWAAN,
  normalisasiKonfigAnimasi,
  bacaKonfigAnimasiGlobal,
  simpanKonfigAnimasiGlobal,
  ambilKonfigAnimasiProyek
} from './kurva-easing.js';

export {
  linear,
  easeInOutSine,
  easeInOutCubic,
  easeOutCubic,
  easeOutBack,
  easeAnticipation,
  easeOutElastic,
  easeSpring,
  easeOutBounce,
  KURVA_EASING_LIST,
  terapkanKurvaEasing,
  GAYA_GERAK_PRESETS,
  ambilGayaGerakPreset,
  kuantisasiWaktuGayaGerak,
  TINGKAT_KEHALUSAN_LIST,
  KONFIG_KEHALUSAN_BAWAAN,
  normalisasiKonfigAnimasi,
  bacaKonfigAnimasiGlobal,
  simpanKonfigAnimasiGlobal,
  ambilKonfigAnimasiProyek
};

export const EKSPRESI_KARAKTER = [
  { id: 'senang', nama: 'Senang', ikon: '😊' },
  { id: 'sedih', nama: 'Sedih', ikon: '😢' },
  { id: 'kaget', nama: 'Kaget', ikon: '😲' },
  { id: 'bingung', nama: 'Bingung', ikon: '😕' },
  { id: 'marah', nama: 'Marah', ikon: '😠' },
  { id: 'malu', nama: 'Malu', ikon: '😳' },
  { id: 'semangat', nama: 'Semangat', ikon: '🤩' },
  { id: 'ngantuk', nama: 'Ngantuk', ikon: '😴' },
  { id: 'berpikir', nama: 'Berpikir', ikon: '🤔' },
  { id: 'bangga', nama: 'Bangga', ikon: '😎' }
];

export const KATEGORI_GERAKAN = ['Semua', 'Dasar', 'Aksi', 'Komunikasi', 'Emosi'];

export const PUSTAKA_GERAKAN = [
  // 1. DASAR (10)
  { id: 'idle', nama: 'Diam Bernapas (Idle)', kategori: 'Dasar', durasiIdeal: 2.5, siklus: true, kurvaDefault: 'easeInOut', butuhAntisipasi: false, deskripsi: 'Napas lembut, kedip alami, & goyangan berat badan.' },
  { id: 'berdiri', nama: 'Berdiri Siap', kategori: 'Dasar', durasiIdeal: 2.0, siklus: true, kurvaDefault: 'easeInOut', butuhAntisipasi: false, deskripsi: 'Sikap berdiri tegap dengan gerak hidup ringan.' },
  { id: 'jalan-pelan', nama: 'Jalan Pelan', kategori: 'Dasar', durasiIdeal: 2.4, siklus: true, kurvaDefault: 'easeInOut', butuhAntisipasi: false, deskripsi: 'Langkah santai sinkron kontak lantai tanpa selip.' },
  { id: 'jalan', nama: 'Jalan Biasa', kategori: 'Dasar', durasiIdeal: 2.0, siklus: true, kurvaDefault: 'easeInOut', butuhAntisipasi: false, deskripsi: 'Jalan natural dengan ayunan pinggul & lengan melengkung.' },
  { id: 'jalan-cepat', nama: 'Jalan Cepat', kategori: 'Dasar', durasiIdeal: 1.8, siklus: true, kurvaDefault: 'easeOutCubic', butuhAntisipasi: false, deskripsi: 'Langkah tegas terburu-buru sinkron perpindahan posisi.' },
  { id: 'lari', nama: 'Berlari Cepat', kategori: 'Dasar', durasiIdeal: 1.6, siklus: true, kurvaDefault: 'easeOutCubic', butuhAntisipasi: true, deskripsi: 'Lari condong ke depan dengan langkah dinamis.' },
  { id: 'berhenti-mendadak', nama: 'Berhenti Mendadak', kategori: 'Dasar', durasiIdeal: 1.2, siklus: false, kurvaDefault: 'easeOutBack', butuhAntisipasi: false, deskripsi: 'Mengerem langkah dengan badan condong ke belakang lalu stabil.' },
  { id: 'berbalik', nama: 'Berbalik Arah', kategori: 'Dasar', durasiIdeal: 1.2, siklus: false, kurvaDefault: 'easeInOutCubic', butuhAntisipasi: true, deskripsi: 'Menoleh cepat, berputar halus lewat antisipasi pinggul.' },
  { id: 'duduk', nama: 'Duduk Santai', kategori: 'Dasar', durasiIdeal: 2.4, siklus: false, kurvaDefault: 'easeOutCubic', butuhAntisipasi: true, deskripsi: 'Menekuk lutut dan pinggul mulus ke posisi duduk.' },
  { id: 'menunduk', nama: 'Menunduk Hormat', kategori: 'Dasar', durasiIdeal: 1.5, siklus: false, kurvaDefault: 'easeInOutCubic', butuhAntisipasi: true, deskripsi: 'Membungkukkan badan dan leher dengan lembut.' },

  // 2. AKSI (19)
  { id: 'lompat', nama: 'Lompat (Squash & Stretch)', kategori: 'Aksi', durasiIdeal: 1.2, siklus: true, kurvaDefault: 'easeOutBounce', butuhAntisipasi: true, deskripsi: 'Jongkok antisipasi, melompat melengkung, mendarat membal.' },
  { id: 'loncat', nama: 'Loncat Girang', kategori: 'Aksi', durasiIdeal: 1.1, siklus: true, kurvaDefault: 'easeOutElastic', butuhAntisipasi: true, deskripsi: 'Loncatan ceria berulang dengan tangan terangkat.' },
  { id: 'jatuh', nama: 'Jatuh Terkejut', kategori: 'Aksi', durasiIdeal: 1.4, siklus: false, kurvaDefault: 'easeOutBounce', butuhAntisipasi: true, deskripsi: 'Kehilangan keseimbangan dan jatuh memantul di lantai.' },
  { id: 'bangun', nama: 'Bangun Kembali', kategori: 'Aksi', durasiIdeal: 1.5, siklus: false, kurvaDefault: 'easeOutBack', butuhAntisipasi: true, deskripsi: 'Mendorong badan naik dari lantai kembali berdiri.' },
  { id: 'mengangkat', nama: 'Mengangkat Barang', kategori: 'Aksi', durasiIdeal: 1.8, siklus: false, kurvaDefault: 'easeInOutCubic', butuhAntisipasi: true, deskripsi: 'Menjongkok, meraih titik bawah dengan IK, lalu mengangkat.' },
  { id: 'melempar', nama: 'Melempar', kategori: 'Aksi', durasiIdeal: 1.3, siklus: false, kurvaDefault: 'easeOutBack', butuhAntisipasi: true, deskripsi: 'Tarik bahu ke belakang lalu ayun melengkung cepat ke depan.' },
  { id: 'menangkap', nama: 'Menangkap', kategori: 'Aksi', durasiIdeal: 1.3, siklus: false, kurvaDefault: 'spring', butuhAntisipasi: true, deskripsi: 'Menjulurkan kedua tangan lalu menarik mengikuti momentum.' },
  { id: 'mengetuk', nama: 'Mengetuk Pintu', kategori: 'Aksi', durasiIdeal: 1.5, siklus: true, kurvaDefault: 'spring', butuhAntisipasi: false, deskripsi: 'Gerak tangan berulang tepat mengetuk sasaran depan.' },
  { id: 'mendorong', nama: 'Mendorong Berat', kategori: 'Aksi', durasiIdeal: 1.8, siklus: true, kurvaDefault: 'easeInOut', butuhAntisipasi: true, deskripsi: 'Condong ke depan menumpu bobot tubuh saat mendorong.' },
  { id: 'menarik', nama: 'Menarik Tambang', kategori: 'Aksi', durasiIdeal: 1.8, siklus: true, kurvaDefault: 'easeInOut', butuhAntisipasi: true, deskripsi: 'Condong ke belakang menarik beban secara ritmis.' },
  { id: 'menunjuk', nama: 'Menunjuk Arah', kategori: 'Aksi', durasiIdeal: 1.6, siklus: false, kurvaDefault: 'easeAnticipation', butuhAntisipasi: true, deskripsi: 'Tarik siku sebentar lalu arahkan lengan lurus menunjuk.' },
  { id: 'melambai', nama: 'Melambai Ramah', kategori: 'Aksi', durasiIdeal: 2.0, siklus: true, kurvaDefault: 'easeInOut', butuhAntisipasi: false, deskripsi: 'Lengan terangkat diikuti ayunan lengan bawah & tangan melambai.' },
  { id: 'angkat-tangan', nama: 'Mengangkat Kedua Tangan', kategori: 'Aksi', durasiIdeal: 1.5, siklus: false, kurvaDefault: 'easeOutBack', butuhAntisipasi: true, deskripsi: 'Mengangkat kedua lengan tinggi dengan pegas ceria.' },
  { id: 'membaca', nama: 'Membaca Buku', kategori: 'Aksi', durasiIdeal: 2.8, siklus: true, kurvaDefault: 'easeInOut', butuhAntisipasi: false, deskripsi: 'Menunduk fokus memegang buku dengan gerakan mata.' },
  { id: 'mengetik', nama: 'Mengetik Cepat', kategori: 'Aksi', durasiIdeal: 2.4, siklus: true, kurvaDefault: 'linear', butuhAntisipasi: false, deskripsi: 'Kedua tangan mengetik aktif bergantian.' },
  { id: 'minum', nama: 'Minum Hangat', kategori: 'Aksi', durasiIdeal: 2.0, siklus: false, kurvaDefault: 'easeInOutCubic', butuhAntisipasi: false, deskripsi: 'Mengangkat gelas ke mulut dan menurunkan kembali halus.' },
  { id: 'jatuh-barang', nama: 'Menjatuhkan Barang', kategori: 'Aksi', durasiIdeal: 1.5, siklus: false, kurvaDefault: 'easeOutBounce', butuhAntisipasi: true, deskripsi: 'Kaget melompat kecil saat barang jatuh memantul.' },
  { id: 'menari', nama: 'Menari Riang', kategori: 'Aksi', durasiIdeal: 2.4, siklus: true, kurvaDefault: 'spring', butuhAntisipasi: false, deskripsi: 'Goyangan bahu, pinggul, dan lengan berirama.' },
  { id: 'berdansa', nama: 'Berdansa Melangkah', kategori: 'Aksi', durasiIdeal: 2.4, siklus: true, kurvaDefault: 'easeInOut', butuhAntisipasi: false, deskripsi: 'Gerak tari elegan dengan ayunan tubuh bergantian.' },

  // 3. KOMUNIKASI (7)
  { id: 'mengangguk', nama: 'Mengangguk Setuju', kategori: 'Komunikasi', durasiIdeal: 1.4, siklus: true, kurvaDefault: 'easeInOut', butuhAntisipasi: false, deskripsi: 'Anggukan kepala jelas dengan ikut-susulan telinga & rambut.' },
  { id: 'menggeleng', nama: 'Menggeleng Tidak', kategori: 'Komunikasi', durasiIdeal: 1.4, siklus: true, kurvaDefault: 'easeInOut', butuhAntisipasi: false, deskripsi: 'Gelengan kepala lembut disertai reaksi bahu.' },
  { id: 'angkat-bahu', nama: 'Mengangkat Bahu', kategori: 'Komunikasi', durasiIdeal: 1.4, siklus: false, kurvaDefault: 'easeOutBack', butuhAntisipasi: false, deskripsi: 'Kedua bahu & siku terangkat heran lalu turun santai.' },
  { id: 'tepuk-tangan', nama: 'Tepuk Tangan', kategori: 'Komunikasi', durasiIdeal: 2.0, siklus: true, kurvaDefault: 'spring', butuhAntisipasi: false, deskripsi: 'Tepukan kedua tangan di depan dada penuh semangat.' },
  { id: 'memeluk', nama: 'Merangkul / Memeluk', kategori: 'Komunikasi', durasiIdeal: 1.8, siklus: false, kurvaDefault: 'easeInOutCubic', butuhAntisipasi: true, deskripsi: 'Membuka kedua lengan lebar lalu merangkul hangat.' },
  { id: 'silang-tangan', nama: 'Menyilangkan Tangan', kategori: 'Komunikasi', durasiIdeal: 1.8, siklus: false, kurvaDefault: 'easeOutCubic', butuhAntisipasi: false, deskripsi: 'Melipat kedua lengan di depan dada dengan sikap tegas.' },
  { id: 'bicara', nama: 'Gestur Bicara Aktif', kategori: 'Komunikasi', durasiIdeal: 2.2, siklus: true, kurvaDefault: 'easeInOut', butuhAntisipasi: false, deskripsi: 'Gerakan tangan ekspresif mengiringi percakapan.' },

  // 4. EMOSI (8)
  { id: 'tertawa', nama: 'Tertawa Lepas', kategori: 'Emosi', durasiIdeal: 2.0, siklus: true, kurvaDefault: 'easeOutBounce', butuhAntisipasi: false, deskripsi: 'Bahu & tubuh terguncang gembira sambil mendongak.' },
  { id: 'menangis', nama: 'Menangis Terisak', kategori: 'Emosi', durasiIdeal: 2.2, siklus: true, kurvaDefault: 'easeInOut', butuhAntisipasi: false, deskripsi: 'Menutup sebagian wajah dengan bahu bergetar pelan.' },
  { id: 'kaget', nama: 'Kaget Terlonjak', kategori: 'Emosi', durasiIdeal: 1.3, siklus: false, kurvaDefault: 'easeOutElastic', butuhAntisipasi: true, deskripsi: 'Terlonjak cepat dengan mata melebar dan lengan terangkat.' },
  { id: 'marah', nama: 'Marah Menghentak', kategori: 'Emosi', durasiIdeal: 1.8, siklus: true, kurvaDefault: 'easeOutBack', butuhAntisipasi: true, deskripsi: 'Mencondongkan badan, tangan mengepal di pinggang.' },
  { id: 'takut', nama: 'Takut Gemetar', kategori: 'Emosi', durasiIdeal: 1.8, siklus: true, kurvaDefault: 'easeInOut', butuhAntisipasi: false, deskripsi: 'Menyusut ke belakang dengan tangan melindungi dada.' },
  { id: 'malu', nama: 'Malu Tersipu', kategori: 'Emosi', durasiIdeal: 2.0, siklus: true, kurvaDefault: 'easeInOut', butuhAntisipasi: false, deskripsi: 'Menunduk malu sambil menyentuh pipi atau menggoyang kaki.' },
  { id: 'bangga', nama: 'Bangga Berkacak Pinggang', kategori: 'Emosi', durasiIdeal: 2.0, siklus: false, kurvaDefault: 'easeOutBack', butuhAntisipasi: false, deskripsi: 'Membusungkan dada penuh percaya diri.' },
  { id: 'ngantuk', nama: 'Mengantuk Terhuyung', kategori: 'Emosi', durasiIdeal: 2.4, siklus: true, kurvaDefault: 'easeInOut', butuhAntisipasi: false, deskripsi: 'Kepala perlahan terkulai lalu tersentak bangun kembali.' }
];

const PETA_GERAKAN = new Map(PUSTAKA_GERAKAN.map((g) => [g.id, g]));

export function ambilInfoGerakan(id = 'idle') {
  return PETA_GERAKAN.get(id) || PUSTAKA_GERAKAN[0];
}

// Pertahankan AKSI_16_LIST (>= 17 entri) demi kompatibilitas kontrak uji lama
export const AKSI_16_LIST = [
  { id: 'idle', nama: 'Diam Bernapas (Idle)', durasiIdeal: 2 },
  { id: 'jalan', nama: 'Jalan (Kiri/Kanan)', durasiIdeal: 2 },
  { id: 'lari', nama: 'Lari Cepat', durasiIdeal: 1.8 },
  { id: 'lompat', nama: 'Lompat (Squash & Stretch)', durasiIdeal: 1.2 },
  { id: 'melambai', nama: 'Melambai Ramah', durasiIdeal: 2 },
  { id: 'menunjuk', nama: 'Menunjuk', durasiIdeal: 1.8 },
  { id: 'mengangguk', nama: 'Mengangguk', durasiIdeal: 1.4 },
  { id: 'menggeleng', nama: 'Menggeleng', durasiIdeal: 1.4 },
  { id: 'angkat-tangan', nama: 'Mengangkat Tangan', durasiIdeal: 1.6 },
  { id: 'duduk', nama: 'Duduk Santai', durasiIdeal: 2.5 },
  { id: 'membaca', nama: 'Membaca Buku', durasiIdeal: 3 },
  { id: 'mengetik', nama: 'Mengetik', durasiIdeal: 2.5 },
  { id: 'minum', nama: 'Minum', durasiIdeal: 2 },
  { id: 'tertawa', nama: 'Tertawa', durasiIdeal: 2 },
  { id: 'jatuh-barang', nama: 'Menjatuhkan Barang (Kaget)', durasiIdeal: 1.6 },
  { id: 'menari', nama: 'Menari Sederhana', durasiIdeal: 2.5 },
  { id: 'tepuk-tangan', nama: 'Tepuk Tangan', durasiIdeal: 2 }
];

export const PROPERTI_TANGAN_LIST = [
  { id: 'tidak-ada', nama: 'Tanpa Properti' },
  { id: 'buku', nama: 'Buku Catatan' },
  { id: 'gelas', nama: 'Gelas Hangat' },
  { id: 'hp', nama: 'Ponsel (HP)' }
];

export const PRESET_TIMELINE_BAWAAN = [
  {
    id: 'contoh-kamar-belajar',
    nama: 'Contoh: Melambai → Kaget → Tunjuk → Senang (6s)',
    klip: [
      { id: 'kc1', aksi: 'melambai', ekspresi: 'senang', mulai: 0, durasi: 2, kecepatan: 1, ulang: true, propertiTangan: 'tidak-ada', kurvaEasing: 'easeInOut', durasiBlend: 0.3 },
      { id: 'kc2', aksi: 'jatuh-barang', ekspresi: 'kaget', mulai: 2, durasi: 1, kecepatan: 1, ulang: false, propertiTangan: 'buku', kurvaEasing: 'easeOutBounce', durasiBlend: 0.25 },
      { id: 'kc3', aksi: 'menunjuk', ekspresi: 'semangat', mulai: 3, durasi: 2, kecepatan: 1, ulang: true, propertiTangan: 'tidak-ada', kurvaEasing: 'easeAnticipation', durasiBlend: 0.3 },
      { id: 'kc4', aksi: 'tepuk-tangan', ekspresi: 'senang', mulai: 5, durasi: 1, kecepatan: 1, ulang: true, propertiTangan: 'tidak-ada', kurvaEasing: 'spring', durasiBlend: 0.28 }
    ]
  },
  {
    id: 'adegan-kaget',
    nama: 'Adegan Kaget',
    klip: [
      { id: 'kp1', aksi: 'jalan', ekspresi: 'senang', mulai: 0, durasi: 2, kecepatan: 1, ulang: true, propertiTangan: 'buku', kurvaEasing: 'easeInOut', durasiBlend: 0.3 },
      { id: 'kp2', aksi: 'jatuh-barang', ekspresi: 'kaget', mulai: 2, durasi: 1.2, kecepatan: 1, ulang: false, propertiTangan: 'buku', kurvaEasing: 'easeOutBounce', durasiBlend: 0.25 },
      { id: 'kp3', aksi: 'menunjuk', ekspresi: 'semangat', mulai: 3.2, durasi: 1.8, kecepatan: 1, ulang: true, propertiTangan: 'tidak-ada', kurvaEasing: 'easeAnticipation', durasiBlend: 0.3 }
    ]
  },
  {
    id: 'adegan-menjelaskan',
    nama: 'Adegan Menjelaskan',
    klip: [
      { id: 'kj1', aksi: 'melambai', ekspresi: 'senang', mulai: 0, durasi: 1.5, kecepatan: 1, ulang: true, propertiTangan: 'tidak-ada', kurvaEasing: 'easeInOut', durasiBlend: 0.3 },
      { id: 'kj2', aksi: 'menunjuk', ekspresi: 'berpikir', mulai: 1.5, durasi: 2, kecepatan: 1, ulang: true, propertiTangan: 'tidak-ada', kurvaEasing: 'easeAnticipation', durasiBlend: 0.3 },
      { id: 'kj3', aksi: 'mengangguk', ekspresi: 'bangga', mulai: 3.5, durasi: 1.5, kecepatan: 1, ulang: true, propertiTangan: 'tidak-ada', kurvaEasing: 'easeInOut', durasiBlend: 0.3 }
    ]
  },
  {
    id: 'adegan-belajar-malam',
    nama: 'Adegan Belajar Malam',
    klip: [
      { id: 'kb1', aksi: 'membaca', ekspresi: 'berpikir', mulai: 0, durasi: 2.2, kecepatan: 1, ulang: true, propertiTangan: 'buku', kurvaEasing: 'easeInOut', durasiBlend: 0.3 },
      { id: 'kb2', aksi: 'minum', ekspresi: 'ngantuk', mulai: 2.2, durasi: 1.4, kecepatan: 1, ulang: false, propertiTangan: 'gelas', kurvaEasing: 'easeInOutCubic', durasiBlend: 0.3 },
      { id: 'kb3', aksi: 'lompat', ekspresi: 'semangat', mulai: 3.6, durasi: 1.4, kecepatan: 1.1, ulang: false, propertiTangan: 'tidak-ada', kurvaEasing: 'easeOutBounce', durasiBlend: 0.25 }
    ]
  }
];

export function buatTimelineContohKamarBelajar() {
  return structuredClone(PRESET_TIMELINE_BAWAAN[0].klip);
}

export function buatTokohBeruangTosca() {
  return {
    id: 'tkh_beruang_tosca',
    katalogId: 'beruang-tosca-utama',
    nama: 'Kiko (Beruang Tosca)',
    peran: 'Tokoh Utama Kamar Belajar',
    deskripsi: 'Anak berkuping beruang, badan tosca hangat, outline tebal #2A2420.',
    kategori: 'Hewan',
    ciriKhas: 'Anak berkuping beruang, badan tosca hangat, outline tebal #2A2420.',
    skala: 1.8,
    gayaIdle: 'napas-telinga',
    gayaGerak: 'realistis',
    bagian: {
      kepala: 'kep-beruang',
      telinga: 'beruang',
      rambut: 'tanpa-rambut',
      mata: 'oval',
      mulut: 'gaya-dasar',
      badan: 'bulat',
      baju: 'kaos-polos',
      aksesori: 'tanpa-aksesori'
    },
    rakitan: {
      tubuh: 'bulat',
      kepala: 'kep-beruang',
      telinga: 'beruang',
      mata: 'oval-cerah',
      mulut: 'senyum-lebar',
      alis: 'lengkung-ramah',
      hidung: 'pipi-merah',
      rambut: 'botak',
      pakaian: 'kaos-polos',
      aksesori: 'tanpa-aksesori'
    },
    warna: {
      kulit: '#FAD7B8',
      telingaDalam: '#F4A261',
      rambut: '#2A2420',
      baju: '#2A9D8F',
      aksen: '#F6C85F',
      garis: '#2A2420'
    },
    ekspresiDefault: 'senang',
    kecepatanGerak: 1
  };
}

// =========================================================================
// EKSPRESI WAJAH PARAMETRIK HALUS (MATA, ALIS, MULUT, PIPI, DECAY ALAMI)
// =========================================================================
export const PROFIL_EKSPRESI_PARAMETRIK = {
  netral: { mataSkalaY: 1, kelopakTutup: 0, mataBukaLebar: 0, alisY: 0, alisSudut: 0, alisAsimetri: 0, mulutLengkung: 0.2, mulutBuka: 0, mulutLebar: 0.92, pipiMerona: 0.15 },
  bawaan: { mataSkalaY: 1, kelopakTutup: 0, mataBukaLebar: 0, alisY: -0.4, alisSudut: 0, alisAsimetri: 0, mulutLengkung: 0.65, mulutBuka: 0.15, mulutLebar: 1.0, pipiMerona: 0.35 },
  senang: { mataSkalaY: 0.94, kelopakTutup: 0.08, mataBukaLebar: 0.1, alisY: -1.4, alisSudut: -3, alisAsimetri: 0, mulutLengkung: 0.95, mulutBuka: 0.38, mulutLebar: 1.12, pipiMerona: 0.48 },
  semangat: { mataSkalaY: 1.12, kelopakTutup: 0, mataBukaLebar: 0.25, alisY: -2.4, alisSudut: -4, alisAsimetri: 0, mulutLengkung: 1.0, mulutBuka: 0.55, mulutLebar: 1.16, pipiMerona: 0.52 },
  bangga: { mataSkalaY: 0.85, kelopakTutup: 0.15, mataBukaLebar: 0, alisY: -1.2, alisSudut: -5, alisAsimetri: 4, mulutLengkung: 0.82, mulutBuka: 0.12, mulutLebar: 1.05, pipiMerona: 0.3 },
  sedih: { mataSkalaY: 0.88, kelopakTutup: 0.24, mataBukaLebar: 0, alisY: 1.1, alisSudut: -14, alisAsimetri: 0, mulutLengkung: -0.85, mulutBuka: 0.06, mulutLebar: 0.85, pipiMerona: 0.1 },
  menangis: { mataSkalaY: 0.55, kelopakTutup: 0.52, mataBukaLebar: 0, alisY: 1.6, alisSudut: -18, alisAsimetri: 0, mulutLengkung: -0.95, mulutBuka: 0.52, mulutLebar: 0.95, pipiMerona: 0.42 },
  kaget: { mataSkalaY: 1.24, kelopakTutup: 0, mataBukaLebar: 0.48, alisY: -3.2, alisSudut: -6, alisAsimetri: 0, mulutLengkung: -0.1, mulutBuka: 0.88, mulutLebar: 0.65, pipiMerona: 0.2 },
  marah: { mataSkalaY: 0.82, kelopakTutup: 0.22, mataBukaLebar: 0, alisY: 1.4, alisSudut: 18, alisAsimetri: 0, mulutLengkung: -0.68, mulutBuka: 0.16, mulutLebar: 0.96, pipiMerona: 0.35 },
  takut: { mataSkalaY: 1.18, kelopakTutup: 0.04, mataBukaLebar: 0.38, alisY: -2.2, alisSudut: -16, alisAsimetri: 0, mulutLengkung: -0.58, mulutBuka: 0.42, mulutLebar: 0.78, pipiMerona: 0.05 },
  bingung: { mataSkalaY: 0.96, kelopakTutup: 0.08, mataBukaLebar: 0.05, alisY: -0.6, alisSudut: -4, alisAsimetri: 14, mulutLengkung: -0.25, mulutBuka: 0.08, mulutLebar: 0.82, pipiMerona: 0.15 },
  berpikir: { mataSkalaY: 0.92, kelopakTutup: 0.12, mataBukaLebar: 0, alisY: -0.4, alisSudut: 4, alisAsimetri: 12, mulutLengkung: 0.08, mulutBuka: 0, mulutLebar: 0.78, pipiMerona: 0.12 },
  malu: { mataSkalaY: 0.88, kelopakTutup: 0.2, mataBukaLebar: 0, alisY: 0.4, alisSudut: -9, alisAsimetri: 0, mulutLengkung: 0.42, mulutBuka: 0, mulutLebar: 0.74, pipiMerona: 0.82 },
  ngantuk: { mataSkalaY: 0.42, kelopakTutup: 0.62, mataBukaLebar: 0, alisY: 1.8, alisSudut: -6, alisAsimetri: 0, mulutLengkung: -0.15, mulutBuka: 0.36, mulutLebar: 0.68, pipiMerona: 0.2 },
  tertawa: { mataSkalaY: 0.52, kelopakTutup: 0.46, mataBukaLebar: 0, alisY: -2.2, alisSudut: -4, alisAsimetri: 0, mulutLengkung: 1.0, mulutBuka: 0.78, mulutLebar: 1.2, pipiMerona: 0.56 }
};

export function evaluasiEkspresiParametrik(ekspresi = 'senang', ekspresiSeb = null, blendT = 1, progresKlip = 0.5) {
  const target = PROFIL_EKSPRESI_PARAMETRIK[ekspresi] || PROFIL_EKSPRESI_PARAMETRIK.senang;
  const asal = (ekspresiSeb && PROFIL_EKSPRESI_PARAMETRIK[ekspresiSeb]) || target;
  const f = easeInOutSine(Math.max(0, Math.min(1, Number(blendT ?? 1))));

  const hasil = {};
  for (const k of Object.keys(target)) {
    hasil[k] = asal[k] + (target[k] - asal[k]) * f;
  }

  // Decay alami kembali sedikit ke netral di ujung puncak ekspresi emosi besar
  const p = Math.max(0, Math.min(1, Number(progresKlip ?? 0.5)));
  const emosiPuncak = ekspresi === 'kaget' || ekspresi === 'marah' || ekspresi === 'takut' || ekspresi === 'malu';
  if (emosiPuncak && p > 0.78) {
    const net = PROFIL_EKSPRESI_PARAMETRIK.netral;
    const decay = easeInOutSine((p - 0.78) / 0.22) * 0.34;
    for (const k of Object.keys(hasil)) {
      hasil[k] = hasil[k] + (net[k] - hasil[k]) * decay;
    }
  }

  return hasil;
}

// =========================================================================
// LIP-SYNC 4 BENTUK + VISEME HALUS + FALLBACK AMPLITUDO AUDIO
// =========================================================================
// Lip-sync sederhana (>=4 bentuk mulut: tutup, kecil, lebar, bulat) berdasarkan teks narasi & waktu
export function evaluasiBentukMulutLipSync(teksNarasi = '', waktu = 0, durasiNarasi = 4, sedangBicara = true) {
  if (!sedangBicara) return 'tutup';
  const teks = String(teksNarasi || '').trim().toLowerCase();
  if (!teks || waktu < 0 || waktu > durasiNarasi) return 'tutup';

  const rasio = Math.max(0, Math.min(0.999, waktu / Math.max(0.4, durasiNarasi)));
  const idx = Math.floor(rasio * teks.length);
  const ch = teks[idx] || ' ';

  // Jeda antar kalimat / spasi menutup atau mengecilkan mulut sejenak
  if (ch === ' ' || ch === '.' || ch === ',' || ch === '!' || ch === '?') {
    return Math.sin(waktu * 14) > 0.2 ? 'kecil' : 'tutup';
  }
  if (ch === 'a' || ch === 'e') return 'lebar';
  if (ch === 'o' || ch === 'u') return 'bulat';
  if (ch === 'i') return 'kecil';

  // Konsonan berosilasi natural mengikuti ketukan suku kata
  const fase = Math.floor(waktu * 9) % 4;
  return ['kecil', 'lebar', 'bulat', 'tutup'][fase];
}

function metrikViseme(bentuk = 'tutup') {
  if (bentuk === 'lebar') return { buka: 0.85, lebar: 1.18, bulat: 0.1 };
  if (bentuk === 'bulat') return { buka: 0.72, lebar: 0.62, bulat: 0.95 };
  if (bentuk === 'kecil') return { buka: 0.36, lebar: 0.78, bulat: 0.25 };
  return { buka: 0.0, lebar: 0.9, bulat: 0.0 };
}

export function evaluasiVisemeHalus(teksNarasi = '', waktu = 0, durasiNarasi = 4, sedangBicara = true, amplitudoAudio = null) {
  if (!sedangBicara) {
    return { bentukMulut: 'tutup', bukaMulut: 0, lebarMulut: 0.9, bulatMulut: 0, ketukan: 0 };
  }
  const w = Math.max(0, Number(waktu) || 0);
  const teks = String(teksNarasi || '').trim();
  const amp = amplitudoAudio !== null && amplitudoAudio !== undefined ? Math.max(0, Math.min(1, Number(amplitudoAudio) || 0)) : null;

  // Fallback otomatis ke amplitudo suara (atau osilasi suku kata jika teks pendek)
  if (!teks && amp !== null) {
    const bentuk = amp > 0.45 ? 'lebar' : amp > 0.2 ? 'bulat' : amp > 0.07 ? 'kecil' : 'tutup';
    return {
      bentukMulut: bentuk,
      bukaMulut: amp,
      lebarMulut: bentuk === 'bulat' ? 0.66 : 0.9 + amp * 0.26,
      bulatMulut: bentuk === 'bulat' ? 0.8 : 0.15,
      ketukan: amp
    };
  }

  // Sampling 3 titik berdekatan untuk transisi antar viseme yang halus (bukan patah)
  const dt = 0.045;
  const b0 = evaluasiBentukMulutLipSync(teks, Math.max(0, w - dt), durasiNarasi, true);
  const b1 = evaluasiBentukMulutLipSync(teks, w, durasiNarasi, true);
  const b2 = evaluasiBentukMulutLipSync(teks, Math.min(durasiNarasi, w + dt), durasiNarasi, true);
  const m0 = metrikViseme(b0);
  const m1 = metrikViseme(b1);
  const m2 = metrikViseme(b2);

  let buka = m0.buka * 0.25 + m1.buka * 0.5 + m2.buka * 0.25;
  const lebar = m0.lebar * 0.25 + m1.lebar * 0.5 + m2.lebar * 0.25;
  const bulat = m0.bulat * 0.25 + m1.bulat * 0.5 + m2.bulat * 0.25;

  if (amp !== null) {
    buka = buka * 0.65 + amp * 0.35;
  }

  return {
    bentukMulut: b1,
    bukaMulut: Number(buka.toFixed(3)),
    lebarMulut: Number(lebar.toFixed(3)),
    bulatMulut: Number(bulat.toFixed(3)),
    ketukan: Number((0.5 + 0.5 * Math.sin(w * 11)).toFixed(3))
  };
}

// =========================================================================
// AUTO-FIT & EVALUASI TIMELINE DENGAN BLENDING HALUS (0.2 - 0.4 DETIK)
// =========================================================================
export function sesuaikanDurasiGerakanKeAdegan(timelineAksi = [], durasiScene = 5) {
  const durasi = Math.max(0.5, Number(durasiScene) || 5);
  if (!Array.isArray(timelineAksi) || timelineAksi.length === 0) return [];

  const terurut = [...timelineAksi]
    .map((k) => ({ ...k, mulai: Math.max(0, Number(k.mulai || 0)), durasi: Math.max(0.3, Number(k.durasi || 1.5)) }))
    .sort((a, b) => a.mulai - b.mulai);

  const totalAsli = terurut.reduce((m, k) => Math.max(m, k.mulai + k.durasi), 0) || durasi;
  const rasio = durasi / totalAsli;

  let kursor = 0;
  return terurut.map((k, idx) => {
    const adalahAkhir = idx === terurut.length - 1;
    const dBaru = adalahAkhir
      ? Math.max(0.35, Number((durasi - kursor).toFixed(2)))
      : Math.max(0.35, Number((k.durasi * rasio).toFixed(2)));
    const hasil = {
      ...k,
      mulai: Number(kursor.toFixed(2)),
      durasi: dBaru
    };
    kursor += dBaru;
    return hasil;
  });
}

export function evaluasiTimelineTokoh(penempatan, waktu = 0, kecepatanBawaan = 1, opsi = {}) {
  const timelineMentah = Array.isArray(penempatan?.timelineAksi) ? penempatan.timelineAksi : [];
  const timeline =
    opsi.autoFit && opsi.durasiScene && timelineMentah.length > 0
      ? sesuaikanDurasiGerakanKeAdegan(timelineMentah, opsi.durasiScene)
      : timelineMentah;

  const ekspresiDefault = penempatan?.ekspresi || 'senang';
  const kecepatanDefault = Number(penempatan?.kecepatan || kecepatanBawaan || 1);
  const propertiDefault = penempatan?.propertiTangan || 'tidak-ada';

  if (timeline.length === 0) {
    const durasi = Math.max(0.5, Number(opsi.durasiScene || 5));
    return {
      aksi: penempatan?.aksi || 'idle',
      pose: penempatan?.pose || 'berdiri',
      ekspresi: ekspresiDefault,
      kecepatan: kecepatanDefault,
      propertiTangan: propertiDefault,
      waktuLokal: waktu,
      durasiKlip: durasi,
      progresKlip: Math.max(0, Math.min(1, waktu / durasi)),
      kurvaEasing: penempatan?.kurvaEasing || ambilInfoGerakan(penempatan?.aksi || 'idle').kurvaDefault,
      klipAktif: null,
      aksiSebelumnya: null,
      poseSebelumnya: null,
      ekspresiSebelumnya: null,
      waktuLokalSebelumnya: 0,
      blendFaktor: 1,
      durasiBlend: 0
    };
  }

  const terurut = [...timeline]
    .map((k) => {
      const mulai = Number(k.mulai || 0);
      const durasi = Math.max(0.2, Number(k.durasi || 1.5));
      return { ...k, _mulai: mulai, _durasi: durasi, _selesai: mulai + durasi };
    })
    .sort((a, b) => a._mulai - b._mulai);

  const defaultBlend = Math.max(0.2, Math.min(0.45, Number(opsi.blendDetik ?? 0.3)));

  for (let i = 0; i < terurut.length; i++) {
    const klip = terurut[i];
    if (waktu >= klip._mulai && waktu <= klip._selesai) {
      const lokal = waktu - klip._mulai;
      const kec = Number(klip.kecepatan || kecepatanBawaan || 1);
      const waktuEfektif = klip.ulang === false ? Math.min(klip._durasi, lokal) : lokal;
      const progresKlip = Math.max(0, Math.min(1, lokal / Math.max(0.2, klip._durasi)));
      const kurva = klip.kurvaEasing || ambilInfoGerakan(klip.aksi || 'idle').kurvaDefault || 'easeInOut';

      const prev = i > 0 ? terurut[i - 1] : null;
      const durasiBlend = Math.max(0.2, Math.min(0.45, Number(klip.durasiBlend || defaultBlend)));
      let blendFaktor = 1;
      let aksiSeb = null;
      let poseSeb = null;
      let eksSeb = null;
      let waktuLokalSeb = 0;

      if (prev && lokal < durasiBlend) {
        blendFaktor = easeInOutSine(Math.max(0, Math.min(1, lokal / durasiBlend)));
        aksiSeb = prev.aksi || 'idle';
        poseSeb = prev.pose || penempatan?.pose || 'berdiri';
        eksSeb = prev.ekspresi || ekspresiDefault;
        const prevLokal = waktu - prev._mulai;
        waktuLokalSeb = prev.ulang === false ? Math.min(prev._durasi, prevLokal) : prevLokal;
      }

      return {
        aksi: klip.aksi || 'idle',
        pose: klip.pose || penempatan?.pose || 'berdiri',
        ekspresi: klip.ekspresi || ekspresiDefault,
        kecepatan: kec,
        propertiTangan: klip.propertiTangan || propertiDefault,
        waktuLokal: waktuEfektif,
        durasiKlip: klip._durasi,
        progresKlip,
        kurvaEasing: kurva,
        klipAktif: klip,
        aksiSebelumnya: aksiSeb,
        poseSebelumnya: poseSeb,
        ekspresiSebelumnya: eksSeb,
        waktuLokalSebelumnya: waktuLokalSeb,
        blendFaktor,
        durasiBlend
      };
    }
  }

  // Jeda antar klip atau sesudah klip terakhir: blend halus kembali ke idle
  let prevKlip = null;
  for (let i = terurut.length - 1; i >= 0; i--) {
    if (terurut[i]._selesai < waktu) {
      prevKlip = terurut[i];
      break;
    }
  }
  const sejakSelesai = prevKlip ? waktu - prevKlip._selesai : 99;
  const blendIdle = prevKlip && sejakSelesai < defaultBlend ? easeInOutSine(sejakSelesai / defaultBlend) : 1;

  return {
    aksi: 'idle',
    pose: 'berdiri',
    ekspresi: ekspresiDefault,
    kecepatan: kecepatanBawaan || 1,
    propertiTangan: propertiDefault,
    waktuLokal: waktu,
    durasiKlip: Number(opsi.durasiScene || 2),
    progresKlip: 0.5,
    kurvaEasing: 'easeInOut',
    klipAktif: null,
    aksiSebelumnya: prevKlip && blendIdle < 1 ? prevKlip.aksi || 'idle' : null,
    poseSebelumnya: prevKlip && blendIdle < 1 ? prevKlip.pose || penempatan?.pose || 'berdiri' : null,
    ekspresiSebelumnya: prevKlip && blendIdle < 1 ? prevKlip.ekspresi || ekspresiDefault : null,
    waktuLokalSebelumnya: prevKlip ? (prevKlip.ulang === false ? prevKlip._durasi : waktu - prevKlip._mulai) : 0,
    blendFaktor: blendIdle,
    durasiBlend: defaultBlend
  };
}

export function ambilSemuaPresetTimeline() {
  const kustom = bacaPengaturan('preset-timeline-aksi-kustom', []);
  return [...PRESET_TIMELINE_BAWAAN, ...(Array.isArray(kustom) ? kustom : [])];
}

export function simpanPresetTimelineKustom(nama, klip) {
  const list = bacaPengaturan('preset-timeline-aksi-kustom', []);
  const aman = Array.isArray(list) ? list : [];
  const entri = {
    id: `kustom_${Date.now().toString(36)}`,
    nama: String(nama || 'Preset Saya').trim().slice(0, 32),
    klip: structuredClone(klip || [])
  };
  aman.unshift(entri);
  tulisPengaturan('preset-timeline-aksi-kustom', aman.slice(0, 12));
  return entri;
}
