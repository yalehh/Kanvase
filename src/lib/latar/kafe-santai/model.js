// Model Data & Registri Properti Modular: Latar "Kafe Santai"
// Mengikuti arsitektur yang sama dengan kamar-belajar: model, komponen-far, komponen-mid, komponen-near-fg, index.

export const OUTLINE_KAFE = '#2A2420';
export const GARIS_LANTAI_KAFE_RASIO = 0.78;

export const SLOT_KARAKTER_KAFE = {
  kiri: { id: 'kiri', nama: 'Slot Kiri (Dekat Meja Bundar)', x: 26, y: 66.5, hadap: 'kanan' },
  tengah: { id: 'tengah', nama: 'Slot Tengah (Area Kafe)', x: 47, y: 66.5, hadap: 'kanan' },
  kanan: { id: 'kanan', nama: 'Slot Kanan (Dekat Counter)', x: 74, y: 66.5, hadap: 'kiri' }
};

export const VARIAN_WAKTU_KAFE = {
  malam: {
    id: 'malam',
    nama: 'Malam',
    ikon: '🌙',
    dinding: '#EB8346',
    dindingBata: '#CC6229',
    dindingBayang: '#B5511E',
    lantai: '#F7E7CA',
    lantaiKedua: '#2E2824',
    aksen: '#F6C85F',
    langitAtas: '#0F1E42',
    langitBawah: '#223E7A',
    lampuGantungNyala: true,
    neonNyala: true,
    bintangOpasitas: 1,
    sorotMatahari: false,
    cahayaJalan: true,
    bayanganSore: false,
    vignetteOpasitas: 0.3,
    tingkatGelap: 0.08
  },
  pagi: {
    id: 'pagi',
    nama: 'Pagi',
    ikon: '☀️',
    dinding: '#F59B5C',
    dindingBata: '#D8773B',
    dindingBayang: '#C4642C',
    lantai: '#FFF5E1',
    lantaiKedua: '#3B322C',
    aksen: '#F6C85F',
    langitAtas: '#56A9F0',
    langitBawah: '#C6EBFF',
    lampuGantungNyala: false,
    neonNyala: true,
    bintangOpasitas: 0,
    sorotMatahari: true,
    cahayaJalan: false,
    bayanganSore: false,
    vignetteOpasitas: 0.08,
    tingkatGelap: 0
  },
  sore: {
    id: 'sore',
    nama: 'Sore',
    ikon: '🌇',
    dinding: '#E2743E',
    dindingBata: '#BF5424',
    dindingBayang: '#A24319',
    lantai: '#F4DCB8',
    lantaiKedua: '#2F2622',
    aksen: '#F7A849',
    langitAtas: '#C94435',
    langitBawah: '#F9CA5C',
    lampuGantungNyala: true,
    neonNyala: true,
    bintangOpasitas: 0.25,
    sorotMatahari: false,
    cahayaJalan: false,
    bayanganSore: true,
    vignetteOpasitas: 0.2,
    tingkatGelap: 0.04
  }
};

export const PROPERTI_CERITA_KAFE = [
  'gelasTumpah',
  'stickyNote',
  'payung',
  'kucingKursi',
  'bukuMenuKecil',
  'kotakTip',
  'lampuLilin',
  'tumpukanKardus'
];

export const DAFTAR_PROPERTI_KAFE = [
  { id: 'dindingBata', nama: 'Dinding Bata Oranye', lapisan: 'FAR', defaultX: 0, defaultY: 0, dapatDigeser: false },
  { id: 'jendela', nama: 'Jendela Jalan & Orang Lewat', lapisan: 'FAR', defaultX: 18, defaultY: 56 },
  { id: 'papanMenu', nama: 'Papan Menu Kapur', lapisan: 'FAR', defaultX: 168, defaultY: 58 },
  { id: 'lampuGantung', nama: 'Lampu Gantung (6 Bohlam)', lapisan: 'FAR', defaultX: 0, defaultY: 0 },
  { id: 'rakBotol', nama: 'Rak Botol & Cangkir', lapisan: 'FAR', defaultX: 170, defaultY: 174 },
  { id: 'tanamanGantung', nama: 'Tanaman Gantung', lapisan: 'MID', defaultX: 146, defaultY: 174 },
  { id: 'counterKayu', nama: 'Counter Kayu Kafe', lapisan: 'MID', defaultX: 134, defaultY: 340 },
  { id: 'mesinKopi', nama: 'Mesin Kopi & Asap Uap', lapisan: 'MID', defaultX: 146, defaultY: 278 },
  { id: 'mesinKasir', nama: 'Mesin Kasir', lapisan: 'MID', defaultX: 214, defaultY: 298 },
  { id: 'toplesKue', nama: 'Toples Kue Cokelat', lapisan: 'MID', defaultX: 262, defaultY: 294 },
  { id: 'etalaseRoti', nama: 'Etalase Roti Kaca', lapisan: 'MID', defaultX: 292, defaultY: 280 },
  { id: 'kursiBar', nama: 'Kursi Bar Tinggi (2)', lapisan: 'MID', defaultX: 148, defaultY: 398 },
  { id: 'kotakTip', nama: 'Kotak Tip Kopi (Cerita)', lapisan: 'MID', defaultX: 244, defaultY: 320 },
  { id: 'stickyNote', nama: 'Sticky Note Counter (Cerita)', lapisan: 'MID', defaultX: 174, defaultY: 384 },
  { id: 'lantaiKotak', nama: 'Lantai Kotak Hitam-Krem', lapisan: 'NEAR', defaultX: 0, defaultY: 0, dapatDigeser: false },
  { id: 'kursiKafe', nama: 'Kursi Kafe Kayu', lapisan: 'NEAR', defaultX: 24, defaultY: 452 },
  { id: 'kucingKursi', nama: 'Kucing di Kursi (Cerita)', lapisan: 'NEAR', defaultX: 30, defaultY: 468 },
  { id: 'mejaBundar', nama: 'Meja Bundar, Kopi & Croissant', lapisan: 'NEAR', defaultX: 64, defaultY: 456 },
  { id: 'lampuLilin', nama: 'Lampu Lilin Meja (Cerita)', lapisan: 'NEAR', defaultX: 88, defaultY: 444 },
  { id: 'payung', nama: 'Payung Kafe (Cerita)', lapisan: 'NEAR', defaultX: 14, defaultY: 420 },
  { id: 'tasBelanja', nama: 'Tas Belanja Kraft', lapisan: 'NEAR', defaultX: 108, defaultY: 488 },
  { id: 'gelasTumpah', nama: 'Gelas Tumpah (Cerita)', lapisan: 'NEAR', defaultX: 138, defaultY: 566 },
  { id: 'bukuMenuKecil', nama: 'Buku Menu Lantai (Cerita)', lapisan: 'NEAR', defaultX: 214, defaultY: 572 },
  { id: 'tumpukanKardus', nama: 'Kotak Takeaway & Donat (Cerita)', lapisan: 'NEAR', defaultX: 260, defaultY: 540 },
  { id: 'daunDepan', nama: 'Daun Tanaman Pojok', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 548 },
  { id: 'papanOpen', nama: 'Papan Neon OPEN Berkedip', lapisan: 'FOREGROUND', defaultX: 274, defaultY: 556 },
  { id: 'vignette', nama: 'Vignette Tepi Layar', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, dapatDigeser: false }
];

export function buatPropertiBawaanKafe() {
  const peta = {};
  for (const item of DAFTAR_PROPERTI_KAFE) {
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

export function buatKonfigKafeSantaiBawaan() {
  const varian = VARIAN_WAKTU_KAFE.malam;
  return {
    preset: 'kafe-santai',
    varianWaktu: 'malam',
    warnaDinding: varian.dinding,
    warnaLantai: varian.lantai,
    warnaLantaiKedua: varian.lantaiKedua,
    warnaAksen: varian.aksen,
    polaDinding: 'klasik', // 'klasik' | 'halus'
    parallaxAktif: true,
    tampilkanGarisLantai: false,
    tampilkanZonaAman: false,
    slotKarakter: 'tengah',
    teks: {
      menuJudul: 'Menu Hari Ini',
      menuBaris: ['Kopi Susu .... 18K', 'Matcha Latte . 22K', 'Croissant .... 15K'],
      papanOpen: 'OPEN',
      stickyNote: 'Wifi: Kopi123',
      labelBotol: ['KOPI', 'SUSU', 'VANILA', 'COKELAT']
    },
    properti: buatPropertiBawaanKafe()
  };
}

export function normalisasiKonfigKafeSantai(latar) {
  const bawaan = buatKonfigKafeSantaiBawaan();
  const masuk = latar && typeof latar === 'object' && latar.preset === 'kafe-santai' ? latar : {};
  const varianKey = VARIAN_WAKTU_KAFE[masuk.varianWaktu] ? masuk.varianWaktu : 'malam';
  const varian = VARIAN_WAKTU_KAFE[varianKey];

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
    preset: 'kafe-santai',
    varianWaktu: varianKey,
    warnaDinding: masuk.warnaDinding || varian.dinding,
    warnaLantai: masuk.warnaLantai || varian.lantai,
    warnaLantaiKedua: masuk.warnaLantaiKedua || varian.lantaiKedua,
    warnaAksen: masuk.warnaAksen || varian.aksen,
    polaDinding: masuk.polaDinding === 'halus' ? 'halus' : 'klasik',
    parallaxAktif: masuk.parallaxAktif !== false,
    tampilkanGarisLantai: Boolean(masuk.tampilkanGarisLantai),
    tampilkanZonaAman: Boolean(masuk.tampilkanZonaAman),
    slotKarakter: SLOT_KARAKTER_KAFE[masuk.slotKarakter] ? masuk.slotKarakter : 'tengah',
    teks: {
      menuJudul: String(masuk.teks?.menuJudul ?? bawaan.teks.menuJudul),
      menuBaris: Array.isArray(masuk.teks?.menuBaris) && masuk.teks.menuBaris.length
        ? masuk.teks.menuBaris.slice(0, 3).map(String)
        : bawaan.teks.menuBaris,
      papanOpen: String(masuk.teks?.papanOpen ?? bawaan.teks.papanOpen),
      stickyNote: String(masuk.teks?.stickyNote ?? bawaan.teks.stickyNote),
      labelBotol: Array.isArray(masuk.teks?.labelBotol) && masuk.teks.labelBotol.length
        ? masuk.teks.labelBotol.map(String)
        : bawaan.teks.labelBotol
    },
    properti: propGabung
  };
}

export function terapkanVarianWaktuKafe(cfg, varianWaktu) {
  const key = VARIAN_WAKTU_KAFE[varianWaktu] ? varianWaktu : 'malam';
  const v = VARIAN_WAKTU_KAFE[key];
  const norm = normalisasiKonfigKafeSantai(cfg);
  return {
    ...norm,
    varianWaktu: key,
    warnaDinding: v.dinding,
    warnaLantai: v.lantai,
    warnaLantaiKedua: v.lantaiKedua,
    warnaAksen: v.aksen
  };
}

export function acakDekorasiKafe(cfg, rng = Math.random) {
  const norm = normalisasiKonfigKafeSantai(cfg);
  const pilih = (arr) => arr[Math.floor(rng() * arr.length)];
  const paletDinding = ['#EB8346', '#F29356', '#DF703B', '#E88B5D'];
  const paletLantai = ['#F7E7CA', '#FFF4DC', '#F5DFC0'];
  const paletKedua = ['#2E2824', '#38302B', '#1F4B43', '#233B5D'];
  const paletAksen = ['#F6C85F', '#2A9D8F', '#E4572E', '#F4A261'];
  const judulMenu = ['Menu Hari Ini', 'Spesial Kafe', 'Kopi & Roti'];

  const nextProp = structuredClone(norm.properti);
  for (const key of PROPERTI_CERITA_KAFE) {
    nextProp[key].tampil = rng() > 0.22;
    nextProp[key].dx = Math.round((rng() - 0.5) * 10);
    nextProp[key].dy = Math.round((rng() - 0.5) * 6);
  }
  nextProp.kucingKursi.flipH = rng() > 0.5;
  nextProp.payung.flipH = rng() > 0.5;

  return {
    ...norm,
    warnaDinding: pilih(paletDinding),
    warnaLantai: pilih(paletLantai),
    warnaLantaiKedua: pilih(paletKedua),
    warnaAksen: pilih(paletAksen),
    polaDinding: rng() > 0.5 ? 'klasik' : 'halus',
    teks: {
      ...norm.teks,
      menuJudul: pilih(judulMenu)
    },
    properti: nextProp
  };
}

export function resetDekorasiKafe(varianWaktu = 'malam') {
  const base = buatKonfigKafeSantaiBawaan();
  return terapkanVarianWaktuKafe(base, varianWaktu);
}

export function buatWrapperPropertiKafe(id, cfgProp, cx, cy, kontenSvg, parallaxPx = 0) {
  if (cfgProp && cfgProp.tampil === false) return '';
  const dx = Number(cfgProp?.dx || 0) + parallaxPx;
  const dy = Number(cfgProp?.dy || 0);
  const skala = Number(cfgProp?.skala ?? 1);
  const rotasi = Number(cfgProp?.rotasi || 0);
  const flip = cfgProp?.flipH ? -1 : 1;

  const tf = `translate(${(cx + dx).toFixed(2)}, ${(cy + dy).toFixed(2)}) rotate(${rotasi.toFixed(1)}) scale(${(flip * skala).toFixed(3)}, ${skala.toFixed(3)}) translate(${(-cx).toFixed(2)}, ${(-cy).toFixed(2)})`;
  return `<g data-kafe-prop="${id}" transform="${tf}">${kontenSvg}</g>`;
}

export function escTeksKafe(t) {
  return String(t || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
