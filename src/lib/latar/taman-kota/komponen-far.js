// Lapisan FAR Taman Kota: Langit Biru/Pagi/Sore, Awan Kartun Tebal Bergerak, Matahari Besar Bersinar, Balon Udara, Bukit Hijau & Gedung Jauh
import { OUTLINE_TAMAN } from './model.js';

export function renderLangitTaman({ w, lantaiY, cfg, varian, waktu, kurangiGerak }) {
  const wEfektif = kurangiGerak ? 0 : waktu;
  const langitAtas = cfg.warnaDinding || varian.langitAtas;
  const langitBawah = varian.langitBawah;
  const sunY = varian.matahariY || 78;
  const sunX = 286;
  const rotSinar = kurangiGerak ? 0 : wEfektif * 12;

  const awan1 = ((wEfektif * 10) % 430) - 65;
  const awan2 = ((wEfektif * 7 + 190) % 430) - 65;

  return `
    <g data-taman-anim="awan-gerak">
      <rect x="0" y="0" width="${w}" height="${lantaiY}" fill="${langitAtas}" style="transition: fill 1s ease;"/>
      <rect x="0" y="${Math.round(lantaiY * 0.35)}" width="${w}" height="${Math.round(lantaiY * 0.65)}" fill="${langitBawah}" opacity="0.6" style="transition: fill 1s ease;"/>
      <!-- Matahari besar dengan sinar berputar -->
      <g transform="translate(${sunX}, ${sunY})">
        <g transform="rotate(${rotSinar.toFixed(1)})" stroke="${varian.warnaMatahari}" stroke-width="3.2" stroke-linecap="round">
          ${[0, 45, 90, 135, 180, 225, 270, 315]
            .map((a) => `<line x1="0" y1="-34" x2="0" y2="-44" transform="rotate(${a})"/>`)
            .join('')}
        </g>
        <circle cx="0" cy="0" r="26" fill="${varian.warnaMatahari}" stroke="${OUTLINE_TAMAN}" stroke-width="3.4"/>
      </g>
      <!-- Awan tebal gaya kartun -->
      <g transform="translate(${awan1.toFixed(1)}, 0)">
        <path d="M18,86 C8,86 8,66 24,66 C28,50 54,48 64,62 C78,62 80,86 64,86 Z" fill="#FFFFFF" stroke="${OUTLINE_TAMAN}" stroke-width="3.2"/>
      </g>
      <g transform="translate(${awan2.toFixed(1)}, 0)">
        <path d="M18,128 C10,128 10,112 24,112 C28,98 48,98 56,108 C68,108 70,128 56,128 Z" fill="#FFFDF7" stroke="${OUTLINE_TAMAN}" stroke-width="3"/>
      </g>
    </g>
  `;
}

export function renderBalonUdara({ waktu, kurangiGerak }) {
  const wEfektif = kurangiGerak ? 1 : waktu;
  const x = ((wEfektif * 14 + 40) % 390) - 20;
  const y = 104 + Math.sin(wEfektif * 1.4) * 6;
  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
      <ellipse cx="0" cy="-14" rx="14" ry="17" fill="#E4572E" stroke="${OUTLINE_TAMAN}" stroke-width="2.6"/>
      <path d="M-5,-30 Q0,-14 -4,2 M5,-30 Q0,-14 4,2" fill="none" stroke="#F6C85F" stroke-width="3"/>
      <line x1="-5" y1="2" x2="-3" y2="10" stroke="${OUTLINE_TAMAN}" stroke-width="1.8"/>
      <line x1="5" y1="2" x2="3" y2="10" stroke="${OUTLINE_TAMAN}" stroke-width="1.8"/>
      <rect x="-5" y="10" width="10" height="8" rx="1.5" fill="#B57240" stroke="${OUTLINE_TAMAN}" stroke-width="2.2"/>
    </g>
  `;
}

export function renderBukitGedung({ w, lantaiY, varian }) {
  return `
    <g>
      <!-- Siluet gedung kota jauh di cakrawala -->
      <g fill="#94A3B8" stroke="${OUTLINE_TAMAN}" stroke-width="2.2" opacity="0.72">
        <rect x="28" y="246" width="28" height="90"/>
        <rect x="60" y="222" width="34" height="114"/>
        <rect x="98" y="254" width="26" height="82"/>
        <rect x="236" y="236" width="32" height="100"/>
        <rect x="272" y="218" width="36" height="118"/>
        <rect x="312" y="248" width="26" height="88"/>
      </g>
      <!-- Bukit hijau berlapis -->
      <path d="M0,336 Q92,272 194,328 Q284,274 ${w},324 L${w},${lantaiY} L0,${lantaiY} Z" fill="${varian.warnaBukit}" stroke="${OUTLINE_TAMAN}" stroke-width="3.2"/>
      <path d="M0,382 Q128,338 242,376 Q310,348 ${w},372 L${w},${lantaiY} L0,${lantaiY} Z" fill="#74C69D" stroke="${OUTLINE_TAMAN}" stroke-width="3"/>
      ${
        varian.kabutOpasitas > 0
          ? `<rect x="0" y="280" width="${w}" height="140" fill="#FFFFFF" opacity="${varian.kabutOpasitas}" pointer-events="none"/>`
          : ''
      }
    </g>
  `;
}
