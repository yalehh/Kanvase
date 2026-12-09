# Arsitektur Teknis Kanvas Cerita

## 1. Gambaran Umum
Kanvas Cerita dibangun memakai **ES Modules murni** tanpa dependensi runtime UI eksternal dan dibundle oleh Vite. Seluruh pengolahan gambar, audio, komposisi timeline, rendering SVG/Canvas, dan pembuatan arsip ZIP/PDF berlangsung langsung di sisi klien.

## 2. Struktur Direktori Utama
- `/src/main.js` — Titik masuk aplikasi, registrasi penyedia scene, inisialisasi font kustom, pencatat error lokal, dan registrasi Service Worker PWA (`/public/sw.js`).
- `/src/router.js` — Hash router (`#/beranda`, `#/semua-tool`, `#/proyek`, `#/proyek/<id>/langkah/<1-5>`, `#/galeri-gaya`, `#/aset`, `#/pengaturan`, `#/tool/<id>`) dengan `import()` dinamis per halaman.
- `/src/data/` — Sumber data deklaratif JSON (`tools.json`, `kategori.json`, `template.json`, `demo.json`, `bank-ide.json`, `tokoh-bagian.json`, `katalog-tokoh.json`, `format-prompt.json`, `platform.json`, `katalog-visual.json`).
- `/src/lib/` — Logika domain inti:
  - `storage.js` — Wrapper IndexedDB (`kanvas-cerita` v3 dengan 11 object store) + fallback `localStorage`, auto-cadangan bergulir 5 versi, sanitasi SVG, dan penyamaran kunci API di log error.
  - `proyek.js` — Model data proyek versi 8 dengan migrasi berurutan mundur (v1–v7 → v8), undo/redo snapshot, dan autosave.
  - `renderer.js` & `scene-provider.js` — Mesin render SVG beranimasi per scene dengan registri `daftarPenyediaScene()` untuk `slideshow`, `komik`, `logo`, `karusel`, dan `potongan`.
  - `media/` — Pengolah gambar lokal (`gambar.js`: validasi 15MB, koreksi orientasi EXIF JPEG, downscale, ekstrak palet), generator QR SVG (`qr.js`), dan helper ekspor video/PDF/ZIP (`ekspor-tool.js`).
  - `suara/`, `musik/`, `subtitle/`, `timeline/`, `ekspor/` — Mesin audio prosedural Web Audio API, mixer offline, dan perekam Canvas `MediaRecorder`.

## 3. Skema Penyimpanan Lokal (IndexedDB `VERSI_DB = 3`)
1. `proyek` — Data proyek, scene, media tool visual, timeline, dan pengaturan ekspor.
2. `aset` — Gambar, potongan objek, logo, tokoh kustom, rekaman audio, thumbnail, dan font kustom.
3. `kutipan`, `cacheAudio`, `brand`, `seri`, `kalender`, `performa`, `tautanBio`, `presetPengguna`, `cadangan`.

## 4. Prinsip Keamanan & Privasi
- API key disimpan hanya di `localStorage` perangkat pengguna dan disaring oleh `sanitasiUntukEkspor()` serta `samarkanTeksSensitif()`.
- SVG unggahan dibersihkan dari tag `<script>`, `<foreignObject>`, atribut `on*`, dan URI `javascript:`.
- Header CSP di `index.html` membatasi eksekusi skrip ke origin aplikasi (`'self'`).
