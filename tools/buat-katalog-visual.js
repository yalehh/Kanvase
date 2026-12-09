// Generator deterministik katalog visual Tahap 7 ke /src/data/katalog-visual.json
import fs from 'fs';
import path from 'path';

const KELOMPOK_IKON = [
  { id: 'panah', nama: 'Panah', bentuk: 'arrow' },
  { id: 'bintang', nama: 'Bintang & Sorot', bentuk: 'star' },
  { id: 'emosi', nama: 'Emosi & Reaksi', bentuk: 'face' },
  { id: 'simbol', nama: 'Simbol & UI', bentuk: 'badge' },
  { id: 'alat', nama: 'Alat & Kerja', bentuk: 'tool' },
  { id: 'makanan', nama: 'Makanan Nusantara', bentuk: 'food' },
  { id: 'transportasi', nama: 'Transportasi', bentuk: 'vehicle' },
  { id: 'alam', nama: 'Alam & Cuaca', bentuk: 'nature' },
  { id: 'bisnis', nama: 'Bisnis & Uang', bentuk: 'chart' },
  { id: 'pendidikan', nama: 'Pendidikan', bentuk: 'book' },
  { id: 'budaya', nama: 'Budaya Nusantara', bentuk: 'nusantara' }
];

const NAMA_BENTUK = {
  panah: ['Kanan Tegas', 'Melengkung Atas', 'Sorot Bawah', 'Putar Balik', 'Dua Arah', 'Kilat Kanan', 'Panah Putus', 'Naik Tren', 'Turun Tajam', 'Melingkar', 'Tunjuk Jari', 'Lengkung Kiri', 'Target Tengah', 'Masuk Kotak', 'Keluar Kotak', 'Loncat Maju', 'Panah Ganda', 'Sudut Tajam', 'Pita Arah', 'Ekspansi', 'Kompas', 'Pin Lokasi', 'Tarik Geser', 'Ketuk Bawah', 'Swipe Kanan', 'Swipe Atas', 'Panah Tebal', 'Panah Komik'],
  bintang: ['Bintang Lima', 'Kilau Empat', 'Ledakan Komik', 'Mahkota', 'Medali Juara', 'Cahaya Sorot', 'Piala', 'Kristal', 'Kembang Api', 'Cahaya Pagi', 'Lencana Baru', 'Halo Lingkar', 'Kilau Tiga', 'Petir Cepat', 'Api Semangat', 'Gemintang', 'Pita Juara', 'Bintang Ganda', 'Konfeti', 'Percikan Emas', 'Tanda Seru', 'Tanda Tanya', 'Sorot Lingkaran', 'Label Panas', 'Top Pick', 'Puncak Gunung', 'Lampu Ide', 'Berkah'],
  emosi: ['Senyum Lebar', 'Kaget Melongo', 'Mikir Keras', 'Tertawa Ngakak', 'Sedih Berkaca', 'Marah Lucu', 'Bangga Mantap', 'Jatuh Cinta', 'Mengantuk Zzz', 'Bingung', 'Semangat', 'Kedip Mata', 'Keringat Dingin', 'Malu Pipi Merah', 'Tenang Damai', 'Sip Jempol', 'Tepuk Tangan', 'Hore Menang', 'Kagum Bintang', 'Curiga', 'Sabar', 'Lega', 'Terkejut Petir', 'Semringah', 'Fokus Penuh', 'Gembira', 'Pusing Bintang', 'Tertarik'],
  simbol: ['Centang Hijau', 'Silang Merah', 'Hati Penuh', 'Kunci Rahasia', 'Gembok Terbuka', 'Bell Notifikasi', 'Simpan Bookmark', 'Bagikan Share', 'Komentar Balon', 'Suka Jempol', 'Jam Pasir', 'Stopwatch', 'Peringatan', 'Info Lingkar', 'Kalender', 'Kamera Video', 'Mikrofon', 'Speaker Keras', 'Mikrofon Mati', 'Tautan Rantai', 'Klip Kertas', 'Perisai Aman', 'Layar Ponsel', 'Baterai Penuh', 'Sinyal WiFi', 'Unduh Cepat', 'Unggah Awan', 'Pengaturan'],
  alat: ['Laptop Kerja', 'Pena Tinta', 'Gunting', 'Kuas Cat', 'Palet Warna', 'Kaca Pembesar', 'Palu Kayu', 'Kunci Pas', 'Penggaris', 'Kopi Panas', 'Buku Catatan', 'Meja Belajar', 'Lampu Meja', 'Kamera Foto', 'Headphone', 'Tripod', 'Mikrofon Meja', 'Jam Alarm', 'Tas Ransel', 'Kotak P3K', 'Senter', 'Papan Klip', 'Folder Berkas', 'Spidol Papan', 'Stabilo', 'Kalkulator', 'Gelas Ukur', 'Kompor Mini'],
  makanan: ['Nasi Goreng', 'Sate Tusuk', 'Bakso Hangat', 'Tempe Goreng', 'Rendang', 'Soto Kuah', 'Es Teh Manis', 'Kopi Tubruk', 'Martabak Manis', 'Pisang Goreng', 'Klepon Hijau', 'Ketupat Lebaran', 'Tumpeng Kuning', 'Mangga Segar', 'Kelapa Muda', 'Durian', 'Kerupuk Kaleng', 'Sambal Ulek', 'Mie Rebus', 'Roti Bakar', 'Jus Alpukat', 'Bubur Ayam', 'Gado-Gado', 'Lemper', 'Onde-Onde', 'Kue Lapis', 'Wedang Jahe', 'Air Putih'],
  transportasi: ['Motor Matic', 'Sepeda Onthel', 'Angkot Kota', 'Kereta Api', 'Bus Trans', 'Becak Kayuh', 'Bajaj Oranye', 'Perahu Layar', 'Kapal Pinisi', 'Pesawat Terbang', 'Mobil Keluarga', 'Truk Logistik', 'Ojek Helm', 'Skuter Listrik', 'MRT Cepat', 'Perahu Klotok', 'Delman Kuda', 'Helikopter', 'Roket Mini', 'Balon Udara', 'Kapal Feri', 'Kano Sungai', 'Pick-up Pasar', 'Gerobak Jualan', 'Taksi', 'KRL Komuter', 'Sepeda Balap', 'Rambu Jalan'],
  alam: ['Matahari Terbit', 'Awan Cerah', 'Hujan Rintik', 'Petir Hujan', 'Pelangi', 'Bulan Sabit', 'Gunung Merapi', 'Pohon Kelapa', 'Daun Hijau', 'Bunga Melati', 'Bunga Anggrek', 'Ombak Laut', 'Sungai Mengalir', 'Sawah Hijau', 'Api Unggun', 'Angin Bertiup', 'Tetes Embun', 'Batu Kali', 'Bambu Runcing', 'Padi Menguning', 'Teratai Air', 'Kupu-Kupu', 'Burung Terbang', 'Ikan Koi', 'Kucing Kampung', 'Pulau Kecil', 'Senja Jingga', 'Bintang Malam'],
  bisnis: ['Dompet Tebal', 'Celengan Babi', 'Koin Rupiah', 'Kertas Uang', 'Grafik Naik', 'Target Panah', 'Keranjang Belanja', 'Tas Belanja', 'Label Diskon', 'Struk Kasir', 'Toko Warung', 'Gerobak UMKM', 'Paket Kiriman', 'Kurir Cepat', 'Kartu Nama', 'Jabat Tangan', 'Kontrak Sah', 'Megafon Promo', 'Stempel Lunas', 'Koper Bisnis', 'Kasir Mesin', 'Papan Buka', 'QR Bayar', 'Timbangan', 'Rak Produk', 'Bintang Ulasan', 'Kotak Hadiah', 'Pita Promo'],
  pendidikan: ['Topi Toga', 'Buku Tebal', 'Papan Tulis', 'Bola Dunia', 'Mikroskop', 'Tabung Reaksi', 'Rumus Matematika', 'Huruf A-B-C', 'Pensil Runcing', 'Penghapus', 'Tas Sekolah', 'Lonceng Sekolah', 'Rapor Nilai', 'Sertifikat', 'Lampu Penemuan', 'Otak Cerdas', 'Kaca Baca', 'Jam Belajar', 'Kalender Ujian', 'Kamus Bahasa', 'Kompas Geometri', 'Peta Indonesia', 'Teleskop', 'Atom Sains', 'Tanda Plus', 'Notebook', 'Podium', 'Medali Olimpiade'],
  budaya: ['Motif Kawung', 'Motif Parang', 'Gunungan Wayang', 'Rumah Joglo', 'Rumah Gadang', 'Candi Batu', 'Angklung Bambu', 'Kendang Jawa', 'Gong Gamelan', 'Keris Hias', 'Blankon Jawa', 'Udeng Bali', 'Kebaya Klasik', 'Topeng Panji', 'Ondel-Ondel', 'Reog Topeng', 'Kain Songket', 'Lumbung Padi', 'Kipas Tari', 'Payung Geulis', 'Wayang Kulit', 'Perahu Pinisi Hias', 'Menara Siger', 'Monas Ikon', 'Tugu Kota', 'Gapura Bali', 'Lampu Tiongkok', 'Ketupat Anyam']
};

function buatIkonSvg(kelompokId, idxDalam, variasi) {
  const b = kelompokId;
  const rot = (idxDalam % 4) * 15 - 22;
  const cx = 32;
  const cy = 32;
  if (b === 'panah') {
    return `<g transform="rotate(${(idxDalam * 30) % 360} 32 32)"><path d="M10 32 H46 M34 18 L50 32 L34 46" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }
  if (b === 'bintang') {
    return `<polygon points="32,6 39,22 57,24 44,36 47,54 32,45 17,54 20,36 7,24 25,22" fill="var(--ikon-isi, #F6C85F)" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><circle cx="${16 + (idxDalam % 3) * 16}" cy="12" r="2.5" fill="currentColor"/>`;
  }
  if (b === 'emosi') {
    const mulut = idxDalam % 3 === 0 ? 'M22 38 Q32 48 42 38' : idxDalam % 3 === 1 ? 'M23 42 Q32 34 41 42' : 'M24 40 H40';
    return `<circle cx="32" cy="32" r="22" fill="var(--ikon-isi, #F6C85F)" stroke="currentColor" stroke-width="3.2"/><circle cx="24" cy="26" r="2.8" fill="currentColor"/><circle cx="40" cy="26" r="2.8" fill="currentColor"/><path d="${mulut}" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>`;
  }
  if (b === 'simbol') {
    return idxDalam % 2 === 0
      ? `<rect x="10" y="10" width="44" height="44" rx="12" fill="var(--ikon-isi, #1F7A8C)" stroke="currentColor" stroke-width="3"/><path d="M21 33 L29 41 L44 23" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<circle cx="32" cy="32" r="21" fill="var(--ikon-isi, #E4572E)" stroke="currentColor" stroke-width="3"/><path d="M32 19 V34 M32 42 V44" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
  }
  if (b === 'makanan') {
    return `<ellipse cx="32" cy="40" rx="22" ry="12" fill="var(--ikon-isi, #F6C85F)" stroke="currentColor" stroke-width="3"/><path d="M16 32 Q32 14 48 32" fill="#E4572E" stroke="currentColor" stroke-width="2.5"/><circle cx="${26 + (idxDalam % 3) * 6}" cy="26" r="3" fill="#fff"/>`;
  }
  if (b === 'transportasi') {
    return `<rect x="10" y="22" width="44" height="20" rx="6" fill="var(--ikon-isi, #E4572E)" stroke="currentColor" stroke-width="3"/><circle cx="20" cy="45" r="5" fill="#2B2622"/><circle cx="44" cy="45" r="5" fill="#2B2622"/><rect x="16" y="26" width="14" height="8" rx="2" fill="#FBF6EC"/>`;
  }
  if (b === 'alam') {
    return `<circle cx="${cx}" cy="${cy - 4}" r="14" fill="var(--ikon-isi, #F6C85F)" stroke="currentColor" stroke-width="3"/><path d="M12 48 Q24 38 34 48 T52 46" fill="none" stroke="#1F7A8C" stroke-width="3.5" stroke-linecap="round"/>`;
  }
  if (b === 'bisnis') {
    const t1 = 36 - (idxDalam % 3) * 6;
    return `<rect x="12" y="34" width="10" height="18" fill="var(--ikon-isi, #F6C85F)" stroke="currentColor" stroke-width="2.5"/><rect x="27" y="${t1}" width="10" height="${52 - t1}" fill="#1F7A8C" stroke="currentColor" stroke-width="2.5"/><rect x="42" y="16" width="10" height="36" fill="#E4572E" stroke="currentColor" stroke-width="2.5"/>`;
  }
  if (b === 'pendidikan') {
    return `<rect x="14" y="14" width="36" height="38" rx="4" fill="var(--ikon-isi, #FFFFFF)" stroke="currentColor" stroke-width="3"/><path d="M22 24 H42 M22 32 H38 M22 40 H34" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>`;
  }
  if (b === 'budaya') {
    return `<g transform="rotate(${rot * 0.25} 32 32)"><path d="M32 8 L48 34 L42 52 H22 L16 34 Z" fill="var(--ikon-isi, #F6C85F)" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="32" r="6" fill="#E4572E" stroke="currentColor" stroke-width="2"/></g>`;
  }
  return `<rect x="14" y="18" width="36" height="28" rx="6" fill="var(--ikon-isi, #1F7A8C)" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="32" r="6" fill="#F6C85F"/>`;
}

// 1. Efek Gerak (44 entri >= 40)
const efekGerak = [
  ['gb-ken-masuk', 'Ken Burns Zoom Masuk', 'Ken Burns', { skalaAwal: 1, skalaAkhir: 1.24, dx: 0, dy: 0 }],
  ['gb-ken-keluar', 'Ken Burns Zoom Keluar', 'Ken Burns', { skalaAwal: 1.24, skalaAkhir: 1, dx: 0, dy: 0 }],
  ['gb-geser-kiri', 'Geser Halus ke Kiri', 'Geser', { skalaAwal: 1.15, skalaAkhir: 1.15, dx: -0.1, dy: 0 }],
  ['gb-geser-kanan', 'Geser Halus ke Kanan', 'Geser', { skalaAwal: 1.15, skalaAkhir: 1.15, dx: 0.1, dy: 0 }],
  ['gb-geser-atas', 'Naik Perlahan ke Atas', 'Geser', { skalaAwal: 1.16, skalaAkhir: 1.16, dx: 0, dy: -0.09 }],
  ['gb-geser-bawah', 'Turun Perlahan ke Bawah', 'Geser', { skalaAwal: 1.16, skalaAkhir: 1.16, dx: 0, dy: 0.09 }],
  ['gb-diag-kanan-atas', 'Diagonal Kanan Atas', 'Diagonal', { skalaAwal: 1.18, skalaAkhir: 1.24, dx: 0.08, dy: -0.07 }],
  ['gb-diag-kiri-bawah', 'Diagonal Kiri Bawah', 'Diagonal', { skalaAwal: 1.18, skalaAkhir: 1.24, dx: -0.08, dy: 0.07 }],
  ['gb-diag-kiri-atas', 'Diagonal Kiri Atas', 'Diagonal', { skalaAwal: 1.18, skalaAkhir: 1.22, dx: -0.08, dy: -0.07 }],
  ['gb-diag-kanan-bawah', 'Diagonal Kanan Bawah', 'Diagonal', { skalaAwal: 1.18, skalaAkhir: 1.22, dx: 0.08, dy: 0.07 }],
  ['gb-parallax-depan', 'Parallax 2.5D Latar Pisah', 'Parallax 2.5D', { parallax: true, skalaAwal: 1.05, skalaAkhir: 1.16, dx: 0.04, dy: 0 }],
  ['gb-parallax-zoom', 'Parallax 2.5D Kedalaman', 'Parallax 2.5D', { parallax: true, skalaAwal: 1, skalaAkhir: 1.2, dx: 0, dy: -0.03 }],
  ['gb-parallax-ayun', 'Parallax 2.5D Ayunan Halus', 'Parallax 2.5D', { parallax: true, ayun: 0.04, skalaAwal: 1.12, skalaAkhir: 1.14 }],
  ['gb-kamera-goyang', 'Goyang Kamera Genggam', 'Kamera', { goyang: 8, skalaAwal: 1.08, skalaAkhir: 1.08 }],
  ['gb-kamera-aksi', 'Getaran Kamera Aksi', 'Kamera', { goyang: 16, skalaAwal: 1.12, skalaAkhir: 1.15 }],
  ['gb-denyut-ritme', 'Denyut Ritme Musik', 'Ritme', { denyut: 0.08, skalaAwal: 1.04, skalaAkhir: 1.04 }],
  ['gb-denyut-keras', 'Denyut Beat Kencang', 'Ritme', { denyut: 0.14, skalaAwal: 1.06, skalaAkhir: 1.06 }],
  ['gb-putar-lambat-kanan', 'Putar Lambat Searah Jarum', 'Putar', { rotAwal: -3, rotAkhir: 4, skalaAwal: 1.14, skalaAkhir: 1.18 }],
  ['gb-putar-lambat-kiri', 'Putar Lambat Berlawanan', 'Putar', { rotAwal: 3, rotAkhir: -4, skalaAwal: 1.14, skalaAkhir: 1.18 }],
  ['gb-fokus-titik', 'Zoom ke Titik Fokus Manual', 'Fokus', { keFokus: true, skalaAwal: 1, skalaAkhir: 1.45 }],
  ['gb-pan-subjek', 'Pan Mengikuti Titik Fokus', 'Fokus', { keFokus: true, skalaAwal: 1.28, skalaAkhir: 1.32 }],
  ['gb-tilt-shift', 'Tilt-Shift Miniatur', 'Fokus', { tiltShift: true, skalaAwal: 1.05, skalaAkhir: 1.14, dx: 0.04 }],
  ['gb-polaroid-jatuh', 'Foto Polaroid Jatuh ke Meja', 'Kartu', { kartu: 'polaroid', rotAwal: -10, rotAkhir: 2, skalaAwal: 1.25, skalaAkhir: 1 }],
  ['gb-kolase-sebar', 'Kolase Berserakan Halus', 'Kartu', { kartu: 'kolase', rotAwal: 8, rotAkhir: -3, skalaAwal: 1.1, skalaAkhir: 1 }],
  ['gb-flip-kartu', 'Putar Balik Kartu (Flip)', 'Kartu', { flip: true, skalaAwal: 0.9, skalaAkhir: 1 }],
  ['gb-ganti-otomatis', 'Gerak Bergantian Otomatis', 'Otomatis', { otomatis: true, skalaAwal: 1.05, skalaAkhir: 1.18 }],
  ['gb-zoom-cepat-masuk', 'Zoom Cepat Pembuka', 'Ken Burns', { skalaAwal: 1, skalaAkhir: 1.35, dx: 0, dy: 0 }],
  ['gb-zoom-cepat-keluar', 'Zoom Cepat Penutup', 'Ken Burns', { skalaAwal: 1.35, skalaAkhir: 1, dx: 0, dy: 0 }],
  ['gb-mengambang-tenang', 'Mengambang Seperti Air', 'Kamera', { ayun: 0.05, skalaAwal: 1.1, skalaAkhir: 1.12 }],
  ['gb-napas-lambat', 'Napas Perlahan', 'Ritme', { denyut: 0.04, skalaAwal: 1.02, skalaAkhir: 1.08 }],
  ['gb-sorot-atas-ke-bawah', 'Sapuan Penuh Atas ke Bawah', 'Geser', { skalaAwal: 1.22, skalaAkhir: 1.22, dx: 0, dy: 0.14 }],
  ['gb-sorot-bawah-ke-atas', 'Sapuan Penuh Bawah ke Atas', 'Geser', { skalaAwal: 1.22, skalaAkhir: 1.22, dx: 0, dy: -0.14 }],
  ['gb-gelinding-ringan', 'Miring Ringan Kiri-Kanan', 'Putar', { rotAwal: -5, rotAkhir: 5, skalaAwal: 1.16, skalaAkhir: 1.16 }],
  ['gb-dokumenter-kalem', 'Gerak Dokumenter Sejarah', 'Ken Burns', { skalaAwal: 1.04, skalaAkhir: 1.14, dx: 0.03, dy: -0.02 }],
  ['gb-drama-mendekat', 'Dramatis Mendekat Subjek', 'Fokus', { keFokus: true, skalaAwal: 1.02, skalaAkhir: 1.38 }],
  ['gb-slide-masuk-kanan', 'Meluncur Masuk dari Kanan', 'Kartu', { skalaAwal: 1.04, skalaAkhir: 1.08, dx: -0.06, rotAwal: 2, rotAkhir: 0 }],
  ['gb-slide-masuk-kiri', 'Meluncur Masuk dari Kiri', 'Kartu', { skalaAwal: 1.04, skalaAkhir: 1.08, dx: 0.06, rotAwal: -2, rotAkhir: 0 }],
  ['gb-pantul-halus', 'Pantulan Lembut di Awal', 'Ritme', { denyut: 0.09, skalaAwal: 0.96, skalaAkhir: 1.04 }],
  ['gb-horizon-luas', 'Sapuan Panorama Lebar', 'Geser', { skalaAwal: 1.2, skalaAkhir: 1.2, dx: 0.12, dy: 0 }],
  ['gb-orbit-fokus', 'Orbit Mengelilingi Fokus', 'Parallax 2.5D', { parallax: true, rotAwal: -2, rotAkhir: 2, skalaAwal: 1.1, skalaAkhir: 1.2 }],
  ['gb-diam-stabil', 'Diam Fokus Tanpa Gerak', 'Dasar', { skalaAwal: 1, skalaAkhir: 1, dx: 0, dy: 0 }],
  ['gb-kaget-hentak', 'Hentakan Kaget 1 Detik', 'Ritme', { denyut: 0.18, skalaAwal: 1.08, skalaAkhir: 1.02 }],
  ['gb-sorot-sudut', 'Menuju Pojok Kiri Atas', 'Diagonal', { skalaAwal: 1.05, skalaAkhir: 1.26, dx: -0.09, dy: -0.08 }],
  ['gb-buka-tirai-gerak', 'Melebar Dari Tengah', 'Ken Burns', { skalaAwal: 0.88, skalaAkhir: 1.04, dx: 0, dy: 0 }]
].map(([id, nama, kategori, param]) => ({ id, nama, kategori, param }));

// 2. Transisi (42 entri >= 40)
const NAMA_TRANSISI = [
  ['potong', 'Potong Langsung', 'Dasar'],
  ['pudar', 'Pudar Silang (Crossfade)', 'Dasar'],
  ['pudar-hitam', 'Pudar Lewat Hitam', 'Dasar'],
  ['pudar-putih', 'Pudar Lewat Putih', 'Dasar'],
  ['geser-kiri', 'Geser ke Kiri', 'Geser'],
  ['geser-kanan', 'Geser ke Kanan', 'Geser'],
  ['geser-atas', 'Geser ke Atas', 'Geser'],
  ['geser-bawah', 'Geser ke Bawah', 'Geser'],
  ['dorong-kiri', 'Dorong Slide Kiri', 'Dorong'],
  ['dorong-kanan', 'Dorong Slide Kanan', 'Dorong'],
  ['dorong-atas', 'Dorong Slide Atas', 'Dorong'],
  ['dorong-bawah', 'Dorong Slide Bawah', 'Dorong'],
  ['zoom-masuk', 'Zoom Menembus', 'Zoom'],
  ['zoom-keluar', 'Zoom Mundur Cepat', 'Zoom'],
  ['zoom-putar', 'Zoom + Putar Halus', 'Zoom'],
  ['putar-kanan', 'Putar 90° Searah', 'Putar'],
  ['putar-kiri', 'Putar 90° Berlawanan', 'Putar'],
  ['tirai-horizontal', 'Tirai Horizontal', 'Tirai'],
  ['tirai-vertikal', 'Tirai Vertikal', 'Tirai'],
  ['tirai-belah', 'Tirai Membuka Tengah', 'Tirai'],
  ['mosaik-kotak', 'Kotak-Kotak Mosaik', 'Pola'],
  ['kotak-susun', 'Susun Ubin Kotak', 'Pola'],
  ['gelombang-air', 'Gelombang Air Mengalir', 'Distorsi'],
  ['gelombang-hor', 'Riak Horizontal', 'Distorsi'],
  ['buram-gerak', 'Buram Gerak Cepat (Motion Blur)', 'Efek'],
  ['buram-lensa', 'Buram Fokus Lensa', 'Efek'],
  ['kilat-putih', 'Kilat Kamera (Flash)', 'Efek'],
  ['kilat-kuning', 'Kilat Sorot Emas', 'Efek'],
  ['glitch-rgb', 'Glitch RGB Digital', 'Digital'],
  ['glitch-iris', 'Glitch Iris Patah', 'Digital'],
  ['tinta-tumpah', 'Tinta Menyebar', 'Artistik'],
  ['sapuan-cat', 'Sapuan Kuas Cat', 'Artistik'],
  ['kertas-robek-kiri', 'Kertas Robek ke Kiri', 'Kertas'],
  ['kertas-robek-bawah', 'Kertas Robek ke Bawah', 'Kertas'],
  ['halaman-buku', 'Balik Halaman Buku', 'Kertas'],
  ['pintu-ganda', 'Pintu Ganda Membuka', 'Bentuk'],
  ['lingkaran-buka', 'Lingkaran Iris Membuka', 'Bentuk'],
  ['lingkaran-tutup', 'Lingkaran Iris Menutup', 'Bentuk'],
  ['diagonal-kiri-atas', 'Sapuan Diagonal Kiri Atas', 'Diagonal'],
  ['diagonal-kanan-bawah', 'Sapuan Diagonal Kanan Bawah', 'Diagonal'],
  ['pixel-retro', 'Piksel 8-Bit Pudar', 'Digital'],
  ['asap-halus', 'Asap Mengabur Lembut', 'Artistik']
];
const transisi = NAMA_TRANSISI.map(([id, nama, kategori]) => ({ id, nama, kategori, durasiDefault: 0.5 }));

// 3. Filter (32 entri >= 30)
const filter = [
  ['normal', 'Asli Tanpa Filter', 'Dasar', 'none', {}],
  ['hitam-putih', 'Hitam Putih Klasik', 'Monokrom', 'grayscale(100%) contrast(1.1)', { bw: true }],
  ['noir-tajam', 'Noir Kontras Tinggi', 'Monokrom', 'grayscale(100%) contrast(1.45) brightness(0.92)', { bw: true }],
  ['sepia-hangat', 'Sepia Kenangan', 'Vintage', 'sepia(85%) contrast(1.05)', { sepia: true }],
  ['vhs-90an', 'Kaset VHS 90-an', 'Retro', 'contrast(1.15) saturate(1.25)', { vhs: true }],
  ['film-grain', 'Film Analog Grain', 'Vintage', 'contrast(1.08) brightness(0.98) sepia(20%)', { grain: true }],
  ['kartun-tegas', 'Kartun Posterisasi', 'Artistik', 'saturate(1.4) contrast(1.3)', { poster: true }],
  ['sketsa-pensil', 'Sketsa Pensil Tinta', 'Artistik', 'grayscale(100%) contrast(1.6) brightness(1.1)', { sketsa: true }],
  ['cat-air', 'Lukisan Cat Air Lembut', 'Artistik', 'saturate(1.25) contrast(0.92) brightness(1.06)', { catAir: true }],
  ['halftone-komik', 'Komik Halftone Bintik', 'Artistik', 'contrast(1.25) saturate(1.15)', { halftone: true }],
  ['duotone-terakota', 'Duotone Terakota', 'Duotone', 'grayscale(100%) contrast(1.2)', { duotone: ['#2B2622', '#E4572E'] }],
  ['duotone-teal', 'Duotone Teal & Krem', 'Duotone', 'grayscale(100%) contrast(1.2)', { duotone: ['#0F172A', '#1F7A8C'] }],
  ['duotone-emas', 'Duotone Cokelat Emas', 'Duotone', 'grayscale(100%) contrast(1.15)', { duotone: ['#29170B', '#F6C85F'] }],
  ['neon-malam', 'Neon Malam Menyala', 'Modern', 'saturate(1.65) contrast(1.25) hue-rotate(-15deg)', {}],
  ['cyber-biru', 'Cyberpunk Dingin', 'Modern', 'saturate(1.45) contrast(1.2) hue-rotate(175deg)', {}],
  ['matte-lembut', 'Matte Pudar Halus', 'Warna', 'contrast(0.84) brightness(1.08) saturate(0.88)', {}],
  ['hangat-senja', 'Hangat Cahaya Senja', 'Warna', 'sepia(30%) saturate(1.35) brightness(1.04)', {}],
  ['dingin-pagi', 'Dingin Embun Pagi', 'Warna', 'saturate(0.92) hue-rotate(15deg) brightness(1.04)', {}],
  ['vignette-gelap', 'Sorot Tengah Vignette', 'Lensa', 'contrast(1.12)', { vignette: true }],
  ['cerah-segar', 'Cerah Penuh Warna', 'Warna', 'brightness(1.1) saturate(1.3)', {}],
  ['kertas-koran', 'Kertas Koran Lawas', 'Vintage', 'grayscale(80%) sepia(35%) contrast(1.15)', { grain: true }],
  ['pastel-manis', 'Pastel Cerah Lembut', 'Warna', 'saturate(0.8) brightness(1.12) contrast(0.9)', {}],
  ['dramatis-sinema', 'Sinematik Kontras Dalam', 'Modern', 'contrast(1.32) saturate(0.85) brightness(0.95)', { vignette: true }],
  ['emas-tropis', 'Cahaya Emas Tropis', 'Warna', 'sepia(25%) saturate(1.45) contrast(1.05)', {}],
  ['hijau-hutan', 'Nuansa Alam Sejuk', 'Warna', 'hue-rotate(-18deg) saturate(1.2)', {}],
  ['kafe-kopi', 'Nada Kopi Hangat', 'Vintage', 'sepia(45%) contrast(1.12) brightness(0.95)', {}],
  ['retro-polaroid', 'Foto Polaroid 80-an', 'Retro', 'sepia(22%) contrast(1.08) brightness(1.06) saturate(1.15)', {}],
  ['ink-wash', 'Sapuan Tinta Abu', 'Artistik', 'grayscale(90%) brightness(1.08) contrast(1.25)', {}],
  ['pop-merah', 'Aksen Pop Hangat', 'Modern', 'saturate(1.5) contrast(1.18)', {}],
  ['malam-tenang', 'Senja Biru Tenang', 'Modern', 'brightness(0.86) contrast(1.15) saturate(0.9)', { vignette: true }],
  ['tajam-jernih', 'Jernih Detail Tajam', 'Dasar', 'contrast(1.18) saturate(1.1) brightness(1.03)', {}],
  ['mimpi-lembut', 'Efek Mimpi Kabut', 'Artistik', 'brightness(1.12) contrast(0.88) saturate(1.15)', {}]
].map(([id, nama, kategori, cssFilter, efek]) => ({ id, nama, kategori, cssFilter, efek }));

// 4. Bingkai & Latar (32 entri >= 30)
const bingkai = [
  ['tanpa-bingkai', 'Layar Penuh Tanpa Bingkai', 'Dasar', '#141414', 0, 'none'],
  ['polaroid-putih', 'Foto Polaroid Putih Klasik', 'Foto', '#F5EFE6', 18, 'polaroid'],
  ['polaroid-krem', 'Polaroid Kertas Hangat', 'Foto', '#FBF6EC', 18, 'polaroid'],
  ['kertas-sobek', 'Kertas Sobek Tangan', 'Kertas', '#EADBC8', 16, 'sobek'],
  ['bingkai-kayu', 'Bingkai Foto Kayu Jati', 'Klasik', '#78350F', 20, 'kayu'],
  ['layar-tv-retro', 'Layar TV Tabung Retro', 'Layar', '#292524', 22, 'tv'],
  ['bingkai-ponsel', 'Bingkai Ponsel Modern', 'Layar', '#18181B', 14, 'ponsel'],
  ['film-strip', 'Pita Film 35mm', 'Foto', '#111827', 20, 'film'],
  ['lakban-stiker', 'Tempelan Lakban Kertas', 'Kertas', '#F4EDE4', 16, 'lakban'],
  ['stiker-bintang', 'Kartu Stiker Ceria', 'Stiker', '#FEF3C7', 16, 'stiker'],
  ['buku-harian', 'Halaman Buku Harian Bergaris', 'Kertas', '#FAF7F2', 20, 'buku'],
  ['kertas-kraft', 'Kertas Kraft Cokelat', 'Kertas', '#D6B892', 16, 'kertas'],
  ['kain-tenun', 'Tekstur Kain Tenun', 'Tekstil', '#5C3317', 16, 'kain'],
  ['papan-tulis', 'Papan Tulis Kapur Sekolah', 'Edukasi', '#1E3A2F', 18, 'kapur'],
  ['gradien-terakota', 'Latar Gradien Terakota Hangat', 'Gradien', 'linear-gradient(135deg,#E4572E,#F6C85F)', 16, 'polos'],
  ['gradien-teal', 'Latar Gradien Biru Tropis', 'Gradien', 'linear-gradient(135deg,#1F7A8C,#38BDF8)', 16, 'polos'],
  ['gradien-senja', 'Latar Gradien Senja Malam', 'Gradien', 'linear-gradient(135deg,#2B2622,#7C3AED)', 16, 'polos'],
  ['gradien-hijau', 'Latar Gradien Daun Segar', 'Gradien', 'linear-gradient(135deg,#15803D,#84CC16)', 16, 'polos'],
  ['neo-brutalist', 'Bingkai Neo-Brutalist Tebal', 'Gaya', '#FBF6EC', 14, 'tebal'],
  ['komik-kotak', 'Panel Komik Garis Tegas', 'Komik', '#FFFFFF', 12, 'komik'],
  ['koran-pagi', 'Kolom Koran Klasik', 'Kertas', '#F5EFE6', 18, 'koran'],
  ['batik-kawung-bg', 'Bingkai Motif Batik Emas', 'Nusantara', '#3E271A', 18, 'batik'],
  ['wayang-merah-bg', 'Bingkai Aksen Wayang', 'Nusantara', '#991B1B', 18, 'batik'],
  ['pastel-awan', 'Bingkai Pastel Lembut', 'Gradien', '#FCE7F3', 16, 'polos'],
  ['minimal-garis', 'Garis Tipis Putih Elegan', 'Minimalis', '#FFFFFF', 14, 'tipis'],
  ['galeri-museum', 'Passepartout Galeri Seni', 'Minimalis', '#FAF8F5', 26, 'museum'],
  ['jendela-aplikasi', 'Jendela Browser Desktop', 'Layar', '#E2E8F0', 18, 'jendela'],
  ['poster-konser', 'Poster Tebal Kuning', 'Gaya', '#FACC15', 16, 'tebal'],
  ['kertas-kotak', 'Kertas Milimeter Grid', 'Kertas', '#F8FAFC', 14, 'grid'],
  ['kamera-rekam', 'Bingkai Lensa Kamera REC', 'Layar', '#09090B', 10, 'rec'],
  ['neon-cyber', 'Garis Neon Bercahaya', 'Gaya', '#0F172A', 14, 'neon'],
  ['kartu-pos', 'Kartu Pos Perjalanan', 'Foto', '#FEF9C3', 18, 'pos']
].map(([id, nama, kategori, warnaLatar, padding, gayaBingkai]) => ({ id, nama, kategori, warnaLatar, padding, gayaBingkai }));

// 5. Template Foto Jadi Gerak (22 entri >= 20)
const templateFoto = [
  ['tf-kilas-balik', 'Kilas Balik Tahunan', 'Kenangan', 'gb-ken-masuk', 'pudar', 'film-grain', 'polaroid-putih', 'lo-fi-belajar-01'],
  ['tf-perjalanan', 'Jurnal Perjalanan Seru', 'Travel', 'gb-parallax-depan', 'geser-kiri', 'cerah-segar', 'kartu-pos', 'petualangan-01'],
  ['tf-ulang-tahun', 'Ucapan Ulang Tahun', 'Perayaan', 'gb-denyut-ritme', 'kilat-putih', 'emas-tropis', 'stiker-bintang', 'ceria-santai-01'],
  ['tf-produk-baru', 'Peluncuran Produk UMKM', 'Bisnis', 'gb-zoom-cepat-masuk', 'dorong-kiri', 'tajam-jernih', 'neo-brutalist', 'bisnis-korporat-01'],
  ['tf-sebelum-sesudah', 'Sebelum & Sesudah', 'Transformasi', 'gb-geser-kanan', 'tirai-horizontal', 'normal', 'minimal-garis', 'semangat-motivasi-01'],
  ['tf-profil-tim', 'Profil Tim & Pendiri', 'Bisnis', 'gb-dokumenter-kalem', 'pudar', 'matte-lembut', 'galeri-museum', 'bisnis-korporat-02'],
  ['tf-kenangan-keluarga', 'Album Kenangan Keluarga', 'Kenangan', 'gb-napas-lambat', 'halaman-buku', 'sepia-hangat', 'polaroid-krem', 'sedih-haru-01'],
  ['tf-resep-langkah', 'Resep Langkah Demi Langkah', 'Edukasi', 'gb-pan-subjek', 'dorong-atas', 'hangat-senja', 'buku-harian', 'ceria-santai-02'],
  ['tf-portofolio', 'Portofolio Karya Kreatif', 'Kreatif', 'gb-tilt-shift', 'geser-atas', 'dramatis-sinema', 'jendela-aplikasi', 'lo-fi-belajar-02'],
  ['tf-pengumuman', 'Pengumuman Penting', 'Berita', 'gb-kaget-hentak', 'kilat-kuning', 'pop-merah', 'poster-konser', 'berita-informatif-01'],
  ['tf-sejarah-nusantara', 'Arsip Sejarah Nusantara', 'Budaya', 'gb-dokumenter-kalem', 'kertas-robek-kiri', 'kertas-koran', 'batik-kawung-bg', 'tradisional-nusantara-01'],
  ['tf-vlog-harian', 'Vlog Foto Harian', 'Sosial', 'gb-ganti-otomatis', 'pudar', 'retro-polaroid', 'lakban-stiker', 'ceria-santai-03'],
  ['tf-promo-kilat', 'Promo Diskon Kilat', 'Bisnis', 'gb-denyut-keras', 'glitch-rgb', 'neon-malam', 'neon-cyber', 'semangat-motivasi-02'],
  ['tf-kutipan-pagi', 'Foto + Kutipan Pagi', 'Inspirasi', 'gb-mengambang-tenang', 'pudar-putih', 'pastel-manis', 'pastel-awan', 'hening-latar-01'],
  ['tf-kuliner-pasar', 'Eksplorasi Kuliner Pasar', 'Kuliner', 'gb-fokus-titik', 'sapuan-cat', 'hangat-senja', 'kertas-kraft', 'tradisional-nusantara-02'],
  ['tf-tutorial-kerja', 'Tutorial Kerja Cepat', 'Edukasi', 'gb-kamera-goyang', 'dorong-bawah', 'tajam-jernih', 'papan-tulis', 'lo-fi-belajar-03'],
  ['tf-behind-scene', 'Di Balik Layar Pembuatan', 'Kreatif', 'gb-kamera-aksi', 'film-strip', 'vhs-90an', 'kamera-rekam', 'nostalgia-retro-8-bit-01'],
  ['tf-olahraga-aksi', 'Sorotan Momen Olahraga', 'Aksi', 'gb-zoom-cepat-masuk', 'buram-gerak', 'dramatis-sinema', 'komik-kotak', 'semangat-motivasi-03'],
  ['tf-alam-tenang', 'Panorama Alam Tenang', 'Travel', 'gb-horizon-luas', 'gelombang-air', 'dingin-pagi', 'minimal-garis', 'hening-latar-02'],
  ['tf-nostalgia-90', 'Nostalgia Foto Lawas', 'Kenangan', 'gb-putar-lambat-kanan', 'pixel-retro', 'vhs-90an', 'layar-tv-retro', 'nostalgia-retro-8-bit-02'],
  ['tf-komik-foto', 'Foto Bergaya Komik Lucu', 'Hiburan', 'gb-flip-kartu', 'mosaik-kotak', 'halftone-komik', 'stiker-bintang', 'lucu-jenaka-01'],
  ['tf-minimal-elegan', 'Presentasi Produk Elegan', 'Bisnis', 'gb-ken-keluar', 'pudar-hitam', 'noir-tajam', 'galeri-museum', 'dramatis-sinematik-01']
].map(([id, nama, kategori, efekGerak, transisi, filterId, bingkaiId, musikRekomendasi]) => ({
  id, nama, kategori, efekGerak, transisi, filterId, bingkaiId, musikRekomendasi
}));

// 6. Tata Letak Halaman Komik (32 entri >= 30)
const buatPanel = (x, y, w, h, miring = 0) => ({ x, y, w, h, miring });
const tataLetakKomik = [
  ['km-1-penuh', '1 Panel Penuh Drama', '1 Panel', [buatPanel(4, 4, 92, 92)]],
  ['km-1-kartu', '1 Panel Berbingkai Tebal', '1 Panel', [buatPanel(8, 10, 84, 80)]],
  ['km-2-atas-bawah', '2 Panel Atas-Bawah Sama', '2 Panel', [buatPanel(4, 4, 92, 44), buatPanel(4, 52, 92, 44)]],
  ['km-2-kiri-kanan', '2 Panel Kiri-Kanan', '2 Panel', [buatPanel(4, 8, 44, 84), buatPanel(52, 8, 44, 84)]],
  ['km-2-fokus-atas', '2 Panel Atas Besar Bawah Kecil', '2 Panel', [buatPanel(4, 4, 92, 58), buatPanel(4, 66, 92, 30)]],
  ['km-2-fokus-bawah', '2 Panel Atas Kecil Bawah Besar', '2 Panel', [buatPanel(4, 4, 92, 30), buatPanel(4, 38, 92, 58)]],
  ['km-2-diagonal', '2 Panel Belah Diagonal', '2 Panel', [buatPanel(4, 4, 92, 43, -2), buatPanel(4, 51, 92, 44, 2)]],
  ['km-3-susun-vertikal', '3 Panel Susun Vertikal', '3 Panel', [buatPanel(4, 4, 92, 28), buatPanel(4, 36, 92, 28), buatPanel(4, 68, 92, 28)]],
  ['km-3-atas-dua-bawah', '1 Panel Atas + 2 Bawah', '3 Panel', [buatPanel(4, 4, 92, 46), buatPanel(4, 54, 44, 42), buatPanel(52, 54, 44, 42)]],
  ['km-3-dua-atas-bawah', '2 Panel Atas + 1 Bawah', '3 Panel', [buatPanel(4, 4, 44, 42), buatPanel(52, 4, 44, 42), buatPanel(4, 50, 92, 46)]],
  ['km-3-strip-mendatar', '3 Panel Strip Koran', '3 Panel', [buatPanel(4, 16, 28, 68), buatPanel(36, 16, 28, 68), buatPanel(68, 16, 28, 68)]],
  ['km-3-kiri-panjang', '1 Kiri Tinggi + 2 Kanan', '3 Panel', [buatPanel(4, 4, 44, 92), buatPanel(52, 4, 44, 44), buatPanel(52, 52, 44, 44)]],
  ['km-3-kanan-manga', 'Gaya Manga (Kanan ke Kiri)', 'Manga', [buatPanel(52, 4, 44, 44), buatPanel(4, 4, 44, 44), buatPanel(4, 52, 92, 44)]],
  ['km-4-grid-2x2', '4 Panel Grid 2x2 Seimbang', '4 Panel', [buatPanel(4, 4, 44, 44), buatPanel(52, 4, 44, 44), buatPanel(4, 52, 44, 44), buatPanel(52, 52, 44, 44)]],
  ['km-4-strip-vertikal', '4 Panel Webtoon Vertikal', 'Webtoon', [buatPanel(6, 3, 88, 21), buatPanel(6, 27, 88, 21), buatPanel(6, 51, 88, 21), buatPanel(6, 75, 88, 21)]],
  ['km-4-yonkoma-kanan', '4 Kotak Strip Yonkoma', '4 Panel', [buatPanel(12, 4, 76, 21), buatPanel(12, 27, 76, 21), buatPanel(12, 50, 76, 21), buatPanel(12, 73, 76, 23)]],
  ['km-4-koran-minggu', '4 Panel Koran Minggu', 'Koran', [buatPanel(4, 4, 56, 44), buatPanel(64, 4, 32, 44), buatPanel(4, 52, 32, 44), buatPanel(40, 52, 56, 44)]],
  ['km-4-aksi-diagonal', '4 Panel Dinamis Miring', '4 Panel', [buatPanel(4, 4, 45, 42, -2), buatPanel(52, 6, 44, 40, 2), buatPanel(4, 51, 44, 43, 1), buatPanel(51, 51, 45, 43, -2)]],
  ['km-4-1-3-susun', '1 Pembuka Besar + 3 Bawah', '4 Panel', [buatPanel(4, 4, 92, 48), buatPanel(4, 56, 28, 40), buatPanel(36, 56, 28, 40), buatPanel(68, 56, 28, 40)]],
  ['km-4-tumpuk', '4 Panel Bertumpuk Stiker', 'Bertumpuk', [buatPanel(6, 6, 56, 40, -3), buatPanel(38, 18, 56, 38, 3), buatPanel(8, 48, 54, 40, 2), buatPanel(40, 56, 54, 38, -2)]],
  ['km-5-aksi', '5 Panel Aksi Klimaks', '5 Panel', [buatPanel(4, 4, 44, 30), buatPanel(52, 4, 44, 30), buatPanel(4, 38, 92, 26), buatPanel(4, 68, 44, 28), buatPanel(52, 68, 44, 28)]],
  ['km-5-webtoon', '5 Panel Webtoon Bergulir', 'Webtoon', [buatPanel(4, 3, 92, 17), buatPanel(4, 22, 92, 17), buatPanel(4, 41, 92, 17), buatPanel(4, 60, 92, 17), buatPanel(4, 79, 92, 18)]],
  ['km-5-manga', '5 Panel Halaman Manga', 'Manga', [buatPanel(52, 4, 44, 32), buatPanel(4, 4, 44, 32), buatPanel(4, 40, 92, 24), buatPanel(52, 68, 44, 28), buatPanel(4, 68, 44, 28)]],
  ['km-5-fokus-tengah', '5 Panel Sorot Tengah', '5 Panel', [buatPanel(4, 4, 44, 22), buatPanel(52, 4, 44, 22), buatPanel(8, 29, 84, 42), buatPanel(4, 74, 44, 22), buatPanel(52, 74, 44, 22)]],
  ['km-6-grid', '6 Panel Grid 2x3 Rapi', '6 Panel', [buatPanel(4, 4, 44, 28), buatPanel(52, 4, 44, 28), buatPanel(4, 36, 44, 28), buatPanel(52, 36, 44, 28), buatPanel(4, 68, 44, 28), buatPanel(52, 68, 44, 28)]],
  ['km-6-grid-3x2', '6 Panel 3x2 Lebar', '6 Panel', [buatPanel(4, 6, 28, 41), buatPanel(36, 6, 28, 41), buatPanel(68, 6, 28, 41), buatPanel(4, 52, 28, 41), buatPanel(36, 52, 28, 41), buatPanel(68, 52, 28, 41)]],
  ['km-6-koran', '6 Panel Edisi Khusus Koran', 'Koran', [buatPanel(4, 4, 60, 28), buatPanel(68, 4, 28, 28), buatPanel(4, 36, 28, 28), buatPanel(36, 36, 60, 28), buatPanel(4, 68, 44, 28), buatPanel(52, 68, 44, 28)]],
  ['km-2-overlap', '2 Panel Bertumpuk Modern', 'Bertumpuk', [buatPanel(6, 6, 78, 54), buatPanel(20, 44, 74, 50)]],
  ['km-3-overlap', '3 Panel Kolase Komik', 'Bertumpuk', [buatPanel(4, 4, 66, 42, -2), buatPanel(30, 30, 66, 40, 2), buatPanel(6, 56, 86, 38, -1)]],
  ['km-4-diagonal-tinggi', '4 Panel Tangga Miring', 'Bertumpuk', [buatPanel(4, 4, 64, 21), buatPanel(32, 27, 64, 21), buatPanel(4, 50, 64, 21), buatPanel(32, 73, 64, 22)]],
  ['km-2-bulat-inset', '1 Utama + 1 Lingkaran Reaksi', 'Bertumpuk', [buatPanel(4, 4, 92, 92), buatPanel(56, 58, 36, 34)]],
  ['km-3-perbandingan', '3 Panel Mitos vs Fakta', '3 Panel', [buatPanel(4, 4, 44, 60), buatPanel(52, 4, 44, 60), buatPanel(4, 68, 92, 28)]]
].map(([id, nama, kategori, panels]) => ({ id, nama, kategori, panels }));

// 7. Balon Kata (26 entri >= 25)
const balonKata = [
  ['bl-bicara-bulat', 'Bicara Bulat Klasik', 'Dasar', '#FFFFFF', '#2B2622', 'solid', 'bulat'],
  ['bl-bicara-kotak', 'Bicara Kotak Rapi', 'Dasar', '#FFFFFF', '#2B2622', 'solid', 'kotak'],
  ['bl-pikir-awan', 'Pikir Awan Menggumpal', 'Pikir', '#FFFFFF', '#2B2622', 'solid', 'awan'],
  ['bl-pikir-pastel', 'Pikir Awan Biru Muda', 'Pikir', '#E0F2FE', '#0369A1', 'solid', 'awan'],
  ['bl-teriak-gerigi', 'Teriak Bergerigi Tajam', 'Teriak', '#FEF08A', '#DC2626', 'solid', 'gerigi'],
  ['bl-teriak-merah', 'Teriak Ledakan Aksi', 'Teriak', '#FEE2E2', '#991B1B', 'solid', 'gerigi'],
  ['bl-bisik-putus', 'Bisik Garis Putus-Putus', 'Bisik', '#F8FAFC', '#475569', 'dashed', 'bulat'],
  ['bl-bisik-gelap', 'Bisik Malam Lembut', 'Bisik', '#1E293B', '#94A3B8', 'dashed', 'bulat'],
  ['bl-narasi-kuning', 'Kotak Narasi Kuning Hangat', 'Narasi', '#F6C85F', '#2B2622', 'solid', 'kotak'],
  ['bl-narasi-putih', 'Kotak Narasi Koran', 'Narasi', '#FBF6EC', '#2B2622', 'solid', 'kotak'],
  ['bl-narasi-gelap', 'Kotak Narasi Dramatis', 'Narasi', '#2B2622', '#F6C85F', 'solid', 'kotak'],
  ['bl-listrik', 'Balon Listrik Tegangan', 'Ekspresif', '#FEF9C3', '#CA8A04', 'solid', 'listrik'],
  ['bl-gelombang-sedih', 'Balon Gelombang Sedih/Haru', 'Ekspresif', '#EFF6FF', '#1D4ED8', 'solid', 'gelombang'],
  ['bl-es-beku', 'Balon Es Dingin Kaku', 'Ekspresif', '#ECFEFF', '#0891B2', 'solid', 'kotak'],
  ['bl-robot-digital', 'Balon Suara Robot', 'Ekspresif', '#09090B', '#22C55E', 'solid', 'kotak'],
  ['bl-lucu-saos', 'Balon Merah Lucu Komik', 'Ekspresif', '#FFF1F2', '#E11D48', 'solid', 'gelombang'],
  ['bl-puisi-halus', 'Balon Puisi Lembut', 'Gaya', '#FAF5FF', '#7E22CE', 'dotted', 'bulat'],
  ['bl-bertingkat', 'Balon Bertingkat Ganda', 'Gaya', '#FFFFFF', '#2B2622', 'double', 'bulat'],
  ['bl-batik-cokelat', 'Balon Bingkai Hangat', 'Nusantara', '#FFEDD5', '#7C2D12', 'solid', 'kotak'],
  ['bl-telepon-radio', 'Balon Suara Telepon', 'Ekspresif', '#F1F5F9', '#0F172A', 'solid', 'listrik'],
  ['bl-malu-merah', 'Balon Malu Pipi Hangat', 'Ekspresif', '#FCE7F3', '#BE185D', 'dashed', 'awan'],
  ['bl-ide-emas', 'Balon Dapat Ide Cerah', 'Ekspresif', '#FEF3C7', '#B45309', 'solid', 'gerigi'],
  ['bl-tanpa-bingkai', 'Teks Mengambang Tanpa Garis', 'Narasi', 'transparent', '#2B2622', 'none', 'kotak'],
  ['bl-stiker-tebal', 'Stiker Putih Bayangan Hitam', 'Gaya', '#FFFFFF', '#18181B', 'solid', 'bulat'],
  ['bl-kaget-kuning', 'Balon Kaget Kuning Tegas', 'Teriak', '#FACC15', '#18181B', 'solid', 'gerigi'],
  ['bl-catatan-tangan', 'Balon Tulisan Tangan', 'Gaya', '#FEF9C3', '#2B2622', 'dashed', 'kotak']
].map(([id, nama, kategori, warnaIsi, warnaGaris, tipeGaris, bentuk]) => ({
  id, nama, kategori, warnaIsi, warnaGaris, tipeGaris, bentuk
}));

// 8. Onomatope & Efek Komik (42 entri >= 40)
const onomatope = [
  ['on-boom', 'BOOM!', 'Ledakan', '#E4572E', 'ledakan'],
  ['on-wush', 'WUSH!', 'Gerak', '#1F7A8C', 'garis-gerak'],
  ['on-duar', 'DUAR!', 'Ledakan', '#DC2626', 'ledakan'],
  ['on-krik', 'KRIK... KRIK...', 'Komedi', '#64748B', 'teks'],
  ['on-zzz', 'ZZZ...', 'Tidur', '#3B82F6', 'melayang'],
  ['on-ting', 'TING!', 'Ide', '#F6C85F', 'kilau'],
  ['on-gedebuk', 'GEDEBUK!', 'Aksi', '#B45309', 'debu'],
  ['on-deg', 'DEG!', 'Kaget', '#E11D48', 'getar'],
  ['on-jreng', 'JRENG!', 'Drama', '#7C3AED', 'sorot'],
  ['on-ciee', 'CIEE~', 'Komedi', '#EC4899', 'hati'],
  ['on-hah', 'HAH?!', 'Kaget', '#EF4444', 'lingkar-kaget'],
  ['on-wah', 'WAH!', 'Kagum', '#F59E0B', 'bintang'],
  ['on-plok', 'PLOK PLOK!', 'Tepuk', '#10B981', 'kilau'],
  ['on-klik', 'KLIK!', 'UI', '#0EA5E9', 'bintang'],
  ['on-sreet', 'SREET!', 'Aksi', '#0F172A', 'garis-gerak'],
  ['on-ngik', 'NGIK...', 'Komedi', '#6B7280', 'teks'],
  ['on-ssst', 'SSST!', 'Bisik', '#475569', 'teks'],
  ['on-nyess', 'NYESS!', 'Segar', '#06B6D4', 'kilau'],
  ['on-kriuk', 'KRIUK!', 'Makan', '#D97706', 'ledakan'],
  ['on-srut', 'SRUUUT!', 'Minum', '#2563EB', 'melayang'],
  ['on-brrr', 'BRRR!', 'Dingin', '#38BDF8', 'getar'],
  ['on-huh', 'HUH!', 'Kesal', '#B91C1C', 'urat'],
  ['on-hiks', 'HIKS...', 'Sedih', '#60A5FA', 'keringat'],
  ['on-ngeng', 'NGEENG!', 'Cepat', '#EA580C', 'garis-gerak'],
  ['on-tada', 'TA-DAA!', 'Kejutan', '#EAB308', 'bintang'],
  ['on-clap', 'YES!', 'Menang', '#16A34A', 'bintang'],
  ['on-oops', 'OOPS!', 'Lucu', '#F97316', 'keringat'],
  ['on-zap', 'ZAP!', 'Listrik', '#FACC15', 'listrik'],
  ['on-tok-tok', 'TOK TOK!', 'Ketuk', '#78350F', 'getar'],
  ['on-cling', 'CLING!', 'Bersih', '#14B8A6', 'kilau'],
  ['on-grrr', 'GRRR!', 'Marah', '#DC2626', 'urat'],
  ['on-fyuh', 'FYUH...', 'Lega', '#22C55E', 'melayang'],
  ['on-ef-kecepatan', 'Efek Garis Kecepatan', 'Efek Visual', '#18181B', 'speedlines'],
  ['on-ef-fokus', 'Efek Garis Fokus Radial', 'Efek Visual', '#2B2622', 'fokus'],
  ['on-ef-bintang', 'Efek Taburan Bintang', 'Efek Visual', '#F6C85F', 'bintang'],
  ['on-ef-keringat', 'Efek Tetes Keringat Panik', 'Efek Visual', '#38BDF8', 'keringat'],
  ['on-ef-urat', 'Efek Urat Nadi Marah', 'Efek Visual', '#DC2626', 'urat'],
  ['on-ef-hati', 'Efek Hati Melayang', 'Efek Visual', '#F43F5E', 'hati'],
  ['on-ef-debu', 'Efek Awan Debu Lari', 'Efek Visual', '#A8A29E', 'debu'],
  ['on-ef-kaget', 'Efek Lingkaran Kaget', 'Efek Visual', '#E4572E', 'lingkar-kaget'],
  ['on-ef-kilau', 'Efek Kilau Bersinar', 'Efek Visual', '#FDE047', 'kilau'],
  ['on-ef-petir', 'Efek Sambar Petir Kecil', 'Efek Visual', '#FACC15', 'listrik']
].map(([id, teks, kategori, warna, tipeEfek]) => ({ id, nama: teks, teks, kategori, warna, tipeEfek }));

// 9. Gaya Gambar Panel Komik (16 entri >= 15)
const gayaKomik = [
  ['gk-garis-tebal', 'Garis Hitam Tebal Modern', '#FFFFFF', '#2B2622', 'solid', 3.5, 'none'],
  ['gk-cat-air', 'Cat Air Pastel Hangat', '#FFFDF7', '#4B5563', 'solid', 2, 'saturate(1.2)'],
  ['gk-halftone', 'Komik Halftone Retro', '#FEF9C3', '#18181B', 'solid', 3, 'contrast(1.2)'],
  ['gk-sepia', 'Komik Sepia Vintage', '#F3E8D2', '#451A03', 'solid', 2.5, 'sepia(70%)'],
  ['gk-monokrom', 'Manga Hitam Putih', '#FFFFFF', '#09090B', 'solid', 3, 'grayscale(100%) contrast(1.25)'],
  ['gk-neon', 'Komik Neon Malam', '#0F172A', '#38BDF8', 'solid', 3, 'saturate(1.4)'],
  ['gk-koran', 'Strip Kertas Koran', '#F5EFE6', '#1C1917', 'solid', 2, 'grayscale(65%) sepia(25%)'],
  ['gk-pensil', 'Sketsa Pensil Kasar', '#FAF8F5', '#374151', 'bergetar', 2.5, 'grayscale(100%)'],
  ['gk-bulat-lucu', 'Panel Sudut Bulat Ceria', '#FFF7ED', '#EA580C', 'bulat', 3, 'none'],
  ['gk-sobek-kertas', 'Panel Tepi Kertas Sobek', '#FBF6EC', '#29170B', 'sobek', 2.5, 'none'],
  ['gk-kuning-aksi', 'Panel Aksi Kuning Hitam', '#FACC15', '#18181B', 'solid', 4, 'contrast(1.15)'],
  ['gk-batik-lembut', 'Panel Aksen Nusantara', '#FAF0CA', '#7C2D12', 'double', 3, 'none'],
  ['gk-webtoon-bersih', 'Webtoon Bersih Tanpa Tepi', '#FFFFFF', '#CBD5E1', 'tipis', 1.5, 'none'],
  ['gk-komik-90', 'Komik Majalah Anak 90-an', '#ECFDF5', '#065F46', 'solid', 3, 'saturate(1.2)'],
  ['gk-dramatis-gelap', 'Komik Misteri Gelap', '#18181B', '#F6C85F', 'solid', 3, 'contrast(1.2)'],
  ['gk-krayon-anak', 'Krayon Warna Hangat', '#FEFCE8', '#B45309', 'bergetar', 3.5, 'saturate(1.3)']
].map(([id, nama, latar, garis, bingkai, tebalGaris, filterCss]) => ({
  id, nama, latar, garis, bingkai, tebalGaris, filterCss
}));

// 10. Animasi Logo Masuk (42 entri >= 40)
const animasiLogoMasuk = [
  ['alm-stroke-draw', 'Menulis Garis (Stroke Draw SVG)', 'Garis'],
  ['alm-coret-kuas', 'Coretan Kuas Mengisi', 'Garis'],
  ['alm-pecah-satu', 'Pecah Kepingan Lalu Menyatu', 'Partikel'],
  ['alm-tinta-sebar', 'Tinta Menyebar Halus', 'Artistik'],
  ['alm-kertas-robek', 'Muncul Dari Kertas Robek', 'Artistik'],
  ['alm-partikel-kumpul', 'Partikel Berkumpul Jadi Logo', 'Partikel'],
  ['alm-shine-sweep', 'Kilap Cahaya Melintas (Shine)', 'Cahaya'],
  ['alm-ketik-huruf', 'Ketik Huruf Demi Huruf', 'Teks'],
  ['alm-loncat-huruf', 'Loncat Ceria Per Elemen', 'Dinamis'],
  ['alm-jatuh-pantul', 'Jatuh Dari Atas & Memantul', 'Dinamis'],
  ['alm-putar-3d', 'Putar 3D Membalik Masuk', '3D'],
  ['alm-glitch-masuk', 'Glitch Digital Menyala', 'Digital'],
  ['alm-neon-nyala', 'Lampu Neon Berkedip Nyala', 'Cahaya'],
  ['alm-sorot-panggung', 'Lampu Sorot Panggung', 'Cahaya'],
  ['alm-sapu-cat', 'Sapu Cat Berwarna', 'Artistik'],
  ['alm-konfeti', 'Ledakan Konfeti Perayaan', 'Partikel'],
  ['alm-gelombang-masuk', 'Bergelombang Mengalir', 'Dinamis'],
  ['alm-tirai-buka', 'Tirai Ganda Membuka', 'Transisi'],
  ['alm-zoom-cepat', 'Zoom Cepat Dari Jauh', 'Zoom'],
  ['alm-zoom-hentak', 'Hentakan Dari Besar ke Pas', 'Zoom'],
  ['alm-geser-kiri', 'Meluncur Cepat Dari Kiri', 'Geser'],
  ['alm-geser-kanan', 'Meluncur Cepat Dari Kanan', 'Geser'],
  ['alm-naik-bawah', 'Muncul Dari Garis Bawah', 'Geser'],
  ['alm-pudar-lembut', 'Pudar Masuk Elegan', 'Dasar'],
  ['alm-putar-kincir', 'Berputar Mengerem Halus', 'Dinamis'],
  ['alm-stempel-ketok', 'Stempel Mengetuk Kertas', 'Dinamis'],
  ['alm-elastis-melebar', 'Elastis Melebar Tengah', 'Dinamis'],
  ['alm-garis-bawah', 'Garis Bawah Meluncur Dulu', 'Garis'],
  ['alm-bingkai-lukis', 'Bingkai Melukis Baru Logo', 'Garis'],
  ['alm-iris-lingkar', 'Lingkaran Membuka Logo', 'Transisi'],
  ['alm-pixel-susun', 'Piksel Retro Tersusun', 'Digital'],
  ['alm-bayangan-pisah', 'Warna Terpisah Lalu Rapat', 'Digital'],
  ['alm-bintang-percik', 'Percikan Bintang Emas', 'Partikel'],
  ['alm-lipat-origami', 'Lipatan Kertas Origami', '3D'],
  ['alm-ayun-gantung', 'Mengayun Seperti Papan Nama', '3D'],
  ['alm-sorot-diagonal', 'Kilau Diagonal Tajam', 'Cahaya'],
  ['alm-blur-fokus', 'Dari Kabur Menjadi Tajam', 'Dasar'],
  ['alm-denyut-nadi', 'Denyut Awal Kuat', 'Dinamis'],
  ['alm-kereta-cepat', 'Melintas Cepat Berhenti Tepat', 'Geser'],
  ['alm-tetes-warna', 'Tetesan Warna Mekar', 'Artistik'],
  ['alm-kartu-muncul', 'Kartu Merek Mengangkat', '3D'],
  ['alm-cahaya-terbit', 'Terbit Seperti Matahari Pagi', 'Cahaya']
].map(([id, nama, kategori]) => ({ id, nama, kategori }));

// 11. Animasi Logo Keluar & Loop (22 entri >= 20)
const animasiLogoKeluar = [
  ['alk-pudar', 'Pudar Menghilang Lembut', 'Keluar'],
  ['alk-pecah', 'Pecah Menjadi Partikel', 'Keluar'],
  ['alk-tersedot', 'Tersedot Mengecil ke Tengah', 'Keluar'],
  ['alk-berkedip', 'Berkedip Lalu Padam', 'Keluar'],
  ['alk-geser-kiri', 'Meluncur Keluar ke Kiri', 'Keluar'],
  ['alk-geser-atas', 'Naik Menghilang ke Atas', 'Keluar'],
  ['alk-tirai-tutup', 'Tirai Menutup Rapat', 'Keluar'],
  ['alk-zoom-lewat', 'Zoom Menembus Kamera', 'Keluar'],
  ['alk-jatuh-bawah', 'Jatuh Keluar ke Bawah', 'Keluar'],
  ['alk-glitch-hilang', 'Glitch Putus Sinyal', 'Keluar'],
  ['alk-tinta-hilang', 'Luntur Seperti Tinta', 'Keluar'],
  ['alk-putar-balik', 'Putar 3D Menghilang', 'Keluar'],
  ['alk-loop-melayang', 'Loop Melayang Pelan', 'Loop'],
  ['alk-loop-denyut', 'Loop Denyut Lembut', 'Loop'],
  ['alk-loop-putar', 'Loop Berputar Lambat', 'Loop'],
  ['alk-loop-kilau', 'Loop Kilau Cahaya Berkala', 'Loop'],
  ['alk-loop-napas', 'Loop Bernapas Halus', 'Loop'],
  ['alk-loop-getar-kecil', 'Loop Sketsa Hidup', 'Loop'],
  ['alk-loop-goyang-ayun', 'Loop Mengayun Ringan', 'Loop'],
  ['alk-loop-neon-kedip', 'Loop Neon Berdenyut', 'Loop'],
  ['alk-loop-partikel', 'Loop Percikan Kecil', 'Loop'],
  ['alk-diam-akhir', 'Diam Tenang Sampai Selesai', 'Dasar']
].map(([id, nama, kategori]) => ({ id, nama, kategori }));

// 12. Latar Logo (32 entri >= 30)
const latarLogo = [
  ['llg-transparan', 'Latar Transparan (Untuk Overlay)', 'Transparan', 'transparent', 'none'],
  ['llg-krem-hangat', 'Kertas Krem Hangat', 'Solid', '#FBF6EC', 'kertas'],
  ['llg-putih-bersih', 'Putih Minimalis', 'Solid', '#FFFFFF', 'none'],
  ['llg-arang-gelap', 'Arang Hangat Elegan', 'Solid', '#1E1B18', 'none'],
  ['llg-terakota', 'Merah Terakota Khas', 'Solid', '#E4572E', 'none'],
  ['llg-teal-dalam', 'Biru Teal Mendalam', 'Solid', '#1F7A8C', 'none'],
  ['llg-kuning-cerah', 'Kuning Mentega Ceria', 'Solid', '#F6C85F', 'none'],
  ['llg-grad-hangat', 'Gradien Hangat Bergerak', 'Gradien', 'linear-gradient(135deg,#FBF6EC,#F6C85F)', 'grad'],
  ['llg-grad-senja', 'Gradien Senja Terakota', 'Gradien', 'linear-gradient(135deg,#E4572E,#7C2D12)', 'grad'],
  ['llg-grad-laut', 'Gradien Samudera Biru', 'Gradien', 'linear-gradient(135deg,#0F172A,#1F7A8C)', 'grad'],
  ['llg-grad-hutan', 'Gradien Hijau Segar', 'Gradien', 'linear-gradient(135deg,#064E3B,#10B981)', 'grad'],
  ['llg-grad-aurora', 'Gradien Aurora Ungu Teal', 'Gradien', 'linear-gradient(135deg,#312E81,#0D9488)', 'grad'],
  ['llg-batik-kawung', 'Pola Batik Kawung Halus', 'Nusantara', '#2B1B12', 'batik'],
  ['llg-batik-parang', 'Pola Batik Parang Bergerak', 'Nusantara', '#3E271A', 'batik'],
  ['llg-geo-isometrik', 'Geometri Segitiga Bergerak', 'Geometris', '#F8FAFC', 'geo'],
  ['llg-geo-garis', 'Garis Diagonal Modern', 'Geometris', '#18181B', 'geo'],
  ['llg-bintang-malam', 'Langit Bintang Berkelip', 'Animasi', '#0B132B', 'bintang'],
  ['llg-orbit-luar', 'Orbit Galaksi Tenang', 'Animasi', '#111827', 'bintang'],
  ['llg-awan-pagi', 'Awan Pagi Mengalir', 'Animasi', '#E0F2FE', 'awan'],
  ['llg-awan-senja', 'Awan Senja Hangat', 'Animasi', '#FFEDD5', 'awan'],
  ['llg-kota-malam', 'Siluet Kota Malam', 'Suasana', '#0F172A', 'kota'],
  ['llg-panggung-sorot', 'Panggung Sorot Gelap', 'Suasana', '#18181B', 'sorot'],
  ['llg-papan-tulis', 'Papan Tulis Kapur', 'Tekstur', '#1E3A2F', 'kertas'],
  ['llg-kertas-koran', 'Tekstur Kertas Kraft', 'Tekstur', '#EADBC8', 'kertas'],
  ['llg-partikel-emas', 'Partikel Emas Melayang', 'Animasi', '#1C1917', 'partikel'],
  ['llg-partikel-warna', 'Konfeti Pastel Lembut', 'Animasi', '#FFFBEB', 'partikel'],
  ['llg-garis-neon', 'Grid Neon Retro 80-an', 'Retro', '#09090B', 'neon'],
  ['llg-cyber-biru', 'Garis Sirkuit Biru', 'Retro', '#020617', 'neon'],
  ['llg-titik-halftone', 'Bintik Halftone Komik', 'Tekstur', '#FEF08A', 'titik'],
  ['llg-gelombang-suara', 'Gelombang Energi Tengah', 'Animasi', '#264653', 'gelombang'],
  ['llg-grid-arsitek', 'Kertas Grid Arsitek', 'Tekstur', '#F1F5F9', 'grid'],
  ['llg-kain-linen', 'Tekstur Kain Linen Krem', 'Tekstur', '#F4EDE4', 'kertas']
].map(([id, nama, kategori, warna, pola]) => ({ id, nama, kategori, warna, pola }));

// 13. Template Karusel (42 entri >= 40)
const templateKarusel = [
  ['kr-sampul-besar', 'Sampul Judul Besar Tegas', 'Sampul'],
  ['kr-sampul-angka', 'Sampul Angka Raksasa', 'Sampul'],
  ['kr-sampul-tanya', 'Sampul Pertanyaan Penasaran', 'Sampul'],
  ['kr-sampul-tokoh', 'Sampul dengan Tokoh Menyapa', 'Sampul'],
  ['kr-daftar-nomor', 'Daftar Bernomor 1–5', 'Daftar'],
  ['kr-daftar-centang', 'Checklist Siap Praktik', 'Daftar'],
  ['kr-daftar-kartu', 'Daftar Kartu Mengambang', 'Daftar'],
  ['kr-mitos-fakta', 'Mitos vs Fakta Berdampingan', 'Perbandingan'],
  ['kr-sebelum-sesudah', 'Sebelum vs Sesudah', 'Perbandingan'],
  ['kr-pro-kontra', 'Kelebihan vs Kekurangan', 'Perbandingan'],
  ['kr-pemula-mahir', 'Cara Pemula vs Cara Efektif', 'Perbandingan'],
  ['kr-langkah-demi-langkah', 'Tutorial Langkah demi Langkah', 'Tutorial'],
  ['kr-resep-bahan', 'Daftar Bahan & Langkah Resep', 'Tutorial'],
  ['kr-alat-wajib', 'Peralatan yang Dibutuhkan', 'Tutorial'],
  ['kr-kutipan-besar', 'Kartu Kutipan Inspiratif', 'Kutipan'],
  ['kr-kutipan-tokoh', 'Kutipan Ahli / Tokoh', 'Kutipan'],
  ['kr-statistik-besar', 'Statistik Angka Sorot Besar', 'Data'],
  ['kr-infografik-batang', 'Grafik Batang Perbandingan', 'Data'],
  ['kr-linimasa', 'Linimasa Kronologi Kejadian', 'Cerita'],
  ['kr-cerita-3-babak', 'Cerita Tiga Babak', 'Cerita'],
  ['kr-studi-kasus', 'Studi Kasus Masalah & Solusi', 'Cerita'],
  ['kr-tanya-jawab', 'Format Tanya Jawab (Q&A)', 'Edukasi'],
  ['kr-istilah-kamus', 'Penjelasan Istilah Baru', 'Edukasi'],
  ['kr-kesalahan-umum', '3 Kesalahan yang Sering Terjadi', 'Edukasi'],
  ['kr-tips-cepat', 'Tips Cepat 1 Menit', 'Edukasi'],
  ['kr-rekap-mingguan', 'Rekap Kabar Mingguan', 'Berita'],
  ['kr-profil-tokoh', 'Kartu Profil & Peran', 'Cerita'],
  ['kr-peta-konsep', 'Peta Konsep Hubungan Ide', 'Edukasi'],
  ['kr-peringatan-penting', 'Kartu Peringatan Penting', 'Berita'],
  ['kr-ulasan-produk', 'Ulasan Jujur Produk', 'Bisnis'],
  ['kr-harga-paket', 'Perbandingan Paket / Harga', 'Bisnis'],
  ['kr-testimoni', 'Kartu Testimoni Pelanggan', 'Bisnis'],
  ['kr-promo-umkm', 'Karusel Promo Produk Lokal', 'Bisnis'],
  ['kr-sejarah-singkat', 'Kilas Sejarah Nusantara', 'Budaya'],
  ['kr-kata-daerah', 'Kamus Kata Bahasa Daerah', 'Budaya'],
  ['kr-fakta-unik', 'Tahukah Kamu? Fakta Unik', 'Edukasi'],
  ['kr-kebiasaan-baik', 'Kebiasaan Harian Produktif', 'Inspirasi'],
  ['kr-refleksi-diri', 'Pertanyaan Refleksi Akhir Pekan', 'Inspirasi'],
  ['kr-penutup-simpan', 'Penutup: Simpan & Bagikan', 'Penutup'],
  ['kr-penutup-diskusi', 'Penutup: Ajak Diskusi Komentar', 'Penutup'],
  ['kr-penutup-ikuti', 'Penutup: Ringkasan & Ikuti Seri', 'Penutup'],
  ['kr-penutup-tautan', 'Penutup: Arahkan ke Tautan Bio', 'Penutup']
].map(([id, nama, kategori]) => ({ id, nama, kategori }));

// 14. Gaya Visual Karusel (32 entri >= 30)
const gayaKarusel = [
  ['gkrs-neobrutal', 'Neo-Brutalist Kertas Hangat', '#FBF6EC', '#FFFFFF', '#2B2622', '#E4572E', '#F6C85F', 'Bricolage Grotesque', 'Plus Jakarta Sans'],
  ['gkrs-neobrutal-gelap', 'Neo-Brutalist Arang Gelap', '#1F1B18', '#2C2723', '#FAF5EC', '#F26B43', '#F6C85F', 'Bricolage Grotesque', 'Plus Jakarta Sans'],
  ['gkrs-minimal-putih', 'Minimalis Putih Bersih', '#FFFFFF', '#F8FAFC', '#0F172A', '#1F7A8C', '#E2E8F0', 'Plus Jakarta Sans', 'Plus Jakarta Sans'],
  ['gkrs-editorial', 'Editorial Majalah Klasik', '#F7F3EA', '#FFFFFF', '#1C1917', '#B91C1C', '#FDE68A', 'Fraunces', 'Lora'],
  ['gkrs-papan-tulis', 'Papan Tulis Kapur', '#1E3A2F', '#264B3C', '#F8FAFC', '#FDE047', '#34D399', 'Caveat', 'Plus Jakarta Sans'],
  ['gkrs-komik-kuning', 'Komik Cerah Aksi', '#FACC15', '#FFFFFF', '#18181B', '#DC2626', '#38BDF8', 'Fredoka', 'Plus Jakarta Sans'],
  ['gkrs-retro-90', 'Retro Majalah 90-an', '#F2E8CF', '#FFF8EB', '#2B2D42', '#BC4749', '#A7C957', 'Oswald', 'DM Sans'],
  ['gkrs-batik-emas', 'Batik Nusantara Emas', '#2B1B12', '#3E271A', '#FBF6EC', '#F6C85F', '#E4572E', 'Fraunces', 'Plus Jakarta Sans'],
  ['gkrs-neon-gelap', 'Neon Gelap Futuristik', '#0B132B', '#1C2541', '#F8FAFC', '#38BDF8', '#F472B6', 'Syne', 'Manrope'],
  ['gkrs-pastel-peach', 'Pastel Peach Lembut', '#FFF5F0', '#FFFFFF', '#431407', '#FB7185', '#FDBA74', 'Outfit', 'Plus Jakarta Sans'],
  ['gkrs-pastel-mint', 'Pastel Mint Segar', '#ECFDF5', '#FFFFFF', '#064E3B', '#10B981', '#A7F3D0', 'Outfit', 'DM Sans'],
  ['gkrs-korporat-biru', 'Korporat LinkedIn Profesional', '#F1F5F9', '#FFFFFF', '#0F172A', '#0369A1', '#BAE6FD', 'Manrope', 'Plus Jakarta Sans'],
  ['gkrs-buku-catatan', 'Buku Catatan Pelajar', '#FEF9C3', '#FFFDF5', '#292524', '#2563EB', '#FDE047', 'Patrick Hand', 'Plus Jakarta Sans'],
  ['gkrs-kraft-cokelat', 'Kertas Kraft Hangat', '#EADBC8', '#FAF3E7', '#29170B', '#B45309', '#F6C85F', 'Fraunces', 'Lora'],
  ['gkrs-kopi-senja', 'Kafe Kopi Pagi', '#FAF7F2', '#FFFFFF', '#3F2305', '#9A3412', '#FDBA74', 'Playfair Display', 'Plus Jakarta Sans'],
  ['gkrs-tech-mono', 'Terminal Kode Monospace', '#09090B', '#18181B', '#4ADE80', '#22C55E', '#FACC15', 'JetBrains Mono', 'Space Mono'],
  ['gkrs-merah-berita', 'Kartu Berita Tegas', '#FFFFFF', '#F8FAFC', '#111827', '#B91C1C', '#FACC15', 'Oswald', 'Plus Jakarta Sans'],
  ['gkrs-ungu-kreatif', 'Ungu Studio Kreatif', '#F5F3FF', '#FFFFFF', '#2E1065', '#7C3AED', '#FDE047', 'Outfit', 'Manrope'],
  ['gkrs-monokrom-noir', 'Monokrom Kontras Tinggi', '#18181B', '#27272A', '#FAFAFA', '#FFFFFF', '#A1A1AA', 'Syne', 'Plus Jakarta Sans'],
  ['gkrs-tropis-laut', 'Pesisir Tropis Cerah', '#E0F2FE', '#FFFFFF', '#0C4A6E', '#0284C7', '#FDE047', 'Fredoka', 'Plus Jakarta Sans'],
  ['gkrs-wayang-merah', 'Wayang Merah & Emas', '#450A0A', '#7F1D1D', '#FEF3C7', '#F59E0B', '#FDE047', 'Bricolage Grotesque', 'Plus Jakarta Sans'],
  ['gkrs-hijau-alam', 'Hijau Organik Alam', '#F0FDF4', '#FFFFFF', '#14532D', '#16A34A', '#FEF08A', 'Fraunces', 'DM Sans'],
  ['gkrs-kuning-sorot', 'Kuning Sorot Penuh Energi', '#FEF08A', '#FFFFFF', '#18181B', '#E4572E', '#1F7A8C', 'Rubik', 'Plus Jakarta Sans'],
  ['gkrs-biru-malam', 'Biru Malam Tenang', '#0F172A', '#1E293B', '#F8FAFC', '#38BDF8', '#F6C85F', 'Outfit', 'Plus Jakarta Sans'],
  ['gkrs-terakota-penuh', 'Terakota Kuat', '#E4572E', '#FFFFFF', '#FFFFFF', '#2B2622', '#F6C85F', 'Bricolage Grotesque', 'Plus Jakarta Sans'],
  ['gkrs-lavender', 'Lavender Lembut', '#FAF5FF', '#FFFFFF', '#3B0764', '#9333EA', '#E9D5FF', 'Lora', 'Plus Jakarta Sans'],
  ['gkrs-koran-klasik', 'Koran Klasik Serif', '#F5EFE6', '#FBF8F3', '#1C1917', '#1C1917', '#D6D3D1', 'Playfair Display', 'Lora'],
  ['gkrs-sport-tegas', 'Olahraga Tegas', '#111827', '#1F2937', '#FFFFFF', '#EF4444', '#FACC15', 'Bebas Neue', 'Manrope'],
  ['gkrs-dapur-manis', 'Dapur Resep Hangat', '#FFF7ED', '#FFFFFF', '#431407', '#EA580C', '#FED7AA', 'Fredoka', 'Plus Jakarta Sans'],
  ['gkrs-pasir-pantai', 'Pasir Pantai Netral', '#FAF3E0', '#FFFFFF', '#2B2622', '#1F7A8C', '#E9C46A', 'Manrope', 'DM Sans'],
  ['gkrs-retro-8bit', 'Piksel Retro 8-Bit', '#1D2B53', '#29366F', '#FFF1E8', '#FFEC27', '#FF004D', 'VT323', 'Space Mono'],
  ['gkrs-arsip-foto', 'Album Foto Minimal', '#F4F4F5', '#FFFFFF', '#18181B', '#52525B', '#F6C85F', 'Bricolage Grotesque', 'Plus Jakarta Sans']
].map(([id, nama, latar, permukaan, teks, aksen, sorot, fontJudul, fontIsi]) => ({
  id, nama, latar, permukaan, teks, aksen, sorot, fontJudul, fontIsi
}));

// 15. Tata Letak Per Slide Karusel (26 entri >= 25)
const tataLetakSlide = [
  ['tls-teks-tengah', 'Teks Terpusat di Tengah', 'tengah'],
  ['tls-atas-tokoh-bawah', 'Judul Atas + Tokoh di Bawah', 'tokoh-bawah'],
  ['tls-split-kiri-kanan', 'Belah Kiri Teks · Kanan Visual', 'split-hor'],
  ['tls-split-kanan-kiri', 'Belah Kiri Visual · Kanan Teks', 'split-hor-balik'],
  ['tls-kartu-mengambang', 'Kartu Isi Mengambang', 'kartu'],
  ['tls-kolom-ganda', 'Dua Kolom Perbandingan', 'dua-kolom'],
  ['tls-angka-raksasa', 'Angka Raksasa + Penjelasan', 'angka-besar'],
  ['tls-daftar-poin', 'Daftar Poin Berurut', 'daftar'],
  ['tls-gambar-overlay', 'Gambar Penuh + Teks Bawah', 'overlay'],
  ['tls-kutipan-tengah', 'Kutipan Besar Tengah', 'kutipan'],
  ['tls-atas-bawah', 'Atas Judul · Bawah Kartu', 'atas-bawah'],
  ['tls-judul-ikon-besar', 'Ikon Besar di Atas + Teks', 'ikon-atas'],
  ['tls-tokoh-samping', 'Tokoh Menyapa di Samping', 'tokoh-samping'],
  ['tls-badge-atas', 'Lencana Sorot + Judul Tebal', 'badge'],
  ['tls-linimasa-vertikal', 'Titik Linimasa Kiri', 'linimasa'],
  ['tls-tiga-kotak', 'Tiga Kotak Poin Ringkas', 'tiga-kotak'],
  ['tls-dialog-dua', 'Dialog Dua Balon Kata', 'dialog'],
  ['tls-mitos-fakta-split', 'Kotak Kiri Merah · Kanan Hijau', 'mitos-fakta'],
  ['tls-fokus-sudut', 'Judul Sudut Kiri + Aksen Kanan', 'sudut'],
  ['tls-statistik-grafik', 'Judul + Mini Grafik Batang', 'grafik'],
  ['tls-catatan-tempel', 'Kertas Sticky Note Tengah', 'stiker'],
  ['tls-langkah-besar', 'Nomor Langkah di Pojok Atas', 'langkah'],
  ['tls-penutup-cta', 'Penutup Ajakan Simpan & Ikuti', 'cta'],
  ['tls-penutup-bio', 'Penutup Kartu Profil & Bio', 'cta-bio'],
  ['tls-kuesioner', 'Pertanyaan Interaktif Pembaca', 'tanya'],
  ['tls-sampul-editorial', 'Sampul Majalah Judul Besar', 'sampul']
].map(([id, nama, mode]) => ({ id, nama, mode }));

// 16. Ikon & Stiker SVG (>= 1.024 elemen unik lintas 16 kategori & variasi gaya visual)
const ELEMEN_KATEGORI_EKSTRA = [
  { id: 'furnitur', nama: 'Furnitur & Ruangan', warna: ['#F6C85F', '#8C4A27', '#1F7A8C', '#E4572E'] },
  { id: 'dekorasi', nama: 'Dekorasi & Pesta', warna: ['#E4572E', '#F6C85F', '#EC4899', '#8B5CF6'] },
  { id: 'teknologi', nama: 'Teknologi & Gadget', warna: ['#0284C7', '#18181B', '#10B981', '#6366F1'] },
  { id: 'olahraga', nama: 'Olahraga & Hobi', warna: ['#EA580C', '#16A34A', '#2563EB', '#FACC15'] },
  { id: 'musik', nama: 'Musik & Audio', warna: ['#7C3AED', '#E11D48', '#F59E0B', '#0D9488'] }
];

const NAMA_EKSTRA = {
  furnitur: ['Kursi Kayu', 'Meja Belajar', 'Lampu Gantung', 'Rak Buku', 'Bantal Sofa', 'Jam Dinding', 'Cermin Bulat', 'Pot Tanaman', 'Karpet Hangat', 'Lemari Mini', 'Tirai Jendela', 'Tangga Kecil', 'Meja Kafe', 'Laci Arsip', 'Bingkai Foto', 'Papan Gabus'],
  dekorasi: ['Balon Ulang Tahun', 'Bunting Segitiga', 'Lampion Merah', 'Kembang Api', 'Pita Hadiah', 'Bunga Meja', 'Lilin Aroma', 'Konfeti Bintang', 'Mahkota Kertas', 'Topi Pesta', 'Banner Ucapan', 'Kartu Pos', 'Stiker Hati', 'Kalung Bunga', 'Lantern Malam', 'Spanduk Promo'],
  teknologi: ['Laptop Pro', 'Tablet Gambar', 'Mikrofon Studio', 'Kamera Aksi', 'Layar Monitor', 'Headset Gaming', 'Keyboard Mekanik', 'Mouse Nirkabel', 'Router WiFi', 'Kabel USB', 'Flashdisk', 'Smartwatch', 'Drone Mini', 'Lampu Ring', 'Konsol Game', 'Panel Surya'],
  olahraga: ['Bola Sepak', 'Raket Bulu Tangkis', 'Bola Basket', 'Sepeda Gunung', 'Matras Yoga', 'Tali Lompat', 'Medali Emas', 'Piala Turnamen', 'Stopwatch Lari', 'Helm Sepeda', 'Papan Seluncur', 'Botol Minum', 'Ransel Kemah', 'Tenda Dome', 'Senter Kemah', 'Kompas Arah'],
  musik: ['Gitar Akustik', 'Ukulele', 'Gendang Mini', 'Keyboard Piano', 'Mikrofon Vokal', 'Vinyl Piringan', 'Not Balok', 'Speaker Aktif', 'Headphone Studio', 'Suling Bambu', 'Angklung Nada', 'Trompet', 'Tamborin', 'Biola Klasik', 'Mixer Audio', 'Gelombang Suara']
};

function buatVarianElemenSvg(dasarSvg, idxVarian, warnaAksen) {
  const mode = idxVarian % 4;
  if (mode === 0) return dasarSvg;
  if (mode === 1) {
    return `<rect x="4" y="4" width="56" height="56" rx="14" fill="${warnaAksen}" fill-opacity="0.16" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3"/>${dasarSvg}`;
  }
  if (mode === 2) {
    return `<circle cx="32" cy="32" r="27" fill="${warnaAksen}" fill-opacity="0.18" stroke="${warnaAksen}" stroke-width="2.5"/>${dasarSvg}`;
  }
  return `<g transform="translate(32,32) scale(0.84) translate(-32,-32)">${dasarSvg}</g><circle cx="53" cy="11" r="4.5" fill="${warnaAksen}" stroke="currentColor" stroke-width="1.6"/>`;
}

const ikonStiker = [];
const NAMA_VARIAN_GAYA = ['Klasik', 'Kartu Lencana', 'Lingkar Sorot', 'Stiker Kilau'];
for (const k of KELOMPOK_IKON) {
  const daftarNama = NAMA_BENTUK[k.id];
  daftarNama.forEach((namaIkon, idx) => {
    const kontenSvg = buatIkonSvg(k.id, idx, namaIkon);
    for (let v = 0; v < 3; v++) {
      const suffix = v === 0 ? '' : ` · ${NAMA_VARIAN_GAYA[v]}`;
      const id = v === 0
        ? `ik-${k.id}-${String(idx + 1).padStart(2, '0')}`
        : `ik-${k.id}-${String(idx + 1).padStart(2, '0')}-v${v}`;
      const warnaDefault = ['#E4572E', '#1F7A8C', '#F6C85F', '#2B2622'][(idx + v) % 4];
      const svgIsi = buatVarianElemenSvg(kontenSvg, v, warnaDefault);
      ikonStiker.push({
        id,
        nama: `${namaIkon}${suffix}`,
        kategori: k.nama,
        warnaDefault,
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">${svgIsi}</svg>`
      });
    }
  });
}

for (const ek of ELEMEN_KATEGORI_EKSTRA) {
  const daftar = NAMA_EKSTRA[ek.id];
  daftar.forEach((namaItem, idx) => {
    for (let v = 0; v < 3; v++) {
      const warnaDefault = ek.warna[(idx + v) % ek.warna.length];
      const rot = ((idx * 17 + v * 11) % 24) - 12;
      const bentukDasar = idx % 3 === 0
        ? `<g transform="rotate(${rot} 32 32)"><rect x="14" y="16" width="36" height="32" rx="8" fill="${warnaDefault}" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="32" r="7" fill="#FFFDF7" stroke="currentColor" stroke-width="2"/></g>`
        : idx % 3 === 1
          ? `<g transform="rotate(${rot} 32 32)"><polygon points="32,10 52,26 45,50 19,50 12,26" fill="${warnaDefault}" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M24 32 H40 M32 24 V40" stroke="#FFFDF7" stroke-width="3" stroke-linecap="round"/></g>`
          : `<g transform="rotate(${rot} 32 32)"><circle cx="32" cy="32" r="20" fill="${warnaDefault}" stroke="currentColor" stroke-width="3"/><rect x="22" y="25" width="20" height="14" rx="4" fill="#FFFDF7" stroke="currentColor" stroke-width="2"/></g>`;
      const suffix = v === 0 ? '' : ` · ${NAMA_VARIAN_GAYA[v]}`;
      ikonStiker.push({
        id: `el-${ek.id}-${String(idx + 1).padStart(2, '0')}-v${v}`,
        nama: `${namaItem}${suffix}`,
        kategori: ek.nama,
        warnaDefault,
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">${buatVarianElemenSvg(bentukDasar, v, warnaDefault)}</svg>`
      });
    }
  });
}

// 17. Pola & Tekstur Latar (>= 108 entri)
const KATEGORI_POLA = [
  ['Batik Nusantara', 'batik', 12],
  ['Geometris', 'geometri', 12],
  ['Kertas & Buku', 'kertas', 12],
  ['Kain & Tenun', 'kain', 12],
  ['Grid & Garis', 'grid', 12],
  ['Titik & Polka', 'titik', 12],
  ['Gelombang Air', 'gelombang', 12],
  ['Awan & Langit', 'awan', 12],
  ['Bintang & Sorot', 'bintang', 12]
];
const polaLatar = [];
for (const [kat, tipe, jumlah] of KATEGORI_POLA) {
  for (let i = 1; i <= jumlah; i++) {
    polaLatar.push({
      id: `pol-${tipe}-${String(i).padStart(2, '0')}`,
      nama: `${kat} #${i}`,
      kategori: kat,
      tipe,
      skala: 20 + (i % 5) * 8,
      opasitas: Number((0.12 + (i % 4) * 0.06).toFixed(2)),
      warnaDasar: ['#FBF6EC', '#FFFFFF', '#FEF3C7', '#E0F2FE', '#1E1B18'][i % 5],
      warnaPola: ['#E4572E', '#1F7A8C', '#2B2622', '#D97706', '#F6C85F'][i % 5]
    });
  }
}

// 18. Pustaka Font (>= 32 entri)
const fontPustaka = [
  ['Bricolage Grotesque', 'Judul', '600,700,800'],
  ['Plus Jakarta Sans', 'Isi', '400,500,600,700'],
  ['Outfit', 'Judul', '600,700,800'],
  ['Manrope', 'Isi', '500,600,700'],
  ['DM Sans', 'Isi', '400,500,700'],
  ['Inter', 'Isi', '400,600,700'],
  ['Poppins', 'Isi', '500,600,700'],
  ['Nunito', 'Isi', '500,700'],
  ['Fredoka', 'Display', '500,600,700'],
  ['Baloo 2', 'Display', '600,700,800'],
  ['Rubik', 'Judul', '600,700,800'],
  ['Syne', 'Display', '700,800'],
  ['Righteous', 'Display', '400'],
  ['Oswald', 'Judul', '600,700'],
  ['Bebas Neue', 'Display', '400'],
  ['Anton', 'Display', '400'],
  ['Fraunces', 'Judul', '600,700'],
  ['Playfair Display', 'Judul', '600,700'],
  ['Lora', 'Isi', '400,600,700'],
  ['Merriweather', 'Isi', '400,700'],
  ['Caveat', 'Tulisan Tangan', '600,700'],
  ['Patrick Hand', 'Tulisan Tangan', '400'],
  ['Kalam', 'Tulisan Tangan', '400,700'],
  ['Indie Flower', 'Tulisan Tangan', '400'],
  ['Shadows Into Light', 'Tulisan Tangan', '400'],
  ['Space Mono', 'Mono', '400,700'],
  ['JetBrains Mono', 'Mono', '400,600,700'],
  ['Fira Code', 'Mono', '400,600'],
  ['VT323', 'Mono', '400'],
  ['Press Start 2P', 'Display', '400'],
  ['Bangers', 'Display', '400'],
  ['Comfortaa', 'Judul', '600,700']
].map(([nama, kategori, bobot]) => ({
  id: nama.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  nama,
  kategori,
  bobot
}));

// 19. Palet Warna (>= 104 entri)
const GRUP_PALET = [
  { kat: 'Hangat', base: ['#FBF6EC', '#FFFFFF', '#E4572E', '#1F7A8C', '#F6C85F', '#2B2622'] },
  { kat: 'Nusantara', base: ['#2B1B12', '#3E271A', '#F6C85F', '#E4572E', '#FAF0CA', '#FBF6EC'] },
  { kat: 'Segar', base: ['#ECFDF5', '#FFFFFF', '#10B981', '#0369A1', '#FDE047', '#064E3B'] },
  { kat: 'Pastel', base: ['#FFF5F0', '#FFFFFF', '#FB7185', '#38BDF8', '#FDBA74', '#431407'] },
  { kat: 'Gelap & Neon', base: ['#0B132B', '#1C2541', '#38BDF8', '#F472B6', '#FACC15', '#F8FAFC'] },
  { kat: 'Editorial', base: ['#F5EFE6', '#FFFFFF', '#B91C1C', '#1C1917', '#D97706', '#1C1917'] },
  { kat: 'Korporat', base: ['#F1F5F9', '#FFFFFF', '#0284C7', '#0F172A', '#38BDF8', '#0F172A'] },
  { kat: 'Retro', base: ['#F2E8CF', '#FFF8EB', '#BC4749', '#386641', '#F2CC8F', '#2B2D42'] }
];
const AKSEN_VAR = ['#E4572E', '#1F7A8C', '#D97706', '#7C3AED', '#059669', '#DC2626', '#2563EB', '#DB2777', '#CA8A04', '#0D9488', '#4F46E5', '#EA580C', '#16A34A'];
const paletWarna = [];
let pIdx = 1;
for (const g of GRUP_PALET) {
  for (let i = 0; i < 13; i++) {
    const warnaAksen = AKSEN_VAR[(pIdx + i) % AKSEN_VAR.length];
    const warnaSorot = ['#F6C85F', '#FDE047', '#A7F3D0', '#BAE6FD', '#FDBA74'][i % 5];
    paletWarna.push({
      id: `pal-${String(pIdx).padStart(3, '0')}`,
      nama: `${g.kat} Harmoni #${i + 1}`,
      kategori: g.kat,
      warna: {
        latar: g.base[0],
        permukaan: g.base[1],
        utama: i === 0 ? g.base[2] : warnaAksen,
        sekunder: g.base[3],
        sorot: warnaSorot,
        teks: g.base[5]
      }
    });
    pIdx++;
  }
}

// 20. Tema Tautan Bio (22 entri >= 20)
const temaTautanBio = gayaKarusel.slice(0, 22).map((g, idx) => ({
  id: `tbio-${String(idx + 1).padStart(2, '0')}`,
  nama: g.nama,
  latar: g.latar,
  kartu: g.permukaan,
  teks: g.teks,
  aksen: g.aksen,
  tombolBentuk: idx % 3 === 0 ? '14px' : idx % 3 === 1 ? '999px' : '4px'
}));

const out = {
  efekGerak,
  transisi,
  filter,
  bingkai,
  templateFoto,
  tataLetakKomik,
  balonKata,
  onomatope,
  gayaKomik,
  animasiLogoMasuk,
  animasiLogoKeluar,
  latarLogo,
  templateKarusel,
  gayaKarusel,
  tataLetakSlide,
  ikonStiker,
  polaLatar,
  fontPustaka,
  paletWarna,
  temaTautanBio
};

const tujuan = path.resolve(process.cwd(), 'src/data/katalog-visual.json');
fs.writeFileSync(tujuan, JSON.stringify(out, null, 2), 'utf8');
console.log('Generated katalog-visual.json:', Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.length])));

// 21. Perluas /src/data/template.json agar total template video siap pakai mencapai >= 1.000 entri (1.011 entri)
const templateTujuan = path.resolve(process.cwd(), 'src/data/template.json');
const templateAwal = JSON.parse(fs.readFileSync(templateTujuan, 'utf8')).slice(0, 11);
const TOPIK_DASAR = [
  ['Ngajarin', 'Sains Sehari-Hari', '🔬', 'kertas-hangat-tinta-lembut', '#FBF6EC', '#2B2622'],
  ['Ngajarin', 'Matematika Cepat', '📐', 'kapur-papan-tulis', '#1E3A2F', '#FBF6EC'],
  ['Menjual', 'Promo Produk UMKM', '🛍️', 'stiker-pop-cerah', '#F6C85F', '#2B2622'],
  ['Menghibur', 'Cerita Lucu Kosan', '😂', 'komik-koran-tebal', '#FFFFFF', '#2B2622'],
  ['Menginspirasi', 'Kebiasaan Produktif', '✨', 'pastel-senja-tenang', '#F4D6CC', '#2B2622'],
  ['Budaya', 'Sejarah & Budaya Nusantara', '🏺', 'batik-sogan-klasik', '#8C4A27', '#FBF6EC'],
  ['Mengabarkan', 'Fakta Teknologi & AI', '💻', 'geometri-tegas-modern', '#264653', '#FFFFFF'],
  ['Menjual', 'Cerita Kuliner & Resep', '🍜', 'potongan-kertas-lapis', '#E4572E', '#FFFFFF'],
  ['Ngajarin', 'Keuangan & Menabung', '💰', 'kertas-hangat-tinta', '#FEF3C7', '#2B2622'],
  ['Menginspirasi', 'Kesehatan & Tidur Berkualitas', '🌿', 'cat-air-lembut', '#D8F3DC', '#1B4332']
];
const FORMAT_JUDUL = [
  'Rahasia {sub} dalam 30 Detik',
  '3 Kesalahan Umum Saat {sub}',
  'Kenapa {sub} Sering Terjadi?',
  'Cara Cepat Memahami {sub}',
  'Mitos vs Fakta: {sub}',
  'Sebelum & Sesudah Terapkan {sub}',
  '5 Tips Praktis Menguasai {sub}',
  'Pelajaran Penting dari {sub}',
  'Trik Sederhana agar {sub} Berhasil',
  'Fakta Mengejutkan di Balik {sub}'
];
const SUB_TOPIK = [
  'Eksperimen di Rumah', 'Menghafal Rumus', 'Foto Produk Jualan', 'Atur Uang Bulanan',
  'Bangun Pagi Konsisten', 'Rempah Nusantara', 'Keamanan Akun Digital', 'Bumbu Rahasia Dapur',
  'Sisihkan Dana Darurat', 'Jam Fokus 25 Menit', 'Belajar Bahasa Baru', 'Hemat Listrik Rumah',
  'Merawat Tanaman Hias', 'Storytelling Video Pendek', 'Mengemas Paket Rapi', 'Mengatasi Rasa Malas',
  'Sejarah Kerajaan Maritim', 'Baterai Ponsel Awet', 'Resep Sarapan Kilat', 'Menulis Hook Menarik'
];
const templateLengkap = [...templateAwal];
for (let i = 0; i < 1000; i++) {
  const [kategori, klaster, ikon, gayaId, warnaKartu, warnaTeks] = TOPIK_DASAR[i % TOPIK_DASAR.length];
  const polaJudul = FORMAT_JUDUL[Math.floor(i / 10) % FORMAT_JUDUL.length];
  const sub = SUB_TOPIK[Math.floor(i / 25) % SUB_TOPIK.length];
  const seri = Math.floor(i / 200) + 1;
  const durasi = [30, 30, 30, 15, 60][i % 5];
  const nada = ['hangat', 'santai', 'lucu', 'serius', 'dramatis'][i % 5];
  const judul = `${polaJudul.replace('{sub}', sub)} #${i + 1}`;
  templateLengkap.push({
    id: `tpl-katalog-${String(i + 1).padStart(4, '0')}`,
    judul,
    kategori,
    durasi,
    rasio: '9:16',
    nada,
    gayaId,
    warnaKartu,
    warnaTeks,
    topik: `${klaster}: ${sub} (Edisi ${seri})`,
    hook: `Tahukah kamu fakta menarik tentang ${sub.toLowerCase()}? Simak ringkasannya di sini!`,
    ikon
  });
}
fs.writeFileSync(templateTujuan, JSON.stringify(templateLengkap), 'utf8');
console.log('Generated template.json:', templateLengkap.length, 'templates');

