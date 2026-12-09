// Model Data & Registri Properti Modular: Latar "Ruang Kelas"
export const OUTLINE_KELAS = '#2A2420';
export const GARIS_LANTAI_KELAS_RASIO = 0.78;

export const SLOT_KARAKTER_KELAS = {
  kiri: { id: 'kiri', nama: 'Slot Kiri (Depan Meja Guru)', x: 25, y: 66.5, hadap: 'kanan' },
  tengah: { id: 'tengah', nama: 'Slot Tengah (Depan Papan Tulis)', x: 48, y: 66.5, hadap: 'kanan' },
  kanan: { id: 'kanan', nama: 'Slot Kanan (Dekat Bangku Murid)', x: 74, y: 66.5, hadap: 'kiri' }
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
    vignetteOpasitas: 0.08
  }
};

export const DAFTAR_PROPERTI_KELAS = [
  { id: 'dindingKelas', nama: 'Dinding Kelas & Plin Kayu', lapisan: 'FAR', defaultX: 0, defaultY: 0, dapatDigeser: false },
  { id: 'jendelaKelas', nama: 'Jendela, Pohon Luar & Burung Lewat', lapisan: 'FAR', defaultX: 12, defaultY: 64 },
  { id: 'benderaGaruda', nama: 'Bendera Merah Putih & Lambang', lapisan: 'FAR', defaultX: 130, defaultY: 34 },
  { id: 'jamDindingKelas', nama: 'Jam Dinding Berdetak', lapisan: 'FAR', defaultX: 222, defaultY: 48 },
  { id: 'posterHuruf', nama: 'Poster Alfabet & Perkalian', lapisan: 'FAR', defaultX: 282, defaultY: 54 },
  { id: 'petaKelas', nama: 'Peta Nusantara di Dinding', lapisan: 'FAR', defaultX: 14, defaultY: 220 },
  { id: 'papanTulis', nama: 'Papan Tulis Hijau & Kapur Ajaib', lapisan: 'FAR', defaultX: 102, defaultY: 112 },
  { id: 'rakBukuKelas', nama: 'Rak Buku Kelas Warna-Warni', lapisan: 'MID', defaultX: 12, defaultY: 320 },
  { id: 'mejaGuru', nama: 'Meja Guru, Buku & Apel', lapisan: 'MID', defaultX: 18, defaultY: 382 },
  { id: 'globeKelas', nama: 'Globe Dunia di Meja', lapisan: 'MID', defaultX: 74, defaultY: 346 },
  { id: 'kapurPenghapus', nama: 'Kapur, Penghapus & Debu Kapur', lapisan: 'MID', defaultX: 136, defaultY: 274 },
  { id: 'mejaMurid', nama: '4 Bangku & Kursi Murid', lapisan: 'MID', defaultX: 144, defaultY: 368 },
  { id: 'lantaiKeramik', nama: 'Lantai Keramik & Sorot Cahaya', lapisan: 'NEAR', defaultX: 0, defaultY: 0, dapatDigeser: false },
  { id: 'tasSekolah', nama: 'Tas Sekolah Kuning', lapisan: 'NEAR', defaultX: 116, defaultY: 468 },
  { id: 'tempatSampahKelas', nama: 'Tempat Sampah Kelas', lapisan: 'NEAR', defaultX: 300, defaultY: 448 },
  { id: 'kertasKelas', nama: 'Kertas Berserakan di Lantai', lapisan: 'NEAR', defaultX: 158, defaultY: 562 },
  { id: 'pesawatKertasLantai', nama: 'Pesawat Kertas di Lantai', lapisan: 'NEAR', defaultX: 214, defaultY: 574 },
  { id: 'pesawatKertasTerbang', nama: 'Pesawat Kertas Melintas', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 148, dapatDigeser: false },
  { id: 'tiraiDepan', nama: 'Tepi Tirai Jendela Bergoyang', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, dapatDigeser: false },
  { id: 'tumpukanBukuDepan', nama: 'Tumpukan Buku Pojok Depan', lapisan: 'FOREGROUND', defaultX: 278, defaultY: 548 },
  { id: 'tanamanDepanKelas', nama: 'Tanaman Pot Sudut Kelas', lapisan: 'FOREGROUND', defaultX: 12, defaultY: 540 },
  { id: 'vignette', nama: 'Vignette Tepi Layar', lapisan: 'FOREGROUND', defaultX: 0, defaultY: 0, dapatDigeser: false }
];

export function buatPropertiBawaanKelas() {
  const peta = {};
  for (const item of DAFTAR_PROPERTI_KELAS) {
    peta[item.id] = { tampil: true, dx: 0, dy: 0, skala: 1, rotasi: 0, flipH: false };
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
    parallaxAktif: true,
    tampilkanGarisLantai: false,
    tampilkanZonaAman: false,
    slotKarakter: 'tengah',
    teks: {
      judulPapan: 'KELAS SERU!',
      barisPapan: ['1) Ayo Membaca', '2) 2 x 4 = 8', '3) Tetap Semangat']
    },
    properti: buatPropertiBawaanKelas()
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
    preset: 'kelas',
    varianWaktu: varianKey,
    warnaDinding: masuk.warnaDinding || v.warnaDinding,
    warnaPapan: masuk.warnaPapan || v.warnaPapan,
    warnaLantai: masuk.warnaLantai || v.warnaLantai,
    warnaAksen: masuk.warnaAksen || v.warnaAksen,
    parallaxAktif: masuk.parallaxAktif !== false,
    tampilkanGarisLantai: Boolean(masuk.tampilkanGarisLantai),
    tampilkanZonaAman: Boolean(masuk.tampilkanZonaAman),
    slotKarakter: SLOT_KARAKTER_KELAS[masuk.slotKarakter] ? masuk.slotKarakter : 'tengah',
    teks: {
      judulPapan: String(masuk.teks?.judulPapan ?? bawaan.teks.judulPapan),
      barisPapan: Array.isArray(masuk.teks?.barisPapan) && masuk.teks.barisPapan.length
        ? masuk.teks.barisPapan.slice(0, 3).map(String)
        : bawaan.teks.barisPapan
    },
    properti: propGabung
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
  const nextProp = structuredClone(norm.properti);
  for (const key of ['petaKelas', 'posterHuruf', 'globeKelas', 'tasSekolah', 'kertasKelas', 'pesawatKertasLantai']) {
    nextProp[key].tampil = rng() > 0.2;
  }
  return {
    ...norm,
    warnaDinding: pilih(['#FFF1D0', '#FFE8C2', '#FFF7E6', '#FDECD2']),
    warnaPapan: pilih(['#1E5B42', '#1B5E46', '#214E3A']),
    warnaAksen: pilih(['#F6C85F', '#E4572E', '#2A9D8F']),
    properti: nextProp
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
  return `<g data-kelas-prop="${id}" transform="${tf}">${kontenSvg}</g>`;
}

export function escTeksKelas(t) {
  return String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
