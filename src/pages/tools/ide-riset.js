// Lima Tool Aktif Ide & Riset: Ruang Ide, Pemburu Tren, Penguji Hook, Peringkas Artikel, Bank Kutipan
import { ambilDataSinkron } from '../../lib/data-loader.js';
import { panggilAI, cekApakahModeDemo } from '../../lib/ai.js';
import { daftarProyek, simpanProyek, buatProyek } from '../../lib/proyek.js';
import { ambilSemua, simpanSatu, hapusSatu, bacaPengaturan, tulisPengaturan } from '../../lib/storage.js';
import { navigasiKe } from '../../router.js';
import { bukaModal } from '../../components/modal.js';
import { tampilkanToast } from '../../components/toast.js';

async function sisipkanKeProyek({ topik, hook, catatan }) {
  const proyekList = await daftarProyek();
  const box = document.createElement('div');
  box.style.display = 'flex';
  box.style.flexDirection = 'column';
  box.style.gap = '0.6rem';
  box.innerHTML = `
    <button type="button" class="btn btn-utama" id="btn-buat-proyek-dari-tool">+ Buat Proyek Baru dari Hasil Ini</button>
    ${
      proyekList.length
        ? `<strong style="margin-top:0.5rem; font-size:0.9rem;">Atau perbarui proyek yang ada:</strong>
           ${proyekList
             .slice(0, 6)
             .map((p) => `<button type="button" class="btn" data-pid="${p.id}" style="justify-content:space-between;"><span>${p.judul}</span><span>Pakai →</span></button>`)
             .join('')}`
        : ''
    }
  `;

  const tutup = bukaModal({ judul: 'Pakai di Proyek', isiNode: box, lebarMaks: 480 });
  box.querySelector('#btn-buat-proyek-dari-tool').addEventListener('click', async () => {
    const p = await buatProyek({
      judul: (topik || hook || 'Proyek Ide Baru').slice(0, 48),
      ide: { topik: topik || '', hookTerpilih: hook || '', catatan: catatan || '' }
    });
    tutup();
    tampilkanToast('Proyek baru dibuat!', 'sukses');
    navigasiKe(`#/proyek/${p.id}/langkah/1`);
  });

  box.querySelectorAll('[data-pid]').forEach((b) => {
    b.addEventListener('click', async () => {
      const p = proyekList.find((x) => x.id === b.dataset.pid);
      if (p) {
        if (topik) p.ide.topik = topik;
        if (hook) p.ide.hookTerpilih = hook;
        if (catatan) p.ide.catatan = [p.ide.catatan, catatan].filter(Boolean).join('\n');
        await simpanProyek(p);
        tutup();
        tampilkanToast(`Disisipkan ke "${p.judul}"!`, 'sukses');
        navigasiKe(`#/proyek/${p.id}/langkah/1`);
      }
    });
  });
}

export function renderToolIdeRiset(kontainer, toolId) {
  if (toolId === 'ruang-ide') {
    const bankIde = ambilDataSinkron('bank-ide') || {};
    const niches = Object.keys(bankIde);
    let hasilIde = [];

    kontainer.innerHTML = `
      <div class="grid-2" style="align-items:start;">
        <section class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <h3>Buat 10 Ide Baru</h3>
            ${cekApakahModeDemo() ? '<span class="penanda-demo">Mode Demo</span>' : ''}
          </div>
          <div class="bidang">
            <label class="label-bidang" for="ri-kata">Kata Kunci</label>
            <input id="ri-kata" class="input" placeholder="Misal: kopi susu, anak kos, batik..." />
          </div>
          <div class="bidang">
            <label class="label-bidang" for="ri-niche">Niche</label>
            <select id="ri-niche" class="select">
              ${niches.map((n) => `<option value="${n}">${n}</option>`).join('')}
            </select>
          </div>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-utama" id="ri-buat">💡 Hasilkan 10 Ide</button>
            <button type="button" class="btn" id="ri-kocok">🎲 Kocok Acak dari Bank</button>
          </div>
        </section>

        <section class="kartu">
          <h3>Hasil & Ide Favorit</h3>
          <div id="ri-hasil" style="margin-top:0.75rem; display:flex; flex-direction:column; gap:0.5rem;" aria-live="polite">
            <p class="teks-sekunder">Klik "Hasilkan 10 Ide" atau "Kocok Acak" untuk mulai.</p>
          </div>
        </section>
      </div>
    `;

    const tampilkanList = (items) => {
      const box = kontainer.querySelector('#ri-hasil');
      const favSet = new Set(bacaPengaturan('ide-favorit', []));
      box.innerHTML = '';
      items.forEach((it) => {
        const div = document.createElement('div');
        div.style.padding = '0.6rem';
        div.style.border = '2px solid var(--warna-garis)';
        div.style.borderRadius = '10px';
        div.style.background = 'var(--warna-permukaan-2)';
        const isFav = favSet.has(it.judul);
        div.innerHTML = `
          <strong>${it.judul}</strong>
          <p class="teks-sekunder" style="font-size:0.82rem; margin:0.2rem 0 0.45rem;">${it.sudutPandang}</p>
          <div style="display:flex; gap:0.4rem;">
            <button type="button" class="btn btn-kecil btn-utama" data-pakai>Pakai di proyek</button>
            <button type="button" class="btn btn-kecil" data-fav>${isFav ? '★ Tersimpan' : '☆ Favorit'}</button>
          </div>
        `;
        div.querySelector('[data-pakai]').addEventListener('click', () => sisipkanKeProyek({ topik: it.judul, catatan: it.sudutPandang }));
        div.querySelector('[data-fav]').addEventListener('click', () => {
          const s = new Set(bacaPengaturan('ide-favorit', []));
          if (s.has(it.judul)) s.delete(it.judul);
          else s.add(it.judul);
          tulisPengaturan('ide-favorit', Array.from(s));
          tampilkanList(items);
        });
        box.appendChild(div);
      });
    };

    kontainer.querySelector('#ri-buat').addEventListener('click', async () => {
      const kata = kontainer.querySelector('#ri-kata').value.trim() || kontainer.querySelector('#ri-niche').value;
      const res = await panggilAI({
        sistem: 'Buat 10 ide video pendek dalam JSON { "ide": [{"judul","sudutPandang"}] }',
        pengguna: `Kata kunci: ${kata}`,
        format: 'ide',
        konteks: { kataKunci: kata }
      });
      hasilIde = res.data?.ide || [];
      tampilkanList(hasilIde);
    });

    kontainer.querySelector('#ri-kocok').addEventListener('click', () => {
      const niche = kontainer.querySelector('#ri-niche').value;
      const list = [...(bankIde[niche] || [])].sort(() => Math.random() - 0.5).slice(0, 5);
      hasilIde = list.map((j) => ({ judul: j, sudutPandang: `Cocok untuk niche ${niche}.` }));
      tampilkanList(hasilIde);
    });
    return;
  }

  if (toolId === 'pemburu-tren') {
    kontainer.innerHTML = `
      <div class="kartu" style="display:flex; flex-direction:column; gap:1rem;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <h3>Tempel Daftar Topik atau Berita</h3>
          ${cekApakahModeDemo() ? '<span class="penanda-demo">Mode Demo</span>' : ''}
        </div>
        <textarea id="pt-input" class="textarea" placeholder="Satu topik per baris, misal:&#10;Harga beras naik jelang lebaran&#10;Tren minum kopi tanpa gula&#10;Tips hemat listrik saat cuaca panas"></textarea>
        <button type="button" class="btn btn-utama" id="pt-analisis" style="align-self:flex-start;">🔥 Kelompokkan & Cari Sudut Pandang</button>
        <div id="pt-hasil" class="grid-3" aria-live="polite"></div>
      </div>
    `;
    kontainer.querySelector('#pt-analisis').addEventListener('click', async () => {
      const teks = kontainer.querySelector('#pt-input').value.trim();
      if (!teks) {
        tampilkanToast('Tempel minimal satu topik terlebih dahulu.', 'galat');
        return;
      }
      const res = await panggilAI({
        sistem: 'Kelompokkan topik menjadi tema dan 3 sudut pandang dalam JSON { "klaster": [{"tema","viral":boolean,"alasan","sudutPandang":[]}] }',
        pengguna: teks,
        format: 'tren',
        konteks: { daftarTopik: teks }
      });
      const wadah = kontainer.querySelector('#pt-hasil');
      wadah.innerHTML = '';
      for (const k of res.data?.klaster || []) {
        const c = document.createElement('div');
        c.className = 'kartu';
        c.style.background = 'var(--warna-permukaan-2)';
        c.innerHTML = `
          <div class="meta-teks"><span>${k.viral ? '🔥 Berpotensi Viral' : 'Topik Stabil'}</span></div>
          <h4 style="margin-top:0.25rem;">${k.tema}</h4>
          <p class="teks-sekunder" style="font-size:0.82rem; margin:0.35rem 0;">${k.alasan}</p>
          <ul style="margin:0 0 0.75rem 1.1rem; font-size:0.82rem;">
            ${(k.sudutPandang || []).map((sp) => `<li>${sp}</li>`).join('')}
          </ul>
          <button type="button" class="btn btn-kecil btn-utama">Pakai di proyek</button>
        `;
        c.querySelector('button').addEventListener('click', () => sisipkanKeProyek({ topik: k.tema, catatan: (k.sudutPandang || []).join('\n') }));
        wadah.appendChild(c);
      }
    });
    return;
  }

  if (toolId === 'penguji-hook') {
    kontainer.innerHTML = `
      <div class="grid-2" style="align-items:start;">
        <section class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
          <h3>Buat & Skor 10 Hook</h3>
          <input id="ph-topik" class="input" placeholder="Topik video (misal: menabung gaji UMR)" />
          <button type="button" class="btn btn-utama" id="ph-buat">🎣 Buat 10 Hook + Skor</button>
          <div id="ph-daftar" style="display:flex; flex-direction:column; gap:0.5rem;"></div>
        </section>

        <section class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
          <h3>Mode A/B: Bandingkan 2 Hook Sendiri</h3>
          <input id="ph-a" class="input" placeholder="Hook A..." />
          <input id="ph-b" class="input" placeholder="Hook B..." />
          <button type="button" class="btn btn-sekunder" id="ph-banding">⚖️ Bandingkan A vs B</button>
          <div id="ph-ab-hasil" aria-live="polite"></div>
        </section>
      </div>
    `;

    kontainer.querySelector('#ph-buat').addEventListener('click', async () => {
      const topik = kontainer.querySelector('#ph-topik').value.trim() || 'tips harian';
      const res = await panggilAI({
        sistem: 'Buat 10 hook dengan skor 0-100 dalam JSON { "hooks": [{"teks","skor":{"penasaran","kejelasan","emosi","kesingkatan"},"alasan"}] }',
        pengguna: `Topik: ${topik}`,
        format: 'uji-hook',
        konteks: { topik }
      });
      const el = kontainer.querySelector('#ph-daftar');
      el.innerHTML = '';
      for (const h of res.data?.hooks || []) {
        const avg = Math.round((h.skor.penasaran + h.skor.kejelasan + h.skor.emosi + h.skor.kesingkatan) / 4);
        const div = document.createElement('div');
        div.style.padding = '0.6rem';
        div.style.border = '2px solid var(--warna-garis)';
        div.style.borderRadius = '8px';
        div.innerHTML = `
          <div style="display:flex; justify-content:space-between; gap:0.5rem;">
            <strong>"${h.teks}"</strong>
            <span class="mono" style="font-weight:800;">${avg}/100</span>
          </div>
          <div class="meta-teks" style="margin:0.3rem 0;">
            <span>Penasaran ${h.skor.penasaran}</span> · <span>Jelas ${h.skor.kejelasan}</span> · <span>Emosi ${h.skor.emosi}</span> · <span>Singkat ${h.skor.kesingkatan}</span>
          </div>
          <button type="button" class="btn btn-kecil btn-utama">Pakai Hook Ini</button>
        `;
        div.querySelector('button').addEventListener('click', () => sisipkanKeProyek({ topik, hook: h.teks }));
        el.appendChild(div);
      }
    });

    kontainer.querySelector('#ph-banding').addEventListener('click', () => {
      const a = kontainer.querySelector('#ph-a').value.trim();
      const b = kontainer.querySelector('#ph-b').value.trim();
      if (!a || !b) {
        tampilkanToast('Isi Hook A dan Hook B terlebih dahulu.', 'galat');
        return;
      }
      const nilai = (s) => {
        let skor = 65;
        if (s.includes('?') || s.includes('!')) skor += 10;
        if (/\d/.test(s)) skor += 8;
        if (s.split(/\s+/).length <= 12) skor += 10;
        if (/rahasia|jangan|ternyata|kenapa|fakta/i.test(s)) skor += 7;
        return Math.min(99, skor);
      };
      const sA = nilai(a);
      const sB = nilai(b);
      const pemenang = sA >= sB ? 'Hook A' : 'Hook B';
      kontainer.querySelector('#ph-ab-hasil').innerHTML = `
        <div class="kartu" style="background:var(--warna-sorot); color:var(--warna-sorot-teks);">
          <strong>Pemenang: ${pemenang}</strong>
          <p class="tabular" style="margin-top:0.35rem;">Skor Hook A: ${sA}/100 · Skor Hook B: ${sB}/100</p>
        </div>
      `;
    });
    return;
  }

  if (toolId === 'peringkas-artikel') {
    kontainer.innerHTML = `
      <div class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <h3>Tempel Artikel Panjang (Maks 8.000 karakter)</h3>
          <span id="pa-hitung" class="mono">0 / 8000</span>
        </div>
        <textarea id="pa-teks" class="textarea" maxlength="8000" style="min-height:150px;" placeholder="Tempel isi artikel, esai, atau catatan riset di sini..."></textarea>
        <button type="button" class="btn btn-utama" id="pa-proses" style="align-self:flex-start;">📰 Ringkas Jadi Bahan Video</button>
        <div id="pa-hasil" aria-live="polite"></div>
      </div>
    `;
    const ta = kontainer.querySelector('#pa-teks');
    const hit = kontainer.querySelector('#pa-hitung');
    ta.addEventListener('input', () => {
      hit.textContent = `${ta.value.length} / 8000`;
    });

    kontainer.querySelector('#pa-proses').addEventListener('click', async () => {
      if (!ta.value.trim()) {
        tampilkanToast('Tempel artikel terlebih dahulu.', 'galat');
        return;
      }
      const res = await panggilAI({
        sistem: 'Ringkas artikel menjadi JSON { "poinKunci":[], "versi30Detik":"", "faktaMengejutkan":[] }',
        pengguna: ta.value.slice(0, 8000),
        format: 'ringkasan'
      });
      const d = res.data;
      const out = kontainer.querySelector('#pa-hasil');
      out.innerHTML = `
        <div class="grid-2" style="gap:1rem;">
          <div class="kartu" style="background:var(--warna-permukaan-2);">
            <h4>5 Poin Kunci</h4>
            <ul style="margin:0.4rem 0 0 1.1rem; font-size:0.86rem;">
              ${(d.poinKunci || []).map((p) => `<li>${p}</li>`).join('')}
            </ul>
          </div>
          <div class="kartu" style="background:var(--warna-permukaan-2);">
            <h4>Versi 30 Detik</h4>
            <p style="font-size:0.88rem; margin-top:0.4rem;">${d.versi30Detik}</p>
            <h4 style="margin-top:0.8rem;">3 Fakta Mengejutkan</h4>
            <ul style="margin:0.4rem 0 0 1.1rem; font-size:0.84rem;">
              ${(d.faktaMengejutkan || []).map((f) => `<li>${f}</li>`).join('')}
            </ul>
          </div>
        </div>
        <button type="button" class="btn btn-utama" id="pa-pakai" style="margin-top:1rem;">Pakai Ringkasan Ini di Proyek</button>
      `;
      out.querySelector('#pa-pakai').addEventListener('click', () =>
        sisipkanKeProyek({
          topik: (d.poinKunci?.[0] || 'Ringkasan Artikel').slice(0, 75),
          hook: d.faktaMengejutkan?.[0] || '',
          catatan: d.versi30Detik
        })
      );
    });
    return;
  }

  // Bank Kutipan & Fakta
  kontainer.innerHTML = `
    <div class="grid-2" style="align-items:start;">
      <form id="bk-form" class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
        <h3>Simpan Kutipan atau Fakta Baru</h3>
        <textarea id="bk-teks" class="textarea" placeholder="Tulis kutipan, statistik, atau fakta menarik..." required></textarea>
        <input id="bk-sumber" class="input" placeholder="Sumber (misal: BPS 2025 / Pepatah Jawa)" />
        <input id="bk-tag" class="input" placeholder="Tag pisah koma (misal: hemat, anak kos, sejarah)" />
        <button type="submit" class="btn btn-utama">💾 Simpan ke Bank Lokal</button>
      </form>

      <section class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
        <input id="bk-cari" class="input" type="search" placeholder="Cari kutipan atau tag..." />
        <div id="bk-daftar" style="display:flex; flex-direction:column; gap:0.5rem;"></div>
      </section>
    </div>
  `;

  const muatKutipan = async () => {
    const q = kontainer.querySelector('#bk-cari').value.trim().toLowerCase();
    const semua = await ambilSemua('kutipan');
    const cocok = semua.filter(
      (k) => !q || k.teks.toLowerCase().includes(q) || (k.tag || []).join(' ').toLowerCase().includes(q)
    );
    const listEl = kontainer.querySelector('#bk-daftar');
    listEl.innerHTML = '';
    if (cocok.length === 0) {
      listEl.innerHTML = `<p class="teks-sekunder">Belum ada kutipan tersimpan.</p>`;
      return;
    }
    for (const k of cocok) {
      const item = document.createElement('div');
      item.style.padding = '0.65rem';
      item.style.border = '2px solid var(--warna-garis)';
      item.style.borderRadius = '8px';
      item.style.background = 'var(--warna-permukaan-2)';
      item.innerHTML = `
        <p style="font-weight:600;">"${k.teks}"</p>
        <div class="meta-teks" style="margin:0.25rem 0 0.5rem;"><span>${k.sumber || '-'}</span> · <span>${(k.tag || []).join(', ')}</span></div>
        <div style="display:flex; gap:0.4rem;">
          <button type="button" class="btn btn-kecil btn-utama" data-sisip>Sisipkan ke ide proyek</button>
          <button type="button" class="btn btn-kecil btn-bahaya" data-hapus>Hapus</button>
        </div>
      `;
      item.querySelector('[data-sisip]').addEventListener('click', () => sisipkanKeProyek({ catatan: `"${k.teks}" (${k.sumber || '-'})` }));
      item.querySelector('[data-hapus]').addEventListener('click', async () => {
        await hapusSatu('kutipan', k.id);
        muatKutipan();
      });
      listEl.appendChild(item);
    }
  };

  kontainer.querySelector('#bk-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const teks = kontainer.querySelector('#bk-teks').value.trim();
    const sumber = kontainer.querySelector('#bk-sumber').value.trim();
    const tag = kontainer
      .querySelector('#bk-tag')
      .value.split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    await simpanSatu('kutipan', { id: `kut_${Date.now().toString(36)}`, teks, sumber, tag, dibuat: Date.now() });
    e.target.reset();
    tampilkanToast('Kutipan tersimpan di IndexedDB!', 'sukses');
    muatKutipan();
  });
  kontainer.querySelector('#bk-cari').addEventListener('input', muatKutipan);
  muatKutipan();
}
