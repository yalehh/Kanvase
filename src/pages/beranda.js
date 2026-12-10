// Halaman Beranda (#/beranda): Hero, Tur Pengenalan, Ringkasan Aktivitas, Tip Harian, Pintasan Tool Teratas, Proyek Terakhir, Template Populer, & Tool Pilihan
import { ambilDataSinkron } from '../lib/data-loader.js';
import { daftarProyek, buatProyek, buatSceneBawaan, simpanProyek } from '../lib/proyek.js';
import { ambilSemua, bacaPengaturan, tulisPengaturan, bersihkanTeksHtml } from '../lib/storage.js';
import { toolPilihanBeranda, ambilTool } from '../lib/registry.js';
import { buatKartuTool } from '../components/kartu-tool.js';
import { bukaModalProyekBaru, bukaModal } from '../components/modal.js';
import { navigasiKe } from '../router.js';
import { tampilkanToast } from '../components/toast.js';
import { bungkusSvgTokohMandiri } from '../lib/tokoh/rig.js';
import { buatOpsiProyekPelangi } from '../lib/cerita-edukasi.js';
import { buatOpsiProyekDemoNgobrol } from '../lib/latar/preset-adegan.js';
import {
  TEMPLATE_PRESET_SATU_KLIK,
  FILTER_DURASI_SATU_KLIK,
  FILTER_GENRE_SATU_KLIK,
  filterTemplateSatuKlik,
  formatDurasiLabel,
  deskripsiSatuKalimat,
  ambilTemplateSatuKlik
} from '../lib/template-satu-klik.js';
import {
  bukaDetailTemplateSatuKlik,
  bukaProsesSatuKlik
} from '../components/modal-satu-klik.js';
import {
  buatBilahKualitasGlobal,
  bukaModalKualitasTemplate,
  IKON_GERIGI_SVG
} from '../components/pemilih-kualitas.js';
import {
  ambilKualitasEfektifTemplate,
  formatBadgeKualitas,
  deteksiKemampuanPerangkat,
  estimasiEksporVideo,
  simpanKualitasTerakhir
} from '../lib/preset-kualitas.js';

const TIP_HARIAN = [
  'Mulai 3 detik pertama dengan pertanyaan tajam atau angka spesifik agar penonton berhenti menggulir.',
  'Gunakan Mode Komik atau Foto Jadi Gerak untuk menyegarkan adegan yang terlalu lama statis.',
  'Aktifkan Auto-Ducking pada musik latar agar sulih suara tetap terdengar renyah di speaker ponsel.',
  'Simpan profil Brand Kit satu kali supaya semua karusel dan video punya warna dan watermark konsisten.',
  'Ekspor cadangan .zip berkala agar karya aman meski berganti perangkat atau membersihkan browser.'
];

export function bukaTurPengenalan() {
  const langkah = [
    {
      judul: '1. Mulai dari Ide atau Template',
      isi: 'Buat proyek baru di Beranda atau pilih salah satu template 9:16 siap pakai di bawah.'
    },
    {
      judul: '2. Rancang Visual, Tokoh & Tool',
      isi: 'Gunakan 41 tool aktif mulai dari Bengkel Tokoh (500 tokoh), Foto Jadi Gerak, Panel Komik, hingga Pembuat Karusel.'
    },
    {
      judul: '3. Isi Suara, Musik & Subtitle',
      isi: 'Rekam suaramu, pilih 104 musik prosedural tanpa hak cipta, lalu pasang gaya subtitle otomatis.'
    },
    {
      judul: '4. Ekspor 100% Lokal & Aman',
      isi: 'Unduh video WebM, PNG, PDF, atau paket .zip langsung di browser tanpa mengirim file ke server mana pun.'
    }
  ];
  let idx = 0;

  const wadah = document.createElement('div');
  const tutup = bukaModal({ judul: 'Selamat Datang di Kanvas Cerita', isiNode: wadah, lebarMaks: 500 });

  const renderLangkah = () => {
    const cur = langkah[idx];
    wadah.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:0.85rem;">
        <div class="tag-kategori" style="align-self:flex-start;">Langkah ${idx + 1} dari ${langkah.length}</div>
        <h3 style="font-size:1.15rem;">${cur.judul}</h3>
        <p class="teks-sekunder">${cur.isi}</p>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:0.5rem;">
          <button type="button" class="btn btn-kecil" id="tur-lewati">Lewati Tur</button>
          <div style="display:flex; gap:0.4rem;">
            ${idx > 0 ? `<button type="button" class="btn btn-kecil" id="tur-kembali">← Sebelumnya</button>` : ''}
            <button type="button" class="btn btn-utama btn-kecil" id="tur-lanjut">${idx === langkah.length - 1 ? 'Mulai Berkarya ✓' : 'Lanjut →'}</button>
          </div>
        </div>
      </div>
    `;
    wadah.querySelector('#tur-lewati').addEventListener('click', () => {
      tulisPengaturan('tur-selesai', true);
      tutup();
    });
    wadah.querySelector('#tur-kembali')?.addEventListener('click', () => { idx--; renderLangkah(); });
    wadah.querySelector('#tur-lanjut').addEventListener('click', () => {
      if (idx < langkah.length - 1) {
        idx++;
        renderLangkah();
      } else {
        tulisPengaturan('tur-selesai', true);
        tutup();
      }
    });
  };
  renderLangkah();
}

export async function renderBeranda(kontainer) {
  const templateList = ambilDataSinkron('template') || [];
  const katalog = ambilDataSinkron('katalog-tokoh') || [];
  const tokohHero = katalog[12] || katalog[0];

  const [semuaProyek, jadwalList, performaList, asetList] = await Promise.all([
    daftarProyek(),
    ambilSemua('kalender'),
    ambilSemua('performa'),
    ambilSemua('aset')
  ]);

  const tipHariIni = TIP_HARIAN[new Date().getDate() % TIP_HARIAN.length];
  const mingguIni = jadwalList.filter((j) => j.status !== 'Sudah Terbit').length;
  const totalTayang = performaList.reduce((s, x) => s + Number(x.tayang || 0), 0);

  const frek = bacaPengaturan('frekuensi-tool', {});
  const pintasanTool = Object.entries(frek)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([id]) => ambilTool(id))
    .filter(Boolean);

  kontainer.innerHTML = `
    <section class="hero-beranda" aria-labelledby="hero-judul">
      <div>
        <h1 id="hero-judul">Studio produksi video pendek lokal di browser.</h1>
        <p class="teks-sekunder" style="margin-top:0.85rem; max-width:56ch;">
          Ubah ide, artikel, foto, atau templat menjadi cerita beranimasi lengkap dengan 500 tokoh Nusantara, musik prosedural, subtitle, komik, karusel, hingga ekspor video tanpa unggah ke server.
        </p>
        <div class="hero-aksi">
          <button type="button" class="btn btn-utama" id="hero-dari-ide">💡 Dari ide</button>
          <button type="button" class="btn btn-sekunder" id="hero-dari-artikel">📰 Dari teks artikel</button>
          <button type="button" class="btn" id="hero-dari-template">🎞️ Dari template</button>
          <button type="button" class="btn" id="hero-contoh-proyek">🌈 Muat Contoh: Pelangi (30s)</button>
          <button type="button" class="btn btn-sorot" id="hero-demo-ngobrol">🐻💬 Demo: 2 Karakter Ngobrol (Kamar Belajar)</button>
        </div>
      </div>

      <div class="kartu" style="background:var(--warna-sorot); color:var(--warna-sorot-teks); display:flex; flex-direction:column; align-items:center; gap:0.75rem; text-align:center;">
        <div style="width:150px; height:170px;">
          ${tokohHero ? bungkusSvgTokohMandiri(tokohHero, { pose: 'melambai', ekspresi: 'senang', lebar: 150, tinggi: 170 }) : ''}
        </div>
        <strong style="font-family:var(--font-judul); font-size:1.05rem;">41 Tool Aktif · 500 Tokoh · 104 Musik</strong>
        <span style="font-size:0.85rem;">Semua berjalan murni di browser dengan Mode Demo siap pakai.</span>
      </div>
    </section>

    <section class="bagian-beranda" aria-label="Ringkasan Aktivitas dan Tip Hari Ini">
      <div class="grid-3">
        <div class="kartu" style="padding:0.9rem;">
          <div class="meta-teks"><span>RINGKASAN STUDIO</span></div>
          <strong style="font-size:1.25rem; display:block; margin:0.25rem 0;">${semuaProyek.length} Proyek · ${asetList.length} Aset</strong>
          <p class="teks-sekunder" style="font-size:0.82rem;">${mingguIni} agenda jadwal posting aktif · ${totalTayang.toLocaleString('id-ID')} tayangan tercatat.</p>
        </div>
        <div class="kartu" style="padding:0.9rem; background:var(--warna-permukaan-2);">
          <div class="meta-teks"><span>💡 TIP HARI INI</span></div>
          <p style="font-size:0.86rem; font-weight:600; margin-top:0.3rem;">${bersihkanTeksHtml(tipHariIni)}</p>
        </div>
        <div class="kartu" style="padding:0.9rem;">
          <div class="meta-teks"><span>PINTASAN TOOL TERATAS</span></div>
          <div style="display:flex; gap:0.35rem; flex-wrap:wrap; margin-top:0.45rem;">
            ${
              pintasanTool.length
                ? pintasanTool.map((tl) => `<a href="#/tool/${tl.id}" class="btn btn-kecil">${tl.ikon} ${bersihkanTeksHtml(tl.nama)}</a>`).join('')
                : `<a href="#/tool/foto-jadi-gerak" class="btn btn-kecil">🖼️ Foto Jadi Gerak</a>
                   <a href="#/tool/pembuat-karusel" class="btn btn-kecil">📑 Pembuat Karusel</a>
                   <a href="#/tool/brand-kit" class="btn btn-kecil">💼 Brand Kit</a>`
            }
          </div>
        </div>
      </div>
    </section>

    <section id="bagian-template-satu-klik" class="bagian-beranda" aria-labelledby="judul-template-siap-pakai">
      <div class="kepala-bagian">
        <div>
          <h2 id="judul-template-siap-pakai">Template Siap Pakai (${TEMPLATE_PRESET_SATU_KLIK.length})</h2>
          <span class="teks-sekunder" style="font-size:0.875rem;">Pilih satu template dan tekan Buat Sekarang untuk langsung menghasilkan animasi utuh.</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:0.45rem; align-items:flex-end;">
          <div id="filter-durasi-satu-klik" class="daftar-chip" role="group" aria-label="Filter durasi template siap pakai">
            ${FILTER_DURASI_SATU_KLIK.map(
              (f, idx) =>
                `<button type="button" class="chip-filter" data-filter-durasi="${f.id}" aria-pressed="${idx === 0 ? 'true' : 'false'}" style="min-height:40px;">${bersihkanTeksHtml(f.label)}</button>`
            ).join('')}
          </div>
          <div id="filter-genre-satu-klik" class="daftar-chip" role="group" aria-label="Filter genre template siap pakai">
            ${FILTER_GENRE_SATU_KLIK.map(
              (g, idx) =>
                `<button type="button" class="chip-filter" data-filter-genre="${g.id}" aria-pressed="${idx === 0 ? 'true' : 'false'}" style="min-height:38px;">${bersihkanTeksHtml(g.label)}</button>`
            ).join('')}
          </div>
        </div>
      </div>
      <div id="wadah-bilah-kualitas-global"></div>
      <div id="grid-template-satu-klik" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(min(100%, 285px), 1fr)); gap:var(--spasi-4);"></div>
    </section>

    <section id="bagian-karya-saya" class="bagian-beranda" aria-labelledby="judul-karya-saya">
      <div class="kepala-bagian">
        <div>
          <h2 id="judul-karya-saya">Karya Saya</h2>
          <span class="teks-sekunder" style="font-size:0.875rem;">Semua karya hasil template satu klik dan proyek studio tersimpan otomatis di browser ini.</span>
        </div>
        <a href="#/proyek" class="topbar-link">Lihat semua karya →</a>
      </div>
      <div id="wadah-proyek-terakhir" class="grid-3"></div>
    </section>

    <section id="bagian-template-populer" class="bagian-beranda" aria-labelledby="judul-template-populer">
      <div class="kepala-bagian">
        <div>
          <h2 id="judul-template-populer">Template populer (${templateList.length.toLocaleString('id-ID')})</h2>
          <span class="teks-sekunder" style="font-size:0.875rem;">Format vertikal 9:16 siap pakai lintas kategori</span>
        </div>
        <button type="button" class="btn btn-kecil btn-sekunder" id="btn-jelajahi-semua-tpl">Jelajahi ${templateList.length.toLocaleString('id-ID')} Template →</button>
      </div>
      <div id="carousel-template" class="carousel-horizontal" role="region" aria-label="Daftar template populer"></div>
    </section>

    <section class="bagian-beranda" aria-labelledby="judul-tool-pilihan">
      <div class="kepala-bagian">
        <h2 id="judul-tool-pilihan">Tool pilihan</h2>
        <a href="#/semua-tool" class="topbar-link">Jelajahi 41 tool →</a>
      </div>
      <div id="grid-tool-pilihan" class="grid-kartu"></div>
    </section>
  `;

  kontainer.querySelector('#hero-dari-ide').addEventListener('click', () => bukaModalProyekBaru());
  kontainer.querySelector('#hero-dari-artikel').addEventListener('click', async () => {
    const p = await buatProyek({ judul: 'Proyek dari Artikel' });
    navigasiKe(`#/proyek/${p.id}/langkah/1`);
    tampilkanToast('Tempel teks artikelmu di tab kedua untuk diringkas jadi video.');
  });
  kontainer.querySelector('#hero-dari-template').addEventListener('click', () => {
    kontainer.querySelector('#bagian-template-populer').scrollIntoView({ behavior: 'smooth' });
  });
  kontainer.querySelector('#hero-contoh-proyek').addEventListener('click', async () => {
    const p = await buatProyek(buatOpsiProyekPelangi());
    tampilkanToast('Cerita edukasi 30 detik "Kenapa Pelangi Muncul Setelah Hujan?" siap diputar & diekspor MP4!', 'sukses');
    navigasiKe(`#/proyek/${p.id}/langkah/5`);
  });
  kontainer.querySelector('#hero-demo-ngobrol').addEventListener('click', async () => {
    const p = await buatProyek(buatOpsiProyekDemoNgobrol());
    tampilkanToast('Demo "2 Karakter Ngobrol di Kamar Belajar" (Kiko & Mimi) siap diputar & diedit!', 'sukses');
    navigasiKe(`#/proyek/${p.id}/langkah/3`);
  });

  // Galeri Template Siap Pakai (Satu Klik) + Filter Durasi & Genre + Preset Kualitas Video
  let filterDurasiAktif = 'semua';
  let filterGenreAktif = 'semua';
  const gridSatuKlik = kontainer.querySelector('#grid-template-satu-klik');
  const filterWrap = kontainer.querySelector('#filter-durasi-satu-klik');
  const filterGenreWrap = kontainer.querySelector('#filter-genre-satu-klik');
  const wadahBilahKualitas = kontainer.querySelector('#wadah-bilah-kualitas-global');
  const infoPerangkat = deteksiKemampuanPerangkat();

  let segarkanKaryaSaya = () => {};

  const renderGaleriSatuKlik = () => {
    const daftarTerfilter = filterTemplateSatuKlik(TEMPLATE_PRESET_SATU_KLIK, filterDurasiAktif, filterGenreAktif);
    if (daftarTerfilter.length === 0) {
      gridSatuKlik.innerHTML = `<div class="keadaan-kosong" style="grid-column:1 / -1;"><p class="teks-sekunder">Belum ada template yang cocok dengan kombinasi durasi dan genre tersebut.</p></div>`;
      return;
    }
    gridSatuKlik.innerHTML = daftarTerfilter
      .map((tpl) => {
        const kualitas = ambilKualitasEfektifTemplate(tpl);
        const est = estimasiEksporVideo({ ...kualitas, durasiDetik: tpl.durasiDetik }, infoPerangkat);
        const labelSumber = kualitas.sumber === 'kartu' ? 'Khusus kartu' : kualitas.samaDenganBawaan ? 'Disarankan' : 'Global';
        return `
        <article class="kartu" data-template-satu-klik="${tpl.id}" style="display:flex; flex-direction:column; justify-content:space-between; gap:0.75rem; padding:1.1rem;">
          <div style="display:flex; flex-direction:column; gap:0.55rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:nowrap; gap:0.4rem;">
              <span class="tag-kategori" data-badge-genre="${tpl.id}" style="background:var(--warna-aksen-2); color:#FFFFFF; font-size:0.7rem; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${bersihkanTeksHtml(tpl.genre)}</span>
              <span class="tag-kategori tabular" data-badge-durasi="${tpl.id}" style="flex-shrink:0; white-space:nowrap;">${formatDurasiLabel(tpl.durasiDetik)}</span>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; flex-wrap:wrap;">
              <div style="display:flex; align-items:center; gap:0.35rem; flex-wrap:wrap;">
                <span class="tag-kategori tabular" data-badge-kualitas="${tpl.id}" style="background:var(--warna-sorot); color:var(--warna-sorot-teks); font-size:0.72rem;">${bersihkanTeksHtml(formatBadgeKualitas(kualitas))} · ${bersihkanTeksHtml(kualitas.rasio)}</span>
                <span class="teks-sekunder" style="font-size:0.7rem; font-weight:700;">${bersihkanTeksHtml(labelSumber)}</span>
              </div>
              <button type="button" class="btn btn-kecil btn-ikon" data-atur-kualitas="${tpl.id}" aria-label="Atur kualitas video: ${bersihkanTeksHtml(tpl.judul)}" title="Atur kualitas video" style="min-height:36px; width:36px;">
                ${IKON_GERIGI_SVG}
              </button>
            </div>
            <h3 style="font-size:1.08rem; line-height:1.3;">${bersihkanTeksHtml(tpl.judul)}</h3>
            <p class="teks-sekunder" style="font-size:0.85rem; line-height:1.45;">${bersihkanTeksHtml(deskripsiSatuKalimat(tpl))}</p>
            <div data-estimasi-kartu="${tpl.id}" class="teks-sekunder tabular" style="font-size:0.75rem; background:var(--warna-permukaan-2); border:1.5px solid var(--warna-garis); border-radius:8px; padding:0.35rem 0.55rem;">
              Estimasi: <strong>${bersihkanTeksHtml(est.perkiraanUkuranLabel)}</strong> · Render <strong>${bersihkanTeksHtml(est.perkiraanWaktuLabel)}</strong>
            </div>
            ${
              est.adaPeringatanBerat
                ? `<div role="status" data-peringatan-kartu="${tpl.id}" style="font-size:0.73rem; font-weight:600; padding:0.35rem 0.55rem; border-radius:8px; border:1.5px solid #D97706; background:#FEF3C7; color:#78350F; line-height:1.35;">⚠️ ${bersihkanTeksHtml(est.peringatanBerat)}</div>`
                : ''
            }
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; margin-top:0.25rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-kecil" data-detail-satu-klik="${tpl.id}" aria-label="Lihat Detail: ${bersihkanTeksHtml(tpl.judul)}" style="min-height:42px;">Lihat Detail</button>
            <button type="button" class="btn btn-utama btn-kecil" data-buat-satu-klik="${tpl.id}" aria-label="Buat Sekarang: ${bersihkanTeksHtml(tpl.judul)}" style="min-height:42px; padding:0.45rem 0.9rem;">Buat Sekarang</button>
          </div>
        </article>
      `;
      })
      .join('');

    gridSatuKlik.querySelectorAll('[data-atur-kualitas]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = ambilTemplateSatuKlik(btn.dataset.aturKualitas);
        bukaModalKualitasTemplate(item, {
          onSimpan: () => renderGaleriSatuKlik(),
          onBuatSekarang: (terpilih, kualitasDipilih) =>
            bukaProsesSatuKlik(terpilih, {
              kualitas: kualitasDipilih,
              onSelesai: () => segarkanKaryaSaya()
            })
        });
      });
    });

    gridSatuKlik.querySelectorAll('[data-detail-satu-klik]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = ambilTemplateSatuKlik(btn.dataset.detailSatuKlik);
        const kualitas = ambilKualitasEfektifTemplate(item);
        bukaDetailTemplateSatuKlik(item, {
          kualitasAwal: kualitas,
          onKualitasUbah: () => renderGaleriSatuKlik(),
          onBuatSekarang: (terpilih, kualitasDipilih, audioOverride) =>
            bukaProsesSatuKlik(terpilih, {
              kualitas: kualitasDipilih || ambilKualitasEfektifTemplate(terpilih),
              audioOverride,
              onSelesai: () => segarkanKaryaSaya()
            })
        });
      });
    });

    gridSatuKlik.querySelectorAll('[data-buat-satu-klik]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = ambilTemplateSatuKlik(btn.dataset.buatSatuKlik);
        const kualitas = ambilKualitasEfektifTemplate(item);
        simpanKualitasTerakhir(kualitas);
        bukaProsesSatuKlik(item, {
          kualitas,
          onSelesai: () => segarkanKaryaSaya()
        });
      });
    });
  };

  const bilahKualitas = buatBilahKualitasGlobal({
    onUbah: () => renderGaleriSatuKlik()
  });
  wadahBilahKualitas.appendChild(bilahKualitas.elemen);

  filterWrap.querySelectorAll('[data-filter-durasi]').forEach((chip) => {
    chip.addEventListener('click', () => {
      filterDurasiAktif = chip.dataset.filterDurasi;
      filterWrap.querySelectorAll('[data-filter-durasi]').forEach((c) => {
        c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
      });
      renderGaleriSatuKlik();
    });
  });

  filterGenreWrap?.querySelectorAll('[data-filter-genre]').forEach((chip) => {
    chip.addEventListener('click', () => {
      filterGenreAktif = chip.dataset.filterGenre;
      filterGenreWrap.querySelectorAll('[data-filter-genre]').forEach((c) => {
        c.setAttribute('aria-pressed', c === chip ? 'true' : 'false');
      });
      renderGaleriSatuKlik();
    });
  });

  renderGaleriSatuKlik();

  const pakaiTemplateDariBeranda = async (tpl) => {
    if (tpl.presetCerita === 'pelangi') {
      const p = await buatProyek(buatOpsiProyekPelangi());
      tampilkanToast(`Cerita "${tpl.judul}" siap diedit atau langsung diekspor MP4!`, 'sukses');
      navigasiKe(`#/proyek/${p.id}/langkah/5`);
      return;
    }
    const p = await buatProyek({
      judul: tpl.judul,
      pengaturan: { durasi: tpl.durasi, rasio: tpl.rasio, tujuan: tpl.kategori, nada: tpl.nada },
      ide: { topik: tpl.topik, hookTerpilih: tpl.hook }
    });
    tampilkanToast(`Template "${tpl.judul}" siap diedit!`, 'sukses');
    navigasiKe(`#/proyek/${p.id}/langkah/1`);
  };

  const carousel = kontainer.querySelector('#carousel-template');
  for (const tpl of templateList.slice(0, 12)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'kartu-poster';
    btn.style.background = tpl.warnaKartu;
    btn.style.color = tpl.warnaTeks;
    btn.setAttribute('aria-label', `Pakai template ${tpl.judul}`);
    btn.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; width:100%;">
        <span style="font-size:1.8rem;" aria-hidden="true">${tpl.ikon}</span>
        <span class="mono" style="font-size:0.75rem; font-weight:700;">${tpl.durasi}s · ${tpl.rasio}</span>
      </div>
      <div>
        <div style="font-size:0.75rem; opacity:0.85; margin-bottom:0.25rem;">${tpl.kategori}</div>
        <h3 style="font-size:1rem; line-height:1.25;">${tpl.judul}</h3>
      </div>
    `;
    btn.addEventListener('click', () => pakaiTemplateDariBeranda(tpl));
    carousel.appendChild(btn);
  }

  kontainer.querySelector('#btn-jelajahi-semua-tpl').addEventListener('click', () => {
    const box = document.createElement('div');
    let kueriTpl = '';
    let katTpl = 'Semua';
    let batas = 36;
    const kategoriUnik = ['Semua', ...new Set(templateList.map((t) => t.kategori).filter(Boolean))];
    box.innerHTML = `
      <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.65rem;">
        <input id="tpl-modal-cari" class="input" type="search" placeholder="Cari dari ${templateList.length.toLocaleString('id-ID')} template..." style="flex:1; min-width:190px;" />
        <select id="tpl-modal-kat" class="select" style="width:auto;">
          ${kategoriUnik.map((k) => `<option value="${k}">${k}</option>`).join('')}
        </select>
      </div>
      <div id="tpl-modal-info" class="teks-sekunder" style="font-size:0.78rem; margin-bottom:0.5rem;"></div>
      <div id="tpl-modal-grid" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(195px, 1fr)); gap:0.6rem; max-height:360px; overflow-y:auto;"></div>
      <div id="tpl-modal-footer" style="margin-top:0.65rem; text-align:center;"></div>
    `;
    const tutup = bukaModal({ judul: `Katalog ${templateList.length.toLocaleString('id-ID')} Template Cerita`, isiNode: box, lebarMaks: 780 });
    const gridEl = box.querySelector('#tpl-modal-grid');
    const infoEl = box.querySelector('#tpl-modal-info');
    const footerEl = box.querySelector('#tpl-modal-footer');
    const renderModalTpl = () => {
      const q = kueriTpl.trim().toLowerCase();
      const cocok = templateList.filter((t) => {
        const okKat = katTpl === 'Semua' || t.kategori === katTpl;
        const okCari = !q || t.judul.toLowerCase().includes(q) || (t.topik || '').toLowerCase().includes(q);
        return okKat && okCari;
      });
      const tampil = cocok.slice(0, batas);
      infoEl.textContent = `Menampilkan ${tampil.length} dari ${cocok.length.toLocaleString('id-ID')} template.`;
      gridEl.innerHTML = tampil
        .map(
          (tpl) => `
          <button type="button" class="kartu" data-pakai-tpl="${tpl.id}" style="text-align:left; padding:0.65rem; display:flex; flex-direction:column; gap:0.35rem; background:${tpl.warnaKartu}; color:${tpl.warnaTeks};">
            <div style="display:flex; justify-content:space-between; font-size:0.75rem; font-weight:700;">
              <span>${tpl.ikon} ${bersihkanTeksHtml(tpl.kategori)}</span>
              <span class="mono">${tpl.durasi}s</span>
            </div>
            <strong style="font-size:0.86rem; line-height:1.25;">${bersihkanTeksHtml(tpl.judul)}</strong>
          </button>
        `
        )
        .join('');
      gridEl.querySelectorAll('[data-pakai-tpl]').forEach((b) => {
        b.addEventListener('click', () => {
          const item = templateList.find((x) => x.id === b.dataset.pakaiTpl);
          tutup();
          if (item) pakaiTemplateDariBeranda(item);
        });
      });
      footerEl.innerHTML =
        cocok.length > batas
          ? `<button type="button" class="btn btn-kecil btn-sekunder" id="tpl-muat-lagi">Tampilkan 36 Lagi (${cocok.length - batas} tersisa)</button>`
          : '';
      footerEl.querySelector('#tpl-muat-lagi')?.addEventListener('click', () => {
        batas += 36;
        renderModalTpl();
      });
    };
    box.querySelector('#tpl-modal-cari').addEventListener('input', (e) => {
      kueriTpl = e.target.value;
      batas = 36;
      renderModalTpl();
    });
    box.querySelector('#tpl-modal-kat').addEventListener('change', (e) => {
      katTpl = e.target.value;
      batas = 36;
      renderModalTpl();
    });
    renderModalTpl();
  });

  const gridTool = kontainer.querySelector('#grid-tool-pilihan');
  for (const tool of toolPilihanBeranda(6)) {
    gridTool.appendChild(buatKartuTool(tool));
  }

  const wadahProyek = kontainer.querySelector('#wadah-proyek-terakhir');

  const renderDaftarKaryaSaya = (daftarSumber = []) => {
    wadahProyek.innerHTML = '';
    const daftar = daftarSumber.slice(0, 6);
    if (daftar.length === 0) {
      const kosong = document.createElement('div');
      kosong.className = 'keadaan-kosong';
      kosong.style.gridColumn = '1 / -1';
      kosong.innerHTML = `
        <div style="font-size:2.4rem;" aria-hidden="true">🎬</div>
        <h3>Belum ada karya tersimpan</h3>
        <p class="teks-sekunder">Pilih salah satu Template Siap Pakai di atas atau buat proyek baru untuk mulai berkarya.</p>
        <button type="button" class="btn btn-utama" id="btn-mulai-pertama">+ Buat Proyek Pertama</button>
      `;
      kosong.querySelector('#btn-mulai-pertama').addEventListener('click', () => bukaModalProyekBaru());
      wadahProyek.appendChild(kosong);
      return;
    }

    for (const p of daftar) {
      const totalDur = (p.scenes || []).reduce((s, sc) => s + Number(sc.durasi || 0), 0);
      const kartu = document.createElement('article');
      kartu.className = 'kartu';
      kartu.dataset.karyaId = p.id;
      kartu.style.display = 'flex';
      kartu.style.flexDirection = 'column';
      kartu.style.justifyContent = 'space-between';
      kartu.style.gap = '0.75rem';
      kartu.innerHTML = `
        <div>
          <div class="meta-teks">
            <span>${bersihkanTeksHtml((p.status || 'draf').toUpperCase())}</span>
            <span aria-hidden="true">·</span>
            <span class="tabular">${totalDur > 0 ? `${totalDur} dtk` : `Langkah ${p.langkahTerakhir}/5`}</span>
            <span aria-hidden="true">·</span>
            <span>${bersihkanTeksHtml(p.pengaturan?.rasio || '9:16')}</span>
          </div>
          <h3 style="margin-top:0.35rem; font-size:1.15rem;">${bersihkanTeksHtml(p.judul)}</h3>
          <p class="teks-sekunder" style="font-size:0.85rem; margin-top:0.35rem; line-height:1.4;">${bersihkanTeksHtml((p.ide?.topik || 'Belum ada topik tertulis.').slice(0, 110))}</p>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
          <span class="teks-sekunder tabular" style="font-size:0.75rem;">${new Date(p.diubah).toLocaleDateString('id-ID')}</span>
          <a href="#/proyek/${p.id}/langkah/${p.langkahTerakhir}" class="btn btn-kecil btn-utama">${p.langkahTerakhir === 5 ? 'Buka Karya →' : 'Lanjutkan →'}</a>
        </div>
      `;
      wadahProyek.appendChild(kartu);
    }
  };

  segarkanKaryaSaya = async () => {
    const terbaru = await daftarProyek();
    renderDaftarKaryaSaya(terbaru);
  };

  renderDaftarKaryaSaya(semuaProyek);

  // Tampilkan tur pengenalan 4 langkah hanya sekali saat pengguna baru pertama kali membuka (kecuali sudah dilewati)
  if (!bacaPengaturan('tur-selesai', false) && semuaProyek.length === 0) {
    bukaTurPengenalan();
  }
}
