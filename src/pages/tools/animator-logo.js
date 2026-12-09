// Tool 19: Animator Logo (#/tool/animator-logo)
// Upload SVG/PNG/Teks Merek, 42 Animasi Masuk (termasuk gores garis SVG), 22 Keluar/Loop, 32 Latar, Brand Kit, SFX Pendamping, Ekspor Transparan/WebM/Scene
import { muatKatalogVisual } from '../../lib/data-loader.js';
import { pasangPemilihGambar, simpanGambarKeGudangAset } from '../../lib/media/gambar.js';
import { ambilBrandAktif, pastikanFontTersedia } from '../../lib/pustaka-bersama.js';
import { buatBufferEfek } from '../../lib/musik/sintesis.js';
import { daftarProyek } from '../../lib/proyek.js';
import { bersihkanTeksHtml } from '../../lib/storage.js';
import {
  unduhBlobTool,
  eksporSvgListKeZip,
  eksporAnimasiKeWebm,
  sisipkanMediaKeProyek,
  buatInfoPrivasiLokalHtml
} from '../../lib/media/ekspor-tool.js';
import { tampilkanToast } from '../../components/toast.js';

export async function renderAnimatorLogo(kontainer) {
  const [katalog, proyekList, brandAktif] = await Promise.all([
    muatKatalogVisual(),
    daftarProyek(),
    ambilBrandAktif()
  ]);

  const animMasuk = katalog.animasiLogoMasuk || [];
  const animKeluar = katalog.animasiLogoKeluar || [];
  const latarList = katalog.latarLogo || [];
  const fontList = katalog.fontPustaka || [];

  const state = {
    namaMerek: brandAktif?.nama || 'Kanvas Cerita',
    tagline: brandAktif?.tagline || 'Studio Konten Lokal',
    gambarUrl: brandAktif?.logoDataUrl || '',
    animasiMasuk: animMasuk[0]?.id || 'alm-stroke-draw',
    animasiKeluar: animKeluar[0]?.id || 'alk-pudar',
    latarId: latarList[1]?.id || latarList[0]?.id || 'llg-krem-hangat',
    latarWarna: latarList[1]?.warna && latarList[1]?.warna !== 'transparent' ? latarList[1].warna : '#1E1A17',
    warnaAksen: brandAktif?.warnaUtama || '#E4572E',
    warnaTeks: latarList[1]?.warna === '#FBF6EC' ? '#2B2622' : '#FBF6EC',
    font: brandAktif?.fontJudul || 'Bricolage Grotesque',
    durasi: 3,
    sfxId: 'ui-pop',
    proyekId: proyekList[0]?.id || '',
    waktuPlay: 1.5,
    sedangPutar: false
  };
  let timer = null;

  const buatSvgLogo = (t, dur = state.durasi, transparan = false) => {
    const w = 360;
    const h = 360;
    const p = Math.max(0, Math.min(1, t / Math.max(1, dur)));
    const masukP = Math.min(1, p / 0.35);
    const keluarP = p > 0.78 ? (p - 0.78) / 0.22 : 0;
    const ease = 1 - Math.pow(1 - masukP, 3);

    let skala = 1;
    let ty = 0;
    let rot = 0;
    let op = 1 - keluarP;
    let dashOffset = 0;

    if (state.animasiMasuk.includes('pantul') || state.animasiMasuk.includes('bounce')) {
      skala = 0.35 + ease * 0.65 + (masukP < 1 ? Math.sin(masukP * Math.PI * 2.5) * 0.1 : 0);
    } else if (state.animasiMasuk.includes('stroke') || state.animasiMasuk.includes('coret') || state.animasiMasuk.includes('gores')) {
      dashOffset = (1 - ease) * 320;
    } else if (state.animasiMasuk.includes('flip')) {
      skala = 0.2 + Math.abs(Math.cos((1 - ease) * Math.PI * 0.5)) * 0.8;
    } else if (state.animasiMasuk.includes('jatuh') || state.animasiMasuk.includes('geser')) {
      ty = (1 - ease) * -90;
    } else if (state.animasiMasuk.includes('putar')) {
      rot = (1 - ease) * -180;
      skala = 0.4 + ease * 0.6;
    } else if (state.animasiMasuk.includes('glitch')) {
      ty = masukP < 0.8 ? Math.sin(t * 45) * 4 : 0;
    } else {
      op *= ease;
      skala = 0.7 + ease * 0.3;
    }

    const bg = transparan || state.latarId === 'llg-transparan' || state.latarWarna === 'transparent' ? 'none' : state.latarWarna;
    const teks = bersihkanTeksHtml(state.namaMerek || 'Merek');
    const tag = bersihkanTeksHtml(state.tagline || '');

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" height="100%">
        ${bg !== 'none' ? `<rect width="${w}" height="${h}" fill="${bg}"/>` : ''}
        <g opacity="${op.toFixed(2)}" transform="translate(${w / 2}, ${h / 2 + ty}) rotate(${rot.toFixed(1)}) scale(${skala.toFixed(3)})">
          ${
            state.gambarUrl
              ? `<image href="${state.gambarUrl}" x="-82" y="-102" width="164" height="164" preserveAspectRatio="xMidYMid meet"/>`
              : `<rect x="-64" y="-92" width="128" height="128" rx="24" fill="${state.warnaAksen}" stroke="#F6C85F" stroke-width="5" stroke-dasharray="320" stroke-dashoffset="${dashOffset.toFixed(1)}"/>
                 <text x="0" y="-12" text-anchor="middle" font-family="${state.font}, sans-serif" font-size="44" font-weight="900" fill="#FFFFFF">${teks.slice(0, 2).toUpperCase()}</text>`
          }
          <text x="0" y="74" text-anchor="middle" font-family="${state.font}, sans-serif" font-size="24" font-weight="800" fill="${state.warnaTeks}">${teks}</text>
          ${tag ? `<text x="0" y="100" text-anchor="middle" font-family="${state.font}, sans-serif" font-size="13" font-weight="600" fill="${state.warnaAksen}">${tag}</text>` : ''}
        </g>
      </svg>
    `;
  };

  kontainer.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:1rem;">
      ${buatInfoPrivasiLokalHtml()}
      <div class="grid-2" style="align-items:start;">
        <div class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <h3>Pratinjau Intro / Outro Logo</h3>
            <button type="button" class="btn btn-utama btn-kecil" id="logo-putar">▶ Putar + SFX</button>
          </div>
          <div id="logo-kanvas" style="max-width:300px; width:100%; aspect-ratio:1/1; margin:0 auto; border:2px solid var(--warna-garis); border-radius:12px; overflow:hidden; background-image:conic-gradient(#eee 90deg,#ccc 90deg 180deg,#eee 180deg 270deg,#ccc 270deg); background-size:20px 20px;"></div>
          <input id="logo-scrub" type="range" min="0" max="3" step="0.1" value="1.5" />
          <div style="display:flex; gap:0.4rem; flex-wrap:wrap; justify-content:center;">
            <button type="button" class="btn btn-sekunder btn-kecil" id="logo-dl-webm">⬇ Video WebM</button>
            <button type="button" class="btn btn-kecil" id="logo-dl-zip">⬇ Keyframe PNG Transparan (.zip)</button>
            <button type="button" class="btn btn-kecil" id="logo-simpan-aset">💾 Simpan Aset Logo</button>
          </div>
          <p class="teks-sekunder" style="font-size:0.74rem; text-align:center;">Pastikan logo yang dianimasikan merupakan milik Anda atau berlisensi resmi.</p>
        </div>

        <div class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
            <h3>Pengaturan Animasi Merek</h3>
            ${brandAktif ? `<button type="button" class="btn btn-kecil btn-sorot" id="logo-sync-brand">🎨 Pakai Brand Kit (${bersihkanTeksHtml(brandAktif.nama)})</button>` : ''}
          </div>

          <div id="logo-pemilih"></div>

          <div class="grid-2">
            <div class="bidang">
              <label class="label-bidang" for="logo-nama">Nama Merek / Kanal</label>
              <input id="logo-nama" class="input" value="${bersihkanTeksHtml(state.namaMerek)}" />
            </div>
            <div class="bidang">
              <label class="label-bidang" for="logo-tag">Tagline Pendek</label>
              <input id="logo-tag" class="input" value="${bersihkanTeksHtml(state.tagline)}" />
            </div>
          </div>

          <div class="grid-2">
            <div class="bidang">
              <label class="label-bidang" for="logo-masuk">Animasi Masuk (${animMasuk.length})</label>
              <select id="logo-masuk" class="select">
                ${animMasuk.map((a) => `<option value="${a.id}" ${state.animasiMasuk === a.id ? 'selected' : ''}>${a.nama}</option>`).join('')}
              </select>
            </div>
            <div class="bidang">
              <label class="label-bidang" for="logo-keluar">Animasi Keluar / Loop (${animKeluar.length})</label>
              <select id="logo-keluar" class="select">
                ${animKeluar.map((a) => `<option value="${a.id}" ${state.animasiKeluar === a.id ? 'selected' : ''}>${a.nama}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="grid-3">
            <div class="bidang">
              <label class="label-bidang" for="logo-latar">Latar (${latarList.length})</label>
              <select id="logo-latar" class="select">
                ${latarList.map((l) => `<option value="${l.id}" ${state.latarId === l.id ? 'selected' : ''}>${l.nama}</option>`).join('')}
              </select>
            </div>
            <div class="bidang">
              <label class="label-bidang" for="logo-font">Font Merek</label>
              <select id="logo-font" class="select">
                ${fontList.slice(0, 15).map((f) => `<option value="${f.keluarga || f.nama}" ${state.font === (f.keluarga || f.nama) ? 'selected' : ''}>${f.nama}</option>`).join('')}
              </select>
            </div>
            <div class="bidang">
              <label class="label-bidang" for="logo-dur">Durasi (2–10 dtk)</label>
              <input id="logo-dur" type="number" class="input" min="2" max="10" step="0.5" value="${state.durasi}" />
            </div>
          </div>

          <div class="grid-3">
            <div class="bidang">
              <label class="label-bidang" for="logo-aksen">Warna Aksen</label>
              <input id="logo-aksen" type="color" class="input" value="${state.warnaAksen}" style="height:40px; padding:2px;" />
            </div>
            <div class="bidang">
              <label class="label-bidang" for="logo-teks-clr">Warna Teks</label>
              <input id="logo-teks-clr" type="color" class="input" value="${state.warnaTeks}" style="height:40px; padding:2px;" />
            </div>
            <div class="bidang">
              <label class="label-bidang" for="logo-sfx">Efek Suara Pendamping</label>
              <select id="logo-sfx" class="select">
                <option value="ui-pop">Pop Ringan</option>
                <option value="ui-ding">Ding Cerah</option>
                <option value="transisi-whoosh">Whoosh Halus</option>
                <option value="menang-fanfare">Fanfare Singkat</option>
              </select>
            </div>
          </div>

          <div style="display:flex; gap:0.45rem; flex-wrap:wrap; border-top:2px solid var(--warna-garis); padding-top:0.75rem;">
            <select id="logo-proyek" class="select" style="flex:1;">
              <option value="">(Buat Proyek Baru)</option>
              ${proyekList.map((p) => `<option value="${p.id}" ${state.proyekId === p.id ? 'selected' : ''}>${bersihkanTeksHtml(p.judul)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-utama btn-kecil" id="logo-pakai-proyek">✓ Tambah Jadi Intro/Outro Scene</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const renderKanvas = () => {
    kontainer.querySelector('#logo-kanvas').innerHTML = buatSvgLogo(state.waktuPlay, state.durasi);
    const sc = kontainer.querySelector('#logo-scrub');
    sc.max = String(state.durasi);
    sc.value = String(Math.min(state.durasi, state.waktuPlay));
  };

  pasangPemilihGambar(kontainer.querySelector('#logo-pemilih'), {
    multi: false,
    bolehContoh: false,
    label: 'Unggah Logo (SVG / PNG Transparan / JPG) — Opsional',
    onPilih: (item) => {
      state.gambarUrl = item.dataUrl;
      renderKanvas();
    }
  });

  kontainer.querySelector('#logo-sync-brand')?.addEventListener('click', () => {
    if (!brandAktif) return;
    state.namaMerek = brandAktif.nama;
    state.warnaAksen = brandAktif.warnaUtama || '#E4572E';
    if (brandAktif.logoDataUrl) state.gambarUrl = brandAktif.logoDataUrl;
    kontainer.querySelector('#logo-nama').value = state.namaMerek;
    kontainer.querySelector('#logo-aksen').value = state.warnaAksen;
    renderKanvas();
    tampilkanToast('Warna & identitas Brand Kit diterapkan!', 'sukses');
  });

  kontainer.querySelector('#logo-nama').addEventListener('input', (e) => { state.namaMerek = e.target.value; renderKanvas(); });
  kontainer.querySelector('#logo-tag').addEventListener('input', (e) => { state.tagline = e.target.value; renderKanvas(); });
  kontainer.querySelector('#logo-masuk').addEventListener('change', (e) => { state.animasiMasuk = e.target.value; state.waktuPlay = 0.6; renderKanvas(); });
  kontainer.querySelector('#logo-keluar').addEventListener('change', (e) => { state.animasiKeluar = e.target.value; renderKanvas(); });
  kontainer.querySelector('#logo-latar').addEventListener('change', (e) => {
    const l = latarList.find((x) => x.id === e.target.value);
    state.latarId = l?.id || 'llg-krem-hangat';
    state.latarWarna = l?.warna || '#1E1A17';
    renderKanvas();
  });
  kontainer.querySelector('#logo-font').addEventListener('change', (e) => {
    state.font = e.target.value;
    pastikanFontTersedia(state.font);
    renderKanvas();
  });
  kontainer.querySelector('#logo-dur').addEventListener('change', (e) => { state.durasi = Math.max(2, Math.min(10, Number(e.target.value || 3))); renderKanvas(); });
  kontainer.querySelector('#logo-aksen').addEventListener('input', (e) => { state.warnaAksen = e.target.value; renderKanvas(); });
  kontainer.querySelector('#logo-teks-clr').addEventListener('input', (e) => { state.warnaTeks = e.target.value; renderKanvas(); });
  kontainer.querySelector('#logo-sfx').addEventListener('change', (e) => { state.sfxId = e.target.value; });
  kontainer.querySelector('#logo-scrub').addEventListener('input', (e) => { state.waktuPlay = Number(e.target.value); renderKanvas(); });

  kontainer.querySelector('#logo-putar').addEventListener('click', () => {
    if (state.sedangPutar) {
      clearInterval(timer);
      state.sedangPutar = false;
      kontainer.querySelector('#logo-putar').textContent = '▶ Putar + SFX';
      return;
    }
    state.waktuPlay = 0;
    state.sedangPutar = true;
    kontainer.querySelector('#logo-putar').textContent = '⏸ Jeda';
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        const ac = new AC();
        const src = ac.createBufferSource();
        src.buffer = buatBufferEfek(ac, state.sfxId);
        src.connect(ac.destination);
        src.start();
        setTimeout(() => ac.close().catch(() => {}), 2500);
      }
    } catch {}
    timer = setInterval(() => {
      state.waktuPlay += 0.08;
      if (state.waktuPlay >= state.durasi) state.waktuPlay = 0;
      renderKanvas();
    }, 80);
  });

  kontainer.querySelector('#logo-dl-webm').addEventListener('click', async () => {
    tampilkanToast('Merender video logo...', 'info');
    try {
      const blob = await eksporAnimasiKeWebm({
        durasi: state.durasi,
        fps: 24,
        w: 720,
        h: 720,
        buatSvgPadaWaktu: (t) => buatSvgLogo(t, state.durasi, false)
      });
      unduhBlobTool(blob, `logo-anim-${Date.now()}.webm`);
      tampilkanToast('Video logo WebM berhasil diekspor!', 'sukses');
    } catch (err) {
      tampilkanToast(err.message, 'galat');
    }
  });

  kontainer.querySelector('#logo-dl-zip').addEventListener('click', async () => {
    const frames = [0.1, 0.25, 0.4, 0.65, 0.9, 1].map((p) => buatSvgLogo(p * state.durasi, state.durasi, true));
    const zipBlob = await eksporSvgListKeZip(frames, 'logo-keyframe-transparan', 720, 720);
    unduhBlobTool(zipBlob, `logo-keyframe-png-${Date.now()}.zip`);
    tampilkanToast('ZIP keyframe PNG transparan diunduh!', 'sukses');
  });

  kontainer.querySelector('#logo-simpan-aset').addEventListener('click', async () => {
    await simpanGambarKeGudangAset({
      nama: `Logo ${state.namaMerek}`,
      svg: buatSvgLogo(state.durasi * 0.5, state.durasi, true),
      dataUrl: state.gambarUrl || null,
      jenis: 'logo',
      koleksi: 'Logo & Merek',
      tag: ['logo', state.animasiMasuk],
      dibuatDariTool: 'animator-logo'
    });
    tampilkanToast('Logo disimpan ke Gudang Aset!', 'sukses');
  });

  kontainer.querySelector('#logo-proyek').addEventListener('change', (e) => { state.proyekId = e.target.value; });
  kontainer.querySelector('#logo-pakai-proyek').addEventListener('click', async () => {
    const item = {
      id: `lgo_${Date.now().toString(36)}`,
      namaMerek: state.namaMerek,
      tagline: state.tagline,
      gambarUrl: state.gambarUrl,
      animasiMasuk: state.animasiMasuk,
      latarWarna: state.latarId === 'llg-transparan' || state.latarWarna === 'transparent' ? '#1E1A17' : state.latarWarna,
      warnaAksen: state.warnaAksen,
      warnaTeks: state.warnaTeks
    };
    const { proyek } = await sisipkanMediaKeProyek({
      proyekId: state.proyekId,
      jenis: 'logo',
      item,
      judulScene: `Intro/Outro ${state.namaMerek}`,
      durasi: state.durasi,
      narasi: `${state.namaMerek} — ${state.tagline}`
    });
    tampilkanToast(`Animasi logo disisipkan ke "${proyek.judul}"!`, 'sukses');
  });

  renderKanvas();
  return () => clearInterval(timer);
}
