// Lapisan Suara Alami & Perekaman 48 kHz Mono WAV:
// - Prosodi manusia (jeda koma/titik/..., naik tanda tanya, turun pernyataan, penekanan, variasi acak ±3-8%, sisipan alami 0-100%)
// - 10 gaya bicara/emosi + 14 profil suara alami + 84 preset
// - Opsi "Suara Premium Lokal" (WASM Neural TTS dengan cache lokal & fallback otomatis ke sistem/sintesis)
// - Perekam mikrofon 48 kHz mono WAV (pilihan perangkat, uji 5 detik, echo/noise/AGC toggle)
import {
  ambilPresetSuara,
  ambilGayaEmosi,
  normalisasiTeksIndonesia,
  SISIPAN_ALAMI,
  SUARA_NEURAL_WASMS
} from './pustaka.js';
import { ambilPengaturanAI, ambilSatu, simpanSatu, bacaPengaturan, tulisPengaturan } from '../storage.js';
import {
  pilihSuaraDenganCadangan,
  mintaAudioAiOnline,
  sintesisDariRekamanSendiri
} from './pustaka-permanen.js';
import {
  sintesisWasmKeBuffer,
  pasangModelLokalKeCache,
  cekModelLokalTersimpan
} from './wasm-tts.js';

let ucapanAktifToken = 0;
let sourceAudioAktif = null;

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

export function cekDukunganNeuralTts() {
  const punyaWasm = typeof WebAssembly === 'object';
  const memoriGb = typeof navigator !== 'undefined' ? Number(navigator.deviceMemory || 4) : 4;
  const intiCpu = typeof navigator !== 'undefined' ? Number(navigator.hardwareConcurrency || 4) : 4;
  const layak = punyaWasm && memoriGb >= 2 && intiCpu >= 2;
  const terunduh = bacaPengaturan('neural-tts-terunduh', {});
  return {
    tersediaWasm: punyaWasm,
    layakPerangkat: layak,
    daftarModel: SUARA_NEURAL_WASMS.map((m) => ({
      ...m,
      terunduh: Boolean(terunduh[m.id])
    })),
    alasanFallback: layak
      ? 'Perangkat mendukung paket Suara Premium Lokal (~28-31 MB).'
      : 'Perangkat hemat daya: otomatis memakai suara browser & sintesis lokal.'
  };
}

export async function siapkanSuaraPremiumLokal(modelId = 'lokal-id-sari', onProgress) {
  const mapLama = {
    'wasm-id-sari-v1': 'lokal-id-sari',
    'wasm-id-bayu-v1': 'lokal-id-bayu'
  };
  const targetId = mapLama[modelId] || modelId;
  const model = SUARA_NEURAL_WASMS.find((m) => m.id === modelId) || SUARA_NEURAL_WASMS[0];
  const dukungan = cekDukunganNeuralTts();
  if (!dukungan.tersediaWasm || !dukungan.layakPerangkat) {
    return { aktif: false, fallback: true, pesan: dukungan.alasanFallback };
  }
  try {
    await pasangModelLokalKeCache(targetId, onProgress);
    const terunduh = bacaPengaturan('neural-tts-terunduh', {});
    terunduh[model.id] = { tanggal: new Date().toISOString(), ukuranMb: model.ukuranMb };
    tulisPengaturan('neural-tts-terunduh', terunduh);
    return { aktif: true, fallback: false, model };
  } catch (err) {
    return { aktif: false, fallback: true, pesan: err?.message || dukungan.alasanFallback };
  }
}

export async function cekModelWasmSiap(modelId) {
  return cekModelLokalTersimpan(modelId);
}

// Susun teks menjadi segmen frasa ber-prosodi manusia (jeda, kontur tanya/pernyataan, sisipan, variasi halus ±3-8%)
export function susunSegmenProsodi(teks, opsi = {}) {
  const preset = ambilPresetSuara(opsi.presetId);
  const gaya = ambilGayaEmosi(opsi.gayaBicara || 'biasa');
  const kadarSisipan = Math.max(0, Math.min(100, Number(opsi.kadarSisipan ?? 0)));
  const kamus = opsi.kamus || {};

  let teksNorm = normalisasiTeksIndonesia(teks, kamus);
  if (!teksNorm) return [];

  // Pecah pada jeda alami: ..., ?, !, ., koma, atau titik koma
  const potonganKasar = teksNorm
    .split(/(\.\.\.|[.!?]+|[,;:])\s*/)
    .reduce((acc, cur) => {
      if (!cur) return acc;
      if (/^(\.\.\.|[.!?]+|[,;:])$/.test(cur) && acc.length > 0) {
        acc[acc.length - 1] += cur;
      } else if (cur.trim()) {
        acc.push(cur.trim());
      }
      return acc;
    }, []);

  const rateDasar = Math.max(0.65, Math.min(1.5, Number(opsi.rate ?? preset.rate ?? 1) * gaya.rateFaktor));
  const pitchDasar = Math.max(0.55, Math.min(1.65, Number(opsi.pitch ?? preset.pitch ?? 1) * gaya.pitchFaktor));
  const ampRate = Number(preset.variasiRate ?? 0.05); // ~3-8%
  const ampPitch = Number(preset.variasiPitch ?? 0.05);

  const seedDasar = Array.from(teksNorm).reduce((a, ch, i) => a + ch.charCodeAt(0) * (i + 1), 17);
  const pseudoAcak = (idx) => {
    const x = Math.sin(seedDasar * 0.37 + idx * 12.9898) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1; // -1..1
  };

  return potonganKasar.map((frasa, idx) => {
    const adalahTanya = /\?$/.test(frasa);
    const adalahSeru = /!$/.test(frasa);
    const adalahElipsis = /\.\.\.$/.test(frasa);
    const adalahKoma = /[,;:]$/.test(frasa);
    const adaPenekanan = /[A-Z]{2,}|"[^"]+"|\b(penting|rahasia|jangan|pasti|wajib|ajaib)\b/i.test(frasa);

    // Tambah sisipan alami sesekali bila kadarSisipan > 0
    let teksFrasa = frasa;
    if (kadarSisipan > 0 && idx > 0 && idx % (kadarSisipan > 60 ? 2 : 3) === 0 && !adalahKoma) {
      const pool = adalahTanya ? SISIPAN_ALAMI.heran : SISIPAN_ALAMI.tengah;
      const pilih = pool[Math.abs(Math.floor((pseudoAcak(idx + 5) + 1) * 5)) % pool.length];
      if (!teksFrasa.toLowerCase().startsWith(pilih.replace(',', '').toLowerCase())) {
        teksFrasa = `${pilih} ${teksFrasa}`;
      }
    }

    // Jeda natural sesuai tanda baca + gaya emosi
    let jedaMs = Number(preset.jeda ?? 160) + Number(gaya.jedaTambahanMs || 0);
    if (adalahElipsis) jedaMs = 560;
    else if (adalahTanya || adalahSeru) jedaMs = Math.max(320, jedaMs + 180);
    else if (/\.$/.test(frasa)) jedaMs = Math.max(340, jedaMs + 160);
    else if (adalahKoma) jedaMs = Math.max(150, Math.min(250, jedaMs));

    // Variasi halus ±3-8% + kontur kalimat tanya (naik) vs pernyataan (turun lembut)
    const jitterR = pseudoAcak(idx * 2 + 1) * ampRate;
    const jitterP = pseudoAcak(idx * 2 + 2) * ampPitch;
    const konturPitch = adalahTanya ? 0.08 : /\.$/.test(frasa) ? -0.04 : adalahSeru ? 0.05 : 0;
    const penekananRate = adaPenekanan ? -0.04 : 0;
    const penekananPitch = adaPenekanan ? 0.04 : 0;

    return {
      indeks: idx,
      teks: teksFrasa,
      jedaSesudahMs: Math.max(120, Math.min(800, Math.round(jedaMs))),
      rate: Number(Math.max(0.6, Math.min(1.55, rateDasar * (1 + jitterR + penekananRate))).toFixed(3)),
      pitch: Number(Math.max(0.55, Math.min(1.75, pitchDasar * (1 + jitterP + konturPitch + penekananPitch))).toFixed(3)),
      volume: Number(Math.max(0.35, Math.min(1, Number(opsi.volume ?? 1) * Number(gaya.volumeFaktor ?? 1))).toFixed(2)),
      kontur: adalahTanya ? 'naik' : /\.$/.test(frasa) ? 'turun' : 'datar'
    };
  });
}

function pilihSuaraBrowserUntukPreset(suara, preset, langTarget = 'id') {
  const prefix = String(langTarget || 'id').split('-')[0].toLowerCase();
  const kandidat = suara.filter((v) => v.lang?.toLowerCase().startsWith(prefix));
  if (!kandidat.length) return suara.find((v) => v.lang?.toLowerCase().startsWith('id')) || suara[0] || null;
  const cariPerempuan =
    preset?.gender === 'wanita' ||
    /perempuan|ibu|nenek|tante|mbak|teh|dik|nisa|sari|wati|peri|gadis|ramah|ceria/i.test(`${preset?.id || ''} ${preset?.nama || ''}`);
  if (cariPerempuan) {
    return (
      kandidat.find((v) => /female|perempuan|wanita|gadis|damayanti|siti|putri|sari|natural/i.test(v.name)) ||
      kandidat[0]
    );
  }
  return (
    kandidat.find((v) => /male|pria|laki|ardi|bayu|bagus|google/i.test(v.name)) ||
    kandidat[0]
  );
}

function decodeAudioRingan(ctx, ab) {
  if (!ctx || !ab) return Promise.resolve(null);
  return ctx.decodeAudioData(ab.slice(0));
}

// Render narasi ke AudioBuffer 48 kHz untuk AI Online, Model Lokal WASM, Rekaman Sendiri, atau Sintesis Lokal
export async function renderAudioSuaraKeBuffer(ctx, teks, opsi = {}) {
  if (!ctx) return null;
  const segmenList = susunSegmenProsodi(teks, opsi);
  const teksGabung = segmenList.map((s) => s.teks).join(' ') || String(teks || '');
  const resolusi = await pilihSuaraDenganCadangan(opsi.suaraId || opsi.presetId, {
    jenis: opsi.jenis,
    butuhOffline: Boolean(opsi.butuhOffline),
    cekAi: opsi.cekAi !== false
  });
  const profil = resolusi.profil;

  if (profil.sumber === 'AI Online') {
    try {
      const resAi = await mintaAudioAiOnline({
        teks: teksGabung,
        voiceName: profil.voiceName || 'Kore',
        instruksiGaya: opsi.instruksiGaya || profil.instruksiGaya || '',
        model: profil.model || 'gemini-3.8-flash-lite-tts'
      });
      const buf = await decodeAudioRingan(ctx, resAi.arrayBuffer);
      if (buf) return { buffer: buf, resolusi, dariCache: resAi.dariCache };
    } catch {
      // Lanjut ke cadangan offline di bawah
    }
  }

  if (profil.sumber === 'Model Lokal') {
    const gaya = ambilGayaEmosi(opsi.gayaBicara || 'biasa');
    const buf = await sintesisWasmKeBuffer(ctx, profil.id, teksGabung, {
      rate: Number(opsi.rate || 1) * Number(gaya.rateFaktor || 1),
      pitch: Number(opsi.pitch || 1) * Number(gaya.pitchFaktor || 1),
      durasiMaks: opsi.durasiMaks
    });
    return { buffer: buf, resolusi, dariCache: true };
  }

  if (profil.sumber === 'Rekaman Sendiri') {
    const gaya = ambilGayaEmosi(opsi.gayaBicara || 'biasa');
    const buf = await sintesisDariRekamanSendiri(ctx, profil, teksGabung, {
      rate: Number(opsi.rate || 1) * Number(gaya.rateFaktor || 1),
      pitch: Number(opsi.pitch ?? profil.pitch ?? 1) * Number(gaya.pitchFaktor || 1),
      warnaSuara: opsi.warnaSuara || profil.warnaSuara || 'asli',
      durasiMaks: opsi.durasiMaks
    });
    if (buf) return { buffer: buf, resolusi, dariCache: true };
  }

  // Fallback sintesis lokal berbasis durasi kalimat
  const durEst = Math.max(
    1.1,
    segmenList.reduce((acc, s) => {
      const kata = s.teks.split(/\s+/).filter(Boolean).length;
      return acc + kata / (2.5 * s.rate) + s.jedaSesudahMs / 1000;
    }, 0)
  );
  const buf = buatAudioNarasiSintetis(ctx, Math.min(Number(opsi.durasiMaks || 25), durEst), opsi.presetId || 'mas-bayu-santai', opsi);
  return { buffer: buf, resolusi, dariCache: false };
}

function putarBufferPadaContext(ctx, buf, opsi = {}, tokenSesi = 0) {
  return new Promise((resolve) => {
    try {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      sourceAudioAktif = src;
      sambungPascaProsesSuara(ctx, src, opsi.tujuanNode || ctx.destination, opsi);
      src.onended = () => {
        if (sourceAudioAktif === src) sourceAudioAktif = null;
        resolve();
      };
      src.start();
      if (tokenSesi && tokenSesi !== ucapanAktifToken) {
        try { src.stop(); } catch {}
      }
    } catch {
      resolve();
    }
  });
}

export async function ucapkanTeks(teks, opsi = {}) {
  const preset = ambilPresetSuara(opsi.presetId);
  const segmenList = susunSegmenProsodi(teks, { ...opsi, presetId: preset.id });
  if (!segmenList.length) return { durasi: 0, segmen: [] };
  const teksGabung = segmenList.map((s) => s.teks).join(' ');

  // Pertahankan mode simulasi cepat pada environment headless tanpa DOM/AudioContext kecuali diminta eksplisit
  if (typeof window === 'undefined' && !opsi.pakaiPustaka && !opsi.suaraId && !opsi.ctx) {
    const durEst = segmenList.reduce((acc, s) => {
      const kata = s.teks.split(/\s+/).filter(Boolean).length;
      return acc + kata / (2.5 * s.rate) + s.jedaSesudahMs / 1000;
    }, 0);
    return { durasi: Number(Math.max(1.2, durEst).toFixed(2)), sumber: 'simulasi', segmen: segmenList };
  }

  hentikanUcapan();
  const tokenSesi = ++ucapanAktifToken;

  // Resolusi suara melalui Pustaka Suara & rantai cadangan berurutan
  const resolusi = await pilihSuaraDenganCadangan(opsi.suaraId || opsi.presetId, {
    jenis: opsi.jenis || preset.gender,
    butuhOffline: Boolean(opsi.butuhOffline),
    cekAi: opsi.cekAi !== false
  });
  const profil = resolusi.profil;

  // 1. Jalur AudioBuffer langsung untuk AI Online / Model Lokal WASM / Rekaman Sendiri
  if (
    opsi.ctx &&
    (profil.sumber === 'AI Online' || profil.sumber === 'Model Lokal' || profil.sumber === 'Rekaman Sendiri' || profil.sumber === 'Sintesis Lokal')
  ) {
    try {
      const hasilBuf = await renderAudioSuaraKeBuffer(opsi.ctx, teksGabung, {
        ...opsi,
        suaraId: profil.id
      });
      if (hasilBuf?.buffer) {
        await putarBufferPadaContext(opsi.ctx, hasilBuf.buffer, opsi, tokenSesi);
        return {
          durasi: Number(hasilBuf.buffer.duration.toFixed(2)),
          sumber: hasilBuf.resolusi?.sumberDigunakan || profil.sumber,
          profil,
          diganti: Boolean(resolusi.diganti),
          alasan: resolusi.alasan,
          dariCache: Boolean(hasilBuf.dariCache),
          segmen: segmenList
        };
      }
    } catch {
      // Lanjut fallback berikutnya
    }
  }

  // 2. Cek Cloud TTS warisan jika dikonfigurasi pengguna dan bukan Mode Demo
  const cfg = ambilPengaturanAI();
  if (!cfg.modeDemo && cfg.ttsEndpoint && cfg.ttsApiKey) {
    try {
      const buf = await renderCloudTTS(teksGabung, { ...opsi, preset });
      if (buf && opsi.ctx) {
        await putarBufferPadaContext(opsi.ctx, buf, opsi, tokenSesi);
        return { durasi: buf.duration, sumber: 'cloud', segmen: segmenList };
      }
    } catch {
      // Jatuh ke Web Speech API browser
    }
  }

  // 3. Jika tidak ada Web Speech API (mis. Node.js headless test), kembalikan estimasi & resolusi cadangan
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    const durEst = segmenList.reduce((acc, s) => {
      const kata = s.teks.split(/\s+/).filter(Boolean).length;
      return acc + kata / (2.5 * s.rate) + s.jedaSesudahMs / 1000;
    }, 0);
    return {
      durasi: Number(Math.max(1.2, durEst).toFixed(2)),
      sumber: resolusi.sumberDigunakan || 'simulasi',
      profil,
      diganti: Boolean(resolusi.diganti),
      alasan: resolusi.alasan,
      segmen: segmenList
    };
  }

  // 4. Suara Perangkat Browser (Web Speech API)
  const { suara } = daftarSuaraBrowser();
  const suaraTerpilih =
    (profil.voiceUri && suara.find((v) => v.voiceURI === profil.voiceUri || v.name === profil.voiceNameAsli)) ||
    pilihSuaraBrowserUntukPreset(suara, preset, opsi.lang || profil.bahasa || 'id-ID');
  const mulai = performance.now();

  for (const seg of segmenList) {
    if (tokenSesi !== ucapanAktifToken) break;
    await new Promise((resolve) => {
      const utt = new SpeechSynthesisUtterance(seg.teks);
      if (suaraTerpilih) utt.voice = suaraTerpilih;
      utt.lang = opsi.lang || suaraTerpilih?.lang || 'id-ID';
      utt.rate = seg.rate;
      utt.pitch = seg.pitch;
      utt.volume = seg.volume;
      utt.onend = () => resolve();
      utt.onerror = () => resolve();
      window.speechSynthesis.speak(utt);
    });
    if (tokenSesi !== ucapanAktifToken) break;
    if (seg.jedaSesudahMs > 0) {
      await new Promise((r) => setTimeout(r, Math.min(480, seg.jedaSesudahMs)));
    }
  }

  return {
    durasi: Number(((performance.now() - mulai) / 1000).toFixed(2)),
    sumber: 'Perangkat',
    profil,
    diganti: Boolean(resolusi.diganti),
    alasan: resolusi.alasan,
    segmen: segmenList
  };
}

export function hentikanUcapan() {
  ucapanAktifToken++;
  if (sourceAudioAktif) {
    try { sourceAudioAktif.stop(); } catch {}
    try { sourceAudioAktif.disconnect(); } catch {}
    sourceAudioAktif = null;
  }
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

// Sintesis suara narasi prosedural yang lebih halus & ekspresif pada 48 kHz
export function buatAudioNarasiSintetis(ctx, durasiDetik, presetId = 'mas-bayu-santai', opsi = {}) {
  const sr = ctx.sampleRate || 48000;
  const dur = Math.max(0.8, Number(durasiDetik || 3));
  const buf = ctx.createBuffer(1, Math.floor(sr * dur), sr);
  const data = buf.getChannelData(0);
  const preset = ambilPresetSuara(presetId);
  const gaya = ambilGayaEmosi(opsi.gayaBicara || 'biasa');

  const isPerempuan =
    preset.gender === 'wanita' ||
    /perempuan|ibu|nenek|anak|gadis|ceria|sari|wati|nisa|mila/i.test(`${preset.id} ${preset.nama}`);
  const fDasar = (isPerempuan ? 186 : 128) * Number(preset.pitch || 1) * Number(gaya.pitchFaktor || 1);
  const laju = Number(preset.rate || 1) * Number(gaya.rateFaktor || 1);

  let fase1 = 0;
  let fase2 = 0;
  let fase3 = 0;
  const nFade = Math.min(Math.floor(data.length * 0.12), Math.round(sr * 0.014));

  for (let i = 0; i < data.length; i++) {
    const t = i / sr;
    const p = t / dur;
    // Kontur intonasi manusia (sedikit naik di awal, mengayun di tengah, turun lembut di akhir)
    const kontur = 1 + 0.06 * Math.sin(t * 2.2) - p * 0.07;
    const freq = fDasar * kontur;
    fase1 += (2 * Math.PI * freq) / sr;
    fase2 += (2 * Math.PI * freq * 2.02) / sr;
    fase3 += (2 * Math.PI * freq * 3.15) / sr;

    // Jeda suku kata & napas alami
    const iramaKata = Math.max(0, Math.sin(t * 6.4 * laju) * 0.7 + Math.sin(t * 11.2 * laju) * 0.3);
    const jedaKalimat = (t % 2.6) > 2.25 ? 0.12 : 1.0;
    const env = (0.18 + 0.82 * iramaKata) * jedaKalimat;

    const vokal = Math.sin(fase1) * 0.62 + Math.sin(fase2) * 0.28 + Math.sin(fase3) * 0.1;
    data[i] = vokal * env * 0.16 * Number(gaya.volumeFaktor || 1);
  }

  // Fade in/out 14 ms bebas klik
  for (let i = 0; i < nFade; i++) {
    const f = i / Math.max(1, nFade);
    data[i] *= f;
    data[data.length - 1 - i] *= f;
  }
  return buf;
}

// Daftar perangkat mikrofon yang tersedia di sistem
export async function daftarPerangkatMikrofon() {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.enumerateDevices) {
    return [];
  }
  try {
    const semua = await navigator.mediaDevices.enumerateDevices();
    return semua
      .filter((d) => d.kind === 'audioinput')
      .map((d, idx) => ({
        deviceId: d.deviceId,
        label: d.label || `Mikrofon #${idx + 1}`
      }));
  } catch {
    return [];
  }
}

function encodeFloat32KeWav48k(samples, sampleRate = 48000) {
  const length = samples.length * 2 + 44;
  const buffer = new ArrayBuffer(length);
  const view = new DataView(buffer);
  const tulis = (off, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
  };
  tulis(0, 'RIFF');
  view.setUint32(4, length - 8, true);
  tulis(8, 'WAVE');
  tulis(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  tulis(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  let off = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    off += 2;
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

// Perekam mikrofon 48 kHz Mono WAV langsung dengan opsi echo/noise/autoGain & meter level
export async function mulaiRekamanMikrofon(onLevel, opsi = {}) {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    throw new Error('Browser tidak mendukung perekaman mikrofon.');
  }

  const kendalaAudio = {
    channelCount: 1,
    sampleRate: 48000,
    echoCancellation: opsi.echoCancellation !== false,
    noiseSuppression: opsi.noiseSuppression !== false,
    autoGainControl: opsi.autoGainControl !== false
  };
  if (opsi.deviceId) {
    kendalaAudio.deviceId = { exact: opsi.deviceId };
  }

  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: kendalaAudio });
  } catch {
    throw new Error('Izin mikrofon ditolak atau perangkat mikrofon yang dipilih tidak tersedia.');
  }

  const AC = window.AudioContext || window.webkitAudioContext;
  let audioCtx;
  try {
    audioCtx = new AC({ sampleRate: 48000 });
  } catch {
    audioCtx = new AC();
  }
  const source = audioCtx.createMediaStreamSource(stream);
  const analyser = audioCtx.createAnalyser();
  analyser.fftSize = 512;

  const blokPcm = [];
  let processor = null;
  let recorder = null;
  const chunksFallback = [];

  if (typeof audioCtx.createScriptProcessor === 'function') {
    processor = audioCtx.createScriptProcessor(2048, 1, 1);
    processor.onaudioprocess = (ev) => {
      const inp = ev.inputBuffer.getChannelData(0);
      blokPcm.push(new Float32Array(inp));
    };
    source.connect(analyser);
    analyser.connect(processor);
    // Hubungkan ke gain 0 agar graf aktif tanpa umpan balik speaker
    const senyap = audioCtx.createGain();
    senyap.gain.value = 0;
    processor.connect(senyap);
    senyap.connect(audioCtx.destination);
  } else {
    source.connect(analyser);
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksFallback.push(e.data);
    };
    recorder.start();
  }

  const arr = new Uint8Array(analyser.frequencyBinCount);
  let aktif = true;
  let puncakTerbesar = 0;
  let jumlahSampelLevel = 0;
  let totalLevel = 0;

  const pantau = () => {
    if (!aktif) return;
    analyser.getByteTimeDomainData(arr);
    let maks = 0;
    for (let i = 0; i < arr.length; i++) {
      const v = Math.abs((arr[i] - 128) / 128);
      if (v > maks) maks = v;
    }
    puncakTerbesar = Math.max(puncakTerbesar, maks);
    totalLevel += maks;
    jumlahSampelLevel++;
    if (onLevel) {
      const statusLevel = maks < 0.035 ? 'terlalu-pelan' : maks > 0.88 ? 'terlalu-keras' : 'ideal';
      onLevel(maks, statusLevel);
    }
    requestAnimationFrame(pantau);
  };
  requestAnimationFrame(pantau);

  return {
    sampleRate: audioCtx.sampleRate,
    async hentikan() {
      aktif = false;
      stream.getTracks().forEach((tr) => tr.stop());

      let blob;
      if (processor) {
        try { processor.disconnect(); } catch {}
        const total = blokPcm.reduce((acc, b) => acc + b.length, 0);
        const gabungan = new Float32Array(total);
        let pos = 0;
        for (const b of blokPcm) {
          gabungan.set(b, pos);
          pos += b.length;
        }
        // Fade 10 ms agar tidak ada klik di awal/akhir rekaman
        const sr = audioCtx.sampleRate || 48000;
        const nFade = Math.min(Math.floor(gabungan.length * 0.1), Math.round(sr * 0.01));
        for (let i = 0; i < nFade; i++) {
          const f = i / Math.max(1, nFade);
          gabungan[i] *= f;
          gabungan[gabungan.length - 1 - i] *= f;
        }
        blob = encodeFloat32KeWav48k(gabungan, sr);
      } else {
        blob = await new Promise((resolve) => {
          recorder.onstop = () => resolve(new Blob(chunksFallback, { type: recorder.mimeType || 'audio/webm' }));
          recorder.stop();
        });
      }

      try { await audioCtx.close(); } catch {}
      const rataLevel = jumlahSampelLevel ? totalLevel / jumlahSampelLevel : 0;
      blob.diagnostik = {
        puncak: Number(puncakTerbesar.toFixed(3)),
        rataRata: Number(rataLevel.toFixed(3)),
        status: puncakTerbesar > 0.9 ? 'terlalu-keras' : rataLevel < 0.03 ? 'terlalu-pelan' : 'ideal'
      };
      return blob;
    }
  };
}

// Uji mikrofon 5 detik untuk mengecek apakah terlalu pelan / ideal / terlalu keras
export async function ujiMikrofon5Detik(opsi = {}, onProgress) {
  const rec = await mulaiRekamanMikrofon((lvl, status) => {
    if (onProgress) onProgress({ level: lvl, status });
  }, opsi);
  const durasiUji = Math.max(1000, Number(opsi.durasiMs || 5000));
  await new Promise((r) => setTimeout(r, durasiUji));
  const blob = await rec.hentikan();
  return {
    blob,
    diagnostik: blob.diagnostik || { status: 'ideal', puncak: 0.3, rataRata: 0.1 }
  };
}

// Rantai pasca-proses suara halus: EQ hangat/jernih, de-esser ringan, kompresor lembut, ruang tipis
export function sambungPascaProsesSuara(ctx, sumberNode, tujuanNode, opsi = {}) {
  const modeHemat = Boolean(opsi.modeHemat);
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 85;

  const eq = ctx.createBiquadFilter();
  eq.type = 'peaking';
  eq.frequency.value = 2800;
  eq.Q.value = 0.9;
  eq.gain.value = 2.0;

  const deEsser = ctx.createBiquadFilter();
  deEsser.type = 'peaking';
  deEsser.frequency.value = 6500;
  deEsser.Q.value = 2.2;
  deEsser.gain.value = -2.2;

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.knee.value = 10;
  comp.ratio.value = 3;
  comp.attack.value = 0.008;
  comp.release.value = 0.15;

  sumberNode.connect(hp);
  hp.connect(eq);
  eq.connect(deEsser);
  deEsser.connect(comp);

  if (!modeHemat && opsi.gemaRuang !== false) {
    const delay = ctx.createDelay();
    delay.delayTime.value = 0.045;
    const gRuang = ctx.createGain();
    gRuang.gain.value = 0.09;
    comp.connect(tujuanNode);
    comp.connect(delay);
    delay.connect(gRuang);
    gRuang.connect(tujuanNode);
  } else {
    comp.connect(tujuanNode);
  }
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
      kurva[i] = Math.tanh(x * 3.2);
    }
    shaper.curve = kurva;
    sumberNode.connect(shaper);
    shaper.connect(tujuanNode);
    return;
  }
  sumberNode.connect(tujuanNode);
}
