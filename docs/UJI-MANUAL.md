# Daftar Uji Manual Kanvas Cerita

Gunakan daftar ini untuk memverifikasi seluruh fitur inti setelah membangun atau memperbarui aplikasi:

## A. Fondasi, Navigasi & Katalog
- [ ] Buka `#/semua-tool` dan pastikan seluruh **41 tool** berstatus **Aktif** (0 label "Segera hadir").
- [ ] Tekan `Ctrl+K`, ketik kata kunci (misalnya `komik`), pastikan hasil terkelompok tampil dan bisa dipilih dengan panah + Enter.
- [ ] Uji pergantian tema Terang ↔ Gelap ↔ Kontras Tinggi di `#/pengaturan`.

## B. Tool Visual Lanjutan (Tahap 7)
- [ ] **Foto Jadi Gerak**: klik "Pakai Foto Contoh", ubah titik fokus dengan mengklik kanvas, klik "Cocokkan dengan Musik", dan sisipkan ke proyek.
- [ ] **Panel Komik**: ubah teks dengan "Bagi ke Panel Otomatis", putar sorot panel, dan ekspor `.pdf`.
- [ ] **Animator Logo**: sinkronkan Brand Kit, putar animasi + SFX, dan tambahkan jadi Intro scene proyek.
- [ ] **Pembuat Karusel**: buat slide otomatis, sinkronkan warna ke semua slide, dan ekspor `.zip`.
- [ ] **Penghapus Latar Gambar**: muat foto contoh, klik latar dengan Pilih Warna, tambah garis tepi stiker putih, dan simpan sebagai aset potongan.

## C. Wizard & Ekspor Video
- [ ] Buka proyek yang berisi scene hasil Tahap 7 pada `#/proyek/<id>/langkah/5`.
- [ ] Pastikan pratinjau memutar animasi dengan lancar tanpa error konsol dan tombol Ekspor Video menghasilkan `.webm`.

## D. Penerbitan, Aset & Cadangan (Tahap 8)
- [ ] **Gudang Aset**: ubah nama aset, tandai favorit, lihat indikator kuota browser.
- [ ] **Pembuat Tautan Bio**: ubah tautan, pastikan QR Code SVG tergambar, dan ekspor file HTML mandiri.
- [ ] **Impor/Ekspor Proyek**: unduh cadangan `.zip`, pastikan tidak ada API key di dalam JSON arsip.
- [ ] Uji tampilan responsif pada lebar ponsel `390px` tanpa gulir horizontal.
