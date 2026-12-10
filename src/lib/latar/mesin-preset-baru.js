// Mesin Renderer, Normalizer, Varian Waktu, & Pengacak untuk 10 Preset Latar Baru
import { PETA_SPEC_10_PRESET_BARU, SPESIFIKASI_10_PRESET_BARU } from '../../data/katalog-studio-latar.js';
import {
  OUTLINE_PROSEDURAL,
  buatPatternPermukaanSvg,
  gabungDaftarProperti,
  buatSlotGabungan,
  acakDekorasiCerdas,
  renderPropertiProseduralSvg
} from './mesin-properti-prosedural.js';

export const GARIS_LANTAI_BARU_RASIO = 0.78;

export function ambilSpecPresetBaru(presetId) {
  return PETA_SPEC_10_PRESET_BARU[presetId] || null;
}

export function buatPropertiBawaanPreset(spec) {
  const peta = {};
  for (let i = 0; i < (spec?.properti || []).length; i++) {
    const item = spec.properti[i];
    peta[item.id] = {
      tampil: true,
      dx: 0,
      dy: 0,
      skala: 1,
      rotasi: 0,
      flipH: false,
      warnaUtama: item.warnaUtama || '',
      warnaAksen: item.warnaAksen || '',
      animasiAktif: true,
      lapisan: item.lapisan || 'MID',
      urutan: i * 10
    };
  }
  return peta;
}

export function buatKonfigPresetBaruBawaan(presetId) {
  const spec = ambilSpecPresetBaru(presetId) || SPESIFIKASI_10_PRESET_BARU[0];
  const v = spec.varianWaktu[spec.varianDefault] || Object.values(spec.varianWaktu)[0];
  const teks = {};
  for (const bt of spec.bidangTeks || []) {
    teks[bt.key] = Array.isArray(bt.default) ? [...bt.default] : String(bt.default ?? '');
  }
  return {
    preset: spec.id,
    varianWaktu: v.id,
    warnaDinding: v.dinding,
    warnaLantai: v.lantai,
    warnaSekunder: v.sekunder,
    warnaAksen: v.aksen,
    polaWallpaper: spec.polaDefault || spec.polaPilihan?.[0]?.id || 'bintik',
    parallaxAktif: true,
    tampilkanZonaAman: false,
    tampilkanGarisLantai: false,
    modeHemat: false,
    slotKarakter: spec.slotDefault || Object.keys(spec.slotTokoh)[0] || 'tengah',
    teks,
    properti: buatPropertiBawaanPreset(spec),
    propertiKustom: []
  };
}

export function normalisasiKonfigPresetBaru(presetId, latar = {}) {
  const spec = ambilSpecPresetBaru(presetId);
  if (!spec) return structuredClone(latar || {});
  const bawaan = buatKonfigPresetBaruBawaan(spec.id);
  const masuk = latar && typeof latar === 'object' ? latar : {};
  const varianKey = spec.varianWaktu[masuk.varianWaktu] ? masuk.varianWaktu : bawaan.varianWaktu;
  const v = spec.varianWaktu[varianKey];

  const kustom = Array.isArray(masuk.propertiKustom)
    ? masuk.propertiKustom
        .filter((k) => k && typeof k === 'object' && k.id)
        .map((k) => ({ ...k, isKustom: true }))
    : [];

  const propGabung = { ...bawaan.properti };
  for (const kItem of kustom) {
    propGabung[kItem.id] = {
      tampil: true,
      dx: 0,
      dy: 0,
      skala: 1,
      rotasi: 0,
      flipH: false,
      warnaUtama: kItem.warnaUtama || '',
      warnaAksen: kItem.warnaAksen || '',
      animasiAktif: true,
      lapisan: kItem.lapisan || 'MID',
      urutan: 500
    };
  }

  if (masuk.properti && typeof masuk.properti === 'object') {
    for (const [k, val] of Object.entries(masuk.properti)) {
      if (propGabung[k] && val && typeof val === 'object') {
        propGabung[k] = {
          tampil: val.tampil !== false,
          dx: Number(val.dx || 0),
          dy: Number(val.dy || 0),
          skala: Math.max(0.4, Math.min(2.2, Number(val.skala || 1))),
          rotasi: Number(val.rotasi || 0),
          flipH: Boolean(val.flipH),
          warnaUtama: typeof val.warnaUtama === 'string' ? val.warnaUtama : propGabung[k].warnaUtama || '',
          warnaAksen: typeof val.warnaAksen === 'string' ? val.warnaAksen : propGabung[k].warnaAksen || '',
          animasiAktif: val.animasiAktif !== false,
          lapisan: ['FAR', 'MID', 'NEAR', 'FOREGROUND'].includes(val.lapisan) ? val.lapisan : propGabung[k].lapisan,
          urutan: Number.isFinite(Number(val.urutan)) ? Number(val.urutan) : propGabung[k].urutan
        };
      }
    }
  }

  const teksNorm = { ...bawaan.teks };
  if (masuk.teks && typeof masuk.teks === 'object') {
    for (const bt of spec.bidangTeks || []) {
      if (masuk.teks[bt.key] !== undefined) {
        if (bt.tipe === 'textarea') {
          teksNorm[bt.key] = Array.isArray(masuk.teks[bt.key])
            ? masuk.teks[bt.key].slice(0, 3).map(String)
            : String(masuk.teks[bt.key]).split('\n').slice(0, 3);
        } else {
          teksNorm[bt.key] = String(masuk.teks[bt.key]);
        }
      }
    }
  }

  const polaValid = (spec.polaPilihan || []).some((p) => p.id === masuk.polaWallpaper);
  const slotMap = buatSlotGabungan(spec.slotTokoh, spec.properti, { properti: propGabung, propertiKustom: kustom });

  return {
    ...bawaan,
    ...masuk,
    preset: spec.id,
    varianWaktu: varianKey,
    warnaDinding: masuk.warnaDinding || v.dinding,
    warnaLantai: masuk.warnaLantai || v.lantai,
    warnaSekunder: masuk.warnaSekunder || v.sekunder,
    warnaAksen: masuk.warnaAksen || v.aksen,
    polaWallpaper: polaValid ? masuk.polaWallpaper : bawaan.polaWallpaper,
    parallaxAktif: masuk.parallaxAktif !== false,
    tampilkanZonaAman: Boolean(masuk.tampilkanZonaAman),
    tampilkanGarisLantai: Boolean(masuk.tampilkanGarisLantai),
    modeHemat: Boolean(masuk.modeHemat),
    slotKarakter: slotMap[masuk.slotKarakter] ? masuk.slotKarakter : bawaan.slotKarakter,
    teks: teksNorm,
    properti: propGabung,
    propertiKustom: kustom
  };
}

export function terapkanVarianWaktuPresetBaru(presetId, cfg, varianWaktu) {
  const spec = ambilSpecPresetBaru(presetId);
  if (!spec) return cfg;
  const key = spec.varianWaktu[varianWaktu] ? varianWaktu : spec.varianDefault;
  const v = spec.varianWaktu[key];
  const norm = normalisasiKonfigPresetBaru(presetId, cfg);
  return {
    ...norm,
    varianWaktu: key,
    warnaDinding: v.dinding,
    warnaLantai: v.lantai,
    warnaSekunder: v.sekunder,
    warnaAksen: v.aksen
  };
}

export function acakDekorasiPresetBaru(presetId, cfg, rng = Math.random) {
  const spec = ambilSpecPresetBaru(presetId);
  if (!spec) return cfg;
  const norm = normalisasiKonfigPresetBaru(presetId, cfg);
  return acakDekorasiCerdas(norm, spec.properti, spec.varianWaktu, spec.polaPilihan, rng, {
    lantaiY: Math.round(640 * GARIS_LANTAI_BARU_RASIO)
  });
}

export function resetDekorasiPresetBaru(presetId, varianWaktu) {
  const spec = ambilSpecPresetBaru(presetId);
  if (!spec) return {};
  const base = buatKonfigPresetBaruBawaan(presetId);
  return terapkanVarianWaktuPresetBaru(presetId, base, varianWaktu || spec.varianDefault);
}

export function ambilPetaSlotPresetBaru(presetId, cfg = {}) {
  const spec = ambilSpecPresetBaru(presetId);
  if (!spec) return {};
  return buatSlotGabungan(spec.slotTokoh, spec.properti, cfg);
}

function renderZonaAmanSvg(w, h) {
  return `
    <g data-latar-zona-aman="true" pointer-events="none">
      <rect x="6" y="4" width="${w - 12}" height="${Math.round(h * 0.11)}" rx="6" fill="rgba(246, 200, 95, 0.16)" stroke="#F6C85F" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="${w / 2}" y="22" text-anchor="middle" font-size="9" font-weight="800" fill="#F6C85F">ZONA AMAN JUDUL / UI ATAS</text>
      <rect x="6" y="${Math.round(h * 0.85)}" width="${w - 12}" height="${Math.round(h * 0.14)}" rx="6" fill="rgba(228, 87, 46, 0.16)" stroke="#E4572E" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="${w / 2}" y="${Math.round(h * 0.93)}" text-anchor="middle" font-size="9" font-weight="800" fill="#FFFDF7">ZONA AMAN SUBTITLE / UI BAWAH</text>
    </g>
  `;
}

function renderGarisLantaiSlotSvg(w, h, lantaiY, slotMap) {
  const markers = Object.values(slotMap || {})
    .slice(0, 6)
    .map((s) => {
      const sx = (s.x / 100) * w;
      const sy = (s.y / 100) * h;
      return `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="5" fill="#F6C85F" stroke="#2A2420" stroke-width="1.8"/><text x="${sx.toFixed(1)}" y="${(sy - 9).toFixed(1)}" text-anchor="middle" font-size="7" font-weight="800" fill="#2A2420">${s.id}</text>`;
    })
    .join('');
  return `
    <g data-latar-garis-lantai="true" pointer-events="none">
      <line x1="0" y1="${lantaiY}" x2="${w}" y2="${lantaiY}" stroke="#F6C85F" stroke-width="2" stroke-dasharray="5 4"/>
      ${markers}
    </g>
  `;
}

function renderEfekHujanSvg(w, h, waktu, modeHemat) {
  if (modeHemat) {
    return `<g opacity="0.22" pointer-events="none"><rect x="0" y="0" width="${w}" height="${h}" fill="#334155"/></g>`;
  }
  const garis = [];
  for (let i = 0; i < 20; i++) {
    const x = ((i * 23 + 12) % w);
    const y = (((i * 41) + waktu * 260) % (h + 40)) - 20;
    garis.push(`<line x1="${x}" y1="${y.toFixed(1)}" x2="${(x - 5).toFixed(1)}" y2="${(y + 18).toFixed(1)}" stroke="#BAE6FD" stroke-width="1.6" stroke-linecap="round" opacity="0.58"/>`);
  }
  return `<g data-efek-hujan="true" pointer-events="none">${garis.join('')}</g>`;
}

export function renderPresetBaruSvg(presetId, latarCfg, opsi = {}) {
  const spec = ambilSpecPresetBaru(presetId);
  if (!spec) return '';
  const cfg = normalisasiKonfigPresetBaru(presetId, latarCfg);
  const varian = spec.varianWaktu[cfg.varianWaktu] || Object.values(spec.varianWaktu)[0];
  const wTarget = Number(opsi.w || 360);
  const hTarget = Number(opsi.h || 640);
  const w = 360;
  const h = 640;
  const lantaiY = Math.round(h * GARIS_LANTAI_BARU_RASIO); // 499
  const waktu = Number(opsi.waktu || 0);
  const kurangiGerak = Boolean(opsi.kurangiGerak || cfg.modeHemat);
  const bagianFilter = opsi.lapisan || 'semua';

  const gelombang = !kurangiGerak && cfg.parallaxAktif ? Math.sin(waktu * 0.45) : 0;
  const petaParallax = {
    FAR: gelombang * 2.2,
    MID: gelombang * 5.0,
    NEAR: gelombang * 7.6,
    FOREGROUND: gelombang * 11.2
  };
  const ctx = { w, h, lantaiY, cfg, varian, waktu, kurangiGerak };

  // Pattern permukaan (dinding/lantai)
  const patDinding = buatPatternPermukaanSvg(
    cfg.polaWallpaper,
    cfg.warnaDinding,
    cfg.warnaAksen,
    `${spec.id}-d`
  );
  const patLantai = buatPatternPermukaanSvg(
    cfg.polaWallpaper,
    cfg.warnaLantai,
    cfg.warnaAksen,
    `${spec.id}-l`
  );
  const idLangit = `grad-langit-${spec.id}`;

  const latarDasarFar = `
    <defs>
      <linearGradient id="${idLangit}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${varian.langitAtas || '#7DD3FC'}"/>
        <stop offset="100%" stop-color="${varian.langitBawah || '#FEF3C7'}"/>
      </linearGradient>
      ${patDinding.defsSvg}
      ${patLantai.defsSvg}
    </defs>
    ${
      spec.tipeRuang === 'luar'
        ? `<rect x="0" y="0" width="${w}" height="${lantaiY}" fill="url(#${idLangit})" style="transition:fill 1s ease;"/>`
        : spec.tipeRuang === 'semi-luar'
          ? `<rect x="0" y="0" width="${w}" height="${Math.round(lantaiY * 0.36)}" fill="url(#${idLangit})"/>
             <rect x="0" y="${Math.round(lantaiY * 0.24)}" width="${w}" height="${Math.round(lantaiY * 0.76)}" fill="url(#${patDinding.patternId})" stroke="${OUTLINE_PROSEDURAL}" stroke-width="2.4" style="transition:fill 1s ease;"/>`
          : `<rect x="0" y="0" width="${w}" height="${lantaiY}" fill="url(#${patDinding.patternId})" style="transition:fill 1s ease;"/>
             <rect x="0" y="${lantaiY - 12}" width="${w}" height="12" fill="${cfg.warnaSekunder}" stroke="${OUTLINE_PROSEDURAL}" stroke-width="2.6"/>`
    }
  `;

  const lantaiDasarNear = `
    <rect x="0" y="${lantaiY}" width="${w}" height="${h - lantaiY}" fill="url(#${patLantai.patternId})" stroke="${OUTLINE_PROSEDURAL}" stroke-width="3.2" style="transition:fill 1s ease;"/>
    <line x1="0" y1="${lantaiY + 28}" x2="${w}" y2="${lantaiY + 28}" stroke="rgba(42,36,32,0.16)" stroke-width="1.8"/>
    <line x1="0" y1="${lantaiY + 64}" x2="${w}" y2="${lantaiY + 64}" stroke="rgba(42,36,32,0.16)" stroke-width="1.8"/>
  `;

  const semuaProp = gabungDaftarProperti(spec.properti, cfg);
  const renderUrutan = (lapisanTarget) =>
    semuaProp
      .filter((meta) => lapisanTarget.includes(meta.lapisan))
      .map((meta) => renderPropertiProseduralSvg(meta, cfg.properti[meta.id], ctx, petaParallax[meta.lapisan] || 0))
      .join('');

  const gelapOp = Number(varian.gelap || 0);
  const vignetteFg = `
    <g pointer-events="none">
      ${gelapOp > 0 ? `<rect x="0" y="0" width="${w}" height="${h}" fill="#0F172A" opacity="${gelapOp.toFixed(2)}" style="transition:opacity 1s ease;"/>` : ''}
      ${varian.hujan ? renderEfekHujanSvg(w, h, waktu, kurangiGerak) : ''}
      <rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="#18120E" stroke-width="24" opacity="${varian.lampuNyala ? '0.26' : '0.1'}"/>
    </g>
  `;

  const slotMap = ambilPetaSlotPresetBaru(spec.id, cfg);

  let hasilSvg = '';
  if (bagianFilter === 'latar') {
    hasilSvg = `
      <g data-lapisan="FAR">${latarDasarFar}${renderUrutan(['FAR'])}</g>
      <g data-lapisan="MID">${renderUrutan(['MID'])}</g>
      <g data-lapisan="NEAR">${lantaiDasarNear}${renderUrutan(['NEAR'])}</g>
    `;
  } else if (bagianFilter === 'depan') {
    hasilSvg = `
      <g data-lapisan="FOREGROUND">${renderUrutan(['FOREGROUND'])}${vignetteFg}</g>
      ${cfg.tampilkanGarisLantai || opsi.tampilkanGarisLantai ? renderGarisLantaiSlotSvg(w, h, lantaiY, slotMap) : ''}
      ${cfg.tampilkanZonaAman || opsi.tampilkanZonaAman ? renderZonaAmanSvg(w, h) : ''}
    `;
  } else {
    hasilSvg = `
      <g data-lapisan="FAR">${latarDasarFar}${renderUrutan(['FAR'])}</g>
      <g data-lapisan="MID">${renderUrutan(['MID'])}</g>
      <g data-lapisan="NEAR">${lantaiDasarNear}${renderUrutan(['NEAR'])}</g>
      <g data-lapisan="FOREGROUND">${renderUrutan(['FOREGROUND'])}${vignetteFg}</g>
      ${cfg.tampilkanGarisLantai || opsi.tampilkanGarisLantai ? renderGarisLantaiSlotSvg(w, h, lantaiY, slotMap) : ''}
      ${cfg.tampilkanZonaAman || opsi.tampilkanZonaAman ? renderZonaAmanSvg(w, h) : ''}
    `;
  }

  if (wTarget === w && hTarget === h) {
    return `<g data-latar-kamar="true" data-latar-preset="${spec.id}" stroke-linecap="round">${hasilSvg}</g>`;
  }
  const scaleCover = Math.max(wTarget / w, hTarget / h);
  const offX = (wTarget - w * scaleCover) / 2;
  const offY = (hTarget - h * scaleCover) / 2;
  return `<g data-latar-kamar="true" data-latar-preset="${spec.id}" stroke-linecap="round" transform="translate(${offX.toFixed(1)}, ${offY.toFixed(1)}) scale(${scaleCover.toFixed(4)})">${hasilSvg}</g>`;
}
