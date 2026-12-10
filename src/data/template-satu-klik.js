// Data konstan Template Preset Satu Klik (terpisah dari logika utama).
// Menambah template baru cukup dengan menambahkan satu objek baru ke array TEMPLATE_PRESET_SATU_KLIK.
import { presetKualitas } from './preset-kualitas.js';

export { presetKualitas };

export const TEMPLATE_PRESET_SATU_KLIK = [
  {
    id: 'tiga-detik',
    judul: 'Tiga Detik Sebelum Lampu Hijau',
    durasiDetik: 60,
    kualitasBawaan: { resolusi: 1080, fps: 60, rasio: '9:16' },
    genre: 'Drama-komedi urban',
    premis:
      'Di sebuah perempatan padat, tiga pengendara menunggu lampu merah selama 60 detik, dan di kepala masing-masing berlangsung drama besar: seorang kurir yang terlambat, seorang ibu yang menahan tawa, dan seorang bapak yang rindu kampung.',
    tokoh:
      'Kurir ojek online bernama Fajar (jaket hijau, wajah panik), Bu Lestari (ibu pengendara skuter, senyum geli), Pak Hasan (bapak pengendara motor tua, tatapan menerawang).',
    rincianAdegan: [
      {
        nomor: 1,
        durasiDetik: 8,
        deskripsiVisual: 'Pandangan atas perempatan, lampu merah menyala, hitung mundur muncul.',
        narasi: 'pengantar singkat bahwa semua orang menunggu hal yang sama.'
      },
      {
        nomor: 2,
        durasiDetik: 14,
        deskripsiVisual:
          'Fajar melirik jam, pesanan di tasnya mengepulkan uap, pikirannya berubah menjadi adegan balapan imajiner.',
        narasi: 'jenaka dan cepat.'
      },
      {
        nomor: 3,
        durasiDetik: 14,
        deskripsiVisual: 'Bu Lestari melihat sesuatu lucu di mobil sebelah dan berusaha keras tidak tertawa.',
        narasi: 'bisik geli.'
      },
      {
        nomor: 4,
        durasiDetik: 14,
        deskripsiVisual:
          'Pak Hasan menatap bendera merah putih kecil di motornya, bayangan sawah dan rumah kampung muncul di balik asap kendaraan.',
        narasi: 'pelan dan hangat.'
      },
      {
        nomor: 5,
        durasiDetik: 10,
        deskripsiVisual: 'Lampu berubah hijau, ketiganya melaju ke arah berbeda, kamera menjauh.',
        narasi: 'penutup satu kalimat tentang hidup yang terus berjalan.'
      }
    ],
    paletWarna: 'kuning aspal, merah lampu, hijau neon, abu kota',
    suasanaMusik: 'perkusi ringan dan bass funky, tempo menaik di adegan 2 lalu melembut di adegan 4',
    gayaNarasi: 'orang ketiga, ringan, sedikit humor',
    gayaBahasaBawaan: 'santai',
    genreMusikBawaan: 'musik-komedi-01',
    suasanaLatarBawaan: 'suasana-perempatan-kota',
    profilSuaraBawaan: {
      narator: 'mas-bayu-santai',
      tokoh: {
        Fajar: 'bang-dika-enerjik',
        'Bu Lestari': 'bu-wati-keibuan',
        'Pak Hasan': 'pak-hendra-tegas'
      }
    }
  },
  {
    id: 'pustakawan-bulan',
    judul: 'Pustakawan Bulan di Gang Sempit',
    durasiDetik: 120,
    kualitasBawaan: { resolusi: 1080, fps: 30, rasio: '16:9' },
    genre: 'Fantasi hangat',
    premis:
      'Setiap malam purnama, sebuah perpustakaan mungil muncul di ujung gang sempit dan hanya bisa dilihat oleh orang yang sedang kehilangan sesuatu. Seorang anak bernama Kirana menemukannya saat mencari kalung neneknya yang hilang.',
    tokoh:
      'Kirana (anak 10 tahun, kuncir dua, membawa senter kecil), Pustakawan Bulan (sosok tinggi kurus berjubah biru malam, topi berbentuk bulan sabit, ramah dan pelupa), kucing kertas yang berjalan sendiri dari lembaran buku.',
    rincianAdegan: [
      {
        nomor: 1,
        durasiDetik: 12,
        deskripsiVisual: 'Gang gelap, Kirana mencari dengan senter, menemukan lampu hangat di ujung gang.',
        narasi: 'pembukaan misterius.'
      },
      {
        nomor: 2,
        durasiDetik: 15,
        deskripsiVisual: 'Kirana masuk perpustakaan, rak buku melayang pelan, kucing kertas menyambutnya.',
        narasi: 'takjub.'
      },
      {
        nomor: 3,
        durasiDetik: 18,
        deskripsiVisual:
          'Pustakawan Bulan menjelaskan aturan perpustakaan: setiap buku berisi kenangan benda yang hilang.',
        narasi: 'Dialog dua tokoh.'
      },
      {
        nomor: 4,
        durasiDetik: 20,
        deskripsiVisual:
          'Kirana mencari di rak "Kalung dan Perhiasan", tiap buku yang dibuka memunculkan potongan kenangan berbeda. Visual bergaya ilustrasi berubah-ubah.',
        narasi: 'penelusuran kenangan benda yang tersimpan di tiap halaman.'
      },
      {
        nomor: 5,
        durasiDetik: 20,
        deskripsiVisual:
          'Ia menemukan buku kalung neneknya dan melihat kenangan neneknya melepas kalung itu sendiri untuk ditaruh di tempat aman.',
        narasi: 'Narasi emosional.'
      },
      {
        nomor: 6,
        durasiDetik: 15,
        deskripsiVisual:
          'Pustakawan Bulan menunjukkan bahwa kalung ada di dalam kotak jahit di lemari rumah. Kirana tertawa lega.',
        narasi: 'dialog singkat penuh kelegaan.'
      },
      {
        nomor: 7,
        durasiDetik: 12,
        deskripsiVisual: 'Kirana pamit, perpustakaan memudar menjadi cahaya bulan.',
        narasi: 'Pesan penutup tentang hal yang hilang sering kali hanya tersimpan di tempat yang terlupa.'
      },
      {
        nomor: 8,
        durasiDetik: 8,
        deskripsiVisual:
          'Kirana di rumah membuka kotak jahit dan menemukan kalung. Tutup dengan tatapan ke jendela, bulan tersenyum.',
        narasi: 'penutup hangat di bawah cahaya bulan purnama.'
      }
    ],
    paletWarna: 'biru malam, kuning lampu minyak, putih kertas, aksen ungu lembut',
    suasanaMusik: 'celesta dan harpa, melodi berulang yang manis, sedikit dering lonceng di momen ajaib',
    gayaNarasi: 'dongeng malam, lembut dan perlahan',
    gayaBahasaBawaan: 'santai',
    genreMusikBawaan: 'musik-anak-ceria-01',
    suasanaLatarBawaan: 'suasana-perpustakaan-malam',
    profilSuaraBawaan: {
      narator: 'narator-malam-bisik-hangat',
      tokoh: {
        Kirana: 'dik-nisa-penasaran',
        'Pustakawan Bulan': 'mbah-joyo-berat-pelan',
        'kucing kertas': 'bocah-raka-ceria'
      }
    }
  },
  {
    id: 'lima-musim-sawah',
    judul: 'Lima Musim di Sawah Pakde Jarwo',
    durasiDetik: 210,
    kualitasBawaan: { resolusi: 1080, fps: 30, rasio: '16:9' },
    genre: 'Edukasi-dokumenter animasi',
    premis:
      'Mengikuti satu siklus tanam padi di sawah milik Pakde Jarwo, dari mengolah tanah hingga menjadi nasi di meja makan, dengan penjelasan sederhana tentang apa yang terjadi di tiap tahap.',
    tokoh:
      'Pakde Jarwo (petani 55 tahun, caping, senyum tenang), cucunya Ningsih (anak 8 tahun yang selalu bertanya), seekor kerbau bernama Si Bongkok, burung pipit nakal.',
    rincianAdegan: [
      {
        nomor: 1,
        durasiDetik: 15,
        deskripsiVisual: 'Fajar di sawah, kabut tipis, Pakde dan Ningsih berjalan di pematang.',
        narasi: 'Pengantar bahwa nasi bukan datang dari dapur, tapi dari proses panjang.'
      },
      {
        nomor: 2,
        durasiDetik: 25,
        deskripsiVisual: 'Musim olah tanah, Si Bongkok membajak sawah.',
        narasi: 'Penjelasan singkat mengapa tanah harus digemburkan dan digenangi air.'
      },
      {
        nomor: 3,
        durasiDetik: 30,
        deskripsiVisual:
          'Musim tanam, benih dipindah ke petak dan ditanam berbaris. Ningsih ikut menanam dan jatuh ke lumpur.',
        narasi: 'Humor ringan.'
      },
      {
        nomor: 4,
        durasiDetik: 35,
        deskripsiVisual:
          'Musim rawat, air diatur, rumput dicabut, burung pipit diusir dengan orang-orangan sawah. Visual padi tumbuh dipercepat.',
        narasi: 'penjelasan merawat tanaman, mengatur air, dan menjaga padi dari burung pipit.'
      },
      {
        nomor: 5,
        durasiDetik: 30,
        deskripsiVisual: 'Musim bunting dan menguning, padi merunduk. Adegan senja keemasan.',
        narasi: 'Penjelasan bahwa padi yang berisi justru semakin menunduk.'
      },
      {
        nomor: 6,
        durasiDetik: 30,
        deskripsiVisual: 'Musim panen, warga panen bersama, padi dirontokkan lalu dijemur.',
        narasi: 'Suasana gotong royong.'
      },
      {
        nomor: 7,
        durasiDetik: 25,
        deskripsiVisual: 'Gabah digiling menjadi beras, lalu ditanak oleh ibu Ningsih. Uap nasi mengepul.',
        narasi: 'penjelasan perjalanan gabah digiling menjadi beras lalu dimasak.'
      },
      {
        nomor: 8,
        durasiDetik: 20,
        deskripsiVisual:
          'Ningsih makan nasi hangat bersama keluarga, bertanya kenapa Pakde tidak pernah menyisakan sebutir nasi pun.',
        narasi: 'Jawaban penutup tentang menghargai kerja di balik setiap butir.'
      }
    ],
    paletWarna: 'hijau muda berubah ke kuning emas, cokelat tanah, biru langit pagi',
    suasanaMusik: 'seruling bambu dan kendang ringan, makin penuh seiring musim bergerak, ditutup hening hangat',
    gayaNarasi: 'narator tenang, bergantian dengan dialog Pakde dan Ningsih',
    gayaBahasaBawaan: 'hangat-orang-tua',
    genreMusikBawaan: 'gamelan-pentatonik-01',
    suasanaLatarBawaan: 'suasana-pagi-sawah',
    profilSuaraBawaan: {
      narator: 'kak-tari-edukasi',
      tokoh: {
        'Pakde Jarwo': 'mbah-joyo-berat-pelan',
        Ningsih: 'dik-nisa-penasaran',
        'Si Bongkok': 'kang-asep-warung',
        'burung pipit': 'bocah-raka-ceria'
      }
    }
  },

  // =========================================================================
  // 10 TEMPLATE BARU GALERI "TEMPLATE SIAP PAKAI"
  // =========================================================================
  {
    id: 'payung-merah',
    judul: 'Payung Merah Tak Bertuan',
    durasiDetik: 45,
    genre: 'Drama',
    latarSementara: true,
    premis:
      'Sebuah payung merah tertinggal di bangku stasiun saat hujan, dan satu per satu orang yang lewat mengira itu milik mereka, padahal tidak ada yang benar-benar kehilangan.',
    tokoh:
      'Laras (karyawati lelah), Pak Anton (bapak tua pembawa tas kerja), Dito (anak SMA bermain ponsel), petugas peron.',
    rincianAdegan: [
      { nomor: 1, durasiDetik: 6, latar: 'stasiun-hujan', deskripsiVisual: 'peron kosong, payung merah di bangku, hujan miring', narasi: 'Pembuka: payung itu sudah di sana sejak sore.' },
      { nomor: 2, durasiDetik: 9, latar: 'stasiun-hujan', deskripsiVisual: 'Laras berhenti, menatap payung, ragu', narasi: 'Laras merasa pernah punya yang mirip.' },
      { nomor: 3, durasiDetik: 9, latar: 'stasiun-hujan', deskripsiVisual: 'Pak Anton meraih, lalu menarik tangan', narasi: 'Ia teringat payung almarhumah istrinya.' },
      { nomor: 4, durasiDetik: 9, latar: 'stasiun-hujan', deskripsiVisual: 'Dito menatap sekilas, mengantongi ponsel, tetap pergi', narasi: 'Anak muda yang terlalu sibuk, tapi menoleh dua kali.' },
      { nomor: 5, durasiDetik: 7, latar: 'stasiun-hujan', deskripsiVisual: 'petugas menaruh payung di rak barang hilang', narasi: 'Ia berbisik: payung ini selalu ada tiap hujan.' },
      { nomor: 6, durasiDetik: 5, latar: 'stasiun-hujan', deskripsiVisual: 'kereta datang, payung diam sendirian di bangku', narasi: 'Penutup: kadang yang tertinggal bukan benda.' }
    ],
    latarBawaan: 'stasiun-hujan, malam, hujan deras',
    kualitasBawaan: { resolusi: 1080, fps: 30, rasio: '9:16' },
    paletWarna: 'biru malam, merah, abu kota, kuning lampu minyak',
    suasanaMusik: 'cello dan piano pelan dengan suara hujan',
    gayaNarasi: 'orang ketiga, intim dan puitis pelan',
    gayaBahasaBawaan: 'santai',
    genreMusikBawaan: 'orkestral-sinematik-02',
    suasanaLatarBawaan: 'suasana-hujan-warung',
    gayaGerak: 'Realistis',
    profilSuaraBawaan: {
      narator: 'narator-malam-bisik-hangat',
      tokoh: {
        Laras: 'mbak-sari-ramah',
        'Pak Anton': 'mbah-joyo-berat-pelan',
        Dito: 'bang-dika-enerjik',
        'petugas peron': 'mas-bayu-santai'
      }
    }
  },
  {
    id: 'bakso-bulan',
    judul: 'Gerobak Bakso Berkeliling Bulan',
    durasiDetik: 60,
    genre: 'Komedi fantasi',
    latarSementara: true,
    premis:
      'Abang bakso kehabisan pelanggan di bumi, lalu mendorong gerobaknya sampai ke bulan dan ketemu pelanggan paling aneh sedunia: astronot kesepian dan seekor kelinci bulan yang sangat cerewet.',
    tokoh:
      'Bang Rohim (abang bakso bersepeda gerobak), Kelinci Bulan Mimi (cerewet, tukang protes), astronot Ben.',
    rincianAdegan: [
      { nomor: 1, durasiDetik: 8, latar: 'gang-lampion', deskripsiVisual: 'Bang Rohim mendorong gerobak, jalanan sepi, lampu warung redup', narasi: 'Sepi banget hari ini.' },
      { nomor: 2, durasiDetik: 12, latar: 'gang-lampion', deskripsiVisual: 'gerobak melayang naik ke langit lewat tali lampu', narasi: 'Dorongannya kenceng, gerobaknya malah terbang.' },
      { nomor: 3, durasiDetik: 16, latar: 'atap-bintang', deskripsiVisual: 'mendarat di permukaan bulan, kawah, kelinci Mimi muncul', narasi: 'Mimi: kuahnya kurang asin, nih!' },
      { nomor: 4, durasiDetik: 14, latar: 'atap-bintang', deskripsiVisual: 'astronot Ben makan pelan di balik helm, lalu terharu', narasi: 'Ben: udah setahun nggak makan yang panas.' },
      { nomor: 5, durasiDetik: 10, latar: 'atap-bintang', deskripsiVisual: 'Bang Rohim melambai, gerobak turun, bulan tersenyum', narasi: 'Penutup: ternyata pelanggan itu ada di mana-mana.' }
    ],
    latarBawaan: 'gang-lampion lalu atap-bintang, malam, cerah',
    kualitasBawaan: { resolusi: 1080, fps: 60, rasio: '9:16' },
    paletWarna: 'biru malam, kuning lampu minyak, merah, putih',
    suasanaMusik: 'lo-fi jenaka dengan efek boing dan kendang kecil',
    gayaNarasi: 'ceplas-ceplos, jenaka, penuh dialog cepat',
    gayaBahasaBawaan: 'gaul-jakarta',
    genreMusikBawaan: 'lo-fi-santai-01',
    suasanaLatarBawaan: 'suasana-gang-malam',
    gayaGerak: 'Kartun Lentur',
    profilSuaraBawaan: {
      narator: 'mas-bayu-santai',
      tokoh: {
        'Bang Rohim': 'mas-bayu-santai',
        Mimi: 'bocah-raka-ceria',
        Ben: { presetId: 'mas-bayu-santai', pitchFaktor: 0.88 }
      }
    }
  },
  {
    id: 'tukang-cukur',
    judul: 'Tukang Cukur dan Rahasia Kepala',
    durasiDetik: 60,
    genre: 'Komedi',
    latarSementara: true,
    premis:
      'Tukang cukur pasar mendengar semua curhat pelanggan dan diam-diam menjaga rahasia, sampai seekor burung beo di kiosnya mulai mengulang semuanya keras-keras.',
    tokoh:
      'Pak Slamet (tukang cukur tenang), Beo Gareng (nakal, suka menirukan), pelanggan Bu Yani, Mas Eko, dan Haji Dullah.',
    rincianAdegan: [
      { nomor: 1, durasiDetik: 8, latar: 'pasar-pagi', deskripsiVisual: 'kios cukur kecil, tirai kain, cermin retak, Pak Slamet menajamkan pisau', narasi: 'Pembuka: kios sempit penuh cerita.' },
      { nomor: 2, durasiDetik: 14, latar: 'pasar-pagi', deskripsiVisual: 'Mas Eko berbisik curhat soal gebetan, Beo menatap sambil miring kepala', narasi: 'Pak Slamet mengangguk, itu rahasia.' },
      { nomor: 3, durasiDetik: 14, latar: 'pasar-pagi', deskripsiVisual: 'Haji Dullah curhat soal tabungan diam-diam, Beo mulai bersuara pelan', narasi: 'Beo menirukan kata per kata.' },
      { nomor: 4, durasiDetik: 14, latar: 'pasar-pagi', deskripsiVisual: 'pelanggan berdatangan, Beo mengumumkan semua rahasia, semua saling melirik', narasi: 'Suasana canggung berubah jadi gelak.' },
      { nomor: 5, durasiDetik: 10, latar: 'pasar-pagi', deskripsiVisual: 'Pak Slamet menutup kandang beo dengan kain, tersenyum', narasi: 'Penutup: rahasia paling aman ada di kepala yang pendiam.' }
    ],
    latarBawaan: 'pasar-pagi, pagi, cerah',
    kualitasBawaan: { resolusi: 1080, fps: 30, rasio: '16:9' },
    paletWarna: 'biru langit pagi, kuning, merah, cokelat',
    suasanaMusik: 'keroncong ringan dan pizzicato jenaka',
    gayaNarasi: 'ringan, hangat, humor situasional pasar',
    gayaBahasaBawaan: 'santai-jawa',
    genreMusikBawaan: 'keroncong-01',
    suasanaLatarBawaan: 'suasana-pasar-pagi',
    gayaGerak: 'Kartun Lentur',
    profilSuaraBawaan: {
      narator: 'mbah-joyo-berat-pelan',
      tokoh: {
        'Pak Slamet': 'mbah-joyo-berat-pelan',
        Beo: { presetId: 'bocah-raka-ceria', pitchFaktor: 1.15, rateFaktor: 1.06 },
        'Bu Yani': 'bu-wati-keibuan',
        'Mas Eko': 'mas-bayu-santai',
        'Haji Dullah': 'mas-bayu-santai'
      }
    }
  },
  {
    id: 'bayangan-bosan',
    judul: 'Bayangan yang Bosan Mengikuti',
    durasiDetik: 90,
    genre: 'Fantasi komedi',
    latarSementara: true,
    premis:
      'Bayangan seorang dalang muda memutuskan berhenti menirukan gerak tuannya dan pergi berpetualang di balik kelir, lalu belajar bahwa kebebasan itu butuh cahaya dan tuan yang menunggu.',
    tokoh:
      'Arga (dalang muda gugup), Bayangan Arga (nakal, gerakannya sedikit terlambat), Ki Bima (dalang senior), gunungan wayang yang bisa bicara.',
    rincianAdegan: [
      { nomor: 1, durasiDetik: 10, latar: 'panggung-wayang', deskripsiVisual: 'blencong menyala, Arga gladi resik sendirian', narasi: 'Arga latihan, bayangannya menguap.' },
      { nomor: 2, durasiDetik: 15, latar: 'panggung-wayang', deskripsiVisual: 'bayangan melepas diri dan melompat ke sisi kelir', narasi: 'Bayangan: capek niru terus!' },
      { nomor: 3, durasiDetik: 15, latar: 'panggung-wayang', deskripsiVisual: 'bayangan berkeliling kelir, menyapa siluet pohon dan gunungan', narasi: 'Gunungan menasihati dengan suara dalam.' },
      { nomor: 4, durasiDetik: 20, latar: 'panggung-wayang', deskripsiVisual: 'tanpa bayangan, Arga panik di depan penonton, pertunjukan berantakan', narasi: 'Tanpa bayangan, cerita tidak punya bentuk.' },
      { nomor: 5, durasiDetik: 18, latar: 'panggung-wayang', deskripsiVisual: 'bayangan melihat Arga dari balik kelir, ragu, lalu bergabung lagi, tampil lebih lincah', narasi: 'Mereka main bareng, bukan saling meniru.' },
      { nomor: 6, durasiDetik: 12, latar: 'panggung-wayang', deskripsiVisual: 'tepuk tangan, Ki Bima tersenyum, blencong meredup', narasi: 'Penutup: bayangan butuh cahaya, cahaya butuh yang bergerak.' }
    ],
    latarBawaan: 'panggung-wayang, malam, cerah',
    kualitasBawaan: { resolusi: 1080, fps: 30, rasio: '16:9' },
    paletWarna: 'cokelat tanah, emas, hitam, kuning lampu minyak',
    suasanaMusik: 'gamelan lembut berpadu perkusi modern',
    gayaNarasi: 'dongeng jenaka bercampur panggung wayang',
    gayaBahasaBawaan: 'santai',
    genreMusikBawaan: 'gamelan-pentatonik-01',
    suasanaLatarBawaan: 'suasana-perpustakaan-malam',
    gayaGerak: 'Kaku Boneka (stop-motion) untuk bayangan, Realistis untuk Arga',
    profilSuaraBawaan: {
      narator: 'mas-bayu-santai',
      tokoh: {
        Arga: 'mas-bayu-santai',
        'Bayangan Arga': { presetId: 'mas-bayu-santai', pitchFaktor: 1.14, rateFaktor: 1.06 },
        'Ki Bima': 'mbah-joyo-berat-pelan',
        gunungan: { presetId: 'narator-malam-bisik-hangat', pitchFaktor: 0.84 }
      }
    }
  },
  {
    id: 'kapal-kertas',
    judul: 'Kapal Kertas Mencari Laut',
    durasiDetik: 90,
    genre: 'Petualangan anak',
    latarSementara: true,
    premis:
      'Dua adik kakak melepas kapal kertas di parit sawah sehabis hujan dan mengikutinya menuruni terasering sampai kapal itu mencapai laut yang selama ini cuma mereka lihat di buku.',
    tokoh:
      'Kinan (kakak 11 tahun, berani), Ujang (adik 7 tahun, penakut), kapal kertas biru, bebek sawah.',
    rincianAdegan: [
      { nomor: 1, durasiDetik: 10, latar: 'terasering-berkabut', deskripsiVisual: 'pagi sehabis hujan, parit meluap, Kinan melipat kapal dari halaman buku', narasi: 'Kakaknya bilang: ini kapal kita ke laut.' },
      { nomor: 2, durasiDetik: 14, latar: 'terasering-berkabut', deskripsiVisual: 'kapal dilepas, anak-anak berlari menyusuri pematang', narasi: 'Ujang takut licin, tapi tetap ikut.' },
      { nomor: 3, durasiDetik: 16, latar: 'terasering-berkabut', deskripsiVisual: 'kapal tersangkut rumput, bebek sawah membantu mendorong', narasi: 'Kerja sama dengan bebek.' },
      { nomor: 4, durasiDetik: 20, latar: 'terasering-berkabut', deskripsiVisual: 'kapal meluncur di air terjun kecil antarpetak, jantung deg-degan', narasi: 'Ujang berteriak, lalu tertawa.' },
      { nomor: 5, durasiDetik: 18, latar: 'pantai-jukung', deskripsiVisual: 'parit bertemu sungai kecil lalu muara, ombak terlihat', narasi: 'Pertama kali melihat laut sungguhan.' },
      { nomor: 6, durasiDetik: 12, latar: 'pantai-jukung', deskripsiVisual: 'kapal kertas menari di ombak, kakak adik duduk di pasir', narasi: 'Penutup: laut ternyata dimulai dari parit.' }
    ],
    latarBawaan: 'terasering-berkabut lalu pantai-jukung, pagi, gerimis',
    kualitasBawaan: { resolusi: 1080, fps: 30, rasio: '16:9' },
    paletWarna: 'hijau muda berubah ke biru langit, putih kertas, kuning',
    suasanaMusik: 'gitar akustik ceria dan seruling',
    gayaNarasi: 'ceria, lugu, penuh rasa ingin tahu anak',
    gayaBahasaBawaan: 'santai-bocah',
    genreMusikBawaan: 'pop-akustik-01',
    suasanaLatarBawaan: 'suasana-pagi-sawah',
    gayaGerak: 'Kartun Lentur',
    profilSuaraBawaan: {
      narator: 'mbak-sari-ramah',
      tokoh: {
        Kinan: { presetId: 'mbak-sari-ramah', pitchFaktor: 1.08 },
        Ujang: 'bocah-raka-ceria'
      }
    }
  },
  {
    id: 'bel-terakhir',
    judul: 'Bel Terakhir Bu Marni',
    durasiDetik: 120,
    genre: 'Drama nostalgia',
    latarSementara: true,
    premis:
      'Di hari terakhir mengajar sebelum pensiun, Bu Marni membunyikan bel sekolah sekali lagi dan kelas kosong itu perlahan terisi bayangan murid-murid dari berbagai tahun.',
    tokoh:
      'Bu Marni (guru 58 tahun, sanggul, kacamata), bayangan murid: Anto kecil nakal, Wulan pemalu, Rizal yang kini jadi dokter, Pak Kepala Sekolah.',
    rincianAdegan: [
      { nomor: 1, durasiDetik: 12, latar: 'kelas-kayu', deskripsiVisual: 'pagi sepi, Bu Marni membuka jendela, cahaya berdebu', narasi: 'Hari terakhir, tapi terasa seperti hari pertama.' },
      { nomor: 2, durasiDetik: 15, latar: 'kelas-kayu', deskripsiVisual: 'ia menghapus papan tulis, tulisan lama tertinggal samar', narasi: 'Papan tulis menyimpan semua.' },
      { nomor: 3, durasiDetik: 18, latar: 'kelas-kayu', deskripsiVisual: 'bangku-bangku terisi siluet murid, Anto melempar kapur', narasi: 'Kenangan: murid paling nakal.' },
      { nomor: 4, durasiDetik: 20, latar: 'kelas-kayu', deskripsiVisual: 'Wulan pemalu membaca puisi di depan kelas, Bu Marni menyemangati', narasi: 'Ia ingat tangan kecil yang gemetar.' },
      { nomor: 5, durasiDetik: 22, latar: 'kelas-kayu', deskripsiVisual: 'Rizal dewasa berjas putih muncul di pintu dan memberi hormat', narasi: 'Murid yang dulu takut darah, kini dokter.' },
      { nomor: 6, durasiDetik: 20, latar: 'kelas-kayu', deskripsiVisual: 'bangku kembali kosong, Bu Marni mengelus meja, mengambil lonceng', narasi: 'Tidak ada yang benar-benar pergi.' },
      { nomor: 7, durasiDetik: 13, latar: 'kelas-kayu', deskripsiVisual: 'bel dibunyikan, cahaya jendela memenuhi layar', narasi: 'Penutup: bel terakhir adalah bel pertama untuk yang lain.' }
    ],
    latarBawaan: 'kelas-kayu, pagi lalu senja, cerah',
    kualitasBawaan: { resolusi: 1080, fps: 30, rasio: '16:9' },
    paletWarna: 'cokelat, kuning emas, putih kertas, oranye',
    suasanaMusik: 'piano pelan dan biola lembut',
    gayaNarasi: 'keibuan, penuh kasih, mengalir perlahan',
    gayaBahasaBawaan: 'hangat-orang-tua',
    genreMusikBawaan: 'orkestral-sinematik-01',
    suasanaLatarBawaan: 'suasana-perpustakaan-malam',
    gayaGerak: 'Realistis (grain film hangat)',
    profilSuaraBawaan: {
      narator: 'bu-wati-keibuan',
      tokoh: {
        'Bu Marni': 'bu-wati-keibuan',
        Anto: 'bocah-raka-ceria',
        Wulan: 'dik-nisa-penasaran',
        Rizal: 'mas-bayu-santai',
        'Pak Kepala Sekolah': 'mbah-joyo-berat-pelan'
      }
    }
  },
  {
    id: 'penjaga-kunang',
    judul: 'Penjaga Kunang-kunang',
    durasiDetik: 120,
    genre: 'Fantasi lingkungan',
    latarSementara: true,
    premis:
      'Seorang anak penjaga hutan mendapati kunang-kunang di rimba mulai padam satu per satu karena lampu dari kota yang merambat mendekat, dan ia mencari cara agar hutan tetap punya malam.',
    tokoh:
      'Sekar (anak pemberani 12 tahun, membawa lentera), Mbah Wirya (kakeknya, penjaga hutan), Raja Kunang, burung hantu penjaga.',
    rincianAdegan: [
      { nomor: 1, durasiDetik: 10, latar: 'rimba-kunang', deskripsiVisual: 'senja memasuki hutan, kunang-kunang mulai bermunculan', narasi: 'Sekar hafal tiap lampu kecil di hutan.' },
      { nomor: 2, durasiDetik: 15, latar: 'rimba-kunang', deskripsiVisual: 'kunang-kunang berkurang, beberapa jatuh redup', narasi: 'Ada yang tidak beres tahun ini.' },
      { nomor: 3, durasiDetik: 18, latar: 'rimba-kunang', deskripsiVisual: 'di tepi hutan, lampu kota menyala terang dari kejauhan', narasi: 'Cahayanya membingungkan kunang-kunang.' },
      { nomor: 4, durasiDetik: 20, latar: 'rimba-kunang', deskripsiVisual: 'Sekar bertemu Raja Kunang, percakapan dengan cahaya berkedip', narasi: 'Mereka butuh gelap untuk saling menemukan.' },
      { nomor: 5, durasiDetik: 22, latar: 'rimba-kunang', deskripsiVisual: 'Sekar dan Mbah Wirya memasang penutup pada lentera, mengajak warga desa mematikan lampu sebentar', narasi: 'Gerakan kecil satu desa.' },
      { nomor: 6, durasiDetik: 20, latar: 'rimba-kunang', deskripsiVisual: 'satu per satu lampu padam, kunang-kunang berkumpul dalam pola besar', narasi: 'Langit hutan kembali bercahaya.' },
      { nomor: 7, durasiDetik: 15, latar: 'rimba-kunang', deskripsiVisual: 'Sekar dan kakeknya berdiri di antara cahaya', narasi: 'Penutup: terang tidak selalu berarti lebih baik.' }
    ],
    latarBawaan: 'rimba-kunang, malam, kabut tipis',
    kualitasBawaan: { resolusi: 1080, fps: 30, rasio: '16:9' },
    paletWarna: 'biru malam, hijau, kuning emas, kuning lampu minyak',
    suasanaMusik: 'ambient alam dengan sasando atau kalimba lembut',
    gayaNarasi: 'dongeng ekologis, lembut, penuh keajaiban',
    gayaBahasaBawaan: 'santai',
    genreMusikBawaan: 'ambient-01',
    suasanaLatarBawaan: 'suasana-pagi-sawah',
    gayaGerak: 'Realistis dengan gerak rambut dan kain halus',
    profilSuaraBawaan: {
      narator: 'narator-malam-bisik-hangat',
      tokoh: {
        Sekar: 'mbak-sari-ramah',
        'Mbah Wirya': 'mbah-joyo-berat-pelan',
        'Raja Kunang': { presetId: 'narator-malam-bisik-hangat', pitchFaktor: 1.22 },
        'burung hantu': 'mbah-joyo-berat-pelan'
      }
    }
  },
  {
    id: 'teleskop-kaleng',
    judul: 'Teleskop dari Kaleng Biskuit',
    durasiDetik: 150,
    genre: 'Reflektif inspiratif',
    latarSementara: true,
    premis:
      'Seorang anak penjual gorengan membangun teleskop dari kaleng biskuit dan lensa kacamata bekas demi melihat Saturnus, dan perjalanannya mengajarkan bahwa rasa penasaran tidak perlu menunggu alat yang mahal.',
    tokoh:
      'Bima (13 tahun, penjual gorengan keliling), Pak Guru Fisika, Ibu Bima, Lastri (teman yang meragukan).',
    rincianAdegan: [
      { nomor: 1, durasiDetik: 10, latar: 'atap-bintang', deskripsiVisual: 'Bima di atap rumah memandang langit malam', narasi: 'Ia selalu bertanya: apa yang ada di balik bintang.' },
      { nomor: 2, durasiDetik: 15, latar: 'atap-bintang', deskripsiVisual: 'membaca buku astronomi lusuh, memotret mimpinya dengan kapur di genteng', narasi: 'Buku bekas dari tukang loak.' },
      { nomor: 3, durasiDetik: 20, latar: 'atap-bintang', deskripsiVisual: 'Lastri menertawakan rencananya, Bima tetap mencoba', narasi: 'Ejekan yang membakar semangat.' },
      { nomor: 4, durasiDetik: 20, latar: 'atap-bintang', deskripsiVisual: 'merakit teleskop dari kaleng, lensa kacamata, dan pipa paralon', narasi: 'Percobaan pertama: kabur.' },
      { nomor: 5, durasiDetik: 20, latar: 'atap-bintang', deskripsiVisual: 'gagal berkali-kali, ibunya diam-diam membawa kacamata tuanya', narasi: 'Dukungan tanpa banyak bicara.' },
      { nomor: 6, durasiDetik: 25, latar: 'atap-bintang', deskripsiVisual: 'Pak Guru membantu mengatur fokus, Bima melihat Bulan dengan kawahnya', narasi: 'Pertama kali melihat bulan sedekat itu.' },
      { nomor: 7, durasiDetik: 25, latar: 'atap-bintang', deskripsiVisual: 'malam berikutnya Saturnus muncul sebagai bintik kecil bercincin', narasi: 'Ia berteriak pelan, air mata menetes.' },
      { nomor: 8, durasiDetik: 15, latar: 'atap-bintang', deskripsiVisual: 'Bima mengajak Lastri melihat, ia diam lama', narasi: 'Penutup: alat sederhana, semesta yang sama.' }
    ],
    latarBawaan: 'atap-bintang, malam, cerah',
    kualitasBawaan: { resolusi: 1080, fps: 30, rasio: '16:9' },
    paletWarna: 'biru malam, kuning emas, ungu lembut, putih',
    suasanaMusik: 'gitar lembut, synth tipis, klimaks piano di adegan 7',
    gayaNarasi: 'reflektif orang pertama, jujur dan menginspirasi',
    gayaBahasaBawaan: 'santai',
    genreMusikBawaan: 'pop-akustik-03',
    suasanaLatarBawaan: 'suasana-gang-malam',
    gayaGerak: 'Realistis',
    profilSuaraBawaan: {
      narator: 'mas-bayu-santai',
      tokoh: {
        Bima: 'mas-bayu-santai',
        'Ibu Bima': 'bu-wati-keibuan',
        'Pak Guru Fisika': 'mbah-joyo-berat-pelan',
        Lastri: 'mbak-sari-ramah'
      }
    }
  },
  {
    id: 'jukung-tawar',
    judul: 'Nahkoda Jukung dan Ikan yang Pandai Menawar',
    durasiDetik: 180,
    genre: 'Fabel komedi',
    latarSementara: true,
    premis:
      'Seorang nelayan tua tak pernah pulang tanpa tangkapan sampai suatu pagi seekor ikan emas menawar harga dirinya sendiri, dan tawar-menawar itu berubah menjadi pelajaran tentang cukup.',
    tokoh:
      'Pak Dul (nelayan tua), ikan emas bernama Lintang (cerdik, banyak gaya), kepiting penengah, camar yang suka ikut campur.',
    rincianAdegan: [
      { nomor: 1, durasiDetik: 12, latar: 'pantai-jukung', deskripsiVisual: 'subuh, Pak Dul mendorong jukung ke air, laut berkilau', narasi: 'Pagi seperti biasa, tapi laut terasa berbeda.' },
      { nomor: 2, durasiDetik: 15, latar: 'pantai-jukung', deskripsiVisual: 'jala ditebar, hasil kosong berkali-kali', narasi: 'Hari paling sepi sepanjang musim.' },
      { nomor: 3, durasiDetik: 20, latar: 'pantai-jukung', deskripsiVisual: 'jala terakhir bergerak, Lintang muncul dengan mata berkilat', narasi: 'Aku bisa dijual mahal, lho.' },
      { nomor: 4, durasiDetik: 20, latar: 'pantai-jukung', deskripsiVisual: 'Lintang menawarkan tiga permintaan, Pak Dul bingung', narasi: 'Tawar-menawar dimulai.' },
      { nomor: 5, durasiDetik: 25, latar: 'pantai-jukung', deskripsiVisual: 'permintaan pertama: perahu baru, muncul sesaat lalu terlalu besar untuk dayung', narasi: 'Perahu besar, tenaga tak ada.' },
      { nomor: 6, durasiDetik: 25, latar: 'pantai-jukung', deskripsiVisual: 'permintaan kedua: jala emas, berat dan tenggelam', narasi: 'Yang berkilau belum tentu berguna.' },
      { nomor: 7, durasiDetik: 25, latar: 'pantai-jukung', deskripsiVisual: 'kepiting dan camar jadi saksi, sibuk berkomentar', narasi: 'Komentar penonton yang kocak.' },
      { nomor: 8, durasiDetik: 20, latar: 'pantai-jukung', deskripsiVisual: 'Pak Dul melepas Lintang tanpa meminta apa pun', narasi: 'Ia cuma minta ikan biasa untuk makan malam.' },
      { nomor: 9, durasiDetik: 18, latar: 'pantai-jukung', deskripsiVisual: 'senja, Lintang melompat di depan jukung, jala berisi ikan secukupnya', narasi: 'Penutup: cukup itu kaya.' }
    ],
    latarBawaan: 'pantai-jukung, pagi ke senja, cerah',
    kualitasBawaan: { resolusi: 1080, fps: 30, rasio: '16:9' },
    paletWarna: 'biru langit pagi berubah ke jingga, emas, biru',
    suasanaMusik: 'gitar akustik, ukulele, dan ombak, bernuansa jenaka',
    gayaNarasi: 'dongeng fabel jenaka, penuh percakapan',
    gayaBahasaBawaan: 'santai',
    genreMusikBawaan: 'musik-komedi-02',
    suasanaLatarBawaan: 'suasana-pagi-sawah',
    gayaGerak: 'Kartun Lentur',
    profilSuaraBawaan: {
      narator: 'mbah-joyo-berat-pelan',
      tokoh: {
        'Pak Dul': 'mbah-joyo-berat-pelan',
        Lintang: { presetId: 'mbak-sari-ramah', pitchFaktor: 1.1 },
        kepiting: 'mas-bayu-santai',
        camar: 'bocah-raka-ceria'
      }
    }
  },
  {
    id: 'benang-pertama',
    judul: 'Benang Pertama Mbah Tumi',
    durasiDetik: 240,
    genre: 'Edukasi budaya',
    latarSementara: true,
    premis:
      'Seorang cucu menanyakan kenapa kain batik neneknya begitu mahal, lalu Mbah Tumi menunjukkan seluruh perjalanan selembar batik tulis dari kain polos, malam panas, pewarnaan, hingga pola yang membawa doa.',
    tokoh:
      'Mbah Tumi (pembatik 70 tahun, kacamata tebal), cucunya Arum (14 tahun, ingin cepat), canting, kain mori yang digambarkan hidup.',
    rincianAdegan: [
      { nomor: 1, durasiDetik: 15, latar: 'batik-berjalan', deskripsiVisual: 'motif kawung tumbuh dari tepi layar, judul muncul', narasi: 'Pembuka: tiap titik punya cerita.' },
      { nomor: 2, durasiDetik: 20, latar: 'kelas-kayu', deskripsiVisual: 'Arum mengeluh harga kain, Mbah Tumi tersenyum', narasi: 'Pertanyaan yang memulai pelajaran.' },
      { nomor: 3, durasiDetik: 25, latar: 'batik-berjalan', deskripsiVisual: 'kain mori dicuci dan dijemur, pola dirancang dengan pensil', narasi: 'Kain harus siap dulu.' },
      { nomor: 4, durasiDetik: 25, latar: 'batik-berjalan', deskripsiVisual: 'canting menggoreskan malam panas, garis rapi muncul', narasi: 'Satu goresan, satu napas.' },
      { nomor: 5, durasiDetik: 30, latar: 'batik-berjalan', deskripsiVisual: 'pola parang tumbuh, penjelasan makna ombak yang tak putus', narasi: 'Motif punya arti dan doa.' },
      { nomor: 6, durasiDetik: 30, latar: 'batik-berjalan', deskripsiVisual: 'pencelupan indigo dan soga, warna berubah', narasi: 'Warna lahir dari tanaman.' },
      { nomor: 7, durasiDetik: 30, latar: 'batik-berjalan', deskripsiVisual: 'kain direbus melepas malam, pola putih muncul', narasi: 'Bagian yang paling mendebarkan.' },
      { nomor: 8, durasiDetik: 30, latar: 'batik-berjalan', deskripsiVisual: 'kain dijemur panjang, angin membuatnya melambai', narasi: 'Proses berminggu-minggu.' },
      { nomor: 9, durasiDetik: 20, latar: 'pasar-pagi', deskripsiVisual: 'Arum mencoba canting, goresannya bergetar lalu mantap', narasi: 'Tangan yang belajar menghargai.' },
      { nomor: 10, durasiDetik: 15, latar: 'batik-berjalan', deskripsiVisual: 'Arum memakai kain, Mbah Tumi menatap bangga, motif memenuhi layar', narasi: 'Penutup: harga kain itu harga waktu dan hati.' }
    ],
    latarBawaan: 'batik-berjalan (latar abstrak; ganti ke kelas-kayu atau pasar-pagi untuk adegan 2 dan 9 bila perlu), siang, cerah',
    kualitasBawaan: { resolusi: 1080, fps: 30, rasio: '16:9' },
    paletWarna: 'cokelat tanah, putih kertas, biru, kuning emas',
    suasanaMusik: 'gamelan minimalis, makin penuh seiring tahapan',
    gayaNarasi: 'tutur hangat nenek kepada cucu, sabar dan sarat makna',
    gayaBahasaBawaan: 'hangat-orang-tua',
    genreMusikBawaan: 'gamelan-pentatonik-02',
    suasanaLatarBawaan: 'suasana-pagi-sawah',
    gayaGerak: 'Realistis dengan gerak tangan halus',
    profilSuaraBawaan: {
      narator: 'bu-wati-keibuan',
      tokoh: {
        'Mbah Tumi': { presetId: 'bu-wati-keibuan', rateFaktor: 0.9 },
        Arum: 'mbak-sari-ramah'
      }
    }
  }
];

export const PETA_LATAR_PENGGANTI_SEMENTARA = {
  'stasiun-hujan': 'kota-malam',
  'gang-lampion': 'kota-malam',
  'pasar-pagi': 'taman-kota',
  'panggung-wayang': 'kamar-belajar-malam',
  'terasering-berkabut': 'taman-kota',
  'pantai-jukung': 'taman-kota',
  'kelas-kayu': 'kelas',
  'rimba-kunang': 'taman-kota',
  'atap-bintang': 'luar-angkasa',
  'batik-berjalan': 'kamar-belajar-malam'
};
