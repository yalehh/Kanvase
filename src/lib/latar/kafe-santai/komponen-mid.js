// Lapisan MID Kafe Santai: Tanaman Gantung, Counter Kayu, Mesin Kopi (+ Asap & Uap), Mesin Kasir,
// Toples Kue, Etalase Roti, 2 Kursi Bar Tinggi, serta properti cerita (Kotak Tip & Sticky Note)
import { OUTLINE_KAFE, escTeksKafe } from './model.js';

export function renderTanamanGantung({ waktu, kurangiGerak }) {
  const goyang = kurangiGerak ? 0 : Math.sin(waktu * 1.6) * 3.5;
  return `
    <g transform="translate(154, 178) rotate(${goyang.toFixed(1)})">
      <line x1="0" y1="-20" x2="0" y2="-2" stroke="${OUTLINE_KAFE}" stroke-width="2.4"/>
      <path d="M-11,0 L11,0 L8,14 L-8,14 Z" fill="#E4572E" stroke="${OUTLINE_KAFE}" stroke-width="3"/>
      <path d="M-5,14 Q-14,32 -4,48 M0,14 Q-2,36 5,56 M6,14 Q14,30 8,44" fill="none" stroke="#2D6A4F" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="-8" cy="28" rx="6" ry="3.5" fill="#52B788" stroke="${OUTLINE_KAFE}" stroke-width="1.8"/>
      <ellipse cx="9" cy="30" rx="6" ry="3.5" fill="#40916C" stroke="${OUTLINE_KAFE}" stroke-width="1.8"/>
      <ellipse cx="2" cy="44" rx="6" ry="3.5" fill="#74C69D" stroke="${OUTLINE_KAFE}" stroke-width="1.8"/>
      <ellipse cx="-4" cy="50" rx="5" ry="3" fill="#52B788" stroke="${OUTLINE_KAFE}" stroke-width="1.8"/>
    </g>
  `;
}

export function renderCounterKayu() {
  const x = 134;
  const y = 340;
  const cw = 216;
  const ch = 158;
  return `
    <g>
      <!-- Bayangan dasar counter di lantai -->
      <polygon points="${x + 8},${y + ch} ${x + cw + 4},${y + ch} ${x + cw + 10},${y + ch + 12} ${x + 2},${y + ch + 12}" fill="${OUTLINE_KAFE}" opacity="0.24"/>
      <!-- Badan counter kayu -->
      <rect x="${x + 5}" y="${y + 14}" width="${cw - 8}" height="${ch - 14}" rx="3" fill="${OUTLINE_KAFE}"/>
      <rect x="${x}" y="${y + 12}" width="${cw - 8}" height="${ch - 14}" rx="3" fill="#9E5E31" stroke="${OUTLINE_KAFE}" stroke-width="3.6"/>
      <!-- Panel vertikal kayu counter -->
      <rect x="${x + 10}" y="${y + 24}" width="${cw - 28}" height="${ch - 40}" rx="2" fill="#B57240" stroke="${OUTLINE_KAFE}" stroke-width="2.6"/>
      ${[168, 198, 228, 258, 288, 318]
        .map((px) => `<line x1="${px}" y1="${y + 26}" x2="${px}" y2="${y + ch - 20}" stroke="#7D441F" stroke-width="2.4"/>`)
        .join('')}
      <!-- Pijakan kaki kuningan bar -->
      <rect x="${x - 2}" y="${y + ch - 18}" width="${cw - 4}" height="6" rx="3" fill="#F6C85F" stroke="${OUTLINE_KAFE}" stroke-width="2.4"/>
      <!-- Daun meja counter tebal -->
      <rect x="${x - 4}" y="${y + 3}" width="${cw + 4}" height="16" rx="3" fill="${OUTLINE_KAFE}"/>
      <rect x="${x - 6}" y="${y}" width="${cw + 4}" height="16" rx="3" fill="#D48E58" stroke="${OUTLINE_KAFE}" stroke-width="3.6"/>
      <line x1="${x + 10}" y1="${y + 7}" x2="${x + 96}" y2="${y + 7}" stroke="#EBB382" stroke-width="2" stroke-linecap="round"/>
    </g>
  `;
}

export function renderMesinKopi({ waktu, kurangiGerak }) {
  const x = 146;
  const y = 278;
  const wEfektif = kurangiGerak ? 0 : waktu;

  // Uap kopi naik dari cangkir espresso + asap tipis dari mesin kopi
  const uap1 = ((wEfektif * 14) % 16);
  const uap2 = ((wEfektif * 14 + 8) % 16);
  const asapMesinY = ((wEfektif * 18) % 24);
  const asapMesinX = Math.sin(wEfektif * 3.4) * 3;

  return `
    <g>
      <!-- Bayangan mesin kopi -->
      <rect x="${x + 4}" y="${y + 4}" width="58" height="58" rx="5" fill="${OUTLINE_KAFE}"/>
      <!-- Bodi mesin espresso merah-baja -->
      <rect x="${x}" y="${y}" width="58" height="58" rx="5" fill="#E4572E" stroke="${OUTLINE_KAFE}" stroke-width="3.4"/>
      <rect x="${x + 6}" y="${y + 18}" width="46" height="34" rx="2" fill="#374151" stroke="${OUTLINE_KAFE}" stroke-width="2.4"/>
      <!-- Panel atas pemanas cangkir -->
      <rect x="${x + 6}" y="${y + 4}" width="46" height="10" rx="2" fill="#E5E7EB" stroke="${OUTLINE_KAFE}" stroke-width="2.2"/>
      <!-- Pengukur tekanan -->
      <circle cx="${x + 18}" cy="${y + 26}" r="5.5" fill="#FFFDF7" stroke="${OUTLINE_KAFE}" stroke-width="2"/>
      <line x1="${x + 18}" y1="${y + 26}" x2="${x + 21}" y2="${y + 23}" stroke="#E4572E" stroke-width="1.6"/>
      <!-- Portafilter & cangkir di bawah -->
      <rect x="${x + 28}" y="${y + 23}" width="18" height="6" rx="2" fill="#9CA3AF" stroke="${OUTLINE_KAFE}" stroke-width="2"/>
      <line x1="${x + 37}" y1="${y + 29}" x2="${x + 46}" y2="${y + 34}" stroke="${OUTLINE_KAFE}" stroke-width="3" stroke-linecap="round"/>
      <rect x="${x + 27}" y="${y + 38}" width="15" height="12" rx="2" fill="#FFFDF7" stroke="${OUTLINE_KAFE}" stroke-width="2.2"/>
      <!-- Pipa steam wand di kanan mesin -->
      <path d="M${x + 56},${y + 24} Q${x + 64},${y + 30} ${x + 61},${y + 42}" fill="none" stroke="#D1D5DB" stroke-width="3" stroke-linecap="round"/>
      <path d="M${x + 56},${y + 24} Q${x + 64},${y + 30} ${x + 61},${y + 42}" fill="none" stroke="${OUTLINE_KAFE}" stroke-width="1.4" stroke-linecap="round"/>
      <!-- ANIMASI: Uap kopi naik di atas cangkir -->
      <g data-kafe-anim="uap-kopi" opacity="${kurangiGerak ? 0.5 : (0.75 - (uap1 / 18) * 0.45).toFixed(2)}">
        <path d="M${x + 32},${(y + 36 - uap1).toFixed(1)} Q${x + 29},${(y + 31 - uap1).toFixed(1)} ${x + 34},${(y + 27 - uap1).toFixed(1)}" fill="none" stroke="#FFFDF7" stroke-width="2" stroke-linecap="round"/>
        <path d="M${x + 38},${(y + 37 - uap2).toFixed(1)} Q${x + 41},${(y + 32 - uap2).toFixed(1)} ${x + 37},${(y + 27 - uap2).toFixed(1)}" fill="none" stroke="#FFFDF7" stroke-width="2" stroke-linecap="round"/>
      </g>
      <!-- ANIMASI: Asap tipis dari mesin kopi -->
      <g data-kafe-anim="asap-mesin" opacity="${kurangiGerak ? 0.4 : (0.7 - (asapMesinY / 26) * 0.5).toFixed(2)}">
        <circle cx="${(x + 61 + asapMesinX).toFixed(1)}" cy="${(y + 36 - asapMesinY).toFixed(1)}" r="3.4" fill="#FFFDF7"/>
        <circle cx="${(x + 64 - asapMesinX * 0.7).toFixed(1)}" cy="${(y + 25 - asapMesinY * 0.85).toFixed(1)}" r="4.5" fill="#F3F4F6"/>
      </g>
    </g>
  `;
}

export function renderMesinKasir() {
  const x = 214;
  const y = 298;
  return `
    <g>
      <rect x="${x + 3}" y="${y + 3}" width="38" height="40" rx="3" fill="${OUTLINE_KAFE}"/>
      <rect x="${x}" y="${y + 18}" width="38" height="22" rx="3" fill="#1F7A8C" stroke="${OUTLINE_KAFE}" stroke-width="3.2"/>
      <line x1="${x + 8}" y1="${y + 29}" x2="${x + 30}" y2="${y + 29}" stroke="#F6C85F" stroke-width="2.4" stroke-linecap="round"/>
      <!-- Layar kasir -->
      <rect x="${x + 4}" y="${y}" width="30" height="19" rx="3" fill="#2B3A42" stroke="${OUTLINE_KAFE}" stroke-width="3"/>
      <rect x="${x + 7}" y="${y + 3}" width="24" height="12" rx="1" fill="#A7F3D0"/>
      <text x="${x + 19}" y="${y + 12}" text-anchor="middle" font-size="5.5" font-weight="800" fill="${OUTLINE_KAFE}">Rp 22K</text>
    </g>
  `;
}

export function renderToplesKue() {
  const x = 262;
  const y = 294;
  return `
    <g>
      <rect x="${x + 2}" y="${y + 7}" width="24" height="36" rx="6" fill="#FEF3C7" opacity="0.88" stroke="${OUTLINE_KAFE}" stroke-width="3"/>
      <!-- Biskuit cokelat di dalam toples -->
      <circle cx="${x + 10}" cy="${y + 33}" r="5" fill="#C97A3E" stroke="${OUTLINE_KAFE}" stroke-width="1.6"/>
      <circle cx="${x + 18}" cy="${y + 32}" r="5" fill="#B5652B" stroke="${OUTLINE_KAFE}" stroke-width="1.6"/>
      <circle cx="${x + 14}" cy="${y + 24}" r="5" fill="#D48E58" stroke="${OUTLINE_KAFE}" stroke-width="1.6"/>
      <circle cx="${x + 11}" cy="${y + 17}" r="4.5" fill="#C97A3E" stroke="${OUTLINE_KAFE}" stroke-width="1.6"/>
      <!-- Tutup toples -->
      <rect x="${x + 3}" y="${y}" width="22" height="7" rx="3" fill="#E4572E" stroke="${OUTLINE_KAFE}" stroke-width="2.6"/>
    </g>
  `;
}

export function renderEtalaseRoti() {
  const x = 292;
  const y = 280;
  const ew = 54;
  const eh = 58;
  return `
    <g>
      <rect x="${x + 3}" y="${y + 3}" width="${ew}" height="${eh}" rx="4" fill="${OUTLINE_KAFE}"/>
      <rect x="${x}" y="${y}" width="${ew}" height="${eh}" rx="4" fill="#E0F2FE" opacity="0.92" stroke="${OUTLINE_KAFE}" stroke-width="3.4"/>
      <line x1="${x + 3}" y1="${y + 29}" x2="${x + ew - 3}" y2="${y + 29}" stroke="${OUTLINE_KAFE}" stroke-width="2.6"/>
      <!-- Rak atas: croissant & donat -->
      <ellipse cx="${x + 16}" cy="${y + 21}" rx="8" ry="4.5" fill="#F4A261" stroke="${OUTLINE_KAFE}" stroke-width="2"/>
      <circle cx="${x + 37}" cy="${y + 20}" r="5.5" fill="#FFAFCC" stroke="${OUTLINE_KAFE}" stroke-width="2"/>
      <circle cx="${x + 37}" cy="${y + 20}" r="1.8" fill="#FFFDF7"/>
      <!-- Rak bawah: muffin & roti -->
      <rect x="${x + 9}" y="${y + 44}" width="14" height="10" rx="2" fill="#D97706" stroke="${OUTLINE_KAFE}" stroke-width="2"/>
      <ellipse cx="${x + 16}" cy="${y + 43}" rx="8" ry="4" fill="#8C5327" stroke="${OUTLINE_KAFE}" stroke-width="1.8"/>
      <ellipse cx="${x + 39}" cy="${y + 48}" rx="9" ry="5" fill="#F6C85F" stroke="${OUTLINE_KAFE}" stroke-width="2"/>
    </g>
  `;
}

export function renderKursiBar() {
  const kursi = (bx) => `
    <g>
      <!-- Kaki besi kursi bar -->
      <line x1="${bx + 6}" y1="414" x2="${bx + 2}" y2="498" stroke="${OUTLINE_KAFE}" stroke-width="3.4"/>
      <line x1="${bx + 26}" y1="414" x2="${bx + 30}" y2="498" stroke="${OUTLINE_KAFE}" stroke-width="3.4"/>
      <line x1="${bx + 16}" y1="414" x2="${bx + 16}" y2="496" stroke="${OUTLINE_KAFE}" stroke-width="3"/>
      <line x1="${bx + 4}" y1="466" x2="${bx + 28}" y2="466" stroke="${OUTLINE_KAFE}" stroke-width="2.8"/>
      <!-- Dudukan kayu bulat -->
      <ellipse cx="${bx + 16}" cy="410" rx="18" ry="6.5" fill="#D48E58" stroke="${OUTLINE_KAFE}" stroke-width="3.2"/>
      <ellipse cx="${bx + 16}" cy="407" rx="16" ry="5" fill="#F4A261" stroke="${OUTLINE_KAFE}" stroke-width="2.4"/>
    </g>
  `;
  return `<g>${kursi(148)}${kursi(202)}</g>`;
}

export function renderKotakTip() {
  const x = 244;
  const y = 320;
  return `
    <g>
      <rect x="${x}" y="${y}" width="15" height="20" rx="3" fill="#FFFDF7" opacity="0.92" stroke="${OUTLINE_KAFE}" stroke-width="2.4"/>
      <circle cx="${x + 6}" cy="${y + 14}" r="2.2" fill="#F6C85F" stroke="${OUTLINE_KAFE}" stroke-width="1"/>
      <circle cx="${x + 10}" cy="${y + 15}" r="2" fill="#F6C85F" stroke="${OUTLINE_KAFE}" stroke-width="1"/>
      <rect x="${x + 2}" y="${y + 5}" width="11" height="5" fill="#2A9D8F"/>
      <text x="${x + 7.5}" y="${y + 9}" text-anchor="middle" font-size="3.6" font-weight="800" fill="#FFFDF7">TIP</text>
    </g>
  `;
}

export function renderStickyNote({ cfg }) {
  const x = 176;
  const y = 384;
  const teks = escTeksKafe(cfg.teks?.stickyNote || 'Wifi: Kopi123').slice(0, 14);
  return `
    <g transform="rotate(-6 ${x + 18} ${y + 16})">
      <rect x="${x + 2}" y="${y + 2}" width="36" height="32" rx="2" fill="${OUTLINE_KAFE}" opacity="0.35"/>
      <rect x="${x}" y="${y}" width="36" height="32" rx="2" fill="#F6C85F" stroke="${OUTLINE_KAFE}" stroke-width="2.6"/>
      <circle cx="${x + 18}" cy="${y + 4}" r="2.5" fill="#E4572E" stroke="${OUTLINE_KAFE}" stroke-width="1.4"/>
      <text x="${x + 18}" y="${y + 18}" text-anchor="middle" font-size="4.8" font-weight="800" fill="${OUTLINE_KAFE}">${teks}</text>
      <line x1="${x + 6}" y1="${y + 24}" x2="${x + 30}" y2="${y + 24}" stroke="#1F7A8C" stroke-width="1.6"/>
    </g>
  `;
}
