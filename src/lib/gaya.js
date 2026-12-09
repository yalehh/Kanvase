// Galeri Gaya Visual SVG: 62 gaya dalam 5 kelompok + filter SVG murni
import { bacaPengaturan, tulisPengaturan } from './storage.js';

const DEFINISI_KELOMPOK = [
  {
    kelompok: 'Gambar Tangan',
    latarJenis: 'kertas',
    tipeGaris: 'sketsa',
    tebalGaris: 3,
    getaranGaris: 1.8,
    teksturGrain: 0.1,
    font: 'Caveat',
    item: [
      ['Kertas Hangat & Tinta', '#FBF6EC', '#FFFFFF', '#E4572E', '#1F7A8C', '#F6C85F', '#2B2622'],
      ['Spidol Buku Catatan', '#FFFDF5', '#F3F4F6', '#2563EB', '#EF4444', '#FACC15', '#1E293B'],
      ['Sketsa Pensil Arang', '#F5F2EB', '#EAE6DC', '#52525B', '#71717A', '#D4D4D8', '#18181B'],
      ['Pena Biru Klasik', '#F8FAFC', '#E2E8F0', '#1D4ED8', '#0284C7', '#BAE6FD', '#0F172A'],
      ['Cat Air Senja', '#FFF7ED', '#FFEDD5', '#EA580C', '#DB2777', '#FDE047', '#431407'],
      ['Krayon Warna Ceria', '#FEFCE8', '#FEF9C3', '#DC2626', '#16A34A', '#3B82F6', '#1C1917'],
      ['Tinta Bak Hitam Putih', '#FAFAFA', '#F4F4F5', '#18181B', '#52525B', '#E4E4E7', '#09090B'],
      ['Kapur Papan Tulis', '#1E3A2F', '#274C3E', '#FDE047', '#F87171', '#93C5FD', '#F8FAFC'],
      ['Buku Gambar Anak', '#FFFBEB', '#FEF3C7', '#F97316', '#10B981', '#EC4899', '#292524'],
      ['Arsitek Garis Halus', '#F1F5F9', '#FFFFFF', '#0F766E', '#E11D48', '#F59E0B', '#0F172A'],
      ['Komik Strip Mingguan', '#FFFDF7', '#FEF9C3', '#E11D48', '#0284C7', '#FBBF24', '#111827'],
      ['Komik Koran Tebal', '#F5EFE6', '#EAE0D5', '#D62828', '#003049', '#F77F00', '#14110F'],
      ['Sketsa Kopi Pagi', '#F7EFE5', '#EADBC8', '#78350F', '#B45309', '#FCD34D', '#29170B'],
      ['Kertas Hangat Tinta Lembut', '#FBF6EC', '#FFFDF7', '#DF7A5E', '#5E9FA3', '#F7D774', '#423830']
    ]
  },
  {
    kelompok: 'Potongan Kertas',
    latarJenis: 'lapisan',
    tipeGaris: 'potong',
    tebalGaris: 2.5,
    getaranGaris: 0,
    teksturGrain: 0.14,
    font: 'Bricolage Grotesque',
    item: [
      ['Potongan Kertas Lapis', '#F4EDE4', '#FFFFFF', '#1F7A8C', '#E4572E', '#F6C85F', '#2B2622'],
      ['Origami Terakota', '#FAF3EB', '#F2E5D5', '#C84B31', '#2D4263', '#ECDBBA', '#191919'],
      ['Kolase Majalah Pop', '#FEF2F2', '#FFFFFF', '#E11D48', '#7C3AED', '#FACC15', '#18181B'],
      ['Karton Daur Ulang', '#E8DFD1', '#F5EFE6', '#3A5A40', '#BC6C25', '#DDA15E', '#283618'],
      ['Stiker Pop Cerah', '#FFFFFF', '#FFF7D6', '#FF595E', '#1982C4', '#FFCA3A', '#1B1B1B'],
      ['Diorama Kotak Kertas', '#EDF2F4', '#FFFFFF', '#EF233C', '#2B2D42', '#8D99AE', '#1A1B25'],
      ['Kertas Lipat Pelangi', '#F8FAFC', '#F1F5F9', '#EC4899', '#06B6D4', '#FBBF24', '#0F172A'],
      ['Buletin Dinding Sekolah', '#FDFBF7', '#FEF3C7', '#059669', '#D97706', '#2563EB', '#1F2937'],
      ['Kartu Pos Tropis', '#ECFDF5', '#D1FAE5', '#0D9488', '#F43F5E', '#FBBF24', '#064E3B'],
      ['Sampul Buku Cerita', '#FFF1F2', '#FFE4E6', '#BE123C', '#0369A1', '#F59E0B', '#1E1B4B'],
      ['Kertas Sobek Editorial', '#FAF9F6', '#EFECE6', '#B91C1C', '#1E3A8A', '#EAB308', '#111827'],
      ['Scrapbook Kenangan', '#FDF4FF', '#FAE8FF', '#A21CAF', '#0E7490', '#FDE047', '#3B0764']
    ]
  },
  {
    kelompok: 'Bentuk Geometris',
    latarJenis: 'geometri',
    tipeGaris: 'tegas',
    tebalGaris: 3.5,
    getaranGaris: 0,
    teksturGrain: 0,
    font: 'Outfit',
    item: [
      ['Geometri Tegas Modern', '#F8FAFC', '#FFFFFF', '#264653', '#2A9D8F', '#E9C46A', '#0F172A'],
      ['Bauhaus Primer', '#F4F1EA', '#FFFFFF', '#D90429', '#00509D', '#FFD100', '#111111'],
      ['Minimalis Dua Warna', '#FFFFFF', '#F3F4F6', '#111827', '#4B5563', '#D1D5DB', '#030712'],
      ['Blok Konstruksi', '#EFF6FF', '#DBEAFE', '#1D4ED8', '#F97316', '#FACC15', '#1E293B'],
      ['Infografis Korporat', '#F8FAFC', '#E2E8F0', '#0F172A', '#0284C7', '#10B981', '#0F172A'],
      ['Neon Gelap Futuristik', '#12151F', '#1C2233', '#38BDF8', '#F472B6', '#FDE047', '#F8FAFC'],
      ['Vektor Datar Bersih', '#FAFAFA', '#F4F4F5', '#6366F1', '#14B8A6', '#F59E0B', '#18181B'],
      ['Isometrik Studio', '#EEF2FF', '#E0E7FF', '#4338CA', '#06B6D4', '#F43F5E', '#1E1B4B'],
      ['Monokrom Kuning Terik', '#18181B', '#27272A', '#FACC15', '#EAB308', '#FEF08A', '#FAFAFA'],
      ['Kartu Aplikasi Cerah', '#F0FDF4', '#DCFCE7', '#15803D', '#0EA5E9', '#F59E0B', '#14532D'],
      ['Kapsul Ruang Angkasa', '#0B132B', '#1C2541', '#5BC0BE', '#FF6B6B', '#FFE66D', '#F8FAFC'],
      ['Grid Swiss Klasik', '#F5F5F4', '#FFFFFF', '#DC2626', '#1C1917', '#F59E0B', '#0C0A09']
    ]
  },
  {
    kelompok: 'Tradisional',
    latarJenis: 'nusantara',
    tipeGaris: 'ukir',
    tebalGaris: 3,
    getaranGaris: 0.6,
    teksturGrain: 0.08,
    font: 'Fraunces',
    item: [
      ['Wayang Siluet Emas', '#2B1B12', '#3E271A', '#F6C85F', '#E4572E', '#FDE68A', '#FBF6EC'],
      ['Batik Sogan Klasik', '#F5E9D4', '#EBD7B7', '#8C4A27', '#3E2723', '#D97706', '#2B1D12'],
      ['Batik Pesisir Cerah', '#FFF8F0', '#FDE8D7', '#C81E4E', '#0E7490', '#F59E0B', '#271A17'],
      ['Tenun Sumba Hangat', '#F7EFE5', '#E6D5C3', '#991B1B', '#1E3A8A', '#D97706', '#1C1917'],
      ['Ukiran Kayu Jepara', '#EFE6DD', '#DFCEBD', '#6D4C41', '#8D6E63', '#FFB300', '#2E1F14'],
      ['Songket Emas Palembang', '#3B0A18', '#581226', '#F6C85F', '#FB7185', '#FDE047', '#FFF1F2'],
      ['Terakota Majapahit', '#FAF0E6', '#F0D9C5', '#B44323', '#2F5249', '#E09F3E', '#2B1D16'],
      ['Lontar Bali Klasik', '#F3E8D2', '#E5D3B3', '#7C2D12', '#115E59', '#CA8A04', '#291D10'],
      ['Pasar Pagi Nusantara', '#FEFCE8', '#FEF08A', '#15803D', '#EA580C', '#0284C7', '#1C1917'],
      ['Pendopo Malam Tenang', '#1C2526', '#273436', '#E9C46A', '#E76F51', '#2A9D8F', '#F4F1DE'],
      ['Keramik Cirebon Biru', '#F0F9FF', '#E0F2FE', '#1E40AF', '#0369A1', '#F59E0B', '#0F172A'],
      ['Anyaman Bambu Desa', '#F9F5EB', '#EAE2CE', '#606C38', '#BC6C25', '#DDA15E', '#283618']
    ]
  },
  {
    kelompok: 'Tekstur Nostalgia',
    latarJenis: 'retro',
    tipeGaris: 'tegas',
    tebalGaris: 3,
    getaranGaris: 0.4,
    teksturGrain: 0.22,
    font: 'Space Mono',
    item: [
      ['Pastel Senja Tenang', '#FDF2F8', '#FCE7F3', '#DB2777', '#7C3AED', '#FBBF24', '#3B0764'],
      ['Retro Tahun 90-an', '#FAF0CA', '#FFFFFF', '#F95738', '#0D3B66', '#EE964B', '#141414'],
      ['Kaset Pita VHS', '#181826', '#26263B', '#FF4D6D', '#00BBF9', '#FEE440', '#F8F9FA'],
      ['Piksel Gim 8-Bit', '#1D2B53', '#29366F', '#FF004D', '#00E436', '#FFEC27', '#FFF1E8'],
      ['Poster Bioskop Lawas', '#F2E8CF', '#E7D8B1', '#BC4749', '#386641', '#F2CC8F', '#2B2D42'],
      ['Majalah Anak 2000-an', '#FFF7ED', '#FFEDD5', '#F97316', '#06B6D4', '#84CC16', '#1E293B'],
      ['Kopi & Piringan Hitam', '#261C15', '#3B2D22', '#D4A373', '#E76F51', '#FAEDCD', '#F5EBE0'],
      ['TV Tabung Sore', '#E5E7EB', '#D1D5DB', '#EF4444', '#2563EB', '#F59E0B', '#111827'],
      ['Stempel Pos Lama', '#F4EFE6', '#E9E0D2', '#9E2A2B', '#335C67', '#E09F3E', '#241E1B'],
      ['Film Seluloid Hangat', '#1E1B18', '#2C2723', '#D8572A', '#F7B538', '#C32F27', '#F4EDE4'],
      ['Kalender Dinding Jadul', '#FFFFFF', '#F3F4F6', '#DC2626', '#16A34A', '#2563EB', '#18181B'],
      ['Kamar Kos Lampu Kuning', '#2B231D', '#3B3027', '#F6C85F', '#E07A5F', '#81B29A', '#FAF0E6'],
      ['Siaran Berita Pagi', '#EFF6FF', '#FFFFFF', '#1E3A8A', '#DC2626', '#FACC15', '#0F172A']
    ]
  }
];

function buatIdGaya(nama) {
  return nama
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export const DAFTAR_GAYA = DEFINISI_KELOMPOK.flatMap((grup) =>
  grup.item.map(([nama, latar, permukaan, utama, sekunder, sorot, garis]) => ({
    id: buatIdGaya(nama),
    nama,
    kelompok: grup.kelompok,
    palet: { latar, permukaan, utama, sekunder, sorot, garis },
    font: grup.font,
    tipeGaris: grup.tipeGaris,
    tebalGaris: grup.tebalGaris,
    getaranGaris: grup.getaranGaris,
    teksturGrain: grup.teksturGrain,
    latarJenis: grup.latarJenis,
    gerak: grup.kelompok === 'Bentuk Geometris' ? 'cepat' : 'halus',
    transisiDefault: grup.kelompok === 'Potongan Kertas' ? 'geser' : 'pudar',
    musikRekomendasi: grup.kelompok === 'Tradisional' ? 'nusantara-pagi-01' : 'ceria-pagi-01'
  }))
);

export const KELOMPOK_GAYA = ['Semua', ...DEFINISI_KELOMPOK.map((g) => g.kelompok)];

export function ambilGaya(id) {
  return DAFTAR_GAYA.find((g) => g.id === id) || DAFTAR_GAYA[0];
}

export function ambilGayaFavorit() {
  const list = bacaPengaturan('gaya-favorit', []);
  return Array.isArray(list) ? list : [];
}

export function toggleGayaFavorit(id) {
  const sekarang = new Set(ambilGayaFavorit());
  if (sekarang.has(id)) sekarang.delete(id);
  else sekarang.add(id);
  const hasil = Array.from(sekarang);
  tulisPengaturan('gaya-favorit', hasil);
  return hasil;
}

export function buatDefsFilterGaya(gaya, modeRingan = false, idSuffix = 'utama') {
  if (modeRingan || !gaya) return '';
  const getar = Number(gaya.getaranGaris || 0);
  const grain = Number(gaya.teksturGrain || 0);

  let defs = '';
  if (getar > 0) {
    defs += `
      <filter id="gaya-getar-${idSuffix}" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" result="noise"/>
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="${getar * 1.4}" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
    `;
  }
  if (grain > 0) {
    defs += `
      <filter id="gaya-grain-${idSuffix}">
        <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" stitchTiles="stitch" result="noise"/>
        <feColorMatrix type="saturate" values="0" in="noise" result="mono"/>
        <feComponentTransfer in="mono" result="halus">
          <feFuncA type="linear" slope="${grain}"/>
        </feComponentTransfer>
      </filter>
    `;
  }
  return defs;
}
