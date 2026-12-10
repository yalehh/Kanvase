// Lapisan FAR "Ruang Kelas": Dinding, Jendela Luar (pohon & burung lewat), Bendera/Lambang, Jam, Poster, Peta, Papan Tulis Hijau
import { OUTLINE_KELAS, escTeksKelas } from './model.js';
import { buatPatternPermukaanSvg } from '../mesin-properti-prosedural.js';

export function renderDindingKelas({ w, h, lantaiY, cfg }) {
  const pat = buatPatternPermukaanSvg(cfg.polaWallpaper || 'keramik-putih', cfg.warnaDinding, cfg.warnaAksen || '#F6C85F', 'kelas-dinding');
  return `
    <g>
      <defs>${pat.defsSvg}</defs>
      <rect x="0" y="0" width="${w}" height="${lantaiY}" fill="url(#${pat.patternId})"/>
      <rect x="0" y="0" width="${w}" height="16" fill="#D98245" stroke="${OUTLINE_KELAS}" stroke-width="3"/>
      <!-- Tekstur titik/ubin dinding tipis -->
      ${[70, 140, 210, 280, 340]
        .map((x) => `<line x1="${x}" y1="16" x2="${x}" y2="${lantaiY - 22}" stroke="#E5C896" stroke-width="1" stroke-dasharray="4 9" opacity="0.45"/>`)
        .join('')}
      <!-- Plin kayu bawah -->
      <rect x="0" y="${lantaiY - 22}" width="${w}" height="22" fill="#D98245" stroke="${OUTLINE_KELAS}" stroke-width="3.2"/>
      <line x1="0" y1="${lantaiY - 12}" x2="${w}" y2="${lantaiY - 12}" stroke="#B5622B" stroke-width="1.8"/>
    </g>
  `;
}

export function renderJendelaKelas({ cfg, varian, waktu, kurangiGerak }) {
  const burungX = kurangiGerak ? 54 : ((waktu * 22) % 130) - 24;
  const kepak = kurangiGerak ? 0 : Math.sin(waktu * 10) * 3.5;
  const goyangPohon = kurangiGerak ? 0 : Math.sin(waktu * 1.4) * 2.5;

  return `
    <g>
      <!-- Bayangan offset jendela -->
      <rect x="20" y="68" width="78" height="142" rx="6" fill="${OUTLINE_KELAS}"/>
      <defs>
        <linearGradient id="kls-langit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${varian.langitLuarAtas}"/>
          <stop offset="100%" stop-color="${varian.langitLuarBawah}"/>
        </linearGradient>
        <clipPath id="kls-clip-jendela">
          <rect x="20" y="68" width="70" height="134" rx="3"/>
        </clipPath>
      </defs>
      <rect x="14" y="62" width="82" height="146" rx="5" fill="#D98245" stroke="${OUTLINE_KELAS}" stroke-width="3.5"/>
      <rect x="20" y="68" width="70" height="134" rx="3" fill="url(#kls-langit)" stroke="${OUTLINE_KELAS}" stroke-width="2.5"/>
      <g clip-path="url(#kls-clip-jendela)">
        <!-- Matahari / Bulan & awan luar -->
        <circle cx="72" cy="90" r="10" fill="${cfg.varianWaktu === 'malam' ? '#FDE68A' : varian.hujan ? '#94A3B8' : '#FFE14D'}" stroke="${OUTLINE_KELAS}" stroke-width="2"/>
        <ellipse cx="40" cy="96" rx="14" ry="7" fill="${varian.hujan ? '#CBD5E1' : '#FFFFFF'}" stroke="${OUTLINE_KELAS}" stroke-width="1.8"/>
        <!-- Pohon luar -->
        <rect x="34" y="168" width="9" height="36" fill="#8B5A2B" stroke="${OUTLINE_KELAS}" stroke-width="2"/>
        <g transform="translate(${goyangPohon.toFixed(1)}, 0)">
          <circle cx="38" cy="156" r="20" fill="#3FA36B" stroke="${OUTLINE_KELAS}" stroke-width="2.4"/>
          <circle cx="74" cy="170" r="18" fill="#52B788" stroke="${OUTLINE_KELAS}" stroke-width="2.2"/>
        </g>
        <!-- Hujan di luar jendela bila varian hujan -->
        ${varian.hujan ? [0, 1, 2, 3, 4].map((i) => {
          const rx = 25 + i * 14;
          const ry = 76 + ((i * 21 + (kurangiGerak ? 0 : waktu * 85)) % 110);
          return `<line x1="${rx}" y1="${ry.toFixed(1)}" x2="${(rx - 3).toFixed(1)}" y2="${(ry + 10).toFixed(1)}" stroke="#BAE6FD" stroke-width="1.6"/>`;
        }).join('') : ''}
        <!-- Burung melintas -->
        <path d="M ${(20 + burungX).toFixed(1)},124 Q ${(26 + burungX).toFixed(1)},${(118 + kepak).toFixed(1)} ${(31 + burungX).toFixed(1)},124 Q ${(36 + burungX).toFixed(1)},${(118 + kepak).toFixed(1)} ${(42 + burungX).toFixed(1)},124" fill="none" stroke="${OUTLINE_KELAS}" stroke-width="2.2"/>
      </g>
      <!-- Kusen tengah -->
      <line x1="55" y1="68" x2="55" y2="202" stroke="#D98245" stroke-width="5"/>
      <line x1="55" y1="68" x2="55" y2="202" stroke="${OUTLINE_KELAS}" stroke-width="2.5"/>
      <line x1="20" y1="136" x2="90" y2="136" stroke="#D98245" stroke-width="5"/>
      <line x1="20" y1="136" x2="90" y2="136" stroke="${OUTLINE_KELAS}" stroke-width="2.5"/>
      <!-- Ambang bawah -->
      <rect x="10" y="202" width="90" height="10" rx="3" fill="#B5622B" stroke="${OUTLINE_KELAS}" stroke-width="3"/>
      <!-- Sorot cahaya jendela lembut ke dinding -->
      <polygon points="20,208 90,208 135,440 5,440" fill="#FFF7C2" opacity="${varian.cahayaJendelaOpasitas}" pointer-events="none"/>
    </g>
  `;
}

export function renderBenderaGaruda() {
  return `
    <g>
      <!-- Frame foto/lambang kecil + bendera merah putih -->
      <rect x="134" y="34" width="32" height="36" rx="4" fill="${OUTLINE_KELAS}"/>
      <rect x="130" y="30" width="32" height="36" rx="4" fill="#FFF8EC" stroke="${OUTLINE_KELAS}" stroke-width="3"/>
      <polygon points="146,37 154,43 151,57 146,61 141,57 138,43" fill="#F6C85F" stroke="${OUTLINE_KELAS}" stroke-width="2"/>
      <circle cx="146" cy="48" r="3" fill="#D94F38"/>
      <!-- Bendera Merah Putih -->
      <rect x="171" y="34" width="42" height="28" rx="2" fill="${OUTLINE_KELAS}"/>
      <rect x="168" y="31" width="42" height="14" fill="#E63946" stroke="${OUTLINE_KELAS}" stroke-width="2.5"/>
      <rect x="168" y="45" width="42" height="14" fill="#FFFFFF" stroke="${OUTLINE_KELAS}" stroke-width="2.5"/>
      <line x1="168" y1="28" x2="168" y2="70" stroke="#B5622B" stroke-width="3.5"/>
    </g>
  `;
}

export function renderJamDindingKelas({ waktu, kurangiGerak }) {
  const menit = kurangiGerak ? 45 : (waktu * 14) % 360;
  const jam = kurangiGerak ? 275 : (260 + waktu * 1.4) % 360;
  const detik = kurangiGerak ? 0 : (Math.floor(waktu) * 6) % 360;
  return `
    <g>
      <circle cx="243" cy="53" r="21" fill="${OUTLINE_KELAS}"/>
      <circle cx="240" cy="50" r="21" fill="#F6C85F" stroke="${OUTLINE_KELAS}" stroke-width="3.2"/>
      <circle cx="240" cy="50" r="16" fill="#FFFDF7" stroke="${OUTLINE_KELAS}" stroke-width="2.2"/>
      <line x1="240" y1="37" x2="240" y2="40" stroke="${OUTLINE_KELAS}" stroke-width="2.2"/>
      <line x1="253" y1="50" x2="250" y2="50" stroke="${OUTLINE_KELAS}" stroke-width="2.2"/>
      <line x1="240" y1="63" x2="240" y2="60" stroke="${OUTLINE_KELAS}" stroke-width="2.2"/>
      <line x1="227" y1="50" x2="230" y2="50" stroke="${OUTLINE_KELAS}" stroke-width="2.2"/>
      <g transform="translate(240,50) rotate(${jam.toFixed(1)})">
        <line x1="0" y1="2" x2="0" y2="-9" stroke="${OUTLINE_KELAS}" stroke-width="3"/>
      </g>
      <g transform="translate(240,50) rotate(${menit.toFixed(1)})">
        <line x1="0" y1="2" x2="0" y2="-13" stroke="${OUTLINE_KELAS}" stroke-width="2.3"/>
      </g>
      <g transform="translate(240,50) rotate(${detik.toFixed(1)})">
        <line x1="0" y1="3" x2="0" y2="-14" stroke="#E63946" stroke-width="1.4"/>
      </g>
      <circle cx="240" cy="50" r="2.2" fill="${OUTLINE_KELAS}"/>
    </g>
  `;
}

export function renderPosterHuruf({ cfg }) {
  return `
    <g>
      <rect x="285" y="42" width="60" height="72" rx="4" fill="${OUTLINE_KELAS}"/>
      <rect x="281" y="38" width="60" height="72" rx="4" fill="#FFFDF5" stroke="${OUTLINE_KELAS}" stroke-width="3"/>
      <rect x="281" y="38" width="60" height="16" rx="3" fill="${cfg.warnaAksen}" stroke="${OUTLINE_KELAS}" stroke-width="2.6"/>
      <text x="311" y="49" text-anchor="middle" font-size="8.5" font-weight="900" fill="${OUTLINE_KELAS}">A B C · 1 2 3</text>
      <text x="291" y="68" font-size="10" font-weight="900" fill="#E4572E">Aa</text>
      <text x="314" y="68" font-size="10" font-weight="900" fill="#2563EB">Bb</text>
      <text x="290" y="84" font-size="8.5" font-weight="800" fill="${OUTLINE_KELAS}">2×2 = 4</text>
      <text x="290" y="99" font-size="8.5" font-weight="800" fill="#1E5B42">3×3 = 9</text>
      <circle cx="311" cy="39" r="3" fill="#E63946" stroke="${OUTLINE_KELAS}" stroke-width="1.5"/>
    </g>
  `;
}

export function renderPetaKelas() {
  return `
    <g transform="translate(18, 0)">
      <rect x="19" y="232" width="70" height="58" rx="4" fill="${OUTLINE_KELAS}"/>
      <rect x="15" y="228" width="70" height="58" rx="4" fill="#BAE6FD" stroke="${OUTLINE_KELAS}" stroke-width="3"/>
      <text x="50" y="241" text-anchor="middle" font-size="7" font-weight="900" fill="${OUTLINE_KELAS}">PETA NUSANTARA</text>
      <!-- Pulau kartun sederhana -->
      <path d="M21,254 Q28,248 35,258 L30,268 Z" fill="#52B788" stroke="${OUTLINE_KELAS}" stroke-width="1.8"/>
      <path d="M38,254 Q48,248 54,256 L49,267 L39,264 Z" fill="#F6C85F" stroke="${OUTLINE_KELAS}" stroke-width="1.8"/>
      <path d="M36,271 Q47,269 58,274 L56,279 L35,277 Z" fill="#52B788" stroke="${OUTLINE_KELAS}" stroke-width="1.8"/>
      <path d="M60,256 Q69,251 77,262 L71,271 L62,267 Z" fill="#F4A261" stroke="${OUTLINE_KELAS}" stroke-width="1.8"/>
      <circle cx="50" cy="229" r="3" fill="#F6C85F" stroke="${OUTLINE_KELAS}" stroke-width="1.5"/>
    </g>
  `;
}

export function renderPapanTulis({ cfg, waktu, kurangiGerak }) {
  const judul = escTeksKelas(cfg.teks?.judulPapan || 'KELAS SERU!');
  const baris = (cfg.teks?.barisPapan || []).slice(0, 3).map((b) => escTeksKelas(b));
  // Sesekali kapur bergerak menulis sendiri di pojok kanan papan
  const faseTulis = kurangiGerak ? 0 : (waktu % 6);
  const sedangMenulis = !kurangiGerak && faseTulis > 3.2;
  const kapurX = sedangMenulis ? 298 + Math.sin(faseTulis * 11) * 14 : 292;
  const kapurY = sedangMenulis ? 236 + Math.cos(faseTulis * 8) * 6 : 254;

  return `
    <g>
      <!-- Bayangan offset papan tulis -->
      <rect x="114" y="116" width="234" height="150" rx="6" fill="${OUTLINE_KELAS}"/>
      <!-- Bingkai kayu -->
      <rect x="108" y="110" width="234" height="150" rx="6" fill="#D98245" stroke="${OUTLINE_KELAS}" stroke-width="3.6"/>
      <!-- Permukaan papan tulis hijau -->
      <rect x="117" y="119" width="216" height="132" rx="3" fill="${cfg.warnaPapan}" stroke="${OUTLINE_KELAS}" stroke-width="2.6"/>

      <!-- Coretan matematika & geometri kapur -->
      <text x="278" y="140" font-size="9" font-weight="800" fill="#A7F3D0" opacity="0.72">a² + b² = c²</text>
      <polygon points="300,192 322,192 311,173" fill="none" stroke="#FDE68A" stroke-width="2" opacity="0.78"/>
      <circle cx="310" cy="218" r="9" fill="none" stroke="#BAE6FD" stroke-width="2" stroke-dasharray="3 2" opacity="0.78"/>

      <!-- Judul & maks 3 baris teks besar terbaca jelas di HP 380px -->
      <text x="128" y="146" font-size="14.5" font-weight="900" fill="#FFE680" letter-spacing="0.4">${judul}</text>
      <line x1="128" y1="153" x2="264" y2="153" stroke="#FFE680" stroke-width="2.2" stroke-dasharray="6 3"/>
      ${baris
        .map(
          (t, i) =>
            `<text x="128" y="${179 + i * 26}" font-size="13.5" font-weight="800" fill="#FFFDF7">${t}</text>`
        )
        .join('')}

      <!-- Kapur yang sesekali bergerak menulis sendiri -->
      ${sedangMenulis ? `<path d="M 284,238 Q 294,231 304,239" fill="none" stroke="#FFFDF7" stroke-width="2.2" opacity="0.85"/>` : ''}
      <g transform="translate(${kapurX.toFixed(1)}, ${kapurY.toFixed(1)}) rotate(-32)">
        <rect x="0" y="0" width="16" height="5" rx="1.5" fill="#FFFDF7" stroke="${OUTLINE_KELAS}" stroke-width="1.8"/>
      </g>

      <!-- Rak tatakan papan tulis -->
      <rect x="104" y="258" width="242" height="11" rx="3" fill="#B5622B" stroke="${OUTLINE_KELAS}" stroke-width="3"/>
    </g>
  `;
}
