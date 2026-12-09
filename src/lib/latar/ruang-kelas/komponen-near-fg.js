// Lapisan NEAR & FOREGROUND "Ruang Kelas"
import { OUTLINE_KELAS, SLOT_KARAKTER_KELAS } from './model.js';

export function renderLantaiKeramik({ w, h, lantaiY, cfg, varian }) {
  const garisVert = [30, 82, 134, 186, 238, 290, 342]
    .map((x) => {
      const xBawah = x + (x - w / 2) * 0.25;
      return `<line x1="${x}" y1="${lantaiY}" x2="${xBawah.toFixed(1)}" y2="${h}" stroke="#D8C2A8" stroke-width="1.8"/>`;
    })
    .join('');

  return `
    <g>
      <rect x="0" y="${lantaiY}" width="${w}" height="${h - lantaiY}" fill="${cfg.warnaLantai}" stroke="${OUTLINE_KELAS}" stroke-width="3.5"/>
      ${garisVert}
      ${[lantaiY + 26, lantaiY + 58, lantaiY + 96]
        .map((y) => `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="#D8C2A8" stroke-width="1.8"/>`)
        .join('')}
      <!-- Sorot cahaya jendela jatuh ke lantai -->
      <polygon points="8,498 118,498 158,640 0,640" fill="#FFE89C" opacity="${varian.cahayaJendelaOpasitas}"/>
    </g>
  `;
}

export function renderTasSekolah() {
  return `
    <g>
      <rect x="122" y="478" width="38" height="44" rx="10" fill="${OUTLINE_KELAS}"/>
      <rect x="116" y="472" width="38" height="44" rx="10" fill="#F6C85F" stroke="${OUTLINE_KELAS}" stroke-width="3.2"/>
      <path d="M126,472 C126,460 144,460 144,472" fill="none" stroke="${OUTLINE_KELAS}" stroke-width="3.2"/>
      <rect x="122" y="490" width="26" height="18" rx="4" fill="#E4572E" stroke="${OUTLINE_KELAS}" stroke-width="2.4"/>
      <rect x="131" y="486" width="8" height="6" rx="1.5" fill="#FFFDF7" stroke="${OUTLINE_KELAS}" stroke-width="1.8"/>
    </g>
  `;
}

export function renderTempatSampahKelas() {
  return `
    <g>
      <polygon points="304,458 338,458 333,504 309,504" fill="${OUTLINE_KELAS}"/>
      <polygon points="300,454 334,454 329,500 305,500" fill="#64748B" stroke="${OUTLINE_KELAS}" stroke-width="3.2"/>
      <rect x="297" y="446" width="40" height="9" rx="3" fill="#94A3B8" stroke="${OUTLINE_KELAS}" stroke-width="3"/>
      <line x1="311" y1="464" x2="313" y2="492" stroke="${OUTLINE_KELAS}" stroke-width="2"/>
      <line x1="323" y1="464" x2="321" y2="492" stroke="${OUTLINE_KELAS}" stroke-width="2"/>
    </g>
  `;
}

export function renderKertasKelas() {
  return `
    <g>
      <g transform="translate(158, 566) rotate(-14)">
        <rect x="0" y="0" width="26" height="19" rx="2" fill="#FFFDF7" stroke="${OUTLINE_KELAS}" stroke-width="2.4"/>
        <line x1="4" y1="6" x2="21" y2="6" stroke="#94A3B8" stroke-width="1.6"/>
        <line x1="4" y1="11" x2="18" y2="11" stroke="#94A3B8" stroke-width="1.6"/>
      </g>
      <g transform="translate(182, 576) rotate(9)">
        <rect x="0" y="0" width="22" height="16" rx="2" fill="#FEF3C7" stroke="${OUTLINE_KELAS}" stroke-width="2.2"/>
        <line x1="4" y1="6" x2="18" y2="6" stroke="#D97706" stroke-width="1.4"/>
      </g>
    </g>
  `;
}

export function renderPesawatKertasLantai() {
  return `
    <g transform="translate(216, 574) rotate(-8)">
      <polygon points="3,10 29,2 19,17" fill="${OUTLINE_KELAS}"/>
      <polygon points="0,8 28,0 17,15" fill="#FFFDF7" stroke="${OUTLINE_KELAS}" stroke-width="2.4"/>
      <line x1="8" y1="10" x2="28" y2="0" stroke="${OUTLINE_KELAS}" stroke-width="1.8"/>
    </g>
  `;
}

export function renderPesawatKertasTerbang({ waktu, kurangiGerak }) {
  const t = kurangiGerak ? 0.45 : (waktu * 0.16) % 1;
  const x = -40 + t * 440;
  const y = 148 + Math.sin(t * Math.PI * 2.5) * 18;
  const ang = Math.cos(t * Math.PI * 2.5) * 8;
  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${ang.toFixed(1)})">
      <polygon points="0,8 28,0 16,15" fill="#FFFDF7" stroke="${OUTLINE_KELAS}" stroke-width="2.4"/>
      <polygon points="9,10 28,0 14,19" fill="#E2E8F0" stroke="${OUTLINE_KELAS}" stroke-width="2"/>
    </g>
  `;
}

export function renderTiraiDepan({ waktu, kurangiGerak }) {
  const goyang = kurangiGerak ? 0 : Math.sin(waktu * 1.6) * 4;
  return `
    <g>
      <path d="M 0,0 L 34,0 Q ${(28 + goyang).toFixed(1)},120 ${(22 - goyang * 0.6).toFixed(1)},245 L 0,245 Z" fill="#F4A261" stroke="${OUTLINE_KELAS}" stroke-width="3.5"/>
      <line x1="12" y1="0" x2="${(14 + goyang * 0.5).toFixed(1)}" y2="242" stroke="#D97736" stroke-width="2.5"/>
      <path d="M 360,0 L 334,0 Q ${(338 - goyang).toFixed(1)},110 ${(344 + goyang * 0.5).toFixed(1)},220 L 360,220 Z" fill="#F4A261" stroke="${OUTLINE_KELAS}" stroke-width="3.5"/>
    </g>
  `;
}

export function renderTumpukanBukuDepan() {
  return `
    <g>
      <rect x="282" y="592" width="66" height="18" rx="3" fill="${OUTLINE_KELAS}"/>
      <rect x="276" y="586" width="66" height="18" rx="3" fill="#2A9D8F" stroke="${OUTLINE_KELAS}" stroke-width="3.2"/>
      <rect x="284" y="570" width="54" height="16" rx="3" fill="#E4572E" stroke="${OUTLINE_KELAS}" stroke-width="3.2"/>
      <rect x="290" y="556" width="44" height="14" rx="3" fill="#F6C85F" stroke="${OUTLINE_KELAS}" stroke-width="3.2"/>
      <line x1="286" y1="595" x2="332" y2="595" stroke="#FFFDF7" stroke-width="2.2"/>
      <line x1="294" y1="578" x2="328" y2="578" stroke="#FFFDF7" stroke-width="2.2"/>
    </g>
  `;
}

export function renderTanamanDepanKelas({ waktu, kurangiGerak }) {
  const goyang = kurangiGerak ? 0 : Math.sin(waktu * 1.4) * 3;
  return `
    <g>
      <polygon points="16,592 50,592 44,630 22,630" fill="#E4572E" stroke="${OUTLINE_KELAS}" stroke-width="3.2"/>
      <rect x="12" y="584" width="42" height="10" rx="3" fill="#F4A261" stroke="${OUTLINE_KELAS}" stroke-width="3"/>
      <g transform="translate(${goyang.toFixed(1)}, 0)">
        <ellipse cx="22" cy="564" rx="14" ry="20" transform="rotate(-24 22 564)" fill="#2D8A56" stroke="${OUTLINE_KELAS}" stroke-width="3"/>
        <ellipse cx="44" cy="566" rx="14" ry="19" transform="rotate(24 44 566)" fill="#52B788" stroke="${OUTLINE_KELAS}" stroke-width="3"/>
        <ellipse cx="33" cy="552" rx="12" ry="22" fill="#3FA36B" stroke="${OUTLINE_KELAS}" stroke-width="3"/>
      </g>
    </g>
  `;
}

export function renderGarisLantaiKelas(w, h, lantaiY) {
  const garis = `
    <line x1="0" y1="${lantaiY}" x2="${w}" y2="${lantaiY}" stroke="#2A9D8F" stroke-width="2.5" stroke-dasharray="8 5"/>
    <rect x="8" y="${lantaiY - 18}" width="118" height="16" rx="4" fill="#2A9D8F" stroke="${OUTLINE_KELAS}" stroke-width="1.8"/>
    <text x="67" y="${lantaiY - 7}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#FFFDF7">GARIS LANTAI (78%)</text>
  `;
  const slots = Object.values(SLOT_KARAKTER_KELAS)
    .map((s) => {
      const px = Math.round((s.x / 100) * w);
      const py = lantaiY;
      return `
        <g>
          <circle cx="${px}" cy="${py}" r="6" fill="#F6C85F" stroke="${OUTLINE_KELAS}" stroke-width="2"/>
          <text x="${px}" y="${py + 15}" text-anchor="middle" font-size="8" font-weight="800" fill="${OUTLINE_KELAS}">${s.id.toUpperCase()}</text>
        </g>
      `;
    })
    .join('');
  return `<g data-kelas-garis-lantai="true">${garis}${slots}</g>`;
}

export function renderVignetteKelas({ w, h, varian }) {
  if (!varian.vignetteOpasitas) return '';
  return `
    <defs>
      <radialGradient id="kls-vig" cx="50%" cy="48%" r="68%">
        <stop offset="60%" stop-color="#2A2420" stop-opacity="0"/>
        <stop offset="100%" stop-color="#2A2420" stop-opacity="${varian.vignetteOpasitas}"/>
      </radialGradient>
    </defs>
    <rect x="0" y="0" width="${w}" height="${h}" fill="url(#kls-vig)" pointer-events="none"/>
  `;
}
