// Pencampur Audio Web Audio 48 kHz: Multi-Bus (Narasi, Dialog, Musik, Efek, Suasana),
// Mute/Solo/Pan, Auto-Ducking, Fade/Crossfade, Limiter Master, & Normalisasi -16 LUFS
import { buatBufferMusik, buatBufferEfek, buatBufferSuasanaBerlapis } from './musik/sintesis.js';
import { buatAudioNarasiSintetis, renderAudioSuaraKeBuffer } from './suara/tts.js';
import { ambilSatu } from './storage.js';
import {
  SAMPLE_RATE_UTAMA,
  pastikanAudioContext,
  terapkanFadePotongan,
  buatLoopCrossfadeMusik,
  normalisasiBufferKeLufs,
  buatRantaiLimiterMaster,
  ambilModeHematPerangkat
} from './audio-mesin.js';

export { pastikanAudioContext, SAMPLE_RATE_UTAMA };

export function hitungTotalDurasiProyek(proyek) {
  const scenes = proyek?.scenes || [];
  return Math.max(1, scenes.reduce((acc, s) => acc + Math.max(1, Number(s.durasi || 5)), 0));
}

function buatBusMixer(ctx, tujuan, mixer, namaBus, adaSolo, defaultVol = 0.85) {
  const muteMap = mixer.mute || {};
  const soloMap = mixer.solo || {};
  const panMap = mixer.pan || {};
  const aktif = !muteMap[namaBus] && (!adaSolo || Boolean(soloMap[namaBus]));

  const gain = ctx.createGain();
  gain.gain.value = aktif ? Number(mixer[namaBus] ?? defaultVol) : 0;

  if (typeof ctx.createStereoPanner === 'function') {
    const pan = ctx.createStereoPanner();
    pan.pan.value = Math.max(-1, Math.min(1, Number(panMap[namaBus] ?? 0)));
    gain.connect(pan);
    pan.connect(tujuan);
  } else {
    gain.connect(tujuan);
  }
  return gain;
}

// Render seluruh audio proyek (narasi + dialog + musik ber-ducking + suasana + efek) pada 48 kHz offline
export async function renderAudioProyekOffline(proyek, onProgress, targetSampleRate = SAMPLE_RATE_UTAMA) {
  const totalDur = hitungTotalDurasiProyek(proyek);
  const sr = Number(targetSampleRate) || SAMPLE_RATE_UTAMA;
  const OfflineAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OfflineAC) throw new Error('Browser tidak mendukung OfflineAudioContext.');

  const ctx = new OfflineAC(1, Math.ceil(totalDur * sr), sr);
  const mixer = {
    narasi: 1,
    dialog: 0.95,
    musik: 0.4,
    efek: 0.75,
    suasana: 0.42,
    master: 0.95,
    mute: {},
    solo: {},
    pan: {},
    ...(proyek?.audio?.mixer || {})
  };
  const adaSolo = Object.values(mixer.solo || {}).some(Boolean);
  const modeHemat = ambilModeHematPerangkat();

  // Limiter master di jalur keluaran akhir
  const master = buatRantaiLimiterMaster(ctx, mixer.master ?? 0.95);

  const busNarasi = buatBusMixer(ctx, master.masuk, mixer, 'narasi', adaSolo, 1);
  const busDialog = buatBusMixer(ctx, master.masuk, mixer, 'dialog', adaSolo, 0.95);
  const busMusik = buatBusMixer(ctx, master.masuk, mixer, 'musik', adaSolo, 0.4);
  const busEfek = buatBusMixer(ctx, master.masuk, mixer, 'efek', adaSolo, 0.75);
  const busSuasana = buatBusMixer(ctx, master.masuk, mixer, 'suasana', adaSolo, 0.42);

  if (onProgress) onProgress(0.15, 'Menyiapkan trek musik latar...');

  // 1. Musik latar + struktur awal/inti/akhir + crossfade 0.3-1s + fade in/out + auto-ducking
  const cfgMusik = proyek?.audio?.musik || {};
  const duck = cfgMusik.ducking || { aktif: true, kedalaman: 0.65, serang: 0.15, lepas: 0.45 };
  let bufMusik = null;
  if (cfgMusik.uploadId) {
    const aset = await ambilSatu('aset', cfgMusik.uploadId);
    if (aset?.data) {
      try {
        bufMusik = await ctx.decodeAudioData(aset.data.slice(0));
        bufMusik = buatLoopCrossfadeMusik(ctx, bufMusik, Number(cfgMusik.crossfadeLoop ?? 0.55));
        terapkanFadePotongan(bufMusik, 12, 14);
      } catch {
        bufMusik = null;
      }
    }
  }
  if (!bufMusik && cfgMusik.trackId !== 'senyap') {
    bufMusik = buatBufferMusik(ctx, cfgMusik.trackId || 'pop-akustik-01', totalDur, {
      bpm: cfgMusik.bpm,
      kunciNada: cfgMusik.kunciNada,
      seed: cfgMusik.seed,
      strukturOtomatis: true,
      modeHemat
    });
    terapkanFadePotongan(bufMusik, 12, 16);
  }

  if (bufMusik) {
    const srcMusik = ctx.createBufferSource();
    srcMusik.buffer = bufMusik;
    srcMusik.loop = cfgMusik.ulang !== false;

    const gainEnv = ctx.createGain();
    const volMusik = Number(cfgMusik.volume ?? 0.35);
    const fadeIn = Math.min(totalDur * 0.35, Math.max(0.02, Number(cfgMusik.fadeIn ?? 0.8)));
    const fadeOut = Math.min(totalDur * 0.35, Math.max(0.02, Number(cfgMusik.fadeOut ?? 1.2)));

    gainEnv.gain.setValueAtTime(0.001, 0);
    gainEnv.gain.linearRampToValueAtTime(volMusik, Math.max(0.05, fadeIn));
    gainEnv.gain.setValueAtTime(volMusik, Math.max(fadeIn, totalDur - fadeOut));
    gainEnv.gain.linearRampToValueAtTime(0.001, totalDur);

    // Auto-ducking saat narasi atau dialog berlangsung
    let posisi = 0;
    for (const s of proyek?.scenes || []) {
      const durS = Math.max(1, Number(s.durasi || 5));
      const adaDialogSlot = Array.isArray(s.penempatan) && s.penempatan.some((pt) => (pt?.teksDialog || '').trim());
      const adaSuaraBicara = (s.audio?.sumber !== 'senyap' && (s.narasi || '').trim()) || adaDialogSlot;
      if (duck.aktif && adaSuaraBicara) {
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

  // 1b. Suasana Latar Berlapis (opsional)
  const cfgSuasana = proyek?.audio?.suasana || {};
  if (cfgSuasana.presetId && cfgSuasana.presetId !== 'senyap') {
    const bufSuasana = buatBufferSuasanaBerlapis(ctx, cfgSuasana.presetId, Math.min(12, Math.max(4, totalDur)));
    terapkanFadePotongan(bufSuasana, 15, 15);
    const srcSua = ctx.createBufferSource();
    srcSua.buffer = bufSuasana;
    srcSua.loop = true;
    const gSua = ctx.createGain();
    gSua.gain.value = Number(cfgSuasana.volume ?? 0.45);
    srcSua.connect(gSua);
    gSua.connect(busSuasana);
    srcSua.start(0);
    srcSua.stop(totalDur);
  }

  if (onProgress) onProgress(0.45, 'Menyusun narasi dan dialog per adegan...');

  // 2. Narasi & dialog per scene (rekaman sendiri atau suara sintetis presisi) + fade 5-20 ms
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
            terapkanFadePotongan(bufNar, 10, 12);
          } catch {
            bufNar = null;
          }
        }
      }
      if (!bufNar && (s.audio?.suaraId || s.audio?.presetId)) {
        try {
          const resSuara = await renderAudioSuaraKeBuffer(ctx, s.narasi || '', {
            suaraId: s.audio?.suaraId,
            presetId: s.audio?.presetId || 'mas-bayu-santai',
            gayaBicara: s.audio?.gayaBicara || 'biasa',
            instruksiGaya: s.audio?.instruksiGaya || '',
            durasiMaks: durS
          });
          if (resSuara?.buffer) {
            bufNar = resSuara.buffer;
            terapkanFadePotongan(bufNar, 10, 12);
          }
        } catch {
          bufNar = null;
        }
      }
      if (!bufNar) {
        const durNar = Math.min(durS, Number(s.audio?.durasiNarasi || durS * 0.8));
        bufNar = buatAudioNarasiSintetis(ctx, durNar, s.audio?.presetId || 'mas-bayu-santai', {
          gayaBicara: s.audio?.gayaBicara || 'biasa'
        });
        terapkanFadePotongan(bufNar, 10, 12);
      }
      const src = ctx.createBufferSource();
      src.buffer = bufNar;
      src.connect(busNarasi);
      src.start(tMulai);
    }

    // Dialog tokoh per slot jika tersedia teksDialog
    const slotDialog = (s.penempatan || []).filter((pt) => (pt?.teksDialog || '').trim());
    if (slotDialog.length > 0 && !(s.narasi || '').trim()) {
      const jedaPerSlot = durS / slotDialog.length;
      for (let idxD = 0; idxD < slotDialog.length; idxD++) {
        const pt = slotDialog[idxD];
        const cfgTokoh = (proyek?.audio?.suara || []).find((x) => x.tokohId === pt.tokohId);
        const durDlg = Math.max(0.8, jedaPerSlot - 0.3);
        let bufDlg = null;
        if (cfgTokoh?.suaraId) {
          try {
            const resDlg = await renderAudioSuaraKeBuffer(ctx, pt.teksDialog, {
              suaraId: cfgTokoh.suaraId,
              presetId: cfgTokoh?.presetId || 'mbak-sari-ramah',
              durasiMaks: durDlg
            });
            bufDlg = resDlg?.buffer || null;
          } catch {
            bufDlg = null;
          }
        }
        if (!bufDlg) {
          bufDlg = buatAudioNarasiSintetis(ctx, durDlg, cfgTokoh?.presetId || 'mbak-sari-ramah');
        }
        terapkanFadePotongan(bufDlg, 10, 12);
        const srcD = ctx.createBufferSource();
        srcD.buffer = bufDlg;
        srcD.connect(busDialog);
        srcD.start(tMulai + idxD * jedaPerSlot);
      }
    }

    tMulai += durS;
  }

  if (onProgress) onProgress(0.7, 'Memasang efek suara...');

  // 3. Efek suara timeline + fade 8-12 ms
  for (const ef of proyek?.audio?.efek || []) {
    const bufSfx = buatBufferEfek(ctx, ef.sfxId, {
      durasi: ef.durasi,
      pitch: ef.pitch,
      reverb: ef.reverb,
      acak: false
    });
    terapkanFadePotongan(bufSfx, 8, 12);
    const src = ctx.createBufferSource();
    src.buffer = bufSfx;
    const g = ctx.createGain();
    g.gain.value = Number(ef.volume ?? 0.8);
    if (typeof ctx.createStereoPanner === 'function' && Number.isFinite(Number(ef.pan))) {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, Number(ef.pan)));
      src.connect(g);
      g.connect(p);
      p.connect(busEfek);
    } else {
      src.connect(g);
      g.connect(busEfek);
    }
    src.start(Math.max(0, Number(ef.waktu || 0)));
  }

  if (onProgress) onProgress(0.85, 'Merender & menormalkan audio -16 LUFS...');
  const hasil = await ctx.startRendering();
  normalisasiBufferKeLufs(hasil, -16);
  if (onProgress) onProgress(1, 'Audio 48 kHz siap!');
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
