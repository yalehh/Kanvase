// Model data proyek, migrasi antar-tahap, CRUD, riwayat undo/redo, dan autosave
import { ambilSemua, ambilSatu, simpanSatu, hapusSatu } from './storage.js';
import { batasiFps } from './preset-kualitas.js';
import { normalisasiKonfigAnimasi, bacaKonfigAnimasiGlobal } from './tokoh/kurva-easing.js';

export function buatId(awalan = 'pry') {
  return `${awalan}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function buatSceneBawaan(urutan = 1, teks = 'Pembuka cerita yang menarik perhatian.') {
  return {
    id: buatId('scn'),
    urutan,
    judul: `Adegan ${urutan}`,
    durasi: 5,
    narasi: teks,
    deskripsiVisual: 'Tokoh utama menyapa penonton di latar yang hangat.',
    teksLayar: urutan === 1 ? 'Tahukah kamu?' : '',
    transisi: 'potong',
    catatan: '',
    latar: {
      preset: 'rumah',
      warnaUtama: '#FBF6EC',
      warnaAksen: '#F6C85F',
      pola: 'halus'
    },
    penempatan: [],
    efekKamera: 'diam',
    sumberMedia: null,
    audio: {
      sumber: 'tts',
      rekamanId: null,
      presetId: 'narator-hangat',
      durasiNarasi: 4.2
    },
    subtitle: {
      aktif: true,
      gayaId: 'shorts-tebal-kuning',
      override: {}
    }
  };
}

export function normalisasiAset(item) {
  if (!item || typeof item !== 'object') return null;
  return {
    id: item.id || buatId('ast'),
    jenis: item.jenis || 'gambar',
    nama: item.nama || 'Aset Tanpa Nama',
    koleksi: item.koleksi || 'Umum',
    tag: Array.isArray(item.tag) ? item.tag : [],
    favorit: Boolean(item.favorit),
    dibuat: item.dibuat || new Date().toISOString(),
    ukuran: Number(item.ukuran || 0),
    blobRef: item.blobRef || null,
    dataUrl: item.dataUrl || null,
    svg: item.svg || null,
    tokoh: item.tokoh || null,
    dibuatDariTool: item.dibuatDariTool || null,
    meta: item.meta || {}
  };
}

export function migrasiProyek(p) {
  if (!p || typeof p !== 'object') return null;
  const sekarang = new Date().toISOString();

  const proyekBaru = {
    id: p.id || buatId('pry'),
    judul: p.judul || 'Proyek Tanpa Judul',
    dibuat: p.dibuat || sekarang,
    diubah: p.diubah || sekarang,
    status: p.status || 'draf',
    langkahTerakhir: Math.min(5, Math.max(1, Number(p.langkahTerakhir) || 1)),
    brandId: p.brandId || null,
    seriId: p.seriId || null,
    episodeKe: p.episodeKe || null,
    pengaturan: {
      durasi: 30,
      rasio: '9:16',
      bahasa: 'Indonesia santai',
      tujuan: 'Ngajarin',
      nada: 'hangat',
      gayaBahasa: 'santai',
      tingkatSantai: 75,
      profilBicara: 'narator',
      ...(p.pengaturan || {})
    },
    kamusPelafalan: Array.isArray(p.kamusPelafalan) ? p.kamusPelafalan : [],
    glosarium: Array.isArray(p.glosarium) ? p.glosarium : [],
    ide: {
      topik: '',
      sumberTeks: '',
      hookTerpilih: '',
      hookKandidat: [],
      catatan: '',
      ...(p.ide || {})
    },
    tokoh: Array.isArray(p.tokoh) ? p.tokoh : [],
    scenes:
      Array.isArray(p.scenes) && p.scenes.length > 0
        ? p.scenes.map((s, idx) => {
            const gabunganDialogSlot = Array.isArray(s.penempatan)
              ? s.penempatan.map((pt) => (pt?.teksDialog || '').trim()).filter(Boolean).join(' ')
              : '';
            const teksUntukDurasi = (s.narasi || '').trim() || gabunganDialogSlot;
            return {
              ...buatSceneBawaan(idx + 1, s.narasi || ''),
              ...s,
              modeDialog: s.modeDialog || 'bergantian',
              latar: { preset: 'rumah', warnaUtama: '#FBF6EC', warnaAksen: '#F6C85F', pola: 'halus', ...(s.latar || {}) },
              penempatan: Array.isArray(s.penempatan) ? s.penempatan : [],
              sumberMedia: s.sumberMedia || null,
              audio: {
                sumber: 'tts',
                rekamanId: null,
                presetId: 'mas-bayu-santai',
                gayaBicara: 'biasa',
                kadarSisipan: 25,
                durasiNarasi: Math.max(2, teksUntukDurasi.split(/\s+/).filter(Boolean).length / 2.5),
                ...(s.audio || {})
              },
              subtitle: { aktif: true, gayaId: 'shorts-tebal-kuning', override: {}, ...(s.subtitle || {}) }
            };
          })
        : [
            buatSceneBawaan(1, 'Hook pembuka 3 detik pertama agar penonton berhenti menggulir.'),
            buatSceneBawaan(2, 'Penjelasan inti yang padat dan mudah dipahami.'),
            buatSceneBawaan(3, 'Contoh nyata dalam keseharian yang langsung terasa manfaatnya.'),
            buatSceneBawaan(4, 'Kesimpulan singkat dan ajakan bertindak di kolom komentar.')
          ],
    media: {
      slideshow: Array.isArray(p.media?.slideshow) ? p.media.slideshow : [],
      komik: Array.isArray(p.media?.komik) ? p.media.komik : [],
      logoAnim: Array.isArray(p.media?.logoAnim) ? p.media.logoAnim : [],
      karusel: Array.isArray(p.media?.karusel) ? p.media.karusel : [],
      potongan: Array.isArray(p.media?.potongan) ? p.media.potongan : []
    },
    gaya: p.gaya || {
      id: 'kertas-hangat-tinta',
      nama: 'Kertas Hangat & Tinta',
      kelompok: 'Gambar Tangan',
      palet: {
        latar: '#FBF6EC',
        permukaan: '#FFFFFF',
        utama: '#E4572E',
        sekunder: '#1F7A8C',
        sorot: '#F6C85F',
        garis: '#2B2622'
      },
      font: 'Bricolage Grotesque',
      tipeGaris: 'tegas',
      tebalGaris: 3,
      getaranGaris: 0,
      teksturGrain: 0.08,
      latarJenis: 'kertas',
      gerak: 'halus',
      transisiDefault: 'geser',
      musikRekomendasi: 'pop-akustik-01'
    },
    audio: {
      suara: [],
      musik: {
        trackId: 'pop-akustik-01',
        uploadId: null,
        volume: 0.35,
        mulai: 0,
        ulang: true,
        fadeIn: 0.8,
        fadeOut: 1.2,
        ducking: { aktif: true, kedalaman: 0.65, serang: 0.15, lepas: 0.45 },
        ...(p.audio?.musik || {})
      },
      suasana: {
        presetId: 'senyap',
        volume: 0.42,
        ...(p.audio?.suasana || {})
      },
      efek: Array.isArray(p.audio?.efek) ? p.audio.efek : [],
      mixer: {
        narasi: 1,
        dialog: 0.95,
        musik: 0.4,
        efek: 0.75,
        suasana: 0.42,
        master: 0.95,
        mute: {},
        solo: {},
        pan: {},
        ...(p.audio?.mixer || {})
      }
    },
    subtitle: {
      gayaDefault: 'shorts-tebal-kuning',
      mode: 'kelompok',
      posisi: 'bawah',
      ukuran: 42,
      font: 'Plus Jakarta Sans',
      warnaKunci: ['#F6C85F', '#E4572E'],
      bahasa: 'id',
      kataPerKelompok: 3,
      maksKarakterPerBaris: 28,
      ...(p.subtitle || {})
    },
    timeline: p.timeline || null,
    animasi: normalisasiKonfigAnimasi(p.animasi || bacaKonfigAnimasiGlobal()),
    brand: p.brand || null,
    ekspor: {
      preset: 'shorts-1080',
      resolusi: '1080x1920',
      fps: (p.pengaturan?.rasio || '9:16') === '9:16' ? 60 : 30,
      bitrate: (p.pengaturan?.rasio || '9:16') === '9:16' ? 8000000 : 4500000,
      format: 'mp4',
      riwayat: [],
      terakhir: null,
      ...(p.ekspor || {}),
      fps: batasiFps(p.ekspor?.fps ?? ((p.pengaturan?.rasio || '9:16') === '9:16' ? 60 : 30), 60)
    },
    thumbnail: {
      templateId: 'thm-01',
      teks: p.judul || 'Tips Cepat Hari Ini',
      subteks: 'Wajib tahu dalam 30 detik',
      lencana: 'BARU',
      tokohId: null,
      pose: 'tunjuk',
      ekspresi: 'kaget',
      latar: '#F6C85F',
      warnaTeks: '#2B2622',
      font: 'Bricolage Grotesque',
      hasilId: null,
      ...(p.thumbnail || {})
    },
    prompt: {
      target: 'veo',
      gayaPanjang: 'detail',
      konsistensi: { terkunci: false, catatanGaya: '' },
      scenePrompt: [],
      ...(p.prompt || {})
    },
    unggah: {
      judul: [],
      deskripsiPendek: '',
      deskripsiPanjang: '',
      hashtag: [],
      jamPosting: '19.00 – 21.00 WIB',
      platform: 'TikTok & Reels',
      ...(p.unggah || {})
    },
    versi: 8
  };

  return proyekBaru;
}

export async function buatProyek(opsi = {}) {
  const sekarang = new Date().toISOString();
  const draf = migrasiProyek({
    ...opsi,
    id: opsi.id || buatId('pry'),
    judul: (opsi.judul || '').trim() || 'Proyek Baru',
    dibuat: sekarang,
    diubah: sekarang,
    status: opsi.status || 'draf',
    langkahTerakhir: Number(opsi.langkahTerakhir || 1),
    pengaturan: opsi.pengaturan || {},
    ide: opsi.ide || {}
  });
  await simpanSatu('proyek', draf);
  return draf;
}

export async function ambilProyek(id) {
  const raw = await ambilSatu('proyek', id);
  return raw ? migrasiProyek(raw) : null;
}

export async function daftarProyek() {
  const semua = await ambilSemua('proyek');
  return semua
    .map(migrasiProyek)
    .filter(Boolean)
    .sort((a, b) => new Date(b.diubah) - new Date(a.diubah));
}

export async function simpanProyek(proyek) {
  const diperbarui = migrasiProyek({
    ...proyek,
    diubah: new Date().toISOString()
  });
  await simpanSatu('proyek', diperbarui);
  return diperbarui;
}

export async function duplikatProyek(id) {
  const asal = await ambilProyek(id);
  if (!asal) return null;
  const salinan = migrasiProyek({
    ...structuredClone(asal),
    id: buatId('pry'),
    judul: `${asal.judul} (Salinan)`,
    dibuat: new Date().toISOString(),
    diubah: new Date().toISOString(),
    status: 'draf'
  });
  await simpanSatu('proyek', salinan);
  return salinan;
}

export async function hapusProyek(id) {
  return hapusSatu('proyek', id);
}

export async function ubahNama(id, judulBaru) {
  const p = await ambilProyek(id);
  if (!p) return null;
  p.judul = (judulBaru || '').trim() || p.judul;
  return simpanProyek(p);
}

// Hapus field sensitif (tidak pernah ekspor API key)
export function sanitasiUntukEkspor(proyek) {
  const salinan = structuredClone(proyek);
  delete salinan.apiKey;
  return salinan;
}

export function eksporProyekJson(proyek) {
  return JSON.stringify(sanitasiUntukEkspor(proyek), null, 2);
}

export function validasiStrukturProyek(obj) {
  if (!obj || typeof obj !== 'object') return { sah: false, alasan: 'Berkas bukan objek JSON yang valid.' };
  if (typeof obj.judul !== 'string' || !obj.judul.trim()) {
    return { sah: false, alasan: 'Proyek wajib memiliki judul.' };
  }
  if (!obj.pengaturan || typeof obj.pengaturan !== 'object') {
    return { sah: false, alasan: 'Bagian pengaturan proyek tidak ditemukan.' };
  }
  return { sah: true };
}

export async function imporProyekJson(teksJson) {
  let obj;
  try {
    obj = JSON.parse(teksJson);
  } catch {
    throw new Error('Format JSON tidak valid atau rusak.');
  }
  const cek = validasiStrukturProyek(obj);
  if (!cek.sah) throw new Error(cek.alasan);

  const baru = migrasiProyek({
    ...obj,
    id: buatId('pry'),
    judul: `${obj.judul} (Impor)`,
    dibuat: new Date().toISOString(),
    diubah: new Date().toISOString()
  });
  await simpanSatu('proyek', baru);
  return baru;
}

// Riwayat Undo/Redo maksimal 50 snapshot
export class RiwayatSnapshot {
  constructor(maks = 50) {
    this.maks = maks;
    this.tumpukan = [];
    this.indeks = -1;
  }

  catat(data) {
    const salinan = JSON.stringify(data);
    if (this.indeks >= 0 && this.tumpukan[this.indeks] === salinan) return;
    this.tumpukan = this.tumpukan.slice(0, this.indeks + 1);
    this.tumpukan.push(salinan);
    if (this.tumpukan.length > this.maks) {
      this.tumpukan.shift();
    }
    this.indeks = this.tumpukan.length - 1;
  }

  bisaUndo() {
    return this.indeks > 0;
  }

  bisaRedo() {
    return this.indeks >= 0 && this.indeks < this.tumpukan.length - 1;
  }

  undo() {
    if (!this.bisaUndo()) return null;
    this.indeks--;
    return JSON.parse(this.tumpukan[this.indeks]);
  }

  redo() {
    if (!this.bisaRedo()) return null;
    this.indeks++;
    return JSON.parse(this.tumpukan[this.indeks]);
  }
}

export function buatAutosave(fnSimpan, jedaMs = 3000) {
  let timer = null;
  return {
    jadwalkan(data, onStatus) {
      if (onStatus) onStatus('Menyimpan...');
      clearTimeout(timer);
      timer = setTimeout(async () => {
        try {
          await fnSimpan(data);
          if (onStatus) onStatus('Tersimpan • baru saja');
        } catch {
          if (onStatus) onStatus('Gagal menyimpan');
        }
      }, jedaMs);
    },
    batal() {
      clearTimeout(timer);
    }
  };
}
