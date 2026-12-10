// Katalog Pustaka Suara Permanen:
// 4 sumber resmi: Perangkat, AI Online, Model Lokal, Rekaman Sendiri

export const SUMBER_SUARA = ['AI Online', 'Model Lokal', 'Perangkat', 'Rekaman Sendiri'];
export const JENIS_SUARA = ['wanita', 'pria', 'anak', 'lansia'];

export const WARNA_SUARA_REKAMAN = [
  { id: 'asli', nama: 'Asli (Alami)', deskripsi: 'Mempertahankan warna vokal rekaman asli.' },
  { id: 'hangat', nama: 'Hangat & Akrab', deskripsi: 'Menambah body frekuensi rendah-tengah untuk cerita santai.' },
  { id: 'cerah', nama: 'Cerah & Jelas', deskripsi: 'Menonjolkan kejelasan artikulasi untuk edukasi dan fakta.' },
  { id: 'dalam', nama: 'Dalam & Berwibawa', deskripsi: 'Memberi bobot berat yang tenang seperti dokumenter.' },
  { id: 'radio', nama: 'Gaya Penyiar Radio', deskripsi: 'Fokus vokal rapat dan bertenaga khas siaran.' },
  { id: 'lembut', nama: 'Lembut & Bisik', deskripsi: 'Mengurangi kekerasan nada atas untuk dongeng malam.' }
];

export const CONTOH_GAYA_AI_ONLINE = [
  'Santai dan akrab seperti teman mengobrol',
  'Ceria, bersemangat, dan ekspresif',
  'Berbisik pelan, hangat, dan penuh misteri',
  'Tegas, berwibawa, seperti pembawa dokumenter',
  'Lembut dan tenang seperti pendongeng malam',
  'Cepat, antusias, ala konten kreator pendek'
];

export const KATALOG_AI_ONLINE = [
  {
    id: 'ai-gemini-kore',
    nama: 'Kore — Ramah & Jelas',
    jenis: 'wanita',
    bahasa: 'id-ID (Multibahasa)',
    sumber: 'AI Online',
    voiceName: 'Kore',
    model: 'gemini-3.8-flash-lite-tts',
    instruksiGaya: 'Ucapkan dalam bahasa Indonesia santai yang ramah, jelas, dan alami.',
    ukuranByte: 95000,
    ukuranLabel: '~95 KB/klip (cache)',
    tersediaPenuh: true,
    butuhInternet: true,
    catatan: 'Suara wanita jernih dari Gemini TTS. Memerlukan koneksi internet saat membuat klip baru; hasil tersimpan di cache.'
  },
  {
    id: 'ai-gemini-puck',
    nama: 'Puck — Santai & Enerjik',
    jenis: 'pria',
    bahasa: 'id-ID (Multibahasa)',
    sumber: 'AI Online',
    voiceName: 'Puck',
    model: 'gemini-3.8-flash-lite-tts',
    instruksiGaya: 'Ucapkan dengan nada obrolan santai anak muda Indonesia yang lincah.',
    ukuranByte: 95000,
    ukuranLabel: '~95 KB/klip (cache)',
    tersediaPenuh: true,
    butuhInternet: true,
    catatan: 'Cocok untuk cerita komedi, fakta cepat, dan dialog akrab. Membutuhkan internet.'
  },
  {
    id: 'ai-gemini-charon',
    nama: 'Charon — Berwibawa & Dalam',
    jenis: 'pria',
    bahasa: 'id-ID (Multibahasa)',
    sumber: 'AI Online',
    voiceName: 'Charon',
    model: 'gemini-3.8-flash-lite-tts',
    instruksiGaya: 'Ucapkan dengan nada tenang, mantap, dan berwibawa.',
    ukuranByte: 105000,
    ukuranLabel: '~105 KB/klip (cache)',
    tersediaPenuh: true,
    butuhInternet: true,
    catatan: 'Cocok untuk narasi dokumenter, misteri, atau tokoh dewasa tegas. Membutuhkan internet.'
  },
  {
    id: 'ai-gemini-aoede',
    nama: 'Aoede — Hangat & Ekspresif',
    jenis: 'wanita',
    bahasa: 'id-ID (Multibahasa)',
    sumber: 'AI Online',
    voiceName: 'Aoede',
    model: 'gemini-3.8-flash-lite-tts',
    instruksiGaya: 'Ucapkan dengan gaya bercerita yang hangat, lembut, dan mengalir alami.',
    ukuranByte: 98000,
    ukuranLabel: '~98 KB/klip (cache)',
    tersediaPenuh: true,
    butuhInternet: true,
    catatan: 'Cocok untuk kisah keluarga, drama, dan pengisi suara ibu/narrator hangat.'
  },
  {
    id: 'ai-gemini-fenrir',
    nama: 'Fenrir — Tegas & Bertenaga',
    jenis: 'pria',
    bahasa: 'id-ID (Multibahasa)',
    sumber: 'AI Online',
    voiceName: 'Fenrir',
    model: 'gemini-3.8-flash-lite-tts',
    instruksiGaya: 'Ucapkan dengan artikulasi kuat dan penuh penekanan dramatis.',
    ukuranByte: 100000,
    ukuranLabel: '~100 KB/klip (cache)',
    tersediaPenuh: true,
    butuhInternet: true,
    catatan: 'Ideal untuk trailer, tokoh ayah, atau narasi aksi. Membutuhkan internet.'
  },
  {
    id: 'ai-gemini-zephyr',
    nama: 'Zephyr — Cerah & Bersahabat',
    jenis: 'wanita',
    bahasa: 'id-ID (Multibahasa)',
    sumber: 'AI Online',
    voiceName: 'Zephyr',
    model: 'gemini-3.8-flash-lite-tts',
    instruksiGaya: 'Ucapkan dengan nada ceria dan akrab untuk edukasi ringan.',
    ukuranByte: 92000,
    ukuranLabel: '~92 KB/klip (cache)',
    tersediaPenuh: true,
    butuhInternet: true,
    catatan: 'Nuansa ringan, ramah keluarga, dan mudah diikuti.'
  },
  {
    id: 'ai-gemini-leda',
    nama: 'Leda — Muda & Polos',
    jenis: 'anak',
    bahasa: 'id-ID (Multibahasa)',
    sumber: 'AI Online',
    voiceName: 'Leda',
    model: 'gemini-3.8-flash-lite-tts',
    instruksiGaya: 'Ucapkan dengan suara ceria dan rasa ingin tahu seperti anak atau remaja muda.',
    ukuranByte: 90000,
    ukuranLabel: '~90 KB/klip (cache)',
    tersediaPenuh: true,
    butuhInternet: true,
    catatan: 'Sesuai untuk tokoh anak perempuan/remaja dengan arahan gaya ceria atau penasaran.'
  },
  {
    id: 'ai-gemini-orus',
    nama: 'Orus — Tenang & Bijak',
    jenis: 'lansia',
    bahasa: 'id-ID (Multibahasa)',
    sumber: 'AI Online',
    voiceName: 'Orus',
    model: 'gemini-3.8-flash-lite-tts',
    instruksiGaya: 'Ucapkan bertempo pelan, hangat, dan penuh kebijaksanaan.',
    ukuranByte: 98000,
    ukuranLabel: '~98 KB/klip (cache)',
    tersediaPenuh: true,
    butuhInternet: true,
    catatan: 'Cocok untuk tokoh kakek, sesepuh desa, atau narator bijak.'
  }
];

export const KATALOG_MODEL_LOKAL = [
  {
    id: 'lokal-id-sari',
    nama: 'Sari — Indonesia Natural (WASM)',
    jenis: 'wanita',
    bahasa: 'id-ID',
    sumber: 'Model Lokal',
    ukuranByte: 185000,
    ukuranTampilByte: 28 * 1024 * 1024,
    ukuranLabel: '28 MB (paket WASM offline)',
    tersediaPenuh: true,
    butuhInternet: false,
    f0Dasar: 198,
    timbre: 'cerah-hangat',
    catatan: 'Model sintesis WebAssembly lokal Bahasa Indonesia. Sekali pasang di Cache Storage, berjalan 100% offline.'
  },
  {
    id: 'lokal-id-bayu',
    nama: 'Bayu — Indonesia Santai (WASM)',
    jenis: 'pria',
    bahasa: 'id-ID',
    sumber: 'Model Lokal',
    ukuranByte: 195000,
    ukuranTampilByte: 31 * 1024 * 1024,
    ukuranLabel: '31 MB (paket WASM offline)',
    tersediaPenuh: true,
    butuhInternet: false,
    f0Dasar: 128,
    timbre: 'santai-akrab',
    catatan: 'Suara pria lokal Bahasa Indonesia berbasis WebAssembly + Cache Storage untuk narasi tanpa internet.'
  },
  {
    id: 'lokal-id-raka',
    nama: 'Raka — Anak Indonesia (WASM)',
    jenis: 'anak',
    bahasa: 'id-ID',
    sumber: 'Model Lokal',
    ukuranByte: 165000,
    ukuranTampilByte: 24 * 1024 * 1024,
    ukuranLabel: '24 MB (paket WASM offline)',
    tersediaPenuh: true,
    butuhInternet: false,
    f0Dasar: 242,
    timbre: 'ceria',
    catatan: 'Profil nada tinggi ceria untuk tokoh anak berbahasa Indonesia secara offline.'
  },
  {
    id: 'lokal-id-mbah',
    nama: 'Mbah Joyo — Lansia Indonesia (WASM)',
    jenis: 'lansia',
    bahasa: 'id-ID',
    sumber: 'Model Lokal',
    ukuranByte: 175000,
    ukuranTampilByte: 26 * 1024 * 1024,
    ukuranLabel: '26 MB (paket WASM offline)',
    tersediaPenuh: true,
    butuhInternet: false,
    f0Dasar: 108,
    timbre: 'bijak',
    catatan: 'Profil nada rendah bertempo tenang untuk tokoh sesepuh berbahasa Indonesia.'
  },
  {
    id: 'lokal-jv-ningrum',
    nama: 'Ningrum — Bahasa Jawa (Belum Tersedia Penuh)',
    jenis: 'wanita',
    bahasa: 'jv-ID',
    sumber: 'Model Lokal',
    ukuranByte: 0,
    ukuranTampilByte: 0,
    ukuranLabel: 'Belum tersedia',
    tersediaPenuh: false,
    butuhInternet: false,
    f0Dasar: 190,
    timbre: 'lembut',
    catatan: 'Jujur: paket model saraf lokal khusus Bahasa Jawa penuh (aksen medok & kosakata daerah) belum tersedia di browser. Gunakan suara perangkat jv-ID jika terpasang di OS, atau AI Online dengan instruksi gaya Jawa.'
  },
  {
    id: 'lokal-su-asep',
    nama: 'Kang Asep — Bahasa Sunda (Belum Tersedia Penuh)',
    jenis: 'pria',
    bahasa: 'su-ID',
    sumber: 'Model Lokal',
    ukuranByte: 0,
    ukuranTampilByte: 0,
    ukuranLabel: 'Belum tersedia',
    tersediaPenuh: false,
    butuhInternet: false,
    f0Dasar: 132,
    timbre: 'akrab',
    catatan: 'Jujur: paket model saraf lokal khusus Bahasa Sunda penuh belum tersedia untuk unduhan offline browser. Gunakan suara perangkat su-ID bila ada atau AI Online.'
  }
];

// Pemetaan preset suara lama (84 preset) ke kandidat suara Pustaka Suara terdekat
export function petakanPresetKeIdPustaka(presetId, jenis = 'pria') {
  const id = String(presetId || '').toLowerCase();
  if (/raka|anak|bocah|balita|murid|si-kecil/.test(id)) return 'lokal-id-raka';
  if (/nisa|adik|peri/.test(id)) return 'ai-gemini-leda';
  if (/joyo|kakek|sesepuh|dalang|pakde|petani/.test(id)) return 'lokal-id-mbah';
  if (/nenek|lastri|bude/.test(id)) return 'ai-gemini-aoede';
  if (/sari|wati|mila|rina|tari|ibu|perempuan|wanita/.test(id) || jenis === 'wanita') {
    return 'lokal-id-sari';
  }
  return 'lokal-id-bayu';
}
