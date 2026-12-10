// Pustaka Suara: 14 Profil Suara Alami + 84 Preset Kompatibel, 10 Gaya Emosi,
// Normalisasi Teks Indonesia Lanjut (Rp, tanggal, jam, singkatan, kata lisan, kamus proyek),
// Estimasi Durasi, & Pemetaan Tokoh.
import {
  PROFIL_SUARA_ALAMI,
  GAYA_BICARA_EMOSI,
  EFEK_KARAKTER_REKAMAN,
  KAMUS_PELAFALAN_BAWAAN,
  SISIPAN_ALAMI,
  SUARA_NEURAL_WASMS
} from '../../data/katalog-suara.js';
import { bacaPengaturan, tulisPengaturan } from '../storage.js';

export {
  PROFIL_SUARA_ALAMI,
  GAYA_BICARA_EMOSI,
  EFEK_KARAKTER_REKAMAN,
  KAMUS_PELAFALAN_BAWAAN,
  SISIPAN_ALAMI,
  SUARA_NEURAL_WASMS
};

const KELOMPOK_PRESET = [
  {
    kelompok: 'Narator',
    variasi: [
      ['Narator Hangat', 1.0, 1.0, 180, 'bersih'],
      ['Narator Berwibawa', 0.94, 0.88, 220, 'bersih'],
      ['Narator Santai', 1.06, 1.04, 140, 'bersih'],
      ['Narator Dokumenter', 0.92, 0.85, 240, 'hangat'],
      ['Narator Berita Pagi', 1.08, 1.02, 130, 'bersih'],
      ['Narator Dongeng Malam', 0.88, 0.96, 260, 'gema'],
      ['Narator Edukasi Ringkas', 1.1, 1.05, 120, 'bersih'],
      ['Narator Sejarah Nusantara', 0.9, 0.9, 250, 'hangat'],
      ['Narator Puitis', 0.86, 0.95, 280, 'gema'],
      ['Narator Cepat Shorts', 1.18, 1.06, 90, 'bersih'],
      ['Narator Ramah Keluarga', 1.0, 1.06, 160, 'bersih'],
      ['Narator Misteri Tenang', 0.89, 0.82, 260, 'gema'],
      ['Narator Perempuan Hangat & Ceria', 1.08, 1.16, 120, 'hangat']
    ]
  },
  {
    kelompok: 'Anak-anak',
    variasi: [
      ['Anak Ceria', 1.12, 1.38, 120, 'bersih'],
      ['Anak Malu-malu', 0.95, 1.34, 210, 'bersih'],
      ['Anak Jahil', 1.15, 1.42, 110, 'bersih'],
      ['Adik Penasaran', 1.08, 1.45, 130, 'bersih'],
      ['Murid SD Semangat', 1.1, 1.36, 120, 'bersih'],
      ['Balita Lucu', 1.04, 1.52, 150, 'bersih'],
      ['Bocah Petualang', 1.14, 1.35, 115, 'bersih'],
      ['Anak Pintar Baca', 1.02, 1.32, 160, 'bersih'],
      ['Si Kecil Kaget', 1.18, 1.48, 100, 'bersih'],
      ['Adik Bungsu Manja', 0.98, 1.44, 170, 'bersih']
    ]
  },
  {
    kelompok: 'Remaja',
    variasi: [
      ['Remaja Gaul', 1.14, 1.12, 110, 'bersih'],
      ['Remaja Tenang', 0.98, 1.05, 160, 'bersih'],
      ['Remaja Bersemangat', 1.16, 1.16, 100, 'bersih'],
      ['Anak SMA Kritis', 1.08, 1.08, 130, 'bersih'],
      ['Mahasiswa Kos Santai', 1.04, 1.02, 145, 'bersih'],
      ['Kreator Muda Cepat', 1.2, 1.14, 95, 'bersih'],
      ['Sahabat Curhat', 0.96, 1.08, 180, 'hangat'],
      ['Anak Band Kalem', 0.94, 0.96, 170, 'bersih'],
      ['Pelajar Olimpiade', 1.06, 1.06, 140, 'bersih'],
      ['Gamers Antusias', 1.18, 1.1, 100, 'bersih']
    ]
  },
  {
    kelompok: 'Dewasa',
    variasi: [
      ['Pekerja Kantoran', 1.04, 0.98, 140, 'bersih'],
      ['Ibu Hangat', 0.98, 1.08, 170, 'hangat'],
      ['Bapak Tegas', 0.95, 0.86, 180, 'bersih'],
      ['Mentor Sabar', 0.92, 0.94, 210, 'hangat'],
      ['Dokter Menjelaskan', 0.98, 0.96, 170, 'bersih'],
      ['Pengusaha UMKM Ramah', 1.06, 1.02, 135, 'bersih'],
      ['Koki Semangat', 1.1, 1.04, 125, 'bersih'],
      ['Barista Santai', 1.0, 0.96, 160, 'bersih'],
      ['Wartawan Lapangan', 1.12, 1.0, 120, 'radio'],
      ['Dosen Terstruktur', 0.96, 0.92, 180, 'bersih'],
      ['Ibu Pasar Ceria', 1.1, 1.12, 130, 'bersih'],
      ['Kakak Peduli', 1.02, 1.05, 150, 'bersih']
    ]
  },
  {
    kelompok: 'Lansia',
    variasi: [
      ['Kakek Bijak', 0.84, 0.78, 250, 'hangat'],
      ['Nenek Sabar', 0.86, 0.92, 240, 'hangat'],
      ['Sesepuh Desa', 0.82, 0.76, 270, 'gema'],
      ['Kakek Jenaka', 0.9, 0.84, 210, 'bersih'],
      ['Nenek Pendongeng', 0.85, 0.96, 250, 'hangat'],
      ['Dalang Senior', 0.84, 0.8, 260, 'gema'],
      ['Pakde Kampung', 0.9, 0.86, 200, 'bersih'],
      ['Bude Ramah', 0.92, 0.98, 195, 'bersih'],
      ['Guru Pensiun', 0.88, 0.88, 220, 'bersih'],
      ['Petani Sepuh', 0.85, 0.82, 240, 'bersih']
    ]
  },
  {
    kelompok: 'Karakter',
    variasi: [
      ['Robot Asisten', 1.02, 0.95, 150, 'robot'],
      ['Robot Mini Lucu', 1.15, 1.35, 120, 'robot'],
      ['Alien Penasaran', 1.08, 1.28, 140, 'alien'],
      ['Hantu Lucu Ramah', 0.9, 1.24, 200, 'gema'],
      ['Monster Ramah', 0.86, 0.68, 210, 'gema'],
      ['Raksasa Baik Hati', 0.8, 0.62, 240, 'gema'],
      ['Peri Hutan', 1.12, 1.45, 130, 'gema'],
      ['Penyihir Bijak', 0.92, 0.84, 200, 'gema'],
      ['Hewan Maskot Lucu', 1.16, 1.4, 110, 'bersih'],
      ['Naga Kecil', 1.06, 1.18, 140, 'robot'],
      ['AI Futuristik', 1.04, 1.0, 145, 'robot'],
      ['Kesatria Pemberani', 1.0, 0.84, 160, 'bersih']
    ]
  },
  {
    kelompok: 'Komedi',
    variasi: [
      ['Tukang Ngeyel', 1.18, 1.15, 95, 'bersih'],
      ['Si Lebay Dramatis', 1.08, 1.22, 130, 'gema'],
      ['Deadpan Datar', 0.94, 0.82, 200, 'bersih'],
      ['Bapak-bapak Candaan', 0.96, 0.86, 180, 'bersih'],
      ['Si Paling Sibuk', 1.24, 1.1, 80, 'bersih'],
      ['Si Serba Tahu', 1.05, 1.08, 140, 'bersih'],
      ['Si Mengantuk', 0.82, 0.88, 280, 'bersih'],
      ['Si Panik Lucu', 1.22, 1.26, 85, 'gemetar'],
      ['Komentator Nyinyir Halus', 1.06, 1.12, 135, 'bersih'],
      ['Penawar Harga Pasar', 1.14, 1.18, 105, 'bersih']
    ]
  },
  {
    kelompok: 'Radio & Media',
    variasi: [
      ['Penyiar Radio Pagi', 1.1, 0.96, 120, 'radio'],
      ['Pengumuman Bandara', 0.94, 0.98, 220, 'radio'],
      ['Trailer Film Epik', 0.84, 0.7, 260, 'gema'],
      ['Komentator Olahraga', 1.22, 1.08, 85, 'radio'],
      ['Suara Iklan Promo', 1.15, 1.12, 100, 'bersih'],
      ['Telepon Sambungan', 1.04, 1.02, 140, 'radio'],
      ['Host Kuis TV', 1.14, 1.08, 110, 'bersih'],
      ['Pembaca Berita Malam', 0.98, 0.9, 170, 'bersih']
    ]
  }
];

function buatId(nama) {
  return nama
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const PRESET_WARISAN = KELOMPOK_PRESET.flatMap((g) =>
  g.variasi.map(([nama, rate, pitch, jeda, efek]) => ({
    id: buatId(nama),
    nama,
    kelompok: g.kelompok,
    gender: /perempuan|ibu|nenek|tante|mbak|teh|dik nisa|peri|bude/i.test(nama) ? 'wanita' : 'pria',
    usia: g.kelompok === 'Anak-anak' ? 'anak' : g.kelompok === 'Remaja' ? 'remaja' : g.kelompok === 'Lansia' ? 'lansia' : 'dewasa',
    rate,
    pitch,
    jeda,
    variasiRate: 0.04,
    variasiPitch: 0.04,
    efek,
    alami: false
  }))
);

export const DAFTAR_PRESET_SUARA = [
  ...PROFIL_SUARA_ALAMI.map((p) => ({ ...p, alami: true })),
  ...PRESET_WARISAN
];

export function ambilPresetSuara(id) {
  return DAFTAR_PRESET_SUARA.find((p) => p.id === id) || DAFTAR_PRESET_SUARA[0];
}

export function ambilGayaEmosi(id) {
  return GAYA_BICARA_EMOSI.find((g) => g.id === id) || GAYA_BICARA_EMOSI[0];
}

export function ambilPreferensiSuaraTerakhir() {
  return bacaPengaturan('preferensi-suara-terakhir', {
    presetId: 'mas-bayu-santai',
    gayaBicara: 'biasa',
    kadarSisipan: 25
  });
}

export function simpanPreferensiSuaraTerakhir(pref = {}) {
  const lama = ambilPreferensiSuaraTerakhir();
  const baru = {
    presetId: pref.presetId || lama.presetId || 'mas-bayu-santai',
    gayaBicara: pref.gayaBicara || lama.gayaBicara || 'biasa',
    kadarSisipan: Math.max(0, Math.min(100, Number(pref.kadarSisipan ?? lama.kadarSisipan ?? 25)))
  };
  tulisPengaturan('preferensi-suara-terakhir', baru);
  return baru;
}

// Normalisasi angka hingga ratusan juta/miliar untuk dibaca TTS Indonesia natural
const SATUAN = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan'];

export function angkaKeKata(n) {
  const num = Math.floor(Math.abs(Number(n) || 0));
  if (num === 0) return 'nol';
  if (num < 10) return SATUAN[num];
  if (num === 10) return 'sepuluh';
  if (num === 11) return 'sebelas';
  if (num < 20) return `${SATUAN[num - 10]} belas`;
  if (num < 100) {
    return `${SATUAN[Math.floor(num / 10)]} puluh ${num % 10 ? SATUAN[num % 10] : ''}`.trim();
  }
  if (num < 200) return `seratus ${num > 100 ? angkaKeKata(num - 100) : ''}`.trim();
  if (num < 1000) {
    return `${SATUAN[Math.floor(num / 100)]} ratus ${num % 100 ? angkaKeKata(num % 100) : ''}`.trim();
  }
  if (num < 2000) return `seribu ${num > 1000 ? angkaKeKata(num - 1000) : ''}`.trim();
  if (num < 1000000) {
    return `${angkaKeKata(Math.floor(num / 1000))} ribu ${num % 1000 ? angkaKeKata(num % 1000) : ''}`.trim();
  }
  if (num < 1000000000) {
    return `${angkaKeKata(Math.floor(num / 1000000))} juta ${num % 1000000 ? angkaKeKata(num % 1000000) : ''}`.trim();
  }
  if (num < 1000000000000) {
    return `${angkaKeKata(Math.floor(num / 1000000000))} miliar ${num % 1000000000 ? angkaKeKata(num % 1000000000) : ''}`.trim();
  }
  return String(num);
}

const NAMA_BULAN_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export function normalisasiTeksIndonesia(teks, kamusKustom = {}) {
  let out = String(teks || '');

  // 1. Format tanggal angka: DD/MM/YYYY atau DD-MM-YYYY (diproses sebelum menghapus '/')
  out = out.replace(/\b(\d{1,2})[/-](\d{1,2})[/-](\d{4})\b/g, (_, d, m, y) => {
    const bulan = NAMA_BULAN_ID[Math.max(0, Math.min(11, Number(m) - 1))] || angkaKeKata(Number(m));
    return `${angkaKeKata(Number(d))} ${bulan} ${angkaKeKata(Number(y))}`;
  });

  out = out.replace(/\s*\/\s*/g, ' ');

  // 2. Mata uang Rp (contoh: Rp 15.000, Rp2.500.000)
  out = out.replace(/Rp\.?\s*([\d.]+)(?:,(\d{1,2}))?/gi, (_, angka, sen) => {
    const bersih = angka.replace(/\./g, '');
    const dasar = `${angkaKeKata(Number(bersih))} rupiah`;
    if (sen && Number(sen) > 0) {
      return `${dasar} ${angkaKeKata(Number(sen))} sen`;
    }
    return dasar;
  });

  // 3. Format jam: 08:30, 08.30 WIB, 19:00
  out = out.replace(/\b([01]?\d|2[0-3])[:.]([0-5]\d)(?:\s*(WIB|WITA|WIT))?\b/g, (_, jam, menit, zona) => {
    const jamKata = angkaKeKata(Number(jam));
    const menitNum = Number(menit);
    const menitKata = menitNum > 0 ? ` lewat ${angkaKeKata(menitNum)}` : ' tepat';
    const zonaKata = zona ? ` ${KAMUS_PELAFALAN_BAWAAN[zona] || zona}` : '';
    return `pukul ${jamKata}${menitKata}${zonaKata}`;
  });

  // 4. Persen & desimal koma (contoh 2,5% atau 12,5)
  out = out.replace(/(\d+),(\d+)%/g, (_, a, b) => `${angkaKeKata(Number(a))} koma ${angkaKeKata(Number(b))} persen`);
  out = out.replace(/(\d+)%/g, (_, a) => `${angkaKeKata(Number(a))} persen`);
  out = out.replace(/\b(\d+),(\d+)\b/g, (_, a, b) => `${angkaKeKata(Number(a))} koma ${angkaKeKata(Number(b))}`);

  // 5. Angka ribuan bertitik (contoh: 1.500 -> seribu lima ratus)
  out = out.replace(/\b(\d{1,3}(?:\.\d{3})+)\b/g, (_, a) => angkaKeKata(Number(a.replace(/\./g, ''))));

  // 6. Angka berdiri sendiri (termasuk tahun)
  out = out.replace(/\b(\d{1,9})\b/g, (_, a) => angkaKeKata(Number(a)));

  // 7. Kamus pelafalan kustom per proyek + bawaan Indonesia lisan
  const kamusObj = Array.isArray(kamusKustom)
    ? Object.fromEntries(kamusKustom.map((k) => [k.kata || k.istilah, k.baca || k.padanan]).filter(([a]) => a))
    : kamusKustom || {};
  const gabungan = { ...KAMUS_PELAFALAN_BAWAAN, ...kamusObj };
  for (const [kata, ganti] of Object.entries(gabungan)) {
    if (!kata) continue;
    const aman = kata.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const isAkronim = /^[A-Z0-9]{2,6}$/.test(kata);
    out = out.replace(new RegExp(`\\b${aman}\\b`, isAkronim ? 'g' : 'gi'), ganti);
  }

  return out.replace(/\s+/g, ' ').trim();
}

export function estimasiDurasiNarasi(teks, rate = 1) {
  const kata = String(teks || '')
    .replace(/\s*\/\s*/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  if (!kata) return 0;
  // Rata-rata 2.5 kata per detik pada rate 1.0 + tambahan jeda tanda baca
  const tandaBaca = (String(teks || '').match(/[,;.!?]|\.\.\./g) || []).length;
  const jedaEkstra = tandaBaca * 0.14;
  const detik = kata / (2.5 * Math.max(0.5, rate || 1)) + jedaEkstra;
  return Number(Math.max(1.5, detik).toFixed(1));
}

export function petakanTokohKeSuara(tokoh) {
  if (!tokoh) return 'mas-bayu-santai';
  const kat = (tokoh.kategori || '').toLowerCase();
  const peran = `${tokoh.nama || ''} ${tokoh.peran || ''} ${tokoh.deskripsi || ''}`.toLowerCase();

  if (peran.includes('pakde') || peran.includes('kakek') || peran.includes('sesepuh') || peran.includes('mbah')) {
    return 'mbah-joyo-berat-pelan';
  }
  if (peran.includes('nenek')) return 'nenek-lastri-dongeng';
  if (peran.includes('balita') || peran.includes('murid sd') || peran.includes('adik') || peran.includes('anak') || peran.includes('ningsih') || peran.includes('kirana')) {
    return /nisa|kirana|ningsih|perempuan|adik/.test(peran) ? 'dik-nisa-penasaran' : 'bocah-raka-ceria';
  }
  if (peran.includes('robot') || peran.includes('ai')) return 'robot-asisten';
  if (peran.includes('alien')) return 'alien-penasaran';
  if (peran.includes('penyihir')) return 'penyihir-bijak';
  if (peran.includes('peri')) return 'peri-hutan';
  if (peran.includes('hantu')) return 'hantu-lucu-ramah';
  if (peran.includes('raksasa')) return 'raksasa-baik-hati';
  if (peran.includes('ibu') || peran.includes('bu ') || peran.includes('lestari') || peran.includes('wati')) {
    return 'bu-wati-keibuan';
  }
  if (peran.includes('dokter') || peran.includes('bapak') || peran.includes('pak ')) return 'pak-hendra-tegas';
  if (kat.includes('komedi')) return 'tante-rina-ekspresif';
  if (kat.includes('pelajar') || kat.includes('remaja')) return 'bang-dika-enerjik';
  if (kat.includes('bisnis')) return 'mas-bayu-santai';
  return 'mbak-sari-ramah';
}
