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
import {
  presetKualitas,
  batasiFps,
  normalisasiKualitasVideo,
  hitungDimensiPiksel,
  hitungBitrateVideo,
  formatWaktuPerkiraan
} from '../preset-kualitas.js';

export const PRESET_EKSPOR = [
  { id: 'shorts-1080', nama: 'Shorts / Reels / TikTok (1080x1920, 60 fps)', w: 1080, h: 1920, rasio: '9:16', resolusi: 1080, fps: 60, bitrate: 8000000 },
  { id: 'persegi-1080', nama: 'Persegi Feed (1080x1080, 30 fps)', w: 1080, h: 1080, rasio: '1:1', resolusi: 1080, fps: 30, bitrate: 4500000 },
  { id: 'lanskap-1080', nama: 'Lanskap YouTube (1920x1080, 30 fps)', w: 1920, h: 1080, rasio: '16:9', resolusi: 1080, fps: 30, bitrate: 6000000 },
  { id: 'hemat-720', nama: 'Hemat Ukuran (720x1280, 24 fps)', w: 720, h: 1280, rasio: '9:16', resolusi: 720, fps: 24, bitrate: 2000000 },
  { id: 'draf-480', nama: 'Draf Cepat (480x854, 24 fps)', w: 480, h: 854, rasio: '9:16', resolusi: 480, fps: 24, bitrate: 1200000 }
];

export function bersihkanNamaFile(nama) {
  return (
    String(nama || 'proyek-kanvas-cerita')
      .toLowerCase()
      .replace(/[^a-z0-9\-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'kanvas-cerita'
  );
}

async function cariCodecH264(w, h, fps, bitrate, videoEncoderApi = null) {
  const VE = videoEncoderApi || (typeof window !== 'undefined' ? window.VideoEncoder : undefined);
  if (!VE) return null;
  // Sertakan profil Level 5.1/5.2 agar 1080p60, 1440p, dan 2160p 4K bisa diuji dengan benar
  const kandidat = [
    'avc1.640034',
    'avc1.640033',
    'avc1.4d0033',
    'avc1.640032',
    'avc1.64002a',
    'avc1.4d002a',
    'avc1.420028',
    'avc1.42001f'
  ];
  for (const codec of kandidat) {
    try {
      const cfg = { codec, width: w, height: h, bitrate, framerate: batasiFps(fps) };
      const res = await VE.isConfigSupported(cfg);
      if (res?.supported) return { cfg, muxerCodec: 'avc' };
    } catch {
      // lanjut kandidat berikutnya
    }
  }
  return null;
}

async function cariCodecVp9(w, h, fps, bitrate, videoEncoderApi = null) {
  const VE = videoEncoderApi || (typeof window !== 'undefined' ? window.VideoEncoder : undefined);
  if (!VE) return null;
  for (const codec of ['vp09.00.51.08', 'vp09.00.41.08', 'vp09.00.31.08']) {
    try {
      const cfg = { codec, width: w, height: h, bitrate, framerate: batasiFps(fps) };
      const res = await VE.isConfigSupported(cfg);
      if (res?.supported) return { cfg, muxerCodec: 'vp9' };
    } catch {
      // lanjut kandidat berikutnya
    }
  }
  return null;
}

function susunKandidatFallback(kualitasAsli) {
  const daftarRes = [...presetKualitas.resolusi.map((r) => r.id)].sort((a, b) => b - a);
  const daftarFps = [...presetKualitas.fps.map((f) => f.nilai)].filter((v) => v <= 60).sort((a, b) => b - a);
  const hasil = [];
  const sudah = new Set();

  const tambah = (res, fps) => {
    const fpsSah = batasiFps(fps);
    const kunci = `${res}_${fpsSah}`;
    if (sudah.has(kunci)) return;
    sudah.add(kunci);
    const { w, h } = hitungDimensiPiksel(res, kualitasAsli.rasio);
    const bitrate = hitungBitrateVideo(res, fpsSah);
    hasil.push({
      ...normalisasiKualitasVideo({ rasio: kualitasAsli.rasio, resolusi: res, fps: fpsSah }),
      w,
      h,
      bitrate
    });
  };

  // 1. Pilihan asli
  tambah(kualitasAsli.resolusi, kualitasAsli.fps);
  // 2. Resolusi sama dengan fps lebih rendah
  for (const f of daftarFps) {
    if (f < kualitasAsli.fps) tambah(kualitasAsli.resolusi, f);
  }
  // 3. Resolusi lebih rendah bertahap
  for (const r of daftarRes) {
    if (r < kualitasAsli.resolusi) {
      tambah(r, Math.min(kualitasAsli.fps, 30));
      for (const f of daftarFps) {
        if (f <= kualitasAsli.fps) tambah(r, f);
      }
    }
  }
  return hasil;
}

// Cek dukungan format & codec browser sebelum ekspor; otomatis turunkan ke preset terdekat yang didukung bila perlu
export async function cekDukunganDanSesuaikanPreset(kualitasDiminta = {}, formatDiminta = 'mp4', env = null) {
  const win = env?.window ?? (typeof window !== 'undefined' ? window : null);
  const VE = env?.VideoEncoder ?? win?.VideoEncoder;
  const VF = env?.VideoFrame ?? win?.VideoFrame;
  const MR = env?.MediaRecorder ?? win?.MediaRecorder;
  const nav = env?.navigator ?? (typeof navigator !== 'undefined' ? navigator : null);

  const kualitasAsli = normalisasiKualitasVideo(kualitasDiminta);
  const webCodecsTersedia = Boolean(VE && VF);
  const kandidat = susunKandidatFallback(kualitasAsli);

  // 1. Prioritaskan WebCodecs (stabil frame-demi-frame, tidak tergantung kecepatan layar)
  if (formatDiminta === 'mp4' && webCodecsTersedia) {
    for (let i = 0; i < kandidat.length; i++) {
      const k = kandidat[i];
      const h264 = await cariCodecH264(k.w, k.h, k.fps, k.bitrate, VE);
      const vp9 = h264 ? null : await cariCodecVp9(k.w, k.h, k.fps, k.bitrate, VE);
      const terpilih = h264 || vp9;
      if (terpilih) {
        const diturunkan = i > 0;
        return {
          didukung: true,
          metode: 'webcodecs-mp4',
          formatAkhir: 'mp4',
          fallbackWebm: false,
          diturunkan,
          kualitasAsli,
          kualitasDipakai: k,
          w: k.w,
          h: k.h,
          fps: k.fps,
          bitrate: k.bitrate,
          videoConfig: terpilih.cfg,
          muxerVideoCodec: terpilih.muxerCodec,
          alasanPenurunan: diturunkan
            ? `Browser atau perangkat tidak mendukung ${kualitasAsli.resolusi}p ${kualitasAsli.fps}fps (${kualitasAsli.w}x${kualitasAsli.h}). Otomatis diturunkan ke ${k.resolusi}p ${k.fps}fps (${k.w}x${k.h}) agar ekspor tetap berjalan.`
            : ''
        };
      }
    }
  }

  // 2. Fallback ke MediaRecorder dari kanvas (WebM atau MP4 MediaRecorder)
  let mimeMp4 = '';
  let mimeWebm = '';
  if (MR && typeof MR.isTypeSupported === 'function') {
    for (const mime of ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4']) {
      if (MR.isTypeSupported(mime)) {
        mimeMp4 = mime;
        break;
      }
    }
    for (const mime of ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']) {
      if (MR.isTypeSupported(mime)) {
        mimeWebm = mime;
        break;
      }
    }
  } else if (MR) {
    mimeWebm = 'video/webm';
  }

  const pakaiMp4Media = formatDiminta === 'mp4' && Boolean(mimeMp4);
  const mimeDipakai = pakaiMp4Media ? mimeMp4 : mimeWebm;
  if (!mimeDipakai) {
    return {
      didukung: false,
      metode: 'tidak-didukung',
      formatAkhir: formatDiminta,
      fallbackWebm: false,
      diturunkan: false,
      kualitasAsli,
      kualitasDipakai: kualitasAsli,
      w: kualitasAsli.w,
      h: kualitasAsli.h,
      fps: kualitasAsli.fps,
      bitrate: kualitasAsli.bitrate,
      videoConfig: null,
      muxerVideoCodec: null,
      alasanPenurunan: 'Browser ini tidak mendukung penyandi video WebCodecs maupun MediaRecorder.'
    };
  }

  // Pada perekam kanvas cadangan (tanpa WebCodecs), batasi resolusi/fps yang terlalu berat agar browser tidak macet
  const memoriGb = Number(nav?.deviceMemory || 4);
  const maksResFallback = memoriGb <= 2 ? 720 : 1080;
  const maksFpsFallback = 30;
  let kDipakai = kualitasAsli;
  if (kualitasAsli.resolusi > maksResFallback || kualitasAsli.fps > maksFpsFallback) {
    const kandidatAman = kandidat.find((c) => c.resolusi <= maksResFallback && c.fps <= maksFpsFallback);
    if (kandidatAman) kDipakai = kandidatAman;
  }

  const formatAkhir = pakaiMp4Media ? 'mp4' : 'webm';
  const fallbackWebm = formatDiminta === 'mp4' && formatAkhir === 'webm';
  const diturunkan =
    kDipakai.resolusi !== kualitasAsli.resolusi || kDipakai.fps !== kualitasAsli.fps;

  const bagianPesan = [];
  if (diturunkan) {
    bagianPesan.push(
      `Preset ${kualitasAsli.resolusi}p ${kualitasAsli.fps}fps diturunkan ke ${kDipakai.resolusi}p ${kDipakai.fps}fps (${kDipakai.w}x${kDipakai.h}) karena mode perekam kanvas cadangan tidak mendukung beban penuh.`
    );
  }
  if (fallbackWebm) {
    bagianPesan.push('Codec MP4/H.264 tidak tersedia di browser ini, format otomatis dialihkan ke WebM.');
  }

  return {
    didukung: true,
    metode: pakaiMp4Media ? 'mediarecorder-mp4' : 'mediarecorder-webm',
    formatAkhir,
    mimeDipakai,
    fallbackWebm,
    diturunkan,
    kualitasAsli,
    kualitasDipakai: kDipakai,
    w: kDipakai.w,
    h: kDipakai.h,
    fps: kDipakai.fps,
    bitrate: kDipakai.bitrate,
    videoConfig: null,
    muxerVideoCodec: null,
    alasanPenurunan: bagianPesan.join(' ')
  };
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
      ? `Browser mendukung ekspor MP4 WebCodecs hingga 60 fps (H.264 + ${dukungAac ? 'AAC' : dukungOpus ? 'Opus' : 'Audio'}) langsung secara offline.`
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
  totalFrame,
  videoConfig,
  muxerVideoCodec = 'avc',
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
    video: { codec: muxerVideoCodec, width: w, height: h, frameRate: fps },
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

    if (onProgress) onProgress(0.24, `Menyandikan audio ${muxerAudioCodec.toUpperCase()} ke MP4...`, { tahap: 'audio' });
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

  const mulaiEncodeMs = performance.now();
  const intervalLapor = Math.max(1, Math.min(8, Math.floor(fps / 4)));

  for (let frame = 0; frame < totalFrame; frame++) {
    if (signal?.aborted) throw new Error('Ekspor dibatalkan oleh pengguna.');
    if (encodeError) throw encodeError;

    const t = frame / fps;
    const { scene, waktuDalamScene } = cariScenePadaWaktu(scenesTerpilih, t);
    await gambarSceneKeCanvas(scene, proyekRentang, waktuDalamScene, ctx, w, h);
    gambarSubtitleKeCanvas(ctx, segmenSub, t, proyekRentang, w, h);

    // Hitung timestamp mikrodetik tanpa akumulasi pembulatan agar durasi video tepat pada fps berapa pun
    const tsUs = Math.round((frame * 1_000_000) / fps);
    const nextTsUs = Math.round(((frame + 1) * 1_000_000) / fps);
    const vf = new window.VideoFrame(canvas, {
      timestamp: tsUs,
      duration: Math.max(1, nextTsUs - tsUs)
    });
    videoEncoder.encode(vf, { keyFrame: frame % (fps * 2) === 0 });
    vf.close();

    while (videoEncoder.encodeQueueSize >= 5) {
      if (signal?.aborted) throw new Error('Ekspor dibatalkan oleh pengguna.');
      if (encodeError) throw encodeError;
      await new Promise((r) => setTimeout(r, 8));
    }

    if (frame % intervalLapor === 0 || frame === totalFrame - 1) {
      const selesaiFrame = frame + 1;
      const persen = 0.25 + (selesaiFrame / totalFrame) * 0.7;
      const elapsedDetik = Math.max(0.05, (performance.now() - mulaiEncodeMs) / 1000);
      const sisaDetik = Math.max(0, Math.round(((totalFrame - selesaiFrame) / selesaiFrame) * elapsedDetik));
      if (onProgress) {
        onProgress(
          persen,
          `Frame ${selesaiFrame}/${totalFrame} • sisa ${formatWaktuPerkiraan(sisaDetik)}`,
          { frame: selesaiFrame, totalFrame, sisaDetik, tahap: 'render', metode: 'WebCodecs' }
        );
      }
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  if (onProgress) onProgress(0.97, 'Menyusun kontainer MP4...', { frame: totalFrame, totalFrame, sisaDetik: 0, tahap: 'finalisasi' });
  await videoEncoder.flush();
  if (audioEncoder) await audioEncoder.flush();
  if (encodeError) throw encodeError;
  videoEncoder.close();
  if (audioEncoder) audioEncoder.close();
  muxer.finalize();

  return new Blob([muxer.target.buffer], { type: 'video/mp4' });
}

function selesaikanKualitasDiminta(proyek, opsi = {}) {
  const eks = proyek?.ekspor || {};
  const presetEksplisit =
    opsi.presetId && (!eks.resolusiPendek || opsi.presetId !== eks.preset)
      ? PRESET_EKSPOR.find((p) => p.id === opsi.presetId)
      : null;

  if (opsi.kualitas) {
    return normalisasiKualitasVideo(opsi.kualitas);
  }
  if (presetEksplisit && !opsi.resolusi && !opsi.fps && !opsi.rasio) {
    return normalisasiKualitasVideo({
      rasio: presetEksplisit.rasio,
      resolusi: presetEksplisit.resolusi,
      fps: presetEksplisit.fps
    });
  }

  const presetFallback = PRESET_EKSPOR.find((p) => p.id === (opsi.presetId || eks.preset)) || PRESET_EKSPOR[0];
  let resolusiDariTeks = eks.resolusiPendek;
  if (!resolusiDariTeks && typeof eks.resolusi === 'string' && eks.resolusi.includes('x')) {
    const [rw, rh] = eks.resolusi.split('x').map(Number);
    if (rw > 0 && rh > 0) resolusiDariTeks = Math.min(rw, rh);
  }

  return normalisasiKualitasVideo({
    rasio: opsi.rasio || eks.rasio || proyek?.pengaturan?.rasio || presetFallback.rasio,
    resolusi: opsi.resolusi || resolusiDariTeks || presetFallback.resolusi,
    fps: batasiFps(opsi.fps || eks.fps || presetFallback.fps)
  });
}

// Ekspor video offline frame-demi-frame ke Canvas + audio mixer (prioritas WebCodecs MP4, cadangan MediaRecorder)
export async function eksporVideoProyek(proyek, opsi = {}, onProgress, signal) {
  const mulaiWaktu = performance.now();
  const formatDiminta = opsi.format || proyek?.ekspor?.format || 'mp4';
  const kualitasDiminta = selesaikanKualitasDiminta(proyek, opsi);

  if (onProgress) onProgress(0.02, 'Memeriksa dukungan codec browser...', { tahap: 'cek-codec' });
  const penyesuaian = await cekDukunganDanSesuaikanPreset(kualitasDiminta, formatDiminta);
  if (!penyesuaian.didukung) {
    throw new Error(penyesuaian.alasanPenurunan || 'Browser tidak mendukung ekspor video.');
  }

  const w = Number(opsi.w || penyesuaian.w);
  const h = Number(opsi.h || penyesuaian.h);
  const fps = batasiFps(opsi.fps || penyesuaian.fps);
  const bitrate = Number(opsi.bitrate || penyesuaian.bitrate);

  if ((penyesuaian.diturunkan || penyesuaian.fallbackWebm) && onProgress) {
    onProgress(0.04, penyesuaian.alasanPenurunan, {
      tahap: 'penyesuaian',
      diturunkan: penyesuaian.diturunkan,
      fallbackWebm: penyesuaian.fallbackWebm,
      alasanPenurunan: penyesuaian.alasanPenurunan,
      kualitasDipakai: penyesuaian.kualitasDipakai
    });
  }

  const scenesTerpilih =
    opsi.sceneId && opsi.sceneId !== 'semua'
      ? (proyek.scenes || []).filter((s) => s.id === opsi.sceneId)
      : proyek.scenes || [];
  if (scenesTerpilih.length === 0) throw new Error('Tidak ada scene untuk diekspor.');

  const proyekRentang = { ...proyek, scenes: scenesTerpilih };
  const totalDur = hitungTotalDurasiProyek(proyekRentang);
  const totalFrame = Math.max(1, Math.round(totalDur * fps));

  if (onProgress) onProgress(0.06, 'Menyiapkan aset dan audio 48 kHz...', { tahap: 'audio', totalFrame });
  const sampleRateTarget = 48000;
  const audioBuffer = await renderAudioProyekOffline(
    proyekRentang,
    (p, msg) => {
      if (onProgress) onProgress(0.06 + p * 0.18, msg, { tahap: 'audio', totalFrame });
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
    // Jalur 1 (Prioritas): WebCodecs + mp4-muxer (stabil frame demi frame, tidak tergantung kecepatan layar)
    if (penyesuaian.metode === 'webcodecs-mp4' && penyesuaian.videoConfig) {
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
        totalFrame,
        videoConfig: penyesuaian.videoConfig,
        muxerVideoCodec: penyesuaian.muxerVideoCodec || 'avc',
        onProgress,
        signal
      });
      const waktuProsesDetik = Number(((performance.now() - mulaiWaktu) / 1000).toFixed(2));
      tulisPengaturan('diag-ekspor-terakhir', {
        waktuProsesDetik,
        resolusi: `${w}x${h}`,
        fps,
        format: 'mp4',
        durasiVideo: totalDur,
        ukuranByte: blob.size,
        diperbarui: new Date().toISOString()
      });
      const namaFile = `${bersihkanNamaFile(proyek.judul)}_${w}x${h}_${fps}fps.mp4`;
      return {
        blob,
        namaFile,
        format: 'mp4',
        fallbackWebm: false,
        diturunkan: penyesuaian.diturunkan,
        alasanPenurunan: penyesuaian.alasanPenurunan,
        kualitasDipakai: penyesuaian.kualitasDipakai,
        resolusiDipakai: `${w}x${h}`,
        fpsDipakai: fps,
        metode: 'WebCodecs',
        durasi: totalDur,
        ukuran: blob.size,
        waktuProsesDetik
      };
    }

    // Jalur 2 (Cadangan): MediaRecorder dari kanvas dengan requestFrame manual agar stabil
    const mimePakai = penyesuaian.mimeDipakai || 'video/webm';
    const ekstensi = penyesuaian.formatAkhir || 'webm';

    const AC = window.AudioContext || window.webkitAudioContext;
    const ac = new AC();
    const dest = ac.createMediaStreamDestination();
    const srcAudio = ac.createBufferSource();
    srcAudio.buffer = audioBuffer;
    srcAudio.connect(dest);

    const canvasStream = canvas.captureStream(0);
    const videoTrack = canvasStream.getVideoTracks()[0];
    const punyaRequestFrame = typeof videoTrack?.requestFrame === 'function';
    const streamPakai = punyaRequestFrame ? canvasStream : canvas.captureStream(fps);
    const tracksGabungan = [...streamPakai.getVideoTracks(), ...dest.stream.getAudioTracks()];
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

    const mulaiRekamMs = performance.now();
    recorder.start(250);
    srcAudio.start(0);

    const durPerFrameMs = 1000 / fps;
    const intervalLapor = Math.max(1, Math.min(8, Math.floor(fps / 4)));
    let frame = 0;

    try {
      while (frame < totalFrame) {
        if (signal?.aborted) {
          try { recorder.stop(); } catch {}
          try { srcAudio.stop(); } catch {}
          throw new Error('Ekspor dibatalkan oleh pengguna.');
        }

        const t = frame / fps;
        const { scene, waktuDalamScene } = cariScenePadaWaktu(scenesTerpilih, t);
        await gambarSceneKeCanvas(scene, proyekRentang, waktuDalamScene, ctx, w, h);
        gambarSubtitleKeCanvas(ctx, segmenSub, t, proyekRentang, w, h);
        if (punyaRequestFrame) {
          try { videoTrack.requestFrame(); } catch {}
        }

        frame++;
        if (frame % intervalLapor === 0 || frame === totalFrame) {
          const persen = 0.25 + (frame / totalFrame) * 0.72;
          const elapsedDetik = Math.max(0.05, (performance.now() - mulaiRekamMs) / 1000);
          const sisaRender = ((totalFrame - frame) / frame) * elapsedDetik;
          const sisaWaktuVideo = Math.max(0, totalDur - frame / fps);
          const sisaDetik = Math.max(0, Math.round(Math.max(sisaRender, sisaWaktuVideo)));
          if (onProgress) {
            onProgress(
              persen,
              `Frame ${frame}/${totalFrame} • sisa ${formatWaktuPerkiraan(sisaDetik)}`,
              { frame, totalFrame, sisaDetik, tahap: 'render', metode: 'MediaRecorder' }
            );
          }
        }

        const targetElapsed = frame * durPerFrameMs;
        const elapsed = performance.now() - mulaiRekamMs;
        const tunggu = Math.max(0, targetElapsed - elapsed);
        if (tunggu > 0) {
          await new Promise((r) => setTimeout(r, tunggu));
        } else if (frame % 3 === 0) {
          await new Promise((r) => setTimeout(r, 0));
        }
      }

      if (onProgress) onProgress(0.98, 'Menggabungkan video dan audio...', { frame: totalFrame, totalFrame, sisaDetik: 0, tahap: 'finalisasi' });
      try { srcAudio.stop(); } catch {}
      recorder.stop();
      const blob = await selesaiPromise;

      const waktuProsesDetik = Number(((performance.now() - mulaiWaktu) / 1000).toFixed(2));
      tulisPengaturan('diag-ekspor-terakhir', {
        waktuProsesDetik,
        resolusi: `${w}x${h}`,
        fps,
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
        fallbackWebm: penyesuaian.fallbackWebm,
        diturunkan: penyesuaian.diturunkan,
        alasanPenurunan: penyesuaian.alasanPenurunan,
        kualitasDipakai: penyesuaian.kualitasDipakai,
        resolusiDipakai: `${w}x${h}`,
        fpsDipakai: fps,
        metode: 'MediaRecorder',
        durasi: totalDur,
        ukuran: blob.size,
        waktuProsesDetik
      };
    } finally {
      canvasStream.getTracks().forEach((tr) => tr.stop());
      streamPakai.getTracks().forEach((tr) => tr.stop());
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
