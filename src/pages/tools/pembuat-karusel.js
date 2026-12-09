// Tool 30: Pembuat Karusel (#/tool/pembuat-karusel)
// Rasio 1:1, 4:5, 9:16, 16:9; 3–20 slide; AI/Demo; 42 Template, 32 Gaya, 26 Tata Letak; Pemeriksa Kata & Kontras AA; Ekspor PNG/ZIP/PDF/WebM/Scene
import { muatKatalogVisual, ambilDataSinkron } from '../../lib/data-loader.js';
import { panggilAI } from '../../lib/ai.js';
import { cekKontrasWarna } from '../../lib/ekspor/prompt-thumbnail.js';
import {
  bukaPemilihPustakaModal,
  ambilBrandAktif,
  pasangPanelPresetPengguna,
  pastikanFontTersedia
} from '../../lib/pustaka-bersama.js';
import { renderTokohSvg } from '../../lib/tokoh/rig.js';
import { daftarProyek } from '../../lib/proyek.js';
import { bersihkanTeksHtml } from '../../lib/storage.js';
import {
  unduhBlobTool,
  renderSvgKeBlob,
  eksporSvgListKeZip,
  buatPdfDariSvgList,
  eksporAnimasiKeWebm,
  sisipkanMediaKeProyek,
  buatInfoPrivasiLokalHtml
} from '../../lib/media/ekspor-tool.js';
import { tampilkanToast } from '../../components/toast.js';

function dimensiKarusel(rasio) {
  if (rasio === '4:5') return { w: 432, h: 540, ew: 1080, eh: 1350 };
  if (rasio === '9:16') return { w: 320, h: 568, ew: 1080, eh: 1920 };
  if (rasio === '16:9') return { w: 512, h: 288, ew: 1920, eh: 1080 };
  return { w: 440, h: 440, ew: 1080, eh: 1080 };
}

export async function renderPembuatKarusel(kontainer) {
  const [katalog, proyekList, brandAktif] = await Promise.all([
    muatKatalogVisual(),
    daftarProyek(),
    ambilBrandAktif()
  ]);

  const templateList = katalog.templateKarusel || [];
  const gayaList = katalog.gayaKarusel || [];
  const layoutSlideList = katalog.tataLetakSlide || [];
  const fontList = katalog.fontPustaka || [];
  const tokohList = ambilDataSinkron('katalog-tokoh')?.slice(0, 20) || [];

  const buatSlide = (idx, judul = 'Poin Penting', isi = 'Tulis penjelasan ringkas di sini agar mudah dibaca dalam sekali lirik.') => ({
    id: `sld_${Date.now().toString(36)}_${idx}`,
    judul,
    isi,
    layoutId: layoutSlideList[idx % Math.max(1, layoutSlideList.length)]?.id || 'tsl-judul-tengah',
    latar: brandAktif?.warnaLatar || '#FBF6EC',
    warnaTeks: '#2B2622',
    warnaAksen: brandAktif?.warnaUtama || '#E4572E',
    font: brandAktif?.fontJudul || 'Bricolage Grotesque',
    tampilTokoh: idx === 0 || idx === 3,
    tokohIdx: idx % Math.max(1, tokohList.length),
    ikonSvg: '',
    tampilWatermark: Boolean(brandAktif),
    watermarkTeks: brandAktif?.nama ? `@${brandAktif.nama.toLowerCase().replace(/\s+/g, '')}` : '@kanvascerita'
  });

  const state = {
    rasio: '4:5',
    templateId: templateList[0]?.id || 'krs-tpl-1',
    gayaId: gayaList[0]?.id || 'krs-gaya-1',
    aktifIdx: 0,
    proyekId: proyekList[0]?.id || '',
    slides: [
      buatSlide(0, '5 Kebiasaan Kreator yang Bikin Konten Konsisten', 'Geser ke kanan untuk rangkuman cepat yang langsung bisa diterapkan →'),
      buatSlide(1, '1. Siapkan Bank Ide Seminggu Sekali', 'Kumpulkan 10 topik dalam 15 menit agar tidak bingung saat hari rekam tiba.'),
      buatSlide(2, '2. Tulis Hook 3 Detik Pertama', 'Gunakan pertanyaan mengejutkan atau fakta singkat sebelum masuk isi materi.'),
      buatSlide(3, '3. Simpan & Coba Hari Ini!', 'Bagikan karusel ini ke timmu dan tulis tips andalanmu di komentar.')
    ]
  };

  const renderSlideSvg = (s, idx, total) => {
    const { w, h } = dimensiKarusel(state.rasio);
    const pad = 26;
    const tokoh = tokohList[s.tokohIdx % Math.max(1, tokohList.length)];
    const kata = `${s.judul} ${s.isi}`.trim().split(/\s+/).filter(Boolean);
    const barisIsi = [];
    let cur = '';
    for (const k of (s.isi || '').split(/\s+/)) {
      if ((cur + ' ' + k).trim().length > 34) {
        if (cur) barisIsi.push(cur);
        cur = k;
      } else {
        cur = (cur + ' ' + k).trim();
      }
    }
    if (cur) barisIsi.push(cur);

    const judulBaris = [];
    let jCur = '';
    for (const k of (s.judul || '').split(/\s+/)) {
      if ((jCur + ' ' + k).trim().length > 22) {
        if (jCur) judulBaris.push(jCur);
        jCur = k;
      } else {
        jCur = (jCur + ' ' + k).trim();
      }
    }
    if (jCur) judulBaris.push(jCur);

    const tokohEl =
      s.tampilTokoh && tokoh
        ? `<g transform="translate(${w - 78}, ${h - 102}) scale(0.56)">${renderTokohSvg(tokoh, { pose: idx === 0 ? 'melambai' : 'tunjuk', ekspresi: 'senang' })}</g>`
        : '';

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" height="100%">
        <rect width="${w}" height="${h}" fill="${s.latar}"/>
        <rect x="14" y="14" width="${w - 28}" height="${h - 28}" rx="18" fill="none" stroke="${s.warnaTeks}" stroke-width="3"/>
        <rect x="${pad}" y="${pad}" width="72" height="28" rx="8" fill="${s.warnaAksen}" stroke="${s.warnaTeks}" stroke-width="2"/>
        <text x="${pad + 36}" y="${pad + 19}" text-anchor="middle" font-size="12" font-weight="800" fill="#FFFFFF">${idx + 1} / ${total}</text>
        ${s.ikonSvg ? `<g transform="translate(${w - pad - 48}, ${pad - 4})">${s.ikonSvg}</g>` : ''}

        <g transform="translate(${pad}, ${Math.round(h * 0.25)})">
          ${judulBaris
            .slice(0, 3)
            .map(
              (ln, li) =>
                `<text x="0" y="${li * 32}" font-family="${s.font}, sans-serif" font-size="25" font-weight="900" fill="${s.warnaTeks}">${bersihkanTeksHtml(ln)}</text>`
            )
            .join('')}
        </g>

        <g transform="translate(${pad}, ${Math.round(h * 0.49)})">
          ${barisIsi
            .slice(0, 6)
            .map(
              (ln, li) =>
                `<text x="0" y="${li * 22}" font-family="Plus Jakarta Sans, sans-serif" font-size="15" font-weight="600" fill="${s.warnaTeks}" opacity="0.9">${bersihkanTeksHtml(ln)}</text>`
            )
            .join('')}
        </g>

        ${tokohEl}

        ${s.tampilWatermark ? `<text x="${pad}" y="${h - pad}" font-size="12" font-weight="700" fill="${s.warnaTeks}" opacity="0.65">${bersihkanTeksHtml(s.watermarkTeks)}</text>` : ''}
        ${
          idx < total - 1
            ? `<text x="${w - pad}" y="${h - pad}" text-anchor="end" font-size="13" font-weight="800" fill="${s.warnaAksen}">Geser →</text>`
            : `<text x="${w - pad}" y="${h - pad}" text-anchor="end" font-size="13" font-weight="800" fill="${s.warnaAksen}">Simpan 💾</text>`
        }
        ${kata.length > 45 ? `<rect x="14" y="14" width="${w - 28}" height="8" fill="#E4572E"/>` : ''}
      </svg>
    `;
  };

  kontainer.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:1rem;">
      ${buatInfoPrivasiLokalHtml()}
      <div class="grid-2" style="align-items:start;">
        <div class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
            <h3>Pratinjau Slide (${state.slides.length} slide)</h3>
            <select id="krs-rasio" class="select" style="width:auto; padding:0.3rem 0.5rem;">
              <option value="4:5" selected>4:5 Feed IG (1080×1350)</option>
              <option value="1:1">1:1 Persegi (1080×1080)</option>
              <option value="9:16">9:16 Vertikal (1080×1920)</option>
              <option value="16:9">16:9 Lanskap (1920×1080)</option>
            </select>
          </div>

          <div id="krs-kanvas" style="max-width:340px; width:100%; margin:0 auto; border:2px solid var(--warna-garis); border-radius:12px; overflow:hidden;"></div>
          <div id="krs-pemeriksa" style="padding:0.5rem 0.7rem; border:1.5px solid var(--warna-garis); border-radius:10px; font-size:0.8rem;"></div>

          <div style="display:flex; gap:0.35rem; flex-wrap:wrap; justify-content:center;">
            <button type="button" class="btn btn-kecil" id="krs-dl-png">⬇ Slide PNG</button>
            <button type="button" class="btn btn-utama btn-kecil" id="krs-dl-zip">⬇ Semua Slide (.zip)</button>
            <button type="button" class="btn btn-kecil" id="krs-dl-pdf">⬇ PDF Multi-Halaman</button>
            <button type="button" class="btn btn-sekunder btn-kecil" id="krs-dl-webm">⬇ Video Slide (.webm)</button>
          </div>
        </div>

        <div class="kartu" style="display:flex; flex-direction:column; gap:0.8rem;">
          <div style="border:1.5px solid var(--warna-garis); border-radius:10px; padding:0.65rem; background:var(--warna-permukaan-2);">
            <label class="label-bidang" for="krs-ai-topik">Ubah Topik / Naskah Jadi Slide Otomatis (AI / Mode Demo)</label>
            <div style="display:flex; gap:0.4rem; margin-top:0.3rem;">
              <input id="krs-ai-topik" class="input" placeholder="Contoh: 5 cara hemat kuota & baterai saat merekam video" />
              <button type="button" class="btn btn-kecil btn-sorot" id="krs-ai-btn">✨ Buat Slide</button>
            </div>
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
            <div id="krs-tab-slides" style="display:flex; gap:0.3rem; flex-wrap:wrap;"></div>
            <div style="display:flex; gap:0.3rem;">
              <button type="button" class="btn btn-kecil" id="krs-tambah">+ Slide</button>
              <button type="button" class="btn btn-kecil" id="krs-duplikat">⧉ Duplikat</button>
              <button type="button" class="btn btn-kecil btn-bahaya" id="krs-hapus">✕</button>
            </div>
          </div>

          <div class="grid-3">
            <div class="bidang">
              <label class="label-bidang" for="krs-tpl">Template (${templateList.length})</label>
              <select id="krs-tpl" class="select">
                ${templateList.map((t) => `<option value="${t.id}">${t.nama}</option>`).join('')}
              </select>
            </div>
            <div class="bidang">
              <label class="label-bidang" for="krs-gaya">Gaya (${gayaList.length})</label>
              <select id="krs-gaya" class="select">
                ${gayaList.map((g) => `<option value="${g.id}">${g.nama}</option>`).join('')}
              </select>
            </div>
            <div class="bidang">
              <label class="label-bidang" for="krs-lay">Tata Letak (${layoutSlideList.length})</label>
              <select id="krs-lay" class="select">
                ${layoutSlideList.map((l) => `<option value="${l.id}">${l.nama}</option>`).join('')}
              </select>
            </div>
          </div>

          <div id="krs-editor-slide"></div>

          <div style="display:flex; gap:0.45rem; flex-wrap:wrap; border-top:2px solid var(--warna-garis); padding-top:0.75rem;">
            <button type="button" class="btn btn-kecil btn-sorot" id="krs-sync-semua">🎨 Terapkan Warna & Font ke Semua Slide</button>
            <select id="krs-proyek" class="select" style="flex:1; min-width:160px;">
              <option value="">(Buat Proyek Baru)</option>
              ${proyekList.map((p) => `<option value="${p.id}" ${state.proyekId === p.id ? 'selected' : ''}>${bersihkanTeksHtml(p.judul)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-utama btn-kecil" id="krs-pakai-proyek">✓ Pakai di Proyek</button>
          </div>

          <div id="krs-preset"></div>
        </div>
      </div>
    </div>
  `;

  const renderKanvas = () => {
    const s = state.slides[state.aktifIdx] || state.slides[0];
    const kanvas = kontainer.querySelector('#krs-kanvas');
    kanvas.innerHTML = renderSlideSvg(s, state.aktifIdx, state.slides.length);

    const kataTotal = `${s.judul} ${s.isi}`.trim().split(/\s+/).filter(Boolean).length;
    const k = cekKontrasWarna(s.latar, s.warnaTeks);
    kontainer.querySelector('#krs-pemeriksa').innerHTML = `
      <span>📝 Jumlah kata slide ini: <strong>${kataTotal}</strong> ${kataTotal > 45 ? '⚠️ Terlalu padat (saran ≤40 kata)' : '✅ Ringkas'}</span>
      · <span>🎨 Kontras: <strong>${k.rasio}:1</strong> ${k.lolosAA ? '✅ AA' : '⚠️ Kurang jelas'}</span>
    `;
  };

  const renderEditorSlide = () => {
    const tabWadah = kontainer.querySelector('#krs-tab-slides');
    tabWadah.innerHTML = state.slides
      .map((_, i) => `<button type="button" class="chip ${i === state.aktifIdx ? 'aktif' : ''}" data-ks-tab="${i}">${i + 1}</button>`)
      .join('');
    tabWadah.querySelectorAll('[data-ks-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        state.aktifIdx = Number(b.dataset.ksTab);
        renderEditorSlide();
        renderKanvas();
      });
    });

    const s = state.slides[state.aktifIdx];
    const ed = kontainer.querySelector('#krs-editor-slide');
    ed.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:0.6rem;">
        <div class="bidang">
          <label class="label-bidang" for="ks-judul">Judul Slide ${state.aktifIdx + 1}</label>
          <input id="ks-judul" class="input" value="${bersihkanTeksHtml(s.judul)}" />
        </div>
        <div class="bidang">
          <label class="label-bidang" for="ks-isi">Isi Slide</label>
          <textarea id="ks-isi" class="textarea" rows="3">${bersihkanTeksHtml(s.isi)}</textarea>
        </div>
        <div class="grid-4" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(110px, 1fr)); gap:0.5rem;">
          <div class="bidang">
            <label class="label-bidang" for="ks-latar">Latar</label>
            <input id="ks-latar" type="color" class="input" value="${s.latar}" style="height:38px; padding:2px;" />
          </div>
          <div class="bidang">
            <label class="label-bidang" for="ks-teks">Teks</label>
            <input id="ks-teks" type="color" class="input" value="${s.warnaTeks}" style="height:38px; padding:2px;" />
          </div>
          <div class="bidang">
            <label class="label-bidang" for="ks-aksen">Aksen</label>
            <input id="ks-aksen" type="color" class="input" value="${s.warnaAksen}" style="height:38px; padding:2px;" />
          </div>
          <div class="bidang">
            <label class="label-bidang" for="ks-font">Font</label>
            <select id="ks-font" class="select">
              ${fontList.slice(0, 15).map((f) => `<option value="${f.keluarga || f.nama}" ${s.font === (f.keluarga || f.nama) ? 'selected' : ''}>${f.nama}</option>`).join('')}
            </select>
          </div>
        </div>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;">
          <label style="display:flex; align-items:center; gap:0.35rem; font-size:0.84rem;">
            <input type="checkbox" id="ks-tokoh" ${s.tampilTokoh ? 'checked' : ''} /> Tampilkan Tokoh Katalog
          </label>
          <label style="display:flex; align-items:center; gap:0.35rem; font-size:0.84rem;">
            <input type="checkbox" id="ks-wm" ${s.tampilWatermark ? 'checked' : ''} /> Watermark
          </label>
          <button type="button" class="btn btn-kecil" id="ks-ikon-btn">✨ Pilih Ikon SVG</button>
          <button type="button" class="btn btn-kecil" id="ks-palet-btn">🎨 Pilih Palet</button>
        </div>
      </div>
    `;

    ed.querySelector('#ks-judul').addEventListener('input', (e) => { s.judul = e.target.value; renderKanvas(); });
    ed.querySelector('#ks-isi').addEventListener('input', (e) => { s.isi = e.target.value; renderKanvas(); });
    ed.querySelector('#ks-latar').addEventListener('input', (e) => { s.latar = e.target.value; renderKanvas(); });
    ed.querySelector('#ks-teks').addEventListener('input', (e) => { s.warnaTeks = e.target.value; renderKanvas(); });
    ed.querySelector('#ks-aksen').addEventListener('input', (e) => { s.warnaAksen = e.target.value; renderKanvas(); });
    ed.querySelector('#ks-font').addEventListener('change', (e) => {
      s.font = e.target.value;
      pastikanFontTersedia(s.font);
      renderKanvas();
    });
    ed.querySelector('#ks-tokoh').addEventListener('change', (e) => { s.tampilTokoh = e.target.checked; renderKanvas(); });
    ed.querySelector('#ks-wm').addEventListener('change', (e) => { s.tampilWatermark = e.target.checked; renderKanvas(); });
    ed.querySelector('#ks-ikon-btn').addEventListener('click', () => {
      bukaPemilihPustakaModal({
        tabAwal: 'ikon',
        onPilihIkon: (ikon) => {
          const inner = String(ikon.svg || '').replace(/^<svg[^>]*>/i, '').replace(/<\/svg>\s*$/i, '');
          s.ikonSvg = `<g style="color:${s.warnaAksen}; stroke:${s.warnaTeks};" stroke-width="2">${inner}</g>`;
          renderKanvas();
        }
      });
    });
    ed.querySelector('#ks-palet-btn').addEventListener('click', () => {
      bukaPemilihPustakaModal({
        tabAwal: 'palet',
        onPilihPalet: (palet) => {
          const wObj = Array.isArray(palet.warna) ? null : palet.warna;
          s.latar = wObj ? (wObj.latar || '#FBF6EC') : (palet.warna[4] || palet.warna[0]);
          s.warnaAksen = wObj ? (wObj.utama || '#E4572E') : palet.warna[0];
          s.warnaTeks = wObj ? (wObj.teks || '#2B2622') : (palet.warna[3] || '#2B2622');
          renderEditorSlide();
          renderKanvas();
        }
      });
    });
  };

  kontainer.querySelector('#krs-rasio').addEventListener('change', (e) => { state.rasio = e.target.value; renderKanvas(); });

  kontainer.querySelector('#krs-tpl').addEventListener('change', (e) => {
    const idxTpl = templateList.findIndex((x) => x.id === e.target.value);
    const tpl = templateList[idxTpl];
    const s = state.slides[state.aktifIdx];
    if (tpl && s) {
      const g = gayaList[idxTpl % Math.max(1, gayaList.length)];
      s.latar = tpl.latar || g?.latar || '#FBF6EC';
      s.warnaAksen = tpl.aksen || g?.aksen || '#E4572E';
      const k = cekKontrasWarna(s.latar, '#2B2622');
      s.warnaTeks = g?.teks || (k.lolosAA ? '#2B2622' : '#FFFFFF');
      renderEditorSlide();
      renderKanvas();
    }
  });

  kontainer.querySelector('#krs-gaya').addEventListener('change', (e) => {
    const g = gayaList.find((x) => x.id === e.target.value);
    const s = state.slides[state.aktifIdx];
    if (g && s) {
      s.latar = g.latar || s.latar;
      s.warnaTeks = g.teks || s.warnaTeks;
      s.warnaAksen = g.aksen || s.warnaAksen;
      renderEditorSlide();
      renderKanvas();
    }
  });

  kontainer.querySelector('#krs-lay').addEventListener('change', (e) => {
    state.slides[state.aktifIdx].layoutId = e.target.value;
    renderKanvas();
  });

  kontainer.querySelector('#krs-tambah').addEventListener('click', () => {
    if (state.slides.length >= 20) {
      tampilkanToast('Maksimal 20 slide karusel.', 'peringatan');
      return;
    }
    state.slides.push(buatSlide(state.slides.length, `Slide ${state.slides.length + 1}`, 'Poin baru yang singkat dan jelas.'));
    state.aktifIdx = state.slides.length - 1;
    renderEditorSlide();
    renderKanvas();
  });

  kontainer.querySelector('#krs-duplikat').addEventListener('click', () => {
    if (state.slides.length >= 20) return;
    const salinan = { ...structuredClone(state.slides[state.aktifIdx]), id: `sld_${Date.now().toString(36)}` };
    state.slides.splice(state.aktifIdx + 1, 0, salinan);
    state.aktifIdx++;
    renderEditorSlide();
    renderKanvas();
  });

  kontainer.querySelector('#krs-hapus').addEventListener('click', () => {
    if (state.slides.length <= 1) {
      tampilkanToast('Minimal sisakan 1 slide.', 'peringatan');
      return;
    }
    state.slides.splice(state.aktifIdx, 1);
    state.aktifIdx = Math.max(0, Math.min(state.aktifIdx, state.slides.length - 1));
    renderEditorSlide();
    renderKanvas();
  });

  kontainer.querySelector('#krs-sync-semua').addEventListener('click', () => {
    const asal = state.slides[state.aktifIdx];
    state.slides.forEach((s) => {
      s.latar = asal.latar;
      s.warnaTeks = asal.warnaTeks;
      s.warnaAksen = asal.warnaAksen;
      s.font = asal.font;
      s.tampilWatermark = asal.tampilWatermark;
      s.watermarkTeks = asal.watermarkTeks;
    });
    renderKanvas();
    tampilkanToast('Gaya slide ini disinkronkan ke seluruh slide!', 'sukses');
  });

  kontainer.querySelector('#krs-ai-btn').addEventListener('click', async () => {
    const topik = kontainer.querySelector('#krs-ai-topik').value.trim() || '5 trik membuat video pendek menarik';
    const res = await panggilAI({
      sistem: 'Buat 5 slide karusel edukatif berbahasa Indonesia dalam JSON {"slides":[{"judul","isi"}]}.',
      pengguna: topik,
      format: 'karusel',
      konteks: { judul: topik, topik }
    });
    const list = res.data?.slides || [];
    if (list.length) {
      const asal = state.slides[0];
      state.slides = list.map((sl, i) => ({
        ...buatSlide(i, sl.judul, sl.isi),
        latar: asal.latar,
        warnaTeks: asal.warnaTeks,
        warnaAksen: asal.warnaAksen,
        font: asal.font
      }));
      state.aktifIdx = 0;
      renderEditorSlide();
      renderKanvas();
      tampilkanToast(`${list.length} slide karusel berhasil dibuat!`, 'sukses');
    }
  });

  kontainer.querySelector('#krs-dl-png').addEventListener('click', async () => {
    const { ew, eh } = dimensiKarusel(state.rasio);
    const svg = renderSlideSvg(state.slides[state.aktifIdx], state.aktifIdx, state.slides.length);
    const blob = await renderSvgKeBlob(svg, ew, eh, 'image/png');
    unduhBlobTool(blob, `karusel-slide-${state.aktifIdx + 1}.png`);
  });

  kontainer.querySelector('#krs-dl-zip').addEventListener('click', async () => {
    tampilkanToast('Mengemas seluruh slide ke ZIP...', 'info');
    const { ew, eh } = dimensiKarusel(state.rasio);
    const list = state.slides.map((s, i) => renderSlideSvg(s, i, state.slides.length));
    const zipBlob = await eksporSvgListKeZip(list, 'karusel', ew, eh);
    unduhBlobTool(zipBlob, `karusel-${state.slides.length}-slide.zip`);
    tampilkanToast('ZIP seluruh slide berhasil diunduh!', 'sukses');
  });

  kontainer.querySelector('#krs-dl-pdf').addEventListener('click', async () => {
    const { ew, eh } = dimensiKarusel(state.rasio);
    const list = state.slides.map((s, i) => renderSlideSvg(s, i, state.slides.length));
    const pdfBlob = await buatPdfDariSvgList(list, Math.round(ew * 0.65), Math.round(eh * 0.65));
    unduhBlobTool(pdfBlob, `karusel-${state.slides.length}-slide.pdf`);
    tampilkanToast('PDF Karusel siap unggah diunduh!', 'sukses');
  });

  kontainer.querySelector('#krs-dl-webm').addEventListener('click', async () => {
    tampilkanToast('Merender video karusel...', 'info');
    try {
      const dur = state.slides.length * 1.8;
      const { w, h } = dimensiKarusel(state.rasio);
      const blob = await eksporAnimasiKeWebm({
        durasi: dur,
        fps: 24,
        w: Math.round(w * 1.5),
        h: Math.round(h * 1.5),
        buatSvgPadaWaktu: (t) => {
          const i = Math.min(state.slides.length - 1, Math.floor((t / dur) * state.slides.length));
          return renderSlideSvg(state.slides[i], i, state.slides.length);
        }
      });
      unduhBlobTool(blob, `video-karusel-${Date.now()}.webm`);
      tampilkanToast('Video karusel WebM diekspor!', 'sukses');
    } catch (err) {
      tampilkanToast(err.message, 'galat');
    }
  });

  kontainer.querySelector('#krs-proyek').addEventListener('change', (e) => { state.proyekId = e.target.value; });
  kontainer.querySelector('#krs-pakai-proyek').addEventListener('click', async () => {
    const item = { id: `krs_${Date.now().toString(36)}`, slides: state.slides };
    const { proyek } = await sisipkanMediaKeProyek({
      proyekId: state.proyekId,
      jenis: 'karusel',
      item,
      judulScene: `Karusel ${state.slides.length} Slide`,
      durasi: Math.max(4, state.slides.length * 1.5),
      narasi: state.slides.map((x) => x.judul).join('. ')
    });
    tampilkanToast(`Karusel disisipkan ke "${proyek.judul}"!`, 'sukses');
  });

  pasangPanelPresetPengguna(kontainer.querySelector('#krs-preset'), {
    jenis: 'karusel',
    ambilKonfig: () => {
      const s = state.slides[state.aktifIdx];
      return { latar: s.latar, warnaTeks: s.warnaTeks, warnaAksen: s.warnaAksen, font: s.font };
    },
    terapkanKonfig: (cfg) => {
      state.slides.forEach((s) => Object.assign(s, cfg));
      renderEditorSlide();
      renderKanvas();
    }
  });

  renderEditorSlide();
  renderKanvas();
}
