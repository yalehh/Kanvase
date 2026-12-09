// Komponen Topbar Tetap + Menu Hamburger Responsif di HP
import { bacaPengaturan, tulisPengaturan } from '../lib/storage.js';
import { bukaPencarianGlobal } from './pencarian-global.js';
import { bukaModalProyekBaru } from './modal.js';

const MENU_UTAMA = [
  { rute: '#/beranda', label: 'Beranda' },
  { rute: '#/proyek', label: 'Proyek Saya' },
  { rute: '#/galeri-gaya', label: 'Galeri Gaya' },
  { rute: '#/semua-tool', label: 'Semua Tool' },
  { rute: '#/aset', label: 'Gudang Aset' },
  { rute: '#/pengaturan', label: 'Pengaturan' }
];

export function terapkanTema(tema) {
  document.documentElement.setAttribute('data-tema', tema);
  tulisPengaturan('tema', tema);
}

export function ambilTemaSaatIni() {
  return document.documentElement.getAttribute('data-tema') || bacaPengaturan('tema', 'terang');
}

export function renderTopbar(ruteAktif = '#/beranda') {
  const root = document.getElementById('topbar-root');
  if (!root) return;

  const tema = ambilTemaSaatIni();
  const navLinks = MENU_UTAMA.map((m) => {
    const aktif = ruteAktif === m.rute || (m.rute === '#/proyek' && ruteAktif.startsWith('#/proyek/'));
    return `<a href="${m.rute}" class="topbar-link" ${aktif ? 'aria-current="page"' : ''}>${m.label}</a>`;
  }).join('');

  root.innerHTML = `
    <div class="topbar-inner">
      <a href="#/beranda" class="topbar-brand" aria-label="Kanvas Cerita Beranda">
        <span class="topbar-logo-kotak" aria-hidden="true">KC</span>
        <span>Kanvas Cerita</span>
      </a>

      <nav class="topbar-nav" aria-label="Navigasi utama">
        ${navLinks}
      </nav>

      <div class="topbar-aksi">
        <button type="button" class="btn btn-kecil" id="btn-cari-global" aria-label="Cari tool (Ctrl+K)">
          <span aria-hidden="true">🔍</span>
          <span class="topbar-cari-teks">Cari</span>
          <kbd class="topbar-cari-kbd">Ctrl+K</kbd>
        </button>

        <button type="button" class="btn btn-kecil btn-ikon" id="btn-toggle-tema" aria-label="Ubah tema terang atau gelap" title="Ubah tema">
          <span aria-hidden="true">${tema === 'gelap' ? '☀️' : '🌙'}</span>
        </button>

        <button type="button" class="btn btn-utama btn-kecil" id="btn-proyek-baru-topbar">
          + <span class="btn-proyek-teks-panjang">Proyek Baru</span>
        </button>

        <button type="button" class="btn btn-kecil btn-ikon topbar-menu-btn" id="btn-menu-hp" aria-label="Buka menu navigasi" aria-expanded="false">
          ☰
        </button>
      </div>
    </div>
  `;

  root.querySelector('#btn-cari-global').addEventListener('click', bukaPencarianGlobal);
  root.querySelector('#btn-proyek-baru-topbar').addEventListener('click', () => bukaModalProyekBaru());

  root.querySelector('#btn-toggle-tema').addEventListener('click', () => {
    const baru = ambilTemaSaatIni() === 'gelap' ? 'terang' : 'gelap';
    terapkanTema(baru);
    renderTopbar(window.location.hash || '#/beranda');
  });

  root.querySelector('#btn-menu-hp').addEventListener('click', () => bukaDrawerHp(ruteAktif));
}

function bukaDrawerHp(ruteAktif) {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;
  modalRoot.innerHTML = '';

  const backdrop = document.createElement('div');
  backdrop.className = 'drawer-backdrop';
  const panel = document.createElement('nav');
  panel.className = 'drawer-panel';
  panel.setAttribute('aria-label', 'Menu navigasi ponsel');

  const kepala = document.createElement('div');
  kepala.style.display = 'flex';
  kepala.style.justifyContent = 'space-between';
  kepala.style.alignItems = 'center';
  kepala.innerHTML = `<strong>Menu Studio</strong>`;

  const tutupBtn = document.createElement('button');
  tutupBtn.type = 'button';
  tutupBtn.className = 'btn btn-kecil btn-ikon';
  tutupBtn.setAttribute('aria-label', 'Tutup menu');
  tutupBtn.textContent = '✕';
  kepala.appendChild(tutupBtn);
  panel.appendChild(kepala);

  for (const m of MENU_UTAMA) {
    const a = document.createElement('a');
    a.href = m.rute;
    a.className = 'btn';
    a.style.justifyContent = 'flex-start';
    if (ruteAktif === m.rute) a.classList.add('btn-sorot');
    a.textContent = m.label;
    a.addEventListener('click', () => {
      modalRoot.innerHTML = '';
    });
    panel.appendChild(a);
  }

  const tutup = () => {
    modalRoot.innerHTML = '';
  };
  tutupBtn.addEventListener('click', tutup);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) tutup();
  });

  backdrop.appendChild(panel);
  modalRoot.appendChild(backdrop);
  tutupBtn.focus();
}
