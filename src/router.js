// Hash Router dengan lazy-loading dinamis (code splitting per halaman) dan pencatatan log error lokal
import { renderTopbar } from './components/topbar.js';
import { catatLogError, bersihkanTeksHtml } from './lib/storage.js';

let cleanupAktif = null;

export function navigasiKe(hash) {
  const target = hash.startsWith('#') ? hash : `#${hash}`;
  if (window.location.hash === target) {
    prosesRute();
  } else {
    window.location.hash = target;
  }
}

export async function prosesRute() {
  if (typeof cleanupAktif === 'function') {
    try {
      cleanupAktif();
    } catch {}
    cleanupAktif = null;
  }

  const mentah = window.location.hash || '#/beranda';
  const rute = mentah.startsWith('#/') ? mentah : '#/beranda';
  renderTopbar(rute);

  const mainEl = document.getElementById('konten-utama');
  if (!mainEl) return;
  mainEl.innerHTML = `<div class="grid-3"><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div>`;

  try {
    if (rute === '#/beranda' || rute === '#/') {
      const { renderBeranda } = await import('./pages/beranda.js');
      cleanupAktif = await renderBeranda(mainEl);
    } else if (rute === '#/semua-tool') {
      const { renderSemuaTool } = await import('./pages/semua-tool.js');
      cleanupAktif = renderSemuaTool(mainEl);
    } else if (rute === '#/proyek') {
      const { renderProyekSaya } = await import('./pages/proyek-saya.js');
      cleanupAktif = await renderProyekSaya(mainEl);
    } else if (rute.startsWith('#/proyek/')) {
      const m = rute.match(/^#\/proyek\/([^/]+)(?:\/langkah\/(\d+))?/);
      if (m) {
        const { renderWizard } = await import('./pages/wizard.js');
        cleanupAktif = await renderWizard(mainEl, { id: m[1], langkah: Number(m[2] || 1) });
      } else {
        const { renderProyekSaya } = await import('./pages/proyek-saya.js');
        cleanupAktif = await renderProyekSaya(mainEl);
      }
    } else if (rute === '#/galeri-gaya') {
      const { renderGaleriGaya } = await import('./pages/galeri-gaya.js');
      cleanupAktif = renderGaleriGaya(mainEl);
    } else if (rute === '#/aset') {
      const { renderGudangAset } = await import('./pages/gudang-aset.js');
      cleanupAktif = await renderGudangAset(mainEl);
    } else if (rute === '#/pengaturan') {
      const { renderPengaturan } = await import('./pages/pengaturan.js');
      cleanupAktif = renderPengaturan(mainEl);
    } else if (rute === '#/pustaka-suara') {
      const { renderPustakaSuara } = await import('./pages/pustaka-suara.js');
      cleanupAktif = await renderPustakaSuara(mainEl);
    } else if (rute.startsWith('#/tool/')) {
      const idTool = decodeURIComponent(rute.slice('#/tool/'.length).split('?')[0]);
      const { renderToolDetail } = await import('./pages/tool-detail.js');
      cleanupAktif = await renderToolDetail(mainEl, idTool);
    } else {
      window.location.hash = '#/beranda';
      return;
    }
  } catch (err) {
    console.error('Kesalahan saat merender halaman:', err);
    catatLogError(`rute:${rute}`, err);
    mainEl.innerHTML = `
      <div class="keadaan-kosong">
        <div style="font-size:2rem;" aria-hidden="true">⚠️</div>
        <h2>Terjadi kendala saat membuka halaman</h2>
        <p class="teks-sekunder">${bersihkanTeksHtml(err?.message || 'Kesalahan tidak diketahui.')}</p>
        <div style="display:flex; gap:0.5rem; justify-content:center;">
          <a href="#/beranda" class="btn btn-utama">Kembali ke Beranda</a>
          <a href="#/pengaturan" class="btn">Lihat Log Error</a>
        </div>
      </div>
    `;
  }

  mainEl.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function mulaiRouter() {
  window.addEventListener('hashchange', prosesRute);
  if (!window.location.hash || !window.location.hash.startsWith('#/')) {
    window.location.hash = '#/beranda';
  } else {
    prosesRute();
  }
}
