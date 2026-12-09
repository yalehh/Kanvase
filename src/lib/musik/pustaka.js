// Pustaka Musik Prosedural: 104 track dalam 15 kelompok dengan seed, BPM, tangga nada, dan akor

const GRUP_MUSIK = [
  { mood: 'Ceria & Santai', skala: 'mayor', bpmBase: 108, instrumen: 'ukulele', jumlah: 8 },
  { mood: 'Lo-fi & Belajar', skala: 'minor7', bpmBase: 82, instrumen: 'epiano', jumlah: 8 },
  { mood: 'Semangat & Motivasi', skala: 'mayor', bpmBase: 124, instrumen: 'synth', jumlah: 8 },
  { mood: 'Dramatis & Sinematik', skala: 'minor', bpmBase: 76, instrumen: 'strings', jumlah: 7 },
  { mood: 'Misteri & Tegang', skala: 'diminished', bpmBase: 92, instrumen: 'pad', jumlah: 7 },
  { mood: 'Lucu & Jenaka', skala: 'mayor', bpmBase: 118, instrumen: 'marimba', jumlah: 7 },
  { mood: 'Sedih & Haru', skala: 'minor', bpmBase: 68, instrumen: 'piano', jumlah: 7 },
  { mood: 'Petualangan', skala: 'mixolydian', bpmBase: 116, instrumen: 'brass', jumlah: 6 },
  { mood: 'Fantasi', skala: 'lydian', bpmBase: 96, instrumen: 'harp', jumlah: 6 },
  { mood: 'Luar Angkasa & Sci-fi', skala: 'dorian', bpmBase: 104, instrumen: 'arp', jumlah: 6 },
  { mood: 'Bisnis & Korporat', skala: 'mayor', bpmBase: 112, instrumen: 'pluck', jumlah: 6 },
  { mood: 'Berita & Informatif', skala: 'dorian', bpmBase: 120, instrumen: 'pulse', jumlah: 6 },
  { mood: 'Nostalgia & Retro 8-bit', skala: 'mayor', bpmBase: 128, instrumen: 'square', jumlah: 6 },
  { mood: 'Tradisional Nusantara', skala: 'pelog', bpmBase: 90, instrumen: 'gamelan', jumlah: 8 },
  { mood: 'Hening Latar', skala: 'pentatonik', bpmBase: 64, instrumen: 'ambient', jumlah: 8 }
];

const KATA_JUDUL = [
  'Pagi', 'Senja', 'Langkah', 'Cerita', 'Cahaya', 'Angin', 'Nusantara', 'Harapan',
  'Gelombang', 'Jejak', 'Kopi', 'Sudut', 'Riang', 'Teduh', 'Orbit', 'Serambi'
];

const TANGGA_NADA = {
  mayor: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  minor7: [0, 3, 5, 7, 10],
  pentatonik: [0, 2, 4, 7, 9],
  pelog: [0, 1, 3, 7, 8], // Pentatonik pelog sintetis bergaya Nusantara
  slendro: [0, 2, 5, 7, 9],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  diminished: [0, 1, 3, 4, 6, 7, 9, 10]
};

export const DAFTAR_TRACK_MUSIK = (() => {
  const hasil = [];
  let urut = 1;
  for (const g of GRUP_MUSIK) {
    for (let i = 0; i < g.jumlah; i++) {
      const slug = g.mood
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const skalaPakai =
        g.mood === 'Tradisional Nusantara' && i % 2 === 1 ? 'slendro' : g.skala;
      hasil.push({
        id: `${slug}-${String(i + 1).padStart(2, '0')}`,
        nama: `${g.mood.split('&')[0].trim()} ${KATA_JUDUL[(urut + i) % KATA_JUDUL.length]} #${i + 1}`,
        mood: g.mood,
        bpm: g.bpmBase + ((i * 5) % 16) - 6,
        durasiLoop: 8,
        skala: skalaPakai,
        nadaDasar: 60 + ((i * 2) % 7) - 3,
        instrumen: g.instrumen,
        intensitas: Number((0.45 + (i % 4) * 0.14).toFixed(2)),
        seed: 1000 + urut * 37,
        tag: [g.mood.toLowerCase(), g.instrumen, skalaPakai]
      });
      urut++;
    }
  }
  return hasil;
})();

export const KELOMPOK_MOOD_MUSIK = ['Semua', ...GRUP_MUSIK.map((g) => g.mood)];

export function ambilTrackMusik(id) {
  return DAFTAR_TRACK_MUSIK.find((t) => t.id === id) || DAFTAR_TRACK_MUSIK[0];
}

export function ambilFrekuensiSkala(skala, nadaDasar = 60, langkah = 0) {
  const arr = TANGGA_NADA[skala] || TANGGA_NADA.mayor;
  const oktaf = Math.floor(langkah / arr.length);
  const idx = ((langkah % arr.length) + arr.length) % arr.length;
  const midi = nadaDasar + arr[idx] + oktaf * 12;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function rekomendasiMusikUntukProyek(proyek) {
  const tujuan = proyek?.pengaturan?.tujuan || 'Ngajarin';
  const nada = proyek?.pengaturan?.nada || 'hangat';
  const gaya = proyek?.gaya?.kelompok || '';
  if (tujuan === 'Budaya' || gaya === 'Tradisional') return 'tradisional-nusantara-01';
  if (nada === 'lucu') return 'lucu-jenaka-01';
  if (nada === 'dramatis') return 'dramatis-sinematik-01';
  if (nada === 'serius') return 'berita-informatif-01';
  return 'ceria-santai-01';
}
