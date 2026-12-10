// Web Worker untuk pemrosesan PCM audio berat di luar thread UI (Kanvas Cerita)

function biquadFilterPcm(input, sr, type, freq, q = 0.707, gainDb = 0) {
  const out = new Float32Array(input.length);
  const w0 = (2 * Math.PI * freq) / sr;
  const cosW0 = Math.cos(w0);
  const sinW0 = Math.sin(w0);
  const alpha = sinW0 / (2 * q);
  const A = Math.pow(10, gainDb / 40);

  let b0 = 1, b1 = 0, b2 = 0, a0 = 1, a1 = 0, a2 = 0;
  if (type === 'highpass') {
    b0 = (1 + cosW0) / 2;
    b1 = -(1 + cosW0);
    b2 = (1 + cosW0) / 2;
    a0 = 1 + alpha;
    a1 = -2 * cosW0;
    a2 = 1 - alpha;
  } else if (type === 'notch') {
    b0 = 1;
    b1 = -2 * cosW0;
    b2 = 1;
    a0 = 1 + alpha;
    a1 = -2 * cosW0;
    a2 = 1 - alpha;
  } else if (type === 'peaking') {
    b0 = 1 + alpha * A;
    b1 = -2 * cosW0;
    b2 = 1 - alpha * A;
    a0 = 1 + alpha / A;
    a1 = -2 * cosW0;
    a2 = 1 - alpha / A;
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

function prosesBersihPcm(samples, sr, opsi = {}) {
  let data = new Float32Array(samples);

  // 1. Potong gemuruh rendah + dengung listrik 50 Hz & harmonik 100/150 Hz
  if (opsi.kurangiDengung !== false) {
    data = biquadFilterPcm(data, sr, 'highpass', 85, 0.707);
    data = biquadFilterPcm(data, sr, 'notch', 50, 8.0);
    data = biquadFilterPcm(data, sr, 'notch', 100, 10.0);
  }

  // 2. Hilangkan klik mulut (deteksi lonjakan transien sangat sempit)
  if (opsi.hilangkanKlik !== false && data.length > 8) {
    for (let i = 2; i < data.length - 2; i++) {
      const tetangga = (Math.abs(data[i - 2]) + Math.abs(data[i - 1]) + Math.abs(data[i + 1]) + Math.abs(data[i + 2])) * 0.25;
      if (Math.abs(data[i]) > Math.max(0.06, tetangga * 5.2) && Math.abs(data[i] - data[i - 1]) > 0.14) {
        data[i] = (data[i - 1] + data[i + 1]) * 0.5;
      }
    }
  }

  // 3. Pengurang desis adaptif + peredam napas keras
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
      // Cek zero-crossing tinggi (napas/desis frikatif tanpa energi vokal)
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

  // 4. De-esser ringan (kendalikan huruf 's' tajam di 6.5 kHz)
  if (opsi.deEsser !== false) {
    const sibilan = biquadFilterPcm(data, sr, 'peaking', 6500, 2.2, 4);
    let env = 0;
    for (let i = 0; i < data.length; i++) {
      const dif = Math.abs(sibilan[i] - data[i]);
      env = env * 0.985 + dif * 0.015;
      if (env > 0.028) {
        const tekan = Math.max(0.55, 1 - (env - 0.028) * 6.5);
        data[i] = data[i] * tekan;
      }
    }
  }

  // 5. Auto Vocal EQ (3 preset: natural, siaran-jernih, hangat)
  const eq = opsi.presetEq || 'natural';
  if (eq === 'siaran-jernih') {
    data = biquadFilterPcm(data, sr, 'peaking', 280, 1.1, -2.5);
    data = biquadFilterPcm(data, sr, 'peaking', 3200, 1.0, 3.8);
    data = biquadFilterPcm(data, sr, 'highshelf', 8000, 0.7, 2.0);
  } else if (eq === 'hangat') {
    data = biquadFilterPcm(data, sr, 'lowshelf', 220, 0.7, 2.8);
    data = biquadFilterPcm(data, sr, 'peaking', 2600, 1.0, 1.6);
    data = biquadFilterPcm(data, sr, 'highshelf', 6500, 0.7, -1.8);
  } else {
    data = biquadFilterPcm(data, sr, 'peaking', 240, 1.0, -1.2);
    data = biquadFilterPcm(data, sr, 'peaking', 2900, 0.9, 2.2);
  }

  // 6. Pemotong hening pintar (sisakan jeda napas natural 0.25 - 0.35 detik)
  if (opsi.potongHening !== false) {
    const jedaAman = Math.round(sr * Math.min(0.4, Math.max(0.2, Number(opsi.jedaNapasDetik ?? 0.28))));
    const ambangSuara = 0.02;
    let awal = 0;
    while (awal < data.length - 1 && Math.abs(data[awal]) < ambangSuara) awal++;
    let akhir = data.length - 1;
    while (akhir > awal && Math.abs(data[akhir]) < ambangSuara) akhir--;
    const mulaiPotong = Math.max(0, awal - Math.round(jedaAman * 0.55));
    const akhirPotong = Math.min(data.length, akhir + jedaAman);
    if (akhirPotong - mulaiPotong > sr * 0.25) {
      data = data.slice(mulaiPotong, akhirPotong);
    }
  }

  // 7. Kompresor lembut (rasio ~2.6:1 agar volume rata tanpa terjepit)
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

  // 8. Normalisasi ke target sekitar -16 LUFS + limiter puncak -1 dBFS + fade in/out 12ms
  if (opsi.normalisasi !== false) {
    let sumSq = 0;
    for (let i = 0; i < data.length; i++) sumSq += data[i] * data[i];
    const rms = Math.sqrt(sumSq / Math.max(1, data.length));
    const lufsSekarang = rms > 1e-6 ? 20 * Math.log10(rms) - 0.691 : -70;
    const targetLufs = -16;
    const deltaDb = Math.max(-12, Math.min(18, targetLufs - lufsSekarang));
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

function deteksiBpmPcm(samples, sr) {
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
    for (let i = 0; i < env.length - lag; i++) {
      corr += env[i] * env[i + lag];
    }
    if (corr > skorTertinggi) {
      skorTertinggi = corr;
      terbaikBpm = bpm;
    }
  }
  return terbaikBpm;
}

self.onmessage = (ev) => {
  const { id, jenis, payload } = ev.data || {};
  try {
    if (jenis === 'bersihkan-audio') {
      const hasil = prosesBersihPcm(payload.samples, payload.sampleRate, payload.opsi);
      self.postMessage({ id, ok: true, hasil }, [hasil.buffer]);
      return;
    }
    if (jenis === 'deteksi-bpm') {
      const bpm = deteksiBpmPcm(payload.samples, payload.sampleRate);
      self.postMessage({ id, ok: true, hasil: bpm });
      return;
    }
    self.postMessage({ id, ok: false, galat: 'Jenis tugas audio worker tidak dikenal.' });
  } catch (err) {
    self.postMessage({ id, ok: false, galat: err?.message || 'Gagal memproses audio di worker.' });
  }
};
