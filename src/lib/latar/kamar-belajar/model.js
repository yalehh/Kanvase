// Model Data & Registri Properti Modular: Latar "Kamar Belajar Malam Hari"
// Panduan singkat menambah properti baru:
// 1. Daftarkan entri baru di DAFTAR_PROPERTI_KAMAR (tentukan id, nama, lapisan, x, y bawaan).
// 2. Buat fungsi renderer SVG di file komponen lapisan terkait (komponen-far.js / komponen-mid.js / komponen-near-fg.js).
// 3. Hubungkan id properti ke peta komponen di index.js. Otomatis muncul di editor toggle/drag/skala/rotasi/flip!

export const OUTLINE_KAMAR = '#2A2420';
export const GARIS_LANTAI_KAMAR_RASIO = 0.78;

export const SLOT_KARAKTER_KAMAR = {
  kiri: { id: 'kiri', nama: 'Slot Kiri (Dekat Rak)', x: 27, y: 66.5, hadap: 'kanan' },
  tengah: { id: 'tengah', nama: 'Slot Tengah (Di Atas Karpet)', x: 45, y: 66.5, hadap: 'kanan' },
  kanan: { id: 'kanan', nama: 'Slot Kanan (Dekat Meja)', x: 74, y: 66.5, hadap: 'kiri' }
};

export const VARIAN_WAKTU_KAMAR = {
  malam: {
    id: 'malam',
    nama: 'Malam',
    ikon: '🌙',
    dinding: '#FCF0D6',
    dindingBayang: '#EBD3AA',
    lantai: '#DE8E46',
    lantaiGaris: '#B46627',
    karpet: '#EC5328',
    aksen: '#F6C85F',
    langitAtas: '#10214B',
    langitBawah: '#254384',
    tirai: '#1C8296',
    tiraiLipat: '#135E6E',
    lampuMejaNyala: true,
    lampuHiasNyala: true,
    bintangOpasitas: 1,
    sorotMatahari: false,
    cahayaBulan: true,
    bayanganSore: false,
    vignetteOpasitas: 0.34,
    tingkatGelap: 0.12
  },
  pagi: {
    id: 'pagi',
    nama: 'Pagi',
    ikon: '☀️',
    dinding: '#FFF9EA',
    dindingBayang: '#F1DFBA',
    lantai: '#EA9D54',
    lantaiGaris: '#C27432',
    karpet: '#1D8A9E',
    aksen: '#F6C85F',
    langitAtas: '#56A9F0',
    langitBawah: '#C4E8FC',
    tirai: '#EC5328',
    tiraiLipat: '#C23D17',
    lampuMejaNyala: false,
    lampuHiasNyala: false,
    bintangOpasitas: 0,
    sorotMatahari: true,
    cahayaBulan: false,
    bayanganSore: false,
    vignetteOpasitas: 0.1,
    tingkatGelap: 0
  },
  sore: {
    id: 'sore',
    nama: 'Sore',
    ikon: '🌇',
    dinding: '#FCE1BE',
    dindingBayang: '#EBC08E',
    lantai: '#D67E3E',
    lantaiGaris: '#A85821',
    karpet: '#2B6CB8',
    aksen: '#F6A84C',
    langitAtas: '#C94435',
    langitBawah: '#F9CA5C',
    tirai: '#9B3E28',
    tiraiLipat: '#722A19',
    lampuMejaNyala: true,
    lampuHiasNyala: true,
    bintangOpasitas: 0.25,
    sorotMatahari: false,
    cahayaBulan: false,
    bayanganSore: true,
    vignetteOpasitas: 0.22,
    tingkatGelap: 0.06
  }
};

export const DAFTAR_PROPERTI_KAMAR = [
  { id: 'wallpaper', nama: 'Wallpaper Pola', lapisan: 'FAR', defaultX: 0, defaultY: 0, dapatDigeser: false },
  { id: 'jendela', nama: 'Jendela Langit & Tirai', lapisan: 'FAR', defaultX: 118, defaultY: 66 },
  { id: 'lampuHias', nama: 'Lampu Hias (Fairy Lights)', lapisan: 'FAR', defaultX: 0, defaultY: 0 },
  { id: 'poster', nama: 'Poster Dinding & Peta', lapisan: 'FAR', defaultX: 256, defaultY: 82 },
  { id: 'jam', nama: 'Jam Dinding', lapisan: 'FAR', defaultX: 244, defaultY: 50 },
  { id: 'papanGabus', nama: 'Papan Gabus & Sticky Notes', lapisan: 'FAR', defaultX: 16, defaultY: 86 },
  { id: 'rakBuku', nama: 'Rak Buku Tinggi & Trofi', lapisan: 'MID', defaultX: 12, defaultY: 204 },
  { id: 'papanTulis', nama: 'Papan Tulis Rumus & To-Do', lapisan: 'MID', defaultX: 242, defaultY: 168 },
  { id: 'meja', nama: 'Meja Belajar Kayu', lapisan: 'MID', defaultX: 146, defaultY: 332 },
  { id: 'lampuMeja', nama: 'Lampu Meja & Sorot', lapisan: 'MID', defaultX: 164, defaultY: 274 },
  { id: 'laptop', nama: 'Laptop Terbuka', lapisan: 'MID', defaultX: 212, defaultY: 300 },
  { id: 'tumpukanBuku', nama: 'Buku Catatan & Tumpukan', lapisan: 'MID', defaultX: 162, defaultY: 320 },
  { id: 'kopi', nama: 'Gelas Kopi Beruap', lapisan: 'MID', defaultX: 274, defaultY: 314 },
  { id: 'alatTulis', nama: 'Pensil, Headphone & HP', lapisan: 'MID', defaultX: 294, defaultY: 298 },
  { id: 'kursi', nama: 'Kursi Belajar + Jaket', lapisan: 'MID', defaultX: 224, defaultY: 374 },
  { id: 'lantai', nama: 'Lantai Papan Kayu', lapisan: 'NEAR', defaultX: 0, defaultY: 0, dapatDigeser: false },
  { id: 'karpet', nama: 'Karpet Bulat Bermotif', lapisan: 'NEAR', defaultX: 165, defaultY: 540 },
  { id: 'bantal', nama: 'Bantal Duduk Lantai', lapisan: 'NEAR', defaultX: 266, defaultY: 526 },
  { id: 'ransel', nama: 'Tas Ransel', lapisan: 'NEAR', defaultX: 84, defaultY: 502 },
  { id: 'kucing', nama: 'Kucing Tidur (Opsional)', lapisan: 'NEAR', defaultX: 222, defaultY: 530 },
  { id: 'kertasLantai', nama: 'Kertas Berserakan', lapisan: 'NEAR', defaultX: 108, defaultY: 556 },
  { id: 'sandal', nama: 'Sandal Rumah', lapisan: 'NEAR', defaultX: 102, defaultY: 590 },
  { id: 'botolMinum', nama: 'Botol Minum Lantai', lapisan: 'NEAR', defaultX: 222, defaultY: 578 },
  { id: 'mainanKecil', nama: 'Mainan Balok Kecil', lapisan: 'NEAR', defaultX: 256, defaultY: 584 },
  { id: 'daunDepan', nama: 'Daun Tanaman Kiri Bawah', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 548 },
  { id: 'bukuDepan', nama: 'Tumpukan Buku Kanan Bawah', lapisan: 'FOREGROUND', defaultX: 292, defaultY: 576 },
  { id: 'vignette', nama: 'Vignette Tepi Layar', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, dapatDigeser: false }
];

export function buatPropertiBawaanKamar() {
  const peta = {};
  for (const item of DAFTAR_PROPERTI_KAMAR) {
    peta[item.id] = {
      tampil: true,
      dx: 0,
      dy: 0,
      skala: 1,
      rotasi: 0,
      flipH: false
    };
  }
  return peta;
}

export function buatKonfigKamarBelajarBawaan() {
  const varian = VARIAN_WAKTU_KAMAR.malam;
  return {
    preset: 'kamar-belajar-malam',
    varianWaktu: 'malam',
    warnaDinding: varian.dinding,
    warnaLantai: varian.lantai,
    warnaKarpet: varian.karpet,
    warnaAksen: varian.aksen,
    polaWallpaper: 'bintik', // 'bintik' | 'garis'
    parallaxAktif: true,
    tampilkanZonaAman: false,
    slotKarakter: 'tengah',
    teks: {
      poster: 'Fokus 25 Menit',
      papanTulisJudul: 'Target Malam',
      papanTulisBaris: ['E = mc² · Rumus', '✓ Baca 2 bab', 'Latihan 5 soal'],
      stickyNotes: ['Ujian Besok!', 'Minum air', 'Pomodoro 25m', 'Ide hook', 'Cek audio', 'Semangat!'],
      judulBuku: ['SAINS', 'KREATIF', 'CERITA', 'LOGIKA', 'SENI']
    },
    properti: buatPropertiBawaanKamar()
  };
}

export function normalisasiKonfigKamarBelajar(latar) {
  const bawaan = buatKonfigKamarBelajarBawaan();
  const masuk = latar && typeof latar === 'object' ? latar : {};
  const varianKey = VARIAN_WAKTU_KAMAR[masuk.varianWaktu] ? masuk.varianWaktu : 'malam';
  const varian = VARIAN_WAKTU_KAMAR[varianKey];

  const propGabung = { ...bawaan.properti };
  if (masuk.properti && typeof masuk.properti === 'object') {
    for (const [k, v] of Object.entries(masuk.properti)) {
      if (propGabung[k] && v && typeof v === 'object') {
        propGabung[k] = {
          tampil: v.tampil !== false,
          dx: Number(v.dx || 0),
          dy: Number(v.dy || 0),
          skala: Math.max(0.4, Math.min(2.2, Number(v.skala || 1))),
          rotasi: Number(v.rotasi || 0),
          flipH: Boolean(v.flipH)
        };
      }
    }
  }

  return {
    ...bawaan,
    ...masuk,
    preset: 'kamar-belajar-malam',
    varianWaktu: varianKey,
    warnaDinding: masuk.warnaDinding || varian.dinding,
    warnaLantai: masuk.warnaLantai || varian.lantai,
    warnaKarpet: masuk.warnaKarpet || varian.karpet,
    warnaAksen: masuk.warnaAksen || varian.aksen,
    polaWallpaper: masuk.polaWallpaper === 'garis' ? 'garis' : 'bintik',
    parallaxAktif: masuk.parallaxAktif !== false,
    tampilkanZonaAman: Boolean(masuk.tampilkanZonaAman),
    slotKarakter: SLOT_KARAKTER_KAMAR[masuk.slotKarakter] ? masuk.slotKarakter : 'tengah',
    teks: {
      poster: String(masuk.teks?.poster ?? bawaan.teks.poster),
      papanTulisJudul: String(masuk.teks?.papanTulisJudul ?? bawaan.teks.papanTulisJudul),
      papanTulisBaris: Array.isArray(masuk.teks?.papanTulisBaris) && masuk.teks.papanTulisBaris.length
        ? masuk.teks.papanTulisBaris.slice(0, 3).map(String)
        : bawaan.teks.papanTulisBaris,
      stickyNotes: Array.isArray(masuk.teks?.stickyNotes) && masuk.teks.stickyNotes.length
        ? masuk.teks.stickyNotes.map(String)
        : bawaan.teks.stickyNotes,
      judulBuku: Array.isArray(masuk.teks?.judulBuku) && masuk.teks.judulBuku.length
        ? masuk.teks.judulBuku.map(String)
        : bawaan.teks.judulBuku
    },
    properti: propGabung
  };
}

export function terapkanVarianWaktuKamar(cfg, varianWaktu) {
  const key = VARIAN_WAKTU_KAMAR[varianWaktu] ? varianWaktu : 'malam';
  const v = VARIAN_WAKTU_KAMAR[key];
  const norm = normalisasiKonfigKamarBelajar(cfg);
  return {
    ...norm,
    varianWaktu: key,
    warnaDinding: v.dinding,
    warnaLantai: v.lantai,
    warnaKarpet: v.karpet,
    warnaAksen: v.aksen
  };
}

export function acakDekorasiKamar(cfg, rng = Math.random) {
  const norm = normalisasiKonfigKamarBelajar(cfg);
  const pilih = (arr) => arr[Math.floor(rng() * arr.length)];
  const paletDinding = ['#F4E8D2', '#FBF6EC', '#F7DEC3', '#EDE2D3', '#E9EFE8'];
  const paletLantai = ['#C78A52', '#D9A066', '#B8743F', '#A86F44'];
  const paletKarpet = ['#E4572E', '#1F7A8C', '#235699', '#D97706', '#588157'];
  const paletAksen = ['#F6C85F', '#2A9D8F', '#E4572E', '#F4A261'];
  const sloganPoster = ['Fokus 25 Menit', 'Belajar Pelan-Pelan', 'Catat Ide Baru!', 'Selangkah Lagi'];

  const nextProp = structuredClone(norm.properti);
  for (const key of ['poster', 'papanGabus', 'bantal', 'ransel', 'kucing', 'kertasLantai', 'lampuHias']) {
    nextProp[key].tampil = rng() > 0.18;
    nextProp[key].dx = Math.round((rng() - 0.5) * 14);
    nextProp[key].dy = Math.round((rng() - 0.5) * 8);
    nextProp[key].rotasi = Math.round((rng() - 0.5) * 6);
  }
  nextProp.kucing.flipH = rng() > 0.5;
  nextProp.ransel.flipH = rng() > 0.5;

  return {
    ...norm,
    warnaDinding: pilih(paletDinding),
    warnaLantai: pilih(paletLantai),
    warnaKarpet: pilih(paletKarpet),
    warnaAksen: pilih(paletAksen),
    polaWallpaper: rng() > 0.5 ? 'bintik' : 'garis',
    teks: {
      ...norm.teks,
      poster: pilih(sloganPoster)
    },
    properti: nextProp
  };
}

export function resetDekorasiKamar(varianWaktu = 'malam') {
  const base = buatKonfigKamarBelajarBawaan();
  return terapkanVarianWaktuKamar(base, varianWaktu);
}

export function buatWrapperProperti(id, cfgProp, cx, cy, kontenSvg, parallaxPx = 0) {
  if (cfgProp && cfgProp.tampil === false) return '';
  const dx = Number(cfgProp?.dx || 0) + parallaxPx;
  const dy = Number(cfgProp?.dy || 0);
  const skala = Number(cfgProp?.skala ?? 1);
  const rotasi = Number(cfgProp?.rotasi || 0);
  const flip = cfgProp?.flipH ? -1 : 1;

  const tf = `translate(${(cx + dx).toFixed(2)}, ${(cy + dy).toFixed(2)}) rotate(${rotasi.toFixed(1)}) scale(${(flip * skala).toFixed(3)}, ${skala.toFixed(3)}) translate(${(-cx).toFixed(2)}, ${(-cy).toFixed(2)})`;
  return `<g data-kamar-prop="${id}" transform="${tf}">${kontenSvg}</g>`;
}

export function escTeksSvg(t) {
  return String(t || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
