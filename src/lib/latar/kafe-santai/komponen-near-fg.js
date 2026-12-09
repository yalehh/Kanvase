// Lapisan NEAR & FOREGROUND Kafe Santai:
// Lantai kotak hitam-krem, Meja bundar + kopi beruap + croissant, Kursi kafe, Tas belanja,
// Properti cerita (Payung, Kucing di kursi, Gelas tumpah, Buku menu lantai, Lampu lilin, Kotak takeaway),
// Daun pojok, Papan neon "OPEN" berkedip, dan Garis Lantai + Slot Karakter.
import { OUTLINE_KAFE, SLOT_KARAKTER_KAFE, escTeksKafe } from './model.js';

export function renderLantaiKotak({ w, h, lantaiY, cfg, varian, waktu = 0, kurangiGerak = false }) {
  const c1 = cfg.warnaLantai || varian.lantai || '#F7E7CA';
  const c2 = cfg.warnaLantaiKedua || varian.lantaiKedua || '#2E2824';
  const papanH = h - lantaiY;
  const cols = 10;
  const rows = 4;
  const rowH = papanH / rows;
  const denyut = kurangiGerak ? 0 : Math.sin(waktu * 1.05) * 0.03;

  let tiles = '';
  for (let r = 0; r < rows; r++) {
    const y0 = lantaiY + r * rowH;
    const y1 = lantaiY + (r + 1) * rowH;
    const spreadTop = 1 + r * 0.08;
    const spreadBot = 1 + (r + 1) * 0.08;
    for (let c = -1; c <= cols; c++) {
      const f0 = c / cols - 0.5;
      const f1 = (c + 1) / cols - 0.5;
      const xTop0 = w / 2 + f0 * w * spreadTop;
      const xTop1 = w / 2 + f1 * w * spreadTop;
      const xBot0 = w / 2 + f0 * w * spreadBot;
      const xBot1 = w / 2 + f1 * w * spreadBot;
      const gelap = (r + c) % 2 === 0;
      tiles += `<polygon points="${xTop0.toFixed(1)},${y0.toFixed(1)} ${xTop1.toFixed(1)},${y0.toFixed(1)} ${xBot1.toFixed(1)},${y1.toFixed(1)} ${xBot0.toFixed(1)},${y1.toFixed(1)}" fill="${gelap ? c2 : c1}" stroke="${OUTLINE_KAFE}" stroke-width="2" style="transition: fill 1s ease;"/>`;
    }
  }

  return `
    <g>
      <rect x="0" y="${lantaiY}" width="${w}" height="${papanH}" fill="${c1}" stroke="${OUTLINE_KAFE}" stroke-width="3.6"/>
      ${tiles}
      <!-- Garis horizon lantai tegas -->
      <line x1="0" y1="${lantaiY}" x2="${w}" y2="${lantaiY}" stroke="${OUTLINE_KAFE}" stroke-width="3.6"/>
      <!-- Pantulan cahaya jendela / bohlam di lantai -->
      ${
        varian.cahayaJalan
          ? `<ellipse cx="148" cy="${lantaiY + 46}" rx="92" ry="26" fill="#93C5FD" opacity="${(0.14 + denyut).toFixed(2)}" pointer-events="none"/>`
          : varian.sorotMatahari
            ? `<polygon points="36,${lantaiY} 224,${lantaiY} 266,${h} 10,${h}" fill="#FFF7CC" opacity="${(0.2 + denyut).toFixed(2)}" pointer-events="none"/>`
            : `<ellipse cx="164" cy="${lantaiY + 44}" rx="90" ry="24" fill="#FDBA74" opacity="${(0.14 + denyut).toFixed(2)}" pointer-events="none"/>`
      }
      ${
        varian.lampuGantungNyala !== false
          ? `<ellipse cx="220" cy="${lantaiY + 34}" rx="100" ry="22" fill="#FFE680" opacity="${(0.16 + denyut).toFixed(2)}" pointer-events="none"/>`
          : ''
      }
    </g>
  `;
}

export function renderKursiKafe() {
  const x = 24;
  const y = 452;
  return `
    <g>
      <ellipse cx="${x + 20}" cy="${y + 72}" rx="20" ry="5.5" fill="${OUTLINE_KAFE}" opacity="0.28"/>
      <!-- Sandaran kursi -->
      <rect x="${x + 4}" y="${y}" width="8" height="44" rx="2" fill="#8C5327" stroke="${OUTLINE_KAFE}" stroke-width="3"/>
      <rect x="${x + 2}" y="${y - 2}" width="26" height="14" rx="3" fill="#B57240" stroke="${OUTLINE_KAFE}" stroke-width="3"/>
      <!-- Kaki depan & belakang -->
      <line x1="${x + 7}" y1="${y + 38}" x2="${x + 5}" y2="${y + 72}" stroke="${OUTLINE_KAFE}" stroke-width="3.2"/>
      <line x1="${x + 32}" y1="${y + 38}" x2="${x + 34}" y2="${y + 72}" stroke="${OUTLINE_KAFE}" stroke-width="3.2"/>
      <!-- Dudukan -->
      <rect x="${x + 2}" y="${y + 34}" width="35" height="9" rx="3" fill="#D48E58" stroke="${OUTLINE_KAFE}" stroke-width="3.2"/>
    </g>
  `;
}

export function renderKucingKursi({ waktu, kurangiGerak }) {
  const cx = 42;
  const cy = 481;
  const wEfektif = kurangiGerak ? 0 : waktu;
  const napas = 1 + (kurangiGerak ? 0 : Math.sin(wEfektif * 2.1) * 0.035);
  const goyangEkor = kurangiGerak ? 0 : Math.sin(wEfektif * 3) * 14;

  return `
    <g transform="translate(${cx}, ${cy})">
      <g transform="translate(-12, 2) rotate(${goyangEkor.toFixed(1)})">
        <path d="M0,0 Q-12,-6 -10,-16" fill="none" stroke="${OUTLINE_KAFE}" stroke-width="6" stroke-linecap="round"/>
        <path d="M0,0 Q-12,-6 -10,-16" fill="none" stroke="#F4A261" stroke-width="3.2" stroke-linecap="round"/>
      </g>
      <g transform="scale(1, ${napas.toFixed(3)})">
        <ellipse cx="0" cy="0" rx="13" ry="8.5" fill="#F4A261" stroke="${OUTLINE_KAFE}" stroke-width="3"/>
        <polygon points="4,-8 3,-18 11,-12" fill="#F4A261" stroke="${OUTLINE_KAFE}" stroke-width="2.6"/>
        <polygon points="14,-8 16,-18 8,-12" fill="#F4A261" stroke="${OUTLINE_KAFE}" stroke-width="2.6"/>
        <circle cx="9" cy="-5" r="8" fill="#F4A261" stroke="${OUTLINE_KAFE}" stroke-width="3"/>
        <path d="M5,-5 Q7,-3 9,-5 M11,-5 Q13,-3 15,-5" fill="none" stroke="${OUTLINE_KAFE}" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="9" cy="-2" r="1.2" fill="#E4572E"/>
      </g>
    </g>
  `;
}

export function renderMejaBundar({ waktu, kurangiGerak }) {
  const cx = 86;
  const cy = 468;
  const wEfektif = kurangiGerak ? 0 : waktu;
  const uapY = (wEfektif * 13) % 14;

  return `
    <g>
      <!-- Bayangan meja bundar di lantai -->
      <ellipse cx="${cx + 2}" cy="${cy + 58}" rx="28" ry="8" fill="${OUTLINE_KAFE}" opacity="0.28"/>
      <!-- Tiang & kaki meja besi -->
      <line x1="${cx}" y1="${cy + 6}" x2="${cx}" y2="${cy + 54}" stroke="${OUTLINE_KAFE}" stroke-width="4.5"/>
      <ellipse cx="${cx}" cy="${cy + 55}" rx="18" ry="5" fill="#4B5563" stroke="${OUTLINE_KAFE}" stroke-width="2.8"/>
      <!-- Permukaan meja bundar kayu -->
      <ellipse cx="${cx + 2}" cy="${cy + 4}" rx="34" ry="12" fill="${OUTLINE_KAFE}"/>
      <ellipse cx="${cx}" cy="${cy}" rx="34" ry="12" fill="#D48E58" stroke="${OUTLINE_KAFE}" stroke-width="3.4"/>
      <!-- Piring & Croissant -->
      <ellipse cx="${cx + 12}" cy="${cy - 1}" rx="12" ry="4.5" fill="#FFFDF7" stroke="${OUTLINE_KAFE}" stroke-width="2"/>
      <path d="M${cx + 4},${cy - 2} Q${cx + 12},${cy - 9} ${cx + 20},${cy - 2} Q${cx + 12},${cy + 2} ${cx + 4},${cy - 2} Z" fill="#F4A261" stroke="${OUTLINE_KAFE}" stroke-width="2.2"/>
      <!-- Cangkir kopi hangat -->
      <ellipse cx="${cx - 14}" cy="${cy + 1}" rx="8" ry="3" fill="#FFFDF7" stroke="${OUTLINE_KAFE}" stroke-width="1.8"/>
      <rect x="${cx - 20}" y="${cy - 9}" width="12" height="10" rx="2" fill="#FFFDF7" stroke="${OUTLINE_KAFE}" stroke-width="2.2"/>
      <path d="M${cx - 8},${cy - 7} Q${cx - 4},${cy - 7} ${cx - 4},${cy - 4} Q${cx - 4},${cy - 1} ${cx - 8},${cy - 1}" fill="none" stroke="${OUTLINE_KAFE}" stroke-width="2"/>
      <!-- ANIMASI: Uap kopi naik di meja bundar -->
      <g data-kafe-anim="uap-meja" opacity="${kurangiGerak ? 0.55 : (0.8 - (uapY / 16) * 0.5).toFixed(2)}">
        <path d="M${cx - 16},${(cy - 12 - uapY).toFixed(1)} Q${cx - 18},${(cy - 17 - uapY).toFixed(1)} ${cx - 13},${(cy - 21 - uapY).toFixed(1)}" fill="none" stroke="#FFFDF7" stroke-width="2" stroke-linecap="round"/>
        <path d="M${cx - 11},${(cy - 13 - ((uapY + 6) % 14)).toFixed(1)} Q${cx - 9},${(cy - 18 - ((uapY + 6) % 14)).toFixed(1)} ${cx - 14},${(cy - 22 - ((uapY + 6) % 14)).toFixed(1)}" fill="none" stroke="#FFFDF7" stroke-width="2" stroke-linecap="round"/>
      </g>
    </g>
  `;
}

export function renderLampuLilin({ waktu, kurangiGerak }) {
  const x = 90;
  const y = 446;
  const kelip = kurangiGerak ? 1 : 0.8 + Math.sin(waktu * 8.5) * 0.2;
  return `
    <g>
      <rect x="${x}" y="${y + 4}" width="10" height="11" rx="2" fill="#FFFDF7" opacity="0.88" stroke="${OUTLINE_KAFE}" stroke-width="2.2"/>
      <circle cx="${x + 5}" cy="${y + 1}" r="${(6 * kelip).toFixed(1)}" fill="#FFE680" opacity="0.42"/>
      <path d="M${x + 5},${y - 3} Q${x + 8},${y + 1} ${x + 5},${y + 4} Q${x + 2},${y + 1} ${x + 5},${y - 3} Z" fill="#F6C85F" stroke="#E4572E" stroke-width="1.2"/>
    </g>
  `;
}

export function renderPayung() {
  const x = 14;
  const y = 420;
  return `
    <g transform="rotate(-12 ${x + 8} ${y + 38})">
      <line x1="${x + 10}" y1="${y}" x2="${x + 10}" y2="${y + 74}" stroke="${OUTLINE_KAFE}" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M${x + 10},${y + 74} Q${x + 16},${y + 79} ${x + 18},${y + 73}" fill="none" stroke="${OUTLINE_KAFE}" stroke-width="3.2" stroke-linecap="round"/>
      <polygon points="${x + 10},${y + 4} ${x + 2},${y + 52} ${x + 18},${y + 52}" fill="#E4572E" stroke="${OUTLINE_KAFE}" stroke-width="3" stroke-linejoin="round"/>
      <line x1="${x + 6}" y1="${y + 28}" x2="${x + 14}" y2="${y + 28}" stroke="#F6C85F" stroke-width="3.4"/>
    </g>
  `;
}

export function renderTasBelanja() {
  const x = 108;
  const y = 488;
  return `
    <g>
      <rect x="${x + 3}" y="${y + 3}" width="26" height="30" rx="3" fill="${OUTLINE_KAFE}"/>
      <rect x="${x}" y="${y}" width="26" height="30" rx="3" fill="#DFAA74" stroke="${OUTLINE_KAFE}" stroke-width="3.2"/>
      <path d="M${x + 7},${y} C${x + 7},${y - 8} ${x + 19},${y - 8} ${x + 19},${y}" fill="none" stroke="${OUTLINE_KAFE}" stroke-width="2.6"/>
      <circle cx="${x + 13}" cy="${y + 15}" r="4.5" fill="#1F7A8C" stroke="${OUTLINE_KAFE}" stroke-width="1.8"/>
    </g>
  `;
}

export function renderGelasTumpah() {
  const x = 138;
  const y = 568;
  return `
    <g>
      <!-- Genangan es kopi -->
      <path d="M${x + 16},${y + 12} Q${x + 36},${y + 4} ${x + 48},${y + 14} Q${x + 42},${y + 24} ${x + 18},${y + 20} Z" fill="#B5652B" opacity="0.88" stroke="${OUTLINE_KAFE}" stroke-width="2.4"/>
      <rect x="${x + 32}" y="${y + 11}" width="5" height="5" rx="1" fill="#E0F2FE" stroke="${OUTLINE_KAFE}" stroke-width="1.4"/>
      <!-- Gelas terguling -->
      <g transform="rotate(74 ${x + 10} ${y + 10})">
        <polygon points="${x + 2},${y} ${x + 16},${y} ${x + 14},${y + 18} ${x + 4},${y + 18}" fill="#FFFDF7" opacity="0.9" stroke="${OUTLINE_KAFE}" stroke-width="2.8"/>
        <line x1="${x + 9}" y1="${y - 6}" x2="${x + 9}" y2="${y + 10}" stroke="#E4572E" stroke-width="2.4" stroke-linecap="round"/>
      </g>
    </g>
  `;
}

export function renderBukuMenuKecil() {
  const x = 214;
  const y = 574;
  return `
    <g transform="rotate(-8 ${x + 14} ${y + 10})">
      <rect x="${x + 2}" y="${y + 2}" width="30" height="20" rx="2" fill="${OUTLINE_KAFE}"/>
      <rect x="${x}" y="${y}" width="30" height="20" rx="2" fill="#FFFDF7" stroke="${OUTLINE_KAFE}" stroke-width="2.8"/>
      <line x1="${x + 15}" y1="${y + 1}" x2="${x + 15}" y2="${y + 19}" stroke="${OUTLINE_KAFE}" stroke-width="2"/>
      <line x1="${x + 4}" y1="${y + 6}" x2="${x + 12}" y2="${y + 6}" stroke="#E4572E" stroke-width="1.6"/>
      <line x1="${x + 4}" y1="${y + 11}" x2="${x + 11}" y2="${y + 11}" stroke="${OUTLINE_KAFE}" stroke-width="1.5"/>
      <rect x="${x + 18}" y="${y + 4}" width="8" height="8" rx="1" fill="#F6C85F" stroke="${OUTLINE_KAFE}" stroke-width="1.4"/>
    </g>
  `;
}

export function renderTumpukanKardus() {
  const x = 258;
  const y = 542;
  return `
    <g>
      <rect x="${x + 3}" y="${y + 14}" width="34" height="16" rx="2" fill="${OUTLINE_KAFE}"/>
      <rect x="${x}" y="${y + 11}" width="34" height="16" rx="2" fill="#F6C85F" stroke="${OUTLINE_KAFE}" stroke-width="3"/>
      <rect x="${x + 4}" y="${y}" width="26" height="12" rx="2" fill="#FFAFCC" stroke="${OUTLINE_KAFE}" stroke-width="2.8"/>
      <line x1="${x + 12}" y1="${y}" x2="${x + 12}" y2="${y + 27}" stroke="#E4572E" stroke-width="2.2"/>
    </g>
  `;
}

export function renderDaunDepanKafe({ h, waktu, kurangiGerak }) {
  const goyang = kurangiGerak ? 0 : Math.sin(waktu * 1.4) * 3;
  return `
    <g transform="translate(0, ${h - 86}) rotate(${goyang.toFixed(1)} 0 86)">
      <path d="M-8,92 Q12,34 44,10 Q38,54 10,92 Z" fill="#2D6A4F" stroke="${OUTLINE_KAFE}" stroke-width="3.4"/>
      <path d="M-8,92 Q28,58 64,52 Q42,84 8,96 Z" fill="#40916C" stroke="${OUTLINE_KAFE}" stroke-width="3.4"/>
    </g>
  `;
}

export function renderPapanOpen({ cfg, varian, waktu, kurangiGerak }) {
  const x = 278;
  const y = 562;
  const teksOpen = escTeksKafe(cfg.teks?.papanOpen || 'OPEN').slice(0, 8);
  const wEfektif = kurangiGerak ? 0 : waktu;
  // ANIMASI: Lampu neon "OPEN" berkedip halus
  const nyalaFase = kurangiGerak ? 1 : Math.sin(wEfektif * 5.2) > -0.35 ? 1 : 0.38;
  const warnaNeon = varian.neonNyala !== false ? '#FFE680' : '#CBD5E1';

  return `
    <g data-kafe-anim="neon-open">
      <!-- Kaki papan A-frame -->
      <line x1="${x + 10}" y1="${y + 42}" x2="${x + 4}" y2="${y + 62}" stroke="${OUTLINE_KAFE}" stroke-width="3.4" stroke-linecap="round"/>
      <line x1="${x + 56}" y1="${y + 42}" x2="${x + 62}" y2="${y + 62}" stroke="${OUTLINE_KAFE}" stroke-width="3.4" stroke-linecap="round"/>
      <!-- Bingkai papan neon -->
      <rect x="${x + 3}" y="${y + 3}" width="64" height="44" rx="7" fill="${OUTLINE_KAFE}"/>
      <rect x="${x}" y="${y}" width="64" height="44" rx="7" fill="#18222F" stroke="${OUTLINE_KAFE}" stroke-width="3.4"/>
      <!-- Halo neon berkedip -->
      <rect x="${x + 5}" y="${y + 5}" width="54" height="34" rx="5" fill="none" stroke="#E4572E" stroke-width="3" opacity="${nyalaFase.toFixed(2)}"/>
      <rect x="${x + 7}" y="${y + 7}" width="50" height="30" rx="4" fill="none" stroke="${warnaNeon}" stroke-width="1.6" opacity="${nyalaFase.toFixed(2)}"/>
      <text x="${x + 32}" y="${y + 27}" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="900" font-size="13.5" fill="${warnaNeon}" opacity="${nyalaFase.toFixed(2)}">${teksOpen}</text>
    </g>
  `;
}

export function renderGarisLantaiDanSlot(w = 360, h = 640, lantaiY = 499) {
  const yKaki = Math.round(h * 0.87);
  const slotList = Object.values(SLOT_KARAKTER_KAFE);
  return `
    <g data-kafe-garis-lantai="true" pointer-events="none">
      <line x1="0" y1="${lantaiY}" x2="${w}" y2="${lantaiY}" stroke="#2A9D8F" stroke-width="2.4" stroke-dasharray="6 4"/>
      <line x1="12" y1="${yKaki}" x2="${w - 12}" y2="${yKaki}" stroke="#E4572E" stroke-width="2" stroke-dasharray="5 4"/>
      ${slotList
        .map((s) => {
          const sx = Math.round((s.x / 100) * w);
          return `
            <g transform="translate(${sx}, ${yKaki})">
              <circle cx="0" cy="0" r="6" fill="#F6C85F" stroke="${OUTLINE_KAFE}" stroke-width="2"/>
              <text x="0" y="-10" text-anchor="middle" font-size="8" font-weight="800" fill="${OUTLINE_KAFE}">${s.id.toUpperCase()}</text>
            </g>
          `;
        })
        .join('')}
    </g>
  `;
}

export function renderVignetteKafe({ w, h, varian }) {
  const op = varian.vignetteOpasitas ?? 0.25;
  return `
    <g pointer-events="none">
      <rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="${OUTLINE_KAFE}" stroke-width="8" opacity="0.22"/>
      <rect x="0" y="0" width="${w}" height="48" fill="${OUTLINE_KAFE}" opacity="${(op * 0.45).toFixed(2)}"/>
      <rect x="0" y="${h - 40}" width="${w}" height="40" fill="${OUTLINE_KAFE}" opacity="${(op * 0.5).toFixed(2)}"/>
    </g>
  `;
}
