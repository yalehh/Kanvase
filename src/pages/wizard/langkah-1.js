// Langkah 1 Wizard: Ide, Pengaturan Video, Bank Ide, Generator 5 Hook, & Undo/Redo
import { ambilDataSinkron } from '../../lib/data-loader.js';
import { panggilAI, cekApakahModeDemo } from '../../lib/ai.js';
import { RiwayatSnapshot } from '../../lib/proyek.js';
import { PRESET_LATAR } from '../../lib/renderer.js';
import { buatOpsiProyekCeritaEdukasi, buatOpsiProyekPelangi } from '../../lib/cerita-edukasi.js';
import { tampilkanToast } from '../../components/toast.js';

export function renderLangkah1(kontainer, proyek, { tandaiUbah, perbaruiFooter }) {
  const bankIde = ambilDataSinkron('bank-ide') || {};
  const kategoriData = ambilDataSinkron('kategori') || { tujuan: [] };
  const tujuanList = kategoriData.tujuan.filter((t) => t.id !== 'Semua');
  const nicheList = Object.keys(bankIde);

  let tabAktif = 'topik';
  let nicheAktif = nicheList[0] || '';
  let sedangProses = false;

  const riwayat = new RiwayatSnapshot(50);
  riwayat.catat(proyek.ide);

  const simpanSnapshot = () => {
    riwayat.catat(proyek.ide);
    tandaiUbah();
    perbaruiFooter();
  };

  const render = () => {
    const modeDemo = cekApakahModeDemo();
    const hooks = proyek.ide.hookKandidat || [];

    kontainer.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:1rem;">
        <div>
          <h2>Langkah 1: Sumber Ide & Hook 3 Detik</h2>
          <p class="teks-sekunder" style="font-size:0.9rem;">Tentukan topik dan pilih kalimat pembuka paling kuat sebelum menyusun naskah.</p>
        </div>
        <div style="display:flex; align-items:center; gap:0.5rem;">
          ${modeDemo ? '<span class="penanda-demo">Mode Demo</span>' : ''}
          <button type="button" class="btn btn-kecil" id="btn-undo-ide" ${riwayat.bisaUndo() ? '' : 'disabled'} title="Urungkan (Ctrl+Z)">↶ Undo</button>
          <button type="button" class="btn btn-kecil" id="btn-redo-ide" ${riwayat.bisaRedo() ? '' : 'disabled'} title="Ulangi (Ctrl+Y)">↷ Redo</button>
        </div>
      </div>

      <div class="grid-2" style="align-items:start;">
        <section class="kartu" style="display:flex; flex-direction:column; gap:1rem;">
          <div class="tab-bar" role="tablist" aria-label="Sumber ide">
            <button type="button" class="tab-btn" role="tab" data-tab="topik" aria-selected="${tabAktif === 'topik'}">Tulis topik</button>
            <button type="button" class="tab-btn" role="tab" data-tab="artikel" aria-selected="${tabAktif === 'artikel'}">Tempel teks artikel</button>
            <button type="button" class="tab-btn" role="tab" data-tab="bank" aria-selected="${tabAktif === 'bank'}">Pilih dari bank ide</button>
          </div>

          <div id="panel-sumber-ide"></div>

          <div class="bidang">
            <label class="label-bidang" for="ide-catatan">Catatan Tambahan / Kutipan (opsional)</label>
            <textarea id="ide-catatan" class="textarea" style="min-height:76px;" placeholder="Fakta kunci atau pesan utama yang wajib muncul...">${proyek.ide.catatan || ''}</textarea>
          </div>

          <div style="display:flex; flex-wrap:wrap; gap:0.5rem;">
            <a href="#/tool/ruang-ide" class="btn btn-kecil">💡 Buka Ruang Ide</a>
            <a href="#/tool/peringkas-artikel" class="btn btn-kecil">📰 Peringkas Artikel</a>
            <a href="#/tool/bank-kutipan-fakta" class="btn btn-kecil">📚 Bank Kutipan</a>
          </div>
        </section>

        <section class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
          <h3>Pengaturan Video</h3>
          <div class="grid-2" style="gap:0.75rem;">
            <div class="bidang">
              <label class="label-bidang" for="set-durasi">Durasi Target</label>
              <select id="set-durasi" class="select">
                ${[15, 30, 60, 90]
                  .map((d) => `<option value="${d}" ${Number(proyek.pengaturan.durasi) === d ? 'selected' : ''}>${d} detik</option>`)
                  .join('')}
              </select>
            </div>
            <div class="bidang">
              <label class="label-bidang" for="set-rasio">Rasio Layar</label>
              <select id="set-rasio" class="select">
                <option value="9:16" ${proyek.pengaturan.rasio === '9:16' ? 'selected' : ''}>9:16 (Vertikal)</option>
                <option value="1:1" ${proyek.pengaturan.rasio === '1:1' ? 'selected' : ''}>1:1 (Persegi)</option>
                <option value="16:9" ${proyek.pengaturan.rasio === '16:9' ? 'selected' : ''}>16:9 (Lanskap)</option>
              </select>
            </div>
          </div>

          <div class="grid-2" style="gap:0.75rem;">
            <div class="bidang">
              <label class="label-bidang" for="set-bahasa">Bahasa & Dialek</label>
              <select id="set-bahasa" class="select">
                ${['Indonesia baku', 'Indonesia santai', 'Jawa', 'Sunda']
                  .map((b) => `<option value="${b}" ${proyek.pengaturan.bahasa === b ? 'selected' : ''}>${b}</option>`)
                  .join('')}
              </select>
            </div>
            <div class="bidang">
              <label class="label-bidang" for="set-tujuan">Tujuan Konten</label>
              <select id="set-tujuan" class="select">
                ${tujuanList
                  .map((t) => `<option value="${t.id}" ${proyek.pengaturan.tujuan === t.id ? 'selected' : ''}>${t.nama}</option>`)
                  .join('')}
              </select>
            </div>
          </div>

          <div class="bidang">
            <label class="label-bidang" for="set-nada">Nada Penyampaian</label>
            <select id="set-nada" class="select">
              ${['lucu', 'serius', 'dramatis', 'hangat']
                .map((n) => `<option value="${n}" ${proyek.pengaturan.nada === n ? 'selected' : ''}>${n[0].toUpperCase() + n.slice(1)}</option>`)
                .join('')}
            </select>
          </div>
        </section>
      </div>

      <section class="kartu" style="margin-top:1.5rem;">
        <div class="kepala-bagian">
          <div>
            <h3>Kalimat Pembuka (Hook 3 Detik)</h3>
            <p class="teks-sekunder" style="font-size:0.85rem;">Pilih satu hook terbaik atau tulis milikmu sendiri.</p>
          </div>
          <button type="button" class="btn btn-utama" id="btn-buat-5-hook" ${sedangProses ? 'disabled' : ''}>
            ${sedangProses ? 'Menyusun hook...' : '🎣 Buatkan 5 variasi hook'}
          </button>
        </div>

        <div class="bidang" style="margin-bottom:1rem;">
          <label class="label-bidang" for="input-hook-terpilih">Hook Terpilih</label>
          <input id="input-hook-terpilih" class="input" type="text" value="${(proyek.ide.hookTerpilih || '').replace(/"/g, '')}" placeholder="Klik kartu di bawah atau ketik hook langsung..." />
        </div>

        <div id="wadah-kandidat-hook" class="grid-2" style="gap:0.85rem;" aria-live="polite"></div>
      </section>

      <section class="kartu" style="margin-top:1.25rem; background:var(--warna-permukaan-2);">
        <div class="kepala-bagian" style="margin-bottom:0.75rem;">
          <div>
            <h3>🌈 Template Cepat: Cerita Edukasi 5 Adegan (30 detik · 9:16)</h3>
            <p class="teks-sekunder" style="font-size:0.84rem;">Bangun otomatis 5 adegan (Hook 5d · Masalah 7d · Penjelasan 8d · Contoh 6d · Penutup 4d), 1 tokoh tetap, 1 latar tetap, gaya kertas hangat & tinta lembut, serta subtitle tengah 2 baris.</p>
          </div>
          <button type="button" class="btn btn-kecil btn-sorot" id="btn-muat-pelangi-l1">🌈 Isi Contoh Pelangi (Rani)</button>
        </div>
        <div class="grid-3" style="gap:0.75rem;">
          <div class="bidang">
            <label class="label-bidang" for="edu-nama-tokoh">Nama Tokoh Tetap</label>
            <input id="edu-nama-tokoh" class="input" type="text" value="${(proyek.tokoh?.[0]?.nama || 'Rani').replace(/"/g, '')}" placeholder="Contoh: Rani" />
          </div>
          <div class="bidang">
            <label class="label-bidang" for="edu-desk-tokoh">Deskripsi Tokoh</label>
            <input id="edu-desk-tokoh" class="input" type="text" value="${(proyek.tokoh?.[0]?.deskripsiVisual || 'anak perempuan berambut dikuncir dua dengan celemek kuning').replace(/"/g, '')}" placeholder="Misal: berambut dikuncir dua dengan celemek kuning" />
          </div>
          <div class="bidang">
            <label class="label-bidang" for="edu-latar">Latar Tetap</label>
            <select id="edu-latar" class="select">
              ${PRESET_LATAR.map((l) => `<option value="${l.id}" ${(proyek.scenes?.[0]?.latar?.preset || 'halaman-setelah-hujan') === l.id ? 'selected' : ''}>${l.nama}</option>`).join('')}
            </select>
          </div>
        </div>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-top:0.85rem;">
          <button type="button" class="btn btn-utama btn-kecil" id="btn-terapkan-template-edu">✨ Terapkan Struktur 5 Adegan (30s) dari Topik Ini</button>
        </div>
      </section>

      <section class="kartu" style="margin-top:1.25rem; background:var(--warna-permukaan-2);">
        <h3>Ringkasan Langkah 1</h3>
        <div class="meta-teks" style="margin-top:0.5rem; font-size:0.9rem;">
          <span><strong>Topik:</strong> ${proyek.ide.topik || 'Belum diisi'}</span>
          <span>·</span>
          <span><strong>Hook:</strong> ${proyek.ide.hookTerpilih || 'Belum dipilih'}</span>
          <span>·</span>
          <span><strong>Format:</strong> ${proyek.pengaturan.durasi}s · ${proyek.pengaturan.rasio}</span>
        </div>
      </section>
    `;

    // Render panel tab kiri
    const panelTab = kontainer.querySelector('#panel-sumber-ide');
    if (tabAktif === 'topik') {
      panelTab.innerHTML = `
        <div class="bidang">
          <label class="label-bidang" for="ide-topik-input">Topik Video Utama *</label>
          <input id="ide-topik-input" class="input" type="text" value="${(proyek.ide.topik || '').replace(/"/g, '')}" placeholder="Contoh: 3 kesalahan anak kos saat mengatur gaji bulanan" />
        </div>
      `;
      panelTab.querySelector('#ide-topik-input').addEventListener('input', (e) => {
        proyek.ide.topik = e.target.value;
        simpanSnapshot();
      });
    } else if (tabAktif === 'artikel') {
      panelTab.innerHTML = `
        <div class="bidang">
          <label class="label-bidang" for="ide-sumber-teks">Tempel Teks Artikel atau Catatan Panjang</label>
          <textarea id="ide-sumber-teks" class="textarea" placeholder="Tempel isi artikel di sini...">${proyek.ide.sumberTeks || ''}</textarea>
          <button type="button" class="btn btn-kecil btn-sekunder" id="btn-ambil-topik-artikel" style="align-self:flex-start; margin-top:0.4rem;">Ekstrak Topik dari Teks Ini</button>
        </div>
      `;
      panelTab.querySelector('#ide-sumber-teks').addEventListener('input', (e) => {
        proyek.ide.sumberTeks = e.target.value;
        tandaiUbah();
      });
      panelTab.querySelector('#btn-ambil-topik-artikel').addEventListener('click', async () => {
        const teks = panelTab.querySelector('#ide-sumber-teks').value.trim();
        if (!teks) {
          tampilkanToast('Tempel teks artikel terlebih dahulu.', 'galat');
          return;
        }
        const kalimatAwal = teks.split(/[.!?\n]/)[0].trim().slice(0, 90);
        proyek.ide.topik = kalimatAwal || 'Ringkasan artikel pilihan';
        proyek.ide.sumberTeks = teks;
        simpanSnapshot();
        tabAktif = 'topik';
        render();
        tampilkanToast('Topik utama diekstrak dari artikel!', 'sukses');
      });
    } else {
      panelTab.innerHTML = `
        <div class="bidang">
          <label class="label-bidang" for="pilih-niche-bank">Pilih Niche</label>
          <select id="pilih-niche-bank" class="select">
            ${nicheList.map((n) => `<option value="${n}" ${n === nicheAktif ? 'selected' : ''}>${n}</option>`).join('')}
          </select>
        </div>
        <div style="display:flex; flex-direction:column; gap:0.45rem; max-height:220px; overflow-y:auto; margin-top:0.5rem;">
          ${(bankIde[nicheAktif] || [])
            .map(
              (ide) =>
                `<button type="button" class="cari-item" data-pilih-ide="${ide.replace(/"/g, '')}"><span>${ide}</span><span>Pakai →</span></button>`
            )
            .join('')}
        </div>
      `;
      panelTab.querySelector('#pilih-niche-bank').addEventListener('change', (e) => {
        nicheAktif = e.target.value;
        render();
      });
      panelTab.querySelectorAll('[data-pilih-ide]').forEach((b) => {
        b.addEventListener('click', () => {
          proyek.ide.topik = b.dataset.pilihIde;
          simpanSnapshot();
          tabAktif = 'topik';
          render();
          tampilkanToast('Ide dimasukkan ke topik proyek!', 'sukses');
        });
      });
    }

    // Tab clicks
    kontainer.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        tabAktif = btn.dataset.tab;
        render();
      });
    });

    // Pengaturan kanan
    const ikatSelect = (sel, key) => {
      kontainer.querySelector(sel).addEventListener('change', (e) => {
        proyek.pengaturan[key] = key === 'durasi' ? Number(e.target.value) : e.target.value;
        tandaiUbah();
        perbaruiFooter();
      });
    };
    ikatSelect('#set-durasi', 'durasi');
    ikatSelect('#set-rasio', 'rasio');
    ikatSelect('#set-bahasa', 'bahasa');
    ikatSelect('#set-tujuan', 'tujuan');
    ikatSelect('#set-nada', 'nada');

    kontainer.querySelector('#ide-catatan').addEventListener('input', (e) => {
      proyek.ide.catatan = e.target.value;
      tandaiUbah();
    });

    kontainer.querySelector('#input-hook-terpilih').addEventListener('input', (e) => {
      proyek.ide.hookTerpilih = e.target.value;
      tandaiUbah();
      perbaruiFooter();
    });

    // Render daftar hook kandidat
    const wadahHook = kontainer.querySelector('#wadah-kandidat-hook');
    if (sedangProses) {
      wadahHook.innerHTML = `<div class="skeleton"></div><div class="skeleton"></div>`;
    } else if (hooks.length === 0) {
      wadahHook.innerHTML = `<p class="teks-sekunder">Belum ada variasi hook. Klik "Buatkan 5 variasi hook" di atas.</p>`;
    } else {
      hooks.forEach((h, idx) => {
        const terpilih = proyek.ide.hookTerpilih === h.teks;
        const kartu = document.createElement('div');
        kartu.className = 'kartu';
        kartu.style.padding = '0.85rem';
        kartu.style.background = terpilih ? 'var(--warna-sorot)' : 'var(--warna-permukaan-2)';
        kartu.style.color = terpilih ? 'var(--warna-sorot-teks)' : 'var(--warna-teks)';
        kartu.innerHTML = `
          <p style="font-weight:700; margin-bottom:0.65rem;">"${h.teks}"</p>
          <div style="display:flex; flex-wrap:wrap; gap:0.4rem;">
            <button type="button" class="btn btn-kecil btn-utama" data-h-aksi="pilih">${terpilih ? '✓ Dipilih' : 'Pilih Hook'}</button>
            <button type="button" class="btn btn-kecil" data-h-aksi="kunci">${h.terkunci ? '🔒 Terkunci' : '🔓 Kunci'}</button>
            <button type="button" class="btn btn-kecil" data-h-aksi="salin">📋 Salin</button>
            <button type="button" class="btn btn-kecil" data-h-aksi="ulang">↻ Ulang</button>
          </div>
        `;
        kartu.querySelector('[data-h-aksi="pilih"]').addEventListener('click', () => {
          proyek.ide.hookTerpilih = h.teks;
          if (proyek.scenes[0]) proyek.scenes[0].narasi = h.teks;
          simpanSnapshot();
          render();
        });
        kartu.querySelector('[data-h-aksi="kunci"]').addEventListener('click', () => {
          h.terkunci = !h.terkunci;
          tandaiUbah();
          render();
        });
        kartu.querySelector('[data-h-aksi="salin"]').addEventListener('click', () => {
          navigator.clipboard?.writeText(h.teks);
          tampilkanToast('Hook disalin ke papan klip.');
        });
        kartu.querySelector('[data-h-aksi="ulang"]').addEventListener('click', async () => {
          if (h.terkunci) {
            tampilkanToast('Hook ini dikunci. Buka kunci terlebih dahulu.');
            return;
          }
          const res = await panggilAI({
            sistem: 'Buat 1 hook video pendek 3 detik berbahasa Indonesia dalam JSON { "hooks": [{"teks": "..."}] }',
            pengguna: `Topik: ${proyek.ide.topik}. Nada: ${proyek.pengaturan.nada}.`,
            format: 'hooks',
            konteks: { topik: proyek.ide.topik }
          });
          const pengganti = res.data?.hooks?.[idx % (res.data?.hooks?.length || 1)]?.teks;
          if (pengganti) {
            h.teks = pengganti;
            simpanSnapshot();
            render();
          }
        });
        wadahHook.appendChild(kartu);
      });
    }

    // Buat 5 variasi hook
    kontainer.querySelector('#btn-buat-5-hook').addEventListener('click', async () => {
      if (!(proyek.ide.topik || '').trim()) {
        tampilkanToast('Isi topik terlebih dahulu sebelum membuat hook.', 'galat');
        return;
      }
      sedangProses = true;
      render();
      try {
        const res = await panggilAI({
          sistem: 'Buat tepat 5 hook pembuka video pendek 3 detik berbahasa Indonesia. Keluarkan JSON { "hooks": [{"teks": "..."}] }',
          pengguna: `Topik: ${proyek.ide.topik}. Bahasa: ${proyek.pengaturan.bahasa}. Tujuan: ${proyek.pengaturan.tujuan}. Nada: ${proyek.pengaturan.nada}.`,
          format: 'hooks',
          konteks: { topik: proyek.ide.topik }
        });
        const baru = res.data?.hooks || [];
        const lama = proyek.ide.hookKandidat || [];
        proyek.ide.hookKandidat = baru.map((item, i) =>
          lama[i]?.terkunci ? lama[i] : { id: `hk_${i + 1}`, teks: item.teks || String(item), terkunci: false }
        );
        if (!proyek.ide.hookTerpilih && proyek.ide.hookKandidat[0]) {
          proyek.ide.hookTerpilih = proyek.ide.hookKandidat[0].teks;
        }
        simpanSnapshot();
        tampilkanToast(res.modeDemo ? '5 hook contoh (Mode Demo) siap dipilih.' : '5 variasi hook berhasil dibuat!', 'sukses');
      } catch (err) {
        tampilkanToast(err.message, 'galat');
      } finally {
        sedangProses = false;
        render();
      }
    });

    // Undo / Redo tombol
    kontainer.querySelector('#btn-undo-ide').addEventListener('click', () => {
      const prev = riwayat.undo();
      if (prev) {
        proyek.ide = prev;
        tandaiUbah();
        render();
      }
    });
    kontainer.querySelector('#btn-redo-ide').addEventListener('click', () => {
      const next = riwayat.redo();
      if (next) {
        proyek.ide = next;
        tandaiUbah();
        render();
      }
    });
    kontainer.querySelector('#btn-muat-pelangi-l1').addEventListener('click', () => {
      const paket = buatOpsiProyekPelangi();
      Object.assign(proyek, {
        ...proyek,
        judul: paket.judul,
        pengaturan: paket.pengaturan,
        ide: paket.ide,
        tokoh: paket.tokoh,
        scenes: paket.scenes,
        gaya: paket.gaya,
        audio: paket.audio,
        subtitle: paket.subtitle,
        ekspor: { ...proyek.ekspor, ...paket.ekspor }
      });
      simpanSnapshot();
      render();
      tampilkanToast('Cerita edukasi 5 adegan "Kenapa Pelangi Muncul Setelah Hujan?" diterapkan!', 'sukses');
    });

    kontainer.querySelector('#btn-terapkan-template-edu').addEventListener('click', () => {
      const topik = (proyek.ide.topik || '').trim() || 'Kenapa pelangi muncul setelah hujan';
      const namaTokoh = kontainer.querySelector('#edu-nama-tokoh').value.trim() || 'Rani';
      const deskripsiTokoh = kontainer.querySelector('#edu-desk-tokoh').value.trim() || 'anak perempuan berambut dikuncir dua dengan celemek kuning';
      const latarPreset = kontainer.querySelector('#edu-latar').value || 'halaman-setelah-hujan';
      const paket = buatOpsiProyekCeritaEdukasi({
        topik,
        namaTokoh,
        deskripsiTokoh,
        latarPreset
      });
      Object.assign(proyek, {
        ...proyek,
        judul: paket.judul,
        pengaturan: paket.pengaturan,
        ide: paket.ide,
        tokoh: paket.tokoh,
        scenes: paket.scenes,
        gaya: paket.gaya,
        audio: paket.audio,
        subtitle: paket.subtitle,
        ekspor: { ...proyek.ekspor, ...paket.ekspor }
      });
      simpanSnapshot();
      render();
      tampilkanToast('5 adegan cerita edukasi 30 detik (9:16) siap di Langkah 2–5!', 'sukses');
    });
  };

  render();
}
