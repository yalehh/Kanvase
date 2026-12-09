// Langkah 4 Wizard: Suara, Musik & Efek, Subtitle, Mixer + Pratinjau Terpadu & Timeline Multi-Track
import { DAFTAR_PRESET_SUARA, estimasiDurasiNarasi } from '../../lib/suara/pustaka.js';
import { ucapkanTeks, daftarSuaraBrowser, mulaiRekamanMikrofon } from '../../lib/suara/tts.js';
import { DAFTAR_TRACK_MUSIK, KELOMPOK_MOOD_MUSIK, rekomendasiMusikUntukProyek } from '../../lib/musik/pustaka.js';
import { DAFTAR_EFEK_SUARA, buatBufferMusik, buatBufferEfek } from '../../lib/musik/sintesis.js';
import { DAFTAR_GAYA_SUBTITLE, DAFTAR_FONT_SUBTITLE, ambilGayaSubtitle } from '../../lib/subtitle/gaya.js';
import { pastikanAudioContext, renderAudioProyekOffline } from '../../lib/mixer.js';
import { simpanSatu } from '../../lib/storage.js';
import { buatId } from '../../lib/proyek.js';
import { bangkitkanTimelineDariProyek } from '../../lib/timeline/model.js';
import { buatPemutarPratinjau } from '../../components/pemutar-pratinjau.js';
import { buatTimelineUI } from '../../components/timeline-ui.js';
import { tampilkanToast } from '../../components/toast.js';

export function renderLangkah4(kontainer, proyek, { tandaiUbah, perbaruiFooter }) {
  let tabAktif = 'suara';
  let moodFilter = 'Semua';
  let pemutarObj = null;
  let timelineObj = null;
  let audioPreviewNode = null;

  const hentikanPreviewAudio = () => {
    if (audioPreviewNode) {
      try { audioPreviewNode.stop(); } catch {}
      audioPreviewNode = null;
    }
  };

  const renderTabKonten = (panel) => {
    if (tabAktif === 'suara') {
      const infoBrowser = daftarSuaraBrowser();
      panel.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.85rem;">
          <div>
            <strong>Suara Narasi per Adegan (84 Preset)</strong>
            <p class="teks-sekunder" style="font-size:0.82rem;">
              ${infoBrowser.adaIndonesia ? 'Suara bahasa Indonesia (id-ID) terdeteksi di perangkat.' : 'Perangkat tidak memiliki suara id-ID bawaan; aplikasi memakai fallback suara sistem & sintesis lokal.'}
            </p>
          </div>
          <button type="button" class="btn btn-utama btn-kecil" id="btn-buat-semua-narasi">🗣️ Hitung & Siapkan Semua Narasi</button>
        </div>
        <div id="daftar-suara-scene" style="display:flex; flex-direction:column; gap:0.75rem;"></div>
      `;

      const listEl = panel.querySelector('#daftar-suara-scene');
      proyek.scenes.forEach((sc, idx) => {
        const durEst = estimasiDurasiNarasi(sc.narasi);
        const lebihPanjang = durEst > Number(sc.durasi || 5);
        const row = document.createElement('div');
        row.className = 'kartu';
        row.style.padding = '0.85rem';
        row.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
            <div>
              <strong>${idx + 1}. ${sc.judul}</strong>
              <span class="teks-sekunder tabular" style="font-size:0.8rem; margin-left:0.5rem;">
                Narasi ~${durEst}s / Scene ${sc.durasi}s ${lebihPanjang ? '⚠️ (Narasi lebih panjang)' : ''}
              </span>
            </div>
            <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
              <select class="select" style="width:auto; min-width:190px; padding:0.3rem 0.6rem;" data-pilih-suara="${sc.id}">
                ${DAFTAR_PRESET_SUARA.map((p) => `<option value="${p.id}" ${sc.audio?.presetId === p.id ? 'selected' : ''}>${p.kelompok}: ${p.nama}</option>`).join('')}
              </select>
              <button type="button" class="btn btn-kecil" data-suara-aksi="dengar">▶ Dengar</button>
              <button type="button" class="btn btn-kecil" data-suara-aksi="rekam">🎙️ Rekam</button>
              <button type="button" class="btn btn-kecil ${sc.audio?.sumber === 'senyap' ? 'btn-sorot' : ''}" data-suara-aksi="senyap">🔇 Senyap</button>
            </div>
          </div>
          <p class="teks-sekunder" style="font-size:0.84rem; margin-top:0.4rem;">"${sc.narasi || 'Tidak ada teks narasi.'}"</p>
        `;

        row.querySelector(`[data-pilih-suara="${sc.id}"]`).addEventListener('change', (e) => {
          sc.audio = { ...(sc.audio || {}), sumber: 'tts', presetId: e.target.value };
          tandaiUbah();
          perbaruiFooter();
        });

        row.querySelector('[data-suara-aksi="dengar"]').addEventListener('click', () => {
          ucapkanTeks(sc.narasi || 'Halo, ini contoh suara.', { presetId: sc.audio?.presetId });
        });

        row.querySelector('[data-suara-aksi="senyap"]').addEventListener('click', () => {
          sc.audio = { ...(sc.audio || {}), sumber: sc.audio?.sumber === 'senyap' ? 'tts' : 'senyap' };
          tandaiUbah();
          perbaruiFooter();
          renderTabKonten(panel);
        });

        const btnRekam = row.querySelector('[data-suara-aksi="rekam"]');
        let perekam = null;
        btnRekam.addEventListener('click', async () => {
          if (perekam) {
            const blob = await perekam.hentikan();
            perekam = null;
            const idRek = `rek_${Date.now().toString(36)}`;
            await simpanSatu('aset', { id: idRek, jenis: 'audio', nama: `Rekaman ${sc.judul}`, data: await blob.arrayBuffer(), ukuran: blob.size });
            sc.audio = { ...(sc.audio || {}), sumber: 'rekaman', rekamanId: idRek };
            tandaiUbah();
            tampilkanToast('Rekaman suara tersimpan ke adegan!', 'sukses');
            renderTabKonten(panel);
            return;
          }
          try {
            btnRekam.textContent = '⏹ Selesai Rekam';
            btnRekam.classList.add('btn-bahaya');
            perekam = await mulaiRekamanMikrofon();
          } catch (err) {
            btnRekam.textContent = '🎙️ Rekam';
            btnRekam.classList.remove('btn-bahaya');
            tampilkanToast(err.message, 'galat');
          }
        });

        listEl.appendChild(row);
      });

      panel.querySelector('#btn-buat-semua-narasi').addEventListener('click', () => {
        for (const sc of proyek.scenes) {
          if (sc.audio?.sumber !== 'senyap') {
            const dur = estimasiDurasiNarasi(sc.narasi);
            sc.audio = { ...(sc.audio || {}), sumber: sc.audio?.rekamanId ? 'rekaman' : 'tts', durasiNarasi: dur };
            if (dur > sc.durasi) sc.durasi = Math.ceil(dur + 0.5);
          }
        }
        proyek.timeline = bangkitkanTimelineDariProyek(proyek);
        tandaiUbah();
        perbaruiFooter();
        timelineObj?.muatUlang();
        tampilkanToast('Durasi narasi semua scene diperbarui dan disinkronkan ke timeline!', 'sukses');
        renderTabKonten(panel);
      });
    } else if (tabAktif === 'musik') {
      const mCfg = proyek.audio.musik;
      const rekomen = rekomendasiMusikUntukProyek(proyek);
      const daftar = DAFTAR_TRACK_MUSIK.filter((t) => moodFilter === 'Semua' || t.mood === moodFilter).slice(0, 24);

      panel.innerHTML = `
        <div class="grid-2" style="gap:1rem;">
          <div style="display:flex; flex-direction:column; gap:0.75rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
              <strong>Pustaka Musik Prosedural (${DAFTAR_TRACK_MUSIK.length} Track)</strong>
              <button type="button" class="btn btn-kecil btn-sorot" id="btn-rekomen-musik">✨ Saran Musik</button>
            </div>
            <select id="filter-mood-musik" class="select">
              ${KELOMPOK_MOOD_MUSIK.map((m) => `<option value="${m}" ${moodFilter === m ? 'selected' : ''}>${m}</option>`).join('')}
            </select>
            <div style="display:flex; flex-direction:column; gap:0.4rem; max-height:240px; overflow-y:auto;">
              ${daftar
                .map(
                  (t) => `
                <div style="display:flex; justify-content:space-between; align-items:center; padding:0.45rem 0.6rem; border:2px solid var(--warna-garis); border-radius:8px; background:${mCfg.trackId === t.id ? 'var(--warna-sorot)' : 'var(--warna-permukaan-2)'};">
                  <div>
                    <strong style="font-size:0.85rem;">${t.nama}</strong>
                    <div class="teks-sekunder mono" style="font-size:0.74rem;">${t.mood} · ${t.bpm} BPM · ${t.skala}</div>
                  </div>
                  <div style="display:flex; gap:0.35rem;">
                    <button type="button" class="btn btn-kecil" data-musik-putar="${t.id}">▶</button>
                    <button type="button" class="btn btn-kecil btn-utama" data-musik-pilih="${t.id}">${mCfg.trackId === t.id ? 'Aktif' : 'Pilih'}</button>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>

          <div style="display:flex; flex-direction:column; gap:0.75rem;">
            <strong>Pengaturan Musik & Efek Suara (${DAFTAR_EFEK_SUARA.length} Efek)</strong>
            <div class="bidang">
              <label class="label-bidang">Volume Musik (${Math.round((mCfg.volume ?? 0.35) * 100)}%)</label>
              <input id="musik-vol" type="range" min="0" max="1" step="0.05" value="${mCfg.volume ?? 0.35}" />
            </div>
            <label style="display:flex; align-items:center; gap:0.5rem; font-size:0.875rem; font-weight:700;">
              <input type="checkbox" id="musik-ducking" ${mCfg.ducking?.aktif !== false ? 'checked' : ''} />
              Aktifkan Auto-Ducking (musik mengecil saat narasi bicara)
            </label>
            <div class="bidang">
              <label class="label-bidang">Sisipkan Efek Suara di Playhead</label>
              <div style="display:flex; gap:0.4rem;">
                <select id="pilih-sfx-cepat" class="select">
                  ${DAFTAR_EFEK_SUARA.map((s) => `<option value="${s.id}">${s.kelompok}: ${s.nama}</option>`).join('')}
                </select>
                <button type="button" class="btn btn-kecil" id="btn-uji-sfx">▶</button>
                <button type="button" class="btn btn-kecil btn-sekunder" id="btn-pasang-sfx">+ Pasang</button>
              </div>
            </div>
            <p class="teks-sekunder" style="font-size:0.78rem;">Musik bawaan dihasilkan secara prosedural di browser sehingga 100% bebas hak cipta.</p>
          </div>
        </div>
      `;

      panel.querySelector('#filter-mood-musik').addEventListener('change', (e) => {
        moodFilter = e.target.value;
        renderTabKonten(panel);
      });
      panel.querySelector('#btn-rekomen-musik').addEventListener('click', () => {
        mCfg.trackId = rekomen;
        proyek.timeline = bangkitkanTimelineDariProyek(proyek);
        tandaiUbah();
        timelineObj?.muatUlang();
        renderTabKonten(panel);
        tampilkanToast(`Musik "${rekomen}" direkomendasikan dan dipasang.`, 'sukses');
      });
      panel.querySelectorAll('[data-musik-putar]').forEach((b) => {
        b.addEventListener('click', () => {
          hentikanPreviewAudio();
          const ctx = pastikanAudioContext();
          if (!ctx) return;
          const buf = buatBufferMusik(ctx, b.dataset.musikPutar, 8);
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.connect(ctx.destination);
          src.start();
          audioPreviewNode = src;
        });
      });
      panel.querySelectorAll('[data-musik-pilih]').forEach((b) => {
        b.addEventListener('click', () => {
          mCfg.trackId = b.dataset.musikPilih;
          proyek.timeline = bangkitkanTimelineDariProyek(proyek);
          tandaiUbah();
          timelineObj?.muatUlang();
          renderTabKonten(panel);
        });
      });
      panel.querySelector('#musik-vol').addEventListener('input', (e) => {
        mCfg.volume = Number(e.target.value);
        tandaiUbah();
      });
      panel.querySelector('#musik-ducking').addEventListener('change', (e) => {
        mCfg.ducking = { ...(mCfg.ducking || {}), aktif: e.target.checked };
        tandaiUbah();
      });
      panel.querySelector('#btn-uji-sfx').addEventListener('click', () => {
        const ctx = pastikanAudioContext();
        if (!ctx) return;
        const sfxId = panel.querySelector('#pilih-sfx-cepat').value;
        const src = ctx.createBufferSource();
        src.buffer = buatBufferEfek(ctx, sfxId);
        src.connect(ctx.destination);
        src.start();
      });
      panel.querySelector('#btn-pasang-sfx').addEventListener('click', () => {
        const sfxId = panel.querySelector('#pilih-sfx-cepat').value;
        const waktu = Number(proyek.timeline?.playhead || 0);
        proyek.audio.efek.push({ id: `ef_${Date.now().toString(36)}`, sfxId, waktu, volume: 0.8 });
        proyek.timeline = bangkitkanTimelineDariProyek(proyek);
        tandaiUbah();
        timelineObj?.muatUlang();
        tampilkanToast(`Efek suara dipasang pada detik ${waktu.toFixed(1)}s!`, 'sukses');
      });
    } else if (tabAktif === 'subtitle') {
      const subCfg = proyek.subtitle;
      const gayaAktif = ambilGayaSubtitle(subCfg.gayaDefault);
      panel.innerHTML = `
        <div class="grid-2" style="gap:1rem;">
          <div style="display:flex; flex-direction:column; gap:0.75rem;">
            <strong>Gaya Subtitle (${DAFTAR_GAYA_SUBTITLE.length} Pilihan)</strong>
            <div class="bidang">
              <label class="label-bidang">Pilih Preset Gaya</label>
              <select id="sub-gaya-select" class="select">
                ${DAFTAR_GAYA_SUBTITLE.map((g) => `<option value="${g.id}" ${subCfg.gayaDefault === g.id ? 'selected' : ''}>${g.kelompok}: ${g.nama}</option>`).join('')}
              </select>
            </div>
            <div class="grid-2" style="gap:0.5rem;">
              <div class="bidang">
                <label class="label-bidang">Font</label>
                <select id="sub-font" class="select">
                  ${DAFTAR_FONT_SUBTITLE.map((f) => `<option value="${f}" ${subCfg.font === f ? 'selected' : ''}>${f}</option>`).join('')}
                </select>
              </div>
              <div class="bidang">
                <label class="label-bidang">Posisi</label>
                <select id="sub-posisi" class="select">
                  <option value="bawah" ${subCfg.posisi === 'bawah' ? 'selected' : ''}>Bawah (Aman)</option>
                  <option value="tengah" ${subCfg.posisi === 'tengah' ? 'selected' : ''}>Tengah Panel</option>
                  <option value="atas" ${subCfg.posisi === 'atas' ? 'selected' : ''}>Atas</option>
                </select>
              </div>
            </div>
            <div class="bidang">
              <label class="label-bidang">Mode Baris Subtitle</label>
              <select id="sub-mode" class="select">
                <option value="dua-baris" ${subCfg.mode === 'dua-baris' ? 'selected' : ''}>Maks 2 Baris (≤28 karakter/baris, persis narasi)</option>
                <option value="kelompok" ${subCfg.mode === 'kelompok' ? 'selected' : ''}>Per 3 Kata Dinamis</option>
                <option value="kalimat" ${subCfg.mode === 'kalimat' ? 'selected' : ''}>Satu Kalimat Utuh</option>
              </select>
            </div>
            <button type="button" class="btn btn-kecil btn-sekunder" id="btn-terapkan-sub-semua">Terapkan Gaya ke Semua Scene</button>
          </div>

          <div style="display:flex; flex-direction:column; justify-content:center; align-items:center; padding:1.5rem; border-radius:12px; border:2px solid var(--warna-garis); background:#1B1815; text-align:center;">
            <span style="display:inline-block; padding:8px 14px; border-radius:10px; line-height:1.35; font-family:'${subCfg.font || gayaAktif.font}',sans-serif; font-weight:${gayaAktif.tebal}; font-size:1.2rem; color:${gayaAktif.warnaTeks}; background:${gayaAktif.warnaLatar}; text-shadow:2px 2px 0 ${gayaAktif.warnaGaris};">
              Pernahkah kamu melihat<br><span style="color:${gayaAktif.warnaKunci};">pelangi</span> setelah hujan?
            </span>
          </div>
        </div>
      `;

      panel.querySelector('#sub-gaya-select').addEventListener('change', (e) => {
        subCfg.gayaDefault = e.target.value;
        const g = ambilGayaSubtitle(e.target.value);
        subCfg.font = g.font;
        for (const s of proyek.scenes) s.subtitle.gayaId = e.target.value;
        tandaiUbah();
        renderTabKonten(panel);
      });
      panel.querySelector('#sub-font').addEventListener('change', (e) => {
        subCfg.font = e.target.value;
        tandaiUbah();
        renderTabKonten(panel);
      });
      panel.querySelector('#sub-posisi').addEventListener('change', (e) => {
        subCfg.posisi = e.target.value;
        tandaiUbah();
        pemutarObj?.setWaktu(proyek.timeline?.playhead || 0);
      });
      panel.querySelector('#sub-mode').addEventListener('change', (e) => {
        subCfg.mode = e.target.value;
        tandaiUbah();
        tampilkanToast('Mode baris subtitle diperbarui!', 'sukses');
      });
      panel.querySelector('#btn-terapkan-sub-semua').addEventListener('click', () => {
        for (const s of proyek.scenes) s.subtitle = { aktif: true, gayaId: subCfg.gayaDefault, override: {} };
        tandaiUbah();
        tampilkanToast('Gaya subtitle diterapkan ke semua scene!', 'sukses');
      });
    } else {
      const mx = proyek.audio.mixer;
      panel.innerHTML = `
        <strong>Pencampur Audio (Mixer)</strong>
        <div class="grid-2" style="gap:0.85rem; margin-top:0.75rem;">
          ${['narasi', 'musik', 'efek', 'master']
            .map(
              (bus) => `
            <div class="bidang">
              <label class="label-bidang">Volume ${bus.toUpperCase()} (<span class="mono" id="lbl-mx-${bus}">${Math.round((mx[bus] ?? 0.8) * 100)}%</span>)</label>
              <input type="range" min="0" max="1" step="0.05" value="${mx[bus] ?? 0.8}" data-mx="${bus}" />
            </div>
          `
            )
            .join('')}
        </div>
        <button type="button" class="btn btn-sekunder" id="btn-uji-render-mixer" style="margin-top:0.85rem;">🎛️ Uji Render Campuran Audio Offline</button>
      `;

      panel.querySelectorAll('[data-mx]').forEach((inp) => {
        inp.addEventListener('input', (e) => {
          const b = inp.dataset.mx;
          mx[b] = Number(e.target.value);
          panel.querySelector(`#lbl-mx-${b}`).textContent = `${Math.round(mx[b] * 100)}%`;
          tandaiUbah();
        });
      });

      panel.querySelector('#btn-uji-render-mixer').addEventListener('click', async () => {
        try {
          const buf = await renderAudioProyekOffline(proyek);
          tampilkanToast(`Campuran audio berhasil dirender (${buf.duration.toFixed(1)} detik)!`, 'sukses');
        } catch (err) {
          tampilkanToast(err.message, 'galat');
        }
      });
    }
  };

  kontainer.innerHTML = `
    <div style="margin-bottom:1.25rem;">
      <h2>Langkah 4: Suara, Musik, Subtitle & Timeline</h2>
      <p class="teks-sekunder" style="font-size:0.9rem;">Atur narasi, musik prosedural, efek suara, subtitle, lalu selaraskan di timeline multi-track.</p>
    </div>

    <div class="grid-2" style="align-items:start; margin-bottom:1.25rem;">
      <section class="kartu">
        <div class="tab-bar" role="tablist" aria-label="Pengaturan audio dan subtitle">
          <button type="button" class="tab-btn" data-l4-tab="suara" aria-selected="true">Suara</button>
          <button type="button" class="tab-btn" data-l4-tab="musik" aria-selected="false">Musik & Efek</button>
          <button type="button" class="tab-btn" data-l4-tab="subtitle" aria-selected="false">Subtitle</button>
          <button type="button" class="tab-btn" data-l4-tab="mixer" aria-selected="false">Mixer</button>
        </div>
        <div id="wadah-tab-l4"></div>
      </section>

      <section id="wadah-pemutar-l4"></section>
    </div>

    <section id="wadah-timeline-l4"></section>
  `;

  const panelTab = kontainer.querySelector('#wadah-tab-l4');
  kontainer.querySelectorAll('[data-l4-tab]').forEach((b) => {
    b.addEventListener('click', () => {
      kontainer.querySelectorAll('[data-l4-tab]').forEach((x) => x.setAttribute('aria-selected', 'false'));
      b.setAttribute('aria-selected', 'true');
      tabAktif = b.dataset.l4Tab;
      renderTabKonten(panelTab);
    });
  });

  pemutarObj = buatPemutarPratinjau(proyek, {
    onWaktuBerubah: (t) => timelineObj?.perbaruiPlayhead(t)
  });
  kontainer.querySelector('#wadah-pemutar-l4').appendChild(pemutarObj.elemen);

  timelineObj = buatTimelineUI(proyek, {
    onUbah: () => {
      tandaiUbah();
      perbaruiFooter();
    },
    onScrub: (t) => pemutarObj?.setWaktu(t),
    onPutarJeda: () => pemutarObj?.putarAtauJeda()
  });
  kontainer.querySelector('#wadah-timeline-l4').appendChild(timelineObj.elemen);

  renderTabKonten(panelTab);

  return () => {
    hentikanPreviewAudio();
    pemutarObj?.hancurkan();
  };
}
