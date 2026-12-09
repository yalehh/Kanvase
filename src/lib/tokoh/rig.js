// Renderer SVG Rig Tokoh Berlapis dengan Sendi Bernama (leher, bahu, siku, pinggul, lutut)
import { ambilDataSinkron } from '../data-loader.js';
import { evaluasiPosePadaWaktu } from '../pose.js';

const CACHE_TUBUH_MAP = new Map();

function infoTubuh(id) {
  const bagian = ambilDataSinkron('tokoh-bagian');
  if (bagian?.tubuh) {
    for (const t of bagian.tubuh) CACHE_TUBUH_MAP.set(t.id, t);
  }
  return (
    CACHE_TUBUH_MAP.get(id) || {
      id: 'bulat',
      lebarBahu: 40,
      tinggiBadan: 46,
      tebalGaris: 3,
      bentuk: 'bulat',
      kaki: 2
    }
  );
}

function infoEkspresi(ekspresiId, r) {
  const bagian = ambilDataSinkron('tokoh-bagian');
  const eks = bagian?.ekspresi?.find((e) => e.id === ekspresiId);
  if (!eks || ekspresiId === 'bawaan') {
    return {
      mata: r.mata || 'oval-cerah',
      mulut: r.mulut || 'senyum-lebar',
      alis: r.alis || 'lengkung-ramah'
    };
  }
  return eks;
}

function gambarKepala(bentukKepala, warnaKulit, warnaGaris, tebal) {
  switch (bentukKepala) {
    case 'kep-kotak':
    case 'kep-monitor':
    case 'kep-buku':
      return `<rect x="-22" y="-22" width="44" height="42" rx="${bentukKepala === 'kep-monitor' ? 5 : 9}" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
    case 'kep-oval':
    case 'kep-kapsul':
      return `<ellipse cx="0" cy="-1" rx="19" ry="24" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
    case 'kep-lebar':
      return `<ellipse cx="0" cy="0" rx="25" ry="20" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
    case 'kep-segitiga':
      return `<path d="M-21,-16 Q0,-26 21,-16 L13,18 Q0,24 -13,18 Z" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linejoin="round"/>`;
    case 'kep-berlian':
    case 'kep-heksagon':
      return `<polygon points="0,-24 22,-8 16,18 0,24 -16,18 -22,-8" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linejoin="round"/>`;
    case 'kep-bintang':
      return `<polygon points="0,-27 7,-9 26,-9 11,3 17,22 0,11 -17,22 -11,3 -26,-9 -7,-9" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linejoin="round"/>`;
    case 'kep-awan':
      return `<path d="M-18,12 C-28,12 -28,-6 -16,-8 C-14,-22 10,-24 16,-10 C28,-8 28,12 18,12 Z" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
    case 'kep-kucing':
      return `
        <polygon points="-20,-8 -22,-28 -6,-18" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linejoin="round"/>
        <polygon points="20,-8 22,-28 6,-18" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linejoin="round"/>
        <ellipse cx="0" cy="0" rx="22" ry="20" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
      `;
    case 'kep-beruang':
      return `
        <circle cx="-18" cy="-16" r="8" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
        <circle cx="18" cy="-16" r="8" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
        <ellipse cx="0" cy="0" rx="22" ry="20" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
      `;
    default:
      return `<circle cx="0" cy="0" r="22" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
  }
}

function gambarMata(jenisMata, warnaGaris, kedip) {
  if (kedip) {
    return `
      <line x1="-12" y1="-2" x2="-4" y2="-2" stroke="${warnaGaris}" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="4" y1="-2" x2="12" y2="-2" stroke="${warnaGaris}" stroke-width="2.6" stroke-linecap="round"/>
    `;
  }
  switch (jenisMata) {
    case 'garis-bahagia':
      return `
        <path d="M-12,-1 Q-8,-6 -4,-1" fill="none" stroke="${warnaGaris}" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M4,-1 Q8,-6 12,-1" fill="none" stroke="${warnaGaris}" stroke-width="2.5" stroke-linecap="round"/>
      `;
    case 'bulat-kaget':
      return `
        <circle cx="-8" cy="-2" r="5" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="2"/>
        <circle cx="-8" cy="-2" r="2" fill="${warnaGaris}"/>
        <circle cx="8" cy="-2" r="5" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="2"/>
        <circle cx="8" cy="-2" r="2" fill="${warnaGaris}"/>
      `;
    case 'visor-sci-fi':
    case 'lensa-robot':
      return `
        <rect x="-15" y="-6" width="30" height="9" rx="4" fill="#1F7A8C" stroke="${warnaGaris}" stroke-width="2"/>
        <line x1="-10" y1="-2" x2="10" y2="-2" stroke="#F6C85F" stroke-width="2" stroke-linecap="round"/>
      `;
    case 'mata-bintang':
      return `
        <text x="-8" y="2" text-anchor="middle" font-size="11" fill="#F6C85F" stroke="${warnaGaris}" stroke-width="0.6">★</text>
        <text x="8" y="2" text-anchor="middle" font-size="11" fill="#F6C85F" stroke="${warnaGaris}" stroke-width="0.6">★</text>
      `;
    case 'mata-tunggal-cyclops':
      return `
        <circle cx="0" cy="-2" r="7" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="2"/>
        <circle cx="0" cy="-2" r="3" fill="${warnaGaris}"/>
      `;
    case 'mata-spiral':
      return `
        <circle cx="-8" cy="-2" r="4.5" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="2"/>
        <circle cx="-8" cy="-2" r="1.5" fill="${warnaGaris}"/>
        <circle cx="8" cy="-2" r="4.5" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="2"/>
        <circle cx="8" cy="-2" r="1.5" fill="${warnaGaris}"/>
      `;
    case 'kedip-sebelah':
      return `
        <circle cx="-8" cy="-2" r="3.2" fill="${warnaGaris}"/>
        <path d="M4,-2 Q8,-6 12,-2" fill="none" stroke="${warnaGaris}" stroke-width="2.5" stroke-linecap="round"/>
      `;
    case 'mata-melirik-kanan':
      return `
        <circle cx="-8" cy="-2" r="4.5" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="1.8"/>
        <circle cx="-6.2" cy="-2" r="2" fill="${warnaGaris}"/>
        <circle cx="8" cy="-2" r="4.5" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="1.8"/>
        <circle cx="9.8" cy="-2" r="2" fill="${warnaGaris}"/>
      `;
    case 'mata-melirik-kiri':
      return `
        <circle cx="-8" cy="-2" r="4.5" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="1.8"/>
        <circle cx="-9.8" cy="-2" r="2" fill="${warnaGaris}"/>
        <circle cx="8" cy="-2" r="4.5" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="1.8"/>
        <circle cx="6.2" cy="-2" r="2" fill="${warnaGaris}"/>
      `;
    case 'mata-berair':
      return `
        <circle cx="-8" cy="-2" r="3.5" fill="${warnaGaris}"/>
        <circle cx="8" cy="-2" r="3.5" fill="${warnaGaris}"/>
        <circle cx="-9" cy="4" r="2" fill="#60A5FA"/>
        <circle cx="9" cy="4" r="2" fill="#60A5FA"/>
      `;
    default:
      return `
        <ellipse cx="-8" cy="-2" rx="3.4" ry="4.2" fill="${warnaGaris}"/>
        <circle cx="-7" cy="-3.5" r="1.1" fill="#FFFFFF"/>
        <ellipse cx="8" cy="-2" rx="3.4" ry="4.2" fill="${warnaGaris}"/>
        <circle cx="9" cy="-3.5" r="1.1" fill="#FFFFFF"/>
      `;
  }
}

function gambarMulut(jenisMulut, warnaGaris, bukaBicara = 0) {
  if (bukaBicara > 0.25) {
    const ry = 2 + bukaBicara * 4.5;
    return `<ellipse cx="0" cy="10" rx="5.5" ry="${ry.toFixed(1)}" fill="#7F1D1D" stroke="${warnaGaris}" stroke-width="2"/>`;
  }
  switch (jenisMulut) {
    case 'senyum-lebar':
    case 'tawa-terbuka':
      return `<path d="M-8,8 Q0,17 8,8 Z" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="2" stroke-linejoin="round"/>`;
    case 'cemberut':
      return `<path d="M-7,13 Q0,7 7,13" fill="none" stroke="${warnaGaris}" stroke-width="2.4" stroke-linecap="round"/>`;
    case 'o-kaget':
    case 'menguap':
      return `<ellipse cx="0" cy="11" rx="4.5" ry="5.5" fill="#7F1D1D" stroke="${warnaGaris}" stroke-width="2"/>`;
    case 'mulut-datar':
      return `<line x1="-7" y1="10" x2="7" y2="10" stroke="${warnaGaris}" stroke-width="2.4" stroke-linecap="round"/>`;
    case 'seringai-jahil':
      return `<path d="M-7,10 Q2,14 9,7" fill="none" stroke="${warnaGaris}" stroke-width="2.4" stroke-linecap="round"/>`;
    case 'mulut-kucing-w':
      return `<path d="M-7,9 Q-3,13 0,9 Q3,13 7,9" fill="none" stroke="${warnaGaris}" stroke-width="2.2" stroke-linecap="round"/>`;
    case 'paruh-kecil':
      return `<polygon points="-5,8 5,8 0,14" fill="#F59E0B" stroke="${warnaGaris}" stroke-width="1.8" stroke-linejoin="round"/>`;
    default:
      return `<path d="M-7,9 Q0,15 7,9" fill="none" stroke="${warnaGaris}" stroke-width="2.4" stroke-linecap="round"/>`;
  }
}

function gambarAlis(jenisAlis, warnaGaris) {
  switch (jenisAlis) {
    case 'miring-marah':
      return `
        <line x1="-13" y1="-10" x2="-4" y2="-7" stroke="${warnaGaris}" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="4" y1="-7" x2="13" y2="-10" stroke="${warnaGaris}" stroke-width="2.6" stroke-linecap="round"/>
      `;
    case 'miring-sedih':
      return `
        <line x1="-13" y1="-7" x2="-4" y2="-10" stroke="${warnaGaris}" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="4" y1="-10" x2="13" y2="-7" stroke="${warnaGaris}" stroke-width="2.2" stroke-linecap="round"/>
      `;
    case 'naik-sebelah':
      return `
        <line x1="-13" y1="-9" x2="-4" y2="-9" stroke="${warnaGaris}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M4,-11 Q8,-14 13,-10" fill="none" stroke="${warnaGaris}" stroke-width="2.2" stroke-linecap="round"/>
      `;
    case 'tanpa-alis':
      return '';
    default:
      return `
        <path d="M-13,-9 Q-8,-12 -4,-9" fill="none" stroke="${warnaGaris}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M4,-9 Q8,-12 13,-9" fill="none" stroke="${warnaGaris}" stroke-width="2.2" stroke-linecap="round"/>
      `;
  }
}

function gambarRambutDanTopi(rambutId, warnaRambut, warnaAksen, warnaGaris, tebal) {
  if (!rambutId || rambutId === 'botak') return '';
  if (rambutId.includes('hijab') || rambutId.includes('pashmina')) {
    return `
      <path d="M-24,4 C-26,-26 26,-26 24,4 L26,24 Q0,30 -26,24 Z" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="${tebal}" opacity="0.96"/>
      <ellipse cx="0" cy="-1" rx="18" ry="19" fill="none" stroke="${warnaGaris}" stroke-width="${tebal * 0.7}"/>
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
      <circle cx="15" cy="-16" r="5" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="${tebal * 0.8}"/>
    `;
  }
  if (rambutId === 'caping-petani') {
    return `<polygon points="0,-36 -34,-12 34,-12" fill="#E9C46A" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linejoin="round"/>`;
  }
  if (rambutId === 'topi-koki') {
    return `<path d="M-15,-14 L-18,-32 C-18,-40 18,-40 18,-32 L15,-14 Z" fill="#FFFFFF" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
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
      <circle cx="-12" cy="-35" r="3.5" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="2"/>
      <line x1="8" y1="-20" x2="12" y2="-34" stroke="${warnaGaris}" stroke-width="${tebal}"/>
      <circle cx="12" cy="-35" r="3.5" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="2"/>
    `;
  }
  if (rambutId === 'keriting-kribo') {
    return `<circle cx="0" cy="-14" r="24" fill="${warnaRambut}" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
  }
  if (rambutId.includes('panjang')) {
    return `
      <path d="M-23,-4 C-25,-28 25,-28 23,-4 L25,22 L16,22 L16,-8 L-16,-8 L-16,22 L-25,22 Z" fill="${warnaRambut}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
    `;
  }
  if (rambutId === 'kuncir-dua' || rambutId === 'kuncir2') {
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

function gambarAksesori(aksesoriId, warnaAksen, warnaGaris) {
  if (!aksesoriId || aksesoriId === 'tanpa-aksesori') return '';
  if (aksesoriId.includes('kacamata')) {
    const isi = aksesoriId === 'kacamata-hitam' ? '#18181B' : 'rgba(255,255,255,0.25)';
    return `
      <g class="lapisan-kacamata">
        <rect x="-15" y="-7" width="12" height="9" rx="3" fill="${isi}" stroke="${warnaGaris}" stroke-width="2"/>
        <rect x="3" y="-7" width="12" height="9" rx="3" fill="${isi}" stroke="${warnaGaris}" stroke-width="2"/>
        <line x1="-3" y1="-3" x2="3" y2="-3" stroke="${warnaGaris}" stroke-width="2"/>
      </g>
    `;
  }
  if (aksesoriId.includes('headset')) {
    return `
      <path d="M-23,0 A23,23 0 0,1 23,0" fill="none" stroke="${warnaAksen}" stroke-width="4"/>
      <rect x="-26" y="-5" width="7" height="12" rx="3" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="2"/>
      <rect x="19" y="-5" width="7" height="12" rx="3" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="2"/>
    `;
  }
  return '';
}

function gambarAksesoriTangan(aksesoriId, warnaAksen, warnaGaris) {
  if (!aksesoriId || aksesoriId === 'tanpa-aksesori' || aksesoriId.includes('kacamata') || aksesoriId.includes('headset')) {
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

export function renderTokohSvg(tokoh, opsi = {}) {
  const waktu = opsi.waktu || 0;
  const pose = opsi.pose || 'berdiri';
  const aksi = opsi.aksi || 'idle';
  const ekspresi = opsi.ekspresi || tokoh.ekspresiDefault || 'senang';
  const bicara = opsi.bicara || 0;
  const hadap = opsi.hadap === 'kiri' ? -1 : 1;
  const gaya = opsi.gaya || null;

  const r = tokoh.rakitan || {};
  const w = tokoh.warna || {};
  const tInfo = infoTubuh(r.tubuh);
  const fInfo = infoEkspresi(ekspresi, r);

  const warnaKulit = w.kulit || '#C68B59';
  const warnaBaju = w.baju || '#E4572E';
  const warnaRambut = w.rambut || '#2B2622';
  const warnaAksen = w.aksen || '#F6C85F';
  const warnaGaris = gaya?.palet?.garis || w.garis || '#2B2622';
  const tebal = gaya?.tebalGaris || tInfo.tebalGaris || 3;

  const sendi = evaluasiPosePadaWaktu(pose, aksi, waktu, tokoh.kecepatanGerak || 1);
  // Kedip mata tiap 3.8 detik
  const faseKedip = waktu % 3.8;
  const kedip = faseKedip > 3.62;

  const hBadan = tInfo.tinggiBadan;
  const wBahu = tInfo.lebarBahu;
  const pLengan = 24;
  const pKaki = tInfo.kaki === 0 ? 0 : 28;
  const isStick = tInfo.bentuk === 'garis';

  // Bentuk badan utama
  let bentukBadanSvg = '';
  if (isStick) {
    bentukBadanSvg = `<line x1="0" y1="0" x2="0" y2="${hBadan}" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linecap="round"/>`;
  } else if (tInfo.bentuk === 'bulat' || tInfo.bentuk === 'gemuk') {
    bentukBadanSvg = `<ellipse cx="0" cy="${hBadan * 0.5}" rx="${wBahu * 0.56}" ry="${hBadan * 0.52}" fill="${warnaBaju}" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
  } else if (tInfo.bentuk === 'robot') {
    bentukBadanSvg = `
      <rect x="${-wBahu * 0.5}" y="0" width="${wBahu}" height="${hBadan}" rx="6" fill="${warnaBaju}" stroke="${warnaGaris}" stroke-width="${tebal}"/>
      <rect x="${-wBahu * 0.28}" y="10" width="${wBahu * 0.56}" height="14" rx="3" fill="${warnaAksen}" stroke="${warnaGaris}" stroke-width="1.8"/>
    `;
  } else if (tInfo.bentuk === 'melayang') {
    bentukBadanSvg = `<path d="M${-wBahu * 0.45},0 L${wBahu * 0.45},0 L${wBahu * 0.52},${hBadan} Q0,${hBadan - 10} ${-wBahu * 0.52},${hBadan} Z" fill="${warnaBaju}" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linejoin="round"/>`;
  } else if (tInfo.bentuk === 'hewan4') {
    bentukBadanSvg = `<ellipse cx="-8" cy="${hBadan * 0.65}" rx="${wBahu * 0.62}" ry="${hBadan * 0.38}" fill="${warnaBaju}" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
  } else {
    bentukBadanSvg = `<rect x="${-wBahu * 0.44}" y="0" width="${wBahu * 0.88}" height="${hBadan}" rx="12" fill="${warnaBaju}" stroke="${warnaGaris}" stroke-width="${tebal}"/>`;
  }

  // Detail motif pakaian ringan (batik / jas / celemek / garis)
  let motifBaju = '';
  if (!isStick) {
    if ((r.pakaian || '').includes('celemek')) {
      const warnaCelemek = (r.pakaian || '').includes('kuning') ? '#F6C85F' : warnaAksen;
      motifBaju = `
        <g class="lapisan-celemek">
          <rect x="${-wBahu * 0.25}" y="1" width="4.5" height="12" rx="2" fill="${warnaCelemek}" stroke="${warnaGaris}" stroke-width="1.6"/>
          <rect x="${wBahu * 0.25 - 4.5}" y="1" width="4.5" height="12" rx="2" fill="${warnaCelemek}" stroke="${warnaGaris}" stroke-width="1.6"/>
          <path d="M${-wBahu * 0.28},10 L${wBahu * 0.28},10 L${wBahu * 0.36},${hBadan - 1} Q0,${hBadan + 3} ${-wBahu * 0.36},${hBadan - 1} Z" fill="${warnaCelemek}" stroke="${warnaGaris}" stroke-width="${Math.max(1.8, tebal * 0.72)}" stroke-linejoin="round"/>
          <rect x="${-wBahu * 0.17}" y="${Math.round(hBadan * 0.5)}" width="${wBahu * 0.34}" height="${Math.round(hBadan * 0.28)}" rx="3" fill="rgba(255,255,255,0.28)" stroke="${warnaGaris}" stroke-width="1.5"/>
        </g>
      `;
    } else if ((r.pakaian || '').includes('batik')) {
      motifBaju = `<circle cx="-5" cy="18" r="3" fill="${warnaAksen}"/><circle cx="6" cy="28" r="3" fill="${warnaAksen}"/>`;
    } else if ((r.pakaian || '').includes('jas') || (r.pakaian || '').includes('setelan')) {
      motifBaju = `<line x1="0" y1="2" x2="0" y2="${hBadan - 4}" stroke="${warnaGaris}" stroke-width="2"/>`;
    } else if ((r.pakaian || '').includes('garis')) {
      motifBaju = `<line x1="${-wBahu * 0.36}" y1="16" x2="${wBahu * 0.36}" y2="16" stroke="#FFFFFF" stroke-width="3"/>`;
    }
  }

  const kakiSvg =
    pKaki === 0
      ? ''
      : `
      <g class="sendi-pinggul-kiri" transform="translate(${-wBahu * 0.24}, ${hBadan - 2}) rotate(${sendi.pinggulKiri})">
        <line x1="0" y1="0" x2="0" y2="${pKaki * 0.55}" stroke="${warnaGaris}" stroke-width="${tebal + 1}" stroke-linecap="round"/>
        <g class="sendi-lutut-kiri" transform="translate(0, ${pKaki * 0.55}) rotate(${sendi.lututKiri})">
          <line x1="0" y1="0" x2="0" y2="${pKaki * 0.48}" stroke="${warnaGaris}" stroke-width="${tebal + 1}" stroke-linecap="round"/>
          <ellipse cx="4" cy="${pKaki * 0.48}" rx="6" ry="3.5" fill="${warnaGaris}"/>
        </g>
      </g>
      <g class="sendi-pinggul-kanan" transform="translate(${wBahu * 0.24}, ${hBadan - 2}) rotate(${sendi.pinggulKanan})">
        <line x1="0" y1="0" x2="0" y2="${pKaki * 0.55}" stroke="${warnaGaris}" stroke-width="${tebal + 1}" stroke-linecap="round"/>
        <g class="sendi-lutut-kanan" transform="translate(0, ${pKaki * 0.55}) rotate(${sendi.lututKanan})">
          <line x1="0" y1="0" x2="0" y2="${pKaki * 0.48}" stroke="${warnaGaris}" stroke-width="${tebal + 1}" stroke-linecap="round"/>
          <ellipse cx="4" cy="${pKaki * 0.48}" rx="6" ry="3.5" fill="${warnaGaris}"/>
        </g>
      </g>
    `;

  const tanganSvg = `
    <g class="sendi-bahu-kiri" transform="translate(${-wBahu * 0.44}, 8) rotate(${sendi.bahuKiri})">
      <line x1="0" y1="0" x2="0" y2="${pLengan * 0.55}" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linecap="round"/>
      <g class="sendi-siku-kiri" transform="translate(0, ${pLengan * 0.55}) rotate(${sendi.sikuKiri})">
        <line x1="0" y1="0" x2="0" y2="${pLengan * 0.5}" stroke="${warnaKulit}" stroke-width="${tebal + 0.5}" stroke-linecap="round"/>
        <circle cx="0" cy="${pLengan * 0.5}" r="4" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="1.8"/>
      </g>
    </g>
    <g class="sendi-bahu-kanan" transform="translate(${wBahu * 0.44}, 8) rotate(${sendi.bahuKanan})">
      <line x1="0" y1="0" x2="0" y2="${pLengan * 0.55}" stroke="${warnaGaris}" stroke-width="${tebal}" stroke-linecap="round"/>
      <g class="sendi-siku-kanan" transform="translate(0, ${pLengan * 0.55}) rotate(${sendi.sikuKanan})">
        <line x1="0" y1="0" x2="0" y2="${pLengan * 0.5}" stroke="${warnaKulit}" stroke-width="${tebal + 0.5}" stroke-linecap="round"/>
        <circle cx="0" cy="${pLengan * 0.5}" r="4" fill="${warnaKulit}" stroke="${warnaGaris}" stroke-width="1.8"/>
        <g transform="translate(0, ${pLengan * 0.5})">${gambarAksesoriTangan(r.aksesori, warnaAksen, warnaGaris)}</g>
      </g>
    </g>
  `;

  const kepalaSvg = `
    <g class="sendi-leher" transform="translate(0, -22) rotate(${sendi.leher})">
      ${gambarKepala(r.kepala, warnaKulit, warnaGaris, tebal)}
      ${gambarMata(fInfo.mata, warnaGaris, kedip)}
      ${gambarAlis(fInfo.alis, warnaGaris)}
      ${gambarMulut(fInfo.mulut, warnaGaris, bicara)}
      ${r.hidung === 'pipi-merah' ? '<circle cx="-13" cy="5" r="3.5" fill="#F87171" opacity="0.5"/><circle cx="13" cy="5" r="3.5" fill="#F87171" opacity="0.5"/>' : ''}
      ${gambarRambutDanTopi(r.rambut, warnaRambut, warnaAksen, warnaGaris, tebal)}
      ${gambarAksesori(r.aksesori, warnaAksen, warnaGaris)}
    </g>
  `;

  return `
    <g transform="translate(0, ${sendi.badanY.toFixed(2)}) scale(${hadap}, 1) rotate(${sendi.badanRot.toFixed(2)})">
      ${kakiSvg}
      ${bentukBadanSvg}
      ${motifBaju}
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
