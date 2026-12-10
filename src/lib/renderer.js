// Renderer SVG Beranimasi per Scene (dipakai di Pratinjau & Ekspor Frame-demi-Frame)
import { ambilGaya, buatDefsFilterGaya } from './gaya.js';
import { renderTokohSvg } from './tokoh/rig.js';
import {
  evaluasiBentukMulutLipSync,
  evaluasiTimelineTokoh,
  ambilKonfigAnimasiProyek,
  easeInOutCubic,
  easeInOutSine
} from './tokoh/animasi-aksi.js';
import { renderKamarBelajarSvg, SLOT_KARAKTER_KAMAR } from './latar/kamar-belajar/index.js';
import { renderKafeSantaiSvg, SLOT_KARAKTER_KAFE } from './latar/kafe-santai/index.js';
import { renderKotaMalamSvg, SLOT_KARAKTER_KOTA } from './latar/kota-malam/index.js';
import { renderTamanKotaSvg, SLOT_KARAKTER_TAMAN } from './latar/taman-kota/index.js';
import { renderRuangKelasSvg, SLOT_KARAKTER_KELAS } from './latar/ruang-kelas/index.js';
import { renderLuarAngkasaSvg, SLOT_KARAKTER_ANGKASA } from './latar/luar-angkasa/index.js';
import { bacaPengaturan, bersihkanTeksHtml } from './storage.js';
import { ambilPenyediaScene } from './scene-provider.js';
import { PRESET_LATAR, ambilPresetLatar } from './latar/preset-latar.js';
import { renderPresetBaruSvg, ambilSpecPresetBaru } from './latar/mesin-preset-baru.js';
import { evaluasiDialogAdegan, ambilPetaSlotUntukLatar } from './latar/preset-adegan.js';

export { PRESET_LATAR, ambilPresetLatar };

export const SLOT_KARAKTER_UMUM = {
  kiri: { id: 'kiri', nama: 'Slot Kiri', x: 26, y: 66.5, hadap: 'kanan' },
  tengah: { id: 'tengah', nama: 'Slot Tengah', x: 50, y: 66.5, hadap: 'kanan' },
  kanan: { id: 'kanan', nama: 'Slot Kanan', x: 74, y: 66.5, hadap: 'kiri' }
};

function bungkusTeksGelembung(teks, maksKarakter = 24) {
  const kata = String(teks || '').trim().split(/\s+/).filter(Boolean);
  const baris = [];
  let saat = '';
  for (const k of kata) {
    const calon = saat ? `${saat} ${k}` : k;
    if (calon.length <= maksKarakter || !saat) {
      saat = calon;
    } else {
      baris.push(saat);
      saat = k;
      if (baris.length >= 2) break;
    }
  }
  if (saat && baris.length < 3) baris.push(saat);
  return baris.slice(0, 3);
}

function renderGelembungDialogSvg({ daftarAktif, posisiByIdx, w, h, gaya, adaTeksLayar }) {
  if (!Array.isArray(daftarAktif) || daftarAktif.length === 0) return '';
  const garis = gaya?.palet?.garis || '#2A2420';
  const font = gaya?.font || 'Plus Jakarta Sans';
  const yDasar = adaTeksLayar ? Math.round(h * 0.24) : Math.round(h * 0.14);

  return daftarAktif
    .slice(0, 2)
    .map((aktif, urutanBubble) => {
      const pos = posisiByIdx.get(aktif.penempatanIdx) || { px: w * 0.5, py: h * 0.65 };
      const baris = bungkusTeksGelembung(aktif.teks, 24);
      if (baris.length === 0) return '';

      const boxW = Math.min(w * 0.84, Math.max(150, Math.max(...baris.map((b) => b.length)) * 7.6 + 34));
      const boxH = 24 + baris.length * 16 + 10;
      const targetX = Math.max(boxW * 0.5 + 14, Math.min(w - boxW * 0.5 - 14, pos.px));
      const boxX = Math.max(12, Math.min(w - boxW - 12, targetX - boxW * 0.5));
      const boxY = yDasar + urutanBubble * (boxH + 14);
      const ekorX = Math.max(boxX + 20, Math.min(boxX + boxW - 20, pos.px));
      const ekorTipX = Math.max(18, Math.min(w - 18, pos.px));
      const ekorTipY = Math.min(pos.py - 34, boxY + boxH + 18);

      return `
        <g data-bagian="gelembung-dialog" data-penempatan-idx="${aktif.penempatanIdx}">
          <rect x="${(boxX + 3).toFixed(1)}" y="${(boxY + 3).toFixed(1)}" width="${boxW.toFixed(1)}" height="${boxH}" rx="12" fill="${garis}" opacity="0.24"/>
          <polygon points="${(ekorX - 8).toFixed(1)},${(boxY + boxH - 2).toFixed(1)} ${(ekorX + 8).toFixed(1)},${(boxY + boxH - 2).toFixed(1)} ${ekorTipX.toFixed(1)},${ekorTipY.toFixed(1)}" fill="#FFFDF7" stroke="${garis}" stroke-width="2.4" stroke-linejoin="round"/>
          <rect x="${boxX.toFixed(1)}" y="${boxY.toFixed(1)}" width="${boxW.toFixed(1)}" height="${boxH}" rx="12" fill="#FFFDF7" stroke="${garis}" stroke-width="2.5"/>
          <line x1="${(ekorX - 6).toFixed(1)}" y1="${(boxY + boxH).toFixed(1)}" x2="${(ekorX + 6).toFixed(1)}" y2="${(boxY + boxH).toFixed(1)}" stroke="#FFFDF7" stroke-width="4"/>
          <rect x="${(boxX + 10).toFixed(1)}" y="${(boxY - 9).toFixed(1)}" width="${Math.min(132, Math.max(56, (aktif.nama || 'Tokoh').length * 7 + 16))}" height="18" rx="6" fill="#F6C85F" stroke="${garis}" stroke-width="2"/>
          <text x="${(boxX + 18).toFixed(1)}" y="${(boxY + 3).toFixed(1)}" font-family="${font}, sans-serif" font-weight="800" font-size="10" fill="${garis}">${bersihkanTeksHtml((aktif.nama || 'Tokoh').slice(0, 16))}</text>
          ${baris
            .map(
              (b, idx) =>
                `<text x="${(boxX + boxW / 2).toFixed(1)}" y="${(boxY + 24 + idx * 16).toFixed(1)}" text-anchor="middle" font-family="${font}, sans-serif" font-weight="700" font-size="12.5" fill="${garis}">${bersihkanTeksHtml(b)}</text>`
            )
            .join('')}
        </g>
      `;
    })
    .join('');
}

export function dimensiUntukRasio(rasio = '9:16') {
  if (rasio === '1:1') return { w: 540, h: 540 };
  if (rasio === '16:9') return { w: 640, h: 360 };
  return { w: 360, h: 640 };
}

function cekKurangiGerak(opsi) {
  if (typeof opsi?.kurangiGerak === 'boolean') return opsi.kurangiGerak;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return false;
}

function gambarLatarParallax(latar, gaya, w, h, waktu, scene = null, opsi = {}) {
  const preset = latar?.preset || 'rumah';
  const kurangi = cekKurangiGerak(opsi) || Boolean(latar?.modeHemat);
  if (preset === 'kamar-belajar-malam') {
    return renderKamarBelajarSvg(latar, {
      w,
      h,
      waktu,
      kurangiGerak: kurangi,
      lapisan: opsi.lapisanKamar || 'semua',
      tampilkanZonaAman: opsi.tampilkanZonaAman,
      tampilkanGarisLantai: opsi.tampilkanGarisLantai
    });
  }
  if (preset === 'kafe-santai') {
    return renderKafeSantaiSvg(latar, {
      w,
      h,
      waktu,
      kurangiGerak: kurangi,
      lapisan: opsi.lapisanKamar || 'semua',
      tampilkanZonaAman: opsi.tampilkanZonaAman,
      tampilkanGarisLantai: opsi.tampilkanGarisLantai
    });
  }
  if (preset === 'kota-malam') {
    return renderKotaMalamSvg(latar, {
      w,
      h,
      waktu,
      kurangiGerak: kurangi,
      lapisan: opsi.lapisanKamar || 'semua',
      tampilkanZonaAman: opsi.tampilkanZonaAman,
      tampilkanGarisLantai: opsi.tampilkanGarisLantai
    });
  }
  if (preset === 'taman-kota') {
    return renderTamanKotaSvg(latar, {
      w,
      h,
      waktu,
      kurangiGerak: kurangi,
      lapisan: opsi.lapisanKamar || 'semua',
      tampilkanZonaAman: opsi.tampilkanZonaAman,
      tampilkanGarisLantai: opsi.tampilkanGarisLantai
    });
  }
  if (preset === 'kelas' || preset === 'ruang-kelas') {
    return renderRuangKelasSvg(latar, {
      w,
      h,
      waktu,
      kurangiGerak: kurangi,
      lapisan: opsi.lapisanKamar || 'semua',
      tampilkanZonaAman: opsi.tampilkanZonaAman,
      tampilkanGarisLantai: opsi.tampilkanGarisLantai
    });
  }
  if (preset === 'luar-angkasa') {
    return renderLuarAngkasaSvg(latar, {
      w,
      h,
      waktu,
      kurangiGerak: kurangi,
      lapisan: opsi.lapisanKamar || 'semua',
      tampilkanZonaAman: opsi.tampilkanZonaAman,
      tampilkanGarisLantai: opsi.tampilkanGarisLantai
    });
  }
  if (ambilSpecPresetBaru(preset)) {
    return renderPresetBaruSvg(preset, latar, {
      w,
      h,
      waktu,
      kurangiGerak: kurangi,
      lapisan: opsi.lapisanKamar || 'semua',
      tampilkanZonaAman: opsi.tampilkanZonaAman,
      tampilkanGarisLantai: opsi.tampilkanGarisLantai,
      idSuffix: opsi.idSuffix
    });
  }

  const palet = gaya?.palet || {
    latar: '#FBF6EC',
    permukaan: '#FFFFFF',
    utama: '#E4572E',
    sekunder: '#1F7A8C',
    sorot: '#F6C85F',
    garis: '#2B2622'
  };
  const bg = latar?.warnaUtama || palet.latar;
  const aksen = latar?.warnaAksen || palet.sorot;
  const garis = palet.garis;
  const geserAwan = Math.sin(waktu * 0.4) * 14;
  const geserTengah = Math.cos(waktu * 0.3) * 6;

  if (preset === 'halaman-setelah-hujan') {
    const urut = Number(scene?.urutan || 1);
    const tampilPelangi = urut >= 3 ? 0.88 : urut === 2 ? 0.35 : 0.65;
    const tampilHujan = urut >= 2 && urut <= 4;
    const r = Math.min(w, h) * 0.48;
    const cxPelangi = urut === 4 ? w * 0.66 : w * 0.56;
    const cyPelangi = h * 0.34;
    const pitaPelangi = ['#F29E8E', '#F8C589', '#FCE38A', '#A8D8B9', '#99CBEB', '#C3B5E8'];
    const busurPelangi = pitaPelangi
      .map((warna, idx) => {
        const rad = r - idx * 6.5;
        return `<path d="M ${(cxPelangi - rad).toFixed(1)},${cyPelangi.toFixed(1)} A ${rad.toFixed(1)},${(rad * 0.85).toFixed(1)} 0 0,1 ${(cxPelangi + rad).toFixed(1)},${cyPelangi.toFixed(1)}" fill="none" stroke="${warna}" stroke-width="6.5" stroke-linecap="round" opacity="${tampilPelangi}"/>`;
      })
      .join('');

    const tetesHujan = tampilHujan
      ? [
          [0.72, 0.22], [0.8, 0.27], [0.68, 0.31], [0.86, 0.2], [0.76, 0.34]
        ]
          .map(([fx, fy], i) => {
            const dy = ((waktu * 32 + i * 11) % 24) - 8;
            return `<path d="M ${(w * fx).toFixed(1)},${(h * fy + dy).toFixed(1)} q 4,7 0,11 q -4,-4 0,-11 Z" fill="#99CBEB" stroke="${garis}" stroke-width="1.2" opacity="0.72"/>`;
          })
          .join('')
      : '';

    const biasCahaya =
      urut === 3
        ? `<polygon points="${(w * 0.2).toFixed(1)},${(h * 0.14).toFixed(1)} ${(w * 0.74).toFixed(1)},${(h * 0.25).toFixed(1)} ${(w * 0.78).toFixed(1)},${(h * 0.32).toFixed(1)}" fill="#FCE38A" opacity="0.32"/>`
        : '';

    const sunX = urut === 4 ? w * 0.16 : w * 0.18;
    const sunY = h * 0.13;

    return `
      <rect x="0" y="0" width="${w}" height="${h}" fill="#FBF6EC"/>
      <rect x="0" y="0" width="${w}" height="${h * 0.64}" fill="#F4EFE1" opacity="0.55"/>
      <circle cx="${sunX.toFixed(1)}" cy="${sunY.toFixed(1)}" r="26" fill="#FBE18D" stroke="${garis}" stroke-width="2.2"/>
      <g stroke="#E9B85B" stroke-width="2" stroke-linecap="round" opacity="0.75">
        <line x1="${(sunX + 34).toFixed(1)}" y1="${sunY.toFixed(1)}" x2="${(sunX + 46).toFixed(1)}" y2="${sunY.toFixed(1)}"/>
        <line x1="${(sunX + 24).toFixed(1)}" y1="${(sunY + 24).toFixed(1)}" x2="${(sunX + 34).toFixed(1)}" y2="${(sunY + 34).toFixed(1)}"/>
        <line x1="${sunX.toFixed(1)}" y1="${(sunY + 34).toFixed(1)}" x2="${sunX.toFixed(1)}" y2="${(sunY + 46).toFixed(1)}"/>
      </g>
      ${biasCahaya}
      <g>${busurPelangi}</g>
      <g transform="translate(${(geserAwan * 0.5).toFixed(1)}, 0)" opacity="0.9">
        <path d="M ${w * 0.56},${h * 0.14} Q ${w * 0.62},${h * 0.08} ${w * 0.71},${h * 0.12} Q ${w * 0.8},${h * 0.08} ${w * 0.86},${h * 0.15} Q ${w * 0.89},${h * 0.19} ${w * 0.82},${h * 0.2} L ${w * 0.58},${h * 0.2} Q ${w * 0.52},${h * 0.18} ${w * 0.56},${h * 0.14} Z" fill="#FFFDF7" stroke="${garis}" stroke-width="2"/>
      </g>
      ${tetesHujan}
      <!-- Halaman & rumah hangat -->
      <path d="M 0,${h * 0.63} Q ${w * 0.45},${h * 0.58} ${w},${h * 0.64} L ${w},${h} L 0,${h} Z" fill="#B5CFA1" stroke="${garis}" stroke-width="2.2"/>
      <g transform="translate(${(geserTengah * 0.3).toFixed(1)}, 0)">
        <!-- Rumah di sisi kiri halaman -->
        <rect x="${w * 0.04}" y="${h * 0.57}" width="${w * 0.34}" height="${h * 0.18}" rx="4" fill="#FFF8EE" stroke="${garis}" stroke-width="2.2"/>
        <polygon points="${w * 0.01},${h * 0.57} ${w * 0.21},${h * 0.47} ${w * 0.41},${h * 0.57}" fill="#E4967E" stroke="${garis}" stroke-width="2.2" stroke-linejoin="round"/>
        <rect x="${w * 0.11}" y="${h * 0.62}" width="${w * 0.09}" height="${h * 0.07}" rx="2" fill="#FCE59B" stroke="${garis}" stroke-width="1.8"/>
        <rect x="${w * 0.24}" y="${h * 0.63}" width="${w * 0.08}" height="${h * 0.12}" rx="2" fill="#C99E76" stroke="${garis}" stroke-width="1.8"/>
        <!-- Pagar kayu halaman -->
        <rect x="${w * 0.63}" y="${h * 0.66}" width="${w * 0.34}" height="${h * 0.032}" rx="2" fill="#DFBE9B" stroke="${garis}" stroke-width="1.8"/>
        <rect x="${w * 0.74}" y="${h * 0.62}" width="${w * 0.055}" height="${h * 0.1}" rx="3" fill="#DFBE9B" stroke="${garis}" stroke-width="1.8"/>
        <rect x="${w * 0.87}" y="${h * 0.62}" width="${w * 0.055}" height="${h * 0.1}" rx="3" fill="#DFBE9B" stroke="${garis}" stroke-width="1.8"/>
      </g>
      <!-- Rumput basah depan & genangan air hujan -->
      <path d="M 0,${h * 0.74} Q ${w * 0.5},${h * 0.71} ${w},${h * 0.75} L ${w},${h} L 0,${h} Z" fill="#C8DFB3" stroke="${garis}" stroke-width="2.2"/>
      <ellipse cx="${w * 0.24}" cy="${h * 0.88}" rx="${w * 0.17}" ry="14" fill="#B6DCF0" stroke="${garis}" stroke-width="2"/>
      <ellipse cx="${w * 0.24}" cy="${h * 0.88}" rx="${w * 0.09}" ry="6" fill="none" stroke="#FFFDF7" stroke-width="1.6" opacity="0.8"/>
      <ellipse cx="${w * 0.78}" cy="${h * 0.91}" rx="${w * 0.14}" ry="10" fill="#B6DCF0" stroke="${garis}" stroke-width="1.8"/>
    `;
  }

  const presetMeta = ambilPresetLatar(preset);
  const temaBentuk = presetMeta?.id === preset ? presetMeta.temaBentuk : 'studio';
  const bgAtas = latar?.warnaUtama || presetMeta?.warnaUtama || bg;
  const bgBawah = presetMeta?.warnaLangitBawah || palet.permukaan;
  const aksenTema = latar?.warnaAksen || presetMeta?.warnaAksen || aksen;
  const warnaBukit = presetMeta?.warnaBukit || palet.sekunder;
  const idGrad = `grad-bg-${opsi.idSuffix || 'scn'}-${preset.replace(/[^a-z0-9]/gi, '')}`;

  let lapisanTengah = '';
  let lapisanDepan = '';

  if (temaBentuk === 'kota' || preset === 'kota' || preset === 'kantor') {
    lapisanTengah = `
      <rect x="${w * 0.05}" y="${h * 0.34}" width="${w * 0.22}" height="${h * 0.48}" fill="${palet.permukaan}" stroke="${garis}" stroke-width="2.5"/>
      <rect x="${w * 0.31}" y="${h * 0.22}" width="${w * 0.26}" height="${h * 0.6}" fill="${aksenTema}" stroke="${garis}" stroke-width="2.5"/>
      <rect x="${w * 0.61}" y="${h * 0.3}" width="${w * 0.32}" height="${h * 0.52}" fill="${warnaBukit}" opacity="0.9" stroke="${garis}" stroke-width="2.5"/>
      <rect x="${w * 0.1}" y="${h * 0.42}" width="12" height="14" rx="2" fill="${aksenTema}" opacity="0.7"/>
      <rect x="${w * 0.37}" y="${h * 0.3}" width="14" height="16" rx="2" fill="#FFFDF7" opacity="0.75"/>
      <rect x="${w * 0.68}" y="${h * 0.38}" width="14" height="16" rx="2" fill="#FDE047" opacity="0.75"/>
    `;
    lapisanDepan = `
      <rect x="-10" y="${h * 0.76}" width="${w + 20}" height="${h * 0.26}" fill="${warnaBukit}" stroke="${garis}" stroke-width="3"/>
      <line x1="0" y1="${h * 0.84}" x2="${w}" y2="${h * 0.84}" stroke="#F6C85F" stroke-width="3" stroke-dasharray="18 14"/>
    `;
  } else if (temaBentuk === 'alam' || preset === 'sawah' || preset === 'desa' || preset === 'hutan' || preset === 'pantai') {
    lapisanTengah = `
      <circle cx="${w * 0.78}" cy="${h * 0.2}" r="28" fill="${aksenTema}" stroke="${garis}" stroke-width="2.4"/>
      <path d="M0,${h * 0.64} Q${w * 0.28},${h * 0.44} ${w * 0.62},${h * 0.61} T${w},${h * 0.56} L${w},${h} L0,${h} Z" fill="${warnaBukit}" opacity="0.72" stroke="${garis}" stroke-width="2.2"/>
      <path d="M0,${h * 0.72} Q${w * 0.5},${h * 0.59} ${w},${h * 0.72} L${w},${h} L0,${h} Z" fill="${aksenTema}" opacity="0.45" stroke="${garis}" stroke-width="2"/>
    `;
    lapisanDepan = `
      <path d="M-8,${h * 0.78} Q${w * 0.5},${h * 0.73} ${w + 8},${h * 0.78} L${w + 8},${h} L-8,${h} Z" fill="${warnaBukit}" stroke="${garis}" stroke-width="2.8"/>
    `;
  } else if (temaBentuk === 'budaya') {
    lapisanTengah = `
      <circle cx="${w * 0.2}" cy="${h * 0.2}" r="24" fill="${aksenTema}" stroke="${garis}" stroke-width="2.2"/>
      <path d="M${w * 0.18},${h * 0.76} L${w * 0.28},${h * 0.44} L${w * 0.5},${h * 0.34} L${w * 0.72},${h * 0.44} L${w * 0.82},${h * 0.76} Z" fill="${warnaBukit}" stroke="${garis}" stroke-width="2.8" stroke-linejoin="round"/>
      <rect x="${w * 0.39}" y="${h * 0.52}" width="${w * 0.22}" height="${h * 0.24}" rx="4" fill="${aksenTema}" stroke="${garis}" stroke-width="2.4"/>
    `;
    lapisanDepan = `
      <rect x="-10" y="${h * 0.76}" width="${w + 20}" height="${h * 0.26}" fill="${bgBawah}" stroke="${garis}" stroke-width="3"/>
    `;
  } else if (temaBentuk === 'fantasi') {
    lapisanTengah = `
      <circle cx="${w * 0.74}" cy="${h * 0.22}" r="30" fill="${aksenTema}" opacity="0.9" stroke="${garis}" stroke-width="2.2"/>
      <circle cx="${w * 0.22}" cy="${h * 0.14}" r="3.5" fill="#FDE047"/>
      <circle cx="${w * 0.45}" cy="${h * 0.1}" r="2.8" fill="#FFFFFF"/>
      <circle cx="${w * 0.58}" cy="${h * 0.28}" r="3" fill="#BAE6FD"/>
      <path d="M0,${h * 0.68} Q${w * 0.35},${h * 0.52} ${w * 0.7},${h * 0.64} T${w},${h * 0.6} L${w},${h} L0,${h} Z" fill="${warnaBukit}" opacity="0.88" stroke="${garis}" stroke-width="2.4"/>
    `;
    lapisanDepan = `
      <ellipse cx="${w * 0.5}" cy="${h * 0.88}" rx="${w * 0.65}" ry="${h * 0.16}" fill="${warnaBukit}" stroke="${garis}" stroke-width="2.8"/>
    `;
  } else if (temaBentuk === 'edukasi' || temaBentuk === 'interior') {
    lapisanTengah = `
      <rect x="${w * 0.08}" y="${h * 0.18}" width="${w * 0.84}" height="${h * 0.4}" rx="10" fill="${warnaBukit}" stroke="${garis}" stroke-width="3"/>
      <rect x="${w * 0.12}" y="${h * 0.22}" width="${w * 0.76}" height="${h * 0.32}" rx="6" fill="${bgBawah}" opacity="0.85" stroke="${garis}" stroke-width="1.8"/>
      <circle cx="${w * 0.82}" cy="${h * 0.28}" r="14" fill="${aksenTema}" stroke="${garis}" stroke-width="2"/>
    `;
    lapisanDepan = `
      <rect x="-10" y="${h * 0.76}" width="${w + 20}" height="${h * 0.26}" fill="${bgBawah}" stroke="${garis}" stroke-width="3"/>
    `;
  } else {
    lapisanTengah = `
      <rect x="${w * 0.1}" y="${h * 0.22}" width="${w * 0.8}" height="${h * 0.38}" rx="14" fill="${bgBawah}" stroke="${garis}" stroke-width="2.5" opacity="0.9"/>
      <circle cx="${w * 0.78}" cy="${h * 0.2}" r="26" fill="${aksenTema}" stroke="${garis}" stroke-width="2.5"/>
    `;
    lapisanDepan = `
      <rect x="-10" y="${h * 0.78}" width="${w + 20}" height="${h * 0.25}" fill="${palet.permukaan}" stroke="${garis}" stroke-width="3"/>
    `;
  }

  return `
    <defs>
      <linearGradient id="${idGrad}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${bgAtas}"/>
        <stop offset="100%" stop-color="${bgBawah}"/>
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="${w}" height="${h}" fill="url(#${idGrad})"/>
    <g transform="translate(${geserAwan.toFixed(1)}, 0)" opacity="0.55">
      <ellipse cx="${w * 0.24}" cy="${h * 0.14}" rx="32" ry="12" fill="${palet.permukaan}" stroke="${garis}" stroke-width="1.6"/>
      <ellipse cx="${w * 0.68}" cy="${h * 0.1}" rx="26" ry="11" fill="${palet.permukaan}" stroke="${garis}" stroke-width="1.6"/>
    </g>
    <g transform="translate(${geserTengah.toFixed(1)}, 0)">${lapisanTengah}</g>
    ${lapisanDepan}
  `;
}

function hitungTransformKamera(efek, progres, w, h, fokus = null) {
  const pHalus = easeInOutSine(Math.max(0, Math.min(1, progres)));
  let skala = 1;
  let tx = 0;
  let ty = 0;
  if (efek === 'zoomMasuk') skala = 1 + pHalus * 0.12;
  else if (efek === 'zoomKeluar') skala = 1.12 - pHalus * 0.12;
  else if (efek === 'geserKiri') tx = (0.5 - pHalus) * 28;
  else if (efek === 'geserKanan') tx = (pHalus - 0.5) * 28;
  else if (efek === 'goyang') ty = Math.sin(progres * Math.PI * 6) * 4;
  else if (efek === 'ikutiTokoh' && fokus) {
    const masuk = easeInOutCubic(Math.min(1, progres * 2.4));
    const dxTarget = Math.max(-w * 0.14, Math.min(w * 0.14, w * 0.5 - fokus.px));
    const dyTarget = Math.max(-h * 0.08, Math.min(h * 0.08, h * 0.56 - fokus.py));
    skala = 1 + masuk * 0.08;
    tx = dxTarget * 0.55 * masuk;
    ty = dyTarget * 0.45 * masuk;
  }

  const cx = w / 2;
  const cy = h / 2;
  return `translate(${(cx + tx).toFixed(2)}, ${(cy + ty).toFixed(2)}) scale(${skala.toFixed(3)}) translate(${-cx}, ${-cy})`;
}

export function buatSvgStringScene(scene, proyek, waktuDalamScene = 0, opsi = {}) {
  const rasio = proyek?.pengaturan?.rasio || '9:16';
  const { w, h } = dimensiUntukRasio(rasio);
  const gaya = proyek?.gaya || ambilGaya('kertas-hangat-tinta');
  const durasi = Math.max(1, Number(scene?.durasi || 5));
  const progres = Math.max(0, Math.min(1, waktuDalamScene / durasi));
  const modeRingan = opsi.modeRingan ?? bacaPengaturan('mode-ringan', false) === true;
  const idSuffix = opsi.idSuffix || 'kanvas';
  const kurangiGerak = cekKurangiGerak(opsi);
  const kehalusan = ambilKonfigAnimasiProyek(proyek, {
    ...opsi,
    modeHemat: opsi.modeRingan ? false : opsi.modeHemat
  });

  const filterDefs = buatDefsFilterGaya(gaya, modeRingan, idSuffix);

  const daftarTokohProyek = proyek?.tokoh || [];
  const penempatan = Array.isArray(scene?.penempatan) ? scene.penempatan : [];
  const presetAktif = scene?.latar?.preset || 'rumah';
  const isKamarBelajar = presetAktif === 'kamar-belajar-malam';
  const isLatarModular =
    Boolean(ambilSpecPresetBaru(presetAktif)) ||
    [
      'kamar-belajar-malam',
      'kafe-santai',
      'kota-malam',
      'taman-kota',
      'kelas',
      'ruang-kelas',
      'luar-angkasa'
    ].includes(presetAktif);
  const petaSlot = isLatarModular
    ? ambilPetaSlotUntukLatar(presetAktif, scene?.latar)
    : SLOT_KARAKTER_UMUM;

  // Evaluasi dialog bergantian (turn-taking) atau fallback ke scene.narasi
  const evalDialog = evaluasiDialogAdegan(scene, waktuDalamScene, daftarTokohProyek);
  const aktifDialogMap = new Map(evalDialog.daftarAktif.map((d) => [d.penempatanIdx, d]));
  const durNarasiGlobal = Number(scene?.audio?.durasiNarasi || durasi * 0.85);
  const posisiByIdx = new Map();

  // Urutkan Z-order berdasarkan urutanLapis (belakang ke depan)
  const penempatanTerurut = penempatan
    .map((p, origIdx) => ({
      p,
      origIdx,
      urutanLapis: Number(p?.urutanLapis ?? origIdx + 1)
    }))
    .sort((a, b) => (a.urutanLapis - b.urutanLapis) || (a.origIdx - b.origIdx));

  let fokusKamera = null;

  const tokohLayers = penempatanTerurut
    .map(({ p, origIdx, urutanLapis }) => {
      const tokoh = daftarTokohProyek.find((t) => t.id === p.tokohId) || daftarTokohProyek[origIdx];
      if (!tokoh) return '';
      const slotCfg = p.slotKarakter && petaSlot[p.slotKarakter];
      let px = ((slotCfg ? slotCfg.x : p.x ?? 45) / 100) * w;
      let py = ((slotCfg ? slotCfg.y : p.y ?? (isLatarModular ? 66.5 : 64)) / 100) * h;
      const skala = p.skala || (isLatarModular ? 1.8 : 1.4);

      const kecGlobal = Number(kehalusan?.kecepatanGlobal || 1);
      const evTl = evaluasiTimelineTokoh(
        p,
        waktuDalamScene,
        (tokoh.kecepatanGerak || 1) * kecGlobal,
        {
          blendDetik: kehalusan?.blendDetik ?? 0.3,
          durasiScene: durasi,
          autoFit: true
        }
      );
      let hadapAktif = slotCfg && !p.hadapManual ? slotCfg.hadap : p.hadap || 'kanan';

      // Interaksi otomatis: saat mengetik di Kamar Belajar, tokoh mendekat ke meja/laptop
      if (isKamarBelajar && evTl.aksi === 'mengetik' && !p.posisiManual) {
        px = w * 0.62;
        py = h * 0.64;
        hadapAktif = 'kanan';
      }

      // Animasi masuk 0.45 detik pertama dengan kurva halus
      let op = 1;
      if (waktuDalamScene < 0.45 && !opsi.tanpaMasuk && !kurangiGerak) {
        const f = easeInOutCubic(waktuDalamScene / 0.45);
        if (p.masuk === 'geser') px -= (1 - f) * 90;
        else if (p.masuk === 'jatuh') py -= (1 - f) * 110;
        else if (p.masuk === 'pudar') op = f;
        else if (p.masuk === 'loncat') py -= Math.sin((1 - f) * Math.PI) * 55;
      }

      posisiByIdx.set(origIdx, { px, py });

      // Lip-sync hanya untuk pembicara aktif pada detik ini
      const infoBicaraSlot = aktifDialogMap.get(origIdx) || null;
      const isPembicaraAktif = Boolean(infoBicaraSlot) && scene?.audio?.sumber !== 'senyap';
      if (isPembicaraAktif || !fokusKamera) {
        fokusKamera = { px, py };
      }

      const durBicaraSlot = infoBicaraSlot
        ? Math.max(0.5, Number(infoBicaraSlot.selesai - infoBicaraSlot.mulai) || durNarasiGlobal)
        : durNarasiGlobal;
      const waktuBicaraLokal = infoBicaraSlot
        ? Math.max(0, waktuDalamScene - Number(infoBicaraSlot.mulai || 0))
        : waktuDalamScene;
      const teksLipSync = infoBicaraSlot?.teks || scene?.narasi || '';
      const sedangBicara = isPembicaraAktif ? Math.max(0, Math.sin(waktuDalamScene * 16) * 0.5 + 0.5) : 0;
      const bentukMulut = isPembicaraAktif
        ? evaluasiBentukMulutLipSync(teksLipSync, waktuBicaraLokal, durBicaraSlot, true)
        : 'tutup';

      const helmAstronot =
        typeof p.helmAstronot === 'boolean'
          ? p.helmAstronot
          : presetAktif === 'luar-angkasa' && scene?.latar?.helmAstronot !== false;

      // Optimasi 3+ karakter: karakter yang tidak sedang bicara & dalam pose idle otomatis kurangi gerak
      const hematGerakKarakterDiam =
        penempatan.length >= 3 && !isPembicaraAktif && evTl.aksi === 'idle';

      const konten = renderTokohSvg(tokoh, {
        waktu: evTl.waktuLokal,
        pose: evTl.pose,
        aksi: evTl.aksi,
        ekspresi: evTl.ekspresi,
        kecepatan: evTl.kecepatan,
        propertiTangan: evTl.propertiTangan,
        bicara: sedangBicara,
        bentukMulut,
        hadap: hadapAktif,
        gaya,
        gayaGerak: p.gayaGerak || tokoh.gayaGerak || 'realistis',
        kehalusan,
        modeHemat: Boolean(kehalusan?.modeHemat),
        modeRingan,
        seedTokoh: origIdx + 1,
        kurvaEasing: evTl.kurvaEasing,
        progresKlip: evTl.progresKlip,
        aksiSebelumnya: evTl.aksiSebelumnya,
        poseSebelumnya: evTl.poseSebelumnya,
        waktuLokalSebelumnya: evTl.waktuLokalSebelumnya,
        blendFaktor: evTl.blendFaktor,
        ekspresiSebelumnya: evTl.ekspresiSebelumnya,
        teksNarasi: teksLipSync,
        waktuNarasi: waktuBicaraLokal,
        durasiNarasi: durBicaraSlot,
        amplitudoAudio: isPembicaraAktif ? opsi.amplitudoAudio ?? null : 0,
        kurangiGerak: kurangiGerak || hematGerakKarakterDiam,
        tebalTarget: isLatarModular ? 3.5 : 0,
        skalaPenempatan: skala,
        helmAstronot
      });

      return `<g data-penempatan-idx="${origIdx}" data-urutan-lapis="${urutanLapis}" opacity="${op.toFixed(2)}" transform="translate(${px.toFixed(1)}, ${py.toFixed(1)}) scale(${skala})">${konten}</g>`;
    })
    .join('');

  const camTf = hitungTransformKamera(scene?.efekKamera || 'diam', progres, w, h, fokusKamera);

  // Jika scene bersumber dari tool visual Tahap 7 (slideshow, komik, logo, karusel, potongan)
  let kontenInti = '';
  const sumber = scene?.sumberMedia;
  if (sumber?.jenis) {
    const penyedia = ambilPenyediaScene(sumber.jenis);
    if (penyedia) {
      let itemData = sumber.data || null;
      if (!itemData && sumber.ref && proyek?.media) {
        const petaKunci = {
          slideshow: 'slideshow',
          komik: 'komik',
          logo: 'logoAnim',
          karusel: 'karusel',
          potongan: 'potongan'
        };
        const daftar = proyek.media[petaKunci[sumber.jenis] || sumber.jenis] || [];
        itemData = daftar.find((x) => x.id === sumber.ref) || null;
      }
      if (itemData) {
        kontenInti = penyedia(itemData, { w, h, waktu: waktuDalamScene, durasi, progres, gaya, proyek });
      }
    }
  }

  // Teks layar (jika ada)
  const teksLayar = (scene?.teksLayar || '').trim();
  const teksLayarSvg = teksLayar
    ? `
    <g transform="translate(${w / 2}, ${Math.round(h * 0.13)})">
      <rect x="${-Math.min(w * 0.42, teksLayar.length * 7.5 + 24)}" y="-22" width="${Math.min(w * 0.84, teksLayar.length * 15 + 48)}" height="42" rx="10" fill="${gaya.palet.sorot}" stroke="${gaya.palet.garis}" stroke-width="2.5"/>
      <text x="0" y="5" text-anchor="middle" font-family="${gaya.font}, sans-serif" font-weight="800" font-size="18" fill="${gaya.palet.garis}">${bersihkanTeksHtml(teksLayar)}</text>
    </g>
  `
    : '';

  // Gelembung dialog di zona aman atas bila slot memakai teksDialog (atau diminta via opsi)
  const tampilkanGelembung =
    evalDialog.adaDialogSlot && scene?.tampilkanGelembung !== false && !kontenInti;
  const gelembungDialogSvg = tampilkanGelembung
    ? renderGelembungDialogSvg({
        daftarAktif: evalDialog.daftarAktif,
        posisiByIdx,
        w,
        h,
        gaya,
        adaTeksLayar: Boolean(teksLayar)
      })
    : '';

  // Watermark Brand Kit opsional
  const wmAktif = Boolean(proyek?.brand?.tampilkanWatermark && (proyek?.brand?.teksWatermark || proyek?.brand?.nama));
  const watermarkSvg = wmAktif
    ? `<g opacity="0.72" transform="translate(${w - 14}, ${h - 14})">
        <rect x="-118" y="-22" width="118" height="22" rx="6" fill="rgba(43,38,34,0.68)"/>
        <text x="-59" y="-7" text-anchor="middle" font-size="10" font-weight="700" fill="#FBF6EC">${bersihkanTeksHtml((proyek.brand.teksWatermark || proyek.brand.nama).slice(0, 18))}</text>
      </g>`
    : '';

  const filterAttr = !modeRingan && gaya.getaranGaris > 0 ? `filter="url(#gaya-getar-${idSuffix})"` : '';
  const grainOverlay =
    !modeRingan && gaya.teksturGrain > 0
      ? `<rect x="0" y="0" width="${w}" height="${h}" filter="url(#gaya-grain-${idSuffix})" opacity="0.35" pointer-events="none"/>`
      : '';

  const transisiCss = !modeRingan
    ? `<style>[data-latar-kamar] *, [data-bagian]{transition:fill 1s ease, opacity 0.25s ease;} @media (prefers-reduced-motion: reduce){[data-latar-kamar] *, [data-bagian]{transition:none !important;}}</style>`
    : '';

  const isiPanggung = kontenInti
    ? kontenInti
    : isLatarModular
      ? `<g transform="${camTf}" ${filterAttr}>
          ${gambarLatarParallax(scene?.latar, gaya, w, h, waktuDalamScene, scene, { ...opsi, kurangiGerak, lapisanKamar: 'latar' })}
          ${tokohLayers}
          ${gambarLatarParallax(scene?.latar, gaya, w, h, waktuDalamScene, scene, { ...opsi, kurangiGerak, lapisanKamar: 'depan' })}
        </g>`
      : `<g transform="${camTf}" ${filterAttr}>
          ${gambarLatarParallax(scene?.latar, gaya, w, h, waktuDalamScene, scene, { ...opsi, kurangiGerak })}
          ${tokohLayers}
        </g>`;

  const attrW = opsi.lebarPx ? Number(opsi.lebarPx) : '100%';
  const attrH = opsi.tinggiPx ? Number(opsi.tinggiPx) : '100%';

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${attrW}" height="${attrH}" role="img" aria-label="Pratinjau visual ${bersihkanTeksHtml(scene?.judul || 'adegan')}">
      <defs>${filterDefs}</defs>
      ${transisiCss}
      ${isiPanggung}
      ${gelembungDialogSvg}
      ${teksLayarSvg}
      ${watermarkSvg}
      ${grainOverlay}
    </svg>
  `;
}

export function evaluasiTransisiAntarScene(scenes = [], waktuTotal = 0, durasiTransisi = 0.5) {
  const daftar = Array.isArray(scenes) ? scenes : [];
  if (daftar.length === 0) {
    return { scene: null, indeks: 0, waktuDalamScene: 0, transisiAktif: null };
  }
  let kursor = 0;
  let scene = daftar[0];
  let indeks = 0;
  let lokal = 0;
  for (let i = 0; i < daftar.length; i++) {
    const dur = Math.max(1, Number(daftar[i].durasi || 5));
    if (waktuTotal < kursor + dur || i === daftar.length - 1) {
      scene = daftar[i];
      indeks = i;
      lokal = Math.max(0, waktuTotal - kursor);
      break;
    }
    kursor += dur;
  }

  const jenis = scene?.transisi || 'potong';
  const durTr = Math.max(0.2, Math.min(1.0, Number(durasiTransisi || 0.5)));
  if (indeks > 0 && jenis && jenis !== 'potong' && lokal < durTr) {
    const prev = daftar[indeks - 1];
    const durPrev = Math.max(1, Number(prev?.durasi || 5));
    return {
      scene,
      indeks,
      waktuDalamScene: lokal,
      transisiAktif: {
        jenis,
        progres: easeInOutCubic(Math.max(0, Math.min(1, lokal / durTr))),
        sceneSebelumnya: prev,
        waktuSebelumnya: Math.max(0, durPrev - 0.05)
      }
    };
  }
  return { scene, indeks, waktuDalamScene: lokal, transisiAktif: null };
}

export function buatSvgStringTransisiScene(proyek, scenes, waktuTotal = 0, opsi = {}) {
  const ev = evaluasiTransisiAntarScene(scenes, waktuTotal, opsi.durasiTransisi ?? 0.5);
  if (!ev.scene) return '';
  if (!ev.transisiAktif || cekKurangiGerak(opsi)) {
    return buatSvgStringScene(ev.scene, proyek, ev.waktuDalamScene, opsi);
  }

  const { jenis, progres, sceneSebelumnya, waktuSebelumnya } = ev.transisiAktif;
  const rasio = proyek?.pengaturan?.rasio || '9:16';
  const { w, h } = dimensiUntukRasio(rasio);
  const svgLama = buatSvgStringScene(sceneSebelumnya, proyek, waktuSebelumnya, {
    ...opsi,
    idSuffix: `${opsi.idSuffix || 'tr'}-lama`
  });
  const svgBaru = buatSvgStringScene(ev.scene, proyek, ev.waktuDalamScene, {
    ...opsi,
    idSuffix: `${opsi.idSuffix || 'tr'}-baru`
  });

  const attrW = opsi.lebarPx ? Number(opsi.lebarPx) : '100%';
  const attrH = opsi.tinggiPx ? Number(opsi.tinggiPx) : '100%';

  if (jenis === 'geser') {
    const xLama = (-progres * w).toFixed(2);
    const xBaru = ((1 - progres) * w).toFixed(2);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${attrW}" height="${attrH}" data-transisi="geser">
      <g transform="translate(${xLama}, 0)">${svgLama}</g>
      <g transform="translate(${xBaru}, 0)">${svgBaru}</g>
    </svg>`;
  }
  if (jenis === 'lipat') {
    const sLama = Math.max(0.02, 1 - progres * 2);
    const sBaru = Math.max(0.02, (progres - 0.5) * 2);
    const tampilBaru = progres >= 0.5;
    const cx = w / 2;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${attrW}" height="${attrH}" data-transisi="lipat">
      ${
        tampilBaru
          ? `<g transform="translate(${cx}, 0) scale(${sBaru.toFixed(3)}, 1) translate(${-cx}, 0)">${svgBaru}</g>`
          : `<g transform="translate(${cx}, 0) scale(${sLama.toFixed(3)}, 1) translate(${-cx}, 0)">${svgLama}</g>`
      }
    </svg>`;
  }

  // pudar / fade
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${attrW}" height="${attrH}" data-transisi="pudar">
    <g opacity="${(1 - progres).toFixed(3)}">${svgLama}</g>
    <g opacity="${progres.toFixed(3)}">${svgBaru}</g>
  </svg>`;
}

export function renderScene(scene, proyek, wadah, opsi = {}) {
  if (!wadah) return;
  const waktu = opsi.waktu || 0;
  const svgBaru =
    Array.isArray(opsi.scenes) && typeof opsi.waktuTotal === 'number'
      ? buatSvgStringTransisiScene(proyek, opsi.scenes, opsi.waktuTotal, opsi)
      : buatSvgStringScene(scene, proyek, waktu, opsi);

  if (opsi.transisiHalus && !cekKurangiGerak(opsi) && wadah.firstElementChild) {
    const lama = wadah.firstElementChild.cloneNode(true);
    const pembungkus = document.createElement('div');
    pembungkus.style.cssText = 'position:absolute; inset:0; width:100%; height:100%; pointer-events:none; opacity:1; transition:opacity 0.9s ease; z-index:2;';
    pembungkus.appendChild(lama);
    if (getComputedStyle(wadah).position === 'static') {
      wadah.style.position = 'relative';
    }
    wadah.innerHTML = svgBaru;
    wadah.appendChild(pembungkus);
    requestAnimationFrame(() => {
      pembungkus.style.opacity = '0';
    });
    setTimeout(() => {
      if (pembungkus.parentNode === wadah) pembungkus.remove();
    }, 950);
    return;
  }

  wadah.innerHTML = svgBaru;
}

// Konversi SVG scene menjadi Canvas 2D untuk ekspor frame video & PNG (skala vektor penuh di semua resolusi)
export async function gambarSceneKeCanvas(scene, proyek, waktuDalamScene, ctx, lebar, tinggi, opsi = {}) {
  const svgTeks = buatSvgStringScene(scene, proyek, waktuDalamScene, {
    modeRingan: true,
    modeHemat: false,
    idSuffix: opsi.idSuffix || 'ekspor',
    lebarPx: lebar,
    tinggiPx: tinggi
  });
  const blob = new Blob([svgTeks], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.width = lebar;
    img.height = tinggi;
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });
    ctx.clearRect(0, 0, lebar, tinggi);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, lebar, tinggi);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function gambarSceneDenganTransisiKeCanvas(proyek, scenes, waktuTotal, ctx, lebar, tinggi) {
  const ev = evaluasiTransisiAntarScene(scenes, waktuTotal, 0.5);
  if (!ev.scene) return;
  if (!ev.transisiAktif) {
    await gambarSceneKeCanvas(ev.scene, proyek, ev.waktuDalamScene, ctx, lebar, tinggi);
    return;
  }

  const { jenis, progres, sceneSebelumnya, waktuSebelumnya } = ev.transisiAktif;
  const cLama = document.createElement('canvas');
  cLama.width = lebar;
  cLama.height = tinggi;
  const cBaru = document.createElement('canvas');
  cBaru.width = lebar;
  cBaru.height = tinggi;

  await Promise.all([
    gambarSceneKeCanvas(sceneSebelumnya, proyek, waktuSebelumnya, cLama.getContext('2d'), lebar, tinggi, { idSuffix: 'ekspor-lama' }),
    gambarSceneKeCanvas(ev.scene, proyek, ev.waktuDalamScene, cBaru.getContext('2d'), lebar, tinggi, { idSuffix: 'ekspor-baru' })
  ]);

  ctx.save();
  ctx.clearRect(0, 0, lebar, tinggi);
  if (jenis === 'geser') {
    ctx.drawImage(cLama, -progres * lebar, 0, lebar, tinggi);
    ctx.drawImage(cBaru, (1 - progres) * lebar, 0, lebar, tinggi);
  } else if (jenis === 'lipat') {
    const tampilBaru = progres >= 0.5;
    const sx = tampilBaru ? Math.max(0.02, (progres - 0.5) * 2) : Math.max(0.02, 1 - progres * 2);
    ctx.translate(lebar / 2, 0);
    ctx.scale(sx, 1);
    ctx.drawImage(tampilBaru ? cBaru : cLama, -lebar / 2, 0, lebar, tinggi);
  } else {
    ctx.globalAlpha = 1 - progres;
    ctx.drawImage(cLama, 0, 0, lebar, tinggi);
    ctx.globalAlpha = progres;
    ctx.drawImage(cBaru, 0, 0, lebar, tinggi);
  }
  ctx.restore();
  cLama.width = 0;
  cLama.height = 0;
  cBaru.width = 0;
  cBaru.height = 0;
}
