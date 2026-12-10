// Panel Editor Latar Modular: "Kamar Belajar Malam Hari"
// Memakai mesin editor terpadu agar memiliki seluruh fitur studio (40+ properti, 5 pola, slot dinamis, Undo/Redo, Mode Hemat, Tata Letak Saya).
import { POLA_PRESET_LAMA } from '../data/katalog-studio-latar.js';
import {
  DAFTAR_PROPERTI_KAMAR,
  VARIAN_WAKTU_KAMAR,
  SLOT_KARAKTER_KAMAR,
  normalisasiKonfigKamarBelajar,
  terapkanVarianWaktuKamar,
  acakDekorasiKamar,
  resetDekorasiKamar
} from '../lib/latar/kamar-belajar/index.js';
import { buatEditorLatarTerpadu } from './editor-latar-modular.js';

export const SPEC_KAMAR_BELAJAR = {
  id: 'kamar-belajar-malam',
  nama: 'Kamar Belajar Malam Hari',
  ikon: '🏠',
  judul: '🏠 Kustomisasi Kamar Belajar Malam Hari',
  judulPanggung: 'Kamar Belajar Malam Hari (9:16)',
  judulProyek: 'Belajar Malam Bersama Kiko',
  tombolProyek: '🏠 Buat Proyek Kamar Belajar (15s)',
  attrProp: 'data-latar-prop',
  legacyAttrProp: 'data-kamar-prop',
  datasetKey: 'latarProp',
  propTerkunci: ['wallpaper', 'lantai', 'vignette'],
  defaultProp: 'kucing',
  daftarProperti: DAFTAR_PROPERTI_KAMAR,
  varianWaktu: VARIAN_WAKTU_KAMAR,
  polaPilihan: POLA_PRESET_LAMA['kamar-belajar-malam'] || [],
  slotMap: SLOT_KARAKTER_KAMAR,
  normalisasi: normalisasiKonfigKamarBelajar,
  terapkanVarian: terapkanVarianWaktuKamar,
  acakDekorasi: acakDekorasiKamar,
  resetDekorasi: resetDekorasiKamar,
  bidangWarna: [
    { key: 'warnaDinding', label: 'Dinding' },
    { key: 'warnaLantai', label: 'Lantai' },
    { key: 'warnaKarpet', label: 'Karpet' },
    { key: 'warnaAksen', label: 'Aksen' }
  ],
  bidangTeks: [
    { key: 'poster', label: 'Teks Poster Motivasi', max: 22 },
    { key: 'papanTulisJudul', label: 'Judul Papan Tulis', max: 20 },
    { key: 'papanTulisBaris', label: 'Isi Papan Tulis (maks 3 baris)', tipe: 'textarea' },
    { key: 'stickyNotes', label: 'Sticky Notes (pisahkan koma)', tipe: 'csv', maxItems: 6, uppercase: false },
    { key: 'judulBuku', label: 'Judul Buku di Rak (pisahkan koma)', tipe: 'csv', maxItems: 5, uppercase: true }
  ]
};

export function buatEditorKamarBelajar({
  getLatar,
  setLatar,
  getSlotKarakter,
  setSlotKarakter,
  propertiTerpilihId = 'kucing',
  onSelectProperti,
  onPerubahan
}) {
  return buatEditorLatarTerpadu(SPEC_KAMAR_BELAJAR, {
    getLatar,
    setLatar,
    getSlotKarakter,
    setSlotKarakter,
    propertiTerpilihId,
    onSelectProperti,
    onPerubahan
  });
}
