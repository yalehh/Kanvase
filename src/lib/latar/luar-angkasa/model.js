// Model Data & Registri Properti Modular: Latar "Luar Angkasa"
export const OUTLINE_ANGKASA = '#2A2420';
export const GARIS_LANTAI_ANGKASA_RASIO = 0.78;

export const SLOT_KARAKTER_ANGKASA = {
  kiri: { id: 'kiri', nama: 'Slot Kiri (Dekat Bendera)', x: 25, y: 66.5, hadap: 'kanan' },
  tengah: { id: 'tengah', nama: 'Slot Tengah (Permukaan Bulan)', x: 48, y: 66.5, hadap: 'kanan' },
  kanan: { id: 'kanan', nama: 'Slot Kanan (Dekat Rover)', x: 74, y: 66.5, hadap: 'kiri' }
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
    vignetteOpasitas: 0.24
  }
};

export const DAFTAR_PROPERTI_ANGKASA = [
  { id: 'langitAngkasa', nama: 'Langit Kosmik & 30 Bintang Berkedip', lapisan: 'FAR', defaultX: 0, defaultY: 0, dapatDigeser: false },
  { id: 'galaksiSpiral', nama: 'Galaksi Spiral', lapisan: 'FAR', defaultX: 48, defaultY: 54 },
  { id: 'planetCincin', nama: 'Planet Bercincin Berputar', lapisan: 'FAR', defaultX: 254, defaultY: 84 },
  { id: 'bulanKawah', nama: 'Bulan Berkawah di Langit', lapisan: 'FAR', defaultX: 120, defaultY: 48 },
  { id: 'kometMelintas', nama: 'Komet Melintas', lapisan: 'FAR', defaultX: 0, defaultY: 112, dapatDigeser: false },
  { id: 'stasiunAntariksa', nama: 'Stasiun Antariksa Kecil', lapisan: 'MID', defaultX: 22, defaultY: 186 },
  { id: 'satelit', nama: 'Satelit Mengorbit', lapisan: 'MID', defaultX: 284, defaultY: 226 },
  { id: 'planetLucu', nama: 'Planet Kecil Berwajah Lucu', lapisan: 'MID', defaultX: 280, defaultY: 318 },
  { id: 'asteroidMelayang', nama: 'Asteroid Melayang', lapisan: 'MID', defaultX: 120, defaultY: 220, dapatDigeser: false },
  { id: 'roketKartun', nama: 'Roket Kartun Bergetar & Api', lapisan: 'MID', defaultX: 38, defaultY: 274 },
  { id: 'panelKontrol', nama: 'Panel Kontrol Lampu & Teks', lapisan: 'MID', defaultX: 224, defaultY: 382 },
  { id: 'permukaanBulan', nama: 'Permukaan Bulan Berkawah', lapisan: 'NEAR', defaultX: 0, defaultY: 0, dapatDigeser: false },
  { id: 'benderaBulan', nama: 'Bendera Kecil di Bulan', lapisan: 'NEAR', defaultX: 40, defaultY: 472 },
  { id: 'batuBulan', nama: 'Batu Bulan & Kawah Kecil', lapisan: 'NEAR', defaultX: 132, defaultY: 564 },
  { id: 'jejakKaki', nama: 'Jejak Kaki Astronot', lapisan: 'NEAR', defaultX: 110, defaultY: 522, dapatDigeser: false },
  { id: 'roverMini', nama: 'Rover Mini Penjelajah', lapisan: 'NEAR', defaultX: 256, defaultY: 500 },
  { id: 'bintangJatuh', nama: 'Bintang Jatuh & Debu Bintang', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, dapatDigeser: false },
  { id: 'kawahDepan', nama: 'Kawah Besar di Sudut Depan', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 558, dapatDigeser: false },
  { id: 'kristalBercahaya', nama: 'Kristal Kosmik Bercahaya', lapisan: 'FOREGROUND', defaultX: 286, defaultY: 556 },
  { id: 'vignette', nama: 'Vignette Kosmik', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, dapatDigeser: false }
];

export function buatPropertiBawaanAngkasa() {
  const peta = {};
  for (const item of DAFTAR_PROPERTI_ANGKASA) {
    peta[item.id] = { tampil: true, dx: 0, dy: 0, skala: 1, rotasi: 0, flipH: false };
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
    helmAstronot: true,
    parallaxAktif: true,
    tampilkanGarisLantai: false,
    tampilkanZonaAman: false,
    slotKarakter: 'tengah',
    teks: {
      panelJudul: 'MISI: KIKO-1',
      panelStatus: 'OKSI 100%',
      benderaTeks: 'KIKO'
    },
    properti: buatPropertiBawaanAngkasa()
  };
}

export function normalisasiKonfigLuarAngkasa(latar) {
  const bawaan = buatKonfigLuarAngkasaBawaan();
  const masuk = latar && typeof latar === 'object' && latar.preset === 'luar-angkasa' ? latar : {};
  const varianKey = VARIAN_WAKTU_ANGKASA[masuk.varianWaktu] ? masuk.varianWaktu : 'malam';
  const v = VARIAN_WAKTU_ANGKASA[varianKey];

  const propGabung = { ...bawaan.properti };
  if (masuk.properti && typeof masuk.properti === 'object') {
    for (const [k, val] of Object.entries(masuk.properti)) {
      if (propGabung[k] && val && typeof val === 'object') {
        propGabung[k] = {
          tampil: val.tampil !== false,
          dx: Number(val.dx || 0),
          dy: Number(val.dy || 0),
          skala: Math.max(0.4, Math.min(2.2, Number(val.skala || 1))),
          rotasi: Number(val.rotasi || 0),
          flipH: Boolean(val.flipH)
        };
      }
    }
  }

  return {
    ...bawaan,
    ...masuk,
    preset: 'luar-angkasa',
    varianWaktu: varianKey,
    warnaDinding: masuk.warnaDinding || v.langitAtas,
    warnaLantai: masuk.warnaLantai || v.warnaPermukaan,
    warnaPlanet: masuk.warnaPlanet || v.warnaPlanet,
    warnaAksen: masuk.warnaAksen || v.warnaAksen,
    helmAstronot: masuk.helmAstronot !== false,
    parallaxAktif: masuk.parallaxAktif !== false,
    tampilkanGarisLantai: Boolean(masuk.tampilkanGarisLantai),
    tampilkanZonaAman: Boolean(masuk.tampilkanZonaAman),
    slotKarakter: SLOT_KARAKTER_ANGKASA[masuk.slotKarakter] ? masuk.slotKarakter : 'tengah',
    teks: {
      panelJudul: String(masuk.teks?.panelJudul ?? bawaan.teks.panelJudul),
      panelStatus: String(masuk.teks?.panelStatus ?? bawaan.teks.panelStatus),
      benderaTeks: String(masuk.teks?.benderaTeks ?? bawaan.teks.benderaTeks)
    },
    properti: propGabung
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
  const nextProp = structuredClone(norm.properti);
  for (const key of ['galaksiSpiral', 'satelit', 'planetLucu', 'stasiunAntariksa', 'roverMini', 'kristalBercahaya']) {
    nextProp[key].tampil = rng() > 0.2;
  }
  return {
    ...norm,
    warnaPlanet: pilih(['#F97316', '#EC4899', '#38BDF8', '#A855F7', '#F6C85F']),
    warnaAksen: pilih(['#4ADE80', '#F6C85F', '#38BDF8', '#FB7185']),
    properti: nextProp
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
  return `<g data-angkasa-prop="${id}" transform="${tf}">${kontenSvg}</g>`;
}

export function escTeksAngkasa(t) {
  return String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
