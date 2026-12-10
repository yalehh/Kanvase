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
import {
  renderKamarBelajarSvg,
  buatKonfigKamarBelajarBawaan,
  terapkanVarianWaktuKamar,
  acakDekorasiKamar,
  resetDekorasiKamar,
  DAFTAR_PROPERTI_KAMAR
} from '../src/lib/latar/kamar-belajar/index.js';
import {
  buatTokohBeruangTosca,
  EKSPRESI_KARAKTER,
  AKSI_16_LIST,
  evaluasiBentukMulutLipSync,
  evaluasiTimelineTokoh
} from '../src/lib/tokoh/animasi-aksi.js';
import { evaluasiPosePadaWaktu } from '../src/lib/pose.js';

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

test('Latar Kamar Belajar Malam Hari modular merender 4 lapisan, varian Pagi/Sore/Malam, properti custom & zona aman', () => {
  const cfg = buatKonfigKamarBelajarBawaan();
  assert.ok(DAFTAR_PROPERTI_KAMAR.length >= 20);
  const svgMalam = renderKamarBelajarSvg(cfg, { w: 360, h: 640, waktu: 1.5, tampilkanZonaAman: true });
  assert.ok(svgMalam.includes('data-lapisan="FAR"'));
  assert.ok(svgMalam.includes('data-lapisan="MID"'));
  assert.ok(svgMalam.includes('data-lapisan="NEAR"'));
  assert.ok(svgMalam.includes('data-lapisan="FOREGROUND"'));
  assert.ok(svgMalam.includes('Fokus 25 Menit'));
  assert.ok(svgMalam.includes('data-kamar-zona-aman="true"'));
  assert.ok(svgMalam.includes('#2A2420'));

  const pagi = terapkanVarianWaktuKamar(cfg, 'pagi');
  const sore = terapkanVarianWaktuKamar(cfg, 'sore');
  assert.equal(pagi.varianWaktu, 'pagi');
  assert.equal(sore.varianWaktu, 'sore');
  assert.notEqual(pagi.warnaDinding, sore.warnaDinding);

  const acak = acakDekorasiKamar(cfg, () => 0.42);
  assert.equal(acak.preset, 'kamar-belajar-malam');
  const rst = resetDekorasiKamar('malam');
  assert.equal(rst.teks.poster, 'Fokus 25 Menit');

  // Toggle kucing mati
  const tanpaKucing = structuredClone(cfg);
  tanpaKucing.properti.kucing.tampil = false;
  const svgTanpaKucing = renderKamarBelajarSvg(tanpaKucing, { w: 360, h: 640, waktu: 1 });
  assert.equal(svgTanpaKucing.includes('data-kamar-prop="kucing"'), false);
});

test('Sistem Animasi Karakter Beruang Tosca: 10 ekspresi, 16 aksi easing + squash/stretch, lip-sync 4 bentuk & timeline aksi', () => {
  const kiko = buatTokohBeruangTosca();
  assert.equal(kiko.rakitan.kepala, 'kep-beruang');
  assert.equal(kiko.warna.baju, '#2A9D8F');
  assert.equal(kiko.warna.garis, '#2A2420');
  assert.equal(EKSPRESI_KARAKTER.length, 10);
  assert.ok(AKSI_16_LIST.length >= 17); // 16 aksi + idle

  // Uji semua 16 aksi + squash/stretch & easing
  for (const ak of AKSI_16_LIST) {
    const s = evaluasiPosePadaWaktu('berdiri', ak.id, 0.45, 1);
    assert.equal(typeof s.squashX, 'number');
    assert.equal(typeof s.stretchY, 'number');
    assert.equal(typeof s.telingaKiri, 'number');
  }

  // Uji kurangiGerak
  const statis = evaluasiPosePadaWaktu('berdiri', 'lompat', 0.45, 1, { kurangiGerak: true });
  assert.equal(statis.badanY, 0);
  assert.equal(statis.squashX, 1);

  // Uji 4 bentuk mulut lip-sync
  assert.equal(evaluasiBentukMulutLipSync('a o i ', 0.05, 3, true), 'lebar');
  assert.equal(evaluasiBentukMulutLipSync('o u i ', 0.05, 3, true), 'bulat');
  assert.equal(evaluasiBentukMulutLipSync('i a u ', 0.05, 3, true), 'kecil');
  assert.equal(evaluasiBentukMulutLipSync('halo', 1, 3, false), 'tutup');

  // Uji SVG tokoh menyertakan telinga beruang, properti tangan, bayangan lantai, & ekspresi
  const svgKiko = renderTokohSvg(kiko, {
    waktu: 0.4,
    aksi: 'jatuh-barang',
    ekspresi: 'kaget',
    bentukMulut: 'bulat',
    propertiTangan: 'buku'
  });
  assert.ok(svgKiko.includes('data-bagian="telinga-kiri"'));
  assert.ok(svgKiko.includes('data-bagian="bayangan-lantai"'));
  assert.ok(svgKiko.includes('data-bagian="properti-buku"'));

  // Uji timeline berurutan + render scene Kamar Belajar lengkap
  const pen = {
    tokohId: kiko.id,
    slotKarakter: 'tengah',
    timelineAksi: [
      { id: '1', aksi: 'jalan', ekspresi: 'senang', mulai: 0, durasi: 2, kecepatan: 1, ulang: true },
      { id: '2', aksi: 'jatuh-barang', ekspresi: 'kaget', mulai: 2, durasi: 1.5, kecepatan: 1, ulang: false },
      { id: '3', aksi: 'menunjuk', ekspresi: 'semangat', mulai: 3.5, durasi: 1.5, kecepatan: 1, ulang: true }
    ]
  };
  assert.equal(evaluasiTimelineTokoh(pen, 1.0).aksi, 'jalan');
  assert.equal(evaluasiTimelineTokoh(pen, 2.4).ekspresi, 'kaget');
  assert.equal(evaluasiTimelineTokoh(pen, 4.0).aksi, 'menunjuk');

  const proyekDemo = migrasiProyek({
    judul: 'Uji Kamar Belajar',
    tokoh: [kiko],
    scenes: [
      {
        id: 'sc1',
        urutan: 1,
        durasi: 5,
        narasi: 'Ayo belajar fokus di kamar malam ini!',
        latar: buatKonfigKamarBelajarBawaan(),
        penempatan: [pen]
      }
    ]
  });
  const sceneSvg = buatSvgStringScene(proyekDemo.scenes[0], proyekDemo, 2.4);
  assert.ok(sceneSvg.includes('data-latar-kamar="true"'));
  assert.ok(sceneSvg.includes('data-bagian="telinga-kiri"'));
  assert.ok(sceneSvg.includes('data-lapisan="FOREGROUND"'));
});

test('Revisi Kamar Belajar & Kiko: detail baju, membaca auto-buku, mengetik dekat meja, 5 properti lantai, cahaya & preset timeline', async () => {
  const { buatTimelineContohKamarBelajar, PRESET_TIMELINE_BAWAAN } = await import('../src/lib/tokoh/animasi-aksi.js');
  const cfg = buatKonfigKamarBelajarBawaan();
  cfg.teks.papanTulisBaris = ['Baris 1', 'Baris 2', 'Baris 3', 'Baris 4 Yang Dipotong'];

  // 1. Cek 5 properti lantai baru + cahaya lampu meja & cahaya jendela malam + max 3 baris whiteboard
  const propKeys = DAFTAR_PROPERTI_KAMAR.map((p) => p.id);
  for (const wajib of ['kertasLantai', 'sandal', 'bantal', 'botolMinum', 'mainanKecil']) {
    assert.ok(propKeys.includes(wajib), `Properti lantai wajib ada: ${wajib}`);
  }
  const svgMalam = renderKamarBelajarSvg(cfg, { w: 360, h: 640, waktu: 1.2 });
  assert.ok(svgMalam.includes('data-kamar-prop="sandal"'));
  assert.ok(svgMalam.includes('data-kamar-prop="botolMinum"'));
  assert.ok(svgMalam.includes('data-kamar-prop="mainanKecil"'));
  assert.ok(svgMalam.includes('fill="#93C5FD"'));
  assert.ok(svgMalam.includes('fill="#FFE680"'));
  assert.ok(svgMalam.includes('Baris 3'));
  assert.equal(svgMalam.includes('Baris 4 Yang Dipotong'), false);

  // 2. Detail baju & auto-buku saat membaca walau propertiTangan: 'tidak-ada'
  const kiko = buatTokohBeruangTosca();
  const svgBaca = renderTokohSvg(kiko, { aksi: 'membaca', propertiTangan: 'tidak-ada', skalaPenempatan: 1.8 });
  assert.ok(svgBaca.includes('data-bagian="detail-baju"'));
  assert.ok(svgBaca.includes('data-bagian="properti-buku"'));

  // 3. Preset timeline contoh-kamar-belajar berisi 4 klip
  assert.equal(PRESET_TIMELINE_BAWAAN[0].id, 'contoh-kamar-belajar');
  const tl = buatTimelineContohKamarBelajar();
  assert.equal(tl.length, 4);
  assert.equal(tl[0].aksi, 'melambai');
  assert.equal(tl[1].aksi, 'jatuh-barang');
  assert.equal(tl[2].aksi, 'menunjuk');
  assert.equal(tl[3].aksi, 'tepuk-tangan');

  // 4. Interaksi mengetik mendekat ke meja (x bergeser ke kanan dekat meja ~230px pada 360w)
  const proyekKetik = migrasiProyek({
    judul: 'Uji Mengetik',
    tokoh: [kiko],
    scenes: [
      {
        id: 'sk1',
        urutan: 1,
        durasi: 6,
        narasi: 'Kiko mengetik catatan di meja.',
        latar: buatKonfigKamarBelajarBawaan(),
        penempatan: [{ tokohId: kiko.id, slotKarakter: 'tengah', aksi: 'mengetik', timelineAksi: [] }]
      }
    ]
  });
  const svgKetik = buatSvgStringScene(proyekKetik.scenes[0], proyekKetik, 0.5);
  assert.ok(svgKetik.includes('translate(223.2, 409.6)'));
});

test('Latar Kafe Santai modular: 4 lapisan, 5 animasi, 8 properti cerita toggleable, menu maks 3 baris, Pagi/Sore/Malam & Kiko', async () => {
  const {
    renderKafeSantaiSvg,
    buatKonfigKafeSantaiBawaan,
    terapkanVarianWaktuKafe,
    PROPERTI_CERITA_KAFE,
    DAFTAR_PROPERTI_KAFE
  } = await import('../src/lib/latar/kafe-santai/index.js');

  assert.equal(PROPERTI_CERITA_KAFE.length, 8);
  assert.ok(DAFTAR_PROPERTI_KAFE.length >= 25);

  const cfg = buatKonfigKafeSantaiBawaan();
  cfg.teks.menuBaris = ['Kopi Susu 18K', 'Matcha Latte 22K', 'Croissant 15K', 'Baris Keempat Terpotong'];
  cfg.tampilkanGarisLantai = true;

  const svgKafe = renderKafeSantaiSvg(cfg, { w: 360, h: 640, waktu: 1.4 });
  assert.ok(svgKafe.includes('data-latar-kafe="true"'));
  assert.ok(svgKafe.includes('data-lapisan="FAR"'));
  assert.ok(svgKafe.includes('data-lapisan="MID"'));
  assert.ok(svgKafe.includes('data-lapisan="NEAR"'));
  assert.ok(svgKafe.includes('data-lapisan="FOREGROUND"'));
  assert.ok(svgKafe.includes('Menu Hari Ini'));
  assert.ok(svgKafe.includes('OPEN'));
  assert.ok(svgKafe.includes('Croissant 15K'));
  assert.equal(svgKafe.includes('Baris Keempat Terpotong'), false);
  assert.ok(svgKafe.includes('data-kafe-garis-lantai="true"'));

  // Cek 5 animasi Kafe Santai
  for (const anim of ['orang-lewat', 'bohlam-hangat', 'uap-kopi', 'asap-mesin', 'neon-open']) {
    assert.ok(svgKafe.includes(`data-kafe-anim="${anim}"`), `Animasi wajib ada: ${anim}`);
  }

  // Cek 8 properti cerita + toggle off
  for (const propId of PROPERTI_CERITA_KAFE) {
    assert.ok(svgKafe.includes(`data-kafe-prop="${propId}"`), `Properti cerita wajib ada: ${propId}`);
  }
  const tanpaGelas = structuredClone(cfg);
  tanpaGelas.properti.gelasTumpah.tampil = false;
  const svgTanpaGelas = renderKafeSantaiSvg(tanpaGelas, { w: 360, h: 640, waktu: 1.4 });
  assert.equal(svgTanpaGelas.includes('data-kafe-prop="gelasTumpah"'), false);

  // Varian Pagi / Sore / Malam
  const pagi = terapkanVarianWaktuKafe(cfg, 'pagi');
  const sore = terapkanVarianWaktuKafe(cfg, 'sore');
  assert.notEqual(pagi.warnaDinding, sore.warnaDinding);

  // Integrasi full scene dengan Kiko 1.8x
  const kiko = buatTokohBeruangTosca();
  const proyekKafe = migrasiProyek({
    judul: 'Uji Kafe Santai',
    tokoh: [kiko],
    scenes: [
      {
        id: 'kf1',
        urutan: 1,
        durasi: 6,
        narasi: 'Selamat datang di kafe santai malam ini!',
        latar: cfg,
        penempatan: [{ tokohId: kiko.id, slotKarakter: 'kiri', skala: 1.8, aksi: 'melambai' }]
      }
    ]
  });
  const sceneSvg = buatSvgStringScene(proyekKafe.scenes[0], proyekKafe, 1.2);
  assert.ok(sceneSvg.includes('data-latar-kafe="true"'));
  assert.ok(sceneSvg.includes('data-bagian="telinga-kiri"'));
  assert.ok(sceneSvg.includes('scale(1.8)'));
});

test('Latar Kota Malam modular: 4 lapisan, Sore/Malam, papan neon & halte, garis lantai & Kiko 1.8x', async () => {
  const {
    renderKotaMalamSvg,
    buatKonfigKotaMalamBawaan,
    terapkanVarianWaktuKota
  } = await import('../src/lib/latar/kota-malam/index.js');
  const cfg = buatKonfigKotaMalamBawaan();
  cfg.teks.papanNeon1 = 'KOPI MALAM';
  cfg.teks.namaHalte = 'HALTE TIMUR';
  cfg.tampilkanGarisLantai = true;

  const svgMalam = renderKotaMalamSvg(cfg, { w: 360, h: 640, waktu: 1.4 });
  assert.ok(svgMalam.includes('data-latar-kota="true"'));
  assert.ok(svgMalam.includes('data-lapisan="FAR"'));
  assert.ok(svgMalam.includes('data-lapisan="MID"'));
  assert.ok(svgMalam.includes('data-lapisan="NEAR"'));
  assert.ok(svgMalam.includes('data-lapisan="FOREGROUND"'));
  assert.ok(svgMalam.includes('KOPI MALAM'));
  assert.ok(svgMalam.includes('HALTE TIMUR'));
  assert.ok(svgMalam.includes('data-kota-garis-lantai="true"'));

  const sore = terapkanVarianWaktuKota(cfg, 'sore');
  assert.notEqual(sore.warnaDinding, cfg.warnaDinding);

  const tanpaKucing = structuredClone(cfg);
  tanpaKucing.properti.kucingJalan.tampil = false;
  assert.equal(renderKotaMalamSvg(tanpaKucing).includes('data-kota-prop="kucingJalan"'), false);

  const kiko = buatTokohBeruangTosca();
  const proyek = migrasiProyek({
    judul: 'Uji Kota Malam',
    tokoh: [kiko],
    scenes: [{ id: 'km1', urutan: 1, durasi: 5, narasi: 'Malam di kota.', latar: cfg, penempatan: [{ tokohId: kiko.id, slotKarakter: 'tengah', skala: 1.8 }] }]
  });
  const sceneSvg = buatSvgStringScene(proyek.scenes[0], proyek, 1.0);
  assert.ok(sceneSvg.includes('data-latar-kota="true"'));
  assert.ok(sceneSvg.includes('scale(1.8)'));
});

test('Latar Taman Kota modular: 4 lapisan, Pagi/Siang/Sore, papan Taman Kota, garis lantai & Kiko 1.8x', async () => {
  const {
    renderTamanKotaSvg,
    buatKonfigTamanKotaBawaan,
    terapkanVarianWaktuTaman
  } = await import('../src/lib/latar/taman-kota/index.js');
  const cfg = buatKonfigTamanKotaBawaan();
  cfg.teks.papanJudul = 'Taman Cerah';
  cfg.tampilkanGarisLantai = true;

  const svg = renderTamanKotaSvg(cfg, { w: 360, h: 640, waktu: 1.5 });
  assert.ok(svg.includes('data-latar-taman="true"'));
  assert.ok(svg.includes('data-lapisan="FAR"'));
  assert.ok(svg.includes('data-lapisan="MID"'));
  assert.ok(svg.includes('data-lapisan="NEAR"'));
  assert.ok(svg.includes('data-lapisan="FOREGROUND"'));
  assert.ok(svg.includes('Taman Cerah'));
  assert.ok(svg.includes('data-taman-garis-lantai="true"'));

  const pagi = terapkanVarianWaktuTaman(cfg, 'pagi');
  const sore = terapkanVarianWaktuTaman(cfg, 'sore');
  assert.notEqual(pagi.warnaDinding, sore.warnaDinding);

  const tanpaEsKrim = structuredClone(cfg);
  tanpaEsKrim.properti.gerobakEsKrim.tampil = false;
  assert.equal(renderTamanKotaSvg(tanpaEsKrim).includes('data-taman-prop="gerobakEsKrim"'), false);

  const kiko = buatTokohBeruangTosca();
  const proyek = migrasiProyek({
    judul: 'Uji Taman Kota',
    tokoh: [kiko],
    scenes: [{ id: 'tk1', urutan: 1, durasi: 5, narasi: 'Jalan di taman.', latar: cfg, penempatan: [{ tokohId: kiko.id, slotKarakter: 'kiri', skala: 1.8 }] }]
  });
  const sceneSvg = buatSvgStringScene(proyek.scenes[0], proyek, 1.0);
  assert.ok(sceneSvg.includes('data-latar-taman="true"'));
  assert.ok(sceneSvg.includes('scale(1.8)'));
});

test('Latar Ruang Kelas modular: 4 lapisan, Pagi/Siang, papan tulis maks 3 baris & Kiko 1.8x', async () => {
  const {
    renderRuangKelasSvg,
    buatKonfigRuangKelasBawaan,
    terapkanVarianWaktuKelas
  } = await import('../src/lib/latar/ruang-kelas/index.js');
  const cfg = buatKonfigRuangKelasBawaan();
  cfg.teks.judulPapan = 'MATEMATIKA';
  cfg.teks.barisPapan = ['Baris A', 'Baris B', 'Baris C', 'Baris D Terpotong'];
  cfg.tampilkanGarisLantai = true;

  const svg = renderRuangKelasSvg(cfg, { w: 360, h: 640, waktu: 1.1 });
  assert.ok(svg.includes('data-latar-kelas="true"'));
  assert.ok(svg.includes('MATEMATIKA'));
  assert.ok(svg.includes('Baris C'));
  assert.equal(svg.includes('Baris D Terpotong'), false);
  assert.ok(svg.includes('data-kelas-garis-lantai="true"'));

  const siang = terapkanVarianWaktuKelas(cfg, 'siang');
  assert.notEqual(siang.warnaDinding, cfg.warnaDinding);

  const kiko = buatTokohBeruangTosca();
  const proyek = migrasiProyek({
    judul: 'Uji Kelas',
    tokoh: [kiko],
    scenes: [{ id: 'kl1', urutan: 1, durasi: 5, narasi: 'Belajar di kelas.', latar: cfg, penempatan: [{ tokohId: kiko.id, slotKarakter: 'tengah', skala: 1.8 }] }]
  });
  const sceneSvg = buatSvgStringScene(proyek.scenes[0], proyek, 1.0);
  assert.ok(sceneSvg.includes('data-latar-kelas="true"'));
  assert.ok(sceneSvg.includes('scale(1.8)'));
});

test('Latar Luar Angkasa modular & Helm Astronot Kiko toggleable', async () => {
  const {
    renderLuarAngkasaSvg,
    buatKonfigLuarAngkasaBawaan,
    terapkanVarianWaktuAngkasa
  } = await import('../src/lib/latar/luar-angkasa/index.js');
  const cfg = buatKonfigLuarAngkasaBawaan();
  cfg.teks.panelJudul = 'MISI BULAN';
  cfg.teks.benderaTeks = 'IDN';
  cfg.tampilkanGarisLantai = true;

  const svg = renderLuarAngkasaSvg(cfg, { w: 360, h: 640, waktu: 1.5 });
  assert.ok(svg.includes('data-latar-angkasa="true"'));
  assert.ok(svg.includes('MISI BULAN'));
  assert.ok(svg.includes('IDN'));
  assert.ok(svg.includes('data-angkasa-garis-lantai="true"'));

  const aurora = terapkanVarianWaktuAngkasa(cfg, 'aurora');
  assert.notEqual(aurora.warnaPlanet, cfg.warnaPlanet);

  // Helm astronot menyala otomatis di Luar Angkasa & bisa dimatikan
  const kiko = buatTokohBeruangTosca();
  const proyekHelm = migrasiProyek({
    judul: 'Uji Angkasa',
    tokoh: [kiko],
    scenes: [{ id: 'la1', urutan: 1, durasi: 5, narasi: 'Ke bulan!', latar: cfg, penempatan: [{ tokohId: kiko.id, slotKarakter: 'tengah', skala: 1.8 }] }]
  });
  const svgPakaiHelm = buatSvgStringScene(proyekHelm.scenes[0], proyekHelm, 1.0);
  assert.ok(svgPakaiHelm.includes('data-bagian="helm-astronot"'));

  const cfgTanpaHelm = structuredClone(cfg);
  cfgTanpaHelm.helmAstronot = false;
  proyekHelm.scenes[0].latar = cfgTanpaHelm;
  const svgTanpaHelm = buatSvgStringScene(proyekHelm.scenes[0], proyekHelm, 1.0);
  assert.equal(svgTanpaHelm.includes('data-bagian="helm-astronot"'), false);
});

test('Sistem Karakter Modular: 10 preset bawaan, Mimi ekor, Robo-Bot LED, 3 kacamata, duplikat, acak, ekspor/impor JSON', async () => {
  const { setDataCache } = await import('../src/lib/data-loader.js');
  const tokohBagian = JSON.parse(fs.readFileSync(path.resolve('src/data/tokoh-bagian.json'), 'utf8'));
  setDataCache('tokoh-bagian', tokohBagian);

  const {
    PRESET_KARAKTER_BAWAAN,
    duplikatKarakterModular,
    acakKarakterModular,
    eksporPresetKarakterJson,
    imporPresetKarakterJson
  } = await import('../src/lib/tokoh/preset-karakter.js');

  assert.equal(PRESET_KARAKTER_BAWAAN.length, 10);
  const namaPreset = PRESET_KARAKTER_BAWAAN.map((p) => p.nama);
  for (const wajib of ['Kiko', 'Mimi', 'Dodo', 'Bima', 'Sari', 'Pak Guru', 'Bu Dokter', 'Chef Ucup', 'Kakek Bijak', 'Robo-Bot']) {
    assert.ok(namaPreset.includes(wajib), `Preset karakter wajib ada: ${wajib}`);
  }

  // Mimi memiliki ekor kucing yang dianimasikan
  const mimi = PRESET_KARAKTER_BAWAAN.find((p) => p.id === 'preset-mimi');
  const svgMimi = renderTokohSvg(mimi, { waktu: 0.7 });
  assert.ok(svgMimi.includes('data-bagian="ekor"'));
  assert.ok(svgMimi.includes('data-bagian="telinga-kiri"'));

  // Robo-Bot memiliki antena dan lampu LED berkedip
  const robo = PRESET_KARAKTER_BAWAAN.find((p) => p.id === 'preset-robo-bot');
  const svgRobo = renderTokohSvg(robo, { waktu: 0.5 });
  assert.ok(svgRobo.includes('data-bagian="badan"'));
  assert.ok(svgRobo.includes('#4ADE80') && svgRobo.includes('#38BDF8'));

  // 3 model kacamata berbeda merender lapisan-kacamata
  for (const model of ['kacamata-bulat', 'kacamata-kotak', 'kacamata-baca']) {
    const mod = structuredClone(mimi);
    mod.bagian.mata = model;
    mod.rakitan.mata = model;
    const svgKac = renderTokohSvg(mod, { waktu: 0.2 });
    assert.ok(svgKac.includes('data-bagian="kacamata"'), `Harus merender ${model}`);
  }

  // Duplikat, Acak, dan Ekspor/Impor JSON roundtrip
  const dup = duplikatKarakterModular(mimi, 'Mimi Salinan');
  assert.equal(dup.nama, 'Mimi Salinan');
  assert.notEqual(dup.id, mimi.id);
  assert.equal(dup.buatanku, true);

  const acak = acakKarakterModular(tokohBagian.modular, () => 0.35);
  assert.ok(acak.bagian.kepala && acak.bagian.baju && acak.warna.kulit);

  const jsonTeks = eksporPresetKarakterJson([mimi, robo]);
  const hasilImpor = imporPresetKarakterJson(jsonTeks);
  assert.equal(hasilImpor.length, 2);
  assert.equal(hasilImpor[0].nama, 'Mimi');
  assert.equal(hasilImpor[1].bagian.kepala, 'kep-kotak');
});

test('Multi-Karakter Slots, Z-Ordering, Dialog Bergantian (Turn-Taking), & Preset Adegan', async () => {
  const {
    evaluasiDialogAdegan,
    PRESET_ADEGAN_BAWAAN,
    terapkanPresetAdegan,
    buatOpsiProyekDemoNgobrol
  } = await import('../src/lib/latar/preset-adegan.js');
  const { PRESET_KARAKTER_BAWAAN } = await import('../src/lib/tokoh/preset-karakter.js');

  assert.equal(PRESET_ADEGAN_BAWAAN.length, 5);

  const tokohA = { ...PRESET_KARAKTER_BAWAAN[0], id: 'tk_a', nama: 'Kiko' };
  const tokohB = { ...PRESET_KARAKTER_BAWAAN[1], id: 'tk_b', nama: 'Mimi' };
  const tokohC = { ...PRESET_KARAKTER_BAWAAN[2], id: 'tk_c', nama: 'Dodo' };

  // 1. Evaluasi turn-taking bergantian vs serentak vs fallback narasi
  const sceneDialog = {
    id: 'sc_dlg',
    durasi: 6,
    modeDialog: 'bergantian',
    narasi: '',
    penempatan: [
      { tokohId: tokohA.id, slotKarakter: 'kiri', urutanLapis: 3, aksi: 'idle', teksDialog: 'Halo Mimi!' },
      { tokohId: tokohB.id, slotKarakter: 'tengah', urutanLapis: 1, aksi: 'idle', teksDialog: 'Halo Kiko, ayo belajar bersama sekarang!' },
      { tokohId: tokohC.id, slotKarakter: 'kanan', urutanLapis: 2, aksi: 'idle', teksDialog: 'Aku ikut!' }
    ]
  };
  const awal = evaluasiDialogAdegan(sceneDialog, 0.4, [tokohA, tokohB, tokohC]);
  assert.equal(awal.adaDialogSlot, true);
  assert.equal(awal.aktifIdx, 0);
  const tengah = evaluasiDialogAdegan(sceneDialog, 3.0, [tokohA, tokohB, tokohC]);
  assert.equal(tengah.aktifIdx, 1);

  const sceneSerentak = { ...sceneDialog, modeDialog: 'serentak' };
  const serentak = evaluasiDialogAdegan(sceneSerentak, 1.5, [tokohA, tokohB, tokohC]);
  assert.equal(serentak.daftarAktif.length, 3);

  const sceneFallback = {
    id: 'sc_fb',
    durasi: 5,
    narasi: 'Narasi tunggal scene.',
    penempatan: [{ tokohId: tokohA.id, slotKarakter: 'tengah', teksDialog: '' }]
  };
  const evFallback = evaluasiDialogAdegan(sceneFallback, 1.0, [tokohA]);
  assert.equal(evFallback.adaDialogSlot, false);
  assert.equal(evFallback.mode, 'narasi-scene');

  // 2. Z-Ordering & gelembung dialog & subtitle proyek
  const proyekMulti = migrasiProyek({
    judul: 'Uji Multi Karakter',
    tokoh: [tokohA, tokohB, tokohC],
    scenes: [sceneDialog]
  });
  const svgScene = buatSvgStringScene(proyekMulti.scenes[0], proyekMulti, 0.4);
  assert.ok(svgScene.includes('data-bagian="gelembung-dialog"'));
  assert.ok(svgScene.includes('Halo Mimi!'));
  // Urutan lapis: 1 (idx 1) muncul sebelum 2 (idx 2) sebelum 3 (idx 0)
  const posLapis1 = svgScene.indexOf('data-penempatan-idx="1"');
  const posLapis2 = svgScene.indexOf('data-penempatan-idx="2"');
  const posLapis3 = svgScene.indexOf('data-penempatan-idx="0"');
  assert.ok(posLapis1 !== -1 && posLapis2 !== -1 && posLapis3 !== -1);
  assert.ok(posLapis1 < posLapis2 && posLapis2 < posLapis3);

  const segsSlot = kumpulkanSemuaSegmenProyek(proyekMulti);
  assert.ok(segsSlot.some((s) => s.teks.includes('Kiko: Halo Mimi!')));
  assert.equal(pemeriksaSiapEkspor(proyekMulti).find((t) => t.id === 'narasi')?.lolos, true);

  // 3. Terapkan preset adegan & buat demo ngobrol
  const proyekKosong = migrasiProyek({ judul: 'Uji Preset', tokoh: [], scenes: [{ id: 's1', urutan: 1, durasi: 4, penempatan: [] }] });
  const { scene: hasilTerap } = terapkanPresetAdegan('guru-murid-kelas', proyekKosong.scenes[0], proyekKosong);
  assert.equal(hasilTerap.penempatan.length, 3);
  assert.equal(hasilTerap.latar.preset, 'kelas');

  const demoNgobrol = migrasiProyek(buatOpsiProyekDemoNgobrol());
  assert.equal(demoNgobrol.tokoh.length, 2);
  assert.equal(demoNgobrol.scenes[0].penempatan.length, 2);
  assert.equal(demoNgobrol.scenes[0].modeDialog, 'bergantian');
  assert.equal(pemeriksaSiapEkspor(demoNgobrol).every((t) => t.lolos), true);
});

test('Generator Prompt Visual 8 Style (15 Detik): palet hex, struktur 4 bagian, timestamp 0-15 dtk, dan ekspor', async () => {
  const {
    KATALOG_8_STYLE_PROMPT,
    buatPrompt8Style,
    eksporPrompt8StyleKeFormat
  } = await import('../src/lib/ekspor/prompt-thumbnail.js');

  assert.equal(KATALOG_8_STYLE_PROMPT.length, 8);
  const hasil = buatPrompt8Style('Fotosintesis');
  assert.equal(hasil.durasi, 15);
  assert.equal(hasil.jumlahStyle, 8);
  assert.equal(hasil.topik, 'Fotosintesis');

  const hexWajib = ['#2B1B4A', '#0D0D0D', '#1E3A5F', '#F7F3E8', '#2F4F3A', '#C2185B', '#9DB48F', '#FAFAF5'];
  hasil.styles.forEach((st, idx) => {
    assert.equal(st.kode, `STYLE 0${idx + 1}`);
    assert.ok(st.gayaDanPalet.includes(hexWajib[idx]), `${st.kode} harus memuat hex ${hexWajib[idx]}`);
    assert.ok(st.promptLengkap.includes('1. Gaya dan Palet:'));
    assert.ok(st.promptLengkap.includes('2. Teks yang Muncul:'));
    assert.ok(st.promptLengkap.includes('3. Animasi per Adegan dengan Timestamp:'));
    assert.ok(st.promptLengkap.includes('4. Negatif Prompt:'));
    assert.equal(st.daftarTimestamp.length, 4);
    assert.ok(st.daftarTimestamp[3].includes('-15 dtk:'));
    assert.ok(st.animasiPerAdegan.includes('Fotosintesis'));
  });

  const md = eksporPrompt8StyleKeFormat(hasil, 'md');
  assert.ok(md.includes('# Prompt Visual 8 Style (15 Detik)'));
  assert.ok(md.includes('STYLE 08: Notebook Doodle'));
});

test('Regresi: preset latar mencakup 15 preset (5 lama + 10 baru) dan fitur lama tween/gerak-latar tetap tidak ada', async () => {
  const { PRESET_LATAR } = await import('../src/lib/latar/preset-latar.js');
  assert.deepEqual(
    PRESET_LATAR.map((p) => p.id),
    [
      'kamar-belajar-malam',
      'kota-malam',
      'taman-kota',
      'kelas',
      'luar-angkasa',
      'warung-kopi-pagi',
      'dapur-nenek',
      'ruang-tamu-lesehan',
      'toko-kelontong',
      'teras-hujan',
      'perpustakaan-mungil',
      'bengkel-motor',
      'pendopo-desa',
      'rooftop-kafe-senja',
      'studio-podcast'
    ]
  );
  assert.equal(fs.existsSync(path.resolve('src/lib/latar/gerak-latar.js')), false);
});

test('Template Preset Satu Klik: data terpisah, 13 template (3 awal + 10 baru), rincianAdegan, 4 ekspresi, jeda 0.5-1s, ringkas otomatis, variasi & coba lagi', async () => {
  const dataMod = await import('../src/data/template-satu-klik.js');
  const {
    TEMPLATE_PRESET_SATU_KLIK,
    EKSPRESI_DASAR_SATU_KLIK,
    filterTemplateSatuKlik,
    formatDurasiLabel,
    parseDaftarTokohTeks,
    parsePaletWarna,
    ringkasNarasiOtomatis,
    bangunNaskahTemplate,
    bangunTokohTemplate,
    susunLinimasaTemplate,
    pasangAudioTemplate,
    buatSesiAlurSatuKlik
  } = await import('../src/lib/template-satu-klik.js');
  const { renderTokohSvg } = await import('../src/lib/tokoh/rig.js');

  assert.equal(dataMod.TEMPLATE_PRESET_SATU_KLIK, TEMPLATE_PRESET_SATU_KLIK);
  assert.equal(TEMPLATE_PRESET_SATU_KLIK.length, 13);
  assert.deepEqual(
    TEMPLATE_PRESET_SATU_KLIK.map((t) => t.id),
    [
      'tiga-detik',
      'pustakawan-bulan',
      'lima-musim-sawah',
      'payung-merah',
      'bakso-bulan',
      'tukang-cukur',
      'bayangan-bosan',
      'kapal-kertas',
      'bel-terakhir',
      'penjaga-kunang',
      'teleskop-kaleng',
      'jukung-tawar',
      'benang-pertama'
    ]
  );

  const kolomWajib = [
    'id',
    'judul',
    'durasiDetik',
    'genre',
    'premis',
    'tokoh',
    'rincianAdegan',
    'paletWarna',
    'suasanaMusik',
    'gayaNarasi'
  ];
  for (const tpl of TEMPLATE_PRESET_SATU_KLIK) {
    for (const k of kolomWajib) {
      assert.ok(tpl[k] !== undefined && tpl[k] !== '', `Template ${tpl.id} wajib punya ${k}`);
    }
    assert.ok(Array.isArray(tpl.rincianAdegan) && tpl.rincianAdegan.length >= 5);
    const jumlahDurasiRincian = tpl.rincianAdegan.reduce((s, a) => s + Number(a.durasiDetik || 0), 0);
    assert.equal(jumlahDurasiRincian, tpl.durasiDetik, `Jumlah durasi rincianAdegan ${tpl.id} harus sama dengan durasiDetik`);
    for (const ad of tpl.rincianAdegan) {
      assert.ok(ad.nomor && ad.durasiDetik && ad.deskripsiVisual && ad.narasi);
    }
  }

  // Cek filter durasi: Semua (13), Pendek <=60s (4), Sedang 90-150s (6), Panjang >=180s (3)
  assert.equal(filterTemplateSatuKlik(TEMPLATE_PRESET_SATU_KLIK, 'semua').length, 13);
  assert.equal(filterTemplateSatuKlik(TEMPLATE_PRESET_SATU_KLIK, 'pendek').length, 4);
  assert.equal(filterTemplateSatuKlik(TEMPLATE_PRESET_SATU_KLIK, 'sedang').length, 6);
  assert.equal(filterTemplateSatuKlik(TEMPLATE_PRESET_SATU_KLIK, 'panjang').length, 3);

  assert.equal(formatDurasiLabel(60), '1 menit');
  assert.equal(formatDurasiLabel(120), '2 menit');
  assert.equal(formatDurasiLabel(210), '3,5 menit');

  // Cek parser tokoh & palet
  assert.equal(parseDaftarTokohTeks(TEMPLATE_PRESET_SATU_KLIK[0].tokoh).length, 3);
  assert.equal(parseDaftarTokohTeks(TEMPLATE_PRESET_SATU_KLIK[2].tokoh).length, 4);
  const paletSawah = parsePaletWarna(TEMPLATE_PRESET_SATU_KLIK[2].paletWarna);
  assert.equal(paletSawah.progresAwal, '#86EFAC');
  assert.equal(paletSawah.progresAkhir, '#FACC15');

  // Cek ringkas narasi otomatis pada 2.5 kata/detik
  const narasiPanjang = Array.from({ length: 45 }, (_, i) => `kata${i + 1}`).join(' ') + '.';
  const hasilRingkas = ringkasNarasiOtomatis(narasiPanjang, 5);
  assert.ok(hasilRingkas.split(/\s+/).length <= 13);

  // Uji seluruh 3 template awal + 4 ekspresi dasar (netral, senang, sedih, kaget) + SVG & ekspor
  for (const tpl of TEMPLATE_PRESET_SATU_KLIK) {
    const naskah = bangunNaskahTemplate(tpl);
    const tokoh = bangunTokohTemplate(tpl);
    const draf = susunLinimasaTemplate(tpl, naskah, tokoh);
    const proyek = pasangAudioTemplate(tpl, draf);

    const totalDur = proyek.scenes.reduce((s, sc) => s + Number(sc.durasi || 0), 0);
    assert.ok(Math.abs(totalDur - tpl.durasiDetik) <= 3);
    assert.equal(totalDur, tpl.durasiDetik);
    assert.equal(proyek.durasiAktual, tpl.durasiDetik);

    for (const tk of tokoh) {
      assert.deepEqual(tk.ekspresiTersedia, ['netral', 'senang', 'sedih', 'kaget']);
      for (const eks of EKSPRESI_DASAR_SATU_KLIK) {
        const svgTk = renderTokohSvg(tk, { ekspresi: eks, waktu: 0.5 });
        assert.ok(svgTk.includes('<g') && svgTk.length > 100);
      }
    }

    for (const sc of proyek.scenes) {
      assert.ok(sc.jedaNapas >= 0.5 && sc.jedaNapas <= 1.0, `Jeda adegan ${sc.urutan} harus 0.5-1.0 detik`);
      assert.ok(sc.audio.durasiNarasi <= sc.durasi);
      assert.ok(sc.audio.rate <= 1.08, 'Kecepatan suara tidak boleh dipercepat berlebihan');
      assert.ok(sc.narasi.trim().split(/\s+/).length >= 4);
    }

    const svgAwal = buatSvgStringScene(proyek.scenes[0], proyek, 1);
    const svgAkhir = buatSvgStringScene(proyek.scenes[proyek.scenes.length - 1], proyek, 1);
    assert.ok(svgAwal.includes('<svg') && svgAkhir.includes('<svg'));

    const temuan = pemeriksaSiapEkspor(proyek);
    assert.equal(temuan.every((x) => x.lolos), true, `Temuan ekspor ${tpl.id} gagal: ${JSON.stringify(temuan.filter((x) => !x.lolos))}`);
  }

  // Uji ekstensibilitas: tambah 1 objek template baru tanpa menyentuh logika utama
  const templateKustom = {
    id: 'uji-kustom-pasar',
    judul: 'Pagi di Pasar Terapung',
    durasiDetik: 45,
    genre: 'Dokumenter budaya',
    premis: 'Perahu kayu bermuatan buah segar berkumpul di sungai saat matahari terbit.',
    tokoh: 'Mak Siti (pedagang sayur bertopi caping, senyum ramah), Dika (anak 9 tahun membawa kamera).',
    rincianAdegan: [
      { nomor: 1, durasiDetik: 15, deskripsiVisual: 'Sungai pagi berkabut, perahu mulai merapat.', narasi: 'pembukaan suasana sungai yang hidup.' },
      { nomor: 2, durasiDetik: 15, deskripsiVisual: 'Mak Siti menyapa pelanggan dari atas perahu.', narasi: 'Dialog dua tokoh tentang buah segar.' },
      { nomor: 3, durasiDetik: 15, deskripsiVisual: 'Matahari pagi menyinari pasar terapung.', narasi: 'penutup hangat tentang warisan budaya.' }
    ],
    paletWarna: 'biru langit pagi, hijau muda, kuning emas',
    suasanaMusik: 'seruling bambu dan kendang ringan',
    gayaNarasi: 'narator tenang, ramah'
  };
  const proyekKustom = pasangAudioTemplate(
    templateKustom,
    susunLinimasaTemplate(templateKustom, bangunNaskahTemplate(templateKustom), bangunTokohTemplate(templateKustom))
  );
  assert.equal(proyekKustom.scenes.reduce((s, x) => s + x.durasi, 0), 45);
  assert.equal(pemeriksaSiapEkspor(proyekKustom).every((x) => x.lolos), true);

  // Uji alur 5 tahap, persentase, retry per tahap, & variasi
  const persentaseTercatat = [];
  const sesi = buatSesiAlurSatuKlik(TEMPLATE_PRESET_SATU_KLIK[0], {
    jedaMs: 0,
    injeksiGagalTahap: [3],
    onUpdate: (_st, _pr, info) => persentaseTercatat.push(info.persentase)
  });
  const hasilGagal = await sesi.mulai();
  assert.equal(hasilGagal.sukses, false);
  assert.equal(hasilGagal.tahapGagal, 3);
  assert.equal(sesi.ambilStatus()[0].status, 'selesai');
  assert.equal(sesi.ambilStatus()[1].status, 'selesai');
  assert.equal(sesi.ambilStatus()[2].status, 'gagal');

  const hasilPulih = await sesi.cobaLagiTahap(3);
  assert.equal(hasilPulih.sukses, true);
  assert.equal(sesi.ambilPersentase(), 100);
  assert.ok(persentaseTercatat.includes(20) && persentaseTercatat.includes(100));
  assert.equal(hasilPulih.proyek.judul, 'Tiga Detik Sebelum Lampu Hijau');

  const sesiVariasi = buatSesiAlurSatuKlik(TEMPLATE_PRESET_SATU_KLIK[0], { jedaMs: 0, variasiSeed: 1 });
  const hasilVariasi = await sesiVariasi.mulai();
  assert.equal(hasilVariasi.sukses, true);
  assert.equal(hasilVariasi.proyek.variasiSeed, 1);
  assert.notEqual(hasilVariasi.proyek.judul, hasilPulih.proyek.judul);
});

test('Preset Kualitas Video: struktur konstan terpisah, batas mutlak <= 60 fps, dimensi piksel, paket cepat & kualitasBawaan template', async () => {
  const pkData = await import('../src/data/preset-kualitas.js');
  const pkLib = await import('../src/lib/preset-kualitas.js');
  const dataTpl = await import('../src/data/template-satu-klik.js');
  const tplLib = await import('../src/lib/template-satu-klik.js');

  const { presetKualitas } = pkData;
  assert.equal(presetKualitas.fpsMaksimum, 60);
  assert.deepEqual(
    presetKualitas.rasio.map((r) => r.id),
    ['16:9', '9:16', '1:1']
  );
  assert.deepEqual(
    presetKualitas.resolusi.map((r) => r.id),
    [480, 720, 1080, 1440, 2160]
  );
  const res4k = presetKualitas.resolusi.find((r) => r.id === 2160);
  assert.ok(res4k.labelPeringatan.includes('Berat, butuh perangkat kuat'));

  assert.deepEqual(
    presetKualitas.fps.map((f) => f.nilai),
    [24, 30, 60]
  );
  assert.equal(presetKualitas.fps.some((f) => f.nilai > 60), false);
  assert.deepEqual(
    presetKualitas.paketCepat.map((p) => p.nama),
    ['Hemat Cepat', 'Standar Sosmed', 'Jernih Sosmed Vertikal', 'Mulus Maksimal', 'Ultra']
  );
  const paketVertikal = presetKualitas.paketCepat.find((p) => p.id === 'jernih-sosmed-vertikal');
  assert.equal(paketVertikal.rasio, '9:16');
  assert.equal(paketVertikal.resolusi, 1080);
  assert.equal(paketVertikal.fps, 60);
  assert.deepEqual(pkLib.KUALITAS_STANDAR, { rasio: '9:16', resolusi: 1080, fps: 60 });
  assert.equal(migrasiProyek({ judul: 'Uji 9:16 Default', pengaturan: { rasio: '9:16' } }).ekspor.fps, 60);

  // Verifikasi kualitasBawaan pada 3 template awal
  const tigaDetik = dataTpl.TEMPLATE_PRESET_SATU_KLIK.find((t) => t.id === 'tiga-detik');
  const pustakawan = dataTpl.TEMPLATE_PRESET_SATU_KLIK.find((t) => t.id === 'pustakawan-bulan');
  const sawah = dataTpl.TEMPLATE_PRESET_SATU_KLIK.find((t) => t.id === 'lima-musim-sawah');
  assert.deepEqual(tigaDetik.kualitasBawaan, { resolusi: 1080, fps: 60, rasio: '9:16' });
  assert.deepEqual(pustakawan.kualitasBawaan, { resolusi: 1080, fps: 30, rasio: '16:9' });
  assert.deepEqual(sawah.kualitasBawaan, { resolusi: 1080, fps: 30, rasio: '16:9' });

  // Pembatasan mutlak <= 60 fps dari sumber mana pun
  assert.equal(pkLib.batasiFps(120), 60);
  assert.equal(pkLib.batasiFps(240), 60);
  assert.equal(pkLib.normalisasiKualitasVideo({ rasio: '16:9', resolusi: 1080, fps: 144 }).fps, 60);
  assert.equal(migrasiProyek({ judul: 'Uji Clamp', ekspor: { fps: 120 } }).ekspor.fps, 60);

  // Dimensi piksel untuk semua rasio dan resolusi
  assert.deepEqual(pkLib.hitungDimensiPiksel(1080, '16:9'), { w: 1920, h: 1080 });
  assert.deepEqual(pkLib.hitungDimensiPiksel(1080, '9:16'), { w: 1080, h: 1920 });
  assert.deepEqual(pkLib.hitungDimensiPiksel(1080, '1:1'), { w: 1080, h: 1080 });
  assert.deepEqual(pkLib.hitungDimensiPiksel(2160, '16:9'), { w: 3840, h: 2160 });
  assert.deepEqual(pkLib.hitungDimensiPiksel(480, '9:16'), { w: 480, h: 854 });

  // Paket cepat & perubahan manual -> Kustom
  const mulus = pkLib.terapkanPaketCepat('mulus-maksimal', { rasio: '9:16', resolusi: 720, fps: 30 });
  assert.equal(mulus.resolusi, 1080);
  assert.equal(mulus.fps, 60);
  assert.equal(mulus.rasio, '16:9');
  assert.equal(mulus.paketId, 'mulus-maksimal');

  const kustom = pkLib.normalisasiKualitasVideo({ ...mulus, fps: 30, paketId: 'kustom' });
  assert.equal(kustom.paketId, 'kustom');
  assert.equal(pkLib.namaPaketCepat(kustom.paketId), 'Kustom');

  // Durasi timeline tetap akurat dan tidak bergantung FPS (24, 30, 60, atau input >60 yang diclamp)
  for (const fpsUji of [24, 30, 60, 120]) {
    const draf = tplLib.susunLinimasaTemplate(
      tigaDetik,
      tplLib.bangunNaskahTemplate(tigaDetik),
      tplLib.bangunTokohTemplate(tigaDetik),
      { kualitas: { rasio: '9:16', resolusi: 1080, fps: fpsUji } }
    );
    const totalDur = draf.scenes.reduce((s, x) => s + Number(x.durasi || 0), 0);
    assert.ok(Math.abs(totalDur - tigaDetik.durasiDetik) <= 3);
    assert.equal(draf.ekspor.fps, Math.min(60, fpsUji));
    assert.equal(draf.ekspor.resolusi, '1080x1920');
  }
});

test('Preset Kualitas Video: estimasi ukuran & waktu, peringatan berat, deteksi perangkat, auto-downgrade codec, vektor SVG, & persistensi lokal', async () => {
  const pkLib = await import('../src/lib/preset-kualitas.js');
  const { cekDukunganDanSesuaikanPreset } = await import('../src/lib/ekspor/mesin.js');
  const { TEMPLATE_PRESET_SATU_KLIK } = await import('../src/data/template-satu-klik.js');

  // 1. Deteksi kemampuan perangkat lemah vs kuat
  const devLemah = pkLib.deteksiKemampuanPerangkat({
    navigator: { deviceMemory: 2, hardwareConcurrency: 2 },
    window: {}
  });
  assert.equal(devLemah.tidakKuat, true);
  assert.equal(devLemah.rekomendasiPaketId, 'hemat-cepat');
  assert.ok(devLemah.pesanRekomendasi.includes('Hemat Cepat'));

  const devKuat = pkLib.deteksiKemampuanPerangkat({
    navigator: { deviceMemory: 16, hardwareConcurrency: 8 },
    window: { VideoEncoder: function () {}, VideoFrame: function () {}, MediaRecorder: function () {} }
  });
  assert.equal(devKuat.tidakKuat, false);
  assert.equal(devKuat.skorPerangkat, 'kuat');

  // 2. Estimasi ukuran & render + peringatan kuning untuk kombinasi berat
  const estRingan = pkLib.estimasiEksporVideo({ rasio: '9:16', resolusi: 480, fps: 24, durasiDetik: 60 }, devKuat);
  assert.equal(estRingan.totalFrame, 1440);
  assert.equal(estRingan.adaPeringatanBerat, false);
  assert.ok(estRingan.perkiraanUkuranByte > 0 && estRingan.perkiraanWaktuDetik > 0);

  const est4k60 = pkLib.estimasiEksporVideo({ rasio: '16:9', resolusi: 2160, fps: 60, durasiDetik: 60 }, devKuat);
  assert.equal(est4k60.totalFrame, 3600);
  assert.equal(est4k60.adaPeringatanBerat, true);
  assert.ok(est4k60.peringatanBerat.includes('2160p'));

  const estSawahQhd = pkLib.estimasiEksporVideo({ rasio: '16:9', resolusi: 1440, fps: 30, durasiDetik: 210 }, devKuat);
  assert.equal(estSawahQhd.adaPeringatanBerat, true);
  assert.ok(estSawahQhd.peringatanBerat.includes('di atas 3 menit'));

  // 3. Auto-downgrade codec ketika WebCodecs menolak 4K 60fps tetapi mendukung 1080p 30fps
  const hasilWebCodecsTurun = await cekDukunganDanSesuaikanPreset(
    { rasio: '16:9', resolusi: 2160, fps: 60 },
    'mp4',
    {
      VideoEncoder: {
        isConfigSupported: async (cfg) => ({ supported: cfg.width <= 1920 && cfg.framerate <= 30 })
      },
      VideoFrame: function () {},
      window: {}
    }
  );
  assert.equal(hasilWebCodecsTurun.didukung, true);
  assert.equal(hasilWebCodecsTurun.metode, 'webcodecs-mp4');
  assert.equal(hasilWebCodecsTurun.diturunkan, true);
  assert.equal(hasilWebCodecsTurun.w, 1920);
  assert.equal(hasilWebCodecsTurun.h, 1080);
  assert.equal(hasilWebCodecsTurun.fps, 30);
  assert.ok(hasilWebCodecsTurun.alasanPenurunan.includes('Otomatis diturunkan'));

  // 4. Fallback MediaRecorder dengan pembatasan aman saat WebCodecs tidak tersedia
  const hasilMediaTurun = await cekDukunganDanSesuaikanPreset(
    { rasio: '16:9', resolusi: 2160, fps: 60 },
    'mp4',
    {
      MediaRecorder: { isTypeSupported: (m) => m.includes('webm') },
      navigator: { deviceMemory: 4 },
      window: {}
    }
  );
  assert.equal(hasilMediaTurun.didukung, true);
  assert.equal(hasilMediaTurun.metode, 'mediarecorder-webm');
  assert.equal(hasilMediaTurun.fallbackWebm, true);
  assert.equal(hasilMediaTurun.diturunkan, true);
  assert.equal(hasilMediaTurun.kualitasDipakai.resolusi, 1080);
  assert.equal(hasilMediaTurun.fps, 30);

  // 5. Render vektor SVG pada dimensi target ekspor penuh (tidak upscale bitmap)
  const proyekUji = migrasiProyek({
    judul: 'Uji Vektor 4K',
    pengaturan: { rasio: '16:9' },
    scenes: [{ id: 's1', urutan: 1, durasi: 5, narasi: 'Halo vektor tajam!' }]
  });
  const svg4k = buatSvgStringScene(proyekUji.scenes[0], proyekUji, 1, { lebarPx: 3840, tinggiPx: 2160 });
  assert.ok(svg4k.includes('width="3840" height="2160"'));
  assert.ok(svg4k.includes('viewBox="0 0 640 360"'));

  // 6. Persistensi preferensi kualitas global & per-template
  const storageSebelumnya = globalThis.localStorage;
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k)
  };
  try {
    pkLib.simpanKualitasGlobal({ rasio: '1:1', resolusi: 720, fps: 30 });
    assert.equal(pkLib.ambilKualitasGlobal().rasio, '1:1');

    const tplSawah = TEMPLATE_PRESET_SATU_KLIK.find((t) => t.id === 'lima-musim-sawah');
    const dariGlobal = pkLib.ambilKualitasEfektifTemplate(tplSawah);
    assert.equal(dariGlobal.sumber, 'global');
    assert.equal(dariGlobal.resolusi, 720);

    pkLib.simpanKualitasTemplate(tplSawah.id, { rasio: '16:9', resolusi: 1440, fps: 99 });
    const dariKartu = pkLib.ambilKualitasEfektifTemplate(tplSawah);
    assert.equal(dariKartu.sumber, 'kartu');
    assert.equal(dariKartu.resolusi, 1440);
    assert.equal(dariKartu.fps, 60);
  } finally {
    if (storageSebelumnya === undefined) {
      delete globalThis.localStorage;
    } else {
      globalThis.localStorage = storageSebelumnya;
    }
  }
});

function buatMockAudioContext(sr = 48000) {
  return {
    sampleRate: sr,
    createBuffer(channels, length, sampleRate = sr) {
      const chs = Array.from({ length: channels }, () => new Float32Array(length));
      return {
        numberOfChannels: channels,
        length,
        sampleRate,
        duration: length / sampleRate,
        getChannelData: (c) => chs[c],
        copyToChannel: (arr, c) => chs[c].set(arr.subarray(0, length))
      };
    }
  };
}

test('Suara & Musik (A & C): mesin audio 48 kHz, fade, crossfade, -16 LUFS, pembersih 50Hz, EQ 3 preset, trim 0.2-0.4s, spektrum & efek karakter', async () => {
  const mesinAudio = await import('../src/lib/audio-mesin.js');
  const pembersih = await import('../src/lib/suara/pembersih.js');

  assert.equal(mesinAudio.SAMPLE_RATE_UTAMA, 48000);
  const ctx = buatMockAudioContext(48000);

  // Buat buffer sinyal 48 kHz dengan dengung 50Hz + suara 220Hz + hening awal/akhir panjang
  const sr = 48000;
  const bufKotor = ctx.createBuffer(1, sr * 3, sr);
  const arrKotor = bufKotor.getChannelData(0);
  for (let i = 0; i < arrKotor.length; i++) {
    const t = i / sr;
    const suara = t > 0.9 && t < 2.1 ? Math.sin(2 * Math.PI * 220 * t) * 0.2 : 0;
    const hum50 = Math.sin(2 * Math.PI * 50 * t) * 0.1;
    arrKotor[i] = suara + hum50;
  }

  // Test fade edge & normalisasi -16 LUFS
  const bufNorm = mesinAudio.normalisasiBufferKeLufs(mesinAudio.terapkanFadePotongan(ctx.createBuffer(1, sr, sr), 10, 12), -16);
  assert.equal(bufNorm.getChannelData(0)[0], 0);

  // Test pembersih PCM lokal: trim hening pintar sisakan jeda ~0.28s, hapus dengung 50Hz, normalisasi ~-16 LUFS
  assert.equal(pembersih.PRESET_EQ_PEMBERSIH.length, 3);
  const bersih = pembersih.prosesBersihPcmLokal(arrKotor, sr, {
    kurangiDengung: true,
    kurangiDesis: true,
    hilangkanKlik: true,
    kurangiNapas: true,
    deEsser: true,
    presetEq: 'siaran-jernih',
    potongHening: true,
    jedaNapasDetik: 0.28,
    kompresor: true,
    normalisasi: true
  });
  assert.ok(bersih.length < arrKotor.length, 'Pemotong hening pintar memangkas hening berlebih namun menyisakan jeda natural');
  assert.ok(bersih.length > sr * 1.1, 'Pemotong hening tidak memotong kalimat sampai habis');
  const lufsAkhir = mesinAudio.ukurLoudnessLufs(bersih);
  assert.ok(lufsAkhir > -21 && lufsAkhir < -11, `Loudness setelah normalisasi berada di sekitar -16 LUFS (actual: ${lufsAkhir})`);

  // Spektrum sederhana & BPM deteksi
  const spek = pembersih.hitungSpektrumSederhana(bersih, sr, 20);
  assert.equal(spek.length, 20);
  const bpm = await pembersih.deteksiBpmAudioBuffer(bufKotor);
  assert.ok(bpm >= 65 && bpm <= 165);

  // Crossfade loop 0.3-1.0s & Efek karakter pasca-rekam
  const loopCf = mesinAudio.buatLoopCrossfadeMusik(ctx, bufKotor, 0.5);
  assert.ok(loopCf.length < bufKotor.length);
  for (const efId of ['asli', 'anak-kecil', 'nenek', 'robot-lucu', 'raksasa', 'bisikan']) {
    const outEf = pembersih.terapkanEfekKarakterPcm(bersih.subarray(0, sr), sr, efId);
    assert.equal(outEf.length, sr);
  }
});

test('Suara & Musik (D & E): >=200 SFX 7 grup + suasana berlapis & >=200 musik 14 genre + pilihkan otomatis + loop crossfade', async () => {
  const musikPustaka = await import('../src/lib/musik/pustaka.js');
  const sintesis = await import('../src/lib/musik/sintesis.js');

  assert.ok(sintesis.DAFTAR_EFEK_SUARA.length >= 200);
  assert.equal(sintesis.KELOMPOK_SFX.filter((x) => x !== 'Semua').length, 7);
  assert.ok(sintesis.PRESET_SUASANA_BERLAPIS.length >= 6);

  assert.ok(musikPustaka.DAFTAR_TRACK_MUSIK.length >= 200);
  assert.equal(musikPustaka.KELOMPOK_MOOD_MUSIK.filter((x) => x !== 'Semua').length, 14);

  const ctx = buatMockAudioContext(48000);
  const bufSfx = sintesis.buatBufferEfek(ctx, 'bajaj-lewat', { reverb: 'aula', acak: true });
  assert.equal(bufSfx.sampleRate, 48000);
  assert.ok(bufSfx.length > 0);

  const bufSuasana = sintesis.buatBufferSuasanaBerlapis(ctx, 'suasana-pasar-pagi', 4);
  assert.equal(bufSuasana.sampleRate, 48000);
  assert.ok(bufSuasana.length > 0);

  const auto = musikPustaka.pilihkanMusikOtomatis({ judul: 'Pagi di Sawah Pakde Jarwo' }, 2);
  assert.equal(auto.mood, 'Gamelan Pentatonik');
  const bufMus = sintesis.buatBufferMusik(ctx, auto.id, 8, { strukturOtomatis: true });
  assert.equal(bufMus.length, 48000 * 8);

  const loopUp = sintesis.potongLoopMulus(ctx, bufMus, 6, 0.5);
  assert.ok(loopUp.length < 48000 * 6);
});

test('Suara & Musik (F, G, H, I): suara alami & prosodi, 7 gaya bahasa lisan, penerjemah 12 bahasa, glosarium, cek balik, durasi fit & template', async () => {
  const suaraPustaka = await import('../src/lib/suara/pustaka.js');
  const tts = await import('../src/lib/suara/tts.js');
  const gayaBahasa = await import('../src/lib/suara/gaya-bahasa.js');
  const penerjemah = await import('../src/lib/suara/penerjemah.js');
  const { TEMPLATE_PRESET_SATU_KLIK } = await import('../src/data/template-satu-klik.js');
  const { susunLinimasaTemplate, pasangAudioTemplate, bangunNaskahTemplate, bangunTokohTemplate } = await import('../src/lib/template-satu-klik.js');

  // F. Suara alami, normalisasi Rp/jam/tanggal/kamus, prosodi tanya vs pernyataan
  assert.ok(suaraPustaka.PROFIL_SUARA_ALAMI.length >= 12);
  assert.equal(suaraPustaka.GAYA_BICARA_EMOSI.length, 10);
  const norm = suaraPustaka.normalisasiTeksIndonesia('Bayar Rp 25.000 pada 17/08/2025 pukul 08:30 WIB utk Kirana.', { Kirana: 'Ki-ra-na' });
  assert.ok(norm.includes('dua puluh lima ribu rupiah'));
  assert.ok(norm.includes('Agustus'));
  assert.ok(norm.includes('pukul delapan lewat tiga puluh'));
  assert.ok(norm.includes('Ki-ra-na'));

  const segs = tts.susunSegmenProsodi('Kenapa lampu lalu lintas berubah? Karena sensor mendeteksi kendaraan.', {
    presetId: 'mbak-sari-ramah',
    gayaBicara: 'semangat',
    kadarSisipan: 80
  });
  assert.equal(segs.length, 2);
  assert.equal(segs[0].kontur, 'naik');
  assert.equal(segs[1].kontur, 'turun');
  assert.ok(segs[0].pitch > segs[1].pitch);

  const simTts = await tts.ucapkanTeks('Halo teman, yuk cek cerita ini!', { presetId: 'mas-bayu-santai' });
  assert.equal(simTts.sumber, 'simulasi');
  assert.ok(simTts.durasi >= 1.2);
  assert.ok(typeof tts.cekDukunganNeuralTts().tersediaWasm === 'boolean');

  // G. 7 Gaya Bahasa Lisan Indonesia
  assert.equal(gayaBahasa.DAFTAR_GAYA_BAHASA.length, 7);
  const kaku = 'Oleh karena itu hal tersebut sangat bermanfaat apabila anda tidak terburu-buru.';
  const lisan = gayaBahasa.ubahGayaBahasaLisan(kaku, { gaya: 'santai', tingkatSantai: 90, profilTokoh: 'narator' });
  assert.ok(lisan.toLowerCase().includes('makanya'));
  assert.equal(lisan.toLowerCase().includes('oleh karena itu'), false);
  assert.equal(lisan.toLowerCase().includes('tersebut'), false);

  // H. Penerjemah 12 bahasa, glosarium terkunci, idiom, cek balik & durasi fit
  assert.equal(penerjemah.DAFTAR_BAHASA_PENERJEMAH.length, 12);
  const terj = await penerjemah.terjemahkanNaskahKontekstual(
    ['Jangan lupa sapa Kirana setiap pagi dan jangan terlambat datang ke pasar sangat ramai hari ini.'],
    {
      bahasaTarget: 'Inggris',
      gayaTerjemahan: 'natural',
      glosarium: 'Kirana=Kirana',
      durasiAdegan: [3]
    }
  );
  assert.equal(terj.hasil.length, 1);
  assert.ok(terj.hasil[0].teks.includes('Kirana'), 'Glosarium menjaga nama Kirana tidak diterjemahkan');
  assert.ok(terj.hasil[0].teks.toLowerCase().includes("don't forget"), 'Idiom jangan lupa diterjemahkan alami');
  assert.ok(Array.isArray(terj.hasil[0].alternatif) && terj.hasil[0].alternatif.length >= 1);
  assert.equal(terj.hasil[0].perluDipadatkan, true);
  assert.ok(terj.pemberitahuanAkurasi.length > 10);

  const cekNeg = penerjemah.cekBalikTerjemahan('Jangan pergi hari ini', 'Go today', 'Inggris', []);
  assert.equal(cekNeg.sesuaiMakna, false);

  const terjJawa = await penerjemah.terjemahkanNaskahKontekstual(['Saya mau makan pagi'], {
    bahasaTarget: 'Jawa',
    tingkatTutur: 'krama'
  });
  assert.ok(terjJawa.hasil[0].teks.toLowerCase().includes('kula'));

  // I. Integrasi Template Preset Satu Klik dengan preferensi suara & musik bawaan + override
  for (const tpl of TEMPLATE_PRESET_SATU_KLIK) {
    assert.ok(tpl.profilSuaraBawaan, `Template ${tpl.id} wajib punya profilSuaraBawaan`);
    assert.ok(tpl.gayaBahasaBawaan, `Template ${tpl.id} wajib punya gayaBahasaBawaan`);
    assert.ok(tpl.genreMusikBawaan, `Template ${tpl.id} wajib punya genreMusikBawaan`);
    assert.ok(tpl.suasanaLatarBawaan, `Template ${tpl.id} wajib punya suasanaLatarBawaan`);
  }
  const tplTest = TEMPLATE_PRESET_SATU_KLIK[0];
  const drafLinimasa = susunLinimasaTemplate(
    tplTest,
    bangunNaskahTemplate(tplTest, { gayaBahasa: 'gaul-jakarta' }),
    bangunTokohTemplate(tplTest)
  );
  const drafOverride = pasangAudioTemplate(tplTest, drafLinimasa, {
    audioOverride: {
      suaraNaratorId: 'teh-mila-akrab',
      gayaBicara: 'ceria',
      trackId: 'keroncong-01',
      suasanaId: 'suasana-hujan-warung',
      gayaBahasa: 'gaul-jakarta'
    }
  });
  assert.equal(drafOverride.audio.musik.trackId, 'keroncong-01');
  assert.equal(drafOverride.audio.suasana.presetId, 'suasana-hujan-warung');
  assert.equal(drafOverride.scenes[0].audio.presetId, 'teh-mila-akrab');
  assert.equal(drafOverride.scenes[0].audio.gayaBicara, 'ceria');
  assert.equal(drafOverride.pengaturan.gayaBahasa, 'gaul-jakarta');
});

test('Pustaka Suara Permanen: 4 sumber, WASM offline, AI Online cache, Rekaman Sendiri, fallback, substitusi template & ekspor/impor', async () => {
  const storage = await import('../src/lib/storage.js');
  const wasmTts = await import('../src/lib/suara/wasm-tts.js');
  const pustakaPermanen = await import('../src/lib/suara/pustaka-permanen.js');
  const tts = await import('../src/lib/suara/tts.js');
  const { buatSesiAlurSatuKlik } = await import('../src/lib/template-satu-klik.js');

  // Pasang mock localStorage, Cache Storage, window.speechSynthesis, navigator, dan fetch sementara
  const lsMap = new Map();
  const prevLs = globalThis.localStorage;
  const prevCaches = globalThis.caches;
  const prevWindow = globalThis.window;
  const prevNavigator = globalThis.navigator;
  const prevFetch = globalThis.fetch;

  const cacheStoreMap = new Map();
  const mockCaches = {
    async open(nama) {
      if (!cacheStoreMap.has(nama)) cacheStoreMap.set(nama, new Map());
      const bucket = cacheStoreMap.get(nama);
      return {
        async match(k) {
          return bucket.get(k) || undefined;
        },
        async put(k, resp) {
          bucket.set(k, resp.clone ? resp.clone() : resp);
        },
        async delete(k) {
          return bucket.delete(k);
        }
      };
    }
  };

  let onLineMock = true;
  let fetchCalls = 0;

  // Buat buffer WAV PCM 16-bit mono 48kHz (0.6 detik gelombang 220Hz) untuk simulasi rekaman sendiri
  const sr = 48000;
  const totalSampel = Math.floor(sr * 0.6);
  const wavBuf = new ArrayBuffer(44 + totalSampel * 2);
  const view = new DataView(wavBuf);
  const tulisStr = (off, s) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };
  tulisStr(0, 'RIFF');
  view.setUint32(4, 36 + totalSampel * 2, true);
  tulisStr(8, 'WAVE');
  tulisStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sr, true);
  view.setUint32(28, sr * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  tulisStr(36, 'data');
  view.setUint32(40, totalSampel * 2, true);
  for (let i = 0; i < totalSampel; i++) {
    const sample = Math.sin((2 * Math.PI * 220 * i) / sr) * 0.45;
    view.setInt16(44 + i * 2, Math.round(sample * 32767), true);
  }
  const wavBase64 = pustakaPermanen.uint8ArrayKeBase64(new Uint8Array(wavBuf));

  globalThis.localStorage = {
    get length() {
      return lsMap.size;
    },
    key(idx) {
      return Array.from(lsMap.keys())[idx] || null;
    },
    getItem(k) {
      return lsMap.has(k) ? lsMap.get(k) : null;
    },
    setItem(k, v) {
      lsMap.set(k, String(v));
    },
    removeItem(k) {
      lsMap.delete(k);
    }
  };
  globalThis.caches = mockCaches;
  globalThis.window = {
    speechSynthesis: {
      getVoices() {
        return [
          { name: 'Damayanti', voiceURI: 'Damayanti', lang: 'id-ID', localService: true },
          { name: 'Andi System', voiceURI: 'Andi-ID', lang: 'id-ID', localService: false }
        ];
      },
      cancel() {}
    }
  };
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: {
      get onLine() {
        return onLineMock;
      },
      storage: {
        async persisted() {
          return true;
        },
        async persist() {
          return true;
        },
        async estimate() {
          // 85 MB terpakai dari 100 MB -> 85% (hampir penuh >= 80%)
          return { usage: 85 * 1024 * 1024, quota: 100 * 1024 * 1024 };
        }
      }
    }
  });
  globalThis.fetch = async (url) => {
    if (String(url).includes('/api/tts/status')) {
      return new Response(JSON.stringify({ tersedia: true, modelDefault: 'gemini-3.8-flash-lite-tts' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    if (String(url).includes('/api/tts')) {
      fetchCalls++;
      return new Response(JSON.stringify({ audioBase64: wavBase64, mimeType: 'audio/wav', voiceName: 'Kore' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    throw new Error('URL tak dikenal di mock fetch');
  };

  try {
    // 1. Validasi biner WebAssembly & sintesis offline 48 kHz
    assert.equal(WebAssembly.validate(wasmTts.BYTES_WASM_SINTESIS), true);
    const ctx = buatMockAudioContext(48000);
    const bufWasm = await wasmTts.sintesisWasmKeBuffer(ctx, 'lokal-id-sari', 'Halo teman, selamat pagi!');
    assert.equal(bufWasm.sampleRate, 48000);
    assert.ok(bufWasm.length > 10000);
    const maxWasm = Math.max(...Array.from(bufWasm.getChannelData(0)).map(Math.abs));
    assert.ok(maxWasm > 0.01, 'Sintesis WASM menghasilkan audio yang tidak bisu');

    // 2. Uji jujur bahasa daerah belum tersedia untuk Model Lokal
    await assert.rejects(() => pustakaPermanen.pasangSuara('lokal-jv-ningrum'), /belum tersedia/i);
    await assert.rejects(() => pustakaPermanen.pasangSuara('lokal-su-asep'), /belum tersedia/i);

    // 3. Pasang 1 suara dari masing-masing ke-4 sumber
    await pustakaPermanen.pasangSuara('lokal-id-sari');
    await pustakaPermanen.pasangSuara('ai-gemini-kore');
    await pustakaPermanen.pasangSuara('perangkat-damayanti');
    const profilRekam = await pustakaPermanen.simpanProfilRekamanSendiri({
      nama: 'Suara Andi',
      jenis: 'pria',
      bahasa: 'id-ID',
      pitch: 1.1,
      warnaSuara: 'hangat',
      audioBase64: wavBase64,
      durasiSampel: 0.6
    });
    assert.equal(profilRekam.status, 'Terpasang');

    // Jadikan bawaan & perbarui gaya
    await pustakaPermanen.jadikanSuaraBawaan('lokal-id-sari');
    await pustakaPermanen.perbaruiProfilSuara('ai-gemini-kore', { instruksiGaya: 'bisik lembut penuh misteri' });

    const daftar = await pustakaPermanen.ambilDaftarPustakaSuara({ filterStatus: 'terpasang' });
    const sumberTerpasang = new Set(daftar.map((d) => d.sumber));
    assert.equal(sumberTerpasang.has('Model Lokal'), true);
    assert.equal(sumberTerpasang.has('AI Online'), true);
    assert.equal(sumberTerpasang.has('Perangkat'), true);
    assert.equal(sumberTerpasang.has('Rekaman Sendiri'), true);
    assert.equal((await pustakaPermanen.ambilSuaraBawaan()).id, 'lokal-id-sari');

    // Verifikasi Cache Storage benar-benar menyimpan berkas WASM & leksikon model lokal
    assert.equal(await wasmTts.cekModelLokalTersimpan('lokal-id-sari'), true);

    // 4. Sintesis kalimat baru memakai profil Rekaman Sendiri dengan pitch & warna suara
    const bufRekam = await pustakaPermanen.sintesisDariRekamanSendiri(
      ctx,
      profilRekam,
      'Ini kalimat baru dari rekaman pribadi!',
      { pitch: 1.15, warnaSuara: 'hangat' }
    );
    assert.ok(bufRekam && bufRekam.sampleRate === 48000);
    assert.ok(bufRekam.length > 20000);

    // 5. AI Online menyimpan audio ke cache IndexedDB & menolak klip baru saat offline
    const resAi1 = await pustakaPermanen.mintaAudioAiOnline({
      teks: 'Selamat datang di Kanvas Cerita',
      voiceName: 'Kore',
      instruksiGaya: 'ceria'
    });
    assert.equal(resAi1.dariCache, false);
    assert.equal(fetchCalls, 1);

    onLineMock = false;
    const resAi2 = await pustakaPermanen.mintaAudioAiOnline({
      teks: 'Selamat datang di Kanvas Cerita',
      voiceName: 'Kore',
      instruksiGaya: 'ceria'
    });
    assert.equal(resAi2.dariCache, true, 'Klip AI Online yang sudah dicache tetap bisa diputar walau offline');
    assert.equal(fetchCalls, 1);

    await assert.rejects(
      () =>
        pustakaPermanen.mintaAudioAiOnline({
          teks: 'Kalimat baru yang belum pernah di-cache',
          voiceName: 'Kore'
        }),
      /butuh|internet/i
    );

    // 6. Cadangan otomatis berurutan saat offline atau suara belum dipasang
    const pilihOffline = await pustakaPermanen.pilihSuaraDenganCadangan('ai-gemini-kore', { butuhOffline: true });
    assert.equal(pilihOffline.diganti, true);
    assert.notEqual(pilihOffline.sumberDigunakan, 'AI Online');

    // Render offline ke AudioBuffer melalui wrapper TTS
    const hasilRender = await tts.renderAudioSuaraKeBuffer(ctx, 'Halo dunia', {
      suaraId: profilRekam.id
    });
    assert.equal(hasilRender.resolusi.sumberDigunakan, 'Rekaman Sendiri');
    assert.ok(hasilRender.buffer && hasilRender.buffer.length > 0);

    // 7. Substitusi suara terdekat pada Template Satu Klik bila suara bawaan template belum dipasang
    await pustakaPermanen.hapusSuara('lokal-id-bayu');
    const subs = await pustakaPermanen.cariPenggantiTerdekatTerpasang('lokal-id-bayu', { jenis: 'pria' });
    assert.equal(subs.diganti, true);
    assert.ok(subs.pemberitahuan.includes('belum dipasang'));

    const { TEMPLATE_PRESET_SATU_KLIK } = await import('../src/data/template-satu-klik.js');
    const sesiTpl = buatSesiAlurSatuKlik(TEMPLATE_PRESET_SATU_KLIK[0], { jedaMs: 0 });
    const hasilTpl = await sesiTpl.mulai();
    assert.equal(hasilTpl.sukses, true);
    assert.ok(hasilTpl.proyek.scenes[0].audio.suaraId);
    assert.ok(Array.isArray(hasilTpl.proyek.pemberitahuanSuara) && hasilTpl.proyek.pemberitahuanSuara.length >= 1);

    // 8. Kuota hampir penuh & Ekspor/Impor Pustaka Suara
    const kuota = await storage.infoKuotaPenyimpanan();
    assert.equal(kuota.persisten, true);
    assert.equal(kuota.hampirPenuh, true);

    const ekspor = await pustakaPermanen.eksporPustakaSuara();
    assert.equal(ekspor.format, 'kanvas-cerita-pustaka-suara');
    assert.ok(ekspor.jumlahProfil >= 4);

    await pustakaPermanen.hapusSuara(profilRekam.id);
    const sebelumImpor = await pustakaPermanen.ambilDaftarPustakaSuara({ filterStatus: 'terpasang' });
    assert.equal(sebelumImpor.some((s) => s.id === profilRekam.id), false);

    const hasilImpor = await pustakaPermanen.imporPustakaSuara(JSON.stringify(ekspor), { mode: 'ganti' });
    assert.ok(hasilImpor.jumlahDiimpor >= 4);
    const sesudahImpor = await pustakaPermanen.ambilDaftarPustakaSuara({ filterStatus: 'terpasang' });
    assert.equal(sesudahImpor.some((s) => s.id === profilRekam.id), true);
  } finally {
    globalThis.localStorage = prevLs;
    globalThis.caches = prevCaches;
    globalThis.window = prevWindow;
    if (prevNavigator !== undefined) {
      Object.defineProperty(globalThis, 'navigator', { configurable: true, value: prevNavigator });
    }
    globalThis.fetch = prevFetch;
  }
});

test('10 Template Siap Pakai Baru: filter genre, latarBawaan, latarSementara, gayaBahasaBawaan, gayaGerak & override pengguna', async () => {
  const {
    TEMPLATE_PRESET_SATU_KLIK,
    PETA_LATAR_PENGGANTI_SEMENTARA,
    FILTER_GENRE_SATU_KLIK,
    filterTemplateSatuKlik,
    cekLatarTersediaDiAplikasi,
    ambilInfoLatarTemplate,
    petakanGayaGerakTemplate,
    petakanLatarTemplateKePreset,
    bangunTokohTemplate,
    buatSesiAlurSatuKlik
  } = await import('../src/lib/template-satu-klik.js');

  assert.deepEqual(
    FILTER_GENRE_SATU_KLIK.map((g) => g.id),
    ['semua', 'drama', 'komedi', 'fantasi', 'petualangan', 'edukasi', 'reflektif']
  );

  for (const genre of ['drama', 'komedi', 'fantasi', 'petualangan', 'edukasi', 'reflektif']) {
    const hasil = filterTemplateSatuKlik(TEMPLATE_PRESET_SATU_KLIK, 'semua', genre);
    assert.ok(hasil.length >= 1, `Genre ${genre} harus memiliki minimal 1 template`);
  }

  // 3 template lama tidak memakai penanda latarSementara
  for (const tplLama of TEMPLATE_PRESET_SATU_KLIK.slice(0, 3)) {
    assert.notEqual(tplLama.latarSementara, true, `Template lama ${tplLama.id} tidak perlu latarSementara`);
  }

  // Semua 10 id latar baru yang belum tersedia wajib memetakan ke background lama yang paling mirip
  const sepuluhIdLatarBaru = [
    'stasiun-hujan',
    'gang-lampion',
    'pasar-pagi',
    'panggung-wayang',
    'terasering-berkabut',
    'pantai-jukung',
    'kelas-kayu',
    'rimba-kunang',
    'atap-bintang',
    'batik-berjalan'
  ];
  for (const idBaru of sepuluhIdLatarBaru) {
    assert.equal(cekLatarTersediaDiAplikasi(idBaru), false);
    const pengganti = petakanLatarTemplateKePreset(idBaru);
    assert.ok(pengganti && cekLatarTersediaDiAplikasi(pengganti), `Pengganti sementara ${idBaru} -> ${pengganti} wajib tersedia`);
    assert.equal(PETA_LATAR_PENGGANTI_SEMENTARA[idBaru], pengganti);
  }

  // Cek field baru di 10 template baru (indeks 3..12) termasuk latarSementara: true
  const sepuluhBaru = TEMPLATE_PRESET_SATU_KLIK.slice(3);
  assert.equal(sepuluhBaru.length, 10);
  for (const tpl of sepuluhBaru) {
    assert.equal(tpl.latarSementara, true, `${tpl.id} wajib bertanda latarSementara: true`);
    assert.ok(tpl.latarBawaan, `${tpl.id} wajib punya latarBawaan`);
    assert.ok(tpl.kualitasBawaan && tpl.kualitasBawaan.rasio && tpl.kualitasBawaan.fps, `${tpl.id} wajib punya kualitasBawaan`);
    assert.ok(tpl.profilSuaraBawaan && tpl.profilSuaraBawaan.narator, `${tpl.id} wajib punya profilSuaraBawaan`);
    assert.ok(tpl.gayaBahasaBawaan, `${tpl.id} wajib punya gayaBahasaBawaan`);
    assert.ok(tpl.gayaGerak, `${tpl.id} wajib punya gayaGerak`);
    const infoLatar = ambilInfoLatarTemplate(tpl);
    assert.equal(infoLatar.latarSementara, true);
    assert.ok(cekLatarTersediaDiAplikasi(infoLatar.idPengganti));
    assert.ok(petakanLatarTemplateKePreset(tpl.latarBawaan), `latarBawaan ${tpl.latarBawaan} harus terpetakan`);
  }

  // Cek proyek bawaan dari template latarSementara menyimpan penanda dan presetAsli
  const tplRim = TEMPLATE_PRESET_SATU_KLIK.find((t) => t.id === 'penjaga-kunang');
  const sesiRim = buatSesiAlurSatuKlik(tplRim, { jedaMs: 0 });
  const resRim = await sesiRim.mulai();
  assert.equal(resRim.sukses, true);
  assert.equal(resRim.proyek.latarSementara, true);
  assert.equal(resRim.proyek.scenes[0].latar.latarSementara, true);
  assert.equal(resRim.proyek.scenes[0].latar.presetAsli, 'rimba-kunang');
  assert.equal(resRim.proyek.scenes[0].latar.preset, 'taman-kota');
  assert.equal(resRim.proyek.scenes[0].latar.varianWaktu, 'sore');

  // Cek bayangan-bosan memakai gayaGerak berbeda untuk tokoh Bayangan vs Arga
  const tplBayangan = TEMPLATE_PRESET_SATU_KLIK.find((t) => t.id === 'bayangan-bosan');
  assert.ok(tplBayangan);
  assert.equal(petakanGayaGerakTemplate(tplBayangan.gayaGerak, 'Bayangan Arga'), 'kaku-boneka');
  assert.equal(petakanGayaGerakTemplate(tplBayangan.gayaGerak, 'Arga'), 'realistis');
  const tokohBayangan = bangunTokohTemplate(tplBayangan);
  const tBay = tokohBayangan.find((t) => /bayangan/i.test(t.nama));
  const tArga = tokohBayangan.find((t) => /arga/i.test(t.nama));
  assert.equal(tBay?.gayaGerak, 'kaku-boneka');
  assert.equal(tArga?.gayaGerak, 'realistis');

  // Cek override pengguna untuk latar dan gaya gerak melalui sesi satu klik
  const tplPayung = TEMPLATE_PRESET_SATU_KLIK.find((t) => t.id === 'payung-merah');
  const sesi = buatSesiAlurSatuKlik(tplPayung, {
    jedaMs: 0,
    latarOverride: 'taman-kota',
    gayaGerakOverride: 'kartun-lentur',
    gayaBahasaOverride: 'gaul-jakarta'
  });
  const res = await sesi.mulai();
  assert.equal(res.sukses, true);
  assert.equal(res.proyek.scenes[0].latar.preset, 'taman-kota');
  assert.equal(res.proyek.scenes[0].latar.latarSementara, false);
  assert.equal(res.proyek.pengaturan.gayaBahasa, 'gaul-jakarta');
  assert.equal(res.proyek.tokoh[0].gayaGerak, 'kartun-lentur');
  assert.ok(Math.abs(res.proyek.durasiAktual - tplPayung.durasiDetik) <= 3);
});

test('Sistem Animasi Karakter Bertingkat: IK/FK, easing, 40+ gerakan, blending halus, viseme audio, cache SVG, kamera ikut & transisi', async () => {
  const {
    terapkanKurvaEasing,
    kuantisasiWaktuGayaGerak,
    GAYA_GERAK_PRESETS
  } = await import('../src/lib/tokoh/kurva-easing.js');
  const {
    selesaikanIkDuaSendi,
    terapkanIkDanKontakLantai
  } = await import('../src/lib/tokoh/kinematika.js');
  const {
    PUSTAKA_GERAKAN,
    KATEGORI_GERAKAN,
    evaluasiEkspresiParametrik,
    evaluasiVisemeHalus,
    sesuaikanDurasiGerakanKeAdegan,
    evaluasiTimelineTokoh,
    buatTokohBeruangTosca
  } = await import('../src/lib/tokoh/animasi-aksi.js');
  const {
    renderTokohSvg,
    ukuranCacheSvgTokoh,
    bersihkanCacheSvgTokoh
  } = await import('../src/lib/tokoh/rig.js');
  const {
    evaluasiTransisiAntarScene,
    buatSvgStringTransisiScene
  } = await import('../src/lib/renderer.js');

  // 1. Easing & gaya gerak
  assert.ok(GAYA_GERAK_PRESETS.length >= 4);
  assert.ok(Math.abs(terapkanKurvaEasing(0, 'easeInOut')) < 1e-6);
  assert.ok(Math.abs(terapkanKurvaEasing(1, 'easeInOut') - 1) < 1e-6);
  assert.ok(terapkanKurvaEasing(0.65, 'easeOutBack') > 0.99);
  assert.equal(kuantisasiWaktuGayaGerak(1.07, 'kaku-boneka'), kuantisasiWaktuGayaGerak(1.09, 'kaku-boneka'));
  assert.notEqual(kuantisasiWaktuGayaGerak(1.07, 'realistis'), kuantisasiWaktuGayaGerak(1.09, 'realistis'));

  // 2. IK 2-sendi & floor contact
  const ik = selesaikanIkDuaSendi(0, 0, 12, 18, 15, 13, 1);
  assert.ok(Number.isFinite(ik.sudut1) && Number.isFinite(ik.sudut2));
  const ikClamp = selesaikanIkDuaSendi(0, 0, 999, 999, 15, 13, 1);
  assert.equal(ikClamp.jangkauanClamped, true);
  const sendiLantai = terapkanIkDanKontakLantai({ badanY: 18, pinggulKiri: 0, lututKiri: 0, pinggulKanan: 0, lututKanan: 0 });
  assert.ok(sendiLantai.badanY < 18, 'Kontak lantai mencegah kaki tembus ke bawah lantai');

  // 3. Pustaka 40+ gerakan & 4 kategori + auto-fit + pose blending
  assert.ok(PUSTAKA_GERAKAN.length >= 40, `Harus ada minimal 40 gerakan, saat ini ${PUSTAKA_GERAKAN.length}`);
  assert.deepEqual(KATEGORI_GERAKAN, ['Semua', 'Dasar', 'Aksi', 'Komunikasi', 'Emosi']);
  const durPas = sesuaikanDurasiGerakanKeAdegan(
    [
      { aksi: 'jalan', mulai: 0, durasi: 2 },
      { aksi: 'melambai', mulai: 2, durasi: 2 }
    ],
    6
  );
  assert.equal(Number((durPas[0].durasi + durPas[1].durasi).toFixed(2)), 6);

  const pen = {
    pose: 'berdiri',
    ekspresi: 'senang',
    timelineAksi: [
      { aksi: 'jalan', pose: 'jalan', ekspresi: 'netral', mulai: 0, durasi: 2 },
      { aksi: 'melambai', pose: 'melambai', ekspresi: 'senang', mulai: 2, durasi: 2, durasiBlend: 0.3 }
    ]
  };
  const evBlend = evaluasiTimelineTokoh(pen, 2.15, 1, {});
  assert.equal(evBlend.aksi, 'melambai');
  assert.equal(evBlend.aksiSebelumnya, 'jalan');
  assert.ok(evBlend.blendFaktor > 0 && evBlend.blendFaktor < 1);

  // 4. Ekspresi parametrik & viseme fallback amplitudo audio
  const eks = evaluasiEkspresiParametrik('kaget', 'netral', 0.6, 0.5);
  assert.ok(eks.mataSkalaY > 1 && eks.alisY < 0);
  const visAudio = evaluasiVisemeHalus('', 0.5, 4, true, 0.62);
  assert.equal(visAudio.bentukMulut, 'lebar');
  assert.ok(visAudio.bukaMulut >= 0.6);

  // 5. Cache SVG statis, sendi pergelangan kaki/tangan, rambut-gerak, pakaian-gerak, modeHemat, kamera ikutiTokoh, transisi
  bersihkanCacheSvgTokoh();
  const tk = buatTokohBeruangTosca();
  const svgNormal = renderTokohSvg(tk, {
    aksi: 'jalan',
    pose: 'jalan',
    ekspresi: 'senang',
    waktu: 0.8,
    seedTokoh: 1,
    amplitudoAudio: 0.4,
    sedangBicara: true
  });
  assert.ok(ukuranCacheSvgTokoh() > 0, 'Cache subtree SVG statis harus terisi');
  assert.ok(svgNormal.includes('sendi-pergelangan-kaki-kiri'));
  assert.ok(svgNormal.includes('sendi-pergelangan-tangan-kanan'));
  assert.ok(svgNormal.includes('data-bagian="rambut-gerak"'));
  assert.ok(svgNormal.includes('data-bagian="pakaian-gerak"'));

  const svgHemat = renderTokohSvg(tk, {
    aksi: 'jalan',
    pose: 'jalan',
    waktu: 0.8,
    modeHemat: true
  });
  assert.equal(svgHemat.includes('will-change: transform'), false);

  const proyekUji = migrasiProyek({ judul: 'Uji Animasi', versi: 8 });
  proyekUji.tokoh = [tk];
  proyekUji.scenes[0].efekKamera = 'ikutiTokoh';
  proyekUji.scenes[0].transisi = 'potong';
  proyekUji.scenes[1].transisi = 'geser';
  proyekUji.scenes[2].transisi = 'lipat';
  proyekUji.scenes[0].penempatanTokoh = [{ tokohId: tk.id, x: 64, y: 78, skala: 1, hadap: 'kanan', aksi: 'jalan', pose: 'jalan' }];

  const svgKameraIkut = buatSvgStringScene(proyekUji.scenes[0], proyekUji, 1.2);
  assert.ok(svgKameraIkut.includes('<svg') && svgKameraIkut.includes('translate('));

  const tTransGeser = proyekUji.scenes[0].durasi + 0.2;
  const evTr = evaluasiTransisiAntarScene(proyekUji.scenes, tTransGeser, 0.5);
  assert.equal(evTr.transisiAktif?.jenis, 'geser');
  const svgTrGeser = buatSvgStringTransisiScene(proyekUji, proyekUji.scenes, tTransGeser);
  assert.ok(svgTrGeser.includes('data-transisi="geser"'));

  const tTransLipat = proyekUji.scenes[0].durasi + proyekUji.scenes[1].durasi + 0.25;
  const svgTrLipat = buatSvgStringTransisiScene(proyekUji, proyekUji.scenes, tTransLipat);
  assert.ok(svgTrLipat.includes('data-transisi="lipat"'));
});

test('Studio Pembuat Latar 15 Preset: 4 grup, >=40 properti/preset, >=5 pola, slot dinamis, Mode Hemat, Tata Letak Saya, Undo/Redo, 3 rasio, & Template Satu Klik', async () => {
  const {
    GRUP_PRESET_LATAR,
    POLA_PRESET_LAMA,
    SPESIFIKASI_10_PRESET_BARU
  } = await import('../src/data/katalog-studio-latar.js');
  const {
    PRESET_LATAR,
    cariPresetLatar,
    renderOpsiPresetLatarGrouped
  } = await import('../src/lib/latar/preset-latar.js');
  const {
    ambilSpecPresetBaru,
    renderPresetBaruSvg,
    acakDekorasiPresetBaru,
    resetDekorasiPresetBaru
  } = await import('../src/lib/latar/mesin-preset-baru.js');
  const {
    ambilPetaSlotUntukLatar,
    normalisasiLatarMenurutPreset
  } = await import('../src/lib/latar/preset-adegan.js');
  const {
    hitungJumlahPropertiAktif,
    gabungDaftarProperti
  } = await import('../src/lib/latar/mesin-properti-prosedural.js');
  const {
    simpanTataLetakPengguna,
    daftarTataLetakPengguna,
    muatTataLetakPengguna,
    hapusTataLetakPengguna,
    simpanPreferensiStudioLatar,
    bacaPreferensiStudioLatar,
    buatRiwayatUndoRedo
  } = await import('../src/lib/latar/tata-letak-pengguna.js');
  const { DAFTAR_PROPERTI_KAMAR } = await import('../src/lib/latar/kamar-belajar/index.js');
  const { DAFTAR_PROPERTI_KOTA } = await import('../src/lib/latar/kota-malam/index.js');
  const { DAFTAR_PROPERTI_TAMAN } = await import('../src/lib/latar/taman-kota/index.js');
  const { DAFTAR_PROPERTI_KELAS } = await import('../src/lib/latar/ruang-kelas/index.js');
  const { DAFTAR_PROPERTI_ANGKASA } = await import('../src/lib/latar/luar-angkasa/index.js');
  const { TEMPLATE_PRESET_SATU_KLIK, buatSesiAlurSatuKlik } = await import('../src/lib/template-satu-klik.js');

  // 1. 15 preset dalam 4 grup + pencarian + optgroup HTML
  assert.equal(PRESET_LATAR.length, 15);
  assert.deepEqual(GRUP_PRESET_LATAR, ['Rumah', 'Usaha dan Tempat Kerja', 'Luar Ruangan', 'Budaya dan Kreatif']);
  for (const g of GRUP_PRESET_LATAR) {
    assert.ok(PRESET_LATAR.some((p) => p.grup === g), `Grup ${g} harus terisi`);
  }
  const hasilCari = cariPresetLatar('warung');
  assert.ok(hasilCari.some((p) => p.id === 'warung-kopi-pagi'));
  const htmlGrouped = renderOpsiPresetLatarGrouped('dapur-nenek');
  assert.ok(htmlGrouped.includes('<optgroup label="Rumah'));
  assert.ok(htmlGrouped.includes('value="dapur-nenek" selected'));

  // 2. Seluruh 5 preset lama >= 40 properti & >= 5 pola & >= 4 slot
  const daftarLama = [
    ['kamar-belajar-malam', DAFTAR_PROPERTI_KAMAR],
    ['kota-malam', DAFTAR_PROPERTI_KOTA],
    ['taman-kota', DAFTAR_PROPERTI_TAMAN],
    ['kelas', DAFTAR_PROPERTI_KELAS],
    ['luar-angkasa', DAFTAR_PROPERTI_ANGKASA]
  ];
  for (const [id, propList] of daftarLama) {
    assert.ok(propList.length >= 40, `Preset lama ${id} harus >= 40 properti (saat ini ${propList.length})`);
    assert.ok((POLA_PRESET_LAMA[id] || []).length >= 5, `Preset lama ${id} harus >= 5 pola`);
    const slotMap = ambilPetaSlotUntukLatar(id);
    assert.ok(Object.keys(slotMap).length >= 4, `Preset lama ${id} harus >= 4 slot tokoh`);
  }

  // 3. Seluruh 10 preset baru >= 40 properti, >= 5 pola, >= 4 slot, dan render bersih di 9:16, 16:9, 1:1
  assert.equal(SPESIFIKASI_10_PRESET_BARU.length, 10);
  for (const spec of SPESIFIKASI_10_PRESET_BARU) {
    assert.ok(spec.properti.length >= 40, `Preset baru ${spec.id} harus >= 40 properti (saat ini ${spec.properti.length})`);
    assert.ok(spec.polaPilihan.length >= 5, `Preset baru ${spec.id} harus >= 5 pola`);
    const slotMap = ambilPetaSlotUntukLatar(spec.id);
    assert.ok(Object.keys(slotMap).length >= 4, `Preset baru ${spec.id} harus >= 4 slot tokoh`);

    const cfgAwal = normalisasiLatarMenurutPreset({ preset: spec.id });
    assert.ok(hitungJumlahPropertiAktif(spec.properti, cfgAwal) >= 40);

    // Uji 3 rasio & semua varian waktu
    for (const [rw, rh] of [[360, 640], [640, 360], [540, 540]]) {
      const svg = renderPresetBaruSvg(spec.id, cfgAwal, { w: rw, h: rh, waktu: 1.5 });
      assert.ok(svg.includes(`data-latar-preset="${spec.id}"`));
      assert.ok(svg.includes('<g data-lapisan="FAR">'));
      assert.ok(svg.includes('<g data-lapisan="FOREGROUND">'));
    }

    // Uji varian hujan jika ada
    if (spec.varianWaktu.hujan) {
      const cfgHujan = normalisasiLatarMenurutPreset({ preset: spec.id, varianWaktu: 'hujan' });
      const svgHujan = renderPresetBaruSvg(spec.id, cfgHujan, { waktu: 1.2 });
      assert.ok(svgHujan.includes('data-efek-hujan="true"'));
      // Mode Hemat menonaktifkan animasi rintik hujan bergerak
      const svgHemat = renderPresetBaruSvg(spec.id, { ...cfgHujan, modeHemat: true }, { waktu: 1.2 });
      assert.equal(svgHemat.includes('data-efek-hujan="true"'), false);
    }

    // Uji Teks Ruangan muncul di SVG
    const btPertama = spec.bidangTeks[0];
    const cfgTeks = normalisasiLatarMenurutPreset({
      preset: spec.id,
      teks: { [btPertama.key]: 'UJI KUSTOM 99' }
    });
    const svgTeks = renderPresetBaruSvg(spec.id, cfgTeks, { waktu: 0.4 });
    assert.ok(svgTeks.includes('UJI KUSTOM 99'), `Teks kustom ${spec.id} harus ikut dirender`);
  }

  // 4. Uji Acak Dekorasi Cerdas, Reset, Duplikat Properti, & Slot Kursi Dinamis
  let rngState = 1337;
  const rngDet = () => {
    rngState = (rngState * 16807) % 2147483647;
    return (rngState - 1) / 2147483646;
  };
  const cfgAcak = acakDekorasiPresetBaru('warung-kopi-pagi', {}, rngDet);
  assert.equal(cfgAcak.preset, 'warung-kopi-pagi');
  const cfgReset = resetDekorasiPresetBaru('warung-kopi-pagi', 'malam');
  assert.equal(cfgReset.varianWaktu, 'malam');

  const specWarung = ambilSpecPresetBaru('warung-kopi-pagi');
  const propKursi = specWarung.properti.find((p) => Boolean(p.tempatTokoh));
  assert.ok(propKursi, 'Warung Kopi harus punya properti tempatTokoh');
  const cfgGeserKursi = normalisasiLatarMenurutPreset({
    preset: 'warung-kopi-pagi',
    properti: {
      [propKursi.id]: { tampil: true, dx: 36, dy: 0, skala: 1, rotasi: 0, flipH: false }
    }
  });
  const slotDinamis = ambilPetaSlotUntukLatar('warung-kopi-pagi', cfgGeserKursi);
  assert.ok(slotDinamis[propKursi.tempatTokoh.id].x > propKursi.tempatTokoh.x, 'Slot tokoh di kursi mengikuti pergeseran properti');

  // Duplikat properti kustom menambah jumlah gabungan
  const cfgKustom = normalisasiLatarMenurutPreset({
    preset: 'studio-podcast',
    propertiKustom: [
      { ...ambilSpecPresetBaru('studio-podcast').properti[10], id: 'kustom_mic_2', indukId: ambilSpecPresetBaru('studio-podcast').properti[10].id, isKustom: true }
    ]
  });
  assert.equal(gabungDaftarProperti(ambilSpecPresetBaru('studio-podcast').properti, cfgKustom).length, ambilSpecPresetBaru('studio-podcast').properti.length + 1);

  // 5. Tata Letak Saya (localStorage), Preferensi Studio Terakhir, & Undo/Redo
  const storageSebelumnya = globalThis.localStorage;
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k)
  };
  try {
    simpanTataLetakPengguna('dapur-nenek', 'Sudut Hangat', cfgReset);
    const daftarSaved = daftarTataLetakPengguna('dapur-nenek');
    assert.ok(daftarSaved.some((d) => d.nama === 'Sudut Hangat'));
    const dimuat = muatTataLetakPengguna('dapur-nenek', 'Sudut Hangat');
    assert.ok(dimuat);
    hapusTataLetakPengguna('dapur-nenek', 'Sudut Hangat');
    assert.equal(daftarTataLetakPengguna('dapur-nenek').some((d) => d.nama === 'Sudut Hangat'), false);

    simpanPreferensiStudioLatar('pendopo-desa', { preset: 'pendopo-desa', varianWaktu: 'malam' });
    const pref = bacaPreferensiStudioLatar();
    assert.equal(pref.preset, 'pendopo-desa');
  } finally {
    if (storageSebelumnya === undefined) {
      delete globalThis.localStorage;
    } else {
      globalThis.localStorage = storageSebelumnya;
    }
  }

  const riwayat = buatRiwayatUndoRedo(10);
  riwayat.inisialisasi({ v: 1 });
  riwayat.catat({ v: 2 });
  riwayat.catat({ v: 3 });
  assert.equal(riwayat.bisaUndo(), true);
  assert.deepEqual(riwayat.undo({ v: 3 }), { v: 2 });
  assert.equal(riwayat.bisaRedo(), true);
  assert.deepEqual(riwayat.redo({ v: 2 }), { v: 3 });

  // 6. Integrasi Template Satu Klik dengan preset latar baru
  const tplUji = TEMPLATE_PRESET_SATU_KLIK[0];
  const sesiBaru = buatSesiAlurSatuKlik(tplUji, {
    jedaMs: 0,
    latarOverride: 'rooftop-kafe-senja'
  });
  const hasilBaru = await sesiBaru.mulai();
  assert.equal(hasilBaru.sukses, true);
  assert.equal(hasilBaru.proyek.scenes[0].latar.preset, 'rooftop-kafe-senja');
  const svgSceneBaru = buatSvgStringScene(hasilBaru.proyek.scenes[0], hasilBaru.proyek, 0.5);
  assert.ok(svgSceneBaru.includes('data-latar-preset="rooftop-kafe-senja"'));
});



