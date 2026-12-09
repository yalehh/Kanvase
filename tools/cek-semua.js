// Pemeriksa terpadu seluruh katalog, pustaka, mesin ekspor, dan unit test Kanvas Cerita
import { execSync } from 'node:child_process';

const daftarUji = [
  { nama: 'Verifikasi Katalog 500 Tokoh & Gaya', cmd: 'node tools/cek-katalog.js' },
  { nama: 'Verifikasi Pustaka Suara, Musik, SFX & Subtitle', cmd: 'node tools/cek-pustaka.js' },
  { nama: 'Verifikasi Mesin Ekspor, ZIP, Prompt & Thumbnail', cmd: 'node tools/cek-ekspor.js' },
  { nama: 'Verifikasi 20 Katalog Visual & 300+ Ikon', cmd: 'node tools/cek-katalog-visual.js' },
  { nama: 'Unit Test Otomatis (node --test)', cmd: 'node --test tools/unit.test.js' }
];

let gagal = 0;
console.log('=== PEMERIKSAAN MENYELURUH KANVAS CERITA ===\n');

for (const u of daftarUji) {
  process.stdout.write(`▶ ${u.nama}... `);
  try {
    execSync(u.cmd, { stdio: 'pipe' });
    console.log('LULUS ✅');
  } catch (err) {
    gagal++;
    console.log('GAGAL ❌');
    console.error(err.stdout?.toString() || err.stderr?.toString() || err.message);
  }
}

console.log(`\nRingkasan: ${daftarUji.length - gagal}/${daftarUji.length} pemeriksaan lulus.`);
if (gagal > 0) process.exit(1);
