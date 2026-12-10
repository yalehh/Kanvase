// Data Konstan Terpisah: Katalog 15 Preset Latar, Kategori Properti, Pola Permukaan, Slot Tokoh, & Daftar >= 40 Properti per Preset
// Menambah preset atau properti baru cukup menambahkan entri data pada file ini.

export const GRUP_PRESET_LATAR = [
  'Rumah',
  'Usaha dan Tempat Kerja',
  'Luar Ruangan',
  'Budaya dan Kreatif'
];

export const KATEGORI_PROPERTI_LATAR = [
  'Semua',
  'Struktur & Dinding',
  'Furnitur',
  'Pencahayaan',
  'Elektronik & Alat',
  'Dekorasi & Teks',
  'Alam & Hewan',
  'Barang Harian'
];

export const LABEL_LAPISAN_LATAR = {
  FAR: 'Belakang',
  MID: 'Tengah',
  NEAR: 'Depan',
  FOREGROUND: 'Depan'
};

// Helper pembuat objek properti konstan yang ringkas
export function prop(
  id,
  nama,
  kategori,
  lapisan,
  x,
  y,
  bentuk,
  {
    ukuran = 'kecil',
    warnaUtama = '',
    warnaAksen = '',
    animasi = '',
    tempatTokoh = null,
    dapatDigeser = true,
    teksKey = '',
    terkunci = false
  } = {}
) {
  return {
    id,
    nama,
    kategori,
    lapisan,
    lapisanLabel: LABEL_LAPISAN_LATAR[lapisan] || 'Tengah',
    defaultX: x,
    defaultY: y,
    ukuran,
    bentuk,
    warnaUtama,
    warnaAksen,
    animasi,
    tempatTokoh,
    dapatDigeser,
    teksKey,
    terkunci
  };
}

// =========================================================================
// POLA PERMUKAAN PROSEDURAL UNTUK 5 PRESET LAMA (MINIMAL 5 PILIHAN MASING-MASING)
// =========================================================================
export const POLA_PRESET_LAMA = {
  'kamar-belajar-malam': [
    { id: 'bintik', nama: 'Bintik Hangat' },
    { id: 'garis', nama: 'Garis Halus' },
    { id: 'kotak', nama: 'Kotak Kertas' },
    { id: 'bintang', nama: 'Bintang Kecil' },
    { id: 'terrazzo', nama: 'Terrazzo Pastel' }
  ],
  'kota-malam': [
    { id: 'aspal', nama: 'Aspal Kota Halus' },
    { id: 'ubin-geometris', nama: 'Trotoar Kotak' },
    { id: 'bata-ekspos', nama: 'Bata Ekspos Toko' },
    { id: 'panel-hitam', nama: 'Panel Kaca Gedung' },
    { id: 'terrazzo', nama: 'Ubin Stasiun' }
  ],
  'taman-kota': [
    { id: 'rumput-sintetis', nama: 'Rumput Taman Segar' },
    { id: 'batu-alam', nama: 'Batu Setapak Alam' },
    { id: 'kerikil', nama: 'Kerikil Jalan' },
    { id: 'kayu-dek', nama: 'Papan Kayu Taman' },
    { id: 'ubin-teracotta', nama: 'Paving Teracotta' }
  ],
  kelas: [
    { id: 'keramik-putih', nama: 'Keramik Kelas Bersih' },
    { id: 'cat-hijau', nama: 'Dinding Cat Hijau Muda' },
    { id: 'kayu', nama: 'Panel Kayu Klasik' },
    { id: 'wallpaper-garis', nama: 'Wallpaper Garis Rapi' },
    { id: 'tegel-abu', nama: 'Tegel Abu Sekolah' }
  ],
  'luar-angkasa': [
    { id: 'bintang', nama: 'Taburan Bintang' },
    { id: 'panel-hitam', nama: 'Panel Pelat Stasiun' },
    { id: 'ubin-geometris', nama: 'Kisi Modul Antariksa' },
    { id: 'kerikil', nama: 'Debu Regolit Bulan' },
    { id: 'bintik', nama: 'Nebula Berbintik' }
  ]
};

// =========================================================================
// SLOT TAMBAHAN UNTUK 5 PRESET LAMA (MINIMAL 4 SLOT MASING-MASING)
// =========================================================================
export const SLOT_TAMBAHAN_PRESET_LAMA = {
  'kamar-belajar-malam': {
    depan: { id: 'depan', nama: 'Slot Depan (Dekat Kamera)', x: 50, y: 74, hadap: 'kanan' },
    kursi: { id: 'kursi', nama: 'Di Kursi Belajar', x: 64, y: 61, hadap: 'kiri' }
  },
  'kota-malam': {
    depan: { id: 'depan', nama: 'Slot Depan (Trotoar Bawah)', x: 50, y: 74, hadap: 'kanan' },
    bangku: { id: 'bangku', nama: 'Di Bangku Halte Bus', x: 24, y: 63, hadap: 'kanan' }
  },
  'taman-kota': {
    depan: { id: 'depan', nama: 'Slot Depan (Rumput Depan)', x: 50, y: 74, hadap: 'kanan' },
    bangku: { id: 'bangku', nama: 'Di Bangku Taman Kayu', x: 24, y: 63, hadap: 'kanan' }
  },
  kelas: {
    depan: { id: 'depan', nama: 'Slot Depan (Lorong Kelas)', x: 50, y: 74, hadap: 'kanan' },
    bangku: { id: 'bangku', nama: 'Di Bangku Murid', x: 68, y: 64, hadap: 'kiri' }
  },
  'luar-angkasa': {
    depan: { id: 'depan', nama: 'Slot Depan (Tepi Kawah)', x: 50, y: 74, hadap: 'kanan' },
    rover: { id: 'rover', nama: 'Di Dekat Rover Penjelajah', x: 70, y: 64, hadap: 'kiri' }
  }
};
