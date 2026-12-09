// Sistem Animasi Karakter: Tokoh Beruang Tosca, Easing, 10 Ekspresi, 16 Aksi, Lip-Sync 4 Bentuk, & Mini Timeline
import { bacaPengaturan, tulisPengaturan } from '../storage.js';

export const EKSPRESI_KARAKTER = [
  { id: 'senang', nama: 'Senang', ikon: '😊' },
  { id: 'sedih', nama: 'Sedih', ikon: '😢' },
  { id: 'kaget', nama: 'Kaget', ikon: '😲' },
  { id: 'bingung', nama: 'Bingung', ikon: '😕' },
  { id: 'marah', nama: 'Marah', ikon: '😠' },
  { id: 'malu', nama: 'Malu', ikon: '😳' },
  { id: 'semangat', nama: 'Semangat', ikon: '🤩' },
  { id: 'ngantuk', nama: 'Ngantuk', ikon: '😴' },
  { id: 'berpikir', nama: 'Berpikir', ikon: '🤔' },
  { id: 'bangga', nama: 'Bangga', ikon: '😎' }
];

export const AKSI_16_LIST = [
  { id: 'idle', nama: 'Diam Bernapas (Idle)', durasiIdeal: 2 },
  { id: 'jalan', nama: 'Jalan (Kiri/Kanan)', durasiIdeal: 2 },
  { id: 'lari', nama: 'Lari Cepat', durasiIdeal: 1.8 },
  { id: 'lompat', nama: 'Lompat (Squash & Stretch)', durasiIdeal: 1.2 },
  { id: 'melambai', nama: 'Melambai Ramah', durasiIdeal: 2 },
  { id: 'menunjuk', nama: 'Menunjuk', durasiIdeal: 1.8 },
  { id: 'mengangguk', nama: 'Mengangguk', durasiIdeal: 1.4 },
  { id: 'menggeleng', nama: 'Menggeleng', durasiIdeal: 1.4 },
  { id: 'angkat-tangan', nama: 'Mengangkat Tangan', durasiIdeal: 1.6 },
  { id: 'duduk', nama: 'Duduk Santai', durasiIdeal: 2.5 },
  { id: 'membaca', nama: 'Membaca Buku', durasiIdeal: 3 },
  { id: 'mengetik', nama: 'Mengetik', durasiIdeal: 2.5 },
  { id: 'minum', nama: 'Minum', durasiIdeal: 2 },
  { id: 'tertawa', nama: 'Tertawa', durasiIdeal: 2 },
  { id: 'jatuh-barang', nama: 'Menjatuhkan Barang (Kaget)', durasiIdeal: 1.6 },
  { id: 'menari', nama: 'Menari Sederhana', durasiIdeal: 2.5 },
  { id: 'tepuk-tangan', nama: 'Tepuk Tangan', durasiIdeal: 2 }
];

export const PROPERTI_TANGAN_LIST = [
  { id: 'tidak-ada', nama: 'Tanpa Properti' },
  { id: 'buku', nama: 'Buku Catatan' },
  { id: 'gelas', nama: 'Gelas Hangat' },
  { id: 'hp', nama: 'Ponsel (HP)' }
];

export const PRESET_TIMELINE_BAWAAN = [
  {
    id: 'contoh-kamar-belajar',
    nama: 'Contoh: Melambai → Kaget → Tunjuk → Senang (6s)',
    klip: [
      { id: 'kc1', aksi: 'melambai', ekspresi: 'senang', mulai: 0, durasi: 2, kecepatan: 1, ulang: true, propertiTangan: 'tidak-ada' },
      { id: 'kc2', aksi: 'jatuh-barang', ekspresi: 'kaget', mulai: 2, durasi: 1, kecepatan: 1, ulang: false, propertiTangan: 'buku' },
      { id: 'kc3', aksi: 'menunjuk', ekspresi: 'semangat', mulai: 3, durasi: 2, kecepatan: 1, ulang: true, propertiTangan: 'tidak-ada' },
      { id: 'kc4', aksi: 'tepuk-tangan', ekspresi: 'senang', mulai: 5, durasi: 1, kecepatan: 1, ulang: true, propertiTangan: 'tidak-ada' }
    ]
  },
  {
    id: 'adegan-kaget',
    nama: 'Adegan Kaget',
    klip: [
      { id: 'kp1', aksi: 'jalan', ekspresi: 'senang', mulai: 0, durasi: 2, kecepatan: 1, ulang: true, propertiTangan: 'buku' },
      { id: 'kp2', aksi: 'jatuh-barang', ekspresi: 'kaget', mulai: 2, durasi: 1.2, kecepatan: 1, ulang: false, propertiTangan: 'buku' },
      { id: 'kp3', aksi: 'menunjuk', ekspresi: 'semangat', mulai: 3.2, durasi: 1.8, kecepatan: 1, ulang: true, propertiTangan: 'tidak-ada' }
    ]
  },
  {
    id: 'adegan-menjelaskan',
    nama: 'Adegan Menjelaskan',
    klip: [
      { id: 'kj1', aksi: 'melambai', ekspresi: 'senang', mulai: 0, durasi: 1.5, kecepatan: 1, ulang: true, propertiTangan: 'tidak-ada' },
      { id: 'kj2', aksi: 'menunjuk', ekspresi: 'berpikir', mulai: 1.5, durasi: 2, kecepatan: 1, ulang: true, propertiTangan: 'tidak-ada' },
      { id: 'kj3', aksi: 'mengangguk', ekspresi: 'bangga', mulai: 3.5, durasi: 1.5, kecepatan: 1, ulang: true, propertiTangan: 'tidak-ada' }
    ]
  },
  {
    id: 'adegan-belajar-malam',
    nama: 'Adegan Belajar Malam',
    klip: [
      { id: 'kb1', aksi: 'membaca', ekspresi: 'berpikir', mulai: 0, durasi: 2.2, kecepatan: 1, ulang: true, propertiTangan: 'buku' },
      { id: 'kb2', aksi: 'minum', ekspresi: 'ngantuk', mulai: 2.2, durasi: 1.4, kecepatan: 1, ulang: false, propertiTangan: 'gelas' },
      { id: 'kb3', aksi: 'lompat', ekspresi: 'semangat', mulai: 3.6, durasi: 1.4, kecepatan: 1.1, ulang: false, propertiTangan: 'tidak-ada' }
    ]
  }
];

export function buatTimelineContohKamarBelajar() {
  return structuredClone(PRESET_TIMELINE_BAWAAN[0].klip);
}

export function buatTokohBeruangTosca() {
  return {
    id: 'tkh_beruang_tosca',
    katalogId: 'beruang-tosca-utama',
    nama: 'Kiko (Beruang Tosca)',
    peran: 'Tokoh Utama Kamar Belajar',
    kategori: 'Karakter Utama',
    ciriKhas: 'Anak berkuping beruang, badan tosca hangat, outline tebal #2A2420.',
    rakitan: {
      tubuh: 'bulat',
      kepala: 'kep-beruang',
      mata: 'oval-cerah',
      mulut: 'senyum-lebar',
      alis: 'lengkung-ramah',
      hidung: 'pipi-merah',
      rambut: 'botak',
      pakaian: 'kaos-polos',
      aksesori: 'tanpa-aksesori'
    },
    warna: {
      kulit: '#FAD7B8',
      telingaDalam: '#F4A261',
      rambut: '#2A2420',
      baju: '#2A9D8F',
      aksen: '#F6C85F',
      garis: '#2A2420'
    },
    ekspresiDefault: 'senang',
    kecepatanGerak: 1
  };
}

// Fungsi Easing Kurva Gerak
export function easeOutCubic(t) {
  const x = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - x, 3);
}

export function easeInOutSine(t) {
  const x = Math.max(0, Math.min(1, t));
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

export function easeOutBounce(t) {
  let x = Math.max(0, Math.min(1, t));
  const n1 = 7.5625;
  const d1 = 2.75;
  if (x < 1 / d1) return n1 * x * x;
  if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
  if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
  return n1 * (x -= 2.625 / d1) * x + 0.984375;
}

export function easeAnticipation(t) {
  const x = Math.max(0, Math.min(1, t));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

// Lip-sync sederhana (>=4 bentuk mulut: tutup, kecil, lebar, bulat) berdasarkan teks narasi & waktu
export function evaluasiBentukMulutLipSync(teksNarasi = '', waktu = 0, durasiNarasi = 4, sedangBicara = true) {
  if (!sedangBicara) return 'tutup';
  const teks = String(teksNarasi || '').trim().toLowerCase();
  if (!teks || waktu < 0 || waktu > durasiNarasi) return 'tutup';

  const rasio = Math.max(0, Math.min(0.999, waktu / Math.max(0.4, durasiNarasi)));
  const idx = Math.floor(rasio * teks.length);
  const ch = teks[idx] || ' ';

  // Jeda antar kalimat / spasi menutup atau mengecilkan mulut sejenak
  if (ch === ' ' || ch === '.' || ch === ',' || ch === '!' || ch === '?') {
    return Math.sin(waktu * 14) > 0.2 ? 'kecil' : 'tutup';
  }
  if (ch === 'a' || ch === 'e') return 'lebar';
  if (ch === 'o' || ch === 'u') return 'bulat';
  if (ch === 'i') return 'kecil';

  // Konsonan berosilasi natural mengikuti ketukan suku kata
  const fase = Math.floor(waktu * 9) % 4;
  return ['kecil', 'lebar', 'bulat', 'tutup'][fase];
}

export const TWEEN_DEFAULT_MS = 200;
export const TWEEN_MIN_MS = 150;
export const TWEEN_MAX_MS = 250;

export function normalisasiTweenMs(nilai) {
  const n = Number(nilai);
  if (!Number.isFinite(n)) return TWEEN_DEFAULT_MS;
  return Math.max(TWEEN_MIN_MS, Math.min(TWEEN_MAX_MS, Math.round(n)));
}

export function evaluasiTimelineTokoh(penempatan, waktu = 0, kecepatanBawaan = 1, opsi = {}) {
  const timeline = Array.isArray(penempatan?.timelineAksi) ? penempatan.timelineAksi : [];
  if (timeline.length === 0) {
    return {
      aksi: penempatan?.aksi || 'idle',
      pose: penempatan?.pose || 'berdiri',
      ekspresi: penempatan?.ekspresi || 'senang',
      kecepatan: Number(penempatan?.kecepatan || kecepatanBawaan || 1),
      propertiTangan: penempatan?.propertiTangan || 'tidak-ada',
      waktuLokal: waktu,
      klipAktif: null,
      tween: null
    };
  }

  const terurut = [...timeline]
    .map((k) => {
      const mulai = Number(k.mulai || 0);
      const durasi = Math.max(0.2, Number(k.durasi || 1.5));
      return { ...k, _mulai: mulai, _durasi: durasi, _selesai: mulai + durasi };
    })
    .sort((a, b) => a._mulai - b._mulai);

  // Pilih klip terakhir yang mencakup `waktu` agar batas klip tepat beralih ke klip masuk
  let idxAktif = -1;
  for (let i = 0; i < terurut.length; i++) {
    const k = terurut[i];
    if (waktu >= k._mulai && waktu <= k._selesai) {
      idxAktif = i;
    }
  }

  if (idxAktif >= 0) {
    const klip = terurut[idxAktif];
    const lokal = waktu - klip._mulai;
    const kec = Number(klip.kecepatan || kecepatanBawaan || 1);
    const waktuEfektif = klip.ulang === false ? Math.min(klip._durasi, lokal) : lokal;
    const durasiMs = normalisasiTweenMs(opsi?.tweenMs ?? klip.tweenMs ?? penempatan?.tweenMs ?? TWEEN_DEFAULT_MS);
    const tweenSec = Math.min(klip._durasi * 0.6, durasiMs / 1000);

    let tween = null;
    if (tweenSec > 0 && lokal < tweenSec && (idxAktif > 0 || klip._mulai > 0)) {
      const klipPrev = idxAktif > 0 ? terurut[idxAktif - 1] : null;
      const jarakPrev = klipPrev ? Math.max(0, klip._mulai - klipPrev._selesai) : Infinity;
      const pakaiPrevKlip = Boolean(klipPrev && jarakPrev <= 0.35);
      const prevDurasi = klipPrev ? klipPrev._durasi : 0;
      const prevLokal = pakaiPrevKlip
        ? klipPrev.ulang === false
          ? prevDurasi
          : Math.max(0, klip._mulai - klipPrev._mulai)
        : waktu;

      tween = {
        aktif: true,
        durasiMs,
        faktor: easeInOutSine(lokal / tweenSec),
        prevAksi: pakaiPrevKlip ? klipPrev.aksi || 'idle' : 'idle',
        prevPose: pakaiPrevKlip ? klipPrev.pose || penempatan?.pose || 'berdiri' : penempatan?.pose || 'berdiri',
        prevKecepatan: pakaiPrevKlip ? Number(klipPrev.kecepatan || kecepatanBawaan || 1) : Number(kecepatanBawaan || 1),
        prevWaktu: prevLokal
      };
    }

    return {
      aksi: klip.aksi || 'idle',
      pose: klip.pose || penempatan?.pose || 'berdiri',
      ekspresi: klip.ekspresi || penempatan?.ekspresi || 'senang',
      kecepatan: kec,
      propertiTangan: klip.propertiTangan || penempatan?.propertiTangan || 'tidak-ada',
      waktuLokal: waktuEfektif,
      durasiKlip: klip._durasi,
      klipAktif: klip,
      tween
    };
  }

  // Di luar rentang klip -> kembali ke idle bernapas dengan tween keluar jika baru saja selesai
  const durasiMs = normalisasiTweenMs(opsi?.tweenMs ?? penempatan?.tweenMs ?? TWEEN_DEFAULT_MS);
  const tweenSec = durasiMs / 1000;
  let klipBaruSelesai = null;
  for (let i = terurut.length - 1; i >= 0; i--) {
    if (terurut[i]._selesai <= waktu) {
      klipBaruSelesai = terurut[i];
      break;
    }
  }
  let tweenKeluar = null;
  if (klipBaruSelesai && waktu - klipBaruSelesai._selesai < tweenSec) {
    const lewat = waktu - klipBaruSelesai._selesai;
    tweenKeluar = {
      aktif: true,
      durasiMs,
      faktor: easeInOutSine(lewat / tweenSec),
      prevAksi: klipBaruSelesai.aksi || 'idle',
      prevPose: klipBaruSelesai.pose || penempatan?.pose || 'berdiri',
      prevKecepatan: Number(klipBaruSelesai.kecepatan || kecepatanBawaan || 1),
      prevWaktu: klipBaruSelesai.ulang === false ? klipBaruSelesai._durasi : klipBaruSelesai._durasi
    };
  }

  return {
    aksi: 'idle',
    pose: 'berdiri',
    ekspresi: penempatan?.ekspresi || 'senang',
    kecepatan: kecepatanBawaan || 1,
    propertiTangan: penempatan?.propertiTangan || 'tidak-ada',
    waktuLokal: waktu,
    klipAktif: null,
    tween: tweenKeluar
  };
}

export function ambilSemuaPresetTimeline() {
  const kustom = bacaPengaturan('preset-timeline-aksi-kustom', []);
  return [...PRESET_TIMELINE_BAWAAN, ...(Array.isArray(kustom) ? kustom : [])];
}

export function simpanPresetTimelineKustom(nama, klip) {
  const list = bacaPengaturan('preset-timeline-aksi-kustom', []);
  const aman = Array.isArray(list) ? list : [];
  const entri = {
    id: `kustom_${Date.now().toString(36)}`,
    nama: String(nama || 'Preset Saya').trim().slice(0, 32),
    klip: structuredClone(klip || [])
  };
  aman.unshift(entri);
  tulisPengaturan('preset-timeline-aksi-kustom', aman.slice(0, 12));
  return entri;
}
