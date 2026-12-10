// Halaman Detail Tool (#/tool/<id>): merutekan seluruh 41 tool aktif + alias URL dengan lazy-load dinamis
import { ambilTool } from '../lib/registry.js';
import { bacaPengaturan, tulisPengaturan } from '../lib/storage.js';

const ALIAS_TOOL = {
  'penghapus-latar': 'penghapus-latar-gambar',
  'tautan-bio': 'pembuat-tautan-bio',
  'pemecah-video': 'pemecah-video-panjang',
  'impor-ekspor': 'impor-ekspor-proyek'
};

const TOOL_IDE_RISET = new Set([
  'ruang-ide',
  'pemburu-tren',
  'penguji-hook',
  'peringkas-artikel',
  'bank-kutipan-fakta'
]);

const TOOL_NASKAH = new Set([
  'papan-cerita',
  'penulis-naskah',
  'pemoles-naskah',
  'pembuat-dialog',
  'pembuat-kuis-cepat',
  'skor-retensi'
]);

const TOOL_VISUAL_LAMA = new Set([
  'panggung-gaya',
  'bengkel-tokoh',
  'perpustakaan-pose',
  'animasi-teks-kinetik',
  'infografik-bergerak',
  'pembuat-latar'
]);

const TOOL_SUARA_SUB = new Set([
  'ruang-rekam-suara',
  'pembersih-audio',
  'gudang-efek-suara',
  'pencampur-musik',
  'penerjemah-dubbing',
  'meja-subtitle',
  'editor-srt',
  'video-lirik'
]);

const TOOL_TERBIT_LAMA = new Set(['pembuat-thumbnail', 'pabrik-prompt']);
const TOOL_PENERBITAN_8 = new Set(['caption-hashtag', 'jadwal-posting', 'pembuat-tautan-bio', 'catatan-performa']);
const TOOL_SKALA_8 = new Set(['mode-seri', 'brand-kit', 'pemecah-video-panjang', 'impor-ekspor-proyek']);

function catatFrekuensiTool(id) {
  try {
    const peta = bacaPengaturan('frekuensi-tool', {});
    peta[id] = (peta[id] || 0) + 1;
    tulisPengaturan('frekuensi-tool', peta);
  } catch {
    // Abaikan
  }
}

export async function renderToolDetail(kontainer, idMentah) {
  const id = ALIAS_TOOL[idMentah] || idMentah;
  if (id === 'pustaka-suara') {
    const { renderPustakaSuara } = await import('./pustaka-suara.js');
    return renderPustakaSuara(kontainer);
  }
  const tool = ambilTool(id);

  if (!tool) {
    kontainer.innerHTML = `
      <div class="keadaan-kosong">
        <div style="font-size:2.4rem;" aria-hidden="true">🧭</div>
        <h2>Tool tidak ditemukan</h2>
        <p class="teks-sekunder">Periksa kembali alamat atau jelajahi daftar lengkap tool di studio.</p>
        <a href="#/semua-tool" class="btn btn-utama">Kembali ke Semua Tool</a>
      </div>
    `;
    return;
  }

  catatFrekuensiTool(tool.id);

  kontainer.innerHTML = `
    <div style="margin-bottom:1.25rem; display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:0.75rem;">
      <div>
        <a href="#/semua-tool" class="topbar-link" style="display:inline-block; margin-bottom:0.5rem;">← Kembali ke Semua Tool</a>
        <div style="display:flex; align-items:center; gap:0.65rem; flex-wrap:wrap;">
          <span style="font-size:1.75rem;" aria-hidden="true">${tool.ikon}</span>
          <h1>${tool.nama}</h1>
          <span class="badge-aktif">Aktif</span>
        </div>
        <p class="teks-sekunder" style="margin-top:0.4rem; max-width:65ch;">${tool.deskripsi}</p>
        <div class="kartu-tag-grup" style="margin-top:0.55rem;">
          <span class="tag-kategori" style="background:var(--warna-sorot); color:var(--warna-sorot-teks);">${tool.tahap}</span>
          ${(tool.kategori || []).map((k) => `<span class="tag-kategori">${k}</span>`).join('')}
        </div>
      </div>
    </div>

    <div id="wadah-isi-tool"><div class="skeleton"></div></div>
  `;

  const wadah = kontainer.querySelector('#wadah-isi-tool');

  if (TOOL_IDE_RISET.has(tool.id)) {
    const { renderToolIdeRiset } = await import('./tools/ide-riset.js');
    return renderToolIdeRiset(wadah, tool.id);
  }
  if (TOOL_NASKAH.has(tool.id)) {
    const { renderToolNaskahCerita } = await import('./tools/naskah-cerita.js');
    return renderToolNaskahCerita(wadah, tool.id);
  }
  if (TOOL_VISUAL_LAMA.has(tool.id)) {
    const { renderToolVisual } = await import('./tools/visual-animasi.js');
    return renderToolVisual(wadah, tool.id);
  }
  if (tool.id === 'foto-jadi-gerak') {
    const { renderFotoJadiGerak } = await import('./tools/foto-jadi-gerak.js');
    return renderFotoJadiGerak(wadah);
  }
  if (tool.id === 'panel-komik') {
    const { renderPanelKomik } = await import('./tools/panel-komik.js');
    return renderPanelKomik(wadah);
  }
  if (tool.id === 'animator-logo') {
    const { renderAnimatorLogo } = await import('./tools/animator-logo.js');
    return renderAnimatorLogo(wadah);
  }
  if (tool.id === 'pembuat-karusel') {
    const { renderPembuatKarusel } = await import('./tools/pembuat-karusel.js');
    return renderPembuatKarusel(wadah);
  }
  if (tool.id === 'penghapus-latar-gambar') {
    const { renderPenghapusLatar } = await import('./tools/penghapus-latar.js');
    return renderPenghapusLatar(wadah);
  }
  if (TOOL_SUARA_SUB.has(tool.id)) {
    const { renderToolSuaraSubtitle } = await import('./tools/suara-subtitle.js');
    return renderToolSuaraSubtitle(wadah, tool.id);
  }
  if (TOOL_TERBIT_LAMA.has(tool.id)) {
    const { renderToolTerbitSkala } = await import('./tools/terbit-skala.js');
    return renderToolTerbitSkala(wadah, tool.id);
  }
  if (TOOL_PENERBITAN_8.has(tool.id)) {
    const { renderToolPenerbitan8 } = await import('./tools/penerbitan-8.js');
    return renderToolPenerbitan8(wadah, tool.id);
  }
  if (TOOL_SKALA_8.has(tool.id)) {
    const { renderToolSkala8 } = await import('./tools/skala-8.js');
    return renderToolSkala8(wadah, tool.id);
  }
  if (tool.id === 'gudang-aset') {
    const { renderGudangAset } = await import('./gudang-aset.js');
    return renderGudangAset(wadah);
  }
}
