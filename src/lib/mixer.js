// Pencampur Audio Web Audio: Narasi, Musik, Efek, Master + Auto-Ducking + Render Offline WAV
import { buatBufferMusik, buatBufferEfek } from './musik/sintesis.js';
import { buatAudioNarasiSintetis } from './suara/tts.js';
import { ambilSatu } from './storage.js';

let ctxAktif = null;

export function pastikanAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!ctxAktif) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctxAktif = new AC();
  }
  if (ctxAktif && ctxAktif.state === 'suspended') {
    ctxAktif.resume().catch(() => {});
  }
  return ctxAktif;
}

export function hitungTotalDurasiProyek(proyek) {
  const scenes = proyek?.scenes || [];
  return Math.max(1, scenes.reduce((acc, s) => acc + Math.max(1, Number(s.durasi || 5)), 0));
}

// Render seluruh audio proyek (narasi + musik ber-ducking + efek) ke satu AudioBuffer offline
export async function renderAudioProyekOffline(proyek, onProgress, targetSampleRate = 44100) {
  const totalDur = hitungTotalDurasiProyek(proyek);
  const sr = Number(targetSampleRate) || 44100;
  const OfflineAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OfflineAC) throw new Error('Browser tidak mendukung OfflineAudioContext.');

  const ctx = new OfflineAC(1, Math.ceil(totalDur * sr), sr);
  const mixer = proyek?.audio?.mixer || { narasi: 1, musik: 0.4, efek: 0.75, master: 0.95 };

  // Limiter master
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -3;
  comp.ratio.value = 10;
  const gainMaster = ctx.createGain();
  gainMaster.gain.value = Number(mixer.master ?? 0.95);
  comp.connect(gainMaster);
  gainMaster.connect(ctx.destination);

  const busNarasi = ctx.createGain();
  busNarasi.gain.value = Number(mixer.narasi ?? 1);
  busNarasi.connect(comp);

  const busMusik = ctx.createGain();
  busMusik.gain.value = Number(mixer.musik ?? 0.4);
  busMusik.connect(comp);

  const busEfek = ctx.createGain();
  busEfek.gain.value = Number(mixer.efek ?? 0.75);
  busEfek.connect(comp);

  if (onProgress) onProgress(0.15, 'Menyiapkan trek musik latar...');

  // 1. Musik latar + fade in/out + auto-ducking
  const cfgMusik = proyek?.audio?.musik || {};
  const duck = cfgMusik.ducking || { aktif: true, kedalaman: 0.65, serang: 0.15, lepas: 0.45 };
  let bufMusik = null;
  if (cfgMusik.uploadId) {
    const aset = await ambilSatu('aset', cfgMusik.uploadId);
    if (aset?.data) {
      try {
        bufMusik = await ctx.decodeAudioData(aset.data.slice(0));
      } catch {
        bufMusik = null;
      }
    }
  }
  if (!bufMusik && cfgMusik.trackId !== 'senyap') {
    bufMusik = buatBufferMusik(ctx, cfgMusik.trackId || 'ceria-santai-01', totalDur);
  }

  if (bufMusik) {
    const srcMusik = ctx.createBufferSource();
    srcMusik.buffer = bufMusik;
    srcMusik.loop = cfgMusik.ulang !== false;

    const gainEnv = ctx.createGain();
    const volMusik = Number(cfgMusik.volume ?? 0.35);
    const fadeIn = Math.min(totalDur * 0.4, Number(cfgMusik.fadeIn ?? 0.8));
    const fadeOut = Math.min(totalDur * 0.4, Number(cfgMusik.fadeOut ?? 1.2));

    gainEnv.gain.setValueAtTime(0.001, 0);
    gainEnv.gain.linearRampToValueAtTime(volMusik, Math.max(0.05, fadeIn));
    gainEnv.gain.setValueAtTime(volMusik, Math.max(fadeIn, totalDur - fadeOut));
    gainEnv.gain.linearRampToValueAtTime(0.001, totalDur);

    // Auto-ducking saat narasi tiap scene berlangsung
    let posisi = 0;
    for (const s of proyek?.scenes || []) {
      const durS = Math.max(1, Number(s.durasi || 5));
      if (duck.aktif && s.audio?.sumber !== 'senyap' && (s.narasi || '').trim()) {
        const durNar = Math.min(durS, Number(s.audio?.durasiNarasi || durS * 0.85));
        const volTurun = Math.max(0.04, volMusik * (1 - Number(duck.kedalaman ?? 0.65)));
        gainEnv.gain.setValueAtTime(volMusik, Math.max(0.01, posisi));
        gainEnv.gain.linearRampToValueAtTime(volTurun, posisi + Number(duck.serang ?? 0.15));
        gainEnv.gain.setValueAtTime(volTurun, Math.max(posisi + 0.2, posisi + durNar));
        gainEnv.gain.linearRampToValueAtTime(volMusik, Math.min(totalDur - 0.05, posisi + durNar + Number(duck.lepas ?? 0.45)));
      }
      posisi += durS;
    }

    srcMusik.connect(gainEnv);
    gainEnv.connect(busMusik);
    srcMusik.start(0);
    srcMusik.stop(totalDur);
  }

  if (onProgress) onProgress(0.45, 'Menyusun narasi per adegan...');

  // 2. Narasi per scene (rekaman sendiri atau suara sintetis presisi)
  let tMulai = 0;
  const scenes = proyek?.scenes || [];
  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    const durS = Math.max(1, Number(s.durasi || 5));
    if (s.audio?.sumber !== 'senyap' && (s.narasi || '').trim()) {
      let bufNar = null;
      if (s.audio?.rekamanId) {
        const aset = await ambilSatu('aset', s.audio.rekamanId);
        if (aset?.data) {
          try {
            bufNar = await ctx.decodeAudioData(aset.data.slice(0));
          } catch {
            bufNar = null;
          }
        }
      }
      if (!bufNar) {
        const durNar = Math.min(durS, Number(s.audio?.durasiNarasi || durS * 0.8));
        bufNar = buatAudioNarasiSintetis(ctx, durNar, s.audio?.presetId || 'narator-hangat');
      }
      const src = ctx.createBufferSource();
      src.buffer = bufNar;
      src.connect(busNarasi);
      src.start(tMulai);
    }
    tMulai += durS;
  }

  if (onProgress) onProgress(0.7, 'Memasang efek suara...');

  // 3. Efek suara timeline
  for (const ef of proyek?.audio?.efek || []) {
    const bufSfx = buatBufferEfek(ctx, ef.sfxId, { durasi: ef.durasi, pitch: ef.pitch });
    const src = ctx.createBufferSource();
    src.buffer = bufSfx;
    const g = ctx.createGain();
    g.gain.value = Number(ef.volume ?? 0.8);
    src.connect(g);
    g.connect(busEfek);
    src.start(Math.max(0, Number(ef.waktu || 0)));
  }

  if (onProgress) onProgress(0.85, 'Merender gelombang audio akhir...');
  const hasil = await ctx.startRendering();
  if (onProgress) onProgress(1, 'Audio siap!');
  return hasil;
}

export function audioBufferKeWavBlob(audioBuffer) {
  const numChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const length = audioBuffer.length * numChannels * 2 + 44;
  const buffer = new ArrayBuffer(length);
  const view = new DataView(buffer);

  const tulisTeks = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  tulisTeks(0, 'RIFF');
  view.setUint32(4, length - 8, true);
  tulisTeks(8, 'WAVE');
  tulisTeks(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  tulisTeks(36, 'data');
  view.setUint32(40, audioBuffer.length * numChannels * 2, true);

  let offset = 44;
  const chData = Array.from({ length: numChannels }, (_, ch) => audioBuffer.getChannelData(ch));
  for (let i = 0; i < audioBuffer.length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const s = Math.max(-1, Math.min(1, chData[ch][i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
      offset += 2;
    }
  }
  return new Blob([buffer], { type: 'audio/wav' });
}
