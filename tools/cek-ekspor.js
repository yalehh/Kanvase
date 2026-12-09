// Skrip CLI verifikasi ekspor: uji proyek contoh, dimensi frame SVG, durasi audio, prompt, & paket ZIP
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { migrasiProyek, buatSceneBawaan } from '../src/lib/proyek.js';
import { buatSvgStringScene, dimensiUntukRasio } from '../src/lib/renderer.js';
import { hitungTotalDurasiProyek } from '../src/lib/mixer.js';
import { kumpulkanSemuaSegmenProyek, eksporKeSrt } from '../src/lib/subtitle/gaya.js';
import { buatPromptProyek } from '../src/lib/ekspor/prompt-thumbnail.js';
import { buatZipUint8, bacaZipUint8 } from '../src/lib/ekspor/zip.js';
import { setDataCache } from '../src/lib/data-loader.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// Muat data tokoh-bagian & katalog untuk renderer Node
const bagian = JSON.parse(fs.readFileSync(path.join(rootDir, 'src/data/tokoh-bagian.json'), 'utf8'));
const katalog = JSON.parse(fs.readFileSync(path.join(rootDir, 'src/data/katalog-tokoh.json'), 'utf8'));
setDataCache('tokoh-bagian', bagian);
setDataCache('katalog-tokoh', katalog);

const proyekContoh = migrasiProyek({
  judul: 'Uji Ekspor 30 Detik',
  pengaturan: { durasi: 30, rasio: '9:16', bahasa: 'Indonesia santai', tujuan: 'Ngajarin', nada: 'hangat' },
  ide: { topik: 'Tips hemat anak kos', hookTerpilih: 'Jangan sampai saldo habis sebelum tanggal 10!' },
  tokoh: [{ ...katalog[0], id: 'tk_1' }],
  scenes: Array.from({ length: 5 }, (_, i) => ({
    ...buatSceneBawaan(i + 1, `Kalimat narasi adegan ke ${i + 1} untuk uji durasi.`),
    durasi: 6,
    penempatan: [{ tokohId: 'tk_1', x: 50, y: 65, skala: 1.3, pose: 'bicara', ekspresi: 'senang' }]
  }))
});

const durasiTotal = hitungTotalDurasiProyek(proyekContoh);
const dim = dimensiUntukRasio(proyekContoh.pengaturan.rasio);
const frames = [0.2, 2.5, 5.1].map((t) => buatSvgStringScene(proyekContoh.scenes[0], proyekContoh, t));
const segmen = kumpulkanSemuaSegmenProyek(proyekContoh);
const srt = eksporKeSrt(segmen);
const prompt = buatPromptProyek(proyekContoh, { target: 'veo' });

// Uji roundtrip ZIP
const zipBytes = buatZipUint8([
  { nama: 'proyek.json', data: JSON.stringify(proyekContoh) },
  { nama: 'subtitle.srt', data: srt }
]);
const zipHasil = bacaZipUint8(zipBytes);
const roundtripOk = zipHasil.has('proyek.json') && zipHasil.has('subtitle.srt');

console.log('=== LAPORAN VERIFIKASI EKSPOR ===');
console.log(`Durasi total proyek: ${durasiTotal} detik (target: 30 detik)`);
console.log(`Dimensi rasio 9:16: ${dim.w}x${dim.h}`);
console.log(`Jumlah frame SVG uji dirender: ${frames.length} (semua valid <svg>: ${frames.every((f) => f.includes('<svg'))})`);
console.log(`Segmen subtitle: ${segmen.length}, panjang SRT: ${srt.length} karakter`);
console.log(`Prompt Veo dihasilkan: ${prompt.scenePrompts.length} adegan`);
console.log(`Roundtrip ZIP lokal: ${roundtripOk ? 'LULUS' : 'GAGAL'} (${zipBytes.length} byte)`);

if (durasiTotal !== 30 || dim.w !== 360 || dim.h !== 640 || !frames.every((f) => f.includes('<svg')) || !roundtripOk) {
  console.error('VERIFIKASI EKSPOR GAGAL');
  process.exit(1);
}
console.log('\nSTATUS: PIPELINE EKSPOR LULUS.');
