# Kanvas Cerita

**Kanvas Cerita** adalah studio produksi konten video pendek berbahasa Indonesia yang berjalan **100% lokal di browser** tanpa backend atau unggahan file pribadi ke server.

## Fitur Utama
- **41 Tool Produksi Aktif** mencakup seluruh alur kerja kreator:
  - **Ide & Riset**: Ruang Ide (120 bank ide), Pemburu Tren, Penguji Hook, Peringkas Artikel, Bank Kutipan & Fakta.
  - **Naskah & Cerita**: Papan Cerita seret-geser, Penulis Naskah, Pemoles Naskah, Pembuat Dialog, Pembuat Kuis Cepat, Audit Skor Retensi.
  - **Visual & Animasi**: Panggung Gaya (62 gaya SVG), Bengkel Tokoh (500 tokoh Nusantara + rakit modular), Perpustakaan Pose (42 pose & aksi), Animasi Teks Kinetik, Infografik Bergerak, Pembuat Latar (11 tempat), **Foto Jadi Gerak** (44 efek gerak, 42 transisi, 32 filter, BPM sync), **Panel Komik Bergerak**, **Animator Logo**, dan **Penghapus Latar Gambar** lokal.
  - **Suara, Musik & Teks Layar**: Ruang Rekam Suara, Pembersih Audio, Gudang Efek Suara (84 SFX), Pencampur Musik (104 musik prosedural termasuk Gamelan & Pop Nusantara), Penerjemah & Dubbing, Meja Subtitle (52 gaya), Editor SRT/VTT, Video Lirik.
  - **Penerbitan & Skala Produksi**: Pembuat Thumbnail (30 templat + cek kontras WCAG AA), Pembuat Karusel (PDF/ZIP/Video), Caption & Hashtag (6 platform), Jadwal Posting (Kanban, Kalender, `.ics`), Pembuat Tautan Bio (HTML statis + QR Code SVG murni JS), Catatan Performa, Mode Seri (10–30 episode), Brand Kit, Pabrik Prompt (4 target AI), Pemecah Video Panjang, Gudang Aset, dan Impor/Ekspor Ruang Kerja `.zip`.
- **Wizard Produksi 5 Langkah**: Dari Ide → Naskah → Visual & Gaya → Suara, Musik & Subtitle → Pratinjau & Ekspor Video (WebM, WAV, SRT/VTT, PNG, PDF, ZIP).
- **Mode Demo Tanpa API Key**: Seluruh generator teks/ide bekerja langsung secara lokal memakai Mode Demo, atau hubungkan API key Gemini/AI pribadi di browser.
- **PWA & Offline-Ready**: Mendukung instalasi ke perangkat dan tema Terang / Gelap / Kontras Tinggi.

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
```
Buka `http://localhost:3000`. Untuk build produksi:
```bash
npm run build
```

## Pengujian & Verifikasi
```bash
node tools/cek-semua.js
```

## Dokumentasi Lengkap
- [Arsitektur Sistem](docs/ARSITEKTUR.md)
- [Panduan Pengguna & Tutorial](docs/PANDUAN-PENGGUNA.md)
- [Daftar Uji Manual](docs/UJI-MANUAL.md)
- [Catatan Perubahan](CHANGELOG.md)
