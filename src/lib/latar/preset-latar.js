// Katalog 105 Preset Latar (5 Ruangan Modular Neo-Brutalist + 100 Latar Tematik Prosedural)

const PRESET_MODULAR = [
  {
    id: 'kamar-belajar-malam',
    nama: 'Kamar Belajar Malam Hari',
    kategori: 'Ruangan Modular',
    temaBentuk: 'modular',
    modular: true,
    warnaUtama: '#F4E8D2',
    warnaLangitBawah: '#EAD7B7',
    warnaAksen: '#F6C85F',
    warnaBukit: '#1F7A8C',
    warnaAwan: '#F4E8D2',
    gerakDefault: 'tidak-ada'
  },
  {
    id: 'kota-malam',
    nama: 'Kota Malam',
    kategori: 'Ruangan Modular',
    temaBentuk: 'modular',
    modular: true,
    warnaUtama: '#181E4B',
    warnaLangitBawah: '#311D5C',
    warnaAksen: '#FF4F8B',
    warnaBukit: '#2A1859',
    warnaAwan: '#F6C85F',
    gerakDefault: 'tidak-ada'
  },
  {
    id: 'taman-kota',
    nama: 'Taman Kota',
    kategori: 'Ruangan Modular',
    temaBentuk: 'modular',
    modular: true,
    warnaUtama: '#BBE6FF',
    warnaLangitBawah: '#E8F7D6',
    warnaAksen: '#F6C85F',
    warnaBukit: '#52B788',
    warnaAwan: '#BEE9FF',
    gerakDefault: 'awan-bergeser'
  },
  {
    id: 'kelas',
    nama: 'Ruang Kelas',
    kategori: 'Ruangan Modular',
    temaBentuk: 'modular',
    modular: true,
    warnaUtama: '#FFF1D0',
    warnaLangitBawah: '#F4E2BC',
    warnaAksen: '#E4572E',
    warnaBukit: '#1E5B42',
    warnaAwan: '#FFF1D0',
    gerakDefault: 'tidak-ada'
  },
  {
    id: 'luar-angkasa',
    nama: 'Luar Angkasa',
    kategori: 'Ruangan Modular',
    temaBentuk: 'modular',
    modular: true,
    warnaUtama: '#0E0B2B',
    warnaLangitBawah: '#1C144E',
    warnaAksen: '#4ADE80',
    warnaBukit: '#160B3B',
    warnaAwan: '#4ADE80',
    gerakDefault: 'debu-emas'
  }
];

const TEMA_PRESET = [
  {
    kategori: 'Alam & Nusantara',
    temaBentuk: 'alam',
    daftar: [
      ['alam-sawah-pagi', 'Sawah Pagi Berkabut', '#FFF3D6', '#FDE68A', '#65A30D', '#3F6212', 'awan-bergeser'],
      ['alam-pegunungan-sejuk', 'Pegunungan Pagi Sejuk', '#DBEAFE', '#E0F2FE', '#0284C7', '#1E3A8A', 'awan-bergeser'],
      ['alam-pantai-tropis', 'Pantai Tropis Pasir Putih', '#BAE6FD', '#FEF3C7', '#0EA5E9', '#0369A1', 'awan-bergeser'],
      ['alam-hutan-bambu', 'Hutan Bambu Rindang', '#DCFCE7', '#BBF7D0', '#16A34A', '#14532D', 'daun-tertiup-angin'],
      ['alam-air-terjun', 'Air Terjun Lembah Hijau', '#CCFBF1', '#E0F2FE', '#0D9488', '#115E59', 'daun-tertiup-angin'],
      ['alam-gunung-bromo', 'Puncak Merapi Saat Fajar', '#FED7AA', '#FECACA', '#EA580C', '#7C2D12', 'awan-bergeser'],
      ['alam-danau-senja', 'Danau Tenang Saat Senja', '#FDE68A', '#FDA4AF', '#E11D48', '#881337', 'awan-dan-daun'],
      ['alam-kebun-teh', 'Kebun Teh Dataran Tinggi', '#D9F99D', '#ECFCCB', '#4D7C0F', '#365314', 'awan-bergeser'],
      ['alam-pulau-karang', 'Pulau Karang Biru Jernih', '#A5F3FC', '#E0F2FE', '#0891B2', '#164E63', 'awan-bergeser'],
      ['alam-sungai-desa', 'Sungai Jernih Pedesaan', '#E0F2FE', '#DCFCE7', '#059669', '#065F46', 'daun-tertiup-angin'],
      ['alam-padang-rumput', 'Padang Savana Keemasan', '#FEF08A', '#FDE68A', '#CA8A04', '#713F12', 'angin-kota'],
      ['alam-hujan-lembah', 'Lembah Hujan Sejuk', '#CBD5E1', '#94A3B8', '#3B82F6', '#1E293B', 'hujan'],
      ['alam-taman-bunga', 'Taman Bunga Musim Semi', '#FCE7F3', '#FEF3C7', '#EC4899', '#15803D', 'kelopak-bunga'],
      ['alam-hutan-pinus', 'Hutan Pinus Berangin', '#E2E8F0', '#DCFCE7', '#15803D', '#064E3B', 'daun-tertiup-angin'],
      ['alam-malam-perkemahan', 'Perkemahan Api Unggun', '#0F172A', '#1E1B4B', '#F97316', '#1E293B', 'kunang-kunang']
    ]
  },
  {
    kategori: 'Kota & Jalanan',
    temaBentuk: 'kota',
    daftar: [
      ['kota-sudirman-pagi', 'Jalan Raya Kota Pagi', '#E0F2FE', '#F8FAFC', '#0284C7', '#334155', 'awan-bergeser'],
      ['kota-pasar-pagi', 'Suasana Pasar Pagi Nusantara', '#FEF3C7', '#FFEDD5', '#D97706', '#78350F', 'tidak-ada'],
      ['kota-stasiun-kereta', 'Peron Stasiun Komuter', '#E2E8F0', '#CBD5E1', '#2563EB', '#1E293B', 'angin-kota'],
      ['kota-halte-sore', 'Halte Bus Senja Jingga', '#FDBA74', '#FB7185', '#7C2D12', '#31102F', 'daun-tertiup-angin'],
      ['kota-gang-kafe', 'Gang Kafe Estetik', '#FBF6EC', '#EADBC8', '#E4572E', '#2B2622', 'tidak-ada'],
      ['kota-jembatan-sungai', 'Jembatan Kota Modern', '#BAE6FD', '#E2E8F0', '#0369A1', '#0F172A', 'awan-bergeser'],
      ['kota-alun-alun', 'Alun-Alun Kota Ramai', '#FEF9C3', '#DCFCE7', '#16A34A', '#1F2937', 'awan-bergeser'],
      ['kota-pelabuhan-senja', 'Pelabuhan Kapal Senja', '#FDE68A', '#FCA5A5', '#0284C7', '#1E293B', 'awan-bergeser'],
      ['kota-trotoar-hujan', 'Trotoar Kota Diguyur Hujan', '#334155', '#1E293B', '#38BDF8', '#0F172A', 'hujan-deras'],
      ['kota-lapangan-basket', 'Lapangan Olahraga Warga', '#FFEDD5', '#FEF3C7', '#EA580C', '#292524', 'angin-kota'],
      ['kota-deretan-ruko', 'Deretan Ruko UMKM Cerah', '#FFFBEB', '#FEF3C7', '#E4572E', '#1F7A8C', 'awan-bergeser'],
      ['kota-taman-bermain', 'Taman Bermain Akhir Pekan', '#E0F2FE', '#FEF08A', '#F43F5E', '#15803D', 'kelopak-bunga'],
      ['kota-atap-gedung', 'Rooftop Kota Malam Hari', '#111827', '#312E81', '#F6C85F', '#09090B', 'kunang-kunang'],
      ['kota-perempatan-senja', 'Persimpangan Kota Hangat', '#FED7AA', '#FDE68A', '#1F7A8C', '#3F3F46', 'angin-kota']
    ]
  },
  {
    kategori: 'Rumah & Interior',
    temaBentuk: 'interior',
    daftar: [
      ['interior-ruang-tamu', 'Ruang Tamu Keluarga Hangat', '#FBF6EC', '#F4EDE4', '#E4572E', '#8C4A27', 'tidak-ada'],
      ['interior-dapur-ibu', 'Dapur Masak Hangat', '#FFFBEB', '#FEF3C7', '#D97706', '#78350F', 'tidak-ada'],
      ['interior-teras-pagi', 'Teras Rumah Pagi Cerah', '#E0F2FE', '#DCFCE7', '#1F7A8C', '#15803D', 'daun-tertiup-angin'],
      ['interior-loteng-rahasia', 'Loteng Kreatif Berjendela', '#1E293B', '#334155', '#F6C85F', '#475569', 'debu-emas'],
      ['interior-perpustakaan', 'Perpustakaan Rak Kayu Klasik', '#F5EFE6', '#EADBC8', '#991B1B', '#451A03', 'debu-emas'],
      ['interior-studio-rekam', 'Studio Podcast & Rekaman', '#18181B', '#27272A', '#E4572E', '#09090B', 'tidak-ada'],
      ['interior-kamar-pagi', 'Kamar Tidur Cahaya Pagi', '#FFFBEB', '#DBEAFE', '#F59E0B', '#1F7A8C', 'debu-emas'],
      ['interior-kerja-minimal', 'Meja Kerja Minimalis', '#F8FAFC', '#E2E8F0', '#0284C7', '#0F172A', 'tidak-ada'],
      ['interior-balkon-senja', 'Balkon Apartemen Senja', '#FDE68A', '#FDA4AF', '#7C3AED', '#1E1B4B', 'angin-kota'],
      ['interior-toko-roti', 'Toko Roti & Kue Manis', '#FFF7ED', '#FFEDD5', '#EA580C', '#7C2D12', 'tidak-ada'],
      ['interior-toko-buku', 'Toko Buku Sudut Jalan', '#FEF9C3', '#FBF6EC', '#1F7A8C', '#451A03', 'tidak-ada'],
      ['interior-bengkel-kreatif', 'Bengkel Kerajinan Tangan', '#FAF3E7', '#EADBC8', '#B45309', '#29170B', 'tidak-ada'],
      ['interior-kafe-kopi', 'Kafe Kopi Hangat Sudut Kota', '#F4EDE4', '#EADBC8', '#9A3412', '#2B2622', 'debu-emas'],
      ['interior-ruang-makan', 'Meja Makan Keluarga', '#FFFDF7', '#FEF3C7', '#E4572E', '#8C4A27', 'tidak-ada']
    ]
  },
  {
    kategori: 'Edukasi & Sains',
    temaBentuk: 'edukasi',
    daftar: [
      ['edu-lab-sains', 'Laboratorium Kimia & Eksperimen', '#EFF6FF', '#DBEAFE', '#2563EB', '#1E3A8A', 'debu-emas'],
      ['edu-museum-sejarah', 'Museum Sejarah & Artefak', '#FAF5EB', '#EADBC8', '#B45309', '#451A03', 'debu-emas'],
      ['edu-planetarium', 'Kubah Planetarium Bintang', '#0B132B', '#1C2541', '#38BDF8', '#09090B', 'kunang-kunang'],
      ['edu-observatorium', 'Observatorium Teleskop Malam', '#0F172A', '#312E81', '#FACC15', '#1E293B', 'kunang-kunang'],
      ['edu-ruang-musik', 'Ruang Latihan Musik & Nada', '#FFFBEB', '#FCE7F3', '#DB2777', '#2B2622', 'tidak-ada'],
      ['edu-studio-seni', 'Studio Lukis & Kanvas', '#FFFDF7', '#FEF08A', '#E4572E', '#1F7A8C', 'tidak-ada'],
      ['edu-perpus-kampus', 'Perpustakaan Modern Kampus', '#F1F5F9', '#E2E8F0', '#0369A1', '#0F172A', 'tidak-ada'],
      ['edu-panggung-teater', 'Panggung Presentasi & Ceramah', '#18181B', '#3F3F46', '#F6C85F', '#7F1D1D', 'debu-emas'],
      ['edu-kelas-alam', 'Kelas Terbuka Bawah Pohon', '#E0F2FE', '#DCFCE7', '#16A34A', '#14532D', 'daun-tertiup-angin'],
      ['edu-galeri-pameran', 'Galeri Karya & Poster', '#FFFFFF', '#F4F4F5', '#18181B', '#52525B', 'tidak-ada'],
      ['edu-ruang-komputer', 'Ruang Coding & Teknologi', '#09090B', '#18181B', '#22C55E', '#0F172A', 'tidak-ada'],
      ['edu-bengkel-robot', 'Bengkel Perakitan Robot', '#E2E8F0', '#CBD5E1', '#F97316', '#1E293B', 'tidak-ada'],
      ['edu-papan-kapur', 'Papan Tulis Kapur Klasik', '#1E3A2F', '#14532D', '#FDE047', '#064E3B', 'debu-emas'],
      ['edu-meja-riset', 'Meja Riset Peta & Kompas', '#FAF0CA', '#EADBC8', '#B45309', '#3E271A', 'tidak-ada']
    ]
  },
  {
    kategori: 'Budaya & Sejarah',
    temaBentuk: 'budaya',
    daftar: [
      ['budaya-candi-pagi', 'Pelataran Candi Batu Pagi', '#FFEDD5', '#FED7AA', '#B45309', '#57534E', 'awan-bergeser'],
      ['budaya-pendopo-joglo', 'Pendopo Rumah Joglo Klasik', '#FBF6EC', '#EADBC8', '#8C4A27', '#3E271A', 'daun-tertiup-angin'],
      ['budaya-rumah-gadang', 'Latar Rumah Gadang Minang', '#FEF3C7', '#DCFCE7', '#B91C1C', '#78350F', 'awan-bergeser'],
      ['budaya-keraton-sore', 'Halaman Keraton Senja', '#FDE68A', '#FDBA74', '#92400E', '#451A03', 'daun-tertiup-angin'],
      ['budaya-kampung-batik', 'Kampung Pengrajin Batik', '#FAF3E7', '#FDE68A', '#7C2D12', '#2B1B12', 'tidak-ada'],
      ['budaya-dermaga-pinisi', 'Dermaga Kapal Pinisi', '#BAE6FD', '#FED7AA', '#0369A1', '#78350F', 'awan-bergeser'],
      ['budaya-panggung-wayang', 'Panggung Kelir Wayang Emas', '#2B1B12', '#451A03', '#F6C85F', '#1C1917', 'debu-emas'],
      ['budaya-pasar-terapung', 'Pasar Terapung Sungai Pagi', '#E0F2FE', '#FEF08A', '#E4572E', '#0F766E', 'awan-bergeser'],
      ['budaya-desa-adat', 'Desa Adat Nusantara', '#DCFCE7', '#FEF3C7', '#8C4A27', '#14532D', 'daun-tertiup-angin'],
      ['budaya-gapura-bali', 'Gapura Candi Bentar Bali', '#BAE6FD', '#FFEDD5', '#EA580C', '#44403C', 'kelopak-bunga'],
      ['budaya-tugu-pahlawan', 'Lapangan Tugu Bersejarah', '#DBEAFE', '#FEF3C7', '#DC2626', '#334155', 'awan-bergeser'],
      ['budaya-festival-lampion', 'Festival Lampion Malam', '#1E1B4B', '#312E81', '#F97316', '#0F172A', 'kunang-kunang'],
      ['budaya-lumbung-padi', 'Lumbung Padi & Sawah', '#FEF9C3', '#D9F99D', '#CA8A04', '#4D7C0F', 'angin-kota'],
      ['budaya-kerajaan-klasik', 'Gerbang Istana Kerajaan', '#FDE68A', '#FECACA', '#991B1B', '#451A03', 'kelopak-bunga']
    ]
  },
  {
    kategori: 'Fantasi & Langit',
    temaBentuk: 'fantasi',
    daftar: [
      ['fan-aurora-utara', 'Langit Aurora Hijau & Ungu', '#0F172A', '#312E81', '#34D399', '#1E1B4B', 'kunang-kunang'],
      ['fan-awan-kastil', 'Kastil di Atas Awan Pagi', '#E0F2FE', '#FCE7F3', '#8B5CF6', '#CBD5E1', 'awan-bergeser'],
      ['fan-hutan-kunang', 'Hutan Ajaib Kunang-Kunang', '#064E3B', '#022C22', '#FDE047', '#065F46', 'kunang-kunang'],
      ['fan-padang-bintang', 'Padang Rumput Bintang Jatuh', '#0B132B', '#1E293B', '#F6C85F', '#14532D', 'kunang-kunang'],
      ['fan-planet-merah', 'Permukaan Planet Merah', '#7C2D12', '#9A3412', '#FDBA74', '#431407', 'debu-emas'],
      ['fan-orbit-saturnus', 'Pemandangan Cincin Saturnus', '#1E1B4B', '#09090B', '#38BDF8', '#312E81', 'debu-emas'],
      ['fan-kerajaan-kristal', 'Lembah Kristal Bercahaya', '#ECFEFF', '#E0E7FF', '#06B6D4', '#4F46E5', 'salju-halus'],
      ['fan-senja-pelangi', 'Langit Senja Warna Pelangi', '#FDE68A', '#FBCFE8', '#38BDF8', '#059669', 'awan-bergeser'],
      ['fan-pulau-melayang', 'Pulau Hijau Melayang di Awan', '#BAE6FD', '#E0F2FE', '#10B981', '#0369A1', 'awan-dan-daun'],
      ['fan-taman-sakura', 'Taman Sakura Kelopak Turun', '#FCE7F3', '#FFF1F2', '#F43F5E', '#831843', 'kelopak-bunga'],
      ['fan-bulan-purnama', 'Bukit Bulan Purnama Terang', '#0F172A', '#1E293B', '#FEF08A', '#1E3A8A', 'kunang-kunang'],
      ['fan-fajar-emas', 'Sinar Fajar Keemasan', '#FEF3C7', '#FDBA74', '#E4572E', '#9A3412', 'awan-bergeser'],
      ['fan-nebula-ungu', 'Nebula Galaksi Ungu Neon', '#2E1065', '#4C1D95', '#F472B6', '#1E1B4B', 'debu-emas'],
      ['fan-samudera-salju', 'Puncak Salju Turun Pelan', '#E2E8F0', '#F8FAFC', '#38BDF8', '#475569', 'salju-halus']
    ]
  },
  {
    kategori: 'Studio & Gradien',
    temaBentuk: 'studio',
    daftar: [
      ['std-kertas-hangat', 'Studio Kertas Krem Hangat', '#FBF6EC', '#F4EDE4', '#E4572E', '#2B2622', 'tidak-ada'],
      ['std-terakota', 'Studio Terakota Menyala', '#E4572E', '#C2410C', '#F6C85F', '#7C2D12', 'debu-emas'],
      ['std-teal-cerah', 'Studio Teal Modern', '#1F7A8C', '#0E7490', '#F6C85F', '#0F172A', 'tidak-ada'],
      ['std-mustard-pop', 'Studio Mustard Ceria', '#F6C85F', '#FACC15', '#E4572E', '#2B2622', 'tidak-ada'],
      ['std-arang-gelap', 'Studio Arang Kontras Tinggi', '#1F1B18', '#2C2723', '#F6C85F', '#09090B', 'debu-emas'],
      ['std-pastel-peach', 'Studio Pastel Peach Lembut', '#FFF5F0', '#FFE4E6', '#FB7185', '#431407', 'kelopak-bunga'],
      ['std-mint-segar', 'Studio Hijau Mint Segar', '#ECFDF5', '#D1FAE5', '#10B981', '#064E3B', 'daun-tertiup-angin'],
      ['std-komik-kuning', 'Studio Panel Komik Kuning', '#FEF08A', '#FDE047', '#DC2626', '#18181B', 'angin-kota'],
      ['std-blueprint', 'Studio Blueprint Teknik', '#1E3A8A', '#1D4ED8', '#93C5FD', '#0F172A', 'tidak-ada'],
      ['std-koran-lawas', 'Studio Kertas Koran Vintage', '#F5EFE6', '#E7E5E4', '#44403C', '#1C1917', 'tidak-ada'],
      ['std-neon-cyber', 'Studio Neon Siber Malam', '#09090B', '#18181B', '#38BDF8', '#EC4899', 'angin-kota'],
      ['std-gradien-senja', 'Studio Gradien Senja Hangat', '#FDBA74', '#FB7185', '#7C2D12', '#2B2622', 'awan-bergeser'],
      ['std-gradien-pagi', 'Studio Gradien Langit Pagi', '#BAE6FD', '#FEF3C7', '#0284C7', '#1E3A8A', 'awan-bergeser'],
      ['std-panggung-sorot', 'Studio Panggung Sorot Gelap', '#18181B', '#09090B', '#FACC15', '#27272A', 'debu-emas'],
      ['std-monokrom', 'Studio Monokrom Bersih', '#FFFFFF', '#F4F4F5', '#52525B', '#18181B', 'tidak-ada']
    ]
  }
];

export const PRESET_LATAR = [
  ...PRESET_MODULAR,
  ...TEMA_PRESET.flatMap((grup) =>
    grup.daftar.map(([id, nama, warnaUtama, warnaLangitBawah, warnaAksen, warnaBukit, gerakDefault]) => ({
      id,
      nama,
      kategori: grup.kategori,
      temaBentuk: grup.temaBentuk,
      modular: false,
      warnaUtama,
      warnaLangitBawah,
      warnaAksen,
      warnaBukit,
      warnaAwan: '#FFFDF7',
      gerakDefault
    }))
  )
];

export function ambilPresetLatar(id) {
  return PRESET_LATAR.find((p) => p.id === id) || PRESET_LATAR[0];
}

export function renderOpsiPresetLatarGrouped(terpilihId = 'kamar-belajar-malam') {
  const grupMap = new Map();
  for (const p of PRESET_LATAR) {
    const kat = p.kategori || 'Lainnya';
    if (!grupMap.has(kat)) grupMap.set(kat, []);
    grupMap.get(kat).push(p);
  }
  const adaTerpilih = PRESET_LATAR.some((p) => p.id === terpilihId);
  const target = adaTerpilih ? terpilihId : PRESET_LATAR[0].id;
  return [...grupMap.entries()]
    .map(
      ([kat, list]) =>
        `<optgroup label="${kat} (${list.length})">${list
          .map((l) => `<option value="${l.id}" ${l.id === target ? 'selected' : ''}>${l.nama}</option>`)
          .join('')}</optgroup>`
    )
    .join('');
}
