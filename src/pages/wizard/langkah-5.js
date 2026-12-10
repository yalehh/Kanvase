// Langkah 5 Wizard: Pratinjau & Ekspor Video, Aset Lain, Pabrik Prompt, Thumbnail, & Checklist Unggah
import {
  PRESET_EKSPOR,
  deteksiKemampuanEkspor,
  eksporVideoProyek,
  buatTeksNaskah,
  buatLembarKontakPng,
  buatLembarKarakterPng,
  eksporPaketZip,
  pemeriksaSiapEkspor,
  bersihkanNamaFile
} from '../../lib/ekspor/mesin.js';
import {
  buatPromptProyek,
  eksporPromptKeFormat,
  buatPrompt8Style,
  eksporPrompt8StyleKeFormat,
  TEMPLATE_THUMBNAIL,
  buatSvgThumbnail,
  cekKontrasWarna,
  buatSaranUnggah
} from '../../lib/ekspor/prompt-thumbnail.js';
import { kumpulkanSemuaSegmenProyek, eksporKeSrt, eksporKeVtt } from '../../lib/subtitle/gaya.js';
import { renderAudioProyekOffline, audioBufferKeWavBlob, hitungTotalDurasiProyek } from '../../lib/mixer.js';
import { buatPemutarPratinjau } from '../../components/pemutar-pratinjau.js';
import { buatPanelPemilihKualitas } from '../../components/pemilih-kualitas.js';
import {
  normalisasiKualitasVideo,
  formatBadgeKualitas,
  estimasiEksporVideo,
  deteksiKemampuanPerangkat,
  simpanKualitasTerakhir
} from '../../lib/preset-kualitas.js';
import { navigasiKe } from '../../router.js';
import { tampilkanToast } from '../../components/toast.js';

function unduhBlob(blob, namaFile) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = namaFile;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function renderLangkah5(kontainer, proyek, { tandaiUbah }) {
  const temuan = pemeriksaSiapEkspor(proyek);
  const kemampuan = await deteksiKemampuanEkspor();
  let controllerBatal = null;
  let tabTambahan = 'ekspor';

  kontainer.innerHTML = `
    <div style="margin-bottom:1.25rem;">
      <h2>Langkah 5: Pratinjau Akhir & Ekspor</h2>
      <p class="teks-sekunder" style="font-size:0.9rem;">Periksa kelengkapan proyek, ekspor video, unduh aset, buat thumbnail, dan siapkan prompt serta checklist unggah.</p>
    </div>

    <section class="kartu" style="margin-bottom:1.5rem;">
      <h3 style="margin-bottom:0.75rem;">Pemeriksa Siap Ekspor</h3>
      <div class="grid-2" style="gap:0.65rem;">
        ${temuan
          .map(
            (t) => `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; padding:0.55rem 0.75rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2);">
            <div>
              <strong style="font-size:0.86rem;">${t.lolos ? '✅' : '⚠️'} ${t.label}</strong>
              <div class="teks-sekunder" style="font-size:0.78rem;">${t.pesan}</div>
            </div>
            ${!t.lolos ? `<button type="button" class="btn btn-kecil btn-sorot" data-lompat-langkah="${t.langkah}">Perbaiki</button>` : ''}
          </div>
        `
          )
          .join('')}
      </div>
    </section>

    <div class="grid-2" style="align-items:start; margin-bottom:1.5rem;">
      <section id="wadah-pemutar-l5"></section>

      <section class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
        <div class="tab-bar">
          <button type="button" class="tab-btn" data-l5-tab="ekspor" aria-selected="true">Ekspor Video</button>
          <button type="button" class="tab-btn" data-l5-tab="aset" aria-selected="false">Aset & ZIP</button>
          <button type="button" class="tab-btn" data-l5-tab="prompt" aria-selected="false">Pabrik Prompt</button>
          <button type="button" class="tab-btn" data-l5-tab="thumb" aria-selected="false">Thumbnail</button>
          <button type="button" class="tab-btn" data-l5-tab="unggah" aria-selected="false">Checklist Unggah</button>
        </div>
        <div id="wadah-panel-l5"></div>
      </section>
    </div>
  `;

  kontainer.querySelectorAll('[data-lompat-langkah]').forEach((b) => {
    b.addEventListener('click', () => {
      navigasiKe(`#/proyek/${proyek.id}/langkah/${b.dataset.lompatLangkah}`);
    });
  });

  const pemutar = buatPemutarPratinjau(proyek);
  kontainer.querySelector('#wadah-pemutar-l5').appendChild(pemutar.elemen);

  const panel = kontainer.querySelector('#wadah-panel-l5');

  const renderPanel = () => {
    if (tabTambahan === 'ekspor') {
      const formatSaatIni = proyek.ekspor?.format || 'mp4';
      const rasioProyek = proyek.ekspor?.rasio || proyek.pengaturan?.rasio || '9:16';
      const kualitasAktif = normalisasiKualitasVideo({
        rasio: rasioProyek,
        resolusi:
          proyek.ekspor?.resolusiPendek ||
          (typeof proyek.ekspor?.resolusi === 'string' && proyek.ekspor.resolusi.includes('x')
            ? Math.min(...proyek.ekspor.resolusi.split('x').map(Number))
            : 1080),
        fps: proyek.ekspor?.fps || (rasioProyek === '9:16' ? 60 : 30)
      });
      const totalDurProyek = hitungTotalDurasiProyek(proyek);
      const perangkat = deteksiKemampuanPerangkat();
      const estAwal = estimasiEksporVideo({ ...kualitasAktif, durasiDetik: totalDurProyek }, perangkat);

      panel.innerHTML = `
        <div class="bidang">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
            <label class="label-bidang" for="ekspor-preset">Preset Resolusi, Rasio & FPS (Maks 60 fps)</label>
            <button type="button" class="btn btn-kecil" id="btn-toggle-kustom-l5">Atur Kustom</button>
          </div>
          <select id="ekspor-preset" class="select">
            <option value="__kualitas_proyek__" selected>Sesuai Proyek: ${formatBadgeKualitas(kualitasAktif)} · ${kualitasAktif.w}x${kualitasAktif.h} (${kualitasAktif.rasio})</option>
            ${PRESET_EKSPOR.map((p) => `<option value="${p.id}">${p.nama}</option>`).join('')}
          </select>
        </div>
        <div id="wadah-kustom-kualitas-l5" hidden></div>
        <div id="ringkasan-estimasi-l5" style="padding:0.55rem 0.7rem; border:1.5px solid var(--warna-garis); border-radius:8px; background:var(--warna-permukaan-2); font-size:0.8rem;">
          <div class="tabular">📐 <strong>${kualitasAktif.w}x${kualitasAktif.h}</strong> (${kualitasAktif.rasio}) · <strong>${kualitasAktif.fps} fps</strong> · Perkiraan ukuran: <strong>${estAwal.perkiraanUkuranLabel}</strong> · Estimasi render: <strong>${estAwal.perkiraanWaktuLabel}</strong></div>
          ${estAwal.adaPeringatanBerat ? `<div role="alert" style="margin-top:0.35rem; padding:0.4rem 0.55rem; border-radius:6px; border:1.5px solid #D97706; background:#FEF3C7; color:#78350F; font-weight:600;">⚠️ ${estAwal.peringatanBerat}</div>` : ''}
        </div>
        <div class="grid-2" style="gap:0.65rem;">
          <div class="bidang">
            <label class="label-bidang" for="ekspor-format">Format Video</label>
            <select id="ekspor-format" class="select">
              <option value="mp4" ${formatSaatIni === 'mp4' ? 'selected' : ''}>MP4 (H.264)</option>
              <option value="webm" ${formatSaatIni === 'webm' ? 'selected' : ''}>WebM (VP9/VP8)</option>
            </select>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="ekspor-rentang">Rentang Adegan</label>
            <select id="ekspor-rentang" class="select">
              <option value="semua">Seluruh Video (${proyek.scenes.length} adegan)</option>
              ${proyek.scenes.map((s, i) => `<option value="${s.id}">Hanya Adegan ${i + 1}: ${s.judul}</option>`).join('')}
            </select>
          </div>
        </div>
        <p class="teks-sekunder" style="font-size:0.8rem;">${kemampuan.catatanMp4}</p>

        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-utama" id="btn-mulai-ekspor">🎬 Mulai Ekspor Video (${formatSaatIni.toUpperCase()})</button>
          <button type="button" class="btn btn-bahaya" id="btn-batal-ekspor" disabled>Batalkan</button>
        </div>

        <div id="area-progres-ekspor" aria-live="polite" style="display:none;">
          <div style="height:12px; border:2px solid var(--warna-garis); border-radius:99px; overflow:hidden; background:var(--warna-permukaan-2);">
            <div id="bar-progres-ekspor" style="height:100%; width:0%; background:var(--warna-aksen-2); transition:width 150ms;"></div>
          </div>
          <p id="teks-progres-ekspor" class="teks-sekunder tabular" style="font-size:0.82rem; margin-top:0.35rem;">Menyiapkan...</p>
          <p id="catatan-penyesuaian-l5" hidden style="font-size:0.78rem; font-weight:600; margin-top:0.3rem; padding:0.4rem 0.6rem; border-radius:8px; border:1.5px solid #D97706; background:#FEF3C7; color:#78350F;"></p>
          <p class="teks-sekunder" style="font-size:0.78rem;">Biarkan tab tetap terbuka selama proses penyandian berlangsung.</p>
        </div>

        <div id="hasil-video-ekspor"></div>

        ${
          proyek.ekspor.riwayat?.length
            ? `<div style="border-top:1px solid var(--warna-garis-halus); padding-top:0.6rem;">
                <strong style="font-size:0.84rem;">Riwayat Ekspor Terakhir</strong>
                <ul style="margin:0.35rem 0 0 1.1rem; font-size:0.78rem;">
                  ${proyek.ekspor.riwayat.slice(0, 5).map((r) => `<li>${r.namaFile} · ${r.durasi}s · ${Math.round(r.ukuran / 1024)} KB</li>`).join('')}
                </ul>
              </div>`
            : ''
        }
      `;

      let kualitasTerpilih = kualitasAktif;
      const selPreset = panel.querySelector('#ekspor-preset');
      const selRentang = panel.querySelector('#ekspor-rentang');
      const selFormat = panel.querySelector('#ekspor-format');
      const ringkasanEl = panel.querySelector('#ringkasan-estimasi-l5');
      const wadahKustom = panel.querySelector('#wadah-kustom-kualitas-l5');
      const btnToggleKustom = panel.querySelector('#btn-toggle-kustom-l5');
      const btnMulai = panel.querySelector('#btn-mulai-ekspor');
      const btnBatal = panel.querySelector('#btn-batal-ekspor');
      const areaProgres = panel.querySelector('#area-progres-ekspor');
      const bar = panel.querySelector('#bar-progres-ekspor');
      const teksProg = panel.querySelector('#teks-progres-ekspor');
      const catatanPenyesuaianEl = panel.querySelector('#catatan-penyesuaian-l5');
      const hasilEl = panel.querySelector('#hasil-video-ekspor');

      const segarkanEstimasiL5 = () => {
        const sceneVal = selRentang.value;
        const dur =
          sceneVal === 'semua'
            ? totalDurProyek
            : Number(proyek.scenes.find((s) => s.id === sceneVal)?.durasi || 5);
        const est = estimasiEksporVideo({ ...kualitasTerpilih, durasiDetik: dur }, perangkat);
        ringkasanEl.innerHTML = `
          <div class="tabular">📐 <strong>${kualitasTerpilih.w}x${kualitasTerpilih.h}</strong> (${kualitasTerpilih.rasio}) · <strong>${kualitasTerpilih.fps} fps</strong> · Perkiraan ukuran: <strong>${est.perkiraanUkuranLabel}</strong> · Estimasi render: <strong>${est.perkiraanWaktuLabel}</strong> (${est.totalFrame} frame)</div>
          ${est.adaPeringatanBerat ? `<div role="alert" style="margin-top:0.35rem; padding:0.4rem 0.55rem; border-radius:6px; border:1.5px solid #D97706; background:#FEF3C7; color:#78350F; font-weight:600;">⚠️ ${est.peringatanBerat}</div>` : ''}
        `;
      };

      let panelKustom = null;
      btnToggleKustom.addEventListener('click', () => {
        wadahKustom.hidden = !wadahKustom.hidden;
        btnToggleKustom.textContent = wadahKustom.hidden ? 'Atur Kustom' : 'Tutup Kustom';
        if (!wadahKustom.hidden && !panelKustom) {
          panelKustom = buatPanelPemilihKualitas({
            nilaiAwal: kualitasTerpilih,
            durasiDetik: totalDurProyek,
            judulBagian: 'Kustomisasi Kualitas Ekspor',
            onChange: (baru) => {
              kualitasTerpilih = baru;
              proyek.pengaturan.rasio = baru.rasio;
              proyek.ekspor.rasio = baru.rasio;
              proyek.ekspor.resolusiPendek = baru.resolusi;
              proyek.ekspor.resolusi = `${baru.w}x${baru.h}`;
              proyek.ekspor.fps = baru.fps;
              proyek.ekspor.bitrate = baru.bitrate;
              simpanKualitasTerakhir(baru);
              const optUtama = selPreset.querySelector('option[value="__kualitas_proyek__"]');
              if (optUtama) {
                optUtama.textContent = `Sesuai Proyek: ${formatBadgeKualitas(baru)} · ${baru.w}x${baru.h} (${baru.rasio})`;
                selPreset.value = '__kualitas_proyek__';
              }
              segarkanEstimasiL5();
              tandaiUbah();
            }
          });
          wadahKustom.appendChild(panelKustom.elemen);
        }
      });

      selPreset.addEventListener('change', () => {
        if (selPreset.value === '__kualitas_proyek__') {
          const rAktif = proyek.ekspor?.rasio || proyek.pengaturan?.rasio || '9:16';
          kualitasTerpilih = normalisasiKualitasVideo({
            rasio: rAktif,
            resolusi: proyek.ekspor?.resolusiPendek || 1080,
            fps: proyek.ekspor?.fps || (rAktif === '9:16' ? 60 : 30)
          });
        } else {
          const p = PRESET_EKSPOR.find((x) => x.id === selPreset.value);
          if (p) {
            kualitasTerpilih = normalisasiKualitasVideo({ rasio: p.rasio, resolusi: p.resolusi, fps: p.fps });
          }
        }
        panelKustom?.aturNilai(kualitasTerpilih);
        segarkanEstimasiL5();
      });

      selRentang.addEventListener('change', segarkanEstimasiL5);

      selFormat.addEventListener('change', (e) => {
        proyek.ekspor.format = e.target.value;
        btnMulai.textContent = `🎬 Mulai Ekspor Video (${e.target.value.toUpperCase()})`;
        tandaiUbah();
      });

      btnMulai.addEventListener('click', async () => {
        controllerBatal = new AbortController();
        btnMulai.disabled = true;
        btnBatal.disabled = false;
        areaProgres.style.display = 'block';
        catatanPenyesuaianEl.hidden = true;
        catatanPenyesuaianEl.textContent = '';
        hasilEl.innerHTML = '';

        try {
          const presetVal = selPreset.value;
          const sceneId = selRentang.value;
          const format = selFormat.value;
          const res = await eksporVideoProyek(
            proyek,
            {
              kualitas: kualitasTerpilih,
              presetId: presetVal === '__kualitas_proyek__' ? proyek.ekspor.preset : presetVal,
              sceneId,
              format
            },
            (p, msg, detail) => {
              bar.style.width = `${Math.round(p * 100)}%`;
              teksProg.textContent = msg;
              if (detail?.tahap === 'penyesuaian' && detail.alasanPenurunan) {
                catatanPenyesuaianEl.hidden = false;
                catatanPenyesuaianEl.textContent = `ℹ️ ${detail.alasanPenurunan}`;
              }
            },
            controllerBatal.signal
          );

          bar.style.width = '100%';
          teksProg.textContent = `Ekspor ${res.format.toUpperCase()} (${res.resolusiDipakai} · ${res.fpsDipakai} fps) selesai (100%).`;
          const url = URL.createObjectURL(res.blob);
          const catatanFallback =
            (res.fallbackWebm || res.diturunkan) && res.alasanPenurunan
              ? `<p style="font-size:0.78rem; margin:0.25rem 0;">ℹ️ ${res.alasanPenurunan}</p>`
              : '';
          hasilEl.innerHTML = `
            <div class="kartu" style="background:var(--warna-sorot); color:var(--warna-sorot-teks); padding:0.85rem;">
              <strong>🎉 Video siap diunduh!</strong>
              <p class="tabular" style="font-size:0.82rem; margin:0.25rem 0 0.6rem;">${res.namaFile} · ${res.resolusiDipakai} · ${res.fpsDipakai} fps · ${res.durasi}s · ${Math.round(res.ukuran / 1024)} KB (diproses dalam ${res.waktuProsesDetik}s)</p>
              ${catatanFallback}
              <video controls src="${url}" style="width:100%; max-height:240px; border-radius:8px; border:2px solid var(--warna-garis); background:#000;"></video>
              <div style="margin-top:0.6rem;">
                <a href="${url}" download="${res.namaFile}" class="btn btn-utama btn-kecil">⬇ Unduh Video (${res.format.toUpperCase()})</a>
              </div>
            </div>
          `;
          proyek.status = 'selesai';
          if (presetVal !== '__kualitas_proyek__') proyek.ekspor.preset = presetVal;
          proyek.ekspor.format = format;
          proyek.ekspor.rasio = kualitasTerpilih.rasio;
          proyek.ekspor.resolusiPendek = kualitasTerpilih.resolusi;
          proyek.ekspor.resolusi = `${kualitasTerpilih.w}x${kualitasTerpilih.h}`;
          proyek.ekspor.fps = kualitasTerpilih.fps;
          proyek.ekspor.riwayat = [
            { namaFile: res.namaFile, durasi: res.durasi, ukuran: res.ukuran, waktu: new Date().toISOString() },
            ...(proyek.ekspor.riwayat || [])
          ].slice(0, 5);
          tandaiUbah();
          tampilkanToast(`Ekspor video ${res.format.toUpperCase()} selesai!`, 'sukses');
        } catch (err) {
          tampilkanToast(err.message, 'galat');
        } finally {
          btnMulai.disabled = false;
          btnBatal.disabled = true;
          controllerBatal = null;
        }
      });

      btnBatal.addEventListener('click', () => {
        controllerBatal?.abort();
      });
    } else if (tabTambahan === 'aset') {
      panel.innerHTML = `
        <strong>Ekspor Berkas Pendukung & Paket Proyek</strong>
        <div class="grid-2" style="gap:0.6rem; margin-top:0.5rem;">
          <button type="button" class="btn btn-kecil" id="exp-zip">📦 Paket Lengkap (.ZIP)</button>
          <button type="button" class="btn btn-kecil" id="exp-srt">💬 Subtitle (.SRT)</button>
          <button type="button" class="btn btn-kecil" id="exp-vtt">💬 Subtitle (.VTT)</button>
          <button type="button" class="btn btn-kecil" id="exp-wav">🔊 Audio Campuran (.WAV)</button>
          <button type="button" class="btn btn-kecil" id="exp-kontak">🖼️ Lembar Kontak Scene (.PNG)</button>
          <button type="button" class="btn btn-kecil" id="exp-karakter">🧑 Lembar Karakter (.PNG)</button>
          <button type="button" class="btn btn-kecil" id="exp-naskah-txt">📝 Naskah (.TXT)</button>
          <button type="button" class="btn btn-kecil" id="exp-json">📄 Proyek (.JSON)</button>
        </div>
      `;

      const namaDasar = bersihkanNamaFile(proyek.judul);
      panel.querySelector('#exp-zip').addEventListener('click', async () => {
        const blob = await eksporPaketZip(proyek);
        unduhBlob(blob, `${namaDasar}_paket.zip`);
        tampilkanToast('Paket ZIP siap diimpor ulang kapan saja!', 'sukses');
      });
      panel.querySelector('#exp-srt').addEventListener('click', () => {
        const srt = eksporKeSrt(kumpulkanSemuaSegmenProyek(proyek));
        unduhBlob(new Blob([srt], { type: 'text/plain;charset=utf-8' }), `${namaDasar}.srt`);
      });
      panel.querySelector('#exp-vtt').addEventListener('click', () => {
        const vtt = eksporKeVtt(kumpulkanSemuaSegmenProyek(proyek));
        unduhBlob(new Blob([vtt], { type: 'text/vtt;charset=utf-8' }), `${namaDasar}.vtt`);
      });
      panel.querySelector('#exp-wav').addEventListener('click', async () => {
        const buf = await renderAudioProyekOffline(proyek);
        unduhBlob(audioBufferKeWavBlob(buf), `${namaDasar}_audio.wav`);
      });
      panel.querySelector('#exp-kontak').addEventListener('click', async () => {
        const blob = await buatLembarKontakPng(proyek);
        unduhBlob(blob, `${namaDasar}_lembar-kontak.png`);
      });
      panel.querySelector('#exp-karakter').addEventListener('click', async () => {
        const tk = proyek.tokoh?.[0];
        if (!tk) {
          tampilkanToast('Proyek belum memiliki tokoh tetap.', 'galat');
          return;
        }
        const blob = await buatLembarKarakterPng(tk, proyek.gaya);
        unduhBlob(blob, `${namaDasar}_karakter.png`);
      });
      panel.querySelector('#exp-naskah-txt').addEventListener('click', () => {
        unduhBlob(new Blob([buatTeksNaskah(proyek, 'txt')], { type: 'text/plain;charset=utf-8' }), `${namaDasar}_naskah.txt`);
      });
      panel.querySelector('#exp-json').addEventListener('click', () => {
        unduhBlob(new Blob([buatTeksNaskah(proyek, 'json')], { type: 'application/json' }), `${namaDasar}.json`);
      });
    } else if (tabTambahan === 'prompt') {
      const hasil = buatPromptProyek(proyek, {
        target: proyek.prompt.target,
        gayaPanjang: proyek.prompt.gayaPanjang
      });
      const topikAktif = proyek.ide?.topik || proyek.judul || '[isi]';
      const hasil8 = buatPrompt8Style(topikAktif, { rasio: proyek.pengaturan?.rasio || '9:16' });
      panel.innerHTML = `
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <select id="prm-target" class="select" style="flex:1;">
            <option value="veo" ${proyek.prompt.target === 'veo' ? 'selected' : ''}>Google Flow / Veo</option>
            <option value="krea" ${proyek.prompt.target === 'krea' ? 'selected' : ''}>Krea</option>
            <option value="midjourney" ${proyek.prompt.target === 'midjourney' ? 'selected' : ''}>Midjourney</option>
            <option value="umum" ${proyek.prompt.target === 'umum' ? 'selected' : ''}>Umum (Netral)</option>
          </select>
          <select id="prm-panjang" class="select" style="flex:1;">
            <option value="sederhana" ${proyek.prompt.gayaPanjang === 'sederhana' ? 'selected' : ''}>Sederhana</option>
            <option value="detail" ${proyek.prompt.gayaPanjang === 'detail' ? 'selected' : ''}>Detail</option>
            <option value="sinematik" ${proyek.prompt.gayaPanjang === 'sinematik' ? 'selected' : ''}>Sinematik</option>
          </select>
        </div>
        <div style="font-size:0.8rem; background:var(--warna-permukaan-2); padding:0.6rem; border-radius:8px; border:1px solid var(--warna-garis);">
          <strong>Blok Konsistensi:</strong> ${hasil.blokKonsistensi}
        </div>
        <div style="max-height:210px; overflow-y:auto; display:flex; flex-direction:column; gap:0.5rem;">
          ${hasil.scenePrompts
            .map(
              (sp) => `
            <div style="padding:0.6rem; border:1px solid var(--warna-garis); border-radius:8px;">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <strong>Adegan ${sp.urutan}: ${sp.judul}</strong>
                <button type="button" class="btn btn-kecil" data-salin-prm="${sp.urutan}">Salin</button>
              </div>
              <p style="font-size:0.78rem; margin-top:0.35rem;">${sp.positif}</p>
            </div>
          `
            )
            .join('')}
        </div>
        <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-kecil btn-utama" id="prm-salin-semua">Salin Semua</button>
          <button type="button" class="btn btn-kecil" id="prm-dl-md">Unduh .MD</button>
          <button type="button" class="btn btn-kecil" id="prm-dl-csv">Unduh .CSV</button>
        </div>
        <div style="border-top:1px solid var(--warna-garis-halus); padding-top:0.65rem; display:flex; flex-direction:column; gap:0.45rem;">
          <strong style="font-size:0.84rem;">🎨 Paket 8 Style Visual (15 Detik) — "${topikAktif}"</strong>
          <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-kecil btn-sorot" id="prm8-salin-semua">📋 Salin 8 Style (15s)</button>
            <button type="button" class="btn btn-kecil" id="prm8-dl-txt">⬇ 8 Style .TXT</button>
            <a href="#/tool/pabrik-prompt" class="btn btn-kecil btn-sekunder">Buka Editor 8 Style Penuh →</a>
          </div>
        </div>
      `;
      panel.querySelector('#prm-target').addEventListener('change', (e) => {
        proyek.prompt.target = e.target.value;
        tandaiUbah();
        renderPanel();
      });
      panel.querySelector('#prm-panjang').addEventListener('change', (e) => {
        proyek.prompt.gayaPanjang = e.target.value;
        tandaiUbah();
        renderPanel();
      });
      panel.querySelectorAll('[data-salin-prm]').forEach((b) => {
        b.addEventListener('click', () => {
          const item = hasil.scenePrompts.find((x) => x.urutan === Number(b.dataset.salinPrm));
          if (item) {
            navigator.clipboard?.writeText(item.positif);
            tampilkanToast(`Prompt Adegan ${item.urutan} disalin.`);
          }
        });
      });
      panel.querySelector('#prm-salin-semua').addEventListener('click', () => {
        navigator.clipboard?.writeText(eksporPromptKeFormat(hasil, 'txt'));
        tampilkanToast('Semua prompt disalin!');
      });
      panel.querySelector('#prm-dl-md').addEventListener('click', () => {
        unduhBlob(new Blob([eksporPromptKeFormat(hasil, 'md')], { type: 'text/markdown' }), `${bersihkanNamaFile(proyek.judul)}_prompt.md`);
      });
      panel.querySelector('#prm-dl-csv').addEventListener('click', () => {
        unduhBlob(new Blob([eksporPromptKeFormat(hasil, 'csv')], { type: 'text/csv' }), `${bersihkanNamaFile(proyek.judul)}_prompt.csv`);
      });
      panel.querySelector('#prm8-salin-semua').addEventListener('click', () => {
        navigator.clipboard?.writeText(eksporPrompt8StyleKeFormat(hasil8, 'txt'));
        tampilkanToast('Semua prompt 8 Style (15 detik) disalin!', 'sukses');
      });
      panel.querySelector('#prm8-dl-txt').addEventListener('click', () => {
        unduhBlob(new Blob([eksporPrompt8StyleKeFormat(hasil8, 'txt')], { type: 'text/plain;charset=utf-8' }), `${bersihkanNamaFile(proyek.judul)}_8style_15s.txt`);
      });
    } else if (tabTambahan === 'thumb') {
      const thm = proyek.thumbnail;
      const kontras = cekKontrasWarna(thm.latar || '#F6C85F', thm.warnaTeks || '#2B2622');
      panel.innerHTML = `
        <div class="bidang">
          <label class="label-bidang">Template Thumbnail (30 Pilihan)</label>
          <select id="thm-tpl" class="select">
            ${TEMPLATE_THUMBNAIL.map((t) => `<option value="${t.id}" ${thm.templateId === t.id ? 'selected' : ''}>${t.nama}</option>`).join('')}
          </select>
        </div>
        <div class="bidang">
          <label class="label-bidang">Judul Thumbnail (saran maks 6 kata)</label>
          <input id="thm-teks" class="input" value="${(thm.teks || '').replace(/"/g, '')}" />
        </div>
        <div style="font-size:0.8rem;">
          Kontras warna: <strong>${kontras.rasio}:1</strong> (${kontras.lolosAA ? '✅ Lolos AA' : '⚠️ Kurang kontras'})
        </div>
        <div style="max-width:210px; border:2px solid var(--warna-garis); border-radius:10px; overflow:hidden; margin:0 auto;">
          ${buatSvgThumbnail(proyek, thm)}
        </div>
        <a href="#/tool/pembuat-thumbnail" class="btn btn-kecil btn-sekunder">Buka Editor Thumbnail Penuh →</a>
      `;
      panel.querySelector('#thm-tpl').addEventListener('change', (e) => {
        const tpl = TEMPLATE_THUMBNAIL.find((x) => x.id === e.target.value);
        thm.templateId = e.target.value;
        if (tpl) {
          thm.latar = tpl.latar;
          thm.warnaTeks = tpl.teks;
        }
        tandaiUbah();
        renderPanel();
      });
      panel.querySelector('#thm-teks').addEventListener('input', (e) => {
        thm.teks = e.target.value;
        tandaiUbah();
      });
    } else {
      const saran = buatSaranUnggah(proyek);
      panel.innerHTML = `
        <strong>Judul Alternatif Siap Pakai</strong>
        <ul style="margin:0.4rem 0 0.8rem 1.1rem; font-size:0.82rem;">
          ${saran.judul.map((j) => `<li><strong>${j.tipe}:</strong> ${j.teks}</li>`).join('')}
        </ul>
        <strong>Hashtag Saran</strong>
        <p style="font-size:0.8rem; margin:0.35rem 0 0.75rem;">${[...saran.hashtag.luas, ...saran.hashtag.niche, ...saran.hashtag.tren].join(' ')}</p>
        <strong>Saran Jam Posting Umum</strong>
        <ul style="margin:0.35rem 0 0.75rem 1.1rem; font-size:0.8rem;">
          ${saran.jamPosting.map((j) => `<li><strong>${j.platform}:</strong> ${j.saran}</li>`).join('')}
        </ul>
        <button type="button" class="btn btn-kecil btn-utama" id="btn-salin-unggah">📋 Salin Semua Metadata Unggah</button>
      `;
      panel.querySelector('#btn-salin-unggah').addEventListener('click', () => {
        const teks = `${saran.judul[0].teks}\n\n${saran.deskripsiPanjang}\n\n${[...saran.hashtag.luas, ...saran.hashtag.niche].join(' ')}`;
        navigator.clipboard?.writeText(teks);
        tampilkanToast('Paket judul, deskripsi, dan hashtag disalin!', 'sukses');
      });
    }
  };

  kontainer.querySelectorAll('[data-l5-tab]').forEach((b) => {
    b.addEventListener('click', () => {
      kontainer.querySelectorAll('[data-l5-tab]').forEach((x) => x.setAttribute('aria-selected', 'false'));
      b.setAttribute('aria-selected', 'true');
      tabTambahan = b.dataset.l5Tab;
      renderPanel();
    });
  });

  renderPanel();
  return () => pemutar.hancurkan();
}
