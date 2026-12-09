// Mesin Sintesis Web Audio Prosedural untuk Musik & 84 Efek Suara (real-time & offline)
import { ambilFrekuensiSkala, ambilTrackMusik } from './pustaka.js';

const GRUP_SFX = [
  ['UI & Transisi', ['Klik Tombol', 'Pop Gelembung', 'Whoosh Cepat', 'Geser Kartu', 'Ding Sukses', 'Notifikasi Lembut', 'Centang Tugas', 'Buka Panel', 'Tutup Panel', 'Sorot Pilihan', 'Tarik Lepas']],
  ['Komedi', ['Boing Pegas', 'Tawa Kartun', 'Poot Lucu Sopan', 'Trombone Sedih', 'Tada Kejutan', 'Plop Kocak', 'Slide Naik', 'Slide Turun', 'Bip Sensor', 'Pusing Berputar', 'Kedip Cepat']],
  ['Aksi', ['Benturan Ringan', 'Jatuh Kartun', 'Lompat Tinggi', 'Langkah Lari', 'Ledakan Kartun', 'Sinar Laser', 'Pukulan Angin', 'Meluncur Cepat', 'Perisai Tangkis', 'Bintang Berkilau']],
  ['Alam', ['Angin Sejuk', 'Rintik Hujan', 'Ombak Pantai', 'Kicau Burung', 'Jangkrik Malam', 'Gemericik Sungai', 'Daun Bergoyang', 'Guntur Jauh', 'Api Unggun', 'Tetesan Air']],
  ['Kota', ['Klakson Ramah', 'Langkah Kaki', 'Pintu Diketuk', 'Dering Telepon', 'Mesin Halus', 'Bel Sepeda', 'Kereta Lewat', 'Sirine Jauh', 'Ketikan Keyboard', 'Kamera Jepret']],
  ['Ruang Angkasa', ['Radar Orbit', 'Roket Meluncur', 'Sinyal Alien', 'Pintu Pesawat', 'Scan Komputer', 'Teleportasi', 'Bintang Jatuh', 'Denyut Energi', 'Panel Hologram', 'Alarm Stasiun']],
  ['Emosi', ['Drumroll Tegang', 'Sorak Penonton', 'Tepuk Tangan', 'Suspens Naik', 'Jantung Berdebar', 'Napas Lega', 'Kaget Tiba-tiba', 'Haru Lembut', 'Semangat Pagi', 'Kemenangan']],
  ['Dapur & Rumah', ['Dentingan Sendok', 'Minyak Mendesis', 'Pintu Kulkas', 'Air Mendidih', 'Piring Tertata', 'Blender Singkat', 'Ketukan Talenan', 'Korek Kompor', 'Tuang Minuman', 'Bel Rumah', 'Jam Dinding', 'Gunting Kertas']]
];

function slugify(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export const DAFTAR_EFEK_SUARA = (() => {
  const list = [];
  let idx = 0;
  for (const [kelompok, items] of GRUP_SFX) {
    for (const nama of items) {
      list.push({
        id: `sfx-${slugify(nama)}`,
        nama,
        kelompok,
        durasiDefault: kelompok === 'Alam' || kelompok === 'Emosi' ? 1.4 : 0.45,
        jenisGelombang: ['sine', 'triangle', 'square', 'sawtooth'][idx % 4],
        frekAwal: 220 + ((idx * 67) % 680),
        frekAkhir: 140 + ((idx * 43) % 520),
        noise: ['Alam', 'Dapur & Rumah', 'Aksi'].includes(kelompok) && idx % 2 === 1
      });
      idx++;
    }
  }
  return list;
})();

export const KELOMPOK_SFX = ['Semua', ...GRUP_SFX.map((g) => g[0])];

export function ambilEfekSuara(id) {
  return DAFTAR_EFEK_SUARA.find((s) => s.id === id) || DAFTAR_EFEK_SUARA[0];
}

// Render efek suara prosedural ke AudioBuffer agar identik di preview & OfflineAudioContext
export function buatBufferEfek(ctx, sfxId, opsi = {}) {
  const sfx = ambilEfekSuara(sfxId);
  const dur = Math.max(0.15, Number(opsi.durasi ?? sfx.durasiDefault));
  const pitch = Math.max(0.5, Number(opsi.pitch ?? 1));
  const sr = ctx.sampleRate;
  const buf = ctx.createBuffer(1, Math.floor(sr * dur), sr);
  const d = buf.getChannelData(0);

  let fase = 0;
  for (let i = 0; i < d.length; i++) {
    const t = i / sr;
    const p = t / dur;
    const env = Math.sin(Math.PI * Math.min(1, p * 4)) * Math.pow(1 - p, 1.4);
    const freq = (sfx.frekAwal + (sfx.frekAkhir - sfx.frekAwal) * p) * pitch;
    fase += (2 * Math.PI * freq) / sr;

    let sample = 0;
    if (sfx.noise) {
      sample = (Math.random() * 2 - 1) * 0.6 + Math.sin(fase) * 0.4;
    } else if (sfx.jenisGelombang === 'square') {
      sample = Math.sin(fase) >= 0 ? 0.6 : -0.6;
    } else if (sfx.jenisGelombang === 'triangle') {
      sample = (2 / Math.PI) * Math.asin(Math.sin(fase));
    } else {
      sample = Math.sin(fase);
    }
    d[i] = sample * env * 0.35;
  }
  return buf;
}

// Render track musik prosedural ke AudioBuffer dengan panjang durasi target (loop mulus)
export function buatBufferMusik(ctx, trackId, durasiTarget = 10, opsi = {}) {
  const track = ambilTrackMusik(trackId);
  const bpm = Number(opsi.bpm || track.bpm || 100);
  const intensitas = Number(opsi.intensitas ?? track.intensitas ?? 0.65);
  const kunci = Number(opsi.kunciNada || 0);
  const seed = Number(opsi.seed || track.seed || 1001);
  const dur = Math.max(2, Number(durasiTarget || 10));
  const sr = ctx.sampleRate;
  const buf = ctx.createBuffer(1, Math.floor(sr * dur), sr);
  const out = buf.getChannelData(0);

  const detikPerKetuk = 60 / bpm;
  const polaMelodi = [0, 2, 4, 2, 3, 4, 5, 4];
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const variasi = Array.from({ length: 16 }, () => Math.floor(rand() * 7));

  let faseMelodi = 0;
  let faseBass = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / sr;
    const ketuk = Math.floor(t / (detikPerKetuk * 0.5));
    const fraksiKetuk = (t % (detikPerKetuk * 0.5)) / (detikPerKetuk * 0.5);

    const nadaIdx = (polaMelodi[ketuk % polaMelodi.length] + variasi[ketuk % variasi.length]) % 7;
    const freqMelodi = ambilFrekuensiSkala(track.skala, track.nadaDasar + kunci, nadaIdx);
    const freqBass = ambilFrekuensiSkala(track.skala, track.nadaDasar + kunci - 24, (ketuk >> 2) % 4);

    faseMelodi += (2 * Math.PI * freqMelodi) / sr;
    faseBass += (2 * Math.PI * freqBass) / sr;

    const envMelodi = Math.exp(-fraksiKetuk * 4.5);
    let gelMelodi = Math.sin(faseMelodi);
    if (track.instrumen === 'square') gelMelodi = gelMelodi >= 0 ? 0.5 : -0.5;
    else if (track.instrumen === 'gamelan') {
      gelMelodi = Math.sin(faseMelodi) * 0.7 + Math.sin(faseMelodi * 2.41) * 0.3;
    }

    const bass = Math.sin(faseBass) * 0.35;
    // Drum kick lembut tiap ketukan genap
    const kick = ketuk % 2 === 0 && fraksiKetuk < 0.25 ? Math.sin(2 * Math.PI * 58 * fraksiKetuk) * (1 - fraksiKetuk * 4) * 0.25 : 0;

    out[i] = (gelMelodi * envMelodi * 0.32 + bass + kick) * intensitas;
  }
  return buf;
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
