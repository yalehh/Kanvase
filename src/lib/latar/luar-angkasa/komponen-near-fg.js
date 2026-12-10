// Lapisan NEAR & FOREGROUND "Luar Angkasa"
import { OUTLINE_ANGKASA, SLOT_KARAKTER_ANGKASA, escTeksAngkasa } from './model.js';
import { buatPatternPermukaanSvg } from '../mesin-properti-prosedural.js';

export function renderPermukaanBulan({ w, h, lantaiY, cfg }) {
  const pat = buatPatternPermukaanSvg(cfg.polaWallpaper || 'bintang', cfg.warnaLantai || '#D8D3E8', cfg.warnaAksen || '#4ADE80', 'angkasa-bulan');
  return `
    <g>
      <defs>${pat.defsSvg}</defs>
      <path d="M0,${lantaiY + 6} Q90,${lantaiY - 12} 180,${lantaiY + 2} T360,${lantaiY - 4} L${w},${h} L0,${h} Z" fill="url(#${pat.patternId})" stroke="${OUTLINE_ANGKASA}" stroke-width="3.6"/>
      <!-- Kawah permukaan bulan -->
      <ellipse cx="96" cy="${lantaiY + 46}" rx="28" ry="10" fill="#94A3B8" stroke="${OUTLINE_ANGKASA}" stroke-width="2.6"/>
      <ellipse cx="220" cy="${lantaiY + 72}" rx="34" ry="11" fill="#94A3B8" stroke="${OUTLINE_ANGKASA}" stroke-width="2.6"/>
      <ellipse cx="306" cy="${lantaiY + 34}" rx="18" ry="7" fill="#94A3B8" stroke="${OUTLINE_ANGKASA}" stroke-width="2.2"/>
    </g>
  `;
}

export function renderBenderaBulan({ cfg, waktu, kurangiGerak }) {
  const berkibar = kurangiGerak ? 0 : Math.sin(waktu * 3.2) * 3;
  const teks = escTeksAngkasa(cfg.teks?.benderaTeks || 'KIKO');
  return `
    <g>
      <line x1="48" y1="444" x2="48" y2="516" stroke="#F8FAFC" stroke-width="4"/>
      <line x1="48" y1="444" x2="48" y2="516" stroke="${OUTLINE_ANGKASA}" stroke-width="2"/>
      <circle cx="48" cy="442" r="4" fill="#F6C85F" stroke="${OUTLINE_ANGKASA}" stroke-width="2"/>
      <path d="M50,446 Q70,${(442 + berkibar).toFixed(1)} 92,448 L92,472 Q70,${(468 - berkibar).toFixed(1)} 50,470 Z" fill="#E63946" stroke="${OUTLINE_ANGKASA}" stroke-width="2.8"/>
      <text x="71" y="463" text-anchor="middle" font-size="9.5" font-weight="900" fill="#FFFDF7">${teks}</text>
    </g>
  `;
}

export function renderBatuBulan() {
  return `
    <g>
      <polygon points="128,582 142,562 164,568 170,586 132,590" fill="#94A3B8" stroke="${OUTLINE_ANGKASA}" stroke-width="3"/>
      <polygon points="174,586 184,574 198,579 195,592" fill="#CBD5E1" stroke="${OUTLINE_ANGKASA}" stroke-width="2.4"/>
    </g>
  `;
}

export function renderJejakKaki() {
  const langkah = [104, 134, 166, 198];
  return langkah
    .map(
      (x, i) =>
        `<ellipse cx="${x}" cy="${530 + (i % 2) * 8}" rx="8" ry="4" transform="rotate(${i % 2 === 0 ? -8 : 6} ${x} ${530 + (i % 2) * 8})" fill="#64748B" stroke="${OUTLINE_ANGKASA}" stroke-width="1.6" opacity="0.72"/>`
    )
    .join('');
}

export function renderRoverMini({ waktu, kurangiGerak }) {
  const getar = kurangiGerak ? 0 : Math.sin(waktu * 8) * 0.8;
  return `
    <g transform="translate(0, ${getar.toFixed(1)})">
      <!-- Antena -->
      <line x1="274" y1="506" x2="266" y2="486" stroke="${OUTLINE_ANGKASA}" stroke-width="2.6"/>
      <circle cx="265" cy="484" r="4" fill="#4ADE80" stroke="${OUTLINE_ANGKASA}" stroke-width="2"/>
      <!-- Badan rover -->
      <rect x="262" y="508" width="54" height="24" rx="6" fill="#F6C85F" stroke="${OUTLINE_ANGKASA}" stroke-width="3"/>
      <rect x="272" y="496" width="28" height="14" rx="4" fill="#38BDF8" stroke="${OUTLINE_ANGKASA}" stroke-width="2.6"/>
      <!-- 3 Roda rover -->
      <circle cx="270" cy="534" r="8" fill="#334155" stroke="${OUTLINE_ANGKASA}" stroke-width="2.8"/>
      <circle cx="290" cy="534" r="8" fill="#334155" stroke="${OUTLINE_ANGKASA}" stroke-width="2.8"/>
      <circle cx="310" cy="534" r="8" fill="#334155" stroke="${OUTLINE_ANGKASA}" stroke-width="2.8"/>
      <circle cx="270" cy="534" r="2.5" fill="#F6C85F"/>
      <circle cx="290" cy="534" r="2.5" fill="#F6C85F"/>
      <circle cx="310" cy="534" r="2.5" fill="#F6C85F"/>
    </g>
  `;
}

export function renderBintangJatuh({ waktu, kurangiGerak }) {
  const t = kurangiGerak ? 0.5 : (waktu * 0.35) % 1;
  const x = -20 + t * 380;
  const y = 44 + t * 90;
  const debu = [0, 1, 2, 3, 4, 5].map((i) => {
    const px = 28 + ((i * 64) % 310) + (kurangiGerak ? 0 : Math.sin(waktu + i) * 7);
    const py = 120 + i * 76 + (kurangiGerak ? 0 : Math.cos(waktu * 0.9 + i) * 6);
    const op = 0.45 + 0.45 * Math.sin(waktu * 2 + i);
    return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2" fill="#FDE047" opacity="${op.toFixed(2)}"/>`;
  });

  return `
    <g>
      <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(14)">
        <line x1="-26" y1="0" x2="0" y2="0" stroke="#FDE047" stroke-width="3" opacity="0.8"/>
        <circle cx="0" cy="0" r="3.5" fill="#FFFDF7"/>
      </g>
      ${debu.join('')}
    </g>
  `;
}

export function renderKawahDepan({ cfg }) {
  return `
    <g>
      <path d="M0,564 Q36,554 74,580 Q96,608 82,640 L0,640 Z" fill="#94A3B8" stroke="${OUTLINE_ANGKASA}" stroke-width="3.6"/>
      <ellipse cx="32" cy="608" rx="22" ry="12" fill="#64748B" stroke="${OUTLINE_ANGKASA}" stroke-width="2.6"/>
      <polygon points="56,594 64,574 72,594" fill="${cfg.warnaAksen}" stroke="${OUTLINE_ANGKASA}" stroke-width="2.4"/>
    </g>
  `;
}

export function renderKristalBercahaya({ cfg, waktu, kurangiGerak }) {
  const glow = kurangiGerak ? 0.5 : 0.35 + 0.45 * Math.abs(Math.sin(waktu * 2.2));
  return `
    <g>
      <circle cx="316" cy="586" r="28" fill="${cfg.warnaAksen}" opacity="${(glow * 0.45).toFixed(2)}"/>
      <polygon points="300,620 292,582 308,568 318,620" fill="${cfg.warnaAksen}" stroke="${OUTLINE_ANGKASA}" stroke-width="3"/>
      <polygon points="314,622 316,562 332,576 330,622" fill="#38BDF8" stroke="${OUTLINE_ANGKASA}" stroke-width="3"/>
      <polygon points="326,624 334,588 346,598 340,626" fill="#C084FC" stroke="${OUTLINE_ANGKASA}" stroke-width="2.8"/>
    </g>
  `;
}

export function renderGarisLantaiAngkasa(w, h, lantaiY) {
  const garis = `
    <line x1="0" y1="${lantaiY}" x2="${w}" y2="${lantaiY}" stroke="#4ADE80" stroke-width="2.5" stroke-dasharray="8 5"/>
    <rect x="8" y="${lantaiY - 18}" width="128" height="16" rx="4" fill="#1E1042" stroke="#4ADE80" stroke-width="1.8"/>
    <text x="72" y="${lantaiY - 7}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#4ADE80">PERMUKAAN BULAN (78%)</text>
  `;
  const slots = Object.values(SLOT_KARAKTER_ANGKASA)
    .map((s) => {
      const px = Math.round((s.x / 100) * w);
      const py = lantaiY;
      return `
        <g>
          <circle cx="${px}" cy="${py}" r="6" fill="#F6C85F" stroke="${OUTLINE_ANGKASA}" stroke-width="2"/>
          <text x="${px}" y="${py + 15}" text-anchor="middle" font-size="8" font-weight="800" fill="#1E1042">${s.id.toUpperCase()}</text>
        </g>
      `;
    })
    .join('');
  return `<g data-angkasa-garis-lantai="true">${garis}${slots}</g>`;
}

export function renderVignetteAngkasa({ w, h, varian }) {
  if (!varian.vignetteOpasitas) return '';
  return `
    <defs>
      <radialGradient id="angk-vig" cx="50%" cy="48%" r="68%">
        <stop offset="62%" stop-color="#0A061E" stop-opacity="0"/>
        <stop offset="100%" stop-color="#0A061E" stop-opacity="${varian.vignetteOpasitas}"/>
      </radialGradient>
    </defs>
    <rect x="0" y="0" width="${w}" height="${h}" fill="url(#angk-vig)" pointer-events="none"/>
  `;
}
