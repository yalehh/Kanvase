// Skrip CLI verifikasi jumlah & keunikan ID pustaka suara, musik, efek, dan gaya subtitle
import { DAFTAR_PRESET_SUARA } from '../src/lib/suara/pustaka.js';
import { DAFTAR_TRACK_MUSIK } from '../src/lib/musik/pustaka.js';
import { DAFTAR_EFEK_SUARA } from '../src/lib/musik/sintesis.js';
import { DAFTAR_GAYA_SUBTITLE } from '../src/lib/subtitle/gaya.js';

function cekUnik(daftar, label) {
  const set = new Set();
  const ganda = [];
  for (const item of daftar) {
    if (set.has(item.id)) ganda.push(item.id);
    set.add(item.id);
  }
  return { label, jumlah: daftar.length, ganda };
}

const hasil = [
  { ...cekUnik(DAFTAR_PRESET_SUARA, 'Preset Suara'), min: 90 },
  { ...cekUnik(DAFTAR_TRACK_MUSIK, 'Track Musik Prosedural'), min: 200 },
  { ...cekUnik(DAFTAR_EFEK_SUARA, 'Efek Suara Prosedural'), min: 200 },
  { ...cekUnik(DAFTAR_GAYA_SUBTITLE, 'Gaya Subtitle'), min: 50 }
];

console.log('=== LAPORAN VERIFIKASI PUSTAKA AUDIO & SUBTITLE ===');
let gagal = false;
for (const r of hasil) {
  const ok = r.jumlah >= r.min && r.ganda.length === 0;
  console.log(`- ${r.label}: ${r.jumlah} (min ${r.min}), ID ganda: ${r.ganda.length} -> ${ok ? 'LULUS' : 'GAGAL'}`);
  if (!ok) gagal = true;
}

if (gagal) {
  process.exit(1);
}
console.log('\nSTATUS: SEMUA PUSTAKA LULUS TANPA ID GANDA.');
