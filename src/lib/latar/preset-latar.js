// Katalog 15 Preset Latar Modular Neo-Brutalist (5 Preset Lama + 10 Preset Baru dalam 4 Grup)
import { GRUP_PRESET_LATAR, SPESIFIKASI_10_PRESET_BARU } from '../../data/katalog-studio-latar.js';

export { GRUP_PRESET_LATAR };

const PRESET_MODULAR_LAMA = [
  {
    id: 'kamar-belajar-malam',
    nama: 'Kamar Belajar Malam Hari',
    grup: 'Rumah',
    kategori: 'Ruangan Modular',
    temaBentuk: 'modular',
    modular: true,
    warnaUtama: '#F4E8D2',
    warnaLangitBawah: '#EAD7B7',
    warnaAksen: '#F6C85F',
    warnaBukit: '#1F7A8C',
    warnaAwan: '#F4E8D2'
  },
  {
    id: 'kota-malam',
    nama: 'Kota Malam',
    grup: 'Luar Ruangan',
    kategori: 'Ruangan Modular',
    temaBentuk: 'modular',
    modular: true,
    warnaUtama: '#181E4B',
    warnaLangitBawah: '#311D5C',
    warnaAksen: '#FF4F8B',
    warnaBukit: '#2A1859',
    warnaAwan: '#F6C85F'
  },
  {
    id: 'taman-kota',
    nama: 'Taman Kota',
    grup: 'Luar Ruangan',
    kategori: 'Ruangan Modular',
    temaBentuk: 'modular',
    modular: true,
    warnaUtama: '#BBE6FF',
    warnaLangitBawah: '#E8F7D6',
    warnaAksen: '#F6C85F',
    warnaBukit: '#52B788',
    warnaAwan: '#BEE9FF'
  },
  {
    id: 'kelas',
    nama: 'Ruang Kelas',
    grup: 'Usaha dan Tempat Kerja',
    kategori: 'Ruangan Modular',
    temaBentuk: 'modular',
    modular: true,
    warnaUtama: '#FFF1D0',
    warnaLangitBawah: '#F4E2BC',
    warnaAksen: '#E4572E',
    warnaBukit: '#1E5B42',
    warnaAwan: '#FFF1D0'
  },
  {
    id: 'luar-angkasa',
    nama: 'Luar Angkasa',
    grup: 'Luar Ruangan',
    kategori: 'Ruangan Modular',
    temaBentuk: 'modular',
    modular: true,
    warnaUtama: '#0E0B2B',
    warnaLangitBawah: '#1C144E',
    warnaAksen: '#4ADE80',
    warnaBukit: '#160B3B',
    warnaAwan: '#4ADE80'
  }
];

const PRESET_MODULAR_BARU = SPESIFIKASI_10_PRESET_BARU.map((spec) => {
  const v = spec.varianWaktu[spec.varianDefault] || Object.values(spec.varianWaktu)[0];
  return {
    id: spec.id,
    nama: spec.nama,
    grup: spec.grup,
    kategori: spec.grup,
    temaBentuk: 'modular',
    modular: true,
    baru: true,
    warnaUtama: v.dinding,
    warnaLangitBawah: v.lantai,
    warnaAksen: v.aksen,
    warnaBukit: v.sekunder,
    warnaAwan: v.dinding
  };
});

export const PRESET_LATAR = [...PRESET_MODULAR_LAMA, ...PRESET_MODULAR_BARU];

export function ambilPresetLatar(id) {
  if (id === 'ruang-kelas') return PRESET_LATAR.find((p) => p.id === 'kelas') || PRESET_LATAR[0];
  return PRESET_LATAR.find((p) => p.id === id) || PRESET_LATAR[0];
}

export function cariPresetLatar(kata = '') {
  const q = String(kata || '').trim().toLowerCase();
  if (!q) return [...PRESET_LATAR];
  return PRESET_LATAR.filter(
    (p) =>
      p.nama.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      String(p.grup || '').toLowerCase().includes(q)
  );
}

export function renderOpsiPresetLatarGrouped(terpilihId = 'kamar-belajar-malam', kataCari = '', opsi = {}) {
  const daftar = cariPresetLatar(kataCari);
  const sumber = daftar.length ? daftar : PRESET_LATAR;
  const adaTerpilih = sumber.some((p) => p.id === terpilihId);
  const target = opsi?.izinkanKosong && !adaTerpilih ? '' : (adaTerpilih ? terpilihId : sumber[0].id);

  return GRUP_PRESET_LATAR.map((grup) => {
    const anggota = sumber.filter((p) => p.grup === grup);
    if (anggota.length === 0) return '';
    const opsiHtml = anggota
      .map((l) => `<option value="${l.id}" ${l.id === target ? 'selected' : ''}>${l.nama}</option>`)
      .join('');
    return `<optgroup label="${grup} (${anggota.length})">${opsiHtml}</optgroup>`;
  }).join('');
}
