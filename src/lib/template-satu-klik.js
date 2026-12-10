// Logika Generik Alur Satu Klik & Penyesuaian Durasi 100% Lokal di Browser
// Data template disimpan terpisah di ../data/template-satu-klik.js agar menambah template cukup menambah satu objek data.
import { TEMPLATE_PRESET_SATU_KLIK, PETA_LATAR_PENGGANTI_SEMENTARA } from '../data/template-satu-klik.js';
import { normalisasiKarakterModular } from './tokoh/preset-karakter.js';
import { ambilGaya } from './gaya.js';
import { normalisasiLatarMenurutPreset, ambilPetaSlotUntukLatar } from './latar/preset-adegan.js';
import { migrasiProyek, buatId } from './proyek.js';
import { estimasiDurasiNarasi, ambilPresetSuara, petakanTokohKeSuara } from './suara/pustaka.js';
import { ubahGayaBahasaLisan } from './suara/gaya-bahasa.js';
import { ambilTrackMusik, pilihkanMusikOtomatis } from './musik/pustaka.js';
import {
  normalisasiKualitasVideo,
  KUALITAS_STANDAR
} from './preset-kualitas.js';
import {
  isiSuaraTemplateOtomatis
} from './suara/pustaka-permanen.js';

import { PRESET_LATAR } from './latar/preset-latar.js';
import { ambilSpecPresetBaru } from './latar/mesin-preset-baru.js';
import { muatTataLetakPengguna } from './latar/tata-letak-pengguna.js';
import { sesuaikanDurasiGerakanKeAdegan } from './tokoh/animasi-aksi.js';

export { TEMPLATE_PRESET_SATU_KLIK, PETA_LATAR_PENGGANTI_SEMENTARA };

export const EKSPRESI_DASAR_SATU_KLIK = ['netral', 'senang', 'sedih', 'kaget'];

export const FILTER_DURASI_SATU_KLIK = [
  { id: 'semua', label: 'Semua' },
  { id: 'pendek', label: 'Pendek (sampai 1 menit)' },
  { id: 'sedang', label: 'Sedang (1,5 sampai 2,5 menit)' },
  { id: 'panjang', label: 'Panjang (3 menit ke atas)' }
];

export const FILTER_GENRE_SATU_KLIK = [
  { id: 'semua', label: 'Semua Genre' },
  { id: 'drama', label: 'Drama' },
  { id: 'komedi', label: 'Komedi' },
  { id: 'fantasi', label: 'Fantasi' },
  { id: 'petualangan', label: 'Petualangan' },
  { id: 'edukasi', label: 'Edukasi' },
  { id: 'reflektif', label: 'Reflektif' }
];

export function formatDurasiLabel(durasiDetik) {
  const d = Number(durasiDetik || 0);
  if (d < 60) return `${d} detik`;
  const menit = d / 60;
  const teks = Number.isInteger(menit)
    ? String(menit)
    : menit.toFixed(1).replace('.', ',').replace(/,0$/, '');
  return `${teks} menit`;
}

export function deskripsiSatuKalimat(tpl) {
  const raw = String(tpl?.premis || '').trim();
  if (!raw) return '';
  const kalimatPertama = raw.split(/(?<=[.!?])\s+/)[0] || raw;
  return /[.!?]$/.test(kalimatPertama) ? kalimatPertama : `${kalimatPertama}.`;
}

export function cocokGenreTemplate(tpl, genreFilter = 'semua') {
  const g = String(genreFilter || 'semua').trim().toLowerCase();
  if (!g || g === 'semua') return true;
  const tplGenre = String(tpl?.genre || '').toLowerCase();
  if (tplGenre.includes(g)) return true;
  if (g === 'komedi' && tplGenre.includes('fabel')) return true;
  return false;
}

export function filterTemplateSatuKlik(daftar = TEMPLATE_PRESET_SATU_KLIK, kategori = 'semua', genre = 'semua') {
  let list = Array.isArray(daftar) ? daftar : [];
  let durasiFilter = kategori;
  let genreFilter = genre;
  if (kategori && typeof kategori === 'object') {
    durasiFilter = kategori.durasi || 'semua';
    genreFilter = kategori.genre || 'semua';
  }
  if (durasiFilter === 'pendek') list = list.filter((t) => Number(t.durasiDetik) <= 60);
  else if (durasiFilter === 'sedang') list = list.filter((t) => Number(t.durasiDetik) >= 90 && Number(t.durasiDetik) <= 150);
  else if (durasiFilter === 'panjang') list = list.filter((t) => Number(t.durasiDetik) >= 180);

  if (genreFilter && genreFilter !== 'semua') {
    list = list.filter((t) => cocokGenreTemplate(t, genreFilter));
  }
  return list;
}

export function ambilTemplateSatuKlik(id) {
  return TEMPLATE_PRESET_SATU_KLIK.find((t) => t.id === id) || TEMPLATE_PRESET_SATU_KLIK[0];
}

// Memecah deskripsi tokoh berbasis koma di luar tanda kurung
export function parseDaftarTokohTeks(tokohTeks = '') {
  const teks = String(tokohTeks || '').trim().replace(/\.$/, '');
  if (!teks) return [];

  const bagian = [];
  let buf = '';
  let kedalamanKurung = 0;
  for (const ch of teks) {
    if (ch === '(') kedalamanKurung++;
    else if (ch === ')' && kedalamanKurung > 0) kedalamanKurung--;
    if (ch === ',' && kedalamanKurung === 0) {
      if (buf.trim()) bagian.push(buf.trim());
      buf = '';
    } else {
      buf += ch;
    }
  }
  if (buf.trim()) bagian.push(buf.trim());

  return bagian.map((entri, idx) => {
    const cocokKurung = entri.match(/^([^(]+)\(([^)]+)\)(.*)$/);
    const kepala = (cocokKurung ? cocokKurung[1] : entri).trim();
    const isiKurung = (cocokKurung ? cocokKurung[2] : '').trim();
    const sisa = (cocokKurung ? cocokKurung[3] : '').trim();

    let nama = '';
    const cocokBernama = kepala.match(/bernama\s+([A-Z][\w'-]*(?:\s+[A-Z][\w'-]*)*)/i);
    if (cocokBernama) {
      nama = cocokBernama[1].trim();
    } else {
      const cocokCucu = kepala.match(/cucunya\s+([A-Z][\w'-]*(?:\s+[A-Z][\w'-]*)*)/i);
      if (cocokCucu) {
        nama = cocokCucu[1].trim();
      } else {
        const kataKapital = kepala.match(/^(?:(?:Bu|Pak|Pakde|Bude|Mas|Mbak|Bang)\s+)?[A-Z][\w'-]*(?:\s+[A-Z][\w'-]*)*/);
        if (kataKapital) {
          nama = kataKapital[0].trim();
        } else {
          const duaKata = kepala.split(/\s+/).slice(0, 2).join(' ');
          nama = duaKata ? duaKata[0].toUpperCase() + duaKata.slice(1) : `Tokoh ${idx + 1}`;
        }
      }
    }

    const deskripsi = [isiKurung, sisa].filter(Boolean).join(', ') || kepala;
    return {
      nama,
      deskripsi,
      teksPenuh: entri
    };
  });
}

const KAMUS_WARNA_INDONESIA = [
  ['kuning aspal', '#F59E0B'],
  ['kuning lampu minyak', '#F6C85F'],
  ['kuning emas', '#FACC15'],
  ['kuning', '#F6C85F'],
  ['merah lampu', '#E5484D'],
  ['merah', '#E4572E'],
  ['hijau neon', '#22C55E'],
  ['hijau muda', '#86EFAC'],
  ['hijau', '#2A9D8F'],
  ['abu kota', '#64748B'],
  ['abu-abu', '#64748B'],
  ['biru malam', '#1E293B'],
  ['biru langit pagi', '#7DD3FC'],
  ['biru langit', '#7DD3FC'],
  ['biru', '#235699'],
  ['putih kertas', '#FFFDF7'],
  ['putih', '#F8FAFC'],
  ['ungu lembut', '#A855F7'],
  ['ungu', '#7C3AED'],
  ['cokelat tanah', '#92400E'],
  ['cokelat', '#8C4A27'],
  ['oranye', '#EA580C'],
  ['jingga', '#F97316'],
  ['hitam', '#1E293B'],
  ['emas', '#F6C85F']
];

function cariHexDariFrasaWarna(frasa = '') {
  const low = String(frasa || '').toLowerCase();
  for (const [kunci, hex] of KAMUS_WARNA_INDONESIA) {
    if (low.includes(kunci)) return hex;
  }
  return '#1F7A8C';
}

export function parsePaletWarna(paletTeks = '') {
  const segmen = String(paletTeks || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  let progresAwal = null;
  let progresAkhir = null;
  const daftarWarna = [];

  for (const seg of segmen) {
    const cocokTransisi = seg.match(/(.+?)\s+berubah\s+ke\s+(.+)/i);
    if (cocokTransisi) {
      const wAwal = cariHexDariFrasaWarna(cocokTransisi[1]);
      const wAkhir = cariHexDariFrasaWarna(cocokTransisi[2]);
      progresAwal = wAwal;
      progresAkhir = wAkhir;
      daftarWarna.push({ nama: cocokTransisi[1].trim(), hex: wAwal });
      daftarWarna.push({ nama: cocokTransisi[2].trim(), hex: wAkhir });
    } else {
      daftarWarna.push({ nama: seg, hex: cariHexDariFrasaWarna(seg) });
    }
  }

  if (daftarWarna.length === 0) {
    daftarWarna.push(
      { nama: 'krem hangat', hex: '#FBF6EC' },
      { nama: 'terakota', hex: '#E4572E' },
      { nama: 'tosca', hex: '#1F7A8C' },
      { nama: 'kuning cerah', hex: '#F6C85F' }
    );
  }

  const gelap = daftarWarna.find((w) => /malam|abu|gelap|hitam|cokelat/.test(w.nama.toLowerCase()));
  const terang = daftarWarna.find((w) => /putih|langit|muda|krem/.test(w.nama.toLowerCase()));
  const aksenList = daftarWarna.filter((w) => w !== gelap && w !== terang);

  return {
    daftarWarna,
    progresAwal,
    progresAkhir,
    latar: gelap?.hex || terang?.hex || daftarWarna[0].hex,
    permukaan: terang?.hex || '#FFFDF7',
    utama: aksenList[0]?.hex || daftarWarna[0].hex,
    sekunder: aksenList[1]?.hex || daftarWarna[Math.min(1, daftarWarna.length - 1)].hex,
    sorot: aksenList[2]?.hex || daftarWarna[Math.min(2, daftarWarna.length - 1)].hex,
    garis: '#231F1C'
  };
}

// Ringkas narasi otomatis agar nyaman di laju ~2,5 kata per detik tanpa mempercepat suara
export function ringkasNarasiOtomatis(teks, maksDetikBicara) {
  const kata = String(teks || '').trim().split(/\s+/).filter(Boolean);
  const maksKata = Math.max(4, Math.floor(Number(maksDetikBicara || 4) * 2.5));
  if (kata.length <= maksKata) return kata.join(' ');

  // Coba potong di batas kalimat terdekat yang masih muat
  const kalimatList = String(teks || '').trim().split(/(?<=[.!?])\s+/);
  const terpilih = [];
  let jml = 0;
  for (const k of kalimatList) {
    const pj = k.split(/\s+/).filter(Boolean).length;
    if (jml + pj <= maksKata) {
      terpilih.push(k);
      jml += pj;
    } else {
      break;
    }
  }
  if (terpilih.length > 0 && jml >= Math.min(4, maksKata)) {
    return terpilih.join(' ');
  }

  const potong = kata.slice(0, maksKata).join(' ').replace(/[,;:\-]+$/, '');
  return /[.!?]$/.test(potong) ? potong : `${potong}.`;
}

function distribusikanDurasiAdegan(totalDetik, jumlahAdegan) {
  const dasar = Math.floor(totalDetik / jumlahAdegan);
  let sisa = totalDetik - dasar * jumlahAdegan;
  const hasil = [];
  for (let i = 0; i < jumlahAdegan; i++) {
    const tambah = sisa > 0 ? 1 : 0;
    if (sisa > 0) sisa--;
    hasil.push(dasar + tambah);
  }
  return hasil;
}

export function hitungJumlahAdeganDariTemplate(tpl) {
  if (Array.isArray(tpl?.rincianAdegan) && tpl.rincianAdegan.length > 0) {
    return tpl.rincianAdegan.length;
  }
  const cocok = String(tpl?.strukturAdegan || '').match(/(\d+)\s*adegan/i);
  if (cocok) return Math.max(3, Number(cocok[1]));
  const dur = Math.max(30, Number(tpl?.durasiDetik || 60));
  return Math.max(3, Math.round(dur / 12));
}

function tentukanEkspresiAdegan(teksGabung = '') {
  const low = teksGabung.toLowerCase();
  if (/panik|kaget|jatuh|kejut|tiba-tiba|hilang|terkejut|ajaib/.test(low)) return 'kaget';
  if (/sedih|rindu|menangis|haru|emosional|sunyi|sepi|takut/.test(low)) return 'sedih';
  if (/tawa|tertawa|senyum|lega|geli|bahagia|hangat|gotong royong|ceria|menang|rayakan/.test(low)) return 'senang';
  return 'netral';
}

export function petakanGayaGerakTemplate(gayaGerakTeks = '', namaTokoh = '') {
  const raw = String(gayaGerakTeks || '').toLowerCase();
  const nama = String(namaTokoh || '').toLowerCase();
  if (!raw) return 'realistis';
  if (raw.includes('bayangan') && raw.includes('kaku')) {
    if (nama.includes('bayangan') || nama.includes('gunungan')) return 'kaku-boneka';
    return 'realistis';
  }
  if (raw.includes('kaku') || raw.includes('stop-motion') || raw.includes('boneka')) return 'kaku-boneka';
  if (raw.includes('kartun') || raw.includes('lentur')) return 'kartun-lentur';
  if (raw.includes('cepat') || raw.includes('lincah')) return 'cepat-lincah';
  return 'realistis';
}

export function cekLatarTersediaDiAplikasi(idLatar = '') {
  const id = String(idLatar || '').trim().toLowerCase();
  if (!id) return false;
  return (
    PRESET_LATAR.some((p) => p.id === id) ||
    Boolean(ambilSpecPresetBaru(id)) ||
    id === 'kafe-santai' ||
    id === 'ruang-kelas'
  );
}

export function petakanLatarTemplateKePreset(idLatar = '') {
  const id = String(idLatar || '').trim().toLowerCase();
  if (!id) return null;
  if (cekLatarTersediaDiAplikasi(id)) return id;
  if (PETA_LATAR_PENGGANTI_SEMENTARA[id]) return PETA_LATAR_PENGGANTI_SEMENTARA[id];
  const cocokParsial = Object.entries(PETA_LATAR_PENGGANTI_SEMENTARA).find(([k]) => id.includes(k));
  if (cocokParsial) return cocokParsial[1];
  const cocokPreset = PRESET_LATAR.find((p) => id.includes(p.id));
  return cocokPreset ? cocokPreset.id : null;
}

export function ambilInfoLatarTemplate(tpl) {
  const latarPertama = tpl?.rincianAdegan?.[0]?.latar || tpl?.latarBawaan || '';
  const idPengganti = petakanLatarTemplateKePreset(latarPertama) || 'taman-kota';
  const presetObj = PRESET_LATAR.find((p) => p.id === idPengganti);
  const namaPengganti =
    presetObj?.nama || (idPengganti === 'kafe-santai' ? 'Kafe Santai' : idPengganti);
  const latarSementara = Boolean(
    tpl?.latarSementara || (latarPertama && !cekLatarTersediaDiAplikasi(latarPertama))
  );
  return {
    latarSementara,
    latarDiminta: String(latarPertama || ''),
    idPengganti,
    namaPengganti
  };
}

function tentukanPoseDanAksi(teksGabung = '', ekspresi = 'netral', adaDialog = false, variasiSeed = 0) {
  const low = teksGabung.toLowerCase();
  if (adaDialog) return { pose: 'bicara', aksi: variasiSeed % 2 === 1 ? 'melambai' : 'bicara' };
  if (/berlari|berlarian|terbang|meluncur/.test(low)) return { pose: 'lari', aksi: 'lari' };
  if (/berjalan|melaju|mengalir|mencari|masuk|pulang|membajak|mendorong/.test(low)) {
    return { pose: 'jalan', aksi: /mendorong/.test(low) ? 'mendorong' : 'jalan' };
  }
  if (/mengetik|ponsel|hp/.test(low)) return { pose: 'mengetik', aksi: 'mengetik' };
  if (/membaca|buku/.test(low)) return { pose: 'membaca', aksi: 'membaca' };
  if (/makan|minum|kuah/.test(low)) return { pose: 'duduk', aksi: 'minum' };
  if (/mengangguk|hormat/.test(low)) return { pose: 'hormat', aksi: 'mengangguk' };
  if (/merangkul|memeluk/.test(low)) return { pose: 'siap', aksi: 'memeluk' };
  if (/tepuk/.test(low)) return { pose: 'tepuk-tangan', aksi: 'tepuk-tangan' };
  if (/duduk|bangku/.test(low)) return { pose: 'duduk', aksi: 'duduk' };
  if (/lompat|loncat|jatuh|balapan/.test(low)) {
    return { pose: 'loncat', aksi: 'loncat' };
  }
  if (/menunjuk|tunjuk/.test(low)) return { pose: 'tunjuk', aksi: 'menunjuk' };
  if (ekspresi === 'senang') {
    return { pose: variasiSeed % 2 === 1 ? 'jempol' : 'melambai', aksi: 'melambai' };
  }
  if (ekspresi === 'sedih') {
    return { pose: 'berpikir', aksi: 'menunduk' };
  }
  if (ekspresi === 'kaget') {
    return { pose: 'kaget', aksi: 'kaget' };
  }
  return { pose: 'berdiri', aksi: 'idle' };
}

function pilihLatarDariVisual(deskripsiVisual = '', palet = {}, idx = 0, total = 1, rincian = null, tpl = null, latarOverride = '') {
  const low = `${deskripsiVisual || ''} ${tpl?.latarBawaan || ''}`.toLowerCase();
  const rasio = total > 1 ? idx / (total - 1) : 0;

  let preset = 'taman-kota';
  let varianWaktu = 'siang';
  const latarAsliDiminta = String(latarOverride || rincian?.latar || '').trim();

  if (latarOverride) {
    preset = petakanLatarTemplateKePreset(latarOverride) || latarOverride;
  } else if (rincian?.latar) {
    preset = petakanLatarTemplateKePreset(rincian.latar) || 'taman-kota';
  } else if (/perempatan|lampu merah|lampu berubah|kota|gang|mobil|motor|stasiun/.test(low)) {
    preset = 'kota-malam';
  } else if (/perpustakaan|rak buku|lemari|rumah|kotak jahit|kamar|jendela|wayang|batik/.test(low)) {
    preset = 'kamar-belajar-malam';
  } else if (/kelas|papan tulis|bangku sekolah/.test(low)) {
    preset = 'kelas';
  } else if (/bulan|bintang|saturnus|teleskop|angkasa/.test(low)) {
    preset = 'luar-angkasa';
  } else if (/meja makan|nasi|dapur|warung|kafe/.test(low)) {
    preset = 'kafe-santai';
  } else if (/sawah|pematang|padi|kerbau|pipit|kampung|fajar|hujan|pasar|pantai|rimba|hutan/.test(low)) {
    preset = 'taman-kota';
  }

  // Tentukan varianWaktu dari latarBawaan dan posisi adegan
  const bawaanLow = String(tpl?.latarBawaan || '').toLowerCase();
  if (/pagi\s+(?:lalu|ke)\s+senja/.test(bawaanLow)) {
    varianWaktu = rasio < 0.35 ? 'pagi' : rasio < 0.72 ? 'siang' : 'sore';
  } else if (/malam/.test(bawaanLow) || /stasiun-hujan|gang-lampion|panggung-wayang|rimba-kunang|atap-bintang/.test(latarAsliDiminta)) {
    varianWaktu = 'malam';
  } else if (/pagi/.test(bawaanLow) || /pasar-pagi|terasering-berkabut|kelas-kayu|pantai-jukung/.test(latarAsliDiminta)) {
    varianWaktu = rasio > 0.85 && bawaanLow.includes('senja') ? 'sore' : 'pagi';
  } else if (/senja|sore/.test(bawaanLow)) {
    varianWaktu = 'sore';
  } else if (/siang/.test(bawaanLow)) {
    varianWaktu = 'siang';
  } else if (/malam|gelap|lampu hangat/.test(low)) {
    varianWaktu = 'malam';
  } else if (/fajar|pagi/.test(low)) {
    varianWaktu = 'pagi';
  } else if (/senja|sore/.test(low)) {
    varianWaktu = 'sore';
  } else if (preset === 'kota-malam') {
    varianWaktu = idx === total - 1 ? 'pagi' : 'sore';
  } else if (preset === 'kamar-belajar-malam') {
    varianWaktu = /pagi|cerah/.test(low) ? 'pagi' : 'malam';
  }

  // Sesuaikan varianWaktu agar cocok dengan varian yang dimiliki latar pengganti lama (bila bukan 10 preset baru)
  if (!ambilSpecPresetBaru(preset)) {
    if (preset === 'taman-kota' && varianWaktu === 'malam') varianWaktu = 'sore';
    else if (preset === 'kota-malam' && (varianWaktu === 'pagi' || varianWaktu === 'siang')) varianWaktu = 'sore';
    else if (preset === 'kelas' && (varianWaktu === 'malam' || varianWaktu === 'sore')) varianWaktu = 'pagi';
    else if (preset === 'kamar-belajar-malam' && varianWaktu === 'siang') varianWaktu = 'pagi';
    else if (preset === 'luar-angkasa') varianWaktu = 'malam';
  }

  let cuaca = 'cerah';
  if (/hujan deras/.test(bawaanLow) || /hujan deras|hujan miring/.test(low)) cuaca = 'hujan-deras';
  else if (/gerimis|hujan/.test(bawaanLow) || /gerimis/.test(low)) cuaca = 'gerimis';
  else if (/kabut/.test(bawaanLow) || /berkabut/.test(low)) cuaca = 'kabut';

  let warnaDinding = palet.latar;
  if (palet.progresAwal && palet.progresAkhir) {
    warnaDinding = rasio < 0.45 ? palet.progresAwal : palet.progresAkhir;
  } else if (/lampu berubah hijau|hijau/.test(low) && palet.daftarWarna?.some((w) => /hijau/.test(w.nama.toLowerCase()))) {
    const hijau = palet.daftarWarna.find((w) => /hijau/.test(w.nama.toLowerCase()));
    warnaDinding = hijau?.hex || warnaDinding;
  }

  const pakaiSementara = Boolean(
    !latarOverride && (tpl?.latarSementara || (latarAsliDiminta && !cekLatarTersediaDiAplikasi(latarAsliDiminta)))
  );

  return {
    preset,
    presetAsli: latarAsliDiminta || preset,
    latarSementara: pakaiSementara,
    varianWaktu,
    cuaca,
    warnaUtama: warnaDinding,
    warnaDinding,
    warnaAksen: palet.sorot || '#F6C85F'
  };
}

function adalahArahanNarasi(teks = '') {
  const t = String(teks || '').trim();
  const kata = t.split(/\s+/).filter(Boolean);
  if (kata.length <= 14) return true;
  return /^(pengantar|penjelasan|pembukaan|penutup|pesan|narasi|dialog|humor|suasana|jawaban|penelusuran)\b/i.test(t);
}

function bersihkanFrasaArahanPenutup(petunjuk = '') {
  return String(petunjuk || '')
    .replace(/^(?:penutup satu kalimat tentang|pesan penutup tentang|jawaban penutup tentang|penutup hangat di bawah|penutup hangat tentang|penutup\s*:?)\s+/i, '')
    .trim();
}

function buatKalimatNarasiDariRincian({ tpl, rincian, idx, total, daftarTokoh, variasiSeed = 0, maksDetikBicara = 8 }) {
  const visual = String(rincian?.deskripsiVisual || '').trim().replace(/\.$/, '');
  const petunjuk = String(rincian?.narasi || '').trim().replace(/\.$/, '');
  const adeganAkhir = idx === total - 1;
  const adeganAwal = idx === 0;
  const namaUtama = daftarTokoh[0]?.nama || 'Tokoh utama';
  const namaKedua = daftarTokoh[1]?.nama || daftarTokoh[0]?.nama || 'Sahabat';

  const pembukaVariasi = [
    '',
    'Mari kita simak. ',
    'Cerita berlanjut. '
  ][variasiSeed % 3];

  const ajakanVariasi = [
    'Simpan cerita ini dan bagikan ke orang terdekatmu.',
    'Tulis pendapatmu di kolom komentar dan simpan video ini.',
    'Bagikan kisah hangat ini supaya makin banyak yang tersenyum.'
  ][variasiSeed % 3];

  const maksKataTotal = Math.max(4, Math.floor(Number(maksDetikBicara || 4) * 2.5));

  // Deteksi kutipan dialog tokoh langsung seperti "Mimi: kuahnya kurang asin, nih!"
  const cocokDialogLangsung = petunjuk.match(/^([A-Z][\w\s]{1,22}):\s*(.+)$/);
  const bukanLabelStruktur =
    cocokDialogLangsung &&
    !/^(pembuka|penutup|kenangan|narasi|dialog|pertama|permintaan)/i.test(cocokDialogLangsung[1].trim());
  if (bukanLabelStruktur) {
    const pembicara = cocokDialogLangsung[1].trim();
    const ucapan = cocokDialogLangsung[2].trim();
    const narasi = `${visual}. ${pembicara} pun bersuara, ${ucapan}`.replace(/\.\.+/g, '.').trim();
    return {
      narasi,
      dialog: [`${pembicara}: ${ucapan}`]
    };
  }

  // Jika template sudah menyediakan teks narasi panjang siap ucap, pakai langsung
  if (!adalahArahanNarasi(petunjuk)) {
    if (adeganAkhir && !/simpan|bagikan|komentar|coba|tulis/i.test(petunjuk)) {
      const ajakanKata = ajakanVariasi.split(/\s+/).filter(Boolean).length;
      const bodyDetik = Math.max(2, (maksKataTotal - ajakanKata) / 2.5);
      const bodyRingkas = ringkasNarasiOtomatis(petunjuk, bodyDetik);
      return `${bodyRingkas} ${ajakanVariasi}`.replace(/\.\.+/g, '.').trim();
    }
    return petunjuk.endsWith('.') ? petunjuk : `${petunjuk}.`;
  }

  const butuhDialog = /dialog/i.test(petunjuk) || (idx % 3 === 2 && /dialog|percakapan/i.test(tpl.gayaNarasi || '') && daftarTokoh.length >= 2);
  let narasi = '';
  const petunjukBersih = petunjuk.replace(/^(?:pembuka|penutup|kenangan)\s*:\s*/i, '').trim();

  if (adeganAwal) {
    narasi = `${pembukaVariasi}${visual}. ${petunjukBersih}.`;
  } else if (adeganAkhir) {
    const intiPenutup = bersihkanFrasaArahanPenutup(petunjukBersih);
    const bodyMentah = intiPenutup ? `${visual}. ${intiPenutup}.` : `${visual}.`;
    const ajakanKata = ajakanVariasi.split(/\s+/).filter(Boolean).length;
    const jatahKataBody = Math.max(4, maksKataTotal - ajakanKata);
    const bodyRingkas = ringkasNarasiOtomatis(bodyMentah, jatahKataBody / 2.5);
    narasi = `${bodyRingkas} ${ajakanVariasi}`;
  } else if (butuhDialog) {
    narasi = `${visual}. ${namaUtama} dan ${namaKedua} bertukar suara dalam momen penuh makna.`;
  } else {
    narasi = `${visual}. ${petunjukBersih}.`;
  }

  const dialog = butuhDialog
    ? [
        `${namaUtama}: ${visual.split(',')[0].slice(0, 48)}.`,
        `${namaKedua}: ${petunjukBersih.slice(0, 48)}.`
      ]
    : [];

  return { narasi: narasi.replace(/\.\.+/g, '.').trim(), dialog };
}

// TAHAP 1: Susun naskah lengkap dari premis & rincianAdegan template
export function bangunNaskahTemplate(tpl, opsi = {}) {
  if (!tpl || !tpl.judul) {
    throw new Error('Data template tidak lengkap untuk menyusun naskah.');
  }

  const variasiSeed = Number(opsi.variasiSeed || 0);
  const targetDurasi = Math.max(10, Number(tpl.durasiDetik || 60));
  const palet = parsePaletWarna(tpl.paletWarna);
  const daftarTokoh = parseDaftarTokohTeks(tpl.tokoh);

  let rincianSumber = Array.isArray(tpl.rincianAdegan) && tpl.rincianAdegan.length > 0
    ? [...tpl.rincianAdegan].sort((a, b) => Number(a.nomor || 0) - Number(b.nomor || 0))
    : null;

  if (!rincianSumber) {
    const jml = hitungJumlahAdeganDariTemplate(tpl);
    const durs = distribusikanDurasiAdegan(targetDurasi, jml);
    rincianSumber = durs.map((d, idx) => ({
      nomor: idx + 1,
      durasiDetik: d,
      deskripsiVisual: idx === 0 ? tpl.premis : `Lanjutan visual adegan ${idx + 1} untuk ${tpl.judul}.`,
      narasi: idx === jml - 1 ? `Penutup cerita ${tpl.judul}. Simpan dan bagikan video ini.` : `Narasi adegan ${idx + 1}.`
    }));
  }

  const jumlahAdegan = rincianSumber.length;
  const perluTigaBabak = targetDurasi >= 180;

  const scenesMeta = rincianSumber.map((rincian, idx) => {
    const dur = Math.max(2, Number(rincian.durasiDetik || 8));
    const babak = !perluTigaBabak
      ? null
      : idx < Math.ceil(jumlahAdegan * 0.3)
        ? 'Pembuka'
        : idx < Math.ceil(jumlahAdegan * 0.72)
          ? 'Konflik'
          : 'Penutup';

    // Jeda pergantian adegan penting 0,5 - 1,0 detik (lebih panjang di batas babak, pembuka, penutup, atau momen emosional/kejutan)
    const pergantianPenting =
      idx === 0 ||
      idx === jumlahAdegan - 1 ||
      (perluTigaBabak && (idx === Math.ceil(jumlahAdegan * 0.3) || idx === Math.ceil(jumlahAdegan * 0.72))) ||
      /hijau|twist|ajaib|kembali|panen|emosional|purnama/i.test(`${rincian.deskripsiVisual} ${rincian.narasi}`);
    const jedaTransisi = pergantianPenting ? 0.85 : 0.6; // berada pada rentang 0,5 - 1,0 detik

    const maksDetikBicara = Math.max(2, dur - jedaTransisi);
    const teksCalon = buatKalimatNarasiDariRincian({
      tpl,
      rincian,
      idx,
      total: jumlahAdegan,
      daftarTokoh,
      variasiSeed,
      maksDetikBicara
    });
    const narasiMentah = typeof teksCalon === 'string' ? teksCalon : teksCalon.narasi;
    const dialog = typeof teksCalon === 'string' ? [] : teksCalon.dialog;

    const gayaBahasa = opsi.gayaBahasa || tpl.gayaBahasaBawaan || 'santai';
    const narasiLisan =
      gayaBahasa && gayaBahasa !== 'baku'
        ? ubahGayaBahasaLisan(narasiMentah, { gaya: gayaBahasa, tingkatSantai: Number(opsi.tingkatSantai ?? 65) })
        : narasiMentah;
    const narasiPakai = narasiLisan.split(/\s+/).filter(Boolean).length >= 4 ? narasiLisan : narasiMentah;

    let narasi = ringkasNarasiOtomatis(narasiPakai, maksDetikBicara);
    if (idx === jumlahAdegan - 1 && !/simpan|bagikan|komentar|coba|tulis/i.test(narasi)) {
      const ctaSingkat = 'Simpan dan bagikan video ini.';
      const badanRingkas = ringkasNarasiOtomatis(narasi, Math.max(2, maksDetikBicara - 2.2));
      narasi = `${badanRingkas} ${ctaSingkat}`.replace(/\.\.+/g, '.').trim();
    }
    const estimasiBicara = estimasiDurasiNarasi(narasi, 1.0);
    const ekspresi = tentukanEkspresiAdegan(`${rincian.deskripsiVisual} ${rincian.narasi}`);
    const { pose, aksi } = tentukanPoseDanAksi(`${rincian.deskripsiVisual} ${rincian.narasi}`, ekspresi, dialog.length > 0, variasiSeed + idx);
    const latar = pilihLatarDariVisual(rincian.deskripsiVisual, palet, idx, jumlahAdegan, rincian, tpl, opsi.latarOverride || '');

    const potongLabel = String(rincian.deskripsiVisual || `Adegan ${idx + 1}`)
      .split(/[.,]/)[0]
      .trim()
      .slice(0, 34);

    return {
      urutan: Number(rincian.nomor || idx + 1),
      babak,
      judul: potongLabel,
      durasi: dur,
      jedaNapas: jedaTransisi,
      narasi,
      durasiNarasi: Math.min(maksDetikBicara, Math.max(1.8, estimasiBicara)),
      deskripsiVisual: rincian.deskripsiVisual,
      teksLayar: idx === 0 ? tpl.judul : potongLabel,
      latar,
      dialog,
      pose: [pose, ekspresi, aksi]
    };
  });

  const durasiAktual = scenesMeta.reduce((sum, s) => sum + Number(s.durasi || 0), 0);

  return {
    templateId: tpl.id,
    variasiSeed,
    gayaBahasa: opsi.gayaBahasa || tpl.gayaBahasaBawaan || 'santai',
    jumlahAdegan,
    totalDurasiTarget: targetDurasi,
    durasiAktual,
    selisihDurasi: durasiAktual - targetDurasi,
    tigaBabak: perluTigaBabak,
    palet,
    scenesMeta
  };
}

// TAHAP 2: Buat tokoh animasi SVG modular sesuai deskripsi tokoh dengan 4 ekspresi dasar (netral, senang, sedih, kaget)
export function bangunTokohTemplate(tpl, opsi = {}) {
  if (!tpl || !tpl.tokoh) {
    throw new Error('Deskripsi tokoh template tidak tersedia.');
  }

  const variasiSeed = Number(opsi.variasiSeed || 0);
  const daftar = parseDaftarTokohTeks(tpl.tokoh);
  const palet = parsePaletWarna(tpl.paletWarna);

  if (daftar.length === 0) {
    throw new Error('Tidak dapat mengenali tokoh dari deskripsi template.');
  }

  const warnaCadangan = [palet.utama, palet.sekunder, palet.sorot, '#2A9D8F', '#E4572E', '#235699'];

  return daftar.slice(0, 4).map((entri, idx) => {
    const low = `${entri.nama} ${entri.deskripsi} ${entri.teksPenuh}`.toLowerCase();

    let kepala = 'kep-bulat';
    let telinga = 'tanpa-telinga';
    let rambut = idx % 2 === 0 ? 'pendek' : 'poni';
    let mata = 'oval';
    let mulut = 'gaya-dasar';
    let badan = 'bulat';
    let baju = 'kaos-polos';
    let aksesori = 'tanpa-aksesori';
    let kulit = ['#F1C27D', '#C68B59', '#FAD7B8', '#D9A87E'][(idx + variasiSeed) % 4];
    let warnaBaju = warnaCadangan[(idx + variasiSeed) % warnaCadangan.length];
    let warnaRambut = '#2A2420';
    let gayaIdle = ['napas-rapi', 'angguk-tenang', 'mantul-ceria', 'ayun-tenang'][(idx + variasiSeed) % 4];
    let kategori = 'Dewasa';

    // Deteksi jenis makhluk / bentuk tubuh
    if (/kucing/.test(low)) {
      kepala = 'kep-bulat';
      telinga = 'kucing';
      gayaIdle = 'goyang-ekor';
      kategori = 'Hewan';
      if (/kertas/.test(low)) kulit = '#FFFDF7';
    } else if (/kerbau|banteng/.test(low)) {
      kepala = 'kep-lebar';
      telinga = 'tanduk-kecil';
      badan = 'gempal';
      kulit = '#64748B';
      kategori = 'Hewan';
    } else if (/burung|pipit|hantu|beo|camar|bebek/.test(low)) {
      kepala = 'kep-bulat';
      badan = 'kecil-anak';
      kulit = /beo/.test(low) ? '#16A34A' : /camar/.test(low) ? '#F8FAFC' : '#D97706';
      kategori = 'Hewan';
    } else if (/ikan/.test(low)) {
      kepala = 'kep-bulat';
      badan = 'bulat';
      kulit = '#F59E0B';
      warnaBaju = '#F6C85F';
      kategori = 'Hewan';
    } else if (/kepiting/.test(low)) {
      kepala = 'kep-lebar';
      badan = 'gempal';
      kulit = '#E4572E';
      kategori = 'Hewan';
    } else if (/kelinci/.test(low)) {
      kepala = 'kep-oval';
      telinga = 'kelinci';
      mulut = 'gigi-kelinci';
      kategori = 'Hewan';
    } else if (/robot/.test(low)) {
      kepala = 'kep-kotak';
      rambut = 'antena-robot';
      badan = 'robot';
      kulit = '#CBD5E1';
      gayaIdle = 'kedip-led';
      kategori = 'Robot';
    } else if (/astronot/.test(low)) {
      rambut = 'helm-astronot';
      warnaBaju = '#F8FAFC';
      baju = 'jaket';
    } else if (/tinggi kurus/.test(low)) {
      kepala = 'kep-oval';
      badan = 'tinggi-kurus';
    } else if (/anak|cucu|\d+\s*tahun|bocah|sma/.test(low) && !/55 tahun|58 tahun|60|70 tahun/.test(low)) {
      badan = 'kecil-anak';
      mata = 'bulat';
      mulut = 'bintik-pipi';
      gayaIdle = 'mantul-ceria';
      kategori = 'Anak';
    }

    // Rambut & penutup kepala
    if (/kuncir dua|kuncir/.test(low)) rambut = 'kuncir';
    else if (/caping/.test(low)) rambut = 'caping-petani';
    else if (/bulan sabit|topi/.test(low)) rambut = 'topi-penyihir';
    else if (/peci/.test(low)) rambut = 'peci-hitam';
    else if (/ojek|kurir|helm/.test(low)) rambut = 'helm-ojol';
    else if (/hijab|jilbab/.test(low)) rambut = 'berjilbab';
    else if (/tua|55 tahun|58 tahun|70 tahun|bapak|pakde|nenek|kakek|mbah/.test(low)) {
      warnaRambut = '#94A3B8';
      mulut = /mbah tumi|bu marni|ibu/.test(low) ? 'gaya-dasar' : 'kumis';
    }
    if (/kacamata/.test(low)) mata = 'kacamata-baca';

    // Pakaian & warna baju eksplisit
    if (/jaket hijau|ojek/.test(low)) {
      baju = 'jaket-ojol';
      warnaBaju = '#15803D';
    } else if (/jubah biru malam|jubah/.test(low)) {
      baju = 'jubah-penyihir';
      warnaBaju = '#1E293B';
    } else if (/petani|sawah|nelayan/.test(low)) {
      baju = 'kemeja';
      warnaBaju = '#92400E';
    } else if (/batik|pembatik|dalang/.test(low)) {
      baju = 'baju-adat';
      warnaBaju = '#8C4A27';
    } else if (/dokter/.test(low)) {
      baju = 'jas-lab';
      warnaBaju = '#F8FAFC';
    } else if (/guru|kepala sekolah|karyawati/.test(low)) {
      baju = 'kemeja';
    } else if (/skuter|ibu/.test(low)) {
      baju = 'jaket';
      warnaBaju = palet.sorot || '#F6C85F';
    } else if (/apron|celemek|bakso|cukur/.test(low)) {
      baju = 'apron';
    }

    if (/bayangan/.test(low)) {
      kulit = '#1E293B';
      warnaBaju = '#0F172A';
    }

    // Aksesori
    if (/senter|lampu|lentera/.test(low)) aksesori = 'lampion-cahaya';
    else if (/tas|pesanan/.test(low)) aksesori = 'tas-ransel';
    else if (/buku|lembaran/.test(low)) aksesori = 'buku-tebal';
    else if (/petani|caping/.test(low)) aksesori = 'cangkul-kecil';

    // Ekspresi awal dalam 4 ekspresi dasar (netral, senang, sedih, kaget)
    let ekspresiDefault = 'netral';
    if (/panik|kaget|hilang/.test(low)) ekspresiDefault = 'kaget';
    else if (/senyum|ramah|geli|tenang|ceria/.test(low)) ekspresiDefault = 'senang';
    else if (/sedih|rindu|lelah/.test(low)) ekspresiDefault = 'sedih';

    const gayaGerakTokoh = opsi.gayaGerakOverride || petakanGayaGerakTemplate(tpl.gayaGerak, entri.nama);

    const tokoh = normalisasiKarakterModular({
      id: `tkh_${tpl.id}_${idx + 1}`,
      nama: entri.nama,
      peran: entri.deskripsi,
      deskripsi: entri.teksPenuh,
      kategori,
      skala: badan === 'kecil-anak' ? 1.65 : 1.8,
      gayaIdle,
      gayaGerak: gayaGerakTokoh,
      ekspresiDefault,
      bagian: {
        kepala,
        telinga,
        rambut,
        mata,
        mulut,
        badan,
        baju,
        aksesori
      },
      rakitan: {
        rambut,
        pakaian: baju,
        aksesori
      },
      warna: {
        kulit,
        telingaDalam: '#FDA4AF',
        rambut: warnaRambut,
        baju: warnaBaju,
        aksen: palet.sorot || '#F6C85F',
        garis: palet.garis || '#231F1C'
      }
    });

    return {
      ...tokoh,
      ekspresiTersedia: [...EKSPRESI_DASAR_SATU_KLIK]
    };
  });
}

// TAHAP 3: Susun linimasa adegan & verifikasi toleransi durasi <= 3 detik
export function susunLinimasaTemplate(tpl, hasilNaskah, tokohList, opsi = {}) {
  if (!hasilNaskah || !Array.isArray(hasilNaskah.scenesMeta) || hasilNaskah.scenesMeta.length === 0) {
    throw new Error('Naskah belum siap untuk disusun menjadi linimasa adegan.');
  }
  if (!Array.isArray(tokohList) || tokohList.length === 0) {
    throw new Error('Daftar tokoh SVG belum tersedia.');
  }

  const variasiSeed = Number(opsi.variasiSeed ?? hasilNaskah.variasiSeed ?? 0);
  const palet = hasilNaskah.palet || parsePaletWarna(tpl.paletWarna);
  const kualitas = normalisasiKualitasVideo(
    opsi.kualitas || tpl.kualitasBawaan || KUALITAS_STANDAR,
    tpl.kualitasBawaan || KUALITAS_STANDAR
  );
  const presetEksporCocok =
    kualitas.rasio === '16:9' && kualitas.resolusi === 1080
      ? 'lanskap-1080'
      : kualitas.rasio === '1:1' && kualitas.resolusi === 1080
        ? 'persegi-1080'
        : kualitas.resolusi === 720
          ? 'hemat-720'
          : kualitas.resolusi === 480
            ? 'draf-480'
            : 'shorts-1080';

  const gayaDasar = ambilGaya(
    /fantasi|dongeng/i.test(`${tpl.genre} ${tpl.gayaNarasi}`)
      ? 'sampul-buku-cerita'
      : /edukasi|dokumenter|sawah/i.test(`${tpl.genre} ${tpl.judul}`)
        ? 'pasaran-hangat'
        : 'stiker-pop-cerah'
  );
  const gaya = {
    ...gayaDasar,
    palet: {
      ...gayaDasar.palet,
      latar: palet.latar,
      permukaan: palet.permukaan,
      utama: palet.utama,
      sekunder: palet.sekunder,
      sorot: palet.sorot,
      garis: palet.garis
    }
  };

  const efekKameraPool = ['diam', 'zoomMasuk', 'geserKanan', 'zoomKeluar', 'geserKiri'];

  const scenes = hasilNaskah.scenesMeta.map((meta, idx) => {
    let latarMentah = meta.latar || { preset: 'taman-kota' };
    if (opsi.tataLetakPengguna || opsi.tataLetakNama) {
      const tlTersimpan = muatTataLetakPengguna(latarMentah.preset, opsi.tataLetakNama);
      if (tlTersimpan) {
        latarMentah = { ...tlTersimpan, preset: latarMentah.preset, varianWaktu: latarMentah.varianWaktu || tlTersimpan.varianWaktu };
      }
    }
    const latarNorm = normalisasiLatarMenurutPreset(latarMentah);
    if (latarNorm.preset === 'kamar-belajar-malam' && latarNorm.teks) {
      latarNorm.teks = {
        ...latarNorm.teks,
        poster: tpl.judul.slice(0, 18),
        papanTulisJudul: meta.babak ? `Babak ${meta.babak}` : tpl.genre.slice(0, 20),
        papanTulisBaris: [
          meta.judul.slice(0, 18),
          `Adegan ${meta.urutan}/${hasilNaskah.jumlahAdegan}`,
          formatDurasiLabel(tpl.durasiDetik)
        ]
      };
    }

    const petaSlot = ambilPetaSlotUntukLatar(latarNorm.preset, latarNorm);
    const jumlahTokoh = Math.min(tokohList.length, meta.dialog?.length ? 2 : tokohList.length >= 2 && idx % 2 === 1 ? 2 : 1);

    const penempatan = [];
    for (let t = 0; t < jumlahTokoh; t++) {
      const tk = tokohList[(idx + t + variasiSeed) % tokohList.length];
      const slotNama = jumlahTokoh === 1 ? 'tengah' : t === 0 ? 'kiri' : 'kanan';
      const slotCfg = petaSlot[slotNama] || { x: slotNama === 'kiri' ? 28 : slotNama === 'kanan' ? 72 : 50, y: 66.5, hadap: slotNama === 'kanan' ? 'kiri' : 'kanan' };

      const eksKandidat = meta.pose?.[1] || tk.ekspresiDefault || 'netral';
      const ekspresi = EKSPRESI_DASAR_SATU_KLIK.includes(eksKandidat) ? eksKandidat : 'netral';
      const pose = meta.pose?.[0] || 'berdiri';
      const aksi = meta.pose?.[2] || (meta.dialog?.[t] ? 'bicara' : 'idle');

      const timelineAksi = sesuaikanDurasiGerakanKeAdegan(
        [
          {
            id: `klip_${idx}_${t}_1`,
            aksi,
            ekspresi,
            mulai: 0,
            durasi: Math.max(1.2, meta.durasi * 0.65),
            kecepatan: 1,
            ulang: true,
            propertiTangan: tk.bagian?.aksesori || 'tidak-ada',
            durasiBlend: 0.3
          },
          {
            id: `klip_${idx}_${t}_2`,
            aksi: meta.dialog?.[t] ? 'bicara' : aksi === 'jalan' ? 'berhenti-mendadak' : 'idle',
            ekspresi: ekspresi === 'kaget' ? 'netral' : ekspresi,
            mulai: Math.max(1.2, meta.durasi * 0.65),
            durasi: Math.max(0.8, meta.durasi * 0.35),
            kecepatan: 1,
            ulang: true,
            propertiTangan: tk.bagian?.aksesori || 'tidak-ada',
            durasiBlend: 0.3
          }
        ],
        meta.durasi
      );

      penempatan.push({
        tokohId: tk.id,
        slotKarakter: slotNama,
        x: slotCfg.x,
        y: slotCfg.y,
        skala: tk.skala || 1.8,
        hadap: slotCfg.hadap,
        hadapManual: true,
        pose,
        aksi,
        ekspresi,
        propertiTangan: tk.bagian?.aksesori || 'tidak-ada',
        urutanLapis: t + 1,
        teksDialog: meta.dialog?.[t] || '',
        masuk: idx === 0 ? 'diam' : variasiSeed % 2 === 1 ? 'pudar' : 'geser',
        keluar: 'pudar',
        timelineAksi
      });
    }

    return {
      id: buatId('scn'),
      urutan: meta.urutan,
      babak: meta.babak || undefined,
      judul: meta.judul,
      durasi: meta.durasi,
      jedaNapas: meta.jedaNapas,
      narasi: meta.narasi,
      deskripsiVisual: meta.deskripsiVisual || `${meta.judul} (${tpl.genre})`,
      teksLayar: meta.teksLayar,
      transisi: (idx + variasiSeed) % 2 === 0 ? 'pudar' : 'geser',
      efekKamera: efekKameraPool[(idx + variasiSeed) % efekKameraPool.length],
      modeDialog: 'bergantian',
      latar: latarNorm,
      penempatan,
      audio: {
        sumber: 'tts',
        rekamanId: null,
        presetId: 'narator-hangat',
        durasiNarasi: meta.durasiNarasi
      },
      subtitle: {
        aktif: true,
        gayaId: 'shorts-tebal-kuning',
        override: {}
      }
    };
  });

  const durasiAktual = scenes.reduce((sum, s) => sum + Number(s.durasi || 0), 0);
  const selisihDurasi = durasiAktual - Number(tpl.durasiDetik);
  if (Math.abs(selisihDurasi) > 3) {
    throw new Error(`Total durasi linimasa (${durasiAktual} detik) menyimpang dari target (${tpl.durasiDetik} detik).`);
  }

  return {
    judul: variasiSeed > 0 ? `${tpl.judul} (Variasi ${variasiSeed})` : tpl.judul,
    status: 'siap',
    langkahTerakhir: 5,
    templateSatuKlikId: tpl.id,
    latarSementara: Boolean(tpl?.latarSementara),
    variasiSeed,
    durasiTarget: Number(tpl.durasiDetik),
    durasiAktual,
    selisihDurasi,
    tigaBabak: hasilNaskah.tigaBabak,
    pengaturan: {
      durasi: Number(tpl.durasiDetik),
      rasio: kualitas.rasio,
      bahasa: 'Indonesia',
      tujuan: tpl.genre,
      nada: tpl.gayaNarasi,
      gayaBahasa: hasilNaskah.gayaBahasa || tpl.gayaBahasaBawaan || 'santai',
      tingkatSantai: 70
    },
    ide: {
      topik: tpl.premis,
      sumberTeks: `${tpl.premis}\n\nPalet Warna: ${tpl.paletWarna}\nMusik: ${tpl.suasanaMusik}`,
      hookTerpilih: scenes[0]?.narasi || tpl.premis,
      catatan: `Dibuat otomatis dari Template Siap Pakai (${tpl.genre} · ${formatDurasiLabel(tpl.durasiDetik)}).`
    },
    tokoh: tokohList,
    scenes,
    gaya,
    subtitle: {
      gayaDefault: 'shorts-tebal-kuning',
      mode: 'dua-baris',
      posisi: 'bawah',
      ukuran: 40,
      font: gaya.font || 'Plus Jakarta Sans',
      kataPerKelompok: 3,
      maksKarakterPerBaris: 28
    },
    ekspor: {
      preset: presetEksporCocok,
      rasio: kualitas.rasio,
      resolusiPendek: kualitas.resolusi,
      resolusi: `${kualitas.w}x${kualitas.h}`,
      fps: kualitas.fps,
      bitrate: kualitas.bitrate,
      paketId: kualitas.paketId,
      format: 'mp4'
    }
  };
}

function pilihMusikDariSuasana(tpl, variasiSeed = 0, audioOverride = {}) {
  if (audioOverride?.trackId) return audioOverride.trackId;
  if (tpl?.genreMusikBawaan) {
    const dipilih = pilihkanMusikOtomatis({ genreMusikBawaan: tpl.genreMusikBawaan }, variasiSeed);
    if (dipilih?.id) return dipilih.id;
  }
  const s = String(tpl?.suasanaMusik || '').toLowerCase();
  if (s.includes('seruling') || s.includes('kendang') || s.includes('gamelan') || s.includes('tradisional')) {
    return 'gamelan-pentatonik-01';
  }
  if (s.includes('keroncong')) return 'keroncong-01';
  if (s.includes('lo-fi') || s.includes('lofi')) return 'lo-fi-santai-01';
  if (s.includes('celesta') || s.includes('harpa') || s.includes('ajaib') || s.includes('fantasi')) {
    return 'musik-anak-ceria-01';
  }
  if (s.includes('funky') || s.includes('perkusi') || s.includes('jenaka') || s.includes('lucu')) {
    return 'musik-komedi-01';
  }
  if (s.includes('tegang')) return 'horor-ringan-01';
  if (s.includes('cello') || s.includes('biola') || s.includes('piano') || s.includes('sedih') || s.includes('haru')) {
    return 'orkestral-sinematik-01';
  }
  if (s.includes('ambient') || s.includes('kalimba') || s.includes('sasando') || s.includes('hening') || s.includes('sunyi')) {
    return 'ambient-01';
  }
  return 'pop-akustik-01';
}

function pilihSuaraNarator(tpl, audioOverride = {}) {
  if (audioOverride?.suaraNaratorId) return audioOverride.suaraNaratorId;
  if (tpl?.profilSuaraBawaan?.narator) return tpl.profilSuaraBawaan.narator;
  const g = String(tpl?.gayaNarasi || '').toLowerCase();
  if (g.includes('dongeng') || g.includes('lembut') || g.includes('perlahan')) return 'narator-malam-bisik-hangat';
  if (g.includes('tenang') || g.includes('puitis')) return 'kak-tari-edukasi';
  if (g.includes('humor') || g.includes('ringan') || g.includes('jenaka')) return 'mas-bayu-santai';
  if (g.includes('bisik')) return 'narator-malam-bisik-hangat';
  return 'mbak-sari-ramah';
}

function pilihSuaraUntukTokoh(tk, idx, tpl) {
  const petaTokoh = tpl?.profilSuaraBawaan?.tokoh || {};
  for (const [kunciNama, spec] of Object.entries(petaTokoh)) {
    if (String(tk.nama || '').toLowerCase().includes(kunciNama.toLowerCase())) {
      if (spec && typeof spec === 'object') return spec;
      return { presetId: spec, pitchFaktor: 1, rateFaktor: 1 };
    }
  }
  const terpetakan = petakanTokohKeSuara(tk);
  if (terpetakan) return { presetId: terpetakan, pitchFaktor: 1, rateFaktor: 1 };
  return { presetId: idx % 2 === 0 ? 'mas-bayu-santai' : 'mbak-sari-ramah', pitchFaktor: 1, rateFaktor: 1 };
}

// TAHAP 4: Tambahkan narasi/dialog suara alami, musik latar, suasana berlapis, & efek suara + auto-ducking
export function pasangAudioTemplate(tpl, drafProyek, opsi = {}) {
  if (!drafProyek || !Array.isArray(drafProyek.scenes)) {
    throw new Error('Linimasa proyek belum siap untuk dipasangi audio dan musik.');
  }

  const variasiSeed = Number(opsi.variasiSeed ?? drafProyek.variasiSeed ?? 0);
  const audioOverride = opsi.audioOverride || {};
  const naratorId = pilihSuaraNarator(tpl, audioOverride);
  const presetNarator = ambilPresetSuara(naratorId);
  // Pastikan laju bicara tidak pernah dipercepat berlebihan (selalu nyaman ~0.88 - 1.06)
  const rateAman = Math.max(0.88, Math.min(1.06, Number(presetNarator.rate || 1)));

  const trackId = pilihMusikDariSuasana(tpl, variasiSeed, audioOverride);
  const track = ambilTrackMusik(trackId);
  const suasanaId = audioOverride.suasanaId || tpl.suasanaLatarBawaan || 'senyap';
  const musikLow = String(tpl.suasanaMusik || '').toLowerCase();

  const naratorPustakaId = audioOverride?.naratorSuaraPustakaId || '';
  const suaraTokohPustakaMap = audioOverride?.suaraTokohPustakaMap || {};

  const suaraTokoh = (drafProyek.tokoh || []).map((tk, idx) => {
    const spec = pilihSuaraUntukTokoh(tk, idx, tpl);
    const pr = ambilPresetSuara(typeof spec === 'string' ? spec : spec.presetId);
    const rateFaktor = typeof spec === 'object' ? Number(spec.rateFaktor || 1) : 1;
    const pitchFaktor = typeof spec === 'object' ? Number(spec.pitchFaktor || 1) : 1;
    const suaraIdTokoh = suaraTokohPustakaMap[tk.id] || suaraTokohPustakaMap[tk.nama] || '';
    return {
      tokohId: tk.id,
      presetId: pr.id,
      suaraId: suaraIdTokoh || undefined,
      rate: Math.max(0.86, Math.min(1.08, Number((pr.rate * rateFaktor).toFixed(2)))),
      pitch: Math.max(0.65, Math.min(1.65, Number((pr.pitch * pitchFaktor).toFixed(2)))),
      volume: 1,
      jeda: pr.jeda
    };
  });

  // Efek suara sesuai suasana & adegan (kota, ajaib/lonceng, alam/sawah, humor)
  const efek = [];
  let tKursor = 0;
  drafProyek.scenes.forEach((sc, idx) => {
    const visLow = `${sc.deskripsiVisual || ''} ${sc.narasi || ''}`.toLowerCase();
    if (/lampu merah|lampu berubah|perempatan|motor|klakson/.test(visLow)) {
      efek.push({
        id: buatId('ef'),
        sfxId: idx === drafProyek.scenes.length - 1 ? 'sfx-ding-sukses' : 'sfx-klakson-ramah',
        waktu: tKursor + 0.5,
        durasi: 0.45,
        pitch: 1,
        reverb: 'lapangan'
      });
    } else if (musikLow.includes('lonceng') || musikLow.includes('ajaib') || /perpustakaan|bulan|melayang/.test(visLow)) {
      efek.push({
        id: buatId('ef'),
        sfxId: 'sfx-bintang-berkilau',
        waktu: tKursor + 0.4,
        durasi: 0.9,
        pitch: 1,
        reverb: 'aula'
      });
    } else if (/sawah|burung|fajar|padi|hujan/.test(visLow)) {
      efek.push({
        id: buatId('ef'),
        sfxId: visLow.includes('hujan') ? 'sfx-hujan-ringan' : 'sfx-burung-pagi',
        waktu: tKursor + 0.5,
        durasi: 1.4,
        pitch: 1,
        reverb: 'lapangan'
      });
    } else if (idx > 0 && /lucu|humor|jatuh|kaget/.test(visLow)) {
      efek.push({
        id: buatId('ef'),
        sfxId: 'sfx-boing-pegas',
        waktu: tKursor + 0.4,
        durasi: 0.45,
        pitch: 1,
        reverb: 'kamar'
      });
    }
    tKursor += Number(sc.durasi || 5);
  });

  const scenesDenganAudio = drafProyek.scenes.map((sc, idx) => ({
    ...sc,
    audio: {
      ...(sc.audio || {}),
      sumber: 'tts',
      presetId: presetNarator.id,
      suaraId: naratorPustakaId || sc.audio?.suaraId || undefined,
      instruksiGaya: audioOverride.instruksiGaya || sc.audio?.instruksiGaya || '',
      gayaBicara: audioOverride.gayaBicara || (idx === 0 ? 'ceria' : 'biasa'),
      kadarSisipan: 25,
      rate: rateAman,
      pitch: presetNarator.pitch,
      durasiNarasi: Math.min(sc.durasi, sc.audio?.durasiNarasi || Math.max(2, estimasiDurasiNarasi(sc.narasi, 1)))
    }
  }));

  const proyekSiap = migrasiProyek({
    ...drafProyek,
    pengaturan: {
      ...(drafProyek.pengaturan || {}),
      gayaBahasa: audioOverride.gayaBahasa || drafProyek.pengaturan?.gayaBahasa || tpl.gayaBahasaBawaan || 'santai'
    },
    scenes: scenesDenganAudio,
    audio: {
      suara: suaraTokoh,
      musik: {
        trackId: track.id,
        uploadId: null,
        volume: 0.35,
        mulai: 0,
        ulang: true,
        fadeIn: 0.9,
        fadeOut: 1.4,
        ducking: { aktif: audioOverride.ducking !== false, kedalaman: 0.65, serang: 0.15, lepas: 0.45 }
      },
      suasana: {
        presetId: suasanaId,
        volume: 0.36
      },
      efek,
      mixer: {
        narasi: 1,
        dialog: 0.95,
        musik: 0.42,
        efek: 0.72,
        suasana: 0.36,
        master: 0.95,
        mute: {},
        solo: {},
        pan: {}
      }
    }
  });

  return {
    ...proyekSiap,
    templateSatuKlikId: drafProyek.templateSatuKlikId,
    latarSementara: Boolean(drafProyek.latarSementara || tpl?.latarSementara),
    variasiSeed: drafProyek.variasiSeed,
    durasiTarget: drafProyek.durasiTarget,
    durasiAktual: drafProyek.durasiAktual,
    selisihDurasi: drafProyek.selisihDurasi,
    pemberitahuanSuara: Array.isArray(audioOverride.pemberitahuanSuara)
      ? audioOverride.pemberitahuanSuara
      : []
  };
}

export const TAHAP_ALUR_SATU_KLIK = [
  { tahap: 1, persentase: 20, label: 'Susun naskah lengkap dari premis dan rincian adegan' },
  { tahap: 2, persentase: 40, label: 'Buat tokoh animasi SVG beserta ekspresi dasar (netral, senang, sedih, kaget)' },
  { tahap: 3, persentase: 60, label: 'Susun linimasa adegan, jeda pergantian, & target durasi' },
  { tahap: 4, persentase: 80, label: 'Tambahkan narasi/dialog suara, musik latar, & efek suara' },
  { tahap: 5, persentase: 100, label: 'Simpan ke Karya Saya & tampilkan pratinjau otomatis' }
];

// Runner berurutan 5 tahap dengan persentase & retry khusus tahap yang gagal saja
export function buatSesiAlurSatuKlik(tpl, opsi = {}) {
  const jedaMs = Number.isFinite(Number(opsi.jedaMs)) ? Number(opsi.jedaMs) : 90;
  const simpanProyekFn = opsi.simpanProyekFn || (async (draf) => draf);
  const injeksiGagalTahap = opsi.injeksiGagalTahap ? new Set(opsi.injeksiGagalTahap) : new Set();

  const statusTahap = TAHAP_ALUR_SATU_KLIK.map((t) => ({
    ...t,
    status: 'menunggu', // menunggu | proses | selesai | gagal
    pesanGalat: ''
  }));

  const kualitasTerpilih = normalisasiKualitasVideo(
    opsi.kualitas || tpl?.kualitasBawaan || KUALITAS_STANDAR,
    tpl?.kualitasBawaan || KUALITAS_STANDAR
  );

  const state = {
    template: tpl,
    variasiSeed: Number(opsi.variasiSeed || 0),
    kualitas: kualitasTerpilih,
    audioOverride: opsi.audioOverride || {},
    naskah: null,
    tokoh: null,
    drafLinimasa: null,
    proyekFinal: null
  };

  const hitungPersentase = () => {
    const selesaiCount = statusTahap.filter((x) => x.status === 'selesai').length;
    const adaProses = statusTahap.some((x) => x.status === 'proses');
    const dasar = Math.round((selesaiCount / statusTahap.length) * 100);
    return Math.min(100, adaProses && dasar < 100 ? dasar + 10 : dasar);
  };

  const tunggu = () => (jedaMs > 0 ? new Promise((r) => setTimeout(r, jedaMs)) : Promise.resolve());

  const beritahu = () => {
    if (typeof opsi.onUpdate === 'function') {
      const persentase = hitungPersentase();
      const tahapAktif = statusTahap.find((x) => x.status === 'proses') || statusTahap.find((x) => x.status === 'gagal') || statusTahap[statusTahap.length - 1];
      opsi.onUpdate(statusTahap.map((x) => ({ ...x })), state.proyekFinal, {
        persentase,
        tahapAktifLabel: tahapAktif?.label || ''
      });
    }
  };

  async function jalankanDari(tahapAwal = 1) {
    for (let t = tahapAwal; t <= 5; t++) {
      const entri = statusTahap[t - 1];
      entri.status = 'proses';
      entri.pesanGalat = '';
      beritahu();
      await tunggu();

      try {
        if (injeksiGagalTahap.has(t)) {
          injeksiGagalTahap.delete(t);
          throw new Error(`Simulasi kegagalan pada tahap ${t}: ${entri.label}.`);
        }

        if (t === 1) {
          state.naskah = bangunNaskahTemplate(state.template, {
            variasiSeed: state.variasiSeed,
            gayaBahasa: state.audioOverride.gayaBahasa || opsi.gayaBahasaOverride || opsi.gayaBahasa || '',
            latarOverride: state.audioOverride.latarOverride || opsi.latarOverride || ''
          });
        } else if (t === 2) {
          state.tokoh = bangunTokohTemplate(state.template, {
            variasiSeed: state.variasiSeed,
            gayaGerakOverride: state.audioOverride.gayaGerakOverride || opsi.gayaGerakOverride || ''
          });
        } else if (t === 3) {
          state.drafLinimasa = susunLinimasaTemplate(state.template, state.naskah, state.tokoh, {
            variasiSeed: state.variasiSeed,
            kualitas: state.kualitas
          });
        } else if (t === 4) {
          const tokohIds = (state.drafLinimasa?.tokoh || []).map((tk) => tk.id);
          const suaraTokohDefault = {};
          (state.drafLinimasa?.tokoh || []).forEach((tk, idx) => {
            const spec = pilihSuaraUntukTokoh(tk, idx, state.template);
            const defaultPresetId = typeof spec === 'string' ? spec : spec.presetId;
            suaraTokohDefault[tk.id] =
              state.audioOverride?.suaraTokohPustakaMap?.[tk.nama] ||
              state.audioOverride?.suaraTokohPustakaMap?.[tk.id] ||
              defaultPresetId;
          });
          const resPustaka = await isiSuaraTemplateOtomatis(
            {
              ...state.template,
              tokohIds,
              suaraTokohDefault,
              presetSuara: pilihSuaraNarator(state.template, state.audioOverride)
            },
            {
              narasiSuaraId: state.audioOverride?.naratorSuaraPustakaId,
              suaraTokohMap: suaraTokohDefault
            }
          );
          const overridePenuh = {
            ...state.audioOverride,
            naratorSuaraPustakaId: resPustaka.narasiSuaraId,
            suaraTokohPustakaMap: resPustaka.suaraTokohMap,
            pemberitahuanSuara: resPustaka.pemberitahuan
          };
          state.proyekFinal = pasangAudioTemplate(state.template, state.drafLinimasa, {
            variasiSeed: state.variasiSeed,
            audioOverride: overridePenuh
          });
        } else if (t === 5) {
          if (!state.proyekFinal) {
            throw new Error('Proyek belum siap ditampilkan di pratinjau.');
          }
          state.proyekFinal = await simpanProyekFn(state.proyekFinal);
        }

        entri.status = 'selesai';
        beritahu();
      } catch (err) {
        entri.status = 'gagal';
        entri.pesanGalat = err?.message || `Terjadi kendala pada tahap ${t}.`;
        beritahu();
        return { sukses: false, tahapGagal: t, galat: entri.pesanGalat, statusTahap };
      }
    }

    return { sukses: true, proyek: state.proyekFinal, statusTahap };
  }

  return {
    mulai: () => jalankanDari(1),
    cobaLagiTahap: (tahapKe) => jalankanDari(Math.max(1, Math.min(5, Number(tahapKe) || 1))),
    ambilStatus: () => statusTahap.map((x) => ({ ...x })),
    ambilProyek: () => state.proyekFinal,
    ambilPersentase: hitungPersentase
  };
}
