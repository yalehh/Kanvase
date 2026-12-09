// Lapisan MID "Luar Angkasa": Roket Bergetar + Api, Stasiun Antariksa, Satelit, Planet Lucu, Asteroid, Panel Kontrol
import { OUTLINE_ANGKASA, escTeksAngkasa } from './model.js';

export function renderStasiunAntariksa({ waktu, kurangiGerak }) {
  const apung = kurangiGerak ? 0 : Math.sin(waktu * 1.1) * 3;
  return `
    <g transform="translate(0, ${apung.toFixed(1)})">
      <!-- Sayap panel surya -->
      <rect x="16" y="196" width="22" height="28" rx="2" fill="#2563EB" stroke="${OUTLINE_ANGKASA}" stroke-width="2.6"/>
      <rect x="66" y="196" width="22" height="28" rx="2" fill="#2563EB" stroke="${OUTLINE_ANGKASA}" stroke-width="2.6"/>
      <line x1="27" y1="196" x2="27" y2="224" stroke="#93C5FD" stroke-width="1.5"/>
      <line x1="77" y1="196" x2="77" y2="224" stroke="#93C5FD" stroke-width="1.5"/>
      <line x1="38" y1="210" x2="66" y2="210" stroke="${OUTLINE_ANGKASA}" stroke-width="4"/>
      <!-- Modul inti -->
      <rect x="44" y="192" width="16" height="36" rx="6" fill="#F8FAFC" stroke="${OUTLINE_ANGKASA}" stroke-width="2.8"/>
      <circle cx="52" cy="208" r="4.5" fill="#4ADE80" stroke="${OUTLINE_ANGKASA}" stroke-width="2"/>
    </g>
  `;
}

export function renderSatelit({ waktu, kurangiGerak }) {
  const kedip = kurangiGerak ? 1 : (Math.sin(waktu * 6) > 0 ? 1 : 0.3);
  const goyang = kurangiGerak ? 0 : Math.sin(waktu * 1.5) * 4;
  return `
    <g transform="translate(294, ${(234 + goyang).toFixed(1)}) rotate(-16)">
      <rect x="-32" y="-8" width="18" height="16" rx="2" fill="#38BDF8" stroke="${OUTLINE_ANGKASA}" stroke-width="2.4"/>
      <rect x="14" y="-8" width="18" height="16" rx="2" fill="#38BDF8" stroke="${OUTLINE_ANGKASA}" stroke-width="2.4"/>
      <rect x="-12" y="-11" width="24" height="22" rx="4" fill="#F6C85F" stroke="${OUTLINE_ANGKASA}" stroke-width="2.8"/>
      <line x1="0" y1="-11" x2="0" y2="-23" stroke="${OUTLINE_ANGKASA}" stroke-width="2.4"/>
      <circle cx="0" cy="-24" r="3.5" fill="#FF4D8D" opacity="${kedip}" stroke="${OUTLINE_ANGKASA}" stroke-width="1.6"/>
    </g>
  `;
}

export function renderPlanetLucu({ waktu, kurangiGerak }) {
  const goyang = kurangiGerak ? 0 : Math.sin(waktu * 1.4) * 3;
  return `
    <g transform="translate(300, ${(334 + goyang).toFixed(1)})">
      <circle cx="3" cy="3" r="24" fill="${OUTLINE_ANGKASA}"/>
      <circle cx="0" cy="0" r="24" fill="#60A5FA" stroke="${OUTLINE_ANGKASA}" stroke-width="3.2"/>
      <circle cx="-11" cy="-9" r="5" fill="#4ADE80" stroke="${OUTLINE_ANGKASA}" stroke-width="1.6"/>
      <circle cx="12" cy="8" r="4" fill="#4ADE80" stroke="${OUTLINE_ANGKASA}" stroke-width="1.6"/>
      <!-- Wajah lucu -->
      <circle cx="-6" cy="-1" r="2.2" fill="${OUTLINE_ANGKASA}"/>
      <circle cx="6" cy="-1" r="2.2" fill="${OUTLINE_ANGKASA}"/>
      <ellipse cx="-10" cy="3" rx="3" ry="1.8" fill="#FB7185"/>
      <ellipse cx="10" cy="3" rx="3" ry="1.8" fill="#FB7185"/>
      <path d="M-4,4 Q0,9 4,4" fill="none" stroke="${OUTLINE_ANGKASA}" stroke-width="2.2"/>
    </g>
  `;
}

export function renderAsteroidMelayang({ waktu, kurangiGerak }) {
  const list = [
    { x: 146, y: 200, r: 12, f: 0.4 },
    { x: 222, y: 256, r: 9, f: 1.5 },
    { x: 112, y: 318, r: 11, f: 2.3 }
  ];
  return list
    .map((a) => {
      const dy = kurangiGerak ? 0 : Math.sin(waktu * 1.2 + a.f) * 4.5;
      const rot = kurangiGerak ? 12 : (waktu * 18 + a.f * 30) % 360;
      return `
        <g transform="translate(${a.x}, ${(a.y + dy).toFixed(1)}) rotate(${rot.toFixed(1)})">
          <polygon points="0,${-a.r} ${a.r},${-a.r * 0.4} ${a.r * 0.8},${a.r * 0.8} ${-a.r * 0.6},${a.r} ${-a.r},0" fill="#94A3B8" stroke="${OUTLINE_ANGKASA}" stroke-width="2.6"/>
          <circle cx="-2" cy="-2" r="2.5" fill="#64748B"/>
        </g>
      `;
    })
    .join('');
}

export function renderRoketKartun({ cfg, waktu, kurangiGerak }) {
  const getarX = kurangiGerak ? 0 : Math.sin(waktu * 24) * 1.2;
  const getarY = kurangiGerak ? 0 : Math.cos(waktu * 18) * 1.6;
  const skalaApi = kurangiGerak ? 1 : 0.85 + Math.abs(Math.sin(waktu * 14)) * 0.35;

  return `
    <g transform="translate(${getarX.toFixed(2)}, ${getarY.toFixed(2)})">
      <!-- Api roket bergelora -->
      <g transform="translate(68, 398) scale(1, ${skalaApi.toFixed(2)})">
        <path d="M-16,0 Q-18,28 0,46 Q18,28 16,0 Z" fill="#F97316" stroke="${OUTLINE_ANGKASA}" stroke-width="2.8"/>
        <path d="M-9,0 Q-9,18 0,32 Q9,18 9,0 Z" fill="#FDE047"/>
      </g>
      <!-- Sirip kiri kanan -->
      <polygon points="48,370 30,400 52,396" fill="#E63946" stroke="${OUTLINE_ANGKASA}" stroke-width="3"/>
      <polygon points="88,370 106,400 84,396" fill="#E63946" stroke="${OUTLINE_ANGKASA}" stroke-width="3"/>
      <!-- Badan roket -->
      <path d="M68,266 C44,296 42,356 48,394 L88,394 C94,356 92,296 68,266 Z" fill="#F8FAFC" stroke="${OUTLINE_ANGKASA}" stroke-width="3.6"/>
      <path d="M68,266 C56,282 51,294 49,302 L87,302 C85,294 80,282 68,266 Z" fill="#E63946" stroke="${OUTLINE_ANGKASA}" stroke-width="3"/>
      <!-- Jendela bulat roket -->
      <circle cx="68" cy="332" r="14" fill="#F6C85F" stroke="${OUTLINE_ANGKASA}" stroke-width="3"/>
      <circle cx="68" cy="332" r="9.5" fill="#38BDF8" stroke="${OUTLINE_ANGKASA}" stroke-width="2.2"/>
      <circle cx="65" cy="329" r="2.5" fill="#FFFFFF"/>
      <!-- Nozel -->
      <rect x="55" y="394" width="26" height="9" rx="2" fill="#64748B" stroke="${OUTLINE_ANGKASA}" stroke-width="2.8"/>
    </g>
  `;
}

export function renderPanelKontrol({ cfg, waktu, kurangiGerak }) {
  const judul = escTeksAngkasa(cfg.teks?.panelJudul || 'MISI: KIKO-1');
  const status = escTeksAngkasa(cfg.teks?.panelStatus || 'OKSI 100%');
  const kedip1 = kurangiGerak ? 1 : (Math.sin(waktu * 4.5) > 0 ? 1 : 0.3);
  const kedip2 = kurangiGerak ? 0.5 : (Math.cos(waktu * 4.5) > 0 ? 1 : 0.3);

  return `
    <g>
      <!-- Tiang penopang -->
      <rect x="282" y="472" width="12" height="36" fill="#64748B" stroke="${OUTLINE_ANGKASA}" stroke-width="2.8"/>
      <!-- Bayangan offset panel -->
      <rect x="228" y="388" width="120" height="90" rx="8" fill="${OUTLINE_ANGKASA}"/>
      <rect x="222" y="382" width="120" height="90" rx="8" fill="#334155" stroke="${OUTLINE_ANGKASA}" stroke-width="3.4"/>
      <!-- Layar neon -->
      <rect x="230" y="390" width="104" height="44" rx="4" fill="#0F172A" stroke="${OUTLINE_ANGKASA}" stroke-width="2.4"/>
      <text x="282" y="408" text-anchor="middle" font-size="11.5" font-weight="900" fill="${cfg.warnaAksen}">${judul}</text>
      <text x="282" y="426" text-anchor="middle" font-size="11" font-weight="800" fill="#38BDF8">${status}</text>
      <!-- Tombol & lampu kedip -->
      <circle cx="242" cy="452" r="6" fill="#4ADE80" opacity="${kedip1}" stroke="${OUTLINE_ANGKASA}" stroke-width="2"/>
      <circle cx="262" cy="452" r="6" fill="#FF4D8D" opacity="${kedip2}" stroke="${OUTLINE_ANGKASA}" stroke-width="2"/>
      <rect x="278" y="446" width="22" height="12" rx="3" fill="#F6C85F" stroke="${OUTLINE_ANGKASA}" stroke-width="2.2"/>
      <rect x="306" y="446" width="22" height="12" rx="3" fill="#F97316" stroke="${OUTLINE_ANGKASA}" stroke-width="2.2"/>
    </g>
  `;
}
