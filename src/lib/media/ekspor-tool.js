// Pembantu ekspor bersama untuk Tool Visual Tahap 7: PNG, SVG, Video WebM, PDF multi-halaman murni JS, dan sisip ke Scene Proyek
import { buatId, buatSceneBawaan, buatProyek, ambilProyek, simpanProyek } from '../proyek.js';
import { sanitasiSvg, bersihkanTeksHtml } from '../storage.js';
import { bersihkanNamaFile } from '../ekspor/mesin.js';
import { buatZipUint8 } from '../ekspor/zip.js';

export function unduhBlobTool(blob, namaFile) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = namaFile;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

export async function renderSvgKeBlob(svgString, w = 1080, h = 1920, mime = 'image/png', latar = null) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (latar) {
    ctx.fillStyle = latar;
    ctx.fillRect(0, 0, w, h);
  }
  const url = URL.createObjectURL(new Blob([sanitasiSvg(svgString)], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const img = new Image();
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = rej;
      img.src = url;
    });
    ctx.drawImage(img, 0, 0, w, h);
    return await new Promise((res) => canvas.toBlob(res, mime, 0.92));
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Generator PDF 1.4 multi-halaman murni JS dari daftar gambar JPEG Uint8Array (0 dependensi eksternal, 0 window.open)
export async function buatPdfDariSvgList(svgList, w = 720, h = 1080) {
  const halamanData = [];
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  for (const svg of svgList) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    const url = URL.createObjectURL(new Blob([sanitasiSvg(svg)], { type: 'image/svg+xml;charset=utf-8' }));
    try {
      const img = new Image();
      await new Promise((res, rej) => {
        img.onload = res;
        img.onerror = rej;
        img.src = url;
      });
      ctx.drawImage(img, 0, 0, w, h);
    } finally {
      URL.revokeObjectURL(url);
    }
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.88));
    const bytes = new Uint8Array(await blob.arrayBuffer());
    halamanData.push(bytes);
  }

  const encoder = new TextEncoder();
  const bagian = [];
  const offsets = [0];
  let panjangTotal = 0;

  const tambahBytes = (u8) => {
    bagian.push(u8);
    panjangTotal += u8.length;
  };
  const tambahTeks = (t) => tambahBytes(encoder.encode(t));

  tambahTeks('%PDF-1.4\n');
  const jumlah = halamanData.length;
  const daftarIdHalaman = [];

  // Obj 1: Catalog, Obj 2: Pages
  offsets[1] = panjangTotal;
  tambahTeks('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  let nextId = 3;
  const objekHalaman = [];
  for (let i = 0; i < jumlah; i++) {
    const idPage = nextId++;
    const idImg = nextId++;
    const idContent = nextId++;
    daftarIdHalaman.push(`${idPage} 0 R`);
    objekHalaman.push({ idPage, idImg, idContent, bytes: halamanData[i] });
  }

  offsets[2] = panjangTotal;
  tambahTeks(`2 0 obj\n<< /Type /Pages /Kids [${daftarIdHalaman.join(' ')}] /Count ${jumlah} >>\nendobj\n`);

  const ptW = Math.round((w * 72) / 96);
  const ptH = Math.round((h * 72) / 96);

  for (const hObj of objekHalaman) {
    offsets[hObj.idPage] = panjangTotal;
    tambahTeks(
      `${hObj.idPage} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ptW} ${ptH}] /Resources << /XObject << /Im1 ${hObj.idImg} 0 R >> >> /Contents ${hObj.idContent} 0 R >>\nendobj\n`
    );

    offsets[hObj.idImg] = panjangTotal;
    tambahTeks(
      `${hObj.idImg} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${hObj.bytes.length} >>\nstream\n`
    );
    tambahBytes(hObj.bytes);
    tambahTeks('\nendstream\nendobj\n');

    const streamIsi = `q\n${ptW} 0 0 ${ptH} 0 0 cm\n/Im1 Do\nQ\n`;
    offsets[hObj.idContent] = panjangTotal;
    tambahTeks(`${hObj.idContent} 0 obj\n<< /Length ${streamIsi.length} >>\nstream\n${streamIsi}endstream\nendobj\n`);
  }

  const startXref = panjangTotal;
  tambahTeks(`xref\n0 ${nextId}\n0000000000 65535 f \n`);
  for (let i = 1; i < nextId; i++) {
    tambahTeks(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  tambahTeks(`trailer\n<< /Size ${nextId} /Root 1 0 R >>\nstartxref\n${startXref}\n%%EOF`);

  return new Blob(bagian, { type: 'application/pdf' });
}

export async function eksporSvgListKeZip(svgList, namaDasar = 'slide', w = 1080, h = 1080) {
  const berkas = [];
  for (let i = 0; i < svgList.length; i++) {
    const pngBlob = await renderSvgKeBlob(svgList[i], w, h, 'image/png');
    berkas.push({
      nama: `${bersihkanNamaFile(namaDasar)}_${String(i + 1).padStart(2, '0')}.png`,
      data: new Uint8Array(await pngBlob.arrayBuffer())
    });
  }
  const zipUint8 = buatZipUint8(berkas);
  return new Blob([zipUint8], { type: 'application/zip' });
}

export async function eksporAnimasiKeWebm({ durasi = 4, fps = 24, w = 540, h = 960, buatSvgPadaWaktu, onProgress }) {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Browser tidak mendukung perekam video MediaRecorder.');
  }
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';
  const stream = canvas.captureStream(fps);
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3000000 });
  const chunks = [];
  rec.ondataavailable = (e) => { if (e.data?.size) chunks.push(e.data); };
  const selesai = new Promise((res, rej) => {
    rec.onstop = () => res(new Blob(chunks, { type: mime }));
    rec.onerror = () => rej(new Error('Gagal merekam video.'));
  });

  rec.start(200);
  const totalFrame = Math.max(1, Math.round(durasi * fps));
  const stepMs = 1000 / fps;
  const mulai = performance.now();

  for (let f = 0; f < totalFrame; f++) {
    const t = f / fps;
    const svg = buatSvgPadaWaktu(t, durasi);
    const url = URL.createObjectURL(new Blob([sanitasiSvg(svg)], { type: 'image/svg+xml;charset=utf-8' }));
    try {
      const img = new Image();
      await new Promise((res, rej) => {
        img.onload = res;
        img.onerror = rej;
        img.src = url;
      });
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
    } finally {
      URL.revokeObjectURL(url);
    }
    if (onProgress && f % 4 === 0) onProgress(f / totalFrame);
    const target = (f + 1) * stepMs;
    const tunggu = Math.max(0, target - (performance.now() - mulai));
    await new Promise((r) => setTimeout(r, Math.min(45, tunggu)));
  }

  rec.stop();
  const blob = await selesai;
  stream.getTracks().forEach((tr) => tr.stop());
  return blob;
}

export async function sisipkanMediaKeProyek({ proyekId = '', jenis, item, judulScene, durasi = 5, narasi = '' }) {
  let proyek = proyekId ? await ambilProyek(proyekId) : null;
  if (!proyek) {
    proyek = await buatProyek({ judul: judulScene || 'Proyek Media Visual' });
  }
  const petaKunci = {
    slideshow: 'slideshow',
    komik: 'komik',
    logo: 'logoAnim',
    karusel: 'karusel',
    potongan: 'potongan'
  };
  const kunciMedia = petaKunci[jenis] || 'slideshow';
  const itemDenganId = { id: item.id || buatId('med'), ...item, diperbarui: new Date().toISOString() };
  proyek.media = proyek.media || {};
  proyek.media[kunciMedia] = [...(proyek.media[kunciMedia] || []).filter((x) => x.id !== itemDenganId.id), itemDenganId];

  const sceneBaru = buatSceneBawaan((proyek.scenes?.length || 0) + 1, narasi || `Adegan ${judulScene || jenis}.`);
  sceneBaru.judul = judulScene || `${jenis.toUpperCase()} Visual`;
  sceneBaru.durasi = Math.max(2, Math.round(Number(durasi || 5) * 100) / 100);
  sceneBaru.sumberMedia = {
    jenis,
    ref: itemDenganId.id,
    data: itemDenganId
  };
  proyek.scenes = [...(proyek.scenes || []), sceneBaru];
  proyek.langkahTerakhir = Math.max(proyek.langkahTerakhir || 1, 3);
  await simpanProyek(proyek);
  return { proyek, scene: sceneBaru };
}

export function buatInfoPrivasiLokalHtml() {
  return `<p class="teks-sekunder" style="font-size:0.78rem; padding:0.45rem 0.65rem; border:1.5px solid var(--warna-garis); border-radius:8px; background:var(--warna-permukaan-2);">🔒 ${bersihkanTeksHtml('Gambar dan data Anda diproses 100% lokal di browser — tidak ada file yang diunggah ke server.')}</p>`;
}
