// Mesin Audio Bersama: 48 kHz Single AudioContext, Cache Buffer, Mode Hemat Perangkat,
// Penjadwalan AudioContext.currentTime, Fade/Crossfade, Limiter Master, Normalisasi -16 LUFS, & Web Worker.
import { bacaPengaturan, tulisPengaturan, ambilSatu } from './storage.js';
import { buatBufferMusik, buatBufferEfek, buatBufferSuasanaBerlapis } from './musik/sintesis.js';
import { buatAudioNarasiSintetis } from './suara/tts.js';

export const SAMPLE_RATE_UTAMA = 48000;
const KUNCI_MODE_HEMAT = 'audio-mode-hemat';

let ctxAktif = null;
const cacheBufferMap = new Map();
let workerAudio = null;
let antreanWorker = new Map();
let seqWorker = 1;

export function ambilModeHematPerangkat() {
  return Boolean(bacaPengaturan(KUNCI_MODE_HEMAT, false));
}

export function simpanModeHematPerangkat(aktif) {
  const v = Boolean(aktif);
  tulisPengaturan(KUNCI_MODE_HEMAT, v);
  return v;
}

// Satu AudioContext bersama di seluruh aplikasi pada 48 kHz
export function pastikanAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!ctxAktif || ctxAktif.state === 'closed') {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      try {
        ctxAktif = new AC({ sampleRate: SAMPLE_RATE_UTAMA, latencyHint: 'interactive' });
      } catch {
        ctxAktif = new AC();
      }
    }
  }
  if (ctxAktif && ctxAktif.state === 'suspended') {
    ctxAktif.resume().catch(() => {});
  }
  return ctxAktif;
}

export function ambilBufferCache(kunci) {
  return cacheBufferMap.get(kunci) || null;
}

export function simpanBufferCache(kunci, buffer) {
  if (!kunci || !buffer) return buffer;
  if (cacheBufferMap.size > 48) {
    const kunciPertama = cacheBufferMap.keys().next().value;
    cacheBufferMap.delete(kunciPertama);
  }
  cacheBufferMap.set(kunci, buffer);
  return buffer;
}

export function bersihkanCacheAudio() {
  cacheBufferMap.clear();
}

// Beri fade in/out 5-20 ms pada setiap potongan audio untuk menghilangkan bunyi klik/pop
export function terapkanFadePotongan(audioBuffer, fadeInMs = 12, fadeOutMs = 12) {
  if (!audioBuffer) return audioBuffer;
  const sr = audioBuffer.sampleRate || SAMPLE_RATE_UTAMA;
  const inClamped = Math.min(20, Math.max(5, Number(fadeInMs) || 12)) / 1000;
  const outClamped = Math.min(20, Math.max(5, Number(fadeOutMs) || 12)) / 1000;
  const nIn = Math.min(Math.floor(audioBuffer.length * 0.25), Math.round(sr * inClamped));
  const nOut = Math.min(Math.floor(audioBuffer.length * 0.25), Math.round(sr * outClamped));

  for (let ch = 0; ch < audioBuffer.numberOfChannels; ch++) {
    const d = audioBuffer.getChannelData(ch);
    for (let i = 0; i < nIn; i++) {
      d[i] *= i / Math.max(1, nIn);
    }
    for (let i = 0; i < nOut; i++) {
      const idx = d.length - 1 - i;
      if (idx >= 0) d[idx] *= i / Math.max(1, nOut);
    }
  }
  return audioBuffer;
}

// Crossfade 0,3 sampai 1 detik antar dua buffer musik atau looping ujung ke awal
export function buatLoopCrossfadeMusik(ctx, audioBuffer, crossfadeDetik = 0.5) {
  if (!audioBuffer) return audioBuffer;
  const sr = audioBuffer.sampleRate || SAMPLE_RATE_UTAMA;
  const cfDetik = Math.min(1.0, Math.max(0.3, Number(crossfadeDetik) || 0.5));
  const cfSamp = Math.min(Math.floor(audioBuffer.length * 0.25), Math.round(sr * cfDetik));
  if (cfSamp < 64 || audioBuffer.length <= cfSamp * 2) return audioBuffer;

  const panjangBaru = audioBuffer.length - cfSamp;
  const out = ctx.createBuffer(audioBuffer.numberOfChannels, panjangBaru, sr);
  for (let ch = 0; ch < audioBuffer.numberOfChannels; ch++) {
    const src = audioBuffer.getChannelData(ch);
    const dst = out.getChannelData(ch);
    for (let i = 0; i < panjangBaru; i++) {
      if (i < cfSamp) {
        const t = i / cfSamp;
        // Equal-power crossfade antara ujung ekor dan awal loop
        const gMasuk = Math.sin(t * Math.PI * 0.5);
        const gKeluar = Math.cos(t * Math.PI * 0.5);
        dst[i] = src[i] * gMasuk + src[panjangBaru + i] * gKeluar;
      } else {
        dst[i] = src[i];
      }
    }
  }
  return out;
}

// Ukur perkiraan loudness terintegrasi (mendekati skala ITU-R BS.1770 LUFS)
export function ukurLoudnessLufs(samples) {
  if (!samples || !samples.length) return -70;
  let sumSq = 0;
  for (let i = 0; i < samples.length; i++) {
    sumSq += samples[i] * samples[i];
  }
  const rms = Math.sqrt(sumSq / samples.length);
  if (rms < 1e-6) return -70;
  return Number((20 * Math.log10(rms) - 0.691).toFixed(2));
}

// Normalisasi AudioBuffer ke sekitar -16 LUFS dengan brickwall limiter puncak (-1 dBFS)
export function normalisasiBufferKeLufs(audioBuffer, targetLufs = -16) {
  if (!audioBuffer) return audioBuffer;
  const ch0 = audioBuffer.getChannelData(0);
  const lufsSekarang = ukurLoudnessLufs(ch0);
  if (lufsSekarang <= -65) return audioBuffer;

  const deltaDb = Math.max(-14, Math.min(16, targetLufs - lufsSekarang));
  let gain = Math.pow(10, deltaDb / 20);

  let puncak = 0.001;
  for (let ch = 0; ch < audioBuffer.numberOfChannels; ch++) {
    const d = audioBuffer.getChannelData(ch);
    for (let i = 0; i < d.length; i++) {
      puncak = Math.max(puncak, Math.abs(d[i] * gain));
    }
  }
  // Cegah clipping dengan limiter halus bila puncak melewati -1 dBFS (~0.89)
  const batasPuncak = 0.891;
  for (let ch = 0; ch < audioBuffer.numberOfChannels; ch++) {
    const d = audioBuffer.getChannelData(ch);
    for (let i = 0; i < d.length; i++) {
      const v = d[i] * gain;
      if (Math.abs(v) > batasPuncak) {
        d[i] = Math.sign(v) * (batasPuncak + Math.tanh((Math.abs(v) - batasPuncak) * 2.5) * 0.08);
      } else {
        d[i] = v;
      }
    }
  }
  return audioBuffer;
}

// Buat rantai limiter di jalur keluaran akhir agar tidak pecah
export function buatRantaiLimiterMaster(ctx, volumeMaster = 0.95) {
  const kompresor = ctx.createDynamicsCompressor();
  kompresor.threshold.value = -2.5;
  kompresor.knee.value = 6;
  kompresor.ratio.value = 12;
  kompresor.attack.value = 0.002;
  kompresor.release.value = 0.08;

  const gainMaster = ctx.createGain();
  gainMaster.gain.value = Math.max(0, Math.min(1.2, Number(volumeMaster ?? 0.95)));

  kompresor.connect(gainMaster);
  gainMaster.connect(ctx.destination);
  return { masuk: kompresor, keluar: gainMaster };
}

// Jalankan pemrosesan berat di Web Worker (jika tersedia di browser)
export function jalankanTugasAudioWorker(jenis, payload) {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    return Promise.resolve(null);
  }
  try {
    if (!workerAudio) {
      workerAudio = new Worker('/audio-worker.js');
      workerAudio.onmessage = (ev) => {
        const { id, ok, hasil, galat } = ev.data || {};
        const pend = antreanWorker.get(id);
        if (!pend) return;
        antreanWorker.delete(id);
        if (ok) pend.resolve(hasil);
        else pend.reject(new Error(galat || 'Kesalahan worker audio'));
      };
      workerAudio.onerror = () => {
        for (const pend of antreanWorker.values()) pend.resolve(null);
        antreanWorker.clear();
        workerAudio = null;
      };
    }
  } catch {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    const id = seqWorker++;
    const timer = setTimeout(() => {
      antreanWorker.delete(id);
      resolve(null);
    }, 12000);
    antreanWorker.set(id, {
      resolve: (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      reject: () => {
        clearTimeout(timer);
        resolve(null);
      }
    });
    workerAudio.postMessage({ id, jenis, payload });
  });
}

// Pra-muat & cache seluruh buffer audio proyek sebelum pemutaran atau ekspor
export async function praMuatAudioProyek(proyek, ctx, onStatus) {
  if (!ctx || !proyek) return { musik: null, suasana: null, rekaman: new Map(), efek: new Map() };
  if (onStatus) onStatus('Menyiapkan audio...');

  const totalDur = Math.max(
    1,
    (proyek.scenes || []).reduce((acc, s) => acc + Math.max(1, Number(s.durasi || 5)), 0)
  );
  const modeHemat = ambilModeHematPerangkat();
  const cfgMusik = proyek?.audio?.musik || {};
  let bufMusik = null;

  if (cfgMusik.uploadId) {
    const kunciUp = `upload_${cfgMusik.uploadId}_${ctx.sampleRate}`;
    bufMusik = ambilBufferCache(kunciUp);
    if (!bufMusik) {
      const aset = await ambilSatu('aset', cfgMusik.uploadId);
      if (aset?.data) {
        try {
          bufMusik = await ctx.decodeAudioData(aset.data.slice(0));
          terapkanFadePotongan(bufMusik, 12, 14);
          simpanBufferCache(kunciUp, bufMusik);
        } catch {
          bufMusik = null;
        }
      }
    }
  } else if (cfgMusik.trackId && cfgMusik.trackId !== 'senyap') {
    const kunciMus = `mus_${cfgMusik.trackId}_${cfgMusik.bpm || 0}_${cfgMusik.kunciNada || 0}_${cfgMusik.seed || 0}_${Math.round(totalDur)}_${ctx.sampleRate}_${modeHemat ? 'hemat' : 'penuh'}`;
    bufMusik = ambilBufferCache(kunciMus);
    if (!bufMusik) {
      bufMusik = buatBufferMusik(ctx, cfgMusik.trackId, totalDur, {
        bpm: cfgMusik.bpm,
        kunciNada: cfgMusik.kunciNada,
        seed: cfgMusik.seed,
        strukturOtomatis: true,
        modeHemat
      });
      terapkanFadePotongan(bufMusik, 12, 16);
      simpanBufferCache(kunciMus, bufMusik);
    }
  }

  let bufSuasana = null;
  const suasanaId = proyek?.audio?.suasana?.presetId;
  if (suasanaId && suasanaId !== 'senyap') {
    const kunciSua = `sua_${suasanaId}_${ctx.sampleRate}_${modeHemat ? 'hemat' : 'penuh'}`;
    bufSuasana = ambilBufferCache(kunciSua);
    if (!bufSuasana) {
      bufSuasana = buatBufferSuasanaBerlapis(ctx, suasanaId, Math.min(12, Math.max(4, totalDur)));
      terapkanFadePotongan(bufSuasana, 15, 15);
      simpanBufferCache(kunciSua, bufSuasana);
    }
  }

  const rekaman = new Map();
  for (const s of proyek.scenes || []) {
    if (s.audio?.rekamanId && !rekaman.has(s.audio.rekamanId)) {
      const kunciRek = `rek_${s.audio.rekamanId}_${ctx.sampleRate}`;
      let b = ambilBufferCache(kunciRek);
      if (!b) {
        const aset = await ambilSatu('aset', s.audio.rekamanId);
        if (aset?.data) {
          try {
            b = await ctx.decodeAudioData(aset.data.slice(0));
            terapkanFadePotongan(b, 10, 12);
            simpanBufferCache(kunciRek, b);
          } catch {
            b = null;
          }
        }
      }
      if (b) rekaman.set(s.audio.rekamanId, b);
    }
  }

  const efek = new Map();
  for (const ef of proyek?.audio?.efek || []) {
    const kunciEf = `ef_${ef.sfxId}_${ef.durasi || 'def'}_${ef.pitch || 1}_${ef.reverb || 'kering'}_${ctx.sampleRate}`;
    if (!efek.has(kunciEf)) {
      let b = ambilBufferCache(kunciEf);
      if (!b) {
        b = buatBufferEfek(ctx, ef.sfxId, {
          durasi: ef.durasi,
          pitch: ef.pitch,
          reverb: ef.reverb,
          acak: false
        });
        terapkanFadePotongan(b, 8, 12);
        simpanBufferCache(kunciEf, b);
      }
      efek.set(kunciEf, b);
    }
  }

  return { musik: bufMusik, suasana: bufSuasana, rekaman, efek };
}

// Penjadwalan audio real-time berbasis AudioContext.currentTime (sinkron presisi dengan detik video)
export async function jadwalkanAudioLinimasa(ctx, proyek, { offsetVideo = 0, preloaded = null } = {}) {
  if (!ctx || !proyek) return { hentikan: () => {} };
  const aset = preloaded || (await praMuatAudioProyek(proyek, ctx));
  const mixer = proyek?.audio?.mixer || {};
  const muteMap = mixer.mute || {};
  const soloMap = mixer.solo || {};
  const panMap = mixer.pan || {};
  const adaSolo = Object.values(soloMap).some(Boolean);

  const busAktif = (nama) => (!muteMap[nama]) && (!adaSolo || Boolean(soloMap[nama]));

  const master = buatRantaiLimiterMaster(ctx, mixer.master ?? 0.95);
  const nodesAktif = [];
  const t0 = ctx.currentTime + 0.04;
  const totalDur = Math.max(
    1,
    (proyek.scenes || []).reduce((acc, s) => acc + Math.max(1, Number(s.durasi || 5)), 0)
  );
  const sisaDur = Math.max(0.1, totalDur - offsetVideo);

  const sambungKeBus = (src, namaBus, volExtra = 1) => {
    const g = ctx.createGain();
    g.gain.value = busAktif(namaBus) ? Number(mixer[namaBus] ?? 0.8) * volExtra : 0;
    if (typeof ctx.createStereoPanner === 'function') {
      const pan = ctx.createStereoPanner();
      pan.pan.value = Math.max(-1, Math.min(1, Number(panMap[namaBus] ?? 0)));
      src.connect(g);
      g.connect(pan);
      pan.connect(master.masuk);
    } else {
      src.connect(g);
      g.connect(master.masuk);
    }
    nodesAktif.push(src);
  };

  // 1. Musik ber-ducking berbasis AudioContext.currentTime
  const cfgMusik = proyek?.audio?.musik || {};
  if (aset.musik) {
    const srcM = ctx.createBufferSource();
    srcM.buffer = aset.musik;
    srcM.loop = cfgMusik.ulang !== false;

    const duck = cfgMusik.ducking || { aktif: true, kedalaman: 0.65, serang: 0.15, lepas: 0.45 };
    const volDasar = Number(cfgMusik.volume ?? 0.35);
    const gDuck = ctx.createGain();
    gDuck.gain.setValueAtTime(0.001, t0);
    gDuck.gain.linearRampToValueAtTime(volDasar, t0 + 0.15);

    let kursor = 0;
    for (const s of proyek.scenes || []) {
      const durS = Math.max(1, Number(s.durasi || 5));
      const mulaiRel = kursor - offsetVideo;
      const selesaiRel = kursor + durS - offsetVideo;
      if (selesaiRel > 0 && duck.aktif && s.audio?.sumber !== 'senyap' && (s.narasi || '').trim()) {
        const durNar = Math.min(durS, Number(s.audio?.durasiNarasi || durS * 0.85));
        const tMasuk = t0 + Math.max(0.02, mulaiRel);
        const tKeluar = t0 + Math.max(0.1, mulaiRel + durNar);
        const volTurun = Math.max(0.04, volDasar * (1 - Number(duck.kedalaman ?? 0.65)));
        gDuck.gain.setValueAtTime(volDasar, tMasuk);
        gDuck.gain.linearRampToValueAtTime(volTurun, tMasuk + Number(duck.serang ?? 0.15));
        gDuck.gain.setValueAtTime(volTurun, Math.max(tMasuk + 0.18, tKeluar));
        gDuck.gain.linearRampToValueAtTime(volDasar, tKeluar + Number(duck.lepas ?? 0.45));
      }
      kursor += durS;
    }

    srcM.connect(gDuck);
    sambungKeBus(gDuck, 'musik', 1);
    srcM.start(t0, offsetVideo % Math.max(1, aset.musik.duration));
    srcM.stop(t0 + sisaDur);
  }

  // 2. Suasana latar berlapis
  if (aset.suasana) {
    const srcS = ctx.createBufferSource();
    srcS.buffer = aset.suasana;
    srcS.loop = true;
    sambungKeBus(srcS, 'suasana', Number(proyek?.audio?.suasana?.volume ?? 0.45));
    srcS.start(t0, offsetVideo % Math.max(1, aset.suasana.duration));
    srcS.stop(t0 + sisaDur);
  }

  // 3. Rekaman suara scene (jika tersedia rekamanId)
  let tScene = 0;
  for (const s of proyek.scenes || []) {
    const durS = Math.max(1, Number(s.durasi || 5));
    if (s.audio?.rekamanId && aset.rekaman.has(s.audio.rekamanId) && tScene + durS > offsetVideo) {
      const bufR = aset.rekaman.get(s.audio.rekamanId);
      const tStart = t0 + Math.max(0, tScene - offsetVideo);
      const off = Math.max(0, offsetVideo - tScene);
      const srcR = ctx.createBufferSource();
      srcR.buffer = bufR;
      sambungKeBus(srcR, 'narasi', 1);
      srcR.start(tStart, off, Math.max(0.05, durS - off));
    }
    tScene += durS;
  }

  // 4. Efek suara pada waktu timeline tepat (menggunakan AudioContext.currentTime)
  for (const ef of proyek?.audio?.efek || []) {
    const wEf = Number(ef.waktu || 0);
    if (wEf >= offsetVideo - 0.05 && wEf < totalDur) {
      const kunciEf = `ef_${ef.sfxId}_${ef.durasi || 'def'}_${ef.pitch || 1}_${ef.reverb || 'kering'}_${ctx.sampleRate}`;
      const bufE = aset.efek.get(kunciEf) || buatBufferEfek(ctx, ef.sfxId, { durasi: ef.durasi, pitch: ef.pitch });
      const srcE = ctx.createBufferSource();
      srcE.buffer = bufE;
      sambungKeBus(srcE, 'efek', Number(ef.volume ?? 0.8));
      srcE.start(t0 + Math.max(0, wEf - offsetVideo));
    }
  }

  return {
    hentikan() {
      for (const n of nodesAktif) {
        try { n.stop?.(); } catch {}
        try { n.disconnect?.(); } catch {}
      }
    }
  };
}

// Helper kompatibilitas untuk sintesis narasi cadangan cepat
export function buatNarasiFallbackBuffer(ctx, durasi, presetId) {
  const b = buatAudioNarasiSintetis(ctx, durasi, presetId);
  return terapkanFadePotongan(b, 10, 12);
}
