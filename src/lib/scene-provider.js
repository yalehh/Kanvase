// Registri penyedia scene generik (Tahap 7) + renderer deterministik SVG untuk slideshow, komik, logo, karusel, dan potongan
import { bersihkanTeksHtml } from './storage.js';

const PENYEDIA_SCENE = new Map();

export function daftarPenyediaScene(jenis, fnRender) {
  if (jenis && typeof fnRender === 'function') {
    PENYEDIA_SCENE.set(jenis, fnRender);
  }
}

export function ambilPenyediaScene(jenis) {
  return PENYEDIA_SCENE.get(jenis) || null;
}

export function daftarJenisPenyediaScene() {
  return [...PENYEDIA_SCENE.keys()];
}

export function hitungTransformEfekGerak(efekId = 'gb-ken-masuk', p = 0, w = 360, h = 640, fokus = { x: 50, y: 50 }, param = null) {
  const t = Math.max(0, Math.min(1, p));
  const fx = (fokus?.x ?? 50) / 100;
  const fy = (fokus?.y ?? 50) / 100;
  let skala = 1.04;
  let tx = 0;
  let ty = 0;
  let rot = 0;
  let blur = 0;

  if (param && (param.skalaAwal != null || param.dx != null || param.dy != null)) {
    const s0 = param.skalaAwal ?? 1;
    const s1 = param.skalaAkhir ?? s0;
    skala = s0 + (s1 - s0) * t;
    tx = ((param.dx || 0) * t + (0.5 - fx) * 0.25 * t) * w;
    ty = ((param.dy || 0) * t + (0.5 - fy) * 0.25 * t) * h;
  }

  if (efekId.includes('zoom-in') || efekId.includes('ken-masuk') || efekId.includes('fokus') || efekId.includes('mendekat')) {
    skala = 1 + t * 0.22;
    tx = (0.5 - fx) * w * t * 0.35;
    ty = (0.5 - fy) * h * t * 0.35;
  } else if (efekId.includes('zoom-out') || efekId.includes('ken-keluar')) {
    skala = 1.24 - t * 0.2;
  } else if (efekId.includes('pan-kiri') || efekId.includes('geser-kiri') || efekId.includes('meluncur-kiri')) {
    skala = 1.16;
    tx = (0.5 - t) * w * 0.14;
  } else if (efekId.includes('pan-kanan') || efekId.includes('geser-kanan') || efekId.includes('meluncur-kanan')) {
    skala = 1.16;
    tx = (t - 0.5) * w * 0.14;
  } else if (efekId.includes('pan-atas') || efekId.includes('geser-atas') || efekId.includes('naik')) {
    skala = 1.16;
    ty = (0.5 - t) * h * 0.14;
  } else if (efekId.includes('pan-bawah') || efekId.includes('geser-bawah') || efekId.includes('turun')) {
    skala = 1.16;
    ty = (t - 0.5) * h * 0.14;
  } else if (efekId.includes('diag')) {
    skala = 1.18;
    tx = (t - 0.5) * w * 0.12;
    ty = (t - 0.5) * h * 0.12;
  } else if (efekId.includes('goyang') || efekId.includes('getar')) {
    skala = 1.08;
    tx = Math.sin(t * Math.PI * 8) * 6;
    ty = Math.cos(t * Math.PI * 6) * 5;
  } else if (efekId.includes('denyut') || efekId.includes('ketuk') || efekId.includes('napas')) {
    skala = 1.05 + Math.abs(Math.sin(t * Math.PI * 4)) * 0.08;
  } else if (efekId.includes('putar') || efekId.includes('miring') || efekId.includes('orbit')) {
    skala = 1.15;
    rot = (t - 0.5) * 8;
  } else if (efekId.includes('polaroid') || efekId.includes('kolase')) {
    skala = 0.88 + Math.min(1, t * 2) * 0.06;
    rot = -4 + t * 4;
  } else if (efekId.includes('parallax') || efekId.includes('mengambang')) {
    skala = 1.12 + t * 0.06;
    tx = Math.sin(t * Math.PI) * 14;
  } else if (efekId.includes('tilt-shift')) {
    skala = 1.1;
    blur = 0;
  } else if (efekId.includes('kartu-flip') || efekId.includes('flip')) {
    skala = 0.85 + Math.abs(Math.cos(t * Math.PI)) * 0.2;
  }

  return { skala, tx, ty, rot, blur };
}

export function renderSvgSlideshow(itemMedia, { w, h, waktu = 0, durasi = 5, gaya }) {
  const foto = Array.isArray(itemMedia?.foto) ? itemMedia.foto : [];
  if (!foto.length) {
    return `<rect width="${w}" height="${h}" fill="#FBF6EC"/><text x="${w / 2}" y="${h / 2}" text-anchor="middle" fill="#2B2622" font-size="16">Slideshow Foto</text>`;
  }
  const perFoto = durasi / foto.length;
  const idx = Math.min(foto.length - 1, Math.floor(Math.max(0, waktu) / Math.max(0.5, perFoto)));
  const cur = foto[idx];
  const progres = (waktu - idx * perFoto) / Math.max(0.5, perFoto);
  const tf = hitungTransformEfekGerak(cur.efek || 'gb-ken-masuk', progres, w, h, cur.fokus, cur.efekParam);
  const latarWarna = cur.warnaBingkai || gaya?.palet?.latar || '#1E1A17';
  const filterCss = cur.filterCss || '';
  const teks = (cur.teks || '').trim();

  return `
    <rect width="${w}" height="${h}" fill="${latarWarna}"/>
    <g transform="translate(${w / 2 + tf.tx}, ${h / 2 + tf.ty}) rotate(${tf.rot.toFixed(2)}) scale(${tf.skala.toFixed(3)}) translate(${-w / 2}, ${-h / 2})" style="${filterCss ? `filter:${filterCss}` : ''}">
      <image href="${cur.dataUrl}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>
    </g>
    ${cur.polaroid ? `<rect x="14" y="14" width="${w - 28}" height="${h - 28}" fill="none" stroke="#FFFFFF" stroke-width="14"/>` : ''}
    ${
      teks
        ? `<g transform="translate(${w / 2}, ${h * 0.84})">
            <rect x="${-w * 0.42}" y="-22" width="${w * 0.84}" height="44" rx="10" fill="#F6C85F" stroke="#2B2622" stroke-width="2.5"/>
            <text x="0" y="6" text-anchor="middle" font-size="16" font-weight="800" fill="#2B2622">${bersihkanTeksHtml(teks.slice(0, 42))}</text>
          </g>`
        : ''
    }
  `;
}

export function renderSvgPanelKomik(itemMedia, { w, h, waktu = 0, durasi = 5 }) {
  const panel = Array.isArray(itemMedia?.panel) ? itemMedia.panel : [];
  const bg = itemMedia?.latar || '#FFFDF7';
  const jarak = 10;
  const cols = panel.length <= 2 ? 1 : 2;
  const rows = Math.ceil(Math.max(1, panel.length) / cols);
  const pw = (w - jarak * (cols + 1)) / cols;
  const ph = (h - jarak * (rows + 1)) / rows;

  // Sorot panel berurutan mengikuti waktu
  const aktifIdx = panel.length ? Math.min(panel.length - 1, Math.floor((waktu / Math.max(1, durasi)) * panel.length)) : 0;

  return `
    <rect width="${w}" height="${h}" fill="${bg}"/>
    ${panel
      .map((pn, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const x = jarak + c * (pw + jarak);
        const y = jarak + r * (ph + jarak);
        const sedangFokus = i === aktifIdx;
        const strokeW = sedangFokus ? 4 : 2.5;
        const strokeClr = sedangFokus ? '#E4572E' : '#2B2622';
        return `
          <g>
            <rect x="${x}" y="${y}" width="${pw}" height="${ph}" rx="6" fill="${pn.latar || '#FBF6EC'}" stroke="${strokeClr}" stroke-width="${strokeW}"/>
            ${pn.gambarUrl ? `<image href="${pn.gambarUrl}" x="${x + 2}" y="${y + 2}" width="${pw - 4}" height="${ph - 4}" preserveAspectRatio="xMidYMid slice"/>` : ''}
            ${
              pn.dialog
                ? `<g transform="translate(${x + pw / 2}, ${y + 34})">
                    <rect x="${-pw * 0.44}" y="-22" width="${pw * 0.88}" height="38" rx="14" fill="#FFFFFF" stroke="#2B2622" stroke-width="2"/>
                    <text x="0" y="3" text-anchor="middle" font-size="11" font-weight="700" fill="#2B2622">${bersihkanTeksHtml(pn.dialog.slice(0, 32))}</text>
                  </g>`
                : ''
            }
            ${
              pn.onomatope
                ? `<text x="${x + pw - 12}" y="${y + ph - 12}" text-anchor="end" font-size="16" font-weight="900" fill="#E4572E" stroke="#2B2622" stroke-width="0.8">${bersihkanTeksHtml(pn.onomatope)}</text>`
                : ''
            }
          </g>
        `;
      })
      .join('')}
  `;
}

export function renderSvgAnimatorLogo(itemMedia, { w, h, waktu = 0, durasi = 3 }) {
  const p = Math.max(0, Math.min(1, waktu / Math.max(0.5, durasi)));
  const masukP = Math.min(1, p / 0.35);
  const ease = 1 - Math.pow(1 - masukP, 3);
  const anim = itemMedia?.animasiMasuk || 'pantul';
  let skala = 1;
  let ty = 0;
  let op = 1;

  if (anim.includes('pantul')) {
    skala = 0.4 + ease * 0.6 + (masukP < 1 ? Math.sin(masukP * Math.PI * 2) * 0.08 : 0);
  } else if (anim.includes('pudar')) {
    op = ease;
    skala = 0.92 + ease * 0.08;
  } else if (anim.includes('geser') || anim.includes('jatuh')) {
    ty = (1 - ease) * -80;
  } else {
    skala = 0.5 + ease * 0.5;
  }

  const bg = itemMedia?.latarWarna || '#1E1A17';
  const warnaTeks = itemMedia?.warnaTeks || '#FBF6EC';
  const teks = itemMedia?.namaMerek || 'Kanvas Cerita';
  const sub = itemMedia?.tagline || '';

  return `
    <rect width="${w}" height="${h}" fill="${bg}"/>
    <g opacity="${op.toFixed(2)}" transform="translate(${w / 2}, ${h / 2 + ty}) scale(${skala.toFixed(3)})">
      ${
        itemMedia?.gambarUrl
          ? `<image href="${itemMedia.gambarUrl}" x="-90" y="-110" width="180" height="180" preserveAspectRatio="xMidYMid meet"/>`
          : `<rect x="-64" y="-88" width="128" height="128" rx="24" fill="${itemMedia?.warnaAksen || '#E4572E'}" stroke="#F6C85F" stroke-width="4"/><text x="0" y="-12" text-anchor="middle" font-size="44" font-weight="900" fill="#FFFFFF">${bersihkanTeksHtml(teks.slice(0, 2).toUpperCase())}</text>`
      }
      <text x="0" y="76" text-anchor="middle" font-size="24" font-weight="800" fill="${warnaTeks}">${bersihkanTeksHtml(teks)}</text>
      ${sub ? `<text x="0" y="102" text-anchor="middle" font-size="13" font-weight="600" fill="${itemMedia?.warnaAksen || '#F6C85F'}">${bersihkanTeksHtml(sub)}</text>` : ''}
    </g>
  `;
}

export function renderSvgKaruselScene(itemMedia, { w, h, waktu = 0, durasi = 5 }) {
  const slides = Array.isArray(itemMedia?.slides) ? itemMedia.slides : [];
  if (!slides.length) {
    return `<rect width="${w}" height="${h}" fill="#FBF6EC"/><text x="${w / 2}" y="${h / 2}" text-anchor="middle" fill="#2B2622">Karusel</text>`;
  }
  const idx = Math.min(slides.length - 1, Math.floor((waktu / Math.max(0.5, durasi)) * slides.length));
  const s = slides[idx];
  const bg = s.latar || '#FBF6EC';
  const fg = s.warnaTeks || '#2B2622';
  const aksen = s.warnaAksen || '#E4572E';
  return `
    <rect width="${w}" height="${h}" fill="${bg}"/>
    <rect x="18" y="18" width="${w - 36}" height="${h - 36}" rx="18" fill="none" stroke="${fg}" stroke-width="3"/>
    <rect x="34" y="34" width="74" height="26" rx="8" fill="${aksen}" stroke="${fg}" stroke-width="2"/>
    <text x="71" y="51" text-anchor="middle" font-size="12" font-weight="800" fill="#FFFFFF">${idx + 1} / ${slides.length}</text>
    <text x="${w / 2}" y="${h * 0.4}" text-anchor="middle" font-size="24" font-weight="900" fill="${fg}">${bersihkanTeksHtml((s.judul || '').slice(0, 32))}</text>
    <text x="${w / 2}" y="${h * 0.52}" text-anchor="middle" font-size="14" font-weight="600" fill="${fg}" opacity="0.88">${bersihkanTeksHtml((s.isi || '').slice(0, 48))}</text>
    <text x="${w - 34}" y="${h - 34}" text-anchor="end" font-size="12" font-weight="800" fill="${aksen}">Geser →</text>
  `;
}

export function renderSvgPotonganScene(itemMedia, { w, h, waktu = 0 }) {
  const bg = itemMedia?.latarWarna || '#1F7A8C';
  const bob = Math.sin(waktu * 2.5) * 6;
  return `
    <rect width="${w}" height="${h}" fill="${bg}"/>
    <circle cx="${w / 2}" cy="${h * 0.48 + bob}" r="${Math.min(w, h) * 0.34}" fill="rgba(255,255,255,0.22)"/>
    ${
      itemMedia?.gambarUrl
        ? `<image href="${itemMedia.gambarUrl}" x="${w * 0.14}" y="${h * 0.18 + bob}" width="${w * 0.72}" height="${h * 0.62}" preserveAspectRatio="xMidYMid meet"/>`
        : ''
    }
  `;
}

export function inisialisasiPenyediaSceneBawaan() {
  daftarPenyediaScene('slideshow', renderSvgSlideshow);
  daftarPenyediaScene('komik', renderSvgPanelKomik);
  daftarPenyediaScene('logo', renderSvgAnimatorLogo);
  daftarPenyediaScene('karusel', renderSvgKaruselScene);
  daftarPenyediaScene('potongan', renderSvgPotonganScene);
}
