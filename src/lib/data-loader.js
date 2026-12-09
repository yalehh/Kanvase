// Pemuat dan cache data JSON lokal agar berjalan di server statis maupun Vite build
const cacheData = new Map();

const DAFTAR_BERKAS = [
  'kategori',
  'tools',
  'template',
  'demo',
  'bank-ide',
  'tokoh-bagian',
  'katalog-tokoh',
  'format-prompt',
  'platform'
];

export async function muatData(nama) {
  if (cacheData.has(nama)) return cacheData.get(nama);
  const url = `/src/data/${nama}.json`;
  const resp = await fetch(url);
  if (!resp.ok) {
    throw new Error(`Gagal memuat data ${nama} (${resp.status})`);
  }
  const json = await resp.json();
  cacheData.set(nama, json);
  return json;
}

export async function muatSemuaDataAwal() {
  await Promise.all(DAFTAR_BERKAS.map((nama) => muatData(nama)));
}

export async function muatKatalogVisual() {
  return muatData('katalog-visual');
}

export function ambilDataSinkron(nama) {
  return cacheData.get(nama) || null;
}

export function setDataCache(nama, nilai) {
  cacheData.set(nama, nilai);
}
