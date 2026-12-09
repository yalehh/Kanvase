// Renderer SVG Beranimasi per Scene (dipakai di Pratinjau & Ekspor Frame-demi-Frame)
import { ambilGaya, buatDefsFilterGaya } from './gaya.js';
import { renderTokohSvg } from './tokoh/rig.js';
import { bacaPengaturan, bersihkanTeksHtml } from './storage.js';
import { ambilPenyediaScene } from './scene-provider.js';

export const PRESET_LATAR = [
  { id: 'rumah', nama: 'Ruang Rumah Hangat', warnaAwan: '#FFFFFF', warnaBukit: '#E9C46A' },
  { id: 'kota', nama: 'Kota & Gedung', warnaAwan: '#CBD5E1', warnaBukit: '#64748B' },
  { id: 'desa', nama: 'Desa Nusantara', warnaAwan: '#FEF3C7', warnaBukit: '#65A30D' },
  { id: 'sawah', nama: 'Sawah Terasering', warnaAwan: '#ECFDF5', warnaBukit: '#4D7C0F' },
  { id: 'pantai', nama: 'Pantai Tropis', warnaAwan: '#E0F2FE', warnaBukit: '#0284C7' },
  { id: 'hutan', nama: 'Hutan Sejuk', warnaAwan: '#DCFCE7', warnaBukit: '#15803D' },
  { id: 'kelas', nama: 'Ruang Kelas', warnaAwan: '#FEF9C3', warnaBukit: '#1E3A2F' },
  { id: 'dapur', nama: 'Dapur Masak', warnaAwan: '#FFEDD5', warnaBukit: '#D97706' },
  { id: 'kantor', nama: 'Ruang Kerja', warnaAwan: '#E2E8F0', warnaBukit: '#334155' },
  { id: 'luar-angkasa', nama: 'Luar Angkasa', warnaAwan: '#38BDF8', warnaBukit: '#1E1B4B' },
  { id: 'pasar', nama: 'Pasar Pagi Ramai', warnaAwan: '#FEF3C7', warnaBukit: '#E4572E' },
  { id: 'halaman-setelah-hujan', nama: 'Halaman Rumah Setelah Hujan', warnaAwan: '#FFFDF7', warnaBukit: '#A7C796' }
];

export function dimensiUntukRasio(rasio = '9:16') {
  if (rasio === '1:1') return { w: 540, h: 540 };
  if (rasio === '16:9') return { w: 640, h: 360 };
  return { w: 360, h: 640 };
}

function gambarLatarParallax(latar, gaya, w, h, waktu, scene = null) {
  const preset = latar?.preset || 'rumah';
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

  let lapisanTengah = '';
  let lapisanDepan = '';

  if (preset === 'kota' || preset === 'kantor') {
    lapisanTengah = `
      <rect x="${w * 0.08}" y="${h * 0.34}" width="${w * 0.22}" height="${h * 0.48}" fill="${palet.permukaan}" stroke="${garis}" stroke-width="2.5"/>
      <rect x="${w * 0.36}" y="${h * 0.24}" width="${w * 0.28}" height="${h * 0.58}" fill="${aksen}" stroke="${garis}" stroke-width="2.5"/>
      <rect x="${w * 0.68}" y="${h * 0.38}" width="${w * 0.24}" height="${h * 0.44}" fill="${palet.sekunder}" opacity="0.85" stroke="${garis}" stroke-width="2.5"/>
    `;
  } else if (preset === 'sawah' || preset === 'desa' || preset === 'hutan') {
    lapisanTengah = `
      <path d="M0,${h * 0.64} Q${w * 0.3},${h * 0.48} ${w * 0.65},${h * 0.62} T${w},${h * 0.58} L${w},${h} L0,${h} Z" fill="#65A30D" opacity="0.55" stroke="${garis}" stroke-width="2"/>
      <path d="M0,${h * 0.72} Q${w * 0.5},${h * 0.60} ${w},${h * 0.74} L${w},${h} L0,${h} Z" fill="#4D7C0F" opacity="0.7" stroke="${garis}" stroke-width="2"/>
    `;
  } else if (preset === 'pantai') {
    lapisanTengah = `
      <rect x="0" y="${h * 0.62}" width="${w}" height="${h * 0.2}" fill="#0EA5E9" opacity="0.7" stroke="${garis}" stroke-width="2"/>
      <circle cx="${w * 0.78}" cy="${h * 0.22}" r="34" fill="${aksen}" stroke="${garis}" stroke-width="2.5"/>
    `;
  } else if (preset === 'luar-angkasa') {
    lapisanTengah = `
      <rect x="0" y="0" width="${w}" height="${h}" fill="#0F172A"/>
      <circle cx="${w * 0.22}" cy="${h * 0.24}" r="26" fill="${palet.utama}" stroke="#F8FAFC" stroke-width="2"/>
      <circle cx="${w * 0.78}" cy="${h * 0.16}" r="4" fill="#FDE047"/>
      <circle cx="${w * 0.45}" cy="${h * 0.12}" r="3" fill="#FFFFFF"/>
      <circle cx="${w * 0.64}" cy="${h * 0.34}" r="3" fill="#38BDF8"/>
    `;
  } else if (preset === 'kelas') {
    lapisanTengah = `
      <rect x="${w * 0.1}" y="${h * 0.22}" width="${w * 0.8}" height="${h * 0.36}" rx="8" fill="#1E3A2F" stroke="${garis}" stroke-width="3"/>
    `;
  } else {
    lapisanTengah = `
      <rect x="${w * 0.12}" y="${h * 0.28}" width="${w * 0.76}" height="${h * 0.34}" rx="10" fill="${palet.permukaan}" stroke="${garis}" stroke-width="2.5" opacity="0.88"/>
      <circle cx="${w * 0.8}" cy="${h * 0.2}" r="28" fill="${aksen}" stroke="${garis}" stroke-width="2.5"/>
    `;
  }

  lapisanDepan = `
    <rect x="-10" y="${h * 0.78}" width="${w + 20}" height="${h * 0.25}" fill="${palet.permukaan}" stroke="${garis}" stroke-width="3"/>
  `;

  return `
    <rect x="0" y="0" width="${w}" height="${h}" fill="${bg}"/>
    <g transform="translate(${geserAwan.toFixed(1)}, 0)" opacity="0.65">
      <ellipse cx="${w * 0.24}" cy="${h * 0.15}" rx="34" ry="14" fill="${palet.permukaan}" stroke="${garis}" stroke-width="1.8"/>
      <ellipse cx="${w * 0.68}" cy="${h * 0.11}" rx="28" ry="12" fill="${palet.permukaan}" stroke="${garis}" stroke-width="1.8"/>
    </g>
    <g transform="translate(${geserTengah.toFixed(1)}, 0)">${lapisanTengah}</g>
    ${lapisanDepan}
  `;
}

function hitungTransformKamera(efek, progres, w, h) {
  let skala = 1;
  let tx = 0;
  let ty = 0;
  if (efek === 'zoomMasuk') skala = 1 + progres * 0.12;
  else if (efek === 'zoomKeluar') skala = 1.12 - progres * 0.12;
  else if (efek === 'geserKiri') tx = (0.5 - progres) * 28;
  else if (efek === 'geserKanan') tx = (progres - 0.5) * 28;
  else if (efek === 'goyang') ty = Math.sin(progres * Math.PI * 6) * 4;

  const cx = w / 2;
  const cy = h / 2;
  return `translate(${cx + tx}, ${cy + ty}) scale(${skala.toFixed(3)}) translate(${-cx}, ${-cy})`;
}

export function buatSvgStringScene(scene, proyek, waktuDalamScene = 0, opsi = {}) {
  const rasio = proyek?.pengaturan?.rasio || '9:16';
  const { w, h } = dimensiUntukRasio(rasio);
  const gaya = proyek?.gaya || ambilGaya('kertas-hangat-tinta');
  const durasi = Math.max(1, Number(scene?.durasi || 5));
  const progres = Math.max(0, Math.min(1, waktuDalamScene / durasi));
  const modeRingan = opsi.modeRingan ?? bacaPengaturan('mode-ringan', false) === true;
  const idSuffix = opsi.idSuffix || 'kanvas';

  const filterDefs = buatDefsFilterGaya(gaya, modeRingan, idSuffix);
  const camTf = hitungTransformKamera(scene?.efekKamera || 'diam', progres, w, h);

  // Sinkronisasi gerak mulut sederhana sepanjang durasi narasi
  const durNarasi = Number(scene?.audio?.durasiNarasi || durasi * 0.85);
  const sedangBicara =
    scene?.audio?.sumber !== 'senyap' && waktuDalamScene < durNarasi
      ? Math.max(0, Math.sin(waktuDalamScene * 16) * 0.5 + 0.5)
      : 0;

  const daftarTokohProyek = proyek?.tokoh || [];
  const penempatan = Array.isArray(scene?.penempatan) ? scene.penempatan : [];

  const tokohLayers = penempatan
    .map((p, idx) => {
      const tokoh = daftarTokohProyek.find((t) => t.id === p.tokohId) || daftarTokohProyek[idx];
      if (!tokoh) return '';
      let px = ((p.x ?? 50) / 100) * w;
      let py = ((p.y ?? 64) / 100) * h;
      const skala = p.skala || 1.3;

      // Animasi masuk 0.45 detik pertama
      let op = 1;
      if (waktuDalamScene < 0.45 && !opsi.tanpaMasuk) {
        const f = waktuDalamScene / 0.45;
        if (p.masuk === 'geser') px -= (1 - f) * 90;
        else if (p.masuk === 'jatuh') py -= (1 - f) * 110;
        else if (p.masuk === 'pudar') op = f;
        else if (p.masuk === 'loncat') py -= Math.sin((1 - f) * Math.PI) * 55;
      }

      const konten = renderTokohSvg(tokoh, {
        waktu: waktuDalamScene,
        pose: p.pose || 'berdiri',
        aksi: p.aksi || 'idle',
        ekspresi: p.ekspresi || tokoh.ekspresiDefault,
        bicara: idx === 0 ? sedangBicara : 0,
        hadap: p.hadap || 'kanan',
        gaya
      });

      return `<g data-penempatan-idx="${idx}" opacity="${op.toFixed(2)}" transform="translate(${px.toFixed(1)}, ${py.toFixed(1)}) scale(${skala})">${konten}</g>`;
    })
    .join('');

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
      <text x="0" y="5" text-anchor="middle" font-family="${gaya.font}, sans-serif" font-weight="800" font-size="18" fill="${gaya.palet.garis}">${teksLayar.replace(/[<>&]/g, '')}</text>
    </g>
  `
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

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" height="100%" role="img" aria-label="Pratinjau visual ${bersihkanTeksHtml(scene?.judul || 'adegan')}">
      <defs>${filterDefs}</defs>
      ${
        kontenInti
          ? kontenInti
          : `<g transform="${camTf}" ${filterAttr}>
              ${gambarLatarParallax(scene?.latar, gaya, w, h, waktuDalamScene, scene)}
              ${tokohLayers}
            </g>`
      }
      ${teksLayarSvg}
      ${watermarkSvg}
      ${grainOverlay}
    </svg>
  `;
}

export function renderScene(scene, proyek, wadah, opsi = {}) {
  if (!wadah) return;
  const waktu = opsi.waktu || 0;
  wadah.innerHTML = buatSvgStringScene(scene, proyek, waktu, opsi);
}

// Konversi SVG scene menjadi Canvas 2D untuk ekspor frame video & PNG
export async function gambarSceneKeCanvas(scene, proyek, waktuDalamScene, ctx, lebar, tinggi) {
  const svgTeks = buatSvgStringScene(scene, proyek, waktuDalamScene, {
    modeRingan: true,
    idSuffix: 'ekspor'
  });
  const blob = new Blob([svgTeks], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });
    ctx.clearRect(0, 0, lebar, tinggi);
    ctx.drawImage(img, 0, 0, lebar, tinggi);
  } finally {
    URL.revokeObjectURL(url);
  }
}
