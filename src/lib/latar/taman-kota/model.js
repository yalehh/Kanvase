// Model Data & Registri Properti Modular: Latar "Taman Kota"
export const OUTLINE_TAMAN = '#2A2420';
export const GARIS_LANTAI_TAMAN_RASIO = 0.78;

export const SLOT_KARAKTER_TAMAN = {
  kiri: { id: 'kiri', nama: 'Slot Kiri (Dekat Bangku)', x: 26, y: 66.5, hadap: 'kanan' },
  tengah: { id: 'tengah', nama: 'Slot Tengah (Jalan Setapak)', x: 48, y: 66.5, hadap: 'kanan' },
  kanan: { id: 'kanan', nama: 'Slot Kanan (Dekat Es Krim)', x: 74, y: 66.5, hadap: 'kiri' }
};

export const VARIAN_WAKTU_TAMAN = {
  siang: {
    id: 'siang',
    nama: 'Siang',
    ikon: '☀️',
    langitAtas: '#4EAEEB',
    langitBawah: '#BEE9FF',
    warnaBukit: '#52B788',
    warnaDaun: '#2D8A56',
    warnaBunga: '#FF5D8F',
    warnaJalan: '#F2C58A',
    warnaAksen: '#F6C85F',
    kabutOpasitas: 0,
    matahariY: 78,
    warnaMatahari: '#FFE14D',
    vignetteOpasitas: 0.08
  },
  pagi: {
    id: 'pagi',
    nama: 'Pagi',
    ikon: '🌅',
    langitAtas: '#7DD3FC',
    langitBawah: '#FEF3C7',
    warnaBukit: '#6CC094',
    warnaDaun: '#3FA36B',
    warnaBunga: '#F472B6',
    warnaJalan: '#F7D4A6',
    warnaAksen: '#FDE047',
    kabutOpasitas: 0.24,
    matahariY: 112,
    warnaMatahari: '#FDE68A',
    vignetteOpasitas: 0.1
  },
  sore: {
    id: 'sore',
    nama: 'Sore',
    ikon: '🌇',
    langitAtas: '#EA5837',
    langitBawah: '#FDBA74',
    warnaBukit: '#3F8E5B',
    warnaDaun: '#236E45',
    warnaBunga: '#F43F5E',
    warnaJalan: '#E5AA68',
    warnaAksen: '#FDBA74',
    kabutOpasitas: 0.08,
    matahariY: 142,
    warnaMatahari: '#FF8C42',
    vignetteOpasitas: 0.2
  }
};

export const DAFTAR_PROPERTI_TAMAN = [
  { id: 'langitTaman', nama: 'Langit, Matahari & Awan Kartun', lapisan: 'FAR', defaultX: 0, defaultY: 0, dapatDigeser: false },
  { id: 'balonUdara', nama: 'Balon Udara Kecil', lapisan: 'FAR', defaultX: 110, defaultY: 84 },
  { id: 'bukitGedung', nama: 'Bukit Hijau & Gedung Jauh', lapisan: 'FAR', defaultX: 0, defaultY: 220, dapatDigeser: false },
  { id: 'pohonBesar', nama: '3 Pohon Besar Berdaun Lebat', lapisan: 'MID', defaultX: 20, defaultY: 196, dapatDigeser: false },
  { id: 'papanTaman', nama: 'Papan "Taman Kota"', lapisan: 'MID', defaultX: 196, defaultY: 274 },
  { id: 'lampuTaman', nama: '2 Lampu Taman Klasik', lapisan: 'MID', defaultX: 0, defaultY: 310, dapatDigeser: false },
  { id: 'kolamBebek', nama: 'Kolam Kecil & Bebek Berenang', lapisan: 'MID', defaultX: 198, defaultY: 416 },
  { id: 'bangkuTaman', nama: 'Bangku Taman Kayu', lapisan: 'MID', defaultX: 18, defaultY: 406 },
  { id: 'tempatSampah', nama: 'Tempat Sampah Taman', lapisan: 'MID', defaultX: 132, defaultY: 438 },
  { id: 'gerobakEsKrim', nama: 'Penjual Es Krim Gerobak', lapisan: 'MID', defaultX: 278, defaultY: 382 },
  { id: 'jalanSetapak', nama: 'Jalan Setapak Batu & Rumput', lapisan: 'NEAR', defaultX: 0, defaultY: 0, dapatDigeser: false },
  { id: 'bungaTaman', nama: 'Semak & Bunga Warna-Warni', lapisan: 'NEAR', defaultX: 20, defaultY: 512, dapatDigeser: false },
  { id: 'burungMerpati', nama: 'Burung Merpati Mematuk', lapisan: 'NEAR', defaultX: 112, defaultY: 564 },
  { id: 'kupuKupu', nama: 'Kupu-Kupu Terbang Melingkar', lapisan: 'NEAR', defaultX: 254, defaultY: 522 },
  { id: 'daunJatuh', nama: 'Daun Jatuh Pelan', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, dapatDigeser: false },
  { id: 'rantingAtas', nama: 'Ranting Pohon Atas', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, dapatDigeser: false },
  { id: 'rumputDepan', nama: 'Rumput Tinggi & Bunga Bawah', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 556, dapatDigeser: false },
  { id: 'vignette', nama: 'Vignette Tepi Layar', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, dapatDigeser: false }
];

export function buatPropertiBawaanTaman() {
  const peta = {};
  for (const item of DAFTAR_PROPERTI_TAMAN) {
    peta[item.id] = { tampil: true, dx: 0, dy: 0, skala: 1, rotasi: 0, flipH: false };
  }
  return peta;
}

export function buatKonfigTamanKotaBawaan() {
  const v = VARIAN_WAKTU_TAMAN.siang;
  return {
    preset: 'taman-kota',
    varianWaktu: 'siang',
    warnaDinding: v.langitAtas,
    warnaLantai: v.warnaJalan,
    warnaDaun: v.warnaDaun,
    warnaBunga: v.warnaBunga,
    warnaAksen: v.warnaAksen,
    parallaxAktif: true,
    tampilkanGarisLantai: false,
    tampilkanZonaAman: false,
    slotKarakter: 'tengah',
    teks: {
      papanJudul: 'Taman Kota',
      papanSub: 'Jaga Kebersihan!'
    },
    properti: buatPropertiBawaanTaman()
  };
}

export function normalisasiKonfigTamanKota(latar) {
  const bawaan = buatKonfigTamanKotaBawaan();
  const masuk = latar && typeof latar === 'object' && latar.preset === 'taman-kota' ? latar : {};
  const varianKey = VARIAN_WAKTU_TAMAN[masuk.varianWaktu] ? masuk.varianWaktu : 'siang';
  const v = VARIAN_WAKTU_TAMAN[varianKey];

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
    preset: 'taman-kota',
    varianWaktu: varianKey,
    warnaDinding: masuk.warnaDinding || v.langitAtas,
    warnaLantai: masuk.warnaLantai || v.warnaJalan,
    warnaDaun: masuk.warnaDaun || v.warnaDaun,
    warnaBunga: masuk.warnaBunga || v.warnaBunga,
    warnaAksen: masuk.warnaAksen || v.warnaAksen,
    parallaxAktif: masuk.parallaxAktif !== false,
    tampilkanGarisLantai: Boolean(masuk.tampilkanGarisLantai),
    tampilkanZonaAman: Boolean(masuk.tampilkanZonaAman),
    slotKarakter: SLOT_KARAKTER_TAMAN[masuk.slotKarakter] ? masuk.slotKarakter : 'tengah',
    teks: {
      papanJudul: String(masuk.teks?.papanJudul ?? bawaan.teks.papanJudul),
      papanSub: String(masuk.teks?.papanSub ?? bawaan.teks.papanSub)
    },
    properti: propGabung
  };
}

export function terapkanVarianWaktuTaman(cfg, varianWaktu) {
  const key = VARIAN_WAKTU_TAMAN[varianWaktu] ? varianWaktu : 'siang';
  const v = VARIAN_WAKTU_TAMAN[key];
  return {
    ...normalisasiKonfigTamanKota(cfg),
    varianWaktu: key,
    warnaDinding: v.langitAtas,
    warnaLantai: v.warnaJalan,
    warnaDaun: v.warnaDaun,
    warnaBunga: v.warnaBunga,
    warnaAksen: v.warnaAksen
  };
}

export function acakDekorasiTaman(cfg, rng = Math.random) {
  const norm = normalisasiKonfigTamanKota(cfg);
  const pilih = (arr) => arr[Math.floor(rng() * arr.length)];
  const nextProp = structuredClone(norm.properti);
  for (const key of ['balonUdara', 'gerobakEsKrim', 'burungMerpati', 'kupuKupu', 'tempatSampah']) {
    nextProp[key].tampil = rng() > 0.2;
  }
  return {
    ...norm,
    warnaDaun: pilih(['#2D8A56', '#3FA36B', '#1F7A8C', '#65A30D']),
    warnaBunga: pilih(['#FF5D8F', '#F43F5E', '#F59E0B', '#A855F7']),
    properti: nextProp
  };
}

export function resetDekorasiTaman(varianWaktu = 'siang') {
  return terapkanVarianWaktuTaman(buatKonfigTamanKotaBawaan(), varianWaktu);
}

export function buatWrapperPropertiTaman(id, cfgProp, cx, cy, kontenSvg, parallaxPx = 0) {
  if (cfgProp && cfgProp.tampil === false) return '';
  const dx = Number(cfgProp?.dx || 0) + parallaxPx;
  const dy = Number(cfgProp?.dy || 0);
  const skala = Number(cfgProp?.skala ?? 1);
  const rotasi = Number(cfgProp?.rotasi || 0);
  const flip = cfgProp?.flipH ? -1 : 1;
  const tf = `translate(${(cx + dx).toFixed(2)}, ${(cy + dy).toFixed(2)}) rotate(${rotasi.toFixed(1)}) scale(${(flip * skala).toFixed(3)}, ${skala.toFixed(3)}) translate(${(-cx).toFixed(2)}, ${(-cy).toFixed(2)})`;
  return `<g data-taman-prop="${id}" transform="${tf}">${kontenSvg}</g>`;
}

export function escTeksTaman(t) {
  return String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
