// Spesifikasi Preset Latar: teras-hujan
import { prop } from './konstanta.js';

// BARU 5: Teras Rumah Saat Hujan
export const PRESET_TERAS_HUJAN = {
  id: 'teras-hujan',
  nama: 'Teras Rumah Saat Hujan',
  ikon: '🌧️',
  grup: 'Rumah',
  judulProyek: 'Berteduh di Teras Saat Hujan',
  deskripsi: 'Teras rumah asri dengan kursi rotan, tanaman hias, tirai bambu, dan rintik hujan.',
  tipeRuang: 'semi-luar',
  varianWaktu: {
    hujan: { id: 'hujan', nama: 'Hujan', ikon: '🌧️', dinding: '#CBD5E1', lantai: '#94A3B8', sekunder: '#475569', aksen: '#F6C85F', langitAtas: '#334155', langitBawah: '#64748B', lampuNyala: true, hujan: true, gelap: 0.22 },
    pagi: { id: 'pagi', nama: 'Pagi', ikon: '🌅', dinding: '#F5EFE6', lantai: '#D6CCC2', sekunder: '#8D5B4C', aksen: '#52B788', langitAtas: '#7DD3FC', langitBawah: '#FEF3C7', lampuNyala: false, hujan: false, gelap: 0.04 },
    siang: { id: 'siang', nama: 'Siang', ikon: '☀️', dinding: '#FAF6F0', lantai: '#E3D5CA', sekunder: '#9C6644', aksen: '#E4572E', langitAtas: '#38BDF8', langitBawah: '#BAE6FD', lampuNyala: false, hujan: false, gelap: 0 },
    sore: { id: 'sore', nama: 'Sore', ikon: '🌇', dinding: '#F2CC8F', lantai: '#C6AC8F', sekunder: '#6D4C3D', aksen: '#F4A261', langitAtas: '#EA5837', langitBawah: '#FDBA74', lampuNyala: true, hujan: false, gelap: 0.14 },
    malam: { id: 'malam', nama: 'Malam', ikon: '🌙', dinding: '#334155', lantai: '#475569', sekunder: '#1E293B', aksen: '#FDE047', langitAtas: '#0F172A', langitBawah: '#1E293B', lampuNyala: true, hujan: true, gelap: 0.3 }
  },
  varianDefault: 'hujan',
  bidangWarna: [
    { key: 'warnaDinding', label: 'Dinding' },
    { key: 'warnaLantai', label: 'Lantai' },
    { key: 'warnaSekunder', label: 'Pagar' },
    { key: 'warnaAksen', label: 'Aksen' }
  ],
  polaPilihan: [
    { id: 'keramik-teras', nama: 'Keramik Teras' },
    { id: 'batu-alam', nama: 'Batu Alam' },
    { id: 'kayu', nama: 'Papan Kayu' },
    { id: 'semen', nama: 'Semen Halus' },
    { id: 'bata-merah', nama: 'Bata Merah' }
  ],
  polaDefault: 'keramik-teras',
  slotTokoh: {
    kursi: { id: 'kursi', nama: 'Duduk di Kursi Rotan', x: 30, y: 63, hadap: 'kanan' },
    pagar: { id: 'pagar', nama: 'Bersandar di Pagar', x: 74, y: 62, hadap: 'kiri' },
    tangga: { id: 'tangga', nama: 'Di Anak Tangga Teras', x: 52, y: 71, hadap: 'kanan' },
    ambangPintu: { id: 'ambangPintu', nama: 'Di Ambang Pintu', x: 42, y: 62, hadap: 'kanan' },
    jongkok: { id: 'jongkok', nama: 'Jongkok di Lantai Teras', x: 58, y: 69, hadap: 'kiri' }
  },
  slotDefault: 'ambangPintu',
  bidangTeks: [
    { key: 'nomorRumah', label: 'Nomor Rumah Teras', default: 'NO. 17', max: 12 },
    { key: 'catatanBel', label: 'Label Bel Pintu', default: 'TEKAN BEL', max: 14 }
  ],
  properti: [
    prop('talangAir', 'Talang Air Atap', 'Struktur & Dinding', 'FAR', 180, 42, 'talang', { ukuran: 'besar' }),
    prop('gentengBocor', 'Tetesan Air dari Talang', 'Alam & Hewan', 'FOREGROUND', 248, 86, 'tetesan', { animasi: 'hujan' }),
    prop('tiraiBambu', 'Tirai Bambu Gulung', 'Struktur & Dinding', 'FAR', 72, 114, 'tirai', { animasi: 'tirai' }),
    prop('lampuTeras', 'Lampu Dinding Teras', 'Pencahayaan', 'FAR', 142, 134, 'lampu-lentera', { animasi: 'lampu' }),
    prop('nomorRumah', 'Plakat Nomor Rumah', 'Dekorasi & Teks', 'FAR', 214, 152, 'plakat-nomor', { teksKey: 'nomorRumah' }),
    prop('belPintu', 'Bel Pintu Teras', 'Elektronik & Alat', 'FAR', 214, 198, 'bel', { teksKey: 'catatanBel' }),
    prop('burungSangkar', 'Sangkar Burung Gantung', 'Alam & Hewan', 'FAR', 284, 118, 'sangkar-burung', { animasi: 'melayang' }),
    prop('potTanamanGantung', 'Pot Tanaman Gantung', 'Alam & Hewan', 'FAR', 42, 118, 'pot-gantung', { animasi: 'melayang' }),
    prop('sirihGading', 'Tanaman Sirih Gading', 'Alam & Hewan', 'FAR', 318, 128, 'pot-gantung'),
    prop('jemuran', 'Jemuran Lipat Teduh', 'Barang Harian', 'MID', 298, 304, 'jemuran', { ukuran: 'sedang' }),
    prop('jasHujan', 'Jas Hujan Tergantung', 'Barang Harian', 'MID', 256, 266, 'gantungan'),
    prop('pagarKayu', 'Pagar Kayu Teras Kiri', 'Struktur & Dinding', 'MID', 68, 342, 'pagar-kayu', { ukuran: 'sedang' }),
    prop('pagarBesi', 'Pagar Besi Teras Kanan', 'Struktur & Dinding', 'MID', 294, 342, 'pagar-besi', { ukuran: 'sedang', tempatTokoh: { id: 'pagar', nama: 'Bersandar di Pagar', x: 74, y: 62, hadap: 'kiri' } }),
    prop('kursiRotan', 'Kursi Rotan Santai', 'Furnitur', 'MID', 88, 384, 'kursi-rotan', { ukuran: 'sedang', tempatTokoh: { id: 'kursi', nama: 'Duduk di Kursi Rotan', x: 30, y: 63, hadap: 'kanan' } }),
    prop('mejaKecil', 'Meja Kecil Bundar', 'Furnitur', 'MID', 142, 404, 'meja-bundar'),
    prop('gelasTeh', 'Gelas Teh Panas', 'Barang Harian', 'MID', 136, 388, 'gelas-kopi', { animasi: 'uap' }),
    prop('termos', 'Termos Teh Teras', 'Barang Harian', 'MID', 156, 384, 'termos'),
    prop('radio', 'Radio Kecil Teras', 'Elektronik & Alat', 'MID', 144, 424, 'radio'),
    prop('koran', 'Koran Pagi Teras', 'Dekorasi & Teks', 'MID', 124, 394, 'koran'),
    prop('bangkuPanjang', 'Bangku Panjang Kayu', 'Furnitur', 'MID', 268, 396, 'bangku-panjang', { ukuran: 'sedang' }),
    prop('kursiPlastik', 'Kursi Plastik Cadangan', 'Furnitur', 'MID', 214, 396, 'kursi-plastik'),
    prop('kipasAngin', 'Kipas Angin Portabel', 'Elektronik & Alat', 'MID', 48, 354, 'kipas', { animasi: 'kipas' }),
    prop('lampuMinyak', 'Lampu Minyak Cadangan', 'Pencahayaan', 'MID', 262, 368, 'lampu-minyak', { animasi: 'api' }),
    prop('rakSepatu', 'Rak Sepatu Teras', 'Furnitur', 'MID', 194, 424, 'rak-sepatu'),
    prop('sepatuSekolah', 'Sepatu Sekolah Rapi', 'Barang Harian', 'MID', 186, 434, 'sepatu'),
    prop('sandal', 'Sandal Teras Basah', 'Barang Harian', 'NEAR', 164, 474, 'sandal'),
    prop('keset', 'Keset Sabut Kelapa', 'Barang Harian', 'NEAR', 142, 466, 'keset'),
    prop('payungTerbuka', 'Payung Terbuka Mengering', 'Barang Harian', 'NEAR', 298, 456, 'payung-terbuka'),
    prop('payungTertutup', 'Payung Lipat Tertutup', 'Barang Harian', 'NEAR', 228, 444, 'payung-tutup'),
    prop('sepeda', 'Sepeda Berteduh', 'Elektronik & Alat', 'NEAR', 318, 446, 'sepeda', { ukuran: 'sedang' }),
    prop('keranjangCucian', 'Keranjang Cucian Kering', 'Barang Harian', 'NEAR', 248, 488, 'keranjang'),
    prop('potBesar', 'Pot Tanaman Besar', 'Alam & Hewan', 'NEAR', 44, 454, 'pot-tanaman', { ukuran: 'sedang' }),
    prop('anggrek', 'Pot Anggrek Mekar', 'Alam & Hewan', 'MID', 34, 314, 'anggrek'),
    prop('kaktus', 'Kaktus Mini di Pagar', 'Alam & Hewan', 'MID', 318, 314, 'kaktus'),
    prop('vas', 'Vas Kaca Teras', 'Dekorasi & Teks', 'MID', 142, 382, 'vas'),
    prop('kucingTidur', 'Kucing Tidur Berteduh', 'Alam & Hewan', 'NEAR', 94, 486, 'kucing'),
    prop('lampuTaman', 'Lampu Taman Halaman', 'Pencahayaan', 'NEAR', 42, 514, 'lampu-taman', { animasi: 'lampu' }),
    prop('genangan', 'Genangan Air Hujan', 'Alam & Hewan', 'NEAR', 196, 548, 'genangan'),
    prop('kodok', 'Kodok Kecil di Genangan', 'Alam & Hewan', 'NEAR', 214, 538, 'kodok'),
    prop('daunBasah', 'Daun Basah Sudut Depan', 'Alam & Hewan', 'FOREGROUND', 318, 566, 'daun-depan')
  ]
};
