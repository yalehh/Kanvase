// Halaman Galeri Gaya (#/galeri-gaya): 62 gaya SVG dengan pratinjau animasi hover & kustomisasi
import {
  DAFTAR_GAYA,
  KELOMPOK_GAYA,
  ambilGayaFavorit,
  toggleGayaFavorit
} from '../lib/gaya.js';
import { buatChipFilter } from '../components/chip-filter.js';
import { buatSvgStringScene } from '../lib/renderer.js';
import { ambilDataSinkron } from '../lib/data-loader.js';
import { daftarProyek, simpanProyek } from '../lib/proyek.js';
import { bukaModal } from '../components/modal.js';
import { tampilkanToast } from '../components/toast.js';

export function renderGaleriGaya(kontainer) {
  let kelompokAktif = 'Semua';
  let kata = '';
  let hanyaFavorit = false;

  const katalog = ambilDataSinkron('katalog-tokoh') || [];
  const tokohContoh = katalog[3] || katalog[0];

  kontainer.innerHTML = `
    <div class="kepala-bagian">
      <div>
        <h1>Galeri Gaya Visual</h1>
        <p class="teks-sekunder">${DAFTAR_GAYA.length} gaya SVG murni tanpa gambar eksternal. Arahkan kursor atau fokus untuk melihat gerak.</p>
      </div>
    </div>

    <div class="kartu" style="margin-bottom:1.5rem; display:flex; flex-direction:column; gap:1rem;">
      <div style="display:flex; flex-wrap:wrap; gap:0.75rem; align-items:center;">
        <input id="cari-gaya-input" class="input" type="search" placeholder="Cari nama gaya (mis. Batik, Komik, Retro)..." style="max-width:340px;" aria-label="Cari gaya visual" />
        <label style="display:inline-flex; align-items:center; gap:0.4rem; font-weight:700; font-size:0.875rem;">
          <input type="checkbox" id="cek-fav-gaya" /> Hanya favorit
        </label>
      </div>
      <div id="chip-kelompok-gaya"></div>
    </div>

    <div id="grid-galeri-gaya" class="grid-kartu"></div>
  `;

  const grid = kontainer.querySelector('#grid-galeri-gaya');

  const renderGrid = () => {
    const favs = new Set(ambilGayaFavorit());
    const q = kata.trim().toLowerCase();
    const hasil = DAFTAR_GAYA.filter((g) => {
      if (kelompokAktif !== 'Semua' && g.kelompok !== kelompokAktif) return false;
      if (hanyaFavorit && !favs.has(g.id)) return false;
      if (q && !g.nama.toLowerCase().includes(q) && !g.kelompok.toLowerCase().includes(q)) return false;
      return true;
    });

    grid.innerHTML = '';
    if (hasil.length === 0) {
      grid.innerHTML = `<div class="keadaan-kosong" style="grid-column:1 / -1;"><p>Tidak ada gaya yang cocok.</p></div>`;
      return;
    }

    for (const gaya of hasil) {
      const kartu = document.createElement('article');
      kartu.className = 'kartu';
      kartu.style.padding = '0.85rem';
      kartu.style.display = 'flex';
      kartu.style.flexDirection = 'column';
      kartu.style.gap = '0.65rem';

      const previewBox = document.createElement('div');
      previewBox.style.height = '160px';
      previewBox.style.borderRadius = '10px';
      previewBox.style.overflow = 'hidden';
      previewBox.style.border = '2px solid var(--warna-garis)';

      const proyekMini = {
        pengaturan: { rasio: '1:1' },
        gaya,
        tokoh: tokohContoh ? [{ ...tokohContoh, id: 'contoh' }] : []
      };
      const sceneMini = {
        durasi: 4,
        latar: { preset: gaya.kelompok === 'Tradisional' ? 'desa' : 'rumah', warnaUtama: gaya.palet.latar, warnaAksen: gaya.palet.sorot },
        penempatan: tokohContoh ? [{ tokohId: 'contoh', x: 50, y: 62, skala: 1.5, pose: 'melambai', aksi: 'melambai', ekspresi: 'senang' }] : []
      };

      previewBox.innerHTML = buatSvgStringScene(sceneMini, proyekMini, 0.2, { modeRingan: true, idSuffix: gaya.id });

      // Animasi saat hover/focus
      let timerHover = null;
      const mulaiGerak = () => {
        let t = 0.2;
        clearInterval(timerHover);
        timerHover = setInterval(() => {
          t += 0.12;
          previewBox.innerHTML = buatSvgStringScene(sceneMini, proyekMini, t, { modeRingan: true, idSuffix: gaya.id });
        }, 80);
      };
      const hentiGerak = () => clearInterval(timerHover);
      kartu.addEventListener('mouseenter', mulaiGerak);
      kartu.addEventListener('mouseleave', hentiGerak);

      const isFav = favs.has(gaya.id);
      const info = document.createElement('div');
      info.innerHTML = `
        <div class="meta-teks"><span>${gaya.kelompok}</span> · <span>${gaya.font}</span></div>
        <h3 style="font-size:1rem; margin-top:0.2rem;">${gaya.nama}</h3>
        <div style="display:flex; gap:4px; margin-top:0.35rem;">
          ${[gaya.palet.latar, gaya.palet.utama, gaya.palet.sekunder, gaya.palet.sorot, gaya.palet.garis]
            .map((hex) => `<span style="width:16px; height:16px; border-radius:4px; border:1px solid var(--warna-garis); background:${hex};"></span>`)
            .join('')}
        </div>
      `;

      const aksi = document.createElement('div');
      aksi.style.display = 'flex';
      aksi.style.gap = '0.4rem';
      aksi.style.flexWrap = 'wrap';
      aksi.innerHTML = `
        <button type="button" class="btn btn-kecil btn-utama" data-aksi="pakai">Pakai di proyek</button>
        <button type="button" class="btn btn-kecil" data-aksi="fav" aria-pressed="${isFav}">${isFav ? '★ Favorit' : '☆ Favorit'}</button>
      `;

      aksi.querySelector('[data-aksi="fav"]').addEventListener('click', () => {
        toggleGayaFavorit(gaya.id);
        renderGrid();
      });

      aksi.querySelector('[data-aksi="pakai"]').addEventListener('click', () => {
        bukaModalPilihProyekUntukGaya(gaya);
      });

      kartu.append(previewBox, info, aksi);
      grid.appendChild(kartu);
    }
  };

  kontainer.querySelector('#chip-kelompok-gaya').appendChild(
    buatChipFilter({
      daftar: KELOMPOK_GAYA,
      aktifId: 'Semua',
      labelAria: 'Kelompok gaya visual',
      onPilih: (id) => {
        kelompokAktif = id;
        renderGrid();
      }
    })
  );

  kontainer.querySelector('#cari-gaya-input').addEventListener('input', (e) => {
    kata = e.target.value;
    renderGrid();
  });
  kontainer.querySelector('#cek-fav-gaya').addEventListener('change', (e) => {
    hanyaFavorit = e.target.checked;
    renderGrid();
  });

  renderGrid();
}

export async function bukaModalPilihProyekUntukGaya(gaya) {
  const proyekList = await daftarProyek();
  const box = document.createElement('div');
  if (proyekList.length === 0) {
    box.innerHTML = `<p>Belum ada proyek. Buat proyek baru terlebih dahulu untuk menerapkan gaya "${gaya.nama}".</p>`;
    bukaModal({ judul: 'Pakai Gaya di Proyek', isiNode: box, lebarMaks: 440 });
    return;
  }

  box.innerHTML = `
    <p style="margin-bottom:0.75rem;">Pilih proyek untuk menerapkan gaya <strong>${gaya.nama}</strong>:</p>
    <div style="display:flex; flex-direction:column; gap:0.5rem;">
      ${proyekList
        .map(
          (p) =>
            `<button type="button" class="btn" data-pid="${p.id}" style="justify-content:space-between;"><span>${p.judul}</span><span>Terapkan →</span></button>`
        )
        .join('')}
    </div>
  `;

  const tutup = bukaModal({ judul: 'Pakai Gaya di Proyek', isiNode: box, lebarMaks: 480 });
  box.querySelectorAll('[data-pid]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const p = proyekList.find((x) => x.id === btn.dataset.pid);
      if (p) {
        p.gaya = structuredClone(gaya);
        await simpanProyek(p);
        tutup();
        tampilkanToast(`Gaya "${gaya.nama}" diterapkan ke "${p.judul}"!`, 'sukses');
      }
    });
  });
}
