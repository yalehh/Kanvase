// Model Data & Registri Properti Modular: Latar "Kamar Belajar Malam Hari"
import {
  POLA_PRESET_LAMA,
  SLOT_TAMBAHAN_PRESET_LAMA,
  PROPERTI_TAMBAHAN_PRESET_LAMA
} from '../../../data/katalog-studio-latar.js';
import { acakDekorasiCerdas, buatSlotGabungan } from '../mesin-properti-prosedural.js';

export const OUTLINE_KAMAR = '#2A2420';
export const GARIS_LANTAI_KAMAR_RASIO = 0.78;

export const SLOT_KARAKTER_KAMAR = {
  kiri: { id: 'kiri', nama: 'Slot Kiri (Dekat Rak)', x: 27, y: 66.5, hadap: 'kanan' },
  tengah: { id: 'tengah', nama: 'Slot Tengah (Di Atas Karpet)', x: 45, y: 66.5, hadap: 'kanan' },
  kanan: { id: 'kanan', nama: 'Slot Kanan (Dekat Meja)', x: 74, y: 66.5, hadap: 'kiri' },
  ...(SLOT_TAMBAHAN_PRESET_LAMA['kamar-belajar-malam'] || {})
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
    hujan: false,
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
    hujan: false,
    vignetteOpasitas: 0.1,
    tingkatGelap: 0
  },
  siang: {
    id: 'siang',
    nama: 'Siang',
    ikon: '🌤️',
    dinding: '#FFFDF5',
    dindingBayang: '#F2E5CB',
    lantai: '#E49952',
    lantaiGaris: '#BD7230',
    karpet: '#2A9D8F',
    aksen: '#F6C85F',
    langitAtas: '#38BDF8',
    langitBawah: '#E0F2FE',
    tirai: '#E4572E',
    tiraiLipat: '#B53E1B',
    lampuMejaNyala: false,
    lampuHiasNyala: false,
    bintangOpasitas: 0,
    sorotMatahari: true,
    cahayaBulan: false,
    bayanganSore: false,
    hujan: false,
    vignetteOpasitas: 0.08,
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
    hujan: false,
    vignetteOpasitas: 0.22,
    tingkatGelap: 0.06
  },
  hujan: {
    id: 'hujan',
    nama: 'Hujan',
    ikon: '🌧️',
    dinding: '#E7E0D3',
    dindingBayang: '#CFC5B4',
    lantai: '#B5733D',
    lantaiGaris: '#8C5225',
    karpet: '#1F7A8C',
    aksen: '#F6C85F',
    langitAtas: '#334155',
    langitBawah: '#64748B',
    tirai: '#1E3A5F',
    tiraiLipat: '#132842',
    lampuMejaNyala: true,
    lampuHiasNyala: true,
    bintangOpasitas: 0,
    sorotMatahari: false,
    cahayaBulan: false,
    bayanganSore: false,
    hujan: true,
    vignetteOpasitas: 0.3,
    tingkatGelap: 0.1
  }
};

export const DAFTAR_PROPERTI_KAMAR = [
  { id: 'wallpaper', nama: 'Wallpaper Pola', kategori: 'Struktur & Dinding', lapisan: 'FAR', defaultX: 0, defaultY: 0, ukuran: 'besar', terkunci: true, dapatDigeser: false },
  { id: 'jendela', nama: 'Jendela Langit & Tirai', kategori: 'Struktur & Dinding', lapisan: 'FAR', defaultX: 118, defaultY: 66, ukuran: 'besar' },
  { id: 'lampuHias', nama: 'Lampu Hias (Fairy Lights)', kategori: 'Pencahayaan', lapisan: 'FAR', defaultX: 0, defaultY: 0, ukuran: 'sedang', animasi: 'lampu' },
  { id: 'poster', nama: 'Poster Dinding & Peta', kategori: 'Dekorasi & Teks', lapisan: 'FAR', defaultX: 256, defaultY: 82, ukuran: 'sedang', teksKey: 'poster' },
  { id: 'jam', nama: 'Jam Dinding', kategori: 'Dekorasi & Teks', lapisan: 'FAR', defaultX: 244, defaultY: 50, ukuran: 'kecil', animasi: 'detak' },
  { id: 'papanGabus', nama: 'Papan Gabus & Sticky Notes', kategori: 'Dekorasi & Teks', lapisan: 'FAR', defaultX: 16, defaultY: 86, ukuran: 'sedang' },
  { id: 'rakBuku', nama: 'Rak Buku Tinggi & Trofi', kategori: 'Furnitur', lapisan: 'MID', defaultX: 12, defaultY: 204, ukuran: 'besar' },
  { id: 'papanTulis', nama: 'Papan Tulis Rumus & To-Do', kategori: 'Dekorasi & Teks', lapisan: 'MID', defaultX: 242, defaultY: 168, ukuran: 'sedang', teksKey: 'papanTulisJudul' },
  { id: 'meja', nama: 'Meja Belajar Kayu', kategori: 'Furnitur', lapisan: 'MID', defaultX: 146, defaultY: 332, ukuran: 'besar' },
  { id: 'lampuMeja', nama: 'Lampu Meja & Sorot', kategori: 'Pencahayaan', lapisan: 'MID', defaultX: 164, defaultY: 274, ukuran: 'kecil', animasi: 'lampu' },
  { id: 'laptop', nama: 'Laptop Terbuka', kategori: 'Elektronik & Alat', lapisan: 'MID', defaultX: 212, defaultY: 300, ukuran: 'kecil' },
  { id: 'tumpukanBuku', nama: 'Buku Catatan & Tumpukan', kategori: 'Barang Harian', lapisan: 'MID', defaultX: 162, defaultY: 320, ukuran: 'kecil' },
  { id: 'kopi', nama: 'Gelas Kopi Beruap', kategori: 'Barang Harian', lapisan: 'MID', defaultX: 274, defaultY: 314, ukuran: 'kecil', animasi: 'uap' },
  { id: 'alatTulis', nama: 'Pensil, Headphone & HP', kategori: 'Elektronik & Alat', lapisan: 'MID', defaultX: 294, defaultY: 298, ukuran: 'kecil' },
  { id: 'kursi', nama: 'Kursi Belajar + Jaket', kategori: 'Furnitur', lapisan: 'MID', defaultX: 224, defaultY: 374, ukuran: 'sedang', tempatTokoh: { id: 'kursi', nama: 'Di Kursi Belajar', x: 64, y: 61, hadap: 'kiri' } },
  { id: 'lantai', nama: 'Lantai Papan Kayu', kategori: 'Struktur & Dinding', lapisan: 'NEAR', defaultX: 0, defaultY: 0, ukuran: 'besar', terkunci: true, dapatDigeser: false },
  { id: 'karpet', nama: 'Karpet Bulat Bermotif', kategori: 'Furnitur', lapisan: 'NEAR', defaultX: 165, defaultY: 540, ukuran: 'besar' },
  { id: 'bantal', nama: 'Bantal Duduk Lantai', kategori: 'Furnitur', lapisan: 'NEAR', defaultX: 266, defaultY: 526, ukuran: 'kecil' },
  { id: 'ransel', nama: 'Tas Ransel', kategori: 'Barang Harian', lapisan: 'NEAR', defaultX: 84, defaultY: 502, ukuran: 'kecil' },
  { id: 'kucing', nama: 'Kucing Tidur (Opsional)', kategori: 'Alam & Hewan', lapisan: 'NEAR', defaultX: 222, defaultY: 530, ukuran: 'kecil', animasi: 'napas' },
  { id: 'kertasLantai', nama: 'Kertas Berserakan', kategori: 'Barang Harian', lapisan: 'NEAR', defaultX: 108, defaultY: 556, ukuran: 'kecil' },
  { id: 'sandal', nama: 'Sandal Rumah', kategori: 'Barang Harian', lapisan: 'NEAR', defaultX: 102, defaultY: 590, ukuran: 'kecil' },
  { id: 'botolMinum', nama: 'Botol Minum Lantai', kategori: 'Barang Harian', lapisan: 'NEAR', defaultX: 222, defaultY: 578, ukuran: 'kecil' },
  { id: 'mainanKecil', nama: 'Mainan Balok Kecil', kategori: 'Barang Harian', lapisan: 'NEAR', defaultX: 256, defaultY: 584, ukuran: 'kecil' },
  { id: 'daunDepan', nama: 'Daun Tanaman Kiri Bawah', kategori: 'Alam & Hewan', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 548, ukuran: 'sedang' },
  { id: 'bukuDepan', nama: 'Tumpukan Buku Kanan Bawah', kategori: 'Barang Harian', lapisan: 'FOREGROUND', defaultX: 292, defaultY: 576, ukuran: 'kecil' },
  { id: 'vignette', nama: 'Vignette Tepi Layar', kategori: 'Pencahayaan', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, ukuran: 'besar', terkunci: true, dapatDigeser: false },
  ...(PROPERTI_TAMBAHAN_PRESET_LAMA['kamar-belajar-malam'] || [])
];

export function buatPropertiBawaanKamar() {
  const peta = {};
  for (let i = 0; i < DAFTAR_PROPERTI_KAMAR.length; i++) {
    const item = DAFTAR_PROPERTI_KAMAR[i];
    peta[item.id] = {
      tampil: true,
      dx: 0,
      dy: 0,
      skala: 1,
      rotasi: 0,
      flipH: false,
      warnaUtama: item.warnaUtama || '',
      warnaAksen: item.warnaAksen || '',
      animasiAktif: true,
      lapisan: item.lapisan || 'MID',
      urutan: i * 10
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
    polaWallpaper: 'bintik',
    parallaxAktif: true,
    tampilkanZonaAman: false,
    modeHemat: false,
    slotKarakter: 'tengah',
    teks: {
      poster: 'Fokus 25 Menit',
      papanTulisJudul: 'Target Malam',
      papanTulisBaris: ['E = mc² · Rumus', '✓ Baca 2 bab', 'Latihan 5 soal'],
      stickyNotes: ['Ujian Besok!', 'Minum air', 'Pomodoro 25m', 'Ide hook', 'Cek audio', 'Semangat!'],
      judulBuku: ['SAINS', 'KREATIF', 'CERITA', 'LOGIKA', 'SENI']
    },
    properti: buatPropertiBawaanKamar(),
    propertiKustom: []
  };
}

export function normalisasiKonfigKamarBelajar(latar) {
  const bawaan = buatKonfigKamarBelajarBawaan();
  const masuk = latar && typeof latar === 'object' ? latar : {};
  const varianKey = VARIAN_WAKTU_KAMAR[masuk.varianWaktu] ? masuk.varianWaktu : 'malam';
  const varian = VARIAN_WAKTU_KAMAR[varianKey];

  const kustom = Array.isArray(masuk.propertiKustom)
    ? masuk.propertiKustom.filter((k) => k && typeof k === 'object' && k.id).map((k) => ({ ...k, isKustom: true }))
    : [];

  const propGabung = { ...bawaan.properti };
  for (const kItem of kustom) {
    propGabung[kItem.id] = {
      tampil: true,
      dx: 0,
      dy: 0,
      skala: 1,
      rotasi: 0,
      flipH: false,
      warnaUtama: kItem.warnaUtama || '',
      warnaAksen: kItem.warnaAksen || '',
      animasiAktif: true,
      lapisan: kItem.lapisan || 'MID',
      urutan: 500
    };
  }

  if (masuk.properti && typeof masuk.properti === 'object') {
    for (const [k, v] of Object.entries(masuk.properti)) {
      if (propGabung[k] && v && typeof v === 'object') {
        propGabung[k] = {
          tampil: v.tampil !== false,
          dx: Number(v.dx || 0),
          dy: Number(v.dy || 0),
          skala: Math.max(0.4, Math.min(2.2, Number(v.skala || 1))),
          rotasi: Number(v.rotasi || 0),
          flipH: Boolean(v.flipH),
          warnaUtama: typeof v.warnaUtama === 'string' ? v.warnaUtama : propGabung[k].warnaUtama || '',
          warnaAksen: typeof v.warnaAksen === 'string' ? v.warnaAksen : propGabung[k].warnaAksen || '',
          animasiAktif: v.animasiAktif !== false,
          lapisan: ['FAR', 'MID', 'NEAR', 'FOREGROUND'].includes(v.lapisan) ? v.lapisan : propGabung[k].lapisan,
          urutan: Number.isFinite(Number(v.urutan)) ? Number(v.urutan) : propGabung[k].urutan
        };
      }
    }
  }

  const polaValid = (POLA_PRESET_LAMA['kamar-belajar-malam'] || []).some((p) => p.id === masuk.polaWallpaper);
  const slotMap = buatSlotGabungan(SLOT_KARAKTER_KAMAR, DAFTAR_PROPERTI_KAMAR, { properti: propGabung, propertiKustom: kustom });

  return {
    ...bawaan,
    ...masuk,
    preset: 'kamar-belajar-malam',
    varianWaktu: varianKey,
    warnaDinding: masuk.warnaDinding || varian.dinding,
    warnaLantai: masuk.warnaLantai || varian.lantai,
    warnaKarpet: masuk.warnaKarpet || varian.karpet,
    warnaAksen: masuk.warnaAksen || varian.aksen,
    polaWallpaper: polaValid ? masuk.polaWallpaper : 'bintik',
    parallaxAktif: masuk.parallaxAktif !== false,
    tampilkanZonaAman: Boolean(masuk.tampilkanZonaAman),
    tampilkanGarisLantai: Boolean(masuk.tampilkanGarisLantai),
    modeHemat: Boolean(masuk.modeHemat),
    slotKarakter: slotMap[masuk.slotKarakter] ? masuk.slotKarakter : 'tengah',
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
    properti: propGabung,
    propertiKustom: kustom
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
  const hasil = acakDekorasiCerdas(
    norm,
    DAFTAR_PROPERTI_KAMAR,
    VARIAN_WAKTU_KAMAR,
    POLA_PRESET_LAMA['kamar-belajar-malam'] || [],
    rng,
    { lantaiY: Math.round(640 * GARIS_LANTAI_KAMAR_RASIO) }
  );
  const paletDinding = ['#F4E8D2', '#FBF6EC', '#F7DEC3', '#EDE2D3', '#E9EFE8'];
  const paletLantai = ['#C78A52', '#D9A066', '#B8743F', '#A86F44'];
  const paletKarpet = ['#E4572E', '#1F7A8C', '#235699', '#D97706', '#588157'];
  const sloganPoster = ['Fokus 25 Menit', 'Belajar Pelan-Pelan', 'Catat Ide Baru!', 'Selangkah Lagi'];

  return {
    ...hasil,
    warnaDinding: pilih(paletDinding),
    warnaLantai: pilih(paletLantai),
    warnaKarpet: pilih(paletKarpet),
    teks: {
      ...hasil.teks,
      poster: pilih(sloganPoster)
    }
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
  return `<g data-kamar-prop="${id}" data-latar-prop="${id}" transform="${tf}">${kontenSvg}</g>`;
}

export function escTeksSvg(t) {
  return String(t || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
