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
  }
];
