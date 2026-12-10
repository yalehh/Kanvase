// Langkah 4 Wizard: Suara Natural, Musik 14 Genre & Suasana Berlapis, Subtitle, Mixer 5 Bus + Mode Hemat Perangkat
import {
  DAFTAR_PRESET_SUARA,
  GAYA_BICARA_EMOSI,
  estimasiDurasiNarasi,
  simpanPreferensiSuaraTerakhir
} from '../../lib/suara/pustaka.js';
import {
  ucapkanTeks,
  daftarSuaraBrowser,
  mulaiRekamanMikrofon,
  cekDukunganNeuralTts,
  siapkanSuaraPremiumLokal
} from '../../lib/suara/tts.js';
import {
  DAFTAR_TRACK_MUSIK,
  KELOMPOK_MOOD_MUSIK,
  pilihkanMusikOtomatis
} from '../../lib/musik/pustaka.js';
import {
  DAFTAR_EFEK_SUARA,
  PRESET_SUASANA_BERLAPIS,
  buatBufferMusik,
  buatBufferEfek,
  buatBufferSuasanaBerlapis
} from '../../lib/musik/sintesis.js';
import { DAFTAR_GAYA_SUBTITLE, DAFTAR_FONT_SUBTITLE, ambilGayaSubtitle } from '../../lib/subtitle/gaya.js';
import { pastikanAudioContext, renderAudioProyekOffline } from '../../lib/mixer.js';
import { ambilModeHematPerangkat, simpanModeHematPerangkat } from '../../lib/audio-mesin.js';
import { simpanSatu, bersihkanTeksHtml } from '../../lib/storage.js';
import { bangkitkanTimelineDariProyek } from '../../lib/timeline/model.js';
import { buatPemutarPratinjau } from '../../components/pemutar-pratinjau.js';
import { buatTimelineUI } from '../../components/timeline-ui.js';
import { tampilkanToast } from '../../components/toast.js';
import { ambilDaftarDropdownSuara } from '../../lib/suara/pustaka-permanen.js';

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
      const infoNeural = cekDukunganNeuralTts();
      const kamusTeks = (proyek.kamusPelafalan || [])
        .map((k) => `${k.kata}=${k.baca}`)
        .join('\n');

      panel.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.85rem;">
          <div>
            <strong>Suara Narasi Alami (${DAFTAR_PRESET_SUARA.length} Profil & Preset)</strong>
            <p class="teks-sekunder" style="font-size:0.82rem;">
              ${infoBrowser.adaIndonesia ? 'Suara Indonesia (id-ID) terdeteksi di perangkat.' : 'Menggunakan fallback suara sistem & sintesis 48 kHz lokal.'}
            </p>
          </div>
          <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
            <a href="#/pustaka-suara" class="btn btn-sorot btn-kecil">Pustaka Suara Permanen</a>
            <button type="button" class="btn btn-kecil" id="btn-suara-premium" title="${infoNeural.alasanFallback}">✨ Pasang Model Lokal (~28 MB)</button>
            <button type="button" class="btn btn-utama btn-kecil" id="btn-buat-semua-narasi">🗣️ Sinkronkan Semua Narasi</button>
          </div>
        </div>

        <details style="margin-bottom:0.85rem; padding:0.6rem 0.8rem; border:1.5px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2);">
          <summary style="font-weight:700; font-size:0.84rem; cursor:pointer;">🎭 Suara per Tokoh Tetap Proyek (${(proyek.tokoh || []).length} tokoh)</summary>
          <div id="l4-suara-tokoh-list" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:0.55rem; margin-top:0.6rem;">
            ${
              (proyek.tokoh || []).length === 0
                ? '<p class="teks-sekunder" style="font-size:0.8rem;">Belum ada tokoh di proyek ini.</p>'
                : (proyek.tokoh || [])
                    .map(
                      (tk) => `
                  <div class="bidang">
                    <label class="label-bidang" style="font-size:0.78rem;">${bersihkanTeksHtml(tk.nama)}</label>
                    <select class="select l4-pilih-suara-tokoh" data-tokoh-id="${bersihkanTeksHtml(tk.id)}">
                      <option value="">Memuat Pustaka Suara...</option>
                    </select>
                  </div>`
                    )
                    .join('')
            }
          </div>
        </details>

        <details style="margin-bottom:0.85rem; padding:0.6rem 0.8rem; border:1.5px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2);">
          <summary style="font-weight:700; font-size:0.84rem; cursor:pointer;">📖 Kamus Pelafalan Khusus Proyek (Opsional)</summary>
          <p class="teks-sekunder" style="font-size:0.78rem; margin:0.4rem 0;">Tulis 1 istilah per baris dengan format <code>kata=cara baca</code> (contoh: <code>QRIS=kiu ris</code>, <code>Kanvase=kan vas</code>).</p>
          <textarea id="l4-kamus-pelafalan" class="textarea" rows="3" placeholder="QRIS=kiu ris">${kamusTeks}</textarea>
        </details>

        <div id="daftar-suara-scene" style="display:flex; flex-direction:column; gap:0.75rem;"></div>
      `;

      panel.querySelector('#btn-suara-premium').addEventListener('click', async () => {
        const res = await siapkanSuaraPremiumLokal('lokal-id-sari');
        tampilkanToast(res.aktif ? `${res.model.nama} siap digunakan offline!` : res.pesan, res.aktif ? 'sukses' : 'info');
      });

      panel.querySelector('#l4-kamus-pelafalan').addEventListener('input', (e) => {
        proyek.kamusPelafalan = e.target.value
          .split('\n')
          .map((b) => b.trim())
          .filter(Boolean)
          .map((b) => {
            const [kata, baca] = b.split('=').map((x) => x.trim());
            return kata ? { kata, baca: baca || kata } : null;
          })
          .filter(Boolean);
        tandaiUbah();
      });

      const listEl = panel.querySelector('#daftar-suara-scene');
      const susunOpsiPustakaHtml = (dropdown, selectedId) => {
        const optTerpasang = dropdown.terpasang
          .map((s) => `<option value="${bersihkanTeksHtml(s.id)}" ${s.id === selectedId ? 'selected' : ''}>[Terpasang · ${bersihkanTeksHtml(s.sumber)}] ${bersihkanTeksHtml(s.nama)}</option>`)
          .join('');
        const optBelum = dropdown.belum
          .map((s) => `<option value="${bersihkanTeksHtml(s.id)}" ${s.id === selectedId ? 'selected' : ''}>[${bersihkanTeksHtml(s.sumber)}] ${bersihkanTeksHtml(s.nama)}</option>`)
          .join('');
        return `
          <option value="">-- Ikuti Preset Alami / Bawaan --</option>
          ${optTerpasang ? `<optgroup label="Suara Terpasang Permanen">${optTerpasang}</optgroup>` : ''}
          ${optBelum ? `<optgroup label="Pustaka Suara Lainnya">${optBelum}</optgroup>` : ''}
        `;
      };

      ambilDaftarDropdownSuara().then((dropdown) => {
        panel.querySelectorAll('.l4-pilih-suara-tokoh').forEach((sel) => {
          const tid = sel.dataset.tokohId;
          const entri = (proyek.audio?.suara || []).find((x) => x.tokohId === tid);
          sel.innerHTML = susunOpsiPustakaHtml(dropdown, entri?.suaraId || '');
          sel.addEventListener('change', () => {
            if (!Array.isArray(proyek.audio.suara)) proyek.audio.suara = [];
            let cfg = proyek.audio.suara.find((x) => x.tokohId === tid);
            if (!cfg) {
              cfg = { tokohId: tid, presetId: 'mas-bayu-santai', rate: 1, pitch: 1, volume: 1, jeda: 150 };
              proyek.audio.suara.push(cfg);
            }
            cfg.suaraId = sel.value || undefined;
            tandaiUbah();
            perbaruiFooter();
          });
        });

        panel.querySelectorAll('[data-pilih-suara-pustaka]').forEach((sel) => {
          const sid = sel.dataset.pilihSuaraPustaka;
          const sc = proyek.scenes.find((x) => x.id === sid);
          sel.innerHTML = susunOpsiPustakaHtml(dropdown, sc?.audio?.suaraId || '');
        });
      }).catch(() => {});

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
                Narasi ~${durEst}s / Scene ${sc.durasi}s ${lebihPanjang ? '⚠️' : ''}
              </span>
            </div>
            <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
              <button type="button" class="btn btn-kecil" data-suara-aksi="dengar">▶ Dengar</button>
              <button type="button" class="btn btn-kecil" data-suara-aksi="rekam">🎙️ Rekam 48k</button>
              <button type="button" class="btn btn-kecil ${sc.audio?.sumber === 'senyap' ? 'btn-sorot' : ''}" data-suara-aksi="senyap">🔇 Senyap</button>
            </div>
          </div>

          <div class="grid-3" style="gap:0.45rem; margin-top:0.55rem;">
            <select class="select" data-pilih-suara="${sc.id}" aria-label="Profil suara adegan ${idx + 1}">
              ${DAFTAR_PRESET_SUARA.map((p) => `<option value="${p.id}" ${sc.audio?.presetId === p.id ? 'selected' : ''}>${p.alami ? '★ ' : ''}${p.kelompok}: ${p.nama}</option>`).join('')}
            </select>
            <select class="select" data-pilih-emosi="${sc.id}" aria-label="Emosi adegan ${idx + 1}">
              ${GAYA_BICARA_EMOSI.map((g) => `<option value="${g.id}" ${(sc.audio?.gayaBicara || 'biasa') === g.id ? 'selected' : ''}>Emosi: ${g.nama}</option>`).join('')}
            </select>
            <div style="display:flex; align-items:center; gap:0.35rem;">
              <span class="teks-sekunder" style="font-size:0.75rem; white-space:nowrap;">Sisipan <strong id="lbl-sis-${sc.id}">${sc.audio?.kadarSisipan ?? 25}%</strong></span>
              <input type="range" min="0" max="100" step="5" value="${sc.audio?.kadarSisipan ?? 25}" data-kadar-sisipan="${sc.id}" style="flex:1;" />
            </div>
          </div>

          <div class="grid-2" style="gap:0.45rem; margin-top:0.45rem;">
            <select class="select" data-pilih-suara-pustaka="${sc.id}" aria-label="Suara Pustaka untuk adegan ${idx + 1}">
              <option value="">-- Ikuti Preset Alami / Bawaan --</option>
            </select>
            <input class="input" type="text" data-instruksi-gaya="${sc.id}" value="${bersihkanTeksHtml(sc.audio?.instruksiGaya || '')}" placeholder="Instruksi gaya AI Online (mis. santai, bisik, ceria)..." />
          </div>

          <p class="teks-sekunder" style="font-size:0.84rem; margin-top:0.4rem;">"${sc.narasi || 'Tidak ada teks narasi.'}"</p>
        `;

        row.querySelector(`[data-pilih-suara="${sc.id}"]`).addEventListener('change', (e) => {
          sc.audio = { ...(sc.audio || {}), sumber: 'tts', presetId: e.target.value };
          simpanPreferensiSuaraTerakhir({ presetId: e.target.value });
          tandaiUbah();
          perbaruiFooter();
        });

        row.querySelector(`[data-pilih-suara-pustaka="${sc.id}"]`).addEventListener('change', (e) => {
          sc.audio = { ...(sc.audio || {}), sumber: 'tts', suaraId: e.target.value || undefined };
          tandaiUbah();
          perbaruiFooter();
        });

        row.querySelector(`[data-instruksi-gaya="${sc.id}"]`).addEventListener('input', (e) => {
          sc.audio = { ...(sc.audio || {}), instruksiGaya: e.target.value };
          tandaiUbah();
        });

        row.querySelector(`[data-pilih-emosi="${sc.id}"]`).addEventListener('change', (e) => {
          sc.audio = { ...(sc.audio || {}), gayaBicara: e.target.value };
          simpanPreferensiSuaraTerakhir({ gayaBicara: e.target.value });
          tandaiUbah();
        });

        row.querySelector(`[data-kadar-sisipan="${sc.id}"]`).addEventListener('input', (e) => {
          const val = Number(e.target.value);
          sc.audio = { ...(sc.audio || {}), kadarSisipan: val };
          row.querySelector(`#lbl-sis-${sc.id}`).textContent = `${val}%`;
          tandaiUbah();
        });

        row.querySelector('[data-suara-aksi="dengar"]').addEventListener('click', async () => {
          const ctx = pastikanAudioContext();
          const res = await ucapkanTeks(sc.narasi || 'Halo, ini contoh suara natural.', {
            suaraId: sc.audio?.suaraId,
            presetId: sc.audio?.presetId,
            gayaBicara: sc.audio?.gayaBicara || 'biasa',
            instruksiGaya: sc.audio?.instruksiGaya || '',
            kadarSisipan: sc.audio?.kadarSisipan ?? 25,
            kamus: proyek.kamusPelafalan || [],
            ctx,
            pakaiPustaka: true
          });
          if (res?.diganti && res?.alasan) {
            tampilkanToast(res.alasan, 'info');
          }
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
            pemutarObj?.muatUlangAudio?.();
            tandaiUbah();
            tampilkanToast('Rekaman 48 kHz mono tersimpan ke adegan!', 'sukses');
            renderTabKonten(panel);
            return;
          }
          try {
            btnRekam.textContent = '⏹ Selesai Rekam';
            btnRekam.classList.add('btn-bahaya');
            perekam = await mulaiRekamanMikrofon();
          } catch (err) {
            btnRekam.textContent = '🎙️ Rekam 48k';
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
        pemutarObj?.muatUlangAudio?.();
        tandaiUbah();
        perbaruiFooter();
        timelineObj?.muatUlang();
        tampilkanToast('Durasi narasi semua adegan disinkronkan!', 'sukses');
        renderTabKonten(panel);
      });
    } else if (tabAktif === 'musik') {
      const mCfg = proyek.audio.musik;
      const sCfg = proyek.audio.suasana || { presetId: 'senyap', volume: 0.42 };
      const daftar = DAFTAR_TRACK_MUSIK.filter((t) => moodFilter === 'Semua' || t.mood === moodFilter).slice(0, 32);

      panel.innerHTML = `
        <div class="grid-2" style="gap:1rem;">
          <div style="display:flex; flex-direction:column; gap:0.75rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
              <strong>Pustaka Musik 14 Genre (${DAFTAR_TRACK_MUSIK.length} Trek)</strong>
              <button type="button" class="btn btn-kecil btn-sorot" id="btn-rekomen-musik">✨ Pilihkan Musik Otomatis</button>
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
            <strong>Musik, Suasana Latar, & Efek (${DAFTAR_EFEK_SUARA.length} Efek)</strong>
            <div class="bidang">
              <label class="label-bidang">Volume Musik (${Math.round((mCfg.volume ?? 0.35) * 100)}%)</label>
              <input id="musik-vol" type="range" min="0" max="1" step="0.05" value="${mCfg.volume ?? 0.35}" />
            </div>
            <label style="display:flex; align-items:center; gap:0.5rem; font-size:0.875rem; font-weight:700;">
              <input type="checkbox" id="musik-ducking" ${mCfg.ducking?.aktif !== false ? 'checked' : ''} />
              Aktifkan Ducking Otomatis (musik mengecil saat bicara)
            </label>

            <div class="bidang">
              <label class="label-bidang" for="pilih-suasana-berlapis">Suasana Latar Berlapis</label>
              <div style="display:flex; gap:0.4rem;">
                <select id="pilih-suasana-berlapis" class="select">
                  <option value="senyap" ${sCfg.presetId === 'senyap' ? 'selected' : ''}>Tanpa Suasana Latar</option>
                  ${PRESET_SUASANA_BERLAPIS.map((s) => `<option value="${s.id}" ${sCfg.presetId === s.id ? 'selected' : ''}>${s.nama}</option>`).join('')}
                </select>
                <button type="button" class="btn btn-kecil" id="btn-uji-suasana">▶</button>
              </div>
            </div>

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
          </div>
        </div>
      `;

      panel.querySelector('#filter-mood-musik').addEventListener('change', (e) => {
        moodFilter = e.target.value;
        renderTabKonten(panel);
      });
      panel.querySelector('#btn-rekomen-musik').addEventListener('click', () => {
        const terpilih = pilihkanMusikOtomatis(proyek, Date.now());
        mCfg.trackId = terpilih.id;
        proyek.timeline = bangkitkanTimelineDariProyek(proyek);
        pemutarObj?.muatUlangAudio?.();
        tandaiUbah();
        timelineObj?.muatUlang();
        renderTabKonten(panel);
        tampilkanToast(`"${terpilih.nama}" (${terpilih.mood}) dipilihkan otomatis!`, 'sukses');
      });
      panel.querySelectorAll('[data-musik-putar]').forEach((b) => {
        b.addEventListener('click', () => {
          hentikanPreviewAudio();
          const ctx = pastikanAudioContext();
          if (!ctx) return;
          const buf = buatBufferMusik(ctx, b.dataset.musikPutar, 8, { strukturOtomatis: true });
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
          pemutarObj?.muatUlangAudio?.();
          tandaiUbah();
          timelineObj?.muatUlang();
          renderTabKonten(panel);
        });
      });
      panel.querySelector('#musik-vol').addEventListener('input', (e) => {
        mCfg.volume = Number(e.target.value);
        pemutarObj?.muatUlangAudio?.();
        tandaiUbah();
      });
      panel.querySelector('#musik-ducking').addEventListener('change', (e) => {
        mCfg.ducking = { ...(mCfg.ducking || {}), aktif: e.target.checked };
        pemutarObj?.muatUlangAudio?.();
        tandaiUbah();
      });
      panel.querySelector('#pilih-suasana-berlapis').addEventListener('change', (e) => {
        proyek.audio.suasana = { ...(proyek.audio.suasana || {}), presetId: e.target.value };
        pemutarObj?.muatUlangAudio?.();
        tandaiUbah();
      });
      panel.querySelector('#btn-uji-suasana').addEventListener('click', () => {
        const sid = panel.querySelector('#pilih-suasana-berlapis').value;
        if (sid === 'senyap') return;
        hentikanPreviewAudio();
        const ctx = pastikanAudioContext();
        if (!ctx) return;
        const src = ctx.createBufferSource();
        src.buffer = buatBufferSuasanaBerlapis(ctx, sid, 6);
        src.connect(ctx.destination);
        src.start();
        audioPreviewNode = src;
      });
      panel.querySelector('#btn-uji-sfx').addEventListener('click', () => {
        const ctx = pastikanAudioContext();
        if (!ctx) return;
        const sfxId = panel.querySelector('#pilih-sfx-cepat').value;
        const src = ctx.createBufferSource();
        src.buffer = buatBufferEfek(ctx, sfxId, { acak: true });
        src.connect(ctx.destination);
        src.start();
      });
      panel.querySelector('#btn-pasang-sfx').addEventListener('click', () => {
        const sfxId = panel.querySelector('#pilih-sfx-cepat').value;
        const waktu = Number(proyek.timeline?.playhead || 0);
        proyek.audio.efek.push({ id: `ef_${Date.now().toString(36)}`, sfxId, waktu, volume: 0.8 });
        proyek.timeline = bangkitkanTimelineDariProyek(proyek);
        pemutarObj?.muatUlangAudio?.();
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
      mx.mute = mx.mute || {};
      mx.solo = mx.solo || {};
      mx.pan = mx.pan || {};
      const modeHemat = ambilModeHematPerangkat();
      const daftarBus = [
        { id: 'narasi', label: 'Narasi' },
        { id: 'dialog', label: 'Dialog' },
        { id: 'musik', label: 'Musik' },
        { id: 'efek', label: 'Efek Suara' },
        { id: 'suasana', label: 'Suasana Latar' },
        { id: 'master', label: 'Master (-16 LUFS)' }
      ];

      panel.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
          <strong>Pencampur Audio 5 Bus (48 kHz + Limiter -16 LUFS)</strong>
          <label style="display:flex; align-items:center; gap:0.4rem; font-size:0.82rem; font-weight:700;">
            <input type="checkbox" id="l4-mode-hemat" ${modeHemat ? 'checked' : ''} /> Mode Hemat Perangkat
          </label>
        </div>
        <div class="grid-2" style="gap:0.75rem; margin-top:0.75rem;">
          ${daftarBus
            .map((b) => {
              const isMaster = b.id === 'master';
              const val = mx[b.id] ?? 0.8;
              const panVal = mx.pan[b.id] ?? 0;
              return `
                <div style="border:1.5px solid var(--warna-garis); border-radius:10px; padding:0.65rem; background:var(--warna-permukaan-2);">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; margin-bottom:0.35rem;">
                    <strong style="font-size:0.84rem;">${b.label} (<span class="mono" id="lbl-mx-${b.id}">${Math.round(val * 100)}%</span>)</strong>
                    ${
                      !isMaster
                        ? `<div style="display:flex; gap:0.25rem;">
                            <button type="button" class="btn btn-kecil ${mx.mute[b.id] ? 'btn-bahaya' : ''}" data-mx-mute="${b.id}">Bisu</button>
                            <button type="button" class="btn btn-kecil ${mx.solo[b.id] ? 'btn-sorot' : ''}" data-mx-solo="${b.id}">Solo</button>
                          </div>`
                        : ''
                    }
                  </div>
                  <input type="range" min="0" max="1" step="0.05" value="${val}" data-mx="${b.id}" style="width:100%;" />
                  ${
                    !isMaster
                      ? `<div style="display:flex; align-items:center; gap:0.4rem; margin-top:0.35rem; font-size:0.74rem;">
                          <span class="teks-sekunder">Pan</span>
                          <input type="range" min="-1" max="1" step="0.1" value="${panVal}" data-mx-pan="${b.id}" style="flex:1;" />
                          <span class="mono" id="lbl-pan-${b.id}">${panVal === 0 ? 'Tengah' : panVal < 0 ? `Kiri ${Math.abs(panVal)}` : `Kanan ${panVal}`}</span>
                        </div>`
                      : ''
                  }
                </div>
              `;
            })
            .join('')}
        </div>
        <button type="button" class="btn btn-sekunder" id="btn-uji-render-mixer" style="margin-top:0.85rem;">🎛️ Uji Render Campuran Audio 48 kHz Offline</button>
      `;

      panel.querySelector('#l4-mode-hemat').addEventListener('change', (e) => {
        simpanModeHematPerangkat(e.target.checked);
        pemutarObj?.muatUlangAudio?.();
        tampilkanToast(e.target.checked ? 'Mode Hemat Perangkat diaktifkan.' : 'Mode Penuh diaktifkan.');
      });

      panel.querySelectorAll('[data-mx]').forEach((inp) => {
        inp.addEventListener('input', (e) => {
          const b = inp.dataset.mx;
          mx[b] = Number(e.target.value);
          panel.querySelector(`#lbl-mx-${b}`).textContent = `${Math.round(mx[b] * 100)}%`;
          pemutarObj?.muatUlangAudio?.();
          tandaiUbah();
        });
      });

      panel.querySelectorAll('[data-mx-pan]').forEach((inp) => {
        inp.addEventListener('input', (e) => {
          const b = inp.dataset.mxPan;
          const v = Number(e.target.value);
          mx.pan[b] = v;
          panel.querySelector(`#lbl-pan-${b}`).textContent = v === 0 ? 'Tengah' : v < 0 ? `Kiri ${Math.abs(v)}` : `Kanan ${v}`;
          pemutarObj?.muatUlangAudio?.();
          tandaiUbah();
        });
      });

      panel.querySelectorAll('[data-mx-mute]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const b = btn.dataset.mxMute;
          mx.mute[b] = !mx.mute[b];
          pemutarObj?.muatUlangAudio?.();
          tandaiUbah();
          renderTabKonten(panel);
        });
      });

      panel.querySelectorAll('[data-mx-solo]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const b = btn.dataset.mxSolo;
          mx.solo[b] = !mx.solo[b];
          pemutarObj?.muatUlangAudio?.();
          tandaiUbah();
          renderTabKonten(panel);
        });
      });

      panel.querySelector('#btn-uji-render-mixer').addEventListener('click', async () => {
        try {
          const buf = await renderAudioProyekOffline(proyek);
          tampilkanToast(`Campuran 48 kHz selesai dirender (${buf.duration.toFixed(1)} detik, -16 LUFS)!`, 'sukses');
        } catch (err) {
          tampilkanToast(err.message, 'galat');
        }
      });
    }
  };

  kontainer.innerHTML = `
    <div style="margin-bottom:1.25rem;">
      <h2>Langkah 4: Suara, Musik, Subtitle & Timeline</h2>
      <p class="teks-sekunder" style="font-size:0.9rem;">Atur narasi alami, musik 14 genre, suasana berlapis, efek suara, mixer 5 bus, lalu selaraskan di timeline.</p>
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
      pemutarObj?.muatUlangAudio?.();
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
