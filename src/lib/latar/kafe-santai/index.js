// Mesin Assembler Latar "Kafe Santai" (9:16 Portrait Neo-Brutalism Hand-Drawn)
// Menggabungkan lapisan FAR -> MID -> NEAR -> FOREGROUND dengan parallax, transisi waktu, garis lantai & zona aman.
import {
  GARIS_LANTAI_KAFE_RASIO,
  VARIAN_WAKTU_KAFE,
  DAFTAR_PROPERTI_KAFE,
  normalisasiKonfigKafeSantai,
  buatWrapperPropertiKafe
} from './model.js';
import {
  renderDindingBata,
  renderJendelaKafe,
  renderPapanMenu,
  renderLampuGantung,
  renderRakBotol
} from './komponen-far.js';
import {
  renderTanamanGantung,
  renderCounterKayu,
  renderMesinKopi,
  renderMesinKasir,
  renderToplesKue,
  renderEtalaseRoti,
  renderKursiBar,
  renderKotakTip,
  renderStickyNote
} from './komponen-mid.js';
import {
  renderLantaiKotak,
  renderKursiKafe,
  renderKucingKursi,
  renderMejaBundar,
  renderLampuLilin,
  renderPayung,
  renderTasBelanja,
  renderGelasTumpah,
  renderBukuMenuKecil,
  renderTumpukanKardus,
  renderDaunDepanKafe,
  renderPapanOpen,
  renderGarisLantaiDanSlot,
  renderVignetteKafe
} from './komponen-near-fg.js';

const RENDERER_PROPERTI_KAFE = {
  dindingBata: renderDindingBata,
  jendela: renderJendelaKafe,
  papanMenu: renderPapanMenu,
  lampuGantung: renderLampuGantung,
  rakBotol: renderRakBotol,
  tanamanGantung: renderTanamanGantung,
  counterKayu: renderCounterKayu,
  mesinKopi: renderMesinKopi,
  mesinKasir: renderMesinKasir,
  toplesKue: renderToplesKue,
  etalaseRoti: renderEtalaseRoti,
  kursiBar: renderKursiBar,
  kotakTip: renderKotakTip,
  stickyNote: renderStickyNote,
  lantaiKotak: renderLantaiKotak,
  kursiKafe: renderKursiKafe,
  kucingKursi: renderKucingKursi,
  mejaBundar: renderMejaBundar,
  lampuLilin: renderLampuLilin,
  payung: renderPayung,
  tasBelanja: renderTasBelanja,
  gelasTumpah: renderGelasTumpah,
  bukuMenuKecil: renderBukuMenuKecil,
  tumpukanKardus: renderTumpukanKardus,
  daunDepan: renderDaunDepanKafe,
  papanOpen: renderPapanOpen,
  vignette: renderVignetteKafe
};

export function renderZonaAmanKafe(w = 360, h = 640) {
  return `
    <g data-kafe-zona-aman="true" pointer-events="none">
      <rect x="6" y="4" width="${w - 12}" height="${Math.round(h * 0.11)}" rx="6" fill="rgba(246, 200, 95, 0.16)" stroke="#F6C85F" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="${w / 2}" y="22" text-anchor="middle" font-size="9" font-weight="800" fill="#F6C85F">ZONA AMAN JUDUL / UI ATAS</text>
      <rect x="6" y="${Math.round(h * 0.85)}" width="${w - 12}" height="${Math.round(h * 0.14)}" rx="6" fill="rgba(228, 87, 46, 0.16)" stroke="#E4572E" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="${w / 2}" y="${Math.round(h * 0.93)}" text-anchor="middle" font-size="9" font-weight="800" fill="#FBF6EC">ZONA AMAN SUBTITLE / UI BAWAH</text>
    </g>
  `;
}

export function renderKafeSantaiSvg(latarCfg, opsi = {}) {
  const cfg = normalisasiKonfigKafeSantai(latarCfg);
  const varian = VARIAN_WAKTU_KAFE[cfg.varianWaktu] || VARIAN_WAKTU_KAFE.malam;
  const wTarget = Number(opsi.w || 360);
  const hTarget = Number(opsi.h || 640);
  const w = 360;
  const h = 640;
  const lantaiY = Math.round(h * GARIS_LANTAI_KAFE_RASIO); // 499px
  const waktu = Number(opsi.waktu || 0);
  const kurangiGerak = Boolean(opsi.kurangiGerak);
  const bagianFilter = opsi.lapisan || 'semua';

  const gelombang = !kurangiGerak && cfg.parallaxAktif ? Math.sin(waktu * 0.45) : 0;
  const petaParallax = {
    FAR: gelombang * 2.2,
    MID: gelombang * 5.0,
    NEAR: gelombang * 7.6,
    FOREGROUND: gelombang * 11.2
  };
  const ctx = { w, h, lantaiY, cfg, varian, waktu, kurangiGerak };

  const renderUrutan = (lapisanTarget) =>
    DAFTAR_PROPERTI_KAFE.filter((meta) => lapisanTarget.includes(meta.lapisan))
      .map((meta) => {
        const fn = RENDERER_PROPERTI_KAFE[meta.id];
        if (!fn) return '';
        const pCfg = cfg.properti[meta.id];
        const svgIsi = fn(ctx);
        if (!meta.dapatDigeser && (!pCfg || (pCfg.dx === 0 && pCfg.dy === 0 && pCfg.skala === 1 && pCfg.rotasi === 0 && !pCfg.flipH))) {
          return pCfg?.tampil === false ? '' : `<g data-kafe-prop="${meta.id}">${svgIsi}</g>`;
        }
        return buatWrapperPropertiKafe(meta.id, pCfg, meta.defaultX + 24, meta.defaultY + 24, svgIsi, petaParallax[meta.lapisan] || 0);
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
      ${cfg.tampilkanGarisLantai || opsi.tampilkanGarisLantai ? renderGarisLantaiDanSlot(w, h, lantaiY) : ''}
      ${cfg.tampilkanZonaAman || opsi.tampilkanZonaAman ? renderZonaAmanKafe(w, h) : ''}
    `;
  } else {
    hasilSvg = `
      <g data-lapisan="FAR">${renderUrutan(['FAR'])}</g>
      <g data-lapisan="MID">${renderUrutan(['MID'])}</g>
      <g data-lapisan="NEAR">${renderUrutan(['NEAR'])}</g>
      <g data-lapisan="FOREGROUND">${renderUrutan(['FOREGROUND'])}</g>
      ${cfg.tampilkanGarisLantai || opsi.tampilkanGarisLantai ? renderGarisLantaiDanSlot(w, h, lantaiY) : ''}
      ${cfg.tampilkanZonaAman || opsi.tampilkanZonaAman ? renderZonaAmanKafe(w, h) : ''}
    `;
  }

  if (wTarget === w && hTarget === h) {
    return `<g data-latar-kamar="true" data-latar-kafe="true" stroke-linecap="round">${hasilSvg}</g>`;
  }
  const scaleCover = Math.max(wTarget / w, hTarget / h);
  const offX = (wTarget - w * scaleCover) / 2;
  const offY = (hTarget - h * scaleCover) / 2;
  return `<g data-latar-kamar="true" data-latar-kafe="true" stroke-linecap="round" transform="translate(${offX.toFixed(1)}, ${offY.toFixed(1)}) scale(${scaleCover.toFixed(4)})">${hasilSvg}</g>`;
}

export {
  OUTLINE_KAFE,
  GARIS_LANTAI_KAFE_RASIO,
  SLOT_KARAKTER_KAFE,
  VARIAN_WAKTU_KAFE,
  PROPERTI_CERITA_KAFE,
  DAFTAR_PROPERTI_KAFE,
  buatKonfigKafeSantaiBawaan,
  normalisasiKonfigKafeSantai,
  terapkanVarianWaktuKafe,
  acakDekorasiKafe,
  resetDekorasiKafe
} from './model.js';
