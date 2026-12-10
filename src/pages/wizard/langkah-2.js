// Langkah 2 Wizard: Naskah & Papan Cerita + Gaya Bahasa Lisan (Asli vs Lisan)
import { buatSceneBawaan } from '../../lib/proyek.js';
import { panggilAI, cekApakahModeDemo } from '../../lib/ai.js';
import { estimasiDurasiNarasi } from '../../lib/suara/pustaka.js';
import {
  DAFTAR_GAYA_BAHASA,
  PROFIL_BICARA_TOKOH,
  polesGayaBahasaLisan,
  simpanPreferensiGayaBahasa
} from '../../lib/suara/gaya-bahasa.js';
import { buatTeksNaskah, bersihkanNamaFile } from '../../lib/ekspor/mesin.js';
import { tampilkanToast } from '../../components/toast.js';

export function renderLangkah2(kontainer, proyek, { tandaiUbah, perbaruiFooter }) {
  let sedangProses = false;
  let pratinjauLisanList = null;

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
    const gayaAktif = proyek.pengaturan?.gayaBahasa || 'santai';
    const tingkatSantai = Number(proyek.pengaturan?.tingkatSantai ?? 75);
    const profilAktif = proyek.pengaturan?.profilBicara || 'narator';

    kontainer.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem; margin-bottom:1rem;">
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

      <section class="kartu" style="margin-bottom:1rem; display:flex; flex-direction:column; gap:0.75rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
          <strong>🗣️ Gaya Bahasa Indonesia Lisan (Seperti Orang Ngobrol)</strong>
          <button type="button" class="btn btn-sorot btn-kecil" id="btn-pratinjau-lisan">✨ Poles ke Gaya Lisan</button>
        </div>
        <div class="grid-3" style="gap:0.65rem;">
          <div class="bidang">
            <label class="label-bidang" for="l2-gaya-bahasa">Pilih Gaya Bahasa</label>
            <select id="l2-gaya-bahasa" class="select">
              ${DAFTAR_GAYA_BAHASA.map((g) => `<option value="${g.id}" ${gayaAktif === g.id ? 'selected' : ''}>${g.nama}</option>`).join('')}
            </select>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="l2-profil-bicara">Profil Bicara Tokoh</label>
            <select id="l2-profil-bicara" class="select">
              ${PROFIL_BICARA_TOKOH.map((p) => `<option value="${p.id}" ${profilAktif === p.id ? 'selected' : ''}>${p.nama}</option>`).join('')}
            </select>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="l2-tingkat-santai">Tingkat Santai: <span id="l2-santai-val">${tingkatSantai}%</span></label>
            <input id="l2-tingkat-santai" type="range" min="0" max="100" step="5" value="${tingkatSantai}" />
          </div>
        </div>
        ${
          pratinjauLisanList
            ? `<div style="border-top:1px solid var(--warna-garis-halus); padding-top:0.75rem; display:flex; flex-direction:column; gap:0.6rem;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
                  <strong style="font-size:0.88rem;">Perbandingan: Naskah Asli vs Naskah Lisan (Bisa Disunting)</strong>
                  <div style="display:flex; gap:0.4rem;">
                    <button type="button" class="btn btn-utama btn-kecil" id="btn-terapkan-lisan">✓ Terapkan Semua</button>
                    <button type="button" class="btn btn-kecil" id="btn-tutup-lisan">Tutup</button>
                  </div>
                </div>
                ${pratinjauLisanList
                  .map(
                    (item, i) => `
                  <div class="grid-2" style="gap:0.5rem; padding:0.5rem; border:1px solid var(--warna-garis); border-radius:8px; background:var(--warna-permukaan-2);">
                    <div>
                      <div class="teks-sekunder" style="font-size:0.74rem; font-weight:700;">Adegan ${i + 1} · Naskah Asli</div>
                      <p style="font-size:0.82rem; margin:0.2rem 0 0;">${item.asli}</p>
                    </div>
                    <div>
                      <div class="teks-sekunder" style="font-size:0.74rem; font-weight:700;">Naskah Lisan (Edit bila perlu)</div>
                      <textarea class="textarea" rows="2" data-edit-lisan="${i}" style="font-size:0.82rem;">${item.lisan}</textarea>
                    </div>
                  </div>`
                  )
                  .join('')}
              </div>`
            : ''
        }
      </section>

      <div id="daftar-kartu-scene" style="display:flex; flex-direction:column; gap:1rem;"></div>
    `;

    kontainer.querySelector('#l2-gaya-bahasa').addEventListener('change', (e) => {
      proyek.pengaturan.gayaBahasa = e.target.value;
      simpanPreferensiGayaBahasa({ gaya: e.target.value });
      tandaiUbah();
    });
    kontainer.querySelector('#l2-profil-bicara').addEventListener('change', (e) => {
      proyek.pengaturan.profilBicara = e.target.value;
      simpanPreferensiGayaBahasa({ profilTokoh: e.target.value });
      tandaiUbah();
    });
    kontainer.querySelector('#l2-tingkat-santai').addEventListener('input', (e) => {
      proyek.pengaturan.tingkatSantai = Number(e.target.value);
      kontainer.querySelector('#l2-santai-val').textContent = `${e.target.value}%`;
      simpanPreferensiGayaBahasa({ tingkatSantai: Number(e.target.value) });
      tandaiUbah();
    });

    kontainer.querySelector('#btn-pratinjau-lisan').addEventListener('click', async () => {
      const gaya = proyek.pengaturan.gayaBahasa || 'santai';
      const santai = Number(proyek.pengaturan.tingkatSantai ?? 75);
      const prof = proyek.pengaturan.profilBicara || 'narator';
      const hasil = [];
      for (const sc of proyek.scenes) {
        const res = await polesGayaBahasaLisan(sc.narasi || '', { gaya, tingkatSantai: santai, profilTokoh: prof });
        hasil.push({ asli: res.asli, lisan: res.lisan });
      }
      pratinjauLisanList = hasil;
      render();
    });

    if (pratinjauLisanList) {
      kontainer.querySelectorAll('[data-edit-lisan]').forEach((ta) => {
        ta.addEventListener('input', () => {
          pratinjauLisanList[Number(ta.dataset.editLisan)].lisan = ta.value;
        });
      });
      kontainer.querySelector('#btn-terapkan-lisan')?.addEventListener('click', () => {
        pratinjauLisanList.forEach((item, i) => {
          if (proyek.scenes[i] && item.lisan.trim()) {
            proyek.scenes[i].narasi = item.lisan.trim();
            proyek.scenes[i].audio = proyek.scenes[i].audio || {};
            proyek.scenes[i].audio.durasiNarasi = estimasiDurasiNarasi(item.lisan);
          }
        });
        pratinjauLisanList = null;
        tandaiUbah();
        perbaruiFooter();
        tampilkanToast('Naskah lisan diterapkan ke semua adegan!', 'sukses');
        render();
      });
      kontainer.querySelector('#btn-tutup-lisan')?.addEventListener('click', () => {
        pratinjauLisanList = null;
        render();
      });
    }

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
            audio: { sumber: 'tts', rekamanId: null, presetId: 'mas-bayu-santai', gayaBicara: 'biasa', kadarSisipan: 25, durasiNarasi: estimasiDurasiNarasi(s.narasi) }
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
