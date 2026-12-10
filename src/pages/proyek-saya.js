// Halaman Proyek Saya (#/proyek): daftar proyek, pencarian, filter status, dan impor JSON/ZIP
import {
  daftarProyek,
  duplikatProyek,
  hapusProyek,
  ubahNama,
  imporProyekJson
} from '../lib/proyek.js';
import { imporPaketZip } from '../lib/ekspor/mesin.js';
import { buatChipFilter } from '../components/chip-filter.js';
import { bukaDialogKonfirmasi, bukaModal, bukaModalProyekBaru } from '../components/modal.js';
import { tampilkanToast } from '../components/toast.js';
import { navigasiKe } from '../router.js';

function warnaDariJudul(judul = '') {
  const palet = ['#E4572E', '#1F7A8C', '#F6C85F', '#264653', '#8C4A27', '#3D5A80', '#588157'];
  let hash = 0;
  for (let i = 0; i < judul.length; i++) hash = (hash * 31 + judul.charCodeAt(i)) | 0;
  return palet[Math.abs(hash) % palet.length];
}

export async function renderProyekSaya(kontainer) {
  let filterStatus = 'semua';
  let kataCari = '';

  kontainer.innerHTML = `
    <div class="kepala-bagian">
      <div>
        <h1>Karya Saya & Proyek</h1>
        <p class="teks-sekunder">Kelola seluruh karya template satu klik, draf, dan video yang tersimpan lokal di browser ini.</p>
      </div>
      <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
        <label class="btn" style="cursor:pointer;">
          📥 Impor JSON / ZIP
          <input type="file" id="input-impor-proyek" accept=".json,.zip" class="sr-only" />
        </label>
        <button type="button" class="btn btn-utama" id="btn-proyek-baru-halaman">+ Proyek Baru</button>
      </div>
    </div>

    <div class="kartu" style="margin-bottom:1.5rem; display:flex; flex-wrap:wrap; gap:1rem; align-items:center; justify-content:space-between;">
      <input id="cari-proyek-input" class="input" type="search" placeholder="Cari judul atau topik proyek..." style="max-width:340px;" aria-label="Cari proyek" />
      <div id="filter-status-proyek"></div>
    </div>

    <div id="grid-proyek-saya" class="grid-3">
      <div class="skeleton"></div>
      <div class="skeleton"></div>
      <div class="skeleton"></div>
    </div>
  `;

  kontainer.querySelector('#btn-proyek-baru-halaman').addEventListener('click', () => bukaModalProyekBaru());

  const muatGrid = async () => {
    const semua = await daftarProyek();
    const q = kataCari.trim().toLowerCase();
    const terfilter = semua.filter((p) => {
      const cocokStatus = filterStatus === 'semua' || p.status === filterStatus;
      const cocokKata =
        !q || p.judul.toLowerCase().includes(q) || (p.ide?.topik || '').toLowerCase().includes(q);
      return cocokStatus && cocokKata;
    });

    const grid = kontainer.querySelector('#grid-proyek-saya');
    grid.innerHTML = '';

    if (terfilter.length === 0) {
      grid.innerHTML = `
        <div class="keadaan-kosong" style="grid-column:1 / -1;">
          <div style="font-size:2rem;" aria-hidden="true">📂</div>
          <h3>${semua.length === 0 ? 'Belum ada proyek' : 'Tidak ada proyek yang cocok'}</h3>
          <p class="teks-sekunder">Buat proyek baru atau impor berkas JSON / ZIP cadanganmu.</p>
        </div>
      `;
      return;
    }

    for (const p of terfilter) {
      const warna = warnaDariJudul(p.judul);
      const kartu = document.createElement('article');
      kartu.className = 'kartu';
      kartu.style.display = 'flex';
      kartu.style.flexDirection = 'column';
      kartu.style.gap = '0.85rem';
      kartu.innerHTML = `
        <div style="height:86px; border-radius:10px; border:2px solid var(--warna-garis); background:${warna}; color:#FFFFFF; padding:0.75rem; display:flex; align-items:flex-end; justify-content:space-between;">
          <strong style="font-family:var(--font-judul); font-size:1.1rem; text-shadow:1px 1px 0 #1B1815;">${p.judul.slice(0, 32)}</strong>
          <span class="mono" style="font-size:0.75rem; background:rgba(0,0,0,0.45); padding:2px 6px; border-radius:6px;">${p.pengaturan?.rasio || '9:16'}</span>
        </div>
        <div class="meta-teks">
          <span>${p.status.toUpperCase()}</span>
          <span aria-hidden="true">·</span>
          <span class="tabular">Langkah ${p.langkahTerakhir}/5</span>
          <span aria-hidden="true">·</span>
          <span class="tabular">${new Date(p.diubah).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</span>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:0.4rem;">
          <button type="button" class="btn btn-kecil btn-utama" data-aksi="buka">Buka</button>
          <button type="button" class="btn btn-kecil" data-aksi="rename">Ganti nama</button>
          <button type="button" class="btn btn-kecil" data-aksi="duplikat">Duplikat</button>
          <button type="button" class="btn btn-kecil btn-bahaya" data-aksi="hapus">Hapus</button>
        </div>
      `;

      kartu.querySelector('[data-aksi="buka"]').addEventListener('click', () => {
        navigasiKe(`#/proyek/${p.id}/langkah/${p.langkahTerakhir}`);
      });

      kartu.querySelector('[data-aksi="duplikat"]').addEventListener('click', async () => {
        await duplikatProyek(p.id);
        tampilkanToast(`Proyek "${p.judul}" diduplikat.`, 'sukses');
        muatGrid();
      });

      kartu.querySelector('[data-aksi="hapus"]').addEventListener('click', async () => {
        const ya = await bukaDialogKonfirmasi({
          judul: 'Hapus Proyek',
          pesan: `Yakin ingin menghapus proyek "${p.judul}"? Tindakan ini tidak bisa dibatalkan.`,
          labelYa: 'Hapus Permanen',
          bahaya: true
        });
        if (ya) {
          await hapusProyek(p.id);
          tampilkanToast('Proyek dihapus.');
          muatGrid();
        }
      });

      kartu.querySelector('[data-aksi="rename"]').addEventListener('click', () => {
        const form = document.createElement('form');
        form.innerHTML = `
          <div class="bidang">
            <label class="label-bidang" for="input-rename-proyek">Nama Baru</label>
            <input id="input-rename-proyek" class="input" value="${p.judul.replace(/"/g, '')}" required />
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.5rem; margin-top:1rem;">
            <button type="submit" class="btn btn-utama">Simpan</button>
          </div>
        `;
        const tutup = bukaModal({ judul: 'Ganti Nama Proyek', isiNode: form, lebarMaks: 420 });
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const baru = form.querySelector('#input-rename-proyek').value.trim();
          if (baru) {
            await ubahNama(p.id, baru);
            tutup();
            tampilkanToast('Nama proyek diperbarui.', 'sukses');
            muatGrid();
          }
        });
      });

      grid.appendChild(kartu);
    }
  };

  kontainer.querySelector('#filter-status-proyek').appendChild(
    buatChipFilter({
      daftar: [
        { id: 'semua', nama: 'Semua' },
        { id: 'draf', nama: 'Draf' },
        { id: 'produksi', nama: 'Produksi' },
        { id: 'selesai', nama: 'Selesai' }
      ],
      aktifId: 'semua',
      labelAria: 'Filter status proyek',
      onPilih: (id) => {
        filterStatus = id;
        muatGrid();
      }
    })
  );

  kontainer.querySelector('#cari-proyek-input').addEventListener('input', (e) => {
    kataCari = e.target.value;
    muatGrid();
  });

  kontainer.querySelector('#input-impor-proyek').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      let hasil;
      if (file.name.toLowerCase().endsWith('.zip')) {
        hasil = await imporPaketZip(await file.arrayBuffer());
      } else {
        hasil = await imporProyekJson(await file.text());
      }
      tampilkanToast(`Proyek "${hasil.judul}" berhasil diimpor!`, 'sukses');
      muatGrid();
    } catch (err) {
      tampilkanToast(err.message || 'Gagal mengimpor berkas.', 'galat');
    }
    e.target.value = '';
  });

  await muatGrid();
}
