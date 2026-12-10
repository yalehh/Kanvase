// Model Data & Registri Properti Modular: Latar "Kota Malam"
import {
  POLA_PRESET_LAMA,
  SLOT_TAMBAHAN_PRESET_LAMA,
  PROPERTI_TAMBAHAN_PRESET_LAMA
} from '../../../data/katalog-studio-latar.js';
import { acakDekorasiCerdas, buatSlotGabungan } from '../mesin-properti-prosedural.js';

export const OUTLINE_KOTA = '#2A2420';
export const GARIS_LANTAI_KOTA_RASIO = 0.78;

export const SLOT_KARAKTER_KOTA = {
  kiri: { id: 'kiri', nama: 'Slot Kiri (Dekat Halte)', x: 25, y: 66.5, hadap: 'kanan' },
  tengah: { id: 'tengah', nama: 'Slot Tengah (Trotoar Kota)', x: 48, y: 66.5, hadap: 'kanan' },
  kanan: { id: 'kanan', nama: 'Slot Kanan (Dekat Kios)', x: 75, y: 66.5, hadap: 'kiri' },
  ...(SLOT_TAMBAHAN_PRESET_LAMA['kota-malam'] || {})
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
    hujan: false,
    vignetteOpasitas: 0.34
  },
  pagi: {
    id: 'pagi',
    nama: 'Pagi',
    ikon: '☀️',
    langitAtas: '#60A5FA',
    langitBawah: '#FDE68A',
    warnaGedung: '#475569',
    warnaTrotoar: '#64748B',
    warnaNeon: '#E4572E',
    warnaAksen: '#F59E0B',
    bintangOpasitas: 0,
    lampuJalanNyala: false,
    hujan: false,
    vignetteOpasitas: 0.1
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
    hujan: false,
    vignetteOpasitas: 0.2
  },
  hujan: {
    id: 'hujan',
    nama: 'Hujan',
    ikon: '🌧️',
    langitAtas: '#1E293B',
    langitBawah: '#334155',
    warnaGedung: '#1E293B',
    warnaTrotoar: '#2B3444',
    warnaNeon: '#38BDF8',
    warnaAksen: '#F6C85F',
    bintangOpasitas: 0,
    lampuJalanNyala: true,
    hujan: true,
    vignetteOpasitas: 0.36
  }
};

export const DAFTAR_PROPERTI_KOTA = [
  { id: 'langitKota', nama: 'Langit Malam, Bulan & 20 Bintang', kategori: 'Struktur & Dinding', lapisan: 'FAR', defaultX: 0, defaultY: 0, ukuran: 'besar', terkunci: true, dapatDigeser: false },
  { id: 'gedungTinggi', nama: 'Siluet Gedung & Jendela Acak', kategori: 'Struktur & Dinding', lapisan: 'FAR', defaultX: 0, defaultY: 140, ukuran: 'besar', terkunci: true, dapatDigeser: false },
  { id: 'pesawatKecil', nama: 'Pesawat Kecil Melintas', kategori: 'Elektronik & Alat', lapisan: 'FAR', defaultX: 160, defaultY: 82, ukuran: 'kecil', animasi: 'melayang' },
  { id: 'deretanToko', nama: 'Deretan Toko & Papan Neon', kategori: 'Dekorasi & Teks', lapisan: 'MID', defaultX: 16, defaultY: 274, ukuran: 'besar', teksKey: 'papanNeon1' },
  { id: 'halteBus', nama: 'Halte Bus & Bangku', kategori: 'Furnitur', lapisan: 'MID', defaultX: 16, defaultY: 368, ukuran: 'besar', teksKey: 'namaHalte', tempatTokoh: { id: 'halte', nama: 'Di Halte Bus', x: 24, y: 63, hadap: 'kanan' } },
  { id: 'mobilLewat', nama: 'Mobil Lewat Pelan di Jalan', kategori: 'Elektronik & Alat', lapisan: 'MID', defaultX: 160, defaultY: 454, ukuran: 'sedang', animasi: 'melayang', dapatDigeser: false },
  { id: 'mobilParkir', nama: 'Mobil Kartun Parkir', kategori: 'Elektronik & Alat', lapisan: 'MID', defaultX: 132, defaultY: 416, ukuran: 'sedang' },
  { id: 'kiosBakso', nama: 'Kios Bakso / Kopi Beruap', kategori: 'Furnitur', lapisan: 'MID', defaultX: 256, defaultY: 344, ukuran: 'besar', teksKey: 'papanNeon2', animasi: 'uap' },
  { id: 'tongSampah', nama: 'Tong Sampah Kota', kategori: 'Barang Harian', lapisan: 'MID', defaultX: 230, defaultY: 446, ukuran: 'kecil' },
  { id: 'tiangLampu', nama: '3 Tiang Lampu Jalan', kategori: 'Pencahayaan', lapisan: 'MID', defaultX: 0, defaultY: 250, ukuran: 'sedang', animasi: 'lampu', dapatDigeser: false },
  { id: 'trotoar', nama: 'Trotoar Garis & Zebra Cross', kategori: 'Struktur & Dinding', lapisan: 'NEAR', defaultX: 0, defaultY: 0, ukuran: 'besar', terkunci: true, dapatDigeser: false },
  { id: 'genanganAir', nama: 'Genangan Air Pantulan Lampu', kategori: 'Alam & Hewan', lapisan: 'NEAR', defaultX: 120, defaultY: 576, ukuran: 'sedang', animasi: 'lampu' },
  { id: 'kucingJalan', nama: 'Kucing Pinggir Jalan', kategori: 'Alam & Hewan', lapisan: 'NEAR', defaultX: 288, defaultY: 540, ukuran: 'kecil', animasi: 'napas' },
  { id: 'kunangDebu', nama: 'Kunang-Kunang & Debu Cahaya', kategori: 'Pencahayaan', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, ukuran: 'sedang', animasi: 'lampu', dapatDigeser: false },
  { id: 'kabelListrik', nama: 'Kabel Listrik Melintang', kategori: 'Struktur & Dinding', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 28, ukuran: 'besar', dapatDigeser: false },
  { id: 'pagarRendah', nama: 'Pagar Rendah Trotoar', kategori: 'Struktur & Dinding', lapisan: 'FOREGROUND', defaultX: 244, defaultY: 564, ukuran: 'sedang' },
  { id: 'daunDepan', nama: 'Daun Tanaman Sudut', kategori: 'Alam & Hewan', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 552, ukuran: 'kecil', animasi: 'tirai' },
  { id: 'vignette', nama: 'Vignette Malam', kategori: 'Pencahayaan', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, ukuran: 'besar', terkunci: true, dapatDigeser: false },
  ...(PROPERTI_TAMBAHAN_PRESET_LAMA['kota-malam'] || [])
];

export function buatPropertiBawaanKota() {
  const peta = {};
  for (let i = 0; i < DAFTAR_PROPERTI_KOTA.length; i++) {
    const item = DAFTAR_PROPERTI_KOTA[i];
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

export function buatKonfigKotaMalamBawaan() {
  const v = VARIAN_WAKTU_KOTA.malam;
  return {
    preset: 'kota-malam',
    varianWaktu: 'malam',
    warnaDinding: v.langitAtas,
    warnaLantai: v.warnaTrotoar,
    warnaNeon: v.warnaNeon,
    warnaAksen: v.warnaAksen,
    polaWallpaper: 'aspal',
    parallaxAktif: true,
    tampilkanGarisLantai: false,
    tampilkanZonaAman: false,
    modeHemat: false,
    slotKarakter: 'tengah',
    teks: {
      papanNeon1: 'KOPI 24J',
      papanNeon2: 'BAKSO ENAK',
      namaHalte: 'HALTE KOTA'
    },
    properti: buatPropertiBawaanKota(),
    propertiKustom: []
  };
}

export function normalisasiKonfigKotaMalam(latar) {
  const bawaan = buatKonfigKotaMalamBawaan();
  const masuk = latar && typeof latar === 'object' && latar.preset === 'kota-malam' ? latar : {};
  const varianKey = VARIAN_WAKTU_KOTA[masuk.varianWaktu] ? masuk.varianWaktu : 'malam';
  const v = VARIAN_WAKTU_KOTA[varianKey];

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

  const polaValid = (POLA_PRESET_LAMA['kota-malam'] || []).some((p) => p.id === masuk.polaWallpaper);
  const slotMap = buatSlotGabungan(SLOT_KARAKTER_KOTA, DAFTAR_PROPERTI_KOTA, { properti: propGabung, propertiKustom: kustom });

  return {
    ...bawaan,
    ...masuk,
    preset: 'kota-malam',
    varianWaktu: varianKey,
    warnaDinding: masuk.warnaDinding || v.langitAtas,
    warnaLantai: masuk.warnaLantai || v.warnaTrotoar,
    warnaNeon: masuk.warnaNeon || v.warnaNeon,
    warnaAksen: masuk.warnaAksen || v.warnaAksen,
    polaWallpaper: polaValid ? masuk.polaWallpaper : 'aspal',
    parallaxAktif: masuk.parallaxAktif !== false,
    tampilkanGarisLantai: Boolean(masuk.tampilkanGarisLantai),
    tampilkanZonaAman: Boolean(masuk.tampilkanZonaAman),
    modeHemat: Boolean(masuk.modeHemat),
    slotKarakter: slotMap[masuk.slotKarakter] ? masuk.slotKarakter : 'tengah',
    teks: {
      papanNeon1: String(masuk.teks?.papanNeon1 ?? bawaan.teks.papanNeon1),
      papanNeon2: String(masuk.teks?.papanNeon2 ?? bawaan.teks.papanNeon2),
      namaHalte: String(masuk.teks?.namaHalte ?? bawaan.teks.namaHalte)
    },
    properti: propGabung,
    propertiKustom: kustom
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
  const hasil = acakDekorasiCerdas(
    norm,
    DAFTAR_PROPERTI_KOTA,
    VARIAN_WAKTU_KOTA,
    POLA_PRESET_LAMA['kota-malam'] || [],
    rng,
    { lantaiY: Math.round(640 * GARIS_LANTAI_KOTA_RASIO) }
  );
  return {
    ...hasil,
    warnaNeon: pilih(['#FF4D8D', '#38BDF8', '#F6C85F', '#34D399']),
    warnaAksen: pilih(['#F6C85F', '#FDE047', '#FB7185'])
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
  return `<g data-kota-prop="${id}" data-latar-prop="${id}" transform="${tf}">${kontenSvg}</g>`;
}

export function escTeksKota(t) {
  return String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
