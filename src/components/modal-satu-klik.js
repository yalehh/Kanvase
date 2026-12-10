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
  buatSesiAlurSatuKlik,
  petakanGayaGerakTemplate,
  petakanLatarTemplateKePreset,
  ambilInfoLatarTemplate
} from '../lib/template-satu-klik.js';
import { GAYA_GERAK_PRESETS } from '../lib/tokoh/kurva-easing.js';
import { PRESET_LATAR, renderOpsiPresetLatarGrouped } from '../lib/latar/preset-latar.js';
import { buatPanelPemilihKualitas } from './pemilih-kualitas.js';
import {
  normalisasiKualitasVideo,
  ambilKualitasEfektifTemplate,
  simpanKualitasTemplate,
  simpanKualitasTerakhir,
  formatBadgeKualitas,
  estimasiEksporVideo,
  deteksiKemampuanPerangkat,
  KUALITAS_STANDAR
} from '../lib/preset-kualitas.js';
import { PROFIL_SUARA_ALAMI, GAYA_BICARA_EMOSI } from '../lib/suara/pustaka.js';
import { DAFTAR_GAYA_BAHASA } from '../lib/suara/gaya-bahasa.js';
import { DAFTAR_TRACK_MUSIK } from '../lib/musik/pustaka.js';
import { PRESET_SUASANA_BERLAPIS } from '../lib/musik/sintesis.js';
import {
  ambilDaftarDropdownSuara,
  isiSuaraTemplateOtomatis
} from '../lib/suara/pustaka-permanen.js';

export function bukaDetailTemplateSatuKlik(tpl, { kualitasAwal, onKualitasUbah, onBuatSekarang } = {}) {
  const box = document.createElement('div');
  box.id = 'modal-detail-template-satu-klik';
  box.style.display = 'flex';
  box.style.flexDirection = 'column';
  box.style.gap = '0.9rem';

  const tokohList = parseDaftarTokohTeks(tpl.tokoh);
  const palet = parsePaletWarna(tpl.paletWarna);
  const rincian = Array.isArray(tpl.rincianAdegan) ? tpl.rincianAdegan : [];
  const infoLatar = ambilInfoLatarTemplate(tpl);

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
          <div style="font-size:0.86rem; font-weight:600;">${bersihkanTeksHtml(tpl.gayaNarasi || tpl.gayaBahasaBawaan || 'Santai')}</div>
        </div>
        ${
          tpl.latarBawaan
            ? `<div>
                 <div class="label-bidang" style="font-size:0.78rem; color:var(--warna-teks-sekunder);">Latar Bawaan</div>
                 <div style="font-size:0.86rem; font-weight:600;">${bersihkanTeksHtml(tpl.latarBawaan)}</div>
                 ${
                   infoLatar.latarSementara
                     ? `<div class="teks-sekunder" style="font-size:0.76rem; margin-top:0.15rem;">Pengganti sementara: <strong>${bersihkanTeksHtml(infoLatar.namaPengganti)}</strong></div>`
                     : ''
                 }
               </div>`
            : ''
        }
        ${
          tpl.gayaGerak
            ? `<div>
                 <div class="label-bidang" style="font-size:0.78rem; color:var(--warna-teks-sekunder);">Gaya Gerak Karakter</div>
                 <div style="font-size:0.86rem; font-weight:600;">${bersihkanTeksHtml(tpl.gayaGerak)}</div>
               </div>`
            : ''
        }
      </div>

      <div>
        <div class="label-bidang" style="font-size:0.78rem; color:var(--warna-teks-sekunder); margin-bottom:0.35rem;">Rincian Adegan (${rincian.length} adegan · Total ${tpl.durasiDetik} detik)</div>
        <ol id="detail-rincian-adegan" style="margin:0; padding:0; list-style:none; display:grid; gap:0.45rem; max-height:220px; overflow-y:auto;">
          ${rincian
            .map(
              (ad) => `
              <li style="background:var(--warna-permukaan); border:1.5px solid var(--warna-garis); border-radius:8px; padding:0.5rem 0.65rem; font-size:0.82rem;">
                <div style="display:flex; justify-content:space-between; gap:0.5rem; margin-bottom:0.2rem;">
                  <strong>Adegan ${Number(ad.nomor)}${ad.latar ? ` · ${bersihkanTeksHtml(ad.latar)}` : ''}</strong>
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

    <div id="wadah-pemilih-kualitas-detail"></div>

    <details id="detail-atur-suara-musik" style="border:var(--tebal-garis) solid var(--warna-garis); border-radius:var(--radius-sm); padding:0.75rem 0.9rem; background:var(--warna-permukaan-2);">
      <summary style="font-weight:800; font-size:0.9rem; cursor:pointer;">🎙️ Atur Latar, Gaya Gerak, Suara & Musik</summary>
      <div id="sk-info-pengganti-suara" style="display:none; margin-top:0.65rem; padding:0.55rem 0.7rem; border:1.5px solid #D97706; border-radius:8px; background:#FEF3C7; color:#78350F; font-size:0.8rem;"></div>
      <div class="grid-2" style="gap:0.65rem; margin-top:0.75rem;">
        <div class="bidang">
          <label class="label-bidang" for="sk-latar-bawaan">Latar Utama (Opsional Ganti)</label>
          <select id="sk-latar-bawaan" class="select">
            <option value="">Otomatis (${bersihkanTeksHtml(infoLatar.latarSementara ? `sementara: ${infoLatar.namaPengganti}` : (tpl.latarBawaan || 'Sesuai adegan template'))})</option>
            ${renderOpsiPresetLatarGrouped('', '', { izinkanKosong: true })}
          </select>
        </div>
        <div class="bidang">
          <label class="label-bidang" for="sk-gaya-gerak">Gaya Gerak Animasi</label>
          <select id="sk-gaya-gerak" class="select">
            <option value="">Bawaan Template (${bersihkanTeksHtml(tpl.gayaGerak || 'Realistis')})</option>
            ${GAYA_GERAK_PRESETS.map((g) => `<option value="${g.id}">${bersihkanTeksHtml(g.nama)}</option>`).join('')}
          </select>
        </div>
        <div class="bidang">
          <label class="label-bidang" for="sk-gaya-bahasa">Gaya Bahasa Naskah</label>
          <select id="sk-gaya-bahasa" class="select">
            ${DAFTAR_GAYA_BAHASA.map((g) => `<option value="${g.id}" ${(tpl.gayaBahasaBawaan || 'santai') === g.id ? 'selected' : ''}>${bersihkanTeksHtml(g.nama)}</option>`).join('')}
          </select>
        </div>
        <div class="bidang">
          <label class="label-bidang" for="sk-suara-narator">Suara Narator (Pustaka Suara)</label>
          <select id="sk-suara-narator" class="select">
            ${PROFIL_SUARA_ALAMI.map((s) => `<option value="${s.id}" ${(tpl.profilSuaraBawaan?.narator || 'mas-bayu-santai') === s.id ? 'selected' : ''}>${bersihkanTeksHtml(s.nama)}</option>`).join('')}
          </select>
        </div>
        <div class="bidang">
          <label class="label-bidang" for="sk-gaya-bicara">Emosi Narasi</label>
          <select id="sk-gaya-bicara" class="select">
            ${GAYA_BICARA_EMOSI.map((e) => `<option value="${e.id}">${bersihkanTeksHtml(e.nama)}</option>`).join('')}
          </select>
        </div>
        <div class="bidang">
          <label class="label-bidang" for="sk-instruksi-gaya">Instruksi Gaya Bicara (untuk AI Online)</label>
          <input id="sk-instruksi-gaya" class="input" type="text" placeholder="Contoh: santai, bisik hangat, ceria..." />
        </div>
        <div class="bidang">
          <label class="label-bidang" for="sk-musik-track">Musik Latar</label>
          <select id="sk-musik-track" class="select">
            <option value="">Otomatis sesuai template (${bersihkanTeksHtml(tpl.genreMusikBawaan || 'sesuai suasana')})</option>
            ${DAFTAR_TRACK_MUSIK.slice(0, 42).map((m) => `<option value="${m.id}" ${tpl.genreMusikBawaan === m.id ? 'selected' : ''}>${bersihkanTeksHtml(m.mood)}: ${bersihkanTeksHtml(m.nama)}</option>`).join('')}
          </select>
        </div>
        <div class="bidang">
          <label class="label-bidang" for="sk-suasana-latar">Suasana Latar Berlapis</label>
          <select id="sk-suasana-latar" class="select">
            <option value="senyap">Tanpa Suasana Latar</option>
            ${PRESET_SUASANA_BERLAPIS.map((s) => `<option value="${s.id}" ${tpl.suasanaLatarBawaan === s.id ? 'selected' : ''}>${bersihkanTeksHtml(s.nama)} — ${bersihkanTeksHtml(s.deskripsi)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div id="sk-suara-tokoh-wadah" style="margin-top:0.7rem; display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:0.55rem;"></div>
      <div style="margin-top:0.6rem; display:flex; justify-content:flex-end;">
        <a href="#/pustaka-suara" class="btn btn-kecil">Kelola Pustaka Suara Permanen →</a>
      </div>
    </details>

    <div style="display:flex; justify-content:flex-end; gap:0.65rem; flex-wrap:wrap; margin-top:0.25rem;">
      <button type="button" class="btn" id="btn-detail-tutup" style="min-height:44px;">Tutup</button>
      <button type="button" class="btn btn-utama" id="btn-detail-buat" style="min-height:44px;">Buat Sekarang</button>
    </div>
  `;

  let kualitasDipilih = normalisasiKualitasVideo(
    kualitasAwal || ambilKualitasEfektifTemplate(tpl),
    tpl.kualitasBawaan || KUALITAS_STANDAR
  );
  const panelKualitas = buatPanelPemilihKualitas({
    nilaiAwal: kualitasDipilih,
    rekomendasi: tpl.kualitasBawaan || KUALITAS_STANDAR,
    durasiDetik: tpl.durasiDetik,
    judulBagian: 'Preset Kualitas Video',
    onChange: (baru) => {
      kualitasDipilih = baru;
      simpanKualitasTemplate(tpl.id, baru);
      onKualitasUbah?.(baru);
    }
  });
  box.querySelector('#wadah-pemilih-kualitas-detail').appendChild(panelKualitas.elemen);

  const tutup = bukaModal({
    judul: tpl.judul,
    isiNode: box,
    lebarMaks: 720
  });

  const selNarator = box.querySelector('#sk-suara-narator');
  const wadahTokohSuara = box.querySelector('#sk-suara-tokoh-wadah');
  const infoPengganti = box.querySelector('#sk-info-pengganti-suara');
  let idPustakaSet = new Set();

  Promise.all([
    ambilDaftarDropdownSuara(),
    isiSuaraTemplateOtomatis({
      ...tpl,
      tokohIds: tokohList.map((t) => t.nama),
      suaraTokohDefault: Object.fromEntries(
        tokohList.map((t) => [t.nama, tpl.profilSuaraBawaan?.tokoh?.[t.nama] || tpl.profilSuaraBawaan?.narator || 'lokal-id-bayu'])
      ),
      presetSuara: tpl.profilSuaraBawaan?.narator || 'lokal-id-bayu'
    })
  ]).then(([dropdown, autoFill]) => {
    idPustakaSet = new Set(dropdown.semua.map((s) => s.id));
    const buatOpsiPustaka = (selectedId) => {
      const grupTerpasang = dropdown.terpasang
        .map((s) => `<option value="${bersihkanTeksHtml(s.id)}" ${s.id === selectedId ? 'selected' : ''}>[Terpasang · ${bersihkanTeksHtml(s.sumber)}] ${bersihkanTeksHtml(s.nama)}</option>`)
        .join('');
      const grupBelum = dropdown.belum
        .map((s) => `<option value="${bersihkanTeksHtml(s.id)}" ${s.id === selectedId ? 'selected' : ''}>[${bersihkanTeksHtml(s.sumber)}] ${bersihkanTeksHtml(s.nama)}</option>`)
        .join('');
      const grupAlami = PROFIL_SUARA_ALAMI
        .map((s) => `<option value="${bersihkanTeksHtml(s.id)}" ${s.id === selectedId ? 'selected' : ''}>[Alami Bawaan] ${bersihkanTeksHtml(s.nama)}</option>`)
        .join('');
      return `
        ${grupTerpasang ? `<optgroup label="Suara Terpasang (Pustaka Suara)">${grupTerpasang}</optgroup>` : ''}
        ${grupBelum ? `<optgroup label="Pustaka Suara (Belum Dipasang)">${grupBelum}</optgroup>` : ''}
        <optgroup label="Profil Alami Bawaan">${grupAlami}</optgroup>
      `;
    };

    if (selNarator) {
      selNarator.innerHTML = buatOpsiPustaka(autoFill.narasiSuaraId);
    }
    if (wadahTokohSuara && tokohList.length) {
      wadahTokohSuara.innerHTML = tokohList
        .map(
          (tk, idx) => `
          <div class="bidang">
            <label class="label-bidang" for="sk-suara-tokoh-${idx}">Suara Tokoh: ${bersihkanTeksHtml(tk.nama)}</label>
            <select id="sk-suara-tokoh-${idx}" class="select sk-suara-tokoh" data-tokoh-nama="${bersihkanTeksHtml(tk.nama)}">
              ${buatOpsiPustaka(autoFill.suaraTokohMap[tk.nama] || autoFill.narasiSuaraId)}
            </select>
          </div>
        `
        )
        .join('');
    }
    if (infoPengganti && autoFill.pemberitahuan.length) {
      infoPengganti.style.display = 'block';
      infoPengganti.textContent = autoFill.pemberitahuan.join(' ');
    }
  }).catch(() => {});

  box.querySelector('#btn-detail-tutup').addEventListener('click', tutup);
  box.querySelector('#btn-detail-buat').addEventListener('click', () => {
    simpanKualitasTerakhir(kualitasDipilih);
    const naratorDipilih = box.querySelector('#sk-suara-narator')?.value || tpl.profilSuaraBawaan?.narator;
    const suaraTokohPustakaMap = {};
    box.querySelectorAll('.sk-suara-tokoh').forEach((el) => {
      if (el.dataset.tokohNama && el.value) {
        suaraTokohPustakaMap[el.dataset.tokohNama] = el.value;
      }
    });
    const audioOverride = {
      latarOverride: box.querySelector('#sk-latar-bawaan')?.value || '',
      gayaGerakOverride: box.querySelector('#sk-gaya-gerak')?.value || '',
      gayaBahasa: box.querySelector('#sk-gaya-bahasa')?.value || tpl.gayaBahasaBawaan || 'santai',
      suaraNaratorId: idPustakaSet.has(naratorDipilih) ? tpl.profilSuaraBawaan?.narator : naratorDipilih,
      naratorSuaraPustakaId: idPustakaSet.has(naratorDipilih) ? naratorDipilih : '',
      suaraTokohPustakaMap,
      instruksiGaya: box.querySelector('#sk-instruksi-gaya')?.value || '',
      gayaBicara: box.querySelector('#sk-gaya-bicara')?.value || 'biasa',
      trackId: box.querySelector('#sk-musik-track')?.value || '',
      suasanaId: box.querySelector('#sk-suasana-latar')?.value || tpl.suasanaLatarBawaan || 'senyap'
    };
    tutup();
    if (typeof onBuatSekarang === 'function') onBuatSekarang(tpl, kualitasDipilih, audioOverride);
  });
}

function ikonStatusTahap(status) {
  if (status === 'selesai') return '✓';
  if (status === 'proses') return '⏳';
  if (status === 'gagal') return '!';
  return '•';
}

export function bukaProsesSatuKlik(tpl, opsi = {}) {
  const kualitasDipakai = normalisasiKualitasVideo(
    opsi.kualitas || ambilKualitasEfektifTemplate(tpl),
    tpl.kualitasBawaan || KUALITAS_STANDAR
  );
  const wadah = document.createElement('div');
  wadah.id = 'modal-alur-satu-klik';
  wadah.style.display = 'flex';
  wadah.style.flexDirection = 'column';
  wadah.style.gap = '0.85rem';

  wadah.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
      <div style="display:flex; align-items:center; gap:0.4rem; flex-wrap:wrap;">
        <span class="tag-kategori" style="background:var(--warna-aksen-2); color:#FFFFFF;">${bersihkanTeksHtml(tpl.genre)}</span>
        <span class="tag-kategori tabular" style="background:var(--warna-sorot); color:var(--warna-sorot-teks);">${formatBadgeKualitas(kualitasDipakai)} · ${kualitasDipakai.w}x${kualitasDipakai.h} (${kualitasDipakai.rasio})</span>
      </div>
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
      if (Array.isArray(proyek.pemberitahuanSuara) && proyek.pemberitahuanSuara.length > 0) {
        tampilkanToast(proyek.pemberitahuanSuara[0], 'info');
      }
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

    const kualitasProyek = normalisasiKualitasVideo(
      {
        rasio: proyek.ekspor?.rasio || proyek.pengaturan?.rasio || kualitasDipakai.rasio,
        resolusi: proyek.ekspor?.resolusiPendek || kualitasDipakai.resolusi,
        fps: proyek.ekspor?.fps || kualitasDipakai.fps
      },
      kualitasDipakai
    );
    const infoPerangkat = deteksiKemampuanPerangkat();
    const estEkspor = estimasiEksporVideo({ ...kualitasProyek, durasiDetik: durasiAktual }, infoPerangkat);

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
          <option value="pilihan-proyek" selected>Sesuai Pilihan: ${formatBadgeKualitas(kualitasProyek)} · ${kualitasProyek.w}x${kualitasProyek.h} (${kualitasProyek.rasio})</option>
          ${PRESET_EKSPOR.map((p) => `<option value="${p.id}">${bersihkanTeksHtml(p.nama)}</option>`).join('')}
        </select>
        <div class="teks-sekunder tabular" style="font-size:0.74rem; margin-top:0.2rem;">
          Perkiraan ukuran: <strong>${estEkspor.perkiraanUkuranLabel}</strong> · Estimasi render: <strong>${estEkspor.perkiraanWaktuLabel}</strong> (${estEkspor.totalFrame} frame)
        </div>
      </div>
      ${
        estEkspor.adaPeringatanBerat
          ? `<div role="status" style="font-size:0.76rem; font-weight:600; padding:0.4rem 0.6rem; border-radius:8px; border:1.5px solid #D97706; background:#FEF3C7; color:#78350F;">⚠️ ${bersihkanTeksHtml(estEkspor.peringatanBerat)}</div>`
          : ''
      }
      <div style="display:flex; flex-wrap:wrap; gap:0.55rem;">
        <button type="button" class="btn btn-utama" id="btn-satu-klik-ekspor" style="min-height:44px; flex:1 1 130px;">Ekspor Video</button>
        <button type="button" class="btn btn-sorot" id="btn-satu-klik-edit" style="min-height:44px; flex:1 1 130px;">Edit di Studio</button>
        <button type="button" class="btn" id="btn-satu-klik-variasi" style="min-height:44px; flex:1 1 180px;">Buat Ulang dengan Variasi</button>
      </div>
      <div id="status-ekspor-satu-klik" hidden style="border:var(--tebal-garis) solid var(--warna-garis); border-radius:var(--radius-sm); padding:0.7rem; background:var(--warna-permukaan-2); display:none; flex-direction:column; gap:0.45rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
          <span id="teks-progres-ekspor-sk" class="tabular" style="font-size:0.82rem; font-weight:700;">Menyiapkan ekspor...</span>
          <button type="button" class="btn btn-kecil btn-bahaya" id="btn-batal-ekspor-sk">Batalkan</button>
        </div>
        <progress id="bar-progres-ekspor-sk" max="100" value="0" style="width:100%; height:14px;"></progress>
        <div id="catatan-penyesuaian-ekspor-sk" hidden style="font-size:0.75rem; font-weight:600; padding:0.35rem 0.55rem; border-radius:8px; border:1.5px solid #D97706; background:#FEF3C7; color:#78350F;"></div>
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
    const catatanPenyesuaianEl = panelKanan.querySelector('#catatan-penyesuaian-ekspor-sk');
    const btnBatal = panelKanan.querySelector('#btn-batal-ekspor-sk');

    btnBatal.addEventListener('click', () => {
      kontrolEkspor?.abort?.();
    });

    btnEkspor.addEventListener('click', async () => {
      pemutar?.hancurkan?.();
      kontrolEkspor = new AbortController();
      btnEkspor.disabled = true;
      btnBatal.disabled = false;
      statusBox.hidden = false;
      statusBox.style.display = 'flex';
      catatanPenyesuaianEl.hidden = true;
      catatanPenyesuaianEl.textContent = '';
      barEkspor.value = 2;
      teksEkspor.textContent = 'Memeriksa dukungan codec & menyiapkan aset...';

      const pilihan = selectPreset.value;
      const opsiEkspor =
        pilihan === 'pilihan-proyek'
          ? { kualitas: kualitasProyek, format: proyek.ekspor?.format || 'mp4' }
          : { presetId: pilihan, format: proyek.ekspor?.format || 'mp4' };

      try {
        const hasil = await eksporVideoProyek(
          proyek,
          opsiEkspor,
          (fraksi, pesan, detail) => {
            if (ditutup) return;
            barEkspor.value = Math.round(Math.min(1, Math.max(0, fraksi)) * 100);
            teksEkspor.textContent = pesan || 'Merender video...';
            if (detail?.tahap === 'penyesuaian' && detail.alasanPenurunan) {
              catatanPenyesuaianEl.hidden = false;
              catatanPenyesuaianEl.textContent = `ℹ️ ${detail.alasanPenurunan}`;
            }
          },
          kontrolEkspor.signal
        );
        if (ditutup) return;
        barEkspor.value = 100;
        teksEkspor.textContent = `Selesai (${hasil.format.toUpperCase()} · ${hasil.resolusiDipakai} ${hasil.fpsDipakai}fps) · ${hasil.namaFile}`;
        if ((hasil.diturunkan || hasil.fallbackWebm) && hasil.alasanPenurunan) {
          catatanPenyesuaianEl.hidden = false;
          catatanPenyesuaianEl.textContent = `ℹ️ ${hasil.alasanPenurunan}`;
          tampilkanToast(hasil.alasanPenurunan, 'info');
        }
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
        if (!ditutup) {
          btnEkspor.disabled = false;
          btnBatal.disabled = true;
        }
      }
    });
  };

  function mulaiSesi() {
    sesiAktif = buatSesiAlurSatuKlik(tpl, {
      jedaMs: opsi.jedaMs ?? 90,
      variasiSeed: variasiCounter,
      kualitas: kualitasDipakai,
      audioOverride: opsi.audioOverride || {},
      injeksiGagalTahap: opsi.injeksiGagalTahap,
      simpanProyekFn: async (draf) => buatProyek(draf),
      onUpdate: renderTahap
    });
    sesiAktif.mulai();
  }

  mulaiSesi();

  return { get sesi() { return sesiAktif; }, tutup };
}
