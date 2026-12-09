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

test('Target katalog diperbanyak: >=100 preset latar (5 modular tetap utama), >=1.000 elemen SVG, >=1.000 template', async () => {
  const { PRESET_LATAR, ambilPresetLatar } = await import('../src/lib/renderer.js');
  const { renderOpsiPresetLatarGrouped } = await import('../src/lib/latar/preset-latar.js');
  const kv = JSON.parse(fs.readFileSync(path.resolve('src/data/katalog-visual.json'), 'utf8'));
  const tpls = JSON.parse(fs.readFileSync(path.resolve('src/data/template.json'), 'utf8'));

  assert.ok(PRESET_LATAR.length >= 100, `Preset latar baru ${PRESET_LATAR.length}, harus >= 100`);
  const ids = PRESET_LATAR.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length, 'ID preset latar harus unik');
  assert.deepEqual(ids.slice(0, 5), ['kamar-belajar-malam', 'kota-malam', 'taman-kota', 'kelas', 'luar-angkasa']);
  assert.ok(ambilPresetLatar('alam-hujan-lembah'));
  assert.ok(renderOpsiPresetLatarGrouped('kamar-belajar-malam').includes('<optgroup'));

  assert.ok(kv.ikonStiker.length >= 1000, `Elemen SVG baru ${kv.ikonStiker.length}, harus >= 1000`);
  assert.ok(kv.polaLatar.length >= 100, `Pola latar baru ${kv.polaLatar.length}, harus >= 100`);
  assert.ok(tpls.length >= 1000, `Template baru ${tpls.length}, harus >= 1000`);
  assert.equal(new Set(tpls.map((t) => t.id)).size, tpls.length, 'ID template harus unik');
  assert.ok(tpls.some((t) => t.id === 'tpl-pelangi-hujan'));
});

test('Tween / blend klip aksi 150-250 ms menghaluskan transisi pose antar klip dan saat kembali ke idle', async () => {
  const {
    TWEEN_DEFAULT_MS,
    TWEEN_MIN_MS,
    TWEEN_MAX_MS,
    normalisasiTweenMs
  } = await import('../src/lib/tokoh/animasi-aksi.js');

  assert.equal(TWEEN_DEFAULT_MS, 200);
  assert.equal(TWEEN_MIN_MS, 150);
  assert.equal(TWEEN_MAX_MS, 250);
  assert.equal(normalisasiTweenMs(40), 150);
  assert.equal(normalisasiTweenMs(500), 250);
  assert.equal(normalisasiTweenMs(210), 210);

  const pen = {
    tweenMs: 200,
    aksi: 'idle',
    ekspresi: 'netral',
    timelineAksi: [
      { id: 'k1', aksi: 'melambai', ekspresi: 'senang', mulai: 0, durasi: 2, kecepatan: 1, ulang: true },
      { id: 'k2', aksi: 'lompat', ekspresi: 'semangat', mulai: 2, durasi: 2, kecepatan: 1, ulang: true }
    ]
  };

  // Saat masuk klip 2 (t = 2.08 -> 80ms dari batas 200ms)
  const evMasuk = evaluasiTimelineTokoh(pen, 2.08);
  assert.equal(evMasuk.aksi, 'lompat');
  assert.equal(evMasuk.tween?.aktif, true);
  assert.equal(evMasuk.tween.prevAksi, 'melambai');
  assert.ok(evMasuk.tween.faktor > 0 && evMasuk.tween.faktor < 1);

  const poseDari = evaluasiPosePadaWaktu('berdiri', 'melambai', 2.0, 1, { _skipTween: true });
  const poseTujuan = evaluasiPosePadaWaktu('berdiri', 'lompat', 0.08, 1, { _skipTween: true });
  const poseBlend = evaluasiPosePadaWaktu('berdiri', 'lompat', 0.08, 1, { tween: evMasuk.tween });

  // Sudut bahuKanan & sikuKanan harus berada di antara posisi akhir melambai dan pose target lompat
  const lo = Math.min(poseDari.bahuKanan, poseTujuan.bahuKanan);
  const hi = Math.max(poseDari.bahuKanan, poseTujuan.bahuKanan);
  assert.ok(poseBlend.bahuKanan >= lo - 0.01 && poseBlend.bahuKanan <= hi + 0.01);
  assert.notEqual(poseBlend.bahuKanan, poseTujuan.bahuKanan);

  // Saat keluar klip 2 kembali ke idle (t = 4.06 -> 60ms)
  const evKeluar = evaluasiTimelineTokoh(pen, 4.06);
  assert.equal(evKeluar.aksi, 'idle');
  assert.equal(evKeluar.tween?.aktif, true);
  assert.equal(evKeluar.tween.prevAksi, 'lompat');
});

test('Pustaka Gerak Latar: awan bergeser, hujan, daun tertiup angin berjalan real-time loop + easing', async () => {
  const {
    PUSTAKA_GERAK_LATAR,
    ambilGerakLatar,
    evaluasiGerakLatar,
    renderGerakLatarSvg
  } = await import('../src/lib/latar/gerak-latar.js');

  const ids = PUSTAKA_GERAK_LATAR.map((g) => g.id);
  for (const wajib of ['awan-bergeser', 'hujan', 'daun-tertiup-angin']) {
    assert.ok(ids.includes(wajib), `Gerak latar wajib ada: ${wajib}`);
  }
  assert.ok(ambilGerakLatar('awan-bergeser'));

  const s0 = evaluasiGerakLatar('awan-bergeser', 0, { w: 360, h: 640, kecepatan: 1 });
  const s1 = evaluasiGerakLatar('awan-bergeser', 2.5, { w: 360, h: 640, kecepatan: 1 });
  assert.ok(s0.awan.length > 0 && s1.awan.length > 0);
  assert.notEqual(s0.awan[0].x, s1.awan[0].x);

  const d0 = evaluasiGerakLatar('daun-tertiup-angin', 0, { w: 360, h: 640 });
  const d1 = evaluasiGerakLatar('daun-tertiup-angin', 1.8, { w: 360, h: 640 });
  assert.ok(d0.daun.length > 0);
  assert.notEqual(d0.daun[0].x, d1.daun[0].x);

  const svgHujan = renderGerakLatarSvg({ gerakLatar: 'hujan' }, { w: 360, h: 640, waktu: 1.2 });
  assert.ok(svgHujan.includes('data-gerak-latar="hujan"'));

  const kiko = buatTokohBeruangTosca();
  const proyek = migrasiProyek({
    judul: 'Uji Gerak Latar',
    tokoh: [kiko],
    scenes: [
      {
        id: 'gl1',
        urutan: 1,
        durasi: 5,
        narasi: 'Daun tertiup angin sore.',
        latar: { preset: 'alam-hujan-lembah', gerakLatar: 'daun-tertiup-angin', gerakKecepatan: 1.2 },
        penempatan: [{ tokohId: kiko.id }]
      }
    ]
  });
  const svgScene = buatSvgStringScene(proyek.scenes[0], proyek, 1.4);
  assert.ok(svgScene.includes('data-gerak-latar="daun-tertiup-angin"'));
});

test('Tombol Buat Proyek (30s) di Pembuat Latar menghasilkan proyek berdurasi tepat 30 detik (bukan 15s)', async () => {
  const { buatOpsiProyekDariPembuatLatar } = await import('../src/pages/tools/visual-animasi.js');

  for (const preset of ['kamar-belajar-malam', 'alam-hujan-lembah']) {
    const opsi = buatOpsiProyekDariPembuatLatar({ preset });
    const proyek = migrasiProyek(opsi);
    assert.equal(proyek.pengaturan.durasi, 30, `${preset} harus berdurasi 30 detik`);
    const totalAdegan = proyek.scenes.reduce((a, s) => a + s.durasi, 0);
    assert.equal(totalAdegan, 30, `${preset} total durasi 5 adegan harus 30 detik`);
  }
});
