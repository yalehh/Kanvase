// Pustaka Gerak Latar Berbasis Waktu Nyata (Easing + Seamless Loop): Awan Bergeser, Hujan, Daun Tertiup Angin, dll.
import { easeInOutSine, easeOutCubic } from '../tokoh/animasi-aksi.js';

export const PUSTAKA_GERAK_LATAR = [
  { id: 'tidak-ada', nama: 'Diam (Tanpa Gerak Cuaca)', kategori: 'Dasar', ikon: '⏸️', kecepatanDefault: 1 },
  { id: 'awan-bergeser', nama: 'Awan Bergeser Halus', kategori: 'Langit', ikon: '☁️', kecepatanDefault: 1 },
  { id: 'hujan', nama: 'Hujan Rintik Real-Time', kategori: 'Cuaca', ikon: '🌧️', kecepatanDefault: 1.1 },
  { id: 'hujan-deras', nama: 'Hujan Deras + Angin Miring', kategori: 'Cuaca', ikon: '⛈️', kecepatanDefault: 1.45 },
  { id: 'daun-tertiup-angin', nama: 'Daun Tertiup Angin', kategori: 'Alam', ikon: '🍃', kecepatanDefault: 1 },
  { id: 'kelopak-bunga', nama: 'Kelopak Bunga Melayang', kategori: 'Alam', ikon: '🌸', kecepatanDefault: 0.9 },
  { id: 'kunang-kunang', nama: 'Kunang-Kunang Berkelip', kategori: 'Malam', ikon: '✨', kecepatanDefault: 0.85 },
  { id: 'salju-halus', nama: 'Salju / Kristal Turun Pelan', kategori: 'Cuaca', ikon: '❄️', kecepatanDefault: 0.8 },
  { id: 'debu-emas', nama: 'Partikel Debu Cahaya Hangat', kategori: 'Suasana', ikon: '🌟', kecepatanDefault: 0.75 },
  { id: 'angin-kota', nama: 'Sapuan Garis Angin Melintas', kategori: 'Suasana', ikon: '💨', kecepatanDefault: 1.2 },
  { id: 'awan-dan-daun', nama: 'Awan Bergeser + Daun Angin', kategori: 'Kombinasi', ikon: '🌬️', kecepatanDefault: 1 },
  { id: 'hujan-dan-awan', nama: 'Awan Mendung + Hujan', kategori: 'Kombinasi', ikon: '🌦️', kecepatanDefault: 1.1 }
];

export function ambilGerakLatar(id) {
  return PUSTAKA_GERAK_LATAR.find((g) => g.id === id) || PUSTAKA_GERAK_LATAR[0];
}

function frac(x) {
  return ((x % 1) + 1) % 1;
}

function hitungOpacityLoop(p, marginFade = 0.14) {
  if (p < marginFade) return easeInOutSine(p / marginFade);
  if (p > 1 - marginFade) return easeInOutSine((1 - p) / marginFade);
  return 1;
}

export function evaluasiGerakLatar(id, waktu = 0, opsi = {}) {
  const w = Number(opsi.w || 360);
  const h = Number(opsi.h || 640);
  const meta = ambilGerakLatar(id);
  const kec = Math.max(0.25, Math.min(3, Number(opsi.kecepatan ?? meta.kecepatanDefault ?? 1)));
  const intensitas = Math.max(0.3, Math.min(2, Number(opsi.intensitas ?? 1)));
  const t = opsi.kurangiGerak ? 0.25 : Math.max(0, Number(waktu || 0)) * kec;

  const hasil = {
    id: meta.id,
    awan: [],
    tetes: [],
    daun: [],
    partikel: [],
    angin: []
  };

  if (meta.id === 'tidak-ada') return hasil;

  // 1. Awan Bergeser (loop real-time mulus + easing bobbing vertikal)
  if (meta.id === 'awan-bergeser' || meta.id === 'awan-dan-daun' || meta.id === 'hujan-dan-awan') {
    const jumlah = Math.max(3, Math.round(4 * intensitas));
    const mendung = meta.id === 'hujan-dan-awan';
    for (let i = 0; i < jumlah; i++) {
      const laju = 0.055 + (i % 3) * 0.022;
      const p = frac(t * laju + i * (1 / jumlah));
      // Easing halus pada ayunan naik-turun + pergeseran x tanpa lompatan
      const bob = (easeInOutSine(0.5 + 0.5 * Math.sin(t * 1.1 + i * 1.7)) - 0.5) * 8;
      const x = -75 + p * (w + 150);
      const y = h * (0.08 + (i % 3) * 0.065) + bob;
      const skala = 0.72 + (i % 3) * 0.22;
      hasil.awan.push({
        x,
        y,
        skala,
        opasitas: Number((hitungOpacityLoop(p, 0.1) * (mendung ? 0.88 : 0.84)).toFixed(3)),
        warna: mendung ? '#CBD5E1' : '#FFFDF7'
      });
    }
  }

  // 2. Hujan Rintik / Deras (real-time streak loop + percikan tanah)
  if (meta.id === 'hujan' || meta.id === 'hujan-deras' || meta.id === 'hujan-dan-awan') {
    const deras = meta.id === 'hujan-deras';
    const jumlah = Math.max(12, Math.round((deras ? 28 : 18) * intensitas));
    const miring = deras ? -32 : -14;
    for (let i = 0; i < jumlah; i++) {
      const laju = (deras ? 1.55 : 1.05) + (i % 4) * 0.18;
      const p = frac(t * laju + (i * 0.37) % 1);
      const easedFall = 0.15 * p + 0.85 * easeOutCubic(p * 0.92 + 0.08);
      const xBase = ((i * 53 + 19) % Math.round(w + 40)) - 20;
      const x = xBase + p * miring;
      const y = -24 + easedFall * (h * 0.94);
      const panjang = (deras ? 22 : 14) + (i % 3) * 4;
      hasil.tetes.push({
        x1: x,
        y1: y,
        x2: x + miring * 0.22,
        y2: y + panjang,
        opasitas: Number((hitungOpacityLoop(p, 0.12) * (deras ? 0.72 : 0.58)).toFixed(3)),
        tebal: deras ? 2.1 : 1.5,
        percik: p > 0.88
      });
    }
  }

  // 3. Daun Tertiup Angin & Kelopak Bunga (horizontal drift + eased vertical flutter + rotasi)
  if (meta.id === 'daun-tertiup-angin' || meta.id === 'awan-dan-daun' || meta.id === 'kelopak-bunga') {
    const isKelopak = meta.id === 'kelopak-bunga';
    const jumlah = Math.max(6, Math.round(11 * intensitas));
    const paletDaun = isKelopak
      ? ['#F9A8D4', '#FBCFE8', '#FDE68A', '#FCA5A5']
      : ['#52B788', '#74C69D', '#E9C46A', '#E76F51'];
    for (let i = 0; i < jumlah; i++) {
      const laju = 0.16 + (i % 4) * 0.045;
      const p = frac(t * laju + i * 0.13);
      const x = -30 + p * (w + 60);
      const ayunFase = frac(t * 0.65 + i * 0.29);
      const ayunEased = easeInOutSine(ayunFase < 0.5 ? ayunFase * 2 : (1 - ayunFase) * 2) - 0.5;
      const yBase = h * (0.18 + ((i * 19) % 62) / 100);
      const y = yBase + p * (h * 0.22) + ayunEased * 44;
      const rot = (p * 320 + i * 47 + ayunEased * 60) % 360;
      hasil.daun.push({
        x,
        y,
        rot,
        skala: 0.75 + (i % 3) * 0.2,
        warna: paletDaun[i % paletDaun.length],
        kelopak: isKelopak,
        opasitas: Number((hitungOpacityLoop(p, 0.12) * 0.88).toFixed(3))
      });
    }
  }

  // 4. Kunang-kunang / Salju / Debu Cahaya
  if (meta.id === 'kunang-kunang' || meta.id === 'salju-halus' || meta.id === 'debu-emas') {
    const salju = meta.id === 'salju-halus';
    const kunang = meta.id === 'kunang-kunang';
    const jumlah = Math.max(8, Math.round((salju ? 18 : 13) * intensitas));
    for (let i = 0; i < jumlah; i++) {
      const p = frac(t * (salju ? 0.18 : 0.12) + i * 0.17);
      const xBase = ((i * 71 + 29) % Math.round(w - 20)) + 10;
      const goyang = (easeInOutSine(0.5 + 0.5 * Math.sin(t * 1.8 + i * 2.1)) - 0.5) * 26;
      const x = xBase + goyang;
      const y = salju
        ? -14 + p * (h + 24)
        : h * (0.2 + ((i * 23) % 66) / 100) + Math.cos(t * 1.3 + i) * 18;
      const kedip = kunang ? 0.3 + 0.7 * easeInOutSine(0.5 + 0.5 * Math.sin(t * 3.2 + i * 1.9)) : 0.75;
      hasil.partikel.push({
        x,
        y,
        r: salju ? 2.4 + (i % 3) : 2.2 + (i % 2) * 1.3,
        warna: salju ? '#FFFFFF' : kunang ? '#FDE047' : '#F6C85F',
        opasitas: Number((hitungOpacityLoop(p, 0.08) * kedip).toFixed(3)),
        pendar: !salju
      });
    }
  }

  // 5. Sapuan Angin Kota
  if (meta.id === 'angin-kota') {
    const jumlah = Math.max(4, Math.round(5 * intensitas));
    for (let i = 0; i < jumlah; i++) {
      const p = frac(t * (0.45 + (i % 3) * 0.12) + i * 0.21);
      const x = -80 + easeOutCubic(p) * (w + 160);
      const y = h * (0.22 + (i % 5) * 0.13);
      hasil.angin.push({
        x,
        y,
        lebar: 44 + (i % 3) * 22,
        opasitas: Number((hitungOpacityLoop(p, 0.18) * 0.48).toFixed(3))
      });
    }
  }

  return hasil;
}

export function renderGerakLatarSvg(latarCfg, opsi = {}) {
  const raw = latarCfg?.gerakLatar;
  const id = typeof raw === 'string' ? raw : raw?.id || 'tidak-ada';
  if (!id || id === 'tidak-ada') return '';

  const w = Number(opsi.w || 360);
  const h = Number(opsi.h || 640);
  const garis = opsi.warnaGaris || '#2A2420';
  const kecepatan = typeof raw === 'object' ? raw.kecepatan : latarCfg?.gerakKecepatan;
  const intensitas = typeof raw === 'object' ? raw.intensitas : latarCfg?.gerakIntensitas;

  const ev = evaluasiGerakLatar(id, opsi.waktu || 0, {
    w,
    h,
    kecepatan,
    intensitas,
    kurangiGerak: Boolean(opsi.kurangiGerak)
  });

  const bagian = [];

  for (const aw of ev.awan) {
    bagian.push(`
      <g transform="translate(${aw.x.toFixed(1)}, ${aw.y.toFixed(1)}) scale(${aw.skala.toFixed(2)})" opacity="${aw.opasitas}">
        <path d="M-36,10 Q-44,-4 -26,-8 Q-18,-26 4,-20 Q22,-26 30,-8 Q46,-4 38,10 Z" fill="${aw.warna}" stroke="${garis}" stroke-width="2.2" stroke-linejoin="round"/>
      </g>
    `);
  }

  for (const tr of ev.tetes) {
    bagian.push(
      `<line x1="${tr.x1.toFixed(1)}" y1="${tr.y1.toFixed(1)}" x2="${tr.x2.toFixed(1)}" y2="${tr.y2.toFixed(1)}" stroke="#93C5FD" stroke-width="${tr.tebal}" stroke-linecap="round" opacity="${tr.opasitas}"/>`
    );
    if (tr.percik && tr.y2 > h * 0.65) {
      bagian.push(
        `<ellipse cx="${tr.x2.toFixed(1)}" cy="${tr.y2.toFixed(1)}" rx="5" ry="1.8" fill="none" stroke="#BAE6FD" stroke-width="1.2" opacity="${(tr.opasitas * 0.7).toFixed(2)}"/>`
      );
    }
  }

  for (const dn of ev.daun) {
    const jalur = dn.kelopak
      ? 'M0,-7 Q6,-2 4,6 Q0,8 -4,6 Q-6,-2 0,-7 Z'
      : 'M0,-8 Q8,-1 4,7 Q0,9 -4,7 Q-8,-1 0,-8 Z';
    bagian.push(`
      <g transform="translate(${dn.x.toFixed(1)}, ${dn.y.toFixed(1)}) rotate(${dn.rot.toFixed(1)}) scale(${dn.skala.toFixed(2)})" opacity="${dn.opasitas}">
        <path d="${jalur}" fill="${dn.warna}" stroke="${garis}" stroke-width="1.6" stroke-linejoin="round"/>
        ${dn.kelopak ? '' : `<line x1="0" y1="-5" x2="0" y2="7" stroke="${garis}" stroke-width="1"/>`}
      </g>
    `);
  }

  for (const pt of ev.partikel) {
    if (pt.pendar) {
      bagian.push(
        `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${(pt.r * 2.4).toFixed(1)}" fill="${pt.warna}" opacity="${(pt.opasitas * 0.28).toFixed(2)}"/>`
      );
    }
    bagian.push(
      `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${pt.r.toFixed(1)}" fill="${pt.warna}" opacity="${pt.opasitas}"/>`
    );
  }

  for (const ag of ev.angin) {
    bagian.push(`
      <g transform="translate(${ag.x.toFixed(1)}, ${ag.y.toFixed(1)})" opacity="${ag.opasitas}">
        <path d="M0,0 H${ag.lebar} Q${ag.lebar + 10},0 ${ag.lebar + 8},-7 Q${ag.lebar + 2},-11 ${ag.lebar - 4},-6" fill="none" stroke="#E2E8F0" stroke-width="2.2" stroke-linecap="round"/>
      </g>
    `);
  }

  if (!bagian.length) return '';
  return `<g data-gerak-latar="${ev.id}" pointer-events="none">${bagian.join('')}</g>`;
}
