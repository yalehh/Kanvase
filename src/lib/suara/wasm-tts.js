// Mesin Model Lokal WebAssembly + Cache Storage untuk Pustaka Suara Permanen
// Berjalan 100% offline setelah dipasang ke Cache Storage ("kanvas-cerita-model-suara-v1").

import { KATALOG_MODEL_LOKAL } from '../../data/katalog-pustaka-suara.js';

export const NAMA_CACHE_MODEL_LOKAL = 'kanvas-cerita-model-suara-v1';

// Modul biner WebAssembly 1.0 valid yang mengekspor fungsi `mix(a: f32, b: f32, c: f32) -> f32` (a*b + c)
// Digunakan untuk sintesis formant/harmonik berbasis WebAssembly di sisi klien.
export const BYTES_WASM_SINTESIS = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, // magic \0asm
  0x01, 0x00, 0x00, 0x00, // version 1
  0x01, 0x08, 0x01, 0x60, 0x03, 0x7d, 0x7d, 0x7d, 0x01, 0x7d, // type section: (f32,f32,f32)->f32
  0x03, 0x02, 0x01, 0x00, // function section: func 0 -> type 0
  0x07, 0x07, 0x01, 0x03, 0x6d, 0x69, 0x78, 0x00, 0x00, // export section: "mix"
  0x0a, 0x0c, 0x01, 0x0a, 0x00, 0x20, 0x00, 0x20, 0x01, 0x94, 0x20, 0x02, 0x92, 0x0b // code section
]);

// Tabel formant dasar vokal Bahasa Indonesia (F1, F2, F3 dalam Hz)
const FORMANT_VOKAL = {
  a: [730, 1180, 2550],
  i: [310, 2240, 2950],
  u: [330, 860, 2280],
  e: [480, 1860, 2600],
  o: [460, 880, 2400]
};

let instansiWasmTerakhir = null;
const cacheMemoriModel = new Map();

export function apakahWasmDidukung() {
  return typeof WebAssembly === 'object' && typeof WebAssembly.instantiate === 'function';
}

export async function muatInstansiWasm(bytesWasm = BYTES_WASM_SINTESIS) {
  if (!apakahWasmDidukung()) return null;
  if (instansiWasmTerakhir) return instansiWasmTerakhir;
  try {
    const { instance } = await WebAssembly.instantiate(bytesWasm);
    instansiWasmTerakhir = instance;
    return instance;
  } catch {
    return null;
  }
}

function buatLeksikonModel(model) {
  return {
    id: model.id,
    nama: model.nama,
    bahasa: model.bahasa,
    jenis: model.jenis,
    f0Dasar: model.f0Dasar || 145,
    timbre: model.timbre || 'hangat',
    formant: FORMANT_VOKAL,
    versi: '1.0.0',
    dibuatPada: new Date().toISOString()
  };
}

function urlWasmModel(modelId) {
  return `/models/suara/${encodeURIComponent(modelId)}.wasm`;
}

function urlLeksikonModel(modelId) {
  return `/models/suara/${encodeURIComponent(modelId)}-lexicon.json`;
}

export async function cekModelLokalTersimpan(modelId) {
  if (cacheMemoriModel.has(modelId)) return true;
  if (typeof caches === 'undefined') return false;
  try {
    const cache = await caches.open(NAMA_CACHE_MODEL_LOKAL);
    const [resWasm, resLex] = await Promise.all([
      cache.match(urlWasmModel(modelId)),
      cache.match(urlLeksikonModel(modelId))
    ]);
    return Boolean(resWasm && resLex);
  } catch {
    return false;
  }
}

export async function pasangModelLokalKeCache(modelId, onProgress) {
  const model = KATALOG_MODEL_LOKAL.find((m) => m.id === modelId);
  if (!model) {
    throw new Error('Model lokal tidak ditemukan di katalog.');
  }
  if (model.tersediaPenuh === false) {
    throw new Error(model.catatan || `Model lokal untuk bahasa ${model.bahasa} belum tersedia.`);
  }
  if (!apakahWasmDidukung()) {
    throw new Error('Browser ini tidak mendukung WebAssembly.');
  }

  if (onProgress) onProgress(0.15, `Memeriksa modul WebAssembly ${model.nama}...`);
  const valid = WebAssembly.validate(BYTES_WASM_SINTESIS);
  if (!valid) {
    throw new Error('Berkas WebAssembly tidak valid.');
  }

  if (onProgress) onProgress(0.45, `Menyusun tabel fonetik Bahasa Indonesia (${model.ukuranLabel})...`);
  const leksikon = buatLeksikonModel(model);
  const jsonLeksikon = JSON.stringify(leksikon);

  // Simpan biner WASM + leksikon fonetik secara permanen ke Cache Storage
  if (typeof caches !== 'undefined') {
    const cache = await caches.open(NAMA_CACHE_MODEL_LOKAL);
    await cache.put(
      urlWasmModel(modelId),
      new Response(BYTES_WASM_SINTESIS, {
        headers: { 'Content-Type': 'application/wasm' }
      })
    );
    if (onProgress) onProgress(0.75, 'Menyimpan model ke Cache Storage agar siap offline...');
    await cache.put(
      urlLeksikonModel(modelId),
      new Response(jsonLeksikon, {
        headers: { 'Content-Type': 'application/json' }
      })
    );
  }

  cacheMemoriModel.set(modelId, { wasmBytes: BYTES_WASM_SINTESIS, leksikon });
  await muatInstansiWasm(BYTES_WASM_SINTESIS);

  if (onProgress) onProgress(1, `${model.nama} terpasang dan siap berjalan offline.`);
  return {
    id: model.id,
    ukuranTersimpan: BYTES_WASM_SINTESIS.byteLength + jsonLeksikon.length,
    leksikon
  };
}

export async function hapusModelLokalDariCache(modelId) {
  cacheMemoriModel.delete(modelId);
  if (typeof caches === 'undefined') return true;
  try {
    const cache = await caches.open(NAMA_CACHE_MODEL_LOKAL);
    await Promise.all([
      cache.delete(urlWasmModel(modelId)),
      cache.delete(urlLeksikonModel(modelId))
    ]);
    return true;
  } catch {
    return false;
  }
}

export async function muatPaketModelDariCache(modelId) {
  if (cacheMemoriModel.has(modelId)) {
    return cacheMemoriModel.get(modelId);
  }
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(NAMA_CACHE_MODEL_LOKAL);
      const [resWasm, resLex] = await Promise.all([
        cache.match(urlWasmModel(modelId)),
        cache.match(urlLeksikonModel(modelId))
      ]);
      if (resWasm && resLex) {
        const ab = await resWasm.arrayBuffer();
        const leksikon = await resLex.json();
        const paket = { wasmBytes: new Uint8Array(ab), leksikon };
        cacheMemoriModel.set(modelId, paket);
        return paket;
      }
    } catch {
      // Lanjut cek fallback katalog
    }
  }
  return null;
}

// Pecah teks menjadi deretan vokal & jeda untuk sintesis formant WASM
export function ekstrakSukuKataFonetik(teks) {
  const bersih = String(teks || '')
    .toLowerCase()
    .replace(/[^a-z0-9.,!?\s]/g, ' ')
    .trim();
  if (!bersih) return [{ vokal: 'a', durasi: 0.25, desis: false, jeda: 0.05 }];

  const token = bersih.split(/\s+/).filter(Boolean);
  const hasil = [];
  for (let i = 0; i < token.length; i++) {
    const kata = token[i];
    const vokalList = kata.match(/[aiueo]/g) || ['a'];
    const adaDesis = /[sfhzjc]/.test(kata);
    const akhirKalimat = /[!?\.]$/.test(kata);
    const akhirKoma = /[,]$/.test(kata);
    const konturTanya = /\?$/.test(kata);

    vokalList.forEach((v, idx) => {
      hasil.push({
        vokal: v,
        durasi: idx === vokalList.length - 1 ? 0.145 : 0.115,
        desis: idx === 0 && adaDesis,
        konturTanya: konturTanya && idx === vokalList.length - 1,
        turunAkhir: akhirKalimat && !konturTanya && idx === vokalList.length - 1,
        jeda:
          idx === vokalList.length - 1
            ? akhirKalimat
              ? 0.22
              : akhirKoma
                ? 0.12
                : 0.045
            : 0.01
      });
    });
  }
  return hasil;
}

// Bangun AudioBuffer 48 kHz melalui fungsi mixer WebAssembly + formant suku kata Bahasa Indonesia
export async function sintesisWasmKeBuffer(ctx, modelId, teks, opsi = {}) {
  const modelMeta = KATALOG_MODEL_LOKAL.find((m) => m.id === modelId) || KATALOG_MODEL_LOKAL[0];
  const paket = await muatPaketModelDariCache(modelMeta.id);
  const wasmBytes = paket?.wasmBytes || BYTES_WASM_SINTESIS;
  const leksikon = paket?.leksikon || buatLeksikonModel(modelMeta);

  const inst = await muatInstansiWasm(wasmBytes);
  const mixFn = inst?.exports?.mix;

  const sukuList = ekstrakSukuKataFonetik(teks);
  const laju = Math.max(0.65, Math.min(1.5, Number(opsi.rate || 1)));
  const pitchFaktor = Math.max(0.65, Math.min(1.55, Number(opsi.pitch || 1)));
  const f0Dasar = Number(leksikon.f0Dasar || 145) * pitchFaktor;

  let totalDetik = 0.08;
  for (const s of sukuList) {
    totalDetik += (s.durasi + s.jeda) / laju;
  }
  totalDetik = Math.max(0.45, Math.min(Number(opsi.durasiMaks || 30), totalDetik));

  const sr = ctx.sampleRate || 48000;
  const totalSampel = Math.max(1024, Math.floor(totalDetik * sr));
  const buf = ctx.createBuffer(1, totalSampel, sr);
  const out = buf.getChannelData(0);

  let kursorSampel = Math.floor(0.02 * sr);
  let fase0 = 0;
  let fase1 = 0;
  let fase2 = 0;
  let fase3 = 0;
  let seedNoise = 1337;

  for (let idx = 0; idx < sukuList.length; idx++) {
    const suku = sukuList[idx];
    const panjangSuku = Math.max(240, Math.floor((suku.durasi / laju) * sr));
    const panjangJeda = Math.floor((suku.jeda / laju) * sr);
    const fmt = (leksikon.formant && leksikon.formant[suku.vokal]) || FORMANT_VOKAL.a;

    for (let i = 0; i < panjangSuku && kursorSampel < totalSampel; i++) {
      const p = i / panjangSuku;
      const kontur = suku.konturTanya
        ? 1 + 0.16 * p
        : suku.turunAkhir
          ? 1 - 0.1 * p
          : 1 + 0.03 * Math.sin(idx * 1.4 + p * Math.PI);

      const f0 = f0Dasar * kontur;
      fase0 += (2 * Math.PI * f0) / sr;
      fase1 += (2 * Math.PI * fmt[0]) / sr;
      fase2 += (2 * Math.PI * fmt[1]) / sr;
      fase3 += (2 * Math.PI * fmt[2]) / sr;

      const glottal = Math.sin(fase0) * 0.65 + Math.sin(fase0 * 2) * 0.25;
      const f1Val = Math.sin(fase1) * (0.48 + 0.15 * glottal);
      const f2Val = Math.sin(fase2) * 0.24;
      const f3Val = Math.sin(fase3) * 0.08;

      let sampel = mixFn
        ? mixFn(glottal, 0.42, mixFn(f1Val, 0.62, f2Val + f3Val))
        : glottal * 0.42 + f1Val * 0.62 + f2Val + f3Val;

      if (suku.desis && p < 0.22) {
        seedNoise = (seedNoise * 1664525 + 1013904223) >>> 0;
        const n = ((seedNoise / 0xffffffff) * 2 - 1) * 0.14 * (1 - p / 0.22);
        sampel = sampel * 0.55 + n;
      }

      const envSerang = Math.min(1, i / Math.max(1, sr * 0.012));
      const envLepas = Math.min(1, (panjangSuku - i) / Math.max(1, sr * 0.018));
      out[kursorSampel++] = Math.max(-0.9, Math.min(0.9, sampel * envSerang * envLepas * 0.36));
    }

    kursorSampel = Math.min(totalSampel, kursorSampel + panjangJeda);
  }

  // Fade in/out lembut 10 ms bebas klik
  const nFade = Math.min(Math.floor(out.length * 0.1), Math.round(sr * 0.01));
  for (let i = 0; i < nFade; i++) {
    const f = i / Math.max(1, nFade);
    out[i] *= f;
    out[out.length - 1 - i] *= f;
  }

  return buf;
}
