// Pustaka Bersama Visual (300+ Ikon/Stiker, 80+ Latar & Pola, 30+ Font + custom @font-face, 100+ Palet, Preset Pengguna, & Brand Kit)
import { muatKatalogVisual } from './data-loader.js';
import { ambilSemua, simpanSatu, hapusSatu, bacaPengaturan, tulisPengaturan, bersihkanTeksHtml } from './storage.js';
import { buatId, normalisasiAset } from './proyek.js';
import { tampilkanToast } from '../components/toast.js';

const fontDimuat = new Set();

export function pastikanFontTersedia(namaFont, gayaObj = null) {
  if (!namaFont || typeof document === 'undefined') return;
  if (fontDimuat.has(namaFont)) return;
  fontDimuat.add(namaFont);

  // Jika font bawaan Google Fonts
  const keluarga = gayaObj?.keluarga || namaFont;
  if (!keluarga.startsWith('CustomFont_')) {
    const idLink = `gf-${keluarga.replace(/\s+/g, '-')}`;
    if (!document.getElementById(idLink)) {
      const link = document.createElement('link');
      link.id = idLink;
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(keluarga)}:wght@400;700;800&display=swap`;
      document.head.appendChild(link);
    }
  }
}

export async function muatFontKustomDariAset() {
  if (typeof document === 'undefined' || typeof FontFace === 'undefined') return [];
  const semua = await ambilSemua('aset');
  const daftarFont = semua.filter((a) => a.jenis === 'font' && a.dataUrl);
  for (const f of daftarFont) {
    if (fontDimuat.has(f.nama)) continue;
    try {
      const ff = new FontFace(f.nama, `url(${f.dataUrl})`);
      await ff.load();
      document.fonts.add(ff);
      fontDimuat.add(f.nama);
    } catch {
      // Abaikan font rusak
    }
  }
  return daftarFont;
}

export async function unggahFontKustom(file) {
  if (!file) throw new Error('File font tidak dipilih.');
  const ext = (file.name || '').split('.').pop()?.toLowerCase();
  if (!['woff2', 'woff', 'ttf', 'otf'].includes(ext)) {
    throw new Error('Gunakan file font .woff2, .woff, .ttf, atau .otf.');
  }
  if (file.size > 4 * 1024 * 1024) {
    throw new Error('Ukuran font maksimal 4 MB.');
  }
  const dataUrl = await new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = rej;
    r.readAsDataURL(file);
  });
  const namaBersih = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9\s_-]/g, '');
  const aset = normalisasiAset({
    id: buatId('fnt'),
    jenis: 'font',
    nama: namaBersih || 'Font Kustom',
    koleksi: 'Font Saya',
    tag: ['font', ext],
    dataUrl,
    ukuran: file.size
  });
  await simpanSatu('aset', aset);
  await muatFontKustomDariAset();
  return aset;
}

export function ambilFavoritPustaka(jenis) {
  return new Set(bacaPengaturan(`fav-pustaka-${jenis}`, []));
}

export function toggleFavoritPustaka(jenis, id) {
  const fav = ambilFavoritPustaka(jenis);
  if (fav.has(id)) fav.delete(id);
  else fav.add(id);
  tulisPengaturan(`fav-pustaka-${jenis}`, [...fav]);
  return fav.has(id);
}

export async function ambilBrandAktif(brandId = null) {
  const daftar = await ambilSemua('brand');
  if (!daftar.length) return null;
  if (brandId) {
    const ketemu = daftar.find((b) => b.id === brandId);
    if (ketemu) return ketemu;
  }
  return daftar.find((b) => b.aktifBawaan) || daftar[0];
}

export async function simpanPresetPengguna({ jenis, nama, konfigurasi }) {
  const item = {
    id: buatId('pre'),
    jenis,
    nama: (nama || 'Preset Saya').trim(),
    konfigurasi,
    dibuat: new Date().toISOString()
  };
  await simpanSatu('presetPengguna', item);
  return item;
}

export async function daftarPresetPengguna(jenis = null) {
  const semua = await ambilSemua('presetPengguna');
  const hasil = jenis ? semua.filter((x) => x.jenis === jenis) : semua;
  return hasil.sort((a, b) => new Date(b.dibuat) - new Date(a.dibuat));
}

export async function hapusPresetPengguna(id) {
  return hapusSatu('presetPengguna', id);
}

export function buatSvgIkonDariEntri(ikon, ukuran = 48, warna = '#E4572E', stroke = '#2B2622') {
  if (!ikon) return '';
  const inner = String(ikon.svg || '').replace(/^<svg[^>]*>/i, '').replace(/<\/svg>\s*$/i, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${ukuran}" height="${ukuran}" style="color:${warna}; stroke:${stroke};">${inner}</svg>`;
}

// Modal Pemilih Pustaka Bersama (Ikon/Stiker, Pola/Latar, Palet, Font)
export async function bukaPemilihPustakaModal({ tabAwal = 'ikon', onPilihIkon, onPilihPola, onPilihPalet, onPilihFont }) {
  const katalog = await muatKatalogVisual();
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-latar';
  let tab = tabAwal;
  let kueri = '';
  let kelompok = 'Semua';
  let batasIkon = 120;

  const renderIsi = () => {
    const isi = backdrop.querySelector('#pm-isi');
    if (!isi) return;

    if (tab === 'ikon') {
      const daftar = (katalog.ikonStiker || []).filter((it) => {
        const kat = it.kategori || it.kelompok || 'Umum';
        const cocokK = !kueri || it.nama.toLowerCase().includes(kueri) || kat.toLowerCase().includes(kueri);
        const cocokG = kelompok === 'Semua' || kat === kelompok;
        return cocokK && cocokG;
      });
      const grup = ['Semua', ...new Set((katalog.ikonStiker || []).map((i) => i.kategori || i.kelompok || 'Umum'))];
      const tampil = daftar.slice(0, batasIkon);
      isi.innerHTML = `
        <div style="display:flex; gap:0.4rem; flex-wrap:wrap; margin-bottom:0.6rem;">
          ${grup.map((g) => `<button type="button" class="chip ${kelompok === g ? 'aktif' : ''}" data-pm-grup="${g}">${g}</button>`).join('')}
        </div>
        <div class="teks-sekunder" style="font-size:0.75rem; margin-bottom:0.4rem;">Menampilkan ${tampil.length} dari ${daftar.length} elemen SVG.</div>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(76px, 1fr)); gap:0.4rem; max-height:310px; overflow-y:auto;">
          ${tampil.map((it) => `
            <button type="button" class="btn btn-kecil" data-pm-ikon="${it.id}" style="flex-direction:column; padding:0.35rem; font-size:0.7rem;">
              ${buatSvgIkonDariEntri(it, 32, it.warnaDefault || '#E4572E')}
              <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:68px;">${bersihkanTeksHtml(it.nama)}</span>
            </button>
          `).join('')}
        </div>
        ${daftar.length > batasIkon ? `<div style="margin-top:0.55rem; text-align:center;"><button type="button" class="btn btn-kecil btn-sekunder" id="pm-muat-ikon">Tampilkan 120 Elemen Lagi (${daftar.length - batasIkon} tersisa)</button></div>` : ''}
      `;
      isi.querySelectorAll('[data-pm-grup]').forEach((b) => {
        b.addEventListener('click', () => { kelompok = b.dataset.pmGrup; batasIkon = 120; renderIsi(); });
      });
      isi.querySelector('#pm-muat-ikon')?.addEventListener('click', () => {
        batasIkon += 120;
        renderIsi();
      });
      isi.querySelectorAll('[data-pm-ikon]').forEach((b) => {
        b.addEventListener('click', () => {
          const it = (katalog.ikonStiker || []).find((x) => x.id === b.dataset.pmIkon);
          if (it && onPilihIkon) onPilihIkon(it);
          tutup();
        });
      });
    } else if (tab === 'pola') {
      const daftar = (katalog.polaLatar || []).filter((p) => !kueri || p.nama.toLowerCase().includes(kueri));
      isi.innerHTML = `
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(120px, 1fr)); gap:0.5rem; max-height:330px; overflow-y:auto;">
          ${daftar.map((p) => `
            <button type="button" class="btn btn-kecil" data-pm-pola="${p.id}" style="flex-direction:column; align-items:flex-start; text-align:left; font-size:0.75rem;">
              <div style="width:100%; height:40px; border-radius:6px; border:1px solid var(--warna-garis); background:linear-gradient(135deg, ${p.warnaDasar || p.warnaA || '#FBF6EC'}, ${p.warnaPola || p.warnaB || '#E4572E'});"></div>
              <span>${bersihkanTeksHtml(p.nama)}</span>
            </button>
          `).join('')}
        </div>
      `;
      isi.querySelectorAll('[data-pm-pola]').forEach((b) => {
        b.addEventListener('click', () => {
          const p = (katalog.polaLatar || []).find((x) => x.id === b.dataset.pmPola);
          if (p && onPilihPola) onPilihPola(p);
          tutup();
        });
      });
    } else if (tab === 'palet') {
      const daftar = (katalog.paletWarna || []).filter((p) => !kueri || p.nama.toLowerCase().includes(kueri));
      isi.innerHTML = `
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); gap:0.5rem; max-height:330px; overflow-y:auto;">
          ${daftar.map((p) => {
            const warnaArr = Array.isArray(p.warna) ? p.warna : Object.values(p.warna || {});
            return `
            <button type="button" class="btn btn-kecil" data-pm-palet="${p.id}" style="flex-direction:column; align-items:stretch; font-size:0.75rem;">
              <div style="display:flex; height:18px; border-radius:4px; overflow:hidden; border:1px solid var(--warna-garis);">
                ${warnaArr.map((w) => `<span style="flex:1; background:${w};"></span>`).join('')}
              </div>
              <span>${bersihkanTeksHtml(p.nama)}</span>
            </button>
          `;
          }).join('')}
        </div>
      `;
      isi.querySelectorAll('[data-pm-palet]').forEach((b) => {
        b.addEventListener('click', () => {
          const p = (katalog.paletWarna || []).find((x) => x.id === b.dataset.pmPalet);
          if (p && onPilihPalet) onPilihPalet(p);
          tutup();
        });
      });
    } else {
      const daftar = (katalog.fontPustaka || []).filter((f) => !kueri || f.nama.toLowerCase().includes(kueri));
      isi.innerHTML = `
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(180px, 1fr)); gap:0.5rem; max-height:330px; overflow-y:auto;">
          ${daftar.map((f) => `
            <button type="button" class="btn btn-kecil" data-pm-font="${f.id}" style="flex-direction:column; align-items:flex-start; text-align:left;">
              <strong style="font-size:0.9rem;">${bersihkanTeksHtml(f.nama)}</strong>
              <span class="teks-sekunder" style="font-size:0.72rem;">${bersihkanTeksHtml(f.kategori || f.gaya || 'Font')}</span>
            </button>
          `).join('')}
        </div>
      `;
      isi.querySelectorAll('[data-pm-font]').forEach((b) => {
        b.addEventListener('click', () => {
          const f = (katalog.fontPustaka || []).find((x) => x.id === b.dataset.pmFont);
          if (f) {
            pastikanFontTersedia(f.keluarga || f.nama, f);
            if (onPilihFont) onPilihFont(f);
          }
          tutup();
        });
      });
    }
  };

  backdrop.innerHTML = `
    <div class="modal-kotak" style="max-width:740px;" role="dialog" aria-modal="true" aria-label="Pustaka Visual Bersama">
      <div class="modal-kepala">
        <h2>Pustaka Visual Bersama</h2>
        <button type="button" class="btn-ikon" data-tutup aria-label="Tutup">✕</button>
      </div>
      <div style="display:flex; gap:0.4rem; flex-wrap:wrap; margin-bottom:0.75rem;">
        <button type="button" class="chip ${tab === 'ikon' ? 'aktif' : ''}" data-pm-tab="ikon">Ikon & Stiker (${katalog.ikonStiker?.length || 0})</button>
        <button type="button" class="chip ${tab === 'pola' ? 'aktif' : ''}" data-pm-tab="pola">Latar & Pola (${katalog.polaLatar?.length || 0})</button>
        <button type="button" class="chip ${tab === 'palet' ? 'aktif' : ''}" data-pm-tab="palet">Palet Warna (${katalog.paletWarna?.length || 0})</button>
        <button type="button" class="chip ${tab === 'font' ? 'aktif' : ''}" data-pm-tab="font">Font (${katalog.fontPustaka?.length || 0})</button>
      </div>
      <input class="input" id="pm-cari" placeholder="Cari ikon, pola, palet, atau font..." style="margin-bottom:0.75rem;" />
      <div id="pm-isi"></div>
    </div>
  `;

  function tutup() {
    backdrop.remove();
  }
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) tutup();
  });
  backdrop.querySelector('[data-tutup]').addEventListener('click', tutup);
  backdrop.querySelector('#pm-cari').addEventListener('input', (e) => {
    kueri = e.target.value.trim().toLowerCase();
    renderIsi();
  });
  backdrop.querySelectorAll('[data-pm-tab]').forEach((b) => {
    b.addEventListener('click', () => {
      tab = b.dataset.pmTab;
      kelompok = 'Semua';
      backdrop.querySelectorAll('[data-pm-tab]').forEach((x) => x.classList.toggle('aktif', x.dataset.pmTab === tab));
      renderIsi();
    });
  });

  document.body.appendChild(backdrop);
  renderIsi();
}

export function pasangPanelPresetPengguna(wadah, { jenis, ambilKonfig, terapkanKonfig }) {
  wadah.innerHTML = `
    <div style="border-top:2px solid var(--warna-garis); padding-top:0.65rem; margin-top:0.5rem;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem; margin-bottom:0.45rem;">
        <strong style="font-size:0.84rem;">⭐ Preset Saya (${bersihkanTeksHtml(jenis)})</strong>
        <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-kecil btn-sorot" data-pr-simpan>+ Simpan Preset</button>
          <label class="btn btn-kecil" style="cursor:pointer;">📥 Impor JSON<input type="file" accept=".json" hidden data-pr-impor /></label>
          <button type="button" class="btn btn-kecil" data-pr-ekspor>📤 Ekspor JSON</button>
        </div>
      </div>
      <div data-pr-daftar style="display:flex; gap:0.35rem; flex-wrap:wrap;"></div>
    </div>
  `;

  const muat = async () => {
    const list = await daftarPresetPengguna(jenis);
    const el = wadah.querySelector('[data-pr-daftar]');
    if (!list.length) {
      el.innerHTML = `<span class="teks-sekunder" style="font-size:0.76rem;">Belum ada preset tersimpan.</span>`;
      return;
    }
    el.innerHTML = list
      .map(
        (p) => `
      <span style="display:inline-flex; align-items:center; gap:0.2rem; border:1.5px solid var(--warna-garis); border-radius:8px; padding:0.15rem 0.4rem; background:var(--warna-permukaan-2); font-size:0.75rem;">
        <button type="button" class="btn-link" data-pr-pakai="${p.id}" style="background:none; border:none; cursor:pointer; font-weight:700; color:inherit;">${bersihkanTeksHtml(p.nama)}</button>
        <button type="button" data-pr-hapus="${p.id}" style="background:none; border:none; cursor:pointer; color:var(--warna-aksen);" aria-label="Hapus preset">✕</button>
      </span>
    `
      )
      .join('');
    el.querySelectorAll('[data-pr-pakai]').forEach((b) => {
      b.addEventListener('click', () => {
        const p = list.find((x) => x.id === b.dataset.prPakai);
        if (p && terapkanKonfig) {
          terapkanKonfig(structuredClone(p.konfigurasi));
          tampilkanToast(`Preset "${p.nama}" diterapkan.`);
        }
      });
    });
    el.querySelectorAll('[data-pr-hapus]').forEach((b) => {
      b.addEventListener('click', async () => {
        await hapusPresetPengguna(b.dataset.prHapus);
        muat();
      });
    });
  };

  wadah.querySelector('[data-pr-simpan]').addEventListener('click', async () => {
    const nama = `Preset ${jenis} ${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`;
    await simpanPresetPengguna({ jenis, nama, konfigurasi: ambilKonfig() });
    tampilkanToast('Preset disimpan ke IndexedDB!', 'sukses');
    muat();
  });

  wadah.querySelector('[data-pr-ekspor]').addEventListener('click', async () => {
    const list = await daftarPresetPengguna(jenis);
    const blob = new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `preset-${jenis}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  wadah.querySelector('[data-pr-impor]').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const arr = JSON.parse(await file.text());
      const daftar = Array.isArray(arr) ? arr : [arr];
      for (const item of daftar) {
        if (item?.konfigurasi) {
          await simpanPresetPengguna({ jenis, nama: item.nama || 'Preset Impor', konfigurasi: item.konfigurasi });
        }
      }
      tampilkanToast('Preset diimpor!', 'sukses');
      muat();
    } catch {
      tampilkanToast('File preset JSON tidak sah.', 'galat');
    }
  });

  muat();
}
