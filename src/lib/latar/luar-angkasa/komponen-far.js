// Lapisan FAR "Luar Angkasa": Langit + 30 Bintang, Galaksi Spiral, Planet Bercincin, Bulan Kawah, Komet
import { OUTLINE_ANGKASA } from './model.js';

const BINTANG_30 = Array.from({ length: 30 }, (_, i) => ({
  x: 14 + ((i * 53 + (i % 3) * 19) % 332),
  y: 16 + ((i * 41 + (i % 5) * 17) % 448),
  r: i % 4 === 0 ? 3.2 : i % 2 === 0 ? 2.1 : 1.4,
  warna: i % 5 === 0 ? '#4ADE80' : i % 3 === 0 ? '#F6C85F' : '#FFFDF7',
  fase: i * 0.72
}));

export function renderLangitAngkasa({ w, h, cfg, varian, waktu, kurangiGerak }) {
  const bintang = BINTANG_30.map((b, i) => {
    const op = kurangiGerak ? 0.85 : 0.35 + 0.65 * Math.abs(Math.sin(waktu * 1.9 + b.fase));
    if (i % 6 === 0) {
      return `<g opacity="${op.toFixed(2)}" transform="translate(${b.x}, ${b.y})"><path d="M0,-6 L1.5,-1.5 L6,0 L1.5,1.5 L0,6 L-1.5,1.5 L-6,0 L-1.5,-1.5 Z" fill="${b.warna}"/></g>`;
    }
    return `<circle cx="${b.x}" cy="${b.y}" r="${b.r}" fill="${b.warna}" opacity="${op.toFixed(2)}"/>`;
  }).join('');

  return `
    <g>
      <defs>
        <linearGradient id="angk-langit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${cfg.warnaDinding}"/>
          <stop offset="100%" stop-color="${varian.langitBawah}"/>
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="${w}" height="${h}" fill="url(#angk-langit)"/>
      <!-- Pita nebula lembut -->
      <path d="M-20,165 Q120,90 230,175 T380,145 L380,235 Q240,260 130,200 T-20,255 Z" fill="#7C3AED" opacity="${varian.nebulaOpasitas}"/>
      <path d="M-10,275 Q140,235 280,305 T380,265 L380,330 Q220,360 95,320 T-10,340 Z" fill="#06B6D4" opacity="${(varian.nebulaOpasitas * 0.65).toFixed(2)}"/>
      ${bintang}
    </g>
  `;
}

export function renderGalaksiSpiral({ waktu, kurangiGerak }) {
  const rot = kurangiGerak ? 14 : (waktu * 8) % 360;
  return `
    <g transform="translate(66, 72) rotate(${rot.toFixed(1)})">
      <ellipse cx="0" cy="0" rx="34" ry="15" fill="none" stroke="#C084FC" stroke-width="3" stroke-dasharray="10 5" opacity="0.8"/>
      <ellipse cx="0" cy="0" rx="22" ry="9" fill="none" stroke="#38BDF8" stroke-width="2.5" opacity="0.85"/>
      <circle cx="0" cy="0" r="8" fill="#FDE047" stroke="${OUTLINE_ANGKASA}" stroke-width="2.2"/>
    </g>
  `;
}

export function renderPlanetCincin({ cfg, waktu, kurangiGerak }) {
  const putar = kurangiGerak ? -18 : -18 + Math.sin(waktu * 0.6) * 5;
  return `
    <g transform="translate(284, 102)">
      <!-- Cincin belakang -->
      <g transform="rotate(${putar.toFixed(1)})">
        <path d="M-64,0 A64,18 0 0,1 64,0" fill="none" stroke="#F6C85F" stroke-width="8"/>
        <path d="M-64,0 A64,18 0 0,1 64,0" fill="none" stroke="${OUTLINE_ANGKASA}" stroke-width="2.8"/>
      </g>
      <!-- Bola planet -->
      <circle cx="3" cy="3" r="38" fill="${OUTLINE_ANGKASA}"/>
      <circle cx="0" cy="0" r="38" fill="${cfg.warnaPlanet}" stroke="${OUTLINE_ANGKASA}" stroke-width="3.6"/>
      <path d="M-34,-8 Q0,4 34,-8" fill="none" stroke="#FDE047" stroke-width="5" opacity="0.65"/>
      <path d="M-32,12 Q0,20 32,12" fill="none" stroke="#7C2D12" stroke-width="4" opacity="0.32"/>
      <!-- Cincin depan -->
      <g transform="rotate(${putar.toFixed(1)})">
        <path d="M-64,0 A64,18 0 0,0 64,0" fill="none" stroke="#F6C85F" stroke-width="8"/>
        <path d="M-64,0 A64,18 0 0,0 64,0" fill="none" stroke="${OUTLINE_ANGKASA}" stroke-width="2.8"/>
      </g>
    </g>
  `;
}

export function renderBulanKawah() {
  return `
    <g>
      <circle cx="152" cy="64" r="24" fill="${OUTLINE_ANGKASA}"/>
      <circle cx="149" cy="61" r="24" fill="#FEF08A" stroke="${OUTLINE_ANGKASA}" stroke-width="3.2"/>
      <circle cx="140" cy="54" r="5" fill="#EAB308" stroke="${OUTLINE_ANGKASA}" stroke-width="1.8"/>
      <circle cx="158" cy="68" r="4" fill="#EAB308" stroke="${OUTLINE_ANGKASA}" stroke-width="1.8"/>
      <circle cx="144" cy="72" r="2.8" fill="#EAB308"/>
    </g>
  `;
}

export function renderKometMelintas({ waktu, kurangiGerak }) {
  const t = kurangiGerak ? 0.35 : (waktu * 0.22) % 1;
  const x = 390 - t * 440;
  const y = 78 + t * 140;
  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(-18)">
      <polygon points="8,-5 56,-14 14,5 52,0 10,8" fill="#38BDF8" opacity="0.82"/>
      <polygon points="6,-2 38,-7 8,4" fill="#FDE047" opacity="0.9"/>
      <circle cx="0" cy="0" r="8" fill="#FFFDF7" stroke="${OUTLINE_ANGKASA}" stroke-width="2.5"/>
    </g>
  `;
}
