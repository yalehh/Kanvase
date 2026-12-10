// Langkah 3 Wizard: Gaya & Tokoh (3 panel: Gaya, Tokoh Tetap, Penataan Scene + Editor Kamar Belajar & Aksi Karakter)
import { DAFTAR_GAYA, ambilGaya } from '../../lib/gaya.js';
import { POSE_LIST } from '../../lib/pose.js';
import { PRESET_LATAR, renderScene, ambilPresetLatar } from '../../lib/renderer.js';
import { renderOpsiPresetLatarGrouped } from '../../lib/latar/preset-latar.js';
import { ambilDataSinkron } from '../../lib/data-loader.js';
import { bungkusSvgTokohMandiri } from '../../lib/tokoh/rig.js';
import {
  buatTokohBeruangTosca,
  GAYA_GERAK_PRESETS,
  TINGKAT_KEHALUSAN_LIST,
  normalisasiKonfigAnimasi,
  bacaKonfigAnimasiGlobal
} from '../../lib/tokoh/animasi-aksi.js';
import { ambilPresetKarakterBawaan } from '../../lib/tokoh/preset-karakter.js';
import {
  ambilSemuaPresetAdegan,
  terapkanPresetAdegan,
  simpanPresetAdeganPengguna,
  ambilPetaSlotUntukLatar
} from '../../lib/latar/preset-adegan.js';
import { buatPanelKarakter } from '../../components/panel-karakter.js';
import { normalisasiKonfigKamarBelajar, SLOT_KARAKTER_KAMAR } from '../../lib/latar/kamar-belajar/index.js';
import { normalisasiKonfigKafeSantai, SLOT_KARAKTER_KAFE } from '../../lib/latar/kafe-santai/index.js';
import { buatEditorKamarBelajar } from '../../components/editor-kamar-belajar.js';
import { buatEditorKafeSantai } from '../../components/editor-kafe-santai.js';
import { buatEditorLatarModular, ambilSpecLatarBaru } from '../../components/editor-latar-modular.js';
import { buatEditorAksiKarakter } from '../../components/editor-aksi-karakter.js';
import { petakanTokohKeSuara } from '../../lib/suara/pustaka.js';
import { ambilDaftarDropdownSuara, cariPenggantiTerdekatTerpasang } from '../../lib/suara/pustaka-permanen.js';
import { buatId } from '../../lib/proyek.js';
import { bersihkanTeksHtml } from '../../lib/storage.js';
import { bukaModal } from '../../components/modal.js';
import { tampilkanToast } from '../../components/toast.js';

export function renderLangkah3(kontainer, proyek, { tandaiUbah, perbaruiFooter }) {
  const katalog = ambilDataSinkron('katalog-tokoh') || [];
  const bagian = ambilDataSinkron('tokoh-bagian') || { ekspresi: [] };
  let indeksSceneAktif = 0;
  let tokohTerpilihIdx = 0;
  let waktuPratinjau = 0.4;
  let sedangPutar = false;
  let rafId = null;
  let terakhirFrame = 0;

  const hentikanPutar = () => {
    sedangPutar = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  };

  // Pastikan setiap scene punya penempatan minimal bila tokoh sudah ada
  const pastikanPenempatanAwal = () => {
    if (proyek.tokoh.length === 0) return;
    for (const s of proyek.scenes) {
      if (!s.penempatan || s.penempatan.length === 0) {
        const isKamar = s.latar?.preset === 'kamar-belajar-malam';
        const isKafe = s.latar?.preset === 'kafe-santai';
        const specBaru = ambilSpecLatarBaru(s.latar?.preset);
        const isMod = isKamar || isKafe || Boolean(specBaru);
        const slotMap = isKafe ? SLOT_KARAKTER_KAFE : specBaru ? specBaru.slotMap : SLOT_KARAKTER_KAMAR;
        s.penempatan = [
          {
            tokohId: proyek.tokoh[0].id,
            x: isMod ? slotMap.tengah.x : 50,
            y: isMod ? slotMap.tengah.y : 64,
            slotKarakter: isMod ? 'tengah' : undefined,
            skala: isMod ? 1.8 : 1.4,
            hadap: 'kanan',
            pose: 'bicara',
            ekspresi: proyek.tokoh[0].ekspresiDefault || 'senang',
            aksi: 'bicara',
            masuk: 'pudar',
            keluar: 'pudar',
            timelineAksi: []
          }
        ];
      }
    }
  };

  const tambahTokohKeProyek = (kandidat) => {
    const tokohBaru = {
      id: buatId('tkh'),
      katalogId: kandidat.id || kandidat.katalogId || null,
      nama: kandidat.nama,
      peran: kandidat.peran,
      deskripsi: kandidat.deskripsi,
      kategori: kandidat.kategori,
      gayaIdle: kandidat.gayaIdle || 'napas-telinga',
      bagian: kandidat.bagian ? structuredClone(kandidat.bagian) : undefined,
      rakitan: structuredClone(kandidat.rakitan),
      warna: structuredClone(kandidat.warna),
      ekspresiDefault: kandidat.ekspresiDefault || 'senang',
      kecepatanGerak: 1
    };
    proyek.tokoh.push(tokohBaru);
    const presetDefault = petakanTokohKeSuara(tokohBaru);
    const entriSuara = {
      tokohId: tokohBaru.id,
      presetId: presetDefault,
      rate: 1,
      pitch: 1,
      volume: 1,
      jeda: 150
    };
    proyek.audio.suara.push(entriSuara);
    cariPenggantiTerdekatTerpasang(presetDefault)
      .then((res) => {
        if (res?.suara?.id) entriSuara.suaraId = res.suara.id;
      })
      .catch(() => {});
    pastikanPenempatanAwal();
    tandaiUbah();
    perbaruiFooter();
  };

  const saranTokohAI = () => {
    const teksNaskah = proyek.scenes.map((s) => `${s.narasi} ${s.deskripsiVisual}`).join(' ').toLowerCase();
    const skor = katalog.map((t) => {
      let s = 0;
      for (const kata of (t.kataKunci || '').split(/\s+/)) {
        if (kata.length > 3 && teksNaskah.includes(kata)) s += 3;
      }
      if (teksNaskah.includes((proyek.pengaturan?.tujuan || '').toLowerCase())) s += 1;
      return { t, s };
    });
    skor.sort((a, b) => b.s - a.s);
    return skor.slice(0, 6).map((x) => x.t);
  };

  const bukaPickerKatalog = () => {
    let cari = '';
    const box = document.createElement('div');
    const saran = saranTokohAI();
    box.innerHTML = `
      <div style="margin-bottom:0.75rem;">
        <strong>Saran Tokoh Sesuai Naskah</strong>
        <div style="display:flex; gap:0.5rem; overflow-x:auto; padding:0.4rem 0;" id="baris-saran-tokoh"></div>
      </div>
      <div class="bidang" style="margin-bottom:0.75rem;">
        <label class="label-bidang" for="cari-tokoh-modal">Cari dari 500 Tokoh Katalog</label>
        <input id="cari-tokoh-modal" class="input" type="search" placeholder="Ketik nama, peran (Dokter, Kucing, Pelajar, Dalang)..." />
      </div>
      <div id="hasil-tokoh-modal" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); gap:0.65rem; max-height:330px; overflow-y:auto;"></div>
    `;
    const tutup = bukaModal({ judul: 'Pilih Tokoh untuk Proyek', isiNode: box, lebarMaks: 720 });

    const saranEl = box.querySelector('#baris-saran-tokoh');
    for (const st of saran.slice(0, 4)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-kecil btn-sorot';
      b.textContent = `+ ${st.nama} (${st.peran})`;
      b.addEventListener('click', () => {
        tambahTokohKeProyek(st);
        tutup();
        render();
        tampilkanToast(`${st.nama} ditambahkan ke proyek!`, 'sukses');
      });
      saranEl.appendChild(b);
    }

    const hasilEl = box.querySelector('#hasil-tokoh-modal');
    const renderHasil = () => {
      const q = cari.trim().toLowerCase();
      const daftar = katalog
        .filter((t) => !q || t.nama.toLowerCase().includes(q) || t.peran.toLowerCase().includes(q) || t.kategori.toLowerCase().includes(q))
        .slice(0, 36);
      hasilEl.innerHTML = '';
      for (const t of daftar) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'kartu';
        btn.style.padding = '0.6rem';
        btn.style.textAlign = 'center';
        btn.innerHTML = `
          <div style="display:flex; justify-content:center;">${bungkusSvgTokohMandiri(t, { lebar: 76, tinggi: 92 })}</div>
          <strong style="font-size:0.85rem;">${t.nama}</strong>
          <div class="teks-sekunder" style="font-size:0.74rem;">${t.peran}</div>
        `;
        btn.addEventListener('click', () => {
          tambahTokohKeProyek(t);
          tutup();
          render();
          tampilkanToast(`${t.nama} ditambahkan ke tokoh tetap proyek!`, 'sukses');
        });
        hasilEl.appendChild(btn);
      }
    };

    box.querySelector('#cari-tokoh-modal').addEventListener('input', (e) => {
      cari = e.target.value;
      renderHasil();
    });
    renderHasil();
  };

  const bukaPanelKarakterModal = ({ untukSlotIdx = null } = {}) => {
    const wadahModal = document.createElement('div');
    const penSlot = untukSlotIdx !== null ? proyek.scenes[indeksSceneAktif]?.penempatan?.[untukSlotIdx] : null;
    const tokohSlot = penSlot
      ? proyek.tokoh.find((t) => t.id === penSlot.tokohId) || proyek.tokoh[0]
      : null;

    let tutupModal = () => {};
    const panel = buatPanelKarakter({
      karakterAwal: tokohSlot || ambilPresetKarakterBawaan('preset-kiko'),
      labelTerapkan: penSlot ? '✓ Pasang ke Slot Ini' : '+ Tambahkan ke Proyek',
      onTerapkan: (hasilKarakter) => {
        if (penSlot) {
          let existing = proyek.tokoh.find((t) => t.id === hasilKarakter.id || t.katalogId === hasilKarakter.id);
          if (!existing) {
            const baru = {
              ...structuredClone(hasilKarakter),
              id: buatId('tkh'),
              katalogId: hasilKarakter.katalogId || hasilKarakter.id || null
            };
            proyek.tokoh.push(baru);
            proyek.audio.suara.push({
              tokohId: baru.id,
              presetId: petakanTokohKeSuara(baru),
              rate: 1,
              pitch: 1,
              volume: 1,
              jeda: 150
            });
            existing = baru;
          } else {
            Object.assign(existing, {
              nama: hasilKarakter.nama,
              peran: hasilKarakter.peran,
              deskripsi: hasilKarakter.deskripsi,
              kategori: hasilKarakter.kategori,
              gayaIdle: hasilKarakter.gayaIdle,
              gayaGerak: hasilKarakter.gayaGerak,
              bagian: structuredClone(hasilKarakter.bagian),
              rakitan: structuredClone(hasilKarakter.rakitan),
              warna: structuredClone(hasilKarakter.warna)
            });
          }
          penSlot.tokohId = existing.id;
          tampilkanToast(`Slot diperbarui dengan "${existing.nama}"!`, 'sukses');
        } else {
          tambahTokohKeProyek(hasilKarakter);
          tampilkanToast(`"${hasilKarakter.nama}" ditambahkan ke tokoh tetap!`, 'sukses');
        }
        panel.hancurkan();
        tutupModal();
        tandaiUbah();
        perbaruiFooter();
        render();
      }
    });
    wadahModal.appendChild(panel.elemen);
    tutupModal = bukaModal({
      judul: penSlot ? 'Pilih atau Edit Karakter Slot' : 'Studio Panel Karakter (10 Preset & Modular)',
      isiNode: wadahModal,
      lebarMaks: 860,
      onTutup: () => panel.hancurkan()
    });
  };

  const render = () => {
    hentikanPutar();
    const sceneAktif = proyek.scenes[indeksSceneAktif] || proyek.scenes[0];
    if (!sceneAktif) return;
    if (!Array.isArray(sceneAktif.penempatan)) sceneAktif.penempatan = [];
    if (tokohTerpilihIdx >= sceneAktif.penempatan.length) {
      tokohTerpilihIdx = Math.max(0, sceneAktif.penempatan.length - 1);
    }
    const isKamar = sceneAktif.latar?.preset === 'kamar-belajar-malam';
    const isKafe = sceneAktif.latar?.preset === 'kafe-santai';
    const specBaru = ambilSpecLatarBaru(sceneAktif.latar?.preset);
    const isModular = isKamar || isKafe || Boolean(specBaru);
    const durasiScene = Math.max(1, Number(sceneAktif.durasi || 5));

    kontainer.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem; margin-bottom:1.25rem;">
        <div>
          <h2>Langkah 3: Gaya Visual & Tokoh Proyek</h2>
          <p class="teks-sekunder" style="font-size:0.9rem;">Pilih gaya, tetapkan tokoh konsisten, atur Kamar Belajar, ekspresi, dan timeline aksi per adegan.</p>
        </div>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-sekunder" id="btn-tata-otomatis">🪄 Tata Otomatis Semua Scene</button>
          <a href="#/tool/pembuat-latar" class="btn btn-kecil">🏠 Studio Kamar Belajar</a>
          <a href="#/tool/bengkel-tokoh" class="btn btn-kecil">🧑 Bengkel Tokoh</a>
        </div>
      </div>

      <div class="kartu" style="margin-bottom:1.25rem;">
        <div style="display:flex; flex-wrap:wrap; gap:1rem; align-items:flex-end; justify-content:space-between;">
          <div class="bidang" style="min-width:250px; flex:1;">
            <label class="label-bidang" for="pilih-gaya-proyek">Gaya Visual Aktif (62 Pilihan)</label>
            <select id="pilih-gaya-proyek" class="select">
              ${DAFTAR_GAYA.map((g) => `<option value="${g.id}" ${proyek.gaya?.id === g.id ? 'selected' : ''}>${g.kelompok}: ${g.nama}</option>`).join('')}
            </select>
          </div>
          <div style="display:flex; gap:0.5rem; align-items:center; flex-wrap:wrap;">
            <button type="button" class="btn btn-kecil" id="btn-terapkan-gaya-latar">Terapkan Gaya & Latar ke Semua Scene</button>
          </div>
        </div>

        <div style="margin-top:1rem; padding-top:0.85rem; border-top:1px solid var(--warna-garis-halus);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem; flex-wrap:wrap; gap:0.5rem;">
            <strong>Tokoh Tetap Proyek (${proyek.tokoh.length})</strong>
            <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
              <button type="button" class="btn btn-kecil btn-sekunder" id="btn-buka-panel-karakter" style="min-height:44px;">🎭 Panel Karakter (10 Preset)</button>
              <button type="button" class="btn btn-kecil btn-sorot" id="btn-tambah-beruang-tosca" style="min-height:44px;">🐻 + Kiko</button>
              <button type="button" class="btn btn-kecil btn-utama" id="btn-tambah-tokoh-proyek" style="min-height:44px;">+ Katalog 500</button>
            </div>
          </div>
          <div id="baris-tokoh-tetap" style="display:flex; gap:0.65rem; flex-wrap:wrap;"></div>
        </div>
      </div>

      <div class="studio-3-kolom">
        <aside class="kartu" style="padding:0.85rem;">
          <strong style="display:block; margin-bottom:0.6rem;">Daftar Adegan</strong>
          <div id="daftar-scene-kiri" style="display:flex; flex-direction:column; gap:0.45rem;"></div>
        </aside>

        <section class="kanvas-bungkus">
          <div style="width:100%; display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
            <strong>Adegan ${indeksSceneAktif + 1}: ${sceneAktif.judul}</strong>
            <span class="teks-sekunder" style="font-size:0.76rem;">${isKamar ? 'Geser properti atau tokoh di panggung' : 'Klik/geser tokoh di panggung'}</span>
          </div>
          <div class="panggung-svg-bingkai" data-rasio="${proyek.pengaturan.rasio}" style="aspect-ratio:${proyek.pengaturan.rasio.replace(':', '/')};">
            <div id="kanvas-preview-l3" style="width:100%; height:100%; cursor:grab;"></div>
          </div>
          <div style="width:100%; display:flex; align-items:center; gap:0.45rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-utama btn-kecil" id="l3-btn-putar">▶ Putar</button>
            <input type="range" id="l3-slider-waktu" min="0" max="${durasiScene}" step="0.05" value="${Math.min(durasiScene, waktuPratinjau)}" style="flex:1; min-width:90px;" />
            <span class="mono" id="l3-label-waktu" style="font-size:0.75rem;">${waktuPratinjau.toFixed(1)}s</span>
          </div>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap; width:100%;">
            <button type="button" class="btn btn-kecil" id="btn-salin-sebelumnya" ${indeksSceneAktif === 0 ? 'disabled' : ''}>Salin Penataan Scene Sebelumnya</button>
          </div>
        </section>

        <aside class="kartu" style="padding:0.9rem; display:flex; flex-direction:column; gap:0.75rem;" id="panel-properti-scene"></aside>
      </div>
    `;

    // Pilih gaya
    kontainer.querySelector('#pilih-gaya-proyek').addEventListener('change', (e) => {
      proyek.gaya = structuredClone(ambilGaya(e.target.value));
      tandaiUbah();
      perbaruiFooter();
      render();
    });

    kontainer.querySelector('#btn-terapkan-gaya-latar').addEventListener('click', () => {
      const latarSekarang = structuredClone(sceneAktif.latar);
      for (const s of proyek.scenes) {
        s.latar = structuredClone(latarSekarang);
        const modAktif =
          s.latar.preset === 'kamar-belajar-malam' ||
          s.latar.preset === 'kafe-santai' ||
          Boolean(ambilSpecLatarBaru(s.latar.preset));
        if (!modAktif) {
          s.latar.warnaUtama = proyek.gaya.palet.latar;
          s.latar.warnaAksen = proyek.gaya.palet.sorot;
        }
      }
      tandaiUbah();
      render();
      tampilkanToast('Gaya dan latar diterapkan ke semua adegan!', 'sukses');
    });

    // Tokoh tetap
    const barisTokoh = kontainer.querySelector('#baris-tokoh-tetap');
    if (proyek.tokoh.length === 0) {
      barisTokoh.innerHTML = `<p class="teks-sekunder" style="font-size:0.85rem;">Belum ada tokoh. Tambahkan Kiko (Beruang Tosca) atau pilih dari 500 tokoh.</p>`;
    } else {
      proyek.tokoh.forEach((tk, i) => {
        const item = document.createElement('div');
        item.style.display = 'inline-flex';
        item.style.alignItems = 'center';
        item.style.gap = '0.45rem';
        item.style.padding = '0.35rem 0.6rem';
        item.style.border = '2px solid var(--warna-garis)';
        item.style.borderRadius = '10px';
        item.style.background = 'var(--warna-permukaan-2)';
        item.innerHTML = `
          <span>${bungkusSvgTokohMandiri(tk, { lebar: 32, tinggi: 38, gaya: proyek.gaya })}</span>
          <span style="font-size:0.82rem; font-weight:700;">${tk.nama}</span>
          <button type="button" class="btn-polos" data-hapus-tk="${i}" aria-label="Hapus ${tk.nama}" style="padding:2px 4px; font-size:0.8rem;">✕</button>
        `;
        item.querySelector('[data-hapus-tk]').addEventListener('click', () => {
          const removed = proyek.tokoh.splice(i, 1)[0];
          for (const s of proyek.scenes) {
            s.penempatan = (s.penempatan || []).filter((p) => p.tokohId !== removed.id);
          }
          tandaiUbah();
          perbaruiFooter();
          render();
        });
        barisTokoh.appendChild(item);
      });
    }

    kontainer.querySelector('#btn-buka-panel-karakter').addEventListener('click', () => {
      bukaPanelKarakterModal({ untukSlotIdx: null });
    });
    kontainer.querySelector('#btn-tambah-beruang-tosca').addEventListener('click', () => {
      tambahTokohKeProyek(buatTokohBeruangTosca());
      render();
      tampilkanToast('Kiko (Beruang Tosca) siap beraksi di adegan!', 'sukses');
    });
    kontainer.querySelector('#btn-tambah-tokoh-proyek').addEventListener('click', bukaPickerKatalog);

    // Daftar scene kiri
    const kiriEl = kontainer.querySelector('#daftar-scene-kiri');
    proyek.scenes.forEach((s, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn btn-kecil ${idx === indeksSceneAktif ? 'btn-sorot' : ''}`;
      btn.style.justifyContent = 'space-between';
      btn.innerHTML = `<span>${idx + 1}. ${(s.judul || 'Adegan').slice(0, 18)}</span><span class="mono">${s.durasi}s</span>`;
      btn.addEventListener('click', () => {
        indeksSceneAktif = idx;
        waktuPratinjau = 0.4;
        render();
      });
      kiriEl.appendChild(btn);
    });

    // Render SVG kanvas & Putar/Jeda
    const kanvasEl = kontainer.querySelector('#kanvas-preview-l3');
    const sliderWaktu = kontainer.querySelector('#l3-slider-waktu');
    const labelWaktu = kontainer.querySelector('#l3-label-waktu');
    const btnPutar = kontainer.querySelector('#l3-btn-putar');

    const gambarUlangKanvas = (opsiRender = {}) => {
      renderScene(sceneAktif, proyek, kanvasEl, {
        waktu: waktuPratinjau,
        idSuffix: 'l3',
        transisiHalus: Boolean(opsiRender?.transisiHalus)
      });
      sliderWaktu.value = String(Math.min(durasiScene, waktuPratinjau));
      labelWaktu.textContent = `${waktuPratinjau.toFixed(1)}s`;
    };
    gambarUlangKanvas();

    btnPutar.addEventListener('click', () => {
      if (sedangPutar) {
        hentikanPutar();
        btnPutar.textContent = '▶ Putar';
        return;
      }
      if (waktuPratinjau >= durasiScene - 0.05) waktuPratinjau = 0;
      sedangPutar = true;
      btnPutar.textContent = '⏸ Jeda';
      terakhirFrame = performance.now();
      const loop = (now) => {
        if (!sedangPutar) return;
        const dt = Math.min(0.08, (now - terakhirFrame) / 1000);
        terakhirFrame = now;
        waktuPratinjau += dt;
        if (waktuPratinjau >= durasiScene) waktuPratinjau = 0;
        gambarUlangKanvas();
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    });

    sliderWaktu.addEventListener('input', () => {
      hentikanPutar();
      btnPutar.textContent = '▶ Putar';
      waktuPratinjau = Number(sliderWaktu.value);
      gambarUlangKanvas();
    });

    let editorKamarRef = null;
    kanvasEl.addEventListener('mousedown', (e) => {
      const attrSelector = isKafe ? '[data-kafe-prop]' : '[data-latar-prop], [data-kamar-prop]';
      const propG = e.target.closest?.(attrSelector);
      if (isModular && propG) {
        const propId = isKafe
          ? propG.dataset.kafeProp
          : (propG.dataset.latarProp || propG.dataset.kamarProp);
        const terkunci = specBaru ? specBaru.propTerkunci : ['wallpaper', 'dindingBata', 'lantai', 'lantaiKotak', 'vignette'];
        if (!terkunci.includes(propId)) {
          const cfg = isKafe
            ? normalisasiKonfigKafeSantai(sceneAktif.latar)
            : specBaru
              ? specBaru.normalisasi(sceneAktif.latar)
              : normalisasiKonfigKamarBelajar(sceneAktif.latar);
          sceneAktif.latar = cfg;
          const ps = cfg.properti[propId];
          if (ps) {
            editorKamarRef?.setPropertiAktif(propId);
            const startX = e.clientX;
            const startY = e.clientY;
            const baseDx = ps.dx || 0;
            const baseDy = ps.dy || 0;
            const rect = kanvasEl.getBoundingClientRect();
            const onMove = (ev) => {
              ps.dx = Math.round(baseDx + ((ev.clientX - startX) / rect.width) * 360);
              ps.dy = Math.round(baseDy + ((ev.clientY - startY) / rect.height) * 640);
              gambarUlangKanvas();
            };
            const onUp = () => {
              window.removeEventListener('mousemove', onMove);
              window.removeEventListener('mouseup', onUp);
              tandaiUbah();
              editorKamarRef?.segarkan();
            };
            window.addEventListener('mousemove', onMove);
            window.addEventListener('mouseup', onUp);
            return;
          }
        }
      }

      const klikTokohG = e.target.closest?.('[data-penempatan-idx]');
      if (klikTokohG) {
        const idxKlik = Number(klikTokohG.dataset.penempatanIdx);
        if (Number.isInteger(idxKlik) && sceneAktif.penempatan?.[idxKlik]) {
          tokohTerpilihIdx = idxKlik;
        }
      }

      const pen = sceneAktif.penempatan?.[tokohTerpilihIdx];
      if (!pen) return;
      const rect = kanvasEl.getBoundingClientRect();
      let bergerak = false;
      const onMove = (ev) => {
        bergerak = true;
        pen.slotKarakter = undefined;
        pen.x = Math.round(Math.max(10, Math.min(90, ((ev.clientX - rect.left) / rect.width) * 100)));
        pen.y = Math.round(Math.max(20, Math.min(88, ((ev.clientY - rect.top) / rect.height) * 100)));
        gambarUlangKanvas();
      };
      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        if (bergerak) tandaiUbah();
        render();
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });

    // Panel properti kanan
    const kananEl = kontainer.querySelector('#panel-properti-scene');
    const penAktif = sceneAktif.penempatan?.[tokohTerpilihIdx];
    const daftarPresetAdegan = ambilSemuaPresetAdegan();
    const jumlahSlot = sceneAktif.penempatan.length;
    kananEl.innerHTML = `
      <strong>Properti Adegan ${indeksSceneAktif + 1}</strong>

      <div class="kartu" style="padding:0.65rem; background:var(--warna-permukaan-2); display:flex; flex-direction:column; gap:0.45rem;">
        <label class="label-bidang" for="prop-preset-adegan">🎬 Preset Adegan Cepat (${daftarPresetAdegan.length})</label>
        <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
          <select id="prop-preset-adegan" class="select" style="flex:1; min-width:150px; min-height:44px;">
            ${daftarPresetAdegan.map((pa) => `<option value="${pa.id}">${pa.ikon || '🎬'} ${bersihkanTeksHtml(pa.nama)}</option>`).join('')}
          </select>
          <button type="button" class="btn btn-kecil btn-sorot" id="btn-pakai-preset-adegan" style="min-height:44px;">Terapkan</button>
        </div>
        <button type="button" class="btn btn-kecil" id="btn-simpan-preset-adegan" style="min-height:44px;">💾 Simpan Susunan Ini Jadi Preset</button>
      </div>

      <div class="bidang">
        <label class="label-bidang">Latar Belakang (${PRESET_LATAR.length} preset)</label>
        <select id="prop-latar" class="select">
          ${renderOpsiPresetLatarGrouped(sceneAktif.latar?.preset)}
        </select>
      </div>
      <div id="wadah-editor-kamar-l3"></div>
      <div class="bidang">
        <label class="label-bidang">Efek Kamera</label>
        <select id="prop-kamera" class="select">
          ${[
            ['diam', 'Diam (Statis)'],
            ['zoomMasuk', 'Zoom Masuk Halus'],
            ['zoomKeluar', 'Zoom Keluar Halus'],
            ['geserKiri', 'Geser Kiri (Pan)'],
            ['geserKanan', 'Geser Kanan (Pan)'],
            ['goyang', 'Goyang Ringan'],
            ['ikutiTokoh', 'Ikuti Tokoh Bicara / Bergerak']
          ]
            .map(([k, lbl]) => `<option value="${k}" ${sceneAktif.efekKamera === k ? 'selected' : ''}>${lbl}</option>`)
            .join('')}
        </select>
      </div>

      ${(() => {
        const animCfg = normalisasiKonfigAnimasi(proyek.animasi || bacaKonfigAnimasiGlobal());
        return `
          <details class="kartu" style="padding:0.65rem; background:var(--warna-permukaan-2);">
            <summary style="cursor:pointer; font-weight:800; font-size:0.82rem;">✨ Kehalusan Animasi (${animCfg.tingkatKehalusan})</summary>
            <div style="display:flex; flex-direction:column; gap:0.45rem; margin-top:0.55rem;">
              <div class="bidang">
                <label class="label-bidang" for="anim-tingkat">Tingkat Kehalusan</label>
                <select id="anim-tingkat" class="select" style="min-height:38px;">
                  ${TINGKAT_KEHALUSAN_LIST.map((t) => `<option value="${t.id}" ${animCfg.tingkatKehalusan === t.id ? 'selected' : ''}>${t.nama}</option>`).join('')}
                </select>
              </div>
              <label style="font-size:0.75rem; font-weight:700;">Gerak Sekunder Rambut/Kain (<span id="lbl-anim-sekunder">${Math.round(animCfg.intensitasSekunder * 100)}%</span>)
                <input id="anim-sekunder" type="range" min="0" max="1.6" step="0.1" value="${animCfg.intensitasSekunder}" />
              </label>
              <label style="font-size:0.75rem; font-weight:700;">Squash & Stretch (<span id="lbl-anim-squash">${Math.round(animCfg.intensitasSquash * 100)}%</span>)
                <input id="anim-squash" type="range" min="0" max="1.6" step="0.1" value="${animCfg.intensitasSquash}" />
              </label>
              <label style="font-size:0.75rem; font-weight:700;">Kecepatan Global (<span id="lbl-anim-kec">${animCfg.kecepatanGlobal.toFixed(1)}x</span>)
                <input id="anim-kecepatan" type="range" min="0.5" max="1.8" step="0.1" value="${animCfg.kecepatanGlobal}" />
              </label>
              <div style="display:flex; gap:0.5rem; flex-wrap:wrap; font-size:0.74rem;">
                <label><input id="anim-napas" type="checkbox" ${animCfg.napasAktif ? 'checked' : ''} /> Napas</label>
                <label><input id="anim-kedip" type="checkbox" ${animCfg.kedipAktif ? 'checked' : ''} /> Kedip</label>
                <label><input id="anim-squash-cek" type="checkbox" ${animCfg.squashAktif ? 'checked' : ''} /> Squash</label>
                <label><input id="anim-hemat" type="checkbox" ${animCfg.modeHemat ? 'checked' : ''} /> Mode Hemat HP</label>
              </div>
            </div>
          </details>
        `;
      })()}

      <hr style="border:none; border-top:1px solid var(--warna-garis-halus); width:100%; margin:0.25rem 0;" />

      <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; flex-wrap:wrap;">
        <strong>Slot Karakter (${jumlahSlot}/3)</strong>
        <button type="button" class="btn btn-kecil btn-utama" id="btn-pasang-tokoh" ${jumlahSlot >= 3 ? 'disabled' : ''} style="min-height:44px;">+ Tambah Slot</button>
      </div>

      ${
        jumlahSlot === 0
          ? `<p class="teks-sekunder" style="font-size:0.82rem;">Belum ada karakter di adegan ini. Klik "+ Tambah Slot" atau pilih Preset Adegan di atas.</p>`
          : `
          <div style="display:flex; gap:0.35rem; flex-wrap:wrap;" id="daftar-slot-karakter">
            ${sceneAktif.penempatan
              .map((p, idx) => {
                const tk = proyek.tokoh.find((t) => t.id === p.tokohId) || proyek.tokoh[idx];
                const nama = tk?.nama || `Slot ${idx + 1}`;
                const tagSlot = p.slotKarakter ? p.slotKarakter.toUpperCase() : 'BEBAS';
                return `<button type="button" class="btn btn-kecil ${idx === tokohTerpilihIdx ? 'btn-sorot' : ''}" data-pilih-slot="${idx}" style="min-height:44px;">${idx + 1}. ${bersihkanTeksHtml(nama)} (${tagSlot})</button>`;
              })
              .join('')}
          </div>

          <div class="bidang">
            <label class="label-bidang" for="prop-mode-dialog">Mode Dialog Multi-Karakter</label>
            <select id="prop-mode-dialog" class="select" style="min-height:44px;">
              <option value="bergantian" ${sceneAktif.modeDialog !== 'serentak' ? 'selected' : ''}>💬 Bergantian (Turn-Taking)</option>
              <option value="serentak" ${sceneAktif.modeDialog === 'serentak' ? 'selected' : ''}>🗣️ Serentak</option>
            </select>
          </div>

          ${
            penAktif
              ? `
              <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                <button type="button" class="btn btn-kecil btn-sekunder" id="btn-edit-karakter-slot" style="min-height:44px; flex:1;">🎨 Pilih / Edit Karakter</button>
                <button type="button" class="btn btn-kecil" id="btn-tukar-slot" ${jumlahSlot < 2 ? 'disabled' : ''} style="min-height:44px;">🔀 Tukar Posisi</button>
                <button type="button" class="btn btn-kecil" id="btn-duplikat-slot" ${jumlahSlot >= 3 ? 'disabled' : ''} style="min-height:44px;">📄 Duplikat</button>
                <button type="button" class="btn btn-kecil btn-bahaya" id="btn-hapus-slot" style="min-height:44px; min-width:44px;" aria-label="Hapus Slot">🗑️</button>
              </div>

              <div class="bidang">
                <label class="label-bidang" for="prop-teks-dialog">💬 Dialog Slot Ini (Muncul di Gelembung & Lip-Sync)</label>
                <textarea id="prop-teks-dialog" class="textarea" rows="2" style="min-height:66px;" placeholder="Contoh: Ayo kita belajar bareng malam ini!">${bersihkanTeksHtml(penAktif.teksDialog || '')}</textarea>
              </div>

              <div class="grid-2" style="gap:0.5rem;">
                <div class="bidang">
                  <label class="label-bidang" for="prop-tokoh-id">Tokoh Proyek</label>
                  <select id="prop-tokoh-id" class="select" style="min-height:44px;">
                    ${proyek.tokoh.map((t) => `<option value="${t.id}" ${penAktif.tokohId === t.id ? 'selected' : ''}>${bersihkanTeksHtml(t.nama)}</option>`).join('')}
                  </select>
                </div>
                <div class="bidang">
                  <label class="label-bidang" for="prop-slot-posisi">Posisi Slot</label>
                  <select id="prop-slot-posisi" class="select" style="min-height:44px;">
                    ${Object.values(ambilPetaSlotUntukLatar(sceneAktif.latar?.preset, sceneAktif.latar))
                      .map((s) => `<option value="${s.id}" ${penAktif.slotKarakter === s.id ? 'selected' : ''}>${bersihkanTeksHtml(s.nama)}</option>`)
                      .join('')}
                    <option value="bebas" ${!penAktif.slotKarakter ? 'selected' : ''}>Bebas (Geser Kanvas)</option>
                  </select>
                </div>
              </div>

              <div class="bidang">
                <label class="label-bidang" for="prop-suara-tokoh">Suara Tokoh (Pustaka Suara)</label>
                <select id="prop-suara-tokoh" class="select" style="min-height:44px;">
                  <option value="">Memuat Pustaka Suara...</option>
                </select>
              </div>

              <div class="grid-2" style="gap:0.5rem;">
                <div class="bidang">
                  <label class="label-bidang" for="prop-pose">Pose (45 pilihan)</label>
                  <select id="prop-pose" class="select" style="min-height:44px;">
                    ${POSE_LIST.map((p) => `<option value="${p.id}" ${penAktif.pose === p.id ? 'selected' : ''}>${p.nama}</option>`).join('')}
                  </select>
                </div>
                <div class="bidang">
                  <label class="label-bidang" for="prop-ekspresi">Ekspresi (14 pilihan)</label>
                  <select id="prop-ekspresi" class="select" style="min-height:44px;">
                    ${(bagian.ekspresi || []).map((ex) => `<option value="${ex.id}" ${penAktif.ekspresi === ex.id ? 'selected' : ''}>${ex.nama}</option>`).join('')}
                  </select>
                </div>
              </div>

              <div class="grid-3" style="gap:0.45rem;">
                <div class="bidang">
                  <label class="label-bidang" for="prop-hadap">Hadap</label>
                  <select id="prop-hadap" class="select" style="min-height:44px;">
                    <option value="kanan" ${penAktif.hadap !== 'kiri' ? 'selected' : ''}>Kanan</option>
                    <option value="kiri" ${penAktif.hadap === 'kiri' ? 'selected' : ''}>Kiri</option>
                  </select>
                </div>
                <div class="bidang">
                  <label class="label-bidang" for="prop-lapisan">Urutan Lapis</label>
                  <select id="prop-lapisan" class="select" style="min-height:44px;">
                    <option value="1" ${Number(penAktif.urutanLapis ?? tokohTerpilihIdx + 1) === 1 ? 'selected' : ''}>1 (Belakang)</option>
                    <option value="2" ${Number(penAktif.urutanLapis ?? tokohTerpilihIdx + 1) === 2 ? 'selected' : ''}>2 (Tengah)</option>
                    <option value="3" ${Number(penAktif.urutanLapis ?? tokohTerpilihIdx + 1) >= 3 ? 'selected' : ''}>3 (Depan)</option>
                  </select>
                </div>
                <div class="bidang">
                  <label class="label-bidang" for="prop-masuk">Masuk</label>
                  <select id="prop-masuk" class="select" style="min-height:44px;">
                    ${['pudar', 'geser', 'jatuh', 'loncat'].map((m) => `<option value="${m}" ${penAktif.masuk === m ? 'selected' : ''}>${m}</option>`).join('')}
                  </select>
                </div>
              </div>

              <div class="grid-2" style="gap:0.5rem;">
                <div class="bidang">
                  <label class="label-bidang">Skala (${(penAktif.skala || 1.4).toFixed(1)}x)</label>
                  <input id="prop-skala" type="range" min="0.7" max="2.4" step="0.1" value="${penAktif.skala || 1.4}" />
                </div>
                <div class="bidang">
                  <label class="label-bidang" for="prop-gaya-gerak">Gaya Gerak Karakter</label>
                  <select id="prop-gaya-gerak" class="select" style="min-height:44px;">
                    ${GAYA_GERAK_PRESETS.map(
                      (gg) =>
                        `<option value="${gg.id}" ${(penAktif.gayaGerak || proyek.tokoh.find((t) => t.id === penAktif.tokohId)?.gayaGerak || 'realistis') === gg.id ? 'selected' : ''}>${gg.nama}</option>`
                    ).join('')}
                  </select>
                </div>
              </div>
              <div id="wadah-editor-aksi-l3"></div>
            `
              : ''
          }
        `
      }
    `;

    if (isModular) {
      const ambilSlotDinamis = () =>
        isKafe ? SLOT_KARAKTER_KAFE : ambilPetaSlotUntukLatar(sceneAktif.latar?.preset, sceneAktif.latar);
      if (specBaru) {
        editorKamarRef = buatEditorLatarModular({
          presetId: sceneAktif.latar.preset,
          getLatar: () => sceneAktif.latar,
          setLatar: (next) => {
            sceneAktif.latar = next;
          },
          getSlotKarakter: () => penAktif?.slotKarakter || sceneAktif.latar?.slotKarakter || 'tengah',
          setSlotKarakter: (slotId) => {
            const slotMap = ambilSlotDinamis();
            if (penAktif && slotMap[slotId]) {
              penAktif.slotKarakter = slotId;
              penAktif.x = slotMap[slotId].x;
              penAktif.y = slotMap[slotId].y;
              penAktif.hadap = slotMap[slotId].hadap;
            }
          },
          onPerubahan: (opsiP) => {
            tandaiUbah();
            gambarUlangKanvas(opsiP);
          }
        });
      } else {
        const buatEditor = isKafe ? buatEditorKafeSantai : buatEditorKamarBelajar;
        editorKamarRef = buatEditor({
          getLatar: () => sceneAktif.latar,
          setLatar: (next) => {
            sceneAktif.latar = next;
          },
          getSlotKarakter: () => penAktif?.slotKarakter || sceneAktif.latar?.slotKarakter || 'tengah',
          setSlotKarakter: (slotId) => {
            const slotMap = ambilSlotDinamis();
            if (penAktif && slotMap[slotId]) {
              penAktif.slotKarakter = slotId;
              penAktif.x = slotMap[slotId].x;
              penAktif.y = slotMap[slotId].y;
              penAktif.hadap = slotMap[slotId].hadap;
            }
          },
          onPerubahan: (opsiP) => {
            tandaiUbah();
            gambarUlangKanvas(opsiP);
          }
        });
      }
      kananEl.querySelector('#wadah-editor-kamar-l3').appendChild(editorKamarRef.elemen);
    }

    if (penAktif) {
      const selSuaraTokoh = kananEl.querySelector('#prop-suara-tokoh');
      if (selSuaraTokoh) {
        ambilDaftarDropdownSuara().then((dd) => {
          const cfgTokoh = (proyek.audio?.suara || []).find((x) => x.tokohId === penAktif.tokohId);
          const aktifId = cfgTokoh?.suaraId || '';
          const optT = dd.terpasang
            .map((s) => `<option value="${bersihkanTeksHtml(s.id)}" ${s.id === aktifId ? 'selected' : ''}>[Terpasang · ${bersihkanTeksHtml(s.sumber)}] ${bersihkanTeksHtml(s.nama)}</option>`)
            .join('');
          const optB = dd.belum
            .map((s) => `<option value="${bersihkanTeksHtml(s.id)}" ${s.id === aktifId ? 'selected' : ''}>[${bersihkanTeksHtml(s.sumber)}] ${bersihkanTeksHtml(s.nama)}</option>`)
            .join('');
          selSuaraTokoh.innerHTML = `<option value="">-- Otomatis Sesuai Tokoh --</option>${optT ? `<optgroup label="Suara Terpasang">${optT}</optgroup>` : ''}${optB ? `<optgroup label="Pustaka Suara Lain">${optB}</optgroup>` : ''}`;
          selSuaraTokoh.addEventListener('change', () => {
            if (!Array.isArray(proyek.audio.suara)) proyek.audio.suara = [];
            let cfg = proyek.audio.suara.find((x) => x.tokohId === penAktif.tokohId);
            if (!cfg) {
              cfg = { tokohId: penAktif.tokohId, presetId: 'mas-bayu-santai', rate: 1, pitch: 1, volume: 1, jeda: 150 };
              proyek.audio.suara.push(cfg);
            }
            cfg.suaraId = selSuaraTokoh.value || undefined;
            tandaiUbah();
          });
        }).catch(() => {});
      }

      const editorAksi = buatEditorAksiKarakter({
        getPenempatan: () => penAktif,
        getTokoh: () => proyek.tokoh.find((t) => t.id === penAktif.tokohId) || proyek.tokoh[0],
        getDurasiScene: () => durasiScene,
        getWaktuSekarang: () => waktuPratinjau,
        onPerubahan: () => {
          const selEks = kananEl.querySelector('#prop-ekspresi');
          if (selEks) selEks.value = penAktif.ekspresi;
          tandaiUbah();
          gambarUlangKanvas();
        }
      });
      kananEl.querySelector('#wadah-editor-aksi-l3').appendChild(editorAksi.elemen);
    }

    const perbaruiAnimProyek = () => {
      const dasar = normalisasiKonfigAnimasi(proyek.animasi || bacaKonfigAnimasiGlobal());
      const tingkat = kananEl.querySelector('#anim-tingkat')?.value || dasar.tingkatKehalusan;
      const sek = Number(kananEl.querySelector('#anim-sekunder')?.value ?? dasar.intensitasSekunder);
      const sq = Number(kananEl.querySelector('#anim-squash')?.value ?? dasar.intensitasSquash);
      const kec = Number(kananEl.querySelector('#anim-kecepatan')?.value ?? dasar.kecepatanGlobal);
      proyek.animasi = normalisasiKonfigAnimasi({
        ...dasar,
        tingkatKehalusan: tingkat,
        intensitasSekunder: sek,
        intensitasSquash: sq,
        kecepatanGlobal: kec,
        napasAktif: Boolean(kananEl.querySelector('#anim-napas')?.checked ?? true),
        kedipAktif: Boolean(kananEl.querySelector('#anim-kedip')?.checked ?? true),
        squashAktif: Boolean(kananEl.querySelector('#anim-squash-cek')?.checked ?? true),
        modeHemat: Boolean(kananEl.querySelector('#anim-hemat')?.checked ?? false)
      });
      const lblS = kananEl.querySelector('#lbl-anim-sekunder');
      const lblSq = kananEl.querySelector('#lbl-anim-squash');
      const lblK = kananEl.querySelector('#lbl-anim-kec');
      if (lblS) lblS.textContent = `${Math.round(sek * 100)}%`;
      if (lblSq) lblSq.textContent = `${Math.round(sq * 100)}%`;
      if (lblK) lblK.textContent = `${kec.toFixed(1)}x`;
      tandaiUbah();
      gambarUlangKanvas();
    };
    ['#anim-tingkat', '#anim-sekunder', '#anim-squash', '#anim-kecepatan', '#anim-napas', '#anim-kedip', '#anim-squash-cek', '#anim-hemat'].forEach((selId) => {
      kananEl.querySelector(selId)?.addEventListener('input', perbaruiAnimProyek);
      kananEl.querySelector(selId)?.addEventListener('change', perbaruiAnimProyek);
    });

    kananEl.querySelector('#prop-latar').addEventListener('change', (e) => {
      const val = e.target.value;
      const specDipilih = ambilSpecLatarBaru(val);
      const pMeta = ambilPresetLatar(val);
      if (val === 'kamar-belajar-malam' || val === 'kafe-santai' || specDipilih) {
        const slotMap = val === 'kafe-santai'
          ? SLOT_KARAKTER_KAFE
          : specDipilih
            ? specDipilih.slotMap
            : SLOT_KARAKTER_KAMAR;
        sceneAktif.latar = val === 'kafe-santai'
          ? normalisasiKonfigKafeSantai(sceneAktif.latar)
          : specDipilih
            ? specDipilih.normalisasi({ ...sceneAktif.latar, preset: val })
            : normalisasiKonfigKamarBelajar(sceneAktif.latar);
        if (penAktif && !penAktif.slotKarakter) {
          penAktif.slotKarakter = 'tengah';
          penAktif.x = slotMap.tengah.x;
          penAktif.y = slotMap.tengah.y;
          penAktif.skala = 1.8;
        }
      } else {
        sceneAktif.latar.preset = val;
        if (pMeta?.warnaUtama) sceneAktif.latar.warnaUtama = pMeta.warnaUtama;
        if (pMeta?.warnaAksen) sceneAktif.latar.warnaAksen = pMeta.warnaAksen;
      }
      tandaiUbah();
      render();
    });
    kananEl.querySelector('#prop-kamera').addEventListener('change', (e) => {
      sceneAktif.efekKamera = e.target.value;
      tandaiUbah();
      gambarUlangKanvas();
    });

    kananEl.querySelector('#btn-pakai-preset-adegan')?.addEventListener('click', () => {
      const presetId = kananEl.querySelector('#prop-preset-adegan')?.value;
      const res = terapkanPresetAdegan(presetId, sceneAktif, proyek);
      tokohTerpilihIdx = 0;
      tandaiUbah();
      perbaruiFooter();
      render();
      tampilkanToast(`Preset adegan diterapkan (${res.scene.penempatan.length} karakter)!`, 'sukses');
    });

    kananEl.querySelector('#btn-simpan-preset-adegan')?.addEventListener('click', () => {
      const nama = `Adegan ${indeksSceneAktif + 1}: ${sceneAktif.judul || 'Kustom'}`;
      simpanPresetAdeganPengguna({ nama, scene: sceneAktif, tokohList: proyek.tokoh });
      render();
      tampilkanToast(`Preset adegan "${nama}" disimpan!`, 'sukses');
    });

    const btnPasang = kananEl.querySelector('#btn-pasang-tokoh');
    if (btnPasang) {
      btnPasang.addEventListener('click', () => {
        if (sceneAktif.penempatan.length >= 3) {
          tampilkanToast('Maksimal 3 karakter per adegan agar panggung tetap rapi.');
          return;
        }
        if (proyek.tokoh.length === 0) {
          tambahTokohKeProyek(ambilPresetKarakterBawaan('preset-kiko'));
        }
        const slotMap = ambilPetaSlotUntukLatar(sceneAktif.latar?.preset);
        const urutanSlot = ['kiri', 'kanan', 'tengah'];
        const terpakai = new Set(sceneAktif.penempatan.map((x) => x.slotKarakter));
        const slotKosong = urutanSlot.find((s) => !terpakai.has(s)) || 'kanan';
        const cfgSlot = slotMap[slotKosong] || SLOT_KARAKTER_KAMAR.kanan;
        const tkDipakai = proyek.tokoh[sceneAktif.penempatan.length % proyek.tokoh.length] || proyek.tokoh[0];
        sceneAktif.penempatan.push({
          tokohId: tkDipakai.id,
          x: cfgSlot.x,
          y: cfgSlot.y,
          slotKarakter: isModular ? slotKosong : undefined,
          skala: isModular ? 1.8 : 1.4,
          hadap: cfgSlot.hadap || 'kiri',
          pose: 'berdiri',
          ekspresi: 'senang',
          aksi: 'idle',
          urutanLapis: sceneAktif.penempatan.length + 1,
          teksDialog: '',
          masuk: 'geser',
          timelineAksi: []
        });
        tokohTerpilihIdx = sceneAktif.penempatan.length - 1;
        tandaiUbah();
        render();
      });
    }

    kananEl.querySelectorAll('[data-pilih-slot]').forEach((b) => {
      b.addEventListener('click', () => {
        tokohTerpilihIdx = Number(b.dataset.pilihSlot);
        render();
      });
    });

    kananEl.querySelector('#prop-mode-dialog')?.addEventListener('change', (e) => {
      sceneAktif.modeDialog = e.target.value;
      tandaiUbah();
      gambarUlangKanvas();
    });

    kananEl.querySelector('#btn-edit-karakter-slot')?.addEventListener('click', () => {
      bukaPanelKarakterModal({ untukSlotIdx: tokohTerpilihIdx });
    });

    kananEl.querySelector('#btn-tukar-slot')?.addEventListener('click', () => {
      if (sceneAktif.penempatan.length < 2) return;
      const idxA = tokohTerpilihIdx;
      const idxB = (tokohTerpilihIdx + 1) % sceneAktif.penempatan.length;
      const a = sceneAktif.penempatan[idxA];
      const b = sceneAktif.penempatan[idxB];
      const tmp = { x: a.x, y: a.y, slotKarakter: a.slotKarakter, hadap: a.hadap, hadapManual: a.hadapManual };
      a.x = b.x;
      a.y = b.y;
      a.slotKarakter = b.slotKarakter;
      a.hadap = b.hadap;
      a.hadapManual = b.hadapManual;
      b.x = tmp.x;
      b.y = tmp.y;
      b.slotKarakter = tmp.slotKarakter;
      b.hadap = tmp.hadap;
      b.hadapManual = tmp.hadapManual;
      tandaiUbah();
      render();
      tampilkanToast('Posisi karakter ditukar!', 'sukses');
    });

    kananEl.querySelector('#btn-duplikat-slot')?.addEventListener('click', () => {
      if (!penAktif || sceneAktif.penempatan.length >= 3) return;
      const salinan = structuredClone(penAktif);
      salinan.slotKarakter = undefined;
      salinan.x = Math.min(86, Number(penAktif.x || 50) + 14);
      salinan.urutanLapis = sceneAktif.penempatan.length + 1;
      sceneAktif.penempatan.push(salinan);
      tokohTerpilihIdx = sceneAktif.penempatan.length - 1;
      tandaiUbah();
      render();
      tampilkanToast('Slot karakter diduplikat!', 'sukses');
    });

    kananEl.querySelector('#btn-hapus-slot')?.addEventListener('click', () => {
      if (sceneAktif.penempatan.length === 0) return;
      sceneAktif.penempatan.splice(tokohTerpilihIdx, 1);
      tokohTerpilihIdx = Math.max(0, Math.min(tokohTerpilihIdx, sceneAktif.penempatan.length - 1));
      tandaiUbah();
      render();
      tampilkanToast('Slot karakter dihapus dari adegan.');
    });

    if (penAktif) {
      const ikatPen = (id, key, isNum = false) => {
        const el = kananEl.querySelector(id);
        if (!el) return;
        el.addEventListener('input', (e) => {
          penAktif[key] = isNum ? Number(e.target.value) : e.target.value;
          if (key === 'hadap') penAktif.hadapManual = true;
          tandaiUbah();
          gambarUlangKanvas();
        });
      };
      ikatPen('#prop-tokoh-id', 'tokohId');
      ikatPen('#prop-teks-dialog', 'teksDialog');
      ikatPen('#prop-pose', 'pose');
      ikatPen('#prop-ekspresi', 'ekspresi');
      ikatPen('#prop-hadap', 'hadap');
      ikatPen('#prop-lapisan', 'urutanLapis', true);
      ikatPen('#prop-masuk', 'masuk');
      ikatPen('#prop-skala', 'skala', true);
      kananEl.querySelector('#prop-gaya-gerak')?.addEventListener('change', (e) => {
        penAktif.gayaGerak = e.target.value;
        const tk = proyek.tokoh.find((t) => t.id === penAktif.tokohId);
        if (tk) tk.gayaGerak = e.target.value;
        tandaiUbah();
        gambarUlangKanvas();
      });

      kananEl.querySelector('#prop-slot-posisi')?.addEventListener('change', (e) => {
        const val = e.target.value;
        if (val === 'bebas') {
          penAktif.slotKarakter = undefined;
        } else {
          const slotMap = ambilPetaSlotUntukLatar(sceneAktif.latar?.preset, sceneAktif.latar);
          const cfg = slotMap[val] || SLOT_KARAKTER_KAMAR[val];
          penAktif.slotKarakter = val;
          if (cfg) {
            penAktif.x = cfg.x;
            penAktif.y = cfg.y;
            penAktif.hadap = cfg.hadap;
            penAktif.hadapManual = false;
          }
        }
        tandaiUbah();
        gambarUlangKanvas();
      });
    }

    kontainer.querySelector('#btn-salin-sebelumnya').addEventListener('click', () => {
      if (indeksSceneAktif === 0) return;
      const prev = proyek.scenes[indeksSceneAktif - 1];
      sceneAktif.latar = structuredClone(prev.latar);
      sceneAktif.penempatan = structuredClone(prev.penempatan);
      tandaiUbah();
      render();
      tampilkanToast('Penataan disalin dari adegan sebelumnya.');
    });

    kontainer.querySelector('#btn-tata-otomatis').addEventListener('click', () => {
      if (proyek.tokoh.length === 0) {
        const saran = saranTokohAI()[0] || katalog[0];
        if (saran) tambahTokohKeProyek(saran);
      }
      proyek.scenes.forEach((s, idx) => {
        const teks = `${s.narasi} ${s.deskripsiVisual}`.toLowerCase();
        const presetLatar =
          teks.includes('angkasa') || teks.includes('roket') || teks.includes('planet') || teks.includes('bulan') ? 'luar-angkasa'
            : teks.includes('dapur') || teks.includes('nenek') || teks.includes('masak') ? 'dapur-nenek'
              : teks.includes('ruang tamu') || teks.includes('lesehan') ? 'ruang-tamu-lesehan'
                : teks.includes('teras') || teks.includes('hujan') ? 'teras-hujan'
                  : teks.includes('warung') || teks.includes('kopi') ? 'warung-kopi-pagi'
                    : teks.includes('kelontong') || teks.includes('toko') ? 'toko-kelontong'
                      : teks.includes('bengkel') || teks.includes('motor') ? 'bengkel-motor'
                        : teks.includes('rooftop') || teks.includes('senja') ? 'rooftop-kafe-senja'
                          : teks.includes('perpustakaan') || teks.includes('rak buku') ? 'perpustakaan-mungil'
                            : teks.includes('pendopo') || teks.includes('wayang') || teks.includes('batik') ? 'pendopo-desa'
                              : teks.includes('podcast') || teks.includes('rekam') ? 'studio-podcast'
                                : teks.includes('taman') || teks.includes('bunga') || teks.includes('es krim') ? 'taman-kota'
                                  : teks.includes('kota') || teks.includes('neon') || teks.includes('halte') ? 'kota-malam'
                                    : teks.includes('kelas') || teks.includes('sekolah') || teks.includes('papan tulis') ? 'kelas'
                                      : teks.includes('kamar') || teks.includes('malam') ? 'kamar-belajar-malam'
                                        : PRESET_LATAR[idx % PRESET_LATAR.length].id;
        const specOtomatis = ambilSpecLatarBaru(presetLatar);
        s.latar =
          presetLatar === 'kamar-belajar-malam'
            ? normalisasiKonfigKamarBelajar(s.latar)
            : specOtomatis
              ? specOtomatis.normalisasi({ ...s.latar, preset: presetLatar })
              : normalisasiKonfigKamarBelajar(s.latar);
        const tk = proyek.tokoh[idx % proyek.tokoh.length];
        const isPresetMod = true;
        const slotMap = ambilPetaSlotUntukLatar(presetLatar, s.latar);
        const slotDipakai = slotMap.tengah || Object.values(slotMap)[0] || SLOT_KARAKTER_KAMAR.tengah;
        s.penempatan = [
          {
            tokohId: tk.id,
            x: isPresetMod ? slotDipakai.x : 50,
            y: isPresetMod ? slotDipakai.y : 64,
            slotKarakter: isPresetMod ? slotDipakai.id : undefined,
            skala: isPresetMod ? 1.8 : 1.4,
            hadap: idx % 2 === 0 ? 'kanan' : 'kiri',
            pose: idx === 0 ? 'kaget' : idx === proyek.scenes.length - 1 ? 'melambai' : 'bicara',
            ekspresi: idx === 0 ? 'kaget' : 'senang',
            aksi: 'bicara',
            masuk: 'loncat'
          }
        ];
      });
      tandaiUbah();
      perbaruiFooter();
      render();
      tampilkanToast('Semua scene ditata otomatis dengan tokoh & latar yang pas!', 'sukses');
    });
  };

  render();
}

