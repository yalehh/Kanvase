// Komponen Mobile-Friendly "Panel Karakter" (>=44px tap targets)
// Mendukung Galeri 10 Preset + Preset Pengguna (localStorage), Pencarian, Filter Kategori,
// Carousel Bagian Modular (kepala, telinga, rambut, mata, mulut, badan, baju, aksesori, gayaIdle),
// 8 Swatch Warna + Color Picker, Acak, Duplikat, Simpan, Reset, & Ekspor/Impor JSON.
import { ambilDataSinkron } from '../lib/data-loader.js';
import { bungkusSvgTokohMandiri } from '../lib/tokoh/rig.js';
import {
  KATEGORI_PRESET_KARAKTER,
  GAYA_IDLE_LIST,
  ambilPresetKarakterBawaan,
  ambilSemuaPresetKarakter,
  filterPresetKarakter,
  normalisasiKarakterModular,
  simpanPresetKarakterPengguna,
  hapusPresetKarakterPengguna,
  duplikatKarakterModular,
  acakKarakterModular,
  eksporPresetKarakterJson,
  imporPresetKarakterJson
} from '../lib/tokoh/preset-karakter.js';
import { bersihkanTeksHtml } from '../lib/storage.js';
import { GAYA_GERAK_PRESETS } from '../lib/tokoh/kurva-easing.js';
import { tampilkanToast } from './toast.js';

const EKSPRESI_CEPAT = [
  { id: 'senang', nama: '😊 Senang' },
  { id: 'semangat', nama: '🤩 Semangat' },
  { id: 'kaget', nama: '😮 Kaget' },
  { id: 'berpikir', nama: '🤔 Berpikir' },
  { id: 'bangga', nama: '😎 Bangga' },
  { id: 'malu', nama: '😳 Malu' }
];

const DAFTAR_SLOT_BAGIAN = [
  { key: 'kepala', label: 'Bentuk Kepala' },
  { key: 'telinga', label: 'Telinga' },
  { key: 'rambut', label: 'Rambut / Topi' },
  { key: 'mata', label: 'Mata & Kacamata' },
  { key: 'mulut', label: 'Mulut & Pipi' },
  { key: 'badan', label: 'Bentuk Badan' },
  { key: 'baju', label: 'Pakaian' },
  { key: 'aksesori', label: 'Aksesori' }
];

export function buatPanelKarakter({
  karakterAwal = null,
  labelTerapkan = '✓ Terapkan Karakter',
  onTerapkan = null,
  onPerubahan = null
} = {}) {
  const bagianData = ambilDataSinkron('tokoh-bagian') || {};
  const modular = bagianData.modularBagian || {};
  const sw8 = modular.swatchWarna8 || [
    { nama: 'Krem Hangat', hex: '#FAD7B8' },
    { nama: 'Sawo Matang', hex: '#C68B59' },
    { nama: 'Tosca Kiko', hex: '#2A9D8F' },
    { nama: 'Kuning Cerah', hex: '#F6C85F' },
    { nama: 'Oranye Bata', hex: '#E4572E' },
    { nama: 'Biru Kobalt', hex: '#235699' },
    { nama: 'Putih Bersih', hex: '#FFFFFF' },
    { nama: 'Tinta Gelap', hex: '#2A2420' }
  ];

  let tabAktif = 'galeri'; // 'galeri' | 'edit'
  let kueriCari = '';
  let katAktif = 'Semua';
  let ekspresiPreview = karakterAwal?.ekspresiDefault || 'senang';
  let animasiAktif = true;
  let waktuAnim = 0.3;
  let rafId = null;
  let lastTs = 0;

  let karakter = normalisasiKarakterModular(
    karakterAwal ? structuredClone(karakterAwal) : ambilPresetKarakterBawaan('preset-kiko')
  );
  const karakterResetRef = structuredClone(karakter);

  const root = document.createElement('div');
  root.className = 'panel-karakter-root';
  root.style.cssText = 'display:flex; flex-direction:column; gap:0.85rem;';

  const beritahu = () => {
    onPerubahan?.(structuredClone(karakter));
  };

  const stopAnim = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  };

  const renderPreview = () => {
    const prevEl = root.querySelector('#pk-preview-svg');
    if (!prevEl) return;
    prevEl.innerHTML = bungkusSvgTokohMandiri(karakter, {
      lebar: 154,
      tinggi: 184,
      ekspresi: ekspresiPreview,
      waktu: waktuAnim,
      kurangiGerak: !animasiAktif
    });
  };

  const mulaiAnim = () => {
    stopAnim();
    if (!animasiAktif) return;
    lastTs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const loop = (now) => {
      if (!root.isConnected || !animasiAktif) {
        rafId = null;
        return;
      }
      const dt = Math.min(0.08, (now - lastTs) / 1000);
      lastTs = now;
      waktuAnim += dt;
      renderPreview();
      rafId = requestAnimationFrame(loop);
    };
    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(loop);
    }
  };

  const unduhJson = (data, namaFile) => {
    const blob = new Blob([data], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = namaFile;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const renderBagianCarousel = (slotKey, label) => {
    const daftar = modular[slotKey] || [];
    const aktifId = karakter.bagian?.[slotKey];
    const idxAktif = Math.max(0, daftar.findIndex((x) => x.id === aktifId));
    const itemAktif = daftar[idxAktif] || { id: aktifId || '', nama: aktifId || '-' };

    return `
      <div class="kartu" style="padding:0.65rem; display:flex; flex-direction:column; gap:0.45rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem;">
          <strong style="font-size:0.84rem;">${bersihkanTeksHtml(label)}</strong>
          <span class="mono" style="font-size:0.74rem;">${idxAktif + 1}/${Math.max(1, daftar.length)}</span>
        </div>
        <div style="display:flex; align-items:center; gap:0.4rem;">
          <button type="button" class="btn btn-kecil" data-geser-kiri="${slotKey}" aria-label="Sebelumnya ${label}" style="min-width:44px; min-height:44px; flex-shrink:0;">◀</button>
          <select class="select" data-pilih-bagian="${slotKey}" aria-label="${label}" style="min-height:44px; min-width:0; flex:1; font-size:0.84rem; padding:0.35rem 0.5rem;">
            ${daftar
              .map(
                (item) =>
                  `<option value="${item.id}" ${item.id === aktifId ? 'selected' : ''}>${bersihkanTeksHtml(item.nama)}</option>`
              )
              .join('')}
          </select>
          <button type="button" class="btn btn-kecil" data-geser-kanan="${slotKey}" aria-label="Berikutnya ${label}" style="min-width:44px; min-height:44px; flex-shrink:0;">▶</button>
        </div>
        <div class="teks-sekunder" style="font-size:0.76rem; text-align:center;">${bersihkanTeksHtml(itemAktif.nama)}</div>
      </div>
    `;
  };

  const render = () => {
    const semuaPreset = ambilSemuaPresetKarakter();
    const daftarTampil = filterPresetKarakter(semuaPreset, {
      kueri: kueriCari,
      kategori: katAktif
    });

    root.innerHTML = `
      <div class="kartu" style="padding:0.75rem; background:var(--warna-permukaan-2); display:flex; flex-wrap:wrap; gap:0.75rem; align-items:center; justify-content:space-between;">
        <div style="display:flex; align-items:center; gap:0.75rem; flex-wrap:wrap; flex:1; min-width:240px;">
          <div id="pk-preview-svg" style="width:132px; height:158px; background:var(--warna-permukaan); border:var(--tebal-garis) solid var(--warna-garis); border-radius:12px; display:flex; align-items:center; justify-content:center; flex-shrink:0;"></div>
          <div style="display:flex; flex-direction:column; gap:0.4rem; flex:1; min-width:170px;">
            <div style="display:flex; align-items:center; gap:0.4rem; flex-wrap:wrap;">
              <strong style="font-size:1.02rem;">${bersihkanTeksHtml(karakter.nama)}</strong>
              <span class="tag-kategori">${bersihkanTeksHtml(karakter.kategori || 'Modular')}</span>
            </div>
            <p class="teks-sekunder" style="font-size:0.8rem;">${bersihkanTeksHtml(karakter.deskripsi || '')}</p>
            <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
              ${EKSPRESI_CEPAT.map(
                (ex) =>
                  `<button type="button" class="btn btn-kecil ${ekspresiPreview === ex.id ? 'btn-sorot' : ''}" data-pk-eks="${ex.id}" style="min-height:44px; min-width:44px;">${ex.nama}</button>`
              ).join('')}
              <button type="button" class="btn btn-kecil" id="pk-toggle-anim" style="min-height:44px; min-width:44px;">${animasiAktif ? '⏸ Diam' : '▶ Gerak'}</button>
            </div>
          </div>
        </div>
        <div style="display:flex; gap:0.45rem; flex-wrap:wrap; align-items:center;">
          <button type="button" class="btn btn-sorot" id="pk-acak" style="min-height:44px;">🎲 Acak Karakter</button>
          <button type="button" class="btn" id="pk-duplikat" style="min-height:44px;">📄 Duplikat</button>
          <button type="button" class="btn btn-sekunder" id="pk-simpan-preset" style="min-height:44px;">💾 Simpan Preset</button>
          ${onTerapkan ? `<button type="button" class="btn btn-utama" id="pk-terapkan" style="min-height:44px;">${bersihkanTeksHtml(labelTerapkan)}</button>` : ''}
        </div>
      </div>

      <div class="tab-bar" style="margin-bottom:0;">
        <button type="button" class="tab-btn" data-pk-tab="galeri" aria-selected="${tabAktif === 'galeri'}" style="min-height:44px;">🧩 Galeri Preset (${semuaPreset.length})</button>
        <button type="button" class="tab-btn" data-pk-tab="edit" aria-selected="${tabAktif === 'edit'}" style="min-height:44px;">🎨 Edit Bagian & Warna</button>
        <button type="button" class="btn btn-kecil" id="pk-reset" style="min-height:44px; margin-left:auto;">↺ Reset</button>
        <button type="button" class="btn btn-kecil" id="pk-ekspor-json" style="min-height:44px;">⬇ Ekspor .json</button>
        <label class="btn btn-kecil" style="min-height:44px; cursor:pointer;">
          ⬆ Impor .json
          <input type="file" id="pk-impor-json" accept="application/json,.json" style="display:none;" />
        </label>
      </div>

      ${
        tabAktif === 'galeri'
          ? `
        <div style="display:flex; flex-direction:column; gap:0.75rem;">
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;">
            <input id="pk-cari" type="search" class="input" value="${bersihkanTeksHtml(kueriCari)}" placeholder="Cari preset karakter (Kiko, Mimi, Dokter, Robot...)..." style="min-height:44px; flex:1; min-width:210px;" />
          </div>
          <div class="daftar-chip" role="group" aria-label="Filter kategori karakter">
            ${KATEGORI_PRESET_KARAKTER.map(
              (kat) =>
                `<button type="button" class="chip-filter" data-pk-kat="${kat}" aria-pressed="${katAktif === kat}" style="min-height:44px; min-width:44px;">${kat}</button>`
            ).join('')}
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(156px, 1fr)); gap:0.65rem; max-height:360px; overflow-y:auto; padding:2px;">
            ${
              daftarTampil.length === 0
                ? `<div class="keadaan-kosong" style="grid-column:1/-1;"><p class="teks-sekunder">Belum ada preset karakter di kategori ini.</p></div>`
                : daftarTampil
                    .map(
                      (p) => `
                  <article class="kartu" style="padding:0.6rem; display:flex; flex-direction:column; gap:0.4rem; background:${karakter.id === p.id ? 'var(--warna-sorot)' : 'var(--warna-permukaan)'};">
                    <div style="display:flex; justify-content:center; background:var(--warna-permukaan-2); border-radius:8px; padding:0.25rem;">
                      ${bungkusSvgTokohMandiri(p, { lebar: 86, tinggi: 100, kurangiGerak: true })}
                    </div>
                    <strong style="font-size:0.9rem;">${bersihkanTeksHtml(p.nama)}</strong>
                    <span class="teks-sekunder" style="font-size:0.74rem; line-height:1.25;">${bersihkanTeksHtml(p.deskripsi || p.peran)}</span>
                    <div style="display:flex; gap:0.3rem; margin-top:auto;">
                      <button type="button" class="btn btn-kecil btn-utama" data-pk-pakai="${p.id}" style="flex:1; min-height:44px;">Pilih</button>
                      ${p.buatanku ? `<button type="button" class="btn btn-kecil btn-bahaya" data-pk-hapus="${p.id}" aria-label="Hapus ${bersihkanTeksHtml(p.nama)}" style="min-width:44px; min-height:44px;">🗑️</button>` : ''}
                    </div>
                  </article>
                `
                    )
                    .join('')
            }
          </div>
        </div>
      `
          : `
        <div style="display:flex; flex-direction:column; gap:0.75rem;">
          <div class="grid-3" style="gap:0.6rem;">
            <div class="bidang">
              <label class="label-bidang" for="pk-nama">Nama Karakter</label>
              <input id="pk-nama" class="input" value="${bersihkanTeksHtml(karakter.nama)}" style="min-height:44px;" />
            </div>
            <div class="bidang">
              <label class="label-bidang" for="pk-idle">Gaya Idle / Gerak Khas</label>
              <select id="pk-idle" class="select" style="min-height:44px;">
                ${GAYA_IDLE_LIST.map(
                  (g) =>
                    `<option value="${g.id}" ${karakter.gayaIdle === g.id ? 'selected' : ''}>${bersihkanTeksHtml(g.nama)}</option>`
                ).join('')}
              </select>
            </div>
            <div class="bidang">
              <label class="label-bidang" for="pk-gaya-gerak">Gaya Gerak</label>
              <select id="pk-gaya-gerak" class="select" style="min-height:44px;">
                ${GAYA_GERAK_PRESETS.map(
                  (gg) =>
                    `<option value="${gg.id}" ${(karakter.gayaGerak || 'realistis') === gg.id ? 'selected' : ''}>${bersihkanTeksHtml(gg.nama)}</option>`
                ).join('')}
              </select>
            </div>
          </div>

          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:0.6rem;">
            ${DAFTAR_SLOT_BAGIAN.map((s) => renderBagianCarousel(s.key, s.label)).join('')}
          </div>

          <div class="kartu" style="padding:0.75rem; display:flex; flex-direction:column; gap:0.6rem;">
            <strong style="font-size:0.86rem;">Warna Kulit/Bulu, Rambut, Baju & Aksen (8 Swatch + Picker)</strong>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(170px, 1fr)); gap:0.6rem;">
              ${[
                ['kulit', 'Kulit / Bulu'],
                ['rambut', 'Rambut / Topi'],
                ['baju', 'Pakaian'],
                ['aksen', 'Aksesori / Aksen']
              ]
                .map(
                  ([wk, wLabel]) => `
                <div style="display:flex; flex-direction:column; gap:0.35rem;">
                  <div style="display:flex; justify-content:space-between; align-items:center;">
                    <label style="font-size:0.8rem; font-weight:700;" for="pk-col-${wk}">${wLabel}</label>
                    <input type="color" id="pk-col-${wk}" data-pk-warna="${wk}" value="${karakter.warna?.[wk] || '#2A9D8F'}" style="width:44px; height:44px; border:2px solid var(--warna-garis); border-radius:8px; cursor:pointer;" />
                  </div>
                  <div style="display:flex; gap:0.3rem; flex-wrap:wrap;">
                    ${sw8
                      .map(
                        (sw) =>
                          `<button type="button" data-pk-swatch="${wk}" data-hex="${sw.hex}" title="${sw.nama}" aria-label="${wLabel} ${sw.nama}" style="width:36px; height:36px; min-width:36px; min-height:36px; border-radius:6px; border:2px solid var(--warna-garis); background:${sw.hex}; cursor:pointer;"></button>`
                      )
                      .join('')}
                  </div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
      `
      }
    `;

    renderPreview();
    mulaiAnim();

    root.querySelectorAll('[data-pk-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        tabAktif = b.dataset.pkTab;
        render();
      });
    });

    root.querySelectorAll('[data-pk-eks]').forEach((b) => {
      b.addEventListener('click', () => {
        ekspresiPreview = b.dataset.pkEks;
        render();
      });
    });

    root.querySelector('#pk-toggle-anim').addEventListener('click', () => {
      animasiAktif = !animasiAktif;
      render();
    });

    root.querySelector('#pk-acak').addEventListener('click', () => {
      karakter = acakKarakterModular(modular);
      beritahu();
      render();
    });

    root.querySelector('#pk-duplikat').addEventListener('click', () => {
      karakter = duplikatKarakterModular(karakter);
      tabAktif = 'edit';
      beritahu();
      render();
      tampilkanToast(`Salinan "${karakter.nama}" siap diedit!`, 'sukses');
    });

    root.querySelector('#pk-simpan-preset').addEventListener('click', () => {
      const tersimpan = simpanPresetKarakterPengguna(karakter);
      karakter = tersimpan;
      beritahu();
      render();
      tampilkanToast(`Preset "${tersimpan.nama}" disimpan ke perangkat!`, 'sukses');
    });

    root.querySelector('#pk-reset').addEventListener('click', () => {
      karakter = normalisasiKarakterModular(structuredClone(karakterResetRef));
      beritahu();
      render();
      tampilkanToast('Karakter dikembalikan ke kondisi awal.');
    });

    root.querySelector('#pk-ekspor-json').addEventListener('click', () => {
      const json = eksporPresetKarakterJson(karakter);
      const slug = (karakter.nama || 'karakter').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      unduhJson(json, `${slug}-preset.json`);
      tampilkanToast('File JSON preset karakter diunduh!', 'sukses');
    });

    root.querySelector('#pk-impor-json').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const teks = await file.text();
        const hasil = imporPresetKarakterJson(teks);
        for (const item of hasil) {
          simpanPresetKarakterPengguna(item);
        }
        karakter = hasil[0];
        beritahu();
        render();
        tampilkanToast(`${hasil.length} preset karakter berhasil diimpor!`, 'sukses');
      } catch (err) {
        tampilkanToast(err.message || 'Gagal membaca file JSON karakter.', 'galat');
      }
    });

    root.querySelector('#pk-terapkan')?.addEventListener('click', () => {
      onTerapkan?.(structuredClone(karakter));
    });

    if (tabAktif === 'galeri') {
      const cariEl = root.querySelector('#pk-cari');
      cariEl?.addEventListener('input', (e) => {
        kueriCari = e.target.value;
        render();
        const fokus = root.querySelector('#pk-cari');
        fokus?.focus();
        fokus?.setSelectionRange(kueriCari.length, kueriCari.length);
      });

      root.querySelectorAll('[data-pk-kat]').forEach((b) => {
        b.addEventListener('click', () => {
          katAktif = b.dataset.pkKat;
          render();
        });
      });

      root.querySelectorAll('[data-pk-pakai]').forEach((b) => {
        b.addEventListener('click', () => {
          const item = semuaPreset.find((p) => p.id === b.dataset.pkPakai);
          if (!item) return;
          karakter = normalisasiKarakterModular(structuredClone(item));
          ekspresiPreview = karakter.ekspresiDefault || 'senang';
          beritahu();
          render();
          tampilkanToast(`Karakter "${karakter.nama}" dipilih!`, 'sukses');
        });
      });

      root.querySelectorAll('[data-pk-hapus]').forEach((b) => {
        b.addEventListener('click', () => {
          hapusPresetKarakterPengguna(b.dataset.pkHapus);
          render();
          tampilkanToast('Preset pengguna dihapus.');
        });
      });
    } else {
      root.querySelector('#pk-nama')?.addEventListener('input', (e) => {
        karakter.nama = e.target.value;
        beritahu();
      });

      root.querySelector('#pk-idle')?.addEventListener('change', (e) => {
        karakter.gayaIdle = e.target.value;
        beritahu();
        renderPreview();
      });

      root.querySelector('#pk-gaya-gerak')?.addEventListener('change', (e) => {
        karakter.gayaGerak = e.target.value;
        beritahu();
        renderPreview();
      });

      const ubahBagian = (slotKey, nilaiBaru) => {
        karakter = normalisasiKarakterModular({
          ...karakter,
          bagian: {
            ...karakter.bagian,
            [slotKey]: nilaiBaru
          }
        });
        beritahu();
        render();
      };

      root.querySelectorAll('[data-pilih-bagian]').forEach((sel) => {
        sel.addEventListener('change', () => ubahBagian(sel.dataset.pilihBagian, sel.value));
      });

      root.querySelectorAll('[data-geser-kiri]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const slotKey = btn.dataset.geserKiri;
          const daftar = modular[slotKey] || [];
          if (!daftar.length) return;
          const idx = daftar.findIndex((x) => x.id === karakter.bagian?.[slotKey]);
          const nextIdx = (idx <= 0 ? daftar.length - 1 : idx - 1);
          ubahBagian(slotKey, daftar[nextIdx].id);
        });
      });

      root.querySelectorAll('[data-geser-kanan]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const slotKey = btn.dataset.geserKanan;
          const daftar = modular[slotKey] || [];
          if (!daftar.length) return;
          const idx = daftar.findIndex((x) => x.id === karakter.bagian?.[slotKey]);
          const nextIdx = (idx + 1) % daftar.length;
          ubahBagian(slotKey, daftar[nextIdx].id);
        });
      });

      root.querySelectorAll('[data-pk-warna]').forEach((inp) => {
        inp.addEventListener('input', (e) => {
          karakter.warna[inp.dataset.pkWarna] = e.target.value;
          beritahu();
          renderPreview();
        });
      });

      root.querySelectorAll('[data-pk-swatch]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const wk = btn.dataset.pkSwatch;
          karakter.warna[wk] = btn.dataset.hex;
          beritahu();
          render();
        });
      });
    }
  };

  render();

  return {
    elemen: root,
    ambilKarakter: () => structuredClone(karakter),
    setKarakter: (next) => {
      karakter = normalisasiKarakterModular(structuredClone(next));
      render();
    },
    hancurkan: stopAnim
  };
}
