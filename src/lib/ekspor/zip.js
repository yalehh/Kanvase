// Penulis dan pembaca arsip ZIP murni JS (metode Stored, tanpa dependensi eksternal)

const TABEL_CRC = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    t[i] = c >>> 0;
  }
  return t;
})();

export function hitungCrc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = TABEL_CRC[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function buatZipUint8(berkasList) {
  // berkasList: [{ nama: string, data: Uint8Array | string }]
  const enc = new TextEncoder();
  const entri = berkasList.map((b) => {
    const namaBytes = enc.encode(b.nama);
    const dataBytes = typeof b.data === 'string' ? enc.encode(b.data) : new Uint8Array(b.data);
    return {
      namaBytes,
      dataBytes,
      crc: hitungCrc32(dataBytes)
    };
  });

  const lokalParts = [];
  const centralParts = [];
  let offset = 0;

  for (const e of entri) {
    const lh = new Uint8Array(30 + e.namaBytes.length);
    const dv = new DataView(lh.buffer);
    dv.setUint32(0, 0x04034b50, true);
    dv.setUint16(4, 20, true);
    dv.setUint16(6, 0x0800, true); // UTF-8
    dv.setUint16(8, 0, true); // Stored
    dv.setUint16(10, 0, true);
    dv.setUint16(12, 0, true);
    dv.setUint32(14, e.crc, true);
    dv.setUint32(18, e.dataBytes.length, true);
    dv.setUint32(22, e.dataBytes.length, true);
    dv.setUint16(26, e.namaBytes.length, true);
    dv.setUint16(28, 0, true);
    lh.set(e.namaBytes, 30);

    lokalParts.push(lh, e.dataBytes);

    const ch = new Uint8Array(46 + e.namaBytes.length);
    const cdv = new DataView(ch.buffer);
    cdv.setUint32(0, 0x02014b50, true);
    cdv.setUint16(4, 20, true);
    cdv.setUint16(6, 20, true);
    cdv.setUint16(8, 0x0800, true);
    cdv.setUint16(10, 0, true);
    cdv.setUint16(12, 0, true);
    cdv.setUint16(14, 0, true);
    cdv.setUint32(16, e.crc, true);
    cdv.setUint32(20, e.dataBytes.length, true);
    cdv.setUint32(24, e.dataBytes.length, true);
    cdv.setUint16(28, e.namaBytes.length, true);
    cdv.setUint16(30, 0, true);
    cdv.setUint16(32, 0, true);
    cdv.setUint16(34, 0, true);
    cdv.setUint16(36, 0, true);
    cdv.setUint32(38, 0, true);
    cdv.setUint32(42, offset, true);
    ch.set(e.namaBytes, 46);
    centralParts.push(ch);

    offset += lh.length + e.dataBytes.length;
  }

  const centralSize = centralParts.reduce((a, p) => a + p.length, 0);
  const eocd = new Uint8Array(22);
  const edv = new DataView(eocd.buffer);
  edv.setUint32(0, 0x06054b50, true);
  edv.setUint16(4, 0, true);
  edv.setUint16(6, 0, true);
  edv.setUint16(8, entri.length, true);
  edv.setUint16(10, entri.length, true);
  edv.setUint32(12, centralSize, true);
  edv.setUint32(16, offset, true);
  edv.setUint16(20, 0, true);

  const totalLen = offset + centralSize + eocd.length;
  const hasil = new Uint8Array(totalLen);
  let pos = 0;
  for (const p of [...lokalParts, ...centralParts, eocd]) {
    hasil.set(p, pos);
    pos += p.length;
  }
  return hasil;
}

export function bacaZipUint8(buffer) {
  const bytes = new Uint8Array(buffer);
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const dec = new TextDecoder();
  const berkas = new Map();

  let i = 0;
  while (i + 30 <= bytes.length) {
    const sig = dv.getUint32(i, true);
    if (sig !== 0x04034b50) break;
    const metode = dv.getUint16(i + 8, true);
    const ukuran = dv.getUint32(i + 18, true);
    const namaLen = dv.getUint16(i + 26, true);
    const ekstraLen = dv.getUint16(i + 28, true);
    const nama = dec.decode(bytes.slice(i + 30, i + 30 + namaLen));
    const awalData = i + 30 + namaLen + ekstraLen;
    const isi = bytes.slice(awalData, awalData + ukuran);
    if (metode === 0) {
      berkas.set(nama, isi);
    }
    i = awalData + ukuran;
  }
  return berkas;
}
