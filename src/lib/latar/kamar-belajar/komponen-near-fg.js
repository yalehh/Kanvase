// Lapisan NEAR (Lantai & Dekorasi Lantai) dan FOREGROUND (Bingkai Sudut & Vignette)
import { OUTLINE_KAMAR } from './model.js';

export function renderLantai({ w, h, lantaiY, cfg, varian, waktu = 0, kurangiGerak = false }) {
  const papanH = h - lantaiY;
  const garis = varian.lantaiGaris;
  const denyut = kurangiGerak ? 0 : Math.sin(waktu * 0.95) * 0.04;
  return `
    <g>
      <rect x="0" y="${lantaiY}" width="${w}" height="${papanH}" fill="${cfg.warnaLantai}" stroke="${OUTLINE_KAMAR}" stroke-width="3.6" style="transition: fill 1s ease;"/>
      <!-- Pola papan kayu perspektif halus -->
      <line x1="0" y1="${lantaiY + 26}" x2="${w}" y2="${lantaiY + 26}" stroke="${garis}" stroke-width="2.2"/>
      <line x1="0" y1="${lantaiY + 58}" x2="${w}" y2="${lantaiY + 58}" stroke="${garis}" stroke-width="2.2"/>
      <line x1="0" y1="${lantaiY + 94}" x2="${w}" y2="${lantaiY + 94}" stroke="${garis}" stroke-width="2.2"/>
      <line x1="68" y1="${lantaiY}" x2="54" y2="${lantaiY + 26}" stroke="${garis}" stroke-width="2"/>
      <line x1="196" y1="${lantaiY}" x2="202" y2="${lantaiY + 26}" stroke="${garis}" stroke-width="2"/>
      <line x1="300" y1="${lantaiY}" x2="314" y2="${lantaiY + 26}" stroke="${garis}" stroke-width="2"/>
      <line x1="126" y1="${lantaiY + 26}" x2="114" y2="${lantaiY + 58}" stroke="${garis}" stroke-width="2"/>
      <line x1="252" y1="${lantaiY + 26}" x2="266" y2="${lantaiY + 58}" stroke="${garis}" stroke-width="2"/>
      <line x1="88" y1="${lantaiY + 58}" x2="72" y2="${lantaiY + 94}" stroke="${garis}" stroke-width="2"/>
      <line x1="224" y1="${lantaiY + 58}" x2="238" y2="${lantaiY + 94}" stroke="${garis}" stroke-width="2"/>
      <!-- Cahaya biru lembut dari jendela ke lantai (malam) / hangat matahari (pagi) / oranye (sore) -->
      ${
        varian.cahayaBulan
          ? `<ellipse cx="164" cy="${lantaiY + 42}" rx="86" ry="26" fill="#93C5FD" opacity="${(0.16 + denyut).toFixed(2)}" pointer-events="none"/>`
          : varian.sorotMatahari
            ? `<polygon points="104,${lantaiY} 290,${lantaiY} 330,${h} 64,${h}" fill="#FFF7CC" opacity="${(0.24 + denyut).toFixed(2)}" pointer-events="none"/>`
            : `<ellipse cx="184" cy="${lantaiY + 38}" rx="84" ry="22" fill="#FDBA74" opacity="${(0.15 + denyut).toFixed(2)}" pointer-events="none"/>`
      }
      <!-- Pantulan sorotan kuning hangat dari lampu meja di lantai dekat meja -->
      ${
        varian.lampuMejaNyala
          ? `<ellipse cx="236" cy="${lantaiY + 24}" rx="84" ry="20" fill="#FFE680" opacity="${(0.22 + denyut).toFixed(2)}" pointer-events="none"/>`
          : ''
      }
    </g>
  `;
}

export function renderKarpet({ cfg }) {
  const cx = 180;
  const cy = 542;
  return `
    <g>
      <ellipse cx="${cx + 3}" cy="${cy + 3}" rx="108" ry="30" fill="${OUTLINE_KAMAR}"/>
      <ellipse cx="${cx}" cy="${cy}" rx="108" ry="30" fill="${cfg.warnaKarpet}" stroke="${OUTLINE_KAMAR}" stroke-width="3.6" style="transition: fill 1s ease;"/>
      <ellipse cx="${cx}" cy="${cy}" rx="82" ry="21" fill="none" stroke="#FBF6EC" stroke-width="3" stroke-dasharray="10 6"/>
      <ellipse cx="${cx}" cy="${cy}" rx="54" ry="13" fill="${cfg.warnaAksen}" stroke="${OUTLINE_KAMAR}" stroke-width="2.8" opacity="0.92"/>
    </g>
  `;
}

export function renderBantal() {
  const x = 266;
  const y = 516;
  return `
    <g>
      <ellipse cx="${x + 26}" cy="${y + 24}" rx="28" ry="12" fill="${OUTLINE_KAMAR}"/>
      <path d="M${x},${y + 12} Q${x + 24},${y} ${x + 48},${y + 12} Q${x + 52},${y + 26} ${x + 24},${y + 28} Q${x - 4},${y + 26} ${x},${y + 12} Z" fill="#F6C85F" stroke="${OUTLINE_KAMAR}" stroke-width="3.4"/>
      <circle cx="${x + 24}" cy="${y + 14}" r="3.8" fill="#E4572E" stroke="${OUTLINE_KAMAR}" stroke-width="2"/>
    </g>
  `;
}

export function renderRansel() {
  const x = 66;
  const y = 492;
  return `
    <g transform="rotate(-8 ${x + 22} ${y + 24})">
      <rect x="${x + 4}" y="${y + 4}" width="40" height="44" rx="12" fill="${OUTLINE_KAMAR}"/>
      <rect x="${x}" y="${y}" width="40" height="44" rx="12" fill="#235699" stroke="${OUTLINE_KAMAR}" stroke-width="3.2"/>
      <!-- Tali & kantong depan ransel -->
      <path d="M${x + 12},${y} C${x + 12},${y - 10} ${x + 28},${y - 10} ${x + 28},${y}" fill="none" stroke="${OUTLINE_KAMAR}" stroke-width="3.2"/>
      <rect x="${x + 6}" y="${y + 18}" width="28" height="20" rx="6" fill="#1F7A8C" stroke="${OUTLINE_KAMAR}" stroke-width="2.4"/>
      <rect x="${x + 14}" y="${y + 10}" width="12" height="4" rx="2" fill="#F6C85F" stroke="${OUTLINE_KAMAR}" stroke-width="1.6"/>
    </g>
  `;
}

export function renderKucing({ waktu, kurangiGerak }) {
  const cx = 224;
  const cy = 532;
  const wEfektif = kurangiGerak ? 0 : waktu;
  const napas = 1 + (kurangiGerak ? 0 : Math.sin(wEfektif * 2.2) * 0.035);
  const goyangEkor = kurangiGerak ? 0 : Math.sin(wEfektif * 3.1) * 14;

  return `
    <g transform="translate(${cx}, ${cy})">
      <ellipse cx="2" cy="11" rx="20" ry="6" fill="${OUTLINE_KAMAR}" opacity="0.32"/>
      <!-- Ekor kucing bergerak -->
      <g transform="translate(14, 4) rotate(${goyangEkor.toFixed(1)})">
        <path d="M0,0 Q14,-8 12,-20" fill="none" stroke="${OUTLINE_KAMAR}" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M0,0 Q14,-8 12,-20" fill="none" stroke="#F4A261" stroke-width="3.4" stroke-linecap="round"/>
      </g>
      <!-- Badan kucing bernapas -->
      <g transform="scale(1, ${napas.toFixed(3)})">
        <ellipse cx="0" cy="4" rx="17" ry="11" fill="#F4A261" stroke="${OUTLINE_KAMAR}" stroke-width="3.2"/>
        <!-- Kepala kucing santai -->
        <polygon points="-18,-6 -20,-18 -9,-12" fill="#F4A261" stroke="${OUTLINE_KAMAR}" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="-4,-6 -2,-18 -13,-12" fill="#F4A261" stroke="${OUTLINE_KAMAR}" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="-11" cy="-4" r="9.5" fill="#F4A261" stroke="${OUTLINE_KAMAR}" stroke-width="3.2"/>
        <path d="M-15,-4 Q-13,-2 -11,-4 M-9,-4 Q-7,-2 -5,-4" fill="none" stroke="${OUTLINE_KAMAR}" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="-11" cy="-1" r="1.3" fill="#E4572E"/>
      </g>
    </g>
  `;
}

export function renderKertasLantai() {
  return `
    <g>
      <!-- Kertas catatan berserakan -->
      <g transform="translate(106, 560) rotate(-14)">
        <rect x="0" y="0" width="24" height="18" rx="2" fill="#FFFDF7" stroke="${OUTLINE_KAMAR}" stroke-width="3"/>
        <line x1="4" y1="5" x2="18" y2="5" stroke="#1F7A8C" stroke-width="1.6"/>
        <line x1="4" y1="10" x2="15" y2="10" stroke="${OUTLINE_KAMAR}" stroke-width="1.6"/>
      </g>
      <g transform="translate(132, 570) rotate(9)">
        <rect x="0" y="0" width="22" height="16" rx="2" fill="#FEF3C7" stroke="${OUTLINE_KAMAR}" stroke-width="3"/>
        <line x1="4" y1="6" x2="17" y2="6" stroke="#E4572E" stroke-width="1.6"/>
      </g>
      <!-- Buku terbuka di lantai kiri -->
      <g transform="translate(48, 544) rotate(6)">
        <polygon points="0,4 18,0 36,4 34,16 18,12 2,16" fill="#FFFFFF" stroke="${OUTLINE_KAMAR}" stroke-width="3" stroke-linejoin="round"/>
        <line x1="18" y1="1" x2="18" y2="12" stroke="${OUTLINE_KAMAR}" stroke-width="2"/>
      </g>
    </g>
  `;
}

export function renderSandal() {
  const x = 96;
  const y = 592;
  return `
    <g>
      <g transform="translate(${x}, ${y}) rotate(-12)">
        <ellipse cx="10" cy="7" rx="11" ry="6" fill="${OUTLINE_KAMAR}"/>
        <ellipse cx="9" cy="6" rx="10.5" ry="5.5" fill="#1F7A8C" stroke="${OUTLINE_KAMAR}" stroke-width="3"/>
        <path d="M5,2 Q10,6 5,10" fill="none" stroke="#F6C85F" stroke-width="3.2" stroke-linecap="round"/>
      </g>
      <g transform="translate(${x + 26}, ${y + 6}) rotate(8)">
        <ellipse cx="10" cy="7" rx="11" ry="6" fill="${OUTLINE_KAMAR}"/>
        <ellipse cx="9" cy="6" rx="10.5" ry="5.5" fill="#1F7A8C" stroke="${OUTLINE_KAMAR}" stroke-width="3"/>
        <path d="M5,2 Q10,6 5,10" fill="none" stroke="#F6C85F" stroke-width="3.2" stroke-linecap="round"/>
      </g>
    </g>
  `;
}

export function renderBotolMinum() {
  const x = 216;
  const y = 576;
  return `
    <g transform="translate(${x}, ${y}) rotate(6)">
      <ellipse cx="9" cy="28" rx="10" ry="3.5" fill="${OUTLINE_KAMAR}" opacity="0.35"/>
      <rect x="2" y="6" width="14" height="22" rx="4" fill="#2A9D8F" stroke="${OUTLINE_KAMAR}" stroke-width="3.2"/>
      <rect x="4" y="12" width="10" height="8" rx="1.5" fill="#FBF6EC" stroke="${OUTLINE_KAMAR}" stroke-width="1.6"/>
      <rect x="4.5" y="1" width="9" height="6" rx="2" fill="#F6C85F" stroke="${OUTLINE_KAMAR}" stroke-width="2.8"/>
    </g>
  `;
}

export function renderMainanKecil() {
  const x = 250;
  const y = 582;
  return `
    <g>
      <ellipse cx="${x + 14}" cy="${y + 24}" rx="15" ry="4.5" fill="${OUTLINE_KAMAR}" opacity="0.3"/>
      <!-- Balok mainan & bebek mini di lantai -->
      <rect x="${x}" y="${y + 8}" width="14" height="14" rx="2" fill="#E4572E" stroke="${OUTLINE_KAMAR}" stroke-width="3"/>
      <rect x="${x + 15}" y="${y + 10}" width="13" height="12" rx="2" fill="#235699" stroke="${OUTLINE_KAMAR}" stroke-width="3"/>
      <rect x="${x + 7}" y="${y - 4}" width="13" height="13" rx="2" fill="#F6C85F" stroke="${OUTLINE_KAMAR}" stroke-width="3"/>
    </g>
  `;
}

export function renderDaunDepan({ h, waktu, kurangiGerak }) {
  const goyang = kurangiGerak ? 0 : Math.sin(waktu * 1.5) * 2.5;
  return `
    <g transform="translate(-8, ${h - 104}) rotate(${goyang.toFixed(2)} 16 90)">
      <path d="M0,112 Q18,46 62,16 Q42,68 18,112 Z" fill="#2A9D8F" stroke="${OUTLINE_KAMAR}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M-4,114 Q36,68 88,58 Q56,96 14,116 Z" fill="#3D8A5A" stroke="${OUTLINE_KAMAR}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M8,118 Q10,58 24,18 Q2,56 -6,118 Z" fill="#52B788" stroke="${OUTLINE_KAMAR}" stroke-width="3" stroke-linejoin="round"/>
    </g>
  `;
}

export function renderBukuDepan({ w, h }) {
  const x = w - 74;
  const y = h - 66;
  return `
    <g>
      <rect x="${x + 4}" y="${y + 24}" width="66" height="20" rx="3" fill="${OUTLINE_KAMAR}"/>
      <rect x="${x}" y="${y + 22}" width="66" height="20" rx="3" fill="#235699" stroke="${OUTLINE_KAMAR}" stroke-width="3.2"/>
      <rect x="${x + 6}" y="${y + 6}" width="58" height="17" rx="3" fill="#E4572E" stroke="${OUTLINE_KAMAR}" stroke-width="3.2"/>
      <rect x="${x + 12}" y="${y - 8}" width="48" height="15" rx="3" fill="#F6C85F" stroke="${OUTLINE_KAMAR}" stroke-width="3"/>
    </g>
  `;
}

export function renderVignette({ w, h, varian }) {
  return `
    <g pointer-events="none">
      ${
        varian.tingkatGelap > 0
          ? `<rect x="0" y="0" width="${w}" height="${h}" fill="#0F172A" opacity="${varian.tingkatGelap}" style="transition: opacity 1s ease;"/>`
          : ''
      }
      <rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="#18120E" stroke-width="26" opacity="${varian.vignetteOpasitas}" style="transition: opacity 1s ease;"/>
    </g>
  `;
}
