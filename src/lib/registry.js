// Registry tool modular: membaca tools.json dan kategori.json tanpa hardcode di UI
import { ambilDataSinkron, muatData } from './data-loader.js';

export async function muatRegistry() {
  const [tools, kategori] = await Promise.all([muatData('tools'), muatData('kategori')]);
  return { tools, kategori };
}

export function semuaTool() {
  return ambilDataSinkron('tools') || [];
}

export function semuaKategori() {
  return ambilDataSinkron('kategori') || { tujuan: [], tahap: [] };
}

export function ambilTool(id) {
  return semuaTool().find((t) => t.id === id) || null;
}

export function cariDanFilterTool({ kata = '', tujuan = 'Semua', tahap = 'Semua' } = {}) {
  const q = kata.trim().toLowerCase();
  return semuaTool().filter((tool) => {
    const cocokKata =
      !q ||
      tool.nama.toLowerCase().includes(q) ||
      tool.deskripsi.toLowerCase().includes(q) ||
      tool.tahap.toLowerCase().includes(q);
    const cocokTujuan = tujuan === 'Semua' || (tool.kategori || []).includes(tujuan);
    const cocokTahap = tahap === 'Semua' || tool.tahap === tahap;
    return cocokKata && cocokTujuan && cocokTahap;
  });
}

export function kelompokkanPerTahap(daftar) {
  const { tahap } = semuaKategori();
  const urutan = tahap.filter((t) => t.id !== 'Semua').map((t) => t.id);
  const peta = new Map();
  for (const namaTahap of urutan) {
    peta.set(namaTahap, []);
  }
  for (const tool of daftar) {
    if (!peta.has(tool.tahap)) peta.set(tool.tahap, []);
    peta.get(tool.tahap).push(tool);
  }
  const hasil = [];
  for (const [namaTahap, items] of peta.entries()) {
    if (items.length > 0) {
      hasil.push({ tahap: namaTahap, tools: items });
    }
  }
  return hasil;
}

export function toolPilihanBeranda(jumlah = 6) {
  const prioritas = [
    'ruang-ide',
    'penguji-hook',
    'bengkel-tokoh',
    'panggung-gaya',
    'meja-subtitle',
    'pabrik-prompt'
  ];
  const daftar = semuaTool();
  const terpilih = prioritas
    .map((id) => daftar.find((t) => t.id === id))
    .filter(Boolean);
  return terpilih.slice(0, jumlah);
}
