// Halaman Semua Tool (#/semua-tool): 41 tool dengan filter tujuan, tahap kerja, dan pencarian lokal
import {
  semuaKategori,
  cariDanFilterTool,
  kelompokkanPerTahap
} from '../lib/registry.js';
import { buatChipFilter } from '../components/chip-filter.js';
import { buatKartuTool } from '../components/kartu-tool.js';

export function renderSemuaTool(kontainer) {
  const { tujuan, tahap } = semuaKategori();
  let state = { kata: '', tujuan: 'Semua', tahap: 'Semua' };

  kontainer.innerHTML = `
    <div style="margin-bottom:1.5rem;">
      <h1>Semua Tool Studio</h1>
      <p class="teks-sekunder" style="margin-top:0.4rem;">Jelajahi 41 perangkat produksi konten video pendek, dikelompokkan per tahap kerja dan tujuan konten.</p>
    </div>

    <div class="kartu" style="margin-bottom:1.75rem; display:flex; flex-direction:column; gap:1rem;">
      <div class="bidang">
        <label class="label-bidang" for="cari-semua-tool">Cari tool</label>
        <input id="cari-semua-tool" class="input" type="search" placeholder="Ketik nama tool atau kata kunci..." />
      </div>

      <div>
        <div class="label-bidang" style="margin-bottom:0.4rem;">Filter Tujuan Konten</div>
        <div id="filter-tujuan"></div>
      </div>

      <div>
        <div class="label-bidang" style="margin-bottom:0.4rem;">Filter Tahap Kerja</div>
        <div id="filter-tahap"></div>
      </div>
    </div>

    <div id="ringkasan-jumlah-tool" class="teks-sekunder" style="margin-bottom:1rem; font-size:0.9rem;" aria-live="polite"></div>
    <div id="wadah-grup-tool"></div>
  `;

  const wadahTujuan = kontainer.querySelector('#filter-tujuan');
  const wadahTahap = kontainer.querySelector('#filter-tahap');
  const wadahGrup = kontainer.querySelector('#wadah-grup-tool');
  const ringkasan = kontainer.querySelector('#ringkasan-jumlah-tool');
  const inputCari = kontainer.querySelector('#cari-semua-tool');

  const renderDaftar = () => {
    const cocok = cariDanFilterTool(state);
    const grupList = kelompokkanPerTahap(cocok);
    ringkasan.textContent = `Menampilkan ${cocok.length} tool`;
    wadahGrup.innerHTML = '';

    if (cocok.length === 0) {
      wadahGrup.innerHTML = `
        <div class="keadaan-kosong">
          <div style="font-size:2rem;" aria-hidden="true">🔎</div>
          <h3>Tool tidak ditemukan</h3>
          <p class="teks-sekunder">Coba ubah kata kunci pencarian atau setel ulang filter tujuan dan tahap kerja.</p>
          <button type="button" class="btn" id="btn-reset-filter-tool">Setel Ulang Filter</button>
        </div>
      `;
      wadahGrup.querySelector('#btn-reset-filter-tool').addEventListener('click', () => {
        state = { kata: '', tujuan: 'Semua', tahap: 'Semua' };
        inputCari.value = '';
        renderSemuaTool(kontainer);
      });
      return;
    }

    for (const grup of grupList) {
      const sec = document.createElement('section');
      sec.style.marginBottom = '2.25rem';
      const adalahSuaraMusik = grup.tahap === 'Suara & Musik';
      sec.innerHTML = `
        <div class="kepala-bagian">
          <h2>${grup.tahap}</h2>
          <div style="display:flex; align-items:center; gap:0.65rem; flex-wrap:wrap;">
            ${adalahSuaraMusik ? `<a href="#/pustaka-suara" class="btn btn-sorot" style="min-height:34px; padding:0.35rem 0.85rem; font-size:0.84rem;">Pustaka Suara Permanen →</a>` : ''}
            <span class="teks-sekunder tabular" style="font-size:0.9rem;">${grup.tools.length} tool</span>
          </div>
        </div>
        <div class="grid-kartu"></div>
      `;
      const grid = sec.querySelector('.grid-kartu');
      for (const tool of grup.tools) {
        grid.appendChild(buatKartuTool(tool));
      }
      wadahGrup.appendChild(sec);
    }
  };

  wadahTujuan.appendChild(
    buatChipFilter({
      daftar: tujuan,
      aktifId: state.tujuan,
      labelAria: 'Filter berdasarkan tujuan konten',
      onPilih: (id) => {
        state.tujuan = id;
        renderDaftar();
      }
    })
  );

  wadahTahap.appendChild(
    buatChipFilter({
      daftar: tahap,
      aktifId: state.tahap,
      labelAria: 'Filter berdasarkan tahap kerja',
      onPilih: (id) => {
        state.tahap = id;
        renderDaftar();
      }
    })
  );

  inputCari.addEventListener('input', () => {
    state.kata = inputCari.value;
    renderDaftar();
  });

  renderDaftar();
}
