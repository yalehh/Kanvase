// Data terpisah: Katalog Efek Suara Prosedural (>= 210 efek), Presets Suasana Berlapis, dan Reverb Ruang.

function slugify(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// 7 kategori utama dengan >= 30 efek per kategori (total > 210 efek)
const GRUP_SFX_DATA = [
  {
    kelompok: 'Klik & Antarmuka',
    sintesis: 'ui',
    durasiDefault: 0.35,
    items: [
      'Klik Tombol', 'Pop Gelembung', 'Notifikasi Lembut', 'Ding Sukses', 'Centang Tugas',
      'Buka Panel', 'Tutup Panel', 'Sorot Pilihan', 'Tarik Lepas', 'Geser Kartu',
      'Klik Kayu Halus', 'Klik Kaca Ringan', 'Sakelar Nyala', 'Sakelar Mati', 'Ketik Mekanik',
      'Ketik Ponsel', 'Pesan Masuk', 'Pesan Terkirim', 'Simpan Berkas', 'Hapus Item',
      'Kunci Terbuka', 'Kunci Terkunci', 'Galat Halus', 'Peringatan Ringan', 'Konfirmasi Oke',
      'Kamera Jepret', 'Fokus Lensa', 'Kalkulator Tik', 'Menu Turun', 'Gulir Roda',
      'Lencana Muncul', 'Koin UI'
    ]
  },
  {
    kelompok: 'Komedi',
    sintesis: 'komedi',
    durasiDefault: 0.55,
    items: [
      'Boing Pegas', 'Plung Lucu', 'Tabrakan Lucu', 'Tawa Penonton', 'Tawa Kartun',
      'Tepuk Tangan Komedi', 'Trombone Sedih', 'Tada Kejutan', 'Plop Kocak', 'Poot Lucu Sopan',
      'Slide Peluit Naik', 'Slide Peluit Turun', 'Bip Sensor Lucu', 'Pusing Berputar', 'Kedip Mata Cepat',
      'Terpeleset Kulit Pisang', 'Jatuh Bantal', 'Kaget Kartun', 'Bell Tinju Komedi', 'Klakson Badut',
      'Ketukan Kepala Kayu', 'Bebek Mainan', 'Suara Menggeliat', 'Gigi Gemeretak', 'Jantung Melompat',
      'Bingung Tanda Tanya', 'Koin Jatuh', 'Pintu Karet Memantul', 'Teriakan Mini Lucu', 'Tutup Panci Jatuh',
      'Hiccup Kartun', 'Kentut Bantal Halus'
    ]
  },
  {
    kelompok: 'Alam',
    sintesis: 'alam',
    durasiDefault: 1.6,
    items: [
      'Hujan Ringan', 'Hujan Sedang', 'Hujan Deras', 'Angin Sejuk', 'Angin Kencang',
      'Gemericik Sungai', 'Arus Sungai Deras', 'Jangkrik Malam', 'Burung Pagi', 'Kicau Burung Hutan',
      'Ombak Pantai', 'Ombak Karang', 'Daun Bergoyang', 'Ranting Patah', 'Guntur Jauh',
      'Petir Menggelegar', 'Api Unggun', 'Tetesan Air Gua', 'Kodok Sawah', 'Cicak Dinding',
      'Ayam Berkokok Pagi', 'Tokek Malam', 'Kambing Mengembik', 'Kucing Mengeong Lembut', 'Anjing Menggonggong Jauh',
      'Air Terjun Jauh', 'Pasir Berdesir', 'Angin Sawah Sore', 'Tetes Embun Daun', 'Gemuruh Hujan Atap Seng',
      'Burung Pipit Sawah'
    ]
  },
  {
    kelompok: 'Suasana Kota Indonesia',
    sintesis: 'kota',
    durasiDefault: 1.4,
    items: [
      'Klakson Motor', 'Klakson Ramah', 'Motor Lewat Gang', 'Motor Ojek Berhenti', 'Azan Jauh',
      'Bedug Masjid Jauh', 'Pedagang Keliling Bakso', 'Tukang Sate Lewat', 'Lonceng Es Krim Keliling', 'Kereta Api Lewat',
      'Palang Kereta Ting-Ting', 'Suasana Pasar Pagi', 'Keramaian Warung', 'Penggorengan Warung', 'Sepeda Lewat Kring',
      'Bel Sepeda Ontel', 'Bajaj Melintas', 'Angkot Ngetem', 'Lampu Merah Perempatan', 'Langkah Kaki Trotoar',
      'Sirine Jauh', 'Dering Telepon Rumah', 'Speaker Pengumuman Kampung', 'Kentongan Ronda Malam', 'Suara Kafe Ramai',
      'Pintu Warung Kayu', 'Kipas Angin Warung', 'Radio Tua Berdesis', 'Hujan di Jalan Aspal', 'Obrolan Teras Sore',
      'Teriakan Tukang Parkir'
    ]
  },
  {
    kelompok: 'Rumah Tangga',
    sintesis: 'rumah',
    durasiDefault: 0.75,
    items: [
      'Dentingan Sendok', 'Minyak Mendesis', 'Pintu Kulkas', 'Air Mendidih', 'Piring Tertata',
      'Blender Singkat', 'Ketukan Talenan', 'Korek Kompor', 'Tuang Minuman', 'Bel Rumah',
      'Jam Dinding Detik', 'Gunting Kertas', 'Pintu Diketuk', 'Pintu Kayu Dibuka', 'Pintu Ditutup Pelan',
      'Kran Air Mengalir', 'Sapu Lantai', 'Sakelar Lampu Dinding', 'Ketel Uap Siul', 'Halaman Buku Dibalik',
      'Pensil Menulis', 'Resleting Tas', 'Laci Meja Dibuka', 'Gelas Kaca Bersentuhan', 'Botol Dibuka Pop',
      'Kipas Angin Berputar', 'Mesin Cuci Berdengung', 'Setrika Uap Desis', 'Gembok Pagar', 'Sendal Jepit Berjalan',
      'Cangkir Diletakkan'
    ]
  },
  {
    kelompok: 'Fantasi & Misteri',
    sintesis: 'fantasi',
    durasiDefault: 1.35,
    items: [
      'Bintang Berkilau', 'Sihir Lonceng Bulan', 'Portal Terbuka', 'Debu Peri Melayang', 'Kunci Ajaib Berputar',
      'Radar Orbit', 'Roket Meluncur', 'Sinyal Alien', 'Pintu Pesawat', 'Scan Komputer',
      'Teleportasi Kilat', 'Bintang Jatuh', 'Denyut Energi', 'Panel Hologram', 'Alarm Stasiun',
      'Pintu Berderit Pelan', 'Langkah Kaki Misterius', 'Angin Lorong Gelap', 'Detak Jantung Tegang', 'Loncatan Waktu',
      'Buku Kuno Terbuka', 'Cahaya Kristal', 'Gema Gua Ajaib', 'Bisikan Angin Malam', 'Lentera Menyala',
      'Aura Magis Halus', 'Gong Misteri', 'Bola Kaca Berpendar', 'Jam Pasir Ajaib', 'Sayap Peri Mengepak',
      'Kilau Bulan Purnama'
    ]
  },
  {
    kelompok: 'Transisi & Aksi',
    sintesis: 'transisi',
    durasiDefault: 0.55,
    items: [
      'Whoosh Cepat', 'Whoosh Halus', 'Swoosh Kain', 'Meluncur Cepat', 'Benturan Ringan',
      'Jatuh Kartun', 'Lompat Tinggi', 'Langkah Lari', 'Ledakan Kartun', 'Sinar Laser',
      'Pukulan Angin', 'Perisai Tangkis', 'Drumroll Tegang', 'Sorak Penonton', 'Tepuk Tangan Ramai',
      'Suspens Naik', 'Napas Lega', 'Kaget Tiba-tiba', 'Haru Lembut', 'Kemenangan Terompet',
      'Transisi Pita Kaset', 'Transisi Glitch Halus', 'Zoom Masuk Cepat', 'Zoom Keluar Cepat', 'Ganti Babak Lonceng',
      'Simbal Naik Halus', 'Ketukan Hitung Mundur', 'Garis Bawah Swoosh', 'Stempel Kertas Cap', 'Kertas Diremas',
      'Tirai Dibuka'
    ]
  }
];

// Alias ID lama agar template & proyek lama tidak pernah putus
const ALIAS_LEGACY = [
  { id: 'ui-tick', sumberNama: 'Jam Dinding Detik', kelompok: 'Rumah Tangga' },
  { id: 'ui-ding', sumberNama: 'Ding Sukses', kelompok: 'Klik & Antarmuka' }
];

export const DAFTAR_EFEK_SUARA_DATA = (() => {
  const list = [];
  const sudahId = new Set();
  let idx = 0;

  for (const grup of GRUP_SFX_DATA) {
    for (const nama of grup.items) {
      const id = `sfx-${slugify(nama)}`;
      if (sudahId.has(id)) continue;
      sudahId.add(id);

      const nadaTinggi = /klik|ding|lonceng|bintang|peri|burung|kaca|kristal|sepeda|es krim|pop|centang/i.test(nama);
      const nadaRendah = /guntur|petir|raksasa|kereta|motor|bedug|gong|drum|jantung|ledakan|ombak/i.test(nama);
      const punyaNoise =
        grup.sintesis === 'alam' ||
        grup.sintesis === 'kota' ||
        /hujan|angin|sungai|ombak|whoosh|swoosh|desis|mendidih|sapu|kertas|pasar|warung|tepuk|tawa|sorak|napas|laser/i.test(nama);

      list.push({
        id,
        nama,
        kelompok: grup.kelompok,
        sintesis: grup.sintesis,
        durasiDefault: grup.durasiDefault,
        jenisGelombang: nadaRendah ? 'triangle' : ['sine', 'triangle', 'square', 'sawtooth'][idx % 4],
        frekAwal: nadaRendah ? 95 + ((idx * 19) % 140) : nadaTinggi ? 520 + ((idx * 53) % 680) : 220 + ((idx * 47) % 480),
        frekAkhir: nadaRendah ? 55 + ((idx * 17) % 110) : nadaTinggi ? 660 + ((idx * 41) % 720) : 160 + ((idx * 37) % 420),
        noise: punyaNoise,
        kataKunci: `${nama.toLowerCase()} ${grup.kelompok.toLowerCase()} ${grup.sintesis}`
      });
      idx++;
    }
  }

  for (const al of ALIAS_LEGACY) {
    if (!sudahId.has(al.id)) {
      const target = list.find((x) => x.nama === al.sumberNama) || list[0];
      list.push({ ...target, id: al.id, alias: true });
      sudahId.add(al.id);
    }
  }

  return list;
})();

export const KELOMPOK_SFX_DATA = ['Semua', ...GRUP_SFX_DATA.map((g) => g.kelompok)];

export const PRESET_REVERB_RUANG = [
  { id: 'kering', nama: 'Kering (Tanpa Ruang)', waktuDetik: 0.05, basah: 0 },
  { id: 'kamar', nama: 'Kamar', waktuDetik: 0.28, basah: 0.14 },
  { id: 'aula', nama: 'Aula', waktuDetik: 0.85, basah: 0.28 },
  { id: 'gua', nama: 'Gua', waktuDetik: 1.45, basah: 0.42 },
  { id: 'lapangan', nama: 'Lapangan Terbuka', waktuDetik: 0.48, basah: 0.1 }
];

export const PRESET_SUASANA_BERLAPIS = [
  {
    id: 'suasana-pasar-pagi',
    nama: 'Pasar Pagi',
    deskripsi: 'Keramaian pasar + ayam berkokok pagi + sepeda lewat.',
    lapisan: [
      { sfxId: 'sfx-suasana-pasar-pagi', volume: 0.52, pan: 0, jedaUlang: 0 },
      { sfxId: 'sfx-ayam-berkokok-pagi', volume: 0.35, pan: -0.45, jedaUlang: 2.8 },
      { sfxId: 'sfx-sepeda-lewat-kring', volume: 0.32, pan: 0.5, jedaUlang: 3.4 }
    ]
  },
  {
    id: 'suasana-hujan-warung',
    nama: 'Hujan di Warung',
    deskripsi: 'Hujan atap seng + minyak mendesis + obrolan warung.',
    lapisan: [
      { sfxId: 'sfx-gemuruh-hujan-atap-seng', volume: 0.48, pan: 0, jedaUlang: 0 },
      { sfxId: 'sfx-keramaian-warung', volume: 0.32, pan: -0.3, jedaUlang: 0.4 },
      { sfxId: 'sfx-minyak-mendesis', volume: 0.28, pan: 0.4, jedaUlang: 2.1 }
    ]
  },
  {
    id: 'suasana-malam-kampung',
    nama: 'Malam Kampung',
    deskripsi: 'Jangkrik malam + kodok sawah + kentongan ronda.',
    lapisan: [
      { sfxId: 'sfx-jangkrik-malam', volume: 0.45, pan: -0.25, jedaUlang: 0 },
      { sfxId: 'sfx-kodok-sawah', volume: 0.35, pan: 0.35, jedaUlang: 1.8 },
      { sfxId: 'sfx-kentongan-ronda-malam', volume: 0.28, pan: 0.55, jedaUlang: 4.0 }
    ]
  },
  {
    id: 'suasana-pagi-sawah',
    nama: 'Pagi di Sawah',
    deskripsi: 'Angin sawah sore/pagi + burung pipit + gemericik sungai.',
    lapisan: [
      { sfxId: 'sfx-angin-sawah-sore', volume: 0.4, pan: 0, jedaUlang: 0 },
      { sfxId: 'sfx-burung-pipit-sawah', volume: 0.38, pan: -0.4, jedaUlang: 1.6 },
      { sfxId: 'sfx-gemericik-sungai', volume: 0.35, pan: 0.35, jedaUlang: 0 }
    ]
  },
  {
    id: 'suasana-perempatan-kota',
    nama: 'Perempatan Kota',
    deskripsi: 'Lampu merah perempatan + motor lewat + klakson ramah.',
    lapisan: [
      { sfxId: 'sfx-lampu-merah-perempatan', volume: 0.46, pan: 0, jedaUlang: 0 },
      { sfxId: 'sfx-motor-lewat-gang', volume: 0.36, pan: -0.5, jedaUlang: 2.2 },
      { sfxId: 'sfx-klakson-ramah', volume: 0.3, pan: 0.45, jedaUlang: 3.1 }
    ]
  },
  {
    id: 'suasana-perpustakaan-malam',
    nama: 'Perpustakaan Malam',
    deskripsi: 'Halaman buku dibalik + jam dinding detik + lonceng bulan halus.',
    lapisan: [
      { sfxId: 'sfx-jam-dinding-detik', volume: 0.3, pan: -0.35, jedaUlang: 0 },
      { sfxId: 'sfx-halaman-buku-dibalik', volume: 0.35, pan: 0.25, jedaUlang: 2.4 },
      { sfxId: 'sfx-sihir-lonceng-bulan', volume: 0.22, pan: 0.45, jedaUlang: 3.6 }
    ]
  }
];
