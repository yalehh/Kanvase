// Model Data & Registri Properti Modular: Latar "Kota Malam"
export const OUTLINE_KOTA = '#2A2420';
export const GARIS_LANTAI_KOTA_RASIO = 0.78;

export const SLOT_KARAKTER_KOTA = {
  kiri: { id: 'kiri', nama: 'Slot Kiri (Dekat Halte)', x: 25, y: 66.5, hadap: 'kanan' },
  tengah: { id: 'tengah', nama: 'Slot Tengah (Trotoar Kota)', x: 48, y: 66.5, hadap: 'kanan' },
  kanan: { id: 'kanan', nama: 'Slot Kanan (Dekat Kios)', x: 75, y: 66.5, hadap: 'kiri' }
};

export const VARIAN_WAKTU_KOTA = {
  malam: {
    id: 'malam',
    nama: 'Malam',
    ikon: '🌙',
    langitAtas: '#0B1638',
    langitBawah: '#2A1859',
    warnaGedung: '#181E47',
    warnaTrotoar: '#38344B',
    warnaNeon: '#FF4D8D',
    warnaAksen: '#F6C85F',
    bintangOpasitas: 1,
    lampuJalanNyala: true,
    vignetteOpasitas: 0.34
  },
  sore: {
    id: 'sore',
    nama: 'Sore',
    ikon: '🌇',
    langitAtas: '#B8336A',
    langitBawah: '#F59E0B',
    warnaGedung: '#361F54',
    warnaTrotoar: '#4C3D52',
    warnaNeon: '#FF5FA2',
    warnaAksen: '#FCD34D',
    bintangOpasitas: 0.3,
    lampuJalanNyala: true,
    vignetteOpasitas: 0.2
  }
};

export const DAFTAR_PROPERTI_KOTA = [
  { id: 'langitKota', nama: 'Langit Malam, Bulan & 20 Bintang', lapisan: 'FAR', defaultX: 0, defaultY: 0, dapatDigeser: false },
  { id: 'gedungTinggi', nama: 'Siluet Gedung & Jendela Acak', lapisan: 'FAR', defaultX: 0, defaultY: 140, dapatDigeser: false },
  { id: 'pesawatKecil', nama: 'Pesawat Kecil Melintas', lapisan: 'FAR', defaultX: 160, defaultY: 82 },
  { id: 'deretanToko', nama: 'Deretan Toko & Papan Neon', lapisan: 'MID', defaultX: 16, defaultY: 274 },
  { id: 'halteBus', nama: 'Halte Bus & Bangku', lapisan: 'MID', defaultX: 16, defaultY: 368 },
  { id: 'mobilLewat', nama: 'Mobil Lewat Pelan di Jalan', lapisan: 'MID', defaultX: 160, defaultY: 454, dapatDigeser: false },
  { id: 'mobilParkir', nama: 'Mobil Kartun Parkir', lapisan: 'MID', defaultX: 132, defaultY: 416 },
  { id: 'kiosBakso', nama: 'Kios Bakso / Kopi Beruap', lapisan: 'MID', defaultX: 256, defaultY: 344 },
  { id: 'tongSampah', nama: 'Tong Sampah Kota', lapisan: 'MID', defaultX: 230, defaultY: 446 },
  { id: 'tiangLampu', nama: '3 Tiang Lampu Jalan', lapisan: 'MID', defaultX: 0, defaultY: 250, dapatDigeser: false },
  { id: 'trotoar', nama: 'Trotoar Garis & Zebra Cross', lapisan: 'NEAR', defaultX: 0, defaultY: 0, dapatDigeser: false },
  { id: 'genanganAir', nama: 'Genangan Air Pantulan Lampu', lapisan: 'NEAR', defaultX: 120, defaultY: 576 },
  { id: 'kucingJalan', nama: 'Kucing Pinggir Jalan', lapisan: 'NEAR', defaultX: 288, defaultY: 540 },
  { id: 'kunangDebu', nama: 'Kunang-Kunang & Debu Cahaya', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, dapatDigeser: false },
  { id: 'kabelListrik', nama: 'Kabel Listrik Melintang', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 28, dapatDigeser: false },
  { id: 'pagarRendah', nama: 'Pagar Rendah Trotoar', lapisan: 'FOREGROUND', defaultX: 244, defaultY: 564 },
  { id: 'daunDepan', nama: 'Daun Tanaman Sudut', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 552 },
  { id: 'vignette', nama: 'Vignette Malam', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, dapatDigeser: false }
];

export function buatPropertiBawaanKota() {
  const peta = {};
  for (const item of DAFTAR_PROPERTI_KOTA) {
    peta[item.id] = { tampil: true, dx: 0, dy: 0, skala: 1, rotasi: 0, flipH: false };
  }
  return peta;
}

export function buatKonfigKotaMalamBawaan() {
  const v = VARIAN_WAKTU_KOTA.malam;
  return {
    preset: 'kota-malam',
    varianWaktu: 'malam',
    warnaDinding: v.langitAtas,
    warnaLantai: v.warnaTrotoar,
    warnaNeon: v.warnaNeon,
    warnaAksen: v.warnaAksen,
    parallaxAktif: true,
    tampilkanGarisLantai: false,
    tampilkanZonaAman: false,
    slotKarakter: 'tengah',
    teks: {
      papanNeon1: 'KOPI 24J',
      papanNeon2: 'BAKSO ENAK',
      namaHalte: 'HALTE KOTA'
    },
    properti: buatPropertiBawaanKota()
  };
}

export function normalisasiKonfigKotaMalam(latar) {
  const bawaan = buatKonfigKotaMalamBawaan();
  const masuk = latar && typeof latar === 'object' && latar.preset === 'kota-malam' ? latar : {};
  const varianKey = VARIAN_WAKTU_KOTA[masuk.varianWaktu] ? masuk.varianWaktu : 'malam';
  const v = VARIAN_WAKTU_KOTA[varianKey];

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
    preset: 'kota-malam',
    varianWaktu: varianKey,
    warnaDinding: masuk.warnaDinding || v.langitAtas,
    warnaLantai: masuk.warnaLantai || v.warnaTrotoar,
    warnaNeon: masuk.warnaNeon || v.warnaNeon,
    warnaAksen: masuk.warnaAksen || v.warnaAksen,
    parallaxAktif: masuk.parallaxAktif !== false,
    tampilkanGarisLantai: Boolean(masuk.tampilkanGarisLantai),
    tampilkanZonaAman: Boolean(masuk.tampilkanZonaAman),
    slotKarakter: SLOT_KARAKTER_KOTA[masuk.slotKarakter] ? masuk.slotKarakter : 'tengah',
    teks: {
      papanNeon1: String(masuk.teks?.papanNeon1 ?? bawaan.teks.papanNeon1),
      papanNeon2: String(masuk.teks?.papanNeon2 ?? bawaan.teks.papanNeon2),
      namaHalte: String(masuk.teks?.namaHalte ?? bawaan.teks.namaHalte)
    },
    properti: propGabung
  };
}

export function terapkanVarianWaktuKota(cfg, varianWaktu) {
  const key = VARIAN_WAKTU_KOTA[varianWaktu] ? varianWaktu : 'malam';
  const v = VARIAN_WAKTU_KOTA[key];
  return {
    ...normalisasiKonfigKotaMalam(cfg),
    varianWaktu: key,
    warnaDinding: v.langitAtas,
    warnaLantai: v.warnaTrotoar,
    warnaNeon: v.warnaNeon,
    warnaAksen: v.warnaAksen
  };
}

export function acakDekorasiKota(cfg, rng = Math.random) {
  const norm = normalisasiKonfigKotaMalam(cfg);
  const pilih = (arr) => arr[Math.floor(rng() * arr.length)];
  const nextProp = structuredClone(norm.properti);
  for (const key of ['pesawatKecil', 'mobilParkir', 'tongSampah', 'genanganAir', 'kucingJalan', 'pagarRendah']) {
    nextProp[key].tampil = rng() > 0.2;
  }
  return {
    ...norm,
    warnaNeon: pilih(['#FF4D8D', '#38BDF8', '#F6C85F', '#34D399']),
    warnaAksen: pilih(['#F6C85F', '#FDE047', '#FB7185']),
    properti: nextProp
  };
}

export function resetDekorasiKota(varianWaktu = 'malam') {
  return terapkanVarianWaktuKota(buatKonfigKotaMalamBawaan(), varianWaktu);
}

export function buatWrapperPropertiKota(id, cfgProp, cx, cy, kontenSvg, parallaxPx = 0) {
  if (cfgProp && cfgProp.tampil === false) return '';
  const dx = Number(cfgProp?.dx || 0) + parallaxPx;
  const dy = Number(cfgProp?.dy || 0);
  const skala = Number(cfgProp?.skala ?? 1);
  const rotasi = Number(cfgProp?.rotasi || 0);
  const flip = cfgProp?.flipH ? -1 : 1;
  const tf = `translate(${(cx + dx).toFixed(2)}, ${(cy + dy).toFixed(2)}) rotate(${rotasi.toFixed(1)}) scale(${(flip * skala).toFixed(3)}, ${skala.toFixed(3)}) translate(${(-cx).toFixed(2)}, ${(-cy).toFixed(2)})`;
  return `<g data-kota-prop="${id}" transform="${tf}">${kontenSvg}</g>`;
}

export function escTeksKota(t) {
  return String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
