// Halaman Gudang Aset Lengkap (#/aset dan #/tool/gudang-aset)
// Koleksi/Folder, Tag, Favorit, Ubah Nama, Multi-Unggah Drag-Drop, Pratinjau Gambar/Audio/Font, Cek Dipakai di N Proyek, Kuota Storage, Ekspor ZIP
import { ambilSemua, simpanSatu, hapusSatu, infoKuotaPenyimpanan, bersihkanTeksHtml, sanitasiSvg } from '../lib/storage.js';
import { daftarProyek, normalisasiAset, buatId } from '../lib/proyek.js';
import { prosesFileGambar } from '../lib/media/gambar.js';
import { unggahFontKustom, muatFontKustomDariAset } from '../lib/pustaka-bersama.js';
import { bungkusSvgTokohMandiri } from '../lib/tokoh/rig.js';
import { buatZipUint8 } from '../lib/ekspor/zip.js';
import { unduhBlobTool } from '../lib/media/ekspor-tool.js';
import { bukaDialogKonfirmasi } from '../components/modal.js';
import { tampilkanToast } from '../components/toast.js';

function hitungPemakaianAset(aset, proyekList) {
  let hitung = 0;
  for (const p of proyekList) {
    const teks = JSON.stringify(p);
    if (teks.includes(aset.id) || (aset.nama && aset.tokoh && teks.includes(aset.tokoh.id))) {
      hitung++;
    }
  }
  return hitung;
}

export async function renderGudangAset(kontainer) {
  let cari = '';
  let jenisFilter = 'semua';
  let koleksiFilter = 'Semua';

  const muat = async () => {
    await muatFontKustomDariAset();
    const [asetMentah, kutipanList, proyekList, kuota] = await Promise.all([
      ambilSemua('aset'),
      ambilSemua('kutipan'),
      daftarProyek(),
      infoKuotaPenyimpanan()
    ]);
    const asetList = asetMentah.map(normalisasiAset).filter(Boolean);
    const koleksiUnik = ['Semua', ...new Set(asetList.map((a) => a.koleksi || 'Umum'))];

    const tersaring = asetList.filter((a) => {
      const cCari = !cari || a.nama.toLowerCase().includes(cari) || (a.tag || []).join(' ').toLowerCase().includes(cari);
      const cJenis = jenisFilter === 'semua' || a.jenis === jenisFilter || (jenisFilter === 'favorit' && a.favorit);
      const cKol = koleksiFilter === 'Semua' || (a.koleksi || 'Umum') === koleksiFilter;
      return cCari && cJenis && cKol;
    });

    const dipakaiMb = (kuota.dipakai / (1024 * 1024)).toFixed(1);
    const kuotaMb = kuota.kuota ? Math.round(kuota.kuota / (1024 * 1024)) : '∞';

    kontainer.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:1rem;">
        <div class="kepala-bagian">
          <div>
            <h1>Gudang Aset Lokal</h1>
            <p class="teks-sekunder">Kelola gambar, potongan objek, logo, audio, font kustom, tokoh, thumbnail, dan kutipan di IndexedDB browser.</p>
          </div>
          <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
            <label class="btn btn-utama btn-kecil" style="cursor:pointer;">📁 Unggah Gambar/Font/Audio<input id="ga-unggah" type="file" multiple accept="image/*,audio/*,.woff,.woff2,.ttf,.otf" hidden /></label>
            <button type="button" class="btn btn-kecil" id="ga-ekspor-zip">📦 Ekspor Koleksi ZIP</button>
            <button type="button" class="btn btn-kecil btn-bahaya" id="ga-bersih-sampah">🧹 Bersihkan Aset Tak Terpakai</button>
          </div>
        </div>

        <div class="kartu" style="padding:0.75rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem;">
          <div style="flex:1; min-width:220px;">
            <div style="display:flex; justify-content:space-between; font-size:0.8rem; margin-bottom:0.25rem;">
              <strong>Kapasitas Penyimpanan Lokal Browser</strong>
              <span>${kuota.tersedia ? `${dipakaiMb} MB dari ${kuotaMb} MB (${kuota.persen}%)` : `${asetList.length} aset tersimpan`}</span>
            </div>
            <div style="height:10px; border:1.5px solid var(--warna-garis); border-radius:999px; overflow:hidden; background:var(--warna-permukaan-2);">
              <div style="height:100%; width:${Math.min(100, Math.max(4, kuota.persen || 6))}%; background:var(--warna-sekunder);"></div>
            </div>
          </div>
          <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
            <input id="ga-cari" class="input" placeholder="Cari nama atau tag aset..." value="${bersihkanTeksHtml(cari)}" style="width:200px;" />
            <select id="ga-jenis" class="select" style="width:auto;">
              <option value="semua">Semua Jenis (${asetList.length})</option>
              <option value="favorit" ${jenisFilter === 'favorit' ? 'selected' : ''}>⭐ Favorit</option>
              ${['gambar', 'potongan', 'logo', 'tokoh', 'thumbnail', 'audio', 'font'].map((j) => `<option value="${j}" ${jenisFilter === j ? 'selected' : ''}>${j.toUpperCase()}</option>`).join('')}
            </select>
            <select id="ga-koleksi" class="select" style="width:auto;">
              ${koleksiUnik.map((k) => `<option value="${bersihkanTeksHtml(k)}" ${koleksiFilter === k ? 'selected' : ''}>Folder: ${bersihkanTeksHtml(k)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div id="ga-grid" class="grid-3"></div>
      </div>
    `;

    const grid = kontainer.querySelector('#ga-grid');
    if (tersaring.length === 0 && kutipanList.length === 0) {
      grid.innerHTML = `
        <div class="keadaan-kosong" style="grid-column:1 / -1;">
          <div style="font-size:2.2rem;" aria-hidden="true">🗄️</div>
          <h3>Tidak ada aset yang cocok</h3>
          <p class="teks-sekunder">Unggah gambar/font/audio di atas, atau buat karya baru dari studio & tool visual.</p>
        </div>
      `;
    } else {
      for (const item of tersaring) {
        const pakaiCount = hitungPemakaianAset(item, proyekList);
        let pratinjau = '';
        if (item.jenis === 'tokoh' && item.tokoh) {
          pratinjau = `<div style="display:flex; justify-content:center; background:var(--warna-permukaan-2); border-radius:10px; padding:0.5rem;">${bungkusSvgTokohMandiri(item.tokoh, { lebar: 100, tinggi: 120 })}</div>`;
        } else if (item.dataUrl && ['gambar', 'potongan', 'logo', 'thumbnail'].includes(item.jenis)) {
          pratinjau = `<div style="height:130px; display:flex; align-items:center; justify-content:center; background-image:conic-gradient(#eee 90deg,#ddd 90deg 180deg,#eee 180deg 270deg,#ddd 270deg); background-size:16px 16px; border-radius:10px; overflow:hidden;"><img src="${item.dataUrl}" alt="${bersihkanTeksHtml(item.nama)}" style="max-width:100%; max-height:100%; object-fit:contain;" /></div>`;
        } else if (item.svg) {
          pratinjau = `<div style="height:130px; overflow:hidden; border-radius:10px; border:1px solid var(--warna-garis);">${sanitasiSvg(item.svg)}</div>`;
        } else if (item.jenis === 'font') {
          pratinjau = `<div style="padding:0.75rem; border-radius:10px; background:var(--warna-permukaan-2); font-family:'${bersihkanTeksHtml(item.nama)}', sans-serif; font-size:1.15rem; font-weight:700;">Aa Bb Cc 123 — Contoh Font</div>`;
        } else if (item.jenis === 'audio') {
          pratinjau = `<div class="teks-sekunder" style="font-size:0.84rem;">🎙️ Audio lokal (${Math.round((item.ukuran || 0) / 1024)} KB)</div>`;
        }

        const kartu = document.createElement('article');
        kartu.className = 'kartu';
        kartu.style.display = 'flex';
        kartu.style.flexDirection = 'column';
        kartu.style.gap = '0.5rem';
        kartu.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.76rem;">
            <span class="tag-kategori">${item.jenis.toUpperCase()} · ${bersihkanTeksHtml(item.koleksi)}</span>
            <button type="button" class="btn btn-kecil" data-ga-fav="${item.id}" style="padding:0.15rem 0.45rem;">${item.favorit ? '⭐' : '☆'}</button>
          </div>
          <input class="input" data-ga-nama="${item.id}" value="${bersihkanTeksHtml(item.nama)}" style="font-weight:700; font-size:0.9rem; padding:0.3rem 0.5rem;" aria-label="Nama aset" />
          ${pratinjau}
          <div class="teks-sekunder" style="font-size:0.74rem;">Dipakai di <strong>${pakaiCount}</strong> proyek · Tag: ${(item.tag || []).join(', ') || '-'}</div>
          <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-kecil btn-bahaya" data-ga-hapus="${item.id}">Hapus</button>
          </div>
        `;

        kartu.querySelector('[data-ga-fav]').addEventListener('click', async () => {
          item.favorit = !item.favorit;
          await simpanSatu('aset', item);
          muat();
        });
        kartu.querySelector('[data-ga-nama]').addEventListener('change', async (e) => {
          item.nama = e.target.value.trim() || item.nama;
          await simpanSatu('aset', item);
          tampilkanToast('Nama aset diperbarui.');
        });
        kartu.querySelector('[data-ga-hapus]').addEventListener('click', async () => {
          const peringatan = pakaiCount > 0 ? ` Peringatan: aset ini masih dipakai di ${pakaiCount} proyek!` : '';
          const ya = await bukaDialogKonfirmasi({
            judul: 'Hapus Aset',
            pesan: `Hapus "${item.nama}" dari Gudang Aset?${peringatan}`,
            labelYa: 'Hapus',
            bahaya: true
          });
          if (ya) {
            await hapusSatu('aset', item.id);
            tampilkanToast('Aset dihapus.');
            muat();
          }
        });
        grid.appendChild(kartu);
      }

      if (jenisFilter === 'semua') {
        for (const k of kutipanList) {
          const kartu = document.createElement('article');
          kartu.className = 'kartu';
          kartu.innerHTML = `
            <div class="meta-teks"><span>KUTIPAN</span> · <span>${bersihkanTeksHtml((k.tag || []).join(', ') || 'umum')}</span></div>
            <p style="margin-top:0.5rem; font-weight:600;">"${bersihkanTeksHtml(k.teks)}"</p>
            <p class="teks-sekunder" style="font-size:0.8rem; margin-top:0.3rem;">Sumber: ${bersihkanTeksHtml(k.sumber || '-')}</p>
          `;
          grid.appendChild(kartu);
        }
      }
    }

    kontainer.querySelector('#ga-cari').addEventListener('input', (e) => { cari = e.target.value.trim().toLowerCase(); muat(); });
    kontainer.querySelector('#ga-jenis').addEventListener('change', (e) => { jenisFilter = e.target.value; muat(); });
    kontainer.querySelector('#ga-koleksi').addEventListener('change', (e) => { koleksiFilter = e.target.value; muat(); });

    kontainer.querySelector('#ga-unggah').addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      let tambah = 0;
      for (const f of files) {
        try {
          if (/\.(woff2?|ttf|otf)$/i.test(f.name)) {
            await unggahFontKustom(f);
            tambah++;
          } else if (f.type.startsWith('image/')) {
            const g = await prosesFileGambar(f);
            await simpanSatu('aset', normalisasiAset({ id: buatId('ast'), jenis: 'gambar', nama: g.nama, koleksi: 'Unggahan', dataUrl: g.dataUrl, svg: g.svgBersih || null, ukuran: g.ukuran }));
            tambah++;
          } else if (f.type.startsWith('audio/')) {
            const dataUrl = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });
            await simpanSatu('aset', normalisasiAset({ id: buatId('ast'), jenis: 'audio', nama: f.name, koleksi: 'Audio Saya', dataUrl, ukuran: f.size }));
            tambah++;
          }
        } catch (err) {
          tampilkanToast(err.message, 'galat');
        }
      }
      if (tambah) {
        tampilkanToast(`${tambah} aset berhasil diunggah!`, 'sukses');
        muat();
      }
    });

    kontainer.querySelector('#ga-ekspor-zip').addEventListener('click', () => {
      const berkas = tersaring.map((a, i) => ({
        nama: `aset-${i + 1}-${a.jenis}.json`,
        data: JSON.stringify(a, null, 2)
      }));
      if (!berkas.length) return;
      const zip = buatZipUint8(berkas);
      unduhBlobTool(new Blob([zip], { type: 'application/zip' }), `gudang-aset-${Date.now()}.zip`);
      tampilkanToast('Koleksi aset diekspor ke .zip!', 'sukses');
    });

    kontainer.querySelector('#ga-bersih-sampah').addEventListener('click', async () => {
      const takTerpakai = asetList.filter((a) => hitungPemakaianAset(a, proyekList) === 0);
      if (!takTerpakai.length) {
        tampilkanToast('Semua aset saat ini sedang digunakan.', 'info');
        return;
      }
      const ya = await bukaDialogKonfirmasi({
        judul: 'Bersihkan Aset Tak Terpakai?',
        pesan: `Ditemukan ${takTerpakai.length} aset yang belum ditautkan ke proyek mana pun. Hapus semua aset tersebut?`,
        labelYa: `Hapus ${takTerpakai.length} Aset`,
        bahaya: true
      });
      if (!ya) return;
      for (const a of takTerpakai) await hapusSatu('aset', a.id);
      tampilkanToast(`${takTerpakai.length} aset tak terpakai dibersihkan.`, 'sukses');
      muat();
    });
  };

  await muat();
}
