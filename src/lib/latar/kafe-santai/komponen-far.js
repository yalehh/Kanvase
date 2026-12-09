// Lapisan FAR Kafe Santai: Dinding Bata Oranye, Jendela Besar ke Jalan Malam + Orang Lewat,
// Papan Menu Kapur "Menu Hari Ini" (maks 3 baris besar), 6 Lampu Gantung Bohlam Berkedip, Rak Botol & Cangkir
import { OUTLINE_KAFE, escTeksKafe } from './model.js';

export function renderDindingBata({ w, lantaiY, cfg, varian }) {
  const warnaBata = cfg.warnaDinding || varian.dinding;
  const garisMortar = varian.dindingBata || '#CC6229';
  const bayangBata = varian.dindingBayang || '#B5511E';

  let bataSvg = '';
  const tinggiBaris = 24;
  const lebarBata = 46;
  const batasWainscot = lantaiY - 62;

  if (cfg.polaDinding === 'halus') {
    for (let y = 18; y < batasWainscot; y += 30) {
      bataSvg += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="${garisMortar}" stroke-width="1.8" opacity="0.45"/>`;
    }
  } else {
    for (let row = 0, y = 0; y < batasWainscot; row++, y += tinggiBaris) {
      bataSvg += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="${garisMortar}" stroke-width="2" opacity="0.68"/>`;
      const offset = (row % 2) * (lebarBata / 2);
      for (let x = offset; x < w; x += lebarBata) {
        bataSvg += `<line x1="${x}" y1="${y}" x2="${x}" y2="${Math.min(batasWainscot, y + tinggiBaris)}" stroke="${garisMortar}" stroke-width="2" opacity="0.68"/>`;
        if ((row + Math.round(x)) % 3 === 0 && x + 36 < w) {
          bataSvg += `<rect x="${x + 4}" y="${y + 4}" width="${lebarBata - 8}" height="${tinggiBaris - 8}" rx="2" fill="${bayangBata}" opacity="0.24"/>`;
        }
      }
    }
  }

  return `
    <g>
      <rect x="0" y="0" width="${w}" height="${lantaiY}" fill="${warnaBata}" style="transition: fill 1s ease;"/>
      ${bataSvg}
      <!-- Panel kayu bagian bawah dinding (wainscot hangat) -->
      <rect x="0" y="${batasWainscot}" width="${w}" height="${lantaiY - batasWainscot}" fill="#B86E3B" stroke="${OUTLINE_KAFE}" stroke-width="3.2"/>
      <rect x="0" y="${batasWainscot}" width="${w}" height="8" fill="#D48E58" stroke="${OUTLINE_KAFE}" stroke-width="2.6"/>
      ${[30, 74, 118, 162, 206, 250, 294, 338]
        .map((px) => `<line x1="${px}" y1="${batasWainscot + 10}" x2="${px}" y2="${lantaiY - 4}" stroke="#8E4E24" stroke-width="2.2"/>`)
        .join('')}
    </g>
  `;
}

export function renderJendelaKafe({ cfg, varian, waktu, kurangiGerak }) {
  const x = 16;
  const y = 58;
  const jw = 138;
  const jh = 154;
  const wEfektif = kurangiGerak ? 0 : waktu;

  // Bintang berkelip saat malam/sore
  const bintangPos = [
    [32, 74, 2.0], [56, 86, 1.5], [78, 70, 2.2], [104, 82, 1.7], [132, 74, 2.0],
    [42, 102, 1.6], [88, 98, 1.8], [122, 104, 1.6]
  ];
  const bintangSvg =
    varian.bintangOpasitas > 0
      ? bintangPos
          .map(([bx, by, br], i) => {
            const kelip = kurangiGerak ? 0.85 : 0.35 + 0.65 * Math.abs(Math.sin(wEfektif * (1.5 + i * 0.3) + i));
            return `<circle cx="${bx}" cy="${by}" r="${br}" fill="#FFF5B8" opacity="${(kelip * varian.bintangOpasitas).toFixed(2)}"/>`;
          })
          .join('')
      : '';

  // Bulan sabit atau matahari
  const bendaLangit =
    cfg.varianWaktu === 'malam'
      ? `<g transform="translate(124, 84)">
           <circle cx="0" cy="0" r="11" fill="#FDE68A" stroke="${OUTLINE_KAFE}" stroke-width="2"/>
           <circle cx="5" cy="-3" r="8.5" fill="${varian.langitAtas}"/>
         </g>`
      : `<g transform="translate(${cfg.varianWaktu === 'pagi' ? '120, 86' : '58, 130'})">
           <circle cx="0" cy="0" r="12" fill="${cfg.varianWaktu === 'pagi' ? '#FFE169' : '#FF8C42'}" stroke="${OUTLINE_KAFE}" stroke-width="2.2"/>
         </g>`;

  // Siluet gedung seberang jalan + lampu jalan
  const gedung = `
    <g fill="${cfg.varianWaktu === 'malam' ? '#0C162F' : cfg.varianWaktu === 'sore' ? '#582C3E' : '#7BA0C7'}" stroke="${OUTLINE_KAFE}" stroke-width="1.6">
      <rect x="${x + 4}" y="${y + jh - 58}" width="26" height="58"/>
      <rect x="${x + 30}" y="${y + jh - 72}" width="32" height="72"/>
      <rect x="${x + 62}" y="${y + jh - 50}" width="24" height="50"/>
      <rect x="${x + 86}" y="${y + jh - 66}" width="30" height="66"/>
      <rect x="${x + 116}" y="${y + jh - 54}" width="20" height="54"/>
    </g>
    <!-- Jendela gedung seberang menyala -->
    <g fill="#F6C85F" opacity="${cfg.varianWaktu === 'malam' ? 0.85 : 0.22}">
      <rect x="${x + 37}" y="${y + jh - 62}" width="6" height="7"/>
      <rect x="${x + 49}" y="${y + jh - 62}" width="6" height="7"/>
      <rect x="${x + 37}" y="${y + jh - 48}" width="6" height="7"/>
      <rect x="${x + 93}" y="${y + jh - 56}" width="6" height="7"/>
      <rect x="${x + 104}" y="${y + jh - 56}" width="6" height="7"/>
    </g>
    <!-- Lampu jalan & trotoar -->
    <rect x="${x + 4}" y="${y + jh - 18}" width="${jw - 8}" height="18" fill="${cfg.varianWaktu === 'malam' ? '#1E293B' : '#94A3B8'}"/>
    <line x1="${x + 112}" y1="${y + jh - 54}" x2="${x + 112}" y2="${y + jh - 16}" stroke="${OUTLINE_KAFE}" stroke-width="2.5"/>
    <circle cx="${x + 112}" cy="${y + jh - 56}" r="4.5" fill="#FFE680" stroke="${OUTLINE_KAFE}" stroke-width="1.6"/>
    ${cfg.varianWaktu === 'malam' ? `<polygon points="${x + 108},${y + jh - 52} ${x + 116},${y + jh - 52} ${x + 132},${y + jh - 16} ${x + 92},${y + jh - 16}" fill="#FFE680" opacity="0.22"/>` : ''}
  `;

  // ANIMASI: Orang lewat di jendela (2 siluet berjalan berlawanan arah)
  const p1X = x + (((wEfektif * 22) % (jw + 28)) - 14);
  const p2X = x + jw - (((wEfektif * 16 + 46) % (jw + 28)) - 14);
  const ayun1 = kurangiGerak ? 0 : Math.sin(wEfektif * 7) * 3.5;
  const ayun2 = kurangiGerak ? 0 : Math.cos(wEfektif * 6) * 3.2;
  const warnaSiluet = cfg.varianWaktu === 'malam' ? '#091021' : '#2A2420';

  const orangLewat = `
    <g data-kafe-anim="orang-lewat">
      <!-- Pejalan kaki 1 (berjalan ke kanan) -->
      <g transform="translate(${p1X.toFixed(1)}, ${(y + jh - 28).toFixed(1)})">
        <circle cx="0" cy="-12" r="4.6" fill="${warnaSiluet}"/>
        <path d="M-4,-7 Q0,-8 4,-7 L5,6 L-5,6 Z" fill="${warnaSiluet}"/>
        <line x1="-2" y1="6" x2="${(-3 + ayun1).toFixed(1)}" y2="15" stroke="${warnaSiluet}" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="2" y1="6" x2="${(3 - ayun1).toFixed(1)}" y2="15" stroke="${warnaSiluet}" stroke-width="2.6" stroke-linecap="round"/>
      </g>
      <!-- Pejalan kaki 2 (berjalan ke kiri) -->
      <g transform="translate(${p2X.toFixed(1)}, ${(y + jh - 26).toFixed(1)})" opacity="0.82">
        <circle cx="0" cy="-11" r="4.2" fill="${warnaSiluet}"/>
        <path d="M-3.5,-6 L3.5,-6 L4.5,6 L-4.5,6 Z" fill="${warnaSiluet}"/>
        <line x1="-1.5" y1="6" x2="${(-2 + ayun2).toFixed(1)}" y2="14" stroke="${warnaSiluet}" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="1.5" y1="6" x2="${(2 - ayun2).toFixed(1)}" y2="14" stroke="${warnaSiluet}" stroke-width="2.4" stroke-linecap="round"/>
      </g>
    </g>
  `;

  const denyut = kurangiGerak ? 0 : Math.sin(wEfektif * 0.95) * 0.035;
  const sorotJendela = varian.sorotMatahari
    ? `<polygon points="${x + 12},${y + 18} ${x + jw - 10},${y + jh - 10} ${x + jw + 78},546 ${x - 6},546" fill="#FFF4B8" opacity="${(0.22 + denyut).toFixed(2)}" pointer-events="none"/>`
    : varian.cahayaJalan
      ? `<polygon points="${x + 14},${y + 20} ${x + jw - 10},${y + jh - 10} ${x + jw + 54},548 ${x - 8},548" fill="#93C5FD" opacity="${(0.11 + denyut).toFixed(2)}" pointer-events="none"/>`
      : varian.bayanganSore
        ? `<polygon points="${x + 10},${y + 24} ${x + jw - 8},${y + jh - 10} ${x + jw + 68},548 ${x + 8},548" fill="#FDBA74" opacity="${(0.15 + denyut).toFixed(2)}" pointer-events="none"/>`
        : '';

  return `
    <g>
      <rect x="${x + 4}" y="${y + 4}" width="${jw}" height="${jh}" rx="5" fill="${OUTLINE_KAFE}"/>
      <clipPath id="clip-jendela-kafe">
        <rect x="${x + 6}" y="${y + 6}" width="${jw - 12}" height="${jh - 12}" rx="3"/>
      </clipPath>
      <rect x="${x + 6}" y="${y + 6}" width="${jw - 12}" height="${jh - 12}" fill="${varian.langitAtas}" style="transition: fill 1s ease;"/>
      <g clip-path="url(#clip-jendela-kafe)">
        <rect x="${x + 6}" y="${y + jh * 0.44}" width="${jw - 12}" height="${jh * 0.56}" fill="${varian.langitBawah}" opacity="0.68" style="transition: fill 1s ease;"/>
        ${bintangSvg}
        ${bendaLangit}
        ${gedung}
        ${orangLewat}
      </g>
      <!-- Bingkai kayu jendela kafe -->
      <rect x="${x}" y="${y}" width="${jw}" height="${jh}" rx="5" fill="none" stroke="#7A4421" stroke-width="8"/>
      <rect x="${x}" y="${y}" width="${jw}" height="${jh}" rx="5" fill="none" stroke="${OUTLINE_KAFE}" stroke-width="3.6"/>
      <line x1="${x + jw / 2}" y1="${y + 4}" x2="${x + jw / 2}" y2="${y + jh - 4}" stroke="${OUTLINE_KAFE}" stroke-width="3.2"/>
      <line x1="${x + 4}" y1="${y + jh * 0.58}" x2="${x + jw - 4}" y2="${y + jh * 0.58}" stroke="${OUTLINE_KAFE}" stroke-width="3.2"/>
      <!-- Ambang jendela kayu -->
      <rect x="${x - 6}" y="${y + jh - 2}" width="${jw + 12}" height="10" rx="3" fill="#B5743E" stroke="${OUTLINE_KAFE}" stroke-width="3.4"/>
      ${sorotJendela}
    </g>
  `;
}

export function renderPapanMenu({ cfg }) {
  const x = 168;
  const y = 58;
  const pw = 178;
  const ph = 104;
  const judul = escTeksKafe(cfg.teks?.menuJudul || 'Menu Hari Ini').slice(0, 18);
  const baris = (cfg.teks?.menuBaris || ['Kopi Susu .... 18K', 'Matcha Latte . 22K', 'Croissant .... 15K']).slice(0, 3);

  return `
    <g>
      <rect x="${x + 4}" y="${y + 4}" width="${pw}" height="${ph}" rx="5" fill="${OUTLINE_KAFE}"/>
      <rect x="${x}" y="${y}" width="${pw}" height="${ph}" rx="5" fill="#1D352E" stroke="${OUTLINE_KAFE}" stroke-width="3.6"/>
      <rect x="${x + 5}" y="${y + 5}" width="${pw - 10}" height="${ph - 10}" rx="3" fill="none" stroke="#9A5B2C" stroke-width="3.2"/>
      <!-- Hiasan garis kapur atas -->
      <line x1="${x + 14}" y1="${y + 32}" x2="${x + pw - 14}" y2="${y + 32}" stroke="#F6C85F" stroke-width="1.6" stroke-dasharray="4 3"/>
      <!-- Judul Menu & maksimal 3 baris besar terbaca jelas di 380px -->
      <text x="${x + pw / 2}" y="${y + 24}" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="11.6" fill="#F6C85F">${judul}</text>
      <text x="${x + 14}" y="${y + 51}" font-size="9.8" font-weight="800" fill="#FFFDF7">${escTeksKafe(baris[0] || '').slice(0, 22)}</text>
      <text x="${x + 14}" y="${y + 70}" font-size="9.8" font-weight="800" fill="#A7F3D0">${escTeksKafe(baris[1] || '').slice(0, 22)}</text>
      <text x="${x + 14}" y="${y + 89}" font-size="9.8" font-weight="800" fill="#FDE68A">${escTeksKafe(baris[2] || '').slice(0, 22)}</text>
    </g>
  `;
}

export function renderLampuGantung({ varian, waktu, kurangiGerak }) {
  // 6 lampu gantung bohlam hangat di sepanjang langit-langit
  const posisi = [
    [34, 30], [92, 36], [150, 26], [210, 34], [270, 28], [326, 36]
  ];
  const nyala = varian.lampuGantungNyala !== false;
  const wEfektif = kurangiGerak ? 0 : waktu;

  return `
    <g data-kafe-anim="bohlam-hangat">
      ${posisi
        .map(([bx, by], idx) => {
          const kedip = nyala
            ? kurangiGerak
              ? 0.88
              : 0.65 + 0.35 * Math.abs(Math.sin(wEfektif * (2.2 + (idx % 3) * 0.7) + idx * 1.4))
            : 0.25;
          const opHalo = nyala ? (0.36 * kedip).toFixed(2) : '0';
          return `
            <g>
              <line x1="${bx}" y1="0" x2="${bx}" y2="${by - 7}" stroke="${OUTLINE_KAFE}" stroke-width="2.6"/>
              <rect x="${bx - 5}" y="${by - 8}" width="10" height="7" rx="2" fill="#8C5327" stroke="${OUTLINE_KAFE}" stroke-width="2.2"/>
              ${nyala ? `<circle cx="${bx}" cy="${by + 6}" r="17" fill="#FFE680" opacity="${opHalo}"/>` : ''}
              <circle cx="${bx}" cy="${by + 5}" r="7.5" fill="${nyala ? '#FFF3B0' : '#E5DCCB'}" stroke="${OUTLINE_KAFE}" stroke-width="2.6" opacity="${nyala ? (0.78 + 0.22 * kedip).toFixed(2) : '0.9'}"/>
              <path d="M${bx - 2.5},${by + 3} Q${bx},${by + 7} ${bx + 2.5},${by + 3}" fill="none" stroke="${nyala ? '#E4572E' : '#94A3B8'}" stroke-width="1.5"/>
            </g>
          `;
        })
        .join('')}
    </g>
  `;
}

export function renderRakBotol({ cfg }) {
  const x = 170;
  const y = 174;
  const rw = 176;
  const label = cfg.teks?.labelBotol || ['KOPI', 'SUSU', 'VANILA', 'COKELAT'];

  return `
    <g>
      <!-- Papan rak atas -->
      <rect x="${x + 4}" y="${y + 38}" width="${rw}" height="9" rx="2" fill="${OUTLINE_KAFE}"/>
      <rect x="${x}" y="${y + 35}" width="${rw}" height="9" rx="2" fill="#9A5B2C" stroke="${OUTLINE_KAFE}" stroke-width="3.2"/>
      <!-- Botol sirup & toples di rak atas -->
      <g transform="translate(${x + 10}, ${y + 3})">
        <rect x="0" y="6" width="14" height="26" rx="3" fill="#E4572E" stroke="${OUTLINE_KAFE}" stroke-width="2.6"/>
        <rect x="4" y="0" width="6" height="6" fill="#F6C85F" stroke="${OUTLINE_KAFE}" stroke-width="2"/>
        <rect x="2" y="13" width="10" height="10" fill="#FFFDF7" stroke="${OUTLINE_KAFE}" stroke-width="1.2"/>

        <rect x="20" y="4" width="15" height="28" rx="3" fill="#2A9D8F" stroke="${OUTLINE_KAFE}" stroke-width="2.6"/>
        <rect x="24" y="-2" width="7" height="6" fill="#235699" stroke="${OUTLINE_KAFE}" stroke-width="2"/>
        <rect x="22" y="12" width="11" height="10" fill="#FFFDF7" stroke="${OUTLINE_KAFE}" stroke-width="1.2"/>

        <rect x="42" y="8" width="14" height="24" rx="3" fill="#F6C85F" stroke="${OUTLINE_KAFE}" stroke-width="2.6"/>
        <rect x="46" y="2" width="6" height="6" fill="#E4572E" stroke="${OUTLINE_KAFE}" stroke-width="2"/>

        <!-- Toples kopi berlabel -->
        <rect x="64" y="8" width="24" height="24" rx="3" fill="#6F4E37" stroke="${OUTLINE_KAFE}" stroke-width="2.6"/>
        <rect x="66" y="4" width="20" height="5" rx="1" fill="#D48E58" stroke="${OUTLINE_KAFE}" stroke-width="2"/>
        <text x="76" y="23" text-anchor="middle" font-size="4.6" font-weight="800" fill="#FFFDF7">${escTeksKafe((label[0] || 'KOPI').slice(0, 6))}</text>

        <rect x="94" y="8" width="24" height="24" rx="3" fill="#1F7A8C" stroke="${OUTLINE_KAFE}" stroke-width="2.6"/>
        <rect x="96" y="4" width="20" height="5" rx="1" fill="#D48E58" stroke="${OUTLINE_KAFE}" stroke-width="2"/>
        <text x="106" y="23" text-anchor="middle" font-size="4.6" font-weight="800" fill="#FFFDF7">${escTeksKafe((label[1] || 'SUSU').slice(0, 6))}</text>

        <!-- Tumpukan cangkir keramik -->
        <rect x="128" y="18" width="16" height="14" rx="2" fill="#FFFDF7" stroke="${OUTLINE_KAFE}" stroke-width="2.6"/>
        <path d="M144,21 Q150,21 150,25 Q150,29 144,29" fill="none" stroke="${OUTLINE_KAFE}" stroke-width="2.2"/>
        <rect x="130" y="5" width="14" height="13" rx="2" fill="#F6C85F" stroke="${OUTLINE_KAFE}" stroke-width="2.4"/>
      </g>

      <!-- Papan rak bawah -->
      <rect x="${x + 4}" y="${y + 82}" width="${rw}" height="9" rx="2" fill="${OUTLINE_KAFE}"/>
      <rect x="${x}" y="${y + 79}" width="${rw}" height="9" rx="2" fill="#9A5B2C" stroke="${OUTLINE_KAFE}" stroke-width="3.2"/>
      <!-- Cangkir & kaleng rak bawah -->
      <g transform="translate(${x + 12}, ${y + 52})">
        <rect x="0" y="10" width="14" height="17" rx="2" fill="#E4572E" stroke="${OUTLINE_KAFE}" stroke-width="2.4"/>
        <rect x="20" y="10" width="14" height="17" rx="2" fill="#FFFDF7" stroke="${OUTLINE_KAFE}" stroke-width="2.4"/>
        <rect x="40" y="10" width="14" height="17" rx="2" fill="#2A9D8F" stroke="${OUTLINE_KAFE}" stroke-width="2.4"/>
        <rect x="64" y="4" width="26" height="23" rx="3" fill="#F4A261" stroke="${OUTLINE_KAFE}" stroke-width="2.4"/>
        <text x="77" y="19" text-anchor="middle" font-size="4.4" font-weight="800" fill="${OUTLINE_KAFE}">${escTeksKafe((label[2] || 'VANILA').slice(0, 6))}</text>
        <rect x="98" y="4" width="26" height="23" rx="3" fill="#235699" stroke="${OUTLINE_KAFE}" stroke-width="2.4"/>
        <text x="111" y="19" text-anchor="middle" font-size="4.4" font-weight="800" fill="#FFFDF7">${escTeksKafe((label[3] || 'COKELAT').slice(0, 7))}</text>
        <rect x="132" y="8" width="18" height="19" rx="3" fill="#D97706" stroke="${OUTLINE_KAFE}" stroke-width="2.4"/>
      </g>
    </g>
  `;
}
