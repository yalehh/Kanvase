// Panel Editor Latar Modular Terpadu untuk: Kota Malam, Taman Kota, Ruang Kelas, Luar Angkasa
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
  return String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export const SPESIFIKASI_LATAR_BARU = {
  'kota-malam': {
    id: 'kota-malam',
    judul: '🌃 Kustomisasi Kota Malam',
    judulPanggung: 'Kota Malam (9:16)',
    judulProyek: 'Jalan Malam di Kota Bersama Kiko',
    tombolProyek: '🌃 Buat Proyek Kota Malam (15s)',
    attrProp: 'data-kota-prop',
    datasetKey: 'kotaProp',
    propTerkunci: ['langitKota', 'gedungTinggi', 'mobilLewat', 'tiangLampu', 'trotoar', 'kunangDebu', 'kabelListrik', 'vignette'],
    defaultProp: 'kiosBakso',
    daftarProperti: DAFTAR_PROPERTI_KOTA,
    varianWaktu: VARIAN_WAKTU_KOTA,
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
    judul: '🌳 Kustomisasi Taman Kota',
    judulPanggung: 'Taman Kota (9:16)',
    judulProyek: 'Petualangan Taman Kota Bersama Kiko',
    tombolProyek: '🌳 Buat Proyek Taman Kota (15s)',
    attrProp: 'data-taman-prop',
    datasetKey: 'tamanProp',
    propTerkunci: ['langitTaman', 'bukitGedung', 'pohonBesar', 'lampuTaman', 'jalanSetapak', 'bungaTaman', 'daunJatuh', 'rantingAtas', 'rumputDepan', 'vignette'],
    defaultProp: 'gerobakEsKrim',
    daftarProperti: DAFTAR_PROPERTI_TAMAN,
    varianWaktu: VARIAN_WAKTU_TAMAN,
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
    judul: '🏫 Kustomisasi Ruang Kelas',
    judulPanggung: 'Ruang Kelas (9:16)',
    judulProyek: 'Belajar Seru di Kelas Bersama Kiko',
    tombolProyek: '🏫 Buat Proyek Ruang Kelas (15s)',
    attrProp: 'data-kelas-prop',
    datasetKey: 'kelasProp',
    propTerkunci: ['dindingKelas', 'lantaiKeramik', 'pesawatKertasTerbang', 'tiraiDepan', 'vignette'],
    defaultProp: 'papanTulis',
    daftarProperti: DAFTAR_PROPERTI_KELAS,
    varianWaktu: VARIAN_WAKTU_KELAS,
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
    judul: '🚀 Kustomisasi Luar Angkasa',
    judulPanggung: 'Luar Angkasa (9:16)',
    judulProyek: 'Misi Luar Angkasa Bersama Kiko',
    tombolProyek: '🚀 Buat Proyek Luar Angkasa (15s)',
    attrProp: 'data-angkasa-prop',
    datasetKey: 'angkasaProp',
    propTerkunci: ['langitAngkasa', 'kometMelintas', 'asteroidMelayang', 'permukaanBulan', 'jejakKaki', 'bintangJatuh', 'kawahDepan', 'vignette'],
    defaultProp: 'roketKartun',
    daftarProperti: DAFTAR_PROPERTI_ANGKASA,
    varianWaktu: VARIAN_WAKTU_ANGKASA,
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

export function ambilSpecLatarBaru(presetId) {
  if (presetId === 'ruang-kelas') return SPESIFIKASI_LATAR_BARU.kelas;
  return SPESIFIKASI_LATAR_BARU[presetId] || null;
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
  const wadah = document.createElement('div');
  wadah.style.display = 'flex';
  wadah.style.flexDirection = 'column';
  wadah.style.gap = '0.75rem';
  let propAktif = spec.defaultProp;
  let tab = 'suasana'; // 'suasana' | 'properti' | 'teks'

  const render = () => {
    const cfg = spec.normalisasi(getLatar());
    const metaAktif = spec.daftarProperti.find((p) => p.id === propAktif) || spec.daftarProperti[0];
    const pState = cfg.properti[metaAktif.id] || { tampil: true, dx: 0, dy: 0, skala: 1, rotasi: 0, flipH: false };
    const slotAktif = getSlotKarakter ? getSlotKarakter() : cfg.slotKarakter;

    wadah.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
        <strong style="font-size:0.92rem;">${spec.judul}</strong>
        <div style="display:flex; gap:0.35rem;">
          <button type="button" class="btn btn-kecil btn-sorot" id="lm-acak">🎲 Acak</button>
          <button type="button" class="btn btn-kecil" id="lm-reset">↺ Reset</button>
        </div>
      </div>

      <div>
        <div class="label-bidang" style="margin-bottom:0.3rem;">Varian Suasana / Waktu (Transisi 1s)</div>
        <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
          ${Object.values(spec.varianWaktu)
            .map(
              (v) =>
                `<button type="button" class="btn btn-kecil ${cfg.varianWaktu === v.id ? 'btn-utama' : ''}" data-lm-varian="${v.id}">${v.ikon} ${v.nama}</button>`
            )
            .join('')}
        </div>
      </div>

      <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
        <button type="button" class="btn btn-kecil ${tab === 'suasana' ? 'btn-sekunder' : ''}" data-lm-tab="suasana">🎨 Warna & Posisi</button>
        <button type="button" class="btn btn-kecil ${tab === 'properti' ? 'btn-sekunder' : ''}" data-lm-tab="properti">🧩 Properti (${spec.daftarProperti.length})</button>
        <button type="button" class="btn btn-kecil ${tab === 'teks' ? 'btn-sekunder' : ''}" data-lm-tab="teks">✏️ Teks Papan</button>
      </div>

      <div id="lm-isi-tab"></div>
    `;

    wadah.querySelector('#lm-acak').addEventListener('click', () => {
      setLatar(spec.acakDekorasi(getLatar()));
      onPerubahan?.();
      render();
    });

    wadah.querySelector('#lm-reset').addEventListener('click', () => {
      setLatar(spec.resetDekorasi(cfg.varianWaktu));
      onPerubahan?.();
      render();
    });

    wadah.querySelectorAll('[data-lm-varian]').forEach((b) => {
      b.addEventListener('click', () => {
        setLatar(spec.terapkanVarian(getLatar(), b.dataset.lmVarian));
        onPerubahan?.({ transisiHalus: true });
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
      isi.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:0.65rem;">
          <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:0.5rem;">
            ${spec.bidangWarna
              .map(
                (bw) => `
              <label style="font-size:0.78rem; font-weight:700; display:flex; justify-content:space-between; align-items:center; padding:0.35rem 0.5rem; border:2px solid var(--warna-garis); border-radius:8px;">
                <span>${bw.label}</span><input type="color" data-lm-warna="${bw.key}" value="${cfg[bw.key]}" />
              </label>
            `
              )
              .join('')}
          </div>

          <div class="bidang">
            <label class="label-bidang">Slot Posisi Tokoh (Kiri / Tengah / Kanan)</label>
            <select id="lm-slot-tk" class="select">
              ${Object.values(spec.slotMap)
                .map((s) => `<option value="${s.id}" ${slotAktif === s.id ? 'selected' : ''}>${s.nama}</option>`)
                .join('')}
            </select>
          </div>

          <div style="display:flex; gap:0.75rem; flex-wrap:wrap; font-size:0.78rem; font-weight:700;">
            ${
              spec.adaHelmAstronot
                ? `<label style="display:inline-flex; gap:0.35rem; align-items:center; padding:0.25rem 0.55rem; border:2px solid var(--warna-garis); border-radius:8px; background:var(--warna-permukaan-2);">
                    <input type="checkbox" id="lm-helm" ${cfg.helmAstronot !== false ? 'checked' : ''} /> 🧑‍🚀 Helm Astronot Kiko
                  </label>`
                : ''
            }
            <label style="display:inline-flex; gap:0.35rem; align-items:center;">
              <input type="checkbox" id="lm-garis-lantai" ${cfg.tampilkanGarisLantai ? 'checked' : ''} /> Garis Lantai & Slot
            </label>
            <label style="display:inline-flex; gap:0.35rem; align-items:center;">
              <input type="checkbox" id="lm-parallax" ${cfg.parallaxAktif ? 'checked' : ''} /> Parallax Lapisan
            </label>
            <label style="display:inline-flex; gap:0.35rem; align-items:center;">
              <input type="checkbox" id="lm-zona-aman" ${cfg.tampilkanZonaAman ? 'checked' : ''} /> Panduan Zona Aman
            </label>
          </div>
        </div>
      `;

      const update = (fn) => {
        const next = spec.normalisasi(getLatar());
        fn(next);
        setLatar(next);
        onPerubahan?.();
      };
      isi.querySelectorAll('[data-lm-warna]').forEach((inp) => {
        inp.addEventListener('input', (e) => update((n) => { n[inp.dataset.lmWarna] = e.target.value; }));
      });
      isi.querySelector('#lm-slot-tk').addEventListener('change', (e) => {
        update((n) => { n.slotKarakter = e.target.value; });
        setSlotKarakter?.(e.target.value);
      });
      isi.querySelector('#lm-helm')?.addEventListener('change', (e) => {
        update((n) => { n.helmAstronot = e.target.checked; });
      });
      isi.querySelector('#lm-garis-lantai').addEventListener('change', (e) => update((n) => { n.tampilkanGarisLantai = e.target.checked; }));
      isi.querySelector('#lm-parallax').addEventListener('change', (e) => update((n) => { n.parallaxAktif = e.target.checked; }));
      isi.querySelector('#lm-zona-aman').addEventListener('change', (e) => update((n) => { n.tampilkanZonaAman = e.target.checked; }));
    } else if (tab === 'properti') {
      isi.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:0.6rem;">
          <div class="bidang">
            <label class="label-bidang">Pilih Properti</label>
            <select id="lm-pilih-prop" class="select">
              ${spec.daftarProperti.map((p) => `<option value="${p.id}" ${p.id === propAktif ? 'selected' : ''}>[${p.lapisan}] ${p.nama}</option>`).join('')}
            </select>
          </div>

          <div style="padding:0.65rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2); display:flex; flex-direction:column; gap:0.5rem;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <label style="font-size:0.82rem; font-weight:700; display:inline-flex; gap:0.35rem; align-items:center;">
                <input type="checkbox" id="lm-prop-tampil" ${pState.tampil !== false ? 'checked' : ''} /> Tampilkan ${metaAktif.nama}
              </label>
              <button type="button" class="btn btn-kecil ${pState.flipH ? 'btn-sorot' : ''}" id="lm-prop-flip">↔ Balik</button>
            </div>
            <div class="grid-2" style="gap:0.45rem;">
              <label style="font-size:0.74rem; font-weight:700;">Geser X (${pState.dx}px)
                <input type="range" id="lm-prop-dx" min="-90" max="90" step="2" value="${pState.dx}" />
              </label>
              <label style="font-size:0.74rem; font-weight:700;">Geser Y (${pState.dy}px)
                <input type="range" id="lm-prop-dy" min="-90" max="90" step="2" value="${pState.dy}" />
              </label>
              <label style="font-size:0.74rem; font-weight:700;">Skala (${Number(pState.skala || 1).toFixed(2)}x)
                <input type="range" id="lm-prop-skala" min="0.5" max="1.8" step="0.05" value="${pState.skala || 1}" />
              </label>
              <label style="font-size:0.74rem; font-weight:700;">Rotasi (${pState.rotasi}°)
                <input type="range" id="lm-prop-rotasi" min="-45" max="45" step="1" value="${pState.rotasi || 0}" />
              </label>
            </div>
          </div>

          <div>
            <div class="label-bidang" style="margin-bottom:0.3rem;">Toggle Cepat Properti</div>
            <div style="display:flex; flex-wrap:wrap; gap:0.3rem; max-height:115px; overflow-y:auto;">
              ${spec.daftarProperti
                .map((p) => {
                  const aktif = cfg.properti[p.id]?.tampil !== false;
                  return `<button type="button" class="btn btn-kecil ${aktif ? 'btn-sorot' : ''}" data-lm-toggle="${p.id}" style="font-size:0.68rem; padding:0.18rem 0.42rem; min-height:24px;">${aktif ? '✓' : '✕'} ${p.nama.split(' ')[0]}</button>`;
                })
                .join('')}
            </div>
          </div>
        </div>
      `;

      const ubahProp = (fn) => {
        const next = spec.normalisasi(getLatar());
        fn(next.properti[propAktif], next);
        setLatar(next);
        onPerubahan?.();
      };

      isi.querySelector('#lm-pilih-prop').addEventListener('change', (e) => { propAktif = e.target.value; render(); });
      isi.querySelector('#lm-prop-tampil').addEventListener('change', (e) => { ubahProp((ps) => { ps.tampil = e.target.checked; }); render(); });
      isi.querySelector('#lm-prop-flip').addEventListener('click', () => { ubahProp((ps) => { ps.flipH = !ps.flipH; }); render(); });
      isi.querySelector('#lm-prop-dx').addEventListener('input', (e) => { ubahProp((ps) => { ps.dx = Number(e.target.value); }); });
      isi.querySelector('#lm-prop-dy').addEventListener('input', (e) => { ubahProp((ps) => { ps.dy = Number(e.target.value); }); });
      isi.querySelector('#lm-prop-skala').addEventListener('input', (e) => { ubahProp((ps) => { ps.skala = Number(e.target.value); }); });
      isi.querySelector('#lm-prop-rotasi').addEventListener('input', (e) => { ubahProp((ps) => { ps.rotasi = Number(e.target.value); }); });
      isi.querySelectorAll('[data-lm-toggle]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = b.dataset.lmToggle;
          const next = spec.normalisasi(getLatar());
          next.properti[id].tampil = next.properti[id].tampil === false;
          propAktif = id;
          setLatar(next);
          onPerubahan?.();
          render();
        });
      });
    } else {
      isi.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:0.55rem;">
          ${spec.bidangTeks
            .map((bt) => {
              const val = cfg.teks?.[bt.key];
              if (bt.tipe === 'textarea') {
                return `
                  <div class="bidang">
                    <label class="label-bidang">${bt.label}</label>
                    <textarea class="textarea" data-lm-teks="${bt.key}" data-tipe="textarea" style="min-height:68px;">${escHtml((Array.isArray(val) ? val : []).slice(0, 3).join('\n'))}</textarea>
                  </div>
                `;
              }
              return `
                <div class="bidang">
                  <label class="label-bidang">${bt.label}</label>
                  <input class="input" data-lm-teks="${bt.key}" value="${escHtml(val)}" maxlength="${bt.max || 24}" />
                </div>
              `;
            })
            .join('')}
        </div>
      `;

      isi.querySelectorAll('[data-lm-teks]').forEach((inp) => {
        inp.addEventListener('input', (e) => {
          const next = spec.normalisasi(getLatar());
          if (inp.dataset.tipe === 'textarea') {
            next.teks[inp.dataset.lmTeks] = e.target.value.split('\n').slice(0, 3);
          } else {
            next.teks[inp.dataset.lmTeks] = e.target.value;
          }
          setLatar(next);
          onPerubahan?.();
        });
      });
    }
  };

  render();
  return {
    elemen: wadah,
    setPropertiAktif(id) {
      if (id && spec.daftarProperti.some((p) => p.id === id)) {
        propAktif = id;
        tab = 'properti';
        render();
      }
    },
    segarkan: render
  };
}
