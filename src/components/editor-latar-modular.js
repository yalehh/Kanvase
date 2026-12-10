// Panel Editor Latar Modular Terpadu untuk Semua Preset (5 Preset Lama + 10 Preset Baru)
// Mendukung varian waktu, 4 warna, >=5 pola, slot tokoh dinamis, >=40 properti (cari/kategori/bulk/duplikat/hapus/urutan/animasi), Undo/Redo, Mode Hemat, & Tata Letak Saya.
import {
  KATEGORI_PROPERTI_LATAR,
  LABEL_LAPISAN_LATAR,
  POLA_PRESET_LAMA,
  SPESIFIKASI_10_PRESET_BARU
} from '../data/katalog-studio-latar.js';
import {
  gabungDaftarProperti,
  hitungJumlahPropertiAktif
} from '../lib/latar/mesin-properti-prosedural.js';
import {
  normalisasiKonfigPresetBaru,
  terapkanVarianWaktuPresetBaru,
  acakDekorasiPresetBaru,
  resetDekorasiPresetBaru
} from '../lib/latar/mesin-preset-baru.js';
import {
  ambilPetaSlotUntukLatar
} from '../lib/latar/preset-adegan.js';
import {
  daftarTataLetakPengguna,
  simpanTataLetakPengguna,
  muatTataLetakPengguna,
  hapusTataLetakPengguna,
  buatRiwayatUndoRedo
} from '../lib/latar/tata-letak-pengguna.js';
import {
  DAFTAR_PROPERTI_KOTA,
  VARIAN_WAKTU_KOTA,
  SLOT_KARAKTER_KOTA,
  normalisasiKonfigKotaMalam,
  terapkanVarianWaktuKota,
  acakDekorasiKota,
  resetDekorasiKota
} from '../lib/latar/kota-malam/index.js';
import {
  DAFTAR_PROPERTI_TAMAN,
  VARIAN_WAKTU_TAMAN,
  SLOT_KARAKTER_TAMAN,
  normalisasiKonfigTamanKota,
  terapkanVarianWaktuTaman,
  acakDekorasiTaman,
  resetDekorasiTaman
} from '../lib/latar/taman-kota/index.js';
import {
  DAFTAR_PROPERTI_KELAS,
  VARIAN_WAKTU_KELAS,
  SLOT_KARAKTER_KELAS,
  normalisasiKonfigRuangKelas,
  terapkanVarianWaktuKelas,
  acakDekorasiKelas,
  resetDekorasiKelas
} from '../lib/latar/ruang-kelas/index.js';
import {
  DAFTAR_PROPERTI_ANGKASA,
  VARIAN_WAKTU_ANGKASA,
  SLOT_KARAKTER_ANGKASA,
  normalisasiKonfigLuarAngkasa,
  terapkanVarianWaktuAngkasa,
  acakDekorasiAngkasa,
  resetDekorasiAngkasa
} from '../lib/latar/luar-angkasa/index.js';

function escHtml(t) {
  return String(t || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function kumpulkanTerkunci(daftarProperti = [], tambahan = []) {
  const set = new Set(tambahan);
  for (const p of daftarProperti) {
    if (p.terkunci) set.add(p.id);
  }
  return Array.from(set);
}

const SPEC_4_LAMA = {
  'kota-malam': {
    id: 'kota-malam',
    nama: 'Kota Malam',
    ikon: '🌃',
    judul: '🌃 Kustomisasi Kota Malam',
    judulPanggung: 'Kota Malam (9:16)',
    judulProyek: 'Jalan Malam di Kota Bersama Kiko',
    tombolProyek: '🌃 Buat Proyek Kota Malam (15s)',
    attrProp: 'data-latar-prop',
    legacyAttrProp: 'data-kota-prop',
    datasetKey: 'latarProp',
    propTerkunci: ['langitKota', 'gedungTinggi', 'mobilLewat', 'tiangLampu', 'trotoar', 'kunangDebu', 'kabelListrik', 'vignette'],
    defaultProp: 'kiosBakso',
    daftarProperti: DAFTAR_PROPERTI_KOTA,
    varianWaktu: VARIAN_WAKTU_KOTA,
    polaPilihan: POLA_PRESET_LAMA['kota-malam'] || [],
    slotMap: SLOT_KARAKTER_KOTA,
    normalisasi: normalisasiKonfigKotaMalam,
    terapkanVarian: terapkanVarianWaktuKota,
    acakDekorasi: acakDekorasiKota,
    resetDekorasi: resetDekorasiKota,
    bidangWarna: [
      { key: 'warnaDinding', label: 'Langit' },
      { key: 'warnaLantai', label: 'Trotoar' },
      { key: 'warnaNeon', label: 'Neon' },
      { key: 'warnaAksen', label: 'Aksen' }
    ],
    bidangTeks: [
      { key: 'papanNeon1', label: 'Teks Papan Neon 1', max: 14 },
      { key: 'papanNeon2', label: 'Teks Papan Neon 2', max: 14 },
      { key: 'namaHalte', label: 'Nama Halte Bus', max: 16 }
    ]
  },
  'taman-kota': {
    id: 'taman-kota',
    nama: 'Taman Kota',
    ikon: '🌳',
    judul: '🌳 Kustomisasi Taman Kota',
    judulPanggung: 'Taman Kota (9:16)',
    judulProyek: 'Petualangan Taman Kota Bersama Kiko',
    tombolProyek: '🌳 Buat Proyek Taman Kota (15s)',
    attrProp: 'data-latar-prop',
    legacyAttrProp: 'data-taman-prop',
    datasetKey: 'latarProp',
    propTerkunci: ['langitTaman', 'bukitGedung', 'pohonBesar', 'lampuTaman', 'jalanSetapak', 'bungaTaman', 'daunJatuh', 'rantingAtas', 'rumputDepan', 'vignette'],
    defaultProp: 'gerobakEsKrim',
    daftarProperti: DAFTAR_PROPERTI_TAMAN,
    varianWaktu: VARIAN_WAKTU_TAMAN,
    polaPilihan: POLA_PRESET_LAMA['taman-kota'] || [],
    slotMap: SLOT_KARAKTER_TAMAN,
    normalisasi: normalisasiKonfigTamanKota,
    terapkanVarian: terapkanVarianWaktuTaman,
    acakDekorasi: acakDekorasiTaman,
    resetDekorasi: resetDekorasiTaman,
    bidangWarna: [
      { key: 'warnaDinding', label: 'Langit' },
      { key: 'warnaLantai', label: 'Jalan' },
      { key: 'warnaDaun', label: 'Daun' },
      { key: 'warnaBunga', label: 'Bunga' }
    ],
    bidangTeks: [
      { key: 'papanJudul', label: 'Teks Papan Taman', max: 16 },
      { key: 'papanSub', label: 'Subteks Papan Taman', max: 20 }
    ]
  },
  kelas: {
    id: 'kelas',
    nama: 'Ruang Kelas',
    ikon: '🏫',
    judul: '🏫 Kustomisasi Ruang Kelas',
    judulPanggung: 'Ruang Kelas (9:16)',
    judulProyek: 'Belajar Seru di Kelas Bersama Kiko',
    tombolProyek: '🏫 Buat Proyek Ruang Kelas (15s)',
    attrProp: 'data-latar-prop',
    legacyAttrProp: 'data-kelas-prop',
    datasetKey: 'latarProp',
    propTerkunci: ['dindingKelas', 'lantaiKeramik', 'pesawatKertasTerbang', 'tiraiDepan', 'vignette'],
    defaultProp: 'papanTulis',
    daftarProperti: DAFTAR_PROPERTI_KELAS,
    varianWaktu: VARIAN_WAKTU_KELAS,
    polaPilihan: POLA_PRESET_LAMA.kelas || [],
    slotMap: SLOT_KARAKTER_KELAS,
    normalisasi: normalisasiKonfigRuangKelas,
    terapkanVarian: terapkanVarianWaktuKelas,
    acakDekorasi: acakDekorasiKelas,
    resetDekorasi: resetDekorasiKelas,
    bidangWarna: [
      { key: 'warnaDinding', label: 'Dinding' },
      { key: 'warnaPapan', label: 'Papan Tulis' },
      { key: 'warnaLantai', label: 'Lantai' },
      { key: 'warnaAksen', label: 'Aksen' }
    ],
    bidangTeks: [
      { key: 'judulPapan', label: 'Judul Papan Tulis', max: 18 },
      { key: 'barisPapan', label: 'Isi Papan Tulis (maks 3 baris)', tipe: 'textarea' }
    ]
  },
  'luar-angkasa': {
    id: 'luar-angkasa',
    nama: 'Luar Angkasa',
    ikon: '🚀',
    judul: '🚀 Kustomisasi Luar Angkasa',
    judulPanggung: 'Luar Angkasa (9:16)',
    judulProyek: 'Misi Luar Angkasa Bersama Kiko',
    tombolProyek: '🚀 Buat Proyek Luar Angkasa (15s)',
    attrProp: 'data-latar-prop',
    legacyAttrProp: 'data-angkasa-prop',
    datasetKey: 'latarProp',
    propTerkunci: ['langitAngkasa', 'kometMelintas', 'asteroidMelayang', 'permukaanBulan', 'jejakKaki', 'bintangJatuh', 'kawahDepan', 'vignette'],
    defaultProp: 'roketKartun',
    daftarProperti: DAFTAR_PROPERTI_ANGKASA,
    varianWaktu: VARIAN_WAKTU_ANGKASA,
    polaPilihan: POLA_PRESET_LAMA['luar-angkasa'] || [],
    slotMap: SLOT_KARAKTER_ANGKASA,
    normalisasi: normalisasiKonfigLuarAngkasa,
    terapkanVarian: terapkanVarianWaktuAngkasa,
    acakDekorasi: acakDekorasiAngkasa,
    resetDekorasi: resetDekorasiAngkasa,
    adaHelmAstronot: true,
    bidangWarna: [
      { key: 'warnaDinding', label: 'Langit' },
      { key: 'warnaLantai', label: 'Bulan' },
      { key: 'warnaPlanet', label: 'Planet' },
      { key: 'warnaAksen', label: 'Kristal' }
    ],
    bidangTeks: [
      { key: 'panelJudul', label: 'Judul Panel Kontrol', max: 14 },
      { key: 'panelStatus', label: 'Status Panel Kontrol', max: 14 },
      { key: 'benderaTeks', label: 'Teks Bendera Bulan', max: 6 }
    ]
  }
};

const SPEC_10_BARU = Object.fromEntries(
  SPESIFIKASI_10_PRESET_BARU.map((s) => {
    const namaPendek = s.nama.split(' ').slice(0, 3).join(' ');
    const propPertama =
      s.properti.find((p) => !p.terkunci && p.lapisan !== 'FAR') ||
      s.properti[0];
    return [
      s.id,
      {
        id: s.id,
        nama: s.nama,
        ikon: s.ikon || '🎨',
        judul: `${s.ikon || '🎨'} Kustomisasi ${s.nama}`,
        judulPanggung: `${s.nama} (9:16)`,
        judulProyek: s.judulProyek || `${s.nama} Bersama Kiko`,
        tombolProyek: `${s.ikon || '🎬'} Buat Proyek ${namaPendek} (15s)`,
        attrProp: 'data-latar-prop',
        datasetKey: 'latarProp',
        propTerkunci: kumpulkanTerkunci(s.properti),
        defaultProp: propPertama?.id || 'properti1',
        daftarProperti: s.properti,
        varianWaktu: s.varianWaktu,
        polaPilihan: s.polaPilihan || [],
        slotMap: s.slotTokoh,
        normalisasi: (cfg) => normalisasiKonfigPresetBaru(s.id, cfg),
        terapkanVarian: (cfg, v) => terapkanVarianWaktuPresetBaru(s.id, cfg, v),
        acakDekorasi: (cfg, rng) => acakDekorasiPresetBaru(s.id, cfg, rng),
        resetDekorasi: (v) => resetDekorasiPresetBaru(s.id, v),
        bidangWarna: s.bidangWarna,
        bidangTeks: s.bidangTeks
      }
    ];
  })
);

export const SPESIFIKASI_LATAR_BARU = {
  ...SPEC_4_LAMA,
  ...SPEC_10_BARU
};

export function ambilSpecLatarBaru(presetId) {
  if (presetId === 'ruang-kelas') return SPESIFIKASI_LATAR_BARU.kelas;
  return SPESIFIKASI_LATAR_BARU[presetId] || null;
}

export function buatEditorLatarTerpadu(spec, {
  getLatar,
  setLatar,
  getSlotKarakter,
  setSlotKarakter,
  propertiTerpilihId,
  onSelectProperti,
  onPerubahan
}) {
  const wadah = document.createElement('div');
  wadah.style.display = 'flex';
  wadah.style.flexDirection = 'column';
  wadah.style.gap = '0.75rem';

  let propAktif = propertiTerpilihId || spec.defaultProp;
  let tab = 'suasana'; // 'suasana' | 'properti' | 'teks'
  let kataCariProp = '';
  let filterKategori = 'Semua';
  let pesanTataLetak = '';
  const riwayat = buatRiwayatUndoRedo(25);
  riwayat.inisialisasi(spec.normalisasi(getLatar()));

  const catatDanSimpan = (nextRaw, opsiUbah = {}) => {
    const next = spec.normalisasi(nextRaw);
    setLatar(next);
    if (!opsiUbah.tanpaRiwayat) riwayat.catat(next);
    onPerubahan?.(opsiUbah);
    return next;
  };

  const render = () => {
    const cfg = spec.normalisasi(getLatar());
    const semuaProp = gabungDaftarProperti(spec.daftarProperti, cfg);
    const metaAktif = semuaProp.find((p) => p.id === propAktif) || semuaProp[0];
    if (metaAktif) propAktif = metaAktif.id;
    const pState = cfg.properti[metaAktif.id] || {
      tampil: true,
      dx: 0,
      dy: 0,
      skala: 1,
      rotasi: 0,
      flipH: false,
      warnaUtama: metaAktif.warnaUtama || '',
      warnaAksen: metaAktif.warnaAksen || '',
      animasiAktif: true,
      lapisan: metaAktif.lapisan || 'MID',
      urutan: 0
    };
    const slotAktif = getSlotKarakter ? getSlotKarakter() : cfg.slotKarakter;
    const jumlahAktif = hitungJumlahPropertiAktif(spec.daftarProperti, cfg);
    const slotMapDinamis = ambilPetaSlotUntukLatar(spec.id, cfg);

    wadah.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
        <strong style="font-size:0.94rem;">${escHtml(spec.judul)}</strong>
        <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-kecil" id="lm-undo" ${riwayat.bisaUndo() ? '' : 'disabled'} title="Urungkan perubahan" style="min-height:36px;">↩ Undo</button>
          <button type="button" class="btn btn-kecil" id="lm-redo" ${riwayat.bisaRedo() ? '' : 'disabled'} title="Ulangi perubahan" style="min-height:36px;">↪ Redo</button>
          <button type="button" class="btn btn-kecil btn-sorot" id="lm-acak" style="min-height:36px;">🎲 Acak Dekorasi</button>
          <button type="button" class="btn btn-kecil" id="lm-reset" style="min-height:36px;">↺ Reset</button>
        </div>
      </div>

      <div>
        <div class="label-bidang" style="margin-bottom:0.3rem;">Varian Waktu (Transisi 1s)</div>
        <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
          ${Object.values(spec.varianWaktu)
            .map(
              (v) =>
                `<button type="button" class="btn btn-kecil ${cfg.varianWaktu === v.id ? 'btn-utama' : ''}" data-lm-varian="${v.id}" style="min-height:36px;">${v.ikon} ${v.nama}</button>`
            )
            .join('')}
        </div>
      </div>

      <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
        <button type="button" class="btn btn-kecil ${tab === 'suasana' ? 'btn-sekunder' : ''}" data-lm-tab="suasana" style="min-height:38px;">🎨 Warna & Posisi</button>
        <button type="button" class="btn btn-kecil ${tab === 'properti' ? 'btn-sekunder' : ''}" data-lm-tab="properti" style="min-height:38px;">🧩 Properti (${jumlahAktif})</button>
        <button type="button" class="btn btn-kecil ${tab === 'teks' ? 'btn-sekunder' : ''}" data-lm-tab="teks" style="min-height:38px;">✏️ Teks Ruangan</button>
      </div>

      <div id="lm-isi-tab"></div>
    `;

    wadah.querySelector('#lm-undo').addEventListener('click', () => {
      const prev = riwayat.undo(spec.normalisasi(getLatar()));
      if (!prev) return;
      const norm = spec.normalisasi(prev);
      setLatar(norm);
      onPerubahan?.();
      render();
    });

    wadah.querySelector('#lm-redo').addEventListener('click', () => {
      const next = riwayat.redo(spec.normalisasi(getLatar()));
      if (!next) return;
      const norm = spec.normalisasi(next);
      setLatar(norm);
      onPerubahan?.();
      render();
    });

    wadah.querySelector('#lm-acak').addEventListener('click', () => {
      catatDanSimpan(spec.acakDekorasi(getLatar()));
      render();
    });

    wadah.querySelector('#lm-reset').addEventListener('click', () => {
      catatDanSimpan(spec.resetDekorasi(cfg.varianWaktu));
      render();
    });

    wadah.querySelectorAll('[data-lm-varian]').forEach((b) => {
      b.addEventListener('click', () => {
        catatDanSimpan(spec.terapkanVarian(getLatar(), b.dataset.lmVarian), { transisiHalus: true });
        render();
      });
    });

    wadah.querySelectorAll('[data-lm-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        tab = b.dataset.lmTab;
        render();
      });
    });

    const isi = wadah.querySelector('#lm-isi-tab');

    if (tab === 'suasana') {
      const polaList = spec.polaPilihan || [];
      isi.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:0.65rem;">
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(132px, 1fr)); gap:0.5rem;">
            ${spec.bidangWarna
              .map(
                (bw) => `
              <label style="font-size:0.78rem; font-weight:700; display:flex; justify-content:space-between; align-items:center; padding:0.4rem 0.55rem; border:2px solid var(--warna-garis); border-radius:8px; min-height:40px;">
                <span>${escHtml(bw.label)}</span><input type="color" data-lm-warna="${bw.key}" value="${cfg[bw.key] || '#F6C85F'}" />
              </label>
            `
              )
              .join('')}
          </div>

          <div class="bidang">
            <label class="label-bidang" for="lm-pola">Pola Wallpaper / Permukaan (${polaList.length} pilihan)</label>
            <select id="lm-pola" class="select">
              ${polaList
                .map((p) => `<option value="${p.id}" ${cfg.polaWallpaper === p.id ? 'selected' : ''}>${escHtml(p.nama)}</option>`)
                .join('')}
            </select>
          </div>

          <div class="bidang">
            <label class="label-bidang" for="lm-slot-tk">Slot Posisi Tokoh (${Object.keys(slotMapDinamis).length} titik)</label>
            <select id="lm-slot-tk" class="select">
              ${Object.values(slotMapDinamis)
                .map((s) => `<option value="${s.id}" ${slotAktif === s.id ? 'selected' : ''}>${escHtml(s.nama)}</option>`)
                .join('')}
            </select>
          </div>

          <div style="display:flex; gap:0.75rem; flex-wrap:wrap; font-size:0.79rem; font-weight:700;">
            ${
              spec.adaHelmAstronot
                ? `<label style="display:inline-flex; gap:0.35rem; align-items:center; padding:0.25rem 0.55rem; border:2px solid var(--warna-garis); border-radius:8px; background:var(--warna-permukaan-2);">
                    <input type="checkbox" id="lm-helm" ${cfg.helmAstronot !== false ? 'checked' : ''} /> 🧑‍🚀 Helm Astronot Kiko
                  </label>`
                : ''
            }
            <label style="display:inline-flex; gap:0.35rem; align-items:center; min-height:36px;">
              <input type="checkbox" id="lm-parallax" ${cfg.parallaxAktif ? 'checked' : ''} /> Parallax Lapisan
            </label>
            <label style="display:inline-flex; gap:0.35rem; align-items:center; min-height:36px;">
              <input type="checkbox" id="lm-zona-aman" ${cfg.tampilkanZonaAman ? 'checked' : ''} /> Panduan Zona Aman
            </label>
            <label style="display:inline-flex; gap:0.35rem; align-items:center; min-height:36px;">
              <input type="checkbox" id="lm-mode-hemat" ${cfg.modeHemat ? 'checked' : ''} /> Mode Hemat
            </label>
            <label style="display:inline-flex; gap:0.35rem; align-items:center; min-height:36px;">
              <input type="checkbox" id="lm-garis-lantai" ${cfg.tampilkanGarisLantai ? 'checked' : ''} /> Garis Lantai & Slot
            </label>
          </div>
        </div>
      `;

      const updateLive = (fn, opsiUbah = { tanpaRiwayat: true }) => {
        const next = spec.normalisasi(getLatar());
        fn(next);
        catatDanSimpan(next, opsiUbah);
      };
      isi.querySelectorAll('[data-lm-warna]').forEach((inp) => {
        inp.addEventListener('input', (e) => updateLive((n) => { n[inp.dataset.lmWarna] = e.target.value; }, { tanpaRiwayat: true }));
        inp.addEventListener('change', (e) => updateLive((n) => { n[inp.dataset.lmWarna] = e.target.value; }, { tanpaRiwayat: false }));
      });
      isi.querySelector('#lm-pola')?.addEventListener('change', (e) => updateLive((n) => { n.polaWallpaper = e.target.value; }, { tanpaRiwayat: false }));
      isi.querySelector('#lm-slot-tk').addEventListener('change', (e) => {
        updateLive((n) => { n.slotKarakter = e.target.value; }, { tanpaRiwayat: false });
        setSlotKarakter?.(e.target.value);
      });
      isi.querySelector('#lm-helm')?.addEventListener('change', (e) => updateLive((n) => { n.helmAstronot = e.target.checked; }, { tanpaRiwayat: false }));
      isi.querySelector('#lm-parallax').addEventListener('change', (e) => updateLive((n) => { n.parallaxAktif = e.target.checked; }, { tanpaRiwayat: false }));
      isi.querySelector('#lm-zona-aman').addEventListener('change', (e) => updateLive((n) => { n.tampilkanZonaAman = e.target.checked; }, { tanpaRiwayat: false }));
      isi.querySelector('#lm-mode-hemat').addEventListener('change', (e) => updateLive((n) => { n.modeHemat = e.target.checked; }, { tanpaRiwayat: false }));
      isi.querySelector('#lm-garis-lantai').addEventListener('change', (e) => updateLive((n) => { n.tampilkanGarisLantai = e.target.checked; }, { tanpaRiwayat: false }));
    } else if (tab === 'properti') {
      const daftarSaved = daftarTataLetakPengguna(spec.id);
      const saringProp = (cfgAktif) => {
        const q = kataCariProp.trim().toLowerCase();
        return gabungDaftarProperti(spec.daftarProperti, cfgAktif).filter((p) => {
          if (filterKategori !== 'Semua' && p.kategori !== filterKategori) return false;
          if (q && !p.nama.toLowerCase().includes(q) && !String(p.kategori || '').toLowerCase().includes(q)) return false;
          return true;
        });
      };

      const pStateLapis = (ps, meta) => ps?.lapisan || meta.lapisan || 'MID';

      const renderListPropHtml = (cfgAktif) => {
        const list = saringProp(cfgAktif);
        if (list.length === 0) {
          return `<div class="teks-sekunder" style="font-size:0.78rem; padding:0.5rem;">Tidak ada properti yang cocok dengan pencarian "${escHtml(kataCariProp)}".</div>`;
        }
        return list
          .map((p) => {
            const ps = cfgAktif.properti[p.id];
            const aktif = ps?.tampil !== false;
            const dipilih = p.id === propAktif;
            const lblLapis = LABEL_LAPISAN_LATAR[pStateLapis(ps, p)] || 'Tengah';
            return `
              <div style="display:flex; align-items:center; gap:0.35rem; padding:0.25rem 0.35rem; border-radius:8px; border:1.5px solid ${dipilih ? 'var(--warna-aksen)' : 'var(--warna-garis)'}; background:${dipilih ? 'var(--warna-sorot)' : 'var(--warna-permukaan)'};">
                <input type="checkbox" data-lm-toggle="${p.id}" ${aktif ? 'checked' : ''} aria-label="Aktifkan ${escHtml(p.nama)}" style="width:18px; height:18px; flex-shrink:0;" />
                <button type="button" class="btn-polos" data-lm-pilih="${p.id}" style="flex:1; text-align:left; font-size:0.76rem; font-weight:${dipilih ? '800' : '600'}; min-height:32px; color:var(--warna-teks);">
                  [${lblLapis}] ${escHtml(p.nama)}${p.isKustom ? ' (Salinan)' : ''}
                </button>
              </div>
            `;
          })
          .join('');
      };

      isi.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:0.6rem;">
          ${
            jumlahAktif > 60 && !cfg.modeHemat
              ? `<div id="lm-peringatan-banyak" role="status" style="padding:0.5rem 0.65rem; border-radius:8px; border:2px solid #D97706; background:#FEF3C7; color:#78350F; font-size:0.78rem; display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
                   <span>⚠️ <strong>${jumlahAktif} properti aktif.</strong> Aktifkan Mode Hemat agar tetap ringan di HP.</span>
                   <button type="button" class="btn btn-kecil btn-utama" id="lm-aktifkan-hemat" style="min-height:34px;">Aktifkan Mode Hemat</button>
                 </div>`
              : ''
          }

          <div style="display:grid; grid-template-columns:1fr auto; gap:0.45rem;">
            <input id="lm-cari-prop" class="input" type="search" value="${escHtml(kataCariProp)}" placeholder="Cari properti..." style="min-height:40px; font-size:0.82rem;" />
            <select id="lm-filter-kategori" class="select" style="min-height:40px; font-size:0.78rem; max-width:155px;">
              ${KATEGORI_PROPERTI_LATAR.map((k) => `<option value="${k}" ${filterKategori === k ? 'selected' : ''}>${k}</option>`).join('')}
            </select>
          </div>

          <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-kecil" id="lm-prop-semua" style="min-height:36px;">✓ Aktifkan Semua</button>
            <button type="button" class="btn btn-kecil" id="lm-prop-mati" style="min-height:36px;">✕ Matikan Semua</button>
            <button type="button" class="btn btn-kecil btn-sorot" id="lm-prop-hanya" style="min-height:36px;">🎯 Hanya yang Dipilih</button>
          </div>

          <div id="lm-daftar-prop-wrap" style="display:flex; flex-direction:column; gap:0.3rem; max-height:175px; overflow-y:auto; padding:0.2rem; border:1.5px solid var(--warna-garis-halus); border-radius:8px;">
            ${renderListPropHtml(cfg)}
          </div>

          <div style="padding:0.65rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2); display:flex; flex-direction:column; gap:0.5rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.35rem;">
              <label style="font-size:0.82rem; font-weight:800; display:inline-flex; gap:0.35rem; align-items:center;">
                <input type="checkbox" id="lm-prop-tampil" ${pState.tampil !== false ? 'checked' : ''} /> ${escHtml(metaAktif.nama)}
              </label>
              <div style="display:flex; gap:0.3rem; flex-wrap:wrap;">
                <button type="button" class="btn btn-kecil ${pState.flipH ? 'btn-sorot' : ''}" id="lm-prop-flip" style="min-height:34px;">↔ Balik</button>
                <button type="button" class="btn btn-kecil ${pState.animasiAktif !== false ? 'btn-sekunder' : ''}" id="lm-prop-animasi" style="min-height:34px;">✨ Animasi</button>
                <button type="button" class="btn btn-kecil" id="lm-prop-duplikat" style="min-height:34px;">📄 Duplikat</button>
                ${
                  metaAktif.isKustom
                    ? `<button type="button" class="btn btn-kecil btn-bahaya" id="lm-prop-hapus" style="min-height:34px;">🗑️ Hapus</button>`
                    : ''
                }
              </div>
            </div>

            <div style="display:grid; grid-template-columns:1fr auto auto; gap:0.35rem; align-items:end;">
              <div class="bidang" style="margin:0;">
                <label class="label-bidang" for="lm-prop-lapisan" style="font-size:0.72rem;">Lapisan</label>
                <select id="lm-prop-lapisan" class="select" style="min-height:36px; font-size:0.78rem;">
                  <option value="FAR" ${pState.lapisan === 'FAR' ? 'selected' : ''}>Belakang</option>
                  <option value="MID" ${pState.lapisan === 'MID' ? 'selected' : ''}>Tengah</option>
                  <option value="NEAR" ${pState.lapisan === 'NEAR' ? 'selected' : ''}>Depan (Lantai)</option>
                  <option value="FOREGROUND" ${pState.lapisan === 'FOREGROUND' ? 'selected' : ''}>Depan (Latar Depan)</option>
                </select>
              </div>
              <button type="button" class="btn btn-kecil" id="lm-prop-naik" title="Naikkan urutan depan" style="min-height:36px;">⬆ Naik</button>
              <button type="button" class="btn btn-kecil" id="lm-prop-turun" title="Turunkan urutan belakang" style="min-height:36px;">⬇ Turun</button>
            </div>

            <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:0.45rem;">
              <label style="font-size:0.74rem; font-weight:700; display:flex; justify-content:space-between; align-items:center; padding:0.25rem 0.45rem; border:1.5px solid var(--warna-garis); border-radius:6px; background:var(--warna-permukaan);">
                <span>Warna Utama</span>
                <input type="color" id="lm-prop-warna-utama" value="${pState.warnaUtama || metaAktif.warnaUtama || cfg.warnaSekunder || cfg.warnaKarpet || '#F4E8D2'}" />
              </label>
              <label style="font-size:0.74rem; font-weight:700; display:flex; justify-content:space-between; align-items:center; padding:0.25rem 0.45rem; border:1.5px solid var(--warna-garis); border-radius:6px; background:var(--warna-permukaan);">
                <span>Warna Aksen</span>
                <input type="color" id="lm-prop-warna-aksen" value="${pState.warnaAksen || metaAktif.warnaAksen || cfg.warnaAksen || '#F6C85F'}" />
              </label>
            </div>

            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(125px, 1fr)); gap:0.45rem;">
              <label style="font-size:0.74rem; font-weight:700;">Geser X (${pState.dx}px)
                <input type="range" id="lm-prop-dx" min="-120" max="120" step="2" value="${pState.dx}" />
              </label>
              <label style="font-size:0.74rem; font-weight:700;">Geser Y (${pState.dy}px)
                <input type="range" id="lm-prop-dy" min="-120" max="120" step="2" value="${pState.dy}" />
              </label>
              <label style="font-size:0.74rem; font-weight:700;">Skala (${Number(pState.skala || 1).toFixed(2)}x)
                <input type="range" id="lm-prop-skala" min="0.4" max="2.0" step="0.05" value="${pState.skala || 1}" />
              </label>
              <label style="font-size:0.74rem; font-weight:700;">Rotasi (${pState.rotasi}°)
                <input type="range" id="lm-prop-rotasi" min="-45" max="45" step="1" value="${pState.rotasi || 0}" />
              </label>
            </div>
          </div>

          <div style="padding:0.65rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan); display:flex; flex-direction:column; gap:0.45rem;">
            <strong style="font-size:0.82rem;">💾 Tata Letak Saya (${daftarSaved.length})</strong>
            <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
              <input id="lm-nama-tata-letak" class="input" type="text" placeholder="Nama tata letak (mis. Sudut Favorit)..." style="flex:1; min-width:130px; min-height:38px; font-size:0.78rem;" />
              <button type="button" class="btn btn-kecil btn-utama" id="lm-simpan-tata-letak" style="min-height:38px;">Simpan</button>
            </div>
            ${
              daftarSaved.length
                ? `<div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                     <select id="lm-daftar-tata-letak" class="select" style="flex:1; min-width:130px; min-height:38px; font-size:0.78rem;">
                       ${daftarSaved.map((d) => `<option value="${escHtml(d.id)}">${escHtml(d.nama)}</option>`).join('')}
                     </select>
                     <button type="button" class="btn btn-kecil btn-sekunder" id="lm-muat-tata-letak" style="min-height:38px;">Muat</button>
                     <button type="button" class="btn btn-kecil btn-bahaya" id="lm-hapus-tata-letak" style="min-height:38px;">Hapus</button>
                   </div>`
                : `<span class="teks-sekunder" style="font-size:0.74rem;">Belum ada tata letak tersimpan untuk preset ini.</span>`
            }
            ${pesanTataLetak ? `<span style="font-size:0.74rem; font-weight:700; color:var(--warna-aksen-2);">${escHtml(pesanTataLetak)}</span>` : ''}
          </div>
        </div>
      `;

      const ubahProp = (fn, opsiUbah = { tanpaRiwayat: false }) => {
        const next = spec.normalisasi(getLatar());
        if (!next.properti[propAktif]) {
          next.properti[propAktif] = { tampil: true, dx: 0, dy: 0, skala: 1, rotasi: 0, flipH: false, animasiAktif: true };
        }
        fn(next.properti[propAktif], next);
        catatDanSimpan(next, opsiUbah);
      };

      const ikatEventDaftarProp = () => {
        const listWrap = isi.querySelector('#lm-daftar-prop-wrap');
        if (!listWrap) return;
        listWrap.querySelectorAll('[data-lm-toggle]').forEach((chk) => {
          chk.addEventListener('change', (e) => {
            const id = chk.dataset.lmToggle;
            const next = spec.normalisasi(getLatar());
            if (!next.properti[id]) next.properti[id] = { tampil: true, dx: 0, dy: 0, skala: 1, rotasi: 0, flipH: false, animasiAktif: true };
            next.properti[id].tampil = e.target.checked;
            propAktif = id;
            catatDanSimpan(next);
            render();
          });
        });
        listWrap.querySelectorAll('[data-lm-pilih]').forEach((btn) => {
          btn.addEventListener('click', () => {
            propAktif = btn.dataset.lmPilih;
            onSelectProperti?.(propAktif);
            render();
          });
        });
      };
      ikatEventDaftarProp();

      isi.querySelector('#lm-aktifkan-hemat')?.addEventListener('click', () => {
        const next = spec.normalisasi(getLatar());
        next.modeHemat = true;
        catatDanSimpan(next);
        render();
      });

      isi.querySelector('#lm-cari-prop').addEventListener('input', (e) => {
        kataCariProp = e.target.value;
        const wrap = isi.querySelector('#lm-daftar-prop-wrap');
        if (wrap) {
          wrap.innerHTML = renderListPropHtml(spec.normalisasi(getLatar()));
          ikatEventDaftarProp();
        }
      });

      isi.querySelector('#lm-filter-kategori').addEventListener('change', (e) => {
        filterKategori = e.target.value;
        render();
      });

      isi.querySelector('#lm-prop-semua').addEventListener('click', () => {
        const next = spec.normalisasi(getLatar());
        for (const p of gabungDaftarProperti(spec.daftarProperti, next)) {
          if (!next.properti[p.id]) next.properti[p.id] = { tampil: true, dx: 0, dy: 0, skala: 1, rotasi: 0, flipH: false, animasiAktif: true };
          next.properti[p.id].tampil = true;
        }
        catatDanSimpan(next);
        render();
      });

      isi.querySelector('#lm-prop-mati').addEventListener('click', () => {
        const next = spec.normalisasi(getLatar());
        for (const p of gabungDaftarProperti(spec.daftarProperti, next)) {
          const kunci = p.terkunci || spec.propTerkunci.includes(p.id);
          if (!kunci && next.properti[p.id]) next.properti[p.id].tampil = false;
        }
        catatDanSimpan(next);
        render();
      });

      isi.querySelector('#lm-prop-hanya').addEventListener('click', () => {
        const next = spec.normalisasi(getLatar());
        for (const p of gabungDaftarProperti(spec.daftarProperti, next)) {
          const kunci = p.terkunci || spec.propTerkunci.includes(p.id);
          if (!kunci && next.properti[p.id]) {
            next.properti[p.id].tampil = p.id === propAktif;
          }
        }
        catatDanSimpan(next);
        render();
      });

      isi.querySelector('#lm-prop-tampil').addEventListener('change', (e) => {
        ubahProp((ps) => { ps.tampil = e.target.checked; });
        render();
      });
      isi.querySelector('#lm-prop-flip').addEventListener('click', () => {
        ubahProp((ps) => { ps.flipH = !ps.flipH; });
        render();
      });
      isi.querySelector('#lm-prop-animasi').addEventListener('click', () => {
        ubahProp((ps) => { ps.animasiAktif = ps.animasiAktif === false; });
        render();
      });
      isi.querySelector('#lm-prop-duplikat').addEventListener('click', () => {
        const next = spec.normalisasi(getLatar());
        const baruId = `kustom_${metaAktif.id}_${Date.now().toString(36).slice(-4)}`;
        const asalState = next.properti[metaAktif.id] || {};
        const kustomObj = {
          ...structuredClone(metaAktif),
          id: baruId,
          indukId: metaAktif.indukId || metaAktif.id,
          nama: `${metaAktif.nama}`,
          isKustom: true,
          terkunci: false,
          dapatDigeser: true
        };
        next.propertiKustom = [...(next.propertiKustom || []), kustomObj];
        next.properti[baruId] = {
          ...structuredClone(asalState),
          tampil: true,
          dx: Number(asalState.dx || 0) + 18,
          dy: Number(asalState.dy || 0) + 10,
          urutan: Number(asalState.urutan || 0) + 1
        };
        propAktif = baruId;
        catatDanSimpan(next);
        render();
      });

      isi.querySelector('#lm-prop-hapus')?.addEventListener('click', () => {
        const next = spec.normalisasi(getLatar());
        next.propertiKustom = (next.propertiKustom || []).filter((k) => k.id !== propAktif);
        delete next.properti[propAktif];
        propAktif = spec.defaultProp;
        catatDanSimpan(next);
        render();
      });

      isi.querySelector('#lm-prop-lapisan').addEventListener('change', (e) => {
        ubahProp((ps) => { ps.lapisan = e.target.value; });
        render();
      });

      const geserUrutan = (arah) => {
        const next = spec.normalisasi(getLatar());
        const terurut = gabungDaftarProperti(spec.daftarProperti, next);
        const lapisSaatIni = next.properti[propAktif]?.lapisan || metaAktif.lapisan || 'MID';
        const selapis = terurut.filter((p) => (next.properti[p.id]?.lapisan || p.lapisan) === lapisSaatIni);
        const idx = selapis.findIndex((p) => p.id === propAktif);
        const targetIdx = idx + arah;
        if (idx >= 0 && targetIdx >= 0 && targetIdx < selapis.length) {
          const idA = selapis[idx].id;
          const idB = selapis[targetIdx].id;
          const urA = Number(next.properti[idA]?.urutan ?? idx * 10);
          const urB = Number(next.properti[idB]?.urutan ?? targetIdx * 10);
          next.properti[idA].urutan = urA === urB ? urB + arah : urB;
          next.properti[idB].urutan = urA === urB ? urA : urA;
          catatDanSimpan(next);
          render();
        }
      };
      isi.querySelector('#lm-prop-naik').addEventListener('click', () => geserUrutan(1));
      isi.querySelector('#lm-prop-turun').addEventListener('click', () => geserUrutan(-1));

      isi.querySelector('#lm-prop-warna-utama').addEventListener('input', (e) => {
        ubahProp((ps) => { ps.warnaUtama = e.target.value; }, { tanpaRiwayat: true });
      });
      isi.querySelector('#lm-prop-warna-utama').addEventListener('change', (e) => {
        ubahProp((ps) => { ps.warnaUtama = e.target.value; }, { tanpaRiwayat: false });
      });
      isi.querySelector('#lm-prop-warna-aksen').addEventListener('input', (e) => {
        ubahProp((ps) => { ps.warnaAksen = e.target.value; }, { tanpaRiwayat: true });
      });
      isi.querySelector('#lm-prop-warna-aksen').addEventListener('change', (e) => {
        ubahProp((ps) => { ps.warnaAksen = e.target.value; }, { tanpaRiwayat: false });
      });

      isi.querySelector('#lm-prop-dx').addEventListener('input', (e) => { ubahProp((ps) => { ps.dx = Number(e.target.value); }, { tanpaRiwayat: true }); });
      isi.querySelector('#lm-prop-dx').addEventListener('change', (e) => { ubahProp((ps) => { ps.dx = Number(e.target.value); }, { tanpaRiwayat: false }); });
      isi.querySelector('#lm-prop-dy').addEventListener('input', (e) => { ubahProp((ps) => { ps.dy = Number(e.target.value); }, { tanpaRiwayat: true }); });
      isi.querySelector('#lm-prop-dy').addEventListener('change', (e) => { ubahProp((ps) => { ps.dy = Number(e.target.value); }, { tanpaRiwayat: false }); });
      isi.querySelector('#lm-prop-skala').addEventListener('input', (e) => { ubahProp((ps) => { ps.skala = Number(e.target.value); }, { tanpaRiwayat: true }); });
      isi.querySelector('#lm-prop-skala').addEventListener('change', (e) => { ubahProp((ps) => { ps.skala = Number(e.target.value); }, { tanpaRiwayat: false }); });
      isi.querySelector('#lm-prop-rotasi').addEventListener('input', (e) => { ubahProp((ps) => { ps.rotasi = Number(e.target.value); }, { tanpaRiwayat: true }); });
      isi.querySelector('#lm-prop-rotasi').addEventListener('change', (e) => { ubahProp((ps) => { ps.rotasi = Number(e.target.value); }, { tanpaRiwayat: false }); });

      isi.querySelector('#lm-simpan-tata-letak').addEventListener('click', () => {
        const namaInput = isi.querySelector('#lm-nama-tata-letak')?.value || '';
        const entri = simpanTataLetakPengguna(spec.id, namaInput, spec.normalisasi(getLatar()));
        if (entri) {
          pesanTataLetak = `Tata letak "${entri.nama}" tersimpan.`;
          render();
        }
      });

      isi.querySelector('#lm-muat-tata-letak')?.addEventListener('click', () => {
        const idPilih = isi.querySelector('#lm-daftar-tata-letak')?.value;
        const dimuat = muatTataLetakPengguna(spec.id, idPilih);
        if (dimuat) {
          catatDanSimpan(dimuat);
          pesanTataLetak = 'Tata letak berhasil dimuat.';
          render();
        }
      });

      isi.querySelector('#lm-hapus-tata-letak')?.addEventListener('click', () => {
        const idPilih = isi.querySelector('#lm-daftar-tata-letak')?.value;
        if (idPilih) {
          hapusTataLetakPengguna(spec.id, idPilih);
          pesanTataLetak = 'Tata letak dihapus.';
          render();
        }
      });
    } else {
      isi.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:0.55rem;">
          ${(spec.bidangTeks || [])
            .map((bt) => {
              const val = cfg.teks?.[bt.key];
              if (bt.tipe === 'textarea') {
                return `
                  <div class="bidang">
                    <label class="label-bidang">${escHtml(bt.label)}</label>
                    <textarea class="textarea" data-lm-teks="${bt.key}" data-tipe="textarea" style="min-height:68px;">${escHtml((Array.isArray(val) ? val : []).slice(0, 3).join('\n'))}</textarea>
                  </div>
                `;
              }
              if (bt.tipe === 'csv') {
                return `
                  <div class="bidang">
                    <label class="label-bidang">${escHtml(bt.label)}</label>
                    <input class="input" data-lm-teks="${bt.key}" data-tipe="csv" data-maks="${bt.maxItems || 6}" data-upper="${bt.uppercase ? '1' : '0'}" value="${escHtml((Array.isArray(val) ? val : []).join(', '))}" />
                  </div>
                `;
              }
              return `
                <div class="bidang">
                  <label class="label-bidang">${escHtml(bt.label)}</label>
                  <input class="input" data-lm-teks="${bt.key}" value="${escHtml(val)}" maxlength="${bt.max || 24}" />
                </div>
              `;
            })
            .join('')}
        </div>
      `;

      const ubahTeks = (inp, e, tanpaRiwayat) => {
        const next = spec.normalisasi(getLatar());
        if (!next.teks) next.teks = {};
        if (inp.dataset.tipe === 'textarea') {
          next.teks[inp.dataset.lmTeks] = e.target.value.split('\n').slice(0, 3);
        } else if (inp.dataset.tipe === 'csv') {
          const maks = Number(inp.dataset.maks || 6);
          const upper = inp.dataset.upper === '1';
          next.teks[inp.dataset.lmTeks] = e.target.value
            .split(',')
            .map((s) => (upper ? s.trim().toUpperCase() : s.trim()))
            .slice(0, maks);
        } else {
          next.teks[inp.dataset.lmTeks] = e.target.value;
        }
        catatDanSimpan(next, { tanpaRiwayat });
      };

      isi.querySelectorAll('[data-lm-teks]').forEach((inp) => {
        inp.addEventListener('input', (e) => ubahTeks(inp, e, true));
        inp.addEventListener('change', (e) => ubahTeks(inp, e, false));
      });
    }
  };

  render();
  return {
    elemen: wadah,
    setPropertiAktif(id) {
      const cfg = spec.normalisasi(getLatar());
      const semua = gabungDaftarProperti(spec.daftarProperti, cfg);
      if (id && semua.some((p) => p.id === id)) {
        propAktif = id;
        tab = 'properti';
        render();
      }
    },
    segarkan: render
  };
}

export function buatEditorLatarModular({
  presetId,
  getLatar,
  setLatar,
  getSlotKarakter,
  setSlotKarakter,
  onPerubahan
}) {
  const spec = ambilSpecLatarBaru(presetId) || SPESIFIKASI_LATAR_BARU['kota-malam'];
  return buatEditorLatarTerpadu(spec, {
    getLatar,
    setLatar,
    getSlotKarakter,
    setSlotKarakter,
    onPerubahan
  });
}
