// Lapisan MID "Ruang Kelas": Rak Buku, Meja Guru + Buku & Apel, Globe, Kapur & Penghapus + Debu Kapur, 4 Meja & Kursi Murid
import { OUTLINE_KELAS } from './model.js';

export function renderRakBukuKelas() {
  const buku = [
    { x: 18, w: 9, h: 30, c: '#E4572E' },
    { x: 28, w: 8, h: 26, c: '#F6C85F' },
    { x: 37, w: 10, h: 32, c: '#2A9D8F' },
    { x: 48, w: 8, h: 28, c: '#3B82F6' },
    { x: 57, w: 9, h: 31, c: '#EC4899' },
    { x: 67, w: 8, h: 24, c: '#F97316' }
  ];
  return `
    <g>
      <rect x="15" y="302" width="76" height="90" rx="4" fill="${OUTLINE_KELAS}"/>
      <rect x="11" y="298" width="76" height="90" rx="4" fill="#D98245" stroke="${OUTLINE_KELAS}" stroke-width="3.2"/>
      <rect x="16" y="305" width="66" height="36" fill="#7D431D" stroke="${OUTLINE_KELAS}" stroke-width="2.2"/>
      <rect x="16" y="347" width="66" height="35" fill="#7D431D" stroke="${OUTLINE_KELAS}" stroke-width="2.2"/>
      ${buku
        .map(
          (b) => `<rect x="${b.x}" y="${341 - b.h}" width="${b.w}" height="${b.h}" rx="1.5" fill="${b.c}" stroke="${OUTLINE_KELAS}" stroke-width="2"/>`
        )
        .join('')}
      <!-- Rak bawah berisi kotak alat tulis -->
      <rect x="20" y="357" width="26" height="24" rx="2" fill="#F6C85F" stroke="${OUTLINE_KELAS}" stroke-width="2"/>
      <rect x="52" y="352" width="12" height="29" rx="1.5" fill="#2A9D8F" stroke="${OUTLINE_KELAS}" stroke-width="2"/>
      <rect x="65" y="356" width="12" height="25" rx="1.5" fill="#E4572E" stroke="${OUTLINE_KELAS}" stroke-width="2"/>
    </g>
  `;
}

export function renderMejaGuru({ cfg }) {
  return `
    <g>
      <!-- Bayangan offset meja guru -->
      <rect x="18" y="394" width="96" height="92" rx="4" fill="${OUTLINE_KELAS}"/>
      <!-- Kaki & badan meja guru -->
      <rect x="14" y="390" width="96" height="92" rx="4" fill="#C97336" stroke="${OUTLINE_KELAS}" stroke-width="3.5"/>
      <rect x="10" y="384" width="104" height="14" rx="3" fill="#E39759" stroke="${OUTLINE_KELAS}" stroke-width="3.2"/>
      <!-- Panel depan meja -->
      <rect x="22" y="406" width="80" height="58" rx="3" fill="#B5622B" stroke="${OUTLINE_KELAS}" stroke-width="2.4"/>
      <circle cx="62" cy="422" r="3.5" fill="${cfg.warnaAksen}" stroke="${OUTLINE_KELAS}" stroke-width="2"/>

      <!-- Tumpukan buku di meja guru -->
      <rect x="18" y="374" width="28" height="10" rx="2" fill="#2A9D8F" stroke="${OUTLINE_KELAS}" stroke-width="2.4"/>
      <rect x="20" y="365" width="24" height="9" rx="2" fill="#F6C85F" stroke="${OUTLINE_KELAS}" stroke-width="2.4"/>
      <!-- Apel merah guru -->
      <circle cx="32" cy="357" r="7.5" fill="#E63946" stroke="${OUTLINE_KELAS}" stroke-width="2.4"/>
      <path d="M32,349 Q37,344 40,348 Q36,352 32,350 Z" fill="#52B788" stroke="${OUTLINE_KELAS}" stroke-width="1.6"/>
      <!-- Tempat pensil -->
      <rect x="52" y="366" width="12" height="18" rx="2" fill="#3B82F6" stroke="${OUTLINE_KELAS}" stroke-width="2.2"/>
      <line x1="55" y1="366" x2="53" y2="356" stroke="#F6C85F" stroke-width="3"/>
      <line x1="61" y1="366" x2="64" y2="355" stroke="#E4572E" stroke-width="3"/>
    </g>
  `;
}

export function renderGlobeKelas({ waktu, kurangiGerak }) {
  const geserMeridian = kurangiGerak ? 0 : Math.sin(waktu * 0.9) * 3;
  return `
    <g>
      <path d="M 88,384 L 94,376 L 106,376 L 112,384 Z" fill="#B5622B" stroke="${OUTLINE_KELAS}" stroke-width="2.6"/>
      <path d="M 96,336 A 20,20 0 0,1 96,372" fill="none" stroke="${OUTLINE_KELAS}" stroke-width="3"/>
      <circle cx="96" cy="354" r="16" fill="#38BDF8" stroke="${OUTLINE_KELAS}" stroke-width="3"/>
      <path d="M 87,346 Q 94,342 98,350 Q 94,358 88,355 Z" fill="#52B788" stroke="${OUTLINE_KELAS}" stroke-width="1.6"/>
      <path d="M 101,354 Q 108,350 109,360 Q 102,366 98,360 Z" fill="#52B788" stroke="${OUTLINE_KELAS}" stroke-width="1.6"/>
      <ellipse cx="96" cy="354" rx="${(6 + Math.abs(geserMeridian)).toFixed(1)}" ry="16" fill="none" stroke="${OUTLINE_KELAS}" stroke-width="1.2" opacity="0.5"/>
    </g>
  `;
}

export function renderKapurPenghapus({ waktu, kurangiGerak }) {
  const debu = [0, 1, 2, 3, 4, 5].map((i) => {
    const t = kurangiGerak ? i * 0.35 : (waktu * 0.45 + i * 0.37) % 1;
    const x = 136 + i * 28 + Math.sin(t * 6.28 + i) * 7;
    const y = 266 - t * 34;
    const op = Math.sin(t * Math.PI) * 0.65;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2" fill="#FFFDF7" opacity="${op.toFixed(2)}"/>`;
  });

  return `
    <g>
      <!-- Penghapus papan tulis di rak -->
      <rect x="138" y="250" width="28" height="9" rx="2" fill="#2A2420" stroke="${OUTLINE_KELAS}" stroke-width="2"/>
      <rect x="138" y="246" width="28" height="5" rx="1.5" fill="#D98245" stroke="${OUTLINE_KELAS}" stroke-width="2"/>
      <!-- Kapur putih & kuning di rak -->
      <rect x="176" y="252" width="16" height="5" rx="1.5" fill="#FFFFFF" stroke="${OUTLINE_KELAS}" stroke-width="1.8"/>
      <rect x="196" y="252" width="14" height="5" rx="1.5" fill="#FDE047" stroke="${OUTLINE_KELAS}" stroke-width="1.8"/>
      <!-- Debu kapur melayang -->
      ${debu.join('')}
    </g>
  `;
}

export function renderMejaMurid() {
  const bangku = (x, y, skala = 1, warnaBuku = '#E4572E') => `
    <g transform="translate(${x}, ${y}) scale(${skala})">
      <!-- Kursi di belakang -->
      <rect x="16" y="-12" width="34" height="14" rx="3" fill="#3B82F6" stroke="${OUTLINE_KELAS}" stroke-width="2.6"/>
      <line x1="20" y1="2" x2="20" y2="28" stroke="${OUTLINE_KELAS}" stroke-width="3"/>
      <line x1="46" y1="2" x2="46" y2="28" stroke="${OUTLINE_KELAS}" stroke-width="3"/>
      <!-- Meja murid -->
      <rect x="8" y="16" width="54" height="46" fill="${OUTLINE_KELAS}" opacity="0.22"/>
      <line x1="12" y1="20" x2="12" y2="62" stroke="${OUTLINE_KELAS}" stroke-width="3.2"/>
      <line x1="56" y1="20" x2="56" y2="62" stroke="${OUTLINE_KELAS}" stroke-width="3.2"/>
      <rect x="4" y="12" width="60" height="12" rx="3" fill="#E39759" stroke="${OUTLINE_KELAS}" stroke-width="3.2"/>
      <rect x="10" y="24" width="48" height="18" rx="2" fill="#C97336" stroke="${OUTLINE_KELAS}" stroke-width="2.6"/>
      <!-- Buku & pensil di meja -->
      <rect x="16" y="5" width="22" height="7" rx="1.5" fill="${warnaBuku}" stroke="${OUTLINE_KELAS}" stroke-width="2"/>
      <rect x="42" y="8" width="12" height="4" rx="1" fill="#F6C85F" stroke="${OUTLINE_KELAS}" stroke-width="1.8"/>
    </g>
  `;

  return `
    <g>
      ${bangku(146, 362, 0.9, '#2A9D8F')}
      ${bangku(232, 362, 0.9, '#F6C85F')}
      ${bangku(138, 424, 1.04, '#E4572E')}
      ${bangku(236, 424, 1.04, '#8B5CF6')}
    </g>
  `;
}
