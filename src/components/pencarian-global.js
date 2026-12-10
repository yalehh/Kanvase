// Komponen Pencarian Global (Ctrl+K): hasil terkelompok (Tool, Proyek, Aset, Tokoh, Gaya, Template, Pengaturan) + navigasi keyboard
import { cariDanFilterTool } from '../lib/registry.js';
import { ambilDataSinkron } from '../lib/data-loader.js';
import { daftarProyek } from '../lib/proyek.js';
import { ambilSemua, bersihkanTeksHtml } from '../lib/storage.js';
import { DAFTAR_GAYA } from '../lib/gaya.js';
import { navigasiKe } from '../router.js';
import { bukaModal } from './modal.js';

export async function bukaPencarianGlobal() {
  const wadah = document.createElement('div');
  wadah.innerHTML = `
    <div class="bidang">
      <label class="label-bidang" for="input-cari-global">Cari Tool, Proyek, Aset, Tokoh, Gaya, Template, atau Pengaturan</label>
      <input id="input-cari-global" class="input" type="search" placeholder="Ketik kata kunci: komik, brand, tokoh, aset, kontras..." autocomplete="off" />
    </div>
    <p class="teks-sekunder" style="font-size:0.78rem; margin-top:0.5rem;">Gunakan panah atas/bawah untuk memilih, Enter untuk membuka, Esc untuk tutup.</p>
    <div id="daftar-hasil-global" class="cari-hasil" role="listbox" aria-label="Hasil pencarian global"></div>
  `;

  const tutup = bukaModal({ judul: 'Pencarian Global Studio (Ctrl+K)', isiNode: wadah, lebarMaks: 640 });
  const input = wadah.querySelector('#input-cari-global');
  const daftarEl = wadah.querySelector('#daftar-hasil-global');
  let hasilFlat = [];
  let indeksTerpilih = 0;

  const [proyekList, asetList] = await Promise.all([daftarProyek(), ambilSemua('aset')]);
  const tokohList = ambilDataSinkron('katalog-tokoh') || [];
  const templateList = ambilDataSinkron('template') || [];
  const menuPengaturan = [
    { nama: 'Pustaka Suara Permanen (AI Online, Model Lokal, Perangkat, Rekaman)', ket: 'Suara & Musik', rute: '#/pustaka-suara' },
    { nama: 'Pengaturan Tema, Font & Kontras Tinggi', ket: 'Tampilan & Aksesibilitas', rute: '#/pengaturan' },
    { nama: 'Konfigurasi AI, API Key & Mode Demo', ket: 'Layanan AI', rute: '#/pengaturan' },
    { nama: 'Pusat Bantuan, Pintasan Keyboard & Privasi', ket: 'Bantuan & Keamanan', rute: '#/pengaturan' }
  ];

  const kumpulkanHasil = (kueriMentah) => {
    const k = (kueriMentah || '').trim().toLowerCase();
    const grup = [];

    const tools = cariDanFilterTool({ kata: k }).slice(0, k ? 6 : 5).map((tl) => ({
      grup: 'Tool Studio',
      ikon: tl.ikon,
      judul: tl.nama,
      ket: `${tl.tahap} · Aktif`,
      rute: `#/tool/${tl.id}`
    }));
    if (tools.length) grup.push(...tools);

    const proyeks = proyekList
      .filter((p) => !k || p.judul.toLowerCase().includes(k) || (p.ide?.topik || '').toLowerCase().includes(k))
      .slice(0, 4)
      .map((p) => ({
        grup: 'Proyek Saya',
        ikon: '🎬',
        judul: p.judul,
        ket: `Langkah ${p.langkahTerakhir}/5 · ${p.status}`,
        rute: `#/proyek/${p.id}/langkah/${p.langkahTerakhir}`
      }));
    if (proyeks.length) grup.push(...proyeks);

    if (k) {
      const asets = asetList
        .filter((a) => (a.nama || '').toLowerCase().includes(k) || (a.jenis || '').toLowerCase().includes(k))
        .slice(0, 3)
        .map((a) => ({
          grup: 'Gudang Aset',
          ikon: '🗄️',
          judul: a.nama,
          ket: `Aset ${(a.jenis || '').toUpperCase()}`,
          rute: '#/aset'
        }));
      grup.push(...asets);

      const tokohs = tokohList
        .filter((t) => (t.nama || '').toLowerCase().includes(k) || (t.peran || '').toLowerCase().includes(k))
        .slice(0, 3)
        .map((t) => ({
          grup: 'Katalog Tokoh',
          ikon: '🧑',
          judul: t.nama,
          ket: t.peran || 'Tokoh Nusantara',
          rute: '#/tool/bengkel-tokoh'
        }));
      grup.push(...tokohs);

      const gayas = DAFTAR_GAYA
        .filter((g) => g.nama.toLowerCase().includes(k) || g.kelompok.toLowerCase().includes(k))
        .slice(0, 3)
        .map((g) => ({
          grup: 'Galeri Gaya',
          ikon: '🎨',
          judul: g.nama,
          ket: g.kelompok,
          rute: '#/galeri-gaya'
        }));
      grup.push(...gayas);

      const tpls = templateList
        .filter((tp) => tp.judul.toLowerCase().includes(k) || tp.kategori.toLowerCase().includes(k))
        .slice(0, 3)
        .map((tp) => ({
          grup: 'Template Populer',
          ikon: tp.ikon || '🎞️',
          judul: tp.judul,
          ket: `${tp.kategori} · ${tp.durasi}s`,
          rute: '#/beranda'
        }));
      grup.push(...tpls);

      const sets = menuPengaturan
        .filter((s) => s.nama.toLowerCase().includes(k) || s.ket.toLowerCase().includes(k))
        .map((s) => ({
          grup: 'Pengaturan & Bantuan',
          ikon: '⚙️',
          judul: s.nama,
          ket: s.ket,
          rute: s.rute
        }));
      grup.push(...sets);
    }

    return grup.slice(0, 16);
  };

  const renderHasil = () => {
    hasilFlat = kumpulkanHasil(input.value);
    if (indeksTerpilih >= hasilFlat.length) indeksTerpilih = Math.max(0, hasilFlat.length - 1);
    daftarEl.innerHTML = '';

    if (!hasilFlat.length) {
      daftarEl.innerHTML = `<p class="teks-sekunder" style="padding:0.75rem 0;">Tidak ada item yang cocok dengan kata kunci tersebut.</p>`;
      return;
    }

    let grupTerakhir = '';
    hasilFlat.forEach((item, idx) => {
      if (item.grup !== grupTerakhir) {
        grupTerakhir = item.grup;
        const hd = document.createElement('div');
        hd.className = 'teks-sekunder';
        hd.style.cssText = 'font-size:0.72rem; font-weight:800; text-transform:uppercase; letter-spacing:0.04em; margin:0.45rem 0 0.2rem;';
        hd.textContent = grupTerakhir;
        daftarEl.appendChild(hd);
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cari-item';
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(idx === indeksTerpilih));
      btn.innerHTML = `
        <span style="display:flex; align-items:center; gap:0.65rem;">
          <span aria-hidden="true">${item.ikon}</span>
          <span>
            <strong>${bersihkanTeksHtml(item.judul)}</strong><br/>
            <span class="teks-sekunder" style="font-size:0.76rem;">${bersihkanTeksHtml(item.ket)}</span>
          </span>
        </span>
        <span aria-hidden="true">→</span>
      `;
      btn.addEventListener('click', () => {
        tutup();
        navigasiKe(item.rute);
      });
      daftarEl.appendChild(btn);
    });
  };

  input.addEventListener('input', () => {
    indeksTerpilih = 0;
    renderHasil();
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (hasilFlat.length) indeksTerpilih = (indeksTerpilih + 1) % hasilFlat.length;
      renderHasil();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (hasilFlat.length) indeksTerpilih = (indeksTerpilih - 1 + hasilFlat.length) % hasilFlat.length;
      renderHasil();
    } else if (e.key === 'Enter' && hasilFlat[indeksTerpilih]) {
      e.preventDefault();
      const target = hasilFlat[indeksTerpilih];
      tutup();
      navigasiKe(target.rute);
    }
  });

  renderHasil();
}
