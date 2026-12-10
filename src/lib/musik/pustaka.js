// Pustaka Musik Prosedural: 212 trek lintas 14 genre Nusantara & modern dengan seed, BPM, tangga nada, akor, & pemilih otomatis
import {
  TANGGA_NADA_DATA,
  DAFTAR_TRACK_MUSIK_DATA,
  KELOMPOK_MOOD_MUSIK_DATA,
  ALIAS_TRACK_LAMA
} from '../../data/katalog-musik.js';

export const TANGGA_NADA = TANGGA_NADA_DATA;
export const DAFTAR_TRACK_MUSIK = DAFTAR_TRACK_MUSIK_DATA;
export const KELOMPOK_MOOD_MUSIK = KELOMPOK_MOOD_MUSIK_DATA;

export function ambilTrackMusik(id) {
  const targetId = ALIAS_TRACK_LAMA[id] || id;
  return DAFTAR_TRACK_MUSIK.find((t) => t.id === targetId) || DAFTAR_TRACK_MUSIK[0];
}

export function ambilFrekuensiSkala(skala, nadaDasar = 60, langkah = 0) {
  const arr = TANGGA_NADA[skala] || TANGGA_NADA.mayor;
  const oktaf = Math.floor(langkah / arr.length);
  const idx = ((langkah % arr.length) + arr.length) % arr.length;
  const midi = nadaDasar + arr[idx] + oktaf * 12;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function rekomendasiMusikUntukProyek(proyek) {
  const teks = `${proyek?.judul || ''} ${proyek?.pengaturan?.tujuan || ''} ${proyek?.pengaturan?.nada || ''} ${proyek?.gaya?.kelompok || ''} ${proyek?.ide?.topik || ''}`.toLowerCase();
  if (/sawah|desa|budaya|tradisional|gamelan|nusantara|wayang/.test(teks)) return 'gamelan-pentatonik-01';
  if (/jaipong|kendang|tari|rakyat/.test(teks)) return 'kendang-jaipong-01';
  if (/keroncong|nostalgia|tempo dulu|rindu|senja/.test(teks)) return 'keroncong-01';
  if (/koplo|dangdut|goyang|pesta/.test(teks)) return 'dangdut-koplo-ringan-01';
  if (/horor|misteri|hantu|malam gelap|seram/.test(teks)) return 'horor-ringan-01';
  if (/komedi|lucu|jenaka|ngakak|receh/.test(teks)) return 'musik-komedi-01';
  if (/anak|bocah|dongeng|kartun|bulan/.test(teks)) return 'musik-anak-ceria-01';
  if (/jazz|kafe|kopi|sore/.test(teks)) return 'jazz-santai-01';
  if (/lofi|lo-fi|belajar|tenang|fokus/.test(teks)) return 'lo-fi-santai-01';
  if (/dramatis|epik|sinematik|sedih|haru/.test(teks)) return 'orkestral-sinematik-01';
  if (/rock|aksi|olahraga|semangat/.test(teks)) return 'rock-ringan-01';
  if (/berita|teknologi|futuristik|elektronik/.test(teks)) return 'elektronik-hangat-01';
  if (/ambient|hening|meditasi|alam/.test(teks)) return 'ambient-01';
  return 'pop-akustik-01';
}

// "Pilihkan Musik Otomatis" berdasarkan genre/suasana/durasi proyek dengan opsi variasi
export function pilihkanMusikOtomatis(konteks = {}, variasiSeed = 0) {
  const dasarId = konteks.genreMusikBawaan || rekomendasiMusikUntukProyek(konteks);
  const trackDasar = ambilTrackMusik(dasarId);
  const satuGenre = DAFTAR_TRACK_MUSIK.filter((t) => t.mood === trackDasar.mood);
  if (!satuGenre.length) return trackDasar;
  const idx = Math.abs(Number(variasiSeed || 0)) % satuGenre.length;
  return satuGenre[idx];
}
