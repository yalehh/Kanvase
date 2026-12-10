// Komponen Pemutar Pratinjau Terpadu (SVG animasi + Audio 48 kHz Terjadwal Presisi + Subtitle + Zona Aman)
import { renderScene } from '../lib/renderer.js';
import {
  kumpulkanSemuaSegmenProyek,
  ambilGayaSubtitle
} from '../lib/subtitle/gaya.js';
import { hitungTotalDurasiProyek, pastikanAudioContext } from '../lib/mixer.js';
import { praMuatAudioProyek, jadwalkanAudioLinimasa } from '../lib/audio-mesin.js';
import { ucapkanTeks, hentikanUcapan } from '../lib/suara/tts.js';
import { bacaPengaturan, tulisPengaturan } from '../lib/storage.js';
import { ambilKonfigAnimasiProyek } from '../lib/tokoh/kurva-easing.js';

function hitungAmplitudoAudioPadaWaktu(asetPreload, scene, waktuDalamScene) {
  const rekamanId = scene?.audio?.rekamanId;
  if (!rekamanId || !asetPreload?.rekaman?.has?.(rekamanId)) return null;
  const buf = asetPreload.rekaman.get(rekamanId);
  if (!buf || typeof buf.getChannelData !== 'function') return null;
  const ch = buf.getChannelData(0);
  const sr = buf.sampleRate || 48000;
  const pusat = Math.floor(Math.max(0, waktuDalamScene) * sr);
  const jendela = Math.max(128, Math.floor(sr * 0.03));
  const awal = Math.max(0, pusat - Math.floor(jendela / 2));
  const akhir = Math.min(ch.length, awal + jendela);
  if (akhir <= awal) return 0;
  let sumSq = 0;
  for (let i = awal; i < akhir; i++) {
    sumSq += ch[i] * ch[i];
  }
  const rms = Math.sqrt(sumSq / (akhir - awal));
  return Math.max(0, Math.min(1, rms * 3.8));
}

export function buatPemutarPratinjau(proyek, opsi = {}) {
  const wadah = document.createElement('div');
  wadah.className = 'kanvas-bungkus';

  const rasio = proyek?.pengaturan?.rasio || '9:16';
  const totalDur = hitungTotalDurasiProyek(proyek);
  const segmenSub = kumpulkanSemuaSegmenProyek(proyek);

  wadah.innerHTML = `
    <div style="display:flex; width:100%; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
      <strong id="label-scene-pemutar" style="font-size:0.9rem;">Adegan 1</strong>
      <div style="display:flex; gap:0.5rem; align-items:center; flex-wrap:wrap;">
        <span id="status-audio-pemutar" class="teks-sekunder" style="font-size:0.75rem; font-weight:700;" hidden>Menyiapkan audio...</span>
        <label style="font-size:0.78rem; display:inline-flex; align-items:center; gap:0.3rem;">
          <input type="checkbox" id="cek-zona-aman" /> Zona aman platform
        </label>
        <span class="mono" id="info-fps-pemutar" style="font-size:0.75rem; opacity:0.75;">-- fps</span>
      </div>
    </div>

    <div class="panggung-svg-bingkai" data-rasio="${rasio}" style="aspect-ratio:${rasio.replace(':', '/')};">
      <div id="panggung-svg-isi" style="width:100%; height:100%;"></div>
      <div id="lapisan-subtitle-live" style="position:absolute; left:8%; right:8%; text-align:center; pointer-events:none; bottom:18%;"></div>
      <div id="lapisan-zona-aman" class="zona-aman-overlay" hidden></div>
    </div>

    <div style="width:100%; display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap;">
      <button type="button" class="btn btn-utama btn-kecil" id="btn-putar-jeda" aria-label="Putar pratinjau">▶ Putar</button>
      <button type="button" class="btn btn-kecil" id="btn-ulang-putar" aria-label="Ulang dari awal">↺ Ulang</button>
      <input type="range" id="slider-waktu-putar" min="0" max="${totalDur}" step="0.05" value="0" aria-label="Posisi waktu pratinjau" style="flex:1; min-width:120px;" />
      <span class="mono" id="teks-waktu-putar" style="font-size:0.8rem;">0.0 / ${totalDur.toFixed(1)}s</span>
    </div>
  `;

  const svgIsi = wadah.querySelector('#panggung-svg-isi');
  const subEl = wadah.querySelector('#lapisan-subtitle-live');
  const zonaEl = wadah.querySelector('#lapisan-zona-aman');
  const cekZona = wadah.querySelector('#cek-zona-aman');
  const btnPutar = wadah.querySelector('#btn-putar-jeda');
  const btnUlang = wadah.querySelector('#btn-ulang-putar');
  const slider = wadah.querySelector('#slider-waktu-putar');
  const teksWaktu = wadah.querySelector('#teks-waktu-putar');
  const labelScene = wadah.querySelector('#label-scene-pemutar');
  const infoFps = wadah.querySelector('#info-fps-pemutar');
  const statusAudioEl = wadah.querySelector('#status-audio-pemutar');

  let sedangPutar = false;
  let waktuSekarang = Number(opsi.waktuAwal || 0);
  let rafId = null;
  let terakhirFrame = 0;
  let sceneTerakhirId = null;
  let sesiJadwalAudio = null;
  let asetPreload = null;
  let penghitungFrame = 0;
  let awalUkurFps = 0;
  let frameTerlewat = 0;
  let hitungFpsRendah = 0;
  let modeHematOtomatis = false;

  cekZona.addEventListener('change', () => {
    zonaEl.hidden = !cekZona.checked;
  });

  const cariScene = (t) => {
    const scenes = proyek?.scenes || [];
    let acc = 0;
    for (let i = 0; i < scenes.length; i++) {
      const dur = Math.max(1, Number(scenes[i].durasi || 5));
      if (t < acc + dur || i === scenes.length - 1) {
        return { scene: scenes[i], indeks: i, lokal: Math.max(0, t - acc) };
      }
      acc += dur;
    }
    return { scene: scenes[0], indeks: 0, lokal: 0 };
  };

  const renderPadaWaktu = (t) => {
    const { scene, indeks, lokal } = cariScene(t);
    if (!scene) return;
    labelScene.textContent = `Adegan ${indeks + 1}: ${scene.judul || 'Tanpa Judul'}`;
    const amplitudoAudio = hitungAmplitudoAudioPadaWaktu(asetPreload, scene, lokal);
    const konfigAnim = ambilKonfigAnimasiProyek(proyek);
    renderScene(scene, proyek, svgIsi, {
      waktu: lokal,
      waktuTotal: t,
      scenes: proyek?.scenes || [],
      idSuffix: 'pemutar',
      amplitudoAudio,
      modeHemat: Boolean(konfigAnim.modeHemat || modeHematOtomatis)
    });

    const aktif = segmenSub.find((s) => t >= s.mulai && t <= s.selesai);
    if (aktif) {
      const gaya = ambilGayaSubtitle(aktif.gayaId || proyek?.subtitle?.gayaDefault);
      const pos = proyek?.subtitle?.posisi || 'bawah';
      const font = proyek?.subtitle?.font || gaya.font;
      if (pos === 'tengah') {
        subEl.style.top = '45%';
        subEl.style.bottom = 'auto';
        subEl.style.transform = 'translateY(-50%)';
      } else if (pos === 'atas') {
        subEl.style.top = '15%';
        subEl.style.bottom = 'auto';
        subEl.style.transform = 'none';
      } else {
        subEl.style.bottom = '16%';
        subEl.style.top = 'auto';
        subEl.style.transform = 'none';
      }
      const barisHtml = String(aktif.teks || '')
        .split('\n')
        .map((b) =>
          b
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
        )
        .join('<br>');
      const garisBingkai =
        gaya.warnaLatar && gaya.warnaLatar !== 'transparent' && !gaya.warnaLatar.startsWith('rgba')
          ? `border:2px solid ${gaya.warnaGaris};`
          : '';
      const bayangan =
        gaya.warnaLatar === 'transparent' ? `text-shadow:1px 1px 0 ${gaya.warnaGaris};` : '';
      subEl.innerHTML = `<span style="display:inline-block; padding:6px 12px; border-radius:10px; line-height:1.3; font-family:'${font}',sans-serif; font-weight:${gaya.tebal}; font-size:0.86rem; color:${gaya.warnaTeks}; background:${gaya.warnaLatar}; ${garisBingkai} ${bayangan}">${barisHtml}</span>`;
    } else {
      subEl.innerHTML = '';
    }

    slider.value = String(Math.min(totalDur, t));
    teksWaktu.textContent = `${t.toFixed(1)} / ${totalDur.toFixed(1)}s`;
    if (opsi.onWaktuBerubah) opsi.onWaktuBerubah(t);
  };

  const hentikanAudio = () => {
    hentikanUcapan();
    if (sesiJadwalAudio) {
      sesiJadwalAudio.hentikan();
      sesiJadwalAudio = null;
    }
  };

  const jeda = () => {
    sedangPutar = false;
    btnPutar.textContent = '▶ Putar';
    cancelAnimationFrame(rafId);
    hentikanAudio();
  };

  const putar = async () => {
    if (sedangPutar) {
      jeda();
      return;
    }
    if (waktuSekarang >= totalDur - 0.05) waktuSekarang = 0;
    sedangPutar = true;
    btnPutar.textContent = '⏸ Jeda';
    sceneTerakhirId = null;

    // Pra-muat & jadwalkan musik, suasana, rekaman, & SFX dengan AudioContext.currentTime (48 kHz)
    const ctx = pastikanAudioContext();
    if (ctx) {
      statusAudioEl.hidden = false;
      statusAudioEl.textContent = 'Menyiapkan audio...';
      try {
        if (!asetPreload) {
          asetPreload = await praMuatAudioProyek(proyek, ctx, (msg) => {
            statusAudioEl.textContent = msg;
          });
        }
        if (sedangPutar) {
          sesiJadwalAudio = await jadwalkanAudioLinimasa(ctx, proyek, {
            offsetVideo: waktuSekarang,
            preloaded: asetPreload
          });
        }
      } catch {
        // Tetap putar pratinjau visual bila audio perangkat dibatasi
      } finally {
        statusAudioEl.hidden = true;
      }
    }
    if (!sedangPutar) return;

    terakhirFrame = performance.now();
    awalUkurFps = terakhirFrame;
    penghitungFrame = 0;
    frameTerlewat = 0;
    hitungFpsRendah = 0;

    const loop = (now) => {
      if (!sedangPutar) return;
      const dtRaw = (now - terakhirFrame) / 1000;
      if (dtRaw > 1 / 20) frameTerlewat++;
      const dt = Math.min(0.1, dtRaw);
      terakhirFrame = now;
      waktuSekarang += dt;

      penghitungFrame++;
      if (now - awalUkurFps >= 800) {
        const fps = Math.round((penghitungFrame * 1000) / (now - awalUkurFps));
        if (fps > 0 && fps < 28) {
          hitungFpsRendah++;
          if (hitungFpsRendah >= 2) modeHematOtomatis = true;
        } else {
          hitungFpsRendah = 0;
        }
        const modeDev = bacaPengaturan('mode-pengembang', false) === true;
        infoFps.textContent = modeDev
          ? `${fps} fps • terlewat: ${frameTerlewat}${modeHematOtomatis ? ' • Hemat' : ''}`
          : `${fps} fps`;
        tulisPengaturan('diag-fps-terakhir', {
          fps,
          frameTerlewat,
          modeHematOtomatis,
          diukur: new Date().toISOString()
        });
        awalUkurFps = now;
        penghitungFrame = 0;
      }

      if (waktuSekarang >= totalDur) {
        waktuSekarang = totalDur;
        renderPadaWaktu(waktuSekarang);
        jeda();
        return;
      }

      const { scene } = cariScene(waktuSekarang);
      if (scene && scene.id !== sceneTerakhirId) {
        sceneTerakhirId = scene.id;
        if (scene.audio?.sumber === 'tts' && !scene.audio?.rekamanId && (scene.narasi || '').trim()) {
          ucapkanTeks(scene.narasi, {
            presetId: scene.audio.presetId,
            gayaBicara: scene.audio.gayaBicara || 'biasa',
            kadarSisipan: scene.audio.kadarSisipan ?? 25,
            kamus: proyek.kamusPelafalan || []
          }).catch(() => {});
        }
      }

      renderPadaWaktu(waktuSekarang);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
  };

  btnPutar.addEventListener('click', putar);
  btnUlang.addEventListener('click', () => {
    jeda();
    asetPreload = null;
    waktuSekarang = 0;
    renderPadaWaktu(0);
  });
  slider.addEventListener('input', () => {
    jeda();
    waktuSekarang = Number(slider.value);
    renderPadaWaktu(waktuSekarang);
  });

  renderPadaWaktu(waktuSekarang);
  if (opsi.autoPutar) {
    setTimeout(() => {
      if (wadah.isConnected && !sedangPutar) {
        putar();
      }
    }, 60);
  }

  return {
    elemen: wadah,
    setWaktu(t) {
      waktuSekarang = Math.max(0, Math.min(totalDur, Number(t) || 0));
      renderPadaWaktu(waktuSekarang);
    },
    muatUlangAudio() {
      asetPreload = null;
    },
    putarAtauJeda: putar,
    hancurkan() {
      jeda();
    }
  };
}
