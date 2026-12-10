// Model Data & Registri Properti Modular: Latar "Taman Kota"
import {
  POLA_PRESET_LAMA,
  SLOT_TAMBAHAN_PRESET_LAMA,
  PROPERTI_TAMBAHAN_PRESET_LAMA
} from '../../../data/katalog-studio-latar.js';
import { acakDekorasiCerdas, buatSlotGabungan } from '../mesin-properti-prosedural.js';

export const OUTLINE_TAMAN = '#2A2420';
export const GARIS_LANTAI_TAMAN_RASIO = 0.78;

export const SLOT_KARAKTER_TAMAN = {
  kiri: { id: 'kiri', nama: 'Slot Kiri (Dekat Bangku)', x: 26, y: 66.5, hadap: 'kanan' },
  tengah: { id: 'tengah', nama: 'Slot Tengah (Jalan Setapak)', x: 48, y: 66.5, hadap: 'kanan' },
  kanan: { id: 'kanan', nama: 'Slot Kanan (Dekat Es Krim)', x: 74, y: 66.5, hadap: 'kiri' },
  ...(SLOT_TAMBAHAN_PRESET_LAMA['taman-kota'] || {})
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
    lampuNyala: false,
    hujan: false,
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
    lampuNyala: false,
    hujan: false,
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
    lampuNyala: true,
    hujan: false,
    vignetteOpasitas: 0.2
  },
  malam: {
    id: 'malam',
    nama: 'Malam',
    ikon: '🌙',
    langitAtas: '#0F172A',
    langitBawah: '#1E293B',
    warnaBukit: '#1E4D3B',
    warnaDaun: '#14532D',
    warnaBunga: '#F472B6',
    warnaJalan: '#94A3B8',
    warnaAksen: '#F6C85F',
    kabutOpasitas: 0.12,
    matahariY: 76,
    warnaMatahari: '#FDE68A',
    lampuNyala: true,
    hujan: false,
    vignetteOpasitas: 0.3
  },
  hujan: {
    id: 'hujan',
    nama: 'Hujan',
    ikon: '🌧️',
    langitAtas: '#475569',
    langitBawah: '#94A3B8',
    warnaBukit: '#2D6A4F',
    warnaDaun: '#1B4332',
    warnaBunga: '#FB7185',
    warnaJalan: '#94A3B8',
    warnaAksen: '#38BDF8',
    kabutOpasitas: 0.28,
    matahariY: 96,
    warnaMatahari: '#CBD5E1',
    lampuNyala: true,
    hujan: true,
    vignetteOpasitas: 0.26
  }
};

export const DAFTAR_PROPERTI_TAMAN = [
  { id: 'langitTaman', nama: 'Langit, Matahari & Awan Kartun', kategori: 'Struktur & Dinding', lapisan: 'FAR', defaultX: 0, defaultY: 0, ukuran: 'besar', terkunci: true, dapatDigeser: false },
  { id: 'balonUdara', nama: 'Balon Udara Kecil', kategori: 'Dekorasi & Teks', lapisan: 'FAR', defaultX: 110, defaultY: 84, ukuran: 'kecil', animasi: 'melayang' },
  { id: 'bukitGedung', nama: 'Bukit Hijau & Gedung Jauh', kategori: 'Struktur & Dinding', lapisan: 'FAR', defaultX: 0, defaultY: 220, ukuran: 'besar', terkunci: true, dapatDigeser: false },
  { id: 'pohonBesar', nama: '3 Pohon Besar Berdaun Lebat', kategori: 'Alam & Hewan', lapisan: 'MID', defaultX: 20, defaultY: 196, ukuran: 'besar', dapatDigeser: false },
  { id: 'papanTaman', nama: 'Papan "Taman Kota"', kategori: 'Dekorasi & Teks', lapisan: 'MID', defaultX: 196, defaultY: 274, ukuran: 'sedang', teksKey: 'papanJudul' },
  { id: 'lampuTaman', nama: '2 Lampu Taman Klasik', kategori: 'Pencahayaan', lapisan: 'MID', defaultX: 0, defaultY: 310, ukuran: 'sedang', animasi: 'lampu', dapatDigeser: false },
  { id: 'kolamBebek', nama: 'Kolam Kecil & Bebek Berenang', kategori: 'Alam & Hewan', lapisan: 'MID', defaultX: 198, defaultY: 416, ukuran: 'besar', animasi: 'melayang' },
  { id: 'bangkuTaman', nama: 'Bangku Taman Kayu', kategori: 'Furnitur', lapisan: 'MID', defaultX: 18, defaultY: 406, ukuran: 'sedang', tempatTokoh: { id: 'bangku', nama: 'Di Bangku Taman Kayu', x: 24, y: 63, hadap: 'kanan' } },
  { id: 'tempatSampah', nama: 'Tempat Sampah Taman', kategori: 'Barang Harian', lapisan: 'MID', defaultX: 132, defaultY: 438, ukuran: 'kecil' },
  { id: 'gerobakEsKrim', nama: 'Penjual Es Krim Gerobak', kategori: 'Furnitur', lapisan: 'MID', defaultX: 278, defaultY: 382, ukuran: 'besar' },
  { id: 'jalanSetapak', nama: 'Jalan Setapak Batu & Rumput', kategori: 'Struktur & Dinding', lapisan: 'NEAR', defaultX: 0, defaultY: 0, ukuran: 'besar', terkunci: true, dapatDigeser: false },
  { id: 'bungaTaman', nama: 'Semak & Bunga Warna-Warni', kategori: 'Alam & Hewan', lapisan: 'NEAR', defaultX: 20, defaultY: 512, ukuran: 'sedang', dapatDigeser: false },
  { id: 'burungMerpati', nama: 'Burung Merpati Mematuk', kategori: 'Alam & Hewan', lapisan: 'NEAR', defaultX: 112, defaultY: 564, ukuran: 'kecil', animasi: 'napas' },
  { id: 'kupuKupu', nama: 'Kupu-Kupu Terbang Melingkar', kategori: 'Alam & Hewan', lapisan: 'NEAR', defaultX: 254, defaultY: 522, ukuran: 'kecil', animasi: 'melayang' },
  { id: 'daunJatuh', nama: 'Daun Jatuh Pelan', kategori: 'Alam & Hewan', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, ukuran: 'kecil', animasi: 'melayang', dapatDigeser: false },
  { id: 'rantingAtas', nama: 'Ranting Pohon Atas', kategori: 'Alam & Hewan', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, ukuran: 'sedang', dapatDigeser: false },
  { id: 'rumputDepan', nama: 'Rumput Tinggi & Bunga Bawah', kategori: 'Alam & Hewan', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 556, ukuran: 'sedang', dapatDigeser: false },
  { id: 'vignette', nama: 'Vignette Tepi Layar', kategori: 'Pencahayaan', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, ukuran: 'besar', terkunci: true, dapatDigeser: false },
  ...(PROPERTI_TAMBAHAN_PRESET_LAMA['taman-kota'] || [])
];

export function buatPropertiBawaanTaman() {
  const peta = {};
  for (let i = 0; i < DAFTAR_PROPERTI_TAMAN.length; i++) {
    const item = DAFTAR_PROPERTI_TAMAN[i];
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
    polaWallpaper: 'rumput-sintetis',
    parallaxAktif: true,
    tampilkanGarisLantai: false,
    tampilkanZonaAman: false,
    modeHemat: false,
    slotKarakter: 'tengah',
    teks: {
      papanJudul: 'Taman Kota',
      papanSub: 'Jaga Kebersihan!'
    },
    properti: buatPropertiBawaanTaman(),
    propertiKustom: []
  };
}

export function normalisasiKonfigTamanKota(latar) {
  const bawaan = buatKonfigTamanKotaBawaan();
  const masuk = latar && typeof latar === 'object' && latar.preset === 'taman-kota' ? latar : {};
  const varianKey = VARIAN_WAKTU_TAMAN[masuk.varianWaktu] ? masuk.varianWaktu : 'siang';
  const v = VARIAN_WAKTU_TAMAN[varianKey];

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

  const polaValid = (POLA_PRESET_LAMA['taman-kota'] || []).some((p) => p.id === masuk.polaWallpaper);
  const slotMap = buatSlotGabungan(SLOT_KARAKTER_TAMAN, DAFTAR_PROPERTI_TAMAN, { properti: propGabung, propertiKustom: kustom });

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
    polaWallpaper: polaValid ? masuk.polaWallpaper : 'rumput-sintetis',
    parallaxAktif: masuk.parallaxAktif !== false,
    tampilkanGarisLantai: Boolean(masuk.tampilkanGarisLantai),
    tampilkanZonaAman: Boolean(masuk.tampilkanZonaAman),
    modeHemat: Boolean(masuk.modeHemat),
    slotKarakter: slotMap[masuk.slotKarakter] ? masuk.slotKarakter : 'tengah',
    teks: {
      papanJudul: String(masuk.teks?.papanJudul ?? bawaan.teks.papanJudul),
      papanSub: String(masuk.teks?.papanSub ?? bawaan.teks.papanSub)
    },
    properti: propGabung,
    propertiKustom: kustom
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
  const hasil = acakDekorasiCerdas(
    norm,
    DAFTAR_PROPERTI_TAMAN,
    VARIAN_WAKTU_TAMAN,
    POLA_PRESET_LAMA['taman-kota'] || [],
    rng,
    { lantaiY: Math.round(640 * GARIS_LANTAI_TAMAN_RASIO) }
  );
  return {
    ...hasil,
    warnaDaun: pilih(['#2D8A56', '#3FA36B', '#1F7A8C', '#65A30D']),
    warnaBunga: pilih(['#FF5D8F', '#F43F5E', '#F59E0B', '#A855F7'])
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
  return `<g data-taman-prop="${id}" data-latar-prop="${id}" transform="${tf}">${kontenSvg}</g>`;
}

export function escTeksTaman(t) {
  return String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
