// Lapisan FAR (Dinding Belakang): Wallpaper, Jendela + Awan/Bintang/Tirai, Poster, Jam Dinding, Papan Gabus, Lampu Hias
import { OUTLINE_KAMAR, escTeksSvg } from './model.js';
import { buatPatternPermukaanSvg } from '../mesin-properti-prosedural.js';

export function renderWallpaper({ w, lantaiY, cfg, varian }) {
  const garisHalus = cfg.warnaDinding === '#FBF6EC' ? '#EADBC0' : varian.dindingBayang;
  let polaSvg = '';
  let defsPola = '';
  let fillDinding = cfg.warnaDinding;

  if (cfg.polaWallpaper === 'garis') {
    for (let x = 16; x < w; x += 26) {
      polaSvg += `<line x1="${x}" y1="0" x2="${x}" y2="${lantaiY}" stroke="${garisHalus}" stroke-width="2" opacity="0.55"/>`;
    }
  } else if (cfg.polaWallpaper === 'bintik' || !cfg.polaWallpaper) {
    for (let y = 22; y < lantaiY - 12; y += 28) {
      const offset = (Math.floor(y / 28) % 2) * 14;
      for (let x = 18 + offset; x < w - 10; x += 28) {
        polaSvg += `<circle cx="${x}" cy="${y}" r="2.1" fill="${garisHalus}" opacity="0.72"/>`;
      }
    }
  } else {
    const pat = buatPatternPermukaanSvg(cfg.polaWallpaper, cfg.warnaDinding, cfg.warnaAksen || '#F6C85F', 'kamar');
    defsPola = `<defs>${pat.defsSvg}</defs>`;
    fillDinding = `url(#${pat.patternId})`;
  }
  return `
    <g class="kamar-transisi">
      ${defsPola}
      <rect x="0" y="0" width="${w}" height="${lantaiY}" fill="${fillDinding}" style="transition: fill 1s ease;"/>
      ${polaSvg}
      <!-- List kayu bawah dinding -->
      <rect x="0" y="${lantaiY - 14}" width="${w}" height="14" fill="#E3C8A4" stroke="${OUTLINE_KAMAR}" stroke-width="3.2"/>
      <line x1="0" y1="${lantaiY - 9}" x2="${w}" y2="${lantaiY - 9}" stroke="#F6E6CE" stroke-width="1.5"/>
    </g>
  `;
}

export function renderJendela({ cfg, varian, waktu, kurangiGerak }) {
  const x = 114;
  const y = 64;
  const jw = 118;
  const jh = 132;
  const wEfektif = kurangiGerak ? 0 : waktu;

  // Bintang berkelip di langit malam/sore
  const bintangPos = [
    [130, 82, 2.2], [150, 96, 1.6], [166, 78, 2.5], [184, 102, 1.7],
    [206, 80, 2.3], [218, 108, 1.8], [136, 120, 1.5], [158, 134, 2.1],
    [194, 128, 1.9], [214, 136, 1.5], [142, 150, 1.7], [176, 114, 2.0]
  ];
  const bintangSvg =
    varian.bintangOpasitas > 0
      ? bintangPos
          .map(([bx, by, br], idx) => {
            const kelip = kurangiGerak
              ? 0.85
              : 0.35 + 0.65 * Math.abs(Math.sin(wEfektif * (1.4 + (idx % 4) * 0.45) + idx * 1.3));
            const op = (kelip * varian.bintangOpasitas).toFixed(2);
            return `<circle cx="${bx}" cy="${by}" r="${br}" fill="#FFF5B8" opacity="${op}"/>`;
          })
          .join('')
      : '';

  // Awan tipis bergerak
  const awanX1 = ((wEfektif * 6) % 72) - 18;
  const awanX2 = ((wEfektif * 4.2 + 30) % 76) - 22;

  // Bulan sabit (malam) atau matahari (pagi/siang/sore), atau hujan di luar jendela
  const bendaLangit = varian.hujan
    ? `<g data-efek-hujan="true" opacity="0.82">
         ${[0, 1, 2, 3, 4, 5, 6].map((i) => {
           const rx = x + 14 + i * 15;
           const ry = y + 12 + ((i * 23 + (kurangiGerak ? 0 : wEfektif * 95)) % (jh - 26));
           return `<line x1="${rx}" y1="${ry.toFixed(1)}" x2="${(rx - 3).toFixed(1)}" y2="${(ry + 11).toFixed(1)}" stroke="#BAE6FD" stroke-width="1.8" stroke-linecap="round"/>`;
         }).join('')}
       </g>`
    : cfg.varianWaktu === 'malam'
      ? `<g transform="translate(198, 92)">
           <circle cx="0" cy="0" r="13" fill="#FDE68A" stroke="${OUTLINE_KAMAR}" stroke-width="2.2"/>
           <circle cx="6" cy="-3" r="10" fill="${varian.langitAtas}"/>
         </g>`
      : `<g transform="translate(${cfg.varianWaktu === 'pagi' || cfg.varianWaktu === 'siang' ? '194, 92' : '152, 138'})">
           <circle cx="0" cy="0" r="14" fill="${cfg.varianWaktu === 'sore' ? '#FF8C42' : '#FFE169'}" stroke="${OUTLINE_KAMAR}" stroke-width="2.5"/>
         </g>`;

  // Siluet gedung kota jauh
  const gedung = `
    <g fill="${cfg.varianWaktu === 'malam' ? '#0D1731' : cfg.varianWaktu === 'sore' ? '#582C3E' : varian.hujan ? '#334155' : '#8BAFD4'}" stroke="${OUTLINE_KAMAR}" stroke-width="1.8">
      <rect x="${x + 4}" y="${y + jh - 38}" width="18" height="38"/>
      <rect x="${x + 22}" y="${y + jh - 52}" width="22" height="52"/>
      <rect x="${x + 44}" y="${y + jh - 30}" width="18" height="30"/>
      <rect x="${x + 62}" y="${y + jh - 46}" width="24" height="46"/>
      <rect x="${x + 86}" y="${y + jh - 34}" width="28" height="34"/>
    </g>
    <g fill="#F6C85F" opacity="${cfg.varianWaktu === 'malam' || varian.hujan ? 0.85 : 0.2}">
      <rect x="${x + 27}" y="${y + jh - 44}" width="4" height="5"/>
      <rect x="${x + 35}" y="${y + jh - 36}" width="4" height="5"/>
      <rect x="${x + 68}" y="${y + jh - 38}" width="4" height="5"/>
      <rect x="${x + 76}" y="${y + jh - 26}" width="4" height="5"/>
      <rect x="${x + 92}" y="${y + jh - 24}" width="4" height="5"/>
    </g>
  `;

  // Goyangan tirai lembut
  const goyangTirai = kurangiGerak ? 0 : Math.sin(wEfektif * 1.4) * 3.2;
  const denyutCahaya = kurangiGerak ? 0 : Math.sin(wEfektif * 0.95) * 0.04;

  // Sorot cahaya jendela ke lantai (malam: cahaya biru lembut berdenyut pelan, pagi: sorot hangat, sore: jingga)
  const efekCahayaJendela = varian.sorotMatahari
    ? `<polygon points="${x + 8},${y + 10} ${x + jw - 8},${y + jh - 8} ${x + jw + 78},546 ${x - 24},546" fill="#FFF4B8" opacity="${(0.24 + denyutCahaya).toFixed(2)}" pointer-events="none"/>`
    : varian.cahayaBulan
      ? `<polygon points="${x + 12},${y + 14} ${x + jw - 10},${y + jh - 6} ${x + jw + 68},560 ${x - 28},560" fill="#93C5FD" opacity="${(0.13 + denyutCahaya).toFixed(2)}" pointer-events="none"/>`
      : varian.bayanganSore
        ? `<polygon points="${x},${y + jh} ${x + jw},${y + jh} ${x + jw + 88},546 ${x + 18},546" fill="#FDBA74" opacity="${(0.16 + denyutCahaya).toFixed(2)}" pointer-events="none"/>`
        : '';

  return `
    <g>
      <!-- Bayangan offset keras bingkai jendela -->
      <rect x="${x + 4}" y="${y + 4}" width="${jw}" height="${jh}" rx="6" fill="${OUTLINE_KAMAR}"/>
      <!-- Langit luar -->
      <clipPath id="clip-jendela-kamar">
        <rect x="${x + 6}" y="${y + 6}" width="${jw - 12}" height="${jh - 12}" rx="3"/>
      </clipPath>
      <rect x="${x + 6}" y="${y + 6}" width="${jw - 12}" height="${jh - 12}" fill="${varian.langitAtas}" style="transition: fill 1s ease;"/>
      <g clip-path="url(#clip-jendela-kamar)">
        <rect x="${x + 6}" y="${y + jh * 0.45}" width="${jw - 12}" height="${jh * 0.55}" fill="${varian.langitBawah}" opacity="0.72" style="transition: fill 1s ease;"/>
        ${bintangSvg}
        ${bendaLangit}
        <g transform="translate(${awanX1.toFixed(1)}, 0)" opacity="0.5">
          <ellipse cx="${x + 38}" cy="${y + 42}" rx="18" ry="6" fill="#FFFFFF"/>
          <ellipse cx="${x + 48}" cy="${y + 39}" rx="12" ry="5" fill="#FFFFFF"/>
        </g>
        <g transform="translate(${awanX2.toFixed(1)}, 0)" opacity="0.38">
          <ellipse cx="${x + 74}" cy="${y + 62}" rx="16" ry="5" fill="#FFFFFF"/>
        </g>
        ${gedung}
      </g>
      <!-- Bingkai kayu jendela & palang -->
      <rect x="${x}" y="${y}" width="${jw}" height="${jh}" rx="5" fill="none" stroke="#8C5327" stroke-width="8"/>
      <rect x="${x}" y="${y}" width="${jw}" height="${jh}" rx="5" fill="none" stroke="${OUTLINE_KAMAR}" stroke-width="3.6"/>
      <line x1="${x + jw / 2}" y1="${y + 3}" x2="${x + jw / 2}" y2="${y + jh - 3}" stroke="${OUTLINE_KAMAR}" stroke-width="3.2"/>
      <line x1="${x + 3}" y1="${y + jh * 0.56}" x2="${x + jw - 3}" y2="${y + jh * 0.56}" stroke="${OUTLINE_KAMAR}" stroke-width="3.2"/>
      <!-- Ambang jendela -->
      <rect x="${x - 8}" y="${y + jh - 2}" width="${jw + 16}" height="10" rx="3" fill="#B5743E" stroke="${OUTLINE_KAMAR}" stroke-width="3.4"/>
      <!-- Batang tirai -->
      <line x1="${x - 16}" y1="${y - 6}" x2="${x + jw + 16}" y2="${y - 6}" stroke="${OUTLINE_KAMAR}" stroke-width="4" stroke-linecap="round"/>
      <!-- Tirai kiri -->
      <path d="M${x - 10},${y - 6} L${x + 18},${y - 6} Q${x + 14 + goyangTirai},${y + 68} ${x + 22 + goyangTirai * 1.4},${y + jh + 8} L${x - 14 + goyangTirai * 0.8},${y + jh + 8} Z" fill="${varian.tirai}" stroke="${OUTLINE_KAMAR}" stroke-width="3.4" stroke-linejoin="round" style="transition: fill 1s ease;"/>
      <path d="M${x + 2},${y - 4} Q${x + goyangTirai},${y + 68} ${x + 4 + goyangTirai},${y + jh + 6}" fill="none" stroke="${varian.tiraiLipat}" stroke-width="2.5"/>
      <!-- Tirai kanan -->
      <path d="M${x + jw - 18},${y - 6} L${x + jw + 10},${y - 6} L${x + jw + 14 - goyangTirai * 0.8},${y + jh + 8} Q${x + jw - 14 - goyangTirai},${y + 68} ${x + jw - 22 - goyangTirai * 1.4},${y + jh + 8} Z" fill="${varian.tirai}" stroke="${OUTLINE_KAMAR}" stroke-width="3.4" stroke-linejoin="round" style="transition: fill 1s ease;"/>
      <path d="M${x + jw - 2},${y - 4} Q${x + jw - goyangTirai},${y + 68} ${x + jw - 4 - goyangTirai},${y + jh + 6}" fill="none" stroke="${varian.tiraiLipat}" stroke-width="2.5"/>
      ${efekCahayaJendela}
    </g>
  `;
}

export function renderLampuHias({ cfg, varian, waktu, kurangiGerak }) {
  const bohlam = [
    [22, 24], [52, 34], [84, 38], [116, 33], [148, 25],
    [180, 31], [212, 39], [244, 35], [276, 26], [308, 33], [338, 24]
  ];
  const warna = ['#F6C85F', '#E4572E', '#2A9D8F', '#FFE680'];
  const nyalaAktif = varian.lampuHiasNyala;
  const langkah = kurangiGerak ? 0 : Math.floor(waktu * 2.2);

  const tali = `M 8,16 Q 84,48 156,22 Q 220,48 282,24 Q 320,38 354,18`;
  const lampuSvg = bohlam
    .map(([bx, by], i) => {
      const aktif = nyalaAktif && (i + langkah) % 2 === 0;
      const w = warna[i % warna.length];
      const halo = aktif ? `<circle cx="${bx}" cy="${by + 5}" r="9.5" fill="${w}" opacity="0.34"/>` : '';
      return `
        ${halo}
        <line x1="${bx}" y1="${by - 2}" x2="${bx}" y2="${by + 2}" stroke="${OUTLINE_KAMAR}" stroke-width="2"/>
        <circle cx="${bx}" cy="${by + 5}" r="4.2" fill="${aktif ? w : '#E6D8C3'}" stroke="${OUTLINE_KAMAR}" stroke-width="2"/>
      `;
    })
    .join('');

  return `
    <g>
      <path d="${tali}" fill="none" stroke="${OUTLINE_KAMAR}" stroke-width="2.5" stroke-linecap="round"/>
      ${lampuSvg}
    </g>
  `;
}

export function renderPoster({ cfg }) {
  const teksPoster = escTeksSvg(cfg.teks?.poster || 'Fokus 25 Menit').slice(0, 18);
  return `
    <g>
      <!-- Poster Peta Dunia -->
      <g transform="translate(248, 76)">
        <rect x="3" y="3" width="52" height="36" rx="3" fill="${OUTLINE_KAMAR}"/>
        <rect x="0" y="0" width="52" height="36" rx="3" fill="#FFFDF7" stroke="${OUTLINE_KAMAR}" stroke-width="3.2"/>
        <rect x="4" y="4" width="44" height="28" fill="#BAE6FD" stroke="${OUTLINE_KAMAR}" stroke-width="1.6"/>
        <path d="M9,12 Q16,8 21,14 Q18,22 10,20 Z" fill="#81B29A" stroke="${OUTLINE_KAMAR}" stroke-width="1.2"/>
        <path d="M28,10 Q39,8 43,16 Q38,24 29,21 Z" fill="#81B29A" stroke="${OUTLINE_KAMAR}" stroke-width="1.2"/>
      </g>
      <!-- Tabel Periodik Mini -->
      <g transform="translate(306, 76)">
        <rect x="3" y="3" width="42" height="36" rx="3" fill="${OUTLINE_KAMAR}"/>
        <rect x="0" y="0" width="42" height="36" rx="3" fill="#FEF3C7" stroke="${OUTLINE_KAMAR}" stroke-width="3.2"/>
        <rect x="5" y="6" width="8" height="6" fill="#E4572E" stroke="${OUTLINE_KAMAR}" stroke-width="1.2"/>
        <rect x="29" y="6" width="8" height="6" fill="#1F7A8C" stroke="${OUTLINE_KAMAR}" stroke-width="1.2"/>
        <rect x="5" y="14" width="32" height="7" fill="#F6C85F" stroke="${OUTLINE_KAMAR}" stroke-width="1.2"/>
        <rect x="5" y="23" width="32" height="7" fill="#2A9D8F" stroke="${OUTLINE_KAMAR}" stroke-width="1.2"/>
      </g>
      <!-- Poster Motivasi besar & terbaca di layar HP -->
      <g transform="translate(242, 118)">
        <rect x="4" y="4" width="108" height="44" rx="5" fill="${OUTLINE_KAMAR}"/>
        <rect x="0" y="0" width="108" height="44" rx="5" fill="${cfg.warnaAksen}" stroke="${OUTLINE_KAMAR}" stroke-width="3.5"/>
        <rect x="5" y="5" width="98" height="34" rx="3" fill="#FFFDF7" stroke="${OUTLINE_KAMAR}" stroke-width="1.8"/>
        <text x="54" y="26" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="11.4" fill="${OUTLINE_KAMAR}">${teksPoster}</text>
      </g>
    </g>
  `;
}

export function renderJam({ waktu, kurangiGerak }) {
  const cx = 248;
  const cy = 54;
  const wEfektif = kurangiGerak ? 0 : waktu;
  const sudutDetik = (wEfektif * 6) % 360;
  const sudutMenit = (90 + wEfektif * 0.4) % 360;
  const sudutJam = 278 + (wEfektif * 0.03) % 360;

  return `
    <g>
      <circle cx="${cx + 3}" cy="${cy + 3}" r="18" fill="${OUTLINE_KAMAR}"/>
      <circle cx="${cx}" cy="${cy}" r="18" fill="#FFFDF7" stroke="${OUTLINE_KAMAR}" stroke-width="3.4"/>
      <circle cx="${cx}" cy="${cy}" r="14" fill="none" stroke="#E5D3B3" stroke-width="1.4"/>
      <line x1="${cx}" y1="${cy - 12}" x2="${cx}" y2="${cy - 9}" stroke="${OUTLINE_KAMAR}" stroke-width="2"/>
      <line x1="${cx + 12}" y1="${cy}" x2="${cx + 9}" y2="${cy}" stroke="${OUTLINE_KAMAR}" stroke-width="2"/>
      <line x1="${cx}" y1="${cy + 12}" x2="${cx}" y2="${cy + 9}" stroke="${OUTLINE_KAMAR}" stroke-width="2"/>
      <line x1="${cx - 12}" y1="${cy}" x2="${cx - 9}" y2="${cy}" stroke="${OUTLINE_KAMAR}" stroke-width="2"/>
      <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 7}" transform="rotate(${sudutJam.toFixed(1)} ${cx} ${cy})" stroke="${OUTLINE_KAMAR}" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 11}" transform="rotate(${sudutMenit.toFixed(1)} ${cx} ${cy})" stroke="#1F7A8C" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="${cx}" y1="${cy + 2}" x2="${cx}" y2="${cy - 12}" transform="rotate(${sudutDetik.toFixed(1)} ${cx} ${cy})" stroke="#E4572E" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${cy}" r="2.2" fill="${OUTLINE_KAMAR}"/>
    </g>
  `;
}

export function renderPapanGabus({ cfg }) {
  const x = 14;
  const y = 78;
  const notes = cfg.teks?.stickyNotes || [];
  const catatan = [
    [10, 12, '#F6C85F', -5, notes[0] || 'Ujian!'],
    [38, 10, '#F4A261', 4, notes[1] || 'Minum'],
    [66, 14, '#A8DADC', -3, notes[2] || 'Fokus'],
    [12, 46, '#FFAFCC', 5, notes[3] || 'Ide 1'],
    [64, 48, '#BDE0FE', -4, notes[4] || 'Cek'],
    [36, 76, '#F6C85F', 3, notes[5] || 'Gas!']
  ];

  // Benang penghubung antar pin
  const benang = `
    <polyline points="${x + 21},${y + 15} ${x + 49},${y + 13} ${x + 76},${y + 17} ${x + 74},${y + 51} ${x + 47},${y + 79} ${x + 23},${y + 49}"
      fill="none" stroke="#E4572E" stroke-width="1.4" stroke-dasharray="3 2"/>
  `;

  const stickySvg = catatan
    .map(([nx, ny, warna, rot, teks]) => {
      const px = x + nx;
      const py = y + ny;
      const short = escTeksSvg(teks).slice(0, 9);
      return `
        <g transform="rotate(${rot} ${px + 11} ${py + 10})">
          <rect x="${px + 2}" y="${py + 2}" width="22" height="22" fill="${OUTLINE_KAMAR}" opacity="0.25"/>
          <rect x="${px}" y="${py}" width="22" height="22" rx="2" fill="${warna}" stroke="${OUTLINE_KAMAR}" stroke-width="2"/>
          <text x="${px + 11}" y="${py + 15}" text-anchor="middle" font-size="4.6" font-weight="700" fill="${OUTLINE_KAMAR}">${short}</text>
          <circle cx="${px + 11}" cy="${py + 3}" r="2.2" fill="#E4572E" stroke="${OUTLINE_KAMAR}" stroke-width="1.2"/>
        </g>
      `;
    })
    .join('');

  // Foto polaroid kecil di tengah papan gabus
  const foto = `
    <g transform="translate(${x + 38}, ${y + 42}) rotate(-3)">
      <rect x="0" y="0" width="22" height="26" rx="2" fill="#FFFFFF" stroke="${OUTLINE_KAMAR}" stroke-width="2"/>
      <rect x="3" y="3" width="16" height="14" fill="#2A9D8F" stroke="${OUTLINE_KAMAR}" stroke-width="1.2"/>
      <circle cx="11" cy="10" r="3.5" fill="#F6C85F"/>
      <circle cx="11" cy="2" r="2" fill="#E4572E" stroke="${OUTLINE_KAMAR}" stroke-width="1"/>
    </g>
  `;

  return `
    <g>
      <rect x="${x + 4}" y="${y + 4}" width="94" height="106" rx="5" fill="${OUTLINE_KAMAR}"/>
      <rect x="${x}" y="${y}" width="94" height="106" rx="5" fill="#C98A54" stroke="${OUTLINE_KAMAR}" stroke-width="3.5"/>
      <rect x="${x + 5}" y="${y + 5}" width="84" height="96" rx="2" fill="#DFAA74" stroke="${OUTLINE_KAMAR}" stroke-width="2"/>
      ${benang}
      ${foto}
      ${stickySvg}
    </g>
  `;
}
