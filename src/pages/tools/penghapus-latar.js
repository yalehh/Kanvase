// Tool 21: Penghapus Latar Gambar (#/tool/penghapus-latar-gambar & #/tool/penghapus-latar)
// 100% Lokal di Browser: Pilih Warna (Eyedropper), Goresan Objek/Latar, Laso Poligon, Kuas Sempurna/Hapus, Feather/Kontrak/Ekspansi, Bayangan/Garis Tepi Stiker, ML Opsional Berpersetujuan
import { pasangPemilihGambar, simpanGambarKeGudangAset } from '../../lib/media/gambar.js';
import { daftarProyek } from '../../lib/proyek.js';
import { bersihkanTeksHtml } from '../../lib/storage.js';
import {
  unduhBlobTool,
  sisipkanMediaKeProyek,
  buatInfoPrivasiLokalHtml
} from '../../lib/media/ekspor-tool.js';
import { bukaDialogKonfirmasi } from '../../components/modal.js';
import { tampilkanToast } from '../../components/toast.js';

export async function renderPenghapusLatar(kontainer) {
  const proyekList = await daftarProyek();

  const state = {
    sumberUrl: '',
    nama: 'potongan-objek',
    w: 480,
    h: 480,
    mode: 'warna', // 'warna' | 'gores-latar' | 'gores-objek' | 'laso' | 'kuas-hapus' | 'kuas-pulih'
    toleransi: 42,
    haluskan: 1,
    garisStiker: 0,
    bayangan: false,
    latarPratinjau: 'catur', // 'catur' | 'gelap' | 'terang' | 'warna'
    warnaLatar: '#1F7A8C',
    targetRgb: null,
    poligon: [],
    riwayatMask: [],
    indeksMask: -1,
    ukuranKuas: 14,
    proyekId: proyekList[0]?.id || '',
    mlDiizinkan: false,
    batalProses: false
  };

  let origData = null; // ImageData asli
  let alphaMask = null; // Uint8Array (w * h)
  let sedangTarik = false;

  kontainer.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:1rem;">
      ${buatInfoPrivasiLokalHtml()}
      <div style="padding:0.55rem 0.75rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-sorot); color:var(--warna-sorot-teks); font-size:0.8rem;">
        ℹ️ <strong>Kejujuran Alat Lokal:</strong> Pemotongan tanpa server ini bekerja paling rapi pada latar polos atau kontras jelas. Untuk foto ramai, gunakan kombinasi <strong>Goresan Latar/Objek</strong>, <strong>Laso Poligon</strong>, dan <strong>Kuas Sempurnakan</strong>.
      </div>

      <div id="plg-pemilih"></div>

      <div class="grid-2" style="align-items:start;">
        <div class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
            <h3>Kanvas Potongan</h3>
            <div style="display:flex; gap:0.35rem;">
              <button type="button" class="btn btn-kecil" id="plg-undo" disabled>↶ Undo</button>
              <button type="button" class="btn btn-kecil" id="plg-redo" disabled>↷ Redo</button>
              <button type="button" class="btn btn-kecil" id="plg-reset" disabled>⟲ Reset</button>
            </div>
          </div>

          <div id="plg-bungkus-kanvas" style="position:relative; width:100%; max-width:360px; margin:0 auto; aspect-ratio:1/1; border:2px solid var(--warna-garis); border-radius:12px; overflow:hidden; display:flex; align-items:center; justify-content:center; background-image:conic-gradient(#ece8e1 90deg,#d8d1c5 90deg 180deg,#ece8e1 180deg 270deg,#d8d1c5 270deg); background-size:20px 20px;">
            <canvas id="plg-kanvas" width="480" height="480" style="max-width:100%; max-height:100%; cursor:crosshair; touch-action:none;"></canvas>
          </div>
          <p id="plg-petunjuk" class="teks-sekunder" style="font-size:0.76rem; text-align:center;">Unggah foto atau klik "Pakai Foto Contoh" untuk mulai memotong latar.</p>

          <div style="display:flex; gap:0.4rem; flex-wrap:wrap; justify-content:center;">
            <button type="button" class="btn btn-utama btn-kecil" id="plg-dl-png">⬇ Unduh PNG Transparan</button>
            <button type="button" class="btn btn-sekunder btn-kecil" id="plg-simpan-aset">💾 Simpan Potongan ke Aset</button>
          </div>
        </div>

        <div class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
          <h3>Alat Seleksi & Penyempurnaan</h3>

          <div style="display:flex; gap:0.35rem; flex-wrap:wrap;" role="group" aria-label="Pilih mode alat">
            <button type="button" class="chip aktif" data-plg-mode="warna">🎯 Pilih Warna Latar</button>
            <button type="button" class="chip" data-plg-mode="gores-latar">🖌️ Tandai Latar</button>
            <button type="button" class="chip" data-plg-mode="gores-objek">🟢 Pulihkan Objek</button>
            <button type="button" class="chip" data-plg-mode="laso">📐 Laso Poligon</button>
            <button type="button" class="chip" data-plg-mode="kuas-hapus">🧽 Kuas Hapus</button>
            <button type="button" class="chip" data-plg-mode="kuas-pulih">✨ Kuas Pulih</button>
          </div>

          <div id="plg-laso-kontrol" style="display:none; gap:0.4rem; align-items:center; padding:0.45rem; border:1.5px solid var(--warna-garis); border-radius:8px; background:var(--warna-permukaan-2);">
            <span style="font-size:0.78rem;">Klik beberapa titik mengelilingi objek (<strong id="plg-laso-jml">0</strong> titik)</span>
            <button type="button" class="btn btn-kecil btn-utama" id="plg-laso-terapkan">Potong Sesuai Poligon</button>
            <button type="button" class="btn btn-kecil" id="plg-laso-batal">Bersihkan Titik</button>
          </div>

          <div class="grid-2">
            <div class="bidang">
              <label class="label-bidang" for="plg-tol">Toleransi Warna: <span id="plg-tol-val">42</span></label>
              <input id="plg-tol" type="range" min="8" max="130" value="42" />
            </div>
            <div class="bidang">
              <label class="label-bidang" for="plg-kuas">Ukuran Kuas: <span id="plg-kuas-val">14</span>px</label>
              <input id="plg-kuas" type="range" min="4" max="42" value="14" />
            </div>
          </div>

          <div class="grid-2">
            <div class="bidang">
              <label class="label-bidang" for="plg-feather">Haluskan Tepi (Feather): <span id="plg-feather-val">1</span>px</label>
              <input id="plg-feather" type="range" min="0" max="6" value="1" />
            </div>
            <div class="bidang">
              <label class="label-bidang" for="plg-stiker">Garis Tepi Stiker Putih: <span id="plg-stiker-val">0</span>px</label>
              <input id="plg-stiker" type="range" min="0" max="14" value="0" />
            </div>
          </div>

          <div style="display:flex; gap:0.45rem; flex-wrap:wrap; align-items:center;">
            <button type="button" class="btn btn-kecil" id="plg-tepi-kecil">➖ Ciutkan Tepi</button>
            <button type="button" class="btn btn-kecil" id="plg-tepi-besar">➕ Lebarkan Tepi</button>
            <button type="button" class="btn btn-kecil btn-sorot" id="plg-otomatis-pojok">🪄 Hapus Latar dari Tepi Gambar</button>
            <label style="display:flex; align-items:center; gap:0.35rem; font-size:0.82rem;">
              <input type="checkbox" id="plg-bayangan" /> Bayangan Halus
            </label>
          </div>

          <div class="grid-2" style="border-top:1.5px solid var(--warna-garis); padding-top:0.6rem;">
            <div class="bidang">
              <label class="label-bidang" for="plg-latar-mode">Latar Pratinjau</label>
              <select id="plg-latar-mode" class="select">
                <option value="catur">Kotak Transparan</option>
                <option value="gelap">Gelap (#1E1A17)</option>
                <option value="terang">Terang (#FFFFFF)</option>
                <option value="warna">Warna Solid Kustom</option>
              </select>
            </div>
            <div class="bidang">
              <label class="label-bidang" for="plg-warna-latar">Warna Latar Kustom</label>
              <input id="plg-warna-latar" type="color" class="input" value="#1F7A8C" style="height:40px; padding:2px;" />
            </div>
          </div>

          <div style="border:1.5px dashed var(--warna-garis); border-radius:10px; padding:0.55rem; font-size:0.78rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
              <span><strong>Mode ML Browser (Opsional):</strong> Nonaktif secara bawaan.</span>
              <button type="button" class="btn btn-kecil" id="plg-ml-toggle">Aktifkan Info ML</button>
            </div>
            <p class="teks-sekunder" id="plg-ml-status" style="margin-top:0.25rem;">Tidak mengunduh model apa pun tanpa izin Anda.</p>
          </div>

          <div style="display:flex; gap:0.45rem; flex-wrap:wrap; border-top:2px solid var(--warna-garis); padding-top:0.7rem;">
            <select id="plg-proyek" class="select" style="flex:1; min-width:150px;">
              <option value="">(Buat Proyek Baru)</option>
              ${proyekList.map((p) => `<option value="${p.id}" ${state.proyekId === p.id ? 'selected' : ''}>${bersihkanTeksHtml(p.judul)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-utama btn-kecil" id="plg-pakai-proyek">✓ Pakai Potongan di Proyek</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const kanvas = kontainer.querySelector('#plg-kanvas');
  const ctx = kanvas.getContext('2d', { willReadFrequently: true });
  const bungkus = kontainer.querySelector('#plg-bungkus-kanvas');

  const simpanSnapshotMask = () => {
    if (!alphaMask) return;
    state.riwayatMask = state.riwayatMask.slice(0, state.indeksMask + 1);
    state.riwayatMask.push(new Uint8Array(alphaMask));
    if (state.riwayatMask.length > 15) state.riwayatMask.shift();
    state.indeksMask = state.riwayatMask.length - 1;
    perbaruiTombolRiwayat();
  };

  const perbaruiTombolRiwayat = () => {
    kontainer.querySelector('#plg-undo').disabled = state.indeksMask <= 0;
    kontainer.querySelector('#plg-redo').disabled = state.indeksMask >= state.riwayatMask.length - 1;
    kontainer.querySelector('#plg-reset').disabled = !origData;
  };

  const perbaruiLatarPratinjau = () => {
    if (state.latarPratinjau === 'gelap') {
      bungkus.style.backgroundImage = 'none';
      bungkus.style.backgroundColor = '#1E1A17';
    } else if (state.latarPratinjau === 'terang') {
      bungkus.style.backgroundImage = 'none';
      bungkus.style.backgroundColor = '#FFFFFF';
    } else if (state.latarPratinjau === 'warna') {
      bungkus.style.backgroundImage = 'none';
      bungkus.style.backgroundColor = state.warnaLatar;
    } else {
      bungkus.style.backgroundColor = 'transparent';
      bungkus.style.backgroundImage = 'conic-gradient(#ece8e1 90deg,#d8d1c5 90deg 180deg,#ece8e1 180deg 270deg,#d8d1c5 270deg)';
    }
  };

  const renderHasil = () => {
    if (!origData || !alphaMask) return;
    const w = state.w;
    const h = state.h;
    const hasil = new ImageData(new Uint8ClampedArray(origData.data), w, h);

    // Terapkan alphaMask + feather sederhana
    const fRad = Number(state.haluskan || 0);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        let a = alphaMask[idx];
        if (fRad > 0 && a > 0 && a < 255) {
          a = Math.round(a);
        } else if (fRad > 0 && x > 0 && x < w - 1 && y > 0 && y < h - 1) {
          const sum =
            alphaMask[idx] +
            alphaMask[idx - 1] +
            alphaMask[idx + 1] +
            alphaMask[idx - w] +
            alphaMask[idx + w];
          a = sum > 0 && sum < 255 * 5 ? Math.round(sum / 5) : alphaMask[idx];
        }
        hasil.data[idx * 4 + 3] = a;
      }
    }

    const temp = document.createElement('canvas');
    temp.width = w;
    temp.height = h;
    temp.getContext('2d').putImageData(hasil, 0, 0);

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    if (state.bayangan) {
      ctx.shadowColor = 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 6;
    }
    if (state.garisStiker > 0) {
      const r = state.garisStiker;
      // Garis tepi stiker putih via offscreen silhouette
      const sil = document.createElement('canvas');
      sil.width = w;
      sil.height = h;
      const sctx = sil.getContext('2d');
      sctx.drawImage(temp, 0, 0);
      sctx.globalCompositeOperation = 'source-in';
      sctx.fillStyle = '#FFFFFF';
      sctx.fillRect(0, 0, w, h);
      for (let ang = 0; ang < 12; ang++) {
        const rad = (ang / 12) * Math.PI * 2;
        ctx.drawImage(sil, Math.cos(rad) * r, Math.sin(rad) * r);
      }
    }
    ctx.drawImage(temp, 0, 0);
    ctx.restore();

    // Gambar titik laso jika sedang mode laso
    if (state.mode === 'laso' && state.poligon.length) {
      ctx.save();
      ctx.strokeStyle = '#E4572E';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      state.poligon.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
      for (const pt of state.poligon) {
        ctx.fillStyle = '#F6C85F';
        ctx.fillRect(pt.x - 4, pt.y - 4, 8, 8);
      }
      ctx.restore();
    }
  };

  const muatGambarKeKanvas = async (dataUrl, nama) => {
    const img = new Image();
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = rej;
      img.src = dataUrl;
    });
    const maks = 520;
    const sk = Math.min(1, maks / Math.max(img.naturalWidth || 480, img.naturalHeight || 480));
    state.w = Math.max(120, Math.round((img.naturalWidth || 480) * sk));
    state.h = Math.max(120, Math.round((img.naturalHeight || 480) * sk));
    state.sumberUrl = dataUrl;
    state.nama = (nama || 'potongan').replace(/\.[^.]+$/, '');
    kanvas.width = state.w;
    kanvas.height = state.h;
    ctx.clearRect(0, 0, state.w, state.h);
    ctx.drawImage(img, 0, 0, state.w, state.h);
    origData = ctx.getImageData(0, 0, state.w, state.h);
    alphaMask = new Uint8Array(state.w * state.h).fill(255);
    state.riwayatMask = [];
    state.indeksMask = -1;
    state.poligon = [];
    simpanSnapshotMask();
    renderHasil();
    kontainer.querySelector('#plg-petunjuk').textContent = 'Klik warna latar pada gambar atau pilih mode seleksi di kanan.';
  };

  const floodHapusWarnaDariTitik = (sx, sy, hanyaTerhubung = true) => {
    if (!origData || !alphaMask) return;
    const w = state.w;
    const h = state.h;
    const d = origData.data;
    const px = Math.max(0, Math.min(w - 1, Math.round(sx)));
    const py = Math.max(0, Math.min(h - 1, Math.round(sy)));
    const i0 = (py * w + px) * 4;
    const tr = d[i0];
    const tg = d[i0 + 1];
    const tb = d[i0 + 2];
    const tol = state.toleransi;
    const tolSq = tol * tol * 3;

    if (!hanyaTerhubung) {
      for (let i = 0; i < w * h; i++) {
        const dr = d[i * 4] - tr;
        const dg = d[i * 4 + 1] - tg;
        const db = d[i * 4 + 2] - tb;
        const dist = dr * dr + dg * dg + db * db;
        if (dist <= tolSq) alphaMask[i] = 0;
      }
    } else {
      const dikunjungi = new Uint8Array(w * h);
      const stack = [py * w + px];
      while (stack.length) {
        const idx = stack.pop();
        if (dikunjungi[idx]) continue;
        dikunjungi[idx] = 1;
        const dr = d[idx * 4] - tr;
        const dg = d[idx * 4 + 1] - tg;
        const db = d[idx * 4 + 2] - tb;
        if (dr * dr + dg * dg + db * db <= tolSq) {
          alphaMask[idx] = 0;
          const x = idx % w;
          const y = (idx - x) / w;
          if (x > 0) stack.push(idx - 1);
          if (x < w - 1) stack.push(idx + 1);
          if (y > 0) stack.push(idx - w);
          if (y < h - 1) stack.push(idx + w);
        }
      }
    }
    simpanSnapshotMask();
    renderHasil();
  };

  const sapukanKuas = (cx, cy, nilaiAlpha) => {
    if (!alphaMask) return;
    const w = state.w;
    const h = state.h;
    const r = Math.max(2, Number(state.ukuranKuas || 14));
    const rSq = r * r;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy > rSq) continue;
        const x = Math.round(cx + dx);
        const y = Math.round(cy + dy);
        if (x >= 0 && x < w && y >= 0 && y < h) {
          alphaMask[y * w + x] = nilaiAlpha;
        }
      }
    }
    renderHasil();
  };

  const koordinatKanvas = (e) => {
    const rect = kanvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * state.w,
      y: ((e.clientY - rect.top) / rect.height) * state.h
    };
  };

  kanvas.addEventListener('pointerdown', (e) => {
    if (!origData) return;
    const { x, y } = koordinatKanvas(e);
    if (state.mode === 'warna') {
      floodHapusWarnaDariTitik(x, y, true);
    } else if (state.mode === 'laso') {
      state.poligon.push({ x, y });
      kontainer.querySelector('#plg-laso-jml').textContent = String(state.poligon.length);
      renderHasil();
    } else {
      sedangTarik = true;
      const val = state.mode === 'kuas-hapus' || state.mode === 'gores-latar' ? 0 : 255;
      if (state.mode === 'gores-latar') {
        floodHapusWarnaDariTitik(x, y, true);
      } else {
        sapukanKuas(x, y, val);
      }
    }
  });

  kanvas.addEventListener('pointermove', (e) => {
    if (!sedangTarik || !origData) return;
    const { x, y } = koordinatKanvas(e);
    if (state.mode === 'kuas-hapus' || state.mode === 'gores-latar') sapukanKuas(x, y, 0);
    else if (state.mode === 'kuas-pulih' || state.mode === 'gores-objek') sapukanKuas(x, y, 255);
  });

  window.addEventListener('pointerup', () => {
    if (sedangTarik) {
      sedangTarik = false;
      simpanSnapshotMask();
    }
  });

  pasangPemilihGambar(kontainer.querySelector('#plg-pemilih'), {
    multi: false,
    label: 'Unggah Foto atau Ambil dari Gudang Aset',
    onPilih: (item) => muatGambarKeKanvas(item.dataUrl, item.nama)
  });

  kontainer.querySelectorAll('[data-plg-mode]').forEach((b) => {
    b.addEventListener('click', () => {
      state.mode = b.dataset.plgMode;
      kontainer.querySelectorAll('[data-plg-mode]').forEach((x) => x.classList.toggle('aktif', x.dataset.plgMode === state.mode));
      kontainer.querySelector('#plg-laso-kontrol').style.display = state.mode === 'laso' ? 'flex' : 'none';
      renderHasil();
    });
  });

  kontainer.querySelector('#plg-laso-terapkan').addEventListener('click', () => {
    if (!alphaMask || state.poligon.length < 3) {
      tampilkanToast('Buat minimal 3 titik poligon terlebih dahulu.', 'peringatan');
      return;
    }
    const w = state.w;
    const h = state.h;
    const cPoly = document.createElement('canvas');
    cPoly.width = w;
    cPoly.height = h;
    const pctx = cPoly.getContext('2d');
    pctx.fillStyle = '#FFFFFF';
    pctx.beginPath();
    state.poligon.forEach((pt, i) => (i === 0 ? pctx.moveTo(pt.x, pt.y) : pctx.lineTo(pt.x, pt.y)));
    pctx.closePath();
    pctx.fill();
    const dPoly = pctx.getImageData(0, 0, w, h).data;
    for (let i = 0; i < w * h; i++) {
      alphaMask[i] = dPoly[i * 4 + 3] > 128 ? 255 : 0;
    }
    state.poligon = [];
    kontainer.querySelector('#plg-laso-jml').textContent = '0';
    simpanSnapshotMask();
    renderHasil();
    tampilkanToast('Objek dipotong mengikuti poligon!', 'sukses');
  });

  kontainer.querySelector('#plg-laso-batal').addEventListener('click', () => {
    state.poligon = [];
    kontainer.querySelector('#plg-laso-jml').textContent = '0';
    renderHasil();
  });

  kontainer.querySelector('#plg-otomatis-pojok').addEventListener('click', () => {
    if (!origData) return;
    floodHapusWarnaDariTitik(2, 2, true);
    tampilkanToast('Latar serupa di tepi gambar dihapus!', 'sukses');
  });

  const geserTepi = (memperbesar) => {
    if (!alphaMask) return;
    const w = state.w;
    const h = state.h;
    const baru = new Uint8Array(alphaMask);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (memperbesar) {
          if (alphaMask[i - 1] > 200 || alphaMask[i + 1] > 200 || alphaMask[i - w] > 200 || alphaMask[i + w] > 200) baru[i] = 255;
        } else {
          if (alphaMask[i - 1] < 50 || alphaMask[i + 1] < 50 || alphaMask[i - w] < 50 || alphaMask[i + w] < 50) baru[i] = 0;
        }
      }
    }
    alphaMask = baru;
    simpanSnapshotMask();
    renderHasil();
  };

  kontainer.querySelector('#plg-tepi-kecil').addEventListener('click', () => geserTepi(false));
  kontainer.querySelector('#plg-tepi-besar').addEventListener('click', () => geserTepi(true));

  kontainer.querySelector('#plg-tol').addEventListener('input', (e) => {
    state.toleransi = Number(e.target.value);
    kontainer.querySelector('#plg-tol-val').textContent = String(state.toleransi);
  });
  kontainer.querySelector('#plg-kuas').addEventListener('input', (e) => {
    state.ukuranKuas = Number(e.target.value);
    kontainer.querySelector('#plg-kuas-val').textContent = String(state.ukuranKuas);
  });
  kontainer.querySelector('#plg-feather').addEventListener('input', (e) => {
    state.haluskan = Number(e.target.value);
    kontainer.querySelector('#plg-feather-val').textContent = String(state.haluskan);
    renderHasil();
  });
  kontainer.querySelector('#plg-stiker').addEventListener('input', (e) => {
    state.garisStiker = Number(e.target.value);
    kontainer.querySelector('#plg-stiker-val').textContent = String(state.garisStiker);
    renderHasil();
  });
  kontainer.querySelector('#plg-bayangan').addEventListener('change', (e) => { state.bayangan = e.target.checked; renderHasil(); });
  kontainer.querySelector('#plg-latar-mode').addEventListener('change', (e) => { state.latarPratinjau = e.target.value; perbaruiLatarPratinjau(); });
  kontainer.querySelector('#plg-warna-latar').addEventListener('input', (e) => {
    state.warnaLatar = e.target.value;
    state.latarPratinjau = 'warna';
    kontainer.querySelector('#plg-latar-mode').value = 'warna';
    perbaruiLatarPratinjau();
  });

  kontainer.querySelector('#plg-undo').addEventListener('click', () => {
    if (state.indeksMask <= 0) return;
    state.indeksMask--;
    alphaMask = new Uint8Array(state.riwayatMask[state.indeksMask]);
    perbaruiTombolRiwayat();
    renderHasil();
  });
  kontainer.querySelector('#plg-redo').addEventListener('click', () => {
    if (state.indeksMask >= state.riwayatMask.length - 1) return;
    state.indeksMask++;
    alphaMask = new Uint8Array(state.riwayatMask[state.indeksMask]);
    perbaruiTombolRiwayat();
    renderHasil();
  });
  kontainer.querySelector('#plg-reset').addEventListener('click', () => {
    if (!alphaMask) return;
    alphaMask.fill(255);
    simpanSnapshotMask();
    renderHasil();
  });

  kontainer.querySelector('#plg-ml-toggle').addEventListener('click', async () => {
    const ya = await bukaDialogKonfirmasi({
      judul: 'Aktifkan Informasi Mode ML Opsional?',
      pesan: 'Segmentasi ML berbasis browser memerlukan unduhan berkas model ~45 MB dari CDN eksternal saat dipakai dan membutuhkan perangkat bertenaga. Tetap lanjutkan?',
      labelYa: 'Ya, Saya Mengerti'
    });
    if (!ya) return;
    state.mlDiizinkan = true;
    kontainer.querySelector('#plg-ml-status').textContent =
      'Izin ML dicatat. Saat offline, mode lokal (Pilih Warna, Goresan, & Laso) tetap berjalan penuh tanpa unduhan eksternal.';
    tampilkanToast('Mode ML dicatat. Gunakan alat lokal kapan saja.', 'info');
  });

  kontainer.querySelector('#plg-dl-png').addEventListener('click', () => {
    if (!origData) {
      tampilkanToast('Muat gambar terlebih dahulu.', 'peringatan');
      return;
    }
    kanvas.toBlob((blob) => {
      if (blob) unduhBlobTool(blob, `${state.nama}-potongan.png`);
    }, 'image/png');
  });

  kontainer.querySelector('#plg-simpan-aset').addEventListener('click', async () => {
    if (!origData) return;
    const dataUrl = kanvas.toDataURL('image/png');
    await simpanGambarKeGudangAset({
      nama: `${state.nama} (Potongan)`,
      dataUrl,
      jenis: 'potongan',
      koleksi: 'Potongan Objek',
      tag: ['potongan', 'transparan'],
      dibuatDariTool: 'penghapus-latar-gambar'
    });
    tampilkanToast('Potongan PNG transparan disimpan ke Gudang Aset!', 'sukses');
  });

  kontainer.querySelector('#plg-proyek').addEventListener('change', (e) => { state.proyekId = e.target.value; });
  kontainer.querySelector('#plg-pakai-proyek').addEventListener('click', async () => {
    if (!origData) {
      tampilkanToast('Muat dan potong gambar terlebih dahulu.', 'peringatan');
      return;
    }
    const item = {
      id: `ptg_${Date.now().toString(36)}`,
      gambarUrl: kanvas.toDataURL('image/png'),
      latarWarna: state.latarPratinjau === 'warna' ? state.warnaLatar : '#1F7A8C'
    };
    const { proyek } = await sisipkanMediaKeProyek({
      proyekId: state.proyekId,
      jenis: 'potongan',
      item,
      judulScene: `Potongan ${state.nama}`,
      durasi: 4,
      narasi: `Sorotan visual ${state.nama}.`
    });
    tampilkanToast(`Potongan disisipkan ke "${proyek.judul}"!`, 'sukses');
  });
}
