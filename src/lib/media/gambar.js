// Pengolah gambar sisi-klien 100% lokal: validasi 15MB, EXIF orientation, downscale resolusi kerja, sanitasi SVG, ekstraktor palet, & pemilih gambar bersama
import { ambilSemua, simpanSatu, sanitasiSvg, bersihkanTeksHtml } from '../storage.js';
import { normalisasiAset, buatId } from '../proyek.js';
import { tampilkanToast } from '../../components/toast.js';

export const BATAS_UKURAN_GAMBAR = 15 * 1024 * 1024; // 15 MB
export const FORMAT_DIDUKUNG = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/gif'];

// Baca orientasi EXIF JPEG (1..8) dari ArrayBuffer tanpa pustaka eksternal
export function bacaOrientasiExifJpeg(buffer) {
  try {
    const view = new DataView(buffer);
    if (view.byteLength < 12 || view.getUint16(0, false) !== 0xffd8) return 1;
    let offset = 2;
    while (offset + 4 < view.byteLength) {
      const marker = view.getUint16(offset, false);
      offset += 2;
      if (marker === 0xffe1) {
        if (offset + 8 > view.byteLength) break;
        if (view.getUint32(offset + 2, false) !== 0x45786966) break;
        const little = view.getUint16(offset + 8, false) === 0x4949;
        const tiffStart = offset + 8;
        const firstIfd = view.getUint32(tiffStart + 4, little);
        const dirStart = tiffStart + firstIfd;
        if (dirStart + 2 > view.byteLength) break;
        const entries = view.getUint16(dirStart, little);
        for (let i = 0; i < entries; i++) {
          const entryOffset = dirStart + 2 + i * 12;
          if (entryOffset + 12 > view.byteLength) break;
          if (view.getUint16(entryOffset, little) === 0x0112) {
            const val = view.getUint16(entryOffset + 8, little);
            return val >= 1 && val <= 8 ? val : 1;
          }
        }
        break;
      } else if ((marker & 0xff00) !== 0xff00) {
        break;
      } else {
        const len = view.getUint16(offset, false);
        offset += len;
      }
    }
  } catch {
    return 1;
  }
  return 1;
}

function terapkanTransformExif(ctx, orientasi, w, h) {
  switch (orientasi) {
    case 2:
      ctx.transform(-1, 0, 0, 1, w, 0);
      break;
    case 3:
      ctx.transform(-1, 0, 0, -1, w, h);
      break;
    case 4:
      ctx.transform(1, 0, 0, -1, 0, h);
      break;
    case 5:
      ctx.transform(0, 1, 1, 0, 0, 0);
      break;
    case 6:
      ctx.transform(0, 1, -1, 0, h, 0);
      break;
    case 7:
      ctx.transform(0, -1, -1, 0, h, w);
      break;
    case 8:
      ctx.transform(0, -1, 1, 0, 0, w);
      break;
    default:
      break;
  }
}

export async function prosesFileGambar(file, opsi = {}) {
  if (!file) throw new Error('File gambar tidak ditemukan.');
  if (file.size > BATAS_UKURAN_GAMBAR) {
    throw new Error(`Ukuran file (${(file.size / 1024 / 1024).toFixed(1)} MB) melebihi batas 15 MB.`);
  }
  const mime = (file.type || '').toLowerCase();
  const ext = (file.name || '').split('.').pop()?.toLowerCase() || '';
  const sah =
    FORMAT_DIDUKUNG.includes(mime) || ['jpg', 'jpeg', 'png', 'webp', 'svg', 'gif'].includes(ext);
  if (!sah) {
    throw new Error('Format gambar belum didukung. Gunakan JPG, PNG, WebP, SVG, atau GIF.');
  }

  const maksSisi = Number(opsi.maksSisi || 1280);

  // SVG ditangani dengan sanitasi ketat + render juga ke preview aman
  if (mime === 'image/svg+xml' || ext === 'svg') {
    const teksMentah = await file.text();
    const svgBersih = sanitasiSvg(teksMentah);
    if (!svgBersih.includes('<svg')) {
      throw new Error('Berkas SVG tidak valid.');
    }
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgBersih)}`;
    return {
      nama: file.name || 'gambar.svg',
      jenisMime: 'image/svg+xml',
      svgBersih,
      dataUrl,
      lebar: 512,
      tinggi: 512,
      ukuran: svgBersih.length
    };
  }

  const buf = await file.arrayBuffer();
  const orientasi = mime === 'image/jpeg' || ext === 'jpg' || ext === 'jpeg' ? bacaOrientasiExifJpeg(buf) : 1;
  const blobUrl = URL.createObjectURL(new Blob([buf], { type: mime || 'image/png' }));

  try {
    const img = new Image();
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = () => rej(new Error('Gagal membaca piksel gambar.'));
      img.src = blobUrl;
    });

    const sw = img.naturalWidth || img.width || 640;
    const sh = img.naturalHeight || img.height || 640;
    const tukar = orientasi >= 5 && orientasi <= 8;
    const asalW = tukar ? sh : sw;
    const asalH = tukar ? sw : sh;
    const skala = Math.min(1, maksSisi / Math.max(asalW, asalH));
    const targetW = Math.max(1, Math.round(asalW * skala));
    const targetH = Math.max(1, Math.round(asalH * skala));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    ctx.save();
    if (orientasi !== 1) {
      terapkanTransformExif(ctx, orientasi, Math.round(sw * skala), Math.round(sh * skala));
      ctx.drawImage(img, 0, 0, Math.round(sw * skala), Math.round(sh * skala));
    } else {
      ctx.drawImage(img, 0, 0, targetW, targetH);
    }
    ctx.restore();

    const formatKeluar = mime === 'image/png' || mime === 'image/webp' || ext === 'png' || ext === 'webp' ? 'image/png' : 'image/jpeg';
    const dataUrl = canvas.toDataURL(formatKeluar, 0.9);
    return {
      nama: file.name || 'gambar.png',
      jenisMime: formatKeluar,
      dataUrl,
      lebar: targetW,
      tinggi: targetH,
      ukuran: Math.round(dataUrl.length * 0.75)
    };
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

export async function ekstrakPaletDariGambar(dataUrl, jumlah = 5) {
  if (!dataUrl || typeof document === 'undefined') {
    return ['#E4572E', '#1F7A8C', '#F6C85F', '#2B2622', '#FBF6EC'];
  }
  try {
    const img = new Image();
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = rej;
      img.src = dataUrl;
    });
    const c = document.createElement('canvas');
    c.width = 48;
    c.height = 48;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, 48, 48);
    const data = ctx.getImageData(0, 0, 48, 48).data;
    const buckets = new Map();
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      const r = Math.round(data[i] / 32) * 32;
      const g = Math.round(data[i + 1] / 32) * 32;
      const b = Math.round(data[i + 2] / 32) * 32;
      const hex = `#${[r, g, b].map((v) => Math.min(255, v).toString(16).padStart(2, '0')).join('')}`;
      buckets.set(hex, (buckets.get(hex) || 0) + 1);
    }
    const terurut = [...buckets.entries()].sort((a, b) => b[1] - a[1]).map(([hex]) => hex);
    const hasil = [];
    for (const hex of terurut) {
      if (hasil.length >= jumlah) break;
      hasil.push(hex);
    }
    return hasil.length ? hasil : ['#E4572E', '#1F7A8C', '#F6C85F', '#2B2622', '#FBF6EC'];
  } catch {
    return ['#E4572E', '#1F7A8C', '#F6C85F', '#2B2622', '#FBF6EC'];
  }
}

export function buatGambarContoh(judul = 'Pasar Pagi', warnaA = '#F6C85F', warnaB = '#E4572E', subjek = 'produk') {
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 640;
  const ctx = c.getContext('2d');

  // Latar lembut kontras
  const grad = ctx.createLinearGradient(0, 0, 640, 640);
  grad.addColorStop(0, warnaA);
  grad.addColorStop(1, '#FBF6EC');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 640, 640);

  // Elemen latar
  ctx.fillStyle = 'rgba(31, 122, 140, 0.16)';
  ctx.beginPath();
  ctx.arc(490, 140, 95, 0, Math.PI * 2);
  ctx.fill();

  // Objek fokus di tengah (mudah diuji untuk Ken Burns maupun Penghapus Latar)
  ctx.save();
  ctx.translate(320, 340);
  ctx.fillStyle = warnaB;
  ctx.strokeStyle = '#2B2622';
  ctx.lineWidth = 8;
  if (subjek === 'produk') {
    ctx.beginPath();
    ctx.roundRect(-110, -140, 220, 260, 28);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, -30, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2B2622';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KOPI', 0, -18);
  } else {
    ctx.beginPath();
    ctx.arc(0, -40, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F6C85F';
    ctx.beginPath();
    ctx.arc(0, -40, 60, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = '#2B2622';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(judul, 320, 575);

  return c.toDataURL('image/png');
}

// Komponen pemilih gambar bersama: unggah, seret-lepas, tempel clipboard, ambil dari Gudang Aset, atau contoh
export function pasangPemilihGambar(wadah, opsi = {}) {
  const {
    onPilih,
    multi = false,
    label = 'Pilih atau Seret Gambar',
    bolehAset = true,
    bolehContoh = true
  } = opsi;

  const idInput = `img_up_${Math.random().toString(36).slice(2, 7)}`;
  wadah.innerHTML = `
    <div class="pemilih-gambar-kotak" tabindex="0" style="border:2px dashed var(--warna-garis); border-radius:12px; padding:0.9rem; background:var(--warna-permukaan-2); text-align:center;">
      <p style="font-weight:700; font-size:0.9rem; margin-bottom:0.35rem;">${bersihkanTeksHtml(label)}</p>
      <p class="teks-sekunder" style="font-size:0.78rem; margin-bottom:0.6rem;">
        JPG, PNG, WebP, SVG, GIF (maks 15 MB) · Diproses 100% lokal di browser.
      </p>
      <div style="display:flex; gap:0.45rem; flex-wrap:wrap; justify-content:center;">
        <label class="btn btn-utama btn-kecil" for="${idInput}" style="cursor:pointer;">📁 Unggah Gambar</label>
        <input id="${idInput}" type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml,image/gif" ${multi ? 'multiple' : ''} hidden />
        <button type="button" class="btn btn-kecil" data-pg-tempel>📋 Tempel Clipboard</button>
        ${bolehAset ? `<button type="button" class="btn btn-kecil" data-pg-aset>🗄️ Dari Gudang Aset</button>` : ''}
        ${bolehContoh ? `<button type="button" class="btn btn-kecil btn-sorot" data-pg-contoh>✨ Pakai Foto Contoh</button>` : ''}
      </div>
      <div data-pg-galeri-aset style="display:none; margin-top:0.75rem; text-align:left; border-top:2px solid var(--warna-garis); padding-top:0.6rem;"></div>
    </div>
  `;

  const kotak = wadah.querySelector('.pemilih-gambar-kotak');
  const inputFile = wadah.querySelector(`#${idInput}`);

  const tanganiDaftarFile = async (files) => {
    const arr = Array.from(files || []);
    if (!arr.length) return;
    const hasil = [];
    for (const f of arr) {
      try {
        const res = await prosesFileGambar(f);
        hasil.push(res);
        if (!multi) break;
      } catch (err) {
        tampilkanToast(err.message, 'galat');
      }
    }
    if (hasil.length && onPilih) {
      onPilih(multi ? hasil : hasil[0]);
    }
  };

  inputFile.addEventListener('change', () => tanganiDaftarFile(inputFile.files));

  kotak.addEventListener('dragover', (e) => {
    e.preventDefault();
    kotak.style.background = 'var(--warna-sorot)';
  });
  kotak.addEventListener('dragleave', () => {
    kotak.style.background = 'var(--warna-permukaan-2)';
  });
  kotak.addEventListener('drop', (e) => {
    e.preventDefault();
    kotak.style.background = 'var(--warna-permukaan-2)';
    tanganiDaftarFile(e.dataTransfer?.files);
  });

  kotak.addEventListener('paste', (e) => {
    const items = Array.from(e.clipboardData?.items || []);
    const files = items.filter((it) => it.type.startsWith('image/')).map((it) => it.getAsFile()).filter(Boolean);
    if (files.length) tanganiDaftarFile(files);
  });

  wadah.querySelector('[data-pg-tempel]')?.addEventListener('click', async () => {
    try {
      if (!navigator.clipboard?.read) {
        tampilkanToast('Tempel langsung dengan Ctrl+V di kotak ini.', 'info');
        kotak.focus();
        return;
      }
      const items = await navigator.clipboard.read();
      const files = [];
      for (const item of items) {
        const imgType = item.types.find((t) => t.startsWith('image/'));
        if (imgType) {
          const blob = await item.getType(imgType);
          files.push(new File([blob], 'tempel.png', { type: imgType }));
        }
      }
      if (!files.length) {
        tampilkanToast('Tidak ada gambar di clipboard.', 'peringatan');
        return;
      }
      await tanganiDaftarFile(files);
    } catch {
      tampilkanToast('Gunakan Ctrl+V saat kotak ini aktif untuk menempel gambar.', 'info');
      kotak.focus();
    }
  });

  wadah.querySelector('[data-pg-aset]')?.addEventListener('click', async () => {
    const panel = wadah.querySelector('[data-pg-galeri-aset]');
    if (panel.style.display === 'block') {
      panel.style.display = 'none';
      return;
    }
    const semua = (await ambilSemua('aset')).filter((a) => ['gambar', 'potongan', 'logo', 'thumbnail'].includes(a.jenis) && (a.dataUrl || a.svg));
    panel.style.display = 'block';
    if (!semua.length) {
      panel.innerHTML = `<p class="teks-sekunder" style="font-size:0.8rem;">Belum ada gambar di Gudang Aset. Unggah gambar atau simpan potongan terlebih dahulu.</p>`;
      return;
    }
    panel.innerHTML = `
      <p style="font-weight:700; font-size:0.8rem; margin-bottom:0.4rem;">Pilih dari Gudang Aset:</p>
      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(84px, 1fr)); gap:0.4rem; max-height:160px; overflow-y:auto;">
        ${semua
          .map(
            (a) => `
          <button type="button" class="btn btn-kecil" data-pilih-aset="${a.id}" style="flex-direction:column; padding:0.3rem; font-size:0.72rem;">
            <img src="${a.dataUrl || `data:image/svg+xml;charset=utf-8,${encodeURIComponent(a.svg)}`}" alt="${bersihkanTeksHtml(a.nama)}" style="width:60px; height:48px; object-fit:contain;" />
            <span style="max-width:74px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${bersihkanTeksHtml(a.nama)}</span>
          </button>
        `
          )
          .join('')}
      </div>
    `;
    panel.querySelectorAll('[data-pilih-aset]').forEach((b) => {
      b.addEventListener('click', () => {
        const a = semua.find((x) => x.id === b.dataset.pilihAset);
        if (!a) return;
        const dataUrl = a.dataUrl || `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sanitasiSvg(a.svg))}`;
        const item = { nama: a.nama, jenisMime: a.svg ? 'image/svg+xml' : 'image/png', dataUrl, svgBersih: a.svg || '', lebar: 640, tinggi: 640, ukuran: a.ukuran || 0 };
        if (onPilih) onPilih(multi ? [item] : item);
        panel.style.display = 'none';
      });
    });
  });

  wadah.querySelector('[data-pg-contoh]')?.addEventListener('click', () => {
    const contoh = [
      { nama: 'Kopi Nusantara.png', jenisMime: 'image/png', dataUrl: buatGambarContoh('Kopi Nusantara', '#F6C85F', '#E4572E', 'produk'), lebar: 640, tinggi: 640, ukuran: 28000 },
      { nama: 'Cerita Pagi.png', jenisMime: 'image/png', dataUrl: buatGambarContoh('Cerita Pagi', '#A8E6CF', '#1F7A8C', 'simbol'), lebar: 640, tinggi: 640, ukuran: 24000 },
      { nama: 'Tips Kreatif.png', jenisMime: 'image/png', dataUrl: buatGambarContoh('Tips Kreatif', '#FFD3B6', '#C0392B', 'produk'), lebar: 640, tinggi: 640, ukuran: 26000 }
    ];
    if (onPilih) onPilih(multi ? contoh : contoh[0]);
    tampilkanToast('Gambar contoh dimuat!', 'sukses');
  });
}

export async function simpanGambarKeGudangAset({ nama, dataUrl, svg = null, jenis = 'gambar', koleksi = 'Umum', tag = [], dibuatDariTool = null }) {
  const aset = normalisasiAset({
    id: buatId('ast'),
    jenis,
    nama: nama || 'Gambar Baru',
    koleksi,
    tag,
    dataUrl,
    svg,
    dibuatDariTool,
    ukuran: (dataUrl?.length || svg?.length || 0)
  });
  await simpanSatu('aset', aset);
  return aset;
}
