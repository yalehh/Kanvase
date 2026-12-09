// Editor Aksi, Ekspresi & Mini Timeline Karakter (10 ekspresi, 16 aksi, properti tangan, preset timeline, Putar/Jeda)
import {
  EKSPRESI_KARAKTER,
  AKSI_16_LIST,
  PROPERTI_TANGAN_LIST,
  TWEEN_DEFAULT_MS,
  normalisasiTweenMs,
  ambilSemuaPresetTimeline,
  simpanPresetTimelineKustom
} from '../lib/tokoh/animasi-aksi.js';
import { tampilkanToast } from './toast.js';

export function buatEditorAksiKarakter({
  getPenempatan,
  getDurasiScene,
  getWaktuSekarang,
  onPerubahan
}) {
  const wadah = document.createElement('div');
  wadah.style.display = 'flex';
  wadah.style.flexDirection = 'column';
  wadah.style.gap = '0.7rem';

  const render = () => {
    const pen = getPenempatan();
    if (!pen) {
      wadah.innerHTML = `<p class="teks-sekunder" style="font-size:0.82rem;">Pasang tokoh di adegan ini untuk mengatur ekspresi dan timeline aksinya.</p>`;
      return;
    }
    const durasiScene = Math.max(1, Number(getDurasiScene?.() || 5));
    if (!Array.isArray(pen.timelineAksi)) pen.timelineAksi = [];
    const tweenMs = normalisasiTweenMs(pen.tweenMs ?? TWEEN_DEFAULT_MS);
    const presets = ambilSemuaPresetTimeline();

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
          <label class="label-bidang">Aksi Utama</label>
          <select id="ak-aksi-utama" class="select">
            ${AKSI_16_LIST.map((a) => `<option value="${a.id}" ${pen.aksi === a.id ? 'selected' : ''}>${a.nama}</option>`).join('')}
          </select>
        </div>
        <div class="bidang">
          <label class="label-bidang">Properti Tangan</label>
          <select id="ak-prop-tangan" class="select">
            ${PROPERTI_TANGAN_LIST.map((p) => `<option value="${p.id}" ${(pen.propertiTangan || 'tidak-ada') === p.id ? 'selected' : ''}>${p.nama}</option>`).join('')}
          </select>
        </div>
      </div>

      <!-- Mini Timeline Urutan Aksi -->
      <div style="padding:0.65rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2); display:flex; flex-direction:column; gap:0.5rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.35rem;">
          <strong style="font-size:0.82rem;">⏱️ Mini Timeline Aksi (${durasiScene}s)</strong>
          <div style="display:flex; gap:0.25rem;">
            ${pen.timelineAksi.length ? `<button type="button" class="btn btn-kecil" id="ak-kosongkan-tl" title="Beralih ke mode aksi tunggal">Kosongkan</button>` : ''}
            <button type="button" class="btn btn-kecil btn-sorot" id="ak-tambah-klip">+ Klip Aksi</button>
          </div>
        </div>

        <label style="display:flex; align-items:center; justify-content:space-between; gap:0.5rem; font-size:0.74rem; font-weight:700;">
          <span>Tween / Blend Klip (<span id="ak-tween-label">${tweenMs}</span> ms)</span>
          <input type="range" id="ak-tween-ms" min="150" max="250" step="10" value="${tweenMs}" style="width:120px;" />
        </label>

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
    });

    wadah.querySelector('#ak-tween-ms')?.addEventListener('input', (e) => {
      pen.tweenMs = normalisasiTweenMs(e.target.value);
      const lblTween = wadah.querySelector('#ak-tween-label');
      if (lblTween) lblTween.textContent = String(pen.tweenMs);
      onPerubahan?.();
    });

    wadah.querySelector('#ak-kosongkan-tl')?.addEventListener('click', () => {
      pen.timelineAksi = [];
      onPerubahan?.();
      render();
    });

    wadah.querySelector('#ak-pilih-preset').addEventListener('change', (e) => {
      const pr = presets.find((x) => x.id === e.target.value);
      if (!pr) return;
      pen.timelineAksi = structuredClone(pr.klip);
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
      pen.timelineAksi.push({
        id: `kl_${Date.now().toString(36)}`,
        aksi: pen.timelineAksi.length === 0 ? 'jalan' : pen.timelineAksi.length === 1 ? 'kaget' : 'menunjuk',
        ekspresi: pen.timelineAksi.length === 1 ? 'kaget' : 'senang',
        mulai: Number(Math.min(Math.max(0, durasiScene - 1), akhirTerakhir).toFixed(1)),
        durasi: 1.5,
        kecepatan: 1,
        ulang: true,
        propertiTangan: pen.propertiTangan || 'tidak-ada'
      });
      onPerubahan?.();
      render();
    });

    const daftarEl = wadah.querySelector('#ak-daftar-klip');
    pen.timelineAksi.forEach((k, idx) => {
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
            ${AKSI_16_LIST.map((a) => `<option value="${a.id}" ${k.aksi === a.id ? 'selected' : ''}>${a.nama}</option>`).join('')}
          </select>
          <select data-k="ekspresi" class="select" style="font-size:0.74rem; padding:0.25rem;">
            ${EKSPRESI_KARAKTER.map((ex) => `<option value="${ex.id}" ${k.ekspresi === ex.id ? 'selected' : ''}>${ex.nama}</option>`).join('')}
          </select>
          <button type="button" class="btn btn-kecil btn-bahaya" data-hapus="${idx}" style="min-height:26px; padding:0 0.45rem;">✕</button>
        </div>
        <div style="display:flex; gap:0.35rem; align-items:center; font-size:0.7rem;">
          <label>Mulai(s) <input data-k="mulai" type="number" min="0" max="60" step="0.2" value="${k.mulai}" class="input" style="width:52px; padding:0.15rem 0.25rem;" /></label>
          <label>Durasi(s) <input data-k="durasi" type="number" min="0.2" max="30" step="0.2" value="${k.durasi}" class="input" style="width:52px; padding:0.15rem 0.25rem;" /></label>
          <label>Kec <input data-k="kecepatan" type="number" min="0.4" max="2.5" step="0.1" value="${k.kecepatan || 1}" class="input" style="width:48px; padding:0.15rem 0.25rem;" /></label>
          <label style="display:inline-flex; gap:0.2rem; align-items:center;"><input data-k="ulang" type="checkbox" ${k.ulang !== false ? 'checked' : ''} /> Loop</label>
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
          else if (key === 'mulai' || key === 'durasi' || key === 'kecepatan') k[key] = Number(e.target.value);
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
    segarkan: render
  };
}
