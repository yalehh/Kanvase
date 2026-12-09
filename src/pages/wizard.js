// Kerangka Wizard 5 Langkah (#/proyek/<id>/langkah/<1-5>)
import {
  ambilProyek,
  simpanProyek,
  duplikatProyek,
  hapusProyek,
  eksporProyekJson,
  buatAutosave
} from '../lib/proyek.js';
import { bersihkanNamaFile } from '../lib/ekspor/mesin.js';
import { renderLangkah1 } from './wizard/langkah-1.js';
import { renderLangkah2 } from './wizard/langkah-2.js';
import { renderLangkah3 } from './wizard/langkah-3.js';
import { renderLangkah4 } from './wizard/langkah-4.js';
import { renderLangkah5 } from './wizard/langkah-5.js';
import { bukaDialogKonfirmasi } from '../components/modal.js';
import { tampilkanToast } from '../components/toast.js';
import { navigasiKe } from '../router.js';

const DAFTAR_LANGKAH = [
  { no: 1, nama: '1. Ide' },
  { no: 2, nama: '2. Naskah & Papan Cerita' },
  { no: 3, nama: '3. Gaya & Tokoh' },
  { no: 4, nama: '4. Suara, Musik & Subtitle' },
  { no: 5, nama: '5. Pratinjau & Ekspor' }
];

export async function renderWizard(kontainer, { id, langkah = 1 }) {
  const proyek = await ambilProyek(id);
  if (!proyek) {
    kontainer.innerHTML = `
      <div class="keadaan-kosong">
        <h2>Proyek tidak ditemukan</h2>
        <p class="teks-sekunder">Proyek mungkin sudah dihapus atau tautan tidak sesuai.</p>
        <a href="#/proyek" class="btn btn-utama">Kembali ke Proyek Saya</a>
      </div>
    `;
    return;
  }

  const noLangkah = Math.min(5, Math.max(1, Number(langkah) || 1));
  if (noLangkah > proyek.langkahTerakhir) {
    proyek.langkahTerakhir = noLangkah;
    await simpanProyek(proyek);
  }

  let cleanupLangkah = null;
  const autosave = buatAutosave((p) => simpanProyek(p), 3000);

  const cekTerbuka = (target) => {
    if (target === 1) return true;
    const siap1 = Boolean((proyek.ide?.topik || '').trim() && (proyek.ide?.hookTerpilih || '').trim());
    if (target === 2) return siap1 || proyek.langkahTerakhir >= 2;
    const siap2 = (proyek.scenes || []).some((s) => (s.narasi || '').trim());
    if (target === 3) return (siap1 && siap2) || proyek.langkahTerakhir >= 3;
    const siap3 = Boolean(proyek.gaya) && (proyek.tokoh || []).length > 0;
    if (target === 4) return siap3 || proyek.langkahTerakhir >= 4;
    if (target === 5) return siap3 || proyek.langkahTerakhir >= 5;
    return true;
  };

  const statusLangkah = (no) => {
    if (no === noLangkah) return 'aktif';
    if (no < noLangkah) return 'selesai';
    return cekTerbuka(no) ? 'terbuka' : 'terkunci';
  };

  kontainer.innerHTML = `
    <div class="wizard-topbar">
      <div class="wizard-judul-baris">
        <div style="display:flex; align-items:center; gap:0.75rem; flex-wrap:wrap;">
          <input id="wizard-judul-edit" class="input" style="font-family:var(--font-judul); font-weight:800; font-size:1.2rem; width:auto; min-width:220px; padding:0.25rem 0.6rem;" value="${proyek.judul.replace(/"/g, '')}" aria-label="Edit judul proyek" />
          <span id="status-autosave" class="teks-sekunder" style="font-size:0.82rem;">Tersimpan • baru saja</span>
        </div>

        <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-kecil" id="wz-duplikat">Duplikat</button>
          <button type="button" class="btn btn-kecil" id="wz-ekspor-json">Ekspor JSON</button>
          <button type="button" class="btn btn-kecil btn-bahaya" id="wz-hapus">Hapus</button>
        </div>
      </div>

      <nav class="wizard-stepper" aria-label="Tahapan pembuatan video">
        ${DAFTAR_LANGKAH.map((l) => {
          const st = statusLangkah(l.no);
          return `
            <button type="button" class="langkah-item" data-step="${l.no}" data-status="${st}"
              ${l.no === noLangkah ? 'aria-current="step"' : ''}
              ${st === 'terkunci' ? 'disabled' : ''}>
              <span>${l.nama}</span>
            </button>
          `;
        }).join('')}
      </nav>
    </div>

    <div id="wadah-isi-langkah"></div>

    <div class="wizard-footer">
      <button type="button" class="btn" id="wz-kembali" ${noLangkah === 1 ? 'disabled' : ''}>← Kembali</button>
      <button type="button" class="btn btn-utama" id="wz-lanjut" ${noLangkah === 5 ? 'hidden' : ''}>Lanjut →</button>
    </div>
  `;

  const statusEl = kontainer.querySelector('#status-autosave');
  const tandaiUbah = () => {
    autosave.jadwalkan(proyek, (teks) => {
      if (statusEl) statusEl.textContent = teks;
    });
  };

  const btnLanjut = kontainer.querySelector('#wz-lanjut');
  const perbaruiFooter = () => {
    const labelMap = {
      1: 'Lanjut ke Naskah →',
      2: 'Lanjut ke Gaya & Tokoh →',
      3: 'Lanjut ke Suara →',
      4: 'Lanjut ke Pratinjau & Ekspor →'
    };
    btnLanjut.textContent = labelMap[noLangkah] || 'Lanjut →';
    if (noLangkah === 1) {
      btnLanjut.disabled = !((proyek.ide?.topik || '').trim() && (proyek.ide?.hookTerpilih || '').trim());
    } else if (noLangkah === 3) {
      btnLanjut.disabled = !(proyek.gaya && proyek.tokoh.length > 0 && proyek.scenes.every((s) => s.latar));
    } else {
      btnLanjut.disabled = false;
    }
  };

  // Judul inline edit
  kontainer.querySelector('#wizard-judul-edit').addEventListener('input', (e) => {
    proyek.judul = e.target.value.trim() || 'Proyek Tanpa Judul';
    tandaiUbah();
  });

  // Stepper navigasi
  kontainer.querySelectorAll('[data-step]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      autosave.batal();
      await simpanProyek(proyek);
      navigasiKe(`#/proyek/${proyek.id}/langkah/${btn.dataset.step}`);
    });
  });

  kontainer.querySelector('#wz-kembali').addEventListener('click', async () => {
    if (noLangkah > 1) {
      autosave.batal();
      await simpanProyek(proyek);
      navigasiKe(`#/proyek/${proyek.id}/langkah/${noLangkah - 1}`);
    }
  });

  btnLanjut.addEventListener('click', async () => {
    if (noLangkah < 5) {
      proyek.langkahTerakhir = Math.max(proyek.langkahTerakhir, noLangkah + 1);
      autosave.batal();
      await simpanProyek(proyek);
      navigasiKe(`#/proyek/${proyek.id}/langkah/${noLangkah + 1}`);
    }
  });

  // Menu proyek
  kontainer.querySelector('#wz-duplikat').addEventListener('click', async () => {
    const sal = await duplikatProyek(proyek.id);
    if (sal) {
      tampilkanToast(`Proyek diduplikat: "${sal.judul}"`, 'sukses');
      navigasiKe(`#/proyek/${sal.id}/langkah/${sal.langkahTerakhir}`);
    }
  });

  kontainer.querySelector('#wz-ekspor-json').addEventListener('click', () => {
    const json = eksporProyekJson(proyek);
    const blob = new Blob([json], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${bersihkanNamaFile(proyek.judul)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });

  kontainer.querySelector('#wz-hapus').addEventListener('click', async () => {
    const ya = await bukaDialogKonfirmasi({
      judul: 'Hapus Proyek',
      pesan: `Yakin ingin menghapus "${proyek.judul}"?`,
      labelYa: 'Hapus',
      bahaya: true
    });
    if (ya) {
      autosave.batal();
      await hapusProyek(proyek.id);
      tampilkanToast('Proyek dihapus.');
      navigasiKe('#/proyek');
    }
  });

  const wadahIsi = kontainer.querySelector('#wadah-isi-langkah');
  const opsi = { tandaiUbah, perbaruiFooter };

  if (noLangkah === 1) renderLangkah1(wadahIsi, proyek, opsi);
  else if (noLangkah === 2) renderLangkah2(wadahIsi, proyek, opsi);
  else if (noLangkah === 3) renderLangkah3(wadahIsi, proyek, opsi);
  else if (noLangkah === 4) cleanupLangkah = renderLangkah4(wadahIsi, proyek, opsi);
  else if (noLangkah === 5) cleanupLangkah = await renderLangkah5(wadahIsi, proyek, opsi);

  perbaruiFooter();

  return () => {
    autosave.batal();
    if (typeof cleanupLangkah === 'function') cleanupLangkah();
  };
}
