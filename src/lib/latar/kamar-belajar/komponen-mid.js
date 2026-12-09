// Lapisan MID (Perabot Utama): Rak Buku Tinggi, Papan Tulis, Meja Kayu, Lampu Meja, Laptop, Tumpukan Buku, Kopi, Alat Tulis/HP, Kursi
import { OUTLINE_KAMAR, escTeksSvg } from './model.js';

export function renderRakBuku({ cfg, waktu, kurangiGerak }) {
  const x = 10;
  const y = 204;
  const rw = 88;
  const rh = 294;
  const judulBuku = cfg.teks?.judulBuku || ['SAINS', 'KREATIF', 'CERITA', 'LOGIKA', 'SENI'];
  const wEfektif = kurangiGerak ? 0 : waktu;
  const goyangTanaman = Math.sin(wEfektif * 1.7) * 3.5;

  return `
    <g>
      <!-- Bayangan offset keras rak -->
      <rect x="${x + 5}" y="${y + 5}" width="${rw}" height="${rh}" rx="4" fill="${OUTLINE_KAMAR}"/>
      <!-- Rangka kayu rak buku -->
      <rect x="${x}" y="${y}" width="${rw}" height="${rh}" rx="4" fill="#A46636" stroke="${OUTLINE_KAMAR}" stroke-width="3.4"/>
      <!-- Relung dalam gelap hangat -->
      <rect x="${x + 7}" y="${y + 8}" width="${rw - 14}" height="58" fill="#5D371B" stroke="${OUTLINE_KAMAR}" stroke-width="2.2"/>
      <rect x="${x + 7}" y="${y + 74}" width="${rw - 14}" height="62" fill="#5D371B" stroke="${OUTLINE_KAMAR}" stroke-width="2.2"/>
      <rect x="${x + 7}" y="${y + 144}" width="${rw - 14}" height="62" fill="#5D371B" stroke="${OUTLINE_KAMAR}" stroke-width="2.2"/>
      <rect x="${x + 7}" y="${y + 214}" width="${rw - 14}" height="68" fill="#5D371B" stroke="${OUTLINE_KAMAR}" stroke-width="2.2"/>

      <!-- Rak 1: Tanaman Gantung + Buku Miring + Trofi -->
      <g transform="translate(${x + 12}, ${y + 14})">
        <rect x="0" y="10" width="11" height="42" rx="1" fill="#E4572E" stroke="${OUTLINE_KAMAR}" stroke-width="2.2"/>
        <rect x="12" y="16" width="10" height="36" rx="1" fill="#F6C85F" stroke="${OUTLINE_KAMAR}" stroke-width="2.2"/>
        <g transform="rotate(14 29 36)">
          <rect x="24" y="14" width="10" height="38" rx="1" fill="#2A9D8F" stroke="${OUTLINE_KAMAR}" stroke-width="2.2"/>
        </g>
        <!-- Trofi kecil di celah -->
        <g transform="translate(52, 22)">
          <rect x="2" y="22" width="16" height="8" rx="1" fill="#2A2420"/>
          <path d="M4,4 L16,4 L14,16 Q10,20 6,16 Z" fill="#F6C85F" stroke="${OUTLINE_KAMAR}" stroke-width="2"/>
          <line x1="10" y1="18" x2="10" y2="23" stroke="${OUTLINE_KAMAR}" stroke-width="2.5"/>
        </g>
      </g>
      <!-- Tanaman gantung menjuntai dari tepi rak atas -->
      <g transform="translate(${x + rw - 14}, ${y + 2}) rotate(${goyangTanaman.toFixed(1)})">
        <rect x="-8" y="-12" width="16" height="14" rx="3" fill="#E4572E" stroke="${OUTLINE_KAMAR}" stroke-width="2.2"/>
        <path d="M-4,2 Q-12,18 -4,30 M4,2 Q12,22 2,36 M0,2 Q-2,24 6,42" fill="none" stroke="#3D8A5A" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="-6" cy="18" rx="5" ry="3" fill="#52B788" stroke="${OUTLINE_KAMAR}" stroke-width="1.5"/>
        <ellipse cx="6" cy="24" rx="5" ry="3" fill="#40916C" stroke="${OUTLINE_KAMAR}" stroke-width="1.5"/>
        <ellipse cx="3" cy="37" rx="4.5" ry="2.8" fill="#74C69D" stroke="${OUTLINE_KAMAR}" stroke-width="1.5"/>
      </g>

      <!-- Rak 2: Buku bervariasi dengan judul + Globe -->
      <g transform="translate(${x + 11}, ${y + 84})">
        <rect x="0" y="4" width="13" height="48" rx="1" fill="#235699" stroke="${OUTLINE_KAMAR}" stroke-width="2.2"/>
        <text x="6.5" y="28" text-anchor="middle" font-size="4.4" font-weight="800" fill="#FFFDF7" transform="rotate(-90 6.5 28)">${escTeksSvg((judulBuku[0] || 'SAINS').slice(0, 7))}</text>
        <rect x="14" y="10" width="12" height="42" rx="1" fill="#E4572E" stroke="${OUTLINE_KAMAR}" stroke-width="2.2"/>
        <text x="20" y="31" text-anchor="middle" font-size="4.2" font-weight="800" fill="#FFFDF7" transform="rotate(-90 20 31)">${escTeksSvg((judulBuku[1] || 'KREATIF').slice(0, 7))}</text>
        <rect x="27" y="6" width="11" height="46" rx="1" fill="#F6C85F" stroke="${OUTLINE_KAMAR}" stroke-width="2.2"/>
        <text x="32.5" y="29" text-anchor="middle" font-size="4.2" font-weight="800" fill="${OUTLINE_KAMAR}" transform="rotate(-90 32.5 29)">${escTeksSvg((judulBuku[2] || 'CERITA').slice(0, 7))}</text>
        <!-- Globe mini -->
        <g transform="translate(56, 30)">
          <path d="M-8,18 L8,18 L0,10 Z" fill="#8C5327" stroke="${OUTLINE_KAMAR}" stroke-width="2"/>
          <circle cx="0" cy="-2" r="13" fill="#4FA3D1" stroke="${OUTLINE_KAMAR}" stroke-width="2.4"/>
          <path d="M-6,-6 Q2,-9 6,-2 Q2,4 -4,2 Z" fill="#81B29A" stroke="${OUTLINE_KAMAR}" stroke-width="1.4"/>
          <path d="M-15,-2 A15,15 0 0,0 12,10" fill="none" stroke="${OUTLINE_KAMAR}" stroke-width="2"/>
        </g>
      </g>

      <!-- Rak 3: Buku miring & tumpukan horizontal -->
      <g transform="translate(${x + 11}, ${y + 154})">
        <rect x="2" y="34" width="38" height="9" rx="2" fill="#2A9D8F" stroke="${OUTLINE_KAMAR}" stroke-width="2.2"/>
        <rect x="4" y="24" width="34" height="9" rx="2" fill="#F6C85F" stroke="${OUTLINE_KAMAR}" stroke-width="2.2"/>
        <text x="21" y="30.5" text-anchor="middle" font-size="4.4" font-weight="800" fill="${OUTLINE_KAMAR}">${escTeksSvg((judulBuku[3] || 'LOGIKA').slice(0, 7))}</text>
        <g transform="rotate(-12 58 34)">
          <rect x="48" y="8" width="12" height="42" rx="1" fill="#E4572E" stroke="${OUTLINE_KAMAR}" stroke-width="2.2"/>
          <text x="54" y="29" text-anchor="middle" font-size="4.2" font-weight="800" fill="#FFFDF7" transform="rotate(-90 54 29)">${escTeksSvg((judulBuku[4] || 'SENI').slice(0, 7))}</text>
        </g>
        <rect x="64" y="14" width="10" height="36" rx="1" fill="#FBF6EC" stroke="${OUTLINE_KAMAR}" stroke-width="2.2"/>
      </g>

      <!-- Rak 4 (bawah): Kotak penyimpanan & binder -->
      <g transform="translate(${x + 11}, ${y + 224})">
        <rect x="0" y="14" width="34" height="42" rx="3" fill="#E4572E" stroke="${OUTLINE_KAMAR}" stroke-width="2.4"/>
        <rect x="8" y="24" width="18" height="8" rx="2" fill="#FBF6EC" stroke="${OUTLINE_KAMAR}" stroke-width="1.6"/>
        <rect x="38" y="8" width="14" height="48" rx="1" fill="#1F7A8C" stroke="${OUTLINE_KAMAR}" stroke-width="2.2"/>
        <rect x="54" y="16" width="16" height="40" rx="1" fill="#F6C85F" stroke="${OUTLINE_KAMAR}" stroke-width="2.2"/>
      </g>
    </g>
  `;
}

export function renderPapanTulis({ cfg }) {
  const x = 234;
  const y = 168;
  const pw = 118;
  const ph = 88;
  const judul = escTeksSvg(cfg.teks?.papanTulisJudul || 'Target Malam').slice(0, 16);
  const baris = (cfg.teks?.papanTulisBaris || ['E = mc² · Rumus', '✓ Baca 2 bab', 'Latihan 5 soal']).slice(0, 3);

  return `
    <g>
      <rect x="${x + 4}" y="${y + 4}" width="${pw}" height="${ph}" rx="5" fill="${OUTLINE_KAMAR}"/>
      <rect x="${x}" y="${y}" width="${pw}" height="${ph}" rx="5" fill="#1F4037" stroke="${OUTLINE_KAMAR}" stroke-width="3.6"/>
      <rect x="${x + 4}" y="${y + 4}" width="${pw - 8}" height="${ph - 8}" rx="3" fill="none" stroke="#8C5327" stroke-width="3"/>
      <!-- Judul & maksimal 3 baris besar tebal agar terbaca jelas di HP -->
      <text x="${x + 10}" y="${y + 22}" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="10.5" fill="#F6C85F">${judul}</text>
      <text x="${x + 10}" y="${y + 40}" font-size="9.2" font-weight="800" fill="#BAE6FD">${escTeksSvg(baris[0] || '').slice(0, 18)}</text>
      <text x="${x + 10}" y="${y + 57}" font-size="9.2" font-weight="800" fill="#FBF6EC">${escTeksSvg(baris[1] || '').slice(0, 18)}</text>
      <text x="${x + 10}" y="${y + 74}" font-size="9.2" font-weight="800" fill="#A7F3D0">${escTeksSvg(baris[2] || '').slice(0, 18)}</text>
      <!-- Tatakan spidol/kapur -->
      <rect x="${x + 14}" y="${y + ph - 3}" width="46" height="6" rx="2" fill="#F6C85F" stroke="${OUTLINE_KAMAR}" stroke-width="2.4"/>
    </g>
  `;
}

export function renderMeja() {
  const x = 144;
  const y = 336;
  const mw = 204;
  return `
    <g>
      <!-- Bayangan kaki meja di lantai -->
      <polygon points="${x + 10},498 ${x + mw + 4},498 ${x + mw + 10},512 ${x + 4},512" fill="${OUTLINE_KAMAR}" opacity="0.22"/>
      <!-- Kaki kiri meja -->
      <rect x="${x + 10}" y="${y + 18}" width="14" height="148" fill="#8C5327" stroke="${OUTLINE_KAMAR}" stroke-width="3.2"/>
      <!-- Unit laci kanan meja -->
      <rect x="${x + mw - 58}" y="${y + 18}" width="50" height="148" fill="#A46636" stroke="${OUTLINE_KAMAR}" stroke-width="3.2"/>
      <rect x="${x + mw - 52}" y="${y + 28}" width="38" height="28" rx="2" fill="#BE7D48" stroke="${OUTLINE_KAMAR}" stroke-width="2.4"/>
      <circle cx="${x + mw - 33}" cy="${y + 42}" r="2.8" fill="#F6C85F" stroke="${OUTLINE_KAMAR}" stroke-width="1.6"/>
      <rect x="${x + mw - 52}" y="${y + 64}" width="38" height="32" rx="2" fill="#BE7D48" stroke="${OUTLINE_KAMAR}" stroke-width="2.4"/>
      <circle cx="${x + mw - 33}" cy="${y + 80}" r="2.8" fill="#F6C85F" stroke="${OUTLINE_KAMAR}" stroke-width="1.6"/>
      <rect x="${x + mw - 52}" y="${y + 104}" width="38" height="44" rx="2" fill="#BE7D48" stroke="${OUTLINE_KAMAR}" stroke-width="2.4"/>
      <circle cx="${x + mw - 33}" cy="${y + 126}" r="2.8" fill="#F6C85F" stroke="${OUTLINE_KAMAR}" stroke-width="1.6"/>
      <!-- Daun meja kayu dengan ketebalan -->
      <rect x="${x + 4}" y="${y + 4}" width="${mw}" height="20" rx="3" fill="${OUTLINE_KAMAR}"/>
      <rect x="${x}" y="${y}" width="${mw}" height="20" rx="3" fill="#C98A54" stroke="${OUTLINE_KAMAR}" stroke-width="3.4"/>
      <line x1="${x + 12}" y1="${y + 9}" x2="${x + 88}" y2="${y + 9}" stroke="#DFAA74" stroke-width="2" stroke-linecap="round"/>
      <line x1="${x + 110}" y1="${y + 11}" x2="${x + 182}" y2="${y + 11}" stroke="#DFAA74" stroke-width="2" stroke-linecap="round"/>
    </g>
  `;
}

export function renderLampuMeja({ varian, waktu, kurangiGerak }) {
  const x = 152;
  const y = 266;
  const nyala = varian.lampuMejaNyala;
  const wEfektif = kurangiGerak ? 0 : waktu;
  const pulsa = nyala ? 0.28 + (kurangiGerak ? 0.03 : Math.sin(wEfektif * 1.15) * 0.06) : 0;
  const pulsaLantai = nyala ? 0.22 + (kurangiGerak ? 0.02 : Math.sin(wEfektif * 1.15) * 0.05) : 0;

  // Partikel debu berkilau halus dalam sorotan lampu
  const debu =
    nyala && !kurangiGerak
      ? [
          [184, 304], [198, 316], [176, 324], [208, 298], [190, 294]
        ]
          .map(([dx, dy], idx) => {
            const oy = Math.sin(wEfektif * 1.8 + idx * 1.4) * 3.5;
            const op = (0.45 + Math.cos(wEfektif * 2.1 + idx) * 0.35).toFixed(2);
            return `<circle cx="${dx}" cy="${(dy + oy).toFixed(1)}" r="1.4" fill="#FFF7CC" opacity="${op}"/>`;
          })
          .join('')
      : '';

  return `
    <g>
      ${
        nyala
          ? `
            <!-- Sorotan kuning hangat ke permukaan meja -->
            <polygon points="${x + 18},${y + 16} ${x + 36},${y + 10} ${x + 98},338 ${x - 6},338" fill="#FFE680" opacity="${pulsa.toFixed(2)}" pointer-events="none"/>
            <!-- Tumpahan cahaya hangat ke lantai dekat meja -->
            <polygon points="${x + 12},356 ${x + 92},356 ${x + 126},526 ${x - 24},526" fill="#FFE066" opacity="${(pulsaLantai * 0.48).toFixed(2)}" pointer-events="none"/>
            <ellipse cx="210" cy="522" rx="76" ry="18" fill="#FFE680" opacity="${pulsaLantai.toFixed(2)}" pointer-events="none"/>
          `
          : ''
      }
      <!-- Alas lampu meja -->
      <ellipse cx="${x + 12}" cy="${y + 68}" rx="12" ry="4" fill="#E4572E" stroke="${OUTLINE_KAMAR}" stroke-width="3.2"/>
      <!-- Lengan lampu bersendi -->
      <polyline points="${x + 12},${y + 66} ${x + 4},${y + 38} ${x + 20},${y + 12}" fill="none" stroke="${OUTLINE_KAMAR}" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="${x + 12},${y + 66} ${x + 4},${y + 38} ${x + 20},${y + 12}" fill="none" stroke="#F6C85F" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${x + 4}" cy="${y + 38}" r="3.8" fill="${OUTLINE_KAMAR}"/>
      <!-- Kap lampu -->
      <path d="M${x + 14},${y + 6} L${x + 34},${y + 14} L${x + 28},${y + 26} L${x + 10},${y + 18} Z" fill="#1F7A8C" stroke="${OUTLINE_KAMAR}" stroke-width="3.4" stroke-linejoin="round"/>
      <ellipse cx="${x + 22}" cy="${y + 20}" rx="5" ry="3" fill="${nyala ? '#FFF3A1' : '#D1D5DB'}" stroke="${OUTLINE_KAMAR}" stroke-width="1.8"/>
      ${debu}
    </g>
  `;
}

export function renderLaptop({ varian, waktu, kurangiGerak }) {
  const x = 198;
  const y = 294;
  const wEfektif = kurangiGerak ? 0 : waktu;
  const pulsaNotif = kurangiGerak ? 0.85 : 0.45 + 0.55 * Math.abs(Math.sin(wEfektif * 2.2));
  const glowLayar = (varian.lampuMejaNyala ? 0.24 : 0.1) + (kurangiGerak ? 0 : Math.sin(wEfektif * 1.25) * 0.06);

  return `
    <g>
      <!-- Glow halus layar laptop -->
      <ellipse cx="${x + 24}" cy="${y + 16}" rx="34" ry="22" fill="#7DD3FC" opacity="${glowLayar.toFixed(2)}" pointer-events="none"/>
      <!-- Layar laptop terbuka -->
      <rect x="${x + 3}" y="${y + 2}" width="48" height="32" rx="3" fill="${OUTLINE_KAMAR}"/>
      <rect x="${x}" y="${y}" width="48" height="32" rx="3" fill="#3B4252" stroke="${OUTLINE_KAMAR}" stroke-width="3.2"/>
      <rect x="${x + 4}" y="${y + 4}" width="40" height="24" rx="1.5" fill="#7DD3FC" stroke="${OUTLINE_KAMAR}" stroke-width="1.8"/>
      <!-- Konten & notifikasi berkedip di layar -->
      <rect x="${x + 7}" y="${y + 8}" width="22" height="4" rx="1" fill="#FFFDF7"/>
      <rect x="${x + 7}" y="${y + 14}" width="16" height="3" rx="1" fill="#F6C85F"/>
      <rect x="${x + 7}" y="${y + 19}" width="28" height="3" rx="1" fill="#1F7A8C"/>
      <circle cx="${x + 38}" cy="${y + 9}" r="3" fill="#E4572E" opacity="${pulsaNotif.toFixed(2)}"/>
      <!-- Papan ketik / alas laptop -->
      <polygon points="${x},${y + 32} ${x + 48},${y + 32} ${x + 56},${y + 42} ${x - 6},${y + 42}" fill="#CBD5E1" stroke="${OUTLINE_KAMAR}" stroke-width="3.2" stroke-linejoin="round"/>
      <line x1="${x + 4}" y1="${y + 37}" x2="${x + 44}" y2="${y + 37}" stroke="#64748B" stroke-width="2"/>
    </g>
  `;
}

export function renderTumpukanBuku() {
  const x = 154;
  const y = 312;
  return `
    <g>
      <!-- Tumpukan buku di kiri meja -->
      <rect x="${x}" y="${y + 16}" width="34" height="8" rx="1.5" fill="#235699" stroke="${OUTLINE_KAMAR}" stroke-width="3"/>
      <rect x="${x + 2}" y="${y + 8}" width="30" height="8" rx="1.5" fill="#E4572E" stroke="${OUTLINE_KAMAR}" stroke-width="3"/>
      <!-- Buku catatan terbuka dengan coretan di depan -->
      <g transform="translate(${x + 38}, ${y + 16})">
        <polygon points="0,4 16,1 32,4 30,13 16,10 2,13" fill="#FFFDF7" stroke="${OUTLINE_KAMAR}" stroke-width="3" stroke-linejoin="round"/>
        <line x1="16" y1="2" x2="16" y2="10" stroke="${OUTLINE_KAMAR}" stroke-width="1.6"/>
        <line x1="4" y1="6" x2="13" y2="5" stroke="#1F7A8C" stroke-width="1.4"/>
        <line x1="4" y1="9" x2="12" y2="8" stroke="#E4572E" stroke-width="1.4"/>
        <line x1="19" y1="5" x2="27" y2="6" stroke="${OUTLINE_KAMAR}" stroke-width="1.4"/>
      </g>
    </g>
  `;
}

export function renderKopi({ waktu, kurangiGerak }) {
  const x = 258;
  const y = 314;
  const wEfektif = kurangiGerak ? 0 : waktu;
  const uapY1 = kurangiGerak ? 0 : (wEfektif * 7) % 12;
  const uapY2 = kurangiGerak ? 0 : (wEfektif * 7 + 6) % 12;
  const op1 = Math.max(0, 1 - uapY1 / 12).toFixed(2);
  const op2 = Math.max(0, 1 - uapY2 / 12).toFixed(2);

  return `
    <g>
      <!-- Uap kopi naik & memudar -->
      <path d="M${x + 6},${y - 2 - uapY1} Q${x + 3},${y - 8 - uapY1} ${x + 7},${y - 13 - uapY1}" fill="none" stroke="#FFFDF7" stroke-width="2" stroke-linecap="round" opacity="${op1}"/>
      <path d="M${x + 12},${y - 3 - uapY2} Q${x + 15},${y - 9 - uapY2} ${x + 11},${y - 14 - uapY2}" fill="none" stroke="#FFFDF7" stroke-width="2" stroke-linecap="round" opacity="${op2}"/>
      <!-- Cangkir kopi -->
      <path d="M${x + 16},${y + 5} A4.5,4.5 0 1,1 ${x + 16},${y + 15}" fill="none" stroke="${OUTLINE_KAMAR}" stroke-width="3"/>
      <rect x="${x}" y="${y}" width="17" height="22" rx="3" fill="#F6C85F" stroke="${OUTLINE_KAMAR}" stroke-width="3.2"/>
      <ellipse cx="${x + 8.5}" cy="${y + 2}" rx="7.5" ry="2.5" fill="#5D371B" stroke="${OUTLINE_KAMAR}" stroke-width="1.8"/>
    </g>
  `;
}

export function renderAlatTulis({ waktu, kurangiGerak }) {
  const x = 282;
  const y = 296;
  const wEfektif = kurangiGerak ? 0 : waktu;
  const hpPulsa = kurangiGerak ? 0.9 : 0.45 + 0.55 * Math.abs(Math.sin(wEfektif * 2.2 + 1));

  return `
    <g>
      <!-- Tempat pensil, pensil & penggaris -->
      <g transform="translate(${x + 28}, ${y + 6})">
        <rect x="3" y="2" width="4" height="16" rx="1" fill="#F6C85F" stroke="${OUTLINE_KAMAR}" stroke-width="2"/>
        <rect x="8" y="-2" width="4" height="20" rx="1" fill="#2A9D8F" stroke="${OUTLINE_KAMAR}" stroke-width="2"/>
        <rect x="13" y="0" width="5" height="18" rx="1" fill="#FFFDF7" stroke="${OUTLINE_KAMAR}" stroke-width="2"/>
        <rect x="1" y="14" width="18" height="20" rx="2" fill="#E4572E" stroke="${OUTLINE_KAMAR}" stroke-width="3"/>
      </g>
      <!-- Kalkulator -->
      <g transform="translate(${x + 10}, ${y + 24}) rotate(8)">
        <rect x="0" y="0" width="14" height="16" rx="2" fill="#334155" stroke="${OUTLINE_KAMAR}" stroke-width="3"/>
        <rect x="2" y="2" width="10" height="4" fill="#A7F3D0"/>
        <circle cx="4" cy="9" r="1.2" fill="#FFFDF7"/>
        <circle cx="8" cy="9" r="1.2" fill="#FFFDF7"/>
        <circle cx="4" cy="13" r="1.2" fill="#F6C85F"/>
        <circle cx="8" cy="13" r="1.2" fill="#FFFDF7"/>
      </g>
      <!-- HP yang layarnya menyala berkedip -->
      <g transform="translate(${x - 6}, ${y + 28}) rotate(-10)">
        <rect x="0" y="0" width="12" height="16" rx="2.5" fill="${OUTLINE_KAMAR}"/>
        <rect x="2" y="2" width="8" height="11" rx="1" fill="#93C5FD" opacity="${hpPulsa.toFixed(2)}"/>
      </g>
      <!-- Headphone di tepi kanan meja -->
      <g transform="translate(${x + 48}, ${y + 22})">
        <path d="M0,12 A9,9 0 0,1 18,12" fill="none" stroke="${OUTLINE_KAMAR}" stroke-width="3.4" stroke-linecap="round"/>
        <rect x="-2" y="10" width="5" height="8" rx="2" fill="#1F7A8C" stroke="${OUTLINE_KAMAR}" stroke-width="3"/>
        <rect x="15" y="10" width="5" height="8" rx="2" fill="#1F7A8C" stroke="${OUTLINE_KAMAR}" stroke-width="3"/>
      </g>
    </g>
  `;
}

export function renderKursi() {
  const x = 224;
  const y = 374;
  return `
    <g>
      <!-- Bayangan kursi di lantai -->
      <ellipse cx="${x + 30}" cy="506" rx="28" ry="7" fill="${OUTLINE_KAMAR}" opacity="0.22"/>
      <!-- Kaki & roda kursi -->
      <line x1="${x + 28}" y1="${y + 72}" x2="${x + 28}" y2="496" stroke="${OUTLINE_KAMAR}" stroke-width="5"/>
      <line x1="${x + 8}" y1="504" x2="${x + 48}" y2="504" stroke="${OUTLINE_KAMAR}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="${x + 8}" cy="506" r="4" fill="#334155" stroke="${OUTLINE_KAMAR}" stroke-width="2"/>
      <circle cx="${x + 48}" cy="506" r="4" fill="#334155" stroke="${OUTLINE_KAMAR}" stroke-width="2"/>
      <!-- Sandaran kursi -->
      <rect x="${x + 12}" y="${y + 2}" width="38" height="48" rx="8" fill="#1F7A8C" stroke="${OUTLINE_KAMAR}" stroke-width="3.2"/>
      <!-- Jaket tersampir di sandaran kursi -->
      <path d="M${x + 8},${y + 4} Q${x + 30},${y - 4} ${x + 52},${y + 4} L${x + 56},${y + 38} Q${x + 44},${y + 44} ${x + 38},${y + 30} L${x + 22},${y + 32} Q${x + 14},${y + 46} ${x + 4},${y + 36} Z"
        fill="#E4572E" stroke="${OUTLINE_KAMAR}" stroke-width="2.8" stroke-linejoin="round"/>
      <line x1="${x + 30}" y1="${y + 4}" x2="${x + 30}" y2="${y + 31}" stroke="#F6C85F" stroke-width="2"/>
      <!-- Dudukan kursi -->
      <rect x="${x + 4}" y="${y + 56}" width="50" height="16" rx="6" fill="#235699" stroke="${OUTLINE_KAMAR}" stroke-width="3.2"/>
    </g>
  `;
}
