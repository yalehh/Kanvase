// Komponen UI Pemilih Preset Kualitas Video (Paket Cepat, Rasio, Resolusi, FPS <= 60, Estimasi, Peringatan, & Deteksi Perangkat)
import { bersihkanTeksHtml } from '../lib/storage.js';
import {
  presetKualitas,
  normalisasiKualitasVideo,
  terapkanPaketCepat,
  deteksiPaketCepat,
  namaPaketCepat,
  formatBadgeKualitas,
  deteksiKemampuanPerangkat,
  estimasiEksporVideo,
  ambilKualitasGlobal,
  simpanKualitasGlobal,
  ambilOverrideTemplate,
  simpanKualitasTemplate,
  ambilKualitasEfektifTemplate,
  simpanKualitasTerakhir,
  KUALITAS_STANDAR
} from '../lib/preset-kualitas.js';
import { formatDurasiLabel } from '../lib/template-satu-klik.js';
import { bukaModal } from './modal.js';

export const IKON_GERIGI_SVG = `
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="3"></circle>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
  </svg>
`;

function renderBadgeDisarankan(aktif) {
  if (!aktif) return '';
  return `<span style="display:inline-block; font-size:0.66rem; font-weight:800; padding:0.08rem 0.35rem; border-radius:6px; background:var(--warna-sorot); color:var(--warna-sorot-teks); border:1px solid var(--warna-garis); margin-left:0.25rem; vertical-align:middle;">Disarankan</span>`;
}

export function buatPanelPemilihKualitas({
  nilaiAwal,
  rekomendasi = null,
  durasiDetik = 60,
  judulBagian = 'Preset Kualitas Video',
  onChange
}) {
  let state = normalisasiKualitasVideo(nilaiAwal || rekomendasi || KUALITAS_STANDAR, rekomendasi || KUALITAS_STANDAR);
  let paketDipilih = state.paketId || deteksiPaketCepat(state);
  const perangkat = deteksiKemampuanPerangkat();
  const rek = rekomendasi ? normalisasiKualitasVideo(rekomendasi) : null;

  const wadah = document.createElement('div');
  wadah.className = 'pemilih-kualitas-panel';
  wadah.style.cssText =
    'display:flex; flex-direction:column; gap:0.75rem; background:var(--warna-permukaan-2); border:var(--tebal-garis) solid var(--warna-garis); border-radius:var(--radius-sm); padding:0.85rem;';

  const render = () => {
    const est = estimasiEksporVideo({ ...state, durasiDetik }, perangkat);
    const labelPaket = paketDipilih === 'kustom' ? 'Kustom' : namaPaketCepat(paketDipilih);

    wadah.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
        <strong style="font-size:0.9rem;">${bersihkanTeksHtml(judulBagian)}</strong>
        <div style="display:flex; align-items:center; gap:0.35rem; flex-wrap:wrap;">
          <span class="tag-kategori tabular" data-pk-ringkasan>${formatBadgeKualitas(state)} · ${state.w}x${state.h} (${state.rasio})</span>
          <span class="tag-kategori" data-pk-paket-badge style="background:${paketDipilih === 'kustom' ? 'var(--warna-permukaan)' : 'var(--warna-aksen-2)'}; color:${paketDipilih === 'kustom' ? 'var(--warna-teks)' : '#FFFFFF'};">${bersihkanTeksHtml(labelPaket)}</span>
        </div>
      </div>

      <div>
        <div class="label-bidang" style="font-size:0.78rem; color:var(--warna-teks-sekunder); margin-bottom:0.35rem;">Paket Cepat (Sekali Klik)</div>
        <div class="daftar-chip" role="group" aria-label="Paket cepat kualitas video">
          ${presetKualitas.paketCepat
            .map((p) => {
              const aktif = paketDipilih === p.id;
              return `<button type="button" class="chip-filter" data-pk-paket="${p.id}" aria-pressed="${aktif ? 'true' : 'false'}" style="min-height:38px;">
                ${bersihkanTeksHtml(p.nama)} <span class="tabular" style="opacity:0.85; font-size:0.72rem;">(${p.resolusi}p ${p.fps}fps${p.rasio ? ` · ${p.rasio}` : ''})</span>
              </button>`;
            })
            .join('')}
          ${
            paketDipilih === 'kustom'
              ? `<span class="chip-filter" data-pk-paket-kustom aria-pressed="true" style="min-height:38px; display:inline-flex; align-items:center;">Kustom</span>`
              : ''
          }
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 190px), 1fr)); gap:0.65rem;">
        <div class="bidang">
          <span class="label-bidang" style="font-size:0.78rem;">Rasio Layar</span>
          <div style="display:flex; flex-direction:column; gap:0.3rem;">
            ${presetKualitas.rasio
              .map((r) => {
                const aktif = state.rasio === r.id;
                const isRek = rek && rek.rasio === r.id;
                return `<button type="button" class="btn btn-kecil" data-pk-rasio="${r.id}" aria-pressed="${aktif ? 'true' : 'false'}" style="justify-content:space-between; min-height:38px; text-align:left; background:${aktif ? 'var(--warna-aksen-2)' : 'var(--warna-permukaan)'}; color:${aktif ? '#FFFFFF' : 'var(--warna-teks)'};">
                  <span style="white-space:normal; line-height:1.2;">${bersihkanTeksHtml(r.label)}</span>
                  ${renderBadgeDisarankan(isRek)}
                </button>`;
              })
              .join('')}
          </div>
        </div>

        <div class="bidang">
          <span class="label-bidang" style="font-size:0.78rem;">Resolusi (Sisi Pendek)</span>
          <div style="display:flex; flex-direction:column; gap:0.3rem;">
            ${presetKualitas.resolusi
              .map((res) => {
                const aktif = state.resolusi === res.id;
                const isRek = rek && rek.resolusi === res.id;
                return `<button type="button" class="btn btn-kecil" data-pk-resolusi="${res.id}" aria-pressed="${aktif ? 'true' : 'false'}" style="justify-content:space-between; min-height:38px; text-align:left; background:${aktif ? 'var(--warna-aksen-2)' : 'var(--warna-permukaan)'}; color:${aktif ? '#FFFFFF' : 'var(--warna-teks)'};">
                  <span style="white-space:normal; line-height:1.2;">
                    ${bersihkanTeksHtml(res.label)}
                    ${res.labelPeringatan ? `<span style="display:block; font-size:0.68rem; font-weight:700; color:${aktif ? '#FEF08A' : '#B45309'};">${bersihkanTeksHtml(res.labelPeringatan)}</span>` : ''}
                  </span>
                  ${renderBadgeDisarankan(isRek)}
                </button>`;
              })
              .join('')}
          </div>
        </div>

        <div class="bidang">
          <span class="label-bidang" style="font-size:0.78rem;">Frame Rate (Maks 60 fps)</span>
          <div style="display:flex; flex-direction:column; gap:0.3rem;">
            ${presetKualitas.fps
              .filter((f) => f.nilai <= presetKualitas.fpsMaksimum)
              .map((f) => {
                const aktif = state.fps === f.nilai;
                const isRek = rek && rek.fps === f.nilai;
                return `<button type="button" class="btn btn-kecil" data-pk-fps="${f.nilai}" aria-pressed="${aktif ? 'true' : 'false'}" style="justify-content:space-between; min-height:38px; text-align:left; background:${aktif ? 'var(--warna-aksen-2)' : 'var(--warna-permukaan)'}; color:${aktif ? '#FFFFFF' : 'var(--warna-teks)'};">
                  <span style="white-space:normal; line-height:1.2;">${bersihkanTeksHtml(f.label)}</span>
                  ${renderBadgeDisarankan(isRek)}
                </button>`;
              })
              .join('')}
          </div>
        </div>
      </div>

      <div data-pk-estimasi style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; padding:0.55rem 0.7rem; background:var(--warna-permukaan); border:1.5px solid var(--warna-garis); border-radius:8px; font-size:0.8rem;">
        <span>📐 Output: <strong class="tabular">${state.w}x${state.h}</strong> · <strong class="tabular">${state.fps} fps</strong></span>
        <span class="tabular">📦 Perkiraan ukuran: <strong>${est.perkiraanUkuranLabel}</strong> · ⏱️ Estimasi render: <strong>${est.perkiraanWaktuLabel}</strong></span>
      </div>

      ${
        est.adaPeringatanBerat
          ? `<div role="alert" data-pk-peringatan-berat style="padding:0.55rem 0.75rem; border-radius:8px; border:2px solid #D97706; background:#FEF3C7; color:#78350F; font-size:0.8rem; font-weight:600; display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
              <span>⚠️ ${bersihkanTeksHtml(est.peringatanBerat)}</span>
              <button type="button" class="btn btn-kecil" data-pk-turunkan-aman style="min-height:34px; background:#FFFBEB; color:#78350F;">Turunkan ke 1080p 30fps</button>
            </div>`
          : ''
      }

      ${
        perangkat.tidakKuat
          ? `<div role="status" data-pk-info-perangkat style="padding:0.55rem 0.75rem; border-radius:8px; border:1.5px solid var(--warna-garis); background:var(--warna-permukaan); font-size:0.78rem; display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
              <span>💻 ${bersihkanTeksHtml(perangkat.pesanRekomendasi)}</span>
              ${
                perangkat.rekomendasiPaketId && paketDipilih !== perangkat.rekomendasiPaketId
                  ? `<button type="button" class="btn btn-kecil" data-pk-pakai-rek-perangkat style="min-height:34px;">Gunakan Preset Ringan</button>`
                  : ''
              }
            </div>`
          : ''
      }
    `;

    wadah.querySelectorAll('[data-pk-paket]').forEach((btn) => {
      btn.addEventListener('click', () => {
        paketDipilih = btn.dataset.pkPaket;
        state = terapkanPaketCepat(paketDipilih, state);
        render();
        onChange?.({ ...state, paketId: paketDipilih });
      });
    });

    wadah.querySelectorAll('[data-pk-rasio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state = normalisasiKualitasVideo({ ...state, rasio: btn.dataset.pkRasio, paketId: 'kustom' });
        paketDipilih = 'kustom';
        render();
        onChange?.({ ...state, paketId: 'kustom' });
      });
    });

    wadah.querySelectorAll('[data-pk-resolusi]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state = normalisasiKualitasVideo({ ...state, resolusi: Number(btn.dataset.pkResolusi), paketId: 'kustom' });
        paketDipilih = 'kustom';
        render();
        onChange?.({ ...state, paketId: 'kustom' });
      });
    });

    wadah.querySelectorAll('[data-pk-fps]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state = normalisasiKualitasVideo({ ...state, fps: Number(btn.dataset.pkFps), paketId: 'kustom' });
        paketDipilih = 'kustom';
        render();
        onChange?.({ ...state, paketId: 'kustom' });
      });
    });

    wadah.querySelector('[data-pk-turunkan-aman]')?.addEventListener('click', () => {
      state = normalisasiKualitasVideo({ rasio: state.rasio, resolusi: 1080, fps: 30 });
      paketDipilih = deteksiPaketCepat(state);
      render();
      onChange?.({ ...state, paketId: paketDipilih });
    });

    wadah.querySelector('[data-pk-pakai-rek-perangkat]')?.addEventListener('click', () => {
      if (perangkat.rekomendasiPaketId) {
        paketDipilih = perangkat.rekomendasiPaketId;
        state = terapkanPaketCepat(paketDipilih, state);
        render();
        onChange?.({ ...state, paketId: paketDipilih });
      }
    });
  };

  render();

  return {
    elemen: wadah,
    ambilNilai: () => ({ ...state, paketId: paketDipilih }),
    aturNilai: (nilaiBaru) => {
      state = normalisasiKualitasVideo(nilaiBaru, rekomendasi || KUALITAS_STANDAR);
      paketDipilih = nilaiBaru?.paketId === 'kustom' ? 'kustom' : deteksiPaketCepat(state);
      render();
    }
  };
}

// Bilah Global "Kualitas Bawaan" di bagian atas Galeri Template Siap Pakai
export function buatBilahKualitasGlobal({ onUbah }) {
  const wadah = document.createElement('div');
  wadah.id = 'bilah-kualitas-global';
  wadah.className = 'kartu';
  wadah.style.cssText = 'padding:0.85rem 1rem; margin-bottom:var(--spasi-4); display:flex; flex-direction:column; gap:0.65rem;';

  let panelTerbuka = false;
  let globalCfg = ambilKualitasGlobal();
  const perangkat = deteksiKemampuanPerangkat();

  const render = () => {
    const modeTeks = globalCfg
      ? `${formatBadgeKualitas(globalCfg)} · ${globalCfg.rasio} (${namaPaketCepat(globalCfg.paketId)})`
      : 'Rekomendasi per Template (Bawaan)';

    wadah.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.6rem;">
        <div style="display:flex; align-items:center; gap:0.55rem; flex-wrap:wrap;">
          <strong style="font-size:0.9rem;">Kualitas Bawaan</strong>
          <span class="tag-kategori tabular" id="badge-kualitas-global">${bersihkanTeksHtml(modeTeks)}</span>
          ${perangkat.tidakKuat ? `<span class="tag-kategori" style="background:#FEF3C7; color:#78350F; font-size:0.72rem;">💻 Perangkat ringan: disarankan ${perangkat.rekomendasiPaketId === 'hemat-cepat' ? 'Hemat Cepat' : 'Standar Sosmed'}</span>` : ''}
        </div>
        <div style="display:flex; align-items:center; gap:0.4rem; flex-wrap:wrap;">
          <select id="select-kualitas-global-cepat" class="select" aria-label="Pilih kualitas bawaan galeri" style="width:auto; min-height:38px; font-size:0.8rem; padding:0.35rem 0.65rem;">
            <option value="bawaan" ${!globalCfg ? 'selected' : ''}>Sesuai Rekomendasi Template</option>
            ${presetKualitas.paketCepat
              .map(
                (p) =>
                  `<option value="${p.id}" ${globalCfg && globalCfg.paketId === p.id ? 'selected' : ''}>${bersihkanTeksHtml(p.nama)} (${p.resolusi}p ${p.fps}fps${p.rasio ? ` · ${p.rasio}` : ''})</option>`
              )
              .join('')}
            ${globalCfg && globalCfg.paketId === 'kustom' ? `<option value="kustom" selected>Kustom (${formatBadgeKualitas(globalCfg)} · ${globalCfg.rasio})</option>` : ''}
          </select>
          <button type="button" class="btn btn-kecil" id="btn-toggle-kualitas-global" aria-expanded="${panelTerbuka ? 'true' : 'false'}" style="min-height:38px;">
            ${IKON_GERIGI_SVG}
            <span>${panelTerbuka ? 'Tutup Detail' : 'Atur Detail'}</span>
          </button>
        </div>
      </div>
      <div id="wadah-panel-kualitas-global" ${panelTerbuka ? '' : 'hidden'}></div>
    `;

    const sel = wadah.querySelector('#select-kualitas-global-cepat');
    sel.addEventListener('change', () => {
      const val = sel.value;
      if (val === 'bawaan') {
        globalCfg = simpanKualitasGlobal(null);
        panelTerbuka = false;
      } else if (val !== 'kustom') {
        globalCfg = simpanKualitasGlobal(terapkanPaketCepat(val, globalCfg || KUALITAS_STANDAR));
      }
      render();
      onUbah?.(globalCfg);
    });

    wadah.querySelector('#btn-toggle-kualitas-global').addEventListener('click', () => {
      panelTerbuka = !panelTerbuka;
      if (panelTerbuka && !globalCfg) {
        globalCfg = simpanKualitasGlobal(KUALITAS_STANDAR);
        onUbah?.(globalCfg);
      }
      render();
    });

    if (panelTerbuka) {
      const slotPanel = wadah.querySelector('#wadah-panel-kualitas-global');
      const panel = buatPanelPemilihKualitas({
        nilaiAwal: globalCfg || KUALITAS_STANDAR,
        durasiDetik: 60,
        judulBagian: 'Pengaturan Global Kualitas Bawaan (Berlaku untuk Semua Kartu Tanpa Override)',
        onChange: (nilaiBaru) => {
          globalCfg = simpanKualitasGlobal(nilaiBaru);
          const badge = wadah.querySelector('#badge-kualitas-global');
          if (badge) {
            badge.textContent = `${formatBadgeKualitas(globalCfg)} · ${globalCfg.rasio} (${namaPaketCepat(globalCfg.paketId)})`;
          }
          onUbah?.(globalCfg);
        }
      });
      const aksiBawah = document.createElement('div');
      aksiBawah.style.cssText = 'display:flex; justify-content:flex-end; margin-top:0.5rem;';
      aksiBawah.innerHTML = `<button type="button" class="btn btn-kecil" id="btn-reset-kualitas-global">Kembalikan ke Rekomendasi per Template</button>`;
      aksiBawah.querySelector('#btn-reset-kualitas-global').addEventListener('click', () => {
        globalCfg = simpanKualitasGlobal(null);
        panelTerbuka = false;
        render();
        onUbah?.(null);
      });
      slotPanel.append(panel.elemen, aksiBawah);
    }
  };

  render();
  return { elemen: wadah, segarkan: render };
}

// Modal Pengaturan Kualitas Khusus Satu Kartu Template
export function bukaModalKualitasTemplate(tpl, { onSimpan, onBuatSekarang } = {}) {
  const box = document.createElement('div');
  box.id = 'modal-kualitas-template';
  box.style.cssText = 'display:flex; flex-direction:column; gap:0.85rem;';

  const efektif = ambilKualitasEfektifTemplate(tpl);
  const adaOverride = Boolean(ambilOverrideTemplate(tpl.id));

  const infoAtas = document.createElement('div');
  infoAtas.style.cssText = 'display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;';
  infoAtas.innerHTML = `
    <span class="teks-sekunder" style="font-size:0.84rem;">Durasi template: <strong class="tabular">${formatDurasiLabel(tpl.durasiDetik)} (${tpl.durasiDetik} detik)</strong></span>
    <span class="tag-kategori">${adaOverride ? 'Override Khusus Template Ini' : efektif.sumber === 'global' ? 'Mengikuti Kualitas Global' : 'Rekomendasi Template'}</span>
  `;

  let nilaiSementara = normalisasiKualitasVideo(efektif);
  const panel = buatPanelPemilihKualitas({
    nilaiAwal: efektif,
    rekomendasi: tpl.kualitasBawaan || KUALITAS_STANDAR,
    durasiDetik: tpl.durasiDetik,
    judulBagian: `Kualitas untuk "${tpl.judul}"`,
    onChange: (baru) => {
      nilaiSementara = baru;
    }
  });

  const aksi = document.createElement('div');
  aksi.style.cssText = 'display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-top:0.2rem;';
  aksi.innerHTML = `
    <button type="button" class="btn btn-kecil" id="btn-kualitas-reset-template" style="min-height:40px;">Reset ke Bawaan / Global</button>
    <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
      <button type="button" class="btn btn-kecil" id="btn-kualitas-simpan" style="min-height:42px;">Simpan Preset</button>
      <button type="button" class="btn btn-utama btn-kecil" id="btn-kualitas-buat" style="min-height:42px;">Buat Sekarang</button>
    </div>
  `;

  box.append(infoAtas, panel.elemen, aksi);

  const tutup = bukaModal({
    judul: `Pengaturan Kualitas · ${tpl.judul}`,
    isiNode: box,
    lebarMaks: 720
  });

  aksi.querySelector('#btn-kualitas-reset-template').addEventListener('click', () => {
    simpanKualitasTemplate(tpl.id, null);
    tutup();
    onSimpan?.(null);
  });

  aksi.querySelector('#btn-kualitas-simpan').addEventListener('click', () => {
    const tersimpan = simpanKualitasTemplate(tpl.id, nilaiSementara);
    tutup();
    onSimpan?.(tersimpan);
  });

  aksi.querySelector('#btn-kualitas-buat').addEventListener('click', () => {
    const tersimpan = simpanKualitasTemplate(tpl.id, nilaiSementara);
    simpanKualitasTerakhir(tersimpan);
    tutup();
    onSimpan?.(tersimpan);
    onBuatSekarang?.(tpl, tersimpan);
  });
}
