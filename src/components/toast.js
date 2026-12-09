// Komponen Toast: notifikasi ringkas di pojok dengan aria-live="polite"
export function tampilkanToast(pesan, jenis = 'info', durasiMs = 3400) {
  const root = document.getElementById('toast-root');
  if (!root) return;

  const item = document.createElement('div');
  item.className = 'toast-item';
  item.dataset.jenis = jenis;
  item.setAttribute('role', 'status');

  const teks = document.createElement('span');
  teks.textContent = pesan;

  const tutup = document.createElement('button');
  tutup.type = 'button';
  tutup.className = 'btn-polos';
  tutup.setAttribute('aria-label', 'Tutup notifikasi');
  tutup.textContent = '✕';
  tutup.style.padding = '2px 6px';

  const hapus = () => {
    item.remove();
  };
  tutup.addEventListener('click', hapus);

  item.append(teks, tutup);
  root.appendChild(item);

  if (durasiMs > 0) {
    setTimeout(hapus, durasiMs);
  }
}
