// Sistem Karakter Modular & 10 Preset Karakter + Penyimpanan Preset Pengguna + Impor/Ekspor JSON
import { bacaPengaturan, tulisPengaturan } from '../storage.js';

export const KUNCI_PRESET_KARAKTER_PENGGUNA = 'preset-karakter-pengguna';

export const KATEGORI_PRESET_KARAKTER = [
  'Semua',
  'Anak',
  'Dewasa',
  'Hewan',
  'Profesi',
  'Robot',
  'Buatanku'
];

export const GAYA_IDLE_LIST = [
  { id: 'napas-telinga', nama: 'Napas & Kedut Telinga (Kiko)' },
  { id: 'goyang-ekor', nama: 'Goyang Ekor Ceria (Mimi)' },
  { id: 'telinga-lucu', nama: 'Telinga Memantul (Dodo)' },
  { id: 'mantul-ceria', nama: 'Mantul Aktif (Bima)' },
  { id: 'lenggok-halus', nama: 'Lenggok Halus (Sari)' },
  { id: 'angguk-tenang', nama: 'Angguk Tenang (Pak Guru)' },
  { id: 'napas-rapi', nama: 'Napas Rapi (Bu Dokter)' },
  { id: 'semangat-koki', nama: 'Semangat Dapur (Chef Ucup)' },
  { id: 'ayun-tenang', nama: 'Ayun Santai (Kakek Bijak)' },
  { id: 'kedip-led', nama: 'Berkedip LED (Robo-Bot)' }
];

const PETA_BADAN_KE_TUBUH = {
  bulat: 'bulat',
  'tinggi-kurus': 'kurus-tinggi',
  gempal: 'pendek-gemuk',
  'kecil-anak': 'balita',
  robot: 'robot'
};

const PETA_TUBUH_KE_BADAN = {
  bulat: 'bulat',
  'kurus-tinggi': 'tinggi-kurus',
  'oval-tinggi': 'tinggi-kurus',
  'pendek-gemuk': 'gempal',
  balita: 'kecil-anak',
  robot: 'robot'
};

const PETA_RAMBUT_KE_RAKITAN = {
  'tanpa-rambut': 'botak',
  pendek: 'pendek-rapi',
  poni: 'poni-rata',
  kuncir: 'kuncir-dua',
  keriting: 'keriting-kribo',
  berjilbab: 'hijab-segiempat',
  'topi-beanie': 'topi-kupluk',
  'topi-koki': 'topi-koki',
  'antena-robot': 'antena-robot'
};

const PETA_RAKITAN_KE_RAMBUT = {
  botak: 'tanpa-rambut',
  'pendek-rapi': 'pendek',
  'belah-tengah': 'pendek',
  'poni-rata': 'poni',
  'kuncir-dua': 'kuncir',
  'kuncir-kuda': 'kuncir',
  'keriting-kribo': 'keriting',
  'hijab-segiempat': 'berjilbab',
  'hijab-pashmina': 'berjilbab',
  'hijab-sport': 'berjilbab',
  'hijab-syari': 'berjilbab',
  'topi-kupluk': 'topi-beanie',
  'topi-koki': 'topi-koki',
  'antena-robot': 'antena-robot'
};

const PETA_MATA_KE_RAKITAN = {
  bulat: 'kilau-anime',
  oval: 'oval-cerah',
  'sipit-senang': 'garis-bahagia',
  'kacamata-bulat': 'kacamata-bulat',
  'kacamata-kotak': 'kacamata-kotak',
  'kacamata-baca': 'kacamata-baca'
};

const PETA_MULUT_KE_RAKITAN = {
  'gaya-dasar': 'senyum-lebar',
  'gigi-kelinci': 'gigi-kelinci',
  kumis: 'kumis-senyum',
  'bintik-pipi': 'senyum-lebar'
};

const PETA_BAJU_KE_RAKITAN = {
  'kaos-polos': 'kaos-polos',
  hoodie: 'jaket-hoodie',
  'seragam-sekolah': 'seragam-sd',
  'jas-lab': 'jas-lab-dokter',
  kemeja: 'kemeja-rapi',
  jaket: 'blazer-rapi',
  'baju-adat': 'batik-parang',
  apron: 'celemek-koki'
};

export function bagianKeRakitan(bagian = {}) {
  const b = bagian || {};
  const rambut = PETA_RAMBUT_KE_RAKITAN[b.rambut] || b.rambut || 'botak';
  const tubuh = PETA_BADAN_KE_TUBUH[b.badan] || b.badan || 'bulat';
  const pakaian = PETA_BAJU_KE_RAKITAN[b.baju] || b.baju || 'kaos-polos';
  const mata = PETA_MATA_KE_RAKITAN[b.mata] || b.mata || 'oval-cerah';
  const mulut = PETA_MULUT_KE_RAKITAN[b.mulut] || b.mulut || 'senyum-lebar';
  const hidung = b.mulut === 'bintik-pipi' ? 'bintik-freckles' : 'pipi-merah';

  return {
    tubuh,
    kepala: b.kepala || 'kep-bulat',
    telinga: b.telinga || 'tanpa-telinga',
    mata,
    mulut,
    alis: 'lengkung-ramah',
    hidung,
    rambut,
    pakaian,
    aksesori: b.aksesori || 'tanpa-aksesori'
  };
}

export function rakitanKeBagian(rakitan = {}) {
  const r = rakitan || {};
  const kepala =
    r.kepala === 'kep-beruang' || r.kepala === 'kep-kucing' ? r.kepala
      : r.kepala === 'kep-oval' || r.kepala === 'kep-kotak' ? r.kepala
        : 'kep-bulat';
  const telinga =
    r.telinga ||
    (r.kepala === 'kep-beruang'
      ? 'beruang'
      : r.kepala === 'kep-kucing' || r.rambut === 'telinga-kucing'
        ? 'kucing'
        : r.rambut === 'telinga-kelinci'
          ? 'kelinci'
          : r.rambut === 'tanduk-naga'
            ? 'tanduk-kecil'
            : 'tanpa-telinga');
  const rambut = PETA_RAKITAN_KE_RAMBUT[r.rambut] || 'tanpa-rambut';
  const mata =
    r.mata === 'garis-bahagia' ? 'sipit-senang'
      : r.mata === 'kilau-anime' ? 'bulat'
        : r.mata?.startsWith('kacamata') ? r.mata
          : 'oval';
  const mulut =
    r.mulut === 'gigi-kelinci' ? 'gigi-kelinci'
      : r.mulut === 'kumis-senyum' ? 'kumis'
        : r.hidung === 'bintik-freckles' ? 'bintik-pipi'
          : 'gaya-dasar';
  const badan = PETA_TUBUH_KE_BADAN[r.tubuh] || 'bulat';
  const baju =
    r.pakaian === 'jaket-hoodie' ? 'hoodie'
      : (r.pakaian || '').startsWith('seragam') ? 'seragam-sekolah'
        : r.pakaian === 'jas-lab-dokter' ? 'jas-lab'
          : r.pakaian === 'kemeja-rapi' ? 'kemeja'
            : r.pakaian === 'blazer-rapi' || r.pakaian === 'jaket-denim' ? 'jaket'
              : (r.pakaian || '').includes('batik') ? 'baju-adat'
                : (r.pakaian || '').includes('celemek') ? 'apron'
                  : 'kaos-polos';

  return {
    kepala,
    telinga,
    rambut,
    mata,
    mulut,
    badan,
    baju,
    aksesori: r.aksesori || 'tanpa-aksesori'
  };
}

export function normalisasiKarakterModular(input = {}) {
  const bDasar = input.bagian ? { ...input.bagian } : rakitanKeBagian(input.rakitan || {});
  const bagian = {
    kepala: bDasar.kepala || 'kep-bulat',
    telinga: bDasar.telinga || 'tanpa-telinga',
    rambut: bDasar.rambut || 'tanpa-rambut',
    mata: bDasar.mata || 'oval',
    mulut: bDasar.mulut || 'gaya-dasar',
    badan: bDasar.badan || 'bulat',
    baju: bDasar.baju || 'kaos-polos',
    aksesori: bDasar.aksesori || 'tanpa-aksesori'
  };

  const rDasar = bagianKeRakitan(bagian);
  const rakitan = input.rakitan
    ? {
        ...rDasar,
        ...input.rakitan,
        kepala: input.bagian?.kepala || input.rakitan.kepala || rDasar.kepala,
        telinga: input.bagian?.telinga || input.rakitan.telinga || rDasar.telinga,
        tubuh: input.bagian?.badan ? rDasar.tubuh : input.rakitan.tubuh || rDasar.tubuh,
        rambut: input.bagian?.rambut ? rDasar.rambut : input.rakitan.rambut || rDasar.rambut,
        pakaian: input.bagian?.baju ? rDasar.pakaian : input.rakitan.pakaian || rDasar.pakaian,
        aksesori: input.bagian?.aksesori || input.rakitan.aksesori || rDasar.aksesori
      }
    : rDasar;

  const warna = {
    kulit: '#FAD7B8',
    telingaDalam: '#F4A261',
    rambut: '#2A2420',
    baju: '#2A9D8F',
    aksen: '#F6C85F',
    garis: '#2A2420',
    ...(input.warna || {})
  };

  return {
    id: input.id || `tkh_${Date.now().toString(36)}`,
    katalogId: input.katalogId || input.id || null,
    nama: String(input.nama || 'Karakter Baru').trim(),
    peran: input.peran || input.deskripsi || 'Karakter Cerita',
    deskripsi: input.deskripsi || input.ciriKhas || input.peran || 'Karakter modular Kanvas Cerita.',
    kategori: input.kategori || 'Hewan',
    kategoriTags: Array.isArray(input.kategoriTags) ? input.kategoriTags : [input.kategori || 'Hewan'],
    buatanku: Boolean(input.buatanku),
    skala: Number(input.skala || 1.8),
    gayaIdle: input.gayaIdle || 'napas-telinga',
    gayaGerak: input.gayaGerak || (input.kategori === 'Robot' ? 'kaku-boneka' : 'realistis'),
    ekspresiDefault: input.ekspresiDefault || 'senang',
    kecepatanGerak: Number(input.kecepatanGerak || 1),
    bagian,
    rakitan,
    warna
  };
}

const DEFINISI_10_PRESET = [
  {
    id: 'preset-kiko',
    katalogId: 'beruang-tosca-utama',
    nama: 'Kiko',
    peran: 'Beruang Tosca',
    deskripsi: 'Beruang tosca ramah dengan kaos hangat dan telinga bulat.',
    kategori: 'Hewan',
    kategoriTags: ['Hewan', 'Anak'],
    skala: 1.8,
    gayaIdle: 'napas-telinga',
    ekspresiDefault: 'senang',
    bagian: {
      kepala: 'kep-beruang',
      telinga: 'beruang',
      rambut: 'tanpa-rambut',
      mata: 'oval',
      mulut: 'gaya-dasar',
      badan: 'bulat',
      baju: 'kaos-polos',
      aksesori: 'tanpa-aksesori'
    },
    warna: {
      kulit: '#FAD7B8',
      telingaDalam: '#F4A261',
      rambut: '#2A2420',
      baju: '#2A9D8F',
      aksen: '#F6C85F',
      garis: '#2A2420'
    }
  },
  {
    id: 'preset-mimi',
    nama: 'Mimi',
    peran: 'Kucing Hoodie Kuning',
    deskripsi: 'Kucing ceria yang suka menggoyangkan ekornya dengan hoodie kuning.',
    kategori: 'Hewan',
    kategoriTags: ['Hewan', 'Anak'],
    skala: 1.75,
    gayaIdle: 'goyang-ekor',
    gayaGerak: 'kartun-lentur',
    ekspresiDefault: 'senang',
    bagian: {
      kepala: 'kep-bulat',
      telinga: 'kucing',
      rambut: 'poni',
      mata: 'bulat',
      mulut: 'gaya-dasar',
      badan: 'bulat',
      baju: 'hoodie',
      aksesori: 'tanpa-aksesori'
    },
    warna: {
      kulit: '#FFF3D6',
      telingaDalam: '#FDA4AF',
      rambut: '#D97706',
      baju: '#F6C85F',
      aksen: '#E4572E',
      garis: '#2A2420'
    }
  },
  {
    id: 'preset-dodo',
    nama: 'Dodo',
    peran: 'Kelinci Pelajar',
    deskripsi: 'Kelinci rajin berseragam sekolah dan ransel siap belajar.',
    kategori: 'Hewan',
    kategoriTags: ['Hewan', 'Anak'],
    skala: 1.75,
    gayaIdle: 'telinga-lucu',
    ekspresiDefault: 'semangat',
    bagian: {
      kepala: 'kep-oval',
      telinga: 'kelinci',
      rambut: 'tanpa-rambut',
      mata: 'bulat',
      mulut: 'gigi-kelinci',
      badan: 'kecil-anak',
      baju: 'seragam-sekolah',
      aksesori: 'tas-ransel'
    },
    warna: {
      kulit: '#F8FAFC',
      telingaDalam: '#FBCFE8',
      rambut: '#2A2420',
      baju: '#E11D48',
      aksen: '#235699',
      garis: '#2A2420'
    }
  },
  {
    id: 'preset-bima',
    nama: 'Bima',
    peran: 'Anak Laki-Laki Aktif',
    deskripsi: 'Anak penuh rasa ingin tahu dengan kaos merah dan tas ransel.',
    kategori: 'Anak',
    kategoriTags: ['Anak'],
    skala: 1.75,
    gayaIdle: 'mantul-ceria',
    ekspresiDefault: 'semangat',
    bagian: {
      kepala: 'kep-bulat',
      telinga: 'tanpa-telinga',
      rambut: 'pendek',
      mata: 'bulat',
      mulut: 'bintik-pipi',
      badan: 'kecil-anak',
      baju: 'kaos-polos',
      aksesori: 'tas-ransel'
    },
    warna: {
      kulit: '#C68B59',
      telingaDalam: '#B5794C',
      rambut: '#2A2420',
      baju: '#E4572E',
      aksen: '#F6C85F',
      garis: '#2A2420'
    }
  },
  {
    id: 'preset-sari',
    nama: 'Sari',
    peran: 'Anak Perempuan Batik',
    deskripsi: 'Anak ceria berkuncir dua dengan baju batik Nusantara.',
    kategori: 'Anak',
    kategoriTags: ['Anak'],
    skala: 1.75,
    gayaIdle: 'lenggok-halus',
    ekspresiDefault: 'senang',
    bagian: {
      kepala: 'kep-bulat',
      telinga: 'tanpa-telinga',
      rambut: 'kuncir',
      mata: 'sipit-senang',
      mulut: 'bintik-pipi',
      badan: 'kecil-anak',
      baju: 'baju-adat',
      aksesori: 'jam-tangan'
    },
    warna: {
      kulit: '#F1C27D',
      telingaDalam: '#D9A87E',
      rambut: '#2A2420',
      baju: '#8C4A27',
      aksen: '#F6C85F',
      garis: '#2A2420'
    }
  },
  {
    id: 'preset-pak-guru',
    nama: 'Pak Guru',
    peran: 'Guru Kelas Teladan',
    deskripsi: 'Guru berkacamata kotak dengan kemeja rapi dan jas mengajar.',
    kategori: 'Profesi',
    kategoriTags: ['Profesi', 'Dewasa'],
    skala: 1.85,
    gayaIdle: 'angguk-tenang',
    ekspresiDefault: 'berpikir',
    bagian: {
      kepala: 'kep-oval',
      telinga: 'tanpa-telinga',
      rambut: 'pendek',
      mata: 'kacamata-kotak',
      mulut: 'kumis',
      badan: 'tinggi-kurus',
      baju: 'jaket',
      aksesori: 'name-tag'
    },
    warna: {
      kulit: '#C68B59',
      telingaDalam: '#9C623E',
      rambut: '#334155',
      baju: '#235699',
      aksen: '#F6C85F',
      garis: '#2A2420'
    }
  },
  {
    id: 'preset-bu-dokter',
    nama: 'Bu Dokter',
    peran: 'Dokter Ramah',
    deskripsi: 'Dokter teliti berjas lab putih lengkap dengan name tag.',
    kategori: 'Profesi',
    kategoriTags: ['Profesi', 'Dewasa'],
    skala: 1.8,
    gayaIdle: 'napas-rapi',
    ekspresiDefault: 'senang',
    bagian: {
      kepala: 'kep-oval',
      telinga: 'tanpa-telinga',
      rambut: 'berjilbab',
      mata: 'oval',
      mulut: 'gaya-dasar',
      badan: 'bulat',
      baju: 'jas-lab',
      aksesori: 'name-tag'
    },
    warna: {
      kulit: '#FAD7B8',
      telingaDalam: '#D9A87E',
      rambut: '#2A2420',
      baju: '#F8FAFC',
      aksen: '#1F7A8C',
      garis: '#2A2420'
    }
  },
  {
    id: 'preset-chef-ucup',
    nama: 'Chef Ucup',
    peran: 'Koki Kreatif',
    deskripsi: 'Koki jenaka bertopi koki tinggi, apron, dan syal merah.',
    kategori: 'Profesi',
    kategoriTags: ['Profesi', 'Dewasa'],
    skala: 1.85,
    gayaIdle: 'semangat-koki',
    ekspresiDefault: 'bangga',
    bagian: {
      kepala: 'kep-bulat',
      telinga: 'tanpa-telinga',
      rambut: 'topi-koki',
      mata: 'sipit-senang',
      mulut: 'kumis',
      badan: 'gempal',
      baju: 'apron',
      aksesori: 'syal'
    },
    warna: {
      kulit: '#D9A87E',
      telingaDalam: '#B5794C',
      rambut: '#2A2420',
      baju: '#FFFFFF',
      aksen: '#E4572E',
      garis: '#2A2420'
    }
  },
  {
    id: 'preset-kakek-bijak',
    nama: 'Kakek Bijak',
    peran: 'Pendongeng Bijaksana',
    deskripsi: 'Kakek penyabar berambut putih, berkumis, dan membawa tongkat.',
    kategori: 'Dewasa',
    kategoriTags: ['Dewasa'],
    skala: 1.8,
    gayaIdle: 'ayun-tenang',
    ekspresiDefault: 'senang',
    bagian: {
      kepala: 'kep-oval',
      telinga: 'tanpa-telinga',
      rambut: 'pendek',
      mata: 'kacamata-baca',
      mulut: 'kumis',
      badan: 'tinggi-kurus',
      baju: 'kemeja',
      aksesori: 'tongkat-kakek'
    },
    warna: {
      kulit: '#F1C27D',
      telingaDalam: '#D9A87E',
      rambut: '#E2E8F0',
      baju: '#6D597A',
      aksen: '#F6C85F',
      garis: '#2A2420'
    }
  },
  {
    id: 'preset-robo-bot',
    nama: 'Robo-Bot',
    peran: 'Asisten Robot Lucu',
    deskripsi: 'Robot berkepala kotak dengan antena dan lampu LED berkedip.',
    kategori: 'Robot',
    kategoriTags: ['Robot'],
    skala: 1.8,
    gayaIdle: 'kedip-led',
    gayaGerak: 'kaku-boneka',
    ekspresiDefault: 'semangat',
    bagian: {
      kepala: 'kep-kotak',
      telinga: 'tanpa-telinga',
      rambut: 'antena-robot',
      mata: 'kacamata-bulat',
      mulut: 'gaya-dasar',
      badan: 'robot',
      baju: 'jaket',
      aksesori: 'headphone'
    },
    warna: {
      kulit: '#CBD5E1',
      telingaDalam: '#94A3B8',
      rambut: '#1F7A8C',
      baju: '#1F7A8C',
      aksen: '#F6C85F',
      garis: '#2A2420'
    }
  }
];

export const PRESET_KARAKTER_BAWAAN = DEFINISI_10_PRESET.map((p) => normalisasiKarakterModular(p));

export function ambilPresetKarakterBawaan(id) {
  return structuredClone(
    PRESET_KARAKTER_BAWAAN.find((p) => p.id === id) || PRESET_KARAKTER_BAWAAN[0]
  );
}

export function bacaPresetKarakterPengguna() {
  const raw = bacaPengaturan(KUNCI_PRESET_KARAKTER_PENGGUNA, []);
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => normalisasiKarakterModular({ ...item, buatanku: true }));
}

export function simpanPresetKarakterPengguna(karakter) {
  const daftar = bacaPresetKarakterPengguna();
  const norm = normalisasiKarakterModular({
    ...karakter,
    id: karakter.id && !DEFINISI_10_PRESET.some((d) => d.id === karakter.id)
      ? karakter.id
      : `usr_kar_${Date.now().toString(36)}`,
    kategori: karakter.kategori || 'Buatanku',
    buatanku: true
  });
  const idx = daftar.findIndex((x) => x.id === norm.id);
  if (idx >= 0) daftar[idx] = norm;
  else daftar.unshift(norm);
  tulisPengaturan(KUNCI_PRESET_KARAKTER_PENGGUNA, daftar.slice(0, 60));
  return norm;
}

export function hapusPresetKarakterPengguna(id) {
  const daftar = bacaPresetKarakterPengguna().filter((x) => x.id !== id);
  tulisPengaturan(KUNCI_PRESET_KARAKTER_PENGGUNA, daftar);
  return daftar;
}

export function ambilSemuaPresetKarakter() {
  return [...PRESET_KARAKTER_BAWAAN.map((p) => structuredClone(p)), ...bacaPresetKarakterPengguna()];
}

export function filterPresetKarakter(daftar, { kueri = '', kategori = 'Semua' } = {}) {
  const q = String(kueri || '').trim().toLowerCase();
  return (daftar || []).filter((p) => {
    const okKat =
      kategori === 'Semua'
        ? true
        : kategori === 'Buatanku'
          ? Boolean(p.buatanku)
          : p.kategori === kategori || (Array.isArray(p.kategoriTags) && p.kategoriTags.includes(kategori));
    if (!okKat) return false;
    if (!q) return true;
    return (
      String(p.nama || '').toLowerCase().includes(q) ||
      String(p.deskripsi || '').toLowerCase().includes(q) ||
      String(p.peran || '').toLowerCase().includes(q) ||
      String(p.kategori || '').toLowerCase().includes(q)
    );
  });
}

export function duplikatKarakterModular(karakter, namaBaru = '') {
  const norm = normalisasiKarakterModular(structuredClone(karakter || PRESET_KARAKTER_BAWAAN[0]));
  return {
    ...norm,
    id: `kar_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
    nama: namaBaru || `${norm.nama} (Salinan)`,
    buatanku: true
  };
}

export function acakKarakterModular(bagianModular, rng = Math.random) {
  const pilih = (arr, fallback) => {
    if (!Array.isArray(arr) || !arr.length) return fallback;
    const item = arr[Math.floor(rng() * arr.length)];
    return typeof item === 'string' ? item : item.id;
  };
  const m = bagianModular || {};
  const sw = m.swatchWarna8 || [
    { hex: '#FAD7B8' },
    { hex: '#C68B59' },
    { hex: '#2A9D8F' },
    { hex: '#F6C85F' },
    { hex: '#E4572E' },
    { hex: '#235699' },
    { hex: '#FFFFFF' },
    { hex: '#2A2420' }
  ];
  const kulitSw = sw.slice(0, 6);
  const bajuSw = sw.slice(2, 7);
  const kepala = pilih(m.kepala, 'kep-bulat');
  const telinga = pilih(m.telinga, 'beruang');
  const rambut = pilih(m.rambut, 'pendek');
  const mata = pilih(m.mata, 'oval');
  const mulut = pilih(m.mulut, 'gaya-dasar');
  const badan = pilih(m.badan, 'bulat');
  const baju = pilih(m.baju, 'kaos-polos');
  const aksesori = pilih(m.aksesori, 'tanpa-aksesori');
  const gayaIdle = pilih(GAYA_IDLE_LIST, 'napas-telinga');

  return normalisasiKarakterModular({
    nama: 'Karakter Acak',
    deskripsi: 'Kombinasi modular acak Kanvas Cerita.',
    kategori: 'Buatanku',
    buatanku: true,
    gayaIdle,
    bagian: { kepala, telinga, rambut, mata, mulut, badan, baju, aksesori },
    warna: {
      kulit: kulitSw[Math.floor(rng() * kulitSw.length)].hex,
      telingaDalam: '#F4A261',
      rambut: '#2A2420',
      baju: bajuSw[Math.floor(rng() * bajuSw.length)].hex,
      aksen: sw[Math.floor(rng() * sw.length)].hex,
      garis: '#2A2420'
    }
  });
}

export function eksporPresetKarakterJson(karakterAtauDaftar) {
  const payload = {
    aplikasi: 'Kanvas Cerita',
    tipe: 'preset-karakter-modular',
    versi: 1,
    daftar: (Array.isArray(karakterAtauDaftar) ? karakterAtauDaftar : [karakterAtauDaftar]).map((k) => {
      const n = normalisasiKarakterModular(k);
      return {
        id: n.id,
        nama: n.nama,
        deskripsi: n.deskripsi,
        kategori: n.kategori,
        bagian: n.bagian,
        warna: n.warna,
        skala: n.skala,
        gayaIdle: n.gayaIdle,
        gayaGerak: n.gayaGerak
      };
    })
  };
  return JSON.stringify(payload, null, 2);
}

export function imporPresetKarakterJson(jsonTeks) {
  const parsed = JSON.parse(String(jsonTeks || ''));
  const rawList = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.daftar)
      ? parsed.daftar
      : parsed && typeof parsed === 'object' && (parsed.bagian || parsed.rakitan)
        ? [parsed]
        : [];
  if (!rawList.length) {
    throw new Error('Format JSON preset karakter tidak valid atau kosong.');
  }
  return rawList.map((item) =>
    normalisasiKarakterModular({
      ...item,
      id: `imp_kar_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      buatanku: true
    })
  );
}
