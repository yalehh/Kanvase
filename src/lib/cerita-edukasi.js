// Pembangun Cerita Edukasi Vertikal 9:16 (30 detik, 5 adegan) + Preset Pelangi Setelah Hujan
import { ambilGaya } from './gaya.js';
import { estimasiDurasiNarasi, ambilPresetSuara } from './suara/pustaka.js';
import { formatSubtitleDuaBaris, bersihkanNarasiUntukSuara } from './subtitle/gaya.js';
import { buatId } from './proyek.js';

export const DURASI_ADEGAN_EDUKASI = [5, 7, 8, 6, 4]; // Total tepat 30 detik

export const ADEGAN_PELANGI_SPEC = [
  {
    judul: 'Hook',
    durasi: 5,
    narasi: 'Pernahkah kamu melihat / pelangi setelah hujan?',
    deskripsiVisual: 'Rani berdiri di halaman rumah setelah hujan menatap langit cerah dan pelangi lembut yang mulai muncul.',
    pose: 'kaget',
    ekspresi: 'kaget',
    aksi: 'bicara',
    efekKamera: 'zoomMasuk'
  },
  {
    judul: 'Masalah',
    durasi: 7,
    narasi: 'Pelangi muncul setelah hujan / saat matahari bersinar.',
    deskripsiVisual: 'Awan hujan mulai bergeser di halaman rumah, sinar matahari lembut menyapa tetes hujan.',
    pose: 'berpikir',
    ekspresi: 'bingung',
    aksi: 'bicara',
    efekKamera: 'diam'
  },
  {
    judul: 'Penjelasan Inti',
    durasi: 8,
    narasi: 'Cahaya matahari dibiaskan / tetes hujan jadi warna-warni.',
    deskripsiVisual: 'Rani menunjuk ke arah cahaya matahari yang membiaskan tetes air hujan menjadi lengkungan warna lembut.',
    pose: 'tunjuk',
    ekspresi: 'senang',
    aksi: 'bicara',
    efekKamera: 'geserKanan'
  },
  {
    judul: 'Contoh Nyata',
    durasi: 6,
    narasi: 'Matahari di belakangmu, / hujan di depanmu.',
    deskripsiVisual: 'Matahari bersinar hangat dari belakang sisi halaman dan rintik hujan lembut terlihat di depan.',
    pose: 'bicara',
    ekspresi: 'senang',
    aksi: 'bicara',
    efekKamera: 'zoomKeluar'
  },
  {
    judul: 'Penutup',
    durasi: 4,
    narasi: 'Habis hujan, coba lihat / ke langit, siapa tahu ada!',
    deskripsiVisual: 'Rani melambai ceria di halaman rumah dengan pelangi warna lembut di langit.',
    pose: 'melambai',
    ekspresi: 'bangga',
    aksi: 'bicara',
    efekKamera: 'diam'
  }
];

export function buatTokohDariDeskripsi(
  nama = 'Rani',
  deskripsi = 'anak perempuan berambut dikuncir dua dengan celemek kuning'
) {
  const teks = `${nama} ${deskripsi}`.toLowerCase();
  const isAnak = /anak|bocah|adik|murid sd/.test(teks);
  const isPerempuan = /perempuan|gadis|ibu|cewek|rani|sari|putri|hijab|kuncir/.test(teks);

  let rambut = 'kuncir-dua';
  if (/hijab|jilbab|kerudung/.test(teks)) rambut = 'hijab-segiempat';
  else if (/kuncir dua|dikuncir dua|kuncir 2/.test(teks)) rambut = 'kuncir-dua';
  else if (/kuncir/.test(teks)) rambut = 'kuncir-kuda';
  else if (/peci|kopiah/.test(teks)) rambut = 'peci-hitam';
  else if (/topi/.test(teks)) rambut = 'topi-bisbol';
  else if (/panjang/.test(teks)) rambut = 'panjang-lurus';
  else if (/pendek/.test(teks)) rambut = 'pendek-rapi';

  let pakaian = 'celemek-kuning';
  if (/celemek/.test(teks)) pakaian = /kuning/.test(teks) ? 'celemek-kuning' : 'celemek-koki';
  else if (/batik/.test(teks)) pakaian = 'kemeja-batik';
  else if (/seragam sd/.test(teks)) pakaian = 'seragam-sd';
  else if (/jas|dokter/.test(teks)) pakaian = 'jas-lab-dokter';
  else if (/kaos/.test(teks)) pakaian = 'kaos-polos';

  let aksesori = 'tanpa-aksesori';
  if (/kacamata/.test(teks)) aksesori = 'kacamata-bulat';
  else if (/buku/.test(teks)) aksesori = 'buku-catatan';
  else if (/payung/.test(teks)) aksesori = 'payung-lipat';

  const warnaAksen = /kuning/.test(teks)
    ? '#F6C85F'
    : /biru/.test(teks)
      ? '#7BAFD4'
      : /hijau/.test(teks)
        ? '#88C498'
        : '#F6C85F';

  return {
    id: buatId('tkh'),
    katalogId: null,
    nama: (nama || 'Rani').trim(),
    peran: isAnak ? 'Anak Penasaran' : isPerempuan ? 'Pencerita Ramah' : 'Pemandu Cerita',
    kategori: isAnak ? 'Anak-anak' : 'Keluarga',
    deskripsiVisual: deskripsi,
    rakitan: {
      tubuh: isAnak ? 'bulat' : 'oval-tinggi',
      kepala: 'kep-bulat',
      rambut,
      pakaian,
      aksesori,
      hidung: 'pipi-merah',
      mata: 'oval-cerah',
      mulut: 'senyum-lebar',
      alis: 'lengkung-ramah'
    },
    warna: {
      kulit: '#FAD7B8',
      baju: '#E8998D',
      rambut: '#3A2A22',
      aksen: warnaAksen,
      garis: '#423830'
    },
    ekspresiDefault: 'senang',
    kecepatanGerak: 1
  };
}

function buatAdeganDariTopik(topikBersih) {
  const t = topikBersih.replace(/[?!.]+$/, '').trim() || 'hal menarik di sekitar kita';
  const pendek = t.length > 26 ? `${t.slice(0, 23).trim()}...` : t;
  return [
    {
      judul: 'Hook',
      durasi: 5,
      narasi: formatSubtitleDuaBaris(`Pernahkah kamu tahu soal ${pendek}?`, 28).replace('\n', ' / '),
      deskripsiVisual: `Tokoh menyapa penasaran di latar tetap tentang ${t}.`,
      pose: 'kaget',
      ekspresi: 'kaget',
      aksi: 'bicara',
      efekKamera: 'zoomMasuk'
    },
    {
      judul: 'Masalah',
      durasi: 7,
      narasi: formatSubtitleDuaBaris(`Banyak yang bertanya apa yang terjadi saat ini.`, 28).replace('\n', ' / '),
      deskripsiVisual: `Menunjukkan kejadian yang memicu rasa ingin tahu tentang ${t}.`,
      pose: 'berpikir',
      ekspresi: 'bingung',
      aksi: 'bicara',
      efekKamera: 'diam'
    },
    {
      judul: 'Penjelasan Inti',
      durasi: 8,
      narasi: formatSubtitleDuaBaris(`Proses sederhana ini membuat semuanya berubah.`, 28).replace('\n', ' / '),
      deskripsiVisual: `Penjelasan inti dengan bahasa sederhana mengenai ${t}.`,
      pose: 'tunjuk',
      ekspresi: 'senang',
      aksi: 'bicara',
      efekKamera: 'geserKanan'
    },
    {
      judul: 'Contoh Nyata',
      durasi: 6,
      narasi: formatSubtitleDuaBaris(`Perhatikan tanda kecil di sekitar rumahmu.`, 28).replace('\n', ' / '),
      deskripsiVisual: `Contoh nyata dan tips praktis yang mudah diamati penonton.`,
      pose: 'bicara',
      ekspresi: 'senang',
      aksi: 'bicara',
      efekKamera: 'zoomKeluar'
    },
    {
      judul: 'Penutup',
      durasi: 4,
      narasi: formatSubtitleDuaBaris(`Yuk coba amati sendiri hari ini!`, 28).replace('\n', ' / '),
      deskripsiVisual: `Tokoh melambai hangat mengajak penonton mencoba atau mengingat.`,
      pose: 'melambai',
      ekspresi: 'bangga',
      aksi: 'bicara',
      efekKamera: 'diam'
    }
  ];
}

export function buatOpsiProyekCeritaEdukasi({
  judul,
  topik = 'Kenapa pelangi muncul setelah hujan',
  namaTokoh = 'Rani',
  deskripsiTokoh = 'anak perempuan berambut dikuncir dua dengan celemek kuning',
  latarPreset = 'halaman-setelah-hujan',
  gayaId = 'kertas-hangat-tinta-lembut',
  suaraId = 'narator-perempuan-hangat-ceria',
  adeganKustom = null
} = {}) {
  const gaya = structuredClone(ambilGaya(gayaId));
  const tokoh = buatTokohDariDeskripsi(namaTokoh, deskripsiTokoh);
  const presetSuara = ambilPresetSuara(suaraId);
  const topikBersih = (topik || '').trim() || 'Kenapa pelangi muncul setelah hujan';
  const isPelangi = /pelangi/i.test(topikBersih) && !adeganKustom;
  const spec = adeganKustom || (isPelangi ? ADEGAN_PELANGI_SPEC : buatAdeganDariTopik(topikBersih));

  const scenes = spec.map((item, idx) => {
    const durasi = Number(item.durasi || DURASI_ADEGAN_EDUKASI[idx] || 6);
    const narasiSuara = bersihkanNarasiUntukSuara(item.narasi);
    const estNarasi = estimasiDurasiNarasi(narasiSuara, presetSuara.rate || 1.08);
    // Pastikan estimasi narasi muat di dalam durasi adegannya
    const durasiNarasi = Number(Math.min(durasi - 0.3, estNarasi).toFixed(1));
    return {
      id: buatId('scn'),
      urutan: idx + 1,
      judul: item.judul || `Adegan ${idx + 1}`,
      durasi,
      narasi: item.narasi,
      deskripsiVisual: item.deskripsiVisual || '',
      teksLayar: '',
      transisi: 'pudar',
      catatan: '',
      latar: {
        preset: latarPreset,
        warnaUtama: gaya.palet.latar,
        warnaAksen: gaya.palet.sorot,
        pola: 'halus'
      },
      penempatan: [
        {
          tokohId: tokoh.id,
          x: 50,
          y: 71,
          skala: 1.22,
          hadap: 'kanan',
          pose: item.pose || 'bicara',
          ekspresi: item.ekspresi || 'senang',
          aksi: item.aksi || 'bicara',
          masuk: idx === 0 ? 'loncat' : 'pudar',
          keluar: 'pudar'
        }
      ],
      efekKamera: item.efekKamera || 'diam',
      sumberMedia: null,
      audio: {
        sumber: 'tts',
        rekamanId: null,
        presetId: presetSuara.id,
        durasiNarasi
      },
      subtitle: {
        aktif: true,
        gayaId: 'tinta-catatan-harian',
        override: {}
      }
    };
  });

  const judulAkhir =
    judul ||
    (isPelangi
      ? 'Kenapa Pelangi Muncul Setelah Hujan?'
      : `${topikBersih.replace(/[?!.]+$/, '')}`);

  return {
    judul: judulAkhir,
    langkahTerakhir: 5,
    pengaturan: {
      durasi: 30,
      rasio: '9:16',
      bahasa: 'Indonesia santai',
      tujuan: 'Ngajarin',
      nada: 'hangat'
    },
    ide: {
      topik: topikBersih,
      sumberTeks: '',
      hookTerpilih: scenes[0]?.narasi || '',
      hookKandidat: [{ id: 'hk_1', teks: scenes[0]?.narasi || '', terkunci: true }],
      catatan: `Tokoh tetap: ${tokoh.nama} (${tokoh.deskripsiVisual}). Latar tetap: ${latarPreset}. Gaya: ${gaya.nama}.`
    },
    tokoh: [tokoh],
    scenes,
    gaya,
    audio: {
      suara: [
        {
          tokohId: tokoh.id,
          presetId: presetSuara.id,
          rate: presetSuara.rate,
          pitch: presetSuara.pitch,
          volume: 1,
          jeda: presetSuara.jeda
        }
      ],
      musik: {
        trackId: 'ceria-santai-01',
        uploadId: null,
        volume: 0.22,
        mulai: 0,
        ulang: true,
        fadeIn: 0.6,
        fadeOut: 1.0,
        ducking: { aktif: true, kedalaman: 0.72, serang: 0.12, lepas: 0.4 }
      },
      efek: [],
      mixer: { narasi: 1, musik: 0.32, efek: 0.7, master: 0.95 }
    },
    subtitle: {
      gayaDefault: 'tinta-catatan-harian',
      mode: 'dua-baris',
      posisi: 'tengah',
      ukuran: 40,
      font: 'Plus Jakarta Sans',
      warnaKunci: ['#1F7A8C', '#DF7A5E'],
      bahasa: 'id',
      kataPerKelompok: 4,
      maksKarakterPerBaris: 28
    },
    ekspor: {
      preset: 'shorts-1080',
      resolusi: '1080x1920',
      fps: 30,
      bitrate: 5000000,
      format: 'mp4',
      riwayat: [],
      terakhir: null
    }
  };
}

export function buatOpsiProyekPelangi() {
  return buatOpsiProyekCeritaEdukasi({
    judul: 'Kenapa Pelangi Muncul Setelah Hujan?',
    topik: 'Kenapa pelangi muncul setelah hujan',
    namaTokoh: 'Rani',
    deskripsiTokoh: 'anak perempuan berambut dikuncir dua dengan celemek kuning',
    latarPreset: 'halaman-setelah-hujan',
    gayaId: 'kertas-hangat-tinta-lembut',
    suaraId: 'narator-perempuan-hangat-ceria',
    adeganKustom: ADEGAN_PELANGI_SPEC
  });
}
