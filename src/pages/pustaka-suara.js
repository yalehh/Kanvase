// Halaman Pustaka Suara Permanen (#/pustaka-suara)
// Mengelola 4 sumber suara (AI Online, Model Lokal WASM, Perangkat, Rekaman Sendiri),
// penyimpanan permanen IndexedDB + Cache Storage, izin persistensi, kuota, dan ekspor/impor.

import {
  SUMBER_SUARA,
  JENIS_SUARA,
  WARNA_SUARA_REKAMAN,
  CONTOH_GAYA_AI_ONLINE
} from '../data/katalog-pustaka-suara.js';
import {
  ambilDaftarPustakaSuara,
  pasangSuara,
  hapusSuara,
  jadikanSuaraBawaan,
  perbaruiProfilSuara,
  simpanProfilRekamanSendiri,
  cekStatusAiOnline,
  ambilStatistikCacheAiOnline,
  bersihkanCacheAiOnline,
  eksporPustakaSuara,
  imporPustakaSuara,
  formatUkuranSuara,
  blobKeBase64
} from '../lib/suara/pustaka-permanen.js';
import {
  ucapkanTeks,
  hentikanUcapan,
  mulaiRekamanMikrofon,
  daftarPerangkatMikrofon
} from '../lib/suara/tts.js';
import {
  pastikanAudioContext,
  SAMPLE_RATE_UTAMA
} from '../lib/audio-mesin.js';
import {
  infoKuotaPenyimpanan,
  mintaPenyimpananPersisten,
  bersihkanTeksHtml
} from '../lib/storage.js';
import { tampilkanToast } from '../components/toast.js';

function formatLabelJenis(jenis) {
  const peta = {
    wanita: 'Wanita',
    pria: 'Pria',
    anak: 'Anak-anak',
    lansia: 'Lansia'
  };
  return peta[jenis] || jenis || 'Umum';
}

export async function renderPustakaSuara(kontainer) {
  const state = {
    filterSumber: 'semua',
    filterJenis: 'semua',
    filterStatus: 'semua',
    cari: '',
    teksContoh: 'Halo teman! Yuk kita buat cerita seru hari ini dengan suara yang santai dan jernih.',
    progressPasang: {},
    rekamAktif: null,
    sampelRekamBlob: null,
    sampelRekamNama: '',
    sampelRekamDurasi: 0
  };

  let dibongkar = false;

  // Minta penyimpanan persisten secara halus saat membuka Pustaka Suara
  mintaPenyimpananPersisten().catch(() => {});

  kontainer.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:1.25rem;">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:0.85rem;">
        <div>
          <a href="#/semua-tool" class="topbar-link" style="display:inline-block; margin-bottom:0.4rem;">← Kembali ke Semua Tool</a>
          <h1>Pustaka Suara Permanen</h1>
          <p class="teks-sekunder" style="margin-top:0.35rem; max-width:72ch;">
            Pasang suara baru dari 4 sumber (AI Online, Model Lokal offline, Suara Perangkat, atau Rekaman Sendiri). Tersimpan permanen di browser untuk dipakai tokoh mana pun.
          </p>
        </div>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <a href="#/tool/ruang-rekam-suara" class="btn">Ruang Rekam</a>
          <a href="#/tool/pencampur-musik" class="btn">Pencampur Musik</a>
          <a href="#/tool/penerjemah-dubbing" class="btn">Penerjemah & Dubbing</a>
        </div>
      </div>

      <!-- Panel Penyimpanan Permanen, Kuota & Cadangan -->
      <section class="kartu" aria-labelledby="judul-kuota-suara" style="display:flex; flex-direction:column; gap:0.85rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem;">
          <div>
            <h2 id="judul-kuota-suara" style="font-size:1.05rem;">Penyimpanan Permanen & Cadangan Pustaka</h2>
            <p id="teks-status-persisten" class="teks-sekunder" style="font-size:0.88rem; margin-top:0.2rem;">Memeriksa kuota penyimpanan browser...</p>
          </div>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <button type="button" class="btn" id="btn-minta-persisten">Aktifkan Penyimpanan Permanen</button>
            <button type="button" class="btn btn-sekunder" id="btn-ekspor-pustaka">Ekspor Pustaka Suara</button>
            <label class="btn" style="cursor:pointer;">
              Impor Pustaka Suara
              <input id="input-impor-pustaka" type="file" accept=".json,application/json" style="display:none;" />
            </label>
          </div>
        </div>
        <div style="background:var(--warna-latar); border:2px solid var(--warna-garis); border-radius:8px; padding:0.65rem 0.85rem;">
          <div style="display:flex; justify-content:space-between; font-size:0.85rem; margin-bottom:0.35rem;">
            <span id="label-kuota-dipakai">Terpakai: -</span>
            <span id="label-kuota-sisa" class="tabular">Sisa kuota: -</span>
          </div>
          <div style="height:10px; background:var(--warna-permukaan); border:1.5px solid var(--warna-garis); border-radius:4px; overflow:hidden;">
            <div id="bar-kuota-suara" style="height:100%; width:0%; background:var(--warna-aksen-2); transition:width 0.25s ease;"></div>
          </div>
        </div>
        <div id="banner-kuota-penuh" style="display:none; padding:0.65rem 0.85rem; border:2px solid var(--warna-garis); border-radius:8px; background:#FEF3C7; color:#78350F; font-weight:600; font-size:0.88rem;"></div>
      </section>

      <!-- Info Kejujuran & Status Sumber -->
      <section class="grid-2" style="gap:0.9rem;">
        <div class="kartu" style="display:flex; flex-direction:column; gap:0.55rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
            <strong>AI Online (Gemini TTS)</strong>
            <span id="badge-status-ai" class="tag-kategori">Memeriksa koneksi...</span>
          </div>
          <p class="teks-sekunder" style="font-size:0.86rem;">
            <strong>Butuh internet:</strong> Mode AI Online membutuhkan koneksi internet saat membuat suara baru. Audio yang sudah dibuat otomatis masuk cache IndexedDB agar bisa diputar ulang tanpa kuota API tambahan.
          </p>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-top:auto;">
            <span id="info-cache-ai" class="teks-sekunder" style="font-size:0.84rem;">Cache AI: 0 klip</span>
            <button type="button" class="btn" id="btn-bersih-cache-ai" style="min-height:32px; padding:0.3rem 0.65rem; font-size:0.8rem;">Hapus Cache AI</button>
          </div>
        </div>

        <div class="kartu" style="display:flex; flex-direction:column; gap:0.55rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
            <strong>Model Lokal (WebAssembly Offline) & Perangkat</strong>
            <button type="button" class="btn" id="btn-segarkan-perangkat" style="min-height:32px; padding:0.3rem 0.65rem; font-size:0.8rem;">Segarkan Suara Perangkat</button>
          </div>
          <p class="teks-sekunder" style="font-size:0.86rem;">
            Model Lokal Bahasa Indonesia (<strong>Sari, Bayu, Raka, Mbah Joyo</strong>) tersimpan permanen di <strong>Cache Storage</strong> setelah diunduh dan berjalan 100% offline.
          </p>
          <p style="font-size:0.84rem; background:var(--warna-latar); border:1.5px solid var(--warna-garis); border-radius:6px; padding:0.45rem 0.6rem;">
            Catatan jujur bahasa daerah: model saraf lokal penuh untuk <strong>Bahasa Jawa (jv-ID)</strong> & <strong>Bahasa Sunda (su-ID)</strong> belum tersedia di browser. Aplikasi menampilkannya secara jujur beserta alternatif Perangkat / AI Online.
          </p>
        </div>
      </section>

      <!-- Studio Rekaman Sendiri: Buat Profil Suara Permanen -->
      <section class="kartu" aria-labelledby="judul-rekam-profil" style="display:flex; flex-direction:column; gap:0.85rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
          <div>
            <h2 id="judul-rekam-profil" style="font-size:1.05rem;">Buat Profil Suara "Rekaman Sendiri"</h2>
            <p class="teks-sekunder" style="font-size:0.86rem;">Rekam contoh suara Anda (48 kHz mono) atau unggah berkas audio, atur pitch & warna suara, lalu simpan permanen untuk dipakai di kalimat apa pun.</p>
          </div>
        </div>

        <div class="grid-3" style="gap:0.75rem;">
          <div class="bidang">
            <label class="label-bidang" for="rekam-nama-profil">Nama Profil Suara</label>
            <input id="rekam-nama-profil" class="input" type="text" placeholder="Contoh: Suara Pribadi Andi" />
          </div>
          <div class="bidang">
            <label class="label-bidang" for="rekam-jenis-profil">Jenis Suara</label>
            <select id="rekam-jenis-profil" class="select">
              ${JENIS_SUARA.map((j) => `<option value="${j}">${formatLabelJenis(j)}</option>`).join('')}
            </select>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="rekam-bahasa-profil">Bahasa</label>
            <select id="rekam-bahasa-profil" class="select">
              <option value="id-ID">Indonesia (id-ID)</option>
              <option value="jv-ID">Jawa (jv-ID)</option>
              <option value="su-ID">Sunda (su-ID)</option>
              <option value="en-US">Inggris (en-US)</option>
            </select>
          </div>
        </div>

        <div class="grid-3" style="gap:0.75rem; align-items:end;">
          <div class="bidang">
            <label class="label-bidang" for="rekam-pitch-profil">Pitch (<span id="label-rekam-pitch">1.00x</span>)</label>
            <input id="rekam-pitch-profil" type="range" min="0.7" max="1.45" step="0.05" value="1" />
          </div>
          <div class="bidang">
            <label class="label-bidang" for="rekam-warna-profil">Warna Suara</label>
            <select id="rekam-warna-profil" class="select">
              ${WARNA_SUARA_REKAMAN.map((w) => `<option value="${w.id}">${w.nama} — ${w.deskripsi}</option>`).join('')}
            </select>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="rekam-pilih-mik">Perangkat Mikrofon</label>
            <select id="rekam-pilih-mik" class="select"><option value="">Mikrofon Bawaan</option></select>
          </div>
        </div>

        <div style="display:flex; gap:0.65rem; flex-wrap:wrap; align-items:center;">
          <button type="button" class="btn btn-utama" id="btn-rekam-sampel">Mulai Rekam Contoh</button>
          <label class="btn" style="cursor:pointer;">
            Unggah Berkas Audio
            <input id="input-unggah-sampel" type="file" accept="audio/*" style="display:none;" />
          </label>
          <button type="button" class="btn" id="btn-uji-rekaman-sendiri" disabled>Uji Ucap Kalimat</button>
          <button type="button" class="btn btn-sekunder" id="btn-simpan-profil-rekaman" disabled>Simpan Profil Suara Permanen</button>
          <span id="status-rekam-sampel" class="teks-sekunder" style="font-size:0.86rem;">Belum ada contoh suara direkam atau diunggah.</span>
        </div>

        <div style="height:8px; background:var(--warna-latar); border:1.5px solid var(--warna-garis); border-radius:4px; overflow:hidden;">
          <div id="meter-rekam-profil" style="height:100%; width:0%; background:var(--warna-aksen); transition:width 0.08s linear;"></div>
        </div>
      </section>

      <!-- Filter & Kalimat Uji -->
      <section class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
        <div class="grid-4" style="gap:0.75rem;">
          <div class="bidang">
            <label class="label-bidang" for="filter-sumber-suara">Sumber Suara</label>
            <select id="filter-sumber-suara" class="select">
              <option value="semua">Semua Sumber</option>
              ${SUMBER_SUARA.map((s) => `<option value="${s}">${s}</option>`).join('')}
            </select>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="filter-jenis-suara">Jenis Suara</label>
            <select id="filter-jenis-suara" class="select">
              <option value="semua">Semua Jenis</option>
              ${JENIS_SUARA.map((j) => `<option value="${j}">${formatLabelJenis(j)}</option>`).join('')}
            </select>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="filter-status-suara">Status</label>
            <select id="filter-status-suara" class="select">
              <option value="semua">Semua Status</option>
              <option value="terpasang">Terpasang</option>
              <option value="belum">Belum dipasang</option>
            </select>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="cari-suara-input">Cari Suara</label>
            <input id="cari-suara-input" class="input" type="search" placeholder="Nama, bahasa, atau catatan..." />
          </div>
        </div>

        <div class="bidang">
          <label class="label-bidang" for="teks-contoh-suara">Kalimat Uji "Dengar Contoh" (mendukung gaya bicara santai & tanda baca)</label>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <input id="teks-contoh-suara" class="input" type="text" style="flex:1; min-width:240px;" value="${bersihkanTeksHtml(state.teksContoh)}" />
            <button type="button" class="btn" id="btn-henti-contoh">Hentikan Suara</button>
          </div>
        </div>
      </section>

      <!-- Daftar Lengkap Semua Suara -->
      <div id="ringkasan-daftar-suara" class="teks-sekunder" style="font-size:0.9rem;"></div>
      <div id="wadah-daftar-suara" style="display:flex; flex-direction:column; gap:0.85rem;"></div>
    </div>
  `;

  const elStatusPersisten = kontainer.querySelector('#teks-status-persisten');
  const elKuotaDipakai = kontainer.querySelector('#label-kuota-dipakai');
  const elKuotaSisa = kontainer.querySelector('#label-kuota-sisa');
  const elBarKuota = kontainer.querySelector('#bar-kuota-suara');
  const elBannerPenuh = kontainer.querySelector('#banner-kuota-penuh');
  const elBadgeAi = kontainer.querySelector('#badge-status-ai');
  const elInfoCacheAi = kontainer.querySelector('#info-cache-ai');
  const elDaftar = kontainer.querySelector('#wadah-daftar-suara');
  const elRingkasan = kontainer.querySelector('#ringkasan-daftar-suara');

  const inputCari = kontainer.querySelector('#cari-suara-input');
  const selSumber = kontainer.querySelector('#filter-sumber-suara');
  const selJenis = kontainer.querySelector('#filter-jenis-suara');
  const selStatus = kontainer.querySelector('#filter-status-suara');
  const inputContoh = kontainer.querySelector('#teks-contoh-suara');

  const perbaruiPanelInfo = async () => {
    if (dibongkar) return;
    const [kuota, aiStatus, statCache] = await Promise.all([
      infoKuotaPenyimpanan(),
      cekStatusAiOnline(true),
      ambilStatistikCacheAiOnline()
    ]);

    if (dibongkar) return;
    elStatusPersisten.textContent = kuota.persisten
      ? 'Penyimpanan Persisten Aktif — suara tidak otomatis terhapus saat browser ditutup.'
      : 'Penyimpanan Persisten belum dikunci oleh browser — klik "Aktifkan Penyimpanan Permanen" agar data suara lebih aman.';

    if (kuota.tersedia) {
      elKuotaDipakai.textContent = `Terpakai: ${formatUkuranSuara(kuota.dipakai)} dari ${formatUkuranSuara(kuota.kuota)} (${kuota.persen}%)`;
      elKuotaSisa.textContent = `Sisa kuota: ${formatUkuranSuara(kuota.sisaByte)}`;
      elBarKuota.style.width = `${Math.min(100, Math.max(2, kuota.persen))}%`;
      elBarKuota.style.background = kuota.hampirPenuh ? '#DC2626' : 'var(--warna-aksen-2)';
      if (kuota.hampirPenuh) {
        elBannerPenuh.style.display = 'block';
        elBannerPenuh.textContent =
          `Peringatan: Penyimpanan browser hampir penuh (${kuota.persen}% terpakai, sisa ${formatUkuranSuara(kuota.sisaByte)}). Hapus model lokal atau cache AI yang tidak terpakai, atau ekspor cadangan pustaka suara.`;
      } else {
        elBannerPenuh.style.display = 'none';
      }
    } else {
      elKuotaDipakai.textContent = 'Estimasi kuota tidak dilaporkan browser ini.';
      elKuotaSisa.textContent = 'Data tetap disimpan ke IndexedDB & Cache Storage.';
    }

    if (!aiStatus.online) {
      elBadgeAi.textContent = 'Offline (butuh internet)';
    } else if (aiStatus.serverTersedia) {
      elBadgeAi.textContent = 'Online & Server Siap';
    } else {
      elBadgeAi.textContent = 'Online (AI Server belum aktif — pakai cache/cadangan)';
    }

    elInfoCacheAi.textContent = `Cache AI Online: ${statCache.jumlahKlip} klip (${statCache.ukuranLabel})`;
  };

  const renderDaftarSuara = async () => {
    if (dibongkar) return;
    const daftar = await ambilDaftarPustakaSuara({
      filterSumber: state.filterSumber,
      filterJenis: state.filterJenis,
      filterStatus: state.filterStatus,
      cari: state.cari
    });

    if (dibongkar) return;
    const jmlTerpasang = daftar.filter((d) => d.terpasang).length;
    elRingkasan.textContent = `Menampilkan ${daftar.length} suara (${jmlTerpasang} terpasang permanen).`;

    if (!daftar.length) {
      elDaftar.innerHTML = `
        <div class="keadaan-kosong">
          <h3>Tidak ada suara yang cocok</h3>
          <p class="teks-sekunder">Ubah filter sumber, jenis suara, atau kata kunci pencarian.</p>
        </div>
      `;
      return;
    }

    elDaftar.innerHTML = '';
    for (const suara of daftar) {
      const kartu = document.createElement('article');
      kartu.className = 'kartu';
      kartu.style.display = 'flex';
      kartu.style.flexDirection = 'column';
      kartu.style.gap = '0.7rem';

      const prog = state.progressPasang[suara.id];
      const statusTeks =
        suara.tersediaPenuh === false
          ? 'Belum tersedia penuh'
          : suara.terpasang
            ? 'Terpasang'
            : 'Belum dipasang';

      kartu.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:0.65rem;">
          <div style="display:flex; flex-direction:column; gap:0.35rem;">
            <div style="display:flex; align-items:center; gap:0.45rem; flex-wrap:wrap;">
              <strong style="font-size:1rem;">${bersihkanTeksHtml(suara.nama)}</strong>
              ${suara.bawaan ? '<span class="tag-kategori" style="background:var(--warna-sorot); color:var(--warna-sorot-teks); font-weight:700;">Bawaan</span>' : ''}
              <span class="tag-kategori">${bersihkanTeksHtml(suara.sumber)}</span>
              <span class="tag-kategori" style="${suara.terpasang ? 'background:#DCFCE7; color:#14532D; font-weight:700;' : ''}">${statusTeks}</span>
            </div>
            <div class="teks-sekunder" style="font-size:0.85rem; display:flex; gap:0.85rem; flex-wrap:wrap;">
              <span>Jenis: <strong>${formatLabelJenis(suara.jenis)}</strong></span>
              <span>Bahasa: <strong>${bersihkanTeksHtml(suara.bahasa)}</strong></span>
              <span>Ukuran: <strong>${bersihkanTeksHtml(suara.ukuranLabel || formatUkuranSuara(suara.ukuranByte))}</strong></span>
              ${suara.butuhInternet ? '<span>Koneksi: <strong>Butuh internet saat buat baru</strong></span>' : '<span>Koneksi: <strong>Bisa offline</strong></span>'}
            </div>
            ${suara.catatan ? `<p class="teks-sekunder" style="font-size:0.84rem; margin:0;">${bersihkanTeksHtml(suara.catatan)}</p>` : ''}
          </div>

          <div style="display:flex; gap:0.45rem; flex-wrap:wrap; align-items:center;">
            <button type="button" class="btn btn-dengar" data-id="${bersihkanTeksHtml(suara.id)}">Dengar Contoh</button>
            ${
              suara.tersediaPenuh === false
                ? `<button type="button" class="btn" disabled>Belum Tersedia</button>`
                : suara.terpasang
                  ? `<button type="button" class="btn btn-hapus" data-id="${bersihkanTeksHtml(suara.id)}">Hapus</button>`
                  : `<button type="button" class="btn btn-utama btn-pasang" data-id="${bersihkanTeksHtml(suara.id)}">Pasang</button>`
            }
            ${
              suara.tersediaPenuh !== false
                ? `<button type="button" class="btn ${suara.bawaan ? 'btn-sorot' : ''} btn-bawaan" data-id="${bersihkanTeksHtml(suara.id)}" ${suara.bawaan ? 'disabled' : ''}>
                    ${suara.bawaan ? 'Sudah Bawaan' : 'Jadikan Bawaan'}
                   </button>`
                : ''
            }
          </div>
        </div>

        ${
          prog
            ? `<div style="background:var(--warna-latar); border:1.5px solid var(--warna-garis); border-radius:6px; padding:0.45rem 0.65rem;">
                 <div style="font-size:0.82rem; margin-bottom:0.25rem;">${bersihkanTeksHtml(prog.pesan || 'Mengunduh & memasang...')} (${Math.round((prog.persen || 0) * 100)}%)</div>
                 <div style="height:8px; background:var(--warna-permukaan); border:1px solid var(--warna-garis); border-radius:4px; overflow:hidden;">
                   <div style="height:100%; width:${Math.round((prog.persen || 0) * 100)}%; background:var(--warna-aksen);"></div>
                 </div>
               </div>`
            : ''
        }

        ${
          suara.sumber === 'AI Online'
            ? `<div style="display:flex; gap:0.5rem; align-items:end; flex-wrap:wrap; padding-top:0.35rem; border-top:1px dashed var(--warna-garis);">
                 <div class="bidang" style="flex:1; min-width:220px;">
                   <label class="label-bidang" style="font-size:0.8rem;">Instruksi Gaya Bicara Default / Adegan (santai, bisik, ceria, dll.)</label>
                   <input class="input input-gaya-ai" data-id="${bersihkanTeksHtml(suara.id)}" type="text" list="daftar-contoh-gaya-ai" value="${bersihkanTeksHtml(suara.instruksiGaya || '')}" placeholder="Contoh: Santai, ramah, dan agak berbisik..." />
                 </div>
                 <button type="button" class="btn btn-simpan-gaya-ai" data-id="${bersihkanTeksHtml(suara.id)}">Simpan Gaya</button>
               </div>`
            : ''
        }

        ${
          suara.sumber === 'Rekaman Sendiri'
            ? `<div style="display:flex; gap:0.65rem; align-items:end; flex-wrap:wrap; padding-top:0.35rem; border-top:1px dashed var(--warna-garis);">
                 <div class="bidang" style="min-width:150px;">
                   <label class="label-bidang" style="font-size:0.8rem;">Pitch (<span class="lbl-pitch-edit">${Number(suara.pitch || 1).toFixed(2)}x</span>)</label>
                   <input class="input-pitch-edit" data-id="${bersihkanTeksHtml(suara.id)}" type="range" min="0.7" max="1.45" step="0.05" value="${Number(suara.pitch || 1)}" />
                 </div>
                 <div class="bidang" style="min-width:200px;">
                   <label class="label-bidang" style="font-size:0.8rem;">Warna Suara</label>
                   <select class="select sel-warna-edit" data-id="${bersihkanTeksHtml(suara.id)}">
                     ${WARNA_SUARA_REKAMAN.map((w) => `<option value="${w.id}" ${w.id === suara.warnaSuara ? 'selected' : ''}>${w.nama}</option>`).join('')}
                   </select>
                 </div>
                 <button type="button" class="btn btn-simpan-rekam-edit" data-id="${bersihkanTeksHtml(suara.id)}">Perbarui Profil</button>
               </div>`
            : ''
        }
      `;

      elDaftar.appendChild(kartu);
    }

    if (!kontainer.querySelector('#daftar-contoh-gaya-ai')) {
      const dl = document.createElement('datalist');
      dl.id = 'daftar-contoh-gaya-ai';
      dl.innerHTML = CONTOH_GAYA_AI_ONLINE.map((c) => `<option value="${bersihkanTeksHtml(c)}"></option>`).join('');
      kontainer.appendChild(dl);
    }
  };

  // Delegasi klik pada daftar suara
  elDaftar.addEventListener('click', async (ev) => {
    const btnPasang = ev.target.closest('.btn-pasang');
    if (btnPasang) {
      const id = btnPasang.dataset.id;
      try {
        await pasangSuara(id, (persen, pesan) => {
          state.progressPasang[id] = { persen, pesan };
          renderDaftarSuara();
        });
        delete state.progressPasang[id];
        tampilkanToast('Suara berhasil dipasang permanen.', 'sukses');
        await Promise.all([renderDaftarSuara(), perbaruiPanelInfo()]);
      } catch (err) {
        delete state.progressPasang[id];
        tampilkanToast(err?.message || 'Gagal memasang suara.', 'galat');
        renderDaftarSuara();
      }
      return;
    }

    const btnHapus = ev.target.closest('.btn-hapus');
    if (btnHapus) {
      const id = btnHapus.dataset.id;
      await hapusSuara(id);
      tampilkanToast('Suara dihapus dari daftar terpasang.', 'sukses');
      await Promise.all([renderDaftarSuara(), perbaruiPanelInfo()]);
      return;
    }

    const btnBawaan = ev.target.closest('.btn-bawaan');
    if (btnBawaan) {
      const id = btnBawaan.dataset.id;
      try {
        const res = await jadikanSuaraBawaan(id);
        tampilkanToast(`"${res.nama}" dijadikan suara bawaan aplikasi.`, 'sukses');
        await Promise.all([renderDaftarSuara(), perbaruiPanelInfo()]);
      } catch (err) {
        tampilkanToast(err?.message || 'Gagal mengatur suara bawaan.', 'galat');
      }
      return;
    }

    const btnDengar = ev.target.closest('.btn-dengar');
    if (btnDengar) {
      const id = btnDengar.dataset.id;
      const teks = (inputContoh.value || '').trim() || state.teksContoh;
      const ctx = pastikanAudioContext({ sampleRate: SAMPLE_RATE_UTAMA });
      try {
        const hasil = await ucapkanTeks(teks, {
          suaraId: id,
          ctx,
          pakaiPustaka: true
        });
        if (hasil.diganti && hasil.alasan) {
          tampilkanToast(hasil.alasan, 'info');
        } else if (hasil.dariCache && hasil.sumber === 'AI Online') {
          tampilkanToast('Memutar audio AI Online dari cache lokal.', 'sukses');
        }
      } catch (err) {
        tampilkanToast(err?.message || 'Gagal memutar contoh suara.', 'galat');
      }
      return;
    }

    const btnSimpanGaya = ev.target.closest('.btn-simpan-gaya-ai');
    if (btnSimpanGaya) {
      const id = btnSimpanGaya.dataset.id;
      const inp = elDaftar.querySelector(`.input-gaya-ai[data-id="${CSS.escape(id)}"]`);
      await perbaruiProfilSuara(id, { instruksiGaya: inp?.value || '' });
      tampilkanToast('Instruksi gaya bicara disimpan.', 'sukses');
      return;
    }

    const btnSimpanEdit = ev.target.closest('.btn-simpan-rekam-edit');
    if (btnSimpanEdit) {
      const id = btnSimpanEdit.dataset.id;
      const inpPitch = elDaftar.querySelector(`.input-pitch-edit[data-id="${CSS.escape(id)}"]`);
      const selWarna = elDaftar.querySelector(`.sel-warna-edit[data-id="${CSS.escape(id)}"]`);
      await perbaruiProfilSuara(id, {
        pitch: Number(inpPitch?.value || 1),
        warnaSuara: selWarna?.value || 'asli'
      });
      tampilkanToast('Pengaturan pitch & warna suara diperbarui.', 'sukses');
      renderDaftarSuara();
    }
  });

  elDaftar.addEventListener('input', (ev) => {
    const inp = ev.target.closest('.input-pitch-edit');
    if (inp) {
      const lbl = inp.parentElement?.querySelector('.lbl-pitch-edit');
      if (lbl) lbl.textContent = `${Number(inp.value).toFixed(2)}x`;
    }
  });

  // Filter & Kontrol Atas
  selSumber.addEventListener('change', () => {
    state.filterSumber = selSumber.value;
    renderDaftarSuara();
  });
  selJenis.addEventListener('change', () => {
    state.filterJenis = selJenis.value;
    renderDaftarSuara();
  });
  selStatus.addEventListener('change', () => {
    state.filterStatus = selStatus.value;
    renderDaftarSuara();
  });
  inputCari.addEventListener('input', () => {
    state.cari = inputCari.value;
    renderDaftarSuara();
  });
  inputContoh.addEventListener('input', () => {
    state.teksContoh = inputContoh.value;
  });

  kontainer.querySelector('#btn-henti-contoh').addEventListener('click', () => {
    hentikanUcapan();
  });

  kontainer.querySelector('#btn-minta-persisten').addEventListener('click', async () => {
    const res = await mintaPenyimpananPersisten();
    await perbaruiPanelInfo();
    if (res.diizinkan) {
      tampilkanToast('Penyimpanan permanen aktif! Browser tidak akan menghapus suara secara otomatis.', 'sukses');
    } else if (res.didukung) {
      tampilkanToast('Browser belum memberikan kunci otomatis; coba pasang sebagai PWA/bookmark untuk menjaga izin.', 'info');
    } else {
      tampilkanToast('Browser ini belum mendukung Storage Persistence API.', 'info');
    }
  });

  kontainer.querySelector('#btn-ekspor-pustaka').addEventListener('click', async () => {
    try {
      const data = await eksporPustakaSuara();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kanvas-cerita-pustaka-suara-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      tampilkanToast(`Berhasil mengekspor ${data.jumlahProfil} profil suara.`, 'sukses');
    } catch (err) {
      tampilkanToast(err?.message || 'Gagal mengekspor pustaka suara.', 'galat');
    }
  });

  kontainer.querySelector('#input-impor-pustaka').addEventListener('change', async (ev) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      const teks = await file.text();
      const res = await imporPustakaSuara(teks, { mode: 'gabung' });
      tampilkanToast(`Berhasil mengimpor ${res.jumlahDiimpor} profil suara permanen.`, 'sukses');
      await Promise.all([renderDaftarSuara(), perbaruiPanelInfo()]);
    } catch (err) {
      tampilkanToast(err?.message || 'Berkas cadangan tidak valid.', 'galat');
    }
    ev.target.value = '';
  });

  kontainer.querySelector('#btn-bersih-cache-ai').addEventListener('click', async () => {
    const jml = await bersihkanCacheAiOnline();
    tampilkanToast(`${jml} klip cache AI Online dibersihkan.`, 'sukses');
    await perbaruiPanelInfo();
  });

  kontainer.querySelector('#btn-segarkan-perangkat').addEventListener('click', () => {
    renderDaftarSuara();
    tampilkanToast('Daftar suara perangkat disegarkan.', 'info');
  });

  // Studio Rekam Profil "Rekaman Sendiri"
  const selMik = kontainer.querySelector('#rekam-pilih-mik');
  const btnRekam = kontainer.querySelector('#btn-rekam-sampel');
  const inpUnggah = kontainer.querySelector('#input-unggah-sampel');
  const btnUjiRekam = kontainer.querySelector('#btn-uji-rekaman-sendiri');
  const btnSimpanRekam = kontainer.querySelector('#btn-simpan-profil-rekaman');
  const elStatusRekam = kontainer.querySelector('#status-rekam-sampel');
  const elMeterRekam = kontainer.querySelector('#meter-rekam-profil');
  const inpPitch = kontainer.querySelector('#rekam-pitch-profil');
  const lblPitch = kontainer.querySelector('#label-rekam-pitch');
  const selWarna = kontainer.querySelector('#rekam-warna-profil');
  const inpNamaProfil = kontainer.querySelector('#rekam-nama-profil');
  const selJenisProfil = kontainer.querySelector('#rekam-jenis-profil');
  const selBahasaProfil = kontainer.querySelector('#rekam-bahasa-profil');

  daftarPerangkatMikrofon().then((miks) => {
    if (dibongkar || !miks.length) return;
    selMik.innerHTML = `<option value="">Mikrofon Bawaan</option>` + miks.map((m) => `<option value="${bersihkanTeksHtml(m.deviceId)}">${bersihkanTeksHtml(m.label)}</option>`).join('');
  });

  inpPitch.addEventListener('input', () => {
    lblPitch.textContent = `${Number(inpPitch.value).toFixed(2)}x`;
  });

  btnRekam.addEventListener('click', async () => {
    if (state.rekamAktif) {
      const blob = await state.rekamAktif.hentikan();
      state.rekamAktif = null;
      state.sampelRekamBlob = blob;
      state.sampelRekamNama = 'rekaman-mikrofon.wav';
      elMeterRekam.style.width = '0%';
      btnRekam.textContent = 'Mulai Rekam Contoh';
      btnUjiRekam.disabled = false;
      btnSimpanRekam.disabled = false;
      elStatusRekam.textContent = `Contoh suara siap (${formatUkuranSuara(blob.size)}).`;
      return;
    }

    try {
      btnRekam.textContent = 'Selesai Rekam';
      elStatusRekam.textContent = 'Merekam 48 kHz mono... bacakan 1-2 kalimat alami.';
      state.rekamAktif = await mulaiRekamanMikrofon(
        (lvl) => {
          elMeterRekam.style.width = `${Math.min(100, Math.round(lvl * 140))}%`;
        },
        { deviceId: selMik.value || undefined }
      );
    } catch (err) {
      btnRekam.textContent = 'Mulai Rekam Contoh';
      tampilkanToast(err?.message || 'Gagal memulai perekaman.', 'galat');
    }
  });

  inpUnggah.addEventListener('change', (ev) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    state.sampelRekamBlob = file;
    state.sampelRekamNama = file.name;
    btnUjiRekam.disabled = false;
    btnSimpanRekam.disabled = false;
    elStatusRekam.textContent = `Berkas dipilih: ${file.name} (${formatUkuranSuara(file.size)})`;
    if (!inpNamaProfil.value.trim()) {
      inpNamaProfil.value = file.name.replace(/\.[^.]+$/, '');
    }
    ev.target.value = '';
  });

  btnUjiRekam.addEventListener('click', async () => {
    if (!state.sampelRekamBlob) return;
    const ctx = pastikanAudioContext({ sampleRate: SAMPLE_RATE_UTAMA });
    if (!ctx) return;
    try {
      const { sintesisDariRekamanSendiri } = await import('../lib/suara/pustaka-permanen.js');
      const b64 = await blobKeBase64(state.sampelRekamBlob);
      const buf = await sintesisDariRekamanSendiri(
        ctx,
        {
          id: 'uji-sementara',
          sampelBase64: b64,
          pitch: Number(inpPitch.value || 1),
          warnaSuara: selWarna.value || 'asli'
        },
        (inputContoh.value || '').trim() || 'Halo, ini hasil suara rekaman saya.'
      );
      if (buf) {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start();
      }
    } catch (err) {
      tampilkanToast(err?.message || 'Gagal menguji contoh rekaman.', 'galat');
    }
  });

  btnSimpanRekam.addEventListener('click', async () => {
    if (!state.sampelRekamBlob) return;
    const nama = inpNamaProfil.value.trim() || `Suara Saya (${new Date().toLocaleTimeString('id-ID')})`;
    try {
      await simpanProfilRekamanSendiri({
        nama,
        jenis: selJenisProfil.value,
        bahasa: selBahasaProfil.value,
        pitch: Number(inpPitch.value || 1),
        warnaSuara: selWarna.value,
        audioBlob: state.sampelRekamBlob
      });
      tampilkanToast(`Profil suara "${nama}" tersimpan permanen!`, 'sukses');
      inpNamaProfil.value = '';
      state.sampelRekamBlob = null;
      btnUjiRekam.disabled = true;
      btnSimpanRekam.disabled = true;
      elStatusRekam.textContent = 'Profil berhasil disimpan. Rekam lagi atau unggah berkas lain.';
      await Promise.all([renderDaftarSuara(), perbaruiPanelInfo()]);
    } catch (err) {
      tampilkanToast(err?.message || 'Gagal menyimpan profil rekaman.', 'galat');
    }
  });

  // Listener suara perangkat browser berubah secara asinkron
  const onVoicesChanged = () => {
    if (!dibongkar) renderDaftarSuara();
  };
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.addEventListener?.('voiceschanged', onVoicesChanged);
  }

  await Promise.all([perbaruiPanelInfo(), renderDaftarSuara()]);

  return () => {
    dibongkar = true;
    hentikanUcapan();
    if (state.rekamAktif) {
      state.rekamAktif.hentikan().catch(() => {});
      state.rekamAktif = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.removeEventListener?.('voiceschanged', onVoicesChanged);
    }
  };
}
