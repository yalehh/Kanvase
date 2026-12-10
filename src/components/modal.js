// Komponen Dialog Modal dengan focus trap dan tombol Esc (pengganti alert/confirm bawaan)
import { buatProyek } from '../lib/proyek.js';
import { navigasiKe } from '../router.js';
import { tampilkanToast } from './toast.js';

export function bukaModal({ judul, isiNode, lebarMaks = 620, onTutup }) {
  const root = document.getElementById('modal-root');
  if (!root) return () => {};

  const fokusSebelumnya = document.activeElement;
  root.innerHTML = '';

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  const dialog = document.createElement('div');
  dialog.className = 'modal-kotak';
  dialog.style.maxWidth = `${lebarMaks}px`;
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'modal-judul-utama');

  const kepala = document.createElement('div');
  kepala.className = 'modal-kepala';
  const h2 = document.createElement('h2');
  h2.id = 'modal-judul-utama';
  h2.style.fontSize = '1.25rem';
  h2.textContent = judul;

  const btnTutup = document.createElement('button');
  btnTutup.type = 'button';
  btnTutup.className = 'btn btn-kecil btn-ikon';
  btnTutup.setAttribute('aria-label', 'Tutup dialog');
  btnTutup.textContent = '✕';

  kepala.append(h2, btnTutup);
  dialog.append(kepala, isiNode);
  backdrop.appendChild(dialog);
  root.appendChild(backdrop);

  const tutup = () => {
    document.removeEventListener('keydown', onKey);
    root.innerHTML = '';
    if (fokusSebelumnya && typeof fokusSebelumnya.focus === 'function') {
      fokusSebelumnya.focus();
    }
    if (onTutup) onTutup();
  };

  const onKey = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      tutup();
      return;
    }
    if (e.key === 'Tab') {
      const fokusabel = dialog.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      );
      if (fokusabel.length === 0) return;
      const pertama = fokusabel[0];
      const terakhir = fokusabel[fokusabel.length - 1];
      if (e.shiftKey && document.activeElement === pertama) {
        e.preventDefault();
        terakhir.focus();
      } else if (!e.shiftKey && document.activeElement === terakhir) {
        e.preventDefault();
        pertama.focus();
      }
    }
  };

  btnTutup.addEventListener('click', tutup);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) tutup();
  });
  document.addEventListener('keydown', onKey);

  // Fokuskan input pertama bila ada, atau tombol tutup di atas agar kepala dialog tetap terlihat
  setTimeout(() => {
    const pertamaInput = dialog.querySelector('input, select, textarea');
    (pertamaInput || btnTutup).focus();
    dialog.scrollTop = 0;
  }, 10);

  return tutup;
}

export function bukaDialogKonfirmasi({ judul = 'Konfirmasi', pesan, labelYa = 'Ya, Lanjutkan', bahaya = false }) {
  return new Promise((resolve) => {
    const box = document.createElement('div');
    box.style.display = 'flex';
    box.style.flexDirection = 'column';
    box.style.gap = '1rem';

    const p = document.createElement('p');
    p.textContent = pesan;

    const aksi = document.createElement('div');
    aksi.style.display = 'flex';
    aksi.style.justifyContent = 'flex-end';
    aksi.style.gap = '0.75rem';

    const btnBatal = document.createElement('button');
    btnBatal.type = 'button';
    btnBatal.className = 'btn';
    btnBatal.textContent = 'Batal';

    const btnYa = document.createElement('button');
    btnYa.type = 'button';
    btnYa.className = bahaya ? 'btn btn-bahaya' : 'btn btn-utama';
    btnYa.textContent = labelYa;

    aksi.append(btnBatal, btnYa);
    box.append(p, aksi);

    let selesai = false;
    const tutup = bukaModal({
      judul,
      isiNode: box,
      lebarMaks: 440,
      onTutup: () => {
        if (!selesai) resolve(false);
      }
    });

    btnBatal.addEventListener('click', () => {
      selesai = true;
      tutup();
      resolve(false);
    });
    btnYa.addEventListener('click', () => {
      selesai = true;
      tutup();
      resolve(true);
    });
  });
}

export function bukaModalProyekBaru(opsiAwal = {}) {
  const form = document.createElement('form');
  form.style.display = 'flex';
  form.style.flexDirection = 'column';
  form.style.gap = '1rem';

  form.innerHTML = `
    <div class="bidang">
      <label class="label-bidang" for="input-judul-proyek-baru">Judul Proyek (opsional)</label>
      <input id="input-judul-proyek-baru" class="input" type="text" placeholder="Contoh: Tips Hemat Anak Kos" value="${(opsiAwal.judul || '').replace(/"/g, '')}" />
    </div>
    <div class="grid-2" style="gap: 0.75rem;">
      <div class="bidang">
        <label class="label-bidang" for="select-rasio-baru">Rasio Video</label>
        <select id="select-rasio-baru" class="select">
          <option value="9:16" ${opsiAwal.rasio === '9:16' || !opsiAwal.rasio ? 'selected' : ''}>Vertikal 9:16 (Shorts/Reels/TikTok)</option>
          <option value="1:1" ${opsiAwal.rasio === '1:1' ? 'selected' : ''}>Persegi 1:1</option>
          <option value="16:9" ${opsiAwal.rasio === '16:9' ? 'selected' : ''}>Lanskap 16:9</option>
        </select>
      </div>
      <div class="bidang">
        <label class="label-bidang" for="select-durasi-baru">Target Durasi</label>
        <select id="select-durasi-baru" class="select">
          <option value="15">15 detik</option>
          <option value="30" selected>30 detik</option>
          <option value="60">60 detik</option>
          <option value="90">90 detik</option>
        </select>
      </div>
    </div>
    <div style="display:flex; justify-content:flex-end; gap:0.75rem; margin-top:0.25rem;">
      <button type="button" class="btn" id="btn-batal-proyek-baru">Batal</button>
      <button type="submit" class="btn btn-utama">Buat & Masuk ke Ide</button>
    </div>
  `;

  const tutup = bukaModal({ judul: 'Buat Proyek Video Baru', isiNode: form, lebarMaks: 500 });

  form.querySelector('#btn-batal-proyek-baru').addEventListener('click', tutup);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const judul = form.querySelector('#input-judul-proyek-baru').value.trim();
    const rasio = form.querySelector('#select-rasio-baru').value;
    const durasi = Number(form.querySelector('#select-durasi-baru').value);
    const proyek = await buatProyek({
      judul: judul || 'Proyek Baru',
      pengaturan: { rasio, durasi },
      ide: opsiAwal.ide || {}
    });
    tutup();
    tampilkanToast(`Proyek "${proyek.judul}" dibuat!`, 'sukses');
    navigasiKe(`#/proyek/${proyek.id}/langkah/1`);
  });
}
