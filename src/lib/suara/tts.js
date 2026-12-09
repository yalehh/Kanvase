// Lapisan abstraksi ProviderTTS (Browser Web Speech API, Cloud opsional, & Rekaman Sendiri)
import { ambilPresetSuara, normalisasiTeksIndonesia } from './pustaka.js';
import { ambilPengaturanAI, ambilSatu, simpanSatu } from '../storage.js';

export function daftarSuaraBrowser() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { tersedia: false, suara: [], adaIndonesia: false };
  }
  const semua = window.speechSynthesis.getVoices() || [];
  const terurut = [...semua].sort((a, b) => {
    const aId = a.lang?.toLowerCase().startsWith('id') ? 0 : 1;
    const bId = b.lang?.toLowerCase().startsWith('id') ? 0 : 1;
    return aId - bId;
  });
  const adaIndonesia = terurut.some((v) => v.lang?.toLowerCase().startsWith('id'));
  return { tersedia: true, suara: terurut, adaIndonesia };
}

export async function ucapkanTeks(teks, opsi = {}) {
  const preset = ambilPresetSuara(opsi.presetId);
  const kamus = opsi.kamus || {};
  const teksBersih = normalisasiTeksIndonesia(teks, kamus);
  if (!teksBersih) return { durasi: 0 };

  // Cek Cloud TTS jika dikonfigurasi dan bukan Mode Demo
  const cfg = ambilPengaturanAI();
  if (!cfg.modeDemo && cfg.ttsEndpoint && cfg.ttsApiKey) {
    try {
      const buf = await renderCloudTTS(teksBersih, { ...opsi, preset });
      if (buf && opsi.ctx) {
        const src = opsi.ctx.createBufferSource();
        src.buffer = buf;
        src.connect(opsi.tujuanNode || opsi.ctx.destination);
        src.start();
        return { durasi: buf.duration, sumber: 'cloud' };
      }
    } catch {
      // Jatuh ke Web Speech API browser
    }
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { durasi: Math.max(1.5, teksBersih.split(/\s+/).length / 2.5), sumber: 'simulasi' };
  }

  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(teksBersih);
  const { suara } = daftarSuaraBrowser();
  const idVoices = suara.filter((v) => v.lang?.toLowerCase().startsWith('id'));
  const cariPerempuan = /perempuan|ibu|nenek|anak|gadis|ramah|ceria/i.test(`${preset.id} ${preset.nama}`);
  const suaraId =
    (cariPerempuan && idVoices.find((v) => /female|perempuan|gadis|damayanti|siti|putri|indonesian/i.test(v.name))) ||
    idVoices[0];
  if (suaraId) utt.voice = suaraId;
  utt.lang = suaraId?.lang || 'id-ID';
  utt.rate = Math.max(0.5, Math.min(2, Number(opsi.rate ?? preset.rate ?? 1)));
  utt.pitch = Math.max(0.5, Math.min(2, Number(opsi.pitch ?? preset.pitch ?? 1)));
  utt.volume = Math.max(0, Math.min(1, Number(opsi.volume ?? 1)));

  const mulai = performance.now();
  return new Promise((resolve) => {
    utt.onend = () => {
      resolve({ durasi: Number(((performance.now() - mulai) / 1000).toFixed(2)), sumber: 'browser' });
    };
    utt.onerror = () => {
      resolve({ durasi: Math.max(1.5, teksBersih.split(/\s+/).length / 2.5), sumber: 'fallback' });
    };
    window.speechSynthesis.speak(utt);
  });
}

export function hentikanUcapan() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

async function renderCloudTTS(teks, opsi) {
  const cfg = ambilPengaturanAI();
  const kunciCache = `tts_${opsi.preset?.id || 'def'}_${btoa(unescape(encodeURIComponent(teks))).slice(0, 32)}`;
  const cached = await ambilSatu('cacheAudio', kunciCache);
  if (cached?.data && opsi.ctx) {
    return opsi.ctx.decodeAudioData(cached.data.slice(0));
  }

  const resp = await fetch(cfg.ttsEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${cfg.ttsApiKey}`
    },
    body: JSON.stringify({ text: teks, rate: opsi.rate || 1, pitch: opsi.pitch || 1 })
  });
  if (!resp.ok) throw new Error('Cloud TTS gagal');
  const ab = await resp.arrayBuffer();
  await simpanSatu('cacheAudio', { id: kunciCache, data: ab, dibuat: Date.now() });
  return opsi.ctx ? opsi.ctx.decodeAudioData(ab.slice(0)) : null;
}

// Sintesis suara narasi prosedural ringan ke AudioBuffer (untuk mixer & ekspor offline bila tidak ada rekaman)
export function buatAudioNarasiSintetis(ctx, durasiDetik, presetId = 'narator-hangat') {
  const sr = ctx.sampleRate;
  const dur = Math.max(1, Number(durasiDetik || 3));
  const buf = ctx.createBuffer(1, Math.floor(sr * dur), sr);
  const data = buf.getChannelData(0);
  const preset = ambilPresetSuara(presetId);
  const isPerempuan = /perempuan|ibu|nenek|anak|gadis|ceria/i.test(`${preset.id} ${preset.nama}`);
  const fDasar = (isPerempuan ? 178 : 135) * (preset.pitch || 1);

  for (let i = 0; i < data.length; i++) {
    const t = i / sr;
    // Pola suku kata halus (nyala/jeda lembut) agar meter & ducking bereaksi realistis saat ekspor
    const suku = Math.max(0, Math.sin(t * 7.2 * (preset.rate || 1)));
    const env = Math.min(1, t * 15) * Math.min(1, (dur - t) * 10) * (0.25 + 0.75 * suku);
    const nada = Math.sin(2 * Math.PI * (fDasar + Math.sin(t * 5) * 14) * t);
    const harmonik = 0.35 * Math.sin(4 * Math.PI * fDasar * t);
    data[i] = (nada + harmonik) * env * 0.16;
  }
  return buf;
}

// Perekam mikrofon mandiri lewat MediaRecorder dengan meter level
export async function mulaiRekamanMikrofon(onLevel) {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('Browser tidak mendukung perekaman mikrofon.');
  }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch {
    throw new Error('Izin mikrofon ditolak atau tidak ditemukan perangkat audio.');
  }

  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const source = audioCtx.createMediaStreamSource(stream);
  const analyser = audioCtx.createAnalyser();
  analyser.fftSize = 256;
  source.connect(analyser);
  const arr = new Uint8Array(analyser.frequencyBinCount);

  let aktif = true;
  const pantau = () => {
    if (!aktif) return;
    analyser.getByteTimeDomainData(arr);
    let maks = 0;
    for (let i = 0; i < arr.length; i++) {
      const v = Math.abs((arr[i] - 128) / 128);
      if (v > maks) maks = v;
    }
    if (onLevel) onLevel(maks);
    requestAnimationFrame(pantau);
  };
  requestAnimationFrame(pantau);

  const chunks = [];
  const recorder = new MediaRecorder(stream);
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };
  recorder.start();

  return {
    hentikan() {
      return new Promise((resolve) => {
        aktif = false;
        recorder.onstop = async () => {
          stream.getTracks().forEach((tr) => tr.stop());
          await audioCtx.close();
          const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
          resolve(blob);
        };
        recorder.stop();
      });
    }
  };
}

// Terapkan rantai efek Web Audio untuk suara karakter (radio, gema, robot, gemetar)
export function sambungEfekKarakter(ctx, sumberNode, tujuanNode, jenisEfek = 'bersih') {
  if (jenisEfek === 'radio') {
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1450;
    filter.Q.value = 1.8;
    sumberNode.connect(filter);
    filter.connect(tujuanNode);
    return;
  }
  if (jenisEfek === 'gema') {
    const delay = ctx.createDelay();
    delay.delayTime.value = 0.22;
    const gain = ctx.createGain();
    gain.gain.value = 0.35;
    sumberNode.connect(tujuanNode);
    sumberNode.connect(delay);
    delay.connect(gain);
    gain.connect(tujuanNode);
    return;
  }
  if (jenisEfek === 'robot') {
    const shaper = ctx.createWaveShaper();
    const kurva = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 256 - 1;
      kurva[i] = Math.tanh(x * 4);
    }
    shaper.curve = kurva;
    sumberNode.connect(shaper);
    shaper.connect(tujuanNode);
    return;
  }
  sumberNode.connect(tujuanNode);
}
