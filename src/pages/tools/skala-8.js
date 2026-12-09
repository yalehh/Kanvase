// 4 Tool Skala Produksi & Pengelolaan Tahap 8: mode-seri, brand-kit, pemecah-video-panjang, impor-ekspor-proyek
import {
  ambilSemua,
  simpanSatu,
  hapusSatu,
  simpanCadanganOtomatis,
  hapusSemuaDataAplikasi,
  bersihkanTeksHtml,
  tulisPengaturan
} from '../../lib/storage.js';
import {
  daftarProyek,
  buatProyek,
  simpanProyek,
  buatId,
  migrasiProyek,
  sanitasiUntukEkspor,
  buatSceneBawaan
} from '../../lib/proyek.js';
import { panggilAI } from '../../lib/ai.js';
import { pasangPemilihGambar, ekstrakPaletDariGambar } from '../../lib/media/gambar.js';
import { cekKontrasWarna } from '../../lib/ekspor/prompt-thumbnail.js';
import { buatZipUint8, bacaZipUint8 } from '../../lib/ekspor/zip.js';
import { unduhBlobTool } from '../../lib/media/ekspor-tool.js';
import { bukaDialogKonfirmasi } from '../../components/modal.js';
import { tampilkanToast } from '../../components/toast.js';

export async function renderToolSkala8(kontainer, toolId) {
  let proyekList = await daftarProyek();

  // =========================================================================
  // 1. MODE SERI (10–30 Episode, Antrean Batch, Buat Episode Berikutnya)
  // =========================================================================
  if (toolId === 'mode-seri') {
    const muatSeri = async () => (await ambilSemua('seri')).sort((a, b) => new Date(b.diubah || b.dibuat) - new Date(a.diubah || a.dibuat));

    const render = async () => {
      const daftar = await muatSeri();
      const aktif = daftar[0] || null;
      kontainer.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:1rem;">
          <div class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
            <h3>Rencana Serial Konten Bersambung (10–30 Episode)</h3>
            <form id="ms-form" class="grid-3" style="align-items:end;">
              <div class="bidang">
                <label class="label-bidang" for="ms-nama">Judul Seri</label>
                <input id="ms-nama" class="input" required placeholder="Contoh: Belajar Bisnis Kopi dari Nol" />
              </div>
              <div class="bidang">
                <label class="label-bidang" for="ms-jml">Jumlah Episode (5–30)</label>
                <input id="ms-jml" type="number" class="input" min="5" max="30" value="10" />
              </div>
              <button type="submit" class="btn btn-utama btn-kecil">✨ Buat Rencana Seri (AI/Demo)</button>
            </form>
          </div>

          ${
            aktif
              ? `<div class="kartu" style="display:flex; flex-direction:column; gap:0.8rem;">
                  <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
                    <div>
                      <h3>${bersihkanTeksHtml(aktif.nama)} (${aktif.episode.length} episode)</h3>
                      <p class="teks-sekunder" style="font-size:0.82rem;">Semua episode menjaga tokoh, warna, dan benang merah cerita yang sama.</p>
                    </div>
                    <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
                      <button type="button" class="btn btn-utama btn-kecil" id="ms-batch-buat">⚙️ Buat Semua Jadi Proyek Antrean</button>
                      <button type="button" class="btn btn-kecil btn-sorot" id="ms-ep-berikutnya">+ Buat Episode Berikutnya</button>
                      <button type="button" class="btn btn-kecil" id="ms-ekspor-json">⬇ Ekspor JSON Seri</button>
                    </div>
                  </div>
                  <div id="ms-progres" style="display:none; font-size:0.84rem; font-weight:700;"></div>
                  <div style="display:flex; flex-direction:column; gap:0.45rem;">
                    ${aktif.episode
                      .map(
                        (ep, i) => `
                      <div style="border:1.5px solid var(--warna-garis); border-radius:10px; padding:0.6rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
                        <div>
                          <strong>Ep ${ep.nomor}: ${bersihkanTeksHtml(ep.judul)}</strong>
                          <div class="teks-sekunder" style="font-size:0.78rem;">Hook: ${bersihkanTeksHtml(ep.hook)}</div>
                        </div>
                        <div style="display:flex; gap:0.35rem; align-items:center;">
                          ${
                            ep.proyekId
                              ? `<a href="#/proyek/${ep.proyekId}/langkah/2" class="btn btn-kecil btn-sekunder">Buka Proyek →</a>`
                              : `<button type="button" class="btn btn-kecil" data-ms-satu="${i}">+ Buat Proyek Ep ${ep.nomor}</button>`
                          }
                        </div>
                      </div>
                    `
                      )
                      .join('')}
                  </div>
                </div>`
              : `<div class="keadaan-kosong"><p class="teks-sekunder">Buat rencana serial pertamamu di formulir atas.</p></div>`
          }
        </div>
      `;

      kontainer.querySelector('#ms-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const nama = kontainer.querySelector('#ms-nama').value.trim();
        const jumlah = Math.max(5, Math.min(30, Number(kontainer.querySelector('#ms-jml').value || 10)));
        const res = await panggilAI({
          sistem: `Buat daftar ${jumlah} episode berurutan dalam JSON {"episode":[{"nomor","judul","hook","ringkasan"}]}.`,
          pengguna: nama,
          format: 'seri-episode',
          konteks: { topik: nama, jumlah }
        });
        await simpanSatu('seri', {
          id: buatId('sri'),
          nama,
          dibuat: new Date().toISOString(),
          diubah: new Date().toISOString(),
          episode: res.data?.episode || []
        });
        tampilkanToast(`Seri "${nama}" (${jumlah} episode) siap!`, 'sukses');
        render();
      });

      const buatProyekUntukEpisode = async (ep) => {
        const refProyek = proyekList[0] || null;
        const p = await buatProyek({
          judul: `${aktif.nama} · Ep ${ep.nomor}: ${ep.judul}`,
          ide: { topik: ep.judul, hookTerpilih: ep.hook }
        });
        p.seriId = aktif.id;
        p.episodeKe = ep.nomor;
        if (refProyek) {
          p.tokoh = structuredClone(refProyek.tokoh || []);
          p.gaya = structuredClone(refProyek.gaya);
          p.brandId = refProyek.brandId || null;
        }
        p.scenes[0] = buatSceneBawaan(1, ep.hook);
        p.scenes[1] = buatSceneBawaan(2, ep.ringkasan || `Lanjutan cerita episode ${ep.nomor}.`);
        await simpanProyek(p);
        ep.proyekId = p.id;
        return p;
      };

      kontainer.querySelectorAll('[data-ms-satu]').forEach((b) => {
        b.addEventListener('click', async () => {
          const ep = aktif.episode[Number(b.dataset.msSatu)];
          await buatProyekUntukEpisode(ep);
          await simpanSatu('seri', aktif);
          tampilkanToast(`Proyek Episode ${ep.nomor} dibuat!`, 'sukses');
          render();
        });
      });

      kontainer.querySelector('#ms-batch-buat')?.addEventListener('click', async () => {
        const progEl = kontainer.querySelector('#ms-progres');
        progEl.style.display = 'block';
        const targetList = aktif.episode.filter((x) => !x.proyekId).slice(0, 10);
        let selesai = 0;
        for (const ep of targetList) {
          try {
            await buatProyekUntukEpisode(ep);
            selesai++;
            progEl.textContent = `Membuat antrean proyek: ${selesai}/${targetList.length}...`;
          } catch {
            // Lanjutkan episode berikutnya meski satu gagal
          }
        }
        await simpanSatu('seri', aktif);
        tampilkanToast(`${selesai} proyek episode dibuat dalam antrean!`, 'sukses');
        render();
      });

      kontainer.querySelector('#ms-ep-berikutnya')?.addEventListener('click', async () => {
        const no = aktif.episode.length + 1;
        const epBaru = {
          nomor: no,
          judul: `${aktif.nama} — Bagian ${no}`,
          hook: `Lanjutan Episode ${no}: Hal baru yang wajib tahu!`,
          ringkasan: `Melanjutkan cerita dari episode ${no - 1} dengan tokoh yang sama.`
        };
        aktif.episode.push(epBaru);
        await buatProyekUntukEpisode(epBaru);
        await simpanSatu('seri', aktif);
        tampilkanToast(`Episode ${no} ditambahkan & proyeknya dibuat!`, 'sukses');
        render();
      });

      kontainer.querySelector('#ms-ekspor-json')?.addEventListener('click', () => {
        unduhBlobTool(new Blob([JSON.stringify(aktif, null, 2)], { type: 'application/json' }), `seri-${aktif.id}.json`);
      });
    };
    await render();
    return;
  }

  // =========================================================================
  // 2. BRAND KIT (Multi-profil, Ekstrak Warna Logo, Kontras AA, Auto-Apply)
  // =========================================================================
  if (toolId === 'brand-kit') {
    const muatBrand = async () => await ambilSemua('brand');
    let daftar = await muatBrand();
    let profil = daftar[0] || {
      id: buatId('brd'),
      nama: 'Kanal Kreatifku',
      tagline: 'Edukasi & Cerita Harian',
      teksWatermark: '@kanalkreatif',
      tampilkanWatermark: true,
      warnaUtama: '#E4572E',
      warnaSekunder: '#1F7A8C',
      warnaSorot: '#F6C85F',
      warnaLatar: '#FBF6EC',
      fontJudul: 'Bricolage Grotesque',
      fontIsi: 'Plus Jakarta Sans',
      nadaBahasa: 'Indonesia santai & ramah',
      logoDataUrl: '',
      aktifBawaan: true
    };

    const render = () => {
      const k = cekKontrasWarna(profil.warnaLatar, '#2B2622');
      kontainer.innerHTML = `
        <div class="grid-2" style="align-items:start;">
          <div class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
              <h3>Editor Profil Brand Kit (${daftar.length} profil)</h3>
              <button type="button" class="btn btn-kecil btn-sorot" id="bk-profil-baru">+ Profil Baru</button>
            </div>

            ${
              daftar.length > 1
                ? `<div class="bidang">
                    <label class="label-bidang" for="bk-pilih">Pilih Profil Tersimpan</label>
                    <select id="bk-pilih" class="select">
                      ${daftar.map((b) => `<option value="${b.id}" ${b.id === profil.id ? 'selected' : ''}>${bersihkanTeksHtml(b.nama)} ${b.aktifBawaan ? '(Aktif)' : ''}</option>`).join('')}
                    </select>
                  </div>`
                : ''
            }

            <div class="grid-2">
              <div class="bidang">
                <label class="label-bidang" for="bk-nama">Nama Merek / Kanal</label>
                <input id="bk-nama" class="input" value="${bersihkanTeksHtml(profil.nama)}" />
              </div>
              <div class="bidang">
                <label class="label-bidang" for="bk-wm">Teks Watermark</label>
                <input id="bk-wm" class="input" value="${bersihkanTeksHtml(profil.teksWatermark)}" />
              </div>
            </div>

            <div class="grid-4" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(100px, 1fr)); gap:0.5rem;">
              <div class="bidang"><label class="label-bidang">Utama</label><input id="bk-c1" type="color" class="input" value="${profil.warnaUtama}" style="height:38px; padding:2px;" /></div>
              <div class="bidang"><label class="label-bidang">Sekunder</label><input id="bk-c2" type="color" class="input" value="${profil.warnaSekunder}" style="height:38px; padding:2px;" /></div>
              <div class="bidang"><label class="label-bidang">Sorot</label><input id="bk-c3" type="color" class="input" value="${profil.warnaSorot}" style="height:38px; padding:2px;" /></div>
              <div class="bidang"><label class="label-bidang">Latar</label><input id="bk-c4" type="color" class="input" value="${profil.warnaLatar}" style="height:38px; padding:2px;" /></div>
            </div>

            <div style="padding:0.45rem 0.65rem; border:1.5px solid var(--warna-garis); border-radius:8px; font-size:0.8rem;">
              Kontras Latar vs Teks Gelap: <strong>${k.rasio}:1</strong> ${k.lolosAA ? '✅ Lolos WCAG AA' : '⚠️ Pertimbangkan warna latar lebih cerah'}
            </div>

            <div id="bk-logo-pemilih"></div>

            <label style="display:flex; align-items:center; gap:0.4rem; font-size:0.85rem;">
              <input type="checkbox" id="bk-auto-wm" ${profil.tampilkanWatermark ? 'checked' : ''} /> Tampilkan watermark otomatis saat merender scene proyek
            </label>

            <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
              <button type="button" class="btn btn-utama btn-kecil" id="bk-simpan">💾 Simpan Brand Kit</button>
              <select id="bk-proyek" class="select" style="flex:1;">
                <option value="">-- Pilih Proyek untuk Diterapkan --</option>
                ${proyekList.map((p) => `<option value="${p.id}">${bersihkanTeksHtml(p.judul)}</option>`).join('')}
              </select>
              <button type="button" class="btn btn-sekunder btn-kecil" id="bk-terapkan">✓ Terapkan ke Proyek</button>
            </div>
          </div>

          <div class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
            <h3>Pratinjau Kartu Identitas Merek</h3>
            <div style="border:2px solid #2B2622; border-radius:14px; padding:1.25rem; background:${profil.warnaLatar}; color:#2B2622;">
              <div style="display:flex; align-items:center; gap:0.85rem;">
                ${
                  profil.logoDataUrl
                    ? `<img src="${profil.logoDataUrl}" alt="Logo" style="width:60px; height:60px; object-fit:contain; border-radius:10px; border:2px solid #2B2622; background:#fff;" />`
                    : `<div style="width:60px; height:60px; border-radius:12px; background:${profil.warnaUtama}; color:#fff; font-weight:900; font-size:1.4rem; display:flex; align-items:center; justify-content:center; border:2px solid #2B2622;">${bersihkanTeksHtml(profil.nama.slice(0, 2).toUpperCase())}</div>`
                }
                <div>
                  <h4 style="margin:0;">${bersihkanTeksHtml(profil.nama)}</h4>
                  <p style="margin:0; font-size:0.82rem;">Watermark: ${bersihkanTeksHtml(profil.teksWatermark)}</p>
                </div>
              </div>
              <div style="display:flex; gap:0.4rem; margin-top:0.9rem;">
                <span style="padding:0.35rem 0.7rem; border-radius:8px; background:${profil.warnaUtama}; color:#fff; font-weight:700; font-size:0.8rem;">Utama</span>
                <span style="padding:0.35rem 0.7rem; border-radius:8px; background:${profil.warnaSekunder}; color:#fff; font-weight:700; font-size:0.8rem;">Sekunder</span>
                <span style="padding:0.35rem 0.7rem; border-radius:8px; background:${profil.warnaSorot}; color:#2B2622; font-weight:700; font-size:0.8rem;">Sorot</span>
              </div>
            </div>
          </div>
        </div>
      `;

      pasangPemilihGambar(kontainer.querySelector('#bk-logo-pemilih'), {
        multi: false,
        bolehContoh: false,
        label: 'Unggah Logo Merek (otomatis ekstrak palet warna dominan)',
        onPilih: async (item) => {
          profil.logoDataUrl = item.dataUrl;
          const pal = await ekstrakPaletDariGambar(item.dataUrl, 4);
          if (pal[0]) profil.warnaUtama = pal[0];
          if (pal[1]) profil.warnaSekunder = pal[1];
          tampilkanToast('Logo dimuat & warna dominan diekstrak!', 'sukses');
          render();
        }
      });

      kontainer.querySelector('#bk-pilih')?.addEventListener('change', (e) => {
        profil = daftar.find((x) => x.id === e.target.value) || profil;
        render();
      });
      kontainer.querySelector('#bk-profil-baru').addEventListener('click', () => {
        profil = {
          ...profil,
          id: buatId('brd'),
          nama: `Merek Baru ${daftar.length + 1}`,
          logoDataUrl: '',
          aktifBawaan: false
        };
        render();
      });
      kontainer.querySelector('#bk-nama').addEventListener('input', (e) => { profil.nama = e.target.value; });
      kontainer.querySelector('#bk-wm').addEventListener('input', (e) => { profil.teksWatermark = e.target.value; });
      kontainer.querySelector('#bk-c1').addEventListener('input', (e) => { profil.warnaUtama = e.target.value; render(); });
      kontainer.querySelector('#bk-c2').addEventListener('input', (e) => { profil.warnaSekunder = e.target.value; render(); });
      kontainer.querySelector('#bk-c3').addEventListener('input', (e) => { profil.warnaSorot = e.target.value; render(); });
      kontainer.querySelector('#bk-c4').addEventListener('input', (e) => { profil.warnaLatar = e.target.value; render(); });
      kontainer.querySelector('#bk-auto-wm').addEventListener('change', (e) => { profil.tampilkanWatermark = e.target.checked; });

      kontainer.querySelector('#bk-simpan').addEventListener('click', async () => {
        await simpanSatu('brand', profil);
        daftar = await muatBrand();
        tampilkanToast('Brand Kit disimpan lokal!', 'sukses');
        render();
      });

      kontainer.querySelector('#bk-terapkan').addEventListener('click', async () => {
        const pid = kontainer.querySelector('#bk-proyek').value || proyekList[0]?.id;
        const pr = proyekList.find((x) => x.id === pid);
        if (!pr) {
          tampilkanToast('Pilih atau buat proyek terlebih dahulu.', 'peringatan');
          return;
        }
        pr.brandId = profil.id;
        pr.brand = structuredClone(profil);
        pr.gaya = {
          ...pr.gaya,
          palet: {
            ...pr.gaya.palet,
            utama: profil.warnaUtama,
            sekunder: profil.warnaSekunder,
            sorot: profil.warnaSorot,
            latar: profil.warnaLatar
          }
        };
        await simpanProyek(pr);
        tampilkanToast(`Brand Kit "${profil.nama}" diterapkan ke "${pr.judul}"!`, 'sukses');
      });
    };
    render();
    return;
  }

  // =========================================================================
  // 3. PEMECAH VIDEO PANJANG (Transkrip/.txt/.srt + Video Opsional -> Klip)
  // =========================================================================
  if (toolId === 'pemecah-video-panjang') {
    let daftarKlip = [];
    kontainer.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:1rem;">
        <div class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
          <h3>Pemecah Transkrip & Video Panjang Jadi Klip Pendek</h3>
          <p class="teks-sekunder" style="font-size:0.84rem;">ℹ️ Rekomendasi potongan dibuat dari analisis teks lokal sebagai perkiraan awal; tinjau ulang sebelum mempublikasikan.</p>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <label class="btn btn-kecil" style="cursor:pointer;">📄 Muat .TXT / .SRT<input id="pv-file-teks" type="file" accept=".txt,.srt" hidden /></label>
            <label class="btn btn-kecil" style="cursor:pointer;">🎞️ Muat Video Lokal (Opsional)<input id="pv-file-video" type="file" accept="video/*" hidden /></label>
          </div>
          <video id="pv-video" controls style="display:none; max-width:420px; border:2px solid var(--warna-garis); border-radius:10px;"></video>
          <div class="bidang">
            <label class="label-bidang" for="pv-transkrip">Tempel Transkrip Podcast / Rekaman Panjang</label>
            <textarea id="pv-transkrip" class="textarea" rows="5" placeholder="Tempel isi wawancara atau materi panjang di sini...">Banyak kreator pemula kelelahan karena mencoba membuat video sempurna di percobaan pertama. Padahal kuncinya ada di tiga detik pembuka yang langsung menyentuh masalah penonton. Selain itu, gunakan struktur tiga babak: masalah, satu solusi nyata, dan contoh langsung.</textarea>
          </div>
          <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-utama btn-kecil" id="pv-cari">✨ Cari 3–5 Momen Klip Pendek</button>
            <button type="button" class="btn btn-kecil" id="pv-csv">⬇ Ekspor Penanda Waktu .CSV</button>
          </div>
        </div>
        <div id="pv-hasil" style="display:flex; flex-direction:column; gap:0.65rem;"></div>
      </div>
    `;

    kontainer.querySelector('#pv-file-teks').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      kontainer.querySelector('#pv-transkrip').value = await f.text();
    });

    kontainer.querySelector('#pv-file-video').addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const vid = kontainer.querySelector('#pv-video');
      vid.src = URL.createObjectURL(f);
      vid.style.display = 'block';
    });

    const renderHasil = () => {
      const w = kontainer.querySelector('#pv-hasil');
      if (!daftarKlip.length) {
        w.innerHTML = '';
        return;
      }
      w.innerHTML = daftarKlip
        .map(
          (k, i) => `
        <div class="kartu" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.6rem;">
          <div style="max-width:58ch;">
            <strong>${bersihkanTeksHtml(k.judul)}</strong> <span class="tag-kategori">${k.estimasiMulai} – ${k.estimasiSelesai}</span>
            <p style="font-size:0.84rem; margin:0.25rem 0;">Hook: "${bersihkanTeksHtml(k.hook)}"</p>
            <p class="teks-sekunder" style="font-size:0.8rem;">${bersihkanTeksHtml(k.kutipan)}</p>
          </div>
          <button type="button" class="btn btn-utama btn-kecil" data-pv-buat="${i}">+ Buat Proyek Klip Ini</button>
        </div>
      `
        )
        .join('');

      w.querySelectorAll('[data-pv-buat]').forEach((b) => {
        b.addEventListener('click', async () => {
          const k = daftarKlip[Number(b.dataset.pvBuat)];
          const p = await buatProyek({ judul: k.judul, ide: { topik: k.kutipan, hookTerpilih: k.hook } });
          p.scenes[0] = buatSceneBawaan(1, k.hook);
          p.scenes[1] = buatSceneBawaan(2, k.kutipan);
          await simpanProyek(p);
          tampilkanToast(`Proyek "${p.judul}" dibuat!`, 'sukses');
        });
      });
    };

    kontainer.querySelector('#pv-cari').addEventListener('click', async () => {
      const transkrip = kontainer.querySelector('#pv-transkrip').value.trim();
      const res = await panggilAI({
        sistem: 'Ekstrak 3-5 momen klip pendek terbaik dalam JSON {"klip":[{"judul","hook","kutipan","estimasiMulai","estimasiSelesai"}]}.',
        pengguna: transkrip,
        format: 'pecah-video',
        konteks: { transkrip, topik: 'video pendek' }
      });
      daftarKlip = res.data?.klip || [];
      renderHasil();
      tampilkanToast(`${daftarKlip.length} kandidat klip ditemukan!`, 'sukses');
    });

    kontainer.querySelector('#pv-csv').addEventListener('click', () => {
      if (!daftarKlip.length) return;
      const csv = ['Judul,Mulai,Selesai,Hook,Kutipan', ...daftarKlip.map((k) => `"${k.judul}","${k.estimasiMulai}","${k.estimasiSelesai}","${k.hook}","${k.kutipan.replace(/"/g, '""')}"`)].join('\n');
      unduhBlobTool(new Blob([csv], { type: 'text/csv' }), 'potongan-video.csv');
    });
    return;
  }

  // =========================================================================
  // 4. IMPOR / EKSPOR PROYEK & CADANGAN RUANG KERJA
  // =========================================================================
  const muatCadangan = async () => (await ambilSemua('cadangan')).sort((a, b) => new Date(b.dibuat) - new Date(a.dibuat));
  const renderBackup = async () => {
    const cadanganList = await muatCadangan();
    proyekList = await daftarProyek();

    kontainer.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:1rem;">
        <div class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
          <h3>Ekspor & Impor Ruang Kerja (.zip Aman)</h3>
          <p class="teks-sekunder" style="font-size:0.84rem;">🔒 Untuk keamanan, file cadangan <strong>tidak pernah menyertakan API key</strong> atau kunci privat apa pun.</p>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-utama btn-kecil" id="ie-ekspor-semua">📦 Unduh Cadangan Lengkap (.zip)</button>
            <button type="button" class="btn btn-sekunder btn-kecil" id="ie-auto-cadang">💾 Buat Snapshot Cadangan Sekarang</button>
            <select id="ie-mode-impor" class="select" style="width:auto;">
              <option value="salinan">Saat Impor: Tambah sebagai Salinan Aman</option>
              <option value="timpa">Saat Impor: Timpa jika ID Sama</option>
            </select>
            <label class="btn btn-kecil btn-sorot" style="cursor:pointer;">📥 Impor Berkas .zip / .json<input id="ie-impor-file" type="file" accept=".zip,.json" hidden /></label>
          </div>
        </div>

        <div class="kartu" style="display:flex; flex-direction:column; gap:0.6rem;">
          <h4>5 Auto-Cadangan Terakhir di Browser</h4>
          ${
            cadanganList.length
              ? cadanganList
                  .map(
                    (c) => `
                  <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--warna-garis); padding:0.4rem 0; flex-wrap:wrap; gap:0.4rem;">
                    <span><strong>${bersihkanTeksHtml(c.label)}</strong> · ${new Date(c.dibuat).toLocaleString('id-ID')} (${bersihkanTeksHtml(c.ringkasan)})</span>
                    <button type="button" class="btn btn-kecil" data-ie-pulih="${c.id}">Pulihkan Snapshot</button>
                  </div>
                `
                  )
                  .join('')
              : `<p class="teks-sekunder" style="font-size:0.82rem;">Belum ada snapshot cadangan tersimpan.</p>`
          }
        </div>

        <div class="kartu" style="border-color:var(--warna-aksen);">
          <h4 style="color:var(--warna-aksen);">Zona Hati-Hati: Kosongkan Seluruh Data Lokal</h4>
          <p class="teks-sekunder" style="font-size:0.82rem; margin:0.35rem 0 0.6rem;">Ketik kata <strong>HAPUS</strong> di kotak di bawah lalu klik tombol untuk menghapus seluruh proyek, aset, dan pengaturan.</p>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <input id="ie-konfirmasi-hapus" class="input" style="max-width:180px;" placeholder="Ketik HAPUS" />
            <button type="button" class="btn btn-bahaya btn-kecil" id="ie-hapus-semua">Hapus Semua Data</button>
          </div>
        </div>
      </div>
    `;

    kontainer.querySelector('#ie-ekspor-semua').addEventListener('click', async () => {
      const [aset, brand, seri, kalender, performa, tautanBio, kutipan] = await Promise.all([
        ambilSemua('aset'),
        ambilSemua('brand'),
        ambilSemua('seri'),
        ambilSemua('kalender'),
        ambilSemua('performa'),
        ambilSemua('tautanBio'),
        ambilSemua('kutipan')
      ]);
      const manifes = { aplikasi: 'Kanvas Cerita', versi: 1, diekspor: new Date().toISOString(), jumlahProyek: proyekList.length };
      const paket = {
        manifes,
        proyek: proyekList.map(sanitasiUntukEkspor),
        aset,
        brand,
        seri,
        kalender,
        performa,
        tautanBio,
        kutipan
      };
      const zipUint8 = buatZipUint8([
        { nama: 'manifest.json', data: JSON.stringify(manifes, null, 2) },
        { nama: 'workspace.json', data: JSON.stringify(paket, null, 2) }
      ]);
      unduhBlobTool(new Blob([zipUint8], { type: 'application/zip' }), `kanvas-cerita-cadangan-${new Date().toISOString().slice(0, 10)}.zip`);
      tulisPengaturan('terakhir-cadang', new Date().toISOString());
      tampilkanToast('Cadangan ruang kerja (.zip) diunduh!', 'sukses');
    });

    kontainer.querySelector('#ie-auto-cadang').addEventListener('click', async () => {
      await simpanCadanganOtomatis('Manual');
      tampilkanToast('Snapshot cadangan disimpan!', 'sukses');
      renderBackup();
    });

    kontainer.querySelector('#ie-impor-file').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const mode = kontainer.querySelector('#ie-mode-impor').value;
      try {
        let obj = null;
        if (f.name.endsWith('.zip')) {
          const peta = bacaZipUint8(await f.arrayBuffer());
          const ws = peta.get('workspace.json') || peta.get('proyek.json');
          if (!ws) throw new Error('Berkas ZIP tidak berisi workspace.json atau proyek.json.');
          obj = JSON.parse(new TextDecoder().decode(ws));
        } else {
          obj = JSON.parse(await f.text());
        }

        const daftarProyekImpor = Array.isArray(obj.proyek) ? obj.proyek : obj.judul ? [obj] : [];
        let jml = 0;
        for (const raw of daftarProyekImpor) {
          const migrasi = migrasiProyek(raw);
          if (!migrasi) continue;
          if (mode === 'salinan') {
            migrasi.id = buatId('pry');
            migrasi.judul = `${migrasi.judul} (Impor)`;
          }
          await simpanProyek(migrasi);
          jml++;
        }
        for (const s of ['aset', 'brand', 'seri', 'kalender', 'performa', 'tautanBio', 'kutipan']) {
          if (Array.isArray(obj[s])) {
            for (const it of obj[s]) {
              if (it?.id) await simpanSatu(s, it);
            }
          }
        }
        tampilkanToast(`${jml} proyek & aset berhasil diimpor!`, 'sukses');
        renderBackup();
      } catch (err) {
        tampilkanToast(err.message, 'galat');
      }
    });

    kontainer.querySelectorAll('[data-ie-pulih]').forEach((b) => {
      b.addEventListener('click', async () => {
        const cad = cadanganList.find((x) => x.id === b.dataset.iePulih);
        if (!cad?.data) return;
        for (const p of cad.data.proyek || []) {
          await simpanProyek(p);
        }
        tampilkanToast('Snapshot dipulihkan!', 'sukses');
        renderBackup();
      });
    });

    kontainer.querySelector('#ie-hapus-semua').addEventListener('click', async () => {
      const ketik = kontainer.querySelector('#ie-konfirmasi-hapus').value.trim();
      if (ketik !== 'HAPUS') {
        tampilkanToast('Ketik kata HAPUS dengan huruf besar terlebih dahulu.', 'peringatan');
        return;
      }
      const ya = await bukaDialogKonfirmasi({
        judul: 'Hapus Seluruh Data Lokal?',
        pesan: 'Tindakan ini mengosongkan seluruh proyek, aset, dan pengaturan lokal secara permanen.',
        labelYa: 'Ya, Hapus Semua',
        bahaya: true
      });
      if (!ya) return;
      await hapusSemuaDataAplikasi();
      tampilkanToast('Seluruh data lokal dihapus.', 'info');
      renderBackup();
    });
  };
  await renderBackup();
}
