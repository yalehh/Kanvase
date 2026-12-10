// Mesin Properti Prosedural SVG, Generator Pola Permukaan (<pattern>), Slot Tokoh Dinamis, & Acak Dekorasi Cerdas
export const OUTLINE_PROSEDURAL = '#2A2420';

const URUTAN_LAPISAN = { FAR: 0, MID: 1, NEAR: 2, FOREGROUND: 3 };
const CACHE_STATIS = new Map();
const MAKS_CACHE_STATIS = 450;

export function escSvgTeks(t) {
  return String(t || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function gabungDaftarProperti(daftarDasar = [], cfg = {}) {
  const dasar = Array.isArray(daftarDasar) ? daftarDasar : [];
  const kustom = Array.isArray(cfg?.propertiKustom) ? cfg.propertiKustom : [];
  const petaProp = cfg?.properti && typeof cfg.properti === 'object' ? cfg.properti : {};

  const gabungan = [...dasar, ...kustom].map((item, idx) => {
    const pState = petaProp[item.id] || {};
    const lapisan = URUTAN_LAPISAN[pState.lapisan] !== undefined
      ? pState.lapisan
      : item.lapisan || 'MID';
    return {
      ...item,
      lapisanAsli: item.lapisan || 'MID',
      lapisan,
      urutan: Number.isFinite(Number(pState.urutan)) ? Number(pState.urutan) : idx * 10
    };
  });

  gabungan.sort((a, b) => {
    const la = URUTAN_LAPISAN[a.lapisan] ?? 1;
    const lb = URUTAN_LAPISAN[b.lapisan] ?? 1;
    if (la !== lb) return la - lb;
    return a.urutan - b.urutan;
  });

  return gabungan;
}

export function hitungJumlahPropertiAktif(daftarDasar = [], cfg = {}) {
  const daftar = gabungDaftarProperti(daftarDasar, cfg);
  const peta = cfg?.properti || {};
  return daftar.filter((p) => peta[p.id]?.tampil !== false).length;
}

export function buatSlotGabungan(slotDasarMap = {}, daftarDasar = [], cfg = {}) {
  const hasil = {};
  for (const [k, s] of Object.entries(slotDasarMap || {})) {
    hasil[k] = { ...s };
  }
  const daftar = gabungDaftarProperti(daftarDasar, cfg);
  const peta = cfg?.properti || {};

  for (const prop of daftar) {
    if (!prop.tempatTokoh) continue;
    const st = peta[prop.id];
    if (st && st.tampil === false) continue;
    const baseSlot = prop.tempatTokoh;
    const dxPct = Number(st?.dx || 0) / 3.6;
    const dyPct = Number(st?.dy || 0) / 6.4;
    const slotId = baseSlot.id || `prop_${prop.id}`;
    const namaKursi = prop.isKustom ? `${baseSlot.nama || prop.nama} (Salinan)` : baseSlot.nama || `Di ${prop.nama}`;
    hasil[prop.isKustom ? `prop_${prop.id}` : slotId] = {
      id: prop.isKustom ? `prop_${prop.id}` : slotId,
      nama: namaKursi,
      x: Number(Math.max(12, Math.min(88, Number(baseSlot.x ?? 50) + dxPct)).toFixed(1)),
      y: Number(Math.max(38, Math.min(82, Number(baseSlot.y ?? 66) + dyPct)).toFixed(1)),
      hadap: st?.flipH ? (baseSlot.hadap === 'kiri' ? 'kanan' : 'kiri') : baseSlot.hadap || 'kanan',
      dariProperti: prop.id
    };
  }
  return hasil;
}

// Acak dekorasi cerdas: jaga zona aman tokoh, jaga dinding vs lantai, dan hindari tumpuk furnitur besar
export function acakDekorasiCerdas(cfg, daftarDasar = [], varianMap = {}, polaPilihan = [], rng = Math.random, opsi = {}) {
  const pilih = (arr) => arr[Math.floor(rng() * arr.length)];
  const next = structuredClone(cfg || {});
  if (!next.properti) next.properti = {};

  const daftar = gabungDaftarProperti(daftarDasar, next);
  const lantaiY = Number(opsi.lantaiY || 499);
  const zonaAmanTokoh = { xMin: 124, xMax: 236, yMin: 270, yMax: 472 };
  const besarAktif = [];

  for (const item of daftar) {
    if (!next.properti[item.id]) {
      next.properti[item.id] = { tampil: true, dx: 0, dy: 0, skala: 1, rotasi: 0, flipH: false, animasiAktif: true };
    }
    const p = next.properti[item.id];
    if (item.terkunci || item.dapatDigeser === false) {
      p.tampil = true;
      continue;
    }

    // Properti besar dijaga agar tidak bertumpuk satu sama lain
    if (item.ukuran === 'besar') {
      const terlaluDekat = besarAktif.some((pos) => Math.hypot(pos.x - item.defaultX, pos.y - item.defaultY) < 46);
      p.tampil = !terlaluDekat && rng() > 0.12;
      p.dx = Math.round((rng() - 0.5) * 10);
      p.dy = Math.round((rng() - 0.5) * 6);
      p.rotasi = 0;
      if (p.tampil) besarAktif.push({ x: item.defaultX + p.dx, y: item.defaultY + p.dy });
      continue;
    }

    // Properti kecil & sedang bebas diacak, namun dijaga tetap di zona wajar (dinding vs lantai) dan tidak menutupi pusat tokoh
    p.tampil = rng() > 0.18;
    let calonDx = Math.round((rng() - 0.5) * 18);
    let calonDy = Math.round((rng() - 0.5) * 12);

    const cx = item.defaultX + calonDx;
    const cy = item.defaultY + calonDy;

    // Jaga agar hiasan dinding tidak turun ke lantai, dan properti lantai tidak naik ke langit-langit
    if (item.lapisan === 'FAR' && cy > lantaiY - 28) {
      calonDy = Math.min(calonDy, lantaiY - 32 - item.defaultY);
    } else if (item.lapisan === 'NEAR' && cy < lantaiY - 58) {
      calonDy = Math.max(calonDy, lantaiY - 52 - item.defaultY);
    }

    // Jika properti sedang berada di zona tokoh tengah dan bukan karpet/tikar, geser sedikit ke samping
    const diZonaTokoh =
      cx > zonaAmanTokoh.xMin &&
      cx < zonaAmanTokoh.xMax &&
      cy > zonaAmanTokoh.yMin &&
      cy < zonaAmanTokoh.yMax &&
      !['karpet', 'tikar', 'meja-kayu', 'meja-panjang', 'sofa'].includes(item.bentuk);
    if (diZonaTokoh) {
      calonDx += cx < 180 ? -24 : 24;
    }

    p.dx = Math.max(-44, Math.min(44, calonDx));
    p.dy = Math.max(-32, Math.min(32, calonDy));
    p.rotasi = item.ukuran === 'kecil' ? Math.round((rng() - 0.5) * 8) : 0;
    p.flipH = item.kategori === 'Alam & Hewan' || item.kategori === 'Barang Harian' ? rng() > 0.5 : p.flipH;
  }

  // Pilih pola permukaan acak bila tersedia
  if (Array.isArray(polaPilihan) && polaPilihan.length > 0) {
    next.polaWallpaper = pilih(polaPilihan).id;
  }

  // Variasikan palet warna harmonis berdasarkan varian waktu yang tersedia
  const vList = Object.values(varianMap || {});
  if (vList.length > 0) {
    const v = varianMap[next.varianWaktu] || vList[0];
    const daftarAksen = ['#F6C85F', '#2A9D8F', '#E4572E', '#F4A261', '#38BDF8', '#4ADE80'];
    next.warnaAksen = pilih(daftarAksen);
    if (v?.dinding && rng() > 0.35 && next.warnaDinding) {
      next.warnaDinding = v.dinding;
    }
  }

  return next;
}

// Generator SVG <pattern> prosedural untuk dinding/lantai/permukaan (40+ motif)
export function buatPatternPermukaanSvg(polaId = 'bintik', warnaDasar = '#F5E6CA', warnaAksen = '#F6C85F', suffix = 'pat') {
  const idClean = String(polaId || 'bintik').replace(/[^a-z0-9_-]/gi, '');
  const idDom = `pola-${idClean}-${String(suffix || '0').replace(/[^a-z0-9_-]/gi, '')}`;
  const strokeGelap = 'rgba(42,36,32,0.16)';
  const strokeTerang = 'rgba(255,255,255,0.22)';

  let body = `<circle cx="12" cy="12" r="2" fill="${strokeGelap}"/>`;
  let pw = 24;
  let ph = 24;

  if (idClean === 'garis' || idClean === 'wallpaper-garis') {
    pw = 22;
    ph = 22;
    body = `<line x1="6" y1="0" x2="6" y2="22" stroke="${strokeGelap}" stroke-width="2"/><line x1="17" y1="0" x2="17" y2="22" stroke="${strokeTerang}" stroke-width="1.5"/>`;
  } else if (idClean === 'kotak' || idClean === 'keramik-putih' || idClean === 'keramik-teras' || idClean === 'ubin-tegel' || idClean === 'ubin-teracotta') {
    pw = 28;
    ph = 28;
    body = `<rect x="0" y="0" width="28" height="28" fill="none" stroke="${strokeGelap}" stroke-width="1.6"/><circle cx="14" cy="14" r="1.4" fill="${warnaAksen}" opacity="0.35"/>`;
  } else if (idClean === 'bintang') {
    pw = 36;
    ph = 36;
    body = `<polygon points="18,6 20,12 26,12 21,16 23,22 18,18 13,22 15,16 10,12 16,12" fill="${warnaAksen}" opacity="0.35"/>`;
  } else if (idClean === 'terrazzo') {
    pw = 34;
    ph = 34;
    body = `<polygon points="5,8 11,6 9,13" fill="${warnaAksen}" opacity="0.45"/><polygon points="21,18 28,15 26,23" fill="#E4572E" opacity="0.35"/><circle cx="16" cy="28" r="2.2" fill="#1F7A8C" opacity="0.35"/>`;
  } else if (idClean.startsWith('kayu') || idClean === 'bambu') {
    pw = 40;
    ph = 20;
    body = `<line x1="0" y1="10" x2="40" y2="10" stroke="${strokeGelap}" stroke-width="1.5"/><path d="M4,5 Q16,2 28,6 M10,16 Q22,13 36,16" fill="none" stroke="${strokeGelap}" stroke-width="1.1"/><circle cx="32" cy="5" r="1.5" fill="${strokeGelap}"/>`;
  } else if (idClean === 'anyaman' || idClean === 'anyaman-bambu') {
    pw = 20;
    ph = 20;
    body = `<rect x="0" y="0" width="10" height="10" fill="${strokeGelap}" opacity="0.35"/><rect x="10" y="10" width="10" height="10" fill="${strokeGelap}" opacity="0.35"/><line x1="0" y1="10" x2="20" y2="10" stroke="${strokeTerang}" stroke-width="1"/>`;
  } else if (idClean.startsWith('bata')) {
    pw = 32;
    ph = 18;
    body = `<rect x="0" y="0" width="32" height="9" fill="none" stroke="${strokeGelap}" stroke-width="1.4"/><line x1="16" y1="0" x2="16" y2="9" stroke="${strokeGelap}" stroke-width="1.4"/><rect x="-16" y="9" width="32" height="9" fill="none" stroke="${strokeGelap}" stroke-width="1.4"/><rect x="16" y="9" width="32" height="9" fill="none" stroke="${strokeGelap}" stroke-width="1.4"/>`;
  } else if (idClean === 'ubin-catur') {
    pw = 28;
    ph = 28;
    body = `<rect x="0" y="0" width="14" height="14" fill="${strokeGelap}" opacity="0.45"/><rect x="14" y="14" width="14" height="14" fill="${strokeGelap}" opacity="0.45"/>`;
  } else if (idClean === 'ubin-geometris' || idClean === 'tegel-kuning' || idClean === 'tegel-kuno' || idClean === 'tegel-abu') {
    pw = 30;
    ph = 30;
    body = `<rect x="0" y="0" width="30" height="30" fill="none" stroke="${strokeGelap}" stroke-width="1.4"/><polygon points="15,3 27,15 15,27 3,15" fill="none" stroke="${warnaAksen}" stroke-width="1.4" opacity="0.45"/>`;
  } else if (idClean === 'keramik-bunga' || idClean === 'wallpaper-bunga') {
    pw = 32;
    ph = 32;
    body = `<circle cx="16" cy="16" r="3" fill="${warnaAksen}" opacity="0.5"/><circle cx="16" cy="10" r="2.6" fill="${strokeTerang}"/><circle cx="22" cy="16" r="2.6" fill="${strokeTerang}"/><circle cx="16" cy="22" r="2.6" fill="${strokeTerang}"/><circle cx="10" cy="16" r="2.6" fill="${strokeTerang}"/>`;
  } else if (idClean.startsWith('batik')) {
    pw = 32;
    ph = 32;
    body = idClean === 'batik-parang'
      ? `<path d="M-4,16 Q8,4 20,16 T36,16 M-4,32 Q8,20 20,32 T36,32" fill="none" stroke="${warnaAksen}" stroke-width="2.2" opacity="0.35"/>`
      : `<ellipse cx="16" cy="8" rx="6" ry="3.5" fill="none" stroke="${warnaAksen}" stroke-width="1.6" opacity="0.4"/><ellipse cx="16" cy="24" rx="6" ry="3.5" fill="none" stroke="${warnaAksen}" stroke-width="1.6" opacity="0.4"/><ellipse cx="8" cy="16" rx="3.5" ry="6" fill="none" stroke="${warnaAksen}" stroke-width="1.6" opacity="0.4"/><ellipse cx="24" cy="16" rx="3.5" ry="6" fill="none" stroke="${warnaAksen}" stroke-width="1.6" opacity="0.4"/>`;
  } else if (idClean === 'busa-akustik') {
    pw = 24;
    ph = 24;
    body = `<polygon points="0,0 12,12 24,0" fill="${strokeGelap}" opacity="0.5"/><polygon points="0,24 12,12 24,24" fill="${strokeTerang}" opacity="0.25"/>`;
  } else if (idClean === 'seng') {
    pw = 18;
    ph = 18;
    body = `<line x1="0" y1="0" x2="0" y2="18" stroke="${strokeGelap}" stroke-width="3"/><line x1="9" y1="0" x2="9" y2="18" stroke="${strokeTerang}" stroke-width="2"/>`;
  } else if (idClean === 'batu-alam') {
    pw = 38;
    ph = 26;
    body = `<rect x="2" y="2" width="16" height="10" rx="3" fill="none" stroke="${strokeGelap}" stroke-width="1.4"/><rect x="20" y="3" width="15" height="9" rx="3" fill="none" stroke="${strokeGelap}" stroke-width="1.4"/><rect x="8" y="14" width="20" height="10" rx="3" fill="none" stroke="${strokeGelap}" stroke-width="1.4"/>`;
  } else if (idClean === 'rumput-sintetis') {
    pw = 22;
    ph = 22;
    body = `<path d="M5,16 L7,10 L9,16 M14,12 L16,6 L18,12" fill="none" stroke="rgba(20,83,45,0.28)" stroke-width="1.6"/>`;
  } else if (idClean === 'kerikil' || idClean === 'aspal' || idClean === 'semen-minyak' || idClean === 'semen-kasar') {
    pw = 26;
    ph = 26;
    body = `<circle cx="6" cy="7" r="1.4" fill="${strokeGelap}"/><circle cx="19" cy="11" r="1.8" fill="${strokeTerang}"/><circle cx="12" cy="20" r="1.5" fill="${strokeGelap}"/>`;
  } else if (idClean === 'panel-hitam' || idClean === 'karpet-motif' || idClean === 'karpet-abu') {
    pw = 28;
    ph = 28;
    body = `<rect x="2" y="2" width="24" height="24" rx="2" fill="none" stroke="${strokeTerang}" stroke-width="1.2" opacity="0.4"/><path d="M8,14 L14,8 L20,14 L14,20 Z" fill="${warnaAksen}" opacity="0.22"/>`;
  }

  return {
    patternId: idDom,
    defsSvg: `<pattern id="${idDom}" width="${pw}" height="${ph}" patternUnits="userSpaceOnUse"><rect width="${pw}" height="${ph}" fill="${warnaDasar}"/>${body}</pattern>`
  };
}

// Generator SVG properti prosedural berdasarkan bentuk, warna, teks, dan waktu (detik)
function renderBentukProsedural(meta, pCfg, ctx) {
  const x = Number(meta.defaultX || 180);
  const y = Number(meta.defaultY || 320);
  const b = meta.bentuk || 'kotak-kemasan';
  const wU = pCfg?.warnaUtama || meta.warnaUtama || ctx.cfg?.warnaSekunder || '#8D5B4C';
  const wA = pCfg?.warnaAksen || meta.warnaAksen || ctx.cfg?.warnaAksen || '#F6C85F';
  const ink = OUTLINE_PROSEDURAL;
  const lampuNyala = Boolean(ctx.varian?.lampuNyala);
  const modeHemat = Boolean(ctx.cfg?.modeHemat || ctx.kurangiGerak);
  const animAktif = pCfg?.animasiAktif !== false && !modeHemat && Boolean(meta.animasi);
  const t = animAktif ? Number(ctx.waktu || 0) : 0;
  const teksVal = escSvgTeks(
    meta.teksKey && ctx.cfg?.teks?.[meta.teksKey] !== undefined
      ? Array.isArray(ctx.cfg.teks[meta.teksKey])
        ? ctx.cfg.teks[meta.teksKey][0]
        : ctx.cfg.teks[meta.teksKey]
      : meta.nama || ''
  );

  switch (b) {
    case 'spanduk': {
      const lebar = meta.ukuran === 'besar' ? 236 : 144;
      const hw = lebar / 2;
      const teks = (teksVal || 'SPANDUK').slice(0, 22);
      return `
        <rect x="${x - hw + 3}" y="${y - 13}" width="${lebar}" height="32" rx="5" fill="${ink}"/>
        <rect x="${x - hw}" y="${y - 16}" width="${lebar}" height="32" rx="5" fill="${wA}" stroke="${ink}" stroke-width="3"/>
        <rect x="${x - hw + 4}" y="${y - 12}" width="${lebar - 8}" height="24" rx="3" fill="#FFFDF7" stroke="${ink}" stroke-width="1.6"/>
        <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="${meta.ukuran === 'besar' ? 12 : 9.5}" font-weight="800" fill="${ink}">${teks}</text>
      `;
    }
    case 'papan-menu':
    case 'papan-tulis':
    case 'papan-pengumuman': {
      const lebar = meta.ukuran === 'sedang' ? 88 : 66;
      const tinggi = b === 'papan-tulis' ? 54 : 62;
      const baris = Array.isArray(ctx.cfg?.teks?.menuBaris) && meta.teksKey === 'menuJudul'
        ? ctx.cfg.teks.menuBaris
        : [];
      const judul = (teksVal || 'INFO').slice(0, 18);
      return `
        <rect x="${x - lebar / 2 + 3}" y="${y - tinggi / 2 + 3}" width="${lebar}" height="${tinggi}" rx="5" fill="${ink}"/>
        <rect x="${x - lebar / 2}" y="${y - tinggi / 2}" width="${lebar}" height="${tinggi}" rx="5" fill="#1E5B42" stroke="${wU}" stroke-width="4"/>
        <rect x="${x - lebar / 2}" y="${y - tinggi / 2}" width="${lebar}" height="${tinggi}" rx="5" fill="none" stroke="${ink}" stroke-width="2.6"/>
        <text x="${x}" y="${y - tinggi / 2 + 16}" text-anchor="middle" font-size="7.2" font-weight="800" fill="${wA}">${(teksVal || 'INFO').slice(0, 22)}</text>
        <line x1="${x - lebar / 2 + 8}" y1="${y - tinggi / 2 + 21}" x2="${x + lebar / 2 - 8}" y2="${y - tinggi / 2 + 21}" stroke="#FFFDF7" stroke-width="1.2" opacity="0.6"/>
        ${baris.slice(0, 3).map((br, i) => `<text x="${x - lebar / 2 + 8}" y="${y - tinggi / 2 + 32 + i * 9}" font-size="6.4" font-weight="700" fill="#FFFDF7">${escSvgTeks(br).slice(0, 22)}</text>`).join('')}
      `;
    }
    case 'poster':
    case 'lukisan':
    case 'peta':
    case 'kaligrafi': {
      const lebar = b === 'kaligrafi' ? 92 : meta.ukuran === 'sedang' ? 68 : 48;
      const tinggi = b === 'kaligrafi' ? 38 : meta.ukuran === 'sedang' ? 46 : 56;
      if (b === 'kaligrafi') {
        return `
          <rect x="${x - lebar / 2 + 3}" y="${y - tinggi / 2 + 3}" width="${lebar}" height="${tinggi}" rx="5" fill="${ink}"/>
          <rect x="${x - lebar / 2}" y="${y - tinggi / 2}" width="${lebar}" height="${tinggi}" rx="5" fill="#1E293B" stroke="${wA}" stroke-width="3.2"/>
          <rect x="${x - lebar / 2 + 4}" y="${y - tinggi / 2 + 4}" width="${lebar - 8}" height="${tinggi - 8}" rx="3" fill="none" stroke="${wA}" stroke-width="1.2" opacity="0.75"/>
          <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="8.2" font-weight="800" fill="#FDE047">${(teksVal || 'SELAMAT DATANG').slice(0, 22)}</text>
        `;
      }
      return `
        <rect x="${x - lebar / 2 + 3}" y="${y - tinggi / 2 + 3}" width="${lebar}" height="${tinggi}" rx="3" fill="${ink}"/>
        <rect x="${x - lebar / 2}" y="${y - tinggi / 2}" width="${lebar}" height="${tinggi}" rx="3" fill="#FFFDF7" stroke="${ink}" stroke-width="2.8"/>
        <rect x="${x - lebar / 2 + 5}" y="${y - tinggi / 2 + 5}" width="${lebar - 10}" height="${tinggi - 18}" rx="2" fill="${b === 'peta' ? '#BAE6FD' : wA}" stroke="${ink}" stroke-width="1.5"/>
        <path d="M${x - 10},${y - 4} Q${x},${y - 12} ${x + 12},${y - 2} Z" fill="${b === 'peta' ? '#52B788' : '#E4572E'}" stroke="${ink}" stroke-width="1.4"/>
        <text x="${x}" y="${y + tinggi / 2 - 5}" text-anchor="middle" font-size="5.6" font-weight="800" fill="${ink}">${(teksVal || 'KARYA').slice(0, 22)}</text>
      `;
    }
    case 'plakat-nomor':
    case 'bel': {
      const lebar = 54;
      const tinggi = b === 'bel' ? 22 : 26;
      return `
        <rect x="${x - lebar / 2 + 2}" y="${y - tinggi / 2 + 2}" width="${lebar}" height="${tinggi}" rx="4" fill="${ink}"/>
        <rect x="${x - lebar / 2}" y="${y - tinggi / 2}" width="${lebar}" height="${tinggi}" rx="4" fill="${b === 'bel' ? wA : '#FFFDF7'}" stroke="${ink}" stroke-width="2.4"/>
        ${b === 'bel' ? `<circle cx="${x - lebar / 2 + 9}" cy="${y}" r="3.5" fill="#E4572E" stroke="${ink}" stroke-width="1.4"/>` : ''}
        <text x="${b === 'bel' ? x + 4 : x}" y="${y + 3}" text-anchor="middle" font-size="6.4" font-weight="800" fill="${ink}">${(teksVal || (b === 'bel' ? 'BEL' : 'NO. 17')).slice(0, 20)}</text>
      `;
    }
    case 'kalender': {
      return `
        <rect x="${x - 17}" y="${y - 20}" width="36" height="44" rx="4" fill="${ink}"/>
        <rect x="${x - 19}" y="${y - 22}" width="36" height="44" rx="4" fill="#FFFDF7" stroke="${ink}" stroke-width="2.6"/>
        <rect x="${x - 19}" y="${y - 22}" width="36" height="12" rx="4" fill="#E4572E" stroke="${ink}" stroke-width="2.4"/>
        <text x="${x - 1}" y="${y + 8}" text-anchor="middle" font-size="13" font-weight="900" fill="${ink}">17</text>
        <text x="${x - 1}" y="${y + 18}" text-anchor="middle" font-size="4.4" font-weight="800" fill="#64748B">${(teksVal || 'HARI INI').slice(0, 22)}</text>
      `;
    }
    case 'jam-dinding': {
      const sd = animAktif ? (t * 36) % 360 : 45;
      const sm = animAktif ? (120 + t * 4) % 360 : 120;
      return `
        <circle cx="${x + 2}" cy="${y + 2}" r="16" fill="${ink}"/>
        <circle cx="${x}" cy="${y}" r="16" fill="#FFFDF7" stroke="${ink}" stroke-width="3"/>
        <line x1="${x}" y1="${y}" x2="${x}" y2="${y - 9}" transform="rotate(${sm.toFixed(1)} ${x} ${y})" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="${x}" y1="${y}" x2="${x}" y2="${y - 12}" transform="rotate(${sd.toFixed(1)} ${x} ${y})" stroke="#E4572E" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="${x}" cy="${y}" r="2" fill="${ink}"/>
      `;
    }
    case 'jam-bandul': {
      const ayun = animAktif ? Math.sin(t * 2.6) * 14 : 0;
      return `
        <rect x="${x - 16}" y="${y - 46}" width="34" height="92" rx="5" fill="${ink}"/>
        <rect x="${x - 18}" y="${y - 48}" width="34" height="92" rx="5" fill="${wU}" stroke="${ink}" stroke-width="3"/>
        <circle cx="${x - 1}" y="${y - 26}" r="11" fill="#FFFDF7" stroke="${ink}" stroke-width="2.4"/>
        <rect x="${x - 11}" y="${y - 8}" width="20" height="42" rx="2" fill="#2A2420"/>
        <g transform="rotate(${ayun.toFixed(1)} ${x - 1} ${y - 6})">
          <line x1="${x - 1}" y1="${y - 6}" x2="${x - 1}" y2="${y + 22}" stroke="${wA}" stroke-width="2"/>
          <circle cx="${x - 1}" cy="${y + 24}" r="5.5" fill="${wA}" stroke="${ink}" stroke-width="1.8"/>
        </g>
      `;
    }
    case 'kipas': {
      const putar = animAktif ? (t * 260) % 360 : 15;
      return `
        <circle cx="${x}" cy="${y}" r="18" fill="#E2E8F0" stroke="${ink}" stroke-width="2.8" opacity="0.9"/>
        <g transform="rotate(${putar.toFixed(1)} ${x} ${y})">
          <ellipse cx="${x}" cy="${y - 8}" rx="4" ry="8" fill="#38BDF8" stroke="${ink}" stroke-width="1.6"/>
          <ellipse cx="${x + 7}" cy="${y + 5}" rx="8" ry="4" transform="rotate(30 ${x + 7} ${y + 5})" fill="#38BDF8" stroke="${ink}" stroke-width="1.6"/>
          <ellipse cx="${x - 7}" cy="${y + 5}" rx="8" ry="4" transform="rotate(-30 ${x - 7} ${y + 5})" fill="#38BDF8" stroke="${ink}" stroke-width="1.6"/>
        </g>
        <circle cx="${x}" cy="${y}" r="4.5" fill="${wA}" stroke="${ink}" stroke-width="2"/>
      `;
    }
    case 'lampu-gantung': {
      const nyala = lampuNyala || pCfg?.animasiAktif;
      const goyang = animAktif ? Math.sin(t * 1.4) * 2.5 : 0;
      return `
        <g transform="rotate(${goyang.toFixed(1)} ${x} ${y - 26})">
          <line x1="${x}" y1="${y - 32}" x2="${x}" y2="${y - 4}" stroke="${ink}" stroke-width="2.4"/>
          ${nyala ? `<circle cx="${x}" cy="${y + 10}" r="26" fill="${wA}" opacity="0.32"/>` : ''}
          <path d="M${x - 18},${y + 6} Q${x},${y - 12} ${x + 18},${y + 6} Z" fill="${wA}" stroke="${ink}" stroke-width="2.6"/>
          <circle cx="${x}" cy="${y + 8}" r="5.5" fill="${nyala ? '#FEF08A' : '#CBD5E1'}" stroke="${ink}" stroke-width="2"/>
        </g>
      `;
    }
    case 'lampu-neon':
    case 'neon-on-air': {
      const kedip = animAktif ? 0.78 + 0.22 * Math.sin(t * 5.2) : 1;
      const lebar = b === 'neon-on-air' ? 86 : 120;
      const fillBg = b === 'neon-on-air' ? '#E4572E' : '#F8FAFC';
      return `
        <g opacity="${(lampuNyala ? kedip : 0.65).toFixed(2)}">
          ${lampuNyala ? `<rect x="${x - lebar / 2 - 4}" y="${y - 12}" width="${lebar + 8}" height="24" rx="8" fill="${wA}" opacity="0.32"/>` : ''}
          <rect x="${x - lebar / 2}" y="${y - 9}" width="${lebar}" height="18" rx="6" fill="${fillBg}" stroke="${ink}" stroke-width="2.6"/>
          ${b === 'neon-on-air' ? `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="9.5" font-weight="900" fill="#FFFDF7">${(teksVal || 'ON AIR').slice(0, 18)}</text>` : ''}
        </g>
      `;
    }
    case 'lampu-meja':
    case 'lampu-lentera':
    case 'lampu-taman':
    case 'ring-light': {
      const nyala = lampuNyala;
      if (b === 'ring-light') {
        return `
          ${nyala ? `<circle cx="${x}" cy="${y}" r="24" fill="#FFFDF7" opacity="0.3"/>` : ''}
          <line x1="${x}" y1="${y + 18}" x2="${x}" y2="${y + 52}" stroke="${ink}" stroke-width="3"/>
          <circle cx="${x}" cy="${y}" r="18" fill="none" stroke="${nyala ? '#FEF9C3' : '#CBD5E1'}" stroke-width="7"/>
          <circle cx="${x}" cy="${y}" r="21" fill="none" stroke="${ink}" stroke-width="2.4"/>
          <circle cx="${x}" cy="${y}" r="14" fill="none" stroke="${ink}" stroke-width="2"/>
        `;
      }
      return `
        ${nyala ? `<circle cx="${x}" cy="${y - 4}" r="20" fill="${wA}" opacity="0.35"/>` : ''}
        <line x1="${x}" y1="${y + 8}" x2="${x}" y2="${y + 24}" stroke="${ink}" stroke-width="3"/>
        <ellipse cx="${x}" cy="${y + 25}" rx="10" ry="3.5" fill="${wU}" stroke="${ink}" stroke-width="2.2"/>
        <polygon points="${x - 13},${y + 8} ${x + 13},${y + 8} ${x + 8},${y - 10} ${x - 8},${y - 10}" fill="${nyala ? '#FEF08A' : wA}" stroke="${ink}" stroke-width="2.6"/>
      `;
    }
    case 'lampu-string':
    case 'kabel-lampu': {
      const pts = [x - 150, x - 90, x - 30, x + 30, x + 90, x + 150];
      return `
        <path d="M${x - 165},${y - 6} Q${x - 80},${y + 14} ${x},${y - 2} Q${x + 80},${y + 14} ${x + 165},${y - 6}" fill="none" stroke="${ink}" stroke-width="2.2"/>
        ${b === 'lampu-string' ? pts.map((px, i) => {
          const kedip = animAktif ? ((Math.floor(t * 2) + i) % 2 === 0) : true;
          const by = y + (i % 2 === 0 ? 4 : 7);
          return `${lampuNyala && kedip ? `<circle cx="${px}" cy="${by}" r="8" fill="${wA}" opacity="0.38"/>` : ''}<circle cx="${px}" cy="${by}" r="4" fill="${lampuNyala && kedip ? '#FEF08A' : '#E2E8F0'}" stroke="${ink}" stroke-width="1.8"/>`;
        }).join('') : ''}
      `;
    }
    case 'lampu-minyak':
    case 'lampu-obor': {
      const apiScale = animAktif ? 0.9 + 0.2 * Math.sin(t * 7.5) : 1;
      return `
        <rect x="${x - 6}" y="${y + 6}" width="12" height="${b === 'lampu-obor' ? 32 : 16}" rx="3" fill="${wU}" stroke="${ink}" stroke-width="2.4"/>
        <g transform="translate(${x}, ${y + 2}) scale(1, ${apiScale.toFixed(2)})">
          <path d="M0,4 C-7,-4 -4,-14 0,-18 C4,-14 7,-4 0,4 Z" fill="#F97316" stroke="${ink}" stroke-width="1.8"/>
          <path d="M0,2 C-3,-3 -2,-9 0,-11 C2,-9 3,-3 0,2 Z" fill="#FDE047"/>
        </g>
      `;
    }
    case 'tirai': {
      const goyang = animAktif ? Math.sin(t * 1.6) * 3 : 0;
      return `
        <line x1="${x - 24}" y1="${y - 34}" x2="${x + 24}" y2="${y - 34}" stroke="${ink}" stroke-width="3.2"/>
        <path d="M${x - 20},${y - 34} L${x + 20},${y - 34} Q${x + 22 + goyang},${y + 4} ${x + 18 + goyang},${y + 38} L${x - 18 + goyang},${y + 38} Z" fill="${wU}" stroke="${ink}" stroke-width="2.6" opacity="0.9"/>
        <line x1="${x - 6}" y1="${y - 32}" x2="${x - 6 + goyang * 0.7}" y2="${y + 36}" stroke="${ink}" stroke-width="1.5" opacity="0.45"/>
        <line x1="${x + 6}" y1="${y - 32}" x2="${x + 6 + goyang * 0.7}" y2="${y + 36}" stroke="${ink}" stroke-width="1.5" opacity="0.45"/>
      `;
    }
    case 'jendela': {
      const jw = meta.ukuran === 'besar' ? 116 : 74;
      const jh = meta.ukuran === 'besar' ? 106 : 78;
      return `
        <rect x="${x - jw / 2 + 3}" y="${y - jh / 2 + 3}" width="${jw}" height="${jh}" rx="4" fill="${ink}"/>
        <rect x="${x - jw / 2}" y="${y - jh / 2}" width="${jw}" height="${jh}" rx="4" fill="${ctx.varian?.langitAtas || '#7DD3FC'}" stroke="${wU}" stroke-width="5"/>
        <rect x="${x - jw / 2}" y="${y - jh / 2}" width="${jw}" height="${jh}" rx="4" fill="none" stroke="${ink}" stroke-width="2.8"/>
        <line x1="${x}" y1="${y - jh / 2}" x2="${x}" y2="${y + jh / 2}" stroke="${ink}" stroke-width="2.4"/>
        <line x1="${x - jw / 2}" y1="${y}" x2="${x + jw / 2}" y2="${y}" stroke="${ink}" stroke-width="2.4"/>
      `;
    }
    case 'meja-panjang':
    case 'meja-kayu':
    case 'meja-pendek':
    case 'meja-bundar': {
      const mw = meta.ukuran === 'besar' ? 148 : b === 'meja-bundar' ? 58 : 96;
      const mh = b === 'meja-pendek' ? 24 : 44;
      return `
        <rect x="${x - mw / 2 + 6}" y="${y + 4}" width="8" height="${mh}" fill="${wU}" stroke="${ink}" stroke-width="2.4"/>
        <rect x="${x + mw / 2 - 14}" y="${y + 4}" width="8" height="${mh}" fill="${wU}" stroke="${ink}" stroke-width="2.4"/>
        <rect x="${x - mw / 2}" y="${y - 8}" width="${mw}" height="14" rx="4" fill="${wU}" stroke="${ink}" stroke-width="3"/>
        <line x1="${x - mw / 2 + 6}" y1="${y - 3}" x2="${x + mw / 2 - 6}" y2="${y - 3}" stroke="${wA}" stroke-width="1.6" opacity="0.65"/>
      `;
    }
    case 'etalase':
    case 'kulkas':
    case 'lemari':
    case 'lemari-laci': {
      const lw = meta.ukuran === 'besar' ? 66 : 48;
      const lh = b === 'etalase' ? 54 : 88;
      return `
        <rect x="${x - lw / 2 + 3}" y="${y - lh / 2 + 3}" width="${lw}" height="${lh}" rx="5" fill="${ink}"/>
        <rect x="${x - lw / 2}" y="${y - lh / 2}" width="${lw}" height="${lh}" rx="5" fill="${b === 'kulkas' ? '#E0F2FE' : b === 'etalase' ? '#FEF3C7' : wU}" stroke="${ink}" stroke-width="3"/>
        <line x1="${x - lw / 2}" y1="${y}" x2="${x + lw / 2}" y2="${y}" stroke="${ink}" stroke-width="2.2"/>
        ${b === 'etalase' ? `<circle cx="${x - 10}" cy="${y - 10}" r="5" fill="#F59E0B" stroke="${ink}" stroke-width="1.5"/><circle cx="${x + 8}" cy="${y - 10}" r="5" fill="#E4572E" stroke="${ink}" stroke-width="1.5"/>` : `<circle cx="${x + lw / 2 - 9}" cy="${y - 8}" r="2.5" fill="${wA}" stroke="${ink}" stroke-width="1.4"/>`}
      `;
    }
    case 'rak-barang':
    case 'rak-tinggi':
    case 'rak-buku':
    case 'rak-piring':
    case 'rak-sepatu': {
      const rw = meta.ukuran === 'besar' ? 68 : 54;
      const rh = b === 'rak-tinggi' ? 114 : b === 'rak-sepatu' ? 42 : 76;
      return `
        <rect x="${x - rw / 2 + 3}" y="${y - rh / 2 + 3}" width="${rw}" height="${rh}" rx="4" fill="${ink}"/>
        <rect x="${x - rw / 2}" y="${y - rh / 2}" width="${rw}" height="${rh}" rx="4" fill="${wU}" stroke="${ink}" stroke-width="2.8"/>
        <line x1="${x - rw / 2 + 3}" y1="${y - rh / 6}" x2="${x + rw / 2 - 3}" y2="${y - rh / 6}" stroke="${ink}" stroke-width="2.2"/>
        <line x1="${x - rw / 2 + 3}" y1="${y + rh / 6}" x2="${x + rw / 2 - 3}" y2="${y + rh / 6}" stroke="${ink}" stroke-width="2.2"/>
        <rect x="${x - rw / 2 + 8}" y="${y - rh / 2 + 6}" width="10" height="14" fill="#E4572E" stroke="${ink}" stroke-width="1.4"/>
        <rect x="${x - rw / 2 + 20}" y="${y - rh / 2 + 8}" width="10" height="12" fill="${wA}" stroke="${ink}" stroke-width="1.4"/>
        <rect x="${x - rw / 2 + 32}" y="${y - rh / 2 + 5}" width="10" height="15" fill="#2A9D8F" stroke="${ink}" stroke-width="1.4"/>
      `;
    }
    case 'bangku-panjang':
    case 'sofa': {
      const sw = meta.ukuran === 'besar' ? 124 : 84;
      return `
        <rect x="${x - sw / 2 + 3}" y="${y - 17}" width="${sw}" height="32" rx="8" fill="${ink}"/>
        <rect x="${x - sw / 2}" y="${y - 20}" width="${sw}" height="24" rx="7" fill="${wU}" stroke="${ink}" stroke-width="2.8"/>
        <rect x="${x - sw / 2 - 4}" y="${y - 4}" width="${sw + 8}" height="14" rx="5" fill="${wA}" stroke="${ink}" stroke-width="2.8"/>
        <line x1="${x - sw / 2 + 8}" y1="${y + 10}" x2="${x - sw / 2 + 8}" y2="${y + 22}" stroke="${ink}" stroke-width="3.2"/>
        <line x1="${x + sw / 2 - 8}" y1="${y + 10}" x2="${x + sw / 2 - 8}" y2="${y + 22}" stroke="${ink}" stroke-width="3.2"/>
      `;
    }
    case 'kursi-plastik':
    case 'kursi-kayu':
    case 'kursi-rotan':
    case 'kursi-besi':
    case 'kursi-gaming': {
      const warnaK = b === 'kursi-plastik' ? '#E4572E' : b === 'kursi-gaming' ? '#1E293B' : wU;
      return `
        <rect x="${x - 13}" y="${y - 26}" width="26" height="24" rx="5" fill="${warnaK}" stroke="${ink}" stroke-width="2.6"/>
        <rect x="${x - 16}" y="${y - 4}" width="32" height="10" rx="3" fill="${b === 'kursi-gaming' ? wA : warnaK}" stroke="${ink}" stroke-width="2.6"/>
        <line x1="${x - 12}" y1="${y + 6}" x2="${x - 14}" y2="${y + 22}" stroke="${ink}" stroke-width="2.8"/>
        <line x1="${x + 12}" y1="${y + 6}" x2="${x + 14}" y2="${y + 22}" stroke="${ink}" stroke-width="2.8"/>
      `;
    }
    case 'bean-bag':
    case 'bantal': {
      return `
        <ellipse cx="${x + 2}" cy="${y + 8}" rx="20" ry="9" fill="${ink}"/>
        <path d="M${x - 18},${y + 4} Q${x},${y - 16} ${x + 18},${y + 4} Q${x + 20},${y + 14} ${x},${y + 14} Q${x - 20},${y + 14} ${x - 18},${y + 4} Z" fill="${wA}" stroke="${ink}" stroke-width="2.6"/>
      `;
    }
    case 'tikar':
    case 'karpet': {
      const kw = meta.ukuran === 'besar' ? 186 : 112;
      const kh = meta.ukuran === 'besar' ? 48 : 30;
      return `
        <ellipse cx="${x + 2}" cy="${y + 2}" rx="${kw / 2}" ry="${kh / 2}" fill="${ink}"/>
        <ellipse cx="${x}" cy="${y}" rx="${kw / 2}" ry="${kh / 2}" fill="${wU}" stroke="${ink}" stroke-width="3"/>
        <ellipse cx="${x}" cy="${y}" rx="${kw / 2 - 14}" ry="${kh / 2 - 7}" fill="none" stroke="${wA}" stroke-width="2.2" stroke-dasharray="6 4"/>
      `;
    }
    case 'kompor':
    case 'tungku':
    case 'mesin-kopi': {
      const apiH = animAktif ? 1 + 0.15 * Math.sin(t * 8) : 1;
      return `
        <rect x="${x - 20}" y="${y - 8}" width="40" height="24" rx="4" fill="${b === 'tungku' ? '#9A3412' : '#E2E8F0'}" stroke="${ink}" stroke-width="2.6"/>
        <circle cx="${x - 9}" cy="${y - 9}" r="6" fill="#334155" stroke="${ink}" stroke-width="1.8"/>
        <circle cx="${x + 9}" cy="${y - 9}" r="6" fill="#334155" stroke="${ink}" stroke-width="1.8"/>
        ${b === 'tungku' ? `<ellipse cx="${x}" cy="${y + 4}" rx="10" ry="${(7 * apiH).toFixed(1)}" fill="#F97316" stroke="${ink}" stroke-width="1.6"/>` : ''}
      `;
    }
    case 'uap': {
      const naik = animAktif ? (t * 14) % 12 : 0;
      return `
        <path d="M${x - 6},${y + 6 - naik} Q${x - 10},${y - 4 - naik} ${x - 4},${y - 12 - naik}" fill="none" stroke="#FFFDF7" stroke-width="2.4" stroke-linecap="round" opacity="0.72"/>
        <path d="M${x + 4},${y + 8 - naik} Q${x + 8},${y - 2 - naik} ${x + 3},${y - 10 - naik}" fill="none" stroke="#FFFDF7" stroke-width="2" stroke-linecap="round" opacity="0.62"/>
      `;
    }
    case 'gelas-kopi':
    case 'teko':
    case 'termos':
    case 'tumbler':
    case 'dupa': {
      const uap = animAktif ? Math.sin(t * 3.2) * 2.5 : 0;
      return `
        <rect x="${x - 8}" y="${y - 8}" width="16" height="20" rx="3" fill="${b === 'termos' || b === 'tumbler' ? wA : '#FFFDF7'}" stroke="${ink}" stroke-width="2.4"/>
        ${b === 'teko' || b === 'gelas-kopi' ? `<path d="M${x + 8},${y - 3} Q${x + 14},${y} ${x + 8},${y + 6}" fill="none" stroke="${ink}" stroke-width="2.2"/>` : ''}
        ${meta.animasi === 'uap' ? `<path d="M${x - 2},${y - 12} Q${x + uap},${y - 20} ${x - 1},${y - 26}" fill="none" stroke="#FFFDF7" stroke-width="2" opacity="0.75"/>` : ''}
      `;
    }
    case 'toples':
    case 'vas':
    case 'galon':
    case 'tabung-oli':
    case 'ember': {
      const ew = b === 'galon' ? 24 : 18;
      const eh = b === 'galon' ? 32 : 24;
      const warnaFill = b === 'galon' ? '#38BDF8' : b === 'tabung-oli' ? '#EF4444' : wA;
      return `
        <rect x="${x - ew / 2}" y="${y - eh / 2}" width="${ew}" height="${eh}" rx="5" fill="${warnaFill}" stroke="${ink}" stroke-width="2.4"/>
        <rect x="${x - ew / 2 + 3}" y="${y - eh / 2 - 4}" width="${ew - 6}" height="6" rx="2" fill="#FFFDF7" stroke="${ink}" stroke-width="2"/>
      `;
    }
    case 'wajan':
    case 'panci':
    case 'piring':
    case 'nampan':
    case 'cobek':
    case 'tampah':
    case 'tudung-saji': {
      const r = b === 'tampah' || b === 'tudung-saji' ? 20 : 14;
      return `
        <ellipse cx="${x}" cy="${y + 2}" rx="${r}" ry="8" fill="${b === 'cobek' ? '#64748B' : wA}" stroke="${ink}" stroke-width="2.5"/>
        ${b === 'tudung-saji' ? `<path d="M${x - r},${y + 2} Q${x},${y - 20} ${x + r},${y + 2} Z" fill="${wU}" stroke="${ink}" stroke-width="2.5"/>` : ''}
      `;
    }
    case 'tumpeng': {
      return `
        <ellipse cx="${x}" cy="${y + 12}" rx="24" ry="8" fill="#52B788" stroke="${ink}" stroke-width="2.4"/>
        <polygon points="${x - 16},${y + 10} ${x},${y - 22} ${x + 16},${y + 10}" fill="#FACC15" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/>
      `;
    }
    case 'pot-tanaman':
    case 'pot-gantung':
    case 'kaktus':
    case 'anggrek':
    case 'tanaman-rambat':
    case 'daun-depan': {
      const goyang = animAktif ? Math.sin(t * 1.5) * 2.5 : 0;
      return `
        <g transform="rotate(${goyang.toFixed(1)} ${x} ${y + 12})">
          <polygon points="${x - 11},${y + 2} ${x + 11},${y + 2} ${x + 8},${y + 20} ${x - 8},${y + 20}" fill="#C2410C" stroke="${ink}" stroke-width="2.4"/>
          <ellipse cx="${x}" cy="${y - 6}" rx="12" ry="11" fill="#2A9D8F" stroke="${ink}" stroke-width="2.4"/>
          <ellipse cx="${x - 7}" cy="${y - 2}" rx="7" ry="8" fill="#52B788" stroke="${ink}" stroke-width="2.2"/>
          ${b === 'anggrek' ? `<circle cx="${x + 4}" cy="${y - 12}" r="4.5" fill="#F472B6" stroke="${ink}" stroke-width="1.6"/>` : ''}
        </g>
      `;
    }
    case 'pohon': {
      return `
        <rect x="${x - 8}" y="${y - 10}" width="16" height="58" rx="3" fill="#78350F" stroke="${ink}" stroke-width="2.8"/>
        <circle cx="${x}" cy="${y - 32}" r="30" fill="#2D8A56" stroke="${ink}" stroke-width="2.8"/>
        <circle cx="${x - 18}" cy="${y - 20}" r="20" fill="#52B788" stroke="${ink}" stroke-width="2.6"/>
        <circle cx="${x + 18}" cy="${y - 20}" r="20" fill="#52B788" stroke="${ink}" stroke-width="2.6"/>
      `;
    }
    case 'sepeda':
    case 'motor': {
      const rRoda = b === 'motor' ? 14 : 13;
      const warnaB = b === 'motor' ? '#E4572E' : '#1F7A8C';
      return `
        <circle cx="${x - 20}" cy="${y + 14}" r="${rRoda}" fill="none" stroke="${ink}" stroke-width="4.2"/>
        <circle cx="${x + 20}" cy="${y + 14}" r="${rRoda}" fill="none" stroke="${ink}" stroke-width="4.2"/>
        <path d="M${x - 20},${y + 14} L${x - 4},${y - 6} L${x + 14},${y - 6} L${x + 20},${y + 14}" fill="none" stroke="${warnaB}" stroke-width="4.5" stroke-linejoin="round"/>
        <rect x="${x - 10}" y="${y - 12}" width="18" height="7" rx="3" fill="${ink}"/>
      `;
    }
    case 'kucing':
    case 'kodok':
    case 'burung': {
      const bob = animAktif ? Math.sin(t * 2.4) * 2.5 : 0;
      if (b === 'burung') {
        return `
          <g transform="translate(${x}, ${(y + bob).toFixed(1)})">
            <ellipse cx="0" cy="0" rx="10" ry="6" fill="${wA}" stroke="${ink}" stroke-width="2.2"/>
            <path d="M-8,-2 Q0,-12 8,-2" fill="none" stroke="${ink}" stroke-width="2"/>
          </g>
        `;
      }
      if (b === 'kodok') {
        return `
          <ellipse cx="${x}" cy="${y + 2}" rx="12" ry="8" fill="#4ADE80" stroke="${ink}" stroke-width="2.4"/>
          <circle cx="${x - 5}" cy="${y - 5}" r="3.5" fill="#FFFDF7" stroke="${ink}" stroke-width="1.8"/>
          <circle cx="${x + 5}" cy="${y - 5}" r="3.5" fill="#FFFDF7" stroke="${ink}" stroke-width="1.8"/>
        `;
      }
      return `
        <ellipse cx="${x}" cy="${y + 4}" rx="15" ry="9" fill="#F4A261" stroke="${ink}" stroke-width="2.6"/>
        <circle cx="${x - 9}" cy="${y - 4}" r="8" fill="#F4A261" stroke="${ink}" stroke-width="2.6"/>
        <polygon points="${x - 15},${y - 9} ${x - 17},${y - 18} ${x - 8},${y - 12}" fill="#F4A261" stroke="${ink}" stroke-width="2.2"/>
        <polygon points="${x - 3},${y - 9} ${x - 1},${y - 18} ${x - 10},${y - 12}" fill="#F4A261" stroke="${ink}" stroke-width="2.2"/>
      `;
    }
    case 'tv':
    case 'monitor':
    case 'laptop':
    case 'layar-proyektor': {
      const tw = b === 'layar-proyektor' ? 88 : b === 'monitor' ? 68 : 48;
      const th = b === 'layar-proyektor' ? 56 : b === 'monitor' ? 42 : 34;
      return `
        <rect x="${x - tw / 2 + 2}" y="${y - th / 2 + 2}" width="${tw}" height="${th}" rx="4" fill="${ink}"/>
        <rect x="${x - tw / 2}" y="${y - th / 2}" width="${tw}" height="${th}" rx="4" fill="#1E293B" stroke="${ink}" stroke-width="2.8"/>
        <rect x="${x - tw / 2 + 4}" y="${y - th / 2 + 4}" width="${tw - 8}" height="${th - 8}" rx="2" fill="${b === 'layar-proyektor' ? '#FFFDF7' : '#38BDF8'}" stroke="${ink}" stroke-width="1.4"/>
      `;
    }
    case 'mikrofon':
    case 'boom-arm':
    case 'pop-filter':
    case 'headphone': {
      return `
        <line x1="${x}" y1="${y - 16}" x2="${x}" y2="${y + 18}" stroke="${ink}" stroke-width="3"/>
        <ellipse cx="${x}" cy="${y - 12}" rx="8" ry="12" fill="#334155" stroke="${ink}" stroke-width="2.6"/>
        <ellipse cx="${x}" cy="${y - 12}" rx="5" ry="7" fill="${wA}"/>
      `;
    }
    case 'gitar':
    case 'gitar-listrik': {
      return `
        <line x1="${x}" y1="${y - 34}" x2="${x}" y2="${y + 4}" stroke="${ink}" stroke-width="4.5"/>
        <ellipse cx="${x}" cy="${y + 12}" rx="14" ry="17" fill="${b === 'gitar-listrik' ? '#E4572E' : '#C2783B'}" stroke="${ink}" stroke-width="2.8"/>
        <circle cx="${x}" cy="${y + 10}" r="4.5" fill="#1E293B"/>
      `;
    }
    case 'gamelan':
    case 'gong':
    case 'kendang':
    case 'saron':
    case 'bonang': {
      if (b === 'gong') {
        return `
          <line x1="${x - 22}" y1="${y - 26}" x2="${x - 22}" y2="${y + 24}" stroke="${ink}" stroke-width="4"/>
          <line x1="${x + 22}" y1="${y - 26}" x2="${x + 22}" y2="${y + 24}" stroke="${ink}" stroke-width="4"/>
          <line x1="${x - 26}" y1="${y - 24}" x2="${x + 26}" y2="${y - 24}" stroke="#8D5B4C" stroke-width="6"/>
          <circle cx="${x}" cy="${y}" r="18" fill="${wA}" stroke="${ink}" stroke-width="2.8"/>
          <circle cx="${x}" cy="${y}" r="6" fill="#E4572E" stroke="${ink}" stroke-width="2"/>
        `;
      }
      return `
        <rect x="${x - 28}" y="${y - 8}" width="56" height="18" rx="4" fill="#7F1D1D" stroke="${ink}" stroke-width="2.8"/>
        <rect x="${x - 22}" y="${y - 12}" width="44" height="6" rx="2" fill="${wA}" stroke="${ink}" stroke-width="2"/>
      `;
    }
    case 'gunungan':
    case 'wayang': {
      return `
        <polygon points="${x - 20},${y + 22} ${x},${y - 32} ${x + 20},${y + 22}" fill="${wA}" stroke="${ink}" stroke-width="2.8" stroke-linejoin="round"/>
        <circle cx="${x}" cy="${y + 4}" r="7" fill="#E4572E" stroke="${ink}" stroke-width="2"/>
      `;
    }
    case 'atap-joglo':
    case 'genteng': {
      return `
        <polygon points="${x - 165},${y + 28} ${x - 75},${y - 16} ${x},${y - 32} ${x + 75},${y - 16} ${x + 165},${y + 28}" fill="#9A3412" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round"/>
      `;
    }
    case 'tiang-kayu': {
      return `
        <rect x="${x - 10}" y="${y - 120}" width="20" height="240" fill="${wU}" stroke="${ink}" stroke-width="3"/>
        <rect x="${x + 214}" y="${y - 120}" width="20" height="240" fill="${wU}" stroke="${ink}" stroke-width="3"/>
      `;
    }
    case 'payung-terbuka':
    case 'payung-tenda': {
      const pw = b === 'payung-tenda' ? 76 : 46;
      return `
        <line x1="${x}" y1="${y - 16}" x2="${x}" y2="${y + 46}" stroke="${ink}" stroke-width="3.2"/>
        <path d="M${x - pw},${y - 8} Q${x},${y - 42} ${x + pw},${y - 8} Z" fill="${wA}" stroke="${ink}" stroke-width="2.8"/>
      `;
    }
    case 'genangan': {
      return `
        <ellipse cx="${x}" cy="${y}" rx="34" ry="9" fill="#93C5FD" stroke="${ink}" stroke-width="2" opacity="0.72"/>
        <ellipse cx="${x - 6}" cy="${y - 1}" rx="14" ry="3.5" fill="none" stroke="#FFFDF7" stroke-width="1.4" opacity="0.8"/>
      `;
    }
    case 'tetesan': {
      const dy = animAktif ? (t * 60) % 24 : 0;
      return [0, 1, 2, 3].map((i) => `<line x1="${x - 20 + i * 14}" y1="${y + ((i * 7 + dy) % 26)}" x2="${x - 22 + i * 14}" y2="${y + 10 + ((i * 7 + dy) % 26)}" stroke="#93C5FD" stroke-width="2" stroke-linecap="round"/>`).join('');
    }
    case 'matahari':
    case 'bulan':
    case 'awan':
    case 'balon':
    case 'ufo': {
      const dxA = animAktif ? Math.sin(t * 0.7) * 8 : 0;
      if (b === 'awan') {
        return `<g transform="translate(${dxA.toFixed(1)}, 0)" opacity="0.88"><ellipse cx="${x}" cy="${y}" rx="28" ry="12" fill="#FFFDF7" stroke="${ink}" stroke-width="2.2"/><ellipse cx="${x - 14}" cy="${y + 3}" rx="16" ry="9" fill="#FFFDF7" stroke="${ink}" stroke-width="2.2"/></g>`;
      }
      if (b === 'balon' || b === 'ufo') {
        return `<g transform="translate(${dxA.toFixed(1)}, ${(dxA * 0.4).toFixed(1)})"><ellipse cx="${x}" cy="${y}" rx="18" ry="8" fill="${wA}" stroke="${ink}" stroke-width="2.4"/><circle cx="${x}" cy="${y - 6}" r="9" fill="#38BDF8" stroke="${ink}" stroke-width="2.2"/></g>`;
      }
      return `<circle cx="${x}" cy="${y}" r="18" fill="${b === 'bulan' ? '#FDE68A' : '#FFE169'}" stroke="${ink}" stroke-width="2.4"/>`;
    }
    case 'pagar-kayu':
    case 'pagar-besi': {
      const pw = meta.ukuran === 'besar' ? 300 : 108;
      return `
        <rect x="${x - pw / 2}" y="${y - 12}" width="${pw}" height="6" fill="${wU}" stroke="${ink}" stroke-width="2"/>
        <rect x="${x - pw / 2}" y="${y + 6}" width="${pw}" height="6" fill="${wU}" stroke="${ink}" stroke-width="2"/>
        <line x1="${x - pw / 2 + 10}" y1="${y - 18}" x2="${x - pw / 2 + 10}" y2="${y + 22}" stroke="${ink}" stroke-width="3"/>
        <line x1="${x}" y1="${y - 18}" x2="${x}" y2="${y + 22}" stroke="${ink}" stroke-width="3"/>
        <line x1="${x + pw / 2 - 10}" y1="${y - 18}" x2="${x + pw / 2 - 10}" y2="${y + 22}" stroke="${ink}" stroke-width="3"/>
      `;
    }
    case 'gedung-latar': {
      return `
        <g fill="${wU}" stroke="${ink}" stroke-width="2" opacity="0.85">
          <rect x="14" y="${y - 60}" width="44" height="120"/>
          <rect x="68" y="${y - 90}" width="52" height="150"/>
          <rect x="132" y="${y - 72}" width="48" height="132"/>
          <rect x="200" y="${y - 98}" width="58" height="158"/>
          <rect x="276" y="${y - 68}" width="64" height="128"/>
        </g>
      `;
    }
    default: {
      // Bentuk kompak yang rapi untuk barang harian (kardus, karung, keset, kalender, helm, ban, dll)
      const sz = meta.ukuran === 'besar' ? 34 : meta.ukuran === 'sedang' ? 24 : 16;
      return `
        <rect x="${x - sz + 2}" y="${y - sz * 0.7 + 2}" width="${sz * 2}" height="${sz * 1.4}" rx="4" fill="${ink}"/>
        <rect x="${x - sz}" y="${y - sz * 0.7}" width="${sz * 2}" height="${sz * 1.4}" rx="4" fill="${wA}" stroke="${ink}" stroke-width="2.5"/>
        <line x1="${x - sz + 4}" y1="${y}" x2="${x + sz - 4}" y2="${y}" stroke="${ink}" stroke-width="1.6" opacity="0.45"/>
        ${meta.teksKey && teksVal ? `<text x="${x}" y="${y + 3}" text-anchor="middle" font-size="6" font-weight="800" fill="${ink}">${teksVal.slice(0, 22)}</text>` : ''}
      `;
    }
  }
}

export function renderPropertiProseduralSvg(meta, pCfg, ctx, parallaxPx = 0) {
  if (pCfg && pCfg.tampil === false) return '';

  const dx = Number(pCfg?.dx || 0) + parallaxPx;
  const dy = Number(pCfg?.dy || 0);
  const skala = Number(pCfg?.skala ?? 1);
  const rotasi = Number(pCfg?.rotasi || 0);
  const flip = pCfg?.flipH ? -1 : 1;
  const cx = Number(meta.defaultX || 180);
  const cy = Number(meta.defaultY || 320);

  const isAnim = Boolean(meta.animasi) && pCfg?.animasiAktif !== false && !ctx.cfg?.modeHemat && !ctx.kurangiGerak;
  let inner = '';
  if (!isAnim) {
    const teksVal = meta.teksKey ? JSON.stringify(ctx.cfg?.teks?.[meta.teksKey] || '') : '';
    const kunciCache = `${meta.id}|${meta.bentuk}|${pCfg?.warnaUtama || ''}|${pCfg?.warnaAksen || ''}|${ctx.varian?.lampuNyala ? 1 : 0}|${teksVal}`;
    if (CACHE_STATIS.has(kunciCache)) {
      inner = CACHE_STATIS.get(kunciCache);
    } else {
      inner = renderBentukProsedural(meta, pCfg, ctx);
      if (CACHE_STATIS.size >= MAKS_CACHE_STATIS) {
        const firstKey = CACHE_STATIS.keys().next().value;
        CACHE_STATIS.delete(firstKey);
      }
      CACHE_STATIS.set(kunciCache, inner);
    }
  } else {
    inner = renderBentukProsedural(meta, pCfg, ctx);
  }

  const tf = `translate(${(cx + dx).toFixed(2)}, ${(cy + dy).toFixed(2)}) rotate(${rotasi.toFixed(1)}) scale(${(flip * skala).toFixed(3)}, ${skala.toFixed(3)}) translate(${(-cx).toFixed(2)}, ${(-cy).toFixed(2)})`;
  return `<g data-latar-prop="${meta.id}" data-preset-prop="${meta.id}" transform="${tf}">${inner}</g>`;
}
