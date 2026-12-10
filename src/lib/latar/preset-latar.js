// Katalog 5 Preset Latar Modular Neo-Brutalist (Kamar Belajar, Kota Malam, Taman Kota, Ruang Kelas, Luar Angkasa)

const PRESET_MODULAR = [
  {
    id: 'kamar-belajar-malam',
    nama: 'Kamar Belajar Malam Hari',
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

export const PRESET_LATAR = [...PRESET_MODULAR];

export function ambilPresetLatar(id) {
  return PRESET_LATAR.find((p) => p.id === id) || PRESET_LATAR[0];
}

export function renderOpsiPresetLatarGrouped(terpilihId = 'kamar-belajar-malam') {
  const adaTerpilih = PRESET_LATAR.some((p) => p.id === terpilihId);
  const target = adaTerpilih ? terpilihId : PRESET_LATAR[0].id;
  return PRESET_LATAR.map((l) => `<option value="${l.id}" ${l.id === target ? 'selected' : ''}>${l.nama}</option>`).join('');
}
