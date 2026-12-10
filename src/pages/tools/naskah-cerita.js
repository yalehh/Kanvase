// 6 Tool Aktif Tahap Naskah & Cerita: papan-cerita, penulis-naskah, pemoles-naskah, pembuat-dialog, pembuat-kuis-cepat, skor-retensi
import { daftarProyek, simpanProyek, buatProyek, buatSceneBawaan } from '../../lib/proyek.js';
import { panggilAI } from '../../lib/ai.js';
import { buatTeksNaskah, bersihkanNamaFile } from '../../lib/ekspor/mesin.js';
import { estimasiDurasiNarasi } from '../../lib/suara/pustaka.js';
import { ambilDataSinkron } from '../../lib/data-loader.js';
import { bersihkanTeksHtml } from '../../lib/storage.js';
import { tampilkanToast } from '../../components/toast.js';

function unduhTeks(teks, namaFile, tipe = 'text/plain;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([teks], { type: tipe }));
  const a = document.createElement('a');
  a.href = url;
  a.download = namaFile;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function renderToolNaskahCerita(kontainer, toolId) {
  let proyekList = await daftarProyek();
  let proyek = proyekList[0] || null;

  const pastikanProyek = async (judul = 'Naskah Video Pendek') => {
    if (proyek) return proyek;
    proyek = await buatProyek({ judul });
    proyekList.unshift(proyek);
    return proyek;
  };

  if (toolId === 'papan-cerita') {
    const p = await pastikanProyek('Papan Cerita Baru');
    const render = () => {
      const totalDur = (p.scenes || []).reduce((s, x) => s + Math.max(1, Number(x.durasi || 5)), 0);
      kontainer.innerHTML = `
        <div class="kartu" style="display:flex; flex-direction:column; gap:1rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
            <div>
              <h3>Papan Cerita Interaktif</h3>
              <p class="teks-sekunder" style="font-size:0.84rem;">Total durasi: <strong>${totalDur} detik</strong> (${p.scenes.length} adegan)</p>
            </div>
            <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
              <select id="pc-proyek" class="select" style="width:auto;">
                ${proyekList.map((x) => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${bersihkanTeksHtml(x.judul)}</option>`).join('')}
              </select>
              <button type="button" class="btn btn-kecil btn-sorot" id="pc-tambah">+ Tambah Kartu</button>
              <button type="button" class="btn btn-utama btn-kecil" id="pc-simpan">💾 Simpan ke Proyek</button>
            </div>
          </div>

          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(240px, 1fr)); gap:0.75rem;">
            ${p.scenes
              .map(
                (s, i) => `
              <div class="kartu" style="padding:0.8rem; display:flex; flex-direction:column; gap:0.45rem; background:var(--warna-permukaan-2);">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <strong>#${i + 1} · ${bersihkanTeksHtml(s.judul)}</strong>
                  <div style="display:flex; gap:0.2rem;">
                    <button type="button" class="btn btn-kecil" data-pc-geser="${i}:-1" ${i === 0 ? 'disabled' : ''}>◀</button>
                    <button type="button" class="btn btn-kecil" data-pc-geser="${i}:1" ${i === p.scenes.length - 1 ? 'disabled' : ''}>▶</button>
                  </div>
                </div>
                <label class="label-bidang">Narasi</label>
                <textarea class="textarea" rows="2" data-pc-field="${i}:narasi">${bersihkanTeksHtml(s.narasi)}</textarea>
                <label class="label-bidang">Catatan Visual & Kamera</label>
                <input class="input" data-pc-field="${i}:deskripsiVisual" value="${bersihkanTeksHtml(s.deskripsiVisual)}" />
                <div class="grid-2">
                  <div class="bidang">
                    <label class="label-bidang">Durasi (dtk)</label>
                    <input type="number" class="input" min="1" max="30" data-pc-field="${i}:durasi" value="${s.durasi}" />
                  </div>
                  <div class="bidang">
                    <label class="label-bidang">Kamera</label>
                    <select class="select" data-pc-field="${i}:efekKamera">
                      ${['diam', 'zoomMasuk', 'zoomKeluar', 'geserKiri', 'geserKanan', 'goyang'].map((k) => `<option value="${k}" ${s.efekKamera === k ? 'selected' : ''}>${k}</option>`).join('')}
                    </select>
                  </div>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `;

      kontainer.querySelector('#pc-proyek').addEventListener('change', async (e) => {
        proyek = proyekList.find((x) => x.id === e.target.value) || p;
        renderToolNaskahCerita(kontainer, 'papan-cerita');
      });
      kontainer.querySelectorAll('[data-pc-field]').forEach((el) => {
        el.addEventListener('change', () => {
          const [idx, key] = el.dataset.pcField.split(':');
          p.scenes[Number(idx)][key] = key === 'durasi' ? Math.max(1, Number(el.value || 4)) : el.value;
          if (key === 'durasi') render();
        });
      });
      kontainer.querySelectorAll('[data-pc-geser]').forEach((b) => {
        b.addEventListener('click', () => {
          const [iStr, dStr] = b.dataset.pcGeser.split(':');
          const i = Number(iStr);
          const j = i + Number(dStr);
          if (j < 0 || j >= p.scenes.length) return;
          const tmp = p.scenes[i];
          p.scenes[i] = p.scenes[j];
          p.scenes[j] = tmp;
          p.scenes.forEach((sc, idx) => (sc.urutan = idx + 1));
          render();
        });
      });
      kontainer.querySelector('#pc-tambah').addEventListener('click', () => {
        p.scenes.push(buatSceneBawaan(p.scenes.length + 1, 'Adegan tambahan baru.'));
        render();
      });
      kontainer.querySelector('#pc-simpan').addEventListener('click', async () => {
        await simpanProyek(p);
        tampilkanToast(`Papan cerita disimpan ke "${p.judul}"!`, 'sukses');
      });
    };
    render();
    return;
  }

  if (toolId === 'penulis-naskah') {
    const p = await pastikanProyek('Naskah Terstruktur');
    kontainer.innerHTML = `
      <div class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
          <h3>Penulis Naskah Terstruktur</h3>
          <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
            <select id="pn-durasi" class="select" style="width:auto;">
              <option value="15">Templat 15 detik</option>
              <option value="30" selected>Templat 30 detik</option>
              <option value="60">Templat 60 detik</option>
              <option value="90">Templat 90 detik</option>
            </select>
            <button type="button" class="btn btn-kecil btn-sorot" id="pn-buat">✨ Susun Draf AI/Demo</button>
          </div>
        </div>
        <div class="bidang">
          <label class="label-bidang" for="pn-topik">Topik & Pesan Utama</label>
          <input id="pn-topik" class="input" value="${bersihkanTeksHtml(p.ide?.topik || p.judul)}" />
        </div>
        <div id="pn-daftar" style="display:flex; flex-direction:column; gap:0.55rem;"></div>
        <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-utama btn-kecil" id="pn-simpan">💾 Simpan ke Scene Proyek</button>
          <button type="button" class="btn btn-kecil" id="pn-txt">⬇ .TXT</button>
          <button type="button" class="btn btn-kecil" id="pn-md">⬇ .MD</button>
          <button type="button" class="btn btn-kecil" id="pn-json">⬇ .JSON</button>
        </div>
      </div>
    `;
    const renderSceneList = () => {
      const w = kontainer.querySelector('#pn-daftar');
      w.innerHTML = p.scenes
        .map(
          (s, i) => `
        <div style="border:1.5px solid var(--warna-garis); border-radius:10px; padding:0.65rem;">
          <div style="display:flex; justify-content:space-between; margin-bottom:0.3rem;">
            <strong>${i + 1}. ${bersihkanTeksHtml(s.judul)}</strong>
            <span class="teks-sekunder" style="font-size:0.78rem;">Estimasi bicara: ~${estimasiDurasiNarasi(s.narasi).toFixed(1)} dtk</span>
          </div>
          <textarea class="textarea" rows="2" data-pn-nar="${i}">${bersihkanTeksHtml(s.narasi)}</textarea>
        </div>
      `
        )
        .join('');
      w.querySelectorAll('[data-pn-nar]').forEach((ta) => {
        ta.addEventListener('input', () => {
          p.scenes[Number(ta.dataset.pnNar)].narasi = ta.value;
        });
      });
    };
    kontainer.querySelector('#pn-buat').addEventListener('click', async () => {
      const dur = Number(kontainer.querySelector('#pn-durasi').value || 30);
      const topik = kontainer.querySelector('#pn-topik').value.trim() || 'tips produktif';
      const res = await panggilAI({
        sistem: 'Susun naskah video pendek terstruktur dalam JSON {"scenes":[{"judul","durasi","narasi","deskripsiVisual","teksLayar"}]}.',
        pengguna: `Topik: ${topik}, durasi ${dur} detik.`,
        format: 'naskah',
        konteks: { topik, durasi: dur }
      });
      if (res.data?.scenes?.length) {
        p.scenes = res.data.scenes.map((sc, i) => ({
          ...buatSceneBawaan(i + 1, sc.narasi),
          judul: sc.judul || `Adegan ${i + 1}`,
          durasi: sc.durasi || 5,
          deskripsiVisual: sc.deskripsiVisual || '',
          teksLayar: sc.teksLayar || ''
        }));
        renderSceneList();
        tampilkanToast('Draf naskah disusun!', 'sukses');
      }
    });
    kontainer.querySelector('#pn-simpan').addEventListener('click', async () => {
      await simpanProyek(p);
      tampilkanToast(`Naskah disimpan ke "${p.judul}"!`, 'sukses');
    });
    const nama = bersihkanNamaFile(p.judul);
    kontainer.querySelector('#pn-txt').addEventListener('click', () => unduhTeks(buatTeksNaskah(p, 'txt'), `${nama}.txt`));
    kontainer.querySelector('#pn-md').addEventListener('click', () => unduhTeks(buatTeksNaskah(p, 'md'), `${nama}.md`));
    kontainer.querySelector('#pn-json').addEventListener('click', () => unduhTeks(buatTeksNaskah(p, 'json'), `${nama}.json`, 'application/json'));
    renderSceneList();
    return;
  }

  if (toolId === 'pemoles-naskah') {
    const {
      DAFTAR_GAYA_BAHASA,
      PROFIL_BICARA_TOKOH,
      polesGayaBahasaLisan,
      ambilPreferensiGayaBahasa,
      simpanPreferensiGayaBahasa
    } = await import('../../lib/suara/gaya-bahasa.js');
    const pref = ambilPreferensiGayaBahasa();

    kontainer.innerHTML = `
      <div class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
          <h3>Pemoles Gaya Bahasa Lisan Indonesia</h3>
          <span class="teks-sekunder" style="font-size:0.82rem;">Ubah bahasa buku pelajaran yang kaku menjadi bahasa ngobrol alami</span>
        </div>
        <div class="grid-3" style="gap:0.65rem;">
          <div class="bidang">
            <label class="label-bidang" for="pmn-gaya">Gaya Bahasa (7 Pilihan)</label>
            <select id="pmn-gaya" class="select">
              ${DAFTAR_GAYA_BAHASA.map((g) => `<option value="${g.id}" ${pref.gaya === g.id ? 'selected' : ''}>${g.nama}</option>`).join('')}
            </select>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="pmn-profil">Profil Bicara Tokoh</label>
            <select id="pmn-profil" class="select">
              ${PROFIL_BICARA_TOKOH.map((pr) => `<option value="${pr.id}" ${pref.profilTokoh === pr.id ? 'selected' : ''}>${pr.nama}</option>`).join('')}
            </select>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="pmn-santai">Tingkat Santai: <span id="pmn-santai-val">${pref.tingkatSantai}%</span></label>
            <input id="pmn-santai" type="range" min="0" max="100" step="5" value="${pref.tingkatSantai}" />
          </div>
        </div>
        <div class="grid-2">
          <div class="bidang">
            <label class="label-bidang" for="pmn-asal">Naskah Asli (Formal / Kaku)</label>
            <textarea id="pmn-asal" class="textarea" rows="6">Pada kesempatan kali ini, kami akan menjelaskan mengenai cara mengatur waktu yang merupakan faktor penting dalam pekerjaan sehari-hari. Oleh karena itu, Anda tidak perlu merasa panik apabila belum selesai hari ini.</textarea>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="pmn-hasil">Naskah Lisan (Bisa Disunting Langsung)</label>
            <textarea id="pmn-hasil" class="textarea" rows="6" placeholder="Klik Poles ke Bahasa Lisan..."></textarea>
          </div>
        </div>
        <div id="pmn-catatan" class="teks-sekunder" style="font-size:0.82rem;"></div>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;">
          <button type="button" class="btn btn-utama btn-kecil" id="pmn-btn">✨ Poles ke Bahasa Lisan</button>
          <button type="button" class="btn btn-kecil" id="pmn-salin">📋 Salin Hasil</button>
        </div>
      </div>
    `;
    const santaiInput = kontainer.querySelector('#pmn-santai');
    santaiInput.addEventListener('input', () => {
      kontainer.querySelector('#pmn-santai-val').textContent = `${santaiInput.value}%`;
    });
    kontainer.querySelector('#pmn-btn').addEventListener('click', async () => {
      const teks = kontainer.querySelector('#pmn-asal').value.trim();
      const gaya = kontainer.querySelector('#pmn-gaya').value;
      const profilTokoh = kontainer.querySelector('#pmn-profil').value;
      const tingkatSantai = Number(santaiInput.value || 75);
      simpanPreferensiGayaBahasa({ gaya, profilTokoh, tingkatSantai });
      const res = await polesGayaBahasaLisan(teks, { gaya, profilTokoh, tingkatSantai });
      kontainer.querySelector('#pmn-hasil').value = res.lisan || teks;
      kontainer.querySelector('#pmn-catatan').textContent = `${res.catatan} (Sumber: ${res.sumber === 'ai' ? 'AI' : 'Pengolah Lisan Lokal'})`;
      tampilkanToast('Naskah dipoles ke bahasa lisan!', 'sukses');
    });
    kontainer.querySelector('#pmn-salin').addEventListener('click', () => {
      navigator.clipboard?.writeText(kontainer.querySelector('#pmn-hasil').value);
      tampilkanToast('Hasil disalin ke papan klip!');
    });
    return;
  }

  if (toolId === 'pembuat-dialog') {
    const tokohList = ambilDataSinkron('katalog-tokoh')?.slice(0, 12) || [];
    let barisDialog = [
      { tokoh: tokohList[0]?.nama || 'Budi', ekspresi: 'bingung', suaraId: '', teks: 'Kenapa video edukasiku sering dilewati penonton di detik ke-2?' },
      { tokoh: tokohList[1]?.nama || 'Sari', ekspresi: 'senang', suaraId: '', teks: 'Karena pembukanya terlalu lama salam! Mulai langsung dengan pertanyaan tajam.' }
    ];
    let ddSuara = { terpasang: [], belum: [] };
    import('../../lib/suara/pustaka-permanen.js')
      .then((m) => m.ambilDaftarDropdownSuara())
      .then((dd) => {
        ddSuara = dd;
        render();
      })
      .catch(() => {});

    kontainer.innerHTML = `
      <div class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
          <h3>Pembuat Dialog 2–3 Tokoh</h3>
          <div style="display:flex; gap:0.4rem;">
            <button type="button" class="btn btn-kecil btn-sorot" id="pdg-ai">✨ Buat Dialog AI/Demo</button>
            <button type="button" class="btn btn-kecil" id="pdg-tambah">+ Baris Dialog</button>
          </div>
        </div>
        <div id="pdg-daftar" style="display:flex; flex-direction:column; gap:0.5rem;"></div>
        <button type="button" class="btn btn-utama btn-kecil" id="pdg-proyek" style="align-self:flex-start;">✓ Petakan Dialog ke Scene Proyek</button>
      </div>
    `;
    const buatOpsiSuaraDialog = (selId) => {
      const t = (ddSuara.terpasang || [])
        .map((s) => `<option value="${bersihkanTeksHtml(s.id)}" ${s.id === selId ? 'selected' : ''}>[Terpasang] ${bersihkanTeksHtml(s.nama)}</option>`)
        .join('');
      const b = (ddSuara.belum || [])
        .map((s) => `<option value="${bersihkanTeksHtml(s.id)}" ${s.id === selId ? 'selected' : ''}>[${bersihkanTeksHtml(s.sumber)}] ${bersihkanTeksHtml(s.nama)}</option>`)
        .join('');
      return `<option value="">Suara Bawaan</option>${t}${b}`;
    };

    const render = () => {
      const w = kontainer.querySelector('#pdg-daftar');
      w.innerHTML = barisDialog
        .map(
          (d, i) => `
        <div style="display:flex; gap:0.5rem; align-items:center; flex-wrap:wrap; border:1.5px solid var(--warna-garis); border-radius:10px; padding:0.5rem;">
          <input class="input" style="width:120px;" data-dg-tokoh="${i}" value="${bersihkanTeksHtml(d.tokoh)}" />
          <select class="select" style="width:105px;" data-dg-eks="${i}">
            ${['senang', 'kaget', 'bingung', 'berpikir', 'bangga'].map((e) => `<option value="${e}" ${d.ekspresi === e ? 'selected' : ''}>${e}</option>`).join('')}
          </select>
          <select class="select" style="width:185px;" data-dg-suara="${i}">
            ${buatOpsiSuaraDialog(d.suaraId || '')}
          </select>
          <input class="input" style="flex:1; min-width:190px;" data-dg-teks="${i}" value="${bersihkanTeksHtml(d.teks)}" />
          <button type="button" class="btn btn-kecil" data-dg-dengar="${i}">▶</button>
        </div>
      `
        )
        .join('');
      w.querySelectorAll('[data-dg-tokoh]').forEach((el) => el.addEventListener('input', () => (barisDialog[Number(el.dataset.dgTokoh)].tokoh = el.value)));
      w.querySelectorAll('[data-dg-eks]').forEach((el) => el.addEventListener('change', () => (barisDialog[Number(el.dataset.dgEks)].ekspresi = el.value)));
      w.querySelectorAll('[data-dg-suara]').forEach((el) => el.addEventListener('change', () => (barisDialog[Number(el.dataset.dgSuara)].suaraId = el.value)));
      w.querySelectorAll('[data-dg-teks]').forEach((el) => el.addEventListener('input', () => (barisDialog[Number(el.dataset.dgTeks)].teks = el.value)));
      w.querySelectorAll('[data-dg-dengar]').forEach((btn) =>
        btn.addEventListener('click', async () => {
          const item = barisDialog[Number(btn.dataset.dgDengar)];
          const [{ ucapkanTeks }, { pastikanAudioContext }] = await Promise.all([
            import('../../lib/suara/tts.js'),
            import('../../lib/audio-mesin.js')
          ]);
          const res = await ucapkanTeks(item.teks, {
            suaraId: item.suaraId || undefined,
            ctx: pastikanAudioContext(),
            pakaiPustaka: true
          });
          if (res?.diganti && res?.alasan) tampilkanToast(res.alasan, 'info');
        })
      );
    };
    kontainer.querySelector('#pdg-tambah').addEventListener('click', () => {
      barisDialog.push({ tokoh: 'Budi', ekspresi: 'senang', suaraId: '', teks: 'Dialog lanjutan...' });
      render();
    });
    kontainer.querySelector('#pdg-ai').addEventListener('click', async () => {
      const res = await panggilAI({
        sistem: 'Buat 4 baris dialog dua tokoh dalam JSON {"dialog":[{"tokoh","ekspresi","teks"}]}.',
        pengguna: 'Tips produksi konten cepat',
        format: 'dialog',
        konteks: { topik: 'konten video pendek' }
      });
      if (res.data?.dialog?.length) {
        barisDialog = res.data.dialog;
        render();
        tampilkanToast('Dialog otomatis dibuat!', 'sukses');
      }
    });
    kontainer.querySelector('#pdg-proyek').addEventListener('click', async () => {
      const p = await pastikanProyek('Sketsa Dialog Tokoh');
      p.scenes = barisDialog.map((d, i) => ({
        ...buatSceneBawaan(i + 1, `${d.tokoh}: ${d.teks}`),
        judul: `Giliran ${d.tokoh}`,
        durasi: Math.max(3, Math.ceil(estimasiDurasiNarasi(d.teks))),
        teksLayar: `${d.tokoh}: "${d.teks.slice(0, 32)}"`,
        audio: { sumber: 'tts', presetId: 'mas-bayu-santai', suaraId: d.suaraId || undefined }
      }));
      await simpanProyek(p);
      tampilkanToast(`Dialog dipetakan ke proyek "${p.judul}"!`, 'sukses');
    });
    render();
    return;
  }

  if (toolId === 'pembuat-kuis-cepat') {
    kontainer.innerHTML = `
      <div class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
        <h3>Pembuat Kuis Interaktif 3–5 Detik</h3>
        <div class="grid-2">
          <div class="bidang">
            <label class="label-bidang" for="pkz-tanya">Pertanyaan Kuis</label>
            <input id="pkz-tanya" class="input" value="Apa nama rumah adat tradisional dari Sumatera Barat?" />
          </div>
          <div class="bidang">
            <label class="label-bidang" for="pkz-jeda">Jeda Berpikir (detik)</label>
            <input id="pkz-jeda" type="number" class="input" min="2" max="10" value="4" />
          </div>
        </div>
        <div class="grid-2">
          <div class="bidang">
            <label class="label-bidang" for="pkz-jawab">Jawaban Benar</label>
            <input id="pkz-jawab" class="input" value="Rumah Gadang!" />
          </div>
          <div class="bidang">
            <label class="label-bidang" for="pkz-penjelasan">Fakta Tambahan Singkat</label>
            <input id="pkz-penjelasan" class="input" value="Atapnya yang melengkung menyerupai tanduk kerbau disebut gonjong." />
          </div>
        </div>
        <button type="button" class="btn btn-utama btn-kecil" id="pkz-buat" style="align-self:flex-start;">✨ Buat 3 Adegan Kuis (+ SFX Jam & Ding)</button>
      </div>
    `;
    kontainer.querySelector('#pkz-buat').addEventListener('click', async () => {
      const tanya = kontainer.querySelector('#pkz-tanya').value.trim();
      const jawab = kontainer.querySelector('#pkz-jawab').value.trim();
      const ket = kontainer.querySelector('#pkz-penjelasan').value.trim();
      const jeda = Math.max(2, Number(kontainer.querySelector('#pkz-jeda').value || 4));
      const p = await pastikanProyek(`Kuis: ${tanya.slice(0, 28)}`);
      p.scenes = [
        { ...buatSceneBawaan(1, tanya), judul: 'Pertanyaan', durasi: 4, teksLayar: 'TEBAK CEPAT!' },
        { ...buatSceneBawaan(2, `Hitung mundur ${jeda} detik! Tulis tebakanmu sekarang.`), judul: 'Hitung Mundur', durasi: jeda, teksLayar: `⏱ ${jeda}.. 3.. 2.. 1..` },
        { ...buatSceneBawaan(3, `Jawabannya adalah ${jawab} ${ket}`), judul: 'Jawaban & Fakta', durasi: 5, teksLayar: jawab.toUpperCase() }
      ];
      p.audio = p.audio || {};
      p.audio.efek = [
        { id: 'sfx_kuis1', sfxId: 'ui-tick', waktu: 4.2, volume: 0.7 },
        { id: 'sfx_kuis2', sfxId: 'ui-ding', waktu: 4 + jeda, volume: 0.85 }
      ];
      await simpanProyek(p);
      tampilkanToast(`Proyek kuis siap diputar di "${p.judul}"!`, 'sukses');
    });
    return;
  }

  // skor-retensi
  const p = await pastikanProyek('Evaluasi Retensi Naskah');
  const hasilAudit = () => {
    const scenes = p.scenes || [];
    const temu = [];
    let skor = 100;
    const pembuka = (scenes[0]?.narasi || '').trim();
    if (/^(halo|hai|assalam|selamat pagi)/i.test(pembuka) || pembuka.split(/\s+/).length > 22) {
      skor -= 20;
      temu.push({ tingkat: 'Penting', saran: 'Detik 0–3 terlalu lama basa-basi. Mulai langsung dengan pertanyaan, konflik, atau angka mengejutkan.' });
    }
    const panjangAdegan = scenes.filter((s) => Number(s.durasi || 5) > 7);
    if (panjangAdegan.length) {
      skor -= 15;
      temu.push({ tingkat: 'Ritme', saran: `${panjangAdegan.length} adegan berdurasi >7 detik. Pecah menjadi potongan 3–5 detik agar visual tidak statis.` });
    }
    if (scenes.length >= 3 && !scenes.some((s, i) => i > 0 && /lihat|tapi|uniknya|rahasianya|padahal/i.test(s.narasi || ''))) {
      skor -= 12;
      temu.push({ tingkat: 'Mid-Hook', saran: 'Tambahkan kalimat pengait tengah (misalnya "Tapi tunggu, bagian terpentingnya...") di adegan tengah.' });
    }
    if (!/simpan|bagikan|komentar|tulis|coba|ikuti/i.test(scenes[scenes.length - 1]?.narasi || '')) {
      skor -= 10;
      temu.push({ tingkat: 'Penutup', saran: 'Akhiri video dengan ajakan bertindak yang spesifik.' });
    }
    return { skor: Math.max(40, skor), temu };
  };

  const { skor, temu } = hasilAudit();
  kontainer.innerHTML = `
    <div class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
        <div>
          <h3>Audit Skor Retensi Naskah</h3>
          <p class="teks-sekunder" style="font-size:0.84rem;">Proyek aktif: <strong>${bersihkanTeksHtml(p.judul)}</strong></p>
        </div>
        <div style="padding:0.5rem 1rem; border:2px solid var(--warna-garis); border-radius:12px; background:var(--warna-sorot); color:var(--warna-sorot-teks); font-weight:800; font-size:1.25rem;">
          Skor: ${skor}/100
        </div>
      </div>
      ${
        temu.length
          ? `<ul style="margin:0 0 0 1.2rem; display:flex; flex-direction:column; gap:0.5rem;">
              ${temu.map((t) => `<li><strong>[${t.tingkat}]</strong> ${bersihkanTeksHtml(t.saran)}</li>`).join('')}
            </ul>`
          : `<p style="font-weight:700; color:var(--warna-sekunder);">✅ Alur naskah sudah padat, pembuka cepat, dan punya penutup jelas!</p>`
      }
      <a href="#/proyek/${p.id}/langkah/2" class="btn btn-utama btn-kecil" style="align-self:flex-start;">Perbaiki Naskah di Wizard Langkah 2 →</a>
    </div>
  `;
}
