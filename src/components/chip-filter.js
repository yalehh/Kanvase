// Komponen Chip Filter: tombol bulat interaktif dengan dukungan keyboard penuh
export function buatChipFilter({ daftar, aktifId, labelAria, onPilih }) {
  const grup = document.createElement('div');
  grup.className = 'daftar-chip';
  grup.setAttribute('role', 'group');
  if (labelAria) grup.setAttribute('aria-label', labelAria);

  const tombolList = daftar.map((item) => {
    const id = typeof item === 'string' ? item : item.id;
    const nama = typeof item === 'string' ? item : item.nama;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip-filter';
    btn.textContent = nama;
    btn.setAttribute('aria-pressed', String(id === aktifId));
    btn.addEventListener('click', () => {
      for (const t of tombolList) t.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-pressed', 'true');
      onPilih(id);
    });
    btn.addEventListener('keydown', (e) => {
      const idx = tombolList.indexOf(btn);
      if (e.key === 'ArrowRight' && idx < tombolList.length - 1) {
        e.preventDefault();
        tombolList[idx + 1].focus();
      } else if (e.key === 'ArrowLeft' && idx > 0) {
        e.preventDefault();
        tombolList[idx - 1].focus();
      }
    });
    grup.appendChild(btn);
    return btn;
  });

  return grup;
}
