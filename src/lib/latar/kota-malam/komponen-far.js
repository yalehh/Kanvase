// Lapisan FAR Kota Malam: Langit Malam/Sore, Bulan Besar, 20 Bintang Berkedip, Awan Tipis, Siluet Gedung Tinggi + Jendela Menyala-Mati, Pesawat Kecil
import { OUTLINE_KOTA } from './model.js';

export function renderLangitKota({ w, lantaiY, cfg, varian, waktu, kurangiGerak }) {
  const wEfektif = kurangiGerak ? 0 : waktu;
  const langitAtas = cfg.warnaDinding || varian.langitAtas;
  const langitBawah = varian.langitBawah;
  const neon = cfg.warnaNeon || varian.warnaNeon;

  // 20 bintang berkedip
  const bintangCoords = [
    [24, 34, 2.0], [58, 22, 1.5], [92, 48, 2.3], [128, 28, 1.6], [164, 58, 2.1],
    [198, 24, 1.8], [232, 46, 2.4], [268, 20, 1.5], [308, 42, 2.2], [342, 28, 1.7],
    [38, 86, 1.8], [76, 110, 2.1], [114, 78, 1.5], [148, 118, 1.9], [186, 94, 1.6],
    [224, 114, 2.2], [254, 78, 1.7], [292, 126, 2.0], [326, 96, 1.6], [348, 134, 2.1]
  ];
  const bintangSvg = bintangCoords
    .map(([bx, by, br], i) => {
      const kelip = kurangiGerak ? 0.85 : 0.3 + 0.7 * Math.abs(Math.sin(wEfektif * (1.4 + (i % 5) * 0.4) + i * 1.1));
      return `<circle cx="${bx}" cy="${by}" r="${br}" fill="#FFF7CC" opacity="${(kelip * varian.bintangOpasitas).toFixed(2)}"/>`;
    })
    .join('');

  // Awan tipis bergerak
  const awan1X = ((wEfektif * 7) % 410) - 50;
  const awan2X = ((wEfektif * 4.5 + 160) % 410) - 50;

  return `
    <g data-kota-anim="bintang-berkedip">
      <rect x="0" y="0" width="${w}" height="${lantaiY}" fill="${langitAtas}" style="transition: fill 1s ease;"/>
      <rect x="0" y="${Math.round(lantaiY * 0.32)}" width="${w}" height="${Math.round(lantaiY * 0.68)}" fill="${langitBawah}" opacity="0.58" style="transition: fill 1s ease;"/>
      ${bintangSvg}
      <!-- Bulan besar bersinar -->
      <circle cx="294" cy="96" r="34" fill="${cfg.warnaAksen || '#F6C85F'}" opacity="0.2"/>
      <circle cx="294" cy="96" r="24" fill="#FEF08A" stroke="${OUTLINE_KOTA}" stroke-width="3.2"/>
      <circle cx="286" cy="90" r="4" fill="#EAB308" opacity="0.45"/>
      <circle cx="301" cy="103" r="3" fill="#EAB308" opacity="0.45"/>
      <!-- Awan tipis -->
      <g transform="translate(${awan1X.toFixed(1)}, 0)" opacity="0.28">
        <ellipse cx="46" cy="72" rx="34" ry="8" fill="${neon}"/>
        <ellipse cx="72" cy="70" rx="22" ry="6" fill="#E0E7FF"/>
      </g>
      <g transform="translate(${awan2X.toFixed(1)}, 0)" opacity="0.24">
        <ellipse cx="40" cy="126" rx="30" ry="7" fill="#E0E7FF"/>
      </g>
    </g>
  `;
}

export function renderGedungTinggi({ cfg, varian, waktu, kurangiGerak }) {
  const wEfektif = kurangiGerak ? 0 : waktu;
  const gdWarna = varian.warnaGedung || '#181E47';
  const neon = cfg.warnaNeon || varian.warnaNeon;
  const aksen = cfg.warnaAksen || varian.warnaAksen;

  const gedung = [
    [6, 178, 56, 322],
    [54, 134, 62, 366],
    [110, 198, 52, 302],
    [156, 122, 68, 378],
    [216, 166, 58, 334],
    [268, 144, 54, 356],
    [314, 184, 48, 316]
  ];

  const gedungSvg = gedung
    .map(([gx, gy, gw, gh], idx) => {
      let jendela = '';
      for (let ry = gy + 16; ry < gy + gh - 120; ry += 18) {
        for (let rx = gx + 10; rx < gx + gw - 12; rx += 14) {
          const hash = (idx * 17 + rx * 3 + ry * 7) % 11;
          const fase = kurangiGerak ? 1 : Math.sin(wEfektif * 1.4 + hash) > -0.2 ? 1 : 0.15;
          const wrn = hash % 3 === 0 ? neon : aksen;
          jendela += `<rect x="${rx}" y="${ry}" width="7" height="9" rx="1" fill="${wrn}" opacity="${fase.toFixed(2)}"/>`;
        }
      }
      return `
        <rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="${gdWarna}" stroke="${OUTLINE_KOTA}" stroke-width="3.2"/>
        ${jendela}
      `;
    })
    .join('');

  return `<g data-kota-anim="jendela-gedung">${gedungSvg}</g>`;
}

export function renderPesawatKecil({ cfg, waktu, kurangiGerak }) {
  const wEfektif = kurangiGerak ? 1.5 : waktu;
  const x = ((wEfektif * 34) % 420) - 30;
  const y = 76 + Math.sin(wEfektif * 1.5) * 4;
  const kedip = kurangiGerak ? 1 : Math.sin(wEfektif * 8) > 0 ? 1 : 0.25;
  return `
    <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
      <path d="M-12,2 L8,2 L14,0 L8,-3 L-8,-3 L-13,-8 L-16,-8 L-12,2 Z" fill="#E2E8F0" stroke="${OUTLINE_KOTA}" stroke-width="2"/>
      <circle cx="10" cy="-1" r="2.2" fill="${cfg.warnaNeon || '#FF4D8D'}" opacity="${kedip}"/>
      <circle cx="-13" cy="-6" r="1.8" fill="#F6C85F" opacity="${kedip}"/>
    </g>
  `;
}
