// Editor Aksi, Ekspresi & Mini Timeline Karakter (>40 gerakan, 10+ ekspresi, kurva easing, auto-fit, & pratinjau slow-mo)
import {
  EKSPRESI_KARAKTER,
  PUSTAKA_GERAKAN,
  KATEGORI_GERAKAN,
  KURVA_EASING_LIST,
  PROPERTI_TANGAN_LIST,
  ambilSemuaPresetTimeline,
  simpanPresetTimelineKustom,
  sesuaikanDurasiGerakanKeAdegan,
  ambilInfoGerakan
} from '../lib/tokoh/animasi-aksi.js';
import { bungkusSvgTokohMandiri } from '../lib/tokoh/rig.js';
import { buatTokohBeruangTosca } from '../lib/tokoh/animasi-aksi.js';
import { tampilkanToast } from './toast.js';

function renderOpsiGerakanTergrup(selectedId = 'idle') {
  const katOrder = KATEGORI_GERAKAN.filter((k) => k !== 'Semua');
  return katOrder
    .map((kat) => {
      const items = PUSTAKA_GERAKAN.filter((g) => g.kategori === kat);
      if (!items.length) return '';
      return `<optgroup label="${kat} (${items.length})">${items
        .map((a) => `<option value="${a.id}" ${selectedId === a.id ? 'selected' : ''}>${a.nama}</option>`)
        .join('')}</optgroup>`;
    })
    .join('');
}

export function buatEditorAksiKarakter({
  getPenempatan,
  getTokoh,
  getDurasiScene,
  getWaktuSekarang,
  onPerubahan
}) {
  const wadah = document.createElement('div');
  wadah.style.display = 'flex';
  wadah.style.flexDirection = 'column';
  wadah.style.gap = '0.7rem';

  let kecepatanSlowMo = 0.5;
  let putarSlowMo = false;
  let waktuSlowMo = 0;
  let rafSlowMo = null;
  let lastTsSlowMo = 0;

  const stopSlowMo = () => {
    putarSlowMo = false;
    if (rafSlowMo) cancelAnimationFrame(rafSlowMo);
    rafSlowMo = null;
  };

  const render = () => {
    stopSlowMo();
    const pen = getPenempatan();
    if (!pen) {
      wadah.innerHTML = `<p class="teks-sekunder" style="font-size:0.82rem;">Pasang tokoh di adegan ini untuk mengatur ekspresi dan timeline aksinya.</p>`;
      return;
    }
    const durasiScene = Math.max(1, Number(getDurasiScene?.() || 5));
    if (!Array.isArray(pen.timelineAksi)) pen.timelineAksi = [];
    const presets = ambilSemuaPresetTimeline();
    const tokohRef = getTokoh?.() || buatTokohBeruangTosca();

    wadah.innerHTML = `
      <div>
        <div class="label-bidang" style="margin-bottom:0.3rem;">10 Ekspresi Instan (Transisi Halus)</div>
        <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:0.3rem;">
          ${EKSPRESI_KARAKTER.map(
            (ex) =>
              `<button type="button" class="btn btn-kecil ${pen.ekspresi === ex.id ? 'btn-utama' : ''}" data-ekspresi="${ex.id}" style="justify-content:flex-start; font-size:0.74rem; padding:0.25rem 0.5rem; min-height:30px;">${ex.ikon} ${ex.nama}</button>`
          ).join('')}
        </div>
      </div>

      <div class="grid-2" style="gap:0.45rem;">
        <div class="bidang">
          <label class="label-bidang">Aksi Utama (${PUSTAKA_GERAKAN.length} gerakan)</label>
          <select id="ak-aksi-utama" class="select">
            ${renderOpsiGerakanTergrup(pen.aksi || 'idle')}
          </select>
        </div>
        <div class="bidang">
          <label class="label-bidang">Properti Tangan</label>
          <select id="ak-prop-tangan" class="select">
            ${PROPERTI_TANGAN_LIST.map((p) => `<option value="${p.id}" ${(pen.propertiTangan || 'tidak-ada') === p.id ? 'selected' : ''}>${p.nama}</option>`).join('')}
          </select>
        </div>
      </div>

      <!-- Pratinjau Gerakan Slow-Motion -->
      <div style="padding:0.55rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan); display:flex; gap:0.6rem; align-items:center; flex-wrap:wrap;">
        <div id="ak-slowmo-svg" style="width:78px; height:94px; background:var(--warna-permukaan-2); border:1.5px solid var(--warna-garis); border-radius:8px; display:flex; align-items:center; justify-content:center; flex-shrink:0;"></div>
        <div style="flex:1; min-width:150px; display:flex; flex-direction:column; gap:0.35rem;">
          <strong style="font-size:0.78rem;">🎬 Pratinjau Gerakan (${ambilInfoGerakan(pen.aksi || 'idle').nama})</strong>
          <div style="display:flex; gap:0.3rem; align-items:center; flex-wrap:wrap;">
            <button type="button" class="btn btn-kecil btn-sorot" id="ak-slowmo-btn" style="min-height:30px; padding:0.15rem 0.5rem;">▶ Putar</button>
            <select id="ak-slowmo-kec" class="select" style="width:auto; min-height:30px; padding:0.15rem 0.4rem; font-size:0.72rem;" aria-label="Kecepatan pratinjau gerakan">
              <option value="0.25" ${kecepatanSlowMo === 0.25 ? 'selected' : ''}>0.25x (Sangat Lambat)</option>
              <option value="0.5" ${kecepatanSlowMo === 0.5 ? 'selected' : ''}>0.5x (Slow-Mo)</option>
              <option value="0.75" ${kecepatanSlowMo === 0.75 ? 'selected' : ''}>0.75x</option>
              <option value="1" ${kecepatanSlowMo === 1 ? 'selected' : ''}>1x (Normal)</option>
            </select>
          </div>
          <span class="teks-sekunder" style="font-size:0.7rem;">Uji antisipasi, kelengkungan lengan, & ikut-susulan rambut sebelum ekspor.</span>
        </div>
      </div>

      <!-- Mini Timeline Urutan Aksi -->
      <div style="padding:0.65rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2); display:flex; flex-direction:column; gap:0.5rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.35rem;">
          <strong style="font-size:0.82rem;">⏱️ Mini Timeline Aksi (${durasiScene}s)</strong>
          <div style="display:flex; gap:0.25rem; flex-wrap:wrap;">
            ${pen.timelineAksi.length ? `<button type="button" class="btn btn-kecil" id="ak-autofit-tl" title="Sesuaikan otomatis durasi semua klip ke durasi adegan">↔ Pas Durasi</button>` : ''}
            ${pen.timelineAksi.length ? `<button type="button" class="btn btn-kecil" id="ak-kosongkan-tl" title="Beralih ke mode aksi tunggal">Kosongkan</button>` : ''}
            <button type="button" class="btn btn-kecil btn-sorot" id="ak-tambah-klip">+ Klip Aksi</button>
          </div>
        </div>

        <div style="display:flex; gap:0.35rem; align-items:center; flex-wrap:wrap;">
          <select id="ak-pilih-preset" class="select" style="flex:1; min-width:130px; font-size:0.75rem;">
            <option value="">Terapkan Preset Aksi...</option>
            ${presets.map((pr) => `<option value="${pr.id}">${pr.nama}</option>`).join('')}
          </select>
          <button type="button" class="btn btn-kecil" id="ak-simpan-preset" title="Simpan rangkaian aksi saat ini sebagai preset">💾 Preset</button>
        </div>

        <!-- Bar visual timeline -->
        <div style="position:relative; height:26px; background:var(--warna-permukaan); border:2px solid var(--warna-garis); border-radius:8px; overflow:hidden;">
          ${pen.timelineAksi
            .map((k, idx) => {
              const left = Math.max(0, Math.min(100, (Number(k.mulai || 0) / durasiScene) * 100));
              const width = Math.max(6, Math.min(100 - left, (Number(k.durasi || 1) / durasiScene) * 100));
              const warna = ['#F6C85F', '#2A9D8F', '#E4572E', '#235699'][idx % 4];
              const teks = warna === '#235699' ? '#FBF6EC' : '#2A2420';
              return `<div style="position:absolute; top:2px; bottom:2px; left:${left.toFixed(1)}%; width:${width.toFixed(1)}%; background:${warna}; color:${teks}; border:1.5px solid #2A2420; border-radius:5px; font-size:0.65rem; font-weight:800; padding:0 4px; display:flex; align-items:center; overflow:hidden; white-space:nowrap;">${k.aksi}</div>`;
            })
            .join('')}
          ${
            pen.timelineAksi.length === 0
              ? `<div style="font-size:0.7rem; opacity:0.65; text-align:center; line-height:22px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; padding:0 6px;">Klik "+ Klip Aksi" untuk urutan</div>`
              : ''
          }
        </div>

        <div id="ak-daftar-klip" style="display:flex; flex-direction:column; gap:0.4rem;"></div>
      </div>
    `;

    const slowMoEl = wadah.querySelector('#ak-slowmo-svg');
    const gambarSlowMo = () => {
      if (!slowMoEl) return;
      const aksiUji = pen.timelineAksi?.[0]?.aksi || pen.aksi || 'idle';
      const kurvaUji = pen.timelineAksi?.[0]?.kurvaEasing || ambilInfoGerakan(aksiUji).kurvaDefault;
      slowMoEl.innerHTML = bungkusSvgTokohMandiri(tokohRef, {
        lebar: 74,
        tinggi: 90,
        aksi: aksiUji,
        pose: pen.pose || 'berdiri',
        ekspresi: pen.ekspresi || 'senang',
        waktu: waktuSlowMo,
        kurvaEasing: kurvaUji,
        gayaGerak: pen.gayaGerak || tokohRef.gayaGerak || 'realistis',
        propertiTangan: pen.propertiTangan || 'tidak-ada'
      });
    };
    gambarSlowMo();

    const btnSlowMo = wadah.querySelector('#ak-slowmo-btn');
    btnSlowMo?.addEventListener('click', () => {
      if (putarSlowMo) {
        stopSlowMo();
        btnSlowMo.textContent = '▶ Putar';
        return;
      }
      putarSlowMo = true;
      btnSlowMo.textContent = '⏸ Jeda';
      lastTsSlowMo = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const loopSlowMo = (now) => {
        if (!putarSlowMo || !wadah.isConnected) {
          stopSlowMo();
          return;
        }
        const dt = Math.min(0.08, (now - lastTsSlowMo) / 1000);
        lastTsSlowMo = now;
        waktuSlowMo += dt * kecepatanSlowMo;
        gambarSlowMo();
        rafSlowMo = requestAnimationFrame(loopSlowMo);
      };
      if (typeof requestAnimationFrame === 'function') {
        rafSlowMo = requestAnimationFrame(loopSlowMo);
      }
    });

    wadah.querySelector('#ak-slowmo-kec')?.addEventListener('change', (e) => {
      kecepatanSlowMo = Number(e.target.value) || 0.5;
    });

    wadah.querySelectorAll('[data-ekspresi]').forEach((b) => {
      b.addEventListener('click', () => {
        pen.ekspresi = b.dataset.ekspresi;
        const wNow = Number(getWaktuSekarang?.() ?? 0);
        const aktifKlip = pen.timelineAksi.find((k) => wNow >= Number(k.mulai || 0) && wNow <= Number(k.mulai || 0) + Number(k.durasi || 1));
        if (aktifKlip) aktifKlip.ekspresi = b.dataset.ekspresi;
        onPerubahan?.();
        render();
      });
    });

    wadah.querySelector('#ak-aksi-utama').addEventListener('change', (e) => {
      pen.aksi = e.target.value;
      if (pen.aksi === 'membaca') pen.propertiTangan = 'buku';
      else if (pen.aksi === 'minum') pen.propertiTangan = 'gelas';
      else if (pen.propertiTangan === 'buku' || pen.propertiTangan === 'gelas') pen.propertiTangan = 'tidak-ada';
      if (pen.timelineAksi.length > 0) {
        pen.timelineAksi = [];
        tampilkanToast(`Aksi tunggal "${pen.aksi}" aktif`, 'sukses');
      }
      onPerubahan?.();
      render();
    });

    wadah.querySelector('#ak-prop-tangan').addEventListener('change', (e) => {
      pen.propertiTangan = e.target.value;
      const wNow = Number(getWaktuSekarang?.() ?? 0);
      const aktifKlip = pen.timelineAksi.find((k) => wNow >= Number(k.mulai || 0) && wNow <= Number(k.mulai || 0) + Number(k.durasi || 1));
      if (aktifKlip) aktifKlip.propertiTangan = e.target.value;
      onPerubahan?.();
      gambarSlowMo();
    });

    wadah.querySelector('#ak-autofit-tl')?.addEventListener('click', () => {
      pen.timelineAksi = sesuaikanDurasiGerakanKeAdegan(pen.timelineAksi, durasiScene);
      onPerubahan?.();
      render();
      tampilkanToast(`Durasi klip disesuaikan ke ${durasiScene} detik!`, 'sukses');
    });

    wadah.querySelector('#ak-kosongkan-tl')?.addEventListener('click', () => {
      pen.timelineAksi = [];
      onPerubahan?.();
      render();
    });

    wadah.querySelector('#ak-pilih-preset').addEventListener('change', (e) => {
      const pr = presets.find((x) => x.id === e.target.value);
      if (!pr) return;
      pen.timelineAksi = sesuaikanDurasiGerakanKeAdegan(structuredClone(pr.klip), durasiScene);
      onPerubahan?.();
      render();
      tampilkanToast(`Preset "${pr.nama}" diterapkan!`, 'sukses');
    });

    wadah.querySelector('#ak-simpan-preset').addEventListener('click', () => {
      if (!pen.timelineAksi.length) {
        pen.timelineAksi = [
          {
            id: `kl_${Date.now().toString(36)}`,
            aksi: pen.aksi || 'melambai',
            ekspresi: pen.ekspresi || 'senang',
            mulai: 0,
            durasi: durasiScene,
            kecepatan: 1,
            ulang: true,
            kurvaEasing: ambilInfoGerakan(pen.aksi || 'melambai').kurvaDefault,
            durasiBlend: 0.3,
            propertiTangan: pen.propertiTangan || 'tidak-ada'
          }
        ];
      }
      const nama = `Preset ${pen.timelineAksi[0]?.aksi || 'Saya'}`;
      simpanPresetTimelineKustom(nama, pen.timelineAksi);
      tampilkanToast(`Disimpan sebagai "${nama}"!`, 'sukses');
      render();
    });

    wadah.querySelector('#ak-tambah-klip').addEventListener('click', () => {
      const akhirTerakhir = pen.timelineAksi.reduce((mx, k) => Math.max(mx, Number(k.mulai || 0) + Number(k.durasi || 1)), 0);
      const aksiBaru = pen.timelineAksi.length === 0 ? 'jalan' : pen.timelineAksi.length === 1 ? 'kaget' : 'menunjuk';
      pen.timelineAksi.push({
        id: `kl_${Date.now().toString(36)}`,
        aksi: aksiBaru,
        ekspresi: pen.timelineAksi.length === 1 ? 'kaget' : 'senang',
        mulai: Number(Math.min(Math.max(0, durasiScene - 1), akhirTerakhir).toFixed(1)),
        durasi: 1.5,
        kecepatan: 1,
        ulang: true,
        kurvaEasing: ambilInfoGerakan(aksiBaru).kurvaDefault,
        durasiBlend: 0.3,
        propertiTangan: pen.propertiTangan || 'tidak-ada'
      });
      onPerubahan?.();
      render();
    });

    const daftarEl = wadah.querySelector('#ak-daftar-klip');
    pen.timelineAksi.forEach((k, idx) => {
      const kurvaAktif = k.kurvaEasing || ambilInfoGerakan(k.aksi || 'idle').kurvaDefault || 'easeInOut';
      const row = document.createElement('div');
      row.style.padding = '0.4rem';
      row.style.border = '1.5px solid var(--warna-garis)';
      row.style.borderRadius = '8px';
      row.style.background = 'var(--warna-permukaan)';
      row.style.display = 'flex';
      row.style.flexDirection = 'column';
      row.style.gap = '0.35rem';
      row.innerHTML = `
        <div style="display:flex; gap:0.3rem; align-items:center;">
          <select data-k="aksi" class="select" style="font-size:0.74rem; padding:0.25rem;">
            ${renderOpsiGerakanTergrup(k.aksi || 'idle')}
          </select>
          <select data-k="ekspresi" class="select" style="font-size:0.74rem; padding:0.25rem;">
            ${EKSPRESI_KARAKTER.map((ex) => `<option value="${ex.id}" ${k.ekspresi === ex.id ? 'selected' : ''}>${ex.nama}</option>`).join('')}
          </select>
          <button type="button" class="btn btn-kecil btn-bahaya" data-hapus="${idx}" style="min-height:26px; padding:0 0.45rem;">✕</button>
        </div>
        <div style="display:flex; gap:0.35rem; align-items:center; font-size:0.7rem; flex-wrap:wrap;">
          <label>Mulai(s) <input data-k="mulai" type="number" min="0" max="60" step="0.2" value="${k.mulai}" class="input" style="width:50px; padding:0.15rem 0.25rem;" /></label>
          <label>Durasi(s) <input data-k="durasi" type="number" min="0.2" max="30" step="0.2" value="${k.durasi}" class="input" style="width:50px; padding:0.15rem 0.25rem;" /></label>
          <label>Kec <input data-k="kecepatan" type="number" min="0.4" max="2.5" step="0.1" value="${k.kecepatan || 1}" class="input" style="width:46px; padding:0.15rem 0.25rem;" /></label>
          <label style="display:inline-flex; gap:0.2rem; align-items:center;"><input data-k="ulang" type="checkbox" ${k.ulang !== false ? 'checked' : ''} /> Loop</label>
        </div>
        <div style="display:flex; gap:0.35rem; align-items:center; font-size:0.7rem; flex-wrap:wrap;">
          <label style="flex:1; min-width:120px;">Kurva
            <select data-k="kurvaEasing" class="select" style="font-size:0.7rem; padding:0.18rem 0.3rem;">
              ${KURVA_EASING_LIST.map((kv) => `<option value="${kv.id}" ${kurvaAktif === kv.id ? 'selected' : ''}>${kv.nama}</option>`).join('')}
            </select>
          </label>
          <label>Blend(s) <input data-k="durasiBlend" type="number" min="0.2" max="0.45" step="0.05" value="${Number(k.durasiBlend || 0.3)}" class="input" style="width:50px; padding:0.15rem 0.25rem;" /></label>
        </div>
      `;

      row.querySelector('[data-hapus]').addEventListener('click', () => {
        pen.timelineAksi.splice(idx, 1);
        onPerubahan?.();
        render();
      });
      row.querySelectorAll('[data-k]').forEach((inp) => {
        inp.addEventListener('change', (e) => {
          const key = inp.dataset.k;
          if (key === 'ulang') k[key] = e.target.checked;
          else if (key === 'mulai' || key === 'durasi' || key === 'kecepatan' || key === 'durasiBlend') k[key] = Number(e.target.value);
          else k[key] = e.target.value;
          onPerubahan?.();
          render();
        });
      });

      daftarEl.appendChild(row);
    });
  };

  render();
  return {
    elemen: wadah,
    segarkan: render,
    hancurkan: stopSlowMo
  };
}

