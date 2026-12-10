// Mesin Assembler Latar "Kamar Belajar Malam Hari" (9:16 Portrait Neo-Brutalism Hand-Drawn)
// Menggabungkan lapisan FAR -> MID -> NEAR -> FOREGROUND dengan parallax, transisi waktu, & zona aman.
import {
  GARIS_LANTAI_KAMAR_RASIO,
  VARIAN_WAKTU_KAMAR,
  DAFTAR_PROPERTI_KAMAR,
  normalisasiKonfigKamarBelajar,
  buatWrapperProperti
} from './model.js';
import {
  gabungDaftarProperti,
  renderPropertiProseduralSvg
} from '../mesin-properti-prosedural.js';
import {
  renderWallpaper,
  renderJendela,
  renderLampuHias,
  renderPoster,
  renderJam,
  renderPapanGabus
} from './komponen-far.js';
import {
  renderRakBuku,
  renderPapanTulis,
  renderMeja,
  renderLampuMeja,
  renderLaptop,
  renderTumpukanBuku,
  renderKopi,
  renderAlatTulis,
  renderKursi
} from './komponen-mid.js';
import {
  renderLantai,
  renderKarpet,
  renderBantal,
  renderRansel,
  renderKucing,
  renderKertasLantai,
  renderSandal,
  renderBotolMinum,
  renderMainanKecil,
  renderDaunDepan,
  renderBukuDepan,
  renderVignette
} from './komponen-near-fg.js';

const RENDERER_PROPERTI = {
  wallpaper: renderWallpaper,
  jendela: renderJendela,
  lampuHias: renderLampuHias,
  poster: renderPoster,
  jam: renderJam,
  papanGabus: renderPapanGabus,
  rakBuku: renderRakBuku,
  papanTulis: renderPapanTulis,
  meja: renderMeja,
  lampuMeja: renderLampuMeja,
  laptop: renderLaptop,
  tumpukanBuku: renderTumpukanBuku,
  kopi: renderKopi,
  alatTulis: renderAlatTulis,
  kursi: renderKursi,
  lantai: renderLantai,
  karpet: renderKarpet,
  bantal: renderBantal,
  ransel: renderRansel,
  kucing: renderKucing,
  kertasLantai: renderKertasLantai,
  sandal: renderSandal,
  botolMinum: renderBotolMinum,
  mainanKecil: renderMainanKecil,
  daunDepan: renderDaunDepan,
  bukuDepan: renderBukuDepan,
  vignette: renderVignette
};

export function renderZonaAmanKamar(w = 360, h = 640) {
  return `
    <g data-kamar-zona-aman="true" pointer-events="none">
      <rect x="6" y="4" width="${w - 12}" height="${Math.round(h * 0.11)}" rx="6" fill="rgba(246, 200, 95, 0.16)" stroke="#F6C85F" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="${w / 2}" y="22" text-anchor="middle" font-size="9" font-weight="800" fill="#F6C85F">ZONA AMAN JUDUL / UI ATAS</text>
      <rect x="6" y="${Math.round(h * 0.85)}" width="${w - 12}" height="${Math.round(h * 0.14)}" rx="6" fill="rgba(228, 87, 46, 0.16)" stroke="#E4572E" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="${w / 2}" y="${Math.round(h * 0.93)}" text-anchor="middle" font-size="9" font-weight="800" fill="#FBF6EC">ZONA AMAN SUBTITLE / UI BAWAH</text>
    </g>
  `;
}

function renderGarisLantaiKamar(w, h, lantaiY) {
  const slots = Object.values(SLOT_KARAKTER_KAMAR || {}).slice(0, 6);
  const titik = slots
    .map((s) => {
      const sx = (s.x / 100) * w;
      const sy = (s.y / 100) * h;
      return `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="5" fill="#F6C85F" stroke="#2A2420" stroke-width="1.8"/><text x="${sx.toFixed(1)}" y="${(sy - 9).toFixed(1)}" text-anchor="middle" font-size="7" font-weight="800" fill="#2A2420">${s.id}</text>`;
    })
    .join('');
  return `
    <g data-kamar-garis-lantai="true" pointer-events="none">
      <line x1="0" y1="${lantaiY}" x2="${w}" y2="${lantaiY}" stroke="#F6C85F" stroke-width="2" stroke-dasharray="5 4"/>
      ${titik}
    </g>
  `;
}

// Render latar Kamar Belajar sebagai grup SVG bertumpuk yang terkalibrasi di kanvas (base 360x640)
export function renderKamarBelajarSvg(latarCfg, opsi = {}) {
  const cfg = normalisasiKonfigKamarBelajar(latarCfg);
  const varian = VARIAN_WAKTU_KAMAR[cfg.varianWaktu] || VARIAN_WAKTU_KAMAR.malam;
  const wTarget = Number(opsi.w || 360);
  const hTarget = Number(opsi.h || 640);
  const w = 360;
  const h = 640;
  const lantaiY = Math.round(h * GARIS_LANTAI_KAMAR_RASIO); // 499px
  const waktu = Number(opsi.waktu || 0);
  const kurangiGerak = Boolean(opsi.kurangiGerak || cfg.modeHemat);
  const bagianFilter = opsi.lapisan || 'semua'; // 'semua' | 'latar' (FAR+MID+NEAR) | 'depan' (FOREGROUND)

  // Parallax bertingkat (FAR paling lambat -> FOREGROUND paling cepat)
  const gelombang = !kurangiGerak && cfg.parallaxAktif ? Math.sin(waktu * 0.45) : 0;
  const pFar = gelombang * 2.2;
  const pMid = gelombang * 5.0;
  const pNear = gelombang * 7.6;
  const pFg = gelombang * 11.2;

  const petaParallax = { FAR: pFar, MID: pMid, NEAR: pNear, FOREGROUND: pFg };
  const ctx = { w, h, lantaiY, cfg, varian: { ...varian, lampuNyala: varian.lampuMejaNyala }, waktu, kurangiGerak };
  const semuaProp = gabungDaftarProperti(DAFTAR_PROPERTI_KAMAR, cfg);

  const renderUrutan = (lapisanTarget) =>
    semuaProp
      .filter((meta) => lapisanTarget.includes(meta.lapisan))
      .map((meta) => {
        const pCfg = cfg.properti[meta.id];
        if (pCfg && pCfg.tampil === false) return '';
        const fn = RENDERER_PROPERTI[meta.indukId || meta.id];
        if (fn) {
          const propCtx = { ...ctx, kurangiGerak: kurangiGerak || pCfg?.animasiAktif === false };
          const svgIsi = fn(propCtx);
          if (!meta.dapatDigeser && (!pCfg || (pCfg.dx === 0 && pCfg.dy === 0 && pCfg.skala === 1 && pCfg.rotasi === 0 && !pCfg.flipH))) {
            return `<g data-kamar-prop="${meta.id}" data-latar-prop="${meta.id}">${svgIsi}</g>`;
          }
          return buatWrapperProperti(meta.id, pCfg, meta.defaultX + 36, meta.defaultY + 36, svgIsi, petaParallax[meta.lapisan] || 0);
        }
        return renderPropertiProseduralSvg(meta, pCfg, ctx, petaParallax[meta.lapisan] || 0);
      })
      .join('');

  let hasilSvg = '';
  if (bagianFilter === 'latar') {
    hasilSvg = `
      <g data-lapisan="FAR">${renderUrutan(['FAR'])}</g>
      <g data-lapisan="MID">${renderUrutan(['MID'])}</g>
      <g data-lapisan="NEAR">${renderUrutan(['NEAR'])}</g>
    `;
  } else if (bagianFilter === 'depan') {
    hasilSvg = `
      <g data-lapisan="FOREGROUND">${renderUrutan(['FOREGROUND'])}</g>
      ${cfg.tampilkanGarisLantai || opsi.tampilkanGarisLantai ? renderGarisLantaiKamar(w, h, lantaiY) : ''}
      ${cfg.tampilkanZonaAman || opsi.tampilkanZonaAman ? renderZonaAmanKamar(w, h) : ''}
    `;
  } else {
    hasilSvg = `
      <g data-lapisan="FAR">${renderUrutan(['FAR'])}</g>
      <g data-lapisan="MID">${renderUrutan(['MID'])}</g>
      <g data-lapisan="NEAR">${renderUrutan(['NEAR'])}</g>
      <g data-lapisan="FOREGROUND">${renderUrutan(['FOREGROUND'])}</g>
      ${cfg.tampilkanGarisLantai || opsi.tampilkanGarisLantai ? renderGarisLantaiKamar(w, h, lantaiY) : ''}
      ${cfg.tampilkanZonaAman || opsi.tampilkanZonaAman ? renderZonaAmanKamar(w, h) : ''}
    `;
  }

  // Skala adaptif bila rasio proyek bukan 9:16 (mis. 1:1 atau 16:9) agar tetap menutup kanvas rapat
  if (wTarget === w && hTarget === h) {
    return `<g data-latar-kamar="true" stroke-linecap="round">${hasilSvg}</g>`;
  }
  const scaleX = wTarget / w;
  const scaleY = hTarget / h;
  const scaleCover = Math.max(scaleX, scaleY);
  const offX = (wTarget - w * scaleCover) / 2;
  const offY = (hTarget - h * scaleCover) / 2;
  return `<g data-latar-kamar="true" transform="translate(${offX.toFixed(1)}, ${offY.toFixed(1)}) scale(${scaleCover.toFixed(4)})">${hasilSvg}</g>`;
}

export {
  OUTLINE_KAMAR,
  GARIS_LANTAI_KAMAR_RASIO,
  SLOT_KARAKTER_KAMAR,
  VARIAN_WAKTU_KAMAR,
  DAFTAR_PROPERTI_KAMAR,
  buatKonfigKamarBelajarBawaan,
  normalisasiKonfigKamarBelajar,
  terapkanVarianWaktuKamar,
  acakDekorasiKamar,
  resetDekorasiKamar
} from './model.js';

