// Penerjemah Naskah Kontekstual & Dubbing (12 Bahasa, Glosarium Terkunci, Cek Balik, Alternatif Ragu, & Penyesuaian Durasi)
import {
  DAFTAR_BAHASA_PENERJEMAH,
  IDIOM_PADANAN,
  KAMUS_TERJEMAHAN_LOKAL
} from '../../data/gaya-bahasa.js';
import { estimasiDurasiNarasi } from './pustaka.js';
import { panggilAI, cekApakahModeDemo } from '../ai.js';

export { DAFTAR_BAHASA_PENERJEMAH };

export function ambilInfoBahasa(bahasaId) {
  return (
    DAFTAR_BAHASA_PENERJEMAH.find(
      (b) => b.id.toLowerCase() === String(bahasaId || '').toLowerCase() || b.nama.toLowerCase() === String(bahasaId || '').toLowerCase()
    ) || DAFTAR_BAHASA_PENERJEMAH[1]
  );
}

// Parse input glosarium baik dari array objek [{istilah, padanan}] maupun teks "Kirana=Kirana"
export function parseGlosariumProyek(glosariumInput) {
  const peta = [];
  if (Array.isArray(glosariumInput)) {
    for (const g of glosariumInput) {
      const istilah = String(g?.istilah || '').trim();
      const padanan = String(g?.padanan || istilah).trim();
      if (istilah) peta.push({ istilah, padanan });
    }
    return peta;
  }
  if (typeof glosariumInput === 'string') {
    for (const baris of glosariumInput.split(/\n+/)) {
      const t = baris.trim();
      if (!t) continue;
      const [kiri, kanan] = t.split('=').map((x) => x.trim());
      if (kiri) peta.push({ istilah: kiri, padanan: kanan || kiri });
    }
    return peta;
  }
  if (glosariumInput && typeof glosariumInput === 'object') {
    for (const [k, v] of Object.entries(glosariumInput)) {
      if (k.trim()) peta.push({ istilah: k.trim(), padanan: String(v || k).trim() });
    }
  }
  return peta;
}

function kunciIstilahGlosarium(teks, glosariumList) {
  let out = String(teks || '');
  const tokenMap = [];
  // Urutkan dari yang terpanjang agar frasa majemuk tidak tertimpa kata tunggal
  const terurut = [...glosariumList].sort((a, b) => b.istilah.length - a.istilah.length);
  terurut.forEach((g, idx) => {
    const aman = g.istilah.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`\\b${aman}\\b`, 'gi');
    const token = `__GLOS_${idx}__`;
    if (re.test(out)) {
      out = out.replace(re, token);
      tokenMap.push({ token, padanan: g.padanan, istilah: g.istilah });
    }
  });
  return { teksBertoken: out, tokenMap };
}

function pulihkanIstilahGlosarium(teks, tokenMap) {
  let out = String(teks || '');
  for (const t of tokenMap) {
    out = out.replace(new RegExp(t.token, 'g'), t.padanan);
  }
  return out;
}

function ambilKamusBahasa(bahasaId, tingkatTutur) {
  if (bahasaId === 'Jawa') {
    const mode = tingkatTutur === 'krama' ? 'krama' : 'ngoko';
    return KAMUS_TERJEMAHAN_LOKAL.Jawa[mode] || {};
  }
  if (bahasaId === 'Sunda') {
    const mode = tingkatTutur === 'lemes' ? 'lemes' : 'loma';
    return KAMUS_TERJEMAHAN_LOKAL.Sunda[mode] || {};
  }
  return KAMUS_TERJEMAHAN_LOKAL[bahasaId] || {};
}

function ambilPadananIdiom(idiomItem, bahasaId, tingkatTutur) {
  const val = idiomItem[bahasaId];
  if (!val) return null;
  if (typeof val === 'string') return val;
  if (bahasaId === 'Jawa') return val[tingkatTutur === 'krama' ? 'krama' : 'ngoko'] || val.ngoko;
  if (bahasaId === 'Sunda') return val[tingkatTutur === 'lemes' ? 'lemes' : 'loma'] || val.loma;
  return null;
}

function terapkanGayaPadaHasil(teks, bahasaId, gayaTerjemahan, tingkatTutur) {
  let out = teks.trim();
  if (!out) return out;
  if (gayaTerjemahan === 'santai') {
    if (bahasaId === 'Jawa' && tingkatTutur !== 'krama' && !/\b(lho|kok|rek)\b/i.test(out)) {
      out = out.replace(/([.!?])?$/, ' lho$1');
    } else if (bahasaId === 'Sunda' && tingkatTutur !== 'lemes' && !/\b(atuh|euy|mah)\b/i.test(out)) {
      out = out.replace(/([.!?])?$/, ' atuh$1');
    } else if (bahasaId === 'Betawi' && !/\b(dah|nih|nye)\b/i.test(out)) {
      out = out.replace(/([.!?])?$/, ' dah$1');
    } else if (bahasaId === 'Indonesia') {
      out = out.replace(/\btidak\b/gi, 'nggak').replace(/\bsudah\b/gi, 'udah');
    }
  } else if (gayaTerjemahan === 'setia') {
    if (bahasaId === 'Indonesia') {
      out = out.replace(/\bnggak\b/gi, 'tidak').replace(/\budah\b/gi, 'sudah');
    }
  }
  return out.replace(/\s+/g, ' ').trim();
}

function terjemahkanBarisLokal(kalimatAsli, { bahasaId, tingkatTutur, gayaTerjemahan, glosariumList }) {
  const { teksBertoken, tokenMap } = kunciIstilahGlosarium(kalimatAsli, glosariumList);
  let kerja = teksBertoken;
  const catatanIdiom = [];

  if (bahasaId === 'Indonesia') {
    const hasil = pulihkanIstilahGlosarium(
      terapkanGayaPadaHasil(kerja, bahasaId, gayaTerjemahan, tingkatTutur),
      tokenMap
    );
    return { teks: hasil, alternatif: [hasil], ragu: false, alasanRagu: '', catatanIdiom };
  }

  // 1. Terjemahkan idiom terlebih dahulu supaya tidak diterjemahkan kata-per-kata
  for (const idm of IDIOM_PADANAN) {
    const aman = idm.frasaId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`\\b${aman}\\b`, 'gi');
    const padanan = ambilPadananIdiom(idm, bahasaId, tingkatTutur);
    if (padanan && re.test(kerja)) {
      kerja = kerja.replace(re, padanan);
      catatanIdiom.push(`"${idm.frasaId}" -> "${padanan}"`);
    }
  }

  // 2. Terjemahan kata per kata memakai kamus & hitung rasio cakupan untuk menandai kalimat "ragu"
  const kamus = ambilKamusBahasa(bahasaId, tingkatTutur);
  const bagian = kerja.split(/(\s+|[,.!?;:"'()]+)/);
  let totalKataIsi = 0;
  let kataDikenali = 0;

  const hasilBagian = bagian.map((tok) => {
    if (!tok || /^(\s+|[,.!?;:"'()]+)$/.test(tok) || /^__GLOS_\d+__$/.test(tok)) {
      return tok;
    }
    const rendah = tok.toLowerCase();
    // Jangan tandai angka atau kata pendek yang sudah berasal dari idiom
    if (/^\d+$/.test(rendah)) return tok;
    totalKataIsi++;
    if (kamus[rendah]) {
      kataDikenali++;
      const padan = kamus[rendah];
      return tok[0] === tok[0].toUpperCase() ? padan[0].toUpperCase() + padan.slice(1) : padan;
    }
    return tok;
  });

  let hasil = pulihkanIstilahGlosarium(hasilBagian.join(''), tokenMap);
  hasil = terapkanGayaPadaHasil(hasil, bahasaId, gayaTerjemahan, tingkatTutur);

  const cakupan = totalKataIsi > 0 ? kataDikenali / totalKataIsi : 1;
  const ragu = cakupan < 0.45 && totalKataIsi >= 4;
  const alasanRagu = ragu
    ? `Kamus lokal mengenali ${Math.round(cakupan * 100)}% kata. Tinjau ulang istilah khusus atau aktifkan AI.`
    : '';

  // 3. Buat 2-3 alternatif terjemahan (Setia, Natural, Ringkas)
  const alt1 = hasil;
  const alt2 = pulihkanIstilahGlosarium(
    terapkanGayaPadaHasil(hasilBagian.join(''), bahasaId, gayaTerjemahan === 'setia' ? 'natural' : 'setia', tingkatTutur),
    tokenMap
  );
  const kataRingkas = hasil.split(/\s+/);
  const alt3 =
    kataRingkas.length > 8
      ? `${kataRingkas.slice(0, Math.max(5, kataRingkas.length - 3)).join(' ').replace(/[,;:\-]+$/, '')}.`
      : hasil;

  const alternatif = Array.from(new Set([alt1, alt2, alt3].filter(Boolean)));
  return { teks: hasil, alternatif, ragu, alasanRagu, catatanIdiom };
}

// Padatkan kalimat dubbing bila perkiraan waktu baca melebihi durasi adegan
export function sesuaikanDurasiDubbing(teksTerjemahan, durasiTargetDetik = 5, rate = 1.0) {
  const teks = String(teksTerjemahan || '').trim();
  const durasiTarget = Math.max(1.5, Number(durasiTargetDetik || 5));
  const est = estimasiDurasiNarasi(teks, rate);
  const perluDipadatkan = est > durasiTarget * 1.05;

  if (!perluDipadatkan) {
    return {
      perluDipadatkan: false,
      estimasiDetik: est,
      durasiTarget,
      teksPadat: teks,
      rasioKecepatan: Number((est / durasiTarget).toFixed(2))
    };
  }

  // Padatkan tanpa membuang inti makna (hapus kata sisipan umum & batasi jumlah kata)
  const maksKata = Math.max(4, Math.floor(durasiTarget * 2.4));
  const kata = teks
    .replace(/\b(sebenarnya|pada dasarnya|actually|basically|really|very|banget|sih|lho|atuh)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const padat =
    kata.length <= maksKata
      ? kata.join(' ')
      : `${kata.slice(0, maksKata).join(' ').replace(/[,;:\-]+$/, '')}.`;

  return {
    perluDipadatkan: true,
    estimasiDetik: est,
    durasiTarget,
    teksPadat: padat,
    estimasiPadatDetik: estimasiDurasiNarasi(padat, rate),
    rasioKecepatan: Number((est / durasiTarget).toFixed(2))
  };
}

// Cek Balik: terjemahkan balik secara ringkas ke Indonesia & tandai bila ada penyimpangan makna/istilah/negasi
export function cekBalikTerjemahan(teksAsli, teksTerjemahan, bahasaId, glosariumList = []) {
  const asli = String(teksAsli || '').trim();
  const terjemah = String(teksTerjemahan || '').trim();
  if (!terjemah) {
    return { ringkasIndonesia: '', sesuaiMakna: false, catatan: 'Hasil terjemahan masih kosong.' };
  }

  // Bangun kamus balik dari semua kamus target
  const kamusTarget = {
    ...(KAMUS_TERJEMAHAN_LOKAL[bahasaId]?.ngoko || {}),
    ...(KAMUS_TERJEMAHAN_LOKAL[bahasaId]?.krama || {}),
    ...(KAMUS_TERJEMAHAN_LOKAL[bahasaId]?.loma || {}),
    ...(KAMUS_TERJEMAHAN_LOKAL[bahasaId]?.lemes || {}),
    ...(typeof KAMUS_TERJEMAHAN_LOKAL[bahasaId] === 'object' && !KAMUS_TERJEMAHAN_LOKAL[bahasaId]?.ngoko && !KAMUS_TERJEMAHAN_LOKAL[bahasaId]?.loma
      ? KAMUS_TERJEMAHAN_LOKAL[bahasaId]
      : {})
  };

  const kamusBalik = {};
  for (const [idKata, asingKata] of Object.entries(kamusTarget)) {
    if (typeof asingKata === 'string') {
      kamusBalik[asingKata.toLowerCase()] = idKata;
    }
  }

  const kataTerjemah = terjemah.split(/\s+/);
  const balikKata = kataTerjemah.map((w) => {
    const bersih = w.replace(/[,.!?;:"'()]/g, '').toLowerCase();
    return kamusBalik[bersih] || w;
  });
  const ringkasIndonesia = balikKata.join(' ');

  // Cek konsistensi negasi & glosarium
  const adaNegasiAsli = /\b(tidak|nggak|bukan|jangan|belum)\b/i.test(asli);
  const adaNegasiTerjemah = /\b(not|no|don't|ora|mboten|teu|henteu|sing|indak|ndak|kagak|nai|bù|aniyo|la|jangan)\b/i.test(terjemah);
  const negasiAman = !adaNegasiAsli || adaNegasiTerjemah;

  const glosHilang = glosariumList
    .filter((g) => new RegExp(`\\b${g.istilah.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(asli))
    .filter((g) => !new RegExp(`\\b${g.padanan.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(terjemah));

  const rasioPanjang = terjemah.length / Math.max(1, asli.length);
  const panjangWajar = rasioPanjang >= 0.35 && rasioPanjang <= 2.6;
  const sesuaiMakna = negasiAman && glosHilang.length === 0 && panjangWajar;

  let catatan = 'Makna inti, negasi, dan istilah kunci tampak konsisten.';
  if (!negasiAman) catatan = 'Perhatian: kalimat asli mengandung penyangkalan (tidak/jangan) yang tidak terlihat di hasil.';
  else if (glosHilang.length > 0) catatan = `Istilah glosarium belum muncul: ${glosHilang.map((g) => g.padanan).join(', ')}.`;
  else if (!panjangWajar) catatan = 'Panjang terjemahan terlalu berbeda dari teks asli — periksa ulang.';

  return { ringkasIndonesia, sesuaiMakna, catatan };
}

export async function terjemahkanNaskahKontekstual(barisList = [], opsi = {}) {
  const infoBahasa = ambilInfoBahasa(opsi.bahasaTarget || 'Inggris');
  const tingkatTutur = opsi.tingkatTutur || (infoBahasa.id === 'Jawa' ? 'ngoko' : infoBahasa.id === 'Sunda' ? 'loma' : 'umum');
  const gayaTerjemahan = opsi.gayaTerjemahan || 'natural'; // setia | natural | santai
  const glosariumList = parseGlosariumProyek(opsi.glosarium);
  const durasiAdegan = Array.isArray(opsi.durasiAdegan) ? opsi.durasiAdegan : [];

  const barisBersih = (Array.isArray(barisList) ? barisList : String(barisList || '').split('\n'))
    .map((s) => String(s || '').trim())
    .filter(Boolean);

  if (!barisBersih.length) {
    return {
      bahasa: infoBahasa,
      tingkatTutur,
      gayaTerjemahan,
      modeCadanganLokal: true,
      pemberitahuanAkurasi: 'Belum ada baris teks untuk diterjemahkan.',
      hasil: []
    };
  }

  let hasilAI = null;
  let modeCadanganLokal = true;

  // Gunakan AI jika terkonfigurasi & tidak dalam Mode Demo
  if (!cekApakahModeDemo() && opsi.gunakanAI !== false) {
    try {
      const konteksGlos = glosariumList.map((g) => `${g.istilah} = ${g.padanan}`).join(', ');
      const res = await panggilAI({
        sistem: `Kamu adalah penerjemah naskah video pendek berstandar penyiaran. Terjemahkan SELURUH naskah agar konsisten konteks antar-adegan. Bahasa target: ${infoBahasa.nama}${infoBahasa.adaTingkatTutur ? ` (tingkat tutur: ${tingkatTutur})` : ''}. Gaya terjemahan: ${gayaTerjemahan}. Pertahankan idiom secara alami, jangan terjemahkan kata per kata. Glosarium terkunci: ${konteksGlos || 'tidak ada'}. Keluarkan JSON {"terjemahan":[{"teks","alternatif":[],"ragu":false,"alasanRagu":"","cekBalik":""}]}.`,
        pengguna: JSON.stringify(barisBersih),
        format: 'terjemahan',
        konteks: {
          bahasaTarget: infoBahasa.id,
          scenes: barisBersih.map((n, i) => ({ id: `s_${i}`, narasi: n }))
        }
      });
      if (!res.modeDemo && Array.isArray(res.data?.terjemahan)) {
        hasilAI = res.data.terjemahan;
        modeCadanganLokal = false;
      }
    } catch {
      hasilAI = null;
      modeCadanganLokal = true;
    }
  }

  const hasil = barisBersih.map((sumber, idx) => {
    const aiItem = hasilAI?.[idx];
    const lokal = terjemahkanBarisLokal(sumber, {
      bahasaId: infoBahasa.id,
      tingkatTutur,
      gayaTerjemahan,
      glosariumList
    });

    const teksUtama = aiItem?.teks || lokal.teks;
    const alternatif = Array.isArray(aiItem?.alternatif) && aiItem.alternatif.length ? aiItem.alternatif : lokal.alternatif;
    const durTarget = Number(durasiAdegan[idx] || 5);
    const fitDub = sesuaikanDurasiDubbing(teksUtama, durTarget);
    const cekBalik = cekBalikTerjemahan(sumber, teksUtama, infoBahasa.id, glosariumList);
    if (aiItem?.cekBalik) cekBalik.ringkasIndonesia = aiItem.cekBalik;

    return {
      id: `dub_${idx + 1}`,
      sumber,
      teks: teksUtama,
      alternatif,
      ragu: typeof aiItem?.ragu === 'boolean' ? aiItem.ragu : lokal.ragu,
      alasanRagu: aiItem?.alasanRagu || lokal.alasanRagu,
      catatanIdiom: lokal.catatanIdiom,
      ...fitDub,
      cekBalik
    };
  });

  return {
    bahasa: infoBahasa,
    tingkatTutur,
    gayaTerjemahan,
    modeCadanganLokal,
    pemberitahuanAkurasi: modeCadanganLokal
      ? 'Menggunakan kamus & idiom lokal karena AI belum diaktifkan — periksa baris bertanda "Ragu" atau sunting langsung sebelum dubbing.'
      : 'Diterjemahkan secara kontekstual lintas adegan dengan AI & Glosarium Proyek.',
    hasil
  };
}
