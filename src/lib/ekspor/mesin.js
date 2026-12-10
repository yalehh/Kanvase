// Mesin Ekspor Video (MP4 1080x1920 & WebM), Gambar, Naskah, Subtitle, Audio, dan Paket Proyek .zip
import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
import { gambarSceneKeCanvas } from '../renderer.js';
import {
  kumpulkanSemuaSegmenProyek,
  eksporKeSrt,
  eksporKeVtt,
  gambarSubtitleKeCanvas
} from '../subtitle/gaya.js';
import { renderAudioProyekOffline, audioBufferKeWavBlob, hitungTotalDurasiProyek } from '../mixer.js';
import { sanitasiUntukEkspor, imporProyekJson } from '../proyek.js';
import { buatZipUint8, bacaZipUint8 } from './zip.js';
import { bungkusSvgTokohMandiri } from '../tokoh/rig.js';
import { bacaPengaturan, tulisPengaturan } from '../storage.js';

export const PRESET_EKSPOR = [
  { id: 'shorts-1080', nama: 'Shorts / Reels / TikTok (1080x1920, 30 fps)', w: 1080, h: 1920, fps: 30, bitrate: 5000000 },
  { id: 'persegi-1080', nama: 'Persegi Feed (1080x1080, 30 fps)', w: 1080, h: 1080, fps: 30, bitrate: 4500000 },
  { id: 'lanskap-1080', nama: 'Lanskap YouTube (1920x1080, 30 fps)', w: 1920, h: 1080, fps: 30, bitrate: 6000000 },
  { id: 'hemat-720', nama: 'Hemat Ukuran (720x1280, 24 fps)', w: 720, h: 1280, fps: 24, bitrate: 2000000 },
  { id: 'draf-480', nama: 'Draf Cepat (480x854, 24 fps)', w: 480, h: 854, fps: 24, bitrate: 1200000 }
];

export function bersihkanNamaFile(nama) {
  return (
    String(nama || 'proyek-kanvas-cerita')
      .toLowerCase()
      .replace(/[^a-z0-9\-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'kanvas-cerita'
  );
}

async function cariCodecH264(w, h, fps, bitrate) {
  if (typeof window === 'undefined' || typeof window.VideoEncoder === 'undefined') return null;
  const kandidat = ['avc1.4d002a', 'avc1.420028', 'avc1.64002a', 'avc1.42001f'];
  for (const codec of kandidat) {
    try {
      const cfg = { codec, width: w, height: h, bitrate, framerate: fps };
      const res = await window.VideoEncoder.isConfigSupported(cfg);
      if (res?.supported) return cfg;
    } catch {
      // lanjut kandidat berikutnya
    }
  }
  return null;
}

export async function deteksiKemampuanEkspor() {
  const webCodecs =
    typeof window !== 'undefined' &&
    typeof window.VideoEncoder !== 'undefined' &&
    typeof window.VideoFrame !== 'undefined';

  let dukungWebm = false;
  let mimeWebm = 'video/webm';
  let dukungMp4Media = false;
  let mimeMp4 = '';

  if (typeof MediaRecorder !== 'undefined') {
    for (const mime of ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4']) {
      if (MediaRecorder.isTypeSupported(mime)) {
        dukungMp4Media = true;
        mimeMp4 = mime;
        break;
      }
    }
    for (const mime of ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']) {
      if (MediaRecorder.isTypeSupported(mime)) {
        dukungWebm = true;
        mimeWebm = mime;
        break;
      }
    }
  }

  const h264Cfg = await cariCodecH264(1080, 1920, 30, 5000000);
  const dukungH264 = Boolean(h264Cfg);

  let dukungAac = false;
  let dukungOpus = false;
  if (webCodecs && typeof window.AudioEncoder !== 'undefined') {
    for (const cfg of [
      { codec: 'mp4a.40.2', numberOfChannels: 1, sampleRate: 48000, bitrate: 128000 },
      { codec: 'mp4a.40.2', numberOfChannels: 1, sampleRate: 44100, bitrate: 128000 }
    ]) {
      try {
        const res = await window.AudioEncoder.isConfigSupported(cfg);
        if (res?.supported) {
          dukungAac = true;
          break;
        }
      } catch {
        // lanjut cek
      }
    }
    try {
      const resOpus = await window.AudioEncoder.isConfigSupported({
        codec: 'opus',
        numberOfChannels: 1,
        sampleRate: 48000,
        bitrate: 96000
      });
      dukungOpus = Boolean(resOpus?.supported);
    } catch {
      dukungOpus = false;
    }
  }

  const dukungMp4 = dukungH264 || dukungMp4Media;

  return {
    webCodecs,
    dukungH264,
    dukungAac,
    dukungOpus,
    dukungMp4,
    dukungMp4Media,
    mimeMp4,
    dukungWebm,
    mimeWebm,
    catatanMp4: dukungH264
      ? `Browser mendukung ekspor MP4 vertikal 1080x1920 (H.264 + ${dukungAac ? 'AAC' : dukungOpus ? 'Opus' : 'Audio'}) langsung secara offline.`
      : dukungMp4Media
        ? 'Browser mendukung perekaman MP4 (video/mp4) langsung.'
        : 'Browser saat ini tidak menyertakan penyandi H.264/MP4; bila memilih MP4, ekspor otomatis menggunakan fallback WebM berkualitas tinggi (atau buka di Chrome/Edge desktop untuk MP4 asli).'
  };
}

export function cariScenePadaWaktu(scenes, waktu) {
  let kursor = 0;
  for (let i = 0; i < scenes.length; i++) {
    const dur = Math.max(1, Number(scenes[i].durasi || 5));
    if (waktu < kursor + dur || i === scenes.length - 1) {
      return { scene: scenes[i], indeks: i, waktuDalamScene: Math.max(0, waktu - kursor) };
    }
    kursor += dur;
  }
  return { scene: scenes[0], indeks: 0, waktuDalamScene: 0 };
}

async function eksporMp4WebCodecs({
  proyekRentang,
  scenesTerpilih,
  audioBuffer,
  segmenSub,
  canvas,
  ctx,
  w,
  h,
  fps,
  bitrate,
  totalDur,
  totalFrame,
  videoConfig,
  onProgress,
  signal
}) {
  let audioConfig = null;
  let muxerAudioCodec = 'aac';
  if (typeof window.AudioEncoder !== 'undefined' && typeof window.AudioData !== 'undefined') {
    const kandidatAudio = [
      { muxer: 'aac', cfg: { codec: 'mp4a.40.2', numberOfChannels: 1, sampleRate: audioBuffer.sampleRate, bitrate: 128000 } },
      { muxer: 'opus', cfg: { codec: 'opus', numberOfChannels: 1, sampleRate: audioBuffer.sampleRate, bitrate: 96000 } }
    ];
    for (const k of kandidatAudio) {
      try {
        const cek = await window.AudioEncoder.isConfigSupported(k.cfg);
        if (cek?.supported) {
          audioConfig = k.cfg;
          muxerAudioCodec = k.muxer;
          break;
        }
      } catch {
        // lanjut kandidat berikutnya
      }
    }
  }

  const muxer = new Muxer({
    target: new ArrayBufferTarget(),
    video: { codec: 'avc', width: w, height: h, frameRate: fps },
    ...(audioConfig ? { audio: { codec: muxerAudioCodec, numberOfChannels: 1, sampleRate: audioBuffer.sampleRate } } : {}),
    fastStart: 'in-memory'
  });

  let encodeError = null;
  const videoEncoder = new window.VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (err) => {
      encodeError = err;
    }
  });
  videoEncoder.configure(videoConfig);

  let audioEncoder = null;
  if (audioConfig) {
    audioEncoder = new window.AudioEncoder({
      output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
      error: (err) => {
        encodeError = err;
      }
    });
    audioEncoder.configure(audioConfig);

    if (onProgress) onProgress(0.24, `Menyandikan audio ${muxerAudioCodec.toUpperCase()} ke MP4...`);
    const chData = audioBuffer.getChannelData(0);
    const sr = audioBuffer.sampleRate;
    const chunkLen = muxerAudioCodec === 'opus' ? 960 : 4096;
    for (let offset = 0; offset < chData.length; offset += chunkLen) {
      if (signal?.aborted) throw new Error('Ekspor dibatalkan oleh pengguna.');
      if (encodeError) throw encodeError;
      const slice = chData.subarray(offset, Math.min(chData.length, offset + chunkLen));
      const audioData = new window.AudioData({
        format: 'f32',
        sampleRate: sr,
        numberOfFrames: slice.length,
        numberOfChannels: 1,
        timestamp: Math.round((offset / sr) * 1_000_000),
        data: slice
      });
      audioEncoder.encode(audioData);
      audioData.close();
      if (audioEncoder.encodeQueueSize >= 16) {
        await new Promise((r) => setTimeout(r, 4));
      }
    }
  }

  const durasiUs = Math.round(1_000_000 / fps);
  for (let frame = 0; frame < totalFrame; frame++) {
    if (signal?.aborted) throw new Error('Ekspor dibatalkan oleh pengguna.');
    if (encodeError) throw encodeError;

    const t = frame / fps;
    const { scene, waktuDalamScene } = cariScenePadaWaktu(scenesTerpilih, t);
    await gambarSceneKeCanvas(scene, proyekRentang, waktuDalamScene, ctx, w, h);
    gambarSubtitleKeCanvas(ctx, segmenSub, t, proyekRentang, w, h);

    const vf = new window.VideoFrame(canvas, {
      timestamp: Math.round(frame * durasiUs),
      duration: durasiUs
    });
    videoEncoder.encode(vf, { keyFrame: frame % (fps * 2) === 0 });
    vf.close();

    while (videoEncoder.encodeQueueSize >= 5) {
      if (signal?.aborted) throw new Error('Ekspor dibatalkan oleh pengguna.');
      if (encodeError) throw encodeError;
      await new Promise((r) => setTimeout(r, 8));
    }

    if (frame % Math.max(1, Math.floor(fps / 4)) === 0 || frame === totalFrame - 1) {
      const persen = 0.25 + ((frame + 1) / totalFrame) * 0.7;
      if (onProgress) {
        onProgress(persen, `Menyandikan frame MP4 ${frame + 1}/${totalFrame}...`);
      }
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  if (onProgress) onProgress(0.97, 'Menyusun kontainer MP4...');
  await videoEncoder.flush();
  if (audioEncoder) await audioEncoder.flush();
  if (encodeError) throw encodeError;
  videoEncoder.close();
  if (audioEncoder) audioEncoder.close();
  muxer.finalize();

  return new Blob([muxer.target.buffer], { type: 'video/mp4' });
}

// Ekspor video offline frame-demi-frame ke Canvas + audio mixer (MP4 H.264 1080x1920 atau WebM)
export async function eksporVideoProyek(proyek, opsi = {}, onProgress, signal) {
  const mulaiWaktu = performance.now();
  const preset = PRESET_EKSPOR.find((p) => p.id === (opsi.presetId || proyek?.ekspor?.preset)) || PRESET_EKSPOR[0];
  const w = Number(opsi.w || preset.w);
  const h = Number(opsi.h || preset.h);
  const fps = Math.max(15, Math.min(60, Number(opsi.fps || preset.fps)));
  const bitrate = Number(opsi.bitrate || preset.bitrate);
  const formatDiminta = opsi.format || proyek?.ekspor?.format || 'mp4';

  const scenesTerpilih =
    opsi.sceneId && opsi.sceneId !== 'semua'
      ? (proyek.scenes || []).filter((s) => s.id === opsi.sceneId)
      : proyek.scenes || [];
  if (scenesTerpilih.length === 0) throw new Error('Tidak ada scene untuk diekspor.');

  const proyekRentang = { ...proyek, scenes: scenesTerpilih };
  const totalDur = hitungTotalDurasiProyek(proyekRentang);
  const totalFrame = Math.max(1, Math.round(totalDur * fps));

  if (onProgress) onProgress(0.05, 'Menyiapkan aset dan audio...');
  const sampleRateTarget = formatDiminta === 'mp4' ? 48000 : 44100;
  const audioBuffer = await renderAudioProyekOffline(
    proyekRentang,
    (p, msg) => {
      if (onProgress) onProgress(0.05 + p * 0.2, msg);
    },
    sampleRateTarget
  );

  if (signal?.aborted) throw new Error('Ekspor dibatalkan oleh pengguna.');

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const segmenSub = kumpulkanSemuaSegmenProyek(proyekRentang);

  try {
    // Jalur 1: MP4 (H.264 + AAC) via WebCodecs + mp4-muxer
    if (formatDiminta === 'mp4') {
      const videoConfig = await cariCodecH264(w, h, fps, bitrate);
      if (videoConfig) {
        const blob = await eksporMp4WebCodecs({
          proyekRentang,
          scenesTerpilih,
          audioBuffer,
          segmenSub,
          canvas,
          ctx,
          w,
          h,
          fps,
          bitrate,
          totalDur,
          totalFrame,
          videoConfig,
          onProgress,
          signal
        });
        const waktuProsesDetik = Number(((performance.now() - mulaiWaktu) / 1000).toFixed(2));
        tulisPengaturan('diag-ekspor-terakhir', {
          waktuProsesDetik,
          resolusi: `${w}x${h}`,
          format: 'mp4',
          durasiVideo: totalDur,
          ukuranByte: blob.size,
          diperbarui: new Date().toISOString()
        });
        const namaFile = `${bersihkanNamaFile(proyek.judul)}_${w}x${h}_${fps}fps.mp4`;
        return { blob, namaFile, format: 'mp4', fallbackWebm: false, durasi: totalDur, ukuran: blob.size, waktuProsesDetik };
      }
    }

    // Jalur 2/3: MediaRecorder (MP4 bila didukung browser, atau fallback WebM)
    const cek = await deteksiKemampuanEkspor();
    const pakaiMp4Media = formatDiminta === 'mp4' && cek.dukungMp4Media;
    const mimePakai = pakaiMp4Media ? cek.mimeMp4 : cek.mimeWebm;
    const ekstensi = pakaiMp4Media ? 'mp4' : 'webm';
    if (!pakaiMp4Media && !cek.dukungWebm && typeof MediaRecorder === 'undefined') {
      throw new Error('Browser tidak mendukung perekaman kanvas MediaRecorder.');
    }

    const AC = window.AudioContext || window.webkitAudioContext;
    const ac = new AC();
    const dest = ac.createMediaStreamDestination();
    const srcAudio = ac.createBufferSource();
    srcAudio.buffer = audioBuffer;
    srcAudio.connect(dest);

    const canvasStream = canvas.captureStream(fps);
    const tracksGabungan = [...canvasStream.getVideoTracks(), ...dest.stream.getAudioTracks()];
    const streamGabungan = new MediaStream(tracksGabungan);

    const chunks = [];
    const recorder = new MediaRecorder(streamGabungan, {
      mimeType: mimePakai,
      videoBitsPerSecond: bitrate
    });
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    const selesaiPromise = new Promise((resolve, reject) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: mimePakai }));
      recorder.onerror = () => reject(new Error('Gagal menyandikan video.'));
    });

    recorder.start(250);
    srcAudio.start(0);

    const durPerFrameMs = 1000 / fps;
    let frame = 0;

    try {
      while (frame < totalFrame) {
        if (signal?.aborted) {
          recorder.stop();
          srcAudio.stop();
          throw new Error('Ekspor dibatalkan oleh pengguna.');
        }

        const t = frame / fps;
        const { scene, waktuDalamScene } = cariScenePadaWaktu(scenesTerpilih, t);
        await gambarSceneKeCanvas(scene, proyekRentang, waktuDalamScene, ctx, w, h);
        gambarSubtitleKeCanvas(ctx, segmenSub, t, proyekRentang, w, h);

        frame++;
        if (frame % Math.max(1, Math.floor(fps / 4)) === 0 || frame === totalFrame) {
          const persen = 0.25 + (frame / totalFrame) * 0.72;
          const sisa = Math.max(0, Math.round(((totalFrame - frame) * durPerFrameMs) / 1000));
          if (onProgress) {
            onProgress(persen, `Merender frame ${frame}/${totalFrame} • sisa ~${sisa} dtk`);
          }
        }

        const targetElapsed = frame * durPerFrameMs;
        const elapsed = performance.now() - mulaiWaktu;
        const tunggu = Math.max(0, targetElapsed - elapsed);
        await new Promise((r) => setTimeout(r, Math.min(45, tunggu)));
      }

      if (onProgress) onProgress(0.98, 'Menggabungkan video dan audio...');
      try { srcAudio.stop(); } catch {}
      recorder.stop();
      const blob = await selesaiPromise;

      const waktuProsesDetik = Number(((performance.now() - mulaiWaktu) / 1000).toFixed(2));
      tulisPengaturan('diag-ekspor-terakhir', {
        waktuProsesDetik,
        resolusi: `${w}x${h}`,
        format: ekstensi,
        durasiVideo: totalDur,
        ukuranByte: blob.size,
        diperbarui: new Date().toISOString()
      });

      const namaFile = `${bersihkanNamaFile(proyek.judul)}_${w}x${h}_${fps}fps.${ekstensi}`;
      return {
        blob,
        namaFile,
        format: ekstensi,
        fallbackWebm: formatDiminta === 'mp4' && ekstensi === 'webm',
        durasi: totalDur,
        ukuran: blob.size,
        waktuProsesDetik
      };
    } finally {
      canvasStream.getTracks().forEach((tr) => tr.stop());
      dest.stream.getTracks().forEach((tr) => tr.stop());
      await ac.close().catch(() => {});
    }
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

// Ekspor Naskah (.txt / .md / .json)
export function buatTeksNaskah(proyek, format = 'txt') {
  if (format === 'json') {
    return JSON.stringify({ judul: proyek.judul, pengaturan: proyek.pengaturan, scenes: proyek.scenes }, null, 2);
  }
  const pemisah = format === 'md' ? '##' : '===';
  const baris = [
    format === 'md' ? `# ${proyek.judul}` : `JUDUL: ${proyek.judul}`,
    `Topik: ${proyek.ide?.topik || '-'}`,
    `Hook: ${proyek.ide?.hookTerpilih || '-'}`,
    ''
  ];
  for (const [i, s] of (proyek.scenes || []).entries()) {
    baris.push(`${pemisah} Adegan ${i + 1}: ${s.judul} (${s.durasi} dtk)`);
    baris.push(`Narasi: ${s.narasi || '-'}`);
    baris.push(`Visual: ${s.deskripsiVisual || '-'}`);
    if (s.teksLayar) baris.push(`Teks Layar: ${s.teksLayar}`);
    baris.push('');
  }
  return baris.join('\n');
}

// Ekspor Lembar Kontak (Contact Sheet) seluruh scene dalam 1 PNG
export async function buatLembarKontakPng(proyek) {
  const scenes = proyek.scenes || [];
  const kolom = Math.min(4, Math.max(1, scenes.length));
  const baris = Math.ceil(scenes.length / kolom);
  const wSel = 270;
  const hSel = proyek.pengaturan?.rasio === '16:9' ? 152 : proyek.pengaturan?.rasio === '1:1' ? 270 : 480;
  const pad = 20;

  const canvas = document.createElement('canvas');
  canvas.width = kolom * wSel + (kolom + 1) * pad;
  canvas.height = baris * (hSel + 36) + (baris + 1) * pad;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FBF6EC';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const sub = document.createElement('canvas');
  sub.width = wSel;
  sub.height = hSel;
  const sctx = sub.getContext('2d');

  for (let i = 0; i < scenes.length; i++) {
    const k = i % kolom;
    const b = Math.floor(i / kolom);
    const x = pad + k * (wSel + pad);
    const y = pad + b * (hSel + 36 + pad);
    await gambarSceneKeCanvas(scenes[i], proyek, 0.5, sctx, wSel, hSel);
    ctx.drawImage(sub, x, y);
    ctx.strokeStyle = '#2B2622';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, wSel, hSel);
    ctx.fillStyle = '#2B2622';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(`${i + 1}. ${scenes[i].judul || 'Adegan'} (${scenes[i].durasi}s)`, x, y + hSel + 22);
  }

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'));
}

// Ekspor Lembar Karakter (pose + ekspresi) sebagai PNG
export async function buatLembarKarakterPng(tokoh, gaya) {
  const poseList = ['berdiri', 'jalan', 'tunjuk', 'melambai', 'berpikir', 'loncat'];
  const ekspresiList = ['senang', 'kaget', 'berpikir', 'bangga', 'sedih', 'bicara'];
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FBF6EC';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#2B2622';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`Lembar Karakter: ${tokoh.nama} (${tokoh.peran})`, 24, 38);

  for (let i = 0; i < poseList.length; i++) {
    const svg = bungkusSvgTokohMandiri(tokoh, {
      pose: poseList[i],
      ekspresi: ekspresiList[i],
      gaya,
      lebar: 140,
      tinggi: 220
    });
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    try {
      const img = new Image();
      await new Promise((res, rej) => {
        img.onload = res;
        img.onerror = rej;
        img.src = url;
      });
      const x = 24 + i * 155;
      ctx.drawImage(img, x, 70, 140, 220);
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(`${poseList[i]} / ${ekspresiList[i]}`, x + 10, 320);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
}

export async function eksporPaketZip(proyek) {
  const bersih = sanitasiUntukEkspor(proyek);
  const segs = kumpulkanSemuaSegmenProyek(bersih);
  const berkas = [
    { nama: 'proyek.json', data: JSON.stringify(bersih, null, 2) },
    { nama: 'naskah.txt', data: buatTeksNaskah(bersih, 'txt') },
    { nama: 'naskah.md', data: buatTeksNaskah(bersih, 'md') },
    { nama: 'subtitle.srt', data: eksporKeSrt(segs) },
    { nama: 'subtitle.vtt', data: eksporKeVtt(segs) },
    {
      nama: 'README.txt',
      data: `Paket Proyek Kanvas Cerita: ${bersih.judul}\nDiekspor lokal di browser pada ${new Date().toLocaleString('id-ID')}.\nImpor kembali berkas proyek.json atau file .zip ini melalui halaman Proyek Saya.\n`
    }
  ];

  // Tambahkan audio WAV bila di browser
  if (typeof window !== 'undefined' && (window.OfflineAudioContext || window.webkitOfflineAudioContext)) {
    try {
      const buf = await renderAudioProyekOffline(bersih);
      const wavBlob = audioBufferKeWavBlob(buf);
      berkas.push({ nama: 'audio/campuran.wav', data: new Uint8Array(await wavBlob.arrayBuffer()) });
    } catch {
      // Lewati jika lingkungan headless tanpa audio
    }
  }

  const uint8 = buatZipUint8(berkas);
  return new Blob([uint8], { type: 'application/zip' });
}

export async function imporPaketZip(arrayBuffer) {
  const peta = bacaZipUint8(arrayBuffer);
  const jsonBytes = peta.get('proyek.json');
  if (!jsonBytes) {
    throw new Error('Berkas ZIP tidak berisi proyek.json yang sah.');
  }
  const teks = new TextDecoder().decode(jsonBytes);
  return imporProyekJson(teks);
}

export function pemeriksaSiapEkspor(proyek) {
  const scenes = proyek?.scenes || [];
  const totalDur = hitungTotalDurasiProyek(proyek);
  const targetDur = Number(proyek?.pengaturan?.durasi || 30);
  const mixer = proyek?.audio?.mixer || {};
  const temuan = [];

  const ambilTeksScene = (s) => {
    const nar = (s?.narasi || '').trim();
    if (nar) return nar;
    return (s?.penempatan || [])
      .map((p) => (p?.teksDialog || '').trim())
      .filter(Boolean)
      .join(' ');
  };

  const tanpaNarasi = scenes.filter((s) => !ambilTeksScene(s) && s.audio?.sumber !== 'senyap');
  temuan.push({
    id: 'narasi',
    label: 'Semua scene punya narasi atau ditandai senyap',
    lolos: tanpaNarasi.length === 0,
    pesan: tanpaNarasi.length ? `${tanpaNarasi.length} scene belum memiliki narasi.` : 'Lengkap.',
    langkah: 2
  });

  const selisihDur = Math.abs(totalDur - targetDur);
  temuan.push({
    id: 'durasi',
    label: `Total durasi (${totalDur} dtk) mendekati target (${targetDur} dtk)`,
    lolos: selisihDur <= Math.max(8, targetDur * 0.35),
    pesan: `Durasi saat ini ${totalDur} detik.`,
    langkah: 2
  });

  const posisiSub = proyek?.subtitle?.posisi || 'bawah';
  temuan.push({
    id: 'zona-aman',
    label: 'Subtitle berada di dalam zona aman platform',
    lolos: posisiSub !== 'ujung',
    pesan: `Posisi subtitle: ${posisiSub}.`,
    langkah: 4
  });

  const musikTerlaluKeras = Number(proyek?.audio?.musik?.volume ?? 0.35) > 0.75 && !proyek?.audio?.musik?.ducking?.aktif;
  temuan.push({
    id: 'audio-balance',
    label: 'Musik latar tidak menutupi narasi & volume aman',
    lolos: !musikTerlaluKeras && Number(mixer.master ?? 0.95) <= 1,
    pesan: musikTerlaluKeras ? 'Volume musik tinggi tanpa auto-ducking.' : 'Seimbang.',
    langkah: 4
  });

  const adaHook = Boolean((proyek?.ide?.hookTerpilih || '').trim() || ambilTeksScene(scenes[0]));
  temuan.push({
    id: 'hook',
    label: 'Ada hook di 3 detik pertama',
    lolos: adaHook,
    pesan: adaHook ? 'Hook pembuka siap.' : 'Tambahkan hook pada Langkah 1.',
    langkah: 1
  });

  const teksAkhir = ambilTeksScene(scenes[scenes.length - 1]).toLowerCase();
  const adaCta = /simpan|bagikan|komentar|ikuti|coba|klik|tulis|cek/.test(teksAkhir);
  temuan.push({
    id: 'cta',
    label: 'Ada ajakan bertindak di akhir video',
    lolos: adaCta,
    pesan: adaCta ? 'Ajakan bertindak terdeteksi di adegan terakhir.' : 'Tambahkan ajakan simpan/komentar di adegan terakhir.',
    langkah: 2
  });

  return temuan;
}

export function ambilDiagnostikEkspor() {
  return bacaPengaturan('diag-ekspor-terakhir', null);
}
