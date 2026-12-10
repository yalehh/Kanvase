// Mesin Assembler Latar "Ruang Kelas" (9:16 Portrait Neo-Brutalism)
import {
  GARIS_LANTAI_KELAS_RASIO,
  VARIAN_WAKTU_KELAS,
  DAFTAR_PROPERTI_KELAS,
  normalisasiKonfigRuangKelas,
  buatWrapperPropertiKelas
} from './model.js';
import {
  gabungDaftarProperti,
  renderPropertiProseduralSvg
} from '../mesin-properti-prosedural.js';
import {
  renderDindingKelas,
  renderJendelaKelas,
  renderBenderaGaruda,
  renderJamDindingKelas,
  renderPosterHuruf,
  renderPetaKelas,
  renderPapanTulis
} from './komponen-far.js';
import {
  renderRakBukuKelas,
  renderMejaGuru,
  renderGlobeKelas,
  renderKapurPenghapus,
  renderMejaMurid
} from './komponen-mid.js';
import {
  renderLantaiKeramik,
  renderTasSekolah,
  renderTempatSampahKelas,
  renderKertasKelas,
  renderPesawatKertasLantai,
  renderPesawatKertasTerbang,
  renderTiraiDepan,
  renderTumpukanBukuDepan,
  renderTanamanDepanKelas,
  renderGarisLantaiKelas,
  renderVignetteKelas
} from './komponen-near-fg.js';

const RENDERER_KELAS = {
  dindingKelas: renderDindingKelas,
  jendelaKelas: renderJendelaKelas,
  benderaGaruda: renderBenderaGaruda,
  jamDindingKelas: renderJamDindingKelas,
  posterHuruf: renderPosterHuruf,
  petaKelas: renderPetaKelas,
  papanTulis: renderPapanTulis,
  rakBukuKelas: renderRakBukuKelas,
  mejaGuru: renderMejaGuru,
  globeKelas: renderGlobeKelas,
  kapurPenghapus: renderKapurPenghapus,
  mejaMurid: renderMejaMurid,
  lantaiKeramik: renderLantaiKeramik,
  tasSekolah: renderTasSekolah,
  tempatSampahKelas: renderTempatSampahKelas,
  kertasKelas: renderKertasKelas,
  pesawatKertasLantai: renderPesawatKertasLantai,
  pesawatKertasTerbang: renderPesawatKertasTerbang,
  tiraiDepan: renderTiraiDepan,
  tumpukanBukuDepan: renderTumpukanBukuDepan,
  tanamanDepanKelas: renderTanamanDepanKelas,
  vignette: renderVignetteKelas
};

export function renderZonaAmanKelas(w = 360, h = 640) {
  return `
    <g data-kelas-zona-aman="true" pointer-events="none">
      <rect x="6" y="4" width="${w - 12}" height="${Math.round(h * 0.11)}" rx="6" fill="rgba(246, 200, 95, 0.2)" stroke="#F6C85F" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="${w / 2}" y="22" text-anchor="middle" font-size="9" font-weight="800" fill="#2A2420">ZONA AMAN JUDUL / UI ATAS</text>
      <rect x="6" y="${Math.round(h * 0.85)}" width="${w - 12}" height="${Math.round(h * 0.14)}" rx="6" fill="rgba(228, 87, 46, 0.18)" stroke="#E4572E" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="${w / 2}" y="${Math.round(h * 0.93)}" text-anchor="middle" font-size="9" font-weight="800" fill="#2A2420">ZONA AMAN SUBTITLE / UI BAWAH</text>
    </g>
  `;
}

export function renderRuangKelasSvg(latarCfg, opsi = {}) {
  const cfg = normalisasiKonfigRuangKelas(latarCfg);
  const varian = VARIAN_WAKTU_KELAS[cfg.varianWaktu] || VARIAN_WAKTU_KELAS.pagi;
  const wTarget = Number(opsi.w || 360);
  const hTarget = Number(opsi.h || 640);
  const w = 360;
  const h = 640;
  const lantaiY = Math.round(h * GARIS_LANTAI_KELAS_RASIO);
  const waktu = Number(opsi.waktu || 0);
  const kurangiGerak = Boolean(opsi.kurangiGerak || cfg.modeHemat);
  const bagianFilter = opsi.lapisan || 'semua';

  const gelombang = !kurangiGerak && cfg.parallaxAktif ? Math.sin(waktu * 0.45) : 0;
  const petaParallax = { FAR: gelombang * 2.2, MID: gelombang * 5.0, NEAR: gelombang * 7.6, FOREGROUND: gelombang * 11.2 };
  const ctx = { w, h, lantaiY, cfg, varian, waktu, kurangiGerak };
  const semuaProp = gabungDaftarProperti(DAFTAR_PROPERTI_KELAS, cfg);

  const renderUrutan = (lapisanTarget) =>
    semuaProp
      .filter((meta) => lapisanTarget.includes(meta.lapisan))
      .map((meta) => {
        const pCfg = cfg.properti[meta.id];
        if (pCfg && pCfg.tampil === false) return '';
        const fn = RENDERER_KELAS[meta.indukId || meta.id];
        if (fn) {
          const propCtx = { ...ctx, kurangiGerak: kurangiGerak || pCfg?.animasiAktif === false };
          const svgIsi = fn(propCtx);
          if (!meta.dapatDigeser && (!pCfg || (pCfg.dx === 0 && pCfg.dy === 0 && pCfg.skala === 1 && pCfg.rotasi === 0 && !pCfg.flipH))) {
            return `<g data-kelas-prop="${meta.id}" data-latar-prop="${meta.id}">${svgIsi}</g>`;
          }
          return buatWrapperPropertiKelas(meta.id, pCfg, meta.defaultX + 24, meta.defaultY + 24, svgIsi, petaParallax[meta.lapisan] || 0);
        }
        return renderPropertiProseduralSvg(meta, pCfg, ctx, petaParallax[meta.lapisan] || 0);
      })
      .join('');

  let hasilSvg = '';
  if (bagianFilter === 'latar') {
    hasilSvg = `<g data-lapisan="FAR">${renderUrutan(['FAR'])}</g><g data-lapisan="MID">${renderUrutan(['MID'])}</g><g data-lapisan="NEAR">${renderUrutan(['NEAR'])}</g>`;
  } else if (bagianFilter === 'depan') {
    hasilSvg = `<g data-lapisan="FOREGROUND">${renderUrutan(['FOREGROUND'])}</g>${cfg.tampilkanGarisLantai || opsi.tampilkanGarisLantai ? renderGarisLantaiKelas(w, h, lantaiY) : ''}${cfg.tampilkanZonaAman || opsi.tampilkanZonaAman ? renderZonaAmanKelas(w, h) : ''}`;
  } else {
    hasilSvg = `<g data-lapisan="FAR">${renderUrutan(['FAR'])}</g><g data-lapisan="MID">${renderUrutan(['MID'])}</g><g data-lapisan="NEAR">${renderUrutan(['NEAR'])}</g><g data-lapisan="FOREGROUND">${renderUrutan(['FOREGROUND'])}</g>${cfg.tampilkanGarisLantai || opsi.tampilkanGarisLantai ? renderGarisLantaiKelas(w, h, lantaiY) : ''}${cfg.tampilkanZonaAman || opsi.tampilkanZonaAman ? renderZonaAmanKelas(w, h) : ''}`;
  }

  if (wTarget === w && hTarget === h) {
    return `<g data-latar-kamar="true" data-latar-kelas="true" stroke-linecap="round">${hasilSvg}</g>`;
  }
  const scaleCover = Math.max(wTarget / w, hTarget / h);
  const offX = (wTarget - w * scaleCover) / 2;
  const offY = (hTarget - h * scaleCover) / 2;
  return `<g data-latar-kamar="true" data-latar-kelas="true" stroke-linecap="round" transform="translate(${offX.toFixed(1)}, ${offY.toFixed(1)}) scale(${scaleCover.toFixed(4)})">${hasilSvg}</g>`;
}

export {
  OUTLINE_KELAS,
  GARIS_LANTAI_KELAS_RASIO,
  SLOT_KARAKTER_KELAS,
  VARIAN_WAKTU_KELAS,
  DAFTAR_PROPERTI_KELAS,
  buatKonfigRuangKelasBawaan,
  normalisasiKonfigRuangKelas,
  terapkanVarianWaktuKelas,
  acakDekorasiKelas,
  resetDekorasiKelas
} from './model.js';
