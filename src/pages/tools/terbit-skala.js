// Dua Tool Aktif Terbit & Skala: Pembuat Thumbnail (30 templat + cek kontras) & Pabrik Prompt (4 target)
import {
  TEMPLATE_THUMBNAIL,
  buatSvgThumbnail,
  cekKontrasWarna,
  buatSaranUnggah,
  buatPromptProyek,
  eksporPromptKeFormat
} from '../../lib/ekspor/prompt-thumbnail.js';
import { DAFTAR_FONT_SUBTITLE } from '../../lib/subtitle/gaya.js';
import { daftarProyek, simpanProyek, buatProyek } from '../../lib/proyek.js';
import { simpanSatu } from '../../lib/storage.js';
import { bersihkanNamaFile } from '../../lib/ekspor/mesin.js';
import { tampilkanToast } from '../../components/toast.js';

function unduhBlob(blob, namaFile) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = namaFile;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function renderSvgKeGambar(svgString, format = 'image/png', rasio = '9:16') {
  const w = rasio === '16:9' ? 1280 : 1080;
  const h = rasio === '16:9' ? 720 : rasio === '1:1' ? 1080 : 1920;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const url = URL.createObjectURL(new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });
    ctx.drawImage(img, 0, 0, w, h);
    return new Promise((resolve) => canvas.toBlob(resolve, format, 0.92));
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function renderToolTerbitSkala(kontainer, toolId) {
  const proyekList = await daftarProyek();

  if (toolId === 'pembuat-thumbnail') {
    let proyekAktif = proyekList[0] || null;
    let konfigurasi = {
      templateId: proyekAktif?.thumbnail?.templateId || TEMPLATE_THUMBNAIL[0].id,
      teks: proyekAktif?.thumbnail?.teks || proyekAktif?.judul || 'Rahasia Hemat Waktu',
      subteks: proyekAktif?.thumbnail?.subteks || 'Trik simpel 3 menit',
      lencana: proyekAktif?.thumbnail?.lencana || 'BARU',
      latar: proyekAktif?.thumbnail?.latar || TEMPLATE_THUMBNAIL[0].latar,
      warnaTeks: proyekAktif?.thumbnail?.warnaTeks || TEMPLATE_THUMBNAIL[0].teks,
      font: proyekAktif?.thumbnail?.font || 'Bricolage Grotesque',
      pose: 'tunjuk',
      ekspresi: 'kaget'
    };

    kontainer.innerHTML = `
      <div class="grid-2" style="align-items:start;">
        <div class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
          <h3>Editor Thumbnail (30 Template)</h3>

          <div class="bidang">
            <label class="label-bidang" for="ethm-proyek">Hubungkan ke Proyek (Opsional)</label>
            <select id="ethm-proyek" class="select">
              <option value="">-- Mode Mandiri --</option>
              ${proyekList.map((p) => `<option value="${p.id}" ${proyekAktif?.id === p.id ? 'selected' : ''}>${p.judul}</option>`).join('')}
            </select>
          </div>

          <div class="grid-2">
            <div class="bidang">
              <label class="label-bidang" for="ethm-teks">Judul Utama</label>
              <input id="ethm-teks" class="input" value="${konfigurasi.teks.replace(/"/g, '')}" />
            </div>
            <div class="bidang">
              <label class="label-bidang" for="ethm-sub">Subteks</label>
              <input id="ethm-sub" class="input" value="${konfigurasi.subteks.replace(/"/g, '')}" />
            </div>
          </div>

          <div class="grid-3">
            <div class="bidang">
              <label class="label-bidang" for="ethm-lencana">Lencana Pojok</label>
              <input id="ethm-lencana" class="input" value="${konfigurasi.lencana.replace(/"/g, '')}" />
            </div>
            <div class="bidang">
              <label class="label-bidang" for="ethm-latar">Warna Latar</label>
              <input id="ethm-latar" type="color" class="input" value="${konfigurasi.latar}" style="height:40px; padding:2px;" />
            </div>
            <div class="bidang">
              <label class="label-bidang" for="ethm-warna-teks">Warna Teks</label>
              <input id="ethm-warna-teks" type="color" class="input" value="${konfigurasi.warnaTeks}" style="height:40px; padding:2px;" />
            </div>
          </div>

          <div class="bidang">
            <label class="label-bidang" for="ethm-font">Font Judul</label>
            <select id="ethm-font" class="select">
              ${DAFTAR_FONT_SUBTITLE.slice(0, 10).map((f) => `<option value="${f}" ${konfigurasi.font === f ? 'selected' : ''}>${f}</option>`).join('')}
            </select>
          </div>

          <div id="ethm-kontras-info" style="padding:0.55rem 0.75rem; border:2px solid var(--warna-garis); border-radius:8px; font-size:0.84rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;"></div>

          <div>
            <strong style="font-size:0.86rem;">Saran Judul Cepat:</strong>
            <div id="ethm-saran-judul" style="display:flex; gap:0.35rem; flex-wrap:wrap; margin-top:0.4rem;"></div>
          </div>

          <div>
            <strong style="font-size:0.86rem;">Pilih dari 30 Template:</strong>
            <div id="ethm-grid-tpl" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(115px, 1fr)); gap:0.45rem; max-height:220px; overflow-y:auto; margin-top:0.45rem;"></div>
          </div>
        </div>

        <div class="kartu" style="display:flex; flex-direction:column; gap:1rem;">
          <h3>Uji Keterbacaan 3 Ukuran</h3>
          <div style="display:flex; gap:1rem; align-items:flex-end; flex-wrap:wrap; justify-content:center;">
            <div style="text-align:center;">
              <div id="ethm-prev-besar" style="width:200px; border:2px solid var(--warna-garis); border-radius:10px; overflow:hidden;"></div>
              <span class="teks-sekunder" style="font-size:0.75rem;">Penuh</span>
            </div>
            <div style="text-align:center;">
              <div id="ethm-prev-sedang" style="width:110px; border:2px solid var(--warna-garis); border-radius:8px; overflow:hidden;"></div>
              <span class="teks-sekunder" style="font-size:0.75rem;">Feed</span>
            </div>
            <div style="text-align:center;">
              <div id="ethm-prev-kecil" style="width:64px; border:2px solid var(--warna-garis); border-radius:6px; overflow:hidden;"></div>
              <span class="teks-sekunder" style="font-size:0.75rem;">Ikon HP</span>
            </div>
          </div>

          <div style="display:flex; gap:0.5rem; flex-wrap:wrap; justify-content:center;">
            <button type="button" class="btn btn-utama btn-kecil" id="ethm-dl-png">⬇ Unduh PNG</button>
            <button type="button" class="btn btn-kecil" id="ethm-dl-jpg">⬇ Unduh JPG</button>
            <button type="button" class="btn btn-sekunder btn-kecil" id="ethm-simpan-aset">💾 Simpan ke Gudang Aset</button>
            ${proyekAktif ? `<button type="button" class="btn btn-kecil" id="ethm-simpan-proyek">✓ Pasang di Proyek</button>` : ''}
          </div>
        </div>
      </div>
    `;

    const perbarui = () => {
      const svg = buatSvgThumbnail(proyekAktif, konfigurasi);
      kontainer.querySelector('#ethm-prev-besar').innerHTML = svg;
      kontainer.querySelector('#ethm-prev-sedang').innerHTML = svg;
      kontainer.querySelector('#ethm-prev-kecil').innerHTML = svg;

      const k = cekKontrasWarna(konfigurasi.latar, konfigurasi.warnaTeks);
      const infoEl = kontainer.querySelector('#ethm-kontras-info');
      infoEl.innerHTML = `
        <span>Rasio Kontras WCAG: <strong>${k.rasio}:1</strong> ${k.lolosAA ? '✅ Lolos AA (Terbaca jelas)' : '⚠️ Kurang kontras'}</span>
        ${!k.lolosAA ? `<button type="button" class="btn btn-kecil btn-sorot" id="ethm-fix-kontras">Perbaiki Kontras</button>` : ''}
      `;
      infoEl.querySelector('#ethm-fix-kontras')?.addEventListener('click', () => {
        konfigurasi.warnaTeks = k.saranWarnaTeks;
        kontainer.querySelector('#ethm-warna-teks').value = k.saranWarnaTeks;
        perbarui();
      });
    };

    const saran = buatSaranUnggah(proyekAktif || { judul: konfigurasi.teks });
    const saranWadah = kontainer.querySelector('#ethm-saran-judul');
    saranWadah.innerHTML = saran.judul
      .map((j) => `<button type="button" class="btn btn-kecil" data-saran="${j.teks.replace(/"/g, '')}">${j.tipe}</button>`)
      .join('');
    saranWadah.querySelectorAll('[data-saran]').forEach((b) => {
      b.addEventListener('click', () => {
        konfigurasi.teks = b.dataset.saran.slice(0, 44);
        kontainer.querySelector('#ethm-teks').value = konfigurasi.teks;
        perbarui();
      });
    });

    const tplGrid = kontainer.querySelector('#ethm-grid-tpl');
    const renderGridTpl = () => {
      tplGrid.innerHTML = TEMPLATE_THUMBNAIL.map(
        (t) => `
        <button type="button" class="btn btn-kecil ${konfigurasi.templateId === t.id ? 'btn-sorot' : ''}" data-tpl-id="${t.id}" style="flex-direction:column; align-items:flex-start; text-align:left; font-size:0.75rem;">
          <span style="display:inline-block; width:100%; height:10px; border-radius:4px; background:${t.latar}; border:1px solid #2B2622;"></span>
          <span>${t.nama}</span>
        </button>
      `
      ).join('');
      tplGrid.querySelectorAll('[data-tpl-id]').forEach((b) => {
        b.addEventListener('click', () => {
          const tpl = TEMPLATE_THUMBNAIL.find((x) => x.id === b.dataset.tplId);
          if (!tpl) return;
          konfigurasi.templateId = tpl.id;
          konfigurasi.latar = tpl.latar;
          konfigurasi.warnaTeks = tpl.teks;
          kontainer.querySelector('#ethm-latar').value = tpl.latar;
          kontainer.querySelector('#ethm-warna-teks').value = tpl.teks;
          renderGridTpl();
          perbarui();
        });
      });
    };

    kontainer.querySelector('#ethm-proyek').addEventListener('change', (e) => {
      proyekAktif = proyekList.find((p) => p.id === e.target.value) || null;
      if (proyekAktif) {
        konfigurasi.teks = proyekAktif.thumbnail?.teks || proyekAktif.judul;
        kontainer.querySelector('#ethm-teks').value = konfigurasi.teks;
      }
      perbarui();
    });
    kontainer.querySelector('#ethm-teks').addEventListener('input', (e) => { konfigurasi.teks = e.target.value; perbarui(); });
    kontainer.querySelector('#ethm-sub').addEventListener('input', (e) => { konfigurasi.subteks = e.target.value; perbarui(); });
    kontainer.querySelector('#ethm-lencana').addEventListener('input', (e) => { konfigurasi.lencana = e.target.value; perbarui(); });
    kontainer.querySelector('#ethm-latar').addEventListener('input', (e) => { konfigurasi.latar = e.target.value; perbarui(); });
    kontainer.querySelector('#ethm-warna-teks').addEventListener('input', (e) => { konfigurasi.warnaTeks = e.target.value; perbarui(); });
    kontainer.querySelector('#ethm-font').addEventListener('change', (e) => { konfigurasi.font = e.target.value; perbarui(); });

    kontainer.querySelector('#ethm-dl-png').addEventListener('click', async () => {
      const svg = buatSvgThumbnail(proyekAktif, konfigurasi);
      const blob = await renderSvgKeGambar(svg, 'image/png', proyekAktif?.pengaturan?.rasio || '9:16');
      unduhBlob(blob, `${bersihkanNamaFile(konfigurasi.teks)}_thumbnail.png`);
    });
    kontainer.querySelector('#ethm-dl-jpg').addEventListener('click', async () => {
      const svg = buatSvgThumbnail(proyekAktif, konfigurasi);
      const blob = await renderSvgKeGambar(svg, 'image/jpeg', proyekAktif?.pengaturan?.rasio || '9:16');
      unduhBlob(blob, `${bersihkanNamaFile(konfigurasi.teks)}_thumbnail.jpg`);
    });
    kontainer.querySelector('#ethm-simpan-aset').addEventListener('click', async () => {
      const svg = buatSvgThumbnail(proyekAktif, konfigurasi);
      await simpanSatu('aset', { id: `thm_${Date.now().toString(36)}`, jenis: 'thumbnail', nama: konfigurasi.teks, svg, dibuat: Date.now() });
      tampilkanToast('Thumbnail disimpan ke Gudang Aset!', 'sukses');
    });
    kontainer.querySelector('#ethm-simpan-proyek')?.addEventListener('click', async () => {
      if (!proyekAktif) return;
      proyekAktif.thumbnail = { ...proyekAktif.thumbnail, ...konfigurasi };
      await simpanProyek(proyekAktif);
      tampilkanToast(`Thumbnail dipasang ke "${proyekAktif.judul}"!`, 'sukses');
    });

    renderGridTpl();
    perbarui();
    return;
  }

  // pabrik-prompt
  let proyekAktif = proyekList[0] || null;
  let target = proyekAktif?.prompt?.target || 'veo';
  let gayaPanjang = proyekAktif?.prompt?.gayaPanjang || 'detail';

  kontainer.innerHTML = `
    <div class="kartu" style="display:flex; flex-direction:column; gap:1rem;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
        <div>
          <h3>Pabrik Prompt Konsisten (4 Target Generator)</h3>
          <p class="teks-sekunder" style="font-size:0.86rem;">Ubah seluruh adegan, gaya visual, dan tokoh tetap proyek menjadi prompt siap salin untuk Google Flow / Veo, Krea, Midjourney, atau Umum.</p>
        </div>
        <button type="button" class="btn btn-kecil btn-sorot" id="fp-buat-contoh">+ Buat Proyek Contoh jika Kosong</button>
      </div>

      <div class="grid-3">
        <div class="bidang">
          <label class="label-bidang" for="fp-proyek">Proyek Sumber</label>
          <select id="fp-proyek" class="select">
            ${
              proyekList.length
                ? proyekList.map((p) => `<option value="${p.id}" ${proyekAktif?.id === p.id ? 'selected' : ''}>${p.judul}</option>`).join('')
                : '<option value="">(Belum ada proyek)</option>'
            }
          </select>
        </div>
        <div class="bidang">
          <label class="label-bidang" for="fp-target">Target Format AI</label>
          <select id="fp-target" class="select">
            <option value="veo" ${target === 'veo' ? 'selected' : ''}>Google Flow / Veo</option>
            <option value="krea" ${target === 'krea' ? 'selected' : ''}>Krea</option>
            <option value="midjourney" ${target === 'midjourney' ? 'selected' : ''}>Midjourney</option>
            <option value="umum" ${target === 'umum' ? 'selected' : ''}>Umum (Netral)</option>
          </select>
        </div>
        <div class="bidang">
          <label class="label-bidang" for="fp-panjang">Kedalaman Deskripsi</label>
          <select id="fp-panjang" class="select">
            <option value="sederhana" ${gayaPanjang === 'sederhana' ? 'selected' : ''}>Sederhana</option>
            <option value="detail" ${gayaPanjang === 'detail' ? 'selected' : ''}>Detail</option>
            <option value="sinematik" ${gayaPanjang === 'sinematik' ? 'selected' : ''}>Sinematik</option>
          </select>
        </div>
      </div>

      <div id="fp-isi-hasil"></div>
    </div>
  `;

  const renderHasil = () => {
    const wadah = kontainer.querySelector('#fp-isi-hasil');
    if (!proyekAktif) {
      wadah.innerHTML = `<div class="keadaan-kosong"><p>Buat proyek terlebih dahulu atau klik tombol "Buat Proyek Contoh" di atas.</p></div>`;
      return;
    }

    const hasil = buatPromptProyek(proyekAktif, { target, gayaPanjang });
    wadah.innerHTML = `
      <div style="padding:0.75rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-sorot); color:var(--warna-sorot-teks); margin-bottom:0.85rem;">
        <strong style="font-size:0.86rem;">🔒 Blok Konsistensi Karakter & Gaya (Terkunci ke Semua Adegan)</strong>
        <p style="font-size:0.82rem; margin-top:0.25rem;">${hasil.blokKonsistensi}</p>
      </div>

      ${
        hasil.peringatan.length
          ? `<div style="padding:0.65rem 0.85rem; border:2px solid var(--warna-aksen); border-radius:10px; margin-bottom:0.85rem; font-size:0.82rem;">
              <strong>⚠️ Pemeriksa Kontradiksi & Panjang:</strong>
              <ul style="margin:0.3rem 0 0 1.1rem;">${hasil.peringatan.map((w) => `<li>${w}</li>`).join('')}</ul>
            </div>`
          : ''
      }

      <div style="display:flex; flex-direction:column; gap:0.75rem;">
        ${hasil.scenePrompts
          .map(
            (sp, i) => `
          <div class="kartu" style="padding:0.9rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem; margin-bottom:0.45rem;">
              <strong>Adegan ${sp.urutan}: ${sp.judul}</strong>
              <div style="display:flex; gap:0.35rem;">
                <span class="badge-aktif">${sp.kamera}</span>
                <button type="button" class="btn btn-kecil" data-fp-salin="${i}">Salin Prompt</button>
              </div>
            </div>
            <textarea class="textarea" rows="3" data-fp-edit="${i}">${sp.positif}</textarea>
            <div class="teks-sekunder" style="font-size:0.76rem; margin-top:0.35rem;">
              <strong>Negatif:</strong> ${sp.negatif}
            </div>
            <div class="teks-sekunder" style="font-size:0.76rem; margin-top:0.3rem;">
              <strong>3 Variasi Sudut Kamera:</strong> ${sp.variasiKamera.join(' · ')}
            </div>
          </div>
        `
          )
          .join('')}
      </div>

      <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-top:1rem;">
        <button type="button" class="btn btn-utama" id="fp-salin-semua">📋 Salin Semua</button>
        <button type="button" class="btn" id="fp-dl-txt">⬇ .TXT</button>
        <button type="button" class="btn" id="fp-dl-md">⬇ .MD</button>
        <button type="button" class="btn" id="fp-dl-json">⬇ .JSON</button>
        <button type="button" class="btn" id="fp-dl-csv">⬇ .CSV</button>
      </div>
    `;

    wadah.querySelectorAll('[data-fp-edit]').forEach((ta) => {
      ta.addEventListener('input', (e) => {
        hasil.scenePrompts[Number(ta.dataset.fpEdit)].positif = e.target.value;
      });
    });

    wadah.querySelectorAll('[data-fp-salin]').forEach((b) => {
      b.addEventListener('click', () => {
        const sp = hasil.scenePrompts[Number(b.dataset.fpSalin)];
        navigator.clipboard?.writeText(`${sp.positif}\n--no ${sp.negatif}`);
        tampilkanToast(`Prompt Adegan ${sp.urutan} disalin!`);
      });
    });

    const namaDasar = bersihkanNamaFile(proyekAktif.judul);
    wadah.querySelector('#fp-salin-semua').addEventListener('click', () => {
      navigator.clipboard?.writeText(eksporPromptKeFormat(hasil, 'txt'));
      tampilkanToast('Seluruh prompt disalin!', 'sukses');
    });
    wadah.querySelector('#fp-dl-txt').addEventListener('click', () =>
      unduhBlob(new Blob([eksporPromptKeFormat(hasil, 'txt')], { type: 'text/plain;charset=utf-8' }), `${namaDasar}_prompt.txt`)
    );
    wadah.querySelector('#fp-dl-md').addEventListener('click', () =>
      unduhBlob(new Blob([eksporPromptKeFormat(hasil, 'md')], { type: 'text/markdown' }), `${namaDasar}_prompt.md`)
    );
    wadah.querySelector('#fp-dl-json').addEventListener('click', () =>
      unduhBlob(new Blob([eksporPromptKeFormat(hasil, 'json')], { type: 'application/json' }), `${namaDasar}_prompt.json`)
    );
    wadah.querySelector('#fp-dl-csv').addEventListener('click', () =>
      unduhBlob(new Blob([eksporPromptKeFormat(hasil, 'csv')], { type: 'text/csv' }), `${namaDasar}_prompt.csv`)
    );
  };

  kontainer.querySelector('#fp-proyek').addEventListener('change', (e) => {
    proyekAktif = proyekList.find((p) => p.id === e.target.value) || null;
    renderHasil();
  });
  kontainer.querySelector('#fp-target').addEventListener('change', (e) => {
    target = e.target.value;
    renderHasil();
  });
  kontainer.querySelector('#fp-panjang').addEventListener('change', (e) => {
    gayaPanjang = e.target.value;
    renderHasil();
  });

  kontainer.querySelector('#fp-buat-contoh').addEventListener('click', async () => {
    const p = await buatProyek({ judul: 'Tips Produktif 3 Menit', ide: { topik: 'Mengatur fokus kerja di pagi hari', hookTerpilih: 'Jangan langsung buka pesan pagi!' } });
    proyekList.unshift(p);
    proyekAktif = p;
    const sel = kontainer.querySelector('#fp-proyek');
    sel.innerHTML = proyekList.map((x) => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${x.judul}</option>`).join('');
    renderHasil();
    tampilkanToast('Proyek contoh dibuat!', 'sukses');
  });

  renderHasil();
}
