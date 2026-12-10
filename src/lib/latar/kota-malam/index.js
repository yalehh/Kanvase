// Mesin Assembler Latar "Kota Malam" (9:16 Portrait Neo-Brutalism)
import {
  GARIS_LANTAI_KOTA_RASIO,
  VARIAN_WAKTU_KOTA,
  DAFTAR_PROPERTI_KOTA,
  normalisasiKonfigKotaMalam,
  buatWrapperPropertiKota
} from './model.js';
import {
  gabungDaftarProperti,
  renderPropertiProseduralSvg
} from '../mesin-properti-prosedural.js';
import { renderLangitKota, renderGedungTinggi, renderPesawatKecil } from './komponen-far.js';
import {
  renderDeretanToko,
  renderHalteBus,
  renderMobilLewat,
  renderMobilParkir,
  renderKiosBakso,
  renderTongSampahKota,
  renderTiangLampuJalan
} from './komponen-mid.js';
import {
  renderTrotoar,
  renderGenanganAir,
  renderKucingJalan,
  renderKunangDebu,
  renderKabelListrik,
  renderPagarRendah,
  renderDaunDepanKota,
  renderGarisLantaiKota,
  renderVignetteKota
} from './komponen-near-fg.js';

const RENDERER_KOTA = {
  langitKota: renderLangitKota,
  gedungTinggi: renderGedungTinggi,
  pesawatKecil: renderPesawatKecil,
  deretanToko: renderDeretanToko,
  halteBus: renderHalteBus,
  mobilLewat: renderMobilLewat,
  mobilParkir: renderMobilParkir,
  kiosBakso: renderKiosBakso,
  tongSampah: renderTongSampahKota,
  tiangLampu: renderTiangLampuJalan,
  trotoar: renderTrotoar,
  genanganAir: renderGenanganAir,
  kucingJalan: renderKucingJalan,
  kunangDebu: renderKunangDebu,
  kabelListrik: renderKabelListrik,
  pagarRendah: renderPagarRendah,
  daunDepan: renderDaunDepanKota,
  vignette: renderVignetteKota
};

export function renderZonaAmanKota(w = 360, h = 640) {
  return `
    <g data-kota-zona-aman="true" pointer-events="none">
      <rect x="6" y="4" width="${w - 12}" height="${Math.round(h * 0.11)}" rx="6" fill="rgba(246, 200, 95, 0.16)" stroke="#F6C85F" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="${w / 2}" y="22" text-anchor="middle" font-size="9" font-weight="800" fill="#F6C85F">ZONA AMAN JUDUL / UI ATAS</text>
      <rect x="6" y="${Math.round(h * 0.85)}" width="${w - 12}" height="${Math.round(h * 0.14)}" rx="6" fill="rgba(255, 77, 141, 0.16)" stroke="#FF4D8D" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="${w / 2}" y="${Math.round(h * 0.93)}" text-anchor="middle" font-size="9" font-weight="800" fill="#FBF6EC">ZONA AMAN SUBTITLE / UI BAWAH</text>
    </g>
  `;
}

function renderHujanKota(w, h, waktu, kurangiGerak) {
  if (kurangiGerak) return `<rect x="0" y="0" width="${w}" height="${h}" fill="#334155" opacity="0.16" pointer-events="none"/>`;
  let garis = '';
  for (let i = 0; i < 20; i++) {
    const x = (i * 23 + 11) % w;
    const y = ((i * 43 + waktu * 260) % (h + 40)) - 20;
    garis += `<line x1="${x}" y1="${y.toFixed(1)}" x2="${(x - 5).toFixed(1)}" y2="${(y + 18).toFixed(1)}" stroke="#BAE6FD" stroke-width="1.6" opacity="0.55"/>`;
  }
  return `<g data-efek-hujan="true" pointer-events="none">${garis}</g>`;
}

export function renderKotaMalamSvg(latarCfg, opsi = {}) {
  const cfg = normalisasiKonfigKotaMalam(latarCfg);
  const varian = VARIAN_WAKTU_KOTA[cfg.varianWaktu] || VARIAN_WAKTU_KOTA.malam;
  const wTarget = Number(opsi.w || 360);
  const hTarget = Number(opsi.h || 640);
  const w = 360;
  const h = 640;
  const lantaiY = Math.round(h * GARIS_LANTAI_KOTA_RASIO);
  const waktu = Number(opsi.waktu || 0);
  const kurangiGerak = Boolean(opsi.kurangiGerak || cfg.modeHemat);
  const bagianFilter = opsi.lapisan || 'semua';

  const gelombang = !kurangiGerak && cfg.parallaxAktif ? Math.sin(waktu * 0.45) : 0;
  const petaParallax = { FAR: gelombang * 2.2, MID: gelombang * 5.0, NEAR: gelombang * 7.6, FOREGROUND: gelombang * 11.2 };
  const ctx = { w, h, lantaiY, cfg, varian: { ...varian, lampuNyala: varian.lampuJalanNyala }, waktu, kurangiGerak };
  const semuaProp = gabungDaftarProperti(DAFTAR_PROPERTI_KOTA, cfg);

  const renderUrutan = (lapisanTarget) =>
    semuaProp
      .filter((meta) => lapisanTarget.includes(meta.lapisan))
      .map((meta) => {
        const pCfg = cfg.properti[meta.id];
        if (pCfg && pCfg.tampil === false) return '';
        const fn = RENDERER_KOTA[meta.indukId || meta.id];
        if (fn) {
          const propCtx = { ...ctx, kurangiGerak: kurangiGerak || pCfg?.animasiAktif === false };
          const svgIsi = fn(propCtx);
          if (!meta.dapatDigeser && (!pCfg || (pCfg.dx === 0 && pCfg.dy === 0 && pCfg.skala === 1 && pCfg.rotasi === 0 && !pCfg.flipH))) {
            return `<g data-kota-prop="${meta.id}" data-latar-prop="${meta.id}">${svgIsi}</g>`;
          }
          return buatWrapperPropertiKota(meta.id, pCfg, meta.defaultX + 24, meta.defaultY + 24, svgIsi, petaParallax[meta.lapisan] || 0);
        }
        return renderPropertiProseduralSvg(meta, pCfg, ctx, petaParallax[meta.lapisan] || 0);
      })
      .join('');

  const hujanSvg = varian.hujan ? renderHujanKota(w, h, waktu, kurangiGerak) : '';
  let hasilSvg = '';
  if (bagianFilter === 'latar') {
    hasilSvg = `<g data-lapisan="FAR">${renderUrutan(['FAR'])}</g><g data-lapisan="MID">${renderUrutan(['MID'])}</g><g data-lapisan="NEAR">${renderUrutan(['NEAR'])}</g>`;
  } else if (bagianFilter === 'depan') {
    hasilSvg = `<g data-lapisan="FOREGROUND">${renderUrutan(['FOREGROUND'])}${hujanSvg}</g>${cfg.tampilkanGarisLantai || opsi.tampilkanGarisLantai ? renderGarisLantaiKota(w, h, lantaiY) : ''}${cfg.tampilkanZonaAman || opsi.tampilkanZonaAman ? renderZonaAmanKota(w, h) : ''}`;
  } else {
    hasilSvg = `<g data-lapisan="FAR">${renderUrutan(['FAR'])}</g><g data-lapisan="MID">${renderUrutan(['MID'])}</g><g data-lapisan="NEAR">${renderUrutan(['NEAR'])}</g><g data-lapisan="FOREGROUND">${renderUrutan(['FOREGROUND'])}${hujanSvg}</g>${cfg.tampilkanGarisLantai || opsi.tampilkanGarisLantai ? renderGarisLantaiKota(w, h, lantaiY) : ''}${cfg.tampilkanZonaAman || opsi.tampilkanZonaAman ? renderZonaAmanKota(w, h) : ''}`;
  }

  if (wTarget === w && hTarget === h) {
    return `<g data-latar-kamar="true" data-latar-kota="true" stroke-linecap="round">${hasilSvg}</g>`;
  }
  const scaleCover = Math.max(wTarget / w, hTarget / h);
  const offX = (wTarget - w * scaleCover) / 2;
  const offY = (hTarget - h * scaleCover) / 2;
  return `<g data-latar-kamar="true" data-latar-kota="true" stroke-linecap="round" transform="translate(${offX.toFixed(1)}, ${offY.toFixed(1)}) scale(${scaleCover.toFixed(4)})">${hasilSvg}</g>`;
}

export {
  OUTLINE_KOTA,
  GARIS_LANTAI_KOTA_RASIO,
  SLOT_KARAKTER_KOTA,
  VARIAN_WAKTU_KOTA,
  DAFTAR_PROPERTI_KOTA,
  buatKonfigKotaMalamBawaan,
  normalisasiKonfigKotaMalam,
  terapkanVarianWaktuKota,
  acakDekorasiKota,
  resetDekorasiKota
} from './model.js';
