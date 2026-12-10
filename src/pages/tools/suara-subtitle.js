// Delapan Tool Aktif Suara & Subtitle: Ruang Rekam, Pembersih Audio, Gudang SFX, Pencampur Musik, Penerjemah & Dubbing, Meja Subtitle, Editor SRT, Video Lirik
import {
  DAFTAR_GAYA_SUBTITLE,
  KELOMPOK_GAYA_SUBTITLE,
  pecahTeksKeSegmen,
  eksporKeSrt,
  eksporKeVtt,
  parseSrtKeSegmen,
  kumpulkanSemuaSegmenProyek
} from '../../lib/subtitle/gaya.js';
import { daftarProyek, simpanProyek, buatId } from '../../lib/proyek.js';
import { bangkitkanTimelineDariProyek } from '../../lib/timeline/model.js';
import { bukaModal } from '../../components/modal.js';
import { tampilkanToast } from '../../components/toast.js';
import { renderRuangRekamSuara, renderPembersihAudio } from '../../components/audio-studio-rekam-bersih.js';
import {
  renderGudangEfekSuara,
  renderPencampurMusik,
  renderPenerjemahDubbing
} from '../../components/audio-studio-sfx-musik-dub.js';

function unduhBlob(blob, namaFile) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = namaFile;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function pasangAudioKeProyek({ jenis, nama, asetId, sfxId, trackId, presetId, opsiMusik = {}, opsiSfx = {} }) {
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
        p.audio.musik = {
          ...(p.audio.musik || {}),
          trackId: trackId || p.audio.musik?.trackId,
          uploadId: asetId || null,
          ...opsiMusik
        };
      } else if (jenis === 'suasana') {
        p.audio.suasana = { ...(p.audio.suasana || {}), presetId: presetId || 'suasana-pasar-pagi', volume: 0.45 };
      } else if (jenis === 'sfx') {
        p.audio.efek.push({
          id: buatId('ef'),
          sfxId,
          waktu: 0.5,
          volume: opsiSfx.volume ?? 0.85,
          pitch: opsiSfx.pitch ?? 1,
          reverb: opsiSfx.reverb ?? 'kering',
          pan: opsiSfx.pan ?? 0,
          durasi: opsiSfx.durasi
        });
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
  const adalahAudioTool = new Set([
    'ruang-rekam-suara',
    'pembersih-audio',
    'gudang-efek-suara',
    'pencampur-musik',
    'penerjemah-dubbing'
  ]).has(toolId);

  let targetWadah = kontainer;
  if (adalahAudioTool) {
    kontainer.innerHTML = `
      <div class="kartu" style="margin-bottom:1rem; padding:0.65rem 0.9rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.6rem;">
        <span style="font-size:0.88rem;">Kelola suara dari 4 sumber (AI Online, Model Lokal offline, Perangkat, & Rekaman Sendiri):</span>
        <a href="#/pustaka-suara" class="btn btn-sorot" style="min-height:34px; padding:0.35rem 0.8rem; font-size:0.84rem;">Buka Pustaka Suara →</a>
      </div>
      <div id="isi-tool-audio-dalam"></div>
    `;
    targetWadah = kontainer.querySelector('#isi-tool-audio-dalam');
  }

  if (toolId === 'ruang-rekam-suara') {
    return renderRuangRekamSuara(targetWadah, { unduhBlob, pasangAudioKeProyek });
  }

  if (toolId === 'pembersih-audio') {
    return renderPembersihAudio(targetWadah, { unduhBlob });
  }

  if (toolId === 'gudang-efek-suara') {
    return renderGudangEfekSuara(targetWadah, { pasangAudioKeProyek });
  }

  if (toolId === 'pencampur-musik') {
    return renderPencampurMusik(targetWadah, { unduhBlob, pasangAudioKeProyek });
  }

  if (toolId === 'penerjemah-dubbing') {
    return renderPenerjemahDubbing(targetWadah);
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
