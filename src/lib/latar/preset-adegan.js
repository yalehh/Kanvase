// Mesin Preset Adegan Multi-Karakter & Evaluasi Dialog Bergantian (Turn-Taking)
import { bacaPengaturan, tulisPengaturan } from '../storage.js';
import {
  ambilPresetKarakterBawaan,
  normalisasiKarakterModular
} from '../tokoh/preset-karakter.js';
import {
  normalisasiKonfigKamarBelajar,
  SLOT_KARAKTER_KAMAR,
  DAFTAR_PROPERTI_KAMAR
} from './kamar-belajar/index.js';
import {
  normalisasiKonfigKafeSantai,
  SLOT_KARAKTER_KAFE
} from './kafe-santai/index.js';
import {
  normalisasiKonfigKotaMalam,
  SLOT_KARAKTER_KOTA,
  DAFTAR_PROPERTI_KOTA
} from './kota-malam/index.js';
import {
  normalisasiKonfigTamanKota,
  SLOT_KARAKTER_TAMAN,
  DAFTAR_PROPERTI_TAMAN
} from './taman-kota/index.js';
import {
  normalisasiKonfigRuangKelas,
  SLOT_KARAKTER_KELAS,
  DAFTAR_PROPERTI_KELAS
} from './ruang-kelas/index.js';
import {
  normalisasiKonfigLuarAngkasa,
  SLOT_KARAKTER_ANGKASA,
  DAFTAR_PROPERTI_ANGKASA
} from './luar-angkasa/index.js';
import {
  ambilSpecPresetBaru,
  normalisasiKonfigPresetBaru,
  ambilPetaSlotPresetBaru
} from './mesin-preset-baru.js';
import { buatSlotGabungan } from './mesin-properti-prosedural.js';

export const KUNCI_PRESET_ADEGAN_PENGGUNA = 'preset-adegan-pengguna';

export function ambilPetaSlotUntukLatar(presetId, cfg = {}) {
  if (presetId === 'kafe-santai') return SLOT_KARAKTER_KAFE;
  if (presetId === 'kota-malam') return buatSlotGabungan(SLOT_KARAKTER_KOTA, DAFTAR_PROPERTI_KOTA, cfg);
  if (presetId === 'taman-kota') return buatSlotGabungan(SLOT_KARAKTER_TAMAN, DAFTAR_PROPERTI_TAMAN, cfg);
  if (presetId === 'kelas' || presetId === 'ruang-kelas') return buatSlotGabungan(SLOT_KARAKTER_KELAS, DAFTAR_PROPERTI_KELAS, cfg);
  if (presetId === 'luar-angkasa') return buatSlotGabungan(SLOT_KARAKTER_ANGKASA, DAFTAR_PROPERTI_ANGKASA, cfg);
  if (ambilSpecPresetBaru(presetId)) return ambilPetaSlotPresetBaru(presetId, cfg);
  return buatSlotGabungan(SLOT_KARAKTER_KAMAR, DAFTAR_PROPERTI_KAMAR, cfg);
}

export function normalisasiLatarMenurutPreset(latar = {}) {
  const preset = latar?.preset || 'kamar-belajar-malam';
  if (preset === 'kamar-belajar-malam') return normalisasiKonfigKamarBelajar(latar);
  if (preset === 'kafe-santai') return normalisasiKonfigKafeSantai(latar);
  if (preset === 'kota-malam') return normalisasiKonfigKotaMalam(latar);
  if (preset === 'taman-kota') return normalisasiKonfigTamanKota(latar);
  if (preset === 'kelas' || preset === 'ruang-kelas') return normalisasiKonfigRuangKelas({ ...latar, preset: 'kelas' });
  if (preset === 'luar-angkasa') return normalisasiKonfigLuarAngkasa(latar);
  if (ambilSpecPresetBaru(preset)) return normalisasiKonfigPresetBaru(preset, latar);
  return structuredClone(latar);
}

/**
 * Evaluasi siapa yang sedang berbicara dan teks dialog aktif pada waktuDalamScene.
 * - Jika tidak ada slot dengan teksDialog, fallback bersih ke scene.narasi (agar Cerita Pelangi tetap identik).
 * - Jika ada slot dengan teksDialog dan modeDialog !== 'serentak', giliran dibagi berurutan (turn-taking).
 */
export function evaluasiDialogAdegan(scene, waktuDalamScene = 0, tokohList = []) {
  const penempatan = Array.isArray(scene?.penempatan) ? scene.penempatan : [];
  const durasi = Math.max(1, Number(scene?.durasi || 5));
  const waktu = Math.max(0, Math.min(durasi, Number(waktuDalamScene || 0)));
  const modeDialog = scene?.modeDialog === 'serentak' ? 'serentak' : 'bergantian';

  const slotDialog = penempatan
    .map((p, idx) => ({
      penempatanIdx: idx,
      p,
      teks: String(p?.teksDialog || '').trim()
    }))
    .filter((item) => Boolean(item.teks));

  if (slotDialog.length === 0) {
    const narasiScene = String(scene?.narasi || '').trim();
    const durNarasi = Number(scene?.audio?.durasiNarasi || durasi * 0.85);
    const aktif = scene?.audio?.sumber !== 'senyap' && waktu < durNarasi && Boolean(narasiScene);
    const tk0 = tokohList.find((t) => t.id === penempatan[0]?.tokohId) || tokohList[0] || null;
    return {
      adaDialogSlot: false,
      mode: 'narasi-scene',
      aktifIdx: aktif && penempatan.length > 0 ? 0 : -1,
      daftarAktif: aktif && penempatan.length > 0
        ? [{ penempatanIdx: 0, tokohId: penempatan[0]?.tokohId || tk0?.id || null, nama: tk0?.nama || 'Tokoh', teks: narasiScene, mulai: 0, selesai: durNarasi }]
        : [],
      teksAktif: narasiScene,
      jendelaList: []
    };
  }

  // Hitung jendela waktu tiap slot dialog
  const semuaPunyaRentangManual = slotDialog.every(
    (s) => Number.isFinite(Number(s.p.dialogMulai)) && Number.isFinite(Number(s.p.dialogSelesai)) && Number(s.p.dialogSelesai) > Number(s.p.dialogMulai)
  );

  let jendelaList = [];
  if (semuaPunyaRentangManual) {
    jendelaList = slotDialog.map((s) => {
      const tk = tokohList.find((t) => t.id === s.p.tokohId) || tokohList[s.penempatanIdx] || null;
      return {
        penempatanIdx: s.penempatanIdx,
        tokohId: s.p.tokohId || tk?.id || null,
        nama: tk?.nama || `Karakter ${s.penempatanIdx + 1}`,
        teks: s.teks,
        mulai: Number(s.p.dialogMulai),
        selesai: Number(s.p.dialogSelesai)
      };
    });
  } else if (modeDialog === 'serentak') {
    const selesaiGlobal = Math.max(0.8, durasi * 0.96);
    jendelaList = slotDialog.map((s) => {
      const tk = tokohList.find((t) => t.id === s.p.tokohId) || tokohList[s.penempatanIdx] || null;
      return {
        penempatanIdx: s.penempatanIdx,
        tokohId: s.p.tokohId || tk?.id || null,
        nama: tk?.nama || `Karakter ${s.penempatanIdx + 1}`,
        teks: s.teks,
        mulai: 0,
        selesai: selesaiGlobal
      };
    });
  } else {
    const bobot = slotDialog.map((s) => Math.max(2, s.teks.split(/\s+/).filter(Boolean).length));
    const totalBobot = bobot.reduce((a, b) => a + b, 0);
    let kursor = 0;
    jendelaList = slotDialog.map((s, i) => {
      const porsi = (bobot[i] / totalBobot) * durasi;
      const mulai = kursor;
      const selesai = i === slotDialog.length - 1 ? durasi : kursor + porsi;
      kursor = selesai;
      const tk = tokohList.find((t) => t.id === s.p.tokohId) || tokohList[s.penempatanIdx] || null;
      return {
        penempatanIdx: s.penempatanIdx,
        tokohId: s.p.tokohId || tk?.id || null,
        nama: tk?.nama || `Karakter ${s.penempatanIdx + 1}`,
        teks: s.teks,
        mulai: Number(mulai.toFixed(3)),
        selesai: Number(selesai.toFixed(3))
      };
    });
  }

  let daftarAktif = [];
  if (modeDialog === 'serentak') {
    daftarAktif = jendelaList.filter((j) => waktu >= j.mulai && waktu <= j.selesai);
  } else {
    const ketemu = jendelaList.find((j, i) => {
      const adalahTerakhir = i === jendelaList.length - 1;
      return adalahTerakhir ? waktu >= j.mulai && waktu <= j.selesai : waktu >= j.mulai && waktu < j.selesai;
    });
    if (ketemu) daftarAktif = [ketemu];
  }

  return {
    adaDialogSlot: true,
    mode: modeDialog,
    aktifIdx: daftarAktif[0]?.penempatanIdx ?? -1,
    daftarAktif,
    teksAktif: daftarAktif.map((d) => `${d.nama}: ${d.teks}`).join(' | '),
    jendelaList
  };
}

export const PRESET_ADEGAN_BAWAAN = [
  {
    id: 'demo-kamar-ngobrol',
    nama: '2 Karakter Ngobrol di Kamar Belajar',
    deskripsi: 'Kiko & Mimi berdiskusi santai dengan dialog bergantian di kamar malam.',
    kategori: 'Dialog 2 Tokoh',
    ikon: '🐻💬',
    durasi: 6,
    modeDialog: 'bergantian',
    latar: { preset: 'kamar-belajar-malam', varianWaktu: 'malam' },
    slotDefs: [
      {
        presetKarakterId: 'preset-kiko',
        slotKarakter: 'kiri',
        skala: 1.8,
        hadap: 'kanan',
        pose: 'bicara',
        aksi: 'melambai',
        ekspresi: 'senang',
        urutanLapis: 1,
        teksDialog: 'Mimi, ayo pakai teknik 25 menit fokus belajar malam ini!'
      },
      {
        presetKarakterId: 'preset-mimi',
        slotKarakter: 'kanan',
        skala: 1.75,
        hadap: 'kiri',
        pose: 'berpikir',
        aksi: 'mengangguk',
        ekspresi: 'semangat',
        urutanLapis: 2,
        teksDialog: 'Setuju Kiko! Habis itu kita istirahat minum susu hangat.'
      }
    ]
  },
  {
    id: 'guru-murid-kelas',
    nama: '3 Karakter Tanya Jawab di Kelas',
    deskripsi: 'Pak Guru, Dodo, & Sari berinteraksi di ruang kelas hangat.',
    kategori: '3 Karakter',
    ikon: '🏫',
    durasi: 7,
    modeDialog: 'bergantian',
    latar: { preset: 'kelas', varianWaktu: 'pagi' },
    slotDefs: [
      {
        presetKarakterId: 'preset-pak-guru',
        slotKarakter: 'kiri',
        skala: 1.85,
        hadap: 'kanan',
        pose: 'tunjuk',
        aksi: 'menunjuk',
        ekspresi: 'semangat',
        urutanLapis: 1,
        teksDialog: 'Siapa yang bisa menjelaskan cara kerja pelangi?'
      },
      {
        presetKarakterId: 'preset-dodo',
        slotKarakter: 'tengah',
        skala: 1.65,
        hadap: 'kiri',
        pose: 'angkat-tangan',
        aksi: 'angkat-tangan',
        ekspresi: 'semangat',
        urutanLapis: 2,
        teksDialog: 'Saya Pak! Cahaya matahari dibiaskan tetes hujan!'
      },
      {
        presetKarakterId: 'preset-sari',
        slotKarakter: 'kanan',
        skala: 1.7,
        hadap: 'kiri',
        pose: 'tepuk-tangan',
        aksi: 'tepuk-tangan',
        ekspresi: 'bangga',
        urutanLapis: 3,
        teksDialog: 'Hebat Dodo! Warnanya jadi tujuh lapis indah.'
      }
    ]
  },
  {
    id: 'dua-teman-kafe',
    nama: 'Ngobrol Ide di Kafe Santai',
    deskripsi: 'Kiko & Bima berbagi ide kreatif di kafe bernuansa hangat.',
    kategori: 'Dialog 2 Tokoh',
    ikon: '☕',
    durasi: 6,
    modeDialog: 'bergantian',
    latar: { preset: 'kafe-santai', varianWaktu: 'sore' },
    slotDefs: [
      {
        presetKarakterId: 'preset-kiko',
        slotKarakter: 'kiri',
        skala: 1.8,
        hadap: 'kanan',
        pose: 'bicara',
        aksi: 'minum',
        ekspresi: 'senang',
        urutanLapis: 1,
        teksDialog: 'Kopi hangatnya bikin ide video pendek langsung mengalir!'
      },
      {
        presetKarakterId: 'preset-bima',
        slotKarakter: 'kanan',
        skala: 1.75,
        hadap: 'kiri',
        pose: 'jempol',
        aksi: 'bicara',
        ekspresi: 'semangat',
        urutanLapis: 2,
        teksDialog: 'Betul! Yuk rekam tiga tips cepat sekarang.'
      }
    ]
  },
  {
    id: 'presentasi-sendiri',
    nama: 'Presentasi Solo di Kamar',
    deskripsi: '1 karakter di tengah panggung siap menyampaikan poin penting.',
    kategori: 'Solo',
    ikon: '🎤',
    durasi: 5,
    modeDialog: 'bergantian',
    latar: { preset: 'kamar-belajar-malam', varianWaktu: 'pagi' },
    slotDefs: [
      {
        presetKarakterId: 'preset-kiko',
        slotKarakter: 'tengah',
        skala: 1.85,
        hadap: 'kanan',
        pose: 'presentasi',
        aksi: 'bicara',
        ekspresi: 'semangat',
        urutanLapis: 1,
        teksDialog: 'Ini dia tiga kebiasaan pagi yang bikin harimu lebih fokus!'
      }
    ]
  },
  {
    id: 'dokter-dan-pasien',
    nama: 'Tips Sehat di Taman Kota',
    deskripsi: 'Bu Dokter menyapa Kakek Bijak di taman pagi yang segar.',
    kategori: 'Dialog 2 Tokoh',
    ikon: '🌳',
    durasi: 6,
    modeDialog: 'bergantian',
    latar: { preset: 'taman-kota', varianWaktu: 'pagi' },
    slotDefs: [
      {
        presetKarakterId: 'preset-bu-dokter',
        slotKarakter: 'kiri',
        skala: 1.8,
        hadap: 'kanan',
        pose: 'bicara',
        aksi: 'bicara',
        ekspresi: 'senang',
        urutanLapis: 1,
        teksDialog: 'Jalan kaki 15 menit tiap pagi bantu jantung tetap kuat, Kek!'
      },
      {
        presetKarakterId: 'preset-kakek-bijak',
        slotKarakter: 'kanan',
        skala: 1.8,
        hadap: 'kiri',
        pose: 'jempol',
        aksi: 'mengangguk',
        ekspresi: 'bangga',
        urutanLapis: 2,
        teksDialog: 'Setuju Bu Dokter, udara taman pagi ini memang paling segar!'
      }
    ]
  }
];

export function bacaPresetAdeganPengguna() {
  const raw = bacaPengaturan(KUNCI_PRESET_ADEGAN_PENGGUNA, []);
  return Array.isArray(raw) ? raw : [];
}

export function simpanPresetAdeganPengguna({ nama, deskripsi = '', scene, tokohList = [] }) {
  const daftar = bacaPresetAdeganPengguna();
  const penempatan = Array.isArray(scene?.penempatan) ? scene.penempatan : [];
  const slotDefs = penempatan.slice(0, 3).map((p, idx) => {
    const tk = tokohList.find((t) => t.id === p.tokohId) || tokohList[idx];
    return {
      tokohSnapshot: tk ? normalisasiKarakterModular(structuredClone(tk)) : null,
      slotKarakter: p.slotKarakter,
      x: p.x,
      y: p.y,
      skala: p.skala,
      hadap: p.hadap,
      hadapManual: p.hadapManual,
      pose: p.pose || 'berdiri',
      aksi: p.aksi || 'idle',
      ekspresi: p.ekspresi || 'senang',
      propertiTangan: p.propertiTangan || 'tidak-ada',
      urutanLapis: Number(p.urutanLapis ?? idx + 1),
      teksDialog: p.teksDialog || ''
    };
  });

  const item = {
    id: `usr_adg_${Date.now().toString(36)}`,
    nama: String(nama || 'Preset Adegan Kustom').trim(),
    deskripsi: String(deskripsi || `${slotDefs.length} karakter`).trim(),
    kategori: 'Buatanku',
    ikon: '✨',
    buatanku: true,
    durasi: Math.max(1, Number(scene?.durasi || 5)),
    modeDialog: scene?.modeDialog || 'bergantian',
    latar: structuredClone(scene?.latar || { preset: 'kamar-belajar-malam' }),
    slotDefs
  };

  daftar.unshift(item);
  tulisPengaturan(KUNCI_PRESET_ADEGAN_PENGGUNA, daftar.slice(0, 40));
  return item;
}

export function hapusPresetAdeganPengguna(id) {
  const next = bacaPresetAdeganPengguna().filter((x) => x.id !== id);
  tulisPengaturan(KUNCI_PRESET_ADEGAN_PENGGUNA, next);
  return next;
}

export function ambilSemuaPresetAdegan() {
  return [...PRESET_ADEGAN_BAWAAN, ...bacaPresetAdeganPengguna()];
}

export function terapkanPresetAdegan(presetIdAtauObj, sceneTarget, proyek) {
  const daftar = ambilSemuaPresetAdegan();
  const preset =
    typeof presetIdAtauObj === 'string'
      ? daftar.find((p) => p.id === presetIdAtauObj) || daftar[0]
      : presetIdAtauObj;
  if (!preset || !sceneTarget) return { scene: sceneTarget, tokohDitambahkan: [] };

  if (!Array.isArray(proyek.tokoh)) proyek.tokoh = [];
  if (!proyek.audio) proyek.audio = { suara: [] };
  if (!Array.isArray(proyek.audio.suara)) proyek.audio.suara = [];

  const latarBaru = normalisasiLatarMenurutPreset(preset.latar);
  const petaSlot = ambilPetaSlotUntukLatar(latarBaru.preset, latarBaru);
  const tokohDitambahkan = [];

  const penempatanBaru = (preset.slotDefs || []).slice(0, 3).map((slot, idx) => {
    let tokohDipakai = null;
    if (slot.presetKarakterId) {
      const targetPreset = ambilPresetKarakterBawaan(slot.presetKarakterId);
      tokohDipakai =
        proyek.tokoh.find((t) => t.katalogId === targetPreset.katalogId || t.id === targetPreset.id || t.nama === targetPreset.nama) ||
        null;
      if (!tokohDipakai) {
        tokohDipakai = {
          ...structuredClone(targetPreset),
          id: `tkh_${targetPreset.id.replace('preset-', '')}_${Date.now().toString(36).slice(-3)}_${idx}`
        };
        proyek.tokoh.push(tokohDipakai);
        proyek.audio.suara.push({
          tokohId: tokohDipakai.id,
          presetId: idx % 2 === 0 ? 'narator-hangat' : 'remaja-ceria',
          rate: 1,
          pitch: idx % 2 === 0 ? 1 : 1.08,
          volume: 1,
          jeda: 140
        });
        tokohDitambahkan.push(tokohDipakai);
      }
    } else if (slot.tokohSnapshot) {
      tokohDipakai =
        proyek.tokoh.find((t) => t.id === slot.tokohSnapshot.id || t.nama === slot.tokohSnapshot.nama) || null;
      if (!tokohDipakai) {
        tokohDipakai = normalisasiKarakterModular({
          ...structuredClone(slot.tokohSnapshot),
          id: `tkh_imp_${Date.now().toString(36).slice(-4)}_${idx}`
        });
        proyek.tokoh.push(tokohDipakai);
        tokohDitambahkan.push(tokohDipakai);
      }
    } else {
      tokohDipakai = proyek.tokoh[idx % Math.max(1, proyek.tokoh.length)] || null;
    }

    const slotCfg = slot.slotKarakter && petaSlot[slot.slotKarakter];
    return {
      tokohId: tokohDipakai?.id || '',
      slotKarakter: slotCfg ? slot.slotKarakter : undefined,
      x: slotCfg ? slotCfg.x : Number(slot.x ?? 50),
      y: slotCfg ? slotCfg.y : Number(slot.y ?? 66.5),
      skala: Number(slot.skala || 1.8),
      hadap: slot.hadap || (slotCfg ? slotCfg.hadap : 'kanan'),
      hadapManual: Boolean(slot.hadapManual || slot.hadap),
      pose: slot.pose || 'berdiri',
      aksi: slot.aksi || 'idle',
      ekspresi: slot.ekspresi || 'senang',
      propertiTangan: slot.propertiTangan || 'tidak-ada',
      urutanLapis: Number(slot.urutanLapis ?? idx + 1),
      teksDialog: slot.teksDialog || '',
      masuk: idx === 0 ? 'pudar' : 'geser',
      keluar: 'pudar',
      timelineAksi: []
    };
  });

  sceneTarget.latar = latarBaru;
  sceneTarget.durasi = Math.max(1, Number(preset.durasi || sceneTarget.durasi || 5));
  sceneTarget.modeDialog = preset.modeDialog || 'bergantian';
  sceneTarget.penempatan = penempatanBaru;
  const ringkasDialog = penempatanBaru
    .map((p) => (p.teksDialog || '').trim())
    .filter(Boolean)
    .join(' ');
  if (ringkasDialog && !(sceneTarget.narasi || '').trim()) {
    sceneTarget.narasi = ringkasDialog;
  }

  return { scene: sceneTarget, tokohDitambahkan };
}

export function buatOpsiProyekDemoNgobrol() {
  const kiko = {
    ...ambilPresetKarakterBawaan('preset-kiko'),
    id: 'tkh_demo_kiko'
  };
  const mimi = {
    ...ambilPresetKarakterBawaan('preset-mimi'),
    id: 'tkh_demo_mimi'
  };
  const latarMalam = normalisasiKonfigKamarBelajar({ preset: 'kamar-belajar-malam', varianWaktu: 'malam' });
  const latarSore = normalisasiKonfigKamarBelajar({ preset: 'kamar-belajar-malam', varianWaktu: 'sore' });

  const scenes = [
    {
      id: 'scn_demo_1',
      urutan: 1,
      judul: 'Sapaan di Kamar Belajar',
      durasi: 5,
      narasi: 'Mimi, yuk belajar fokus dua puluh lima menit! Siap Kiko, aku bawa catatan warna-warni!',
      teksLayar: 'Belajar Bareng Kiko & Mimi',
      efekKamera: 'diam',
      modeDialog: 'bergantian',
      latar: structuredClone(latarMalam),
      penempatan: [
        {
          tokohId: kiko.id,
          slotKarakter: 'kiri',
          x: SLOT_KARAKTER_KAMAR.kiri.x,
          y: SLOT_KARAKTER_KAMAR.kiri.y,
          skala: 1.8,
          hadap: 'kanan',
          hadapManual: true,
          pose: 'bicara',
          aksi: 'melambai',
          ekspresi: 'senang',
          urutanLapis: 1,
          teksDialog: 'Mimi, yuk belajar fokus dua puluh lima menit!',
          timelineAksi: []
        },
        {
          tokohId: mimi.id,
          slotKarakter: 'kanan',
          x: SLOT_KARAKTER_KAMAR.kanan.x,
          y: SLOT_KARAKTER_KAMAR.kanan.y,
          skala: 1.75,
          hadap: 'kiri',
          hadapManual: true,
          pose: 'jempol',
          aksi: 'mengangguk',
          ekspresi: 'semangat',
          urutanLapis: 2,
          teksDialog: 'Siap Kiko! Aku sudah siapkan catatan!',
          timelineAksi: []
        }
      ]
    },
    {
      id: 'scn_demo_2',
      urutan: 2,
      judul: 'Trik Pomodoro 25 Menit',
      durasi: 6,
      narasi: 'Kunci pintarnya: matikan notifikasi HP dulu. Lalu istirahat lima menit setelah timer berbunyi!',
      teksLayar: 'Trik Fokus 25 + 5 Menit',
      efekKamera: 'zoomMasuk',
      modeDialog: 'bergantian',
      latar: structuredClone(latarMalam),
      penempatan: [
        {
          tokohId: kiko.id,
          slotKarakter: 'kiri',
          x: SLOT_KARAKTER_KAMAR.kiri.x,
          y: SLOT_KARAKTER_KAMAR.kiri.y,
          skala: 1.8,
          hadap: 'kanan',
          hadapManual: true,
          pose: 'tunjuk',
          aksi: 'menunjuk',
          ekspresi: 'semangat',
          urutanLapis: 1,
          teksDialog: 'Kuncinya: matikan notifikasi HP dulu.',
          timelineAksi: []
        },
        {
          tokohId: mimi.id,
          slotKarakter: 'kanan',
          x: SLOT_KARAKTER_KAMAR.kanan.x,
          y: SLOT_KARAKTER_KAMAR.kanan.y,
          skala: 1.75,
          hadap: 'kiri',
          hadapManual: true,
          pose: 'bicara',
          aksi: 'tepuk-tangan',
          ekspresi: 'bangga',
          urutanLapis: 2,
          teksDialog: 'Lalu istirahat lima menit saat timer bunyi!',
          timelineAksi: []
        }
      ]
    },
    {
      id: 'scn_demo_3',
      urutan: 3,
      judul: 'Ajakan Coba Malam Ini',
      durasi: 4,
      narasi: 'Yuk coba sekarang dan simpan video ini!',
      teksLayar: 'Simpan & Coba Sekarang!',
      efekKamera: 'diam',
      modeDialog: 'bergantian',
      latar: latarSore,
      penempatan: [
        {
          tokohId: kiko.id,
          slotKarakter: 'kiri',
          x: SLOT_KARAKTER_KAMAR.kiri.x,
          y: SLOT_KARAKTER_KAMAR.kiri.y,
          skala: 1.8,
          hadap: 'kanan',
          hadapManual: true,
          pose: 'melambai',
          aksi: 'lompat',
          ekspresi: 'bangga',
          urutanLapis: 1,
          teksDialog: 'Yuk coba malam ini dan simpan videonya!',
          timelineAksi: []
        },
        {
          tokohId: mimi.id,
          slotKarakter: 'kanan',
          x: SLOT_KARAKTER_KAMAR.kanan.x,
          y: SLOT_KARAKTER_KAMAR.kanan.y,
          skala: 1.75,
          hadap: 'kiri',
          hadapManual: true,
          pose: 'rayakan',
          aksi: 'melambai',
          ekspresi: 'senang',
          urutanLapis: 2,
          teksDialog: 'Tulis target belajarmu di komentar ya!',
          timelineAksi: []
        }
      ]
    }
  ];

  return {
    judul: '2 Karakter Ngobrol di Kamar Belajar',
    pengaturan: { durasi: 15, rasio: '9:16', tujuan: 'Ngajarin', nada: 'hangat' },
    ide: {
      topik: 'Belajar fokus bersama teman di kamar belajar',
      hookTerpilih: 'Mimi, yuk belajar fokus dua puluh lima menit!'
    },
    tokoh: [kiko, mimi],
    scenes,
    audio: {
      suara: [
        { tokohId: kiko.id, presetId: 'narator-hangat', rate: 1, pitch: 1, volume: 1, jeda: 150 },
        { tokohId: mimi.id, presetId: 'remaja-ceria', rate: 1.04, pitch: 1.12, volume: 1, jeda: 150 }
      ]
    }
  };
}
