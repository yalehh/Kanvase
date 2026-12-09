// Generator Kode QR SVG murni JavaScript (Byte mode, Level M, Versi 1–6) tanpa CDN eksternal
// Mendukung tautan hingga ~106 karakter UTF-8 secara penuh sesuai spesifikasi ISO/IEC 18004

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function polinomGenerator(derajat) {
  let g = [1];
  for (let i = 0; i < derajat; i++) {
    const ng = new Array(g.length + 1).fill(0);
    const faktor = GF_EXP[i];
    for (let j = 0; j < g.length; j++) {
      ng[j] ^= g[j];
      ng[j + 1] ^= gfMul(g[j], faktor);
    }
    g = ng;
  }
  return g;
}

function hitungEc(dataBytes, jumlahEc) {
  const gen = polinomGenerator(jumlahEc);
  const res = new Uint8Array(dataBytes.length + jumlahEc);
  res.set(dataBytes);
  for (let i = 0; i < dataBytes.length; i++) {
    const k = res[i];
    if (k !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], k);
      }
    }
  }
  return res.slice(dataBytes.length);
}

// Tabel kapasitas Versi 1-6 Level M (total codewords data, ECC per blok, jumlah blok, koordinat alignment)
const SPEK_VERSI = [
  null,
  { ukuran: 21, dataBytes: 16, ecPerBlok: 10, blok: 1, align: [] },
  { ukuran: 25, dataBytes: 28, ecPerBlok: 16, blok: 1, align: [6, 18] },
  { ukuran: 29, dataBytes: 44, ecPerBlok: 26, blok: 1, align: [6, 22] },
  { ukuran: 33, dataBytes: 64, ecPerBlok: 18, blok: 2, align: [6, 26] },
  { ukuran: 37, dataBytes: 86, ecPerBlok: 24, blok: 2, align: [6, 30] },
  { ukuran: 41, dataBytes: 108, ecPerBlok: 16, blok: 4, align: [6, 34] }
];

function pilihVersi(panjangByte) {
  for (let v = 1; v < SPEK_VERSI.length; v++) {
    // 4 bit mode + 8 bit panjang + payload + 4 bit terminator
    if (panjangByte + 2 <= SPEK_VERSI[v].dataBytes) return v;
  }
  return 6;
}

function tulisFinder(mat, fixed, r0, c0) {
  const N = mat.length;
  for (let dr = -1; dr <= 7; dr++) {
    for (let dc = -1; dc <= 7; dc++) {
      const r = r0 + dr;
      const c = c0 + dc;
      if (r < 0 || r >= N || c < 0 || c >= N) continue;
      const diDalam = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      const gelap =
        diDalam &&
        (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
      mat[r][c] = gelap ? 1 : 0;
      fixed[r][c] = 1;
    }
  }
}

function tulisAlignment(mat, fixed, r0, c0) {
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const r = r0 + dr;
      const c = c0 + dc;
      if (fixed[r][c]) continue;
      const gelap = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
      mat[r][c] = gelap ? 1 : 0;
      fixed[r][c] = 1;
    }
  }
}

function hitungFormatInfo(maskId) {
  // Error correction M = 00 -> format bits 00_mask (5 bit) + BCH(15,5)
  const data = (0b00 << 3) | (maskId & 7);
  let d = data << 10;
  const gen = 0b10100110111;
  for (let bit = 14; bit >= 10; bit--) {
    if ((d >> bit) & 1) {
      d ^= gen << (bit - 10);
    }
  }
  return ((data << 10) | d) ^ 0b101010000010010;
}

function terapkanFormat(mat, maskId) {
  const N = mat.length;
  const info = hitungFormatInfo(maskId);
  for (let i = 0; i < 15; i++) {
    const bit = (info >> (14 - i)) & 1;
    // Kiri-atas vertikal + kiri-bawah vertikal
    if (i < 6) mat[i][8] = bit;
    else if (i < 8) mat[i + 1][8] = bit;
    else mat[N - 15 + i][8] = bit;

    // Kiri-atas horizontal + kanan-atas horizontal
    if (i < 8) mat[8][N - 1 - i] = bit;
    else if (i === 8) mat[8][7] = bit;
    else mat[8][14 - i] = bit;
  }
  mat[N - 8][8] = 1;
}

export function buatMatriksQr(teks) {
  const bytes = new TextEncoder().encode(String(teks || 'https://kanvascerita.local').slice(0, 105));
  const v = pilihVersi(bytes.length);
  const spek = SPEK_VERSI[v];
  const N = spek.ukuran;

  // Rangkai bit stream Byte mode
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);
  pushBits(0, 4);
  while (bits.length % 8 !== 0) bits.push(0);

  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i + b];
    data.push(byte);
  }
  let padIdx = 0;
  while (data.length < spek.dataBytes) {
    data.push(padIdx % 2 === 0 ? 0xec : 0x11);
    padIdx++;
  }

  // Bagi blok data dan susun codewords + EC
  const jumlahBlok = spek.blok;
  const perBlok = Math.floor(data.length / jumlahBlok);
  const blokData = [];
  const blokEc = [];
  for (let i = 0; i < jumlahBlok; i++) {
    const slice = new Uint8Array(data.slice(i * perBlok, (i + 1) * perBlok));
    blokData.push(slice);
    blokEc.push(hitungEc(slice, spek.ecPerBlok));
  }

  const finalBytes = [];
  for (let c = 0; c < perBlok; c++) {
    for (let b = 0; b < jumlahBlok; b++) finalBytes.push(blokData[b][c]);
  }
  for (let c = 0; c < spek.ecPerBlok; c++) {
    for (let b = 0; b < jumlahBlok; b++) finalBytes.push(blokEc[b][c]);
  }

  const finalBits = [];
  for (const b of finalBytes) {
    for (let i = 7; i >= 0; i--) finalBits.push((b >> i) & 1);
  }

  const mat = Array.from({ length: N }, () => new Uint8Array(N));
  const fixed = Array.from({ length: N }, () => new Uint8Array(N));

  tulisFinder(mat, fixed, 0, 0);
  tulisFinder(mat, fixed, 0, N - 7);
  tulisFinder(mat, fixed, N - 7, 0);

  // Timing patterns
  for (let i = 8; i < N - 8; i++) {
    const gelap = i % 2 === 0 ? 1 : 0;
    mat[6][i] = gelap;
    mat[i][6] = gelap;
    fixed[6][i] = 1;
    fixed[i][6] = 1;
  }

  // Alignment patterns
  if (spek.align.length >= 2) {
    const pos = spek.align[1];
    tulisAlignment(mat, fixed, pos, pos);
  }

  // Tandai format info area sebagai fixed
  for (let i = 0; i <= 8; i++) {
    fixed[8][i] = 1;
    fixed[i][8] = 1;
  }
  for (let i = 0; i < 8; i++) {
    fixed[8][N - 1 - i] = 1;
    fixed[N - 1 - i][8] = 1;
  }
  fixed[N - 8][8] = 1;

  // Isi bit zig-zag
  let bitIdx = 0;
  let naik = true;
  for (let col = N - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let k = 0; k < N; k++) {
      const r = naik ? N - 1 - k : k;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (!fixed[r][c]) {
          const bit = bitIdx < finalBits.length ? finalBits[bitIdx++] : 0;
          // Mask 0: (r + c) % 2 === 0
          mat[r][c] = ((r + c) % 2 === 0 ? bit ^ 1 : bit);
        }
      }
    }
    naik = !naik;
  }

  terapkanFormat(mat, 0);
  return mat;
}

export function buatQrSvg(teks, opsi = {}) {
  const mat = buatMatriksQr(teks);
  const N = mat.length;
  const margin = Number(opsi.margin ?? 2);
  const total = N + margin * 2;
  const warna = opsi.warna || '#2B2622';
  const latar = opsi.latar || '#FFFFFF';
  const ukuran = Number(opsi.ukuran || 180);

  let d = '';
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (mat[r][c]) {
        d += `M${c + margin},${r + margin}h1v1h-1z`;
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${ukuran}" height="${ukuran}" shape-rendering="crispEdges" role="img" aria-label="Kode QR untuk ${String(teks || '').replace(/[<>&"]/g, '')}"><rect width="${total}" height="${total}" fill="${latar}"/><path d="${d}" fill="${warna}"/></svg>`;
}
