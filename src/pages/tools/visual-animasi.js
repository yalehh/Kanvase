// Enam Tool Visual Aktif: Panggung Gaya, Bengkel Tokoh (500 katalog + perakit), Perpustakaan Pose, Teks Kinetik, Infografik, Pembuat Latar
import { ambilDataSinkron } from '../../lib/data-loader.js';
import { bungkusSvgTokohMandiri } from '../../lib/tokoh/rig.js';
import { acakResep, buatResepBaku, buatWarnaBaku, buatAltTextTokoh } from '../../lib/tokoh/resep.js';
import { POSE_LIST } from '../../lib/pose.js';
import { PRESET_LATAR, renderScene, ambilPresetLatar } from '../../lib/renderer.js';
import { renderOpsiPresetLatarGrouped } from '../../lib/latar/preset-latar.js';
import { renderGaleriGaya } from '../galeri-gaya.js';
import { buatLembarKarakterPng } from '../../lib/ekspor/mesin.js';
import { daftarProyek, simpanProyek, buatId } from '../../lib/proyek.js';
import { simpanSatu, bacaPengaturan, tulisPengaturan } from '../../lib/storage.js';
import { bukaModal } from '../../components/modal.js';
import { tampilkanToast } from '../../components/toast.js';
import {
  buatTokohBeruangTosca,
  buatTimelineContohKamarBelajar,
  PUSTAKA_GERAKAN,
  GAYA_GERAK_PRESETS
} from '../../lib/tokoh/animasi-aksi.js';
import { PRESET_KARAKTER_BAWAAN, ambilPresetKarakterBawaan } from '../../lib/tokoh/preset-karakter.js';
import { buatPanelKarakter } from '../../components/panel-karakter.js';
import { normalisasiKonfigKamarBelajar, SLOT_KARAKTER_KAMAR } from '../../lib/latar/kamar-belajar/index.js';
import { normalisasiKonfigKafeSantai, SLOT_KARAKTER_KAFE } from '../../lib/latar/kafe-santai/index.js';
import { buatEditorKamarBelajar } from '../../components/editor-kamar-belajar.js';
import { buatEditorKafeSantai } from '../../components/editor-kafe-santai.js';
import { buatEditorLatarModular, ambilSpecLatarBaru } from '../../components/editor-latar-modular.js';
import { buatEditorAksiKarakter } from '../../components/editor-aksi-karakter.js';
import { ambilPetaSlotUntukLatar } from '../../lib/latar/preset-adegan.js';
import { bacaPreferensiStudioLatar, simpanPreferensiStudioLatar } from '../../lib/latar/tata-letak-pengguna.js';

export function buatOpsiProyekDariPembuatLatar({
  preset = 'kamar-belajar-malam',
  latarDipakai,
  penempatanDemo = {},
  tokohUtama,
  teksNarasiDemo = 'Ayo belajar fokus dua puluh lima menit di kamar malam ini!',
  isKafe = false,
  specBaru = null
} = {}) {
  const tk = tokohUtama || buatTokohBeruangTosca();
  const presetMeta = ambilPresetLatar(preset);
  const judulProyek = isKafe
    ? 'Santai di Kafe Bersama Kiko'
    : specBaru
      ? specBaru.judulProyek
      : preset === 'kamar-belajar-malam'
        ? 'Belajar Malam Bersama Kiko'
        : `${presetMeta?.nama || 'Cerita Seru'} Bersama Kiko`;

  const latarSalin = structuredClone(
    latarDipakai || {
      preset,
      warnaUtama: presetMeta?.warnaUtama || '#FBF6EC',
      warnaAksen: presetMeta?.warnaAksen || '#F6C85F'
    }
  );

  const adeganSpec = [
    {
      judul: isKafe ? 'Sapaan Kafe' : 'Pembuka',
      durasi: 5,
      narasi: teksNarasiDemo,
      aksi: penempatanDemo.aksi || 'melambai',
      ekspresi: 'senang'
    },
    {
      judul: isKafe ? 'Menu Spesial' : 'Fokus 25 Menit',
      durasi: 5,
      narasi: isKafe
        ? 'Nikmati kopi susu hangat dan croissant renyah sambil menyusun ide cerita baru!'
        : 'Bagi waktu belajarmu jadi dua puluh lima menit fokus penuh dan lima menit istirahat!',
      aksi: 'menunjuk',
      ekspresi: 'semangat'
    },
    {
      judul: 'Penutup',
      durasi: 5,
      narasi: isKafe ? 'Sampai jumpa di kafe besok malam!' : 'Ayo coba hari ini dan simpan videonya untuk pengingat!',
      aksi: 'lompat',
      ekspresi: 'bangga'
    }
  ];

  return {
    judul: judulProyek,
    pengaturan: { durasi: 15, rasio: '9:16', tujuan: 'Ngajarin', nada: 'hangat' },
    tokoh: [tk],
    scenes: adeganSpec.map((item, idx) => ({
      id: buatId('scn'),
      urutan: idx + 1,
      judul: item.judul,
      durasi: item.durasi,
      narasi: item.narasi,
      latar: structuredClone(latarSalin),
      penempatan: [
        {
          ...structuredClone(penempatanDemo),
          tokohId: tk.id,
          aksi: item.aksi,
          ekspresi: item.ekspresi
        }
      ]
    }))
  };
}

async function pakaiTokohDiProyek(tokoh) {
  const proyekList = await daftarProyek();
  const box = document.createElement('div');
  if (!proyekList.length) {
    box.innerHTML = `<p>Buat proyek terlebih dahulu untuk memasang "${tokoh.nama}".</p>`;
    bukaModal({ judul: 'Pakai Tokoh di Proyek', isiNode: box, lebarMaks: 420 });
    return;
  }
  box.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:0.5rem;">
      ${proyekList
        .slice(0, 6)
        .map((p) => `<button type="button" class="btn" data-pid="${p.id}" style="justify-content:space-between;"><span>${p.judul}</span><span>Pasang →</span></button>`)
        .join('')}
    </div>
  `;
  const tutup = bukaModal({ judul: `Pasang ${tokoh.nama} ke Proyek`, isiNode: box, lebarMaks: 460 });
  box.querySelectorAll('[data-pid]').forEach((b) => {
    b.addEventListener('click', async () => {
      const p = proyekList.find((x) => x.id === b.dataset.pid);
      if (p) {
        p.tokoh.push({ ...structuredClone(tokoh), id: buatId('tkh'), katalogId: tokoh.id || null });
        await simpanProyek(p);
        tutup();
        tampilkanToast(`${tokoh.nama} ditambahkan ke "${p.judul}"!`, 'sukses');
      }
    });
  });
}

export function renderToolVisual(kontainer, toolId) {
  if (toolId === 'panggung-gaya') {
    renderGaleriGaya(kontainer);
    return;
  }

  if (toolId === 'bengkel-tokoh') {
    const katalog = ambilDataSinkron('katalog-tokoh') || [];
    const bagian = ambilDataSinkron('tokoh-bagian') || {};
    let mode = 'katalog';
    let cari = '';
    let katFilter = 'Semua';
    let tubuhFilter = 'Semua';
    let hal = 0;
    const perHalaman = 24;

    let tokohRakitan = {
      id: buatId('kustom'),
      nama: 'Tokoh Kustom',
      peran: 'Kreator Studio',
      kategori: 'Sehari-hari & keluarga',
      rakitan: buatResepBaku(bagian),
      warna: buatWarnaBaku(),
      ekspresiDefault: 'senang'
    };
    const kunciSlot = {};

    const kategoriUnik = ['Semua', ...Array.from(new Set(katalog.map((t) => t.kategori)))];

    let panelKarakterRef = null;
    const render = () => {
      panelKarakterRef?.hancurkan?.();
      panelKarakterRef = null;
      kontainer.innerHTML = `
        <div class="tab-bar">
          <button type="button" class="tab-btn" data-bt-tab="katalog" aria-selected="${mode === 'katalog'}">Katalog 500 Tokoh</button>
          <button type="button" class="tab-btn" data-bt-tab="modular" aria-selected="${mode === 'modular'}">🎭 Preset & Modular (Panel Karakter)</button>
          <button type="button" class="tab-btn" data-bt-tab="perakit" aria-selected="${mode === 'perakit'}">Perakit Tokoh Kustom</button>
        </div>
        <div id="bt-isi"></div>
      `;

      kontainer.querySelectorAll('[data-bt-tab]').forEach((b) => {
        b.addEventListener('click', () => {
          mode = b.dataset.btTab;
          render();
        });
      });

      const isi = kontainer.querySelector('#bt-isi');
      if (mode === 'modular') {
        panelKarakterRef = buatPanelKarakter({
          karakterAwal: ambilPresetKarakterBawaan('preset-kiko'),
          labelTerapkan: '✓ Pakai di Proyek',
          onTerapkan: (k) => pakaiTokohDiProyek(k)
        });
        isi.appendChild(panelKarakterRef.elemen);
        return;
      }
      if (mode === 'katalog') {
        const favs = new Set(bacaPengaturan('tokoh-favorit', []));
        const q = cari.trim().toLowerCase();
        const cocok = katalog.filter((t) => {
          if (katFilter === 'Favorit' && !favs.has(t.id)) return false;
          if (katFilter !== 'Semua' && katFilter !== 'Favorit' && t.kategori !== katFilter) return false;
          if (tubuhFilter !== 'Semua' && t.rakitan.tubuh !== tubuhFilter) return false;
          if (q && !t.nama.toLowerCase().includes(q) && !t.peran.toLowerCase().includes(q) && !t.id.toLowerCase().includes(q)) return false;
          return true;
        });

        const totalHal = Math.max(1, Math.ceil(cocok.length / perHalaman));
        if (hal >= totalHal) hal = 0;
        const irisan = cocok.slice(hal * perHalaman, (hal + 1) * perHalaman);

        isi.innerHTML = `
          <div class="kartu" style="margin-bottom:1rem; display:flex; flex-wrap:wrap; gap:0.75rem; align-items:center;">
            <input id="bt-cari" class="input" type="search" value="${cari}" placeholder="Cari 500 tokoh (nama, peran, ID T001)..." style="max-width:280px;" />
            <select id="bt-kat" class="select" style="max-width:230px;">
              ${kategoriUnik.map((k) => `<option value="${k}" ${katFilter === k ? 'selected' : ''}>${k}</option>`).join('')}
              <option value="Favorit" ${katFilter === 'Favorit' ? 'selected' : ''}>★ Favorit</option>
            </select>
            <select id="bt-tubuh" class="select" style="max-width:200px;">
              <option value="Semua">Semua Bentuk Tubuh</option>
              ${(bagian.tubuh || []).map((tb) => `<option value="${tb.id}" ${tubuhFilter === tb.id ? 'selected' : ''}>${tb.nama}</option>`).join('')}
            </select>
            <span class="teks-sekunder tabular" style="font-size:0.85rem;">${cocok.length} tokoh ditemukan</span>
          </div>

          <div id="bt-grid" class="grid-kartu"></div>

          <div style="display:flex; justify-content:center; align-items:center; gap:0.75rem; margin-top:1.25rem;">
            <button type="button" class="btn btn-kecil" id="bt-prev" ${hal === 0 ? 'disabled' : ''}>← Sebelumnya</button>
            <span class="mono">Halaman ${hal + 1} / ${totalHal}</span>
            <button type="button" class="btn btn-kecil" id="bt-next" ${hal >= totalHal - 1 ? 'disabled' : ''}>Berikutnya →</button>
          </div>
        `;

        const grid = isi.querySelector('#bt-grid');
        for (const t of irisan) {
          const kartu = document.createElement('article');
          kartu.className = 'kartu';
          kartu.style.padding = '0.85rem';
          kartu.style.display = 'flex';
          kartu.style.flexDirection = 'column';
          kartu.style.gap = '0.45rem';
          kartu.innerHTML = `
            <div style="display:flex; justify-content:center; background:var(--warna-permukaan-2); border-radius:10px; padding:0.4rem;">
              ${bungkusSvgTokohMandiri(t, { lebar: 96, tinggi: 112 })}
            </div>
            <div class="meta-teks"><span>${t.id}</span> · <span>${t.peran}</span></div>
            <h3 style="font-size:0.98rem;">${t.nama}</h3>
            <p class="teks-sekunder" style="font-size:0.78rem;">${t.ciriKhas}</p>
            <div style="display:flex; gap:0.35rem; flex-wrap:wrap; margin-top:auto;">
              <button type="button" class="btn btn-kecil btn-utama" data-pakai>Pakai</button>
              <button type="button" class="btn btn-kecil" data-edit>Edit Salinan</button>
              <button type="button" class="btn btn-kecil" data-fav>${favs.has(t.id) ? '★' : '☆'}</button>
            </div>
          `;
          kartu.querySelector('[data-pakai]').addEventListener('click', () => pakaiTokohDiProyek(t));
          kartu.querySelector('[data-edit]').addEventListener('click', () => {
            tokohRakitan = { ...structuredClone(t), id: buatId('kustom'), nama: `${t.nama} (Edit)` };
            mode = 'perakit';
            render();
          });
          kartu.querySelector('[data-fav]').addEventListener('click', () => {
            const s = new Set(bacaPengaturan('tokoh-favorit', []));
            if (s.has(t.id)) s.delete(t.id);
            else s.add(t.id);
            tulisPengaturan('tokoh-favorit', Array.from(s));
            render();
          });
          grid.appendChild(kartu);
        }

        isi.querySelector('#bt-cari').addEventListener('input', (e) => {
          cari = e.target.value;
          hal = 0;
          render();
        });
        isi.querySelector('#bt-kat').addEventListener('change', (e) => {
          katFilter = e.target.value;
          hal = 0;
          render();
        });
        isi.querySelector('#bt-tubuh').addEventListener('change', (e) => {
          tubuhFilter = e.target.value;
          hal = 0;
          render();
        });
        isi.querySelector('#bt-prev').addEventListener('click', () => { hal--; render(); });
        isi.querySelector('#bt-next').addEventListener('click', () => { hal++; render(); });
      } else {
        // Editor perakit tokoh kustom
        isi.innerHTML = `
          <div class="grid-2" style="align-items:start;">
            <section class="kartu" style="display:flex; flex-direction:column; align-items:center; gap:0.85rem;">
              <div style="padding:1rem; border-radius:12px; border:2px solid var(--warna-garis); background:var(--warna-permukaan-2);">
                ${bungkusSvgTokohMandiri(tokohRakitan, { lebar: 210, tinggi: 250 })}
              </div>
              <p class="teks-sekunder" style="font-size:0.8rem; text-align:center;">${buatAltTextTokoh(tokohRakitan)}</p>
              <div style="display:flex; gap:0.4rem; flex-wrap:wrap; justify-content:center;">
                <button type="button" class="btn btn-kecil btn-sorot" id="bt-acak-total">🎲 Acak Total</button>
                <button type="button" class="btn btn-kecil btn-utama" id="bt-simpan-aset">💾 Simpan ke Gudang Aset</button>
                <button type="button" class="btn btn-kecil btn-sekunder" id="bt-pakai-proyek">Pakai di Proyek</button>
                <button type="button" class="btn btn-kecil" id="bt-ekspor-sheet">🖼️ Lembar Karakter PNG</button>
              </div>
            </section>

            <section class="kartu" style="display:flex; flex-direction:column; gap:0.65rem;">
              <div class="grid-2" style="gap:0.5rem;">
                <div class="bidang">
                  <label class="label-bidang">Nama Tokoh</label>
                  <input id="rk-nama" class="input" value="${tokohRakitan.nama}" />
                </div>
                <div class="bidang">
                  <label class="label-bidang">Peran</label>
                  <input id="rk-peran" class="input" value="${tokohRakitan.peran}" />
                </div>
              </div>
              <div class="grid-2" style="gap:0.5rem;">
                ${[
                  ['tubuh', 'Bentuk Tubuh', bagian.tubuh],
                  ['kepala', 'Kepala', bagian.kepala],
                  ['rambut', 'Rambut / Topi', bagian.rambut],
                  ['pakaian', 'Pakaian', bagian.pakaian],
                  ['aksesori', 'Aksesori', bagian.aksesori],
                  ['mata', 'Mata', bagian.mata],
                  ['mulut', 'Mulut', bagian.mulut]
                ]
                  .map(([slot, lbl, arr]) => {
                    return `
                    <div class="bidang">
                      <label class="label-bidang" style="display:flex; justify-content:space-between;">
                        <span>${lbl}</span>
                        <input type="checkbox" data-kunci="${slot}" ${kunciSlot[slot] ? 'checked' : ''} title="Kunci slot saat acak" />
                      </label>
                      <select class="select" data-slot="${slot}">
                        ${(arr || [])
                          .map((x) => {
                            const id = typeof x === 'string' ? x : x.id;
                            const nm = typeof x === 'string' ? x : x.nama;
                            return `<option value="${id}" ${tokohRakitan.rakitan[slot] === id ? 'selected' : ''}>${nm}</option>`;
                          })
                          .join('')}
                      </select>
                    </div>
                  `;
                  })
                  .join('')}
              </div>
              <div style="display:flex; gap:0.75rem; flex-wrap:wrap; margin-top:0.35rem;">
                <label style="font-size:0.8rem; font-weight:700;">Kulit <input type="color" id="rk-w-kulit" value="${tokohRakitan.warna.kulit}" /></label>
                <label style="font-size:0.8rem; font-weight:700;">Baju <input type="color" id="rk-w-baju" value="${tokohRakitan.warna.baju}" /></label>
                <label style="font-size:0.8rem; font-weight:700;">Rambut <input type="color" id="rk-w-rambut" value="${tokohRakitan.warna.rambut}" /></label>
              </div>
            </section>
          </div>
        `;

        isi.querySelector('#rk-nama').addEventListener('input', (e) => { tokohRakitan.nama = e.target.value; });
        isi.querySelector('#rk-peran').addEventListener('input', (e) => { tokohRakitan.peran = e.target.value; });
        isi.querySelectorAll('[data-slot]').forEach((s) => {
          s.addEventListener('change', (e) => {
            tokohRakitan.rakitan[s.dataset.slot] = e.target.value;
            render();
          });
        });
        isi.querySelectorAll('[data-kunci]').forEach((c) => {
          c.addEventListener('change', (e) => { kunciSlot[c.dataset.kunci] = e.target.checked; });
        });
        isi.querySelector('#rk-w-kulit').addEventListener('input', (e) => { tokohRakitan.warna.kulit = e.target.value; render(); });
        isi.querySelector('#rk-w-baju').addEventListener('input', (e) => { tokohRakitan.warna.baju = e.target.value; render(); });
        isi.querySelector('#rk-w-rambut').addEventListener('input', (e) => { tokohRakitan.warna.rambut = e.target.value; render(); });

        isi.querySelector('#bt-acak-total').addEventListener('click', () => {
          const acak = acakResep(bagian, { ...tokohRakitan.rakitan, warnaKulit: tokohRakitan.warna.kulit, warnaBaju: tokohRakitan.warna.baju, warnaRambut: tokohRakitan.warna.rambut }, kunciSlot);
          tokohRakitan.rakitan = acak.rakitan;
          tokohRakitan.warna = acak.warna;
          render();
        });
        isi.querySelector('#bt-simpan-aset').addEventListener('click', async () => {
          await simpanSatu('aset', { id: buatId('aset_tk'), jenis: 'tokoh', nama: tokohRakitan.nama, tokoh: structuredClone(tokohRakitan), dibuat: Date.now() });
          tampilkanToast('Tokoh kustom disimpan ke Gudang Aset!', 'sukses');
        });
        isi.querySelector('#bt-pakai-proyek').addEventListener('click', () => pakaiTokohDiProyek(tokohRakitan));
        isi.querySelector('#bt-ekspor-sheet').addEventListener('click', async () => {
          const blob = await buatLembarKarakterPng(tokohRakitan);
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `${tokohRakitan.nama.toLowerCase().replace(/\s+/g, '-')}-sheet.png`;
          a.click();
        });
      }
    };
    render();
    return;
  }

  if (toolId === 'perpustakaan-pose') {
    const katalog = ambilDataSinkron('katalog-tokoh') || [];
    const contoh = katalog[0] || buatTokohBeruangTosca();
    let aksiAktif = PUSTAKA_GERAKAN[2]?.id || 'jalan';
    let gayaGerakAktif = 'realistis';
    let speedAktif = 0.5;
    let putar = false;
    let waktu = 0;
    let raf = null;
    let last = 0;

    kontainer.innerHTML = `
      <section class="kartu" style="margin-bottom:1.25rem; display:flex; gap:1rem; align-items:center; flex-wrap:wrap;">
        <div id="pp-slowmo-kanvas" style="width:140px; height:170px; background:var(--warna-permukaan-2); border:2px solid var(--warna-garis); border-radius:12px; display:flex; align-items:center; justify-content:center;"></div>
        <div style="flex:1; min-width:220px; display:flex; flex-direction:column; gap:0.55rem;">
          <h3>🎬 Pratinjau Gerakan (${PUSTAKA_GERAKAN.length} Gerakan & Slow-Mo)</h3>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <select id="pp-aksi" class="select" style="flex:1; min-width:160px;">
              ${PUSTAKA_GERAKAN.map((g) => `<option value="${g.id}" ${aksiAktif === g.id ? 'selected' : ''}>[${g.kategori}] ${g.nama}</option>`).join('')}
            </select>
            <select id="pp-gaya" class="select" style="min-width:150px;">
              ${GAYA_GERAK_PRESETS.map((gg) => `<option value="${gg.id}" ${gayaGerakAktif === gg.id ? 'selected' : ''}>${gg.nama}</option>`).join('')}
            </select>
            <select id="pp-speed" class="select" style="width:auto;">
              <option value="0.25">0.25x (Lambat)</option>
              <option value="0.5" selected>0.5x (Slow-Mo)</option>
              <option value="0.75">0.75x</option>
              <option value="1">1x (Normal)</option>
            </select>
            <button type="button" class="btn btn-utama btn-kecil" id="pp-putar">▶ Putar Gerakan</button>
          </div>
          <p class="teks-sekunder" id="pp-ket" style="font-size:0.84rem;"></p>
        </div>
      </section>
      <div class="grid-kartu">
        ${POSE_LIST.map(
          (p) => `
          <div class="kartu" style="padding:0.75rem; text-align:center;">
            ${bungkusSvgTokohMandiri(contoh, { pose: p.id, lebar: 90, tinggi: 110 })}
            <strong style="display:block; font-size:0.9rem;">${p.nama}</strong>
            <span class="teks-sekunder" style="font-size:0.76rem;">${p.kategori}</span>
          </div>
        `
        ).join('')}
      </div>
    `;

    const kanvas = kontainer.querySelector('#pp-slowmo-kanvas');
    const ket = kontainer.querySelector('#pp-ket');
    const btnPutar = kontainer.querySelector('#pp-putar');
    const gambar = () => {
      const info = PUSTAKA_GERAKAN.find((g) => g.id === aksiAktif) || PUSTAKA_GERAKAN[0];
      if (ket) ket.textContent = info.deskripsi;
      if (kanvas) {
        kanvas.innerHTML = bungkusSvgTokohMandiri(contoh, {
          aksi: aksiAktif,
          gayaGerak: gayaGerakAktif,
          waktu,
          lebar: 130,
          tinggi: 160
        });
      }
    };
    gambar();

    kontainer.querySelector('#pp-aksi').addEventListener('change', (e) => {
      aksiAktif = e.target.value;
      waktu = 0;
      gambar();
    });
    kontainer.querySelector('#pp-gaya').addEventListener('change', (e) => {
      gayaGerakAktif = e.target.value;
      gambar();
    });
    kontainer.querySelector('#pp-speed').addEventListener('change', (e) => {
      speedAktif = Number(e.target.value) || 0.5;
    });
    btnPutar.addEventListener('click', () => {
      if (putar) {
        putar = false;
        cancelAnimationFrame(raf);
        btnPutar.textContent = '▶ Putar Gerakan';
        return;
      }
      putar = true;
      btnPutar.textContent = '⏸ Jeda';
      last = performance.now();
      const loop = (now) => {
        if (!putar || !kontainer.isConnected) {
          putar = false;
          return;
        }
        const dt = Math.min(0.08, (now - last) / 1000);
        last = now;
        waktu += dt * speedAktif;
        gambar();
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    });
    return;
  }

  if (toolId === 'animasi-teks-kinetik') {
    kontainer.innerHTML = `
      <div class="grid-2">
        <div class="kartu" style="display:flex; flex-direction:column; gap:0.8rem;">
          <h3>Animasi Teks Kinetik</h3>
          <input id="tk-teks" class="input" value="3 Rahasia Hemat!" />
          <select id="tk-mode" class="select">
            <option value="judul">Judul Melompat</option>
            <option value="hitung">Hitung Mundur 3..2..1</option>
            <option value="angka">Angka Naik Cepat</option>
            <option value="kutipan">Kutipan Besar</option>
          </select>
          <button type="button" class="btn btn-utama" id="tk-sisip">Sisipkan sebagai Teks Layar Proyek</button>
        </div>
        <div class="kartu" style="display:flex; justify-content:center; align-items:center; min-height:220px; background:var(--warna-sorot); color:var(--warna-sorot-teks);">
          <h2 id="tk-preview" style="font-size:2rem; text-align:center;">3 Rahasia Hemat!</h2>
        </div>
      </div>
    `;
    const inp = kontainer.querySelector('#tk-teks');
    const prev = kontainer.querySelector('#tk-preview');
    inp.addEventListener('input', () => { prev.textContent = inp.value; });
    kontainer.querySelector('#tk-sisip').addEventListener('click', async () => {
      const list = await daftarProyek();
      if (list[0]) {
        list[0].scenes[0].teksLayar = inp.value;
        await simpanProyek(list[0]);
        tampilkanToast(`Teks layar disisipkan ke "${list[0].judul}"!`, 'sukses');
      } else {
        tampilkanToast('Buat proyek terlebih dahulu untuk menyisipkan teks layar.');
      }
    });
    return;
  }

  if (toolId === 'infografik-bergerak') {
    kontainer.innerHTML = `
      <div class="grid-2">
        <div class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
          <h3>Data Grafik (Label:Nilai per baris)</h3>
          <textarea id="ig-data" class="textarea">Senin:40&#10;Selasa:75&#10;Rabu:55&#10;Kamis:90</textarea>
          <select id="ig-jenis" class="select">
            <option value="batang">Grafik Batang</option>
            <option value="garis">Grafik Garis</option>
            <option value="donat">Grafik Donat</option>
          </select>
        </div>
        <div class="kartu" id="ig-canvas" style="display:flex; justify-content:center; align-items:center; min-height:240px;"></div>
      </div>
    `;
    const gambar = () => {
      const baris = kontainer.querySelector('#ig-data').value.split('\n').map((b) => {
        const [l, v] = b.split(':');
        return { label: (l || '').trim(), nilai: Number(v || 0) };
      }).filter((x) => x.label);
      const jenis = kontainer.querySelector('#ig-jenis').value;
      const maks = Math.max(1, ...baris.map((b) => b.nilai));
      const warna = ['#E4572E', '#1F7A8C', '#F6C85F', '#2B2622', '#588157'];

      let svg = '';
      if (jenis === 'batang') {
        const bw = 280 / Math.max(1, baris.length);
        svg = baris.map((b, i) => {
          const h = (b.nilai / maks) * 140;
          return `<rect x="${20 + i * bw}" y="${165 - h}" width="${bw * 0.65}" height="${h}" fill="${warna[i % warna.length]}" stroke="#2B2622" stroke-width="2"/><text x="${20 + i * bw + bw * 0.32}" y="185" text-anchor="middle" font-size="11">${b.label}</text>`;
        }).join('');
      } else if (jenis === 'garis') {
        const pts = baris.map((b, i) => `${30 + (i * 260) / Math.max(1, baris.length - 1)},${165 - (b.nilai / maks) * 140}`).join(' ');
        svg = `<polyline fill="none" stroke="#E4572E" stroke-width="4" points="${pts}"/>`;
      } else {
        const total = Math.max(1, baris.reduce((a, b) => a + b.nilai, 0));
        let acc = 0;
        svg = baris.map((b, i) => {
          const pct = (b.nilai / total) * 251;
          const seg = `<circle cx="160" cy="100" r="40" fill="none" stroke="${warna[i % warna.length]}" stroke-width="24" stroke-dasharray="${pct} 251" stroke-dashoffset="${-acc}"/>`;
          acc += pct;
          return seg;
        }).join('');
      }
      kontainer.querySelector('#ig-canvas').innerHTML = `<svg viewBox="0 0 320 200" width="100%" height="210">${svg}</svg>`;
    };
    kontainer.querySelector('#ig-data').addEventListener('input', gambar);
    kontainer.querySelector('#ig-jenis').addEventListener('change', gambar);
    gambar();
    return;
  }

  // Pembuat Latar (mendukung penuh 15 preset modular 9:16 + Karakter + Aksi & Timeline)
  const prefStudio = bacaPreferensiStudioLatar();
  let preset = PRESET_LATAR.some((p) => p.id === prefStudio.preset) ? prefStudio.preset : 'kamar-belajar-malam';
  let cariPreset = '';
  let wUtama = '#FBF6EC';
  let wAksen = '#F6C85F';
  let latarKamar = normalisasiKonfigKamarBelajar(prefStudio.stateByPreset?.['kamar-belajar-malam']);
  let latarKafe = normalisasiKonfigKafeSantai(prefStudio.stateByPreset?.['kafe-santai']);
  const stateLatarBaru = {};
  for (const [k, v] of Object.entries(prefStudio.stateByPreset || {})) {
    const sp = ambilSpecLatarBaru(k);
    if (sp && v) stateLatarBaru[sp.id] = sp.normalisasi(v);
  }
  const ambilAtauBuatLatarBaru = (pId) => {
    const spec = ambilSpecLatarBaru(pId);
    if (!spec) return null;
    if (!stateLatarBaru[spec.id]) stateLatarBaru[spec.id] = spec.normalisasi();
    return stateLatarBaru[spec.id];
  };
  let presetKarakterDemoId = 'preset-kiko';
  let tokohUtama = buatTokohBeruangTosca();
  let penempatanDemo = {
    tokohId: tokohUtama.id,
    x: SLOT_KARAKTER_KAMAR.tengah.x,
    y: SLOT_KARAKTER_KAMAR.tengah.y,
    slotKarakter: 'tengah',
    skala: 1.8,
    hadap: SLOT_KARAKTER_KAMAR.tengah.hadap,
    pose: 'berdiri',
    ekspresi: 'senang',
    aksi: 'melambai',
    propertiTangan: 'tidak-ada',
    timelineAksi: buatTimelineContohKamarBelajar()
  };
  let tampilkanTokohDemo = true;
  let teksNarasiDemo = 'Ayo belajar fokus dua puluh lima menit di kamar malam ini!';
  let waktuDemo = 0.5;
  let sedangPutarDemo = false;
  let rafDemo = null;
  let lastTs = 0;

  const stopDemo = () => {
    sedangPutarDemo = false;
    if (rafDemo) cancelAnimationFrame(rafDemo);
    rafDemo = null;
  };

  const renderPembuatLatar = () => {
    stopDemo();
    const isKamar = preset === 'kamar-belajar-malam';
    const isKafe = preset === 'kafe-santai';
    const specBaru = ambilSpecLatarBaru(preset);
    const presetMeta = ambilPresetLatar(preset);
    const isModular = isKamar || isKafe || Boolean(specBaru);
    const judulLatar = isKamar
      ? 'Kamar Belajar (9:16)'
      : isKafe
        ? 'Kafe Santai (9:16)'
        : specBaru
          ? specBaru.judulPanggung
          : `${presetMeta?.nama || 'Pratinjau Latar'} (9:16)`;
    const labelTombolBuat = isKafe
      ? '☕ Buat Proyek Kafe (15s)'
      : specBaru
        ? specBaru.tombolProyek
        : isKamar
          ? '🏠 Buat Proyek Kamar Belajar (15s)'
          : `🎬 Buat Proyek ${presetMeta?.nama?.split(' ').slice(0, 3).join(' ') || 'Latar'} (15s)`;

    kontainer.innerHTML = `
      <div class="studio-3-kolom" style="align-items:start;">
        <section class="kartu" style="display:flex; flex-direction:column; gap:0.8rem;">
          <h3>Studio Pembuat Latar</h3>
          <div class="bidang">
            <label class="label-bidang" for="pl-cari-preset">Cari Preset Latar</label>
            <input id="pl-cari-preset" class="input" type="search" value="${cariPreset}" placeholder="Cari dapur, warung, bengkel, rooftop..." style="min-height:40px;" />
          </div>
          <div class="bidang">
            <label class="label-bidang" for="pl-preset">Preset Latar (${PRESET_LATAR.length} pilihan)</label>
            <select id="pl-preset" class="select">
              ${renderOpsiPresetLatarGrouped(preset, cariPreset)}
            </select>
          </div>

          ${
            isModular
              ? `<div id="pl-editor-kamar"></div>`
              : `<div style="display:flex; gap:1rem;">
                  <label style="font-size:0.85rem; font-weight:700;">Warna Langit <input type="color" id="pl-w1" value="${wUtama}" /></label>
                  <label style="font-size:0.85rem; font-weight:700;">Warna Aksen <input type="color" id="pl-w2" value="${wAksen}" /></label>
                </div>`
          }

          <div style="display:flex; flex-direction:column; gap:0.45rem; padding-top:0.5rem; border-top:1px solid var(--warna-garis-halus);">
            <button type="button" class="btn btn-utama" id="pl-buat-proyek" style="white-space:normal; text-align:center; line-height:1.25;">${labelTombolBuat}</button>
            <button type="button" class="btn btn-sekunder" id="pl-terapkan" style="white-space:normal; text-align:center; line-height:1.25;">Terapkan ke Proyek Terbaru</button>
          </div>
        </section>

        <section class="kanvas-bungkus">
          <div style="width:100%; display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
            <strong>${judulLatar}</strong>
            <div style="display:flex; align-items:center; gap:0.4rem; flex-wrap:wrap;">
              <label style="font-size:0.78rem; font-weight:700; display:inline-flex; gap:0.3rem; align-items:center;">
                <input type="checkbox" id="pl-tampil-tokoh" ${tampilkanTokohDemo ? 'checked' : ''} /> Tampilkan
              </label>
              <select id="pl-pilih-preset-tokoh" class="select" style="width:auto; min-height:36px; padding:0.25rem 0.5rem; font-size:0.78rem;">
                ${PRESET_KARAKTER_BAWAAN.map(
                  (pk) => `<option value="${pk.id}" ${presetKarakterDemoId === pk.id ? 'selected' : ''}>${pk.nama}</option>`
                ).join('')}
              </select>
            </div>
          </div>
          <div class="panggung-svg-bingkai" data-rasio="9:16" style="aspect-ratio:9/16;">
            <div id="pl-preview" style="width:100%; height:100%; cursor:${isModular ? 'grab' : 'default'};"></div>
          </div>
          <div style="width:100%; display:flex; align-items:center; gap:0.45rem;">
            <button type="button" class="btn btn-utama btn-kecil" id="pl-btn-putar">▶ Putar</button>
            <input type="range" id="pl-slider-waktu" min="0" max="6" step="0.05" value="${waktuDemo}" style="flex:1;" />
            <span class="mono" id="pl-label-waktu" style="font-size:0.76rem;">${waktuDemo.toFixed(1)}s</span>
          </div>
        </section>

        <section class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
          <strong>🎭 Uji Karakter & Aksi</strong>
          <div class="bidang">
            <label class="label-bidang">Teks Narasi (Uji Lip-Sync)</label>
            <input id="pl-narasi" class="input" value="${teksNarasiDemo}" />
          </div>
          <div id="pl-editor-aksi"></div>
        </section>
      </div>
    `;

    const previewEl = kontainer.querySelector('#pl-preview');
    const slider = kontainer.querySelector('#pl-slider-waktu');
    const lbl = kontainer.querySelector('#pl-label-waktu');
    const btnPutar = kontainer.querySelector('#pl-btn-putar');

    const buatKonfigLatarAktif = () => {
      return isKamar
        ? structuredClone(latarKamar)
        : isKafe
          ? structuredClone(latarKafe)
          : specBaru
            ? structuredClone(ambilAtauBuatLatarBaru(preset))
            : { preset, warnaUtama: wUtama, warnaAksen: wAksen, pola: 'halus' };
    };

    const gambarLatar = (opsiRender = {}) => {
      const latarAktif = buatKonfigLatarAktif();
      const sceneDemo = {
        durasi: 6,
        narasi: teksNarasiDemo,
        audio: { sumber: 'tts', durasiNarasi: 5.2 },
        latar: latarAktif,
        penempatan: tampilkanTokohDemo ? [penempatanDemo] : []
      };
      renderScene(
        sceneDemo,
        { pengaturan: { rasio: '9:16' }, tokoh: [tokohUtama] },
        previewEl,
        { waktu: waktuDemo, idSuffix: 'pl', transisiHalus: Boolean(opsiRender?.transisiHalus) }
      );
      slider.value = String(Math.min(6, waktuDemo));
      lbl.textContent = `${waktuDemo.toFixed(1)}s`;
    };

    let editorKamarRef = null;
    if (isModular) {
      const ambilSlotMapSaatIni = () =>
        isKafe ? SLOT_KARAKTER_KAFE : ambilPetaSlotUntukLatar(preset, buatKonfigLatarAktif());
      if (specBaru) {
        editorKamarRef = buatEditorLatarModular({
          presetId: preset,
          getLatar: () => ambilAtauBuatLatarBaru(preset),
          setLatar: (next) => {
            stateLatarBaru[specBaru.id] = next;
            simpanPreferensiStudioLatar(preset, next);
          },
          getSlotKarakter: () => penempatanDemo.slotKarakter || 'tengah',
          setSlotKarakter: (slotId) => {
            const slotMap = ambilSlotMapSaatIni();
            if (slotMap[slotId]) {
              penempatanDemo.slotKarakter = slotId;
              penempatanDemo.x = slotMap[slotId].x;
              penempatanDemo.y = slotMap[slotId].y;
              penempatanDemo.hadap = slotMap[slotId].hadap;
            }
          },
          onPerubahan: gambarLatar
        });
      } else {
        const buatEditor = isKafe ? buatEditorKafeSantai : buatEditorKamarBelajar;
        editorKamarRef = buatEditor({
          getLatar: () => (isKafe ? latarKafe : latarKamar),
          setLatar: (next) => {
            if (isKafe) latarKafe = next;
            else latarKamar = next;
            simpanPreferensiStudioLatar(preset, next);
          },
          getSlotKarakter: () => penempatanDemo.slotKarakter || 'tengah',
          setSlotKarakter: (slotId) => {
            const slotMap = ambilSlotMapSaatIni();
            if (slotMap[slotId]) {
              penempatanDemo.slotKarakter = slotId;
              penempatanDemo.x = slotMap[slotId].x;
              penempatanDemo.y = slotMap[slotId].y;
              penempatanDemo.hadap = slotMap[slotId].hadap;
            }
          },
          onPerubahan: gambarLatar
        });
      }
      kontainer.querySelector('#pl-editor-kamar').appendChild(editorKamarRef.elemen);

      // Drag properti langsung di panggung 9:16 (mouse & sentuh)
      const mulaiDragProperti = (e, clientX, clientY) => {
        const attrSelector = isKafe ? '[data-kafe-prop]' : '[data-latar-prop], [data-kamar-prop]';
        const propG = e.target.closest?.(attrSelector);
        if (!propG) return;
        const propId = isKafe
          ? propG.dataset.kafeProp
          : (propG.dataset.latarProp || propG.dataset.kamarProp);
        const terkunci = specBaru ? specBaru.propTerkunci : ['wallpaper', 'dindingBata', 'lantai', 'lantaiKotak', 'vignette'];
        if (terkunci.includes(propId)) return;
        const aktifLatar = isKafe ? latarKafe : specBaru ? ambilAtauBuatLatarBaru(preset) : latarKamar;
        const ps = aktifLatar.properti[propId];
        if (!ps) return;
        if (e.cancelable) e.preventDefault();
        editorKamarRef?.setPropertiAktif(propId);
        const sx = clientX;
        const sy = clientY;
        const bdx = ps.dx || 0;
        const bdy = ps.dy || 0;
        const rect = previewEl.getBoundingClientRect();
        const geser = (nx, ny) => {
          ps.dx = Math.round(bdx + ((nx - sx) / Math.max(1, rect.width)) * 360);
          ps.dy = Math.round(bdy + ((ny - sy) / Math.max(1, rect.height)) * 640);
          gambarLatar();
        };
        const onMouseMove = (ev) => geser(ev.clientX, ev.clientY);
        const onTouchMove = (ev) => {
          if (ev.touches?.[0]) geser(ev.touches[0].clientX, ev.touches[0].clientY);
        };
        const onUp = () => {
          window.removeEventListener('mousemove', onMouseMove);
          window.removeEventListener('mouseup', onUp);
          window.removeEventListener('touchmove', onTouchMove);
          window.removeEventListener('touchend', onUp);
          simpanPreferensiStudioLatar(preset, aktifLatar);
          editorKamarRef?.segarkan();
        };
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onUp);
        window.addEventListener('touchmove', onTouchMove, { passive: true });
        window.addEventListener('touchend', onUp);
      };
      previewEl.addEventListener('mousedown', (e) => mulaiDragProperti(e, e.clientX, e.clientY));
      previewEl.addEventListener('touchstart', (e) => {
        if (e.touches?.[0]) mulaiDragProperti(e, e.touches[0].clientX, e.touches[0].clientY);
      }, { passive: false });
    } else {
      kontainer.querySelector('#pl-w1').addEventListener('input', (e) => { wUtama = e.target.value; gambarLatar(); });
      kontainer.querySelector('#pl-w2').addEventListener('input', (e) => { wAksen = e.target.value; gambarLatar(); });
    }

    const editorAksi = buatEditorAksiKarakter({
      getPenempatan: () => penempatanDemo,
      getDurasiScene: () => 6,
      getWaktuSekarang: () => waktuDemo,
      onPerubahan: gambarLatar
    });
    kontainer.querySelector('#pl-editor-aksi').appendChild(editorAksi.elemen);

    const selectPresetEl = kontainer.querySelector('#pl-preset');
    kontainer.querySelector('#pl-cari-preset')?.addEventListener('input', (e) => {
      cariPreset = e.target.value;
      if (selectPresetEl) {
        selectPresetEl.innerHTML = renderOpsiPresetLatarGrouped(preset, cariPreset);
      }
    });

    selectPresetEl.addEventListener('change', (e) => {
      preset = e.target.value;
      const metaBaru = ambilPresetLatar(preset);
      if (metaBaru) {
        wUtama = metaBaru.warnaUtama || wUtama;
        wAksen = metaBaru.warnaAksen || wAksen;
      }
      simpanPreferensiStudioLatar(preset, buatKonfigLatarAktif());
      renderPembuatLatar();
    });
    kontainer.querySelector('#pl-tampil-tokoh').addEventListener('change', (e) => {
      tampilkanTokohDemo = e.target.checked;
      gambarLatar();
    });
    kontainer.querySelector('#pl-pilih-preset-tokoh').addEventListener('change', (e) => {
      presetKarakterDemoId = e.target.value;
      tokohUtama = ambilPresetKarakterBawaan(presetKarakterDemoId);
      penempatanDemo.tokohId = tokohUtama.id;
      gambarLatar();
    });
    kontainer.querySelector('#pl-narasi').addEventListener('input', (e) => {
      teksNarasiDemo = e.target.value;
      gambarLatar();
    });

    btnPutar.addEventListener('click', () => {
      if (sedangPutarDemo) {
        stopDemo();
        btnPutar.textContent = '▶ Putar';
        return;
      }
      sedangPutarDemo = true;
      btnPutar.textContent = '⏸ Jeda';
      lastTs = performance.now();
      const loop = (now) => {
        if (!sedangPutarDemo) return;
        const dt = Math.min(0.08, (now - lastTs) / 1000);
        lastTs = now;
        waktuDemo = (waktuDemo + dt) % 6;
        gambarLatar();
        rafDemo = requestAnimationFrame(loop);
      };
      rafDemo = requestAnimationFrame(loop);
    });
    slider.addEventListener('input', () => {
      stopDemo();
      btnPutar.textContent = '▶ Putar';
      waktuDemo = Number(slider.value);
      gambarLatar();
    });

    kontainer.querySelector('#pl-terapkan').addEventListener('click', async () => {
      const list = await daftarProyek();
      if (!list[0]) return tampilkanToast('Belum ada proyek tersimpan.');
      const latarTerbaru = buatKonfigLatarAktif();
      for (const s of list[0].scenes) {
        s.latar = structuredClone(latarTerbaru);
      }
      await simpanProyek(list[0]);
      tampilkanToast(`Latar diterapkan ke "${list[0].judul}"!`, 'sukses');
    });

    kontainer.querySelector('#pl-buat-proyek').addEventListener('click', async () => {
      const tk = structuredClone(tokohUtama);
      const { buatProyek } = await import('../../lib/proyek.js');
      const { navigasiKe } = await import('../../router.js');
      const latarDipakai = buatKonfigLatarAktif();
      const opsiProyek = buatOpsiProyekDariPembuatLatar({
        preset,
        latarDipakai,
        penempatanDemo,
        tokohUtama: tk,
        teksNarasiDemo,
        isKafe,
        specBaru
      });
      const p = await buatProyek(opsiProyek);
      tampilkanToast(`Proyek 15 detik "${opsiProyek.judul}" siap diedit!`, 'sukses');
      navigasiKe(`#/proyek/${p.id}/langkah/3`);
    });

    gambarLatar();
  };

  renderPembuatLatar();
}
