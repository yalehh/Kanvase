// Dialog Detail Template & Alur Otomatis 5 Tahap Template Preset Satu Klik
import { bukaModal } from './modal.js';
import { buatPemutarPratinjau } from './pemutar-pratinjau.js';
import { tampilkanToast } from './toast.js';
import { buatProyek } from '../lib/proyek.js';
import { navigasiKe } from '../router.js';
import { bersihkanTeksHtml } from '../lib/storage.js';
import { eksporVideoProyek, PRESET_EKSPOR } from '../lib/ekspor/mesin.js';
import { hitungTotalDurasiProyek } from '../lib/mixer.js';
import {
  formatDurasiLabel,
  parseDaftarTokohTeks,
  parsePaletWarna,
  buatSesiAlurSatuKlik
} from '../lib/template-satu-klik.js';

export function bukaDetailTemplateSatuKlik(tpl, { onBuatSekarang } = {}) {
  const box = document.createElement('div');
  box.id = 'modal-detail-template-satu-klik';
  box.style.display = 'flex';
  box.style.flexDirection = 'column';
  box.style.gap = '0.9rem';

  const tokohList = parseDaftarTokohTeks(tpl.tokoh);
  const palet = parsePaletWarna(tpl.paletWarna);
  const rincian = Array.isArray(tpl.rincianAdegan) ? tpl.rincianAdegan : [];

  box.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
      <span class="tag-kategori" style="background:var(--warna-aksen-2); color:#FFFFFF;">${bersihkanTeksHtml(tpl.genre)}</span>
      <span class="tag-kategori tabular">${formatDurasiLabel(tpl.durasiDetik)} (${tpl.durasiDetik} detik)</span>
    </div>
    <p style="font-size:0.95rem; line-height:1.5;">${bersihkanTeksHtml(tpl.premis)}</p>

    <div style="display:grid; gap:0.75rem; background:var(--warna-permukaan-2); border:var(--tebal-garis) solid var(--warna-garis); border-radius:var(--radius-sm); padding:0.9rem;">
      <div>
        <div class="label-bidang" style="font-size:0.78rem; color:var(--warna-teks-sekunder); margin-bottom:0.3rem;">Daftar Tokoh (${tokohList.length})</div>
        <ul style="margin:0; padding-left:1.1rem; display:grid; gap:0.25rem; font-size:0.86rem;">
          ${tokohList
            .map(
              (tk) =>
                `<li><strong>${bersihkanTeksHtml(tk.nama)}</strong> — ${bersihkanTeksHtml(tk.deskripsi)}</li>`
            )
            .join('')}
        </ul>
      </div>

      <div>
        <div class="label-bidang" style="font-size:0.78rem; color:var(--warna-teks-sekunder); margin-bottom:0.35rem;">Palet Warna</div>
        <div style="display:flex; flex-wrap:wrap; gap:0.45rem; align-items:center;">
          ${palet.daftarWarna
            .map(
              (w) => `
              <span style="display:inline-flex; align-items:center; gap:0.35rem; font-size:0.78rem; font-weight:600; background:var(--warna-permukaan); border:1.5px solid var(--warna-garis); border-radius:8px; padding:0.2rem 0.5rem;">
                <span aria-hidden="true" style="width:12px; height:12px; border-radius:3px; border:1px solid var(--warna-garis); background:${w.hex}; display:inline-block;"></span>
                ${bersihkanTeksHtml(w.nama)}
              </span>
            `
            )
            .join('')}
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:0.65rem;">
        <div>
          <div class="label-bidang" style="font-size:0.78rem; color:var(--warna-teks-sekunder);">Suasana Musik</div>
          <div style="font-size:0.86rem; font-weight:600;">${bersihkanTeksHtml(tpl.suasanaMusik)}</div>
        </div>
        <div>
          <div class="label-bidang" style="font-size:0.78rem; color:var(--warna-teks-sekunder);">Gaya Narasi</div>
          <div style="font-size:0.86rem; font-weight:600;">${bersihkanTeksHtml(tpl.gayaNarasi)}</div>
        </div>
      </div>

      <div>
        <div class="label-bidang" style="font-size:0.78rem; color:var(--warna-teks-sekunder); margin-bottom:0.35rem;">Rincian Adegan (${rincian.length} adegan · Total ${tpl.durasiDetik} detik)</div>
        <ol id="detail-rincian-adegan" style="margin:0; padding:0; list-style:none; display:grid; gap:0.45rem; max-height:220px; overflow-y:auto;">
          ${rincian
            .map(
              (ad) => `
              <li style="background:var(--warna-permukaan); border:1.5px solid var(--warna-garis); border-radius:8px; padding:0.5rem 0.65rem; font-size:0.82rem;">
                <div style="display:flex; justify-content:space-between; gap:0.5rem; margin-bottom:0.2rem;">
                  <strong>Adegan ${Number(ad.nomor)}</strong>
                  <span class="tabular" style="font-weight:700; color:var(--warna-aksen-2);">${Number(ad.durasiDetik)} detik</span>
                </div>
                <div style="line-height:1.4;">${bersihkanTeksHtml(ad.deskripsiVisual)}</div>
                <div class="teks-sekunder" style="font-size:0.78rem; margin-top:0.15rem;">Narasi: ${bersihkanTeksHtml(ad.narasi)}</div>
              </li>
            `
            )
            .join('')}
        </ol>
      </div>
    </div>

    <div style="display:flex; justify-content:flex-end; gap:0.65rem; flex-wrap:wrap; margin-top:0.25rem;">
      <button type="button" class="btn" id="btn-detail-tutup" style="min-height:44px;">Tutup</button>
      <button type="button" class="btn btn-utama" id="btn-detail-buat" style="min-height:44px;">Buat Sekarang</button>
    </div>
  `;

  const tutup = bukaModal({
    judul: tpl.judul,
    isiNode: box,
    lebarMaks: 660
  });

  box.querySelector('#btn-detail-tutup').addEventListener('click', tutup);
  box.querySelector('#btn-detail-buat').addEventListener('click', () => {
    tutup();
    if (typeof onBuatSekarang === 'function') onBuatSekarang(tpl);
  });
}

function ikonStatusTahap(status) {
  if (status === 'selesai') return '✓';
  if (status === 'proses') return '⏳';
  if (status === 'gagal') return '!';
  return '•';
}

export function bukaProsesSatuKlik(tpl, opsi = {}) {
  const wadah = document.createElement('div');
  wadah.id = 'modal-alur-satu-klik';
  wadah.style.display = 'flex';
  wadah.style.flexDirection = 'column';
  wadah.style.gap = '0.85rem';

  wadah.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
      <span class="tag-kategori" style="background:var(--warna-aksen-2); color:#FFFFFF;">${bersihkanTeksHtml(tpl.genre)}</span>
      <span class="tag-kategori tabular">Target ${formatDurasiLabel(tpl.durasiDetik)} (${tpl.durasiDetik} dtk)</span>
    </div>

    <div id="ringkasan-progres-satu-klik" style="border:var(--tebal-garis) solid var(--warna-garis); border-radius:var(--radius-sm); padding:0.65rem 0.8rem; background:var(--warna-permukaan-2); display:flex; flex-direction:column; gap:0.4rem;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
        <strong id="label-tahap-aktif-sk" style="font-size:0.84rem;">Mempersiapkan alur satu klik...</strong>
        <span id="persen-progres-sk" class="tabular" style="font-size:0.86rem; font-weight:800; color:var(--warna-aksen);">0%</span>
      </div>
      <progress id="bar-progres-sk" max="100" value="0" style="width:100%; height:12px;"></progress>
    </div>

    <div id="satu-klik-layout-wrap">
      <div id="wadah-hasil-satu-klik" hidden></div>
      <ol id="daftar-progres-satu-klik" style="list-style:none; display:flex; flex-direction:column; gap:0.45rem; margin:0; padding:0;"></ol>
    </div>
  `;

  let pemutar = null;
  let kontrolEkspor = null;
  let ditutup = false;
  let variasiCounter = Number(opsi.variasiSeed || 0);
  let sesiAktif = null;
  let pratinjauSudahDimuat = false;

  const tutup = bukaModal({
    judul: `Membuat: ${tpl.judul}`,
    isiNode: wadah,
    lebarMaks: 880,
    onTutup: () => {
      ditutup = true;
      pemutar?.hancurkan?.();
      kontrolEkspor?.abort?.();
    }
  });

  const layoutWrap = wadah.querySelector('#satu-klik-layout-wrap');
  const daftarEl = wadah.querySelector('#daftar-progres-satu-klik');
  const hasilEl = wadah.querySelector('#wadah-hasil-satu-klik');
  const labelAktifEl = wadah.querySelector('#label-tahap-aktif-sk');
  const persenEl = wadah.querySelector('#persen-progres-sk');
  const barEl = wadah.querySelector('#bar-progres-sk');

  const renderTahap = (daftarTahap, proyek, infoProgres = {}) => {
    if (ditutup) return;

    const persen = Number.isFinite(Number(infoProgres.persentase)) ? Number(infoProgres.persentase) : 0;
    persenEl.textContent = `${persen}%`;
    barEl.value = persen;
    if (infoProgres.tahapAktifLabel) {
      const semuaSelesai = daftarTahap.every((x) => x.status === 'selesai');
      labelAktifEl.textContent = semuaSelesai
        ? `Selesai · Karya "${proyek?.judul || tpl.judul}" siap diputar & tersimpan di Karya Saya`
        : infoProgres.tahapAktifLabel;
    }

    daftarEl.innerHTML = daftarTahap
      .map((item) => {
        const bg =
          item.status === 'selesai'
            ? 'var(--warna-permukaan)'
            : item.status === 'proses'
              ? 'var(--warna-sorot)'
              : item.status === 'gagal'
                ? '#FEF2F2'
                : 'var(--warna-permukaan-2)';
        const borderCol =
          item.status === 'gagal' ? 'var(--warna-bahaya)' : 'var(--warna-garis)';
        const badgeBg =
          item.status === 'selesai'
            ? 'var(--warna-sukses)'
            : item.status === 'proses'
              ? 'var(--warna-aksen)'
              : item.status === 'gagal'
                ? 'var(--warna-bahaya)'
                : 'var(--warna-permukaan-2)';
        const badgeFg =
          item.status === 'menunggu' ? 'var(--warna-teks)' : '#FFFFFF';

        return `
          <li data-tahap="${item.tahap}" data-status="${item.status}" style="border:var(--tebal-garis) solid ${borderCol}; border-radius:var(--radius-sm); padding:0.45rem 0.68rem; background:${bg}; display:flex; flex-direction:column; gap:0.32rem;">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:0.5rem;">
              <div style="display:flex; align-items:center; gap:0.5rem; min-width:0;">
                <span aria-hidden="true" style="width:22px; height:22px; border-radius:999px; background:${badgeBg}; color:${badgeFg}; border:2px solid var(--warna-garis); display:inline-flex; align-items:center; justify-content:center; font-size:0.72rem; font-weight:800; flex-shrink:0;">${ikonStatusTahap(item.status)}</span>
                <span style="font-size:0.81rem; font-weight:700; color:var(--warna-teks); line-height:1.3;">${item.tahap}. ${bersihkanTeksHtml(item.label)}</span>
              </div>
              <span class="tabular" style="font-size:0.72rem; font-weight:700; white-space:nowrap; color:${item.status === 'gagal' ? 'var(--warna-bahaya)' : 'var(--warna-teks-sekunder)'};">
                ${item.status === 'selesai' ? `Selesai (${item.persentase}%)` : item.status === 'proses' ? `Berjalan (${item.persentase}%)` : item.status === 'gagal' ? 'Gagal' : `${item.persentase}%`}
              </span>
            </div>
            ${
              item.status === 'gagal'
                ? `<div style="display:flex; align-items:center; justify-content:space-between; gap:0.6rem; flex-wrap:wrap; padding-top:0.2rem;">
                     <span role="alert" style="font-size:0.8rem; color:var(--warna-bahaya); font-weight:600;">${bersihkanTeksHtml(item.pesanGalat)}</span>
                     <button type="button" class="btn btn-utama btn-kecil" data-coba-lagi="${item.tahap}" style="min-height:40px;">Coba Lagi</button>
                   </div>`
                : ''
            }
          </li>
        `;
      })
      .join('');

    daftarEl.querySelectorAll('[data-coba-lagi]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sesiAktif?.cobaLagiTahap(Number(btn.dataset.cobaLagi));
      });
    });

    const semuaSelesai = daftarTahap.every((x) => x.status === 'selesai');
    if (semuaSelesai && proyek && !pratinjauSudahDimuat) {
      pratinjauSudahDimuat = true;
      tampilkanPratinjauDanAksi(proyek);
      if (typeof opsi.onSelesai === 'function') {
        opsi.onSelesai(proyek);
      }
    }
  };

  const tampilkanPratinjauDanAksi = (proyek) => {
    const durasiAktual = hitungTotalDurasiProyek(proyek);
    const targetDurasi = Number(tpl.durasiDetik || durasiAktual);
    const selisih = durasiAktual - targetDurasi;
    const melenceng = selisih !== 0;

    layoutWrap.className = 'satu-klik-hasil-grid';
    hasilEl.hidden = false;
    hasilEl.style.display = 'flex';
    hasilEl.style.flexDirection = 'column';
    hasilEl.style.gap = '0.65rem';
    hasilEl.innerHTML = `<div id="wadah-pratinjau-satu-klik"></div>`;

    // Bersihkan panel kanan sebelumnya bila dibuat ulang dengan variasi
    layoutWrap.querySelector('#panel-kanan-satu-klik')?.remove();

    const panelKanan = document.createElement('div');
    panelKanan.id = 'panel-kanan-satu-klik';
    panelKanan.style.display = 'flex';
    panelKanan.style.flexDirection = 'column';
    panelKanan.style.gap = '0.75rem';
    panelKanan.appendChild(daftarEl);

    const teksPeringatanDurasi = melenceng
      ? `<div id="peringatan-durasi-satu-klik" role="status" style="font-size:0.78rem; font-weight:700; padding:0.4rem 0.6rem; border-radius:8px; border:1.5px solid ${Math.abs(selisih) > 3 ? 'var(--warna-bahaya)' : '#D97706'}; background:${Math.abs(selisih) > 3 ? '#FEF2F2' : '#FFFBEB'}; color:${Math.abs(selisih) > 3 ? 'var(--warna-bahaya)' : '#92400E'};">
           ⚠️ Durasi aktual ${selisih > 0 ? `+${selisih}` : selisih} detik dari target ${targetDurasi} detik.
         </div>`
      : '';

    const ringkasanDanAksi = document.createElement('div');
    ringkasanDanAksi.style.borderTop = 'var(--tebal-garis) solid var(--warna-garis)';
    ringkasanDanAksi.style.paddingTop = '0.75rem';
    ringkasanDanAksi.style.display = 'flex';
    ringkasanDanAksi.style.flexDirection = 'column';
    ringkasanDanAksi.style.gap = '0.65rem';
    ringkasanDanAksi.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
        <strong style="font-size:0.95rem;">Pratinjau Karya Siap</strong>
        <span id="info-durasi-aktual-sk" class="teks-sekunder tabular" style="font-size:0.82rem; font-weight:700;">Durasi aktual: ${durasiAktual} detik · ${proyek.scenes.length} adegan · ${proyek.tokoh.length} tokoh SVG</span>
      </div>
      ${teksPeringatanDurasi}
      <div class="bidang">
        <label for="select-preset-ekspor-cepat" class="label-bidang" style="font-size:0.78rem;">Kualitas Ekspor</label>
        <select id="select-preset-ekspor-cepat" class="select" style="min-height:42px; font-size:0.84rem;">
          ${PRESET_EKSPOR.map((p) => `<option value="${p.id}" ${p.id === (proyek.ekspor?.preset || 'shorts-1080') ? 'selected' : ''}>${bersihkanTeksHtml(p.nama)}</option>`).join('')}
        </select>
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:0.55rem;">
        <button type="button" class="btn btn-utama" id="btn-satu-klik-ekspor" style="min-height:44px; flex:1 1 130px;">Ekspor Video</button>
        <button type="button" class="btn btn-sorot" id="btn-satu-klik-edit" style="min-height:44px; flex:1 1 130px;">Edit di Studio</button>
        <button type="button" class="btn" id="btn-satu-klik-variasi" style="min-height:44px; flex:1 1 180px;">Buat Ulang dengan Variasi</button>
      </div>
      <div id="status-ekspor-satu-klik" hidden style="border:var(--tebal-garis) solid var(--warna-garis); border-radius:var(--radius-sm); padding:0.7rem; background:var(--warna-permukaan-2); display:none; flex-direction:column; gap:0.45rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
          <span id="teks-progres-ekspor-sk" style="font-size:0.82rem; font-weight:700;">Menyiapkan ekspor...</span>
          <button type="button" class="btn btn-kecil" id="btn-batal-ekspor-sk">Batalkan</button>
        </div>
        <progress id="bar-progres-ekspor-sk" max="100" value="0" style="width:100%; height:14px;"></progress>
      </div>
    `;
    panelKanan.appendChild(ringkasanDanAksi);
    layoutWrap.appendChild(panelKanan);

    pemutar?.hancurkan?.();
    pemutar = buatPemutarPratinjau(proyek, { autoPutar: opsi.autoPutar !== false });
    hasilEl.querySelector('#wadah-pratinjau-satu-klik').appendChild(pemutar.elemen);

    panelKanan.querySelector('#btn-satu-klik-edit').addEventListener('click', () => {
      pemutar?.hancurkan?.();
      tutup();
      navigasiKe(`#/proyek/${proyek.id}/langkah/3`);
    });

    panelKanan.querySelector('#btn-satu-klik-variasi').addEventListener('click', () => {
      pemutar?.hancurkan?.();
      pemutar = null;
      variasiCounter += 1;
      pratinjauSudahDimuat = false;
      layoutWrap.className = '';
      hasilEl.hidden = true;
      hasilEl.innerHTML = '';
      layoutWrap.appendChild(daftarEl);
      panelKanan.remove();
      tampilkanToast(`Membuat variasi baru ke-${variasiCounter}...`);
      mulaiSesi();
    });

    const btnEkspor = panelKanan.querySelector('#btn-satu-klik-ekspor');
    const selectPreset = panelKanan.querySelector('#select-preset-ekspor-cepat');
    const statusBox = panelKanan.querySelector('#status-ekspor-satu-klik');
    const teksEkspor = panelKanan.querySelector('#teks-progres-ekspor-sk');
    const barEkspor = panelKanan.querySelector('#bar-progres-ekspor-sk');
    const btnBatal = panelKanan.querySelector('#btn-batal-ekspor-sk');

    btnBatal.addEventListener('click', () => {
      kontrolEkspor?.abort?.();
    });

    btnEkspor.addEventListener('click', async () => {
      pemutar?.hancurkan?.();
      kontrolEkspor = new AbortController();
      btnEkspor.disabled = true;
      statusBox.hidden = false;
      statusBox.style.display = 'flex';
      barEkspor.value = 5;
      teksEkspor.textContent = 'Menyiapkan aset dan audio...';

      try {
        const hasil = await eksporVideoProyek(
          proyek,
          { presetId: selectPreset.value, format: proyek.ekspor?.format || 'mp4' },
          (fraksi, pesan) => {
            if (ditutup) return;
            barEkspor.value = Math.round(Math.min(1, Math.max(0, fraksi)) * 100);
            teksEkspor.textContent = pesan || 'Merender video...';
          },
          kontrolEkspor.signal
        );
        if (ditutup) return;
        barEkspor.value = 100;
        teksEkspor.textContent = `Selesai (${hasil.format.toUpperCase()}) · ${hasil.namaFile}`;
        const url = URL.createObjectURL(hasil.blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = hasil.namaFile;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        tampilkanToast(`Video "${hasil.namaFile}" berhasil diekspor!`, 'sukses');
      } catch (err) {
        if (!ditutup) {
          teksEkspor.textContent = err?.message || 'Ekspor dibatalkan atau gagal.';
          tampilkanToast(teksEkspor.textContent, 'galat');
        }
      } finally {
        kontrolEkspor = null;
        if (!ditutup) btnEkspor.disabled = false;
      }
    });
  };

  function mulaiSesi() {
    sesiAktif = buatSesiAlurSatuKlik(tpl, {
      jedaMs: opsi.jedaMs ?? 90,
      variasiSeed: variasiCounter,
      injeksiGagalTahap: opsi.injeksiGagalTahap,
      simpanProyekFn: async (draf) => buatProyek(draf),
      onUpdate: renderTahap
    });
    sesiAktif.mulai();
  }

  mulaiSesi();

  return { get sesi() { return sesiAktif; }, tutup };
}
