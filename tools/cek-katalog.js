// Skrip CLI verifikasi katalog 500 tokoh & pembangkit /src/data/katalog-tokoh.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hasilkanKatalog500, verifikasiKatalog } from '../src/lib/tokoh/katalog.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const bagianPath = path.join(rootDir, 'src/data/tokoh-bagian.json');
const katalogPath = path.join(rootDir, 'src/data/katalog-tokoh.json');

const bagian = JSON.parse(fs.readFileSync(bagianPath, 'utf8'));
const katalog = hasilkanKatalog500(bagian);
fs.writeFileSync(katalogPath, JSON.stringify(katalog, null, 2), 'utf8');

const laporan = verifikasiKatalog(katalog, bagian);

console.log('=== LAPORAN VERIFIKASI KATALOG TOKOH ===');
console.log(`Total tokoh: ${laporan.total}`);
console.log(`Duplikasi resep: ${laporan.duplikat.length}`);
console.log(`Skor keberagaman rata-rata: ${laporan.skorKeberagaman}`);
console.log('\nDistribusi per kategori:');
for (const [kat, jml] of Object.entries(laporan.perKategori)) {
  console.log(`  - ${kat}: ${jml}`);
}
console.log('\nDistribusi jenis tubuh (minimal 15 per jenis):');
for (const [tubuh, jml] of Object.entries(laporan.perTubuh)) {
  console.log(`  - ${tubuh}: ${jml}`);
}

if (!laporan.lolos) {
  console.error('\nGAGAL VERIFIKASI:', JSON.stringify(laporan, null, 2));
  process.exit(1);
}

console.log('\nSTATUS: LULUS SEMUA ATURAN KEBERAGAMAN.');
