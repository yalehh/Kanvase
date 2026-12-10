// Mesin Sintesis Web Audio Prosedural: >= 220 Efek Suara, Suasana Latar Berlapis,
// & >= 210 Musik 14 Genre dengan Struktur Intro/Inti/Bridge/Outro serta Loop Crossfade
import { ambilFrekuensiSkala, ambilTrackMusik } from './pustaka.js';
import {
  DAFTAR_EFEK_SUARA_DATA,
  KELOMPOK_SFX_DATA,
  PRESET_REVERB_RUANG,
  PRESET_SUASANA_BERLAPIS
} from '../../data/katalog-sfx.js';

export const DAFTAR_EFEK_SUARA = DAFTAR_EFEK_SUARA_DATA;
export const KELOMPOK_SFX = KELOMPOK_SFX_DATA;
export { PRESET_REVERB_RUANG, PRESET_SUASANA_BERLAPIS };

export function ambilEfekSuara(id) {
  return DAFTAR_EFEK_SUARA.find((s) => s.id === id) || DAFTAR_EFEK_SUARA[0];
}

function terapkanFadeEdge(samples, sr, fadeInMs = 8, fadeOutMs = 12) {
  const nIn = Math.min(Math.floor(samples.length * 0.2), Math.round(sr * (fadeInMs / 1000)));
  const nOut = Math.min(Math.floor(samples.length * 0.2), Math.round(sr * (fadeOutMs / 1000)));
  for (let i = 0; i < nIn; i++) samples[i] *= i / Math.max(1, nIn);
  for (let i = 0; i < nOut; i++) {
    const idx = samples.length - 1 - i;
    if (idx >= 0) samples[idx] *= i / Math.max(1, nOut);
  }
}

function terapkanReverbRuang(samples, sr, ruangId = 'kering') {
  const preset = PRESET_REVERB_RUANG.find((r) => r.id === ruangId);
  if (!preset || preset.basah <= 0) return samples;
  const tapMs = [19, 37, 67, 113].map((m) => Math.round(sr * (m / 1000) * (preset.waktuDetik / 0.45)));
  const out = new Float32Array(samples);
  for (let i = 0; i < samples.length; i++) {
    let ekor = 0;
    for (let t = 0; t < tapMs.length; t++) {
      const idx = i - tapMs[t];
      if (idx >= 0) ekor += out[idx] * (0.38 / (t + 1));
    }
    out[i] = Math.max(-0.98, Math.min(0.98, samples[i] * (1 - preset.basah * 0.3) + ekor * preset.basah));
  }
  return out;
}

// Render efek suara prosedural ke AudioBuffer dengan variasi halus, karakter sintesis per grup, dan reverb ruang
export function buatBufferEfek(ctx, sfxId, opsi = {}) {
  const sfx = ambilEfekSuara(sfxId);
  const dur = Math.max(0.15, Number(opsi.durasi ?? sfx.durasiDefault));
  const jitterAcak = opsi.acak ? 1 + (Math.random() * 0.08 - 0.04) : 1;
  const pitch = Math.max(0.45, Math.min(2.2, Number(opsi.pitch ?? 1) * jitterAcak));
  const volume = Math.max(0.1, Math.min(1.5, Number(opsi.volume ?? 1)));
  const sr = ctx.sampleRate || 48000;
  const buf = ctx.createBuffer(1, Math.floor(sr * dur), sr);
  const d = buf.getChannelData(0);

  let fase = 0;
  let fase2 = 0;
  let lpNoise = 0;

  for (let i = 0; i < d.length; i++) {
    const t = i / sr;
    const p = t / dur;
    let env = Math.sin(Math.PI * Math.min(1, p * 4)) * Math.pow(1 - p, 1.35);
    let freq = (sfx.frekAwal + (sfx.frekAkhir - sfx.frekAwal) * p) * pitch;

    // Karakter unik tiap kategori SFX
    if (sfx.sintesis === 'komedi') {
      freq *= 1 + Math.sin(p * Math.PI * 6) * 0.16;
      env = Math.pow(Math.max(0, 1 - p), 0.9) * Math.min(1, p * 18);
    } else if (sfx.sintesis === 'ui') {
      env = Math.exp(-p * 6.5) * Math.min(1, p * 25);
    } else if (sfx.sintesis === 'fantasi') {
      freq *= 1 + Math.sin(p * Math.PI * 3) * 0.08;
      env = Math.sin(Math.PI * p) * (0.7 + 0.3 * Math.sin(t * 18));
    } else if (sfx.sintesis === 'alam' || sfx.sintesis === 'kota') {
      env = Math.sin(Math.PI * Math.min(1, p * 3)) * (0.65 + 0.35 * Math.sin(t * 5.2));
    } else if (sfx.sintesis === 'transisi') {
      env = Math.sin(Math.PI * p) * Math.pow(1 - Math.abs(p - 0.4), 0.8);
    }

    fase += (2 * Math.PI * freq) / sr;
    fase2 += (2 * Math.PI * freq * 1.5) / sr;

    const rawNoise = Math.random() * 2 - 1;
    lpNoise = lpNoise * 0.82 + rawNoise * 0.18;

    let sample = 0;
    if (sfx.noise) {
      const nadaCampur = Math.sin(fase) * 0.32 + Math.sin(fase2) * 0.12;
      sample = (sfx.sintesis === 'alam' ? lpNoise * 0.72 : rawNoise * 0.55) + nadaCampur;
    } else if (sfx.jenisGelombang === 'square') {
      sample = (Math.sin(fase) >= 0 ? 0.55 : -0.55) + Math.sin(fase2) * 0.2;
    } else if (sfx.jenisGelombang === 'triangle') {
      sample = (2 / Math.PI) * Math.asin(Math.sin(fase)) * 0.8 + Math.sin(fase2) * 0.2;
    } else {
      sample = Math.sin(fase) * 0.75 + Math.sin(fase2) * 0.25;
    }
    d[i] = sample * env * 0.36 * volume;
  }

  if (opsi.reverb && opsi.reverb !== 'kering') {
    const berGema = terapkanReverbRuang(d, sr, opsi.reverb);
    d.set(berGema);
  }
  terapkanFadeEdge(d, sr, 8, 12);
  return buf;
}

// Bangun suasana latar berlapis mulus dengan loop crossfade (mis. Pasar Pagi, Hujan di Warung)
export function buatBufferSuasanaBerlapis(ctx, suasanaId = 'suasana-pasar-pagi', durasiDetik = 8) {
  const preset = PRESET_SUASANA_BERLAPIS.find((p) => p.id === suasanaId) || PRESET_SUASANA_BERLAPIS[0];
  const sr = ctx.sampleRate || 48000;
  const dur = Math.max(3, Number(durasiDetik || 8));
  const totalSamp = Math.floor(sr * dur);
  const campuran = new Float32Array(totalSamp);

  for (const lap of preset.lapisan) {
    const jeda = Math.max(0, Number(lap.jedaUlang || 0));
    const panFaktor = 1 - Math.abs(Number(lap.pan || 0)) * 0.12;
    if (jeda <= 0.1) {
      const b = buatBufferEfek(ctx, lap.sfxId, { durasi: dur, volume: lap.volume * panFaktor });
      const arr = b.getChannelData(0);
      for (let i = 0; i < Math.min(totalSamp, arr.length); i++) campuran[i] += arr[i];
    } else {
      let t = 0.25;
      while (t < dur - 0.4) {
        const b = buatBufferEfek(ctx, lap.sfxId, { durasi: Math.min(1.4, dur - t), volume: lap.volume * panFaktor, acak: true });
        const arr = b.getChannelData(0);
        const startIdx = Math.floor(t * sr);
        for (let i = 0; i < arr.length && startIdx + i < totalSamp; i++) {
          campuran[startIdx + i] += arr[i];
        }
        t += jeda;
      }
    }
  }

  // Loop crossfade 0.4 detik agar perulangan suasana tanpa bunyi putus/klik
  const cfSamp = Math.min(Math.floor(totalSamp * 0.2), Math.round(sr * 0.4));
  const hasilLen = Math.max(1024, totalSamp - cfSamp);
  const out = ctx.createBuffer(1, hasilLen, sr);
  const dst = out.getChannelData(0);
  for (let i = 0; i < hasilLen; i++) {
    let val = campuran[i];
    if (i < cfSamp) {
      const t = i / cfSamp;
      val = campuran[i] * Math.sin(t * Math.PI * 0.5) + campuran[hasilLen + i] * Math.cos(t * Math.PI * 0.5);
    }
    dst[i] = Math.max(-0.92, Math.min(0.92, val * 0.72));
  }
  terapkanFadeEdge(dst, sr, 15, 15);
  return out;
}

// Render track musik prosedural 14 genre dengan struktur intro -> inti -> bridge -> outro & variasi seed
export function buatBufferMusik(ctx, trackId, durasiTarget = 10, opsi = {}) {
  const track = ambilTrackMusik(trackId);
  const bpm = Math.max(55, Math.min(175, Number(opsi.bpm || track.bpm || 100)));
  const intensitas = Number(opsi.intensitas ?? track.intensitas ?? 0.65);
  const kunci = Number(opsi.kunciNada || 0);
  const seed = Number(opsi.seed || track.seed || 2001);
  const dur = Math.max(2, Number(durasiTarget || 10));
  const sr = ctx.sampleRate || 48000;
  const strukturOtomatis = opsi.strukturOtomatis !== false && dur >= 6;
  const modeHemat = Boolean(opsi.modeHemat);

  const buf = ctx.createBuffer(1, Math.floor(sr * dur), sr);
  const out = buf.getChannelData(0);

  const detikPerKetuk = 60 / bpm;
  const polaDasar =
    track.gayaRitme === 'keroncong'
      ? [0, 4, 2, 4, 3, 5, 4, 2]
      : track.gayaRitme === 'nusantara' || track.gayaRitme === 'jaipong'
        ? [0, 1, 3, 4, 3, 1, 4, 0]
        : track.gayaRitme === 'jazz'
          ? [0, 2, 4, 6, 3, 5, 4, 2]
          : track.gayaRitme === 'horor'
            ? [0, 1, 0, 3, 4, 1, 2, 0]
            : [0, 2, 4, 2, 3, 4, 5, 4];

  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const variasi = Array.from({ length: 16 }, () => Math.floor(rand() * 5));

  let faseMelodi = 0;
  let faseHarmoni = 0;
  let faseBass = 0;
  const ins = track.instrumen || 'akustik';

  for (let i = 0; i < out.length; i++) {
    const t = i / sr;
    const pTotal = t / dur;

    // Struktur bagian musik: intro (0..0.14), inti (0.14..0.62), bridge (0.62..0.82), outro (0.82..1.0)
    let skalaBagian = 1.0;
    let geserBagian = 0;
    let aktifPerkusi = !modeHemat;
    if (strukturOtomatis) {
      if (pTotal < 0.14) {
        skalaBagian = 0.55 + (pTotal / 0.14) * 0.35;
        aktifPerkusi = false;
      } else if (pTotal >= 0.62 && pTotal < 0.82) {
        skalaBagian = 0.82;
        geserBagian = 2; // Bridge berpindah ke tingkat IV/III skala
      } else if (pTotal >= 0.82) {
        const pOutro = (pTotal - 0.82) / 0.18;
        skalaBagian = Math.max(0.08, 1 - pOutro * 0.9);
        aktifPerkusi = pOutro < 0.5;
      }
    }

    const langkahPerDetik = track.gayaRitme === 'ambient' || track.gayaRitme === 'sinematik' ? 1 : 2;
    const subKetukDur = detikPerKetuk / langkahPerDetik;
    const ketuk = Math.floor(t / subKetukDur);
    const fraksiKetuk = (t % subKetukDur) / subKetukDur;

    // Pada akhir lagu (5% terakhir), mendarat pada nada dasar (resolusi akhir rapi)
    const nadaIdx =
      strukturOtomatis && pTotal > 0.93
        ? 0
        : (polaDasar[ketuk % polaDasar.length] + variasi[ketuk % variasi.length] + geserBagian) % 7;

    const freqMelodi = ambilFrekuensiSkala(track.skala, track.nadaDasar + kunci, nadaIdx);
    const freqHarmoni = ambilFrekuensiSkala(track.skala, track.nadaDasar + kunci, nadaIdx + 2);
    const freqBass = ambilFrekuensiSkala(track.skala, track.nadaDasar + kunci - 24, ((ketuk >> 2) + geserBagian) % 4);

    faseMelodi += (2 * Math.PI * freqMelodi) / sr;
    faseHarmoni += (2 * Math.PI * freqHarmoni) / sr;
    faseBass += (2 * Math.PI * freqBass) / sr;

    const envMelodi =
      ins === 'ambient' || ins === 'strings' || ins === 'pad-gelap'
        ? 0.55 + 0.45 * Math.sin(Math.PI * fraksiKetuk)
        : Math.exp(-fraksiKetuk * (ins === 'keroncong' || ins === 'celesta' ? 5.5 : 4.2));

    let gelMelodi = Math.sin(faseMelodi);
    if (ins === 'gamelan' || ins === 'celesta') {
      gelMelodi = Math.sin(faseMelodi) * 0.65 + Math.sin(faseMelodi * 2.41) * 0.25 + Math.sin(faseMelodi * 3.85) * 0.1;
    } else if (ins === 'kendang') {
      gelMelodi = Math.sin(faseMelodi) * 0.55 + Math.sin(faseMelodi * 1.98) * 0.35;
    } else if (ins === 'keroncong' || ins === 'akustik') {
      gelMelodi = Math.sin(faseMelodi) * 0.6 + Math.sin(faseMelodi * 2) * 0.28 + Math.sin(faseMelodi * 3) * 0.12;
    } else if (ins === 'gitar-rock' || ins === 'synth') {
      gelMelodi = Math.tanh((Math.sin(faseMelodi) + 0.45 * Math.sin(faseHarmoni)) * 1.6) * 0.7;
    } else if (ins === 'epiano' || ins === 'jazz-piano') {
      gelMelodi = Math.sin(faseMelodi) * 0.55 + Math.sin(faseHarmoni) * 0.35 + Math.sin(faseMelodi * 2) * 0.12;
    } else if (ins === 'square') {
      gelMelodi = gelMelodi >= 0 ? 0.48 : -0.48;
    }

    const harm = modeHemat ? 0 : Math.sin(faseHarmoni) * 0.12;
    const bass = Math.sin(faseBass) * 0.3;

    // Pola perkusi khas genre (kendang/koplo/lofi/pop)
    let perkusi = 0;
    if (aktifPerkusi) {
      const polaKick =
        track.gayaRitme === 'koplo'
          ? fraksiKetuk < 0.22
          : track.gayaRitme === 'jaipong'
            ? ketuk % 3 !== 1 && fraksiKetuk < 0.2
            : ketuk % 2 === 0 && fraksiKetuk < 0.22;
      if (polaKick) {
        const fDrum = track.gayaRitme === 'jaipong' || track.gayaRitme === 'koplo' ? 92 : 58;
        perkusi = Math.sin(2 * Math.PI * fDrum * fraksiKetuk) * (1 - fraksiKetuk * 4) * 0.24;
      }
    }

    out[i] = (gelMelodi * envMelodi * 0.32 + harm + bass + perkusi) * intensitas * skalaBagian;
  }

  terapkanFadeEdge(out, sr, 12, 18);
  return buf;
}

// Potong & buat loop crossfade 0.3 - 1.0 detik untuk musik unggahan pengguna (MP3/WAV/OGG)
export function potongLoopMulus(ctx, audioBuffer, durasiPotong = 16, crossfadeDetik = 0.5) {
  if (!audioBuffer) return null;
  const sr = audioBuffer.sampleRate || 48000;
  const maksSamp = Math.min(audioBuffer.length, Math.max(sr * 2, Math.floor(durasiPotong * sr)));
  const cfSamp = Math.min(Math.floor(maksSamp * 0.25), Math.round(sr * Math.min(1.0, Math.max(0.3, crossfadeDetik))));
  const outLen = Math.max(1024, maksSamp - cfSamp);
  const src = audioBuffer.getChannelData(0);
  const out = ctx.createBuffer(1, outLen, sr);
  const dst = out.getChannelData(0);
  for (let i = 0; i < outLen; i++) {
    if (i < cfSamp) {
      const t = i / cfSamp;
      dst[i] = src[i] * Math.sin(t * Math.PI * 0.5) + src[outLen + i] * Math.cos(t * Math.PI * 0.5);
    } else {
      dst[i] = src[i];
    }
  }
  terapkanFadeEdge(dst, sr, 12, 14);
  return out;
}

export function ekstrakPuncakGelombang(audioBuffer, jumlahBatang = 48) {
  if (!audioBuffer) return new Array(jumlahBatang).fill(0.2);
  const data = audioBuffer.getChannelData(0);
  const langkah = Math.max(1, Math.floor(data.length / jumlahBatang));
  const hasil = [];
  for (let i = 0; i < jumlahBatang; i++) {
    let maks = 0;
    const awal = i * langkah;
    const akhir = Math.min(data.length, awal + langkah);
    for (let j = awal; j < akhir; j += Math.max(1, Math.floor(langkah / 16))) {
      const v = Math.abs(data[j]);
      if (v > maks) maks = v;
    }
    hasil.push(Number(Math.min(1, maks * 2.2).toFixed(2)));
  }
  return hasil;
}
