// Titik masuk utama aplikasi web Kanvas Cerita
import { muatSemuaDataAwal } from './lib/data-loader.js';
import { mulaiRouter } from './router.js';
import { bukaPencarianGlobal } from './components/pencarian-global.js';
import { terapkanTema } from './components/topbar.js';
import { terapkanPreferensiAksesibilitas } from './pages/pengaturan.js';
import { inisialisasiPenyediaSceneBawaan } from './lib/scene-provider.js';
import { muatFontKustomDariAset } from './lib/pustaka-bersama.js';
import { bacaPengaturan, catatLogError } from './lib/storage.js';
import { tampilkanToast } from './components/toast.js';

async function inisialisasi() {
  // Daftarkan penyedia scene Tahap 7 sebelum merender pratinjau proyek apa pun
  inisialisasiPenyediaSceneBawaan();

  // Terapkan tema dan preferensi aksesibilitas (skala font, kontras tinggi, gerak minimal)
  const temaTersimpan = bacaPengaturan('tema', null);
  if (temaTersimpan) {
    terapkanTema(temaTersimpan);
  }
  terapkanPreferensiAksesibilitas();

  // Tangkap error tak terduga ke log error lokal (tersanitasi, tanpa API key)
  window.addEventListener('error', (ev) => {
    catatLogError('window.error', ev.error || ev.message);
  });
  window.addEventListener('unhandledrejection', (ev) => {
    catatLogError('promise.rejection', ev.reason);
  });

  // Pintasan keyboard global Ctrl+K / Cmd+K untuk pencarian tool & proyek
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      bukaPencarianGlobal();
    }
  });

  const mainEl = document.getElementById('konten-utama');
  if (mainEl) {
    mainEl.innerHTML = `
      <div class="grid-3" aria-busy="true" aria-label="Memuat studio Kanvas Cerita">
        <div class="skeleton"></div>
        <div class="skeleton"></div>
        <div class="skeleton"></div>
      </div>
    `;
  }

  try {
    await muatSemuaDataAwal();
    muatFontKustomDariAset().catch(() => {});
  } catch (err) {
    console.error('Gagal memuat data awal:', err);
    catatLogError('boot.data', err);
    if (mainEl) {
      mainEl.innerHTML = `
        <div class="keadaan-kosong">
          <h2>Gagal memuat data lokal</h2>
          <p class="teks-sekunder">Pastikan aplikasi dibuka lewat server HTTP (misalnya <code>npm run dev</code> atau <code>npx serve</code>).</p>
        </div>
      `;
    }
    return;
  }

  // Pengingat cadangan mingguan jika belum mencadangkan dalam 7 hari
  const pengingatAktif = bacaPengaturan('pengingat-cadang', true) !== false;
  const terakhirCadang = bacaPengaturan('terakhir-cadang', null);
  if (pengingatAktif && terakhirCadang) {
    const selisihHari = (Date.now() - new Date(terakhirCadang).getTime()) / (1000 * 60 * 60 * 24);
    if (selisihHari > 7) {
      setTimeout(() => {
        tampilkanToast('Pengingat mingguan: Unduh cadangan proyek .zip di menu Impor/Ekspor Proyek.', 'info');
      }, 2500);
    }
  }

  // Registrasi Service Worker PWA untuk dukungan offline & caching cangkang aplikasi
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  mulaiRouter();
}

inisialisasi();
