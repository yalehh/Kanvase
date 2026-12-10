// Renderer SVG Rig Tokoh Modular Berlapis dengan Sendi Bernama (leher, telinga, bahu, siku, pergelangan, pinggul, lutut, pergelangan kaki)
// Mendukung 10+ ekspresi parametrik halus, >40 aksi squash & stretch + IK, viseme lip-sync halus, bagian modular, gerak sekunder rambut/pakaian, cache statis, & bayangan lantai.
import { ambilDataSinkron } from '../data-loader.js';
import { evaluasiPosePadaWaktu } from '../pose.js';
import { normalisasiKarakterModular } from './preset-karakter.js';
import { evaluasiEkspresiParametrik, evaluasiVisemeHalus } from './animasi-aksi.js';

const CACHE_TUBUH_MAP = new Map();
const CACHE_BAGIAN_STATIS_SVG = new Map();
const MAKS_CACHE_STATIS = 250;
const BASE_KAKI_Y = 72.84;

function ambilAtauBuatCacheStatis(kunci, pembuat) {
  if (CACHE_BAGIAN_STATIS_SVG.has(kunci)) {
    return CACHE_BAGIAN_STATIS_SVG.get(kunci);
  }
  const hasil = pembuat();
  if (CACHE_BAGIAN_STATIS_SVG.size >= MAKS_CACHE_STATIS) {
    const kunciPertama = CACHE_BAGIAN_STATIS_SVG.keys().next().value;
    if (kunciPertama !== undefined) CACHE_BAGIAN_STATIS_SVG.delete(kunciPertama);
  }
  CACHE_BAGIAN_STATIS_SVG.set(kunci, hasil);
  return hasil;
}

export function ukuranCacheSvgTokoh() {
  return CACHE_BAGIAN_STATIS_SVG.size;
}

export function bersihkanCacheSvgTokoh() {
  CACHE_BAGIAN_STATIS_SVG.clear();
}

function infoTubuh(id) {
  const bagian = ambilDataSinkron('tokoh-bagian');
  if (bagian?.tubuh) {
    for (const t of bagian.tubuh) CACHE_TUBUH_MAP.set(t.id, t);
  }
  const alias = id === 'tinggi-kurus' ? 'kurus-tinggi' : id === 'gempal' ? 'pendek-gemuk' : id === 'kecil-anak' ? 'balita' : id;
  return (
    CACHE_TUBUH_MAP.get(alias) || {
      id: 'bulat',
      lebarBahu: 44,
      tinggiBadan: 46,
      tebalGaris: 3,
      bentuk: 'bulat',
      kaki: 2
    }
  );
}

function infoEkspresi(ekspresiId, r, b) {
  const bagian = ambilDataSinkron('tokoh-bagian');
  const eks = bagian?.ekspresi?.find((e) => e.id === ekspresiId);
  const mataDasar =
    b?.mata === 'bulat' ? 'kilau-anime'
      : b?.mata === 'sipit-senang' ? 'garis-bahagia'
        : r.mata || 'oval-cerah';
  const mulutDasar =
    b?.mulut === 'gigi-kelinci' ? 'gigi-kelinci'
      : r.mulut || 'senyum-lebar';

  if (!eks && (ekspresiId === 'netral' || ekspresiId === 'sedih' || ekspresiId === 'kaget')) {
    if (ekspresiId === 'sedih') return { mata: 'mata-berair', mulut: 'cemberut', alis: 'miring-sedih' };
    if (ekspresiId === 'kaget') return { mata: 'bulat-kaget', mulut: 'o-kaget', alis: 'alis-kaget' };
    return { mata: mataDasar, mulut: 'senyum-garis', alis: 'lurus-tenang' };
  }
  if (!eks || ekspresiId === 'bawaan') {
    return {
      mata: mataDasar,
      mulut: mulutDasar,
      alis: r.alis || 'lengkung-ramah'
    };
  }
  if (ekspresiId === 'netral') {
    return {
      mata: mataDasar,
      mulut: 'senyum-garis',
      alis: 'lurus-tenang'
    };
  }
  if (ekspresiId === 'senang') {
    return {
      mata: b?.mata === 'bulat' || b?.mata === 'sipit-senang' ? mataDasar : eks.mata,
      mulut: b?.mulut === 'gigi-kelinci' ? 'gigi-kelinci' : eks.mulut,
      alis: eks.alis
    };
  }
  return eks;
}

function gambarTelinga(telingaId, warnaKulit, warnaTelingaDalam, warnaGaris, tebal, sendi) {
  if (!telingaId || telingaId === 'tanpa-telinga') return '';
  const tKiri = Number(sendi?.telingaKiri || 0).toFixed(1);
  const tKanan = Number(sendi?.telingaKanan || 0).toFixed(1);

  if (telingaId === 'kucing') {
    return `
      <g data-bagian="telinga-kiri" transform="rotate(${tKiri} -15 -14)">
        <polygon points="-20,-8 -22,-29 -6,-18" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linejoin="round"/>
        <polygon points="-18,-11 -19,-24 -10,-17" fill="${warnaTelingaDalam}"/>
      </g>
      <g data-bagian="telinga-kanan" transform="rotate(${tKanan} 15 -14)">
        <polygon points="20,-8 22,-29 6,-18" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linejoin="round"/>
        <polygon points="18,-11 19,-24 10,-17" fill="${warnaTelingaDalam}"/>
      </g>
    `;
  }

  if (telingaId === 'kelinci') {
    return `
      <g data-bagian="telinga-kiri" transform="rotate(${tKiri} -10 -18)">
        <ellipse cx="-10" cy="-31" rx="5.5" ry="14" transform="rotate(-8 -10 -31)" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
        <ellipse cx="-10" cy="-30" rx="2.6" ry="9" transform="rotate(-8 -10 -30)" fill="${warnaTelingaDalam}"/>
      </g>
      <g data-bagian="telinga-kanan" transform="rotate(${tKanan} 10 -18)">
        <ellipse cx="10" cy="-31" rx="5.5" ry="14" transform="rotate(8 10 -31)" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
        <ellipse cx="10" cy="-30" rx="2.6" ry="9" transform="rotate(8 10 -30)" fill="${warnaTelingaDalam}"/>
      </g>
    `;
  }

  if (telingaId === 'anjing') {
    return `
      <g data-bagian="telinga-kiri" transform="rotate(${tKiri} -19 -6)">
        <ellipse cx="-22" cy="1" rx="6.2" ry="13.5" transform="rotate(14 -22 1)" fill="${warnaTelingaDalam}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
      </g>
      <g data-bagian="telinga-kanan" transform="rotate(${tKanan} 19 -6)">
        <ellipse cx="22" cy="1" rx="6.2" ry="13.5" transform="rotate(-14 22 1)" fill="${warnaTelingaDalam}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
      </g>
    `;
  }

  if (telingaId === 'tanduk-kecil') {
    return `
      <g data-bagian="telinga-kiri" transform="rotate(${tKiri} -13 -16)">
        <path d="M-16,-14 Q-21,-28 -11,-29 Q-9,-21 -9,-16 Z" fill="#F6C85F" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linejoin="round"/>
      </g>
      <g data-bagian="telinga-kanan" transform="rotate(${tKanan} 13 -16)">
        <path d="M16,-14 Q21,-28 11,-29 Q9,-21 9,-16 Z" fill="#F6C85F" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linejoin="round"/>
      </g>
    `;
  }

  if (telingaId === 'beruang') {
    return `
      <g data-bagian="telinga-kiri" transform="rotate(${tKiri} -15 -13)">
        <circle cx="-18" cy="-16" r="8.5" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
        <circle cx="-18" cy="-16" r="4.2" fill="${warnaTelingaDalam}"/>
      </g>
      <g data-bagian="telinga-kanan" transform="rotate(${tKanan} 15 -13)">
        <circle cx="18" cy="-16" r="8.5" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
        <circle cx="18" cy="-16" r="4.2" fill="${warnaTelingaDalam}"/>
      </g>
    `;
  }

  return '';
}

function gambarKepala(bentukKepala, warnaKulit, warnaGaris, tebal) {
  const key = `kep|${bentukKepala}|${warnaKulit}|${warnaGaris}|${tebal}`;
  return ambilAtauBuatCacheStatis(key, () => {
    switch (bentukKepala) {
      case 'kep-kotak':
      case 'kep-monitor':
      case 'kep-buku':
        return `<rect data-bagian="kepala" x="-22" y="-22" width="44" height="42" rx="${bentukKepala === 'kep-monitor' ? 5 : 9}" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
      case 'kep-oval':
      case 'kep-kapsul':
        return `<ellipse data-bagian="kepala" cx="0" cy="-1" rx="19" ry="24" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
      case 'kep-lebar':
        return `<ellipse data-bagian="kepala" cx="0" cy="0" rx="25" ry="20" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
      case 'kep-segitiga':
        return `<path data-bagian="kepala" d="M-21,-16 Q0,-26 21,-16 L13,18 Q0,24 -13,18 Z" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linejoin="round"/>`;
      case 'kep-berlian':
      case 'kep-heksagon':
        return `<polygon data-bagian="kepala" points="0,-24 22,-8 16,18 0,24 -16,18 -22,-8" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linejoin="round"/>`;
      case 'kep-bintang':
        return `<polygon data-bagian="kepala" points="0,-27 7,-9 26,-9 11,3 17,22 0,11 -17,22 -11,3 -26,-9 -7,-9" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linejoin="round"/>`;
      case 'kep-awan':
        return `<path data-bagian="kepala" d="M-18,12 C-28,12 -28,-6 -16,-8 C-14,-22 10,-24 16,-10 C28,-8 28,12 18,12 Z" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
      case 'kep-kucing':
      case 'kep-beruang':
        return `<ellipse data-bagian="kepala" cx="0" cy="0" rx="22" ry="20" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
      default:
        return `<circle data-bagian="kepala" cx="0" cy="0" r="22" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
    }
  });
}

function gambarMata(jenisMata, warnaGaris, kedip, warnaKulit = '#FAD7B8', ekspresiParams = null, pupilX = 0, pupilY = 0) {
  if (kedip) {
    return `
      <g data-bagian="mata">
        <line x1="-12" y1="-2" x2="-4" y2="-2" stroke="${warnaGaris}" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="4" y1="-2" x2="12" y2="-2" stroke="${warnaGaris}" stroke-width="2.6" stroke-linecap="round"/>
      </g>
    `;
  }
  const skalaY = Number(ekspresiParams?.mataSkalaY ?? 1);
  const kelopak = Math.max(0, Math.min(0.85, Number(ekspresiParams?.kelopakTutup ?? 0)));
  const px = Number(pupilX || 0).toFixed(2);
  const py = Number(pupilY || 0).toFixed(2);
  let inner = '';
  switch (jenisMata) {
    case 'garis-bahagia':
    case 'sipit-senang':
      inner = `
        <path d="M-12,-1 Q-8,-6 -4,-1" fill="none" stroke="${warnaGaris}" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M4,-1 Q8,-6 12,-1" fill="none" stroke="${warnaGaris}" stroke-width="2.5" stroke-linecap="round"/>
      `;
      break;
    case 'kilau-anime':
    case 'bulat':
      inner = `
        <circle cx="-8" cy="-2" r="4.4" fill="${warnaGaris}"/>
        <circle cx="${(-6.7 + Number(px) * 0.45).toFixed(2)}" cy="${(-3.6 + Number(py) * 0.45).toFixed(2)}" r="1.4" fill="#FFFFFF"/>
        <circle cx="8" cy="-2" r="4.4" fill="${warnaGaris}"/>
        <circle cx="${(9.3 + Number(px) * 0.45).toFixed(2)}" cy="${(-3.6 + Number(py) * 0.45).toFixed(2)}" r="1.4" fill="#FFFFFF"/>
      `;
      break;
    case 'setengah-mengantuk':
      inner = `
        <path d="M-12,-2 L-4,-2" stroke="${warnaGaris}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M-11,-2 A3.5,3.5 0 0,0 -5,-2 Z" fill="${warnaGaris}"/>
        <path d="M4,-2 L12,-2" stroke="${warnaGaris}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M5,-2 A3.5,3.5 0 0,0 11,-2 Z" fill="${warnaGaris}"/>
      `;
      break;
    case 'bulat-kaget':
      inner = `
        <circle cx="-8" cy="-2" r="5" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="2"/>
        <circle cx="${(-8 + Number(px) * 0.6).toFixed(2)}" cy="${(-2 + Number(py) * 0.6).toFixed(2)}" r="2" fill="${warnaGaris}"/>
        <circle cx="8" cy="-2" r="5" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="2"/>
        <circle cx="${(8 + Number(px) * 0.6).toFixed(2)}" cy="${(-2 + Number(py) * 0.6).toFixed(2)}" r="2" fill="${warnaGaris}"/>
      `;
      break;
    case 'visor-sci-fi':
    case 'lensa-robot':
      inner = `
        <rect x="-15" y="-6" width="30" height="9" rx="4" fill="#1F7A8C" stroke="${warnaGaris}" stroke-width="2"/>
        <line x1="-10" y1="-2" x2="10" y2="-2" stroke="#F6C85F" stroke-width="2" stroke-linecap="round"/>
      `;
      break;
    case 'mata-bintang':
      inner = `
        <text x="-8" y="2" text-anchor="middle" font-size="11" fill="#F6C85F" stroke="${warnaGaris}" stroke-width="0.6">★</text>
        <text x="8" y="2" text-anchor="middle" font-size="11" fill="#F6C85F" stroke="${warnaGaris}" stroke-width="0.6">★</text>
      `;
      break;
    case 'mata-tunggal-cyclops':
      inner = `
        <circle cx="0" cy="-2" r="7" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="2"/>
        <circle cx="${px}" cy="${(-2 + Number(py) * 0.6).toFixed(2)}" r="3" fill="${warnaGaris}"/>
      `;
      break;
    case 'mata-spiral':
      inner = `
        <circle cx="-8" cy="-2" r="4.5" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="2"/>
        <circle cx="-8" cy="-2" r="1.5" fill="${warnaGaris}"/>
        <circle cx="8" cy="-2" r="4.5" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="2"/>
        <circle cx="8" cy="-2" r="1.5" fill="${warnaGaris}"/>
      `;
      break;
    case 'kedip-sebelah':
      inner = `
        <circle cx="-8" cy="-2" r="3.2" fill="${warnaGaris}"/>
        <path d="M4,-2 Q8,-6 12,-2" fill="none" stroke="${warnaGaris}" stroke-width="2.5" stroke-linecap="round"/>
      `;
      break;
    case 'mata-melirik-kanan':
      inner = `
        <circle cx="-8" cy="-2" r="4.5" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="1.8"/>
        <circle cx="-6.2" cy="-2" r="2" fill="${warnaGaris}"/>
        <circle cx="8" cy="-2" r="4.5" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="1.8"/>
        <circle cx="9.8" cy="-2" r="2" fill="${warnaGaris}"/>
      `;
      break;
    case 'mata-melirik-kiri':
      inner = `
        <circle cx="-8" cy="-2" r="4.5" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="1.8"/>
        <circle cx="-9.8" cy="-2" r="2" fill="${warnaGaris}"/>
        <circle cx="8" cy="-2" r="4.5" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="1.8"/>
        <circle cx="6.2" cy="-2" r="2" fill="${warnaGaris}"/>
      `;
      break;
    case 'mata-berair':
      inner = `
        <circle cx="-8" cy="-2" r="3.5" fill="${warnaGaris}"/>
        <circle cx="8" cy="-2" r="3.5" fill="${warnaGaris}"/>
        <circle cx="-9" cy="4" r="2" fill="#60A5FA"/>
        <circle cx="9" cy="4" r="2" fill="#60A5FA"/>
      `;
      break;
    default:
      inner = `
        <ellipse cx="-8" cy="-2" rx="3.4" ry="${(4.2 * Math.max(0.55, Math.min(1.22, skalaY))).toFixed(2)}" fill="${warnaGaris}"/>
        <circle cx="${(-7 + Number(px) * 0.4).toFixed(2)}" cy="${(-3.5 + Number(py) * 0.4).toFixed(2)}" r="1.1" fill="#FFFFFF"/>
        <ellipse cx="8" cy="-2" rx="3.4" ry="${(4.2 * Math.max(0.55, Math.min(1.22, skalaY))).toFixed(2)}" fill="${warnaGaris}"/>
        <circle cx="${(9 + Number(px) * 0.4).toFixed(2)}" cy="${(-3.5 + Number(py) * 0.4).toFixed(2)}" r="1.1" fill="#FFFFFF"/>
      `;
  }
  const kelopakSvg =
    kelopak > 0.14 && jenisMata !== 'visor-sci-fi' && jenisMata !== 'lensa-robot' && jenisMata !== 'garis-bahagia' && jenisMata !== 'sipit-senang'
      ? `
        <rect x="-13" y="-7" width="10" height="${(kelopak * 7.5).toFixed(2)}" rx="2" fill="${warnaKulit}"/>
        <rect x="3" y="-7" width="10" height="${(kelopak * 7.5).toFixed(2)}" rx="2" fill="${warnaKulit}"/>
        <line x1="-12.5" y1="${(-7 + kelopak * 7.5).toFixed(2)}" x2="-3.5" y2="${(-7 + kelopak * 7.5).toFixed(2)}" stroke="${warnaGaris}" stroke-width="1.5" stroke-linecap="round"/>
        <line x1="3.5" y1="${(-7 + kelopak * 7.5).toFixed(2)}" x2="12.5" y2="${(-7 + kelopak * 7.5).toFixed(2)}" stroke="${warnaGaris}" stroke-width="1.5" stroke-linecap="round"/>
      `
      : '';
  return `<g data-bagian="mata">${inner}${kelopakSvg}</g>`;
}

function gambarKacamataOverlay(modelKacamata, warnaGaris, warnaAksen) {
  if (!modelKacamata) return '';
  return ambilAtauBuatCacheStatis(`kcm|${modelKacamata}|${warnaGaris}|${warnaAksen}`, () => {
    if (modelKacamata === 'kacamata-bulat') {
      return `
        <g data-bagian="kacamata" class="lapisan-kacamata">
          <circle cx="-8.5" cy="-2" r="6" fill="rgba(255,255,255,0.22)" stroke="${warnaGaris}" stroke-width="2.1"/>
          <circle cx="8.5" cy="-2" r="6" fill="rgba(255,255,255,0.22)" stroke="${warnaGaris}" stroke-width="2.1"/>
          <line x1="-2.5" y1="-2" x2="2.5" y2="-2" stroke="${warnaGaris}" stroke-width="2"/>
        </g>
      `;
    }
    if (modelKacamata === 'kacamata-baca') {
      return `
        <g data-bagian="kacamata" class="lapisan-kacamata">
          <path d="M-15,-1 h12 v4 a5,5 0 0,1 -12,0 z" fill="rgba(255,255,255,0.28)" stroke="${warnaGaris}" stroke-width="2"/>
          <path d="M3,-1 h12 v4 a5,5 0 0,1 -12,0 z" fill="rgba(255,255,255,0.28)" stroke="${warnaGaris}" stroke-width="2"/>
          <line x1="-3" y1="0" x2="3" y2="0" stroke="${warnaGaris}" stroke-width="2"/>
        </g>
      `;
    }
    if (modelKacamata.includes('kacamata')) {
      const isi = modelKacamata === 'kacamata-hitam' ? '#18181B' : 'rgba(255,255,255,0.25)';
      return `
        <g data-bagian="kacamata" class="lapisan-kacamata">
          <rect x="-15" y="-7" width="12" height="9" rx="3" fill="${isi}" stroke="${warnaGaris}" stroke-width="2"/>
          <rect x="3" y="-7" width="12" height="9" rx="3" fill="${isi}" stroke="${warnaGaris}" stroke-width="2"/>
          <line x1="-3" y1="-3" x2="3" y2="-3" stroke="${warnaGaris}" stroke-width="2"/>
          <line x1="-18" y1="-4" x2="-15" y2="-4" stroke="${warnaAksen}" stroke-width="1.6"/>
        </g>
      `;
    }
    return '';
  });
}

function gambarMulut(jenisMulut, warnaGaris, bukaBicara = 0, bentukMulut = '', gayaMulutModular = '', viseme = null) {
  const kumisSvg =
    gayaMulutModular === 'kumis' || jenisMulut === 'kumis-senyum'
      ? `<path data-bagian="kumis" d="M-11,7 Q-5,4 0,7 Q5,4 11,7 Q6,11 0,9 Q-6,11 -11,7 Z" fill="${warnaGaris}"/>`
      : '';

  // Lip-sync 4 bentuk eksplisit (tutup, kecil, lebar, bulat) dengan peralihan viseme halus
  if (bentukMulut && bentukMulut !== 'tutup') {
    const skalaLebar = Number(viseme?.lebarMulut || 1);
    const bukaanHalus = Number(viseme?.bukaMulut || 0);
    if (bentukMulut === 'kecil') {
      const rx = (3.6 + skalaLebar * 0.4).toFixed(2);
      const ry = (2.2 + bukaanHalus * 1.1).toFixed(2);
      return `<g data-bagian="mulut"><ellipse cx="0" cy="10" rx="${rx}" ry="${ry}" fill="#7F1D1D" stroke="${warnaGaris}" stroke-width="2"/>${kumisSvg}</g>`;
    }
    if (bentukMulut === 'lebar') {
      const setengah = (7.2 * Math.max(0.85, Math.min(1.18, skalaLebar))).toFixed(2);
      const bawah = (15.5 + bukaanHalus * 2.2).toFixed(2);
      return `<g data-bagian="mulut"><path d="M-${setengah},8 Q0,${bawah} ${setengah},8 Z" fill="#7F1D1D" stroke="${warnaGaris}" stroke-width="2" stroke-linejoin="round"/><rect x="-4" y="8.2" width="8" height="2" rx="1" fill="#FFFFFF"/>${kumisSvg}</g>`;
    }
    if (bentukMulut === 'bulat') {
      const rBulat = (3.9 + bukaanHalus * 0.9).toFixed(2);
      return `<g data-bagian="mulut"><circle cx="0" cy="10.5" r="${rBulat}" fill="#7F1D1D" stroke="${warnaGaris}" stroke-width="2"/>${kumisSvg}</g>`;
    }
  }
  const ampBicara = Math.max(Number(bukaBicara || 0), Number(viseme?.bukaMulut || 0));
  if (!bentukMulut && ampBicara > 0.18) {
    const ry = 1.8 + ampBicara * 4.6;
    const rx = 4.6 + (Number(viseme?.lebarMulut || 1) - 0.8) * 3.2;
    return `<g data-bagian="mulut"><ellipse cx="0" cy="10" rx="${rx.toFixed(2)}" ry="${ry.toFixed(2)}" fill="#7F1D1D" stroke="${warnaGaris}" stroke-width="2"/>${kumisSvg}</g>`;
  }

  let inner = '';
  switch (jenisMulut) {
    case 'gigi-kelinci':
      inner = `
        <path d="M-7,8 Q0,15 7,8" fill="none" stroke="${warnaGaris}" stroke-width="2.2" stroke-linecap="round"/>
        <rect x="-3.4" y="9.2" width="3.1" height="4.4" rx="1" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="1.3"/>
        <rect x="0.3" y="9.2" width="3.1" height="4.4" rx="1" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="1.3"/>
      `;
      break;
    case 'kumis-senyum':
      inner = `<path d="M-6,11 Q0,15 6,11" fill="none" stroke="${warnaGaris}" stroke-width="2.1" stroke-linecap="round"/>`;
      break;
    case 'senyum-lebar':
    case 'tawa-terbuka':
      inner = `<path d="M-8,8 Q0,17 8,8 Z" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="2" stroke-linejoin="round"/>`;
      break;
    case 'cemberut':
      inner = `<path d="M-7,13 Q0,7 7,13" fill="none" stroke="${warnaGaris}" stroke-width="2.4" stroke-linecap="round"/>`;
      break;
    case 'o-kaget':
    case 'menguap':
      inner = `<ellipse cx="0" cy="11" rx="4.5" ry="5.5" fill="#7F1D1D" stroke="${warnaGaris}" stroke-width="2"/>`;
      break;
    case 'mulut-datar':
      inner = `<line x1="-7" y1="10" x2="7" y2="10" stroke="${warnaGaris}" stroke-width="2.4" stroke-linecap="round"/>`;
      break;
    case 'seringai-jahil':
      inner = `<path d="M-7,10 Q2,14 9,7" fill="none" stroke="${warnaGaris}" stroke-width="2.4" stroke-linecap="round"/>`;
      break;
    case 'mulut-kucing-w':
      inner = `<path d="M-7,9 Q-3,13 0,9 Q3,13 7,9" fill="none" stroke="${warnaGaris}" stroke-width="2.2" stroke-linecap="round"/>`;
      break;
    case 'paruh-kecil':
      inner = `<polygon points="-5,8 5,8 0,14" fill="#F59E0B" stroke="${warnaGaris}" stroke-width="1.8" stroke-linejoin="round"/>`;
      break;
    default:
      inner = `<path d="M-7,9 Q0,15 7,9" fill="none" stroke="${warnaGaris}" stroke-width="2.4" stroke-linecap="round"/>`;
  }
  return `<g data-bagian="mulut">${inner}${kumisSvg}</g>`;
}

function gambarAlis(jenisAlis, warnaGaris, ekspresiParams = null) {
  const dy = Number(ekspresiParams?.alisY ?? 0).toFixed(2);
  let inner = '';
  switch (jenisAlis) {
    case 'miring-marah':
      inner = `
        <line x1="-13" y1="-10" x2="-4" y2="-7" stroke="${warnaGaris}" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="4" y1="-7" x2="13" y2="-10" stroke="${warnaGaris}" stroke-width="2.6" stroke-linecap="round"/>
      `;
      break;
    case 'miring-sedih':
      inner = `
        <line x1="-13" y1="-7" x2="-4" y2="-10" stroke="${warnaGaris}" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="4" y1="-10" x2="13" y2="-7" stroke="${warnaGaris}" stroke-width="2.2" stroke-linecap="round"/>
      `;
      break;
    case 'naik-sebelah':
      inner = `
        <line x1="-13" y1="-9" x2="-4" y2="-9" stroke="${warnaGaris}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M4,-11 Q8,-14 13,-10" fill="none" stroke="${warnaGaris}" stroke-width="2.2" stroke-linecap="round"/>
      `;
      break;
    case 'alis-kaget':
      inner = `
        <path d="M-13,-12 Q-8,-16 -4,-12" fill="none" stroke="${warnaGaris}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M4,-12 Q8,-16 13,-12" fill="none" stroke="${warnaGaris}" stroke-width="2.4" stroke-linecap="round"/>
      `;
      break;
    case 'tanpa-alis':
      inner = '';
      break;
    default:
      inner = `
        <path d="M-13,-9 Q-8,-12 -4,-9" fill="none" stroke="${warnaGaris}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M4,-9 Q8,-12 13,-9" fill="none" stroke="${warnaGaris}" stroke-width="2.2" stroke-linecap="round"/>
      `;
  }
  return `<g data-bagian="alis" transform="translate(0, ${dy})">${inner}</g>`;
}

function gambarAksenEkspresi(ekspresi, warnaGaris, hidung, waktu, mulutModular = '') {
  let out = '';
  const blush =
    hidung === 'pipi-merah' ||
    mulutModular === 'bintik-pipi' ||
    ekspresi === 'malu' ||
    ekspresi === 'senang' ||
    ekspresi === 'semangat';
  if (blush) {
    const op = ekspresi === 'malu' ? '0.78' : '0.45';
    out += `<circle cx="-13" cy="5" r="3.6" fill="#F87171" opacity="${op}"/><circle cx="13" cy="5" r="3.6" fill="#F87171" opacity="${op}"/>`;
  }
  if (hidung === 'bintik-freckles' || mulutModular === 'bintik-pipi') {
    out += `
      <circle cx="-14.5" cy="4" r="1" fill="${warnaGaris}" opacity="0.65"/>
      <circle cx="-11.5" cy="5.5" r="1" fill="${warnaGaris}" opacity="0.65"/>
      <circle cx="14.5" cy="4" r="1" fill="${warnaGaris}" opacity="0.65"/>
      <circle cx="11.5" cy="5.5" r="1" fill="${warnaGaris}" opacity="0.65"/>
    `;
  }
  if (ekspresi === 'malu' || ekspresi === 'bingung') {
    out += `<path d="M17,-14 Q21,-9 17,-5 Q13,-9 17,-14 Z" fill="#60A5FA" stroke="${warnaGaris}" stroke-width="1.4"/>`;
  }
  if (ekspresi === 'ngantuk') {
    const dy = (waktu % 2) * 3;
    out += `<text x="20" y="${(-14 - dy).toFixed(1)}" font-size="9" font-weight="800" fill="#1F7A8C" stroke="#FFFFFF" stroke-width="0.4">zZ</text>`;
  }
  if (ekspresi === 'semangat') {
    out += `<text x="-24" y="-14" font-size="9" fill="#F6C85F">✦</text><text x="22" y="-16" font-size="9" fill="#E4572E">✦</text>`;
  }
  return out;
}

function gambarRambutDanTopi(rambutId, warnaRambut, warnaAksen, warnaGaris, tebal, ledNyala = 1) {
  if (!rambutId || rambutId === 'botak' || rambutId === 'tanpa-rambut') return '';
  if (rambutId === 'berjilbab' || rambutId.includes('hijab') || rambutId.includes('pashmina')) {
    return `
      <path d="M-24,4 C-26,-26 26,-26 24,4 L26,24 Q0,30 -26,24 Z" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="${tebal}" opacity="0.96"/>
      <ellipse cx="0" cy="-1" rx="18" ry="19" fill="none" stroke="${warnaGaris}" stroke-width="${(tebal * 0.7).toFixed(2)}"/>
    `;
  }
  if (rambutId === 'peci-hitam' || rambutId === 'kopiah-putih') {
    const isi = rambutId === 'kopiah-putih' ? '#F8FAFC' : '#1E1B18';
    return `<path d="M-19,-13 L-16,-29 Q0,-32 16,-29 L19,-13 Z" fill="${isi}" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
  }
  if (rambutId === 'blangkon-jawa' || rambutId === 'udeng-bali' || rambutId === 'destar-melayu') {
    const isi = rambutId === 'udeng-bali' ? '#F8FAFC' : '#8C4A27';
    return `
      <path d="M-22,-10 Q0,-32 22,-10 Q0,-16 -22,-10 Z" fill="${isi}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
      <circle cx="15" cy="-16" r="5" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="${(tebal * 0.8).toFixed(2)}"/>
    `;
  }
  if (rambutId === 'caping-petani') {
    return `<polygon points="0,-36 -34,-12 34,-12" fill="#E9C46A" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linejoin="round"/>`;
  }
  if (rambutId === 'topi-koki') {
    return `
      <path d="M-15,-14 L-18,-32 C-18,-40 18,-40 18,-32 L15,-14 Z" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="${tebal}"/>
      <line x1="-15" y1="-19" x2="15" y2="-19" stroke="${warnaGaris}" stroke-width="1.8"/>
    `;
  }
  if (rambutId === 'topi-beanie' || rambutId === 'topi-kupluk') {
    return `
      <path d="M-22,-10 C-21,-29 21,-29 22,-10 Z" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
      <rect x="-23" y="-13" width="46" height="6.5" rx="3" fill="${warnaRambut}" stroke="${warnaGaris}" stroke-width="${tebal * 0.85}"/>
      <circle cx="0" cy="-29" r="5" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="2"/>
    `;
  }
  if (rambutId === 'helm-ojol' || rambutId === 'helm-proyek' || rambutId === 'helm-astronot') {
    const isi = rambutId === 'helm-ojol' ? '#16A34A' : rambutId === 'helm-proyek' ? '#FACC15' : '#E2E8F0';
    return `<path d="M-24,-4 A24,24 0 1,1 24,-4 Z" fill="${isi}" stroke="${warnaGaris}" stroke-width="${tebal}" opacity="0.9"/>`;
  }
  if (rambutId === 'mahkota-emas') {
    return `<polygon points="-16,-16 -18,-32 -6,-23 0,-35 6,-23 18,-32 16,-16" fill="#F6C85F" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linejoin="round"/>`;
  }
  if (rambutId === 'topi-penyihir') {
    return `
      <ellipse cx="0" cy="-14" rx="28" ry="6" fill="#4C1D95" stroke="${warnaGaris}" stroke-width="${tebal}"/>
      <polygon points="-14,-15 2,-42 14,-15" fill="#5B21B6" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linejoin="round"/>
    `;
  }
  if (rambutId === 'topi-wisuda') {
    return `
      <polygon points="0,-32 26,-22 0,-14 -26,-22" fill="#1E293B" stroke="${warnaGaris}" stroke-width="${tebal}"/>
      <line x1="20" y1="-20" x2="20" y2="-6" stroke="#F6C85F" stroke-width="2.5"/>
    `;
  }
  if (rambutId === 'antena-robot') {
    return `
      <line x1="-8" y1="-20" x2="-12" y2="-34" stroke="${warnaGaris}" stroke-width="${tebal}"/>
      <circle cx="-12" cy="-35" r="3.8" fill="${warnaAksen}" opacity="${ledNyala.toFixed(2)}" stroke="${warnaGaris}" stroke-width="2"/>
      <line x1="8" y1="-20" x2="12" y2="-34" stroke="${warnaGaris}" stroke-width="${tebal}"/>
      <circle cx="12" cy="-35" r="3.8" fill="${warnaAksen}" opacity="${ledNyala.toFixed(2)}" stroke="${warnaGaris}" stroke-width="2"/>
    `;
  }
  if (rambutId === 'keriting' || rambutId === 'keriting-kribo') {
    return `
      <g fill="${warnaRambut}" stroke="${warnaGaris}" stroke-width="${tebal}">
        <circle cx="-15" cy="-16" r="10"/>
        <circle cx="15" cy="-16" r="10"/>
        <circle cx="0" cy="-21" r="13"/>
      </g>
    `;
  }
  if (rambutId === 'poni' || rambutId === 'poni-rata') {
    return `
      <path d="M-21,-8 C-20,-27 20,-27 21,-8 L16,-8 L12,-14 L6,-8 L0,-14 L-6,-8 L-12,-14 L-17,-8 Z" fill="${warnaRambut}" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linejoin="round"/>
    `;
  }
  if (rambutId.includes('panjang')) {
    return `
      <path d="M-23,-4 C-25,-28 25,-28 23,-4 L25,22 L16,22 L16,-8 L-16,-8 L-16,22 L-25,22 Z" fill="${warnaRambut}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
    `;
  }
  if (rambutId === 'kuncir' || rambutId === 'kuncir-dua' || rambutId === 'kuncir2') {
    return `
      <ellipse cx="-24" cy="-9" rx="7.5" ry="12" transform="rotate(14 -24 -9)" fill="${warnaRambut}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
      <ellipse cx="24" cy="-9" rx="7.5" ry="12" transform="rotate(-14 24 -9)" fill="${warnaRambut}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
      <circle cx="-18" cy="-14" r="3.8" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="1.8"/>
      <circle cx="18" cy="-14" r="3.8" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="1.8"/>
      <path d="M-21,-7 C-20,-27 20,-27 21,-7 Q8,-13 0,-9 Q-8,-13 -21,-7 Z" fill="${warnaRambut}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
    `;
  }
  if (rambutId.includes('kuncir')) {
    return `
      <circle cx="-22" cy="-14" r="9" fill="${warnaRambut}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
      <path d="M-21,-8 C-20,-28 20,-28 21,-8 Q0,-16 -21,-8 Z" fill="${warnaRambut}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
    `;
  }
  if (rambutId === 'jambul-tinggi' || rambutId === 'rambut-duri') {
    return `<path d="M-19,-10 L-12,-32 L0,-24 L10,-35 L19,-10 Q0,-16 -19,-10 Z" fill="${warnaRambut}" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linejoin="round"/>`;
  }
  return `<path d="M-21,-7 C-20,-27 20,-27 21,-7 Q0,-15 -21,-7 Z" fill="${warnaRambut}" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
}

function gambarAksesoriKepala(aksesoriId, warnaAksen, warnaGaris, tebal) {
  if (!aksesoriId || aksesoriId === 'tanpa-aksesori') return '';
  if (aksesoriId.includes('headset') || aksesoriId === 'headphone') {
    return `
      <g data-bagian="headphone">
        <path d="M-23,0 A23,23 0 0,1 23,0" fill="none" stroke="${warnaAksen}" stroke-width="4"/>
        <rect x="-26" y="-5" width="7" height="12" rx="3" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="2"/>
        <rect x="19" y="-5" width="7" height="12" rx="3" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="2"/>
      </g>
    `;
  }
  if (aksesoriId === 'topi' || aksesoriId === 'topi-bisbol') {
    return `
      <g data-bagian="topi-aksesori">
        <path d="M-21,-10 C-20,-28 20,-28 21,-10 Z" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="${tebal * 0.9}"/>
        <path d="M-22,-11 Q0,-15 28,-8 Q18,-5 -22,-11 Z" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="${tebal * 0.85}" stroke-linejoin="round"/>
      </g>
    `;
  }
  return '';
}

function gambarPropertiTangan(propertiTangan, aksesoriId, warnaAksen, warnaGaris) {
  const prop = propertiTangan && propertiTangan !== 'tidak-ada' ? propertiTangan : '';
  if (prop === 'buku') {
    return `
      <g data-bagian="properti-buku">
        <rect x="-9" y="-12" width="19" height="14" rx="2" fill="#E4572E" stroke="${warnaGaris}" stroke-width="2.2"/>
        <rect x="-6" y="-10" width="13" height="10" rx="1" fill="#FFFDF7" stroke="${warnaGaris}" stroke-width="1.2"/>
      </g>
    `;
  }
  if (prop === 'gelas') {
    return `
      <g data-bagian="properti-gelas">
        <rect x="-5" y="-12" width="11" height="13" rx="2" fill="#F6C85F" stroke="${warnaGaris}" stroke-width="2.2"/>
        <path d="M6,-9 A3,3 0 1,1 6,-3" fill="none" stroke="${warnaGaris}" stroke-width="2"/>
      </g>
    `;
  }
  if (prop === 'hp') {
    return `
      <g data-bagian="properti-hp">
        <rect x="-5" y="-14" width="10" height="15" rx="2" fill="#2A2420" stroke="${warnaGaris}" stroke-width="1.6"/>
        <rect x="-3.5" y="-12" width="7" height="10" rx="1" fill="#7DD3FC"/>
      </g>
    `;
  }

  if (
    !aksesoriId ||
    aksesoriId === 'tanpa-aksesori' ||
    aksesoriId.includes('kacamata') ||
    aksesoriId.includes('headset') ||
    aksesoriId === 'headphone' ||
    aksesoriId === 'topi' ||
    aksesoriId === 'tas-ransel' ||
    aksesoriId === 'syal' ||
    aksesoriId === 'name-tag' ||
    aksesoriId === 'jam-tangan'
  ) {
    return '';
  }
  if (aksesoriId.includes('mikrofon')) {
    return `<line x1="0" y1="0" x2="4" y2="-16" stroke="${warnaGaris}" stroke-width="3"/><circle cx="5" cy="-18" r="5" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="2"/>`;
  }
  if (aksesoriId.includes('buku') || aksesoriId.includes('papan') || aksesoriId.includes('laptop') || aksesoriId.includes('tablet')) {
    return `<rect x="-8" y="-12" width="18" height="14" rx="2" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="2"/>`;
  }
  if (aksesoriId.includes('cangkir') || aksesoriId.includes('tumbler')) {
    return `<rect x="-5" y="-12" width="10" height="13" rx="2" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="2"/>`;
  }
  if (aksesoriId.includes('tongkat') || aksesoriId.includes('payung') || aksesoriId.includes('cangkul') || aksesoriId.includes('dayung')) {
    return `<line x1="0" y1="16" x2="4" y2="-28" stroke="#8C4A27" stroke-width="3.5" stroke-linecap="round"/><circle cx="4" cy="-29" r="4" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="2"/>`;
  }
  if (aksesoriId.includes('balon')) {
    return `<line x1="0" y1="0" x2="0" y2="-28" stroke="${warnaGaris}" stroke-width="1.5"/><ellipse cx="0" cy="-38" rx="10" ry="12" fill="#E4572E" stroke="${warnaGaris}" stroke-width="2"/>`;
  }
  return `<circle cx="3" cy="-5" r="6" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="2"/>`;
}

export function renderTokohSvg(tokohRaw, opsi = {}) {
  const tokoh = tokohRaw?.bagian ? tokohRaw : normalisasiKarakterModular(tokohRaw || {});
  const waktu = opsi.waktu || 0;
  const pose = opsi.pose || 'berdiri';
  const aksi = opsi.aksi || 'idle';
  const ekspresi = opsi.ekspresi || tokoh.ekspresiDefault || 'senang';
  const bicara = opsi.bicara || 0;
  const bentukMulut = opsi.bentukMulut || '';
  const hadap = opsi.hadap === 'kiri' ? -1 : 1;
  const gaya = opsi.gaya || null;
  const kurangiGerak = Boolean(opsi.kurangiGerak);
  const propManual = opsi.propertiTangan && opsi.propertiTangan !== 'tidak-ada' ? opsi.propertiTangan : '';
  const propertiTangan = propManual || (aksi === 'membaca' ? 'buku' : aksi === 'minum' ? 'gelas' : 'tidak-ada');

  const r = tokoh.rakitan || {};
  const b = tokoh.bagian || {};
  const w = tokoh.warna || {};
  const tInfo = infoTubuh(b.badan || r.tubuh);
  const fInfo = infoEkspresi(ekspresi, r, b);

  const warnaKulit = w.kulit || '#C68B59';
  const warnaTelingaDalam = w.telingaDalam || '#F4A261';
  const warnaBaju = w.baju || '#2A9D8F';
  const warnaRambut = w.rambut || '#2B2622';
  const warnaAksen = w.aksen || '#F6C85F';
  const warnaGaris = gaya?.palet?.garis || w.garis || '#2A2420';
  const tebalDasar = gaya?.tebalGaris || tInfo.tebalGaris || 3.4;
  const tebal = opsi.tebalTarget
    ? Math.max(1.9, Number((opsi.tebalTarget / Math.max(0.85, opsi.skalaPenempatan || 1)).toFixed(2)))
    : tebalDasar;

  const gayaIdle = tokoh.gayaIdle || 'napas-telinga';
  const seedTokoh = Math.max(1, Math.round(Number(opsi.seedTokoh ?? 1)));
  const modeHemat = Boolean(opsi.modeHemat);
  const gayaGerak = opsi.gayaGerak || tokoh.gayaGerak || 'realistis';

  const sendi = evaluasiPosePadaWaktu(pose, aksi, waktu, opsi.kecepatan || tokoh.kecepatanGerak || 1, {
    kurangiGerak,
    modeHemat,
    gayaIdle,
    gayaGerak,
    kehalusan: opsi.kehalusan || null,
    kurvaEasing: opsi.kurvaEasing || null,
    seedTokoh,
    progresKlip: opsi.progresKlip ?? 0.5,
    aksiSebelumnya: opsi.aksiSebelumnya || null,
    poseSebelumnya: opsi.poseSebelumnya || null,
    waktuLokalSebelumnya: opsi.waktuLokalSebelumnya || 0,
    blendFaktor: opsi.blendFaktor ?? 1,
    tween: opsi.tween || null
  });

  const ekspresiParams = evaluasiEkspresiParametrik(
    ekspresi,
    opsi.ekspresiSebelumnya || null,
    opsi.blendFaktor ?? 1,
    opsi.progresKlip ?? 0.5
  );
  const viseme = evaluasiVisemeHalus(
    opsi.teksNarasi || '',
    opsi.waktuNarasi ?? waktu,
    opsi.durasiNarasi ?? 4,
    Boolean(bicara > 0.05 || bentukMulut),
    opsi.amplitudoAudio ?? null
  );

  // Kedip mata acak teratur deterministik 2.0 - 5.8 detik dengan variasi per tokoh (cepat/lambat/kedip ganda)
  const siklusIdx = Math.floor(waktu / 3.2);
  const siklusKedip = 2.2 + ((seedTokoh * 7 + siklusIdx * 3) % 7) * 0.52;
  const faseKedip = waktu % siklusKedip;
  const durasiKedip = (seedTokoh + siklusIdx) % 4 === 0 ? 0.19 : 0.14;
  const kedipGanda = (seedTokoh + siklusIdx) % 5 === 0 && faseKedip > siklusKedip - 0.36 && faseKedip < siklusKedip - 0.24;
  const kedip = !kurangiGerak && !modeHemat && ekspresi !== 'kaget' && (faseKedip > siklusKedip - durasiKedip || kedipGanda);

  const hBadan = tInfo.tinggiBadan;
  const wBahu = tInfo.lebarBahu;
  const pLengan = 24;
  const pKaki = tInfo.kaki === 0 ? 0 : 28;
  const kakiY = hBadan - 2 + pKaki * 1.03;
  const offsetLantaiY = pKaki === 0 ? 0 : BASE_KAKI_Y - kakiY;
  const isStick = tInfo.bentuk === 'garis';

  // Tentukan telinga aktif
  const telingaAktif =
    b.telinga ||
    r.telinga ||
    (r.kepala === 'kep-beruang'
      ? 'beruang'
      : r.kepala === 'kep-kucing' || r.rambut === 'telinga-kucing'
        ? 'kucing'
        : r.rambut === 'telinga-kelinci'
          ? 'kelinci'
          : r.rambut === 'tanduk-naga'
            ? 'tanduk-kecil'
            : 'tanpa-telinga');

  // Ekor kucing opsional untuk preset Mimi atau gayaIdle === 'goyang-ekor'
  const ekorSvg =
    gayaIdle === 'goyang-ekor' || telingaAktif === 'kucing'
      ? `<g data-bagian="ekor" transform="translate(${(-wBahu * 0.36).toFixed(1)}, ${(hBadan * 0.75).toFixed(1)}) rotate(${Number(sendi.ekorAyun || 0).toFixed(1)})">
          <path d="M0,0 Q-20,-6 -22,-22" fill="none" stroke="${warnaGaris}" stroke-width="${(tebal + 2.4).toFixed(1)}" stroke-linecap="round"/>
          <path d="M0,0 Q-20,-6 -22,-22" fill="none" stroke="${warnaKulit}" stroke-width="${tebal.toFixed(1)}" stroke-linecap="round"/>
        </g>`
      : '';

  // Ransel di belakang badan bila aksesori === 'tas-ransel'
  const ranselBelakangSvg =
    (b.aksesori || r.aksesori) === 'tas-ransel'
      ? `<g data-bagian="tas-ransel">
          <rect x="${(-wBahu * 0.62).toFixed(1)}" y="5" width="16" height="${Math.round(hBadan * 0.66)}" rx="6" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="${tebal * 0.9}"/>
        </g>`
      : '';

  // Bentuk badan utama
  let bentukBadanSvg = '';
  if (isStick) {
    bentukBadanSvg = `<line data-bagian="badan" x1="0" y1="0" x2="0" y2="${hBadan}" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linecap="round"/>`;
  } else if (tInfo.bentuk === 'bulat' || tInfo.bentuk === 'gemuk') {
    bentukBadanSvg = `<ellipse data-bagian="badan" cx="0" cy="${hBadan * 0.5}" rx="${wBahu * 0.56}" ry="${hBadan * 0.52}" fill="${warnaBaju}" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
  } else if (tInfo.bentuk === 'robot') {
    const opLed = Number(sendi.ledNyala ?? 1).toFixed(2);
    bentukBadanSvg = `
      <rect data-bagian="badan" x="${-wBahu * 0.5}" y="0" width="${wBahu}" height="${hBadan}" rx="6" fill="${warnaBaju}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
      <rect x="${-wBahu * 0.3}" y="10" width="${wBahu * 0.6}" height="15" rx="3" fill="#0F172A" stroke="${warnaGaris}" stroke-width="1.8"/>
      <circle cx="${-wBahu * 0.14}" cy="17.5" r="3" fill="${warnaAksen}" opacity="${opLed}"/>
      <circle cx="0" cy="17.5" r="3" fill="#4ADE80" opacity="${opLed}"/>
      <circle cx="${wBahu * 0.14}" cy="17.5" r="3" fill="#38BDF8" opacity="${opLed}"/>
    `;
  } else if (tInfo.bentuk === 'melayang') {
    bentukBadanSvg = `<path data-bagian="badan" d="M${-wBahu * 0.45},0 L${wBahu * 0.45},0 L${wBahu * 0.52},${hBadan} Q0,${hBadan - 10} ${-wBahu * 0.52},${hBadan} Z" fill="${warnaBaju}" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linejoin="round"/>`;
  } else if (tInfo.bentuk === 'hewan4') {
    bentukBadanSvg = `<ellipse data-bagian="badan" cx="-8" cy="${hBadan * 0.65}" rx="${wBahu * 0.62}" ry="${hBadan * 0.38}" fill="${warnaBaju}" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
  } else {
    bentukBadanSvg = `<rect data-bagian="badan" x="${-wBahu * 0.44}" y="0" width="${wBahu * 0.88}" height="${hBadan}" rx="12" fill="${warnaBaju}" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
  }

  const bajuAktif = b.baju || r.pakaian || 'kaos-polos';
  let motifBaju = '';
  if (!isStick && tInfo.bentuk !== 'robot') {
    if (bajuAktif === 'apron' || bajuAktif.includes('celemek')) {
      const warnaCelemek = bajuAktif.includes('kuning') ? '#F6C85F' : warnaAksen;
      motifBaju = `
        <g class="lapisan-celemek">
          <rect x="${-wBahu * 0.25}" y="1" width="4.5" height="12" rx="2" fill="${warnaCelemek}" stroke="${warnaGaris}" stroke-width="1.6"/>
          <rect x="${wBahu * 0.25 - 4.5}" y="1" width="4.5" height="12" rx="2" fill="${warnaCelemek}" stroke="${warnaGaris}" stroke-width="1.6"/>
          <path d="M${-wBahu * 0.28},10 L${wBahu * 0.28},10 L${wBahu * 0.36},${hBadan - 1} Q0,${hBadan + 3} ${-wBahu * 0.36},${hBadan - 1} Z" fill="${warnaCelemek}" stroke="${warnaGaris}" stroke-width="${Math.max(1.8, tebal * 0.72)}" stroke-linejoin="round"/>
          <rect x="${-wBahu * 0.17}" y="${Math.round(hBadan * 0.5)}" width="${wBahu * 0.34}" height="${Math.round(hBadan * 0.28)}" rx="3" fill="rgba(255,255,255,0.28)" stroke="${warnaGaris}" stroke-width="1.5"/>
        </g>
      `;
    } else if (bajuAktif === 'hoodie' || bajuAktif === 'jaket-hoodie') {
      motifBaju = `
        <g data-bagian="baju-hoodie">
          <path d="M-12,2 Q0,11 12,2 Q8,8 0,9 Q-8,8 -12,2 Z" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="1.8"/>
          <line x1="-4" y1="9" x2="-4" y2="19" stroke="#FFFDF7" stroke-width="2" stroke-linecap="round"/>
          <line x1="4" y1="9" x2="4" y2="19" stroke="#FFFDF7" stroke-width="2" stroke-linecap="round"/>
          <path d="M${-wBahu * 0.28},${Math.round(hBadan * 0.56)} H${wBahu * 0.28} L${wBahu * 0.33},${Math.round(hBadan * 0.85)} H${-wBahu * 0.33} Z" fill="rgba(255,255,255,0.22)" stroke="${warnaGaris}" stroke-width="1.6"/>
        </g>
      `;
    } else if (bajuAktif === 'seragam-sekolah' || bajuAktif.startsWith('seragam')) {
      motifBaju = `
        <g data-bagian="baju-seragam">
          <rect x="${-wBahu * 0.42}" y="2" width="${wBahu * 0.84}" height="${Math.round(hBadan * 0.54)}" rx="8" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="1.8"/>
          <polygon points="-3,4 3,4 4,17 0,21 -4,17" fill="${warnaBaju}" stroke="${warnaGaris}" stroke-width="1.5"/>
        </g>
      `;
    } else if (bajuAktif === 'jas-lab' || bajuAktif === 'jas-lab-dokter') {
      motifBaju = `
        <g data-bagian="baju-jas-lab">
          <path d="M-9,1 L-2,16 L0,4 L2,16 L9,1" fill="none" stroke="${warnaGaris}" stroke-width="2" stroke-linejoin="round"/>
          <line x1="0" y1="14" x2="0" y2="${hBadan - 2}" stroke="${warnaGaris}" stroke-width="1.8"/>
          <path d="M-11,4 Q-13,18 0,20 Q13,18 11,4" fill="none" stroke="${warnaAksen}" stroke-width="2.4" stroke-linecap="round"/>
        </g>
      `;
    } else if (bajuAktif === 'kemeja' || bajuAktif === 'kemeja-rapi') {
      motifBaju = `
        <g data-bagian="baju-kemeja">
          <polygon points="-9,2 -2,9 -7,12" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="1.5"/>
          <polygon points="9,2 2,9 7,12" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="1.5"/>
          <line x1="0" y1="8" x2="0" y2="${hBadan - 4}" stroke="${warnaGaris}" stroke-width="1.8"/>
        </g>
      `;
    } else if (bajuAktif === 'jaket' || bajuAktif.includes('jas') || bajuAktif.includes('setelan') || bajuAktif.includes('blazer')) {
      motifBaju = `
        <g data-bagian="baju-jaket">
          <polygon points="-8,2 8,2 3,${hBadan - 6} -3,${hBadan - 6}" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="1.6"/>
          <polygon points="-3,4 3,4 2,18 0,21 -2,18" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="1.4"/>
        </g>
      `;
    } else if (bajuAktif === 'baju-adat' || bajuAktif.includes('batik')) {
      motifBaju = `
        <g data-bagian="baju-adat">
          <circle cx="-6" cy="14" r="3" fill="${warnaAksen}"/>
          <circle cx="7" cy="24" r="3" fill="${warnaAksen}"/>
          <path d="M-12,28 Q0,20 12,28" fill="none" stroke="${warnaAksen}" stroke-width="2.4" stroke-linecap="round"/>
        </g>
      `;
    } else if (bajuAktif.includes('garis')) {
      motifBaju = `<line x1="${-wBahu * 0.36}" y1="16" x2="${wBahu * 0.36}" y2="16" stroke="#FFFFFF" stroke-width="3"/>`;
    } else {
      // Detail baju kasual: kerah hangat, saku kecil di dada, & lipatan kain halus (identik Kiko!)
      motifBaju = `
        <g data-bagian="detail-baju">
          <path d="M-9,2 Q0,10 9,2 L6,7 Q0,11 -6,7 Z" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="${Math.max(1.4, tebal * 0.65).toFixed(2)}" stroke-linejoin="round"/>
          <path d="M5,${Math.round(hBadan * 0.28)} h9 v7 q0,4 -4.5,4 q-4.5,0 -4.5,-4 z" fill="rgba(255,253,247,0.34)" stroke="${warnaGaris}" stroke-width="${Math.max(1.3, tebal * 0.6).toFixed(2)}" stroke-linejoin="round"/>
          <path d="M${(-wBahu * 0.26).toFixed(1)},${Math.round(hBadan * 0.68)} Q${(-wBahu * 0.14).toFixed(1)},${Math.round(hBadan * 0.73)} ${(-wBahu * 0.04).toFixed(1)},${Math.round(hBadan * 0.69)}" fill="none" stroke="${warnaGaris}" stroke-width="${Math.max(1.2, tebal * 0.55).toFixed(2)}" stroke-linecap="round" opacity="0.6"/>
          <path d="M${(wBahu * 0.1).toFixed(1)},${Math.round(hBadan * 0.72)} Q${(wBahu * 0.2).toFixed(1)},${Math.round(hBadan * 0.75)} ${(wBahu * 0.28).toFixed(1)},${Math.round(hBadan * 0.71)}" fill="none" stroke="${warnaGaris}" stroke-width="${Math.max(1.2, tebal * 0.55).toFixed(2)}" stroke-linecap="round" opacity="0.5"/>
        </g>
      `;
    }
  }

  const aksesoriAktif = b.aksesori || r.aksesori || 'tanpa-aksesori';
  let aksesoriBadanSvg = '';
  if (aksesoriAktif === 'tas-ransel') {
    aksesoriBadanSvg += `
      <line x1="${-wBahu * 0.28}" y1="3" x2="${-wBahu * 0.28}" y2="${hBadan * 0.68}" stroke="${warnaGaris}" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="${wBahu * 0.28}" y1="3" x2="${wBahu * 0.28}" y2="${hBadan * 0.68}" stroke="${warnaGaris}" stroke-width="2.5" stroke-linecap="round"/>
    `;
  } else if (aksesoriAktif === 'syal') {
    aksesoriBadanSvg += `
      <g data-bagian="syal">
        <rect x="${-wBahu * 0.34}" y="-3" width="${wBahu * 0.68}" height="9" rx="4" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="2"/>
        <path d="M4,5 L12,5 L14,21 L6,18 Z" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="1.8" stroke-linejoin="round"/>
      </g>
    `;
  } else if (aksesoriAktif === 'name-tag') {
    aksesoriBadanSvg += `
      <g data-bagian="name-tag">
        <rect x="-14" y="13" width="11" height="7" rx="1.5" fill="#FDE047" stroke="${warnaGaris}" stroke-width="1.5"/>
        <line x1="-12" y1="16.5" x2="-5" y2="16.5" stroke="${warnaGaris}" stroke-width="1.2"/>
      </g>
    `;
  }

  const jamTanganSvg =
    aksesoriAktif === 'jam-tangan' || aksesoriAktif === 'jam-tangan-besar'
      ? `<rect data-bagian="jam-tangan" x="-3.8" y="${pLengan * 0.34}" width="7.6" height="4.5" rx="1.5" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="1.5"/>`
      : '';

  const kakiSvg =
    pKaki === 0
      ? ''
      : `
      <g data-bagian="kaki-kiri" class="sendi-pinggul-kiri" transform="translate(${-wBahu * 0.24}, ${hBadan - 2}) rotate(${sendi.pinggulKiri.toFixed(1)})">
        <circle cx="0" cy="0" r="${(tebal * 0.55).toFixed(2)}" fill="${warnaGaris}"/>
        <line x1="0" y1="0" x2="0" y2="${pKaki * 0.55}" stroke="${warnaGaris}" stroke-width="${tebal + 1}" stroke-linecap="round"/>
        <circle cx="0" cy="${pKaki * 0.55}" r="${(tebal * 0.54).toFixed(2)}" fill="${warnaGaris}"/>
        <g class="sendi-lutut-kiri" transform="translate(0, ${pKaki * 0.55}) rotate(${sendi.lututKiri.toFixed(1)})">
          <line x1="0" y1="0" x2="0" y2="${pKaki * 0.48}" stroke="${warnaGaris}" stroke-width="${tebal + 1}" stroke-linecap="round"/>
          <g class="sendi-pergelangan-kaki-kiri" transform="translate(0, ${pKaki * 0.48}) rotate(${Number(sendi.pergelanganKakiKiri || 0).toFixed(1)})">
            <ellipse cx="4" cy="0" rx="6.5" ry="3.8" fill="${warnaGaris}"/>
          </g>
        </g>
      </g>
      <g data-bagian="kaki-kanan" class="sendi-pinggul-kanan" transform="translate(${wBahu * 0.24}, ${hBadan - 2}) rotate(${sendi.pinggulKanan.toFixed(1)})">
        <circle cx="0" cy="0" r="${(tebal * 0.55).toFixed(2)}" fill="${warnaGaris}"/>
        <line x1="0" y1="0" x2="0" y2="${pKaki * 0.55}" stroke="${warnaGaris}" stroke-width="${tebal + 1}" stroke-linecap="round"/>
        <circle cx="0" cy="${pKaki * 0.55}" r="${(tebal * 0.54).toFixed(2)}" fill="${warnaGaris}"/>
        <g class="sendi-lutut-kanan" transform="translate(0, ${pKaki * 0.55}) rotate(${sendi.lututKanan.toFixed(1)})">
          <line x1="0" y1="0" x2="0" y2="${pKaki * 0.48}" stroke="${warnaGaris}" stroke-width="${tebal + 1}" stroke-linecap="round"/>
          <g class="sendi-pergelangan-kaki-kanan" transform="translate(0, ${pKaki * 0.48}) rotate(${Number(sendi.pergelanganKakiKanan || 0).toFixed(1)})">
            <ellipse cx="4" cy="0" rx="6.5" ry="3.8" fill="${warnaGaris}"/>
          </g>
        </g>
      </g>
    `;

  const tanganSvg = `
    <g data-bagian="lengan-kiri" class="sendi-bahu-kiri" transform="translate(${-wBahu * 0.44}, 8) rotate(${sendi.bahuKiri.toFixed(1)})">
      <circle cx="0" cy="0" r="${(tebal * 0.5).toFixed(2)}" fill="${warnaGaris}"/>
      <line x1="0" y1="0" x2="0" y2="${pLengan * 0.55}" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linecap="round"/>
      <circle cx="0" cy="${pLengan * 0.55}" r="${(tebal * 0.48).toFixed(2)}" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="1.2"/>
      <g class="sendi-siku-kiri" transform="translate(0, ${pLengan * 0.55}) rotate(${sendi.sikuKiri.toFixed(1)})">
        <line x1="0" y1="0" x2="0" y2="${pLengan * 0.5}" stroke="${warnaKulit}" stroke-width="${tebal + 0.5}" stroke-linecap="round"/>
        <g class="sendi-pergelangan-tangan-kiri" transform="translate(0, ${pLengan * 0.5}) rotate(${Number(sendi.pergelanganKiri || 0).toFixed(1)})">
          <circle cx="0" cy="0" r="4.2" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="2"/>
        </g>
      </g>
    </g>
    <g data-bagian="lengan-kanan" class="sendi-bahu-kanan" transform="translate(${wBahu * 0.44}, 8) rotate(${sendi.bahuKanan.toFixed(1)})">
      <circle cx="0" cy="0" r="${(tebal * 0.5).toFixed(2)}" fill="${warnaGaris}"/>
      <line x1="0" y1="0" x2="0" y2="${pLengan * 0.55}" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linecap="round"/>
      <circle cx="0" cy="${pLengan * 0.55}" r="${(tebal * 0.48).toFixed(2)}" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="1.2"/>
      <g class="sendi-siku-kanan" transform="translate(0, ${pLengan * 0.55}) rotate(${sendi.sikuKanan.toFixed(1)})">
        <line x1="0" y1="0" x2="0" y2="${pLengan * 0.5}" stroke="${warnaKulit}" stroke-width="${tebal + 0.5}" stroke-linecap="round"/>
        ${jamTanganSvg}
        <g class="sendi-pergelangan-tangan-kanan" transform="translate(0, ${pLengan * 0.5}) rotate(${Number(sendi.pergelanganKanan || 0).toFixed(1)})">
          <circle cx="0" cy="0" r="4.2" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="2"/>
          <g transform="translate(0, ${sendi.barangJatuhY.toFixed(1)}) rotate(${sendi.barangJatuhRot.toFixed(1)})">
            ${gambarPropertiTangan(propertiTangan, aksesoriAktif, warnaAksen, warnaGaris)}
          </g>
        </g>
      </g>
    </g>
  `;

  const helmAstronotSvg = opsi.helmAstronot
    ? ambilAtauBuatCacheStatis(`hlm|${warnaGaris}|${warnaAksen}|${tebal.toFixed(2)}`, () => `
      <g data-bagian="helm-astronot" pointer-events="none">
        <circle cx="0" cy="-4" r="31.5" fill="rgba(186, 230, 253, 0.22)" stroke="${warnaGaris}" stroke-width="${tebal.toFixed(2)}"/>
        <circle cx="0" cy="-4" r="28.5" fill="none" stroke="#E0F2FE" stroke-width="1.8" opacity="0.65"/>
        <path d="M-21,-17 Q-13,-28 2,-28" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity="0.88"/>
        <circle cx="9" cy="-25" r="2.2" fill="#FFFFFF" opacity="0.88"/>
        <ellipse cx="0" cy="24.5" rx="19" ry="5" fill="#F8FAFC" stroke="${warnaGaris}" stroke-width="${Math.max(2.2, tebal * 0.8).toFixed(2)}"/>
        <ellipse cx="0" cy="24.5" rx="12" ry="2.4" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="1.6"/>
      </g>
    `)
    : '';

  const modelKacamata =
    (b.mata && b.mata.startsWith('kacamata'))
      ? b.mata
      : (r.mata && r.mata.startsWith('kacamata'))
        ? r.mata
        : aksesoriAktif.includes('kacamata')
          ? aksesoriAktif
          : '';

  const pupilX = !kurangiGerak && !modeHemat ? Math.sin(waktu * 0.75 + seedTokoh * 1.4) * 1.1 : 0;
  const pupilY = !kurangiGerak && !modeHemat ? Math.cos(waktu * 0.55 + seedTokoh * 0.9) * 0.6 : 0;
  const rambutAyun = !kurangiGerak && !modeHemat ? Number(sendi.rambutAyun || 0) : 0;
  const pakaianAyun = !kurangiGerak && !modeHemat ? Number(sendi.pakaianAyun || 0) : 0;

  const kepalaSvg = `
    <g class="sendi-leher" transform="translate(0, -22) rotate(${sendi.leher.toFixed(1)})">
      ${gambarTelinga(telingaAktif, warnaKulit, warnaTelingaDalam, warnaGaris, tebal, sendi)}
      ${gambarKepala(b.kepala || r.kepala, warnaKulit, warnaGaris, tebal)}
      ${gambarMata(fInfo.mata, warnaGaris, kedip, warnaKulit, ekspresiParams, pupilX, pupilY)}
      ${gambarAlis(fInfo.alis, warnaGaris, ekspresiParams)}
      ${gambarMulut(fInfo.mulut, warnaGaris, bicara, bentukMulut, b.mulut, viseme)}
      ${gambarAksenEkspresi(ekspresi, warnaGaris, r.hidung, waktu, b.mulut)}
      <g data-bagian="rambut-gerak" transform="rotate(${rambutAyun.toFixed(2)} 0 -10)">
        ${gambarRambutDanTopi(b.rambut || r.rambut, warnaRambut, warnaAksen, warnaGaris, tebal, sendi.ledNyala ?? 1)}
      </g>
      ${gambarKacamataOverlay(modelKacamata, warnaGaris, warnaAksen)}
      ${gambarAksesoriKepala(aksesoriAktif, warnaAksen, warnaGaris, tebal)}
      ${helmAstronotSvg}
    </g>
  `;

  // Bayangan lembut dua lapis di bawah kaki (selalu menapak di BASE_KAKI_Y)
  const bayanganY = pKaki === 0 ? kakiY : BASE_KAKI_Y;
  const lompatTinggi = Math.max(0, -sendi.badanY);
  const rxBayangan = Math.max(11, 24 - lompatTinggi * 0.35);
  const opBayangan = Math.max(0.14, 0.34 - lompatTinggi * 0.008);
  const bayanganSvg = opsi.tanpaBayangan
    ? ''
    : `
      <g data-bagian="bayangan-lantai">
        <ellipse cx="${sendi.xOffset.toFixed(1)}" cy="${(bayanganY + 1).toFixed(1)}" rx="${(rxBayangan * 1.28).toFixed(1)}" ry="7.2" fill="${warnaGaris}" opacity="${(opBayangan * 0.42).toFixed(2)}"/>
        <ellipse cx="${sendi.xOffset.toFixed(1)}" cy="${bayanganY.toFixed(1)}" rx="${rxBayangan.toFixed(1)}" ry="4.6" fill="${warnaGaris}" opacity="${opBayangan.toFixed(2)}"/>
      </g>
    `;

  // Pivot squash & stretch tepat di garis telapak kaki agar kaki menempel di lantai
  const tfSquash = `translate(0, ${kakiY.toFixed(1)}) scale(${sendi.squashX.toFixed(3)}, ${sendi.stretchY.toFixed(3)}) translate(0, ${(-kakiY).toFixed(1)})`;
  const styleGpu = !opsi.modeRingan && !kurangiGerak && !modeHemat ? ' style="will-change: transform"' : '';

  return `
    ${bayanganSvg}
    <g${styleGpu} transform="translate(${sendi.xOffset.toFixed(2)}, ${(sendi.badanY + offsetLantaiY).toFixed(2)}) ${tfSquash} scale(${hadap}, 1) rotate(${sendi.badanRot.toFixed(2)})">
      ${ekorSvg}
      ${ranselBelakangSvg}
      ${kakiSvg}
      ${bentukBadanSvg}
      <g data-bagian="pakaian-gerak" transform="rotate(${pakaianAyun.toFixed(2)} 0 4)">
        ${motifBaju}
        ${aksesoriBadanSvg}
      </g>
      ${tanganSvg}
      ${kepalaSvg}
    </g>
  `;
}

export function bungkusSvgTokohMandiri(tokoh, opsi = {}) {
  const w = opsi.lebar || 140;
  const h = opsi.tinggi || 170;
  const konten = renderTokohSvg(tokoh, opsi);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-65 -72 130 165" width="${w}" height="${h}" role="img" aria-label="${(tokoh.nama || 'Tokoh').replace(/"/g, '')}">${konten}</svg>`;
}
