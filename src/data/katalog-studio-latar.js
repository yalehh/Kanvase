// Indeks Katalog Studio Latar (5 Preset Lama + 10 Preset Baru dalam modul terpisah)
import {
  GRUP_PRESET_LATAR,
  KATEGORI_PROPERTI_LATAR,
  LABEL_LAPISAN_LATAR,
  POLA_PRESET_LAMA,
  SLOT_TAMBAHAN_PRESET_LAMA
} from './studio-latar/konstanta.js';
import { PROPERTI_TAMBAHAN_PRESET_LAMA } from './studio-latar/tambahan-preset-lama.js';
import { PRESET_WARUNG_KOPI_PAGI } from './studio-latar/warung-kopi-pagi.js';
import { PRESET_DAPUR_NENEK } from './studio-latar/dapur-nenek.js';
import { PRESET_RUANG_TAMU_LESEHAN } from './studio-latar/ruang-tamu-lesehan.js';
import { PRESET_TOKO_KELONTONG } from './studio-latar/toko-kelontong.js';
import { PRESET_TERAS_HUJAN } from './studio-latar/teras-hujan.js';
import { PRESET_PERPUSTAKAAN_MUNGIL } from './studio-latar/perpustakaan-mungil.js';
import { PRESET_BENGKEL_MOTOR } from './studio-latar/bengkel-motor.js';
import { PRESET_PENDOPO_DESA } from './studio-latar/pendopo-desa.js';
import { PRESET_ROOFTOP_KAFE_SENJA } from './studio-latar/rooftop-kafe-senja.js';
import { PRESET_STUDIO_PODCAST } from './studio-latar/studio-podcast.js';

export {
  GRUP_PRESET_LATAR,
  KATEGORI_PROPERTI_LATAR,
  LABEL_LAPISAN_LATAR,
  POLA_PRESET_LAMA,
  SLOT_TAMBAHAN_PRESET_LAMA,
  PROPERTI_TAMBAHAN_PRESET_LAMA
};

export const SPESIFIKASI_10_PRESET_BARU = [
  PRESET_WARUNG_KOPI_PAGI,
  PRESET_DAPUR_NENEK,
  PRESET_RUANG_TAMU_LESEHAN,
  PRESET_TOKO_KELONTONG,
  PRESET_TERAS_HUJAN,
  PRESET_PERPUSTAKAAN_MUNGIL,
  PRESET_BENGKEL_MOTOR,
  PRESET_PENDOPO_DESA,
  PRESET_ROOFTOP_KAFE_SENJA,
  PRESET_STUDIO_PODCAST
];

export const PETA_SPEC_10_PRESET_BARU = Object.fromEntries(
  SPESIFIKASI_10_PRESET_BARU.map((s) => [s.id, s])
);
