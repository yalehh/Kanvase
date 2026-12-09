// Pustaka Suara: 84 preset suara, normalisasi teks Indonesia, estimasi durasi, dan pemetaan tokoh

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

export const DAFTAR_PRESET_SUARA = KELOMPOK_PRESET.flatMap((g) =>
  g.variasi.map(([nama, rate, pitch, jeda, efek]) => ({
    id: buatId(nama),
    nama,
    kelompok: g.kelompok,
    rate,
    pitch,
    jeda,
    efek
  }))
);

export function ambilPresetSuara(id) {
  return DAFTAR_PRESET_SUARA.find((p) => p.id === id) || DAFTAR_PRESET_SUARA[0];
}

// Normalisasi angka & singkatan Indonesia sebelum dibaca TTS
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
  return String(num);
}

const SINGKATAN_BAKU = {
  dll: 'dan lain-lain',
  dsb: 'dan sebagainya',
  yg: 'yang',
  dgn: 'dengan',
  utk: 'untuk',
  sdh: 'sudah',
  blm: 'belum',
  krn: 'karena',
  kpd: 'kepada',
  UMKM: 'U M K M',
  AI: 'A I',
  HP: 'ha pe',
  SD: 'es de',
  SMP: 'es em pe',
  SMA: 'es em a'
};

export function normalisasiTeksIndonesia(teks, kamusKustom = {}) {
  let out = String(teks || '').replace(/\s*\/\s*/g, ' ');
  // Mata uang Rp
  out = out.replace(/Rp\s?([\d.]+)/gi, (_, angka) => {
    const bersih = angka.replace(/\./g, '');
    return `${angkaKeKata(Number(bersih))} rupiah`;
  });
  // Persen
  out = out.replace(/(\d+)%/g, (_, a) => `${angkaKeKata(Number(a))} persen`);
  // Angka berdiri sendiri (termasuk tahun)
  out = out.replace(/\b(\d{1,6})\b/g, (_, a) => angkaKeKata(Number(a)));
  // Kamus pelafalan kustom + singkatan
  const gabungan = { ...SINGKATAN_BAKU, ...kamusKustom };
  for (const [kata, ganti] of Object.entries(gabungan)) {
    if (!kata) continue;
    const aman = kata.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`\\b${aman}\\b`, 'g'), ganti);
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
  // Rata-rata 2.5 kata per detik pada rate 1.0
  const detik = kata / (2.5 * Math.max(0.5, rate || 1));
  return Number(Math.max(1.5, detik).toFixed(1));
}

export function petakanTokohKeSuara(tokoh) {
  if (!tokoh) return 'narator-hangat';
  const kat = (tokoh.kategori || '').toLowerCase();
  const peran = (tokoh.peran || '').toLowerCase();

  if (peran.includes('kakek') || peran.includes('sesepuh')) return 'kakek-bijak';
  if (peran.includes('nenek')) return 'nenek-sabar';
  if (peran.includes('balita') || peran.includes('murid sd') || peran.includes('adik')) return 'anak-ceria';
  if (peran.includes('robot') || peran.includes('ai')) return 'robot-asisten';
  if (peran.includes('alien')) return 'alien-penasaran';
  if (peran.includes('penyihir')) return 'penyihir-bijak';
  if (peran.includes('peri')) return 'peri-hutan';
  if (peran.includes('hantu')) return 'hantu-lucu-ramah';
  if (peran.includes('raksasa')) return 'raksasa-baik-hati';
  if (peran.includes('dokter')) return 'dokter-menjelaskan';
  if (peran.includes('ibu')) return 'ibu-hangat';
  if (peran.includes('bapak')) return 'bapak-tegas';
  if (kat.includes('komedi')) return 'tukang-ngeyel';
  if (kat.includes('pelajar')) return 'remaja-bersemangat';
  if (kat.includes('bisnis')) return 'pengusaha-umkm-ramah';
  return 'narator-santais'.replace('santais', 'santai');
}
