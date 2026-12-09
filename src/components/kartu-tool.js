// Komponen Kartu Tool: ikon, nama, deskripsi, metadata kategori tanpa pil, status aktif/segera
import { navigasiKe } from '../router.js';

export function buatKartuTool(tool) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'kartu-tool';
  btn.setAttribute('aria-label', `Buka tool ${tool.nama}`);

  const kepala = document.createElement('div');
  kepala.className = 'kartu-tool-kepala';

  const ikon = document.createElement('span');
  ikon.className = 'kartu-tool-ikon';
  ikon.setAttribute('aria-hidden', 'true');
  ikon.textContent = tool.ikon || '🛠️';

  const status = document.createElement('span');
  status.className = tool.status === 'aktif' ? 'label-status label-aktif' : 'label-status';
  status.textContent = tool.status === 'aktif' ? 'Aktif' : 'Segera hadir';

  kepala.append(ikon, status);

  const judul = document.createElement('h3');
  judul.className = 'kartu-tool-judul';
  judul.textContent = tool.nama;

  const deskripsi = document.createElement('p');
  deskripsi.className = 'kartu-tool-deskripsi';
  deskripsi.textContent = tool.deskripsi;

  const meta = document.createElement('div');
  meta.className = 'meta-teks';
  meta.textContent = (tool.kategori || []).join(' · ');

  btn.append(kepala, judul, deskripsi, meta);
  btn.addEventListener('click', () => {
    navigasiKe(`#/tool/${tool.id}`);
  });

  return btn;
}
