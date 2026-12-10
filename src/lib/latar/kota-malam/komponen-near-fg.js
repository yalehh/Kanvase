// Lapisan NEAR & FOREGROUND Kota Malam: Trotoar bergaris + Zebra Cross, Genangan Air Pantulan Lampu, Kucing Jalan,
// Kabel Listrik Melintang, Pagar Rendah, Daun Sudut, Kunang-Kunang/Debu Cahaya, & Garis Lantai Slot
import { OUTLINE_KOTA, SLOT_KARAKTER_KOTA } from './model.js';
import { buatPatternPermukaanSvg } from '../mesin-properti-prosedural.js';

export function renderTrotoar({ w, h, lantaiY, cfg }) {
  const warnaTrotoar = cfg.warnaLantai || '#38344B';
  const papanH = h - lantaiY;
  const pat = buatPatternPermukaanSvg(cfg.polaWallpaper || 'aspal', warnaTrotoar, cfg.warnaAksen || '#F6C85F', 'kota-trotoar');
  return `
    <g>
      <defs>${pat.defsSvg}</defs>
      <!-- Jalan aspal belakang trotoar & zebra cross -->
      <rect x="0" y="${lantaiY - 22}" width="${w}" height="24" fill="#1E2030" stroke="${OUTLINE_KOTA}" stroke-width="3"/>
      ${[20, 62, 104, 146, 188, 230, 272, 314]
        .map((zx) => `<polygon points="${zx},${lantaiY - 20} ${zx + 22},${lantaiY - 20} ${zx + 16},${lantaiY} ${zx - 6},${lantaiY}" fill="#F8FAFC" opacity="0.88" stroke="${OUTLINE_KOTA}" stroke-width="1.6"/>`)
        .join('')}
      <!-- Trotoar utama -->
      <rect x="0" y="${lantaiY}" width="${w}" height="${papanH}" fill="url(#${pat.patternId})" stroke="${OUTLINE_KOTA}" stroke-width="3.6" style="transition: fill 1s ease;"/>
      <!-- Garis tepi trotoar kuning-hitam & sambungan blok -->
      <rect x="0" y="${lantaiY}" width="${w}" height="10" fill="#64748B" stroke="${OUTLINE_KOTA}" stroke-width="3"/>
      <line x1="0" y1="${lantaiY + 48}" x2="${w}" y2="${lantaiY + 48}" stroke="#1E1B2E" stroke-width="2.2"/>
      <line x1="0" y1="${lantaiY + 96}" x2="${w}" y2="${lantaiY + 96}" stroke="#1E1B2E" stroke-width="2.2"/>
      <line x1="92" y1="${lantaiY + 10}" x2="72" y2="${h}" stroke="#1E1B2E" stroke-width="2.2"/>
      <line x1="184" y1="${lantaiY + 10}" x2="184" y2="${h}" stroke="#1E1B2E" stroke-width="2.2"/>
      <line x1="276" y1="${lantaiY + 10}" x2="296" y2="${h}" stroke="#1E1B2E" stroke-width="2.2"/>
    </g>
  `;
}

export function renderGenanganAir({ cfg, waktu, kurangiGerak }) {
  const neon = cfg.warnaNeon || '#FF4D8D';
  const aksen = cfg.warnaAksen || '#F6C85F';
  const kedip = kurangiGerak ? 0.65 : 0.45 + 0.35 * Math.sin(waktu * 3.1);
  return `
    <g>
      <ellipse cx="132" cy="582" rx="44" ry="13" fill="#1E3A8A" opacity="0.72" stroke="${OUTLINE_KOTA}" stroke-width="2.8"/>
      <ellipse cx="122" cy="580" rx="18" ry="4.5" fill="${neon}" opacity="${kedip.toFixed(2)}"/>
      <ellipse cx="148" cy="585" rx="14" ry="3.5" fill="${aksen}" opacity="${kedip.toFixed(2)}"/>
    </g>
  `;
}

export function renderKucingJalan({ waktu, kurangiGerak }) {
  const cx = 294;
  const cy = 544;
  const wEfektif = kurangiGerak ? 0 : waktu;
  const goyangEkor = kurangiGerak ? 0 : Math.sin(wEfektif * 3.2) * 15;
  return `
    <g transform="translate(${cx}, ${cy})">
      <ellipse cx="0" cy="10" rx="16" ry="5" fill="${OUTLINE_KOTA}" opacity="0.35"/>
      <g transform="translate(12, 4) rotate(${goyangEkor.toFixed(1)})">
        <path d="M0,0 Q12,-8 10,-19" fill="none" stroke="${OUTLINE_KOTA}" stroke-width="6" stroke-linecap="round"/>
        <path d="M0,0 Q12,-8 10,-19" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round"/>
      </g>
      <ellipse cx="0" cy="4" rx="14" ry="9" fill="#334155" stroke="${OUTLINE_KOTA}" stroke-width="3"/>
      <polygon points="-14,-4 -15,-16 -6,-10" fill="#334155" stroke="${OUTLINE_KOTA}" stroke-width="2.6"/>
      <polygon points="-2,-4 0,-16 -9,-10" fill="#334155" stroke="${OUTLINE_KOTA}" stroke-width="2.6"/>
      <circle cx="-8" cy="-3" r="8.5" fill="#334155" stroke="${OUTLINE_KOTA}" stroke-width="3"/>
      <circle cx="-11" cy="-4" r="1.5" fill="#FEF08A"/>
      <circle cx="-5" cy="-4" r="1.5" fill="#FEF08A"/>
    </g>
  `;
}

export function renderKunangDebu({ cfg, waktu, kurangiGerak }) {
  const wEfektif = kurangiGerak ? 0 : waktu;
  const titik = [
    [48, 420], [98, 360], [156, 480], [218, 340], [278, 460], [322, 390], [74, 520], [244, 530]
  ];
  return `
    <g data-kota-anim="kunang-debu" pointer-events="none">
      ${titik
        .map(([tx, ty], i) => {
          const dx = kurangiGerak ? 0 : Math.sin(wEfektif * 1.4 + i) * 7;
          const dy = kurangiGerak ? 0 : Math.cos(wEfektif * 1.7 + i * 1.3) * 6;
          const op = kurangiGerak ? 0.6 : (0.35 + 0.55 * Math.abs(Math.sin(wEfektif * 2.2 + i))).toFixed(2);
          const warna = i % 2 === 0 ? (cfg.warnaAksen || '#F6C85F') : (cfg.warnaNeon || '#FF4D8D');
          return `<circle cx="${(tx + dx).toFixed(1)}" cy="${(ty + dy).toFixed(1)}" r="2.6" fill="${warna}" opacity="${op}"/>`;
        })
        .join('')}
    </g>
  `;
}

export function renderKabelListrik({ w }) {
  return `
    <g pointer-events="none">
      <path d="M0,26 Q180,58 ${w},22" fill="none" stroke="${OUTLINE_KOTA}" stroke-width="3"/>
      <path d="M0,42 Q170,74 ${w},38" fill="none" stroke="${OUTLINE_KOTA}" stroke-width="2.4"/>
      <circle cx="116" cy="46" r="4" fill="#1E293B" stroke="${OUTLINE_KOTA}" stroke-width="1.8"/>
    </g>
  `;
}

export function renderPagarRendah() {
  const x = 248;
  const y = 574;
  return `
    <g>
      <rect x="${x}" y="${y}" width="104" height="8" rx="2" fill="#475569" stroke="${OUTLINE_KOTA}" stroke-width="3"/>
      <rect x="${x + 12}" y="${y + 8}" width="10" height="58" fill="#334155" stroke="${OUTLINE_KOTA}" stroke-width="3"/>
      <rect x="${x + 54}" y="${y + 8}" width="10" height="58" fill="#334155" stroke="${OUTLINE_KOTA}" stroke-width="3"/>
      <rect x="${x + 92}" y="${y + 8}" width="10" height="58" fill="#334155" stroke="${OUTLINE_KOTA}" stroke-width="3"/>
    </g>
  `;
}

export function renderDaunDepanKota({ h, waktu, kurangiGerak }) {
  const goyang = kurangiGerak ? 0 : Math.sin(waktu * 1.4) * 3;
  return `
    <g transform="translate(0, ${h - 86}) rotate(${goyang.toFixed(1)} 0 86)">
      <path d="M-8,92 Q14,36 42,14 Q36,54 10,92 Z" fill="#1E4D3B" stroke="${OUTLINE_KOTA}" stroke-width="3.4"/>
      <path d="M-8,92 Q28,60 62,54 Q40,84 8,96 Z" fill="#2A9D8F" stroke="${OUTLINE_KOTA}" stroke-width="3.4"/>
    </g>
  `;
}

export function renderGarisLantaiKota(w = 360, h = 640, lantaiY = 499) {
  const yKaki = Math.round(h * 0.87);
  return `
    <g data-kota-garis-lantai="true" pointer-events="none">
      <line x1="0" y1="${lantaiY}" x2="${w}" y2="${lantaiY}" stroke="#38BDF8" stroke-width="2.4" stroke-dasharray="6 4"/>
      <line x1="12" y1="${yKaki}" x2="${w - 12}" y2="${yKaki}" stroke="#FF4D8D" stroke-width="2" stroke-dasharray="5 4"/>
      ${Object.values(SLOT_KARAKTER_KOTA)
        .map((s) => {
          const sx = Math.round((s.x / 100) * w);
          return `<g transform="translate(${sx}, ${yKaki})"><circle cx="0" cy="0" r="6" fill="#F6C85F" stroke="${OUTLINE_KOTA}" stroke-width="2"/><text x="0" y="-10" text-anchor="middle" font-size="8" font-weight="800" fill="#FFFDF7">${s.id.toUpperCase()}</text></g>`;
        })
        .join('')}
    </g>
  `;
}

export function renderVignetteKota({ w, h, varian }) {
  const op = varian.vignetteOpasitas ?? 0.3;
  return `
    <g pointer-events="none">
      <rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="${OUTLINE_KOTA}" stroke-width="8" opacity="0.24"/>
      <rect x="0" y="0" width="${w}" height="46" fill="#090D24" opacity="${(op * 0.5).toFixed(2)}"/>
      <rect x="0" y="${h - 42}" width="${w}" height="42" fill="#090D24" opacity="${(op * 0.55).toFixed(2)}"/>
    </g>
  `;
}
