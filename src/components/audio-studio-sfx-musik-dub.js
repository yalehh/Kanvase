// UI Gudang Efek Suara (220+ SFX, 7 Grup, Reverb, Pan, Favorit, Suasana Berlapis),
// Pencampur Musik (210+ Trek 14 Genre, Pilihkan Otomatis, Upload+BPM+Loop Crossfade, Mixer 5-Bus + Ducking),
// & Penerjemah Dubbing (12 Bahasa, Tutur Jawa/Sunda, Glosarium, Cek Balik, Ragu+Alternatif, Durasi Fit, Gaya Lisan)
import { DAFTAR_PRESET_SUARA, normalisasiTeksIndonesia } from '../lib/suara/pustaka.js';
import { ucapkanTeks, hentikanUcapan } from '../lib/suara/tts.js';
import {
  DAFTAR_GAYA_BAHASA,
  PROFIL_BICARA_TOKOH,
  polesGayaBahasaLisan,
  ambilPreferensiGayaBahasa,
  simpanPreferensiGayaBahasa
} from '../lib/suara/gaya-bahasa.js';
import {
  DAFTAR_BAHASA_PENERJEMAH,
  terjemahkanNaskahKontekstual,
  cekBalikTerjemahan,
  sesuaikanDurasiDubbing,
  parseGlosariumProyek
} from '../lib/suara/penerjemah.js';
import { deteksiBpmAudioBuffer } from '../lib/suara/pembersih.js';
import { DAFTAR_TRACK_MUSIK, KELOMPOK_MOOD_MUSIK, pilihkanMusikOtomatis } from '../lib/musik/pustaka.js';
import {
  DAFTAR_EFEK_SUARA,
  KELOMPOK_SFX,
  PRESET_REVERB_RUANG,
  PRESET_SUASANA_BERLAPIS,
  buatBufferMusik,
  buatBufferEfek,
  buatBufferSuasanaBerlapis,
  potongLoopMulus,
  ekstrakPuncakGelombang
} from '../lib/musik/sintesis.js';
import { pastikanAudioContext, audioBufferKeWavBlob } from '../lib/mixer.js';
import {
  SAMPLE_RATE_UTAMA,
  buatRantaiLimiterMaster,
  ambilModeHematPerangkat,
  simpanModeHematPerangkat
} from '../lib/audio-mesin.js';
import { daftarProyek, simpanProyek } from '../lib/proyek.js';
import { simpanSatu, bacaPengaturan, tulisPengaturan } from '../lib/storage.js';
import { bangkitkanTimelineDariProyek } from '../lib/timeline/model.js';
import { tampilkanToast } from './toast.js';

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderGudangEfekSuara(kontainer, { pasangAudioKeProyek }) {
  let kelompok = 'Semua';
  let tabLihat = 'semua'; // semua | favorit | terakhir
  let cari = '';
  let pitch = 1;
  let durasiFaktor = 1;
  let volume = 0.9;
  let reverb = 'kering';
  let pan = 0;
  let variasiAcak = true;
  let nodeSuasana = null;
  let favoritSet = new Set(bacaPengaturan('sfx-favorit', []));
  let terakhirList = bacaPengaturan('sfx-terakhir', []);

  const hentiSuasana = () => {
    if (nodeSuasana) {
      try { nodeSuasana.stop(); } catch {}
      try { nodeSuasana.disconnect(); } catch {}
      nodeSuasana = null;
    }
  };

  kontainer.innerHTML = `
    <div class="kartu" style="margin-bottom:1.1rem; display:flex; flex-direction:column; gap:0.8rem;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
        <h3>Gudang ${DAFTAR_EFEK_SUARA.length} Efek Suara & Suasana Latar Berlapis</h3>
        <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-kecil btn-utama" data-sfx-tab="semua">Semua (${DAFTAR_EFEK_SUARA.length})</button>
          <button type="button" class="btn btn-kecil" data-sfx-tab="favorit">★ Favorit (<span id="sfx-jml-fav">${favoritSet.size}</span>)</button>
          <button type="button" class="btn btn-kecil" data-sfx-tab="terakhir">🕒 Baru Dipakai (<span id="sfx-jml-rec">${terakhirList.length}</span>)</button>
        </div>
      </div>

      <div class="grid-3">
        <div class="bidang">
          <label class="label-bidang" for="sfx-cari">Cari Kata Kunci (Indonesia)</label>
          <input id="sfx-cari" class="input" type="search" placeholder="Ketik: pasar, bajaj, panci, gamelan, boing..." />
        </div>
        <div class="bidang">
          <label class="label-bidang" for="sfx-kelompok">7 Kelompok Suara</label>
          <select id="sfx-kelompok" class="select">
            ${KELOMPOK_SFX.map((k) => `<option value="${k}">${k}</option>`).join('')}
          </select>
        </div>
        <div class="bidang">
          <label class="label-bidang" for="sfx-reverb">Gema Ruang (Reverb)</label>
          <select id="sfx-reverb" class="select">
            ${PRESET_REVERB_RUANG.map((r) => `<option value="${r.id}">${r.nama}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="grid-3" style="align-items:center;">
        <div class="bidang">
          <label class="label-bidang">Volume (<span id="sfx-vol-val">0.9</span>) & Nada (<span id="sfx-pitch-val">1.0</span>x)</label>
          <div style="display:flex; gap:0.4rem;">
            <input id="sfx-vol" type="range" min="0.2" max="1.5" step="0.1" value="0.9" style="flex:1;" />
            <input id="sfx-pitch" type="range" min="0.5" max="1.8" step="0.1" value="1" style="flex:1;" />
          </div>
        </div>
        <div class="bidang">
          <label class="label-bidang">Durasi (<span id="sfx-dur-val">1.0</span>x) & Pan (<span id="sfx-pan-val">Tengah</span>)</label>
          <div style="display:flex; gap:0.4rem;">
            <input id="sfx-dur" type="range" min="0.5" max="2" step="0.1" value="1" style="flex:1;" />
            <input id="sfx-pan" type="range" min="-1" max="1" step="0.2" value="0" style="flex:1;" />
          </div>
        </div>
        <label style="display:flex; align-items:center; gap:0.45rem; font-weight:700; font-size:0.84rem;">
          <input type="checkbox" id="sfx-acak" checked /> Variasi acak halus tiap diputar (tidak monoton)
        </label>
      </div>

      <div style="padding:0.75rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem; flex-wrap:wrap; gap:0.4rem;">
          <strong style="font-size:0.9rem;">Suasana Latar Berlapis (Loop Mulus Tanpa Putus)</strong>
          <button type="button" class="btn btn-kecil" id="btn-henti-suasana">⏹ Hentikan Suasana</button>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:0.5rem;">
          ${PRESET_SUASANA_BERLAPIS.map(
            (s) => `
            <div style="padding:0.55rem; border:1px solid var(--warna-garis); border-radius:8px; background:var(--warna-permukaan); display:flex; flex-direction:column; gap:0.3rem;">
              <strong style="font-size:0.84rem;">${s.nama}</strong>
              <span class="teks-sekunder" style="font-size:0.75rem;">${s.deskripsi}</span>
              <div style="display:flex; gap:0.35rem; margin-top:auto;">
                <button type="button" class="btn btn-kecil" data-suasana-main="${s.id}">▶ Dengar</button>
                <button type="button" class="btn btn-kecil btn-utama" data-suasana-pasang="${s.id}">+ Pasang</button>
              </div>
            </div>
          `
          ).join('')}
        </div>
      </div>
    </div>

    <div id="sfx-info-jumlah" class="teks-sekunder" style="font-size:0.82rem; margin-bottom:0.6rem;"></div>
    <div id="grid-sfx" class="grid-3"></div>
  `;

  const catatDipakai = (id) => {
    terakhirList = [id, ...terakhirList.filter((x) => x !== id)].slice(0, 18);
    tulisPengaturan('sfx-terakhir', terakhirList);
    kontainer.querySelector('#sfx-jml-rec').textContent = String(terakhirList.length);
  };

  const toggleFavorit = (id) => {
    if (favoritSet.has(id)) favoritSet.delete(id);
    else favoritSet.add(id);
    tulisPengaturan('sfx-favorit', Array.from(favoritSet));
    kontainer.querySelector('#sfx-jml-fav').textContent = String(favoritSet.size);
    renderGrid();
  };

  const renderGrid = () => {
    const q = cari.trim().toLowerCase();
    let daftar = DAFTAR_EFEK_SUARA;
    if (tabLihat === 'favorit') daftar = daftar.filter((s) => favoritSet.has(s.id));
    else if (tabLihat === 'terakhir') daftar = terakhirList.map((id) => DAFTAR_EFEK_SUARA.find((x) => x.id === id)).filter(Boolean);

    daftar = daftar.filter((s) => {
      const cocokGrup = kelompok === 'Semua' || s.kelompok === kelompok;
      const teksCari = `${s.nama} ${s.kelompok} ${s.kataKunci || ''}`.toLowerCase();
      return cocokGrup && (!q || teksCari.includes(q));
    });

    kontainer.querySelector('#sfx-info-jumlah').textContent = `Menampilkan ${daftar.length} efek suara.`;
    const grid = kontainer.querySelector('#grid-sfx');
    if (!daftar.length) {
      grid.innerHTML = `<div class="keadaan-kosong" style="grid-column:1/-1; padding:1.5rem;"><p class="teks-sekunder">Tidak ada efek suara yang cocok dengan filter ini.</p></div>`;
      return;
    }

    grid.innerHTML = daftar
      .slice(0, 90)
      .map((s) => {
        const fav = favoritSet.has(s.id);
        return `
        <article class="kartu" style="padding:0.85rem; display:flex; flex-direction:column; gap:0.45rem;">
          <div class="meta-teks">
            <span>${s.kelompok}</span>
            <span>${s.durasiDefault}s</span>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:start; gap:0.4rem;">
            <strong>${s.nama}</strong>
            <button type="button" class="btn btn-kecil" data-sfx-fav="${s.id}" title="Tandai Favorit" style="padding:0.15rem 0.45rem;">${fav ? '★' : '☆'}</button>
          </div>
          <div style="display:flex; gap:0.4rem; margin-top:auto;">
            <button type="button" class="btn btn-kecil" data-sfx-main="${s.id}">▶ Putar</button>
            <button type="button" class="btn btn-kecil btn-utama" data-sfx-pakai="${s.id}">+ Pasang</button>
          </div>
        </article>`;
      })
      .join('');

    grid.querySelectorAll('[data-sfx-fav]').forEach((b) => {
      b.addEventListener('click', () => toggleFavorit(b.dataset.sfxFav));
    });

    grid.querySelectorAll('[data-sfx-main]').forEach((b) => {
      b.addEventListener('click', () => {
        const sfx = DAFTAR_EFEK_SUARA.find((x) => x.id === b.dataset.sfxMain);
        const ctx = pastikanAudioContext();
        if (!ctx || !sfx) return;
        const src = ctx.createBufferSource();
        src.buffer = buatBufferEfek(ctx, sfx.id, {
          pitch,
          durasi: sfx.durasiDefault * durasiFaktor,
          volume,
          reverb,
          acak: variasiAcak
        });
        const master = buatRantaiLimiterMaster(ctx, 0.92);
        if (typeof ctx.createStereoPanner === 'function') {
          const panNode = ctx.createStereoPanner();
          panNode.pan.value = pan;
          src.connect(panNode);
          panNode.connect(master.masuk);
        } else {
          src.connect(master.masuk);
        }
        src.start(ctx.currentTime + 0.01);
        catatDipakai(sfx.id);
      });
    });

    grid.querySelectorAll('[data-sfx-pakai]').forEach((b) => {
      b.addEventListener('click', () => {
        const sfx = DAFTAR_EFEK_SUARA.find((x) => x.id === b.dataset.sfxPakai);
        catatDipakai(b.dataset.sfxPakai);
        pasangAudioKeProyek({
          jenis: 'sfx',
          nama: sfx?.nama,
          sfxId: b.dataset.sfxPakai,
          opsiSfx: { pitch, volume, reverb, pan, durasi: (sfx?.durasiDefault || 0.5) * durasiFaktor }
        });
      });
    });
  };

  kontainer.querySelectorAll('[data-sfx-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      tabLihat = btn.dataset.sfxTab;
      kontainer.querySelectorAll('[data-sfx-tab]').forEach((b) => b.classList.toggle('btn-utama', b === btn));
      renderGrid();
    });
  });

  kontainer.querySelectorAll('[data-suasana-main]').forEach((btn) => {
    btn.addEventListener('click', () => {
      hentiSuasana();
      const ctx = pastikanAudioContext();
      if (!ctx) return;
      const src = ctx.createBufferSource();
      src.buffer = buatBufferSuasanaBerlapis(ctx, btn.dataset.suasanaMain, 8);
      src.loop = true;
      const master = buatRantaiLimiterMaster(ctx, 0.85);
      src.connect(master.masuk);
      src.start(ctx.currentTime + 0.02);
      nodeSuasana = src;
    });
  });

  kontainer.querySelectorAll('[data-suasana-pasang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = PRESET_SUASANA_BERLAPIS.find((p) => p.id === btn.dataset.suasanaPasang);
      pasangAudioKeProyek({ jenis: 'suasana', nama: preset?.nama, presetId: btn.dataset.suasanaPasang });
    });
  });

  kontainer.querySelector('#btn-henti-suasana').addEventListener('click', hentiSuasana);
  kontainer.querySelector('#sfx-cari').addEventListener('input', (e) => { cari = e.target.value; renderGrid(); });
  kontainer.querySelector('#sfx-kelompok').addEventListener('change', (e) => { kelompok = e.target.value; renderGrid(); });
  kontainer.querySelector('#sfx-reverb').addEventListener('change', (e) => { reverb = e.target.value; });
  kontainer.querySelector('#sfx-acak').addEventListener('change', (e) => { variasiAcak = e.target.checked; });
  kontainer.querySelector('#sfx-vol').addEventListener('input', (e) => {
    volume = Number(e.target.value);
    kontainer.querySelector('#sfx-vol-val').textContent = volume.toFixed(1);
  });
  kontainer.querySelector('#sfx-pitch').addEventListener('input', (e) => {
    pitch = Number(e.target.value);
    kontainer.querySelector('#sfx-pitch-val').textContent = pitch.toFixed(1);
  });
  kontainer.querySelector('#sfx-dur').addEventListener('input', (e) => {
    durasiFaktor = Number(e.target.value);
    kontainer.querySelector('#sfx-dur-val').textContent = durasiFaktor.toFixed(1);
  });
  kontainer.querySelector('#sfx-pan').addEventListener('input', (e) => {
    pan = Number(e.target.value);
    kontainer.querySelector('#sfx-pan-val').textContent = pan === 0 ? 'Tengah' : pan < 0 ? `Kiri ${Math.abs(pan)}` : `Kanan ${pan}`;
  });

  renderGrid();
  return hentiSuasana;
}

export function renderPencampurMusik(kontainer, { unduhBlob, pasangAudioKeProyek }) {
  let mood = 'Semua';
  let cari = '';
  let terpilih = DAFTAR_TRACK_MUSIK[0];
  let bpmEdit = terpilih.bpm;
  let kunciEdit = 0;
  let seedEdit = terpilih.seed || 2001;
  let variasiSeedOtomatis = 0;
  let nodePutar = null;
  let uploadBuf = null;
  let uploadNama = '';
  let proyekList = [];
  let proyekMix = null;

  const hentiMusik = () => {
    if (nodePutar) {
      try { nodePutar.stop(); } catch {}
      try { nodePutar.disconnect(); } catch {}
      nodePutar = null;
    }
  };

  kontainer.innerHTML = `
    <div class="grid-2" style="align-items:start;">
      <div class="kartu" style="display:flex; flex-direction:column; gap:0.7rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
          <h3>${DAFTAR_TRACK_MUSIK.length} Musik Prosedural (14 Genre)</h3>
          <button type="button" class="btn btn-utama btn-kecil" id="btn-pilih-otomatis">✨ Pilihkan Musik Otomatis</button>
        </div>

        <div class="grid-2">
          <input id="musik-cari" class="input" type="search" placeholder="Cari gamelan, koplo, jazz, lofi..." />
          <select id="musik-mood-sel" class="select">
            ${KELOMPOK_MOOD_MUSIK.map((m) => `<option value="${m}">${m}</option>`).join('')}
          </select>
        </div>

        <div id="daftar-musik-list" style="display:flex; flex-direction:column; gap:0.35rem; max-height:310px; overflow-y:auto;"></div>

        <div style="padding:0.75rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2); display:flex; flex-direction:column; gap:0.55rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
            <strong style="font-size:0.88rem;">Unggah Musik Sendiri (MP3 / WAV / OGG)</strong>
            <label class="btn btn-kecil" style="cursor:pointer;">
              📁 Pilih Berkas
              <input id="musik-upload-input" type="file" accept="audio/*" hidden />
            </label>
          </div>
          <div id="musik-upload-panel" style="display:none; flex-direction:column; gap:0.45rem; font-size:0.82rem;">
            <div class="mono" id="musik-upload-info"></div>
            <div class="grid-2">
              <div class="bidang">
                <label class="label-bidang">Panjang Loop (<span id="up-dur-val">16</span>s)</label>
                <input id="sl-up-dur" type="range" min="4" max="32" step="2" value="16" />
              </div>
              <div class="bidang">
                <label class="label-bidang">Crossfade (<span id="up-cf-val">0.5</span>s)</label>
                <input id="sl-up-cf" type="range" min="0.3" max="1.0" step="0.1" value="0.5" />
              </div>
            </div>
            <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
              <button type="button" class="btn btn-kecil" id="btn-putar-loop-up">▶ Uji Loop Crossfade</button>
              <button type="button" class="btn btn-utama btn-kecil" id="btn-simpan-loop-up">💾 Potong & Pasang ke Proyek</button>
            </div>
          </div>
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:1rem;">
        <div class="kartu" id="panel-editor-musik" style="display:flex; flex-direction:column; gap:0.75rem;"></div>

        <div class="kartu" style="display:flex; flex-direction:column; gap:0.65rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
            <h3>Mixer 5-Bus & Ducking Otomatis</h3>
            <label style="display:flex; align-items:center; gap:0.35rem; font-size:0.8rem; font-weight:700;">
              <input type="checkbox" id="chk-mode-hemat" ${ambilModeHematPerangkat() ? 'checked' : ''} /> Mode Hemat Perangkat
            </label>
          </div>
          <select id="mix-proyek-sel" class="select">
            <option value="">-- Pilih proyek untuk atur mixer 5-bus --</option>
          </select>
          <div id="mix-bus-wadah" style="display:none; flex-direction:column; gap:0.5rem;"></div>
        </div>
      </div>
    </div>
  `;

  const renderDaftar = () => {
    const q = cari.trim().toLowerCase();
    const list = DAFTAR_TRACK_MUSIK.filter((t) => {
      const okMood = mood === 'Semua' || t.mood === mood;
      const okCari = !q || `${t.nama} ${t.mood} ${t.instrumen} ${t.skala}`.toLowerCase().includes(q);
      return okMood && okCari;
    });
    const wadah = kontainer.querySelector('#daftar-musik-list');
    wadah.innerHTML = list
      .slice(0, 75)
      .map(
        (t) => `
      <button type="button" class="btn ${terpilih.id === t.id ? 'btn-sorot' : ''}" data-pilih-track="${t.id}" style="justify-content:space-between; font-size:0.83rem;">
        <span>${t.nama}</span>
        <span class="mono" style="font-size:0.74rem;">${t.bpm} BPM · ${t.skala}</span>
      </button>`
      )
      .join('');

    wadah.querySelectorAll('[data-pilih-track]').forEach((b) => {
      b.addEventListener('click', () => {
        terpilih = DAFTAR_TRACK_MUSIK.find((x) => x.id === b.dataset.pilihTrack) || DAFTAR_TRACK_MUSIK[0];
        bpmEdit = terpilih.bpm;
        seedEdit = terpilih.seed || 2001;
        renderDaftar();
        renderEditor();
      });
    });
  };

  const renderEditor = () => {
    const panel = kontainer.querySelector('#panel-editor-musik');
    panel.innerHTML = `
      <div>
        <span class="badge-aktif">${terpilih.mood}</span>
        <h3 style="margin-top:0.35rem;">${terpilih.nama}</h3>
        <p class="teks-sekunder mono" style="font-size:0.78rem;">Tangga Nada: ${terpilih.skala} · Instrumen: ${terpilih.instrumen} · Struktur: Intro → Inti → Bridge → Outro</p>
      </div>

      <div class="grid-3">
        <div class="bidang">
          <label class="label-bidang">Tempo BPM: <span id="val-bpm">${bpmEdit}</span></label>
          <input id="sl-bpm" type="range" min="60" max="165" value="${bpmEdit}" />
        </div>
        <div class="bidang">
          <label class="label-bidang">Kunci Nada: <span id="val-kunci">${kunciEdit}</span></label>
          <input id="sl-kunci" type="range" min="-6" max="6" value="${kunciEdit}" />
        </div>
        <div class="bidang">
          <label class="label-bidang">Seed Variasi</label>
          <input id="inp-seed" class="input" type="number" min="1" max="99999" value="${seedEdit}" />
        </div>
      </div>

      <div id="wave-musik" style="display:flex; align-items:flex-end; gap:3px; height:58px; padding:0.4rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2);"></div>

      <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
        <button type="button" class="btn btn-utama" id="btn-main-musik">▶ Putar 10 Detik</button>
        <button type="button" class="btn" id="btn-stop-musik">⏹ Henti</button>
        <button type="button" class="btn btn-sekunder" id="btn-pakai-musik">+ Pasang ke Proyek</button>
        <button type="button" class="btn" id="btn-unduh-musik">⬇ Unduh .WAV</button>
      </div>
    `;

    const gambarWave = () => {
      const ctx = pastikanAudioContext();
      if (!ctx) return;
      const buf = buatBufferMusik(ctx, terpilih.id, 10, {
        bpm: bpmEdit,
        kunciNada: kunciEdit,
        seed: seedEdit,
        modeHemat: ambilModeHematPerangkat()
      });
      const peaks = ekstrakPuncakGelombang(buf, 38);
      panel.querySelector('#wave-musik').innerHTML = peaks
        .map((v) => `<div style="flex:1; height:${Math.max(10, v * 100)}%; background:var(--warna-aksen); border-radius:3px;"></div>`)
        .join('');
    };
    gambarWave();

    panel.querySelector('#sl-bpm').addEventListener('input', (e) => {
      bpmEdit = Number(e.target.value);
      panel.querySelector('#val-bpm').textContent = bpmEdit;
      gambarWave();
    });
    panel.querySelector('#sl-kunci').addEventListener('input', (e) => {
      kunciEdit = Number(e.target.value);
      panel.querySelector('#val-kunci').textContent = kunciEdit;
      gambarWave();
    });
    panel.querySelector('#inp-seed').addEventListener('change', (e) => {
      seedEdit = Number(e.target.value) || 2001;
      gambarWave();
    });
    panel.querySelector('#btn-main-musik').addEventListener('click', () => {
      hentiMusik();
      const ctx = pastikanAudioContext();
      if (!ctx) return;
      const src = ctx.createBufferSource();
      src.buffer = buatBufferMusik(ctx, terpilih.id, 10, {
        bpm: bpmEdit,
        kunciNada: kunciEdit,
        seed: seedEdit,
        modeHemat: ambilModeHematPerangkat()
      });
      const master = buatRantaiLimiterMaster(ctx, 0.9);
      src.connect(master.masuk);
      src.start(ctx.currentTime + 0.02);
      nodePutar = src;
    });
    panel.querySelector('#btn-stop-musik').addEventListener('click', hentiMusik);
    panel.querySelector('#btn-pakai-musik').addEventListener('click', () => {
      pasangAudioKeProyek({
        jenis: 'musik',
        nama: terpilih.nama,
        trackId: terpilih.id,
        opsiMusik: { bpm: bpmEdit, kunciNada: kunciEdit, seed: seedEdit }
      });
    });
    panel.querySelector('#btn-unduh-musik').addEventListener('click', () => {
      const OfflineAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const ctx = new OfflineAC(1, SAMPLE_RATE_UTAMA * 12, SAMPLE_RATE_UTAMA);
      const buf = buatBufferMusik(ctx, terpilih.id, 12, { bpm: bpmEdit, kunciNada: kunciEdit, seed: seedEdit });
      unduhBlob(audioBufferKeWavBlob(buf), `${terpilih.id}.wav`);
    });
  };

  const renderPanelMixer5Bus = () => {
    const wadah = kontainer.querySelector('#mix-bus-wadah');
    if (!proyekMix) {
      wadah.style.display = 'none';
      return;
    }
    wadah.style.display = 'flex';
    const mx = proyekMix.audio.mixer || {};
    const duck = proyekMix.audio.musik?.ducking || { aktif: true, kedalaman: 0.65 };
    const buses = [
      ['narasi', 'Narasi', 1],
      ['dialog', 'Dialog', 0.95],
      ['musik', 'Musik', 0.4],
      ['efek', 'Efek', 0.75],
      ['suasana', 'Suasana', 0.42],
      ['master', 'Master', 0.95]
    ];

    wadah.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:0.4rem;">
        ${buses
          .map(([key, label, def]) => {
            const val = Number(mx[key] ?? def);
            const muted = Boolean(mx.mute?.[key]);
            const solo = Boolean(mx.solo?.[key]);
            const panVal = Number(mx.pan?.[key] ?? 0);
            return `
            <div style="display:grid; grid-template-columns:82px 1fr auto auto 72px; gap:0.35rem; align-items:center; font-size:0.8rem;">
              <strong>${label}</strong>
              <input type="range" min="0" max="1.2" step="0.05" value="${val}" data-mx-vol="${key}" />
              ${key !== 'master' ? `<button type="button" class="btn btn-kecil ${muted ? 'btn-bahaya' : ''}" data-mx-mute="${key}" title="Bisu (Mute)">M</button>` : '<span></span>'}
              ${key !== 'master' ? `<button type="button" class="btn btn-kecil ${solo ? 'btn-utama' : ''}" data-mx-solo="${key}" title="Solo">S</button>` : '<span></span>'}
              ${key !== 'master' ? `<input type="range" min="-1" max="1" step="0.2" value="${panVal}" data-mx-pan="${key}" title="Pan Kiri/Kanan" />` : '<span class="mono">Limiter</span>'}
            </div>`;
          })
          .join('')}
      </div>
      <div style="display:flex; gap:0.65rem; align-items:center; flex-wrap:wrap; padding-top:0.4rem; border-top:1px solid var(--warna-garis-halus); font-size:0.82rem;">
        <label style="display:flex; align-items:center; gap:0.35rem; font-weight:700;">
          <input type="checkbox" id="mx-duck-aktif" ${duck.aktif !== false ? 'checked' : ''} /> Ducking Otomatis
        </label>
        <span>Kedalaman: <strong id="mx-duck-val">${Math.round((duck.kedalaman ?? 0.65) * 100)}%</strong></span>
        <input id="mx-duck-sl" type="range" min="0.2" max="0.9" step="0.05" value="${duck.kedalaman ?? 0.65}" style="width:100px;" />
        <button type="button" class="btn btn-utama btn-kecil" id="btn-simpan-mix" style="margin-left:auto;">💾 Simpan Mix ke Proyek</button>
      </div>
    `;

    wadah.querySelector('#mx-duck-sl').addEventListener('input', (e) => {
      wadah.querySelector('#mx-duck-val').textContent = `${Math.round(Number(e.target.value) * 100)}%`;
    });

    wadah.querySelectorAll('[data-mx-mute]').forEach((b) => {
      b.addEventListener('click', () => {
        const k = b.dataset.mxMute;
        proyekMix.audio.mixer.mute = { ...(proyekMix.audio.mixer.mute || {}), [k]: !proyekMix.audio.mixer.mute?.[k] };
        renderPanelMixer5Bus();
      });
    });

    wadah.querySelectorAll('[data-mx-solo]').forEach((b) => {
      b.addEventListener('click', () => {
        const k = b.dataset.mxSolo;
        proyekMix.audio.mixer.solo = { ...(proyekMix.audio.mixer.solo || {}), [k]: !proyekMix.audio.mixer.solo?.[k] };
        renderPanelMixer5Bus();
      });
    });

    wadah.querySelector('#btn-simpan-mix').addEventListener('click', async () => {
      wadah.querySelectorAll('[data-mx-vol]').forEach((sl) => {
        proyekMix.audio.mixer[sl.dataset.mxVol] = Number(sl.value);
      });
      proyekMix.audio.mixer.pan = proyekMix.audio.mixer.pan || {};
      wadah.querySelectorAll('[data-mx-pan]').forEach((sl) => {
        proyekMix.audio.mixer.pan[sl.dataset.mxPan] = Number(sl.value);
      });
      proyekMix.audio.musik = {
        ...(proyekMix.audio.musik || {}),
        ducking: {
          ...(proyekMix.audio.musik?.ducking || {}),
          aktif: wadah.querySelector('#mx-duck-aktif').checked,
          kedalaman: Number(wadah.querySelector('#mx-duck-sl').value),
          serang: 0.15,
          lepas: 0.45
        }
      };
      proyekMix.timeline = bangkitkanTimelineDariProyek(proyekMix);
      await simpanProyek(proyekMix);
      tampilkanToast(`Pengaturan mixer 5-bus "${proyekMix.judul}" disimpan!`, 'sukses');
    });
  };

  daftarProyek().then((list) => {
    proyekList = list;
    const sel = kontainer.querySelector('#mix-proyek-sel');
    list.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.judul;
      sel.appendChild(opt);
    });
  });

  kontainer.querySelector('#mix-proyek-sel').addEventListener('change', (e) => {
    proyekMix = proyekList.find((p) => p.id === e.target.value) || null;
    renderPanelMixer5Bus();
  });

  kontainer.querySelector('#chk-mode-hemat').addEventListener('change', (e) => {
    const aktif = simpanModeHematPerangkat(e.target.checked);
    tampilkanToast(aktif ? 'Mode Hemat Perangkat diaktifkan.' : 'Mode Kualitas Penuh diaktifkan.');
  });

  kontainer.querySelector('#btn-pilih-otomatis').addEventListener('click', () => {
    variasiSeedOtomatis++;
    const pilihan = pilihkanMusikOtomatis(proyekMix || { judul: terpilih.mood }, variasiSeedOtomatis);
    terpilih = pilihan;
    bpmEdit = pilihan.bpm;
    seedEdit = (pilihan.seed || 2001) + variasiSeedOtomatis * 7;
    mood = 'Semua';
    kontainer.querySelector('#musik-mood-sel').value = 'Semua';
    renderDaftar();
    renderEditor();
    tampilkanToast(`Pilihan otomatis: ${pilihan.nama} (${pilihan.mood})`);
  });

  kontainer.querySelector('#musik-cari').addEventListener('input', (e) => {
    cari = e.target.value;
    renderDaftar();
  });
  kontainer.querySelector('#musik-mood-sel').addEventListener('change', (e) => {
    mood = e.target.value;
    renderDaftar();
  });

  kontainer.querySelector('#musik-upload-input').addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const ctx = pastikanAudioContext();
    uploadNama = f.name;
    uploadBuf = await ctx.decodeAudioData(await f.arrayBuffer());
    const bpmDeteksi = await deteksiBpmAudioBuffer(uploadBuf);
    kontainer.querySelector('#musik-upload-panel').style.display = 'flex';
    kontainer.querySelector('#musik-upload-info').textContent = `${f.name} · ${uploadBuf.duration.toFixed(1)}s · Deteksi Tempo ~${bpmDeteksi} BPM`;
    tampilkanToast(`Audio dianalisis (~${bpmDeteksi} BPM). Siap potong loop crossfade.`, 'sukses');
  });

  kontainer.querySelector('#sl-up-dur').addEventListener('input', (e) => {
    kontainer.querySelector('#up-dur-val').textContent = e.target.value;
  });
  kontainer.querySelector('#sl-up-cf').addEventListener('input', (e) => {
    kontainer.querySelector('#up-cf-val').textContent = Number(e.target.value).toFixed(1);
  });

  kontainer.querySelector('#btn-putar-loop-up').addEventListener('click', () => {
    if (!uploadBuf) return;
    hentiMusik();
    const ctx = pastikanAudioContext();
    const loopBuf = potongLoopMulus(
      ctx,
      uploadBuf,
      Number(kontainer.querySelector('#sl-up-dur').value),
      Number(kontainer.querySelector('#sl-up-cf').value)
    );
    const src = ctx.createBufferSource();
    src.buffer = loopBuf;
    src.loop = true;
    src.connect(buatRantaiLimiterMaster(ctx, 0.9).masuk);
    src.start(ctx.currentTime + 0.02);
    nodePutar = src;
  });

  kontainer.querySelector('#btn-simpan-loop-up').addEventListener('click', async () => {
    if (!uploadBuf) return;
    const ctx = pastikanAudioContext();
    const cf = Number(kontainer.querySelector('#sl-up-cf').value);
    const loopBuf = potongLoopMulus(ctx, uploadBuf, Number(kontainer.querySelector('#sl-up-dur').value), cf);
    const wav = audioBufferKeWavBlob(loopBuf);
    const id = `mus_${Date.now().toString(36)}`;
    await simpanSatu('aset', { id, jenis: 'audio', nama: `${uploadNama} (Loop)`, data: await wav.arrayBuffer(), ukuran: wav.size });
    tampilkanToast(`Loop "${uploadNama}" disimpan ke Gudang Aset!`, 'sukses');
    pasangAudioKeProyek({ jenis: 'musik', nama: `${uploadNama} (Loop)`, asetId: id, opsiMusik: { crossfadeLoop: cf } });
  });

  renderDaftar();
  renderEditor();
  return hentiMusik;
}

export function renderPenerjemahDubbing(kontainer) {
  let daftarP = [];
  let proyekDipilih = null;
  let hasilBarisList = [];
  let prefGaya = ambilPreferensiGayaBahasa();
  let daftarPustaka = { terpasang: [], belum: [] };

  import('../lib/suara/pustaka-permanen.js')
    .then((m) => m.ambilDaftarDropdownSuara())
    .then((dd) => {
      daftarPustaka = dd;
      if (hasilBarisList.length) renderBarisTerjemahan();
    })
    .catch(() => {});

  const suaraOpsiHtml = (selectedId) => {
    const optTerpasang = (daftarPustaka.terpasang || [])
      .map((s) => `<option value="${s.id}" ${s.id === selectedId ? 'selected' : ''}>[Terpasang · ${s.sumber}] ${s.nama}</option>`)
      .join('');
    const optPustaka = (daftarPustaka.belum || [])
      .map((s) => `<option value="${s.id}" ${s.id === selectedId ? 'selected' : ''}>[${s.sumber}] ${s.nama}</option>`)
      .join('');
    const optAlami = DAFTAR_PRESET_SUARA.slice(0, 32)
      .map((s) => `<option value="${s.id}" ${s.id === selectedId ? 'selected' : ''}>${s.nama}</option>`)
      .join('');
    return `
      ${optTerpasang ? `<optgroup label="Pustaka Suara (Terpasang)">${optTerpasang}</optgroup>` : ''}
      ${optPustaka ? `<optgroup label="Pustaka Suara Lain">${optPustaka}</optgroup>` : ''}
      <optgroup label="Preset Alami">${optAlami}</optgroup>
    `;
  };

  kontainer.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:1rem;">
      <div class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
        <h3>Penerjemah Naskah 12 Bahasa, Gaya Lisan & Dubbing</h3>

        <div class="grid-3">
          <div class="bidang">
            <label class="label-bidang" for="dub-proyek">Muat dari Proyek</label>
            <select id="dub-proyek" class="select"><option value="">-- Ketik manual di bawah --</option></select>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="dub-bahasa">Bahasa Target (12 Bahasa)</label>
            <select id="dub-bahasa" class="select">
              ${DAFTAR_BAHASA_PENERJEMAH.map((b) => `<option value="${b.id}" ${b.id === 'Inggris' ? 'selected' : ''}>${b.nama} (TTS: ${b.dukunganTts})</option>`).join('')}
            </select>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="dub-gaya-terj">Gaya Terjemahan</label>
            <select id="dub-gaya-terj" class="select">
              <option value="natural" selected>Natural (Alami)</option>
              <option value="setia">Setia (Ketat Makna)</option>
              <option value="santai">Santai (Percakapan)</option>
            </select>
          </div>
        </div>

        <div class="grid-2">
          <div class="bidang" id="dub-tutur-wadah" style="display:none;">
            <label class="label-bidang" for="dub-tutur">Tingkat Tutur Daerah</label>
            <select id="dub-tutur" class="select"></select>
          </div>
          <div id="dub-info-tts" class="teks-sekunder" style="font-size:0.82rem; padding:0.55rem; border:1px solid var(--warna-garis); border-radius:8px; background:var(--warna-permukaan-2);"></div>
        </div>

        <div class="grid-2">
          <div class="bidang">
            <label class="label-bidang" for="dub-sumber">Naskah Sumber (per baris = per adegan)</label>
            <textarea id="dub-sumber" class="textarea" rows="5" placeholder="Tulis kalimat narasi per baris..."></textarea>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="dub-glosarium">Glosarium Proyek Terkunci (istilah=padanan)</label>
            <textarea id="dub-glosarium" class="textarea" rows="5" placeholder="Contoh:\nKirana=Kirana\nKanvas Cerita=Kanvas Cerita\nUMKM=UMKM"></textarea>
          </div>
        </div>

        <div style="padding:0.75rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2); display:flex; flex-direction:column; gap:0.55rem;">
          <strong style="font-size:0.88rem;">✨ Ubah Bahasa Indonesia Baku Menjadi Lisan Sebelum Dubbing (Opsional)</strong>
          <div class="grid-3">
            <select id="dub-gaya-lisan" class="select">
              ${DAFTAR_GAYA_BAHASA.map((g) => `<option value="${g.id}" ${g.id === prefGaya.gaya ? 'selected' : ''}>${g.nama}</option>`).join('')}
            </select>
            <select id="dub-profil-tokoh" class="select">
              ${PROFIL_BICARA_TOKOH.map((p) => `<option value="${p.id}" ${p.id === prefGaya.profilTokoh ? 'selected' : ''}>${p.nama}</option>`).join('')}
            </select>
            <div style="display:flex; align-items:center; gap:0.4rem; font-size:0.82rem;">
              <span>Santai <strong id="dub-santai-val">${prefGaya.tingkatSantai}%</strong></span>
              <input id="dub-santai-sl" type="range" min="0" max="100" value="${prefGaya.tingkatSantai}" style="flex:1;" />
            </div>
          </div>
          <div id="dub-lisan-pratinjau" style="display:none; grid-template-columns:1fr 1fr; gap:0.5rem;">
            <div>
              <span class="teks-sekunder" style="font-size:0.76rem;">Naskah Asli</span>
              <textarea id="dub-lisan-asli" class="textarea" rows="3" readonly></textarea>
            </div>
            <div>
              <span class="teks-sekunder" style="font-size:0.76rem;">Versi Lisan (Bisa Disunting)</span>
              <textarea id="dub-lisan-hasil" class="textarea" rows="3"></textarea>
            </div>
          </div>
          <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-kecil" id="btn-poles-lisan">💬 Buat Perbandingan Asli vs Lisan</button>
            <button type="button" class="btn btn-kecil btn-sekunder" id="btn-pakai-lisan" disabled>✓ Pakai Versi Lisan sebagai Sumber</button>
          </div>
        </div>

        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-utama" id="btn-terjemahkan">🌐 Terjemahkan Kontekstual</button>
          <button type="button" class="btn btn-sekunder" id="btn-terapkan-dub" disabled>💾 Simpan Terjemahan & Suara ke Proyek</button>
        </div>

        <div id="dub-banner-akurasi" style="display:none; padding:0.65rem; border:2px solid #F59E0B; border-radius:8px; background:#FEF3C7; font-size:0.83rem;"></div>
      </div>

      <div id="dub-daftar-baris" style="display:flex; flex-direction:column; gap:0.7rem;"></div>
    </div>
  `;

  const infoTtsEl = kontainer.querySelector('#dub-info-tts');
  const selBahasa = kontainer.querySelector('#dub-bahasa');
  const wadahTutur = kontainer.querySelector('#dub-tutur-wadah');
  const selTutur = kontainer.querySelector('#dub-tutur');

  const perbaruiInfoBahasa = () => {
    const info = DAFTAR_BAHASA_PENERJEMAH.find((b) => b.id === selBahasa.value) || DAFTAR_BAHASA_PENERJEMAH[0];
    infoTtsEl.innerHTML = `<strong>Dukungan Suara TTS (${info.nama}): ${info.dukunganTts.toUpperCase()}</strong><br/>${info.catatanTts}`;
    if (info.adaTingkatTutur && Array.isArray(info.tingkatTutur)) {
      wadahTutur.style.display = 'flex';
      selTutur.innerHTML = info.tingkatTutur.map((t) => `<option value="${t.id}">${t.label}</option>`).join('');
    } else {
      wadahTutur.style.display = 'none';
      selTutur.innerHTML = '';
    }
  };
  perbaruiInfoBahasa();
  selBahasa.addEventListener('change', perbaruiInfoBahasa);

  const renderBarisTerjemahan = () => {
    const wadah = kontainer.querySelector('#dub-daftar-baris');
    if (!hasilBarisList.length) {
      wadah.innerHTML = '';
      return;
    }
    const infoB = DAFTAR_BAHASA_PENERJEMAH.find((b) => b.id === selBahasa.value) || DAFTAR_BAHASA_PENERJEMAH[1];

    wadah.innerHTML = hasilBarisList
      .map((item, idx) => {
        const altBtns = (item.alternatif || [])
          .slice(0, 3)
          .map((alt, aIdx) => `<button type="button" class="btn btn-kecil" data-alt="${idx}:${aIdx}">${escapeHtml(alt)}</button>`)
          .join('');
        return `
        <article class="kartu" style="display:flex; flex-direction:column; gap:0.55rem; border-color:${item.ragu ? '#F59E0B' : 'var(--warna-garis)'};">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
            <strong>Adegan ${idx + 1} · Target Durasi: ${item.durasiTarget}s (Baca ~${item.estimasiDetik}s)</strong>
            ${item.ragu ? `<span style="padding:0.15rem 0.5rem; background:#FEF3C7; border:1px solid #D97706; border-radius:6px; font-size:0.76rem; font-weight:700;">⚠ Ragu — Periksa Ulang</span>` : ''}
          </div>
          <div class="teks-sekunder" style="font-size:0.83rem;">Asli: "${escapeHtml(item.sumber)}"</div>
          ${item.ragu && item.alasanRagu ? `<div style="font-size:0.78rem; color:#92400E;">${escapeHtml(item.alasanRagu)}</div>` : ''}

          <textarea class="textarea" rows="2" data-edit-terj="${idx}">${escapeHtml(item.teks)}</textarea>

          ${item.perluDipadatkan ? `
            <div style="padding:0.45rem 0.6rem; border:1px solid #F59E0B; border-radius:8px; background:#FFFBEB; font-size:0.8rem; display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
              <span>Kalimat melebihi durasi adegan (${item.estimasiDetik}s &gt; ${item.durasiTarget}s). Padatan: "${escapeHtml(item.teksPadat)}"</span>
              <button type="button" class="btn btn-kecil btn-utama" data-padat="${idx}">✂️ Pakai Versi Padat</button>
            </div>` : ''}

          <div style="font-size:0.78rem; padding:0.4rem 0.55rem; border-radius:6px; background:var(--warna-permukaan-2);">
            <strong>Cek Balik Indonesia:</strong> "${escapeHtml(item.cekBalik?.ringkasIndonesia || '')}"
            ${item.cekBalik?.sesuaiMakna === false ? `<span style="color:#B91C1C; font-weight:700;"> · ${escapeHtml(item.cekBalik.catatan)}</span>` : ''}
          </div>

          ${altBtns ? `<div style="display:flex; gap:0.35rem; flex-wrap:wrap; align-items:center;"><span class="teks-sekunder" style="font-size:0.76rem;">Alternatif:</span>${altBtns}</div>` : ''}

          <div style="display:flex; gap:0.5rem; align-items:center; flex-wrap:wrap;">
            <select class="select" style="flex:1; min-width:190px;" data-suara-baris="${idx}">
              ${suaraOpsiHtml(item.suaraId || item.presetId || 'mas-bayu-santai')}
            </select>
            <button type="button" class="btn btn-kecil btn-utama" data-dengar-baris="${idx}">▶ Dengar Ulang</button>
            <button type="button" class="btn btn-kecil" data-cek-baris="${idx}">↻ Cek Balik & Durasi</button>
          </div>
        </article>`;
      })
      .join('');

    wadah.querySelectorAll('[data-edit-terj]').forEach((ta) => {
      ta.addEventListener('input', (e) => {
        hasilBarisList[Number(ta.dataset.editTerj)].teks = e.target.value;
      });
    });

    wadah.querySelectorAll('[data-alt]').forEach((b) => {
      b.addEventListener('click', () => {
        const [i, aIdx] = b.dataset.alt.split(':').map(Number);
        const altText = hasilBarisList[i]?.alternatif?.[aIdx];
        if (!altText) return;
        hasilBarisList[i].teks = altText;
        hasilBarisList[i].ragu = false;
        renderBarisTerjemahan();
      });
    });

    wadah.querySelectorAll('[data-padat]').forEach((b) => {
      b.addEventListener('click', () => {
        const i = Number(b.dataset.padat);
        const item = hasilBarisList[i];
        if (!item) return;
        item.teks = item.teksPadat;
        Object.assign(item, sesuaikanDurasiDubbing(item.teks, item.durasiTarget));
        renderBarisTerjemahan();
      });
    });

    wadah.querySelectorAll('[data-cek-baris]').forEach((b) => {
      b.addEventListener('click', () => {
        const i = Number(b.dataset.cekBaris);
        const item = hasilBarisList[i];
        const glos = parseGlosariumProyek(kontainer.querySelector('#dub-glosarium').value);
        item.cekBalik = cekBalikTerjemahan(item.sumber, item.teks, infoB.id, glos);
        Object.assign(item, sesuaikanDurasiDubbing(item.teks, item.durasiTarget));
        renderBarisTerjemahan();
      });
    });

    wadah.querySelectorAll('[data-suara-baris]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const idx = Number(sel.dataset.suaraBaris);
        const val = sel.value;
        const dariPustaka = [...(daftarPustaka.terpasang || []), ...(daftarPustaka.belum || [])].some((x) => x.id === val);
        if (dariPustaka) {
          hasilBarisList[idx].suaraId = val;
        } else {
          hasilBarisList[idx].suaraId = undefined;
          hasilBarisList[idx].presetId = val;
        }
      });
    });

    wadah.querySelectorAll('[data-dengar-baris]').forEach((b) => {
      b.addEventListener('click', async () => {
        const item = hasilBarisList[Number(b.dataset.dengarBaris)];
        if (!item) return;
        const teksBaca = infoB.id === 'Indonesia' ? normalisasiTeksIndonesia(item.teks) : item.teks;
        const ctx = pastikanAudioContext();
        const res = await ucapkanTeks(teksBaca, {
          suaraId: item.suaraId,
          presetId: item.presetId || 'mas-bayu-santai',
          lang: infoB.kodeBcp47,
          ctx,
          pakaiPustaka: true
        });
        if (res?.diganti && res?.alasan) {
          tampilkanToast(res.alasan, 'info');
        }
      });
    });
  };

  daftarProyek().then((list) => {
    daftarP = list;
    const sel = kontainer.querySelector('#dub-proyek');
    list.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.judul;
      sel.appendChild(opt);
    });
  });

  kontainer.querySelector('#dub-proyek').addEventListener('change', (e) => {
    proyekDipilih = daftarP.find((p) => p.id === e.target.value) || null;
    if (proyekDipilih) {
      kontainer.querySelector('#dub-sumber').value = proyekDipilih.scenes.map((s) => s.narasi).join('\n');
      kontainer.querySelector('#btn-terapkan-dub').disabled = false;
    } else {
      kontainer.querySelector('#btn-terapkan-dub').disabled = true;
    }
  });

  kontainer.querySelector('#dub-santai-sl').addEventListener('input', (e) => {
    kontainer.querySelector('#dub-santai-val').textContent = `${e.target.value}%`;
  });

  kontainer.querySelector('#btn-poles-lisan').addEventListener('click', async () => {
    const sumber = kontainer.querySelector('#dub-sumber').value.trim();
    if (!sumber) {
      tampilkanToast('Isi naskah sumber terlebih dahulu.', 'galat');
      return;
    }
    const gaya = kontainer.querySelector('#dub-gaya-lisan').value;
    const profilTokoh = kontainer.querySelector('#dub-profil-tokoh').value;
    const tingkatSantai = Number(kontainer.querySelector('#dub-santai-sl').value);
    simpanPreferensiGayaBahasa({ gaya, profilTokoh, tingkatSantai });

    const baris = sumber.split('\n').filter((x) => x.trim());
    const hasilBaris = [];
    for (const b of baris) {
      const r = await polesGayaBahasaLisan(b, { gaya, profilTokoh, tingkatSantai });
      hasilBaris.push(r.lisan);
    }
    kontainer.querySelector('#dub-lisan-asli').value = baris.join('\n');
    kontainer.querySelector('#dub-lisan-hasil').value = hasilBaris.join('\n');
    kontainer.querySelector('#dub-lisan-pratinjau').style.display = 'grid';
    kontainer.querySelector('#btn-pakai-lisan').disabled = false;
    tampilkanToast('Perbandingan Asli vs Naskah Lisan siap disunting!', 'sukses');
  });

  kontainer.querySelector('#btn-pakai-lisan').addEventListener('click', () => {
    const hasilLisan = kontainer.querySelector('#dub-lisan-hasil').value.trim();
    if (!hasilLisan) return;
    kontainer.querySelector('#dub-sumber').value = hasilLisan;
    tampilkanToast('Naskah Lisan diterapkan ke teks sumber.', 'sukses');
  });

  kontainer.querySelector('#btn-terjemahkan').addEventListener('click', async () => {
    const baris = kontainer.querySelector('#dub-sumber').value.split('\n').filter((b) => b.trim());
    if (!baris.length) {
      tampilkanToast('Isi teks narasi terlebih dahulu.', 'galat');
      return;
    }
    const res = await terjemahkanNaskahKontekstual(baris, {
      bahasaTarget: selBahasa.value,
      tingkatTutur: selTutur.value || undefined,
      gayaTerjemahan: kontainer.querySelector('#dub-gaya-terj').value,
      glosarium: kontainer.querySelector('#dub-glosarium').value,
      durasiAdegan: (proyekDipilih?.scenes || []).map((s) => s.durasi || 5)
    });

    const banner = kontainer.querySelector('#dub-banner-akurasi');
    banner.style.display = 'block';
    banner.textContent = res.pemberitahuanAkurasi;

    hasilBarisList = res.hasil.map((h, i) => ({
      ...h,
      suaraId: proyekDipilih?.scenes?.[i]?.audio?.suaraId,
      presetId: proyekDipilih?.scenes?.[i]?.audio?.presetId || 'mas-bayu-santai'
    }));
    renderBarisTerjemahan();
    tampilkanToast('Terjemahan kontekstual siap disunting!', 'sukses');
  });

  kontainer.querySelector('#btn-terapkan-dub').addEventListener('click', async () => {
    if (!proyekDipilih || !hasilBarisList.length) return;
    proyekDipilih.scenes.forEach((s, idx) => {
      if (hasilBarisList[idx]?.teks?.trim()) {
        s.narasi = hasilBarisList[idx].teks.trim();
        s.audio = {
          ...(s.audio || {}),
          suaraId: hasilBarisList[idx].suaraId || s.audio?.suaraId,
          presetId: hasilBarisList[idx].presetId || s.audio?.presetId || 'mas-bayu-santai'
        };
      }
    });
    proyekDipilih.timeline = bangkitkanTimelineDariProyek(proyekDipilih);
    await simpanProyek(proyekDipilih);
    tampilkanToast(`Terjemahan & pilihan suara disimpan ke "${proyekDipilih.judul}"!`, 'sukses');
  });

  return hentikanUcapan;
}
