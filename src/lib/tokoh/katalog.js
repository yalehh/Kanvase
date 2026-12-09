// Generator deterministik 500 tokoh Nusantara unik dan pemverifikasi keberagaman
import { hitungJarakKemiripan } from './resep.js';

export const DISTRIBUSI_KATEGORI = [
  { kategori: 'Sehari-hari & keluarga', jumlah: 60 },
  { kategori: 'Pelajar & pendidikan', jumlah: 50 },
  { kategori: 'Profesi', jumlah: 110 },
  { kategori: 'Budaya & Nusantara', jumlah: 60 },
  { kategori: 'Fantasi & dongeng', jumlah: 50 },
  { kategori: 'Fiksi ilmiah & luar angkasa', jumlah: 40 },
  { kategori: 'Hewan & makhluk', jumlah: 50 },
  { kategori: 'Bisnis & jualan', jumlah: 30 },
  { kategori: 'Tokoh abstrak & edukasi', jumlah: 30 },
  { kategori: 'Komedi & karakter unik', jumlah: 20 }
];

// PRNG Mulberry32 deterministik
export function buatRng(seed = 20260405) {
  let s = seed >>> 0;
  return function () {
    s += 0x6D2B79F5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NAMA_DEPAN = [
  'Adi', 'Agus', 'Aji', 'Alif', 'Amir', 'Andi', 'Angga', 'Anisa', 'Arif', 'Arum',
  'Asep', 'Ayu', 'Bagas', 'Bambang', 'Bayu', 'Bima', 'Budi', 'Cahya', 'Candra', 'Citra',
  'Damar', 'Danang', 'Dara', 'Darma', 'Dewi', 'Dimas', 'Dina', 'Dodi', 'Doni', 'Eka',
  'Endah', 'Eko', 'Fajar', 'Fani', 'Farhan', 'Fitri', 'Galih', 'Gani', 'Gita', 'Gunawan',
  'Hadi', 'Hana', 'Hendra', 'Heru', 'Ihsan', 'Ilham', 'Imam', 'Indah', 'Indra', 'Intan',
  'Irfan', 'Iwan', 'Jaka', 'Joko', 'Kartika', 'Kemal', 'Kirana', 'Kurnia', 'Laksmi', 'Laras',
  'Lestari', 'Lutfi', 'Made', 'Maharani', 'Maya', 'Mega', 'Melati', 'Mira', 'Mulyadi', 'Nadia',
  'Nanda', 'Nia', 'Niken', 'Nita', 'Nugroho', 'Nurul', 'Oki', 'Pandu', 'Prabu', 'Pramono',
  'Putra', 'Putri', 'Rahma', 'Raka', 'Rama', 'Rani', 'Ratna', 'Reza', 'Rian', 'Rina',
  'Rini', 'Riska', 'Rizki', 'Rudi', 'Santi', 'Sari', 'Satria', 'Sinta', 'Siti', 'Slamet',
  'Sri', 'Surya', 'Taufik', 'Teguh', 'Tiara', 'Tono', 'Tri', 'Ujang', 'Utami', 'Vina',
  'Wahyu', 'Wati', 'Wawan', 'Widy', 'Wulan', 'Yanto', 'Yani', 'Yuda', 'Yusuf', 'Zahra'
];

const NAMA_BELAKANG = [
  'Pratama', 'Wijaya', 'Saputra', 'Kusuma', 'Santoso', 'Hidayat', 'Nugraha', 'Lestari',
  'Permana', 'Utomo', 'Siregar', 'Nasution', 'Lubis', 'Hutapea', 'Tarigan', 'Simanjuntak',
  'Wibowo', 'Setiawan', 'Purnama', 'Raharjo', 'Kurniawan', 'Mahendra', 'Hakim', 'Fauzi',
  'Ramadhan', 'Suryani', 'Hartono', 'Gunawan', 'Susanto', 'Anggraini', 'Puspita', 'Mahardika',
  'Kartono', 'Marbun', 'Panggabean', 'Sihombing', 'Daulay', 'Pasaribu', 'Tanjung', 'Chaniago',
  'Koto', 'Piliang', 'Sikumbang', 'Basuki', 'Sudrajat', 'Suharto', 'Mulyono', 'Baskoro',
  'Handayani', 'Wahyuni', 'Setyorini', 'Astuti', 'Wulandari', 'Kencana', 'Prameswari', 'Wardani',
  'Halim', 'Salim', 'Budiman', 'Wicaksono', 'Adriansyah', 'Firmansyah', 'Fadillah', 'Mansyur',
  'Matondang', 'Rangkuti', 'Parinduri', 'Tambunan', 'Siahaan', 'Manullang', 'Purba', 'Saragih',
  'Kosasih', 'Suherman', 'Komara', 'Sobari', 'Rukmana', 'Darmawan', 'Gumelar', 'Atmaja',
  'Subagyo', 'Pramudita', 'Laksono', 'Cahyadi', 'Yulianto', 'Sugiarto', 'Hermawan', 'Irawan',
  'Mangkualam', 'Latuconsina', 'Pattimura', 'Kambuaya', 'Wenda', 'Rumainum', 'Mambrasar', 'Yoku'
];

const DATA_KATEGORI = {
  'Sehari-hari & keluarga': {
    peran: ['Ibu Rumah Tangga', 'Bapak Bijak', 'Kakek Penyabar', 'Nenek Ceria', 'Kakak Peduli', 'Adik Bungsu', 'Anak Kos Hemat', 'Tetangga Ramah', 'Perantau Tangguh', 'Balita Aktif', 'Paman Lucu', 'Tante Jago Masak'],
    kepribadian: ['hangat dan perhatian', 'suka bercerita santai', 'hemat dan cerdik', 'ceria penuh tanya', 'selalu siap menolong'],
    pakaian: ['daster-bunga', 'kaos-polos', 'kemeja-rapi', 'sweater-hangat', 'kardigan-santai', 'piyama-garis', 'tunik-kasual', 'baju-sarung', 'kaos-kerah'],
    aksesori: ['tas-belanja', 'cangkir-kopi', 'payung-lipat', 'ember-air', 'tongkat-kakek', 'balon-merah', 'botol-tumbler', 'buku-catatan', 'ponsel-rekam'],
    rambut: ['pendek-rapi', 'panjang-lurus', 'cepol-sanggul', 'hijab-segiempat', 'peci-hitam', 'botak', 'ikal-pendek', 'kuncir-kuda', 'rambut-bob']
  },
  'Pelajar & pendidikan': {
    peran: ['Murid SD Cerdas', 'Pelajar SMP Aktif', 'Siswa SMA Kreatif', 'Mahasiswa Skripsi', 'Guru Teladan', 'Dosen Pembimbing', 'Kepala Sekolah', 'Penjaga Kantin', 'Anak Olimpiade Sains', 'Ketua Pramuka'],
    kepribadian: ['haus ilmu dan kritis', 'tekun mencatat', 'sabar membimbing', 'semangat mencoba hal baru', 'teliti menghitung'],
    pakaian: ['seragam-sd', 'seragam-smp', 'seragam-sma', 'seragam-pramuka', 'jas-almamater', 'kemeja-rapi', 'kemeja-batik', 'rompi-rajut', 'blazer-rapi'],
    aksesori: ['tas-ransel', 'buku-tebal', 'laptop-kerja', 'papan-klip', 'kacamata-baca', 'pena-raksasa', 'kaca-pembesar', 'buku-catatan', 'botol-tumbler'],
    rambut: ['poni-rata', 'kuncir-dua', 'pendek-rapi', 'belah-tengah', 'hijab-segiempat', 'hijab-sport', 'topi-wisuda', 'rambut-bob', 'jambul-tinggi']
  },
  'Profesi': {
    peran: ['Dokter Umum', 'Perawat Sigap', 'Petani Modern', 'Nelayan Pesisir', 'Tukang Bangunan', 'Pengemudi Ojol', 'Kurir Paket', 'Koki Dapur', 'Barista Kopi', 'Pedagang Pasar', 'Polisi Lalu Lintas', 'Pemadam Kebakaran', 'Pilot Pesawat', 'Montir Bengkel', 'Programmer Andal', 'Desainer Grafis', 'Akuntan Teliti', 'Jurnalis Lapangan', 'Atlet Lari', 'Seniman Lukis'],
    kepribadian: ['profesional dan cekatan', 'santai tapi akurat', 'berani ambil inisiatif', 'ramah melayani warga', 'pekerja keras pantang menyerah'],
    pakaian: ['jas-lab-dokter', 'seragam-perawat', 'baju-petani', 'baju-nelayan', 'rompi-proyek', 'jaket-ojol', 'jaket-kurir', 'celemek-koki', 'celemek-barista', 'celemek-pedagang', 'baju-montir', 'seragam-polisi', 'baju-pemadam', 'seragam-pilot', 'setelan-kantor', 'rompi-wartawan', 'baju-olahraga'],
    aksesori: ['stetoskop', 'termometer', 'cangkul-kecil', 'jala-ikan', 'wajan-spatula', 'cangkir-kopi', 'laptop-kerja', 'tablet-gambar', 'kamera-foto', 'mikrofon-genggam', 'kuas-lukis', 'ponsel-rekam', 'tas-selempang', 'papan-klip'],
    rambut: ['pendek-rapi', 'helm-ojol', 'helm-proyek', 'topi-koki', 'caping-petani', 'hijab-pashmina', 'topi-bisbol', 'cepol-sanggul', 'belah-tengah', 'ikat-kepala']
  },
  'Budaya & Nusantara': {
    peran: ['Dalang Muda', 'Penari Tradisional', 'Pendekar Silat', 'Pembatik Tulis', 'Pemain Gamelan', 'Pengrajin Wayang', 'Penjaga Adat', 'Pendongeng Daerah', 'Musisi Sasando', 'Penanam Padi'],
    kepribadian: ['menjaga warisan luhur', 'penuh wibawa dan lembut', 'lincah penuh ekspresi', 'bijak bertutur kata', 'cinta tradisi daerah'],
    pakaian: ['kemeja-batik', 'batik-parang', 'batik-kawung', 'kebaya-klasik', 'kebaya-modern', 'beskap-jawa', 'baju-silat', 'baju-adat-bali', 'baju-adat-minang', 'baju-kurung'],
    aksesori: ['keris-hias', 'kendang-kecil', 'kuas-lukis', 'keranjang-panen', 'payung-lipat', 'dayung-perahu', 'topeng-pesta', 'lampion-cahaya', 'buku-tebal'],
    rambut: ['blangkon-jawa', 'udeng-bali', 'destar-melayu', 'cepol-sanggul', 'ikat-kepala', 'caping-petani', 'peci-hitam', 'hijab-syari', 'panjang-bergelombang']
  },
  'Fantasi & dongeng': {
    peran: ['Penyihir Baik Hati', 'Naga Mini Penjaga', 'Peri Hutan', 'Raksasa Ramah', 'Kesatria Nusantara', 'Putri Negeri Awan', 'Hantu Kartun Lucu', 'Penjaga Mata Air', 'Kurcaci Pengrajin', 'Ksatria Bintang'],
    kepribadian: ['penuh keajaiban', 'suka menolong pengembara', 'jenaka dan penuh teka-teki', 'setia kawan', 'pemimpi pemberani'],
    pakaian: ['jubah-penyihir', 'zirah-kesatria', 'gaun-putri', 'jubah-peri', 'kostum-naga', 'selimut-hantu', 'kostum-superhero'],
    aksesori: ['tongkat-sihir', 'perisai-kayu', 'pedang-mainan', 'sayap-peri', 'sayap-naga', 'lampion-cahaya', 'kompas-petualang', 'topeng-pesta', 'balon-merah'],
    rambut: ['topi-penyihir', 'mahkota-emas', 'tanduk-naga', 'tudung-petualang', 'panjang-bergelombang', 'pita-rambut', 'rambut-duri', 'keriting-kribo']
  },
  'Fiksi ilmiah & luar angkasa': {
    peran: ['Astronot Nusantara', 'Alien Penasaran', 'Robot Asisten', 'Ilmuwan Kuantum', 'Kapten Pesawat Orbit', 'Penjelajah Bulan', 'AI Berwujud', 'Teknisi Stasiun Luar Angkasa'],
    kepribadian: ['penasaran pada hal baru', 'berpikir logis cepat', 'mengamati dengan takjub', 'futuristik dan ramah', 'siap menjelajah galaksi'],
    pakaian: ['jubah-astronot', 'baju-ilmuwan', 'pelat-robot', 'jaket-denim', 'jas-lab-dokter', 'kostum-superhero'],
    aksesori: ['tablet-gambar', 'headset-gaming', 'lampu-ring', 'kompas-petualang', 'jam-tangan-besar', 'kamera-foto', 'laptop-kerja', 'mikrofon-podcast'],
    rambut: ['helm-astronot', 'antena-robot', 'rambut-duri', 'jambul-tinggi', 'botak', 'pendek-rapi', 'hijab-sport']
  },
  'Hewan & makhluk': {
    peran: ['Kucing Oren Pintar', 'Ayam Jago Kampung', 'Kambing Santai', 'Kerbau Sawah', 'Bebek Pemandu', 'Kura-kura Bijak', 'Burung Jalak Ceria', 'Ikan Cupang Lincah', 'Lebah Rajin', 'Maskot Studio'],
    kepribadian: ['lincah menggemaskan', 'suka berkomentar polos', 'rajin bekerja sama', 'santai menikmati hari', 'penuh rasa ingin tahu'],
    pakaian: ['kaos-polos', 'kaos-garis', 'jaket-hoodie', 'celemek-pedagang', 'rompi-rajut', 'baju-olahraga', 'kostum-superhero'],
    aksesori: ['tas-selempang', 'kacamata-bulat', 'gitar-akustik', 'topeng-pesta', 'balon-merah', 'cangkir-kopi', 'buku-catatan', 'botol-tumbler'],
    rambut: ['telinga-kucing', 'telinga-kelinci', 'topi-bisbol', 'topi-kupluk', 'botak', 'jambul-tinggi', 'pita-rambut']
  },
  'Bisnis & jualan': {
    peran: ['Pemilik UMKM Kreatif', 'Kasir Toko Ramah', 'Sales Andal', 'Pelanggan Kritis', 'Kreator Konten Produk', 'Investor Tenang', 'Admin Toko Online', 'Kurir Kilat'],
    kepribadian: ['jago tawar-menawar', 'komunikatif meyakinkan', 'jeli membaca peluang', 'ramah ke pembeli', 'fokus pada kualitas'],
    pakaian: ['setelan-kantor', 'blazer-rapi', 'kemeja-batik', 'celemek-pedagang', 'jaket-kurir', 'kaos-kerah', 'jaket-hoodie'],
    aksesori: ['tas-kerja', 'ponsel-rekam', 'laptop-kerja', 'mikrofon-podcast', 'tas-belanja', 'papan-klip', 'jam-tangan-besar', 'cangkir-kopi'],
    rambut: ['pendek-rapi', 'belah-tengah', 'hijab-pashmina', 'cepol-sanggul', 'jambul-tinggi', 'rambut-bob', 'topi-bisbol']
  },
  'Tokoh abstrak & edukasi': {
    peran: ['Si Angka Pintar', 'Huruf Ajaib', 'Atom Penjelas', 'Bintang Penuntun', 'Awan Hujan', 'Koin Rupiah', 'Jam Waktu', 'Buku Berjalan', 'Baterai Energi', 'Lampu Ide'],
    kepribadian: ['suka menjelaskan konsep rumit', 'ringkas dan mudah dicerna', 'enerjik penuh fakta', 'tenang membimbing', 'selalu memberi contoh nyata'],
    pakaian: ['kaos-polos', 'kaos-garis', 'baju-ilmuwan', 'rompi-rajut', 'pelat-robot', 'sweater-hangat'],
    aksesori: ['pena-raksasa', 'kaca-pembesar', 'buku-tebal', 'papan-klip', 'kacamata-bulat', 'jam-tangan-besar', 'tablet-gambar'],
    rambut: ['botak', 'antena-robot', 'topi-wisuda', 'mahkota-emas', 'jambul-tinggi', 'topi-kupluk']
  },
  'Komedi & karakter unik': {
    peran: ['Si Tukang Ngeyel', 'Si Paling Sibuk', 'Si Serba Tahu', 'Si Pemalas Kreatif', 'Si Baper Halus', 'Si Paling Hemat', 'Si Salah Paham', 'Si Komentator', 'Si Anti Ribet', 'Si Kolektor Promo'],
    kepribadian: ['ekspresif dan dramatis', 'banyak alasan lucu', 'ceplas-ceplos apa adanya', 'selalu punya teori sendiri', 'mengundang tawa penonton'],
    pakaian: ['piyama-garis', 'piyama-bintang', 'kaos-polos', 'jaket-hoodie', 'sweater-hangat', 'daster-bunga', 'baju-sarung', 'jaket-denim'],
    aksesori: ['kacamata-hitam', 'headset-gaming', 'ponsel-rekam', 'mikrofon-genggam', 'cangkir-kopi', 'payung-lipat', 'balon-merah', 'sendok-kayu'],
    rambut: ['keriting-kribo', 'rambut-duri', 'jambul-tinggi', 'topi-kupluk', 'peci-hitam', 'kuncir-dua', 'poni-rata', 'botak']
  }
};

export function hasilkanKatalog500(bagian, seed = 20260405) {
  const rng = buatRng(seed);
  const pilih = (arr) => arr[Math.floor(rng() * arr.length)];
  const hasil = [];
  const namaTerpakai = new Set();

  // Hitung kuota tubuh merata agar semua 12 jenis tubuh terpakai >= 15 kali dan >= 6 jenis per kategori
  const daftarTubuh = bagian.tubuh.map((t) => t.id);
  let nomor = 1;

  for (const grup of DISTRIBUSI_KATEGORI) {
    const info = DATA_KATEGORI[grup.kategori];
    // Pilih 8 jenis tubuh untuk kategori ini (memastikan >= 6 jenis tubuh per kategori dan semua terpakai)
    const offsetTubuh = (nomor * 3) % daftarTubuh.length;

    for (let i = 0; i < grup.jumlah; i++) {
      const id = `T${String(nomor).padStart(3, '0')}`;
      const peran = info.peran[i % info.peran.length];
      const kepribadian = info.kepribadian[i % info.kepribadian.length];

      // Buat nama khas Indonesia unik
      let nama = '';
      for (let coba = 0; coba < 50; coba++) {
        const depan = NAMA_DEPAN[(nomor * 7 + i * 11 + coba * 3) % NAMA_DEPAN.length];
        const belakang = NAMA_BELAKANG[(nomor * 13 + i * 5 + coba * 7) % NAMA_BELAKANG.length];
        const kandidatNama = `${depan} ${belakang}`;
        if (!namaTerpakai.has(kandidatNama)) {
          nama = kandidatNama;
          namaTerpakai.add(kandidatNama);
          break;
        }
      }
      if (!nama) nama = `Tokoh ${id}`;

      // Pilih tubuh berputar merata agar semua 12 tubuh terpakai >= 15 kali
      let kandidat = null;
      for (let usaha = 0; usaha < 40; usaha++) {
        const idxTubuh = (offsetTubuh + i + Math.floor(usaha / 5)) % daftarTubuh.length;
        let tubuh = daftarTubuh[idxTubuh];
        if (grup.kategori === 'Hewan & makhluk' && usaha === 0 && i % 3 === 0) tubuh = 'hewan-4kaki';
        if (grup.kategori === 'Fiksi ilmiah & luar angkasa' && usaha === 0 && i % 3 === 0) tubuh = 'robot';
        if (grup.kategori === 'Tokoh abstrak & edukasi' && usaha === 0 && i % 4 === 0) tubuh = 'melayang';

        const kepala =
          grup.kategori === 'Tokoh abstrak & edukasi'
            ? bagian.kepala[7 + ((i + usaha) % 12)].id
            : grup.kategori === 'Hewan & makhluk'
              ? bagian.kepala[14 + ((i + usaha) % 4)].id
              : pilih(bagian.kepala).id;

        const paletKulit =
          grup.kategori === 'Fantasi & dongeng' || grup.kategori === 'Fiksi ilmiah & luar angkasa' || grup.kategori === 'Tokoh abstrak & edukasi'
            ? pilih(bagian.paletKulit)
            : bagian.paletKulit[Math.floor(rng() * 8)]; // 8 warna kulit manusia Nusantara beragam

        const rambutList = info.rambut;
        const pakaianList = info.pakaian;
        const aksesoriList = info.aksesori;

        // Pastikan tiap tokoh punya ciri visual menonjol (aksesori nyata atau penutup kepala khas)
        const aksesori = i % 5 === 4 && usaha === 0 ? 'tanpa-aksesori' : pilih(aksesoriList);

        const calon = {
          id,
          nama,
          peran,
          kategori: grup.kategori,
          kepribadian: `Karakter ${kepribadian} yang cocok untuk cerita ${grup.kategori.toLowerCase()}.`,
          ciriKhas: `${peran} dengan ${aksesori === 'tanpa-aksesori' ? pilih(rambutList).replace(/-/g, ' ') : aksesori.replace(/-/g, ' ')}`,
          kataKunci: [nama, peran, grup.kategori, tubuh, aksesori].join(' ').toLowerCase(),
          ekspresiDefault: pilih(bagian.ekspresi).id,
          rakitan: {
            tubuh,
            kepala,
            mata: pilih(bagian.mata),
            mulut: pilih(bagian.mulut),
            alis: pilih(bagian.alis),
            hidung: pilih(bagian.hidung),
            rambut: rambutList[(i + usaha) % rambutList.length],
            pakaian: pakaianList[(i + usaha * 2) % pakaianList.length],
            aksesori
          },
          warna: {
            kulit: paletKulit.hex,
            rambut: ['#2B2622', '#4A3426', '#7A4928', '#1F2937', '#D97706', '#1F7A8C', '#E4572E'][
              Math.floor(rng() * 7)
            ],
            baju: bagian.warnaBaju[(nomor + i + usaha) % bagian.warnaBaju.length],
            aksen: '#F6C85F',
            garis: '#2B2622'
          }
        };

        // Cek jarak kemiripan minimal terhadap 60 tokoh terakhir di kategori sama & global
        const pembanding = hasil.slice(-80);
        let terlaluMirip = false;
        for (const ada of pembanding) {
          if (hitungJarakKemiripan(calon, ada) < 4.5) {
            terlaluMirip = true;
            break;
          }
        }
        if (!terlaluMirip || usaha === 39) {
          kandidat = calon;
          break;
        }
      }

      hasil.push(kandidat);
      nomor++;
    }
  }

  return hasil;
}

export function verifikasiKatalog(katalog, bagian) {
  const perKategori = {};
  const perTubuh = {};
  const tubuhPerKategori = {};
  const resepSet = new Set();
  const duplikat = [];

  for (const t of katalog) {
    perKategori[t.kategori] = (perKategori[t.kategori] || 0) + 1;
    perTubuh[t.rakitan.tubuh] = (perTubuh[t.rakitan.tubuh] || 0) + 1;
    if (!tubuhPerKategori[t.kategori]) tubuhPerKategori[t.kategori] = new Set();
    tubuhPerKategori[t.kategori].add(t.rakitan.tubuh);

    const kunci = JSON.stringify({ r: t.rakitan, k: t.warna.kulit, b: t.warna.baju });
    if (resepSet.has(kunci)) {
      duplikat.push(t.id);
    }
    resepSet.add(kunci);
  }

  const semuaTubuh = bagian.tubuh.map((b) => b.id);
  const tubuhKurang = semuaTubuh.filter((id) => (perTubuh[id] || 0) < 15);
  const kategoriKurangTubuh = Object.entries(tubuhPerKategori)
    .filter(([, set]) => set.size < 6)
    .map(([kat, set]) => ({ kat, jumlah: set.size }));

  // Skor keberagaman rata-rata dari sampel acak pasangan tokoh
  let totalJarak = 0;
  let pasangan = 0;
  for (let i = 0; i < Math.min(200, katalog.length); i++) {
    const a = katalog[i];
    const b = katalog[(i * 17 + 13) % katalog.length];
    if (a.id !== b.id) {
      totalJarak += hitungJarakKemiripan(a, b);
      pasangan++;
    }
  }
  const skorKeberagaman = pasangan ? Number((totalJarak / pasangan).toFixed(2)) : 0;

  const lolos =
    katalog.length === 500 &&
    duplikat.length === 0 &&
    tubuhKurang.length === 0 &&
    kategoriKurangTubuh.length === 0;

  return {
    lolos,
    total: katalog.length,
    duplikat,
    perKategori,
    perTubuh,
    tubuhKurang,
    kategoriKurangTubuh,
    skorKeberagaman
  };
}
