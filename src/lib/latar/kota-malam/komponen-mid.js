// Lapisan MID Kota Malam: Deretan Toko + Papan Neon Berkedip, Halte Bus + Bangku, 3 Tiang Lampu Jalan,
// Mobil Kartun Parkir, Mobil Lewat Pelan, Tong Sampah, Kios Bakso/Kopi Beruap
import { OUTLINE_KOTA, escTeksKota } from './model.js';

export function renderDeretanToko({ cfg, waktu, kurangiGerak }) {
  const neon = cfg.warnaNeon || '#FF4D8D';
  const aksen = cfg.warnaAksen || '#F6C85F';
  const teks1 = escTeksKota(cfg.teks?.papanNeon1 || 'KOPI 24J').slice(0, 12);
  const teks2 = escTeksKota(cfg.teks?.papanNeon2 || 'BAKSO ENAK').slice(0, 12);
  const wEfektif = kurangiGerak ? 0 : waktu;
  const kedip1 = kurangiGerak ? 1 : Math.sin(wEfektif * 5.2) > -0.4 ? 1 : 0.45;
  const kedip2 = kurangiGerak ? 1 : Math.cos(wEfektif * 4.4) > -0.35 ? 1 : 0.5;

  return `
    <g data-kota-anim="neon-toko">
      <!-- Toko kiri -->
      <rect x="8" y="294" width="128" height="170" rx="4" fill="#2A204E" stroke="${OUTLINE_KOTA}" stroke-width="3.4"/>
      <rect x="18" y="346" width="108" height="70" rx="3" fill="#4C1D95" stroke="${OUTLINE_KOTA}" stroke-width="2.6"/>
      <rect x="24" y="352" width="96" height="58" fill="#FFE680" opacity="0.28"/>
      <!-- Papan Neon 1 -->
      <rect x="16" y="304" width="112" height="32" rx="5" fill="#111827" stroke="${neon}" stroke-width="3" opacity="${kedip1}"/>
      <text x="72" y="325" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="900" font-size="11.5" fill="${neon}" opacity="${kedip1}">${teks1}</text>

      <!-- Toko kanan -->
      <rect x="218" y="286" width="134" height="178" rx="4" fill="#1F294D" stroke="${OUTLINE_KOTA}" stroke-width="3.4"/>
      <rect x="228" y="342" width="114" height="74" rx="3" fill="#312E81" stroke="${OUTLINE_KOTA}" stroke-width="2.6"/>
      <!-- Papan Neon 2 -->
      <rect x="226" y="298" width="118" height="32" rx="5" fill="#111827" stroke="${aksen}" stroke-width="3" opacity="${kedip2}"/>
      <text x="285" y="319" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="900" font-size="11.5" fill="${aksen}" opacity="${kedip2}">${teks2}</text>
    </g>
  `;
}

export function renderHalteBus({ cfg }) {
  const x = 14;
  const y = 376;
  const namaHalte = escTeksKota(cfg.teks?.namaHalte || 'HALTE KOTA').slice(0, 14);
  const aksen = cfg.warnaAksen || '#F6C85F';

  return `
    <g>
      <rect x="${x + 4}" y="${y + 4}" width="102" height="122" rx="4" fill="${OUTLINE_KOTA}" opacity="0.3"/>
      <!-- Atap halte & tiang -->
      <rect x="${x}" y="${y}" width="104" height="16" rx="4" fill="#235699" stroke="${OUTLINE_KOTA}" stroke-width="3.2"/>
      <rect x="${x + 12}" y="${y + 3}" width="80" height="10" rx="2" fill="#111827"/>
      <text x="${x + 52}" y="${y + 11}" text-anchor="middle" font-size="7.5" font-weight="800" fill="${aksen}">${namaHalte}</text>
      <line x1="${x + 10}" y1="${y + 16}" x2="${x + 10}" y2="${y + 122}" stroke="${OUTLINE_KOTA}" stroke-width="4"/>
      <line x1="${x + 92}" y1="${y + 16}" x2="${x + 92}" y2="${y + 122}" stroke="${OUTLINE_KOTA}" stroke-width="4"/>
      <!-- Kaca belakang halte -->
      <rect x="${x + 14}" y="${y + 20}" width="74" height="66" rx="3" fill="#93C5FD" opacity="0.28" stroke="${OUTLINE_KOTA}" stroke-width="2.4"/>
      <!-- Bangku halte -->
      <rect x="${x + 18}" y="${y + 92}" width="66" height="9" rx="2" fill="${aksen}" stroke="${OUTLINE_KOTA}" stroke-width="2.8"/>
      <line x1="${x + 26}" y1="${y + 101}" x2="${x + 26}" y2="${y + 122}" stroke="${OUTLINE_KOTA}" stroke-width="3.2"/>
      <line x1="${x + 76}" y1="${y + 101}" x2="${x + 76}" y2="${y + 122}" stroke="${OUTLINE_KOTA}" stroke-width="3.2"/>
    </g>
  `;
}

export function renderMobilLewat({ waktu, kurangiGerak, cfg }) {
  const wEfektif = kurangiGerak ? 1.8 : waktu;
  const mx = ((wEfektif * 42) % 440) - 55;
  const neon = cfg.warnaNeon || '#FF4D8D';
  return `
    <g data-kota-anim="mobil-lewat" transform="translate(${mx.toFixed(1)}, 456)">
      <path d="M4,18 L12,4 L44,4 L54,18 L64,20 L64,32 L0,32 L0,20 Z" fill="#6366F1" stroke="${OUTLINE_KOTA}" stroke-width="2.8" stroke-linejoin="round"/>
      <rect x="14" y="8" width="26" height="10" rx="2" fill="#BAE6FD" stroke="${OUTLINE_KOTA}" stroke-width="1.8"/>
      <circle cx="14" cy="32" r="6.5" fill="#1F2937" stroke="${OUTLINE_KOTA}" stroke-width="2.4"/>
      <circle cx="50" cy="32" r="6.5" fill="#1F2937" stroke="${OUTLINE_KOTA}" stroke-width="2.4"/>
      <circle cx="62" cy="24" r="3" fill="#FEF08A"/>
      <polygon points="64,22 104,16 104,34 64,27" fill="#FEF08A" opacity="0.25"/>
      <circle cx="2" cy="24" r="2.5" fill="${neon}"/>
    </g>
  `;
}

export function renderMobilParkir({ cfg }) {
  const x = 128;
  const y = 424;
  return `
    <g>
      <ellipse cx="${x + 42}" cy="${y + 40}" rx="42" ry="6" fill="${OUTLINE_KOTA}" opacity="0.35"/>
      <path d="M${x + 6},${y + 18} L${x + 16},${y + 2} L${x + 58},${y + 2} L${x + 70},${y + 18} L${x + 82},${y + 20} L${x + 82},${y + 34} L${x},${y + 34} L${x},${y + 20} Z" fill="${cfg.warnaNeon || '#FF4D8D'}" stroke="${OUTLINE_KOTA}" stroke-width="3.2" stroke-linejoin="round"/>
      <rect x="${x + 19}" y="${y + 6}" width="18" height="11" rx="2" fill="#E0F2FE" stroke="${OUTLINE_KOTA}" stroke-width="2"/>
      <rect x="${x + 41}" y="${y + 6}" width="17" height="11" rx="2" fill="#E0F2FE" stroke="${OUTLINE_KOTA}" stroke-width="2"/>
      <circle cx="${x + 18}" cy="${y + 34}" r="7.5" fill="#1F2937" stroke="${OUTLINE_KOTA}" stroke-width="2.6"/>
      <circle cx="${x + 18}" cy="${y + 34}" r="3" fill="#CBD5E1"/>
      <circle cx="${x + 66}" cy="${y + 34}" r="7.5" fill="#1F2937" stroke="${OUTLINE_KOTA}" stroke-width="2.6"/>
      <circle cx="${x + 66}" cy="${y + 34}" r="3" fill="#CBD5E1"/>
      <circle cx="${x + 80}" cy="${y + 24}" r="3" fill="#FEF08A"/>
    </g>
  `;
}

export function renderKiosBakso({ cfg, waktu, kurangiGerak }) {
  const x = 252;
  const y = 362;
  const wEfektif = kurangiGerak ? 0 : waktu;
  const uap = (wEfektif * 14) % 18;
  const aksen = cfg.warnaAksen || '#F6C85F';

  return `
    <g>
      <rect x="${x + 4}" y="${y + 42}" width="92" height="96" rx="4" fill="${OUTLINE_KOTA}"/>
      <rect x="${x}" y="${y + 38}" width="92" height="96" rx="4" fill="#1F7A8C" stroke="${OUTLINE_KOTA}" stroke-width="3.4"/>
      <!-- Kanopi tenda bergaris -->
      <polygon points="${x - 6},${y + 38} ${x + 98},${y + 38} ${x + 90},${y + 18} ${x + 2},${y + 18}" fill="#E4572E" stroke="${OUTLINE_KOTA}" stroke-width="3.2" stroke-linejoin="round"/>
      <rect x="${x + 10}" y="${y + 12}" width="72" height="14" rx="3" fill="#111827" stroke="${aksen}" stroke-width="2.4"/>
      <text x="${x + 46}" y="${y + 22}" text-anchor="middle" font-size="7.5" font-weight="800" fill="${aksen}">BAKSO &amp; KOPI</text>
      <!-- Panci uap & mangkuk di etalase kios -->
      <rect x="${x + 10}" y="${y + 48}" width="72" height="32" rx="2" fill="#FFFDF7" stroke="${OUTLINE_KOTA}" stroke-width="2.4"/>
      <rect x="${x + 18}" y="${y + 62}" width="24" height="16" rx="2" fill="#9CA3AF" stroke="${OUTLINE_KOTA}" stroke-width="2.2"/>
      <!-- ANIMASI: Uap dari kios -->
      <g data-kota-anim="uap-kios" opacity="${kurangiGerak ? 0.5 : (0.8 - (uap / 20) * 0.5).toFixed(2)}">
        <path d="M${x + 25},${(y + 58 - uap).toFixed(1)} Q${x + 22},${(y + 52 - uap).toFixed(1)} ${x + 27},${(y + 46 - uap).toFixed(1)}" fill="none" stroke="#FFFDF7" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M${x + 33},${(y + 59 - ((uap + 7) % 18)).toFixed(1)} Q${x + 36},${(y + 53 - ((uap + 7) % 18)).toFixed(1)} ${x + 31},${(y + 47 - ((uap + 7) % 18)).toFixed(1)}" fill="none" stroke="#FFFDF7" stroke-width="2.2" stroke-linecap="round"/>
      </g>
    </g>
  `;
}

export function renderTongSampahKota() {
  const x = 224;
  const y = 458;
  return `
    <g>
      <rect x="${x + 2}" y="${y + 2}" width="22" height="34" rx="3" fill="${OUTLINE_KOTA}"/>
      <rect x="${x}" y="${y}" width="22" height="34" rx="3" fill="#475569" stroke="${OUTLINE_KOTA}" stroke-width="3"/>
      <rect x="${x - 2}" y="${y - 4}" width="26" height="6" rx="2" fill="#2A9D8F" stroke="${OUTLINE_KOTA}" stroke-width="2.6"/>
    </g>
  `;
}

export function renderTiangLampuJalan({ varian, waktu, kurangiGerak }) {
  const nyala = varian.lampuJalanNyala !== false;
  const pulsa = nyala ? (kurangiGerak ? 0.25 : 0.23 + Math.sin(waktu * 1.1) * 0.04) : 0;
  const tiang = (tx) => `
    <g>
      <line x1="${tx}" y1="262" x2="${tx}" y2="498" stroke="${OUTLINE_KOTA}" stroke-width="4.5"/>
      <path d="M${tx},266 Q${tx + 14},256 ${tx + 24},268" fill="none" stroke="${OUTLINE_KOTA}" stroke-width="3.6"/>
      <ellipse cx="${tx + 24}" cy="272" rx="9" ry="5" fill="${nyala ? '#FEF08A' : '#94A3B8'}" stroke="${OUTLINE_KOTA}" stroke-width="2.6"/>
      ${
        nyala
          ? `<polygon points="${tx + 16},276 ${tx + 32},276 ${tx + 72},538 ${tx - 24},538" fill="#FFE680" opacity="${pulsa.toFixed(2)}" pointer-events="none"/>`
          : ''
      }
    </g>
  `;
  return `<g>${tiang(36)}${tiang(182)}${tiang(326)}</g>`;
}
