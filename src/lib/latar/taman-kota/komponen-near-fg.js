// Lapisan NEAR & FOREGROUND Taman Kota: Jalan Setapak Batu, Rumput & Bunga Warna-Warni, Burung Merpati, Kupu-Kupu, Rumput Tinggi, Ranting Atas & Daun Jatuh
import { OUTLINE_TAMAN, SLOT_KARAKTER_TAMAN } from './model.js';
import { buatPatternPermukaanSvg } from '../mesin-properti-prosedural.js';

export function renderJalanSetapak({ w, h, lantaiY, cfg }) {
  const papanH = h - lantaiY;
  const warnaJalan = cfg.warnaLantai || '#F2C58A';
  const pat = buatPatternPermukaanSvg(cfg.polaWallpaper || 'rumput-sintetis', '#52B788', cfg.warnaAksen || '#F6C85F', 'taman-rumput');
  return `
    <g>
      <defs>${pat.defsSvg}</defs>
      <rect x="0" y="${lantaiY}" width="${w}" height="${papanH}" fill="url(#${pat.patternId})" stroke="${OUTLINE_TAMAN}" stroke-width="3.6"/>
      <!-- Jalan setapak batu melengkung di tengah -->
      <path d="M94,${lantaiY} Q116,${lantaiY + 70} 70,${h} L292,${h} Q254,${lantaiY + 70} 266,${lantaiY} Z" fill="${warnaJalan}" stroke="${OUTLINE_TAMAN}" stroke-width="3.4" style="transition: fill 1s ease;"/>
      <!-- Batu pijakan -->
      <ellipse cx="152" cy="${lantaiY + 26}" rx="22" ry="8" fill="#E9B872" stroke="${OUTLINE_TAMAN}" stroke-width="2.4"/>
      <ellipse cx="206" cy="${lantaiY + 46}" rx="24" ry="8" fill="#E9B872" stroke="${OUTLINE_TAMAN}" stroke-width="2.4"/>
      <ellipse cx="164" cy="${lantaiY + 84}" rx="28" ry="10" fill="#E9B872" stroke="${OUTLINE_TAMAN}" stroke-width="2.4"/>
      <ellipse cx="218" cy="${lantaiY + 112}" rx="24" ry="9" fill="#E9B872" stroke="${OUTLINE_TAMAN}" stroke-width="2.4"/>
    </g>
  `;
}

export function renderBungaTaman({ cfg }) {
  const b = cfg.warnaBunga || '#FF5D8F';
  const a = cfg.warnaAksen || '#F6C85F';
  const bunga = (bx, by, wrn) => `
    <g transform="translate(${bx}, ${by})">
      <line x1="0" y1="0" x2="0" y2="12" stroke="#1E4D3B" stroke-width="2.2"/>
      <circle cx="-4" cy="-2" r="3.4" fill="${wrn}" stroke="${OUTLINE_TAMAN}" stroke-width="1.5"/>
      <circle cx="4" cy="-2" r="3.4" fill="${wrn}" stroke="${OUTLINE_TAMAN}" stroke-width="1.5"/>
      <circle cx="0" cy="-6" r="3.4" fill="${wrn}" stroke="${OUTLINE_TAMAN}" stroke-width="1.5"/>
      <circle cx="0" cy="1" r="3.4" fill="${wrn}" stroke="${OUTLINE_TAMAN}" stroke-width="1.5"/>
      <circle cx="0" cy="-2" r="2.2" fill="#FEF08A"/>
    </g>
  `;
  return `
    <g>
      <!-- Semak kiri & kanan -->
      <path d="M4,536 Q18,504 38,522 Q58,504 72,536 Z" fill="${cfg.warnaDaun || '#2D8A56'}" stroke="${OUTLINE_TAMAN}" stroke-width="3"/>
      <path d="M288,536 Q306,506 326,520 Q344,504 358,536 Z" fill="${cfg.warnaDaun || '#2D8A56'}" stroke="${OUTLINE_TAMAN}" stroke-width="3"/>
      ${bunga(26, 548, b)}${bunga(54, 566, a)}${bunga(304, 546, b)}${bunga(332, 566, a)}
    </g>
  `;
}

export function renderBurungMerpati({ waktu, kurangiGerak }) {
  const wEfektif = kurangiGerak ? 0 : waktu;
  const angguk = kurangiGerak ? 0 : Math.max(0, Math.sin(wEfektif * 4.2)) * 18;
  return `
    <g data-taman-anim="burung-mematuk" transform="translate(114, 578) rotate(${angguk.toFixed(1)})">
      <ellipse cx="0" cy="0" rx="10" ry="6.5" fill="#E2E8F0" stroke="${OUTLINE_TAMAN}" stroke-width="2.4"/>
      <circle cx="9" cy="-5" r="5" fill="#CBD5E1" stroke="${OUTLINE_TAMAN}" stroke-width="2.2"/>
      <polygon points="14,-6 19,-4 14,-2" fill="#F59E0B" stroke="${OUTLINE_TAMAN}" stroke-width="1.5"/>
      <line x1="-2" y1="6" x2="-3" y2="12" stroke="${OUTLINE_TAMAN}" stroke-width="2"/>
      <line x1="3" y1="6" x2="4" y2="12" stroke="${OUTLINE_TAMAN}" stroke-width="2"/>
    </g>
  `;
}

export function renderKupuKupu({ cfg, waktu, kurangiGerak }) {
  const wEfektif = kurangiGerak ? 0 : waktu;
  const kx = 266 + Math.cos(wEfektif * 1.9) * 24;
  const ky = 524 + Math.sin(wEfektif * 3.8) * 14;
  const kepak = kurangiGerak ? 1 : 0.45 + 0.55 * Math.abs(Math.sin(wEfektif * 10));
  return `
    <g data-taman-anim="kupu-terbang" transform="translate(${kx.toFixed(1)}, ${ky.toFixed(1)}) scale(${kepak.toFixed(2)}, 1)">
      <ellipse cx="-6" cy="-3" rx="6" ry="5" fill="${cfg.warnaBunga || '#FF5D8F'}" stroke="${OUTLINE_TAMAN}" stroke-width="1.8"/>
      <ellipse cx="6" cy="-3" rx="6" ry="5" fill="${cfg.warnaBunga || '#FF5D8F'}" stroke="${OUTLINE_TAMAN}" stroke-width="1.8"/>
      <line x1="0" y1="-6" x2="0" y2="5" stroke="${OUTLINE_TAMAN}" stroke-width="2.2"/>
    </g>
  `;
}

export function renderDaunJatuh({ cfg, waktu, kurangiGerak }) {
  const wEfektif = kurangiGerak ? 1 : waktu;
  const daun = cfg.warnaDaun || '#2D8A56';
  const pos = [[62, 120], [184, 90], [292, 140]];
  return `
    <g data-taman-anim="daun-jatuh" pointer-events="none">
      ${pos
        .map(([dx, dy], i) => {
          const y = (dy + wEfektif * (22 + i * 5)) % 560;
          const x = dx + Math.sin(wEfektif * 2 + i) * 16;
          return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="5.5" ry="3" fill="${i === 1 ? '#F6C85F' : daun}" stroke="${OUTLINE_TAMAN}" stroke-width="1.6" transform="rotate(${((wEfektif * 50 + i * 40) % 360).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
        })
        .join('')}
    </g>
  `;
}

export function renderRantingAtas({ w, cfg }) {
  const daun = cfg.warnaDaun || '#2D8A56';
  return `
    <g pointer-events="none">
      <path d="M-8,18 Q64,34 114,22" fill="none" stroke="#8C5327" stroke-width="6" stroke-linecap="round"/>
      <circle cx="46" cy="24" r="14" fill="${daun}" stroke="${OUTLINE_TAMAN}" stroke-width="3"/>
      <circle cx="88" cy="28" r="12" fill="#40A86D" stroke="${OUTLINE_TAMAN}" stroke-width="3"/>
      <path d="M${w + 8},22 Q${w - 58},36 ${w - 106},24" fill="none" stroke="#8C5327" stroke-width="6" stroke-linecap="round"/>
      <circle cx="${w - 42}" cy="26" r="14" fill="${daun}" stroke="${OUTLINE_TAMAN}" stroke-width="3"/>
    </g>
  `;
}

export function renderRumputDepan({ w, h, cfg }) {
  const daun = cfg.warnaDaun || '#2D8A56';
  const bunga = cfg.warnaBunga || '#FF5D8F';
  return `
    <g pointer-events="none">
      <path d="M-4,${h} L12,${h - 52} L28,${h - 14} L46,${h - 58} L64,${h} Z" fill="${daun}" stroke="${OUTLINE_TAMAN}" stroke-width="3.2"/>
      <circle cx="46" cy="${h - 60}" r="5.5" fill="${bunga}" stroke="${OUTLINE_TAMAN}" stroke-width="2"/>
      <path d="M${w + 4},${h} L${w - 14},${h - 50} L${w - 30},${h - 16} L${w - 48},${h - 54} L${w - 64},${h} Z" fill="${daun}" stroke="${OUTLINE_TAMAN}" stroke-width="3.2"/>
      <circle cx="${w - 48}" cy="${h - 56}" r="5.5" fill="#F6C85F" stroke="${OUTLINE_TAMAN}" stroke-width="2"/>
    </g>
  `;
}

export function renderGarisLantaiTaman(w = 360, h = 640, lantaiY = 499) {
  const yKaki = Math.round(h * 0.87);
  return `
    <g data-taman-garis-lantai="true" pointer-events="none">
      <line x1="0" y1="${lantaiY}" x2="${w}" y2="${lantaiY}" stroke="#1F7A8C" stroke-width="2.4" stroke-dasharray="6 4"/>
      <line x1="12" y1="${yKaki}" x2="${w - 12}" y2="${yKaki}" stroke="#E4572E" stroke-width="2" stroke-dasharray="5 4"/>
      ${Object.values(SLOT_KARAKTER_TAMAN)
        .map((s) => {
          const sx = Math.round((s.x / 100) * w);
          return `<g transform="translate(${sx}, ${yKaki})"><circle cx="0" cy="0" r="6" fill="#F6C85F" stroke="${OUTLINE_TAMAN}" stroke-width="2"/><text x="0" y="-10" text-anchor="middle" font-size="8" font-weight="800" fill="${OUTLINE_TAMAN}">${s.id.toUpperCase()}</text></g>`;
        })
        .join('')}
    </g>
  `;
}

export function renderVignetteTaman({ w, h, varian }) {
  const op = varian.vignetteOpasitas ?? 0.1;
  return `<rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="${OUTLINE_TAMAN}" stroke-width="8" opacity="${(op + 0.12).toFixed(2)}" pointer-events="none"/>`;
}
