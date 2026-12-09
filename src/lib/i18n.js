// Kamus string antarmuka terpusat (fondasi i18n dengan bahasa aktif Indonesia)
import { bacaPengaturan, tulisPengaturan } from './storage.js';

export const KAMUS_TEKS = {
  id: {
    namaAplikasi: 'Kanvas Cerita',
    tagline: 'Studio produksi video pendek lokal di browser',
    beranda: 'Beranda',
    proyekSaya: 'Proyek Saya',
    galeriGaya: 'Galeri Gaya',
    semuaTool: 'Semua Tool',
    gudangAset: 'Gudang Aset',
    pengaturan: 'Pengaturan',
    proyekBaru: '+ Proyek Baru',
    cariShortcut: 'Cari (Ctrl+K)',
    simpan: 'Simpan',
    ekspor: 'Ekspor',
    tutup: 'Tutup',
    batal: 'Batal',
    privasiLokal: 'Diproses 100% lokal di browser Anda — file tidak pernah diunggah ke server.'
  },
  en: {
    namaAplikasi: 'Kanvas Cerita',
    tagline: 'Local browser-first short video studio',
    beranda: 'Home',
    proyekSaya: 'My Projects',
    galeriGaya: 'Style Gallery',
    semuaTool: 'All Tools',
    gudangAset: 'Asset Vault',
    pengaturan: 'Settings',
    proyekBaru: '+ New Project',
    cariShortcut: 'Search (Ctrl+K)',
    simpan: 'Save',
    ekspor: 'Export',
    tutup: 'Close',
    batal: 'Cancel',
    privasiLokal: 'Processed 100% locally in your browser — files never leave your device.'
  }
};

export function bahasaAktif() {
  const b = bacaPengaturan('bahasa-antarmuka', 'id');
  return KAMUS_TEKS[b] ? b : 'id';
}

export function aturBahasaAktif(kode) {
  tulisPengaturan('bahasa-antarmuka', KAMUS_TEKS[kode] ? kode : 'id');
}

export function t(kunci, fallback = '') {
  const b = bahasaAktif();
  return KAMUS_TEKS[b]?.[kunci] || KAMUS_TEKS.id[kunci] || fallback || kunci;
}
