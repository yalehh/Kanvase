// Unit test lengkap memakai node:test untuk seluruh logika inti Kanvas Cerita (Tahap 1–8)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { bersihkanPagarJson } from '../src/lib/ai.js';
import { validasiStrukturProyek, migrasiProyek, RiwayatSnapshot, normalisasiAset, sanitasiUntukEkspor } from '../src/lib/proyek.js';
import { sanitasiSvg, samarkanTeksSensitif } from '../src/lib/storage.js';
import { normalisasiTeksIndonesia, estimasiDurasiNarasi } from '../src/lib/suara/pustaka.js';
import { pecahTeksKeSegmen, eksporKeSrt, parseSrtKeSegmen } from '../src/lib/subtitle/gaya.js';
import { cariTitikSnap, pisahKlipDiPlayhead } from '../src/lib/timeline/model.js';
import { buatZipUint8, bacaZipUint8 } from '../src/lib/ekspor/zip.js';
import { cekKontrasWarna } from '../src/lib/ekspor/prompt-thumbnail.js';
import { buatMatriksQr, buatQrSvg } from '../src/lib/media/qr.js';
import { bacaOrientasiExifJpeg } from '../src/lib/media/gambar.js';
import { inisialisasiPenyediaSceneBawaan, ambilPenyediaScene, renderSvgSlideshow, renderSvgPanelKomik } from '../src/lib/scene-provider.js';
import { buatOpsiProyekPelangi, buatOpsiProyekCeritaEdukasi } from '../src/lib/cerita-edukasi.js';
import { kumpulkanSemuaSegmenProyek, formatSubtitleDuaBaris, bersihkanNarasiUntukSuara } from '../src/lib/subtitle/gaya.js';
import { renderTokohSvg } from '../src/lib/tokoh/rig.js';
import { buatSvgStringScene } from '../src/lib/renderer.js';
import { pemeriksaSiapEkspor } from '../src/lib/ekspor/mesin.js';

test('bersihkanPagarJson menghapus pagar markdown json', () => {
  const input = '```json\n{"hooks": ["Halo"]}\n```';
  assert.deepEqual(JSON.parse(bersihkanPagarJson(input)), { hooks: ['Halo'] });
});

test('validasiStrukturProyek & migrasiProyek menjaga integritas model data hingga versi 8', () => {
  assert.equal(validasiStrukturProyek({ judul: 'Tes', pengaturan: {} }).sah, true);
  assert.equal(validasiStrukturProyek({ judul: '' }).sah, false);
  const p = migrasiProyek({ judul: 'Proyek Lama', versi: 5 });
  assert.equal(p.versi, 8);
  assert.ok(Array.isArray(p.scenes) && p.scenes.length >= 4);
  assert.ok(p.ekspor && p.prompt && p.thumbnail && p.unggah);
  assert.ok(p.media && Array.isArray(p.media.slideshow) && Array.isArray(p.media.komik));
  assert.equal(sanitasiUntukEkspor({ ...p, apiKey: 'RAHASIA' }).apiKey, undefined);
});

test('normalisasiAset mengisi field koleksi, tag, dan favorit dengan aman', () => {
  const a = normalisasiAset({ nama: 'Foto Produk' });
  assert.equal(a.koleksi, 'Umum');
  assert.equal(a.favorit, false);
  assert.ok(Array.isArray(a.tag));
});

test('sanitasiSvg & samarkanTeksSensitif membersihkan skrip dan kunci API', () => {
  const kotor = '<svg><script>alert(1)</script><rect onclick="evil()" fill="red"/><a href="javascript:alert(2)">x</a></svg>';
  const bersih = sanitasiSvg(kotor);
  assert.equal(bersih.includes('<script'), false);
  assert.equal(bersih.includes('onclick'), false);
  assert.equal(bersih.includes('javascript:'), false);

  const logAman = samarkanTeksSensitif('Gagal Bearer abc123xyz ?key=AIzaSyTestKey123456789012345');
  assert.equal(logAman.includes('abc123xyz'), false);
  assert.equal(logAman.includes('AIzaSyTest'), false);
});

test('RiwayatSnapshot mendukung undo dan redo hingga batas maksimal', () => {
  const r = new RiwayatSnapshot(3);
  r.catat({ topik: 'A' });
  r.catat({ topik: 'B' });
  r.catat({ topik: 'C' });
  r.catat({ topik: 'D' });
  assert.equal(r.undo().topik, 'C');
  assert.equal(r.redo().topik, 'D');
});

test('normalisasiTeksIndonesia & estimasiDurasiNarasi membaca angka dan rupiah', () => {
  const hasil = normalisasiTeksIndonesia('Harga Rp 15000 diskon 20% utk UMKM');
  assert.ok(hasil.includes('lima belas ribu rupiah'));
  assert.ok(hasil.includes('dua puluh persen'));
  assert.ok(estimasiDurasiNarasi('Satu dua tiga empat lima') >= 1.5);
});

test('Subtitle segmentasi dan roundtrip SRT -> parseSrtKeSegmen', () => {
  const segs = pecahTeksKeSegmen('Ini adalah uji coba subtitle otomatis.', 0, 4, 3);
  assert.equal(segs.length, 2);
  const srt = eksporKeSrt(segs);
  const parsed = parseSrtKeSegmen(srt);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].teks, segs[0].teks);
});

test('Timeline snapping & split klip bekerja akurat', () => {
  const tl = {
    playhead: 2.5,
    track: [{ klip: [{ id: 'k1', mulai: 0, durasi: 5 }] }]
  };
  assert.equal(cariTitikSnap(tl, 2.42, 'lain'), 2.5);
  const ok = pisahKlipDiPlayhead(tl.track[0], 'k1', 2.5);
  assert.equal(ok, true);
  assert.equal(tl.track[0].klip.length, 2);
  assert.equal(tl.track[0].klip[0].durasi, 2.5);
  assert.equal(tl.track[0].klip[1].mulai, 2.5);
});

test('ZIP writer & reader roundtrip menyimpan UTF-8 tanpa korup', () => {
  const raw = buatZipUint8([{ nama: 'catatan.txt', data: 'Halo Kanvas Cerita Nusantara!' }]);
  const map = bacaZipUint8(raw);
  assert.equal(new TextDecoder().decode(map.get('catatan.txt')), 'Halo Kanvas Cerita Nusantara!');
});

test('cekKontrasWarna mendeteksi kontras AA dengan benar', () => {
  assert.equal(cekKontrasWarna('#FFFFFF', '#2B2622').lolosAA, true);
  assert.equal(cekKontrasWarna('#F6C85F', '#FFFFFF').lolosAA, false);
});

test('Generator QR murni JS menghasilkan matriks kuadrat dan SVG sah', () => {
  const mat = buatMatriksQr('https://kanvascerita.local');
  assert.ok(mat.length >= 21 && mat.length === mat[0].length);
  const svg = buatQrSvg('https://kanvascerita.local');
  assert.ok(svg.startsWith('<svg') && svg.includes('<path d="M'));
});

test('bacaOrientasiExifJpeg mengembalikan orientasi baku 1 pada buffer non-EXIF', () => {
  const buf = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]).buffer;
  assert.equal(bacaOrientasiExifJpeg(buf), 1);
});

test('Registri penyedia scene Tahap 7 merender slideshow & panel komik', () => {
  inisialisasiPenyediaSceneBawaan();
  assert.ok(typeof ambilPenyediaScene('slideshow') === 'function');
  assert.ok(typeof ambilPenyediaScene('komik') === 'function');
  const svgSlide = renderSvgSlideshow({ foto: [{ dataUrl: 'data:image/png;base64,AA==', teks: 'Halo' }] }, { w: 360, h: 640, waktu: 1, durasi: 4 });
  assert.ok(svgSlide.includes('<image href="data:image/png;base64,AA=="'));
  const svgKomik = renderSvgPanelKomik({ panel: [{ dialog: 'Cek panel!' }] }, { w: 360, h: 640, waktu: 0, durasi: 4 });
  assert.ok(svgKomik.includes('Cek panel!'));
});

test('Semua 41 tool di src/data/tools.json berstatus aktif', () => {
  const tools = JSON.parse(fs.readFileSync(path.resolve('src/data/tools.json'), 'utf8'));
  assert.equal(tools.length, 41);
  assert.equal(tools.filter((t) => t.status !== 'aktif').length, 0);
});

test('Cerita Pelangi 30s 9:16 memiliki 5 adegan presisi, subtitle verbatim tengah 2 baris, tokoh Rani & siap ekspor MP4 6/6', () => {
  const paket = buatOpsiProyekPelangi();
  const proyek = migrasiProyek(paket);

  assert.equal(proyek.pengaturan.rasio, '9:16');
  assert.equal(proyek.pengaturan.durasi, 30);
  assert.equal(proyek.scenes.length, 5);
  assert.deepEqual(proyek.scenes.map((s) => s.durasi), [5, 7, 8, 6, 4]);
  assert.equal(proyek.subtitle.posisi, 'tengah');
  assert.equal(proyek.subtitle.mode, 'dua-baris');
  assert.equal(proyek.ekspor.preset, 'shorts-1080');
  assert.equal(proyek.ekspor.resolusi, '1080x1920');
  assert.equal(proyek.ekspor.format, 'mp4');
  assert.equal(proyek.tokoh.length, 1);
  assert.equal(proyek.tokoh[0].nama, 'Rani');
  assert.equal(proyek.tokoh[0].rakitan.rambut, 'kuncir-dua');
  assert.equal(proyek.tokoh[0].rakitan.pakaian, 'celemek-kuning');

  for (const s of proyek.scenes) {
    assert.equal(s.latar.preset, 'halaman-setelah-hujan');
    assert.ok(s.audio.durasiNarasi <= s.durasi);
    assert.equal(s.penempatan[0].tokohId, proyek.tokoh[0].id);
  }

  const segs = kumpulkanSemuaSegmenProyek(proyek);
  assert.equal(segs.length, 5);
  assert.equal(segs[0].teks, 'Pernahkah kamu melihat\npelangi setelah hujan?');
  assert.equal(segs[2].teks, 'Cahaya matahari dibiaskan\ntetes hujan jadi warna-warni.');
  for (let i = 0; i < segs.length; i++) {
    assert.equal(segs[i].teks.replace(/\n/g, ' '), bersihkanNarasiUntukSuara(proyek.scenes[i].narasi));
    assert.ok(segs[i].teks.split('\n').length <= 2);
  }

  const svgTokoh = renderTokohSvg(proyek.tokoh[0], { pose: 'melambai', gaya: proyek.gaya });
  assert.ok(svgTokoh.includes('cx="-24"') && svgTokoh.includes('cx="24"'));
  assert.ok(svgTokoh.includes('lapisan-celemek') && svgTokoh.includes('#F6C85F'));

  const svgScene = buatSvgStringScene(proyek.scenes[2], proyek, 1);
  assert.ok(svgScene.includes('<svg') && svgScene.includes('lapisan-celemek'));

  const temuan = pemeriksaSiapEkspor(proyek);
  assert.equal(temuan.every((t) => t.lolos), true);
});

test('Template generik Cerita Edukasi 5 Adegan memformat topik arbitrer jadi maks 2 baris <=28 huruf/baris', () => {
  const proyek = migrasiProyek(buatOpsiProyekCeritaEdukasi({
    topik: 'Kenapa langit berwarna biru',
    namaTokoh: 'Rani',
    deskripsiTokoh: 'anak perempuan berambut dikuncir dua dengan celemek kuning',
    latarPreset: 'halaman-setelah-hujan'
  }));
  assert.equal(proyek.scenes.length, 5);
  assert.deepEqual(proyek.scenes.map((s) => s.durasi), [5, 7, 8, 6, 4]);
  const segs = kumpulkanSemuaSegmenProyek(proyek);
  for (const seg of segs) {
    const baris = seg.teks.split('\n');
    assert.ok(baris.length <= 2);
    for (const b of baris) assert.ok(b.length <= 28);
  }
  const f = formatSubtitleDuaBaris('Kenapa langit di siang hari / tampak berwarna biru cerah?', 28);
  assert.equal(f, 'Kenapa langit di siang hari\ntampak berwarna biru cerah?');
});
