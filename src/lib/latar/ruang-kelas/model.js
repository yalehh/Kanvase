// Model Data & Registri Properti Modular: Latar "Ruang Kelas"
import {
  POLA_PRESET_LAMA,
  SLOT_TAMBAHAN_PRESET_LAMA,
  PROPERTI_TAMBAHAN_PRESET_LAMA
} from '../../../data/katalog-studio-latar.js';
import { acakDekorasiCerdas, buatSlotGabungan } from '../mesin-properti-prosedural.js';

export const OUTLINE_KELAS = '#2A2420';
export const GARIS_LANTAI_KELAS_RASIO = 0.78;

export const SLOT_KARAKTER_KELAS = {
  kiri: { id: 'kiri', nama: 'Slot Kiri (Depan Meja Guru)', x: 25, y: 66.5, hadap: 'kanan' },
  tengah: { id: 'tengah', nama: 'Slot Tengah (Depan Papan Tulis)', x: 48, y: 66.5, hadap: 'kanan' },
  kanan: { id: 'kanan', nama: 'Slot Kanan (Dekat Bangku Murid)', x: 74, y: 66.5, hadap: 'kiri' },
  ...(SLOT_TAMBAHAN_PRESET_LAMA.kelas || {})
};

export const VARIAN_WAKTU_KELAS = {
  pagi: {
    id: 'pagi',
    nama: 'Pagi',
    ikon: '🌅',
    warnaDinding: '#FFF1D0',
    warnaPapan: '#1E5B42',
    warnaLantai: '#F4DFC8',
    warnaAksen: '#F6C85F',
    langitLuarAtas: '#7DD3FC',
    langitLuarBawah: '#FEF3C7',
    cahayaJendelaOpasitas: 0.22,
    lampuNyala: false,
    hujan: false,
    vignetteOpasitas: 0.1
  },
  siang: {
    id: 'siang',
    nama: 'Siang',
    ikon: '☀️',
    warnaDinding: '#FFF7E6',
    warnaPapan: '#1B5E46',
    warnaLantai: '#F7ECE1',
    warnaAksen: '#E4572E',
    langitLuarAtas: '#38BDF8',
    langitLuarBawah: '#E0F2FE',
    cahayaJendelaOpasitas: 0.14,
    lampuNyala: false,
    hujan: false,
    vignetteOpasitas: 0.08
  },
  sore: {
    id: 'sore',
    nama: 'Sore',
    ikon: '🌇',
    warnaDinding: '#FDE6C4',
    warnaPapan: '#1E4D3B',
    warnaLantai: '#EBD3B5',
    warnaAksen: '#F59E0B',
    langitLuarAtas: '#EA5837',
    langitLuarBawah: '#FDBA74',
    cahayaJendelaOpasitas: 0.24,
    lampuNyala: true,
    hujan: false,
    vignetteOpasitas: 0.18
  },
  malam: {
    id: 'malam',
    nama: 'Malam',
    ikon: '🌙',
    warnaDinding: '#E8DEC8',
    warnaPapan: '#163D2E',
    warnaLantai: '#D4C3AE',
    warnaAksen: '#F6C85F',
    langitLuarAtas: '#0F172A',
    langitLuarBawah: '#1E3A5F',
    cahayaJendelaOpasitas: 0.08,
    lampuNyala: true,
    hujan: false,
    vignetteOpasitas: 0.28
  },
  hujan: {
    id: 'hujan',
    nama: 'Hujan',
    ikon: '🌧️',
    warnaDinding: '#E2E8F0',
    warnaPapan: '#1E4D3B',
    warnaLantai: '#CBD5E1',
    warnaAksen: '#38BDF8',
    langitLuarAtas: '#475569',
    langitLuarBawah: '#94A3B8',
    cahayaJendelaOpasitas: 0.1,
    lampuNyala: true,
    hujan: true,
    vignetteOpasitas: 0.24
  }
};

export const DAFTAR_PROPERTI_KELAS = [
  { id: 'dindingKelas', nama: 'Dinding Kelas & Plin Kayu', kategori: 'Struktur & Dinding', lapisan: 'FAR', defaultX: 0, defaultY: 0, ukuran: 'besar', terkunci: true, dapatDigeser: false },
  { id: 'jendelaKelas', nama: 'Jendela, Pohon Luar & Burung Lewat', kategori: 'Struktur & Dinding', lapisan: 'FAR', defaultX: 12, defaultY: 64, ukuran: 'besar' },
  { id: 'benderaGaruda', nama: 'Bendera Merah Putih & Lambang', kategori: 'Dekorasi & Teks', lapisan: 'FAR', defaultX: 130, defaultY: 34, ukuran: 'kecil' },
  { id: 'jamDindingKelas', nama: 'Jam Dinding Berdetak', kategori: 'Dekorasi & Teks', lapisan: 'FAR', defaultX: 222, defaultY: 48, ukuran: 'kecil', animasi: 'detak' },
  { id: 'posterHuruf', nama: 'Poster Alfabet & Perkalian', kategori: 'Dekorasi & Teks', lapisan: 'FAR', defaultX: 282, defaultY: 54, ukuran: 'kecil' },
  { id: 'petaKelas', nama: 'Peta Nusantara di Dinding', kategori: 'Dekorasi & Teks', lapisan: 'FAR', defaultX: 14, defaultY: 220, ukuran: 'sedang' },
  { id: 'papanTulis', nama: 'Papan Tulis Hijau & Kapur Ajaib', kategori: 'Dekorasi & Teks', lapisan: 'FAR', defaultX: 102, defaultY: 112, ukuran: 'besar', teksKey: 'judulPapan' },
  { id: 'rakBukuKelas', nama: 'Rak Buku Kelas Warna-Warni', kategori: 'Furnitur', lapisan: 'MID', defaultX: 12, defaultY: 320, ukuran: 'sedang' },
  { id: 'mejaGuru', nama: 'Meja Guru, Buku & Apel', kategori: 'Furnitur', lapisan: 'MID', defaultX: 18, defaultY: 382, ukuran: 'besar' },
  { id: 'globeKelas', nama: 'Globe Dunia di Meja', kategori: 'Dekorasi & Teks', lapisan: 'MID', defaultX: 74, defaultY: 346, ukuran: 'kecil' },
  { id: 'kapurPenghapus', nama: 'Kapur, Penghapus & Debu Kapur', kategori: 'Barang Harian', lapisan: 'MID', defaultX: 136, defaultY: 274, ukuran: 'kecil' },
  { id: 'mejaMurid', nama: '4 Bangku & Kursi Murid', kategori: 'Furnitur', lapisan: 'MID', defaultX: 144, defaultY: 368, ukuran: 'besar', tempatTokoh: { id: 'bangku', nama: 'Di Bangku Murid', x: 68, y: 64, hadap: 'kiri' } },
  { id: 'lantaiKeramik', nama: 'Lantai Keramik & Sorot Cahaya', kategori: 'Struktur & Dinding', lapisan: 'NEAR', defaultX: 0, defaultY: 0, ukuran: 'besar', terkunci: true, dapatDigeser: false },
  { id: 'tasSekolah', nama: 'Tas Sekolah Kuning', kategori: 'Barang Harian', lapisan: 'NEAR', defaultX: 116, defaultY: 468, ukuran: 'kecil' },
  { id: 'tempatSampahKelas', nama: 'Tempat Sampah Kelas', kategori: 'Barang Harian', lapisan: 'NEAR', defaultX: 300, defaultY: 448, ukuran: 'kecil' },
  { id: 'kertasKelas', nama: 'Kertas Berserakan di Lantai', kategori: 'Barang Harian', lapisan: 'NEAR', defaultX: 158, defaultY: 562, ukuran: 'kecil' },
  { id: 'pesawatKertasLantai', nama: 'Pesawat Kertas di Lantai', kategori: 'Barang Harian', lapisan: 'NEAR', defaultX: 214, defaultY: 574, ukuran: 'kecil' },
  { id: 'pesawatKertasTerbang', nama: 'Pesawat Kertas Melintas', kategori: 'Barang Harian', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 148, ukuran: 'kecil', animasi: 'melayang', dapatDigeser: false },
  { id: 'tiraiDepan', nama: 'Tepi Tirai Jendela Bergoyang', kategori: 'Dekorasi & Teks', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, ukuran: 'sedang', animasi: 'tirai', dapatDigeser: false },
  { id: 'tumpukanBukuDepan', nama: 'Tumpukan Buku Pojok Depan', kategori: 'Barang Harian', lapisan: 'FOREGROUND', defaultX: 278, defaultY: 548, ukuran: 'kecil' },
  { id: 'tanamanDepanKelas', nama: 'Tanaman Pot Sudut Kelas', kategori: 'Alam & Hewan', lapisan: 'FOREGROUND', defaultX: 12, defaultY: 540, ukuran: 'kecil', animasi: 'tirai' },
  { id: 'vignette', nama: 'Vignette Tepi Layar', kategori: 'Pencahayaan', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, ukuran: 'besar', terkunci: true, dapatDigeser: false },
  ...(PROPERTI_TAMBAHAN_PRESET_LAMA.kelas || [])
];

export function buatPropertiBawaanKelas() {
  const peta = {};
  for (let i = 0; i < DAFTAR_PROPERTI_KELAS.length; i++) {
    const item = DAFTAR_PROPERTI_KELAS[i];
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

export function buatKonfigRuangKelasBawaan() {
  const v = VARIAN_WAKTU_KELAS.pagi;
  return {
    preset: 'kelas',
    varianWaktu: 'pagi',
    warnaDinding: v.warnaDinding,
    warnaPapan: v.warnaPapan,
    warnaLantai: v.warnaLantai,
    warnaAksen: v.warnaAksen,
    polaWallpaper: 'keramik-putih',
    parallaxAktif: true,
    tampilkanGarisLantai: false,
    tampilkanZonaAman: false,
    modeHemat: false,
    slotKarakter: 'tengah',
    teks: {
      judulPapan: 'KELAS SERU!',
      barisPapan: ['1) Ayo Membaca', '2) 2 x 4 = 8', '3) Tetap Semangat']
    },
    properti: buatPropertiBawaanKelas(),
    propertiKustom: []
  };
}

export function normalisasiKonfigRuangKelas(latar) {
  const bawaan = buatKonfigRuangKelasBawaan();
  const masuk =
    latar && typeof latar === 'object' && (latar.preset === 'kelas' || latar.preset === 'ruang-kelas')
      ? latar
      : {};
  const varianKey = VARIAN_WAKTU_KELAS[masuk.varianWaktu] ? masuk.varianWaktu : 'pagi';
  const v = VARIAN_WAKTU_KELAS[varianKey];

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

  const polaValid = (POLA_PRESET_LAMA.kelas || []).some((p) => p.id === masuk.polaWallpaper);
  const slotMap = buatSlotGabungan(SLOT_KARAKTER_KELAS, DAFTAR_PROPERTI_KELAS, { properti: propGabung, propertiKustom: kustom });

  return {
    ...bawaan,
    ...masuk,
    preset: 'kelas',
    varianWaktu: varianKey,
    warnaDinding: masuk.warnaDinding || v.warnaDinding,
    warnaPapan: masuk.warnaPapan || v.warnaPapan,
    warnaLantai: masuk.warnaLantai || v.warnaLantai,
    warnaAksen: masuk.warnaAksen || v.warnaAksen,
    polaWallpaper: polaValid ? masuk.polaWallpaper : 'keramik-putih',
    parallaxAktif: masuk.parallaxAktif !== false,
    tampilkanGarisLantai: Boolean(masuk.tampilkanGarisLantai),
    tampilkanZonaAman: Boolean(masuk.tampilkanZonaAman),
    modeHemat: Boolean(masuk.modeHemat),
    slotKarakter: slotMap[masuk.slotKarakter] ? masuk.slotKarakter : 'tengah',
    teks: {
      judulPapan: String(masuk.teks?.judulPapan ?? bawaan.teks.judulPapan),
      barisPapan: Array.isArray(masuk.teks?.barisPapan) && masuk.teks.barisPapan.length
        ? masuk.teks.barisPapan.slice(0, 3).map(String)
        : bawaan.teks.barisPapan
    },
    properti: propGabung,
    propertiKustom: kustom
  };
}

export function terapkanVarianWaktuKelas(cfg, varianWaktu) {
  const key = VARIAN_WAKTU_KELAS[varianWaktu] ? varianWaktu : 'pagi';
  const v = VARIAN_WAKTU_KELAS[key];
  return {
    ...normalisasiKonfigRuangKelas(cfg),
    varianWaktu: key,
    warnaDinding: v.warnaDinding,
    warnaPapan: v.warnaPapan,
    warnaLantai: v.warnaLantai,
    warnaAksen: v.warnaAksen
  };
}

export function acakDekorasiKelas(cfg, rng = Math.random) {
  const norm = normalisasiKonfigRuangKelas(cfg);
  const pilih = (arr) => arr[Math.floor(rng() * arr.length)];
  const hasil = acakDekorasiCerdas(
    norm,
    DAFTAR_PROPERTI_KELAS,
    VARIAN_WAKTU_KELAS,
    POLA_PRESET_LAMA.kelas || [],
    rng,
    { lantaiY: Math.round(640 * GARIS_LANTAI_KELAS_RASIO) }
  );
  return {
    ...hasil,
    warnaDinding: pilih(['#FFF1D0', '#FFE8C2', '#FFF7E6', '#FDECD2']),
    warnaPapan: pilih(['#1E5B42', '#1B5E46', '#214E3A']),
    warnaAksen: pilih(['#F6C85F', '#E4572E', '#2A9D8F'])
  };
}

export function resetDekorasiKelas(varianWaktu = 'pagi') {
  return terapkanVarianWaktuKelas(buatKonfigRuangKelasBawaan(), varianWaktu);
}

export function buatWrapperPropertiKelas(id, cfgProp, cx, cy, kontenSvg, parallaxPx = 0) {
  if (cfgProp && cfgProp.tampil === false) return '';
  const dx = Number(cfgProp?.dx || 0) + parallaxPx;
  const dy = Number(cfgProp?.dy || 0);
  const skala = Number(cfgProp?.skala ?? 1);
  const rotasi = Number(cfgProp?.rotasi || 0);
  const flip = cfgProp?.flipH ? -1 : 1;
  const tf = `translate(${(cx + dx).toFixed(2)}, ${(cy + dy).toFixed(2)}) rotate(${rotasi.toFixed(1)}) scale(${(flip * skala).toFixed(3)}, ${skala.toFixed(3)}) translate(${(-cx).toFixed(2)}, ${(-cy).toFixed(2)})`;
  return `<g data-kelas-prop="${id}" data-latar-prop="${id}" transform="${tf}">${kontenSvg}</g>`;
}

export function escTeksKelas(t) {
  return String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
