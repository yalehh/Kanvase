// Pembersih Audio: Peredam Dengung 50Hz & Desis, Penghilang Klik Mulut, Pengurang Napas,
// De-Esser Ringan, Auto Vocal EQ (Natural / Siaran Jernih / Hangat), Smart Silence Trimmer (sisakan 0.2-0.4s),
// Kompresor Lembut, Normalisasi -16 LUFS, serta Analisis Spektrum & Efek Karakter Rekaman.
import { jalankanTugasAudioWorker, terapkanFadePotongan, normalisasiBufferKeLufs } from '../audio-mesin.js';
import { EFEK_KARAKTER_REKAMAN } from '../../data/katalog-suara.js';

export const PRESET_EQ_PEMBERSIH = [
  { id: 'natural', nama: 'Natural', deskripsi: 'Kejernihan seimbang tanpa mengubah warna asli suara.' },
  { id: 'siaran-jernih', nama: 'Siaran Jernih', deskripsi: 'Pangkas gemuruh bawah dan angkat kejelasan konsonan ala penyiar.' },
  { id: 'hangat', nama: 'Hangat', deskripsi: 'Tambahkan bobot suara bawah lembut untuk dongeng atau narasi malam.' }
];

function biquadPcmLokal(input, sr, type, freq, q = 0.707, gainDb = 0) {
  const out = new Float32Array(input.length);
  const w0 = (2 * Math.PI * freq) / sr;
  const cosW0 = Math.cos(w0);
  const sinW0 = Math.sin(w0);
  const alpha = sinW0 / (2 * q);
  const A = Math.pow(10, gainDb / 40);

  let b0 = 1, b1 = 0, b2 = 0, a0 = 1, a1 = 0, a2 = 0;
  if (type === 'highpass') {
    b0 = (1 + cosW0) / 2; b1 = -(1 + cosW0); b2 = (1 + cosW0) / 2;
    a0 = 1 + alpha; a1 = -2 * cosW0; a2 = 1 - alpha;
  } else if (type === 'lowpass') {
    b0 = (1 - cosW0) / 2; b1 = 1 - cosW0; b2 = (1 - cosW0) / 2;
    a0 = 1 + alpha; a1 = -2 * cosW0; a2 = 1 - alpha;
  } else if (type === 'notch') {
    b0 = 1; b1 = -2 * cosW0; b2 = 1;
    a0 = 1 + alpha; a1 = -2 * cosW0; a2 = 1 - alpha;
  } else if (type === 'peaking') {
    b0 = 1 + alpha * A; b1 = -2 * cosW0; b2 = 1 - alpha * A;
    a0 = 1 + alpha / A; a1 = -2 * cosW0; a2 = 1 - alpha / A;
  } else if (type === 'highshelf') {
    const sqrtA = Math.sqrt(A);
    b0 = A * ((A + 1) + (A - 1) * cosW0 + 2 * sqrtA * alpha);
    b1 = -2 * A * ((A - 1) + (A + 1) * cosW0);
    b2 = A * ((A + 1) + (A - 1) * cosW0 - 2 * sqrtA * alpha);
    a0 = (A + 1) - (A - 1) * cosW0 + 2 * sqrtA * alpha;
    a1 = 2 * ((A - 1) - (A + 1) * cosW0);
    a2 = (A + 1) - (A - 1) * cosW0 - 2 * sqrtA * alpha;
  } else if (type === 'lowshelf') {
    const sqrtA = Math.sqrt(A);
    b0 = A * ((A + 1) - (A - 1) * cosW0 + 2 * sqrtA * alpha);
    b1 = 2 * A * ((A - 1) - (A + 1) * cosW0);
    b2 = A * ((A + 1) - (A - 1) * cosW0 - 2 * sqrtA * alpha);
    a0 = (A + 1) + (A - 1) * cosW0 + 2 * sqrtA * alpha;
    a1 = -2 * ((A - 1) + (A + 1) * cosW0);
    a2 = (A + 1) + (A - 1) * cosW0 - 2 * sqrtA * alpha;
  }

  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < input.length; i++) {
    const x0 = input[i];
    const y0 = (b0 / a0) * x0 + (b1 / a0) * x1 + (b2 / a0) * x2 - (a1 / a0) * y1 - (a2 / a0) * y2;
    out[i] = y0;
    x2 = x1; x1 = x0;
    y2 = y1; y1 = y0;
  }
  return out;
}

// Implementasi sinkron/fallback murni JS untuk pembersihan audio (dipakai bila Worker tidak ada / di Node test)
export function prosesBersihPcmLokal(samples, sr, opsi = {}) {
  let data = new Float32Array(samples);

  if (opsi.kurangiDengung !== false) {
    data = biquadPcmLokal(data, sr, 'highpass', 85, 0.707);
    data = biquadPcmLokal(data, sr, 'notch', 50, 8.0);
    data = biquadPcmLokal(data, sr, 'notch', 100, 10.0);
  }

  if (opsi.hilangkanKlik !== false && data.length > 8) {
    for (let i = 2; i < data.length - 2; i++) {
      const tetangga = (Math.abs(data[i - 2]) + Math.abs(data[i - 1]) + Math.abs(data[i + 1]) + Math.abs(data[i + 2])) * 0.25;
      if (Math.abs(data[i]) > Math.max(0.06, tetangga * 5.2) && Math.abs(data[i] - data[i - 1]) > 0.14) {
        data[i] = (data[i - 1] + data[i + 1]) * 0.5;
      }
    }
  }

  if (opsi.kurangiDesis !== false || opsi.kurangiNapas !== false) {
    const blok = Math.max(128, Math.floor(sr * 0.015));
    const energiBlok = [];
    for (let i = 0; i < data.length; i += blok) {
      let sum = 0;
      const end = Math.min(data.length, i + blok);
      for (let j = i; j < end; j++) sum += data[j] * data[j];
      energiBlok.push(Math.sqrt(sum / Math.max(1, end - i)));
    }
    const terurut = [...energiBlok].sort((a, b) => a - b);
    const lantaiNoise = terurut[Math.floor(terurut.length * 0.15)] || 0.005;
    const ambangGate = Math.min(0.045, Math.max(0.004, lantaiNoise * 2.1));

    let gainHalus = 1;
    for (let b = 0; b < energiBlok.length; b++) {
      const rms = energiBlok[b];
      const awal = b * blok;
      const akhir = Math.min(data.length, awal + blok);
      let zcr = 0;
      for (let j = awal + 1; j < akhir; j++) {
        if ((data[j] >= 0 && data[j - 1] < 0) || (data[j] < 0 && data[j - 1] >= 0)) zcr++;
      }
      const rasioZcr = zcr / Math.max(1, akhir - awal);
      let targetGain = 1;
      if (opsi.kurangiDesis !== false && rms < ambangGate) {
        targetGain = Math.max(0.18, rms / ambangGate);
      } else if (opsi.kurangiNapas !== false && rasioZcr > 0.28 && rms < 0.09) {
        targetGain = 0.45;
      }
      for (let j = awal; j < akhir; j++) {
        gainHalus = gainHalus * 0.992 + targetGain * 0.008;
        data[j] *= gainHalus;
      }
    }
  }

  if (opsi.deEsser !== false) {
    const sibilan = biquadPcmLokal(data, sr, 'peaking', 6500, 2.2, 4);
    let env = 0;
    for (let i = 0; i < data.length; i++) {
      const dif = Math.abs(sibilan[i] - data[i]);
      env = env * 0.985 + dif * 0.015;
      if (env > 0.028) {
        const tekan = Math.max(0.55, 1 - (env - 0.028) * 6.5);
        data[i] *= tekan;
      }
    }
  }

  const eq = opsi.presetEq || 'natural';
  if (eq === 'siaran-jernih') {
    data = biquadPcmLokal(data, sr, 'peaking', 280, 1.1, -2.5);
    data = biquadPcmLokal(data, sr, 'peaking', 3200, 1.0, 3.8);
    data = biquadPcmLokal(data, sr, 'highshelf', 8000, 0.7, 2.0);
  } else if (eq === 'hangat') {
    data = biquadPcmLokal(data, sr, 'lowshelf', 220, 0.7, 2.8);
    data = biquadPcmLokal(data, sr, 'peaking', 2600, 1.0, 1.6);
    data = biquadPcmLokal(data, sr, 'highshelf', 6500, 0.7, -1.8);
  } else {
    data = biquadPcmLokal(data, sr, 'peaking', 240, 1.0, -1.2);
    data = biquadPcmLokal(data, sr, 'peaking', 2900, 0.9, 2.2);
  }

  // Smart silence trimming: sisakan jeda napas natural 0.2 - 0.4 detik
  if (opsi.potongHening !== false) {
    const jedaDetik = Math.min(0.4, Math.max(0.2, Number(opsi.jedaNapasDetik ?? 0.28)));
    const jedaSamp = Math.round(sr * jedaDetik);
    const ambangSuara = 0.02;
    let awal = 0;
    while (awal < data.length - 1 && Math.abs(data[awal]) < ambangSuara) awal++;
    let akhir = data.length - 1;
    while (akhir > awal && Math.abs(data[akhir]) < ambangSuara) akhir--;
    const mulaiPotong = Math.max(0, awal - Math.round(jedaSamp * 0.55));
    const akhirPotong = Math.min(data.length, akhir + jedaSamp);
    if (akhirPotong - mulaiPotong > sr * 0.25) {
      data = data.slice(mulaiPotong, akhirPotong);
    }
  }

  if (opsi.kompresor !== false) {
    const ambang = 0.22;
    const rasio = 2.6;
    let env = 0;
    for (let i = 0; i < data.length; i++) {
      const absV = Math.abs(data[i]);
      env = absV > env ? env * 0.94 + absV * 0.06 : env * 0.9992 + absV * 0.0008;
      if (env > ambang) {
        const gain = (ambang + (env - ambang) / rasio) / env;
        data[i] *= gain;
      }
    }
  }

  if (opsi.normalisasi !== false) {
    let sumSq = 0;
    for (let i = 0; i < data.length; i++) sumSq += data[i] * data[i];
    const rms = Math.sqrt(sumSq / Math.max(1, data.length));
    const lufsSekarang = rms > 1e-6 ? 20 * Math.log10(rms) - 0.691 : -70;
    const deltaDb = Math.max(-12, Math.min(18, -16 - lufsSekarang));
    let gain = Math.pow(10, deltaDb / 20);
    let puncak = 0.001;
    for (let i = 0; i < data.length; i++) puncak = Math.max(puncak, Math.abs(data[i] * gain));
    if (puncak > 0.89) gain *= 0.89 / puncak;
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.tanh(data[i] * gain * 1.04) * 0.95;
    }
  }

  const fadeSamp = Math.min(Math.floor(data.length * 0.15), Math.round(sr * 0.012));
  for (let i = 0; i < fadeSamp; i++) {
    const f = i / Math.max(1, fadeSamp);
    data[i] *= f;
    data[data.length - 1 - i] *= f;
  }

  return data;
}

// Proses pembersihan AudioBuffer penuh (prioritas Web Worker agar UI tetap mulus)
export async function bersihkanAudioBuffer(ctx, audioBuffer, opsi = {}) {
  if (!audioBuffer) throw new Error('AudioBuffer kosong.');
  const sr = audioBuffer.sampleRate || 48000;
  const srcSamples = new Float32Array(audioBuffer.getChannelData(0));

  let hasilPcm = await jalankanTugasAudioWorker('bersihkan-audio', {
    samples: srcSamples,
    sampleRate: sr,
    opsi
  });

  if (!hasilPcm) {
    hasilPcm = prosesBersihPcmLokal(srcSamples, sr, opsi);
  }

  const outBuf = ctx.createBuffer(1, Math.max(512, hasilPcm.length), sr);
  outBuf.copyToChannel(hasilPcm, 0);
  terapkanFadePotongan(outBuf, 10, 12);
  return outBuf;
}

// Hitung grafik spektrum sederhana (energi log-band dari rendah ke tinggi)
export function hitungSpektrumSederhana(samples, sr = 48000, jumlahBand = 20) {
  if (!samples || !samples.length) return new Array(jumlahBand).fill(0.1);
  const seg = samples.subarray(0, Math.min(samples.length, sr * 2));
  const hasil = [];
  const fMin = 60;
  const fMax = Math.min(12000, sr * 0.45);
  for (let b = 0; b < jumlahBand; b++) {
    const fLow = fMin * Math.pow(fMax / fMin, b / jumlahBand);
    const fHigh = fMin * Math.pow(fMax / fMin, (b + 1) / jumlahBand);
    const fCenter = (fLow + fHigh) * 0.5;
    // Korelasi Goertzel/kuadratur ringan terhadap frekuensi pusat pita
    const omega = (2 * Math.PI * fCenter) / sr;
    let re = 0;
    let im = 0;
    const step = Math.max(1, Math.floor(seg.length / 600));
    let count = 0;
    for (let i = 0; i < seg.length; i += step) {
      const ang = omega * i;
      re += seg[i] * Math.cos(ang);
      im += seg[i] * Math.sin(ang);
      count++;
    }
    const mag = Math.sqrt(re * re + im * im) / Math.max(1, count);
    const norm = Math.min(1, Math.max(0.06, Math.log10(1 + mag * 140) * 0.55));
    hasil.push(Number(norm.toFixed(2)));
  }
  return hasil;
}

// Terapkan Efek Karakter ke rekaman PCM dengan interpolasi kubik halus (natural, tanpa getaran berlebih)
export function terapkanEfekKarakterPcm(samples, sr, efekId = 'asli') {
  const efek = EFEK_KARAKTER_REKAMAN.find((e) => e.id === efekId);
  if (!efek || efek.id === 'asli') return new Float32Array(samples);

  const rasioPitch = Math.pow(2, Number(efek.pitchSemitone || 0) / 12);
  let kerja = new Float32Array(samples);

  // Resampling OLA/granuler ringan agar tempo tidak banyak berubah saat pitch digeser
  if (Math.abs(rasioPitch - 1) > 0.02) {
    const out = new Float32Array(kerja.length);
    const winSize = Math.round(sr * 0.045);
    const hopOut = Math.round(winSize * 0.5);
    const hopIn = hopOut;
    const winHann = new Float32Array(winSize);
    for (let i = 0; i < winSize; i++) winHann[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (winSize - 1)));
    const bobot = new Float32Array(kerja.length);

    for (let pos = 0; pos + winSize < kerja.length; pos += hopOut) {
      const srcBase = Math.min(kerja.length - winSize - 2, Math.round((pos / hopOut) * hopIn));
      for (let k = 0; k < winSize; k++) {
        const idxBaca = srcBase + k * rasioPitch;
        const i0 = Math.min(kerja.length - 2, Math.max(0, Math.floor(idxBaca)));
        const frac = idxBaca - i0;
        const val = kerja[i0] * (1 - frac) + kerja[i0 + 1] * frac;
        const target = pos + k;
        if (target < out.length) {
          out[target] += val * winHann[k];
          bobot[target] += winHann[k];
        }
      }
    }
    for (let i = 0; i < out.length; i++) {
      out[i] = bobot[i] > 0.05 ? out[i] / bobot[i] : kerja[i];
    }
    kerja = out;
  }

  if (efek.filter === 'cerah') {
    kerja = biquadPcmLokal(kerja, sr, 'highpass', 140, 0.7);
    kerja = biquadPcmLokal(kerja, sr, 'peaking', 3200, 1.0, 2.5);
  } else if (efek.filter === 'hangat') {
    kerja = biquadPcmLokal(kerja, sr, 'lowpass', 4200, 0.7);
    kerja = biquadPcmLokal(kerja, sr, 'lowshelf', 260, 0.7, 2.2);
  } else if (efek.filter === 'dalam') {
    kerja = biquadPcmLokal(kerja, sr, 'lowshelf', 190, 0.7, 4.5);
    kerja = biquadPcmLokal(kerja, sr, 'lowpass', 3200, 0.7);
  } else if (efek.filter === 'robot-ringan') {
    kerja = biquadPcmLokal(kerja, sr, 'peaking', 1200, 1.6, 3.5);
    for (let i = 0; i < kerja.length; i++) {
      const mod = 0.78 + 0.22 * Math.sin((2 * Math.PI * 65 * i) / sr);
      kerja[i] = Math.tanh(kerja[i] * 1.4) * mod * 0.85;
    }
  } else if (efek.filter === 'bisik') {
    kerja = biquadPcmLokal(kerja, sr, 'highpass', 650, 0.7);
    for (let i = 0; i < kerja.length; i++) {
      const n = (Math.random() * 2 - 1) * 0.12 * Math.min(1, Math.abs(kerja[i]) * 5);
      kerja[i] = kerja[i] * 0.55 + n;
    }
  }

  const fadeSamp = Math.min(Math.floor(kerja.length * 0.15), Math.round(sr * 0.01));
  for (let i = 0; i < fadeSamp; i++) {
    const f = i / Math.max(1, fadeSamp);
    kerja[i] *= f;
    kerja[kerja.length - 1 - i] *= f;
  }
  return kerja;
}

export function terapkanEfekKarakterBuffer(ctx, audioBuffer, efekId = 'asli') {
  if (!audioBuffer) return audioBuffer;
  const sr = audioBuffer.sampleRate || 48000;
  const hasil = terapkanEfekKarakterPcm(audioBuffer.getChannelData(0), sr, efekId);
  const out = ctx.createBuffer(1, Math.max(256, hasil.length), sr);
  out.copyToChannel(hasil, 0);
  normalisasiBufferKeLufs(out, -16);
  return out;
}

export async function deteksiBpmAudioBuffer(audioBuffer) {
  if (!audioBuffer) return 100;
  const samples = new Float32Array(audioBuffer.getChannelData(0).subarray(0, Math.min(audioBuffer.length, audioBuffer.sampleRate * 16)));
  const dariWorker = await jalankanTugasAudioWorker('deteksi-bpm', { samples, sampleRate: audioBuffer.sampleRate });
  if (typeof dariWorker === 'number' && dariWorker > 40) return dariWorker;

  // Fallback langsung
  const sr = audioBuffer.sampleRate || 48000;
  const langkah = Math.max(1, Math.floor(sr / 200));
  const env = [];
  for (let i = 0; i < samples.length; i += langkah) {
    let s = 0;
    const end = Math.min(samples.length, i + langkah);
    for (let j = i; j < end; j++) s += Math.abs(samples[j]);
    env.push(s / (end - i));
  }
  let terbaikBpm = 100;
  let skorTertinggi = -1;
  const envRate = sr / langkah;
  for (let bpm = 65; bpm <= 165; bpm++) {
    const lag = Math.round((60 / bpm) * envRate);
    if (lag >= env.length - 2) continue;
    let corr = 0;
    for (let i = 0; i < env.length - lag; i++) corr += env[i] * env[i + lag];
    if (corr > skorTertinggi) {
      skorTertinggi = corr;
      terbaikBpm = bpm;
    }
  }
  return terbaikBpm;
}
