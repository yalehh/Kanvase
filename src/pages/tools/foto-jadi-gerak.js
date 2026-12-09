// Tool 17: Foto Jadi Gerak (#/tool/foto-jadi-gerak)
// 44 Efek Gerak, 42 Transisi, 32 Filter, 32 Bingkai, 22 Template, Fokus Klik, Narasi Auto-Durasi, & Beat Sync BPM
import { muatKatalogVisual } from '../../lib/data-loader.js';
import { pasangPemilihGambar, simpanGambarKeGudangAset } from '../../lib/media/gambar.js';
import { bukaPemilihPustakaModal, pasangPanelPresetPengguna, ambilFavoritPustaka, toggleFavoritPustaka } from '../../lib/pustaka-bersama.js';
import { hitungTransformEfekGerak } from '../../lib/scene-provider.js';
import { daftarProyek } from '../../lib/proyek.js';
import { bersihkanTeksHtml } from '../../lib/storage.js';
import {
  unduhBlobTool,
  eksporAnimasiKeWebm,
  sisipkanMediaKeProyek,
  buatInfoPrivasiLokalHtml
} from '../../lib/media/ekspor-tool.js';
import { tampilkanToast } from '../../components/toast.js';

export async function renderFotoJadiGerak(kontainer) {
  const [katalog, proyekList] = await Promise.all([muatKatalogVisual(), daftarProyek()]);
  const efekList = katalog.efekGerak || [];
  const transisiList = katalog.transisi || [];
  const filterList = katalog.filter || [];
  const bingkaiList = katalog.bingkai || [];
  const templateList = katalog.templateFoto || [];

  const state = {
    foto: [],
    aktifIdx: 0,
    rasio: '9:16',
    bpm: 110,
    modeNarasi: false,
    waktuPlay: 0,
    sedangPutar: false,
    cariEfek: '',
    filterKelompokEfek: 'Semua',
    proyekId: proyekList[0]?.id || '',
    stikerAktif: null
  };

  let timerPutar = null;

  const hitungTotalDurasi = () =>
    Math.max(1, state.foto.reduce((s, f) => s + Math.max(1, Number(f.durasi || 4)), 0));

  const gambarItemFoto = (f) => ({
    id: f.id || `ft_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
    nama: f.nama || 'Foto',
    dataUrl: f.dataUrl,
    durasi: f.durasi || 4,
    efek: f.efek || 'gb-ken-masuk',
    transisi: f.transisi || 'pudar',
    durasiTransisi: f.durasiTransisi || 0.5,
    arahTransisi: f.arahTransisi || 'kiri',
    filterCss: f.filterCss || '',
    filterId: f.filterId || 'normal',
    bingkaiId: f.bingkaiId || 'tanpa-bingkai',
    warnaBingkai: f.warnaBingkai || '#1E1A17',
    polaroid: Boolean(f.polaroid),
    teks: f.teks || '',
    narasi: f.narasi || '',
    fokus: f.fokus || { x: 50, y: 50 },
    stikerSvg: f.stikerSvg || ''
  });

  const buatSvgPadaWaktu = (t) => {
    const w = state.rasio === '1:1' ? 400 : state.rasio === '16:9' ? 480 : 320;
    const h = state.rasio === '1:1' ? 400 : state.rasio === '16:9' ? 270 : 568;
    if (!state.foto.length) {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" height="100%"><rect width="${w}" height="${h}" fill="#FBF6EC"/><text x="${w / 2}" y="${h / 2}" text-anchor="middle" font-size="14" font-weight="700" fill="#2B2622">Unggah atau klik Pakai Foto Contoh</text></svg>`;
    }

    let kursor = 0;
    let cur = state.foto[state.foto.length - 1];
    let curIdx = state.foto.length - 1;
    let lokal = 0;
    for (let i = 0; i < state.foto.length; i++) {
      const f = state.foto[i];
      const dur = Math.max(1, Number(f.durasi || 4));
      if (t <= kursor + dur) {
        cur = f;
        curIdx = i;
        lokal = Math.max(0, t - kursor);
        break;
      }
      kursor += dur;
    }

    const p = Math.max(0, Math.min(1, lokal / Math.max(1, Number(cur.durasi || 4))));
    const efekMeta = efekList.find((x) => x.id === cur.efek);
    const tf = hitungTransformEfekGerak(cur.efek, p, w, h, cur.fokus, efekMeta?.param);
    const transP = curIdx === 0 && t < 0.05 ? 1 : Math.min(1, Math.max(0.25, lokal / Math.max(0.15, cur.durasiTransisi || 0.5)));
    const opMasuk = curIdx > 0 && cur.transisi.includes('pudar') ? transP : 1;
    const txTrans = curIdx > 0 && cur.transisi.includes('geser') ? (1 - transP) * w * 0.25 : 0;

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" height="100%">
        <rect width="${w}" height="${h}" fill="${cur.warnaBingkai || '#1E1A17'}"/>
        <g opacity="${opMasuk.toFixed(2)}" transform="translate(${txTrans.toFixed(1)}, 0)">
          <g transform="translate(${(w / 2 + tf.tx).toFixed(1)}, ${(h / 2 + tf.ty).toFixed(1)}) rotate(${tf.rot.toFixed(2)}) scale(${tf.skala.toFixed(3)}) translate(${-w / 2}, ${-h / 2})" style="${cur.filterCss && cur.filterCss !== 'none' ? `filter:${cur.filterCss}` : ''}">
            <image href="${cur.dataUrl}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>
          </g>
        </g>
        ${cur.polaroid ? `<rect x="14" y="14" width="${w - 28}" height="${h - 44}" fill="none" stroke="#FFFFFF" stroke-width="14"/>` : ''}
        <circle cx="${((cur.fokus?.x ?? 50) / 100) * w}" cy="${((cur.fokus?.y ?? 50) / 100) * h}" r="8" fill="none" stroke="#F6C85F" stroke-width="2" stroke-dasharray="3 2" opacity="0.65"/>
        ${cur.stikerSvg ? `<g transform="translate(${w - 64}, 24) scale(0.75)">${cur.stikerSvg}</g>` : ''}
        ${
          cur.teks
            ? `<g transform="translate(${w / 2}, ${h * 0.85})">
                <rect x="${-w * 0.42}" y="-20" width="${w * 0.84}" height="40" rx="10" fill="#F6C85F" stroke="#2B2622" stroke-width="2"/>
                <text x="0" y="5" text-anchor="middle" font-size="14" font-weight="800" fill="#2B2622">${bersihkanTeksHtml(cur.teks.slice(0, 38))}</text>
              </g>`
            : ''
        }
      </svg>
    `;
  };

  kontainer.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:1rem;">
      ${buatInfoPrivasiLokalHtml()}
      <div id="fjg-pemilih"></div>

      <div class="grid-2" style="align-items:start;">
        <div class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
            <h3>Pratinjau Kanvas</h3>
            <div style="display:flex; gap:0.35rem; align-items:center;">
              <select id="fjg-rasio" class="select" style="width:auto; padding:0.3rem 0.5rem;">
                <option value="9:16">9:16 Vertikal</option>
                <option value="1:1">1:1 Persegi</option>
                <option value="16:9">16:9 Lanskap</option>
              </select>
              <button type="button" class="btn btn-utama btn-kecil" id="fjg-putar">▶ Putar</button>
            </div>
          </div>

          <div id="fjg-kanvas" title="Klik kanvas untuk menandai titik fokus gerak" style="max-width:300px; width:100%; margin:0 auto; aspect-ratio:9/16; border:2px solid var(--warna-garis); border-radius:12px; overflow:hidden; cursor:crosshair; background:#1E1A17;"></div>
          <p class="teks-sekunder" style="font-size:0.76rem; text-align:center;">Klik area foto di atas untuk memindahkan titik fokus Zoom/Pan.</p>

          <div style="display:flex; align-items:center; gap:0.5rem;">
            <input id="fjg-scrubber" type="range" min="0" max="10" step="0.1" value="0" style="flex:1;" />
            <span id="fjg-waktu-teks" style="font-size:0.78rem; font-weight:700; min-width:70px; text-align:right;">0.0 / 0.0 dtk</span>
          </div>

          <div style="border-top:2px solid var(--warna-garis); padding-top:0.65rem;">
            <strong style="font-size:0.84rem;">Urutan Foto (Klik untuk edit, pakai ◀ ▶ untuk geser):</strong>
            <div id="fjg-daftar-foto" style="display:flex; gap:0.5rem; overflow-x:auto; padding:0.5rem 0;"></div>
          </div>
        </div>

        <div class="kartu" style="display:flex; flex-direction:column; gap:0.8rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
            <h3>Properti & Katalog Efek</h3>
            <button type="button" class="btn btn-kecil btn-sorot" id="fjg-acak-semua">🎲 Acak Gaya</button>
          </div>

          <div class="bidang">
            <label class="label-bidang" for="fjg-template">Template Cepat (${templateList.length} pilihan)</label>
            <select id="fjg-template" class="select">
              <option value="">-- Terapkan template ke semua foto --</option>
              ${templateList.map((t) => `<option value="${t.id}">${bersihkanTeksHtml(t.nama)} (${t.kategori})</option>`).join('')}
            </select>
          </div>

          <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:flex-end; padding:0.55rem; border:1.5px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2);">
            <div class="bidang" style="flex:1; min-width:120px;">
              <label class="label-bidang" for="fjg-bpm">Sinkron Ketukan Musik (BPM)</label>
              <input id="fjg-bpm" type="number" class="input" value="110" min="60" max="180" />
            </div>
            <button type="button" class="btn btn-kecil btn-sekunder" id="fjg-cocok-bpm">🎵 Cocokkan dengan Musik</button>
          </div>

          <div id="fjg-properti-foto"></div>

          <div style="display:flex; gap:0.45rem; flex-wrap:wrap; border-top:2px solid var(--warna-garis); padding-top:0.75rem;">
            <select id="fjg-proyek" class="select" style="flex:1; min-width:160px;">
              <option value="">(Buat Proyek Baru jika dipakai)</option>
              ${proyekList.map((p) => `<option value="${p.id}" ${state.proyekId === p.id ? 'selected' : ''}>${bersihkanTeksHtml(p.judul)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-utama btn-kecil" id="fjg-pakai-proyek">✓ Pakai di Proyek</button>
            <button type="button" class="btn btn-kecil" id="fjg-simpan-aset">💾 Simpan Aset</button>
            <button type="button" class="btn btn-sekunder btn-kecil" id="fjg-ekspor-video">⬇ Ekspor Video WebM</button>
          </div>

          <div id="fjg-preset-panel"></div>
        </div>
      </div>
    </div>
  `;

  const renderKanvas = () => {
    const kEl = kontainer.querySelector('#fjg-kanvas');
    kEl.style.aspectRatio = state.rasio.replace(':', '/');
    kEl.innerHTML = buatSvgPadaWaktu(state.waktuPlay);
    const total = hitungTotalDurasi();
    const scrub = kontainer.querySelector('#fjg-scrubber');
    scrub.max = String(total);
    scrub.value = String(Math.min(total, state.waktuPlay));
    kontainer.querySelector('#fjg-waktu-teks').textContent = `${state.waktuPlay.toFixed(1)} / ${total.toFixed(1)} dtk`;
  };

  const renderDaftarFoto = () => {
    const el = kontainer.querySelector('#fjg-daftar-foto');
    if (!state.foto.length) {
      el.innerHTML = `<span class="teks-sekunder" style="font-size:0.8rem;">Belum ada foto. Unggah beberapa foto atau klik "Pakai Foto Contoh" di atas.</span>`;
      return;
    }
    el.innerHTML = state.foto
      .map(
        (f, i) => `
      <div class="kartu" style="padding:0.4rem; min-width:112px; flex-shrink:0; border-color:${i === state.aktifIdx ? 'var(--warna-aksen)' : 'var(--warna-garis)'}; background:${i === state.aktifIdx ? 'var(--warna-sorot)' : 'var(--warna-permukaan)'};">
        <button type="button" data-fjg-pilih="${i}" style="border:none; background:none; padding:0; cursor:pointer; width:100%; text-align:left;">
          <img src="${f.dataUrl}" alt="${bersihkanTeksHtml(f.nama)}" style="width:100%; height:64px; object-fit:cover; border-radius:6px;" />
          <div style="font-size:0.72rem; font-weight:700; margin-top:0.25rem;">#${i + 1} · ${f.durasi}s</div>
        </button>
        <div style="display:flex; justify-content:space-between; margin-top:0.25rem; gap:0.2rem;">
          <button type="button" class="btn btn-kecil" style="padding:0.1rem 0.35rem;" data-fjg-geser="${i}:-1" ${i === 0 ? 'disabled' : ''}>◀</button>
          <button type="button" class="btn btn-kecil" style="padding:0.1rem 0.35rem;" data-fjg-geser="${i}:1" ${i === state.foto.length - 1 ? 'disabled' : ''}>▶</button>
          <button type="button" class="btn btn-kecil btn-bahaya" style="padding:0.1rem 0.35rem;" data-fjg-hapus="${i}">✕</button>
        </div>
      </div>
    `
      )
      .join('');

    el.querySelectorAll('[data-fjg-pilih]').forEach((b) => {
      b.addEventListener('click', () => {
        state.aktifIdx = Number(b.dataset.fjgPilih);
        renderDaftarFoto();
        renderPropertiFoto();
        // Lompat ke awal foto terpilih
        let acc = 0;
        for (let j = 0; j < state.aktifIdx; j++) acc += Number(state.foto[j].durasi || 4);
        state.waktuPlay = acc + 0.2;
        renderKanvas();
      });
    });

    el.querySelectorAll('[data-fjg-geser]').forEach((b) => {
      b.addEventListener('click', () => {
        const [idxStr, arahStr] = b.dataset.fjgGeser.split(':');
        const i = Number(idxStr);
        const j = i + Number(arahStr);
        if (j < 0 || j >= state.foto.length) return;
        const temp = state.foto[i];
        state.foto[i] = state.foto[j];
        state.foto[j] = temp;
        state.aktifIdx = j;
        renderDaftarFoto();
        renderKanvas();
      });
    });

    el.querySelectorAll('[data-fjg-hapus]').forEach((b) => {
      b.addEventListener('click', () => {
        state.foto.splice(Number(b.dataset.fjgHapus), 1);
        state.aktifIdx = Math.max(0, Math.min(state.aktifIdx, state.foto.length - 1));
        renderDaftarFoto();
        renderPropertiFoto();
        renderKanvas();
      });
    });
  };

  const renderPropertiFoto = () => {
    const wadah = kontainer.querySelector('#fjg-properti-foto');
    const f = state.foto[state.aktifIdx];
    if (!f) {
      wadah.innerHTML = `<p class="teks-sekunder" style="font-size:0.84rem;">Pilih foto untuk mengatur efek gerak (${efekList.length}), transisi (${transisiList.length}), filter (${filterList.length}), dan teks layar.</p>`;
      return;
    }

    const favEfek = ambilFavoritPustaka('efek-gerak');
    const efekTersaring = efekList.filter((e) => {
      const kat = e.kategori || e.kelompok || 'Gerak';
      const c1 = !state.cariEfek || e.nama.toLowerCase().includes(state.cariEfek);
      const c2 = state.filterKelompokEfek === 'Semua' || (state.filterKelompokEfek === 'Favorit' ? favEfek.has(e.id) : kat === state.filterKelompokEfek);
      return c1 && c2;
    });

    wadah.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:0.65rem;">
        <div class="grid-2">
          <div class="bidang">
            <label class="label-bidang" for="fjg-dur">Durasi Foto (dtk)</label>
            <input id="fjg-dur" type="number" class="input" min="1" max="30" step="0.5" value="${f.durasi}" />
          </div>
          <div class="bidang">
            <label class="label-bidang" for="fjg-teks">Teks Layar Foto</label>
            <input id="fjg-teks" class="input" value="${bersihkanTeksHtml(f.teks)}" placeholder="Contoh: Momen terbaik..." />
          </div>
        </div>

        <div class="bidang">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <label class="label-bidang" for="fjg-narasi">Mode Foto dengan Narasi (auto-durasi kata)</label>
            <button type="button" class="btn btn-kecil" id="fjg-hitung-narasi">⏱ Hitung Durasi dari Narasi</button>
          </div>
          <textarea id="fjg-narasi" class="textarea" rows="2" placeholder="Tulis narasi untuk foto ini agar durasinya pas...">${bersihkanTeksHtml(f.narasi)}</textarea>
        </div>

        <div class="bidang">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem;">
            <label class="label-bidang" for="fjg-efek">Efek Gerak (${efekList.length} pilihan)</label>
            <button type="button" class="btn btn-kecil" id="fjg-fav-efek">${favEfek.has(f.efek) ? '⭐ Favorit' : '☆ Favoritkan'}</button>
          </div>
          <div style="display:flex; gap:0.35rem; margin-bottom:0.35rem;">
            <input id="fjg-cari-efek" class="input" placeholder="Cari efek gerak..." value="${bersihkanTeksHtml(state.cariEfek)}" />
            <select id="fjg-kat-efek" class="select" style="width:auto;">
              <option value="Semua">Semua</option>
              <option value="Favorit">Favorit</option>
              ${[...new Set(efekList.map((x) => x.kategori || x.kelompok || 'Gerak'))].map((k) => `<option value="${k}" ${state.filterKelompokEfek === k ? 'selected' : ''}>${k}</option>`).join('')}
            </select>
          </div>
          <select id="fjg-efek" class="select">
            ${efekTersaring.map((e) => `<option value="${e.id}" ${f.efek === e.id ? 'selected' : ''}>${e.nama} (${e.kategori || e.kelompok || 'Gerak'})</option>`).join('')}
          </select>
        </div>

        <div class="grid-2">
          <div class="bidang">
            <label class="label-bidang" for="fjg-transisi">Transisi (${transisiList.length})</label>
            <select id="fjg-transisi" class="select">
              ${transisiList.map((t) => `<option value="${t.id}" ${f.transisi === t.id ? 'selected' : ''}>${t.nama}</option>`).join('')}
            </select>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="fjg-filter">Filter Warna (${filterList.length})</label>
            <select id="fjg-filter" class="select">
              ${filterList.map((fl) => `<option value="${fl.id}" ${f.filterId === fl.id ? 'selected' : ''}>${fl.nama}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="grid-2">
          <div class="bidang">
            <label class="label-bidang" for="fjg-bingkai">Bingkai & Latar (${bingkaiList.length})</label>
            <select id="fjg-bingkai" class="select">
              ${bingkaiList.map((b) => `<option value="${b.id}" ${f.bingkaiId === b.id ? 'selected' : ''}>${b.nama}</option>`).join('')}
            </select>
          </div>
          <div style="display:flex; align-items:flex-end; gap:0.4rem;">
            <button type="button" class="btn btn-kecil" id="fjg-stiker-btn">✨ Tambah Stiker Ikon</button>
            ${f.stikerSvg ? `<button type="button" class="btn btn-kecil btn-bahaya" id="fjg-hapus-stiker">Hapus Stiker</button>` : ''}
          </div>
        </div>
      </div>
    `;

    wadah.querySelector('#fjg-dur').addEventListener('change', (e) => {
      f.durasi = Math.max(1, Number(e.target.value || 4));
      renderDaftarFoto();
      renderKanvas();
    });
    wadah.querySelector('#fjg-teks').addEventListener('input', (e) => {
      f.teks = e.target.value;
      renderKanvas();
    });
    wadah.querySelector('#fjg-narasi').addEventListener('input', (e) => {
      f.narasi = e.target.value;
    });
    wadah.querySelector('#fjg-hitung-narasi').addEventListener('click', () => {
      const kata = f.narasi.trim().split(/\s+/).filter(Boolean).length;
      if (!kata) {
        tampilkanToast('Isi teks narasi terlebih dahulu.', 'peringatan');
        return;
      }
      f.durasi = Math.max(2, Math.round((kata / 2.2) * 2) / 2);
      wadah.querySelector('#fjg-dur').value = String(f.durasi);
      renderDaftarFoto();
      renderKanvas();
      tampilkanToast(`Durasi disesuaikan ke ${f.durasi} detik untuk ${kata} kata.`, 'sukses');
    });
    wadah.querySelector('#fjg-cari-efek').addEventListener('input', (e) => {
      state.cariEfek = e.target.value.trim().toLowerCase();
      renderPropertiFoto();
    });
    wadah.querySelector('#fjg-kat-efek').addEventListener('change', (e) => {
      state.filterKelompokEfek = e.target.value;
      renderPropertiFoto();
    });
    wadah.querySelector('#fjg-efek').addEventListener('change', (e) => {
      f.efek = e.target.value;
      renderKanvas();
    });
    wadah.querySelector('#fjg-fav-efek').addEventListener('click', () => {
      toggleFavoritPustaka('efek-gerak', f.efek);
      renderPropertiFoto();
    });
    wadah.querySelector('#fjg-transisi').addEventListener('change', (e) => {
      f.transisi = e.target.value;
      renderKanvas();
    });
    wadah.querySelector('#fjg-filter').addEventListener('change', (e) => {
      const fl = filterList.find((x) => x.id === e.target.value);
      f.filterId = fl?.id || 'normal';
      const css = fl?.cssFilter || fl?.css || '';
      f.filterCss = css === 'none' ? '' : css;
      renderKanvas();
    });
    wadah.querySelector('#fjg-bingkai').addEventListener('change', (e) => {
      const b = bingkaiList.find((x) => x.id === e.target.value);
      f.bingkaiId = b?.id || 'tanpa-bingkai';
      f.warnaBingkai = b?.warnaLatar || b?.warna || '#1E1A17';
      f.polaroid = f.bingkaiId.includes('polaroid');
      renderKanvas();
    });
    wadah.querySelector('#fjg-stiker-btn').addEventListener('click', () => {
      bukaPemilihPustakaModal({
        tabAwal: 'ikon',
        onPilihIkon: (ikon) => {
          const inner = String(ikon.svg || '').replace(/^<svg[^>]*>/i, '').replace(/<\/svg>\s*$/i, '');
          f.stikerSvg = `<g style="color:${ikon.warnaDefault || '#E4572E'}; stroke:#2B2622;" stroke-width="2">${inner}</g>`;
          renderPropertiFoto();
          renderKanvas();
        }
      });
    });
    wadah.querySelector('#fjg-hapus-stiker')?.addEventListener('click', () => {
      f.stikerSvg = '';
      renderPropertiFoto();
      renderKanvas();
    });
  };

  pasangPemilihGambar(kontainer.querySelector('#fjg-pemilih'), {
    multi: true,
    label: 'Tambahkan Satu atau Banyak Foto',
    onPilih: (hasil) => {
      const baru = (Array.isArray(hasil) ? hasil : [hasil]).map((item, idx) =>
        gambarItemFoto({
          ...item,
          efek: efekList[(state.foto.length + idx) % Math.max(1, efekList.length)]?.id || 'gb-ken-masuk'
        })
      );
      state.foto.push(...baru);
      if (state.foto.length === baru.length) state.aktifIdx = 0;
      renderDaftarFoto();
      renderPropertiFoto();
      renderKanvas();
      tampilkanToast(`${baru.length} foto ditambahkan ke linimasa!`, 'sukses');
    }
  });

  kontainer.querySelector('#fjg-kanvas').addEventListener('click', (e) => {
    const f = state.foto[state.aktifIdx];
    if (!f) return;
    const rect = e.currentTarget.getBoundingClientRect();
    f.fokus = {
      x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
      y: Math.round(((e.clientY - rect.top) / rect.height) * 100)
    };
    renderKanvas();
    tampilkanToast(`Titik fokus diatur ke (${f.fokus.x}%, ${f.fokus.y}%).`);
  });

  kontainer.querySelector('#fjg-rasio').addEventListener('change', (e) => {
    state.rasio = e.target.value;
    renderKanvas();
  });

  kontainer.querySelector('#fjg-scrubber').addEventListener('input', (e) => {
    state.waktuPlay = Number(e.target.value || 0);
    renderKanvas();
  });

  kontainer.querySelector('#fjg-putar').addEventListener('click', () => {
    if (!state.foto.length) return;
    if (state.sedangPutar) {
      clearInterval(timerPutar);
      state.sedangPutar = false;
      kontainer.querySelector('#fjg-putar').textContent = '▶ Putar';
      return;
    }
    state.sedangPutar = true;
    kontainer.querySelector('#fjg-putar').textContent = '⏸ Jeda';
    const total = hitungTotalDurasi();
    timerPutar = setInterval(() => {
      state.waktuPlay += 0.1;
      if (state.waktuPlay >= total) state.waktuPlay = 0;
      renderKanvas();
    }, 100);
  });

  kontainer.querySelector('#fjg-template').addEventListener('change', (e) => {
    const tpl = templateList.find((x) => x.id === e.target.value);
    if (!tpl || !state.foto.length) return;
    state.foto.forEach((f, idx) => {
      f.durasi = tpl.durasiPerFoto || 3;
      f.efek = tpl.efekGerak || efekList[(idx * 3) % efekList.length]?.id || 'gb-ken-masuk';
      f.transisi = tpl.transisi || 'pudar';
      const fl = filterList.find((x) => x.id === tpl.filterId);
      if (fl) {
        f.filterId = fl.id;
        f.filterCss = fl.cssFilter === 'none' ? '' : (fl.cssFilter || '');
      }
      const b = bingkaiList.find((x) => x.id === tpl.bingkaiId);
      if (b) {
        f.bingkaiId = b.id;
        f.warnaBingkai = b.warnaLatar || '#1E1A17';
        f.polaroid = b.id.includes('polaroid');
      }
    });
    renderDaftarFoto();
    renderPropertiFoto();
    renderKanvas();
    tampilkanToast(`Template "${tpl.nama}" diterapkan ke seluruh foto!`, 'sukses');
  });

  kontainer.querySelector('#fjg-cocok-bpm').addEventListener('click', () => {
    const bpm = Math.max(60, Math.min(180, Number(kontainer.querySelector('#fjg-bpm').value || 110)));
    const barDetik = Number(((60 / bpm) * 4).toFixed(2));
    state.foto.forEach((f) => {
      f.durasi = Math.max(1.5, barDetik);
    });
    renderDaftarFoto();
    renderPropertiFoto();
    renderKanvas();
    tampilkanToast(`Durasi disinkronkan ke ${barDetik} dtk/foto (${bpm} BPM, 4 ketukan).`, 'sukses');
  });

  kontainer.querySelector('#fjg-acak-semua').addEventListener('click', () => {
    if (!state.foto.length) {
      tampilkanToast('Tambahkan foto terlebih dahulu.', 'peringatan');
      return;
    }
    state.foto.forEach((f) => {
      f.efek = efekList[Math.floor(Math.random() * efekList.length)]?.id || 'gb-ken-masuk';
      f.transisi = transisiList[Math.floor(Math.random() * transisiList.length)]?.id || 'pudar';
      const fl = filterList[Math.floor(Math.random() * filterList.length)];
      if (fl) { f.filterId = fl.id; f.filterCss = fl.cssFilter === 'none' ? '' : (fl.cssFilter || ''); }
    });
    renderPropertiFoto();
    renderKanvas();
    tampilkanToast('Efek gerak & filter diacak!', 'sukses');
  });

  kontainer.querySelector('#fjg-proyek').addEventListener('change', (e) => {
    state.proyekId = e.target.value;
  });

  kontainer.querySelector('#fjg-pakai-proyek').addEventListener('click', async () => {
    if (!state.foto.length) {
      tampilkanToast('Tambahkan minimal 1 foto sebelum menyisipkan ke proyek.', 'peringatan');
      return;
    }
    const item = {
      id: `sld_${Date.now().toString(36)}`,
      judul: `Slideshow ${state.foto.length} Foto`,
      foto: state.foto
    };
    const { proyek } = await sisipkanMediaKeProyek({
      proyekId: state.proyekId,
      jenis: 'slideshow',
      item,
      judulScene: 'Slideshow Foto Bergerak',
      durasi: hitungTotalDurasi(),
      narasi: state.foto.map((x) => x.narasi || x.teks).filter(Boolean).join('. ') || 'Cerita lewat rangkaian foto.'
    });
    tampilkanToast(`Disisipkan ke proyek "${proyek.judul}"!`, 'sukses');
  });

  kontainer.querySelector('#fjg-simpan-aset').addEventListener('click', async () => {
    const f = state.foto[state.aktifIdx];
    if (!f) return;
    await simpanGambarKeGudangAset({
      nama: `Foto Gerak - ${f.nama}`,
      dataUrl: f.dataUrl,
      jenis: 'gambar',
      koleksi: 'Foto Jadi Gerak',
      tag: ['foto-gerak', f.efek],
      dibuatDariTool: 'foto-jadi-gerak'
    });
    tampilkanToast('Foto disimpan ke Gudang Aset!', 'sukses');
  });

  kontainer.querySelector('#fjg-ekspor-video').addEventListener('click', async () => {
    if (!state.foto.length) {
      tampilkanToast('Tambahkan foto terlebih dahulu.', 'peringatan');
      return;
    }
    tampilkanToast('Merender video Foto Jadi Gerak...', 'info');
    try {
      const w = state.rasio === '1:1' ? 720 : state.rasio === '16:9' ? 960 : 540;
      const h = state.rasio === '1:1' ? 720 : state.rasio === '16:9' ? 540 : 960;
      const blob = await eksporAnimasiKeWebm({
        durasi: Math.min(20, hitungTotalDurasi()),
        fps: 24,
        w,
        h,
        buatSvgPadaWaktu: (t) => buatSvgPadaWaktu(t)
      });
      unduhBlobTool(blob, `foto-jadi-gerak-${Date.now()}.webm`);
      tampilkanToast('Video WebM berhasil diekspor!', 'sukses');
    } catch (err) {
      tampilkanToast(err.message, 'galat');
    }
  });

  pasangPanelPresetPengguna(kontainer.querySelector('#fjg-preset-panel'), {
    jenis: 'foto-jadi-gerak',
    ambilKonfig: () => {
      const f = state.foto[state.aktifIdx];
      return f ? { efek: f.efek, transisi: f.transisi, filterId: f.filterId, filterCss: f.filterCss, bingkaiId: f.bingkaiId } : {};
    },
    terapkanKonfig: (cfg) => {
      const f = state.foto[state.aktifIdx];
      if (!f || !cfg) return;
      Object.assign(f, cfg);
      renderPropertiFoto();
      renderKanvas();
    }
  });

  renderDaftarFoto();
  renderPropertiFoto();
  renderKanvas();

  return () => clearInterval(timerPutar);
}
