// Langkah 2 Wizard: Naskah & Papan Cerita (susun adegan, narasi, durasi, catatan, & ekspor naskah)
import { buatSceneBawaan } from '../../lib/proyek.js';
import { panggilAI, cekApakahModeDemo } from '../../lib/ai.js';
import { estimasiDurasiNarasi } from '../../lib/suara/pustaka.js';
import { buatTeksNaskah, bersihkanNamaFile } from '../../lib/ekspor/mesin.js';
import { tampilkanToast } from '../../components/toast.js';

export function renderLangkah2(kontainer, proyek, { tandaiUbah, perbaruiFooter }) {
  let sedangProses = false;

  const unduhNaskah = (fmt) => {
    const teks = buatTeksNaskah(proyek, fmt);
    const blob = new Blob([teks], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${bersihkanNamaFile(proyek.judul)}_naskah.${fmt}`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const render = () => {
    const totalDur = (proyek.scenes || []).reduce((a, s) => a + Number(s.durasi || 0), 0);

    kontainer.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem; margin-bottom:1.25rem;">
        <div>
          <h2>Langkah 2: Naskah & Papan Cerita</h2>
          <p class="teks-sekunder" style="font-size:0.9rem;">
            Total durasi saat ini: <strong class="tabular">${totalDur} detik</strong> (target ${proyek.pengaturan.durasi} detik) · ${proyek.scenes.length} adegan.
          </p>
        </div>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;">
          ${cekApakahModeDemo() ? '<span class="penanda-demo">Mode Demo</span>' : ''}
          <button type="button" class="btn btn-utama" id="btn-susun-naskah-ai" ${sedangProses ? 'disabled' : ''}>
            ${sedangProses ? 'Menyusun adegan...' : '✨ Susun Naskah Otomatis'}
          </button>
          <button type="button" class="btn" id="btn-tambah-scene">+ Tambah Adegan</button>
          <button type="button" class="btn btn-kecil" id="btn-ekspor-txt">Ekspor .TXT</button>
          <button type="button" class="btn btn-kecil" id="btn-ekspor-md">Ekspor .MD</button>
        </div>
      </div>

      <div id="daftar-kartu-scene" style="display:flex; flex-direction:column; gap:1rem;"></div>
    `;

    const daftarEl = kontainer.querySelector('#daftar-kartu-scene');
    if (sedangProses) {
      daftarEl.innerHTML = `<div class="skeleton"></div><div class="skeleton"></div>`;
      return;
    }

    proyek.scenes.forEach((sc, idx) => {
      const kartu = document.createElement('article');
      kartu.className = 'kartu';
      kartu.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.75rem;">
          <strong style="font-family:var(--font-judul); font-size:1.05rem;">Adegan ${idx + 1}: ${sc.judul || 'Tanpa Judul'}</strong>
          <div style="display:flex; gap:0.35rem;">
            <button type="button" class="btn btn-kecil" data-s-aksi="naik" ${idx === 0 ? 'disabled' : ''} aria-label="Geser adegan naik">↑</button>
            <button type="button" class="btn btn-kecil" data-s-aksi="turun" ${idx === proyek.scenes.length - 1 ? 'disabled' : ''} aria-label="Geser adegan turun">↓</button>
            <button type="button" class="btn btn-kecil btn-bahaya" data-s-aksi="hapus" ${proyek.scenes.length <= 1 ? 'disabled' : ''}>Hapus</button>
          </div>
        </div>

        <div class="grid-2" style="gap:0.85rem;">
          <div class="bidang">
            <label class="label-bidang">Judul Adegan</label>
            <input class="input" data-field="judul" value="${(sc.judul || '').replace(/"/g, '')}" />
          </div>
          <div class="grid-2" style="gap:0.5rem;">
            <div class="bidang">
              <label class="label-bidang">Durasi (detik)</label>
              <input class="input tabular" type="number" min="2" max="45" data-field="durasi" value="${sc.durasi || 5}" />
            </div>
            <div class="bidang">
              <label class="label-bidang">Transisi</label>
              <select class="select" data-field="transisi">
                ${['potong', 'pudar', 'geser', 'zoom', 'tirai']
                  .map((tr) => `<option value="${tr}" ${sc.transisi === tr ? 'selected' : ''}>${tr}</option>`)
                  .join('')}
              </select>
            </div>
          </div>

          <div class="bidang">
            <label class="label-bidang">Narasi Suara</label>
            <textarea class="textarea" style="min-height:80px;" data-field="narasi">${sc.narasi || ''}</textarea>
          </div>

          <div class="bidang">
            <label class="label-bidang">Deskripsi Visual & Teks Layar</label>
            <textarea class="textarea" style="min-height:54px;" data-field="deskripsiVisual" placeholder="Apa yang terlihat di layar...">${sc.deskripsiVisual || ''}</textarea>
            <input class="input" style="margin-top:0.35rem;" data-field="teksLayar" placeholder="Teks layar singkat (opsional)" value="${(sc.teksLayar || '').replace(/"/g, '')}" />
          </div>
        </div>
      `;

      kartu.querySelectorAll('[data-field]').forEach((inp) => {
        inp.addEventListener('input', (e) => {
          const f = inp.dataset.field;
          sc[f] = f === 'durasi' ? Math.max(1, Number(e.target.value) || 5) : e.target.value;
          if (f === 'narasi') {
            sc.audio = sc.audio || {};
            sc.audio.durasiNarasi = estimasiDurasiNarasi(sc.narasi);
          }
          tandaiUbah();
          perbaruiFooter();
        });
      });

      kartu.querySelector('[data-s-aksi="naik"]').addEventListener('click', () => {
        if (idx === 0) return;
        [proyek.scenes[idx - 1], proyek.scenes[idx]] = [proyek.scenes[idx], proyek.scenes[idx - 1]];
        tandaiUbah();
        render();
      });
      kartu.querySelector('[data-s-aksi="turun"]').addEventListener('click', () => {
        if (idx >= proyek.scenes.length - 1) return;
        [proyek.scenes[idx + 1], proyek.scenes[idx]] = [proyek.scenes[idx], proyek.scenes[idx + 1]];
        tandaiUbah();
        render();
      });
      kartu.querySelector('[data-s-aksi="hapus"]').addEventListener('click', () => {
        if (proyek.scenes.length <= 1) return;
        proyek.scenes.splice(idx, 1);
        tandaiUbah();
        render();
      });

      daftarEl.appendChild(kartu);
    });

    kontainer.querySelector('#btn-tambah-scene').addEventListener('click', () => {
      proyek.scenes.push(buatSceneBawaan(proyek.scenes.length + 1, 'Isi narasi adegan tambahan di sini.'));
      tandaiUbah();
      render();
    });

    kontainer.querySelector('#btn-ekspor-txt').addEventListener('click', () => unduhNaskah('txt'));
    kontainer.querySelector('#btn-ekspor-md').addEventListener('click', () => unduhNaskah('md'));

    kontainer.querySelector('#btn-susun-naskah-ai').addEventListener('click', async () => {
      sedangProses = true;
      render();
      try {
        const res = await panggilAI({
          sistem: 'Buat 5 adegan naskah video pendek dalam JSON { "scenes": [{"judul","durasi","narasi","deskripsiVisual","teksLayar","pose","ekspresi","latar","kamera"}] }',
          pengguna: `Topik: ${proyek.ide.topik}. Hook: ${proyek.ide.hookTerpilih}. Durasi: ${proyek.pengaturan.durasi}s.`,
          format: 'naskah',
          konteks: {
            topik: proyek.ide.topik,
            hook: proyek.ide.hookTerpilih,
            durasi: proyek.pengaturan.durasi
          }
        });
        const list = res.data?.scenes || [];
        if (list.length > 0) {
          proyek.scenes = list.map((s, i) => ({
            ...buatSceneBawaan(i + 1, s.narasi),
            judul: s.judul || `Adegan ${i + 1}`,
            durasi: Number(s.durasi || 6),
            narasi: s.narasi || '',
            deskripsiVisual: s.deskripsiVisual || '',
            teksLayar: s.teksLayar || '',
            efekKamera: s.kamera || 'diam',
            latar: { preset: s.latar || 'rumah', warnaUtama: proyek.gaya?.palet?.latar || '#FBF6EC', warnaAksen: proyek.gaya?.palet?.sorot || '#F6C85F', pola: 'halus' },
            audio: { sumber: 'tts', rekamanId: null, presetId: 'narator-hangat', durasiNarasi: estimasiDurasiNarasi(s.narasi) }
          }));
          tandaiUbah();
          tampilkanToast('Naskah & papan cerita disusun!', 'sukses');
        }
      } catch (err) {
        tampilkanToast(err.message, 'galat');
      } finally {
        sedangProses = false;
        render();
      }
    });
  };

  render();
}
