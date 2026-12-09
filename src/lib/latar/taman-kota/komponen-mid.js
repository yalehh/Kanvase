// Lapisan MID Taman Kota: 3 Pohon Besar Bergoyang, Papan "Taman Kota", 2 Lampu Taman, Kolam Bebek + Riak, Bangku, Tempat Sampah, Gerobak Es Krim
import { OUTLINE_TAMAN, escTeksTaman } from './model.js';

export function renderPohonBesar({ cfg, waktu, kurangiGerak }) {
  const daun = cfg.warnaDaun || '#2D8A56';
  const goyang1 = kurangiGerak ? 0 : Math.sin(waktu * 1.4) * 2.4;
  const goyang2 = kurangiGerak ? 0 : Math.cos(waktu * 1.2) * 2.2;

  const pohon = (px, py, skala, goyang) => `
    <g transform="translate(${px}, ${py}) scale(${skala})">
      <rect x="-10" y="34" width="20" height="122" rx="4" fill="#8C5327" stroke="${OUTLINE_TAMAN}" stroke-width="3.4"/>
      <g transform="rotate(${goyang.toFixed(1)} 0 36)">
        <circle cx="-26" cy="22" r="28" fill="${daun}" stroke="${OUTLINE_TAMAN}" stroke-width="3.4"/>
        <circle cx="26" cy="20" r="26" fill="${daun}" stroke="${OUTLINE_TAMAN}" stroke-width="3.4"/>
        <circle cx="0" cy="-6" r="34" fill="#40A86D" stroke="${OUTLINE_TAMAN}" stroke-width="3.4"/>
        <circle cx="10" cy="-14" r="14" fill="#6EE7B7" opacity="0.35"/>
      </g>
    </g>
  `;

  return `
    <g data-taman-anim="pohon-goyang">
      ${pohon(48, 290, 0.92, goyang1)}
      ${pohon(164, 274, 0.85, goyang2)}
      ${pohon(314, 286, 0.96, goyang1)}
    </g>
  `;
}

export function renderPapanTaman({ cfg }) {
  const x = 188;
  const y = 278;
  const judul = escTeksTaman(cfg.teks?.papanJudul || 'Taman Kota').slice(0, 16);
  const sub = escTeksTaman(cfg.teks?.papanSub || 'Jaga Kebersihan!').slice(0, 18);
  return `
    <g>
      <rect x="${x + 22}" y="${y + 44}" width="10" height="62" fill="#8C5327" stroke="${OUTLINE_TAMAN}" stroke-width="3"/>
      <rect x="${x + 104}" y="${y + 44}" width="10" height="62" fill="#8C5327" stroke="${OUTLINE_TAMAN}" stroke-width="3"/>
      <rect x="${x + 4}" y="${y + 4}" width="132" height="50" rx="6" fill="${OUTLINE_TAMAN}"/>
      <rect x="${x}" y="${y}" width="132" height="50" rx="6" fill="#F6C85F" stroke="${OUTLINE_TAMAN}" stroke-width="3.6"/>
      <rect x="${x + 5}" y="${y + 5}" width="122" height="40" rx="4" fill="#FFFDF7" stroke="${OUTLINE_TAMAN}" stroke-width="2"/>
      <text x="${x + 66}" y="${y + 24}" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="900" font-size="12.5" fill="#1E4D3B">${judul}</text>
      <text x="${x + 66}" y="${y + 39}" text-anchor="middle" font-size="8.2" font-weight="800" fill="${OUTLINE_TAMAN}">${sub}</text>
    </g>
  `;
}

export function renderLampuTaman() {
  const tiang = (lx) => `
    <g>
      <line x1="${lx}" y1="340" x2="${lx}" y2="496" stroke="${OUTLINE_TAMAN}" stroke-width="4.2"/>
      <rect x="${lx - 7}" y="484" width="14" height="12" rx="2" fill="#334155" stroke="${OUTLINE_TAMAN}" stroke-width="2.6"/>
      <circle cx="${lx}" cy="332" r="10" fill="#FEF08A" stroke="${OUTLINE_TAMAN}" stroke-width="3"/>
    </g>
  `;
  return `<g>${tiang(114)}${tiang(244)}</g>`;
}

export function renderKolamBebek({ waktu, kurangiGerak }) {
  const cx = 238;
  const cy = 468;
  const wEfektif = kurangiGerak ? 0 : waktu;
  const dx = Math.sin(wEfektif * 1.1) * 18;
  const riak = kurangiGerak ? 1 : 0.7 + 0.3 * Math.sin(wEfektif * 2.8);

  return `
    <g>
      <!-- Tepi batu kolam -->
      <ellipse cx="${cx}" cy="${cy + 3}" rx="68" ry="25" fill="#94A3B8" stroke="${OUTLINE_TAMAN}" stroke-width="3.4"/>
      <ellipse cx="${cx}" cy="${cy}" rx="60" ry="20" fill="#38BDF8" stroke="${OUTLINE_TAMAN}" stroke-width="3"/>
      <!-- ANIMASI: Riak air kolam -->
      <g data-taman-anim="riak-kolam">
        <ellipse cx="${(cx + dx).toFixed(1)}" cy="${cy + 3}" rx="${(18 * riak).toFixed(1)}" ry="${(6 * riak).toFixed(1)}" fill="none" stroke="#E0F2FE" stroke-width="2"/>
      </g>
      <!-- ANIMASI: Bebek berenang -->
      <g data-taman-anim="bebek-berenang" transform="translate(${(cx + dx).toFixed(1)}, ${cy - 2})">
        <ellipse cx="0" cy="2" rx="11" ry="6.5" fill="#FDE047" stroke="${OUTLINE_TAMAN}" stroke-width="2.6"/>
        <circle cx="8" cy="-5" r="5.5" fill="#FDE047" stroke="${OUTLINE_TAMAN}" stroke-width="2.4"/>
        <polygon points="13,-6 18,-4 13,-2" fill="#F97316" stroke="${OUTLINE_TAMAN}" stroke-width="1.6"/>
        <circle cx="10" cy="-6" r="1.2" fill="${OUTLINE_TAMAN}"/>
      </g>
    </g>
  `;
}

export function renderBangkuTaman() {
  const x = 14;
  const y = 416;
  return `
    <g>
      <rect x="${x + 8}" y="${y + 42}" width="8" height="36" fill="#334155" stroke="${OUTLINE_TAMAN}" stroke-width="2.8"/>
      <rect x="${x + 78}" y="${y + 42}" width="8" height="36" fill="#334155" stroke="${OUTLINE_TAMAN}" stroke-width="2.8"/>
      <rect x="${x}" y="${y}" width="94" height="14" rx="3" fill="#D48E58" stroke="${OUTLINE_TAMAN}" stroke-width="3.2"/>
      <rect x="${x}" y="${y + 18}" width="94" height="12" rx="3" fill="#B57240" stroke="${OUTLINE_TAMAN}" stroke-width="3.2"/>
      <rect x="${x - 3}" y="${y + 34}" width="100" height="11" rx="3" fill="#D48E58" stroke="${OUTLINE_TAMAN}" stroke-width="3.2"/>
    </g>
  `;
}

export function renderTempatSampahTaman() {
  const x = 128;
  const y = 446;
  return `
    <g>
      <rect x="${x}" y="${y}" width="22" height="38" rx="4" fill="#2A9D8F" stroke="${OUTLINE_TAMAN}" stroke-width="3"/>
      <rect x="${x - 2}" y="${y - 4}" width="26" height="7" rx="2" fill="#F6C85F" stroke="${OUTLINE_TAMAN}" stroke-width="2.6"/>
    </g>
  `;
}

export function renderGerobakEsKrim() {
  const x = 284;
  const y = 398;
  return `
    <g>
      <!-- Payung gerobak -->
      <line x1="${x + 32}" y1="${y - 36}" x2="${x + 32}" y2="${y + 6}" stroke="${OUTLINE_TAMAN}" stroke-width="3"/>
      <path d="M${x + 2},${y - 26} Q${x + 32},${y - 52} ${x + 62},${y - 26} Z" fill="#FF5D8F" stroke="${OUTLINE_TAMAN}" stroke-width="3.2"/>
      <path d="M${x + 18},${y - 26} Q${x + 32},${y - 48} ${x + 46},${y - 26} Z" fill="#FFFDF7" stroke="${OUTLINE_TAMAN}" stroke-width="2.4"/>
      <!-- Bodi gerobak -->
      <rect x="${x + 4}" y="${y + 4}" width="58" height="44" rx="4" fill="#F6C85F" stroke="${OUTLINE_TAMAN}" stroke-width="3.2"/>
      <rect x="${x + 12}" y="${y + 12}" width="42" height="14" rx="2" fill="#FFFDF7" stroke="${OUTLINE_TAMAN}" stroke-width="2"/>
      <text x="${x + 33}" y="${y + 22}" text-anchor="middle" font-size="6.8" font-weight="900" fill="#E4572E">ES KRIM</text>
      <circle cx="${x + 18}" cy="${y + 52}" r="9" fill="#334155" stroke="${OUTLINE_TAMAN}" stroke-width="2.8"/>
      <circle cx="${x + 48}" cy="${y + 52}" r="9" fill="#334155" stroke="${OUTLINE_TAMAN}" stroke-width="2.8"/>
    </g>
  `;
}
