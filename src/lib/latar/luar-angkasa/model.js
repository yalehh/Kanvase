// Model Data & Registri Properti Modular: Latar "Luar Angkasa"
import {
  POLA_PRESET_LAMA,
  SLOT_TAMBAHAN_PRESET_LAMA,
  PROPERTI_TAMBAHAN_PRESET_LAMA
} from '../../../data/katalog-studio-latar.js';
import { acakDekorasiCerdas, buatSlotGabungan } from '../mesin-properti-prosedural.js';

export const OUTLINE_ANGKASA = '#2A2420';
export const GARIS_LANTAI_ANGKASA_RASIO = 0.78;

export const SLOT_KARAKTER_ANGKASA = {
  kiri: { id: 'kiri', nama: 'Slot Kiri (Dekat Bendera)', x: 25, y: 66.5, hadap: 'kanan' },
  tengah: { id: 'tengah', nama: 'Slot Tengah (Permukaan Bulan)', x: 48, y: 66.5, hadap: 'kanan' },
  kanan: { id: 'kanan', nama: 'Slot Kanan (Dekat Rover)', x: 74, y: 66.5, hadap: 'kiri' },
  ...(SLOT_TAMBAHAN_PRESET_LAMA['luar-angkasa'] || {})
};

export const VARIAN_WAKTU_ANGKASA = {
  malam: {
    id: 'malam',
    nama: 'Kosmik',
    ikon: '🪐',
    langitAtas: '#160B3B',
    langitBawah: '#1B2D6E',
    warnaPermukaan: '#D8D3E8',
    warnaPlanet: '#F97316',
    warnaAksen: '#4ADE80',
    nebulaOpasitas: 0.25,
    lampuNyala: true,
    vignetteOpasitas: 0.28
  },
  aurora: {
    id: 'aurora',
    nama: 'Aurora Nebula',
    ikon: '✨',
    langitAtas: '#1B1145',
    langitBawah: '#0F4C5C',
    warnaPermukaan: '#CBD5E1',
    warnaPlanet: '#EC4899',
    warnaAksen: '#F6C85F',
    nebulaOpasitas: 0.45,
    lampuNyala: true,
    vignetteOpasitas: 0.24
  },
  pagi: {
    id: 'pagi',
    nama: 'Terbit Surya',
    ikon: '☀️',
    langitAtas: '#1E1B4B',
    langitBawah: '#0284C7',
    warnaPermukaan: '#E2E8F0',
    warnaPlanet: '#FACC15',
    warnaAksen: '#38BDF8',
    nebulaOpasitas: 0.3,
    lampuNyala: false,
    vignetteOpasitas: 0.16
  },
  sore: {
    id: 'sore',
    nama: 'Senja Mars',
    ikon: '🌇',
    langitAtas: '#450A0A',
    langitBawah: '#9A3412',
    warnaPermukaan: '#FDBA74',
    warnaPlanet: '#EA580C',
    warnaAksen: '#F6C85F',
    nebulaOpasitas: 0.35,
    lampuNyala: true,
    vignetteOpasitas: 0.22
  }
};

export const DAFTAR_PROPERTI_ANGKASA = [
  { id: 'langitAngkasa', nama: 'Langit Kosmik & 30 Bintang Berkedip', kategori: 'Struktur & Dinding', lapisan: 'FAR', defaultX: 0, defaultY: 0, ukuran: 'besar', terkunci: true, dapatDigeser: false },
  { id: 'galaksiSpiral', nama: 'Galaksi Spiral', kategori: 'Alam & Hewan', lapisan: 'FAR', defaultX: 48, defaultY: 54, ukuran: 'sedang' },
  { id: 'planetCincin', nama: 'Planet Bercincin Berputar', kategori: 'Alam & Hewan', lapisan: 'FAR', defaultX: 254, defaultY: 84, ukuran: 'sedang', animasi: 'melayang' },
  { id: 'bulanKawah', nama: 'Bulan Berkawah di Langit', kategori: 'Alam & Hewan', lapisan: 'FAR', defaultX: 120, defaultY: 48, ukuran: 'sedang' },
  { id: 'kometMelintas', nama: 'Komet Melintas', kategori: 'Pencahayaan', lapisan: 'FAR', defaultX: 0, defaultY: 112, ukuran: 'kecil', animasi: 'melayang', dapatDigeser: false },
  { id: 'stasiunAntariksa', nama: 'Stasiun Antariksa Kecil', kategori: 'Elektronik & Alat', lapisan: 'MID', defaultX: 22, defaultY: 186, ukuran: 'sedang', animasi: 'melayang' },
  { id: 'satelit', nama: 'Satelit Mengorbit', kategori: 'Elektronik & Alat', lapisan: 'MID', defaultX: 284, defaultY: 226, ukuran: 'kecil', animasi: 'melayang' },
  { id: 'planetLucu', nama: 'Planet Kecil Berwajah Lucu', kategori: 'Alam & Hewan', lapisan: 'MID', defaultX: 280, defaultY: 318, ukuran: 'sedang' },
  { id: 'asteroidMelayang', nama: 'Asteroid Melayang', kategori: 'Alam & Hewan', lapisan: 'MID', defaultX: 120, defaultY: 220, ukuran: 'kecil', animasi: 'melayang', dapatDigeser: false },
  { id: 'roketKartun', nama: 'Roket Kartun Bergetar & Api', kategori: 'Elektronik & Alat', lapisan: 'MID', defaultX: 38, defaultY: 274, ukuran: 'besar', animasi: 'api' },
  { id: 'panelKontrol', nama: 'Panel Kontrol Lampu & Teks', kategori: 'Dekorasi & Teks', lapisan: 'MID', defaultX: 224, defaultY: 382, ukuran: 'sedang', teksKey: 'panelJudul', animasi: 'lampu' },
  { id: 'permukaanBulan', nama: 'Permukaan Bulan Berkawah', kategori: 'Struktur & Dinding', lapisan: 'NEAR', defaultX: 0, defaultY: 0, ukuran: 'besar', terkunci: true, dapatDigeser: false },
  { id: 'benderaBulan', nama: 'Bendera Kecil di Bulan', kategori: 'Dekorasi & Teks', lapisan: 'NEAR', defaultX: 40, defaultY: 472, ukuran: 'kecil', teksKey: 'benderaTeks', animasi: 'tirai' },
  { id: 'batuBulan', nama: 'Batu Bulan & Kawah Kecil', kategori: 'Alam & Hewan', lapisan: 'NEAR', defaultX: 132, defaultY: 564, ukuran: 'kecil' },
  { id: 'jejakKaki', nama: 'Jejak Kaki Astronot', kategori: 'Dekorasi & Teks', lapisan: 'NEAR', defaultX: 110, defaultY: 522, ukuran: 'kecil', dapatDigeser: false },
  { id: 'roverMini', nama: 'Rover Mini Penjelajah', kategori: 'Elektronik & Alat', lapisan: 'NEAR', defaultX: 256, defaultY: 500, ukuran: 'sedang', animasi: 'melayang' },
  { id: 'bintangJatuh', nama: 'Bintang Jatuh & Debu Bintang', kategori: 'Pencahayaan', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, ukuran: 'kecil', animasi: 'melayang', dapatDigeser: false },
  { id: 'kawahDepan', nama: 'Kawah Besar di Sudut Depan', kategori: 'Alam & Hewan', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 558, ukuran: 'sedang', dapatDigeser: false },
  { id: 'kristalBercahaya', nama: 'Kristal Kosmik Bercahaya', kategori: 'Pencahayaan', lapisan: 'FOREGROUND', defaultX: 286, defaultY: 556, ukuran: 'kecil', animasi: 'lampu' },
  { id: 'vignette', nama: 'Vignette Kosmik', kategori: 'Pencahayaan', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, ukuran: 'besar', terkunci: true, dapatDigeser: false },
  ...(PROPERTI_TAMBAHAN_PRESET_LAMA['luar-angkasa'] || [])
];

export function buatPropertiBawaanAngkasa() {
  const peta = {};
  for (let i = 0; i < DAFTAR_PROPERTI_ANGKASA.length; i++) {
    const item = DAFTAR_PROPERTI_ANGKASA[i];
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

export function buatKonfigLuarAngkasaBawaan() {
  const v = VARIAN_WAKTU_ANGKASA.malam;
  return {
    preset: 'luar-angkasa',
    varianWaktu: 'malam',
    warnaDinding: v.langitAtas,
    warnaLantai: v.warnaPermukaan,
    warnaPlanet: v.warnaPlanet,
    warnaAksen: v.warnaAksen,
    polaWallpaper: 'bintang',
    helmAstronot: true,
    parallaxAktif: true,
    tampilkanGarisLantai: false,
    tampilkanZonaAman: false,
    modeHemat: false,
    slotKarakter: 'tengah',
    teks: {
      panelJudul: 'MISI: KIKO-1',
      panelStatus: 'OKSI 100%',
      benderaTeks: 'KIKO'
    },
    properti: buatPropertiBawaanAngkasa(),
    propertiKustom: []
  };
}

export function normalisasiKonfigLuarAngkasa(latar) {
  const bawaan = buatKonfigLuarAngkasaBawaan();
  const masuk = latar && typeof latar === 'object' && latar.preset === 'luar-angkasa' ? latar : {};
  const varianKey = VARIAN_WAKTU_ANGKASA[masuk.varianWaktu] ? masuk.varianWaktu : 'malam';
  const v = VARIAN_WAKTU_ANGKASA[varianKey];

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
    for (const [k, val] of Object.entries(masuk.properti)) {
      if (propGabung[k] && val && typeof val === 'object') {
        propGabung[k] = {
          tampil: val.tampil !== false,
          dx: Number(val.dx || 0),
          dy: Number(val.dy || 0),
          skala: Math.max(0.4, Math.min(2.2, Number(val.skala || 1))),
          rotasi: Number(val.rotasi || 0),
          flipH: Boolean(val.flipH),
          warnaUtama: typeof val.warnaUtama === 'string' ? val.warnaUtama : propGabung[k].warnaUtama || '',
          warnaAksen: typeof val.warnaAksen === 'string' ? val.warnaAksen : propGabung[k].warnaAksen || '',
          animasiAktif: val.animasiAktif !== false,
          lapisan: ['FAR', 'MID', 'NEAR', 'FOREGROUND'].includes(val.lapisan) ? val.lapisan : propGabung[k].lapisan,
          urutan: Number.isFinite(Number(val.urutan)) ? Number(val.urutan) : propGabung[k].urutan
        };
      }
    }
  }

  const polaValid = (POLA_PRESET_LAMA['luar-angkasa'] || []).some((p) => p.id === masuk.polaWallpaper);
  const slotMap = buatSlotGabungan(SLOT_KARAKTER_ANGKASA, DAFTAR_PROPERTI_ANGKASA, { properti: propGabung, propertiKustom: kustom });

  return {
    ...bawaan,
    ...masuk,
    preset: 'luar-angkasa',
    varianWaktu: varianKey,
    warnaDinding: masuk.warnaDinding || v.langitAtas,
    warnaLantai: masuk.warnaLantai || v.warnaPermukaan,
    warnaPlanet: masuk.warnaPlanet || v.warnaPlanet,
    warnaAksen: masuk.warnaAksen || v.warnaAksen,
    polaWallpaper: polaValid ? masuk.polaWallpaper : 'bintang',
    helmAstronot: masuk.helmAstronot !== false,
    parallaxAktif: masuk.parallaxAktif !== false,
    tampilkanGarisLantai: Boolean(masuk.tampilkanGarisLantai),
    tampilkanZonaAman: Boolean(masuk.tampilkanZonaAman),
    modeHemat: Boolean(masuk.modeHemat),
    slotKarakter: slotMap[masuk.slotKarakter] ? masuk.slotKarakter : 'tengah',
    teks: {
      panelJudul: String(masuk.teks?.panelJudul ?? bawaan.teks.panelJudul),
      panelStatus: String(masuk.teks?.panelStatus ?? bawaan.teks.panelStatus),
      benderaTeks: String(masuk.teks?.benderaTeks ?? bawaan.teks.benderaTeks)
    },
    properti: propGabung,
    propertiKustom: kustom
  };
}

export function terapkanVarianWaktuAngkasa(cfg, varianWaktu) {
  const key = VARIAN_WAKTU_ANGKASA[varianWaktu] ? varianWaktu : 'malam';
  const v = VARIAN_WAKTU_ANGKASA[key];
  return {
    ...normalisasiKonfigLuarAngkasa(cfg),
    varianWaktu: key,
    warnaDinding: v.langitAtas,
    warnaLantai: v.warnaPermukaan,
    warnaPlanet: v.warnaPlanet,
    warnaAksen: v.warnaAksen
  };
}

export function acakDekorasiAngkasa(cfg, rng = Math.random) {
  const norm = normalisasiKonfigLuarAngkasa(cfg);
  const pilih = (arr) => arr[Math.floor(rng() * arr.length)];
  const hasil = acakDekorasiCerdas(
    norm,
    DAFTAR_PROPERTI_ANGKASA,
    VARIAN_WAKTU_ANGKASA,
    POLA_PRESET_LAMA['luar-angkasa'] || [],
    rng,
    { lantaiY: Math.round(640 * GARIS_LANTAI_ANGKASA_RASIO) }
  );
  return {
    ...hasil,
    warnaPlanet: pilih(['#F97316', '#EC4899', '#38BDF8', '#A855F7', '#F6C85F']),
    warnaAksen: pilih(['#4ADE80', '#F6C85F', '#38BDF8', '#FB7185'])
  };
}

export function resetDekorasiAngkasa(varianWaktu = 'malam') {
  return terapkanVarianWaktuAngkasa(buatKonfigLuarAngkasaBawaan(), varianWaktu);
}

export function buatWrapperPropertiAngkasa(id, cfgProp, cx, cy, kontenSvg, parallaxPx = 0) {
  if (cfgProp && cfgProp.tampil === false) return '';
  const dx = Number(cfgProp?.dx || 0) + parallaxPx;
  const dy = Number(cfgProp?.dy || 0);
  const skala = Number(cfgProp?.skala ?? 1);
  const rotasi = Number(cfgProp?.rotasi || 0);
  const flip = cfgProp?.flipH ? -1 : 1;
  const tf = `translate(${(cx + dx).toFixed(2)}, ${(cy + dy).toFixed(2)}) rotate(${rotasi.toFixed(1)}) scale(${(flip * skala).toFixed(3)}, ${skala.toFixed(3)}) translate(${(-cx).toFixed(2)}, ${(-cy).toFixed(2)})`;
  return `<g data-angkasa-prop="${id}" data-latar-prop="${id}" transform="${tf}">${kontenSvg}</g>`;
}

export function escTeksAngkasa(t) {
  return String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
