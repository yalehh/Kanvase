// Tool 18: Panel Komik Bergerak (#/tool/panel-komik)
// 32 Tata Letak, 26 Balon Kata, 42 Onomatope, 16 Gaya Komik, Tokoh Katalog, AI/Demo Naskah -> Panel, Ekspor PNG/PDF/WebM/Scene
import { muatKatalogVisual, ambilDataSinkron } from '../../lib/data-loader.js';
import { pasangPemilihGambar, simpanGambarKeGudangAset } from '../../lib/media/gambar.js';
import { panggilAI } from '../../lib/ai.js';
import { daftarProyek } from '../../lib/proyek.js';
import { bersihkanTeksHtml } from '../../lib/storage.js';
import { renderTokohSvg } from '../../lib/tokoh/rig.js';
import {
  unduhBlobTool,
  renderSvgKeBlob,
  buatPdfDariSvgList,
  eksporAnimasiKeWebm,
  sisipkanMediaKeProyek,
  buatInfoPrivasiLokalHtml
} from '../../lib/media/ekspor-tool.js';
import { tampilkanToast } from '../../components/toast.js';

export async function renderPanelKomik(kontainer) {
  const [katalog, proyekList] = await Promise.all([muatKatalogVisual(), daftarProyek()]);
  const tataLetak = katalog.tataLetakKomik || [];
  const balonList = katalog.balonKata || [];
  const onomaList = katalog.onomatope || [];
  const gayaList = katalog.gayaKomik || [];
  const tokohKatalog = ambilDataSinkron('katalog-tokoh')?.slice(0, 24) || [];

  const state = {
    layoutId: tataLetak[2]?.id || tataLetak[0]?.id || 'km-1-penuh',
    gayaId: gayaList[0]?.id || 'gk-garis-tebal',
    latarHalaman: '#FFFDF7',
    proyekId: proyekList[0]?.id || '',
    panelAktif: 0,
    sedangPutar: false,
    waktuPlay: 0,
    panel: [
      { latar: '#FEF3C7', dialog: 'Eh, kok videomu sepi penonton terus?', balon: 'bulat', ekor: 'bawah-kiri', onomatope: 'BOOM!', tokohIdx: 0, gambarUrl: '' },
      { latar: '#E0F2FE', dialog: 'Kuncinya ada di 3 detik pertama yang bikin penasaran!', balon: 'teriak', ekor: 'bawah-kanan', onomatope: 'WUSH!', tokohIdx: 1, gambarUrl: '' },
      { latar: '#DCFCE7', dialog: 'Langsung ubah naskahmu jadi komik bergerak ini.', balon: 'bulat', ekor: 'atas-kiri', onomatope: 'BOOM!', tokohIdx: 2, gambarUrl: '' }
    ]
  };
  let timer = null;

  const buatSvgKomik = (waktu = -1) => {
    const lay = tataLetak.find((x) => x.id === state.layoutId) || tataLetak[0];
    const gaya = gayaList.find((x) => x.id === state.gayaId) || gayaList[0];
    const w = 360;
    const h = 640;
    const rectList = Array.isArray(lay?.panels) && lay.panels.length ? lay.panels : null;
    const jumlah = Math.min(6, Math.max(1, rectList ? Math.max(rectList.length, state.panel.length) : state.panel.length));
    const cols = jumlah >= 4 ? 2 : 1;
    const rows = Math.ceil(jumlah / cols);
    const pad = 12;
    const pwDefault = (w - pad * (cols + 1)) / cols;
    const phDefault = (h - pad * (rows + 1)) / rows;
    const fokusIdx = waktu >= 0 ? Math.min(jumlah - 1, Math.floor((waktu / (jumlah * 2)) * jumlah)) : -1;

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" height="100%">
        <rect width="${w}" height="${h}" fill="${gaya?.latar || state.latarHalaman}"/>
        ${state.panel
          .slice(0, jumlah)
          .map((pn, i) => {
            const pDef = rectList && rectList[i % rectList.length];
            const c = i % cols;
            const r = Math.floor(i / cols);
            const x = pDef ? Math.round((pDef.x / 100) * w) : pad + c * (pwDefault + pad);
            const y = pDef ? Math.round((pDef.y / 100) * h) : pad + r * (phDefault + pad);
            const pw = pDef ? Math.round((pDef.w / 100) * w) : pwDefault;
            const ph = pDef ? Math.round((pDef.h / 100) * h) : phDefault;
            const miring = pDef?.miring || 0;
            const fokus = fokusIdx === i;
            const tokoh = tokohKatalog[pn.tokohIdx % Math.max(1, tokohKatalog.length)];
            const skalaTokoh = pw < 200 ? 0.52 : 0.76;
            const tokohSvg = tokoh
              ? `<g transform="translate(${x + pw * 0.5}, ${y + ph * 0.72}) scale(${skalaTokoh})">${renderTokohSvg(tokoh, { ekspresi: i % 2 === 0 ? 'kaget' : 'senang', pose: 'tunjuk' })}</g>`
              : '';
            const bw = pw * 0.86;
            const bh = 36;
            const bx = x + pw * 0.07;
            const by = y + 10;
            const ekorKiri = String(pn.ekor || '').includes('kiri');
            const ekorTitik = ekorKiri
              ? `${bx + 26},${by + bh} ${bx + 18},${by + bh + 12} ${bx + 38},${by + bh}`
              : `${bx + bw - 38},${by + bh} ${bx + bw - 18},${by + bh + 12} ${bx + bw - 26},${by + bh}`;
            const rxBalon = pn.balon === 'kotak' ? 4 : pn.balon === 'pikir' ? 18 : 14;

            return `
              <g transform="${miring ? `rotate(${miring} ${x + pw / 2} ${y + ph / 2})` : ''}">
                <rect x="${x}" y="${y}" width="${pw}" height="${ph}" rx="6" fill="${pn.latar || '#FBF6EC'}" stroke="${fokus ? '#E4572E' : (gaya?.garis || '#2B2622')}" stroke-width="${fokus ? 4 : (gaya?.tebalGaris || 3)}"/>
                ${pn.gambarUrl ? `<image href="${pn.gambarUrl}" x="${x + 2}" y="${y + 2}" width="${pw - 4}" height="${ph - 4}" preserveAspectRatio="xMidYMid slice"/>` : tokohSvg}
                ${
                  pn.dialog
                    ? `<g>
                        <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${rxBalon}" fill="#FFFFFF" stroke="#2B2622" stroke-width="2" ${pn.balon === 'pikir' ? 'stroke-dasharray="4 3"' : ''}/>
                        <polygon points="${ekorTitik}" fill="#FFFFFF" stroke="#2B2622" stroke-width="1.5"/>
                        <text x="${x + pw / 2}" y="${by + 22}" text-anchor="middle" font-size="${pw < 200 ? 9 : 11.5}" font-weight="700" fill="#2B2622">${bersihkanTeksHtml(pn.dialog.slice(0, 32))}</text>
                      </g>`
                    : ''
                }
                ${
                  pn.onomatope
                    ? `<text x="${x + pw - 10}" y="${y + ph - 12}" text-anchor="end" font-size="${pw < 200 ? 13 : 18}" font-weight="900" fill="#E4572E" stroke="#FFFFFF" stroke-width="0.7">${bersihkanTeksHtml(pn.onomatope)}</text>`
                    : ''
                }
              </g>
            `;
          })
          .join('')}
      </svg>
    `;
  };

  kontainer.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:1rem;">
      ${buatInfoPrivasiLokalHtml()}
      <div class="grid-2" style="align-items:start;">
        <div class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
            <h3>Pratinjau Panel Komik</h3>
            <button type="button" class="btn btn-utama btn-kecil" id="komik-putar">▶ Putar Sorot Panel</button>
          </div>
          <div id="komik-kanvas" style="max-width:300px; width:100%; margin:0 auto; aspect-ratio:9/16; border:2px solid var(--warna-garis); border-radius:12px; overflow:hidden;"></div>
          <div style="display:flex; gap:0.4rem; flex-wrap:wrap; justify-content:center;">
            <button type="button" class="btn btn-kecil" id="komik-dl-png">⬇ PNG</button>
            <button type="button" class="btn btn-kecil" id="komik-dl-pdf">⬇ PDF Cetak</button>
            <button type="button" class="btn btn-sekunder btn-kecil" id="komik-dl-webm">⬇ Video WebM</button>
            <button type="button" class="btn btn-kecil" id="komik-simpan-aset">💾 Simpan Aset</button>
          </div>
        </div>

        <div class="kartu" style="display:flex; flex-direction:column; gap:0.8rem;">
          <h3>Pengaturan Halaman & Panel</h3>

          <div class="grid-2">
            <div class="bidang">
              <label class="label-bidang" for="komik-layout">Tata Letak (${tataLetak.length})</label>
              <select id="komik-layout" class="select">
                ${tataLetak.map((t) => `<option value="${t.id}" ${state.layoutId === t.id ? 'selected' : ''}>${t.nama} (${t.panels?.length || 1} panel)</option>`).join('')}
              </select>
            </div>
            <div class="bidang">
              <label class="label-bidang" for="komik-gaya">Gaya Gambar (${gayaList.length})</label>
              <select id="komik-gaya" class="select">
                ${gayaList.map((g) => `<option value="${g.id}" ${state.gayaId === g.id ? 'selected' : ''}>${g.nama}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="bidang" style="border:1.5px solid var(--warna-garis); border-radius:10px; padding:0.65rem; background:var(--warna-permukaan-2);">
            <label class="label-bidang" for="komik-ai-teks">Ubah Naskah Jadi Panel Komik (AI / Mode Demo)</label>
            <textarea id="komik-ai-teks" class="textarea" rows="2" placeholder="Tempel dialog atau cerita per baris..."></textarea>
            <button type="button" class="btn btn-kecil btn-sorot" id="komik-ai-btn" style="margin-top:0.4rem; align-self:flex-start;">✨ Bagi ke Panel Otomatis</button>
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div id="komik-tab-panel" style="display:flex; gap:0.35rem; flex-wrap:wrap;"></div>
            <button type="button" class="btn btn-kecil" id="komik-tambah-panel">+ Panel</button>
          </div>

          <div id="komik-editor-panel"></div>

          <div style="display:flex; gap:0.45rem; flex-wrap:wrap; border-top:2px solid var(--warna-garis); padding-top:0.75rem;">
            <select id="komik-proyek" class="select" style="flex:1;">
              <option value="">(Buat Proyek Baru)</option>
              ${proyekList.map((p) => `<option value="${p.id}" ${state.proyekId === p.id ? 'selected' : ''}>${bersihkanTeksHtml(p.judul)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-utama btn-kecil" id="komik-pakai-proyek">✓ Pakai di Proyek</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const renderKanvas = () => {
    kontainer.querySelector('#komik-kanvas').innerHTML = buatSvgKomik(state.sedangPutar ? state.waktuPlay : -1);
  };

  const renderPanelEditor = () => {
    const tabWadah = kontainer.querySelector('#komik-tab-panel');
    tabWadah.innerHTML = state.panel
      .map((_, i) => `<button type="button" class="chip ${i === state.panelAktif ? 'aktif' : ''}" data-kp-tab="${i}">Panel ${i + 1}</button>`)
      .join('');
    tabWadah.querySelectorAll('[data-kp-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        state.panelAktif = Number(b.dataset.kpTab);
        renderPanelEditor();
      });
    });

    const pn = state.panel[state.panelAktif] || state.panel[0];
    const ed = kontainer.querySelector('#komik-editor-panel');
    ed.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:0.65rem;">
        <div class="bidang">
          <label class="label-bidang" for="kp-dialog">Dialog Balon Kata</label>
          <input id="kp-dialog" class="input" value="${bersihkanTeksHtml(pn.dialog)}" />
        </div>
        <div class="grid-3">
          <div class="bidang">
            <label class="label-bidang" for="kp-balon">Bentuk Balon (${balonList.length})</label>
            <select id="kp-balon" class="select">
              ${balonList.map((b) => `<option value="${b.bentuk}" ${pn.balon === b.bentuk ? 'selected' : ''}>${b.nama}</option>`).join('')}
            </select>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="kp-ekor">Arah Ekor Balon</label>
            <select id="kp-ekor" class="select">
              <option value="bawah-kiri" ${pn.ekor === 'bawah-kiri' ? 'selected' : ''}>Bawah Kiri</option>
              <option value="bawah-kanan" ${pn.ekor === 'bawah-kanan' ? 'selected' : ''}>Bawah Kanan</option>
              <option value="atas-kiri" ${pn.ekor === 'atas-kiri' ? 'selected' : ''}>Atas Kiri</option>
            </select>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="kp-onoma">Onomatope (${onomaList.length})</label>
            <select id="kp-onoma" class="select">
              <option value="">(Tanpa Efek Teks)</option>
              ${onomaList.map((o) => `<option value="${o.teks}" ${pn.onomatope === o.teks ? 'selected' : ''}>${o.teks} (${o.kategori || o.nuansa || 'Efek'})</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="grid-2">
          <div class="bidang">
            <label class="label-bidang" for="kp-tokoh">Tokoh Panel (Katalog)</label>
            <select id="kp-tokoh" class="select">
              ${tokohKatalog.map((t, ti) => `<option value="${ti}" ${pn.tokohIdx === ti ? 'selected' : ''}>${bersihkanTeksHtml(t.nama)} (${t.peran})</option>`).join('')}
            </select>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="kp-latar">Warna Panel</label>
            <input id="kp-latar" type="color" class="input" value="${pn.latar || '#FEF3C7'}" style="height:40px; padding:2px;" />
          </div>
        </div>
        <div id="kp-foto-panel"></div>
      </div>
    `;

    ed.querySelector('#kp-dialog').addEventListener('input', (e) => { pn.dialog = e.target.value; renderKanvas(); });
    ed.querySelector('#kp-balon').addEventListener('change', (e) => { pn.balon = e.target.value; renderKanvas(); });
    ed.querySelector('#kp-ekor').addEventListener('change', (e) => { pn.ekor = e.target.value; renderKanvas(); });
    ed.querySelector('#kp-onoma').addEventListener('change', (e) => { pn.onomatope = e.target.value; renderKanvas(); });
    ed.querySelector('#kp-tokoh').addEventListener('change', (e) => { pn.tokohIdx = Number(e.target.value); pn.gambarUrl = ''; renderKanvas(); });
    ed.querySelector('#kp-latar').addEventListener('input', (e) => { pn.latar = e.target.value; renderKanvas(); });

    pasangPemilihGambar(ed.querySelector('#kp-foto-panel'), {
      multi: false,
      bolehContoh: false,
      label: 'Atau Pakai Foto/Potongan Sendiri di Panel Ini',
      onPilih: (item) => {
        pn.gambarUrl = item.dataUrl;
        renderKanvas();
      }
    });
  };

  kontainer.querySelector('#komik-layout').addEventListener('change', (e) => {
    state.layoutId = e.target.value;
    const lay = tataLetak.find((x) => x.id === state.layoutId);
    while (state.panel.length < Math.min(6, lay?.panels?.length || 3)) {
      state.panel.push({ latar: '#FBF6EC', dialog: `Lanjutan panel ${state.panel.length + 1}`, balon: 'bulat', ekor: 'bawah-kiri', onomatope: '', tokohIdx: state.panel.length, gambarUrl: '' });
    }
    renderPanelEditor();
    renderKanvas();
  });

  kontainer.querySelector('#komik-gaya').addEventListener('change', (e) => {
    state.gayaId = e.target.value;
    renderKanvas();
  });

  kontainer.querySelector('#komik-tambah-panel').addEventListener('click', () => {
    if (state.panel.length >= 6) {
      tampilkanToast('Maksimal 6 panel per halaman komik.', 'peringatan');
      return;
    }
    state.panel.push({ latar: '#FBF6EC', dialog: 'Dialog panel baru...', balon: 'bulat', ekor: 'bawah-kiri', onomatope: 'KLIK!', tokohIdx: state.panel.length, gambarUrl: '' });
    state.panelAktif = state.panel.length - 1;
    renderPanelEditor();
    renderKanvas();
  });

  kontainer.querySelector('#komik-ai-btn').addEventListener('click', async () => {
    const teks = kontainer.querySelector('#komik-ai-teks').value.trim();
    const res = await panggilAI({
      sistem: 'Bagi naskah menjadi 3-6 panel komik singkat dalam JSON {"panel":[{"dialog","onomatope"}]}.',
      pengguna: teks || 'Tips membuat konten komik pendek',
      format: 'panel-komik',
      konteks: { naskah: teks, topik: 'konten video pendek' }
    });
    const list = res.data?.panel || [];
    if (list.length) {
      state.panel = list.map((p, i) => ({
        latar: ['#FEF3C7', '#E0F2FE', '#DCFCE7', '#FFE4E6'][i % 4],
        dialog: p.dialog || '',
        balon: i === 1 ? 'teriak' : 'bulat',
        ekor: i % 2 === 0 ? 'bawah-kiri' : 'bawah-kanan',
        onomatope: p.onomatope || '',
        tokohIdx: i,
        gambarUrl: ''
      }));
      state.panelAktif = 0;
      renderPanelEditor();
      renderKanvas();
      tampilkanToast('Naskah berhasil dibagi menjadi panel komik!', 'sukses');
    }
  });

  kontainer.querySelector('#komik-putar').addEventListener('click', () => {
    if (state.sedangPutar) {
      clearInterval(timer);
      state.sedangPutar = false;
      kontainer.querySelector('#komik-putar').textContent = '▶ Putar Sorot Panel';
      renderKanvas();
      return;
    }
    state.sedangPutar = true;
    kontainer.querySelector('#komik-putar').textContent = '⏸ Hentikan';
    const dur = Math.max(2, state.panel.length * 2);
    timer = setInterval(() => {
      state.waktuPlay = (state.waktuPlay + 0.25) % dur;
      renderKanvas();
    }, 250);
  });

  kontainer.querySelector('#komik-dl-png').addEventListener('click', async () => {
    const blob = await renderSvgKeBlob(buatSvgKomik(-1), 1080, 1920, 'image/png');
    unduhBlobTool(blob, `panel-komik-${Date.now()}.png`);
  });

  kontainer.querySelector('#komik-dl-pdf').addEventListener('click', async () => {
    const blob = await buatPdfDariSvgList([buatSvgKomik(-1)], 720, 1280);
    unduhBlobTool(blob, `panel-komik-${Date.now()}.pdf`);
    tampilkanToast('Berkas PDF siap cetak diunduh!', 'sukses');
  });

  kontainer.querySelector('#komik-dl-webm').addEventListener('click', async () => {
    tampilkanToast('Merender video Panel Komik...', 'info');
    try {
      const dur = Math.max(3, state.panel.length * 1.5);
      const blob = await eksporAnimasiKeWebm({
        durasi: dur,
        fps: 24,
        w: 540,
        h: 960,
        buatSvgPadaWaktu: (t) => buatSvgKomik(t)
      });
      unduhBlobTool(blob, `panel-komik-${Date.now()}.webm`);
      tampilkanToast('Video Panel Komik diekspor!', 'sukses');
    } catch (err) {
      tampilkanToast(err.message, 'galat');
    }
  });

  kontainer.querySelector('#komik-simpan-aset').addEventListener('click', async () => {
    await simpanGambarKeGudangAset({
      nama: `Halaman Komik (${state.panel.length} Panel)`,
      svg: buatSvgKomik(-1),
      jenis: 'gambar',
      koleksi: 'Panel Komik',
      tag: ['komik'],
      dibuatDariTool: 'panel-komik'
    });
    tampilkanToast('Halaman komik disimpan ke Gudang Aset!', 'sukses');
  });

  kontainer.querySelector('#komik-proyek').addEventListener('change', (e) => { state.proyekId = e.target.value; });
  kontainer.querySelector('#komik-pakai-proyek').addEventListener('click', async () => {
    const item = {
      id: `kmk_${Date.now().toString(36)}`,
      latar: state.latarHalaman,
      panel: state.panel
    };
    const { proyek } = await sisipkanMediaKeProyek({
      proyekId: state.proyekId,
      jenis: 'komik',
      item,
      judulScene: 'Adegan Panel Komik',
      durasi: Math.max(4, state.panel.length * 2),
      narasi: state.panel.map((p) => p.dialog).filter(Boolean).join('. ')
    });
    tampilkanToast(`Panel Komik disisipkan ke "${proyek.judul}"!`, 'sukses');
  });

  renderPanelEditor();
  renderKanvas();
  return () => clearInterval(timer);
}
