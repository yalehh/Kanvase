// Delapan Tool Aktif Suara & Subtitle: Ruang Rekam, Pembersih Audio, Gudang SFX, Pencampur Musik, Penerjemah & Dubbing, Meja Subtitle, Editor SRT, Video Lirik
import { DAFTAR_PRESET_SUARA, estimasiDurasiNarasi, normalisasiTeksIndonesia } from '../../lib/suara/pustaka.js';
import { ucapkanTeks, hentikanUcapan, mulaiRekamanMikrofon, daftarSuaraBrowser, buatAudioNarasiSintetis } from '../../lib/suara/tts.js';
import { DAFTAR_TRACK_MUSIK, KELOMPOK_MOOD_MUSIK } from '../../lib/musik/pustaka.js';
import { DAFTAR_EFEK_SUARA, KELOMPOK_SFX, buatBufferMusik, buatBufferEfek, ekstrakPuncakGelombang } from '../../lib/musik/sintesis.js';
import { pastikanAudioContext, audioBufferKeWavBlob } from '../../lib/mixer.js';
import {
  DAFTAR_GAYA_SUBTITLE,
  KELOMPOK_GAYA_SUBTITLE,
  DAFTAR_FONT_SUBTITLE,
  pecahTeksKeSegmen,
  eksporKeSrt,
  eksporKeVtt,
  parseSrtKeSegmen,
  kumpulkanSemuaSegmenProyek
} from '../../lib/subtitle/gaya.js';
import { panggilAI } from '../../lib/ai.js';
import { daftarProyek, simpanProyek, buatId } from '../../lib/proyek.js';
import { simpanSatu, ambilSemua } from '../../lib/storage.js';
import { bangkitkanTimelineDariProyek } from '../../lib/timeline/model.js';
import { bersihkanNamaFile } from '../../lib/ekspor/mesin.js';
import { bukaModal } from '../../components/modal.js';
import { tampilkanToast } from '../../components/toast.js';

function unduhBlob(blob, namaFile) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = namaFile;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function pasangAudioKeProyek({ jenis, nama, asetId, sfxId, trackId }) {
  const list = await daftarProyek();
  if (!list.length) {
    tampilkanToast('Buat proyek terlebih dahulu agar bisa memasang audio.', 'galat');
    return;
  }
  const box = document.createElement('div');
  box.style.display = 'flex';
  box.style.flexDirection = 'column';
  box.style.gap = '0.55rem';
  box.innerHTML = list
    .slice(0, 6)
    .map(
      (p) =>
        `<button type="button" class="btn" data-pid="${p.id}" style="justify-content:space-between;"><span>${p.judul}</span><span>Pasang →</span></button>`
    )
    .join('');

  const tutup = bukaModal({ judul: `Pasang ${nama || 'Audio'} ke Proyek`, isiNode: box, lebarMaks: 460 });
  box.querySelectorAll('[data-pid]').forEach((b) => {
    b.addEventListener('click', async () => {
      const p = list.find((x) => x.id === b.dataset.pid);
      if (!p) return;
      if (jenis === 'musik') {
        p.audio.musik = { ...(p.audio.musik || {}), trackId: trackId || p.audio.musik?.trackId, uploadId: asetId || null };
      } else if (jenis === 'sfx') {
        p.audio.efek.push({ id: buatId('ef'), sfxId, waktu: 0.5, volume: 0.85 });
      } else if (jenis === 'rekaman' && p.scenes[0]) {
        p.scenes[0].audio = { ...(p.scenes[0].audio || {}), sumber: 'rekaman', rekamanId: asetId };
      }
      p.timeline = bangkitkanTimelineDariProyek(p);
      await simpanProyek(p);
      tutup();
      tampilkanToast(`Berhasil dipasang ke "${p.judul}"!`, 'sukses');
    });
  });
}

export function renderToolSuaraSubtitle(kontainer, toolId) {
  if (toolId === 'ruang-rekam-suara') {
    let perekam = null;
    let rekamanBlob = null;
    let rekamanUrl = null;
    let levelAktif = 0;

    kontainer.innerHTML = `
      <div class="grid-2" style="align-items:start;">
        <div class="kartu" style="display:flex; flex-direction:column; gap:0.9rem;">
          <h3>Studio Rekaman Suara Lokal</h3>
          <p class="teks-sekunder" style="font-size:0.875rem;">Rekam narasi suaramu langsung di browser tanpa unggah ke server. Hitung mundur 3 detik sebelum merekam.</p>

          <div class="bidang">
            <label class="label-bidang" for="rekam-nama">Nama Rekaman</label>
            <input id="rekam-nama" class="input" value="Rekaman Narasi Baru" />
          </div>

          <div class="bidang">
            <label class="label-bidang" for="rekam-naskah-baca">Contekan Naskah Saat Membaca</label>
            <textarea id="rekam-naskah-baca" class="textarea" rows="3" placeholder="Tulis atau tempel naskah untuk dibaca saat merekam..."></textarea>
          </div>

          <div>
            <div style="display:flex; justify-content:space-between; font-size:0.8rem; margin-bottom:0.25rem;">
              <span>Meter Kekuatan Suara</span>
              <span id="rekam-status" class="mono">Siap merekam</span>
            </div>
            <div style="height:14px; border:2px solid var(--warna-garis); border-radius:99px; overflow:hidden; background:var(--warna-permukaan-2);">
              <div id="rekam-meter-bar" style="height:100%; width:0%; background:var(--warna-aksen-2); transition:width 60ms;"></div>
            </div>
          </div>

          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-utama" id="btn-mulai-rekam">🎙️ Mulai Rekam (Hitung 3s)</button>
            <button type="button" class="btn btn-bahaya" id="btn-henti-rekam" disabled>⏹ Hentikan</button>
            <button type="button" class="btn btn-kecil" id="btn-buat-contoh-rekam">✨ Buat Sampel Audio Demo</button>
          </div>
        </div>

        <div class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
          <h3>Hasil & Penyimpanan</h3>
          <div id="rekam-hasil-wadah" class="keadaan-kosong" style="padding:1.5rem;">
            <p class="teks-sekunder">Belum ada rekaman sesi ini. Klik "Mulai Rekam" atau buat sampel audio demo.</p>
          </div>
          <div style="border-top:1px solid var(--warna-garis-halus); padding-top:0.75rem;">
            <strong style="font-size:0.88rem;">Daftar Rekaman Tersimpan di Gudang Aset</strong>
            <div id="rekam-aset-list" style="margin-top:0.5rem; display:flex; flex-direction:column; gap:0.4rem;"></div>
          </div>
        </div>
      </div>
    `;

    const bar = kontainer.querySelector('#rekam-meter-bar');
    const statusEl = kontainer.querySelector('#rekam-status');
    const btnMulai = kontainer.querySelector('#btn-mulai-rekam');
    const btnHenti = kontainer.querySelector('#btn-henti-rekam');
    const hasilEl = kontainer.querySelector('#rekam-hasil-wadah');
    const asetEl = kontainer.querySelector('#rekam-aset-list');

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

    const tampilkanHasilBlob = (blob, label) => {
      rekamanBlob = blob;
      if (rekamanUrl) URL.revokeObjectURL(rekamanUrl);
      rekamanUrl = URL.createObjectURL(blob);
      hasilEl.className = '';
      hasilEl.style = 'display:flex; flex-direction:column; gap:0.65rem;';
      hasilEl.innerHTML = `
        <strong>${label}</strong>
        <audio controls src="${rekamanUrl}" style="width:100%;"></audio>
        <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-utama btn-kecil" id="btn-simpan-rek">💾 Simpan ke Gudang Aset</button>
          <button type="button" class="btn btn-sekunder btn-kecil" id="btn-unduh-rek">⬇ Unduh Audio</button>
        </div>
      `;
      hasilEl.querySelector('#btn-simpan-rek').addEventListener('click', async () => {
        const nama = kontainer.querySelector('#rekam-nama').value.trim() || 'Rekaman Narasi';
        const id = `rek_${Date.now().toString(36)}`;
        await simpanSatu('aset', { id, jenis: 'audio', nama, data: await rekamanBlob.arrayBuffer(), ukuran: rekamanBlob.size });
        tampilkanToast('Rekaman disimpan ke Gudang Aset!', 'sukses');
        muatAsetAudio();
      });
      hasilEl.querySelector('#btn-unduh-rek').addEventListener('click', () => {
        unduhBlob(rekamanBlob, `${bersihkanNamaFile(kontainer.querySelector('#rekam-nama').value)}.wav`);
      });
    };

    btnMulai.addEventListener('click', async () => {
      btnMulai.disabled = true;
      for (let d = 3; d >= 1; d--) {
        statusEl.textContent = `Mulai dalam ${d}...`;
        await new Promise((r) => setTimeout(r, 700));
      }
      try {
        statusEl.textContent = 'Merekam...';
        btnHenti.disabled = false;
        perekam = await mulaiRekamanMikrofon((lvl) => {
          levelAktif = Math.min(100, Math.round(lvl * 220));
          bar.style.width = `${levelAktif}%`;
        });
      } catch (err) {
        statusEl.textContent = 'Mikrofon tidak tersedia';
        btnMulai.disabled = false;
        btnHenti.disabled = true;
        tampilkanToast(err.message, 'galat');
      }
    });

    btnHenti.addEventListener('click', async () => {
      if (!perekam) return;
      const blob = await perekam.hentikan();
      perekam = null;
      btnHenti.disabled = true;
      btnMulai.disabled = false;
      bar.style.width = '0%';
      statusEl.textContent = 'Selesai merekam';
      tampilkanHasilBlob(blob, 'Rekaman Suara Baru');
    });

    kontainer.querySelector('#btn-buat-contoh-rekam').addEventListener('click', async () => {
      const ctx = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 44100 * 3, 44100);
      const buf = buatAudioNarasiSintetis(ctx, 3, 'narator-hangat');
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start();
      const rendered = await ctx.startRendering();
      const wav = audioBufferKeWavBlob(rendered);
      tampilkanHasilBlob(wav, 'Sampel Narasi Sintetis (3 detik WAV)');
      statusEl.textContent = 'Sampel siap';
    });

    muatAsetAudio();
    return () => {
      if (rekamanUrl) URL.revokeObjectURL(rekamanUrl);
    };
  }

  if (toolId === 'pembersih-audio') {
    let bufferAsli = null;
    let bufferBersih = null;
    let urlBersih = null;

    kontainer.innerHTML = `
      <div class="grid-2" style="align-items:start;">
        <div class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
          <h3>Pembersih & Perapi Audio</h3>
          <p class="teks-sekunder" style="font-size:0.85rem;">Kurangi dengung frekuensi rendah, ratakan kekerasan suara (normalisasi), dan potong hening berlebih secara lokal.</p>

          <div class="bidang">
            <label class="label-bidang" for="bersih-file">Unggah Berkas Audio (WAV/MP3/WebM)</label>
            <input id="bersih-file" class="input" type="file" accept="audio/*" />
          </div>
          <button type="button" class="btn btn-kecil" id="btn-sampel-kotor">🧪 Muat Contoh Audio Bernoise</button>

          <label style="display:flex; align-items:center; gap:0.5rem; font-weight:700; font-size:0.875rem;">
            <input type="checkbox" id="chk-highpass" checked /> Pangkas Dengung Bawah (High-pass 85 Hz)
          </label>
          <label style="display:flex; align-items:center; gap:0.5rem; font-weight:700; font-size:0.875rem;">
            <input type="checkbox" id="chk-normal" checked /> Normalisasi Puncak (-1 dB)
          </label>
          <label style="display:flex; align-items:center; gap:0.5rem; font-weight:700; font-size:0.875rem;">
            <input type="checkbox" id="chk-trim" checked /> Potong Hening Awal & Akhir
          </label>

          <button type="button" class="btn btn-utama" id="btn-proses-bersih" disabled>✨ Bersihkan Audio</button>
        </div>

        <div class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
          <h3>Gelombang & Hasil</h3>
          <div id="wadah-wave-bersih" style="display:flex; align-items:flex-end; gap:3px; height:80px; padding:0.5rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2);">
            <span class="teks-sekunder" style="font-size:0.82rem; margin:auto;">Muat berkas audio untuk melihat gelombang.</span>
          </div>
          <div id="wadah-hasil-bersih"></div>
        </div>
      </div>
    `;

    const gambarGelombang = (buf) => {
      const puncak = ekstrakPuncakGelombang(buf, 40);
      kontainer.querySelector('#wadah-wave-bersih').innerHTML = puncak
        .map((v) => `<div style="flex:1; height:${Math.max(8, v * 100)}%; background:var(--warna-aksen-2); border-radius:3px;"></div>`)
        .join('');
      kontainer.querySelector('#btn-proses-bersih').disabled = false;
    };

    kontainer.querySelector('#bersih-file').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const ctx = pastikanAudioContext();
      bufferAsli = await ctx.decodeAudioData(await file.arrayBuffer());
      gambarGelombang(bufferAsli);
    });

    kontainer.querySelector('#btn-sampel-kotor').addEventListener('click', () => {
      const ctx = pastikanAudioContext();
      const sr = ctx.sampleRate;
      const buf = ctx.createBuffer(1, sr * 3, sr);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) {
        const t = i / sr;
        const suara = t > 0.4 && t < 2.5 ? Math.sin(2 * Math.PI * 190 * t) * 0.25 : 0;
        const dengung = Math.sin(2 * Math.PI * 50 * t) * 0.08 + (Math.random() * 2 - 1) * 0.02;
        d[i] = suara + dengung;
      }
      bufferAsli = buf;
      gambarGelombang(buf);
      tampilkanToast('Contoh audio dengan dengung 50Hz dimuat.');
    });

    kontainer.querySelector('#btn-proses-bersih').addEventListener('click', async () => {
      if (!bufferAsli) return;
      const hp = kontainer.querySelector('#chk-highpass').checked;
      const norm = kontainer.querySelector('#chk-normal').checked;
      const trim = kontainer.querySelector('#chk-trim').checked;

      const sr = bufferAsli.sampleRate;
      const off = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, bufferAsli.length, sr);
      const src = off.createBufferSource();
      src.buffer = bufferAsli;
      if (hp) {
        const flt = off.createBiquadFilter();
        flt.type = 'highpass';
        flt.frequency.value = 85;
        src.connect(flt);
        flt.connect(off.destination);
      } else {
        src.connect(off.destination);
      }
      src.start();
      let res = await off.startRendering();
      let arr = res.getChannelData(0);

      if (trim) {
        let awal = 0;
        let akhir = arr.length - 1;
        while (awal < akhir && Math.abs(arr[awal]) < 0.03) awal++;
        while (akhir > awal && Math.abs(arr[akhir]) < 0.03) akhir--;
        arr = arr.slice(Math.max(0, awal - 800), Math.min(arr.length, akhir + 800));
      }

      if (norm) {
        let maks = 0.001;
        for (let i = 0; i < arr.length; i++) maks = Math.max(maks, Math.abs(arr[i]));
        const sk = 0.89 / maks;
        for (let i = 0; i < arr.length; i++) arr[i] *= sk;
      }

      const finalBuf = off.createBuffer(1, Math.max(1000, arr.length), sr);
      finalBuf.copyToChannel(arr, 0);
      bufferBersih = finalBuf;
      gambarGelombang(bufferBersih);

      const wav = audioBufferKeWavBlob(bufferBersih);
      if (urlBersih) URL.revokeObjectURL(urlBersih);
      urlBersih = URL.createObjectURL(wav);

      const box = kontainer.querySelector('#wadah-hasil-bersih');
      box.innerHTML = `
        <strong>Audio Sudah Dibersihkan (${(bufferBersih.duration).toFixed(2)}s)</strong>
        <audio controls src="${urlBersih}" style="width:100%; margin:0.5rem 0;"></audio>
        <div style="display:flex; gap:0.5rem;">
          <button type="button" class="btn btn-utama btn-kecil" id="dl-wav-bersih">⬇ Unduh .WAV</button>
          <button type="button" class="btn btn-sekunder btn-kecil" id="sv-aset-bersih">💾 Simpan ke Aset</button>
        </div>
      `;
      box.querySelector('#dl-wav-bersih').addEventListener('click', () => unduhBlob(wav, 'audio-bersih.wav'));
      box.querySelector('#sv-aset-bersih').addEventListener('click', async () => {
        await simpanSatu('aset', { id: `rek_${Date.now().toString(36)}`, jenis: 'audio', nama: 'Audio Dibersihkan', data: await wav.arrayBuffer(), ukuran: wav.size });
        tampilkanToast('Audio bersih disimpan ke Gudang Aset!', 'sukses');
      });
    });

    return () => {
      if (urlBersih) URL.revokeObjectURL(urlBersih);
    };
  }

  if (toolId === 'gudang-efek-suara') {
    let kelompok = 'Semua';
    let cari = '';
    let pitch = 1;
    let durasiFaktor = 1;

    kontainer.innerHTML = `
      <div class="kartu" style="margin-bottom:1.25rem; display:flex; flex-direction:column; gap:0.75rem;">
        <div class="grid-3">
          <div class="bidang">
            <label class="label-bidang" for="sfx-cari">Cari 84 Efek Suara</label>
            <input id="sfx-cari" class="input" type="search" placeholder="Ketik: boing, hujan, laser, klik..." />
          </div>
          <div class="bidang">
            <label class="label-bidang" for="sfx-kelompok">Kategori</label>
            <select id="sfx-kelompok" class="select">
              ${KELOMPOK_SFX.map((k) => `<option value="${k}">${k}</option>`).join('')}
            </select>
          </div>
          <div class="bidang">
            <label class="label-bidang">Nada (<span id="sfx-pitch-val">1.0</span>x) & Durasi (<span id="sfx-dur-val">1.0</span>x)</label>
            <div style="display:flex; gap:0.4rem;">
              <input id="sfx-pitch" type="range" min="0.5" max="1.8" step="0.1" value="1" style="flex:1;" />
              <input id="sfx-dur" type="range" min="0.5" max="2" step="0.1" value="1" style="flex:1;" />
            </div>
          </div>
        </div>
      </div>
      <div id="grid-sfx" class="grid-3"></div>
    `;

    const renderGrid = () => {
      const q = cari.trim().toLowerCase();
      const daftar = DAFTAR_EFEK_SUARA.filter(
        (s) => (kelompok === 'Semua' || s.kelompok === kelompok) && (!q || s.nama.toLowerCase().includes(q) || s.kelompok.toLowerCase().includes(q))
      );
      const grid = kontainer.querySelector('#grid-sfx');
      grid.innerHTML = daftar
        .map(
          (s) => `
        <article class="kartu" style="padding:0.9rem; display:flex; flex-direction:column; gap:0.5rem;">
          <div class="meta-teks"><span>${s.kelompok}</span><span>${s.durasiDefault}s</span></div>
          <strong>${s.nama}</strong>
          <div style="display:flex; gap:0.4rem; margin-top:auto;">
            <button type="button" class="btn btn-kecil" data-sfx-main="${s.id}">▶ Putar</button>
            <button type="button" class="btn btn-kecil btn-utama" data-sfx-pakai="${s.id}">+ Pasang</button>
          </div>
        </article>
      `
        )
        .join('');

      grid.querySelectorAll('[data-sfx-main]').forEach((b) => {
        b.addEventListener('click', () => {
          const sfx = DAFTAR_EFEK_SUARA.find((x) => x.id === b.dataset.sfxMain);
          const ctx = pastikanAudioContext();
          if (!ctx || !sfx) return;
          const src = ctx.createBufferSource();
          src.buffer = buatBufferEfek(ctx, sfx.id, { pitch, durasi: sfx.durasiDefault * durasiFaktor });
          src.connect(ctx.destination);
          src.start();
        });
      });

      grid.querySelectorAll('[data-sfx-pakai]').forEach((b) => {
        b.addEventListener('click', () => {
          const sfx = DAFTAR_EFEK_SUARA.find((x) => x.id === b.dataset.sfxPakai);
          pasangAudioKeProyek({ jenis: 'sfx', nama: sfx?.nama, sfxId: b.dataset.sfxPakai });
        });
      });
    };

    kontainer.querySelector('#sfx-cari').addEventListener('input', (e) => { cari = e.target.value; renderGrid(); });
    kontainer.querySelector('#sfx-kelompok').addEventListener('change', (e) => { kelompok = e.target.value; renderGrid(); });
    kontainer.querySelector('#sfx-pitch').addEventListener('input', (e) => {
      pitch = Number(e.target.value);
      kontainer.querySelector('#sfx-pitch-val').textContent = pitch.toFixed(1);
    });
    kontainer.querySelector('#sfx-dur').addEventListener('input', (e) => {
      durasiFaktor = Number(e.target.value);
      kontainer.querySelector('#sfx-dur-val').textContent = durasiFaktor.toFixed(1);
    });

    renderGrid();
    return;
  }

  if (toolId === 'pencampur-musik') {
    let mood = 'Semua';
    let terpilih = DAFTAR_TRACK_MUSIK[0];
    let bpmEdit = terpilih.bpm;
    let kunciEdit = 0;
    let nodePutar = null;

    kontainer.innerHTML = `
      <div class="grid-2" style="align-items:start;">
        <div class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
            <h3>104 Musik Prosedural</h3>
            <label class="btn btn-kecil" style="cursor:pointer;">
              📁 Unggah Audio Sendiri
              <input id="musik-upload-input" type="file" accept="audio/*" hidden />
            </label>
          </div>
          <select id="musik-mood-sel" class="select">
            ${KELOMPOK_MOOD_MUSIK.map((m) => `<option value="${m}">${m}</option>`).join('')}
          </select>
          <div id="daftar-musik-list" style="display:flex; flex-direction:column; gap:0.4rem; max-height:380px; overflow-y:auto;"></div>
        </div>

        <div class="kartu" id="panel-editor-musik" style="display:flex; flex-direction:column; gap:0.85rem;"></div>
      </div>
    `;

    const hentiMusik = () => {
      if (nodePutar) {
        try { nodePutar.stop(); } catch {}
        nodePutar = null;
      }
    };

    const renderDaftar = () => {
      const list = DAFTAR_TRACK_MUSIK.filter((t) => mood === 'Semua' || t.mood === mood);
      const wadah = kontainer.querySelector('#daftar-musik-list');
      wadah.innerHTML = list
        .map(
          (t) => `
        <button type="button" class="btn ${terpilih.id === t.id ? 'btn-sorot' : ''}" data-pilih-track="${t.id}" style="justify-content:space-between;">
          <span>${t.nama}</span>
          <span class="mono" style="font-size:0.76rem;">${t.bpm} BPM · ${t.skala}</span>
        </button>
      `
        )
        .join('');
      wadah.querySelectorAll('[data-pilih-track]').forEach((b) => {
        b.addEventListener('click', () => {
          terpilih = DAFTAR_TRACK_MUSIK.find((x) => x.id === b.dataset.pilihTrack) || DAFTAR_TRACK_MUSIK[0];
          bpmEdit = terpilih.bpm;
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
          <h3 style="margin-top:0.4rem;">${terpilih.nama}</h3>
          <p class="teks-sekunder mono" style="font-size:0.8rem;">Tangga Nada: ${terpilih.skala} · Instrumen: ${terpilih.instrumen}</p>
        </div>

        <div class="bidang">
          <label class="label-bidang">Tempo BPM: <span id="val-bpm">${bpmEdit}</span></label>
          <input id="sl-bpm" type="range" min="60" max="155" value="${bpmEdit}" />
        </div>
        <div class="bidang">
          <label class="label-bidang">Geser Kunci Nada (Semitone): <span id="val-kunci">${kunciEdit}</span></label>
          <input id="sl-kunci" type="range" min="-6" max="6" value="${kunciEdit}" />
        </div>

        <div id="wave-musik" style="display:flex; align-items:flex-end; gap:3px; height:64px; padding:0.4rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2);"></div>

        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-utama" id="btn-main-musik">▶ Putar 8 Detik</button>
          <button type="button" class="btn" id="btn-stop-musik">⏹ Henti</button>
          <button type="button" class="btn btn-sekunder" id="btn-pakai-musik">+ Pasang ke Proyek</button>
          <button type="button" class="btn" id="btn-unduh-musik">⬇ Unduh .WAV</button>
        </div>
      `;

      const gambarWave = () => {
        const ctx = pastikanAudioContext();
        if (!ctx) return;
        const buf = buatBufferMusik(ctx, terpilih.id, 8, { bpm: bpmEdit, kunciNada: kunciEdit });
        const peaks = ekstrakPuncakGelombang(buf, 36);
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
      panel.querySelector('#btn-main-musik').addEventListener('click', () => {
        hentiMusik();
        const ctx = pastikanAudioContext();
        if (!ctx) return;
        const src = ctx.createBufferSource();
        src.buffer = buatBufferMusik(ctx, terpilih.id, 8, { bpm: bpmEdit, kunciNada: kunciEdit });
        src.connect(ctx.destination);
        src.start();
        nodePutar = src;
      });
      panel.querySelector('#btn-stop-musik').addEventListener('click', hentiMusik);
      panel.querySelector('#btn-pakai-musik').addEventListener('click', () => {
        pasangAudioKeProyek({ jenis: 'musik', nama: terpilih.nama, trackId: terpilih.id });
      });
      panel.querySelector('#btn-unduh-musik').addEventListener('click', async () => {
        const ctx = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 44100 * 10, 44100);
        const buf = buatBufferMusik(ctx, terpilih.id, 10, { bpm: bpmEdit, kunciNada: kunciEdit });
        unduhBlob(audioBufferKeWavBlob(buf), `${terpilih.id}.wav`);
      });
    };

    kontainer.querySelector('#musik-mood-sel').addEventListener('change', (e) => {
      mood = e.target.value;
      renderDaftar();
    });

    kontainer.querySelector('#musik-upload-input').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const id = `mus_${Date.now().toString(36)}`;
      await simpanSatu('aset', { id, jenis: 'audio', nama: f.name, data: await f.arrayBuffer(), ukuran: f.size });
      tampilkanToast(`"${f.name}" disimpan ke Gudang Aset!`, 'sukses');
      pasangAudioKeProyek({ jenis: 'musik', nama: f.name, asetId: id });
    });

    renderDaftar();
    renderEditor();
    return hentiMusik;
  }

  if (toolId === 'penerjemah-dubbing') {
    kontainer.innerHTML = `
      <div class="kartu" style="display:flex; flex-direction:column; gap:1rem;">
        <h3>Penerjemah Naskah & Dubbing</h3>
        <div class="grid-2">
          <div class="bidang">
            <label class="label-bidang" for="dub-proyek">Muat Narasi dari Proyek (Opsional)</label>
            <select id="dub-proyek" class="select"><option value="">-- Ketik manual di bawah --</option></select>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="dub-bahasa">Bahasa / Gaya Target</label>
            <select id="dub-bahasa" class="select">
              <option value="Inggris">Bahasa Inggris (English)</option>
              <option value="Basa Jawa">Basa Jawa (Ngoko Alus)</option>
              <option value="Basa Sunda">Basa Sunda</option>
              <option value="Bahasa Baku">Bahasa Indonesia Baku</option>
              <option value="Bahasa Santai">Bahasa Indonesia Santai</option>
            </select>
          </div>
        </div>

        <div class="grid-2">
          <div class="bidang">
            <label class="label-bidang" for="dub-sumber">Teks Narasi Asli (per baris = per adegan)</label>
            <textarea id="dub-sumber" class="textarea" rows="6" placeholder="Tulis kalimat narasi di sini..."></textarea>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="dub-hasil">Hasil Terjemahan</label>
            <textarea id="dub-hasil" class="textarea" rows="6" placeholder="Hasil terjemahan akan muncul di sini..."></textarea>
          </div>
        </div>

        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-utama" id="btn-terjemahkan">🌐 Terjemahkan Narasi</button>
          <button type="button" class="btn" id="btn-dengar-dub">▶ Pratinjau Suara Hasil</button>
          <button type="button" class="btn btn-sekunder" id="btn-terapkan-dub" disabled>Simpan Terjemahan ke Proyek</button>
        </div>
      </div>
    `;

    let daftarP = [];
    let proyekDipilih = null;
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

    kontainer.querySelector('#btn-terjemahkan').addEventListener('click', async () => {
      const baris = kontainer.querySelector('#dub-sumber').value.split('\n').filter((b) => b.trim());
      if (!baris.length) {
        tampilkanToast('Isi teks narasi terlebih dahulu.', 'galat');
        return;
      }
      const bahasaTarget = kontainer.querySelector('#dub-bahasa').value;
      const res = await panggilAI({
        sistem: 'Kamu penerjemah naskah video pendek yang menjaga ritme bicara alami.',
        pengguna: `Terjemahkan baris berikut ke ${bahasaTarget}: ${JSON.stringify(baris)}`,
        format: 'terjemahan',
        konteks: {
          bahasaTarget,
          scenes: baris.map((n, i) => ({ id: proyekDipilih?.scenes?.[i]?.id || `s_${i}`, narasi: n }))
        }
      });
      kontainer.querySelector('#dub-hasil').value = (res.data?.terjemahan || []).map((t) => t.teks).join('\n');
      tampilkanToast('Terjemahan selesai dibuat!', 'sukses');
    });

    kontainer.querySelector('#btn-dengar-dub').addEventListener('click', () => {
      const teks = kontainer.querySelector('#dub-hasil').value || kontainer.querySelector('#dub-sumber').value;
      ucapkanTeks(normalisasiTeksIndonesia(teks), { presetId: 'narator-hangat' });
    });

    kontainer.querySelector('#btn-terapkan-dub').addEventListener('click', async () => {
      if (!proyekDipilih) return;
      const hasilBaris = kontainer.querySelector('#dub-hasil').value.split('\n');
      proyekDipilih.scenes.forEach((s, idx) => {
        if (hasilBaris[idx]?.trim()) s.narasi = hasilBaris[idx].trim();
      });
      proyekDipilih.timeline = bangkitkanTimelineDariProyek(proyekDipilih);
      await simpanProyek(proyekDipilih);
      tampilkanToast(`Narasi "${proyekDipilih.judul}" diperbarui!`, 'sukses');
    });
    return hentikanUcapan;
  }

  if (toolId === 'meja-subtitle') {
    let kelompok = 'Semua';
    let gayaDipilih = DAFTAR_GAYA_SUBTITLE[0];
    let posisi = 'bawah';
    let tampilZonaAman = true;
    let teksContoh = 'Jangan lewatkan trik hemat waktu 30% ini!';

    kontainer.innerHTML = `
      <div class="grid-2" style="align-items:start;">
        <div class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
          <h3>52 Gaya Subtitle Siap Pakai</h3>
          <select id="sub-kelompok" class="select">
            ${KELOMPOK_GAYA_SUBTITLE.map((k) => `<option value="${k}">${k}</option>`).join('')}
          </select>
          <div class="bidang">
            <label class="label-bidang" for="sub-teks-contoh">Teks Pratinjau</label>
            <input id="sub-teks-contoh" class="input" value="${teksContoh}" />
          </div>
          <div class="grid-2">
            <div class="bidang">
              <label class="label-bidang" for="sub-posisi">Posisi</label>
              <select id="sub-posisi" class="select">
                <option value="bawah" selected>Bawah</option>
                <option value="tengah">Tengah</option>
                <option value="atas">Atas</option>
              </select>
            </div>
            <label style="display:flex; align-items:center; gap:0.4rem; margin-top:1.4rem; font-size:0.84rem; font-weight:700;">
              <input type="checkbox" id="sub-zona" checked /> Tampilkan Zona Aman
            </label>
          </div>
          <div id="daftar-gaya-sub" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); gap:0.5rem; max-height:320px; overflow-y:auto;"></div>
        </div>

        <div class="kartu" style="display:flex; flex-direction:column; align-items:center; gap:0.85rem;">
          <h3>Pratinjau 9:16</h3>
          <div id="kanvas-meja-sub" style="position:relative; width:270px; height:480px; border:2px solid var(--warna-garis); border-radius:14px; overflow:hidden; background:linear-gradient(160deg, #1F7A8C, #2B2622); display:flex; flex-direction:column; align-items:center; justify-content:flex-end; padding:1rem;"></div>
          <button type="button" class="btn btn-utama" id="btn-terapkan-gaya-sub">Pasang Gaya ke Proyek</button>
        </div>
      </div>
    `;

    const renderPratinjau = () => {
      const box = kontainer.querySelector('#kanvas-meja-sub');
      const align = posisi === 'atas' ? 'flex-start' : posisi === 'tengah' ? 'center' : 'flex-end';
      box.style.justifyContent = align;
      const seg = pecahTeksKeSegmen(teksContoh, 0, 4, 4)[0];
      const kataHtml = (seg?.kataList || [])
        .map(
          (k) =>
            `<span style="color:${k.kunci ? gayaDipilih.warnaKunci : gayaDipilih.warnaTeks};">${k.kata}</span>`
        )
        .join(' ');

      box.innerHTML = `
        ${
          tampilZonaAman
            ? `<div style="position:absolute; inset:0; pointer-events:none;">
                <div style="position:absolute; right:8px; bottom:90px; width:36px; height:160px; border:1px dashed rgba(255,255,255,0.55); border-radius:8px; display:flex; align-items:center; justify-content:center; color:#fff; font-size:0.65rem; writing-mode:vertical-rl;">Ikon Sosial</div>
                <div style="position:absolute; left:10px; right:10px; bottom:10px; height:52px; border:1px dashed rgba(255,255,255,0.55); border-radius:8px; color:rgba(255,255,255,0.8); font-size:0.68rem; display:flex; align-items:center; justify-content:center;">Zona Caption Platform</div>
              </div>`
            : ''
        }
        <div style="margin:${posisi === 'bawah' ? '0 0 72px 0' : posisi === 'atas' ? '40px 0 0 0' : '0'}; padding:0.45rem 0.75rem; border-radius:10px; background:${gayaDipilih.warnaLatar}; font-family:'${gayaDipilih.font}', sans-serif; font-weight:${gayaDipilih.tebal}; font-size:1.15rem; text-align:center; text-shadow:${gayaDipilih.warnaGaris !== 'transparent' ? `0 2px 0 ${gayaDipilih.warnaGaris}` : 'none'}; max-width:92%; z-index:2;">
          ${kataHtml}
        </div>
      `;
    };

    const renderDaftar = () => {
      const daftar = DAFTAR_GAYA_SUBTITLE.filter((g) => kelompok === 'Semua' || g.kelompok === kelompok);
      const wadah = kontainer.querySelector('#daftar-gaya-sub');
      wadah.innerHTML = daftar
        .map(
          (g) => `
        <button type="button" class="btn btn-kecil ${gayaDipilih.id === g.id ? 'btn-sorot' : ''}" data-gaya-sub="${g.id}" style="flex-direction:column; align-items:flex-start; text-align:left;">
          <span style="font-size:0.78rem;">${g.nama}</span>
          <span class="teks-sekunder" style="font-size:0.68rem;">${g.font} · ${g.kelompok}</span>
        </button>
      `
        )
        .join('');
      wadah.querySelectorAll('[data-gaya-sub]').forEach((b) => {
        b.addEventListener('click', () => {
          gayaDipilih = DAFTAR_GAYA_SUBTITLE.find((x) => x.id === b.dataset.gayaSub) || DAFTAR_GAYA_SUBTITLE[0];
          renderDaftar();
          renderPratinjau();
        });
      });
    };

    kontainer.querySelector('#sub-kelompok').addEventListener('change', (e) => { kelompok = e.target.value; renderDaftar(); });
    kontainer.querySelector('#sub-teks-contoh').addEventListener('input', (e) => { teksContoh = e.target.value; renderPratinjau(); });
    kontainer.querySelector('#sub-posisi').addEventListener('change', (e) => { posisi = e.target.value; renderPratinjau(); });
    kontainer.querySelector('#sub-zona').addEventListener('change', (e) => { tampilZonaAman = e.target.checked; renderPratinjau(); });

    kontainer.querySelector('#btn-terapkan-gaya-sub').addEventListener('click', async () => {
      const list = await daftarProyek();
      if (!list.length) {
        tampilkanToast('Buat proyek terlebih dahulu untuk memasang gaya subtitle.', 'galat');
        return;
      }
      const p = list[0];
      p.subtitle.gayaDefault = gayaDipilih.id;
      p.subtitle.posisi = posisi;
      await simpanProyek(p);
      tampilkanToast(`Gaya "${gayaDipilih.nama}" dipasang ke "${p.judul}"!`, 'sukses');
    });

    renderDaftar();
    renderPratinjau();
    return;
  }

  if (toolId === 'editor-srt') {
    let segmen = [
      { mulai: 0, selesai: 2.5, teks: 'Tahukah kamu kebiasaan kecil ini sangat membantu?' },
      { mulai: 2.5, selesai: 5.5, teks: 'Cukup siapkan catatan harian selama 5 menit setiap pagi.' }
    ];

    kontainer.innerHTML = `
      <div class="kartu" style="display:flex; flex-direction:column; gap:0.9rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
          <h3>Editor Subtitle SRT & VTT</h3>
          <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
            <label class="btn btn-kecil" style="cursor:pointer;">
              📂 Impor .SRT / .VTT
              <input id="srt-impor-file" type="file" accept=".srt,.vtt,.txt" hidden />
            </label>
            <button type="button" class="btn btn-kecil" id="srt-muat-proyek">📥 Muat dari Proyek Terakhir</button>
            <button type="button" class="btn btn-kecil" id="srt-geser-maju">+0.5s Semua</button>
            <button type="button" class="btn btn-kecil" id="srt-geser-mundur">-0.5s Semua</button>
          </div>
        </div>

        <div id="srt-tabel-wadah" style="display:flex; flex-direction:column; gap:0.5rem;"></div>

        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-kecil" id="srt-tambah-baris">+ Tambah Segmen</button>
          <button type="button" class="btn btn-utama btn-kecil" id="srt-ekspor-srt">⬇ Unduh .SRT</button>
          <button type="button" class="btn btn-sekunder btn-kecil" id="srt-ekspor-vtt">⬇ Unduh .VTT</button>
        </div>
      </div>
    `;

    const renderTabel = () => {
      const wadah = kontainer.querySelector('#srt-tabel-wadah');
      wadah.innerHTML = segmen
        .map(
          (s, idx) => `
        <div style="display:grid; grid-template-columns:80px 80px 1fr auto; gap:0.45rem; align-items:center;">
          <input type="number" step="0.1" min="0" class="input" data-srt-mulai="${idx}" value="${s.mulai.toFixed(1)}" aria-label="Waktu mulai baris ${idx + 1}" />
          <input type="number" step="0.1" min="0" class="input" data-srt-selesai="${idx}" value="${s.selesai.toFixed(1)}" aria-label="Waktu selesai baris ${idx + 1}" />
          <input type="text" class="input" data-srt-teks="${idx}" value="${s.teks.replace(/"/g, '')}" aria-label="Teks subtitle baris ${idx + 1}" />
          <button type="button" class="btn btn-kecil btn-bahaya" data-srt-hapus="${idx}" aria-label="Hapus baris">✕</button>
        </div>
      `
        )
        .join('');

      wadah.querySelectorAll('[data-srt-mulai]').forEach((i) =>
        i.addEventListener('change', (e) => { segmen[Number(i.dataset.srtMulai)].mulai = Math.max(0, Number(e.target.value)); })
      );
      wadah.querySelectorAll('[data-srt-selesai]').forEach((i) =>
        i.addEventListener('change', (e) => { segmen[Number(i.dataset.srtSelesai)].selesai = Math.max(0, Number(e.target.value)); })
      );
      wadah.querySelectorAll('[data-srt-teks]').forEach((i) =>
        i.addEventListener('input', (e) => { segmen[Number(i.dataset.srtTeks)].teks = e.target.value; })
      );
      wadah.querySelectorAll('[data-srt-hapus]').forEach((b) =>
        b.addEventListener('click', () => { segmen.splice(Number(b.dataset.srtHapus), 1); renderTabel(); })
      );
    };

    kontainer.querySelector('#srt-impor-file').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const parsed = parseSrtKeSegmen(await f.text());
      if (parsed.length) {
        segmen = parsed;
        renderTabel();
        tampilkanToast(`${parsed.length} segmen berhasil dimuat!`, 'sukses');
      }
    });

    kontainer.querySelector('#srt-muat-proyek').addEventListener('click', async () => {
      const list = await daftarProyek();
      if (!list.length) return tampilkanToast('Belum ada proyek.', 'galat');
      segmen = kumpulkanSemuaSegmenProyek(list[0]).map((s) => ({ mulai: s.mulai, selesai: s.selesai, teks: s.teks }));
      renderTabel();
      tampilkanToast(`Dimuat dari "${list[0].judul}"!`);
    });

    kontainer.querySelector('#srt-geser-maju').addEventListener('click', () => {
      segmen = segmen.map((s) => ({ ...s, mulai: s.mulai + 0.5, selesai: s.selesai + 0.5 }));
      renderTabel();
    });
    kontainer.querySelector('#srt-geser-mundur').addEventListener('click', () => {
      segmen = segmen.map((s) => ({ ...s, mulai: Math.max(0, s.mulai - 0.5), selesai: Math.max(0.2, s.selesai - 0.5) }));
      renderTabel();
    });
    kontainer.querySelector('#srt-tambah-baris').addEventListener('click', () => {
      const akhir = segmen[segmen.length - 1]?.selesai || 0;
      segmen.push({ mulai: akhir, selesai: akhir + 2.5, teks: 'Teks baru' });
      renderTabel();
    });
    kontainer.querySelector('#srt-ekspor-srt').addEventListener('click', () => {
      unduhBlob(new Blob([eksporKeSrt(segmen)], { type: 'text/plain;charset=utf-8' }), 'subtitle.srt');
    });
    kontainer.querySelector('#srt-ekspor-vtt').addEventListener('click', () => {
      unduhBlob(new Blob([eksporKeVtt(segmen)], { type: 'text/vtt;charset=utf-8' }), 'subtitle.vtt');
    });

    renderTabel();
    return;
  }

  // video-lirik
  let barisLirik = [
    'Pagi datang membawa cahaya baru',
    'Langkah kecil menuju mimpi besar',
    'Jangan ragu melangkah hari ini',
    'Cerita kita baru saja dimulai'
  ];
  let waktuKetuk = [];
  let mulaiTimer = 0;

  kontainer.innerHTML = `
    <div class="grid-2" style="align-items:start;">
      <div class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
        <h3>Editor Video Lirik</h3>
        <div class="bidang">
          <label class="label-bidang" for="lirik-input">Daftar Baris Lirik (1 baris per segmen)</label>
          <textarea id="lirik-input" class="textarea" rows="6">${barisLirik.join('\n')}</textarea>
        </div>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-utama" id="btn-mulai-ketuk">⏱️ Mulai Sinkronisasi Ketuk</button>
          <button type="button" class="btn btn-sorot" id="btn-tandai-baris" disabled>👇 Tandai Baris Berikutnya</button>
        </div>
      </div>

      <div class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
        <h3>Hasil Timing Lirik</h3>
        <div id="lirik-preview" style="display:flex; flex-direction:column; gap:0.35rem; max-height:260px; overflow-y:auto;"></div>
        <button type="button" class="btn btn-sekunder btn-kecil" id="btn-ekspor-lirik-srt" disabled>⬇ Unduh Lirik .SRT</button>
      </div>
    </div>
  `;

  const renderPreview = () => {
    const wadah = kontainer.querySelector('#lirik-preview');
    wadah.innerHTML = barisLirik
      .map((b, i) => {
        const t = waktuKetuk[i];
        return `<div style="padding:0.4rem 0.6rem; border:1px solid var(--warna-garis); border-radius:8px; font-size:0.84rem; background:${t ? 'var(--warna-sorot)' : 'var(--warna-permukaan-2)'};">
          <span class="mono" style="font-size:0.75rem;">${t ? `${t.mulai.toFixed(1)}s–${t.selesai.toFixed(1)}s` : 'Belum ditandai'}</span> · <strong>${b}</strong>
        </div>`;
      })
      .join('');
    kontainer.querySelector('#btn-ekspor-lirik-srt').disabled = waktuKetuk.length === 0;
  };

  kontainer.querySelector('#btn-mulai-ketuk').addEventListener('click', () => {
    barisLirik = kontainer.querySelector('#lirik-input').value.split('\n').map((s) => s.trim()).filter(Boolean);
    waktuKetuk = [];
    mulaiTimer = performance.now();
    kontainer.querySelector('#btn-tandai-baris').disabled = false;
    tampilkanToast('Klik "Tandai Baris Berikutnya" mengikuti irama!');
    renderPreview();
  });

  kontainer.querySelector('#btn-tandai-baris').addEventListener('click', () => {
    const idx = waktuKetuk.length;
    if (idx >= barisLirik.length) return;
    const sekarang = (performance.now() - mulaiTimer) / 1000;
    const awal = idx === 0 ? 0 : waktuKetuk[idx - 1].selesai;
    waktuKetuk.push({ mulai: awal, selesai: Math.max(awal + 1.2, sekarang), teks: barisLirik[idx] });
    if (waktuKetuk.length >= barisLirik.length) {
      kontainer.querySelector('#btn-tandai-baris').disabled = true;
      tampilkanToast('Semua baris lirik selesai ditandai!', 'sukses');
    }
    renderPreview();
  });

  kontainer.querySelector('#btn-ekspor-lirik-srt').addEventListener('click', () => {
    unduhBlob(new Blob([eksporKeSrt(waktuKetuk)], { type: 'text/plain;charset=utf-8' }), 'video-lirik.srt');
  });

  renderPreview();
}
