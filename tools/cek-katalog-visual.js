// Skrip verifikasi katalog visual Tahap 7 (memeriksa jumlah minimal, duplikasi ID, dan kelayakan render)
import fs from 'fs';
import path from 'path';

import { PRESET_LATAR } from '../src/lib/latar/preset-latar.js';

const jalur = path.resolve(process.cwd(), 'src/data/katalog-visual.json');
const kv = JSON.parse(fs.readFileSync(jalur, 'utf8'));
const templateJalur = path.resolve(process.cwd(), 'src/data/template.json');
const daftarTemplate = JSON.parse(fs.readFileSync(templateJalur, 'utf8'));

const SYARAT_MINIMAL = [
  ['efekGerak', 40, 'Efek Gerak (Foto Jadi Gerak)'],
  ['transisi', 40, 'Transisi'],
  ['filter', 30, 'Filter'],
  ['bingkai', 30, 'Bingkai & Latar'],
  ['templateFoto', 20, 'Template Foto Jadi Gerak'],
  ['tataLetakKomik', 30, 'Tata Letak Komik'],
  ['balonKata', 25, 'Balon Kata'],
  ['onomatope', 40, 'Onomatope & Efek Komik'],
  ['gayaKomik', 15, 'Gaya Gambar Panel Komik'],
  ['animasiLogoMasuk', 40, 'Animasi Logo Masuk'],
  ['animasiLogoKeluar', 20, 'Animasi Logo Keluar & Loop'],
  ['latarLogo', 30, 'Latar Logo'],
  ['templateKarusel', 40, 'Template Karusel'],
  ['gayaKarusel', 30, 'Gaya Visual Karusel'],
  ['tataLetakSlide', 25, 'Tata Letak Per Slide'],
  ['ikonStiker', 1000, 'Pustaka Ikon & Elemen SVG'],
  ['polaLatar', 100, 'Pustaka Latar & Pola'],
  ['fontPustaka', 30, 'Pustaka Font'],
  ['paletWarna', 100, 'Palet Warna'],
  ['temaTautanBio', 20, 'Tema Tautan Bio']
];

let gagal = false;
console.log('=== LAPORAN VERIFIKASI KATALOG VISUAL ===');

for (const [kunci, min, label] of SYARAT_MINIMAL) {
  const daftar = kv[kunci] || [];
  const ids = new Set();
  let ganda = 0;
  let errorRender = 0;

  for (const item of daftar) {
    if (!item.id || ids.has(item.id)) ganda++;
    else ids.add(item.id);
    if (kunci === 'ikonStiker') {
      if (typeof item.svg !== 'string' || !item.svg.includes('<svg') || item.svg.includes('<script')) {
        errorRender++;
      }
    }
    if (kunci === 'tataLetakKomik') {
      if (!Array.isArray(item.panels) || item.panels.length === 0) errorRender++;
    }
  }

  const lulus = daftar.length >= min && ganda === 0 && errorRender === 0;
  if (!lulus) gagal = true;
  console.log(`- ${label}: ${daftar.length} (min ${min}), ID ganda: ${ganda}, error render: ${errorRender} -> ${lulus ? 'LULUS' : 'GAGAL'}`);
}

const presetIds = new Set(PRESET_LATAR.map((p) => p.id));
const presetOk = PRESET_LATAR.length >= 100 && presetIds.size === PRESET_LATAR.length;
if (!presetOk) gagal = true;
console.log(`- Preset Latar Studio: ${PRESET_LATAR.length} (min 100), unik: ${presetIds.size} -> ${presetOk ? 'LULUS' : 'GAGAL'}`);

const tplIds = new Set(daftarTemplate.map((t) => t.id));
const tplOk = daftarTemplate.length >= 1000 && tplIds.size === daftarTemplate.length;
if (!tplOk) gagal = true;
console.log(`- Template Proyek Video: ${daftarTemplate.length} (min 1000), unik: ${tplIds.size} -> ${tplOk ? 'LULUS' : 'GAGAL'}`);

if (gagal) {
  console.error('STATUS: GAGAL - ada katalog di bawah syarat minimal atau rusak.');
  process.exit(1);
}
console.log('STATUS: SEMUA KATALOG VISUAL LULUS TANPA ID GANDA DAN SIAP DIRENDER.');
