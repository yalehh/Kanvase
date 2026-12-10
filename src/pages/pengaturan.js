// Halaman Pengaturan Lengkap (#/pengaturan): Tampilan, Aksesibilitas, AI/Demo, Privasi, Pusat Bantuan, Diagnostik, Log Error Lokal, & Versi
import {
  bacaPengaturan,
  tulisPengaturan,
  ambilPengaturanAI,
  ambilLogError,
  hapusLogError,
  bersihkanTeksHtml
} from '../lib/storage.js';
import { bahasaAktif, aturBahasaAktif } from '../lib/i18n.js';
import { ambilTemaSaatIni, terapkanTema, renderTopbar } from '../components/topbar.js';
import { bukaTurPengenalan } from './beranda.js';
import { tampilkanToast } from '../components/toast.js';
import {
  TINGKAT_KEHALUSAN_LIST,
  bacaKonfigAnimasiGlobal,
  simpanKonfigAnimasiGlobal
} from '../lib/tokoh/kurva-easing.js';

export const VERSI_APLIKASI = '1.0.0';

export function terapkanPreferensiAksesibilitas() {
  if (typeof document === 'undefined') return;
  const html = document.documentElement;
  const skalaFont = bacaPengaturan('skala-font', 'normal');
  const kontras = bacaPengaturan('kontras-tinggi', false);
  const gerakMinim = bacaPengaturan('gerak-minim', false);
  html.setAttribute('data-skala-font', skalaFont);
  html.setAttribute('data-kontras', kontras ? 'tinggi' : 'normal');
  html.setAttribute('data-gerak', gerakMinim ? 'minim' : 'normal');
}

export function renderPengaturan(kontainer) {
  const cfg = ambilPengaturanAI();
  const tema = ambilTemaSaatIni();
  const modeTemaPilihan = bacaPengaturan('tema-mode', tema);
  const skalaFont = bacaPengaturan('skala-font', 'normal');
  const kontrasTinggi = bacaPengaturan('kontras-tinggi', false);
  const gerakMinim = bacaPengaturan('gerak-minim', false);
  const pengingatCadang = bacaPengaturan('pengingat-cadang', true) !== false;
  const diagFps = bacaPengaturan('diag-fps-terakhir', null);
  const diagEkspor = bacaPengaturan('diag-ekspor-terakhir', null);
  const logs = ambilLogError();
  const konfigAnim = bacaKonfigAnimasiGlobal();
  const modePengembang = bacaPengaturan('mode-pengembang', false) === true;

  kontainer.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:0.75rem; margin-bottom:1.5rem;">
      <div>
        <h1>Pengaturan, Bantuan & Privasi</h1>
        <p class="teks-sekunder">Semua konfigurasi disimpan lokal di browser ini dan tidak pernah ikut diekspor ke paket proyek.</p>
      </div>
      <span class="tag-kategori">Kanvas Cerita v${VERSI_APLIKASI}</span>
    </div>

    <div class="grid-2" style="align-items:start;">
      <section class="kartu" style="display:flex; flex-direction:column; gap:1rem;">
        <h2>Tampilan & Aksesibilitas</h2>

        <div class="grid-2">
          <div class="bidang">
            <label class="label-bidang" for="set-tema-mode">Mode Tema</label>
            <select id="set-tema-mode" class="select">
              <option value="terang" ${modeTemaPilihan === 'terang' ? 'selected' : ''}>☀️ Terang (Kertas Hangat)</option>
              <option value="gelap" ${modeTemaPilihan === 'gelap' ? 'selected' : ''}>🌙 Gelap (Arang Hangat)</option>
              <option value="otomatis" ${modeTemaPilihan === 'otomatis' ? 'selected' : ''}>🖥️ Ikuti Sistem</option>
            </select>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="set-skala-font">Ukuran Teks Antarmuka</label>
            <select id="set-skala-font" class="select">
              <option value="kecil" ${skalaFont === 'kecil' ? 'selected' : ''}>Kecil (14px)</option>
              <option value="normal" ${skalaFont === 'normal' ? 'selected' : ''}>Standar (16px)</option>
              <option value="besar" ${skalaFont === 'besar' ? 'selected' : ''}>Besar (18px)</option>
            </select>
          </div>
        </div>

        <label style="display:flex; align-items:center; gap:0.65rem; cursor:pointer;">
          <input type="checkbox" id="cek-kontras-tinggi" ${kontrasTinggi ? 'checked' : ''} />
          <span><strong>Mode Kontras Tinggi</strong> <span class="teks-sekunder" style="font-size:0.82rem;">(Pertebal garis & maksimalkan keterbacaan)</span></span>
        </label>

        <label style="display:flex; align-items:center; gap:0.65rem; cursor:pointer;">
          <input type="checkbox" id="cek-gerak-minim" ${gerakMinim ? 'checked' : ''} />
          <span><strong>Kurangi Animasi UI</strong> <span class="teks-sekunder" style="font-size:0.82rem;">(Mengikuti prefers-reduced-motion)</span></span>
        </label>

        <label style="display:flex; align-items:center; gap:0.65rem; cursor:pointer;">
          <input type="checkbox" id="cek-mode-ringan" ${cfg.modeRingan ? 'checked' : ''} />
          <span><strong>Mode Ringan SVG</strong> <span class="teks-sekunder" style="font-size:0.82rem;">(Matikan filter tekstur berat agar hemat daya)</span></span>
        </label>

        <label style="display:flex; align-items:center; gap:0.65rem; cursor:pointer;">
          <input type="checkbox" id="cek-mode-hemat-anim" ${konfigAnim.modeHemat ? 'checked' : ''} />
          <span><strong>Mode Hemat Animasi (HP)</strong> <span class="teks-sekunder" style="font-size:0.82rem;">(Sederhanakan partikel & gerak sekunder agar tetap 60 fps di perangkat ringan)</span></span>
        </label>

        <label style="display:flex; align-items:center; gap:0.65rem; cursor:pointer;">
          <input type="checkbox" id="cek-mode-pengembang" ${modePengembang ? 'checked' : ''} />
          <span><strong>Mode Pengembang (HUD FPS)</strong> <span class="teks-sekunder" style="font-size:0.82rem;">(Tampilkan pembacaan FPS & frame terlewat pada pemutar pratinjau)</span></span>
        </label>

        <div class="bidang">
          <label class="label-bidang" for="set-tingkat-animasi">Tingkat Kehalusan Animasi Karakter Bawaan</label>
          <select id="set-tingkat-animasi" class="select">
            ${TINGKAT_KEHALUSAN_LIST.map((t) => `<option value="${t.id}" ${konfigAnim.tingkatKehalusan === t.id ? 'selected' : ''}>${t.nama}</option>`).join('')}
          </select>
        </div>

        <div class="grid-2">
          <div class="bidang">
            <label class="label-bidang" for="set-bahasa">Bahasa Antarmuka</label>
            <select id="set-bahasa" class="select">
              <option value="id" ${bahasaAktif() === 'id' ? 'selected' : ''}>Bahasa Indonesia (Utama)</option>
              <option value="en" ${bahasaAktif() === 'en' ? 'selected' : ''}>English (Preview Kamus)</option>
            </select>
          </div>
          <div style="display:flex; align-items:flex-end;">
            <button type="button" class="btn btn-kecil btn-sorot" id="btn-ulang-tur">🧭 Putar Ulang Tur Pengenalan</button>
          </div>
        </div>
      </section>

      <section class="kartu" style="display:flex; flex-direction:column; gap:1rem;">
        <h2>Layanan AI, Mode Demo & Cadangan</h2>

        <label style="display:flex; align-items:center; gap:0.65rem; cursor:pointer;">
          <input type="checkbox" id="cek-mode-demo" ${cfg.modeDemo ? 'checked' : ''} />
          <span>
            <strong>Aktifkan Mode Demo</strong><br/>
            <span class="teks-sekunder" style="font-size:0.82rem;">Gunakan generator lokal berbahasa Indonesia tanpa memerlukan API key.</span>
          </span>
        </label>

        <div class="bidang">
          <label class="label-bidang" for="input-api-key">API Key Layanan AI (Opsional)</label>
          <div style="display:flex; gap:0.4rem;">
            <input id="input-api-key" class="input" type="password" value="${bersihkanTeksHtml(cfg.apiKey)}" placeholder="Masukkan API key pribadimu" autocomplete="off" />
            <button type="button" class="btn btn-kecil" id="btn-tampil-key">Tampilkan</button>
            <button type="button" class="btn btn-kecil btn-bahaya" id="btn-hapus-key">Hapus</button>
          </div>
        </div>

        <div class="grid-2">
          <div class="bidang">
            <label class="label-bidang" for="input-ai-endpoint">Endpoint AI</label>
            <input id="input-ai-endpoint" class="input" type="url" value="${bersihkanTeksHtml(cfg.endpoint)}" />
          </div>
          <div class="bidang">
            <label class="label-bidang" for="input-ai-model">Nama Model</label>
            <input id="input-ai-model" class="input" type="text" value="${bersihkanTeksHtml(cfg.model)}" />
          </div>
        </div>

        <div class="bidang">
          <label class="label-bidang" for="input-tts-endpoint">Endpoint Cloud TTS Opsional</label>
          <input id="input-tts-endpoint" class="input" type="url" value="${bersihkanTeksHtml(cfg.ttsEndpoint)}" placeholder="Kosongkan untuk pakai Web Speech & suara browser" />
        </div>

        <label style="display:flex; align-items:center; gap:0.65rem; cursor:pointer;">
          <input type="checkbox" id="cek-pengingat-cadang" ${pengingatCadang ? 'checked' : ''} />
          <span>Ingatkan ekspor cadangan .zip setiap 7 hari</span>
        </label>

        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-utama" id="btn-simpan-pengaturan">Simpan Pengaturan AI</button>
          <a href="#/tool/impor-ekspor-proyek" class="btn">📦 Kelola Cadangan .zip</a>
        </div>
      </section>

      <section class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
        <h2>Pusat Bantuan & Pintasan</h2>
        <div style="font-size:0.86rem; display:flex; flex-direction:column; gap:0.45rem;">
          <p><strong>Pintasan Keyboard:</strong> <kbd>Ctrl+K</kbd> Pencarian Cepat Global · <kbd>Esc</kbd> Tutup modal/dialog · <kbd>Spasi</kbd> Putar/Jeda pratinjau.</p>
          <p><strong>Cara kerja ekspor video:</strong> Rendering berjalan langsung di browser menggunakan SVG → Canvas 2D + Web Audio Offline + MediaRecorder (WebM).</p>
          <p><strong>Kejujuran batasan:</strong> Pemotongan latar berbasis browser optimal pada latar kontras/polos. Hasil analitik catatan performa & pemecah video bersumber dari teks/angka lokal.</p>
        </div>
      </section>

      <section class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
        <h2>Privasi & Keamanan Data Lokal</h2>
        <div style="font-size:0.86rem; display:flex; flex-direction:column; gap:0.45rem;">
          <p>🔒 <strong>100% Tanpa Server Aplikasi:</strong> Proyek, foto unggahan, rekaman suara, dan aset disimpan eksklusif di IndexedDB & localStorage perangkat ini.</p>
          <p>🔑 <strong>Kerahasiaan Kunci:</strong> API key tidak pernah disertakan dalam ekspor proyek JSON, paket ZIP, atau log kesalahan.</p>
        </div>
      </section>

      <section class="kartu" style="grid-column:1 / -1; display:flex; flex-direction:column; gap:0.85rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
          <div>
            <h2>Diagnostik & Log Error Lokal</h2>
            <p class="teks-sekunder" style="font-size:0.84rem;">Pengukuran kinerja terakhir dan catatan error (tersanitasi, bebas kunci rahasia).</p>
          </div>
          <div style="display:flex; gap:0.4rem;">
            <button type="button" class="btn btn-kecil" id="btn-unduh-log">⬇ Unduh Log .txt</button>
            <button type="button" class="btn btn-kecil btn-bahaya" id="btn-hapus-log">Bersihkan Log</button>
          </div>
        </div>
        <div class="grid-3">
          <div style="padding:0.75rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2);">
            <div class="teks-sekunder" style="font-size:0.8rem;">Kecepatan Pratinjau Terakhir</div>
            <strong class="mono" style="font-size:1.25rem;">${diagFps ? `${diagFps.fps} fps` : 'Belum diukur'}</strong>
          </div>
          <div style="padding:0.75rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2);">
            <div class="teks-sekunder" style="font-size:0.8rem;">Waktu Ekspor Video Terakhir</div>
            <strong class="mono" style="font-size:1.25rem;">${diagEkspor ? `${diagEkspor.waktuProsesDetik} detik` : 'Belum ada ekspor'}</strong>
          </div>
          <div style="padding:0.75rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2);">
            <div class="teks-sekunder" style="font-size:0.8rem;">Total Log Error Tersimpan</div>
            <strong class="mono" style="font-size:1.25rem;">${logs.length} entri</strong>
          </div>
        </div>
        ${
          logs.length
            ? `<pre style="max-height:140px; overflow:auto; font-size:0.76rem; padding:0.65rem; border:1.5px solid var(--warna-garis); border-radius:8px; background:var(--warna-permukaan-2);">${logs.map((l) => `[${l.waktu}] (${l.sumber}) ${bersihkanTeksHtml(l.pesan)}`).join('\n')}</pre>`
            : `<p class="teks-sekunder" style="font-size:0.8rem;">Belum ada catatan kesalahan lokal. Semua berjalan lancar.</p>`
        }
      </section>
    </div>
  `;

  kontainer.querySelector('#set-tema-mode').addEventListener('change', (e) => {
    const mode = e.target.value;
    tulisPengaturan('tema-mode', mode);
    const resolved =
      mode === 'otomatis'
        ? window.matchMedia?.('(prefers-color-scheme: dark)').matches
          ? 'gelap'
          : 'terang'
        : mode;
    terapkanTema(resolved);
    renderTopbar(window.location.hash || '#/pengaturan');
    tampilkanToast(`Tema diatur ke ${mode}.`);
  });

  kontainer.querySelector('#set-skala-font').addEventListener('change', (e) => {
    tulisPengaturan('skala-font', e.target.value);
    terapkanPreferensiAksesibilitas();
    tampilkanToast('Ukuran teks diperbarui.');
  });

  kontainer.querySelector('#cek-kontras-tinggi').addEventListener('change', (e) => {
    tulisPengaturan('kontras-tinggi', e.target.checked);
    terapkanPreferensiAksesibilitas();
    tampilkanToast(e.target.checked ? 'Mode kontras tinggi aktif.' : 'Mode kontras tinggi nonaktif.');
  });

  kontainer.querySelector('#cek-gerak-minim').addEventListener('change', (e) => {
    tulisPengaturan('gerak-minim', e.target.checked);
    terapkanPreferensiAksesibilitas();
    tampilkanToast(e.target.checked ? 'Animasi UI dikurangi.' : 'Animasi UI normal.');
  });

  kontainer.querySelector('#cek-mode-ringan').addEventListener('change', (e) => {
    tulisPengaturan('mode-ringan', e.target.checked);
    tampilkanToast(e.target.checked ? 'Mode Ringan diaktifkan.' : 'Mode Ringan dimatikan.');
  });

  kontainer.querySelector('#cek-mode-hemat-anim').addEventListener('change', (e) => {
    const baru = simpanKonfigAnimasiGlobal({ ...bacaKonfigAnimasiGlobal(), modeHemat: e.target.checked });
    tampilkanToast(baru.modeHemat ? 'Mode Hemat Animasi aktif.' : 'Mode Hemat Animasi nonaktif.');
  });

  kontainer.querySelector('#cek-mode-pengembang').addEventListener('change', (e) => {
    tulisPengaturan('mode-pengembang', e.target.checked);
    tampilkanToast(e.target.checked ? 'HUD FPS Pengembang aktif.' : 'HUD FPS Pengembang nonaktif.');
  });

  kontainer.querySelector('#set-tingkat-animasi').addEventListener('change', (e) => {
    simpanKonfigAnimasiGlobal({ ...bacaKonfigAnimasiGlobal(), tingkatKehalusan: e.target.value });
    tampilkanToast(`Kehalusan animasi bawaan diatur ke ${e.target.value}.`);
  });

  kontainer.querySelector('#set-bahasa').addEventListener('change', (e) => {
    aturBahasaAktif(e.target.value);
    tampilkanToast('Bahasa diperbarui.');
  });

  kontainer.querySelector('#btn-ulang-tur').addEventListener('click', () => bukaTurPengenalan());

  const inputKey = kontainer.querySelector('#input-api-key');
  const btnTampil = kontainer.querySelector('#btn-tampil-key');
  btnTampil.addEventListener('click', () => {
    const sembunyi = inputKey.type === 'password';
    inputKey.type = sembunyi ? 'text' : 'password';
    btnTampil.textContent = sembunyi ? 'Sembunyikan' : 'Tampilkan';
  });

  kontainer.querySelector('#btn-hapus-key').addEventListener('click', () => {
    inputKey.value = '';
    tulisPengaturan('api-key', '');
    tampilkanToast('API key dihapus dari localStorage.');
  });

  kontainer.querySelector('#btn-simpan-pengaturan').addEventListener('click', () => {
    tulisPengaturan('mode-demo', kontainer.querySelector('#cek-mode-demo').checked);
    tulisPengaturan('api-key', inputKey.value.trim());
    tulisPengaturan('ai-endpoint', kontainer.querySelector('#input-ai-endpoint').value.trim());
    tulisPengaturan('ai-model', kontainer.querySelector('#input-ai-model').value.trim());
    tulisPengaturan('tts-endpoint', kontainer.querySelector('#input-tts-endpoint').value.trim());
    tulisPengaturan('pengingat-cadang', kontainer.querySelector('#cek-pengingat-cadang').checked);
    tampilkanToast('Pengaturan studio berhasil disimpan!', 'sukses');
  });

  kontainer.querySelector('#btn-unduh-log').addEventListener('click', () => {
    const isi = logs.length
      ? logs.map((l) => `[${l.waktu}] (${l.sumber}) ${l.pesan}`).join('\n')
      : 'Tidak ada catatan error lokal.';
    const url = URL.createObjectURL(new Blob([isi], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `kanvas-cerita-log-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  kontainer.querySelector('#btn-hapus-log').addEventListener('click', () => {
    hapusLogError();
    renderPengaturan(kontainer);
    tampilkanToast('Log error dibersihkan.');
  });
}
