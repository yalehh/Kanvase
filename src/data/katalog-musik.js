// Data terpisah: Katalog Musik Prosedural (>= 210 trek lintas 14 genre termasuk Nusantara & modern).

const GRUP_MUSIK_DATA = [
  { mood: 'Gamelan Pentatonik', skala: 'pelog', bpmBase: 88, instrumen: 'gamelan', jumlah: 16, gayaRitme: 'nusantara' },
  { mood: 'Kendang & Jaipong', skala: 'slendro', bpmBase: 108, instrumen: 'kendang', jumlah: 15, gayaRitme: 'jaipong' },
  { mood: 'Keroncong', skala: 'mayor', bpmBase: 78, instrumen: 'keroncong', jumlah: 15, gayaRitme: 'keroncong' },
  { mood: 'Dangdut Koplo Ringan', skala: 'minor', bpmBase: 126, instrumen: 'koplo', jumlah: 15, gayaRitme: 'koplo' },
  { mood: 'Pop Akustik', skala: 'mayor', bpmBase: 104, instrumen: 'akustik', jumlah: 16, gayaRitme: 'pop' },
  { mood: 'Lo-fi Santai', skala: 'minor7', bpmBase: 80, instrumen: 'epiano', jumlah: 16, gayaRitme: 'lofi' },
  { mood: 'Orkestral Sinematik', skala: 'minor', bpmBase: 76, instrumen: 'strings', jumlah: 15, gayaRitme: 'sinematik' },
  { mood: 'Elektronik Hangat', skala: 'dorian', bpmBase: 114, instrumen: 'synth', jumlah: 15, gayaRitme: 'elektronik' },
  { mood: 'Rock Ringan', skala: 'mixolydian', bpmBase: 122, instrumen: 'gitar-rock', jumlah: 15, gayaRitme: 'rock' },
  { mood: 'Jazz Santai', skala: 'minor7', bpmBase: 94, instrumen: 'jazz-piano', jumlah: 15, gayaRitme: 'jazz' },
  { mood: 'Musik Anak Ceria', skala: 'mayor', bpmBase: 112, instrumen: 'celesta', jumlah: 15, gayaRitme: 'anak' },
  { mood: 'Ambient', skala: 'lydian', bpmBase: 64, instrumen: 'ambient', jumlah: 15, gayaRitme: 'ambient' },
  { mood: 'Horor Ringan', skala: 'diminished', bpmBase: 86, instrumen: 'pad-gelap', jumlah: 14, gayaRitme: 'horor' },
  { mood: 'Musik Komedi', skala: 'mayor', bpmBase: 118, instrumen: 'marimba', jumlah: 15, gayaRitme: 'komedi' }
];

const KATA_JUDUL_MUSIK = [
  'Pagi', 'Senja', 'Langkah', 'Cerita', 'Cahaya', 'Angin', 'Nusantara', 'Harapan',
  'Gelombang', 'Jejak', 'Kopi', 'Sudut', 'Riang', 'Teduh', 'Orbit', 'Serambi',
  'Pelangi', 'Desa', 'Gang', 'Sawah', 'Bulan', 'Rintik', 'Bintang', 'Mentari'
];

export const TANGGA_NADA_DATA = {
  mayor: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  minor7: [0, 3, 5, 7, 10],
  pentatonik: [0, 2, 4, 7, 9],
  pelog: [0, 1, 3, 7, 8],
  slendro: [0, 2, 5, 7, 9],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  diminished: [0, 1, 3, 4, 6, 7, 9, 10]
};

export const DAFTAR_TRACK_MUSIK_DATA = (() => {
  const hasil = [];
  let urut = 1;
  for (const g of GRUP_MUSIK_DATA) {
    for (let i = 0; i < g.jumlah; i++) {
      const slug = g.mood
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const skalaPakai =
        g.mood === 'Gamelan Pentatonik' && i % 2 === 1 ? 'slendro' : g.skala;
      const kata1 = KATA_JUDUL_MUSIK[(urut + i) % KATA_JUDUL_MUSIK.length];
      const kata2 = KATA_JUDUL_MUSIK[(urut * 3 + i) % KATA_JUDUL_MUSIK.length];
      hasil.push({
        id: `${slug}-${String(i + 1).padStart(2, '0')}`,
        nama: `${g.mood.split('&')[0].trim()} — ${kata1} ${kata2} #${i + 1}`,
        mood: g.mood,
        gayaRitme: g.gayaRitme,
        bpm: g.bpmBase + ((i * 5) % 18) - 7,
        durasiLoop: 8,
        skala: skalaPakai,
        nadaDasar: 58 + ((i * 2) % 9) - 2,
        instrumen: g.instrumen,
        intensitas: Number((0.46 + (i % 4) * 0.13).toFixed(2)),
        seed: 2000 + urut * 53,
        tag: [g.mood.toLowerCase(), g.instrumen, skalaPakai, g.gayaRitme]
      });
      urut++;
    }
  }
  return hasil;
})();

export const KELOMPOK_MOOD_MUSIK_DATA = ['Semua', ...GRUP_MUSIK_DATA.map((g) => g.mood)];

// Pemetaan ID lama agar template/proyek lama langsung memutar genre yang setara
export const ALIAS_TRACK_LAMA = {
  'ceria-santai-01': 'pop-akustik-01',
  'ceria-santai-02': 'pop-akustik-02',
  'ceria-pagi-01': 'pop-akustik-03',
  'tradisional-nusantara-01': 'gamelan-pentatonik-01',
  'tradisional-nusantara-02': 'kendang-jaipong-01',
  'fantasi-01': 'musik-anak-ceria-01',
  'fantasi-02': 'ambient-02',
  'lucu-jenaka-01': 'musik-komedi-01',
  'lucu-jenaka-02': 'musik-komedi-02',
  'misteri-tegang-01': 'horor-ringan-01',
  'misteri-tegang-02': 'horor-ringan-02',
  'dramatis-sinematik-01': 'orkestral-sinematik-01',
  'sedih-haru-01': 'orkestral-sinematik-02',
  'sedih-haru-02': 'keroncong-01',
  'hening-latar-01': 'ambient-01',
  'hening-latar-02': 'ambient-03',
  'berita-informatif-01': 'elektronik-hangat-01'
};
