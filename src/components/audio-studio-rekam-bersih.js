// UI Studio Rekaman Suara (48 kHz Mono WAV, Teleprompter, Uji Mikrofon 5s, Ulang Take maks 5, Efek Karakter)
// & Pembersih Audio (50 Hz Notch, Klik Mulut, Napas, De-Esser, 3 Preset EQ, Trim Hening 0.2-0.4s, Spektrum, A/B Sebelum/Sesudah)
import { EFEK_KARAKTER_REKAMAN } from '../lib/suara/pustaka.js';
import {
  mulaiRekamanMikrofon,
  daftarPerangkatMikrofon,
  ujiMikrofon5Detik,
  buatAudioNarasiSintetis
} from '../lib/suara/tts.js';
import {
  PRESET_EQ_PEMBERSIH,
  bersihkanAudioBuffer,
  hitungSpektrumSederhana,
  terapkanEfekKarakterBuffer
} from '../lib/suara/pembersih.js';
import { ekstrakPuncakGelombang } from '../lib/musik/sintesis.js';
import { pastikanAudioContext, audioBufferKeWavBlob } from '../lib/mixer.js';
import { ukurLoudnessLufs, SAMPLE_RATE_UTAMA } from '../lib/audio-mesin.js';
import { daftarProyek, simpanProyek } from '../lib/proyek.js';
import { simpanSatu, ambilSemua } from '../lib/storage.js';
import { bangkitkanTimelineDariProyek } from '../lib/timeline/model.js';
import { bersihkanNamaFile } from '../lib/ekspor/mesin.js';
import { tampilkanToast } from './toast.js';

function teksStatusLevel(status) {
  if (status === 'terlalu-pelan') return 'Terlalu pelan — dekatkan mikrofon';
  if (status === 'terlalu-keras') return 'Terlalu keras (pecah) — kecilkan volume/jarak';
  return 'Level suara bagus';
}

function warnaStatusLevel(status) {
  if (status === 'terlalu-pelan') return '#F59E0B';
  if (status === 'terlalu-keras') return '#DC2626';
  return '#16A34A';
}

export function renderRuangRekamSuara(kontainer, { unduhBlob, pasangAudioKeProyek }) {
  let perekam = null;
  let aktifUji = false;
  let proyekList = [];
  let proyekTerpilih = null;
  let sceneIndex = 0;
  let takeMap = new Map(); // key = `${proyekId}:${sceneIdx}` | 'bebas' -> array maks 5 take
  let takeAktifId = null;
  let tpTimer = null;
  let tpBerjalan = false;
  let tpLaju = 1.0;

  const kunciSesi = () => (proyekTerpilih ? `${proyekTerpilih.id}:${sceneIndex}` : 'bebas');
  const ambilTakesSesi = () => takeMap.get(kunciSesi()) || [];

  kontainer.innerHTML = `
    <div class="grid-2" style="align-items:start;">
      <div class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
        <h3>Studio Rekaman Suara 48 kHz Mono</h3>
        <p class="teks-sekunder" style="font-size:0.86rem;">Rekam hingga 5 take per adegan dengan teleprompter, uji mikrofon 5 detik, dan efek karakter alami langsung di browser.</p>

        <div class="grid-2">
          <div class="bidang">
            <label class="label-bidang" for="rekam-proyek">Proyek & Adegan Target</label>
            <select id="rekam-proyek" class="select">
              <option value="">Rekaman Bebas (Tanpa Proyek)</option>
            </select>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="rekam-scene">Pilih Adegan</label>
            <select id="rekam-scene" class="select" disabled>
              <option value="0">Adegan 1</option>
            </select>
          </div>
        </div>

        <div class="bidang">
          <label class="label-bidang" for="rekam-nama">Nama Rekaman</label>
          <input id="rekam-nama" class="input" value="Rekaman Narasi Adegan 1" />
        </div>

        <div style="padding:0.7rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2); display:flex; flex-direction:column; gap:0.55rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
            <label class="label-bidang" for="rekam-perangkat" style="margin:0;">Perangkat Mikrofon</label>
            <button type="button" class="btn btn-kecil" id="btn-segarkan-mik">↻ Muat Daftar Mikrofon</button>
          </div>
          <select id="rekam-perangkat" class="select">
            <option value="">Mikrofon Bawaan Sistem</option>
          </select>
          <div style="display:flex; gap:0.85rem; flex-wrap:wrap; font-size:0.82rem; font-weight:700;">
            <label style="display:flex; align-items:center; gap:0.35rem;"><input type="checkbox" id="chk-echo" checked /> Redam Gema (Echo Cancellation)</label>
            <label style="display:flex; align-items:center; gap:0.35rem;"><input type="checkbox" id="chk-noise" checked /> Redam Bising (Noise Suppression)</label>
            <label style="display:flex; align-items:center; gap:0.35rem;"><input type="checkbox" id="chk-agc" checked /> Penyeimbang Otomatis (Auto Gain)</label>
          </div>
        </div>

        <div class="bidang">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
            <label class="label-bidang" for="rekam-naskah-baca" style="margin:0;">Teleprompter Naskah</label>
            <div style="display:flex; align-items:center; gap:0.4rem; font-size:0.78rem;">
              <span>Laju: <strong id="tp-laju-val">1.0x</strong></span>
              <input id="sl-tp-laju" type="range" min="0.6" max="1.8" step="0.1" value="1" style="width:85px;" />
            </div>
          </div>
          <textarea id="rekam-naskah-baca" class="textarea" rows="3" placeholder="Tulis atau muat naskah adegan untuk dibaca saat merekam..."></textarea>
          <div id="tp-viewport" style="height:82px; overflow-y:auto; padding:0.55rem 0.7rem; border:2px solid var(--warna-garis); border-radius:8px; background:#FFFDF6; font-size:0.96rem; line-height:1.55;">
            <div id="tp-teks" style="padding:12px 0 42px 0;">Isi naskah di atas agar teleprompter bergulir otomatis sesuai laju bicara.</div>
          </div>
          <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-kecil" id="btn-tp-putar">▶ Gulir Teleprompter</button>
            <button type="button" class="btn btn-kecil" id="btn-tp-ulang">↺ Ke Awal</button>
          </div>
        </div>

        <div>
          <div style="display:flex; justify-content:space-between; font-size:0.8rem; margin-bottom:0.25rem; gap:0.5rem;">
            <span>Meter Level Mikrofon (48 kHz)</span>
            <span id="rekam-status" class="mono" style="font-weight:700;">Siap merekam</span>
          </div>
          <div style="height:14px; border:2px solid var(--warna-garis); border-radius:99px; overflow:hidden; background:var(--warna-permukaan-2);">
            <div id="rekam-meter-bar" style="height:100%; width:0%; background:#16A34A; transition:width 60ms;"></div>
          </div>
          <p id="rekam-indikator-level" class="teks-sekunder" style="font-size:0.78rem; margin-top:0.25rem;">Gunakan "Uji Mikrofon 5 Detik" untuk memastikan suara tidak terlalu pelan atau pecah.</p>
        </div>

        <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-utama" id="btn-mulai-rekam">🎙️ Rekam (Hitung 3s)</button>
          <button type="button" class="btn btn-bahaya" id="btn-henti-rekam" disabled>⏹ Hentikan</button>
          <button type="button" class="btn btn-sekunder" id="btn-uji-mik">🎧 Uji Mikrofon 5 Detik</button>
          <button type="button" class="btn btn-kecil" id="btn-buat-contoh-rekam">✨ Sampel Demo</button>
        </div>
      </div>

      <div class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
          <h3>Ulang Take (Maks 5 / Adegan)</h3>
          <span class="mono" id="rekam-take-hitung" style="font-size:0.8rem;">0/5 take</span>
        </div>

        <div id="rekam-takes-wadah" style="display:flex; flex-direction:column; gap:0.55rem;">
          <div class="keadaan-kosong" style="padding:1.1rem;">
            <p class="teks-sekunder" style="font-size:0.85rem;">Belum ada take untuk adegan ini. Rekam beberapa kali lalu pilih take terbaik.</p>
          </div>
        </div>

        <div id="rekam-panel-efek" style="display:none; padding:0.75rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2); flex-direction:column; gap:0.55rem;">
          <strong style="font-size:0.88rem;">Efek Karakter Pasca-Rekam</strong>
          <div style="display:flex; gap:0.45rem; flex-wrap:wrap; align-items:center;">
            <select id="rekam-efek-sel" class="select" style="flex:1; min-width:170px;">
              ${EFEK_KARAKTER_REKAMAN.map((e) => `<option value="${e.id}">${e.nama} — ${e.deskripsi}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-kecil btn-utama" id="btn-terapkan-efek">Terapkan Efek</button>
          </div>
          <div id="rekam-aksi-take-aktif" style="display:flex; gap:0.45rem; flex-wrap:wrap; margin-top:0.2rem;">
            <button type="button" class="btn btn-utama btn-kecil" id="btn-simpan-rek">💾 Simpan ke Gudang Aset</button>
            <button type="button" class="btn btn-sekunder btn-kecil" id="btn-pasang-ke-adegan">📌 Pakai di Adegan Ini</button>
            <button type="button" class="btn btn-kecil" id="btn-unduh-rek">⬇ Unduh .WAV</button>
          </div>
        </div>

        <div style="border-top:1px solid var(--warna-garis-halus); padding-top:0.75rem;">
          <strong style="font-size:0.88rem;">Rekaman Tersimpan di Gudang Aset</strong>
          <div id="rekam-aset-list" style="margin-top:0.5rem; display:flex; flex-direction:column; gap:0.4rem;"></div>
        </div>
      </div>
    </div>
  `;

  const bar = kontainer.querySelector('#rekam-meter-bar');
  const statusEl = kontainer.querySelector('#rekam-status');
  const levelInfoEl = kontainer.querySelector('#rekam-indikator-level');
  const btnMulai = kontainer.querySelector('#btn-mulai-rekam');
  const btnHenti = kontainer.querySelector('#btn-henti-rekam');
  const btnUji = kontainer.querySelector('#btn-uji-mik');
  const takesWadah = kontainer.querySelector('#rekam-takes-wadah');
  const panelEfek = kontainer.querySelector('#rekam-panel-efek');
  const asetEl = kontainer.querySelector('#rekam-aset-list');
  const tpViewport = kontainer.querySelector('#tp-viewport');
  const tpTeksEl = kontainer.querySelector('#tp-teks');
  const naskahTextarea = kontainer.querySelector('#rekam-naskah-baca');

  const muatPerangkatMic = async () => {
    const daftar = await daftarPerangkatMikrofon();
    const sel = kontainer.querySelector('#rekam-perangkat');
    const prev = sel.value;
    sel.innerHTML = '<option value="">Mikrofon Bawaan Sistem</option>';
    daftar.forEach((d) => {
      const opt = document.createElement('option');
      opt.value = d.deviceId;
      opt.textContent = d.label;
      sel.appendChild(opt);
    });
    if (prev) sel.value = prev;
  };

  const sinkronTeleprompter = () => {
    const teks = naskahTextarea.value.trim();
    tpTeksEl.textContent = teks || 'Isi naskah di atas agar teleprompter bergulir otomatis sesuai laju bicara.';
  };

  const hentiTeleprompter = () => {
    tpBerjalan = false;
    if (tpTimer) clearInterval(tpTimer);
    tpTimer = null;
    kontainer.querySelector('#btn-tp-putar').textContent = '▶ Gulir Teleprompter';
  };

  const mulaiTeleprompter = () => {
    hentiTeleprompter();
    tpBerjalan = true;
    kontainer.querySelector('#btn-tp-putar').textContent = '⏸ Jeda Teleprompter';
    tpTimer = setInterval(() => {
      if (!tpBerjalan) return;
      tpViewport.scrollTop += 1.15 * tpLaju;
      if (tpViewport.scrollTop + tpViewport.clientHeight >= tpViewport.scrollHeight - 2) {
        hentiTeleprompter();
      }
    }, 45);
  };

  const ambilOpsiMic = () => ({
    deviceId: kontainer.querySelector('#rekam-perangkat').value || undefined,
    echoCancellation: kontainer.querySelector('#chk-echo').checked,
    noiseSuppression: kontainer.querySelector('#chk-noise').checked,
    autoGainControl: kontainer.querySelector('#chk-agc').checked
  });

  const renderTakes = () => {
    const daftar = ambilTakesSesi();
    kontainer.querySelector('#rekam-take-hitung').textContent = `${daftar.length}/5 take`;

    if (!daftar.length) {
      takesWadah.innerHTML = `
        <div class="keadaan-kosong" style="padding:1.1rem;">
          <p class="teks-sekunder" style="font-size:0.85rem;">Belum ada take untuk adegan ini. Klik "Rekam" atau buat sampel demo.</p>
        </div>`;
      panelEfek.style.display = 'none';
      return;
    }

    if (!daftar.some((t) => t.id === takeAktifId)) {
      takeAktifId = daftar[daftar.length - 1].id;
    }

    takesWadah.innerHTML = daftar
      .map((t, idx) => {
        const dipilih = t.id === takeAktifId;
        const bars = (t.gelombang || [])
          .map((v) => `<div style="flex:1; height:${Math.max(12, v * 100)}%; background:${dipilih ? 'var(--warna-aksen)' : 'var(--warna-aksen-2)'}; border-radius:2px;"></div>`)
          .join('');
        return `
          <div style="padding:0.6rem; border:2px solid ${dipilih ? 'var(--warna-aksen)' : 'var(--warna-garis)'}; border-radius:10px; background:${dipilih ? '#FFFBEB' : 'var(--warna-permukaan-2)'}; display:flex; flex-direction:column; gap:0.4rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
              <strong style="font-size:0.85rem;">Take #${idx + 1} · ${t.label}</strong>
              <span class="mono" style="font-size:0.74rem;">Efek: ${t.efekNama || 'Asli'}</span>
            </div>
            <div style="display:flex; align-items:flex-end; gap:2px; height:28px;">${bars}</div>
            <audio controls src="${t.url}" style="width:100%; height:32px;"></audio>
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; flex-wrap:wrap;">
              <span class="teks-sekunder" style="font-size:0.75rem;">${t.diagnostikText || '48 kHz Mono WAV'}</span>
              <button type="button" class="btn btn-kecil ${dipilih ? 'btn-utama' : ''}" data-pilih-take="${t.id}">
                ${dipilih ? '✓ Take Terbaik Aktif' : 'Pilih Take Ini'}
              </button>
            </div>
          </div>`;
      })
      .join('');

    takesWadah.querySelectorAll('[data-pilih-take]').forEach((b) => {
      b.addEventListener('click', () => {
        takeAktifId = b.dataset.pilihTake;
        const aktif = ambilTakesSesi().find((t) => t.id === takeAktifId);
        if (aktif) kontainer.querySelector('#rekam-efek-sel').value = aktif.efekId || 'asli';
        renderTakes();
      });
    });

    const aktif = daftar.find((t) => t.id === takeAktifId);
    if (aktif) kontainer.querySelector('#rekam-efek-sel').value = aktif.efekId || 'asli';
    panelEfek.style.display = 'flex';
  };

  const tambahTake = async (blob, label) => {
    const ctx = pastikanAudioContext();
    let gelombang = new Array(32).fill(0.25);
    if (ctx) {
      try {
        const decoded = await ctx.decodeAudioData(blob.slice(0).arrayBuffer ? await blob.arrayBuffer() : await new Response(blob).arrayBuffer());
        gelombang = ekstrakPuncakGelombang(decoded, 32);
      } catch {}
    }
    const kunci = kunciSesi();
    const lama = takeMap.get(kunci) || [];
    if (lama.length >= 5) {
      const dibuang = lama.shift();
      if (dibuang?.url) URL.revokeObjectURL(dibuang.url);
    }
    const diag = blob.diagnostik;
    const id = `tk_${Date.now().toString(36)}`;
    const baru = {
      id,
      label,
      blobAsli: blob,
      blobAktif: blob,
      url: URL.createObjectURL(blob),
      gelombang,
      efekId: 'asli',
      efekNama: 'Asli (Alami)',
      diagnostikText: diag ? `${teksStatusLevel(diag.status)} (puncak ${(diag.puncak * 100).toFixed(0)}%)` : '48 kHz Mono WAV'
    };
    lama.push(baru);
    takeMap.set(kunci, lama);
    takeAktifId = id;
    renderTakes();
  };

  const muatAsetAudio = async () => {
    const semua = (await ambilSemua('aset')).filter((a) => a.jenis === 'audio');
    asetEl.innerHTML = semua.length
      ? semua
          .slice(-6)
          .reverse()
          .map(
            (a) => `<div style="display:flex; justify-content:space-between; align-items:center; font-size:0.82rem; padding:0.4rem 0.6rem; border:1px solid var(--warna-garis); border-radius:8px;">
              <span>🎙️ ${a.nama} (${Math.round((a.ukuran || 0) / 1024)} KB)</span>
              <button type="button" class="btn btn-kecil" data-pasang-rek="${a.id}" data-nama-rek="${a.nama}">Pakai</button>
            </div>`
          )
          .join('')
      : '<span class="teks-sekunder" style="font-size:0.82rem;">Belum ada rekaman tersimpan.</span>';

    asetEl.querySelectorAll('[data-pasang-rek]').forEach((b) => {
      b.addEventListener('click', () =>
        pasangAudioKeProyek({ jenis: 'rekaman', nama: b.dataset.namaRek, asetId: b.dataset.pasangRek })
      );
    });
  };

  daftarProyek().then((list) => {
    proyekList = list;
    const selP = kontainer.querySelector('#rekam-proyek');
    list.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.judul;
      selP.appendChild(opt);
    });
  });

  const sinkronAdeganProyek = () => {
    const selS = kontainer.querySelector('#rekam-scene');
    if (!proyekTerpilih) {
      selS.innerHTML = '<option value="0">Bebas</option>';
      selS.disabled = true;
      renderTakes();
      return;
    }
    selS.disabled = false;
    selS.innerHTML = (proyekTerpilih.scenes || [])
      .map((s, idx) => `<option value="${idx}">Adegan ${idx + 1} (${s.durasi}s)</option>`)
      .join('');
    sceneIndex = 0;
    const sc = proyekTerpilih.scenes?.[0];
    if (sc) {
      naskahTextarea.value = sc.narasi || '';
      kontainer.querySelector('#rekam-nama').value = `${proyekTerpilih.judul} — Adegan 1`;
      sinkronTeleprompter();
    }
    renderTakes();
  };

  kontainer.querySelector('#rekam-proyek').addEventListener('change', (e) => {
    proyekTerpilih = proyekList.find((p) => p.id === e.target.value) || null;
    sinkronAdeganProyek();
  });

  kontainer.querySelector('#rekam-scene').addEventListener('change', (e) => {
    sceneIndex = Number(e.target.value || 0);
    const sc = proyekTerpilih?.scenes?.[sceneIndex];
    if (sc) {
      naskahTextarea.value = sc.narasi || '';
      kontainer.querySelector('#rekam-nama').value = `${proyekTerpilih.judul} — Adegan ${sceneIndex + 1}`;
      sinkronTeleprompter();
    }
    renderTakes();
  });

  naskahTextarea.addEventListener('input', sinkronTeleprompter);
  kontainer.querySelector('#sl-tp-laju').addEventListener('input', (e) => {
    tpLaju = Number(e.target.value);
    kontainer.querySelector('#tp-laju-val').textContent = `${tpLaju.toFixed(1)}x`;
  });
  kontainer.querySelector('#btn-tp-putar').addEventListener('click', () => {
    if (tpBerjalan) hentiTeleprompter();
    else mulaiTeleprompter();
  });
  kontainer.querySelector('#btn-tp-ulang').addEventListener('click', () => {
    hentiTeleprompter();
    tpViewport.scrollTop = 0;
  });
  kontainer.querySelector('#btn-segarkan-mik').addEventListener('click', async () => {
    await muatPerangkatMic();
    tampilkanToast('Daftar perangkat mikrofon diperbarui.');
  });

  btnUji.addEventListener('click', async () => {
    if (aktifUji || perekam) return;
    aktifUji = true;
    btnUji.disabled = true;
    btnMulai.disabled = true;
    statusEl.textContent = 'Menguji mikrofon 5 detik... Bicara normal';
    try {
      const res = await ujiMikrofon5Detik(ambilOpsiMic(), ({ level, status }) => {
        const pct = Math.min(100, Math.round(level * 220));
        bar.style.width = `${pct}%`;
        bar.style.background = warnaStatusLevel(status);
        levelInfoEl.textContent = teksStatusLevel(status);
      });
      const pesan = teksStatusLevel(res.diagnostik.status);
      statusEl.textContent = `Hasil Uji: ${pesan}`;
      levelInfoEl.textContent = `Uji 5 detik selesai · Puncak ${(res.diagnostik.puncak * 100).toFixed(0)}% · ${pesan}`;
      tampilkanToast(`Uji mikrofon selesai: ${pesan}`, res.diagnostik.status === 'ideal' ? 'sukses' : 'info');
      await muatPerangkatMic();
    } catch (err) {
      statusEl.textContent = 'Mikrofon tidak tersedia';
      tampilkanToast(err.message, 'galat');
    } finally {
      bar.style.width = '0%';
      aktifUji = false;
      btnUji.disabled = false;
      btnMulai.disabled = false;
    }
  });

  btnMulai.addEventListener('click', async () => {
    btnMulai.disabled = true;
    btnUji.disabled = true;
    for (let d = 3; d >= 1; d--) {
      statusEl.textContent = `Mulai dalam ${d}...`;
      await new Promise((r) => setTimeout(r, 700));
    }
    try {
      statusEl.textContent = 'Merekam 48 kHz Mono...';
      btnHenti.disabled = false;
      tpViewport.scrollTop = 0;
      if (naskahTextarea.value.trim()) mulaiTeleprompter();
      perekam = await mulaiRekamanMikrofon((lvl, stLevel) => {
        const pct = Math.min(100, Math.round(lvl * 220));
        bar.style.width = `${pct}%`;
        bar.style.background = warnaStatusLevel(stLevel);
        levelInfoEl.textContent = teksStatusLevel(stLevel);
      }, ambilOpsiMic());
    } catch (err) {
      hentiTeleprompter();
      statusEl.textContent = 'Mikrofon tidak tersedia';
      btnMulai.disabled = false;
      btnUji.disabled = false;
      btnHenti.disabled = true;
      tampilkanToast(err.message, 'galat');
    }
  });

  btnHenti.addEventListener('click', async () => {
    if (!perekam) return;
    hentiTeleprompter();
    const blob = await perekam.hentikan();
    perekam = null;
    btnHenti.disabled = true;
    btnMulai.disabled = false;
    btnUji.disabled = false;
    bar.style.width = '0%';
    statusEl.textContent = 'Take tersimpan';
    await tambahTake(blob, kontainer.querySelector('#rekam-nama').value.trim() || 'Rekaman Suara');
    await muatPerangkatMic();
  });

  kontainer.querySelector('#btn-buat-contoh-rekam').addEventListener('click', async () => {
    const OfflineAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const ctx = new OfflineAC(1, SAMPLE_RATE_UTAMA * 3, SAMPLE_RATE_UTAMA);
    const buf = buatAudioNarasiSintetis(ctx, 3, 'mas-bayu-santai');
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start();
    const rendered = await ctx.startRendering();
    const wav = audioBufferKeWavBlob(rendered);
    await tambahTake(wav, 'Sampel Narasi 48 kHz (3s)');
    statusEl.textContent = 'Sampel siap';
  });

  kontainer.querySelector('#btn-terapkan-efek').addEventListener('click', async () => {
    const aktif = ambilTakesSesi().find((t) => t.id === takeAktifId);
    if (!aktif) return;
    const efekId = kontainer.querySelector('#rekam-efek-sel').value;
    const infoEfek = EFEK_KARAKTER_REKAMAN.find((e) => e.id === efekId) || EFEK_KARAKTER_REKAMAN[0];
    const ctx = pastikanAudioContext();
    if (!ctx) return;

    const ab = await aktif.blobAsli.arrayBuffer();
    const decoded = await ctx.decodeAudioData(ab.slice(0));
    const hasilBuf = efekId === 'asli' ? decoded : terapkanEfekKarakterBuffer(ctx, decoded, efekId);
    const wav = audioBufferKeWavBlob(hasilBuf);
    if (aktif.url) URL.revokeObjectURL(aktif.url);
    aktif.blobAktif = wav;
    aktif.url = URL.createObjectURL(wav);
    aktif.gelombang = ekstrakPuncakGelombang(hasilBuf, 32);
    aktif.efekId = efekId;
    aktif.efekNama = infoEfek.nama;
    renderTakes();
    tampilkanToast(`Efek karakter "${infoEfek.nama}" diterapkan!`, 'sukses');
  });

  kontainer.querySelector('#btn-simpan-rek').addEventListener('click', async () => {
    const aktif = ambilTakesSesi().find((t) => t.id === takeAktifId);
    if (!aktif) return;
    const nama = kontainer.querySelector('#rekam-nama').value.trim() || aktif.label || 'Rekaman Narasi';
    const id = `rek_${Date.now().toString(36)}`;
    await simpanSatu('aset', {
      id,
      jenis: 'audio',
      nama,
      data: await aktif.blobAktif.arrayBuffer(),
      ukuran: aktif.blobAktif.size
    });
    tampilkanToast('Take terbaik disimpan ke Gudang Aset!', 'sukses');
    muatAsetAudio();
  });

  kontainer.querySelector('#btn-pasang-ke-adegan').addEventListener('click', async () => {
    const aktif = ambilTakesSesi().find((t) => t.id === takeAktifId);
    if (!aktif) return;
    const nama = kontainer.querySelector('#rekam-nama').value.trim() || 'Rekaman Adegan';
    const id = `rek_${Date.now().toString(36)}`;
    await simpanSatu('aset', {
      id,
      jenis: 'audio',
      nama,
      data: await aktif.blobAktif.arrayBuffer(),
      ukuran: aktif.blobAktif.size
    });
    if (proyekTerpilih && proyekTerpilih.scenes?.[sceneIndex]) {
      proyekTerpilih.scenes[sceneIndex].audio = {
        ...(proyekTerpilih.scenes[sceneIndex].audio || {}),
        sumber: 'rekaman',
        rekamanId: id
      };
      proyekTerpilih.timeline = bangkitkanTimelineDariProyek(proyekTerpilih);
      await simpanProyek(proyekTerpilih);
      tampilkanToast(`Take dipasang ke "${proyekTerpilih.judul}" Adegan ${sceneIndex + 1}!`, 'sukses');
    } else {
      pasangAudioKeProyek({ jenis: 'rekaman', nama, asetId: id });
    }
    muatAsetAudio();
  });

  kontainer.querySelector('#btn-unduh-rek').addEventListener('click', () => {
    const aktif = ambilTakesSesi().find((t) => t.id === takeAktifId);
    if (!aktif) return;
    unduhBlob(aktif.blobAktif, `${bersihkanNamaFile(kontainer.querySelector('#rekam-nama').value)}.wav`);
  });

  muatPerangkatMic();
  muatAsetAudio();

  return () => {
    hentiTeleprompter();
    for (const arr of takeMap.values()) {
      arr.forEach((t) => {
        if (t.url) URL.revokeObjectURL(t.url);
      });
    }
  };
}

export function renderPembersihAudio(kontainer, { unduhBlob }) {
  let bufferAsli = null;
  let bufferBersih = null;
  let urlBersih = null;
  let asetAudioList = [];
  let sumberPutarAktif = null;

  const hentiPutar = () => {
    if (sumberPutarAktif) {
      try { sumberPutarAktif.stop(); } catch {}
      try { sumberPutarAktif.disconnect(); } catch {}
      sumberPutarAktif = null;
    }
  };

  kontainer.innerHTML = `
    <div class="grid-2" style="align-items:start;">
      <div class="kartu" style="display:flex; flex-direction:column; gap:0.8rem;">
        <h3>Pembersih Audio Cerdas (48 kHz)</h3>
        <p class="teks-sekunder" style="font-size:0.85rem;">Hilangkan dengung listrik 50 Hz, desis, klik mulut, napas keras, sibilan huruf "s", dan rapikan jeda napas natural 0,2–0,4 detik.</p>

        <div class="grid-2">
          <div class="bidang">
            <label class="label-bidang" for="bersih-file">Unggah Berkas Audio</label>
            <input id="bersih-file" class="input" type="file" accept="audio/*" />
          </div>
          <div class="bidang">
            <label class="label-bidang" for="bersih-aset">Atau Pilih dari Gudang Aset</label>
            <select id="bersih-aset" class="select">
              <option value="">-- Pilih rekaman tersimpan --</option>
            </select>
          </div>
        </div>
        <button type="button" class="btn btn-kecil" id="btn-sampel-kotor">🧪 Muat Contoh Audio Bernoise (50 Hz + Klik)</button>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.45rem; font-size:0.82rem; font-weight:700;">
          <label style="display:flex; align-items:center; gap:0.4rem;"><input type="checkbox" id="chk-dengung" checked /> Redam Dengung 50 Hz</label>
          <label style="display:flex; align-items:center; gap:0.4rem;"><input type="checkbox" id="chk-desis" checked /> Kurangi Desis Adaptif</label>
          <label style="display:flex; align-items:center; gap:0.4rem;"><input type="checkbox" id="chk-klik" checked /> Hapus Klik Mulut</label>
          <label style="display:flex; align-items:center; gap:0.4rem;"><input type="checkbox" id="chk-napas" checked /> Redam Napas Keras</label>
          <label style="display:flex; align-items:center; gap:0.4rem;"><input type="checkbox" id="chk-deesser" checked /> De-Esser ("s" tajam)</label>
          <label style="display:flex; align-items:center; gap:0.4rem;"><input type="checkbox" id="chk-kompresor" checked /> Kompresor Lembut</label>
        </div>

        <div class="bidang">
          <label class="label-bidang" for="sel-eq">Equalizer Vokal Otomatis</label>
          <select id="sel-eq" class="select">
            ${PRESET_EQ_PEMBERSIH.map((p) => `<option value="${p.id}">${p.nama} — ${p.deskripsi}</option>`).join('')}
          </select>
        </div>

        <div style="padding:0.65rem; border:1px solid var(--warna-garis); border-radius:8px; background:var(--warna-permukaan-2); display:flex; flex-direction:column; gap:0.45rem;">
          <label style="display:flex; align-items:center; gap:0.45rem; font-weight:700; font-size:0.84rem;">
            <input type="checkbox" id="chk-trim" checked /> Pemotong Hening Pintar (Sisakan Jeda Napas Natural)
          </label>
          <div style="display:flex; align-items:center; gap:0.5rem; font-size:0.8rem;">
            <span>Sisa Jeda Napas: <strong id="val-jeda-napas">0.28s</strong></span>
            <input id="sl-jeda-napas" type="range" min="0.20" max="0.40" step="0.02" value="0.28" style="flex:1;" />
          </div>
          <label style="display:flex; align-items:center; gap:0.45rem; font-weight:700; font-size:0.84rem;">
            <input type="checkbox" id="chk-normal" checked /> Normalisasi Loudness -16 LUFS & Limiter
          </label>
        </div>

        <button type="button" class="btn btn-utama" id="btn-proses-bersih" disabled>✨ Bersihkan Audio (Web Worker)</button>
      </div>

      <div class="kartu" style="display:flex; flex-direction:column; gap:0.8rem;">
        <h3>Perbandingan Sebelum / Sesudah & Spektrum</h3>
        <div>
          <span class="teks-sekunder" style="font-size:0.78rem;">Bentuk Gelombang Aktif</span>
          <div id="wadah-wave-bersih" style="display:flex; align-items:flex-end; gap:3px; height:72px; padding:0.45rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2); margin-top:0.2rem;">
            <span class="teks-sekunder" style="font-size:0.82rem; margin:auto;">Muat berkas audio untuk melihat gelombang.</span>
          </div>
        </div>

        <div>
          <span class="teks-sekunder" style="font-size:0.78rem;">Grafik Spektrum Frekuensi (Rendah → Tinggi)</span>
          <div id="wadah-spektrum-bersih" style="display:flex; align-items:flex-end; gap:3px; height:64px; padding:0.45rem; border:1px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2); margin-top:0.2rem;">
            <span class="teks-sekunder" style="font-size:0.8rem; margin:auto;">Spektrum muncul setelah audio dimuat.</span>
          </div>
        </div>

        <div id="wadah-ab-bersih" style="display:none; gap:0.45rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-kecil" id="btn-dengar-sebelum">🔊 Dengar Sebelum</button>
          <button type="button" class="btn btn-utama btn-kecil" id="btn-dengar-sesudah">✨ Dengar Sesudah</button>
          <button type="button" class="btn btn-kecil" id="btn-henti-ab">⏹ Henti</button>
        </div>

        <div id="wadah-hasil-bersih"></div>
      </div>
    </div>
  `;

  const gambarVisual = (bufAsli, bufHasil = null) => {
    const target = bufHasil || bufAsli;
    const puncak = ekstrakPuncakGelombang(target, 42);
    kontainer.querySelector('#wadah-wave-bersih').innerHTML = puncak
      .map((v) => `<div style="flex:1; height:${Math.max(8, v * 100)}%; background:${bufHasil ? 'var(--warna-aksen-2)' : 'var(--warna-aksen)'}; border-radius:3px;"></div>`)
      .join('');

    const spekAsli = hitungSpektrumSederhana(bufAsli.getChannelData(0), bufAsli.sampleRate, 20);
    const spekHasil = bufHasil ? hitungSpektrumSederhana(bufHasil.getChannelData(0), bufHasil.sampleRate, 20) : null;
    kontainer.querySelector('#wadah-spektrum-bersih').innerHTML = spekAsli
      .map((v, i) => {
        const tinggiSetelah = spekHasil ? spekHasil[i] : v;
        return `<div style="flex:1; display:flex; align-items:flex-end; gap:1px; height:100%;">
          <div style="flex:1; height:${Math.max(6, v * 100)}%; background:#94A3B8; opacity:${bufHasil ? 0.5 : 0.9}; border-radius:2px;" title="Sebelum"></div>
          ${bufHasil ? `<div style="flex:1; height:${Math.max(6, tinggiSetelah * 100)}%; background:#2A9D8F; border-radius:2px;" title="Sesudah"></div>` : ''}
        </div>`;
      })
      .join('');

    kontainer.querySelector('#btn-proses-bersih').disabled = false;
  };

  ambilSemua('aset').then((semua) => {
    asetAudioList = semua.filter((a) => a.jenis === 'audio' && a.data);
    const sel = kontainer.querySelector('#bersih-aset');
    asetAudioList.forEach((a) => {
      const opt = document.createElement('option');
      opt.value = a.id;
      opt.textContent = a.nama;
      sel.appendChild(opt);
    });
  });

  kontainer.querySelector('#bersih-aset').addEventListener('change', async (e) => {
    const aset = asetAudioList.find((a) => a.id === e.target.value);
    if (!aset?.data) return;
    const ctx = pastikanAudioContext();
    bufferAsli = await ctx.decodeAudioData(aset.data.slice(0));
    bufferBersih = null;
    kontainer.querySelector('#wadah-ab-bersih').style.display = 'none';
    gambarVisual(bufferAsli);
    tampilkanToast(`"${aset.nama}" dimuat.`);
  });

  kontainer.querySelector('#bersih-file').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ctx = pastikanAudioContext();
    bufferAsli = await ctx.decodeAudioData(await file.arrayBuffer());
    bufferBersih = null;
    kontainer.querySelector('#wadah-ab-bersih').style.display = 'none';
    gambarVisual(bufferAsli);
  });

  kontainer.querySelector('#sl-jeda-napas').addEventListener('input', (e) => {
    kontainer.querySelector('#val-jeda-napas').textContent = `${Number(e.target.value).toFixed(2)}s`;
  });

  kontainer.querySelector('#btn-sampel-kotor').addEventListener('click', () => {
    const ctx = pastikanAudioContext();
    const sr = ctx.sampleRate || SAMPLE_RATE_UTAMA;
    const buf = ctx.createBuffer(1, sr * 3, sr);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const t = i / sr;
      const suara = t > 0.55 && t < 2.4 ? Math.sin(2 * Math.PI * 195 * t) * 0.24 : 0;
      const klik = Math.abs(t - 0.85) < 0.0004 || Math.abs(t - 1.7) < 0.0004 ? 0.65 : 0;
      const dengung = Math.sin(2 * Math.PI * 50 * t) * 0.09 + (Math.random() * 2 - 1) * 0.025;
      d[i] = Math.max(-0.98, Math.min(0.98, suara + dengung + klik));
    }
    bufferAsli = buf;
    bufferBersih = null;
    kontainer.querySelector('#wadah-ab-bersih').style.display = 'none';
    gambarVisual(buf);
    tampilkanToast('Contoh audio bernoise 50 Hz + klik mulut dimuat.');
  });

  kontainer.querySelector('#btn-proses-bersih').addEventListener('click', async () => {
    if (!bufferAsli) return;
    const btn = kontainer.querySelector('#btn-proses-bersih');
    btn.disabled = true;
    btn.textContent = 'Memproses audio...';
    try {
      const ctx = pastikanAudioContext();
      const lufsAwal = ukurLoudnessLufs(bufferAsli.getChannelData(0));
      bufferBersih = await bersihkanAudioBuffer(ctx, bufferAsli, {
        kurangiDengung: kontainer.querySelector('#chk-dengung').checked,
        kurangiDesis: kontainer.querySelector('#chk-desis').checked,
        hilangkanKlik: kontainer.querySelector('#chk-klik').checked,
        kurangiNapas: kontainer.querySelector('#chk-napas').checked,
        deEsser: kontainer.querySelector('#chk-deesser').checked,
        kompresor: kontainer.querySelector('#chk-kompresor').checked,
        presetEq: kontainer.querySelector('#sel-eq').value,
        potongHening: kontainer.querySelector('#chk-trim').checked,
        jedaNapasDetik: Number(kontainer.querySelector('#sl-jeda-napas').value),
        normalisasi: kontainer.querySelector('#chk-normal').checked
      });
      const lufsAkhir = ukurLoudnessLufs(bufferBersih.getChannelData(0));
      gambarVisual(bufferAsli, bufferBersih);
      kontainer.querySelector('#wadah-ab-bersih').style.display = 'flex';

      const wav = audioBufferKeWavBlob(bufferBersih);
      if (urlBersih) URL.revokeObjectURL(urlBersih);
      urlBersih = URL.createObjectURL(wav);

      const box = kontainer.querySelector('#wadah-hasil-bersih');
      box.innerHTML = `
        <div style="padding:0.6rem; border:1px solid var(--warna-garis); border-radius:8px; background:var(--warna-permukaan-2); font-size:0.84rem;">
          <strong>Audio Dibersihkan (${bufferBersih.duration.toFixed(2)}s · ${bufferBersih.sampleRate} Hz)</strong>
          <div class="mono" style="font-size:0.78rem; margin-top:0.2rem;">Loudness: ${lufsAwal} LUFS → ${lufsAkhir} LUFS (Target -16 LUFS)</div>
        </div>
        <audio controls src="${urlBersih}" style="width:100%; margin:0.45rem 0;"></audio>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-utama btn-kecil" id="dl-wav-bersih">⬇ Unduh .WAV 48 kHz</button>
          <button type="button" class="btn btn-sekunder btn-kecil" id="sv-aset-bersih">💾 Simpan ke Aset</button>
        </div>
      `;
      box.querySelector('#dl-wav-bersih').addEventListener('click', () => unduhBlob(wav, 'audio-bersih-48khz.wav'));
      box.querySelector('#sv-aset-bersih').addEventListener('click', async () => {
        await simpanSatu('aset', {
          id: `rek_${Date.now().toString(36)}`,
          jenis: 'audio',
          nama: 'Audio Dibersihkan (-16 LUFS)',
          data: await wav.arrayBuffer(),
          ukuran: wav.size
        });
        tampilkanToast('Audio bersih disimpan ke Gudang Aset!', 'sukses');
      });
    } finally {
      btn.disabled = false;
      btn.textContent = '✨ Bersihkan Audio (Web Worker)';
    }
  });

  const putarBufferAB = (buf) => {
    hentiPutar();
    const ctx = pastikanAudioContext();
    if (!ctx || !buf) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(ctx.currentTime + 0.02);
    sumberPutarAktif = src;
  };

  kontainer.querySelector('#btn-dengar-sebelum').addEventListener('click', () => putarBufferAB(bufferAsli));
  kontainer.querySelector('#btn-dengar-sesudah').addEventListener('click', () => putarBufferAB(bufferBersih));
  kontainer.querySelector('#btn-henti-ab').addEventListener('click', hentiPutar);

  return () => {
    hentiPutar();
    if (urlBersih) URL.revokeObjectURL(urlBersih);
  };
}
