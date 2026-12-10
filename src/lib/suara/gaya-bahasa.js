// Pengolah Gaya Bahasa Lisan Indonesia (7 gaya + Tingkat Santai 0-100% + Profil Bicara Tokoh)
import {
  DAFTAR_GAYA_BAHASA,
  PROFIL_BICARA_TOKOH,
  KAMUS_PENGGANTIAN_SANTAI,
  PENYESUAIAN_LOGAT
} from '../../data/gaya-bahasa.js';
import { panggilAI, cekApakahModeDemo } from '../ai.js';
import { bacaPengaturan, tulisPengaturan } from '../storage.js';

export { DAFTAR_GAYA_BAHASA, PROFIL_BICARA_TOKOH };

const KUNCI_GAYA_TERAKHIR = 'preferensi-gaya-bahasa-terakhir';

export function ambilPreferensiGayaBahasa() {
  return bacaPengaturan(KUNCI_GAYA_TERAKHIR, {
    gaya: 'santai',
    tingkatSantai: 75,
    profilTokoh: 'narator'
  });
}

export function simpanPreferensiGayaBahasa(pref = {}) {
  const sekarang = ambilPreferensiGayaBahasa();
  const baru = {
    gaya: pref.gaya || sekarang.gaya || 'santai',
    tingkatSantai: Math.max(0, Math.min(100, Number(pref.tingkatSantai ?? sekarang.tingkatSantai ?? 75))),
    profilTokoh: pref.profilTokoh || sekarang.profilTokoh || 'narator'
  };
  tulisPengaturan(KUNCI_GAYA_TERAKHIR, baru);
  return baru;
}

function kapitalSesuai(polaAsli, pengganti) {
  if (!polaAsli || !pengganti) return pengganti;
  if (polaAsli[0] === polaAsli[0].toUpperCase() && polaAsli[0] !== polaAsli[0].toLowerCase()) {
    return pengganti[0].toUpperCase() + pengganti.slice(1);
  }
  return pengganti;
}

function gantiKataBatas(teks, cari, ganti) {
  const aman = cari.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return teks.replace(new RegExp(`\\b${aman}\\b`, 'gi'), (cocok) => kapitalSesuai(cocok, ganti));
}

function sisipkanPartikelAlami(kalimat, partikelList = [], indeks = 0, tingkatSantai = 75) {
  const bersih = kalimat.trim();
  if (!bersih || !partikelList.length || tingkatSantai < 35) return bersih;
  // Jangan tambahkan partikel bila sudah diakhiri partikel lisan
  if (/\b(kok|sih|dong|kan|deh|lho|nih|ya|toh|atuh|mah|euy)\b[.!?]*$/i.test(bersih)) {
    return bersih;
  }
  // Hanya sisipkan pada sebagian kalimat agar tetap natural (tidak semua kalimat ditempeli partikel)
  const frekuensi = tingkatSantai >= 75 ? 2 : 3;
  if (indeks % frekuensi !== 0 && bersih.split(/\s+/).length > 5) {
    return bersih;
  }
  const partikel = partikelList[indeks % partikelList.length];
  const tandaAkhir = bersih.match(/[.!?]+$/)?.[0] || '.';
  const badan = bersih.replace(/[.!?]+$/, '').trim();
  return `${badan} ${partikel}${tandaAkhir}`;
}

export function ubahGayaBahasaLisan(teks, opsi = {}) {
  const sumber = String(teks || '').trim();
  if (!sumber) return '';

  const gaya = opsi.gaya || 'santai';
  const tingkatSantai = Math.max(0, Math.min(100, Number(opsi.tingkatSantai ?? (gaya === 'baku' ? 0 : 75))));
  const profilId = opsi.profilTokoh || 'narator';
  const profil = PROFIL_BICARA_TOKOH.find((p) => p.id === profilId) || PROFIL_BICARA_TOKOH[0];

  if (gaya === 'baku' || tingkatSantai <= 5) {
    return sumber.replace(/\s+/g, ' ').trim();
  }

  let hasil = sumber;

  // 1. Ganti frasa penghubung kaku buku pelajaran menjadi lisan alami
  if (tingkatSantai >= 25) {
    for (const [kaku, santai] of KAMUS_PENGGANTIAN_SANTAI.frasaFormal) {
      hasil = gantiKataBatas(hasil, kaku, santai);
    }
  }

  // 2. Hilangkan kata kaku berulang ('tersebut', 'merupakan', 'adalah') pada kalimat lisan
  if (tingkatSantai >= 35 && gaya !== 'hangat-orang-tua') {
    for (const k of KAMUS_PENGGANTIAN_SANTAI.hapusKaku) {
      if (k === 'adalah' && /\badalah\s+[A-Z]/.test(hasil)) continue;
      const aman = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      hasil = hasil.replace(new RegExp(`\\s+\\b${aman}\\b(?=\\s)`, 'gi'), '');
    }
  }

  // 3. Penggantian kosakata formal -> lisan proporsional dengan slider Tingkat Santai
  const batasKata = Math.ceil((tingkatSantai / 100) * KAMUS_PENGGANTIAN_SANTAI.kataUmum.length);
  const daftarKata = KAMUS_PENGGANTIAN_SANTAI.kataUmum.slice(0, batasKata);
  if (gaya !== 'hangat-orang-tua') {
    for (const [formal, lisan] of daftarKata) {
      hasil = gantiKataBatas(hasil, formal, lisan);
    }
  }

  // 4. Penyesuaian logat / gaya khas (Gaul Jakarta, Jawa, Sunda, Bocah, Hangat Orang Tua)
  const cfgLogat = PENYESUAIAN_LOGAT[gaya];
  if (cfgLogat) {
    for (const [awal, ganti] of cfgLogat.gantiKata) {
      hasil = gantiKataBatas(hasil, awal, ganti);
    }
  }

  // 5. Pecah kalimat terlalu panjang & sisipkan partikel alami secukupnya
  const partikelGabung = cfgLogat?.partikel || profil.akhiran || ['kok', 'nih', 'ya'];
  const kalimatArr = hasil.split(/(?<=[.!?])\s+/).filter(Boolean);
  const kalimatLisan = kalimatArr.map((kal, idx) => {
    // Sisip jeda koma alami bila kalimat panjang (>14 kata) tanpa koma
    let k = kal.trim();
    const kata = k.split(/\s+/);
    if (kata.length > 14 && !k.includes(',')) {
      const titikPotong = Math.min(8, Math.floor(kata.length / 2));
      k = `${kata.slice(0, titikPotong).join(' ')}, ${kata.slice(titikPotong).join(' ')}`;
    }
    return sisipkanPartikelAlami(k, partikelGabung, idx, tingkatSantai);
  });

  hasil = kalimatLisan.join(' ').replace(/\s+([,.!?])/g, '$1').replace(/\s+/g, ' ').trim();
  return hasil;
}

export async function polesGayaBahasaLisan(teks, opsi = {}) {
  const asli = String(teks || '').trim();
  if (!asli) return { asli: '', lisan: '', sumber: 'lokal', gaya: opsi.gaya || 'santai' };
  const gaya = opsi.gaya || 'santai';
  const tingkatSantai = Math.max(0, Math.min(100, Number(opsi.tingkatSantai ?? 75)));
  const lisanLokal = ubahGayaBahasaLisan(asli, { ...opsi, gaya, tingkatSantai });

  if (!cekApakahModeDemo() && opsi.gunakanAI !== false) {
    try {
      const infoGaya = DAFTAR_GAYA_BAHASA.find((g) => g.id === gaya);
      const res = await panggilAI({
        sistem:
          'Ubah naskah video pendek bahasa Indonesia formal menjadi bahasa lisan yang terdengar seperti orang Indonesia mengobrol santai. Pertahankan semua fakta, angka, nama tokoh, dan ajakan bertindak (CTA). Keluarkan JSON {"hasil":"...","catatan":"..."}.',
        pengguna: `Gaya: ${infoGaya?.nama || gaya}. Tingkat santai: ${tingkatSantai}%. Profil bicara: ${opsi.profilTokoh || 'narator'}.\nTeks asli: ${asli}`,
        format: 'pemoles-naskah',
        konteks: { teks: asli, gaya }
      });
      if (res?.data?.hasil && !res.modeDemo) {
        return {
          asli,
          lisan: res.data.hasil.trim(),
          catatan: res.data.catatan || 'Dipoles dengan AI menjaga makna dan ritme bicara.',
          sumber: 'ai',
          gaya,
          tingkatSantai
        };
      }
    } catch {
      // Jatuh ke pengolah lisan lokal
    }
  }

  return {
    asli,
    lisan: lisanLokal,
    catatan:
      gaya === 'baku'
        ? 'Mempertahankan struktur baku yang bersih untuk narasi resmi.'
        : 'Konektor buku pelajaran dihapus dan diganti kosakata lisan + partikel alami.',
    sumber: 'lokal',
    gaya,
    tingkatSantai
  };
}

export function bandingkanAsliDanLisan(teks, opsi = {}) {
  const asli = String(teks || '').trim();
  const lisan = ubahGayaBahasaLisan(asli, opsi);
  return {
    asli,
    lisan,
    berubah: asli !== lisan,
    gaya: opsi.gaya || 'santai',
    tingkatSantai: Math.max(0, Math.min(100, Number(opsi.tingkatSantai ?? 75)))
  };
}
