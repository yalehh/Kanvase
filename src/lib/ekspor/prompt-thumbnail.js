// Pabrik Prompt, Pembuat Thumbnail (30 Templat SVG), dan Saran Checklist Unggah
import { buatAltTextTokoh } from '../tokoh/resep.js';
import { bungkusSvgTokohMandiri } from '../tokoh/rig.js';

export function buatPromptProyek(proyek, opsi = {}) {
  const target = opsi.target || proyek?.prompt?.target || 'veo';
  const modePanjang = opsi.gayaPanjang || proyek?.prompt?.gayaPanjang || 'detail';
  const gaya = proyek?.gaya || {};
  const tokohList = proyek?.tokoh || [];
  const rasio = proyek?.pengaturan?.rasio || '9:16';

  const deskripsiTokohTetap =
    tokohList.length > 0
      ? tokohList.map((t) => `${t.nama}: ${buatAltTextTokoh(t)}`).join('; ')
      : 'Ilustrasi karakter ramah gaya Nusantara';

  const blokKonsistensi = `Gaya visual ${gaya.nama || 'kertas hangat'}, palet ${gaya.palet?.utama || '#E4572E'} & ${gaya.palet?.sekunder || '#1F7A8C'}, tipe garis ${gaya.tipeGaris || 'tegas'}, rasio ${rasio}. Tokoh tetap: ${deskripsiTokohTetap}.`;

  const negatifBaku =
    'teks acak, jari cacat, wajah berubah antar adegan, watermark, buram, resolusi rendah, gaya foto realistis bertabrakan';

  const arSuffix = target === 'midjourney' ? ` --ar ${rasio} --v 6.1 --stylize 250` : '';

  const scenePrompts = (proyek?.scenes || []).map((s, idx) => {
    const kamera = s.efekKamera || 'diam';
    const pen = (s.penempatan || [])
      .map((p) => {
        const tk = tokohList.find((t) => t.id === p.tokohId);
        return tk ? `${tk.nama} pose ${p.pose || 'berdiri'} ekspresi ${p.ekspresi || 'senang'}` : '';
      })
      .filter(Boolean)
      .join(', ');

    const inti = `${s.deskripsiVisual || s.narasi}. Latar ${s.latar?.preset || 'rumah'}. ${pen ? `Aksi: ${pen}.` : ''}`;
    let positif = '';
    if (modePanjang === 'sederhana') {
      positif = `${inti} (${gaya.nama || 'kartun vektor bersih'}).${arSuffix}`;
    } else if (modePanjang === 'sinematik') {
      positif = `${blokKonsistensi} Adegan ${idx + 1} (${s.durasi} detik): ${inti} Kamera: ${kamera}, pencahayaan hangat terarah, komposisi vertikal dinamis.${target === 'veo' ? ` Narasi: "${s.narasi}".` : ''}${arSuffix}`;
    } else {
      positif = `${blokKonsistensi} Adegan ${idx + 1}: ${inti} Kamera: ${kamera}, durasi ${s.durasi} detik.${arSuffix}`;
    }

    return {
      sceneId: s.id,
      urutan: idx + 1,
      judul: s.judul,
      positif: positif.trim(),
      negatif: negatifBaku,
      kamera,
      cahaya: 'Cahaya hangat merata dengan kontras lembut',
      variasiKamera: [
        `Close-up ekspresi tokoh saat ${s.judul.toLowerCase()}`,
        `Medium shot sudut sedikit rendah menampilkan latar ${s.latar?.preset || 'utama'}`,
        `Wide shot dinamis dengan gerak geser halus`
      ]
    };
  });

  // Pemeriksa kontradiksi & panjang
  const peringatan = [];
  const maks = target === 'krea' ? 450 : target === 'midjourney' ? 500 : 900;
  for (const sp of scenePrompts) {
    if (sp.positif.length > maks) {
      peringatan.push(`Adegan ${sp.urutan}: panjang prompt (${sp.positif.length}) melebihi batas saran ${target} (${maks} karakter).`);
    }
  }
  if (tokohList.length === 0) {
    peringatan.push('Belum ada tokoh tetap di proyek; konsistensi karakter di AI tujuan mungkin bervariasi.');
  }

  return { target, blokKonsistensi, scenePrompts, peringatan };
}

export function eksporPromptKeFormat(hasilPrompt, format = 'txt') {
  if (format === 'json') return JSON.stringify(hasilPrompt, null, 2);
  if (format === 'csv') {
    const baris = ['Adegan,Judul,Kamera,Prompt Positif,Prompt Negatif'];
    for (const s of hasilPrompt.scenePrompts) {
      const esc = (v) => `"${String(v || '').replace(/"/g, '""')}"`;
      baris.push([s.urutan, esc(s.judul), esc(s.kamera), esc(s.positif), esc(s.negatif)].join(','));
    }
    return baris.join('\n');
  }
  const md = format === 'md';
  const baris = [
    md ? `# Prompt ${hasilPrompt.target.toUpperCase()}` : `TARGET: ${hasilPrompt.target.toUpperCase()}`,
    `Konsistensi: ${hasilPrompt.blokKonsistensi}`,
    ''
  ];
  for (const s of hasilPrompt.scenePrompts) {
    baris.push(md ? `## Adegan ${s.urutan}: ${s.judul}` : `=== Adegan ${s.urutan}: ${s.judul} ===`);
    baris.push(`Positif: ${s.positif}`);
    baris.push(`Negatif: ${s.negatif}`);
    baris.push('');
  }
  return baris.join('\n');
}

// --- Pembuat Thumbnail: 30 Templat SVG ---
export const TEMPLATE_THUMBNAIL = [
  { id: 'thm-01', nama: 'Teks Raksasa + Tokoh', gaya: 'tebal', latar: '#F6C85F', teks: '#2B2622', aksen: '#E4572E', tata: 'kanan' },
  { id: 'thm-02', nama: 'Perbandingan A vs B', gaya: 'split', latar: '#E4572E', teks: '#FFFFFF', aksen: '#1F7A8C', tata: 'belah' },
  { id: 'thm-03', nama: 'Angka Besar Fokus', gaya: 'angka', latar: '#1F7A8C', teks: '#FFFFFF', aksen: '#F6C85F', tata: 'tengah' },
  { id: 'thm-04', nama: 'Tanda Tanya Misteri', gaya: 'misteri', latar: '#2B2622', teks: '#F6C85F', aksen: '#E4572E', tata: 'kanan' },
  { id: 'thm-05', nama: 'Sebelum & Sesudah', gaya: 'split', latar: '#FFFFFF', teks: '#2B2622', aksen: '#16A34A', tata: 'belah' },
  { id: 'thm-06', nama: 'Kutipan Sorot Kuning', gaya: 'kutipan', latar: '#FBF6EC', teks: '#2B2622', aksen: '#F6C85F', tata: 'tengah' },
  { id: 'thm-07', nama: 'Daftar 3 Poin', gaya: 'daftar', latar: '#FEF3C7', teks: '#2B2622', aksen: '#E4572E', tata: 'kiri' },
  { id: 'thm-08', nama: 'Reaksi Kaget Besar', gaya: 'ekspresi', latar: '#E4572E', teks: '#FFFFFF', aksen: '#F6C85F', tata: 'tengah' },
  { id: 'thm-09', nama: 'Kamera Dekat Wajah', gaya: 'zoom', latar: '#0F172A', teks: '#F8FAFC', aksen: '#38BDF8', tata: 'kanan' },
  { id: 'thm-10', nama: 'Bergaya Komik Aksi', gaya: 'komik', latar: '#FACC15', teks: '#18181B', aksen: '#DC2626', tata: 'kanan' },
  { id: 'thm-11', nama: 'Bergaya Koran Pagi', gaya: 'koran', latar: '#F5EFE6', teks: '#1C1917', aksen: '#B91C1C', tata: 'atas' },
  { id: 'thm-12', nama: 'Kertas Sobek Hangat', gaya: 'sobek', latar: '#EADBC8', teks: '#29170B', aksen: '#C84B31', tata: 'kanan' },
  { id: 'thm-13', nama: 'Papan Tulis Kapur', gaya: 'kapur', latar: '#1E3A2F', teks: '#F8FAFC', aksen: '#FDE047', tata: 'kiri' },
  { id: 'thm-14', nama: 'Sticky Note Meja', gaya: 'stiker', latar: '#F4EDE4', teks: '#2B2622', aksen: '#FEF08A', tata: 'tengah' },
  { id: 'thm-15', nama: 'Breaking News Merah', gaya: 'berita', latar: '#B91C1C', teks: '#FFFFFF', aksen: '#FACC15', tata: 'bawah' },
  { id: 'thm-16', nama: 'Batik Nusantara Emas', gaya: 'tradisional', latar: '#2B1B12', teks: '#FBF6EC', aksen: '#F6C85F', tata: 'kanan' },
  { id: 'thm-17', nama: 'Wayang Siluet Dramatis', gaya: 'tradisional', latar: '#3E271A', teks: '#FDE68A', aksen: '#E4572E', tata: 'kiri' },
  { id: 'thm-18', nama: 'Poster Bioskop Retro', gaya: 'retro', latar: '#F2E8CF', teks: '#2B2D42', aksen: '#BC4749', tata: 'tengah' },
  { id: 'thm-19', nama: 'Piksel Gim 8-Bit', gaya: 'retro', latar: '#1D2B53', teks: '#FFEC27', aksen: '#FF004D', tata: 'tengah' },
  { id: 'thm-20', nama: 'Neon Futuristik', gaya: 'neon', latar: '#12151F', teks: '#38BDF8', aksen: '#F472B6', tata: 'kanan' },
  { id: 'thm-21', nama: 'Kartu Promo UMKM', gaya: 'jual', latar: '#FF595E', teks: '#FFFFFF', aksen: '#FFCA3A', tata: 'kiri' },
  { id: 'thm-22', nama: 'Checklist Hemat', gaya: 'daftar', latar: '#ECFDF5', teks: '#064E3B', aksen: '#10B981', tata: 'kiri' },
  { id: 'thm-23', nama: 'Panah Sorot Rahasia', gaya: 'panah', latar: '#1E293B', teks: '#FFFFFF', aksen: '#F97316', tata: 'kanan' },
  { id: 'thm-24', nama: 'Mitos vs Fakta', gaya: 'split', latar: '#264653', teks: '#FFFFFF', aksen: '#E9C46A', tata: 'belah' },
  { id: 'thm-25', nama: 'Dialog Dua Tokoh', gaya: 'dialog', latar: '#FFF7ED', teks: '#431407', aksen: '#EA580C', tata: 'belah' },
  { id: 'thm-26', nama: 'Kopi Pagi Tenang', gaya: 'kutipan', latar: '#F7EFE5', teks: '#29170B', aksen: '#B45309', tata: 'tengah' },
  { id: 'thm-27', nama: 'Edukasi Sains Biru', gaya: 'angka', latar: '#0369A1', teks: '#FFFFFF', aksen: '#FDE047', tata: 'kiri' },
  { id: 'thm-28', nama: 'Seri Part 1', gaya: 'tebal', latar: '#7C3AED', teks: '#FFFFFF', aksen: '#FDE047', tata: 'kanan' },
  { id: 'thm-29', nama: 'Minimalis Putih Bersih', gaya: 'bersih', latar: '#FFFFFF', teks: '#18181B', aksen: '#E4572E', tata: 'tengah' },
  { id: 'thm-30', nama: 'Luar Angkasa Orbit', gaya: 'neon', latar: '#0B132B', teks: '#FFE66D', aksen: '#5BC0BE', tata: 'kanan' }
];

function hexKeLuminans(hex) {
  const bersih = String(hex || '#FFFFFF').replace('#', '');
  const num = parseInt(bersih.length === 3 ? bersih.split('').map((c) => c + c).join('') : bersih, 16);
  const r = ((num >> 16) & 255) / 255;
  const g = ((num >> 8) & 255) / 255;
  const b = (num & 255) / 255;
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function cekKontrasWarna(warna1, warna2) {
  const l1 = hexKeLuminans(warna1);
  const l2 = hexKeLuminans(warna2);
  const rasio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return {
    rasio: Number(rasio.toFixed(2)),
    lolosAA: rasio >= 4.5,
    saranWarnaTeks: l1 > 0.4 ? '#18181B' : '#FFFFFF'
  };
}

export function buatSvgThumbnail(proyek, konfigurasi = {}) {
  const tpl = TEMPLATE_THUMBNAIL.find((t) => t.id === konfigurasi.templateId) || TEMPLATE_THUMBNAIL[0];
  const rasio = proyek?.pengaturan?.rasio || '9:16';
  const w = rasio === '16:9' ? 640 : 360;
  const h = rasio === '16:9' ? 360 : rasio === '1:1' ? 360 : 640;

  const latar = konfigurasi.latar || tpl.latar;
  const warnaTeks = konfigurasi.warnaTeks || tpl.teks;
  const aksen = tpl.aksen;
  const font = konfigurasi.font || 'Bricolage Grotesque';
  const teks = (konfigurasi.teks || proyek?.judul || 'Judul Menarik').slice(0, 48);
  const subteks = (konfigurasi.subteks || '').slice(0, 42);
  const lencana = (konfigurasi.lencana || '').slice(0, 14);
  const tokoh = (proyek?.tokoh || []).find((t) => t.id === konfigurasi.tokohId) || proyek?.tokoh?.[0];

  const kata = teks.split(/\s+/);
  const baris1 = kata.slice(0, Math.ceil(kata.length / 2)).join(' ');
  const baris2 = kata.slice(Math.ceil(kata.length / 2)).join(' ');

  const tokohSvg = tokoh
    ? `<g transform="translate(${tpl.tata === 'kiri' ? w * 0.72 : w * 0.5}, ${h * 0.68}) scale(1.9)">${bungkusSvgTokohMandiri(tokoh, { pose: konfigurasi.pose || 'tunjuk', ekspresi: konfigurasi.ekspresi || 'kaget', lebar: 120, tinggi: 140 }).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`
    : '';

  const splitOverlay =
    tpl.tata === 'belah'
      ? `<rect x="${w / 2}" y="0" width="${w / 2}" height="${h}" fill="${aksen}" opacity="0.88"/>`
      : '';

  const lencanaSvg = lencana
    ? `<rect x="22" y="22" width="${Math.max(70, lencana.length * 12 + 24)}" height="32" rx="8" fill="${aksen}" stroke="#2B2622" stroke-width="2.5"/>
       <text x="${22 + Math.max(70, lencana.length * 12 + 24) / 2}" y="43" text-anchor="middle" font-family="${font}, sans-serif" font-weight="800" font-size="14" fill="#18181B">${lencana}</text>`
    : '';

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" height="100%" role="img" aria-label="Pratinjau thumbnail ${teks}">
      <rect x="0" y="0" width="${w}" height="${h}" fill="${latar}"/>
      ${splitOverlay}
      <circle cx="${w * 0.84}" cy="${h * 0.16}" r="58" fill="${aksen}" opacity="0.25"/>
      ${tokohSvg}
      ${lencanaSvg}
      <g transform="translate(${w / 2}, ${h * 0.25})">
        <text x="0" y="0" text-anchor="middle" font-family="${font}, sans-serif" font-weight="800" font-size="${rasio === '16:9' ? 36 : 32}" fill="${warnaTeks}" stroke="#18181B" stroke-width="2" paint-order="stroke">${baris1.replace(/[<>&]/g, '')}</text>
        ${baris2 ? `<text x="0" y="42" text-anchor="middle" font-family="${font}, sans-serif" font-weight="800" font-size="${rasio === '16:9' ? 36 : 32}" fill="${warnaTeks}" stroke="#18181B" stroke-width="2" paint-order="stroke">${baris2.replace(/[<>&]/g, '')}</text>` : ''}
        ${subteks ? `<rect x="-125" y="58" width="250" height="32" rx="8" fill="${aksen}" stroke="#18181B" stroke-width="2"/><text x="0" y="79" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="700" font-size="14" fill="#18181B">${subteks.replace(/[<>&]/g, '')}</text>` : ''}
      </g>
    </svg>
  `;
}

export function buatSaranUnggah(proyek) {
  const topik = proyek?.ide?.topik || proyek?.judul || 'tips produktif harian';
  const hook = proyek?.ide?.hookTerpilih || `Fakta penting tentang ${topik}`;
  const tujuan = proyek?.pengaturan?.tujuan || 'Ngajarin';

  const judul = [
    { tipe: 'Penasaran', teks: `Ternyata ini rahasia di balik ${topik}!` },
    { tipe: 'Jelas', teks: `Panduan ringkas: ${proyek?.judul || topik}` },
    { tipe: 'Angka', teks: `3 langkah cepat memahami ${topik}` },
    { tipe: 'Pertanyaan', teks: `Masih sering keliru soal ${topik}?` },
    { tipe: 'Emosi', teks: `Andai tahu trik ${topik} ini dari dulu!` }
  ];

  const deskripsiPendek = `${hook} Simpan dulu biar tidak lupa! #kanvascerita`;
  const deskripsiPanjang = `${hook}\n\nDi video singkat ini kita bahas ${topik} dengan cara yang mudah dipraktikkan langsung.\n\nTulis pendapatmu di kolom komentar dan bagikan ke teman yang membutuhkan!\nTautan referensi: [isi tautan di sini]`;

  const hashtag = {
    luas: ['#videopendek', '#edukasi', '#tipsindonesia', '#kreatorlokal'],
    niche: [`#${tujuan.toLowerCase()}`, '#ceritakreatif', '#belajarcepat', '#kontenbermanfaat'],
    tren: ['#serunyabelajar', '#tipsharian', '#fypindonesia', '#inspirasi']
  };

  return {
    judul,
    deskripsiPendek,
    deskripsiPanjang,
    hashtag,
    jamPosting: [
      { platform: 'TikTok', saran: '12.00–13.30 WIB & 19.00–21.30 WIB (saran umum waktu santai)' },
      { platform: 'Instagram Reels', saran: '11.30–13.00 WIB & 18.30–20.30 WIB' },
      { platform: 'YouTube Shorts', saran: '15.00–17.00 WIB & 20.00–22.00 WIB' }
    ]
  };
}

// --- Generator Prompt Visual 8 Style (Durasi 15 Detik) ---
export const KATALOG_8_STYLE_PROMPT = [
  {
    id: 'style-01',
    kode: 'STYLE 01',
    nama: 'Flat-Vector Science',
    palet: 'ungu tua #2B1B4A (latar), teal #2FB8A6 (globe), kuning #FFD23F (judul), merah #E5484D (aksen)',
    tipografi: 'sans tebal, judul kuning di atas, caption putih kecil di bawah',
    struktur: 'judul tanggal -> ilustrasi tengah -> caption',
    negatif: 'gradien 3D, bayangan realistis, teks kecil',
    buatTeksMuncul: (topikBersih) => ({
      judulAtas: `Fakta: ${topikBersih}`.slice(0, 34),
      captionBawah: `Mengenal ${topikBersih} dalam 15 detik.`
    }),
    buatTimestamp: (topikBersih) => [
      `0-3 dtk: judul tanggal dan tajuk "${topikBersih}" meluncur dari atas, bintang berkelip di latar ungu tua #2B1B4A`,
      `3-9 dtk: globe flat #2FB8A6 berputar pelan di tengah frame, ikon bendera dan emoji terkait ${topikBersih} melayang naik-turun (bob 2px)`,
      `9-13 dtk: garis panah merah #E5484D tergambar dari satu titik ke titik lain di globe menjelaskan alur ${topikBersih}`,
      `13-15 dtk: caption putih kecil di bawah muncul dengan fade, globe berhenti`
    ]
  },
  {
    id: 'style-02',
    kode: 'STYLE 02',
    nama: 'Manim-Style Math',
    palet: 'hitam #0D0D0D (latar), putih #F2F2F2 (sumbu dan teks), hijau #4CAF50 (kurva), kuning #FFEB3B (tanda tanya)',
    tipografi: 'serif untuk rumus, sans kecil untuk caption',
    struktur: 'rumus -> grafik -> caption',
    negatif: 'warna terang selain aksen, animasi cepat, 3D',
    buatTeksMuncul: (topikBersih) => ({
      rumusAtas: `Pola ${topikBersih} = ?`.slice(0, 32),
      captionBawah: `Visualisasi sederhana ${topikBersih}.`
    }),
    buatTimestamp: (topikBersih) => [
      `0-2 dtk: teks serif "Luas / Pola ${topikBersih} = ?" mengetik huruf demi huruf di latar hitam #0D0D0D`,
      `2-5 dtk: sumbu x dan y putih #F2F2F2 tergambar dari kiri-bawah ke kanan-atas, label angka muncul rapi`,
      `5-11 dtk: kurva hijau #4CAF50 untuk konsep ${topikBersih} tergambar bertahap dari titik nol, area di bawahnya terisi perlahan`,
      `11-15 dtk: tanda tanya kuning #FFEB3B berkedip di area kurva, caption sans kecil fade in di bawah`
    ]
  },
  {
    id: 'style-03',
    kode: 'STYLE 03',
    nama: 'Blueprint Technical Drawing',
    palet: 'biru blueprint #1E3A5F (latar), garis putih #E8F0FF, aksen oranye #FF9F1C (callout)',
    tipografi: 'label teknis sans kecil, caption tulisan tangan di kotak',
    struktur: 'label nomor bagian -> gambar utama -> kotak catatan',
    negatif: 'warna hangat di latar, gambar realistis, garis melengkung bebas',
    buatTeksMuncul: (topikBersih) => ({
      labelAtas: `BAGIAN 01-03: ${topikBersih}`.slice(0, 34),
      catatanBawah: `Cara kerja ${topikBersih} secara ringkas.`
    }),
    buatTimestamp: (topikBersih) => [
      `0-3 dtk: grid latar blueprint #1E3A5F muncul, lalu garis outline skema ${topikBersih} tergambar putih #E8F0FF dari kiri ke kanan`,
      `3-8 dtk: bagian dalam (piston, silinder, komponen utama ${topikBersih}) tergambar presisi satu per satu`,
      `8-12 dtk: callout oranye #FF9F1C dan label bagian teknis muncul dengan garis penunjuk tegas`,
      `12-15 dtk: kotak catatan di bawah muncul, tulisan tangan caption tentang ${topikBersih} tergambar huruf demi huruf`
    ]
  },
  {
    id: 'style-04',
    kode: 'STYLE 04',
    nama: 'Whiteboard Sketch',
    palet: 'krem #F7F3E8 (latar), hitam spidol #222222, merah #D62828 (tanda tanya dan kata kunci)',
    tipografi: 'tulisan tangan spidol, ukuran besar untuk judul',
    struktur: 'pertanyaan atas -> sketsa tengah -> kata kunci bawah',
    negatif: 'gradien, font cetak, bayangan',
    buatTeksMuncul: (topikBersih) => ({
      pertanyaanAtas: `Kenapa ${topikBersih}?`.slice(0, 32),
      kataKunciBawah: `${topikBersih}`.slice(0, 26)
    }),
    buatTimestamp: (topikBersih) => [
      `0-3 dtk: judul pertanyaan tulisan tangan spidol hitam #222222 tergambar dengan goresan spidol di papan krem #F7F3E8`,
      `3-8 dtk: sketsa amplop, ikon, dan gelembung gambar tentang ${topikBersih} muncul goresan demi goresan`,
      `8-12 dtk: tanda tanya merah #D62828 ditulis cepat, lalu label kata kunci ${topikBersih} muncul di sketsa`,
      `12-15 dtk: highlight kuning tipis menyapu kata kunci bawah, tangan spidol kecil menghapus sudut`
    ]
  },
  {
    id: 'style-05',
    kode: 'STYLE 05',
    nama: 'Chalkboard Classroom',
    palet: 'hijau tua #2F4F3A (papan), putih kapur #EDEDE3, kuning kapur #F4D35E (highlight)',
    tipografi: 'tulisan kapur tidak rata, huruf sedikit bergetar',
    struktur: 'judul kapur atas -> balon dialog -> ilustrasi -> sorotan',
    negatif: 'latar putih bersih, font digital, glow neon',
    buatTeksMuncul: (topikBersih) => ({
      judulKapur: `Belajar: ${topikBersih}`.slice(0, 32),
      dialogSingkat: `Poin inti ${topikBersih}!`
    }),
    buatTimestamp: (topikBersih) => [
      `0-4 dtk: judul kapur putih #EDEDE3 ditulis dari kiri di papan hijau tua #2F4F3A dengan efek visual debu kapur halus`,
      `4-9 dtk: dua balon dialog kapur tergambar, teks singkat tentang ${topikBersih} muncul di dalamnya`,
      `9-13 dtk: ilustrasi kapur sederhana menjelaskan ${topikBersih} muncul, debu kapur mengambang lalu pudar`,
      `13-15 dtk: kata penting disorot kuning kapur #F4D35E, papan tulis sedikit geser (parallax halus)`
    ]
  },
  {
    id: 'style-06',
    kode: 'STYLE 06',
    nama: 'Bioluminescent Micro World',
    palet: 'magenta gelap #C2185B (latar), ungu #5E35B1, cyan neon #00E5FF (cahaya utama), kuning neon #FFEA00 (teks sorotan)',
    tipografi: 'sans tebal besar, kata kunci kuning di kotak gelap transparan',
    struktur: 'teks hook atas -> objek mengambang penuh frame -> sorotan kata kunci',
    negatif: 'latar putih, objek realistis tajam, gerakan cepat',
    buatTeksMuncul: (topikBersih) => ({
      hookAtas: `Rahasia ${topikBersih}`.slice(0, 30),
      kataSorot: `${topikBersih}`.slice(0, 24)
    }),
    buatTimestamp: (topikBersih) => [
      `0-3 dtk: teks hook di kotak gelap transparan muncul dari blur ke fokus di atas latar magenta #C2185B & ungu #5E35B1`,
      `3-9 dtk: bulatan cahaya cyan neon #00E5FF berbagai ukuran melayang naik dengan gerak sinus memenuhi frame mengilustrasikan ${topikBersih}`,
      `9-12 dtk: cahaya bulatan berdenyut pelan (scale 0.95-1.05) dengan pendar lembut`,
      `12-15 dtk: kata sorotan "${topikBersih}" menyala kuning neon #FFEA00, bulatan lain meredup pelan`
    ]
  },
  {
    id: 'style-07',
    kode: 'STYLE 07',
    nama: 'Paper Cut-Out Layers',
    palet: 'hijau sage #9DB48F (pohon), coklat muda #C9A66B (tanah), krem #F3E9D2 (langit), kuning #FFD60A (highlight), hijau tua #3E6B48',
    tipografi: 'sans tebal bulat di pita kertas krem dengan sorot kuning',
    struktur: 'pita judul atas -> diorama lapis kertas -> pita kesimpulan',
    negatif: 'gradien halus, 3D realistis, tepi tajam tanpa bayangan kertas',
    buatTeksMuncul: (topikBersih) => ({
      pitaJudul: `${topikBersih}`.slice(0, 30),
      pitaKesimpulan: `Inti: ${topikBersih} itu mudah!`
    }),
    buatTimestamp: (topikBersih) => [
      `0-3 dtk: pita judul kertas krem #F3E9D2 bertuliskan "${topikBersih}" meluncur masuk dari kiri dengan easing melambat`,
      `3-8 dtk: lapisan kertas bukit coklat muda #C9A66B dan pohon hijau sage #9DB48F & #3E6B48 bergerak dengan kecepatan berbeda (parallax)`,
      `8-12 dtk: awan kertas bergeser pelan, sinar matahari kuning #FFD60A berkedip lembut di diorama`,
      `12-15 dtk: pita kesimpulan turun dari atas lalu menetap di bawah, semua lapisan kertas tenang`
    ]
  },
  {
    id: 'style-08',
    kode: 'STYLE 08',
    nama: 'Notebook Doodle',
    palet: 'putih kertas #FAFAF5, garis buku biru #5B8DEF, margin merah #E63946, stabilo kuning #FFF176',
    tipografi: 'tulisan tangan seperti pulpen di buku tulis',
    struktur: 'pertanyaan atas -> coretan karakter tengah -> kata kunci bawah',
    negatif: 'font cetak, latar gelap, gradien',
    buatTeksMuncul: (topikBersih) => ({
      pertanyaanAtas: `Gimana soal ${topikBersih}?`.slice(0, 32),
      kataStabilo: `${topikBersih}`.slice(0, 24)
    }),
    buatTimestamp: (topikBersih) => [
      `0-3 dtk: garis buku biru #5B8DEF dan margin merah #E63946 tergambar dari kiri di atas kertas putih #FAFAF5`,
      `3-7 dtk: teks pertanyaan tulisan tangan tentang ${topikBersih} tergambar, tanda tanya biru membesar`,
      `7-11 dtk: karakter coretan kepala bulat mata terpejam muncul di tengah halaman, bergoyang halus`,
      `11-15 dtk: huruf "z" bertingkat naik dari kepala karakter, kata kunci "${topikBersih}" disorot stabilo kuning #FFF176 di bawah`
    ]
  }
];

export function buatPrompt8Style(topik = '[isi]', opsi = {}) {
  const topikBersih = String(topik || '').trim() || '[isi]';
  const filterIds = Array.isArray(opsi.styleIds) && opsi.styleIds.length > 0 ? new Set(opsi.styleIds) : null;
  const rasio = opsi.rasio || '9:16';

  const items = KATALOG_8_STYLE_PROMPT.filter((s) => !filterIds || filterIds.has(s.id)).map((s) => {
    const teks = s.buatTeksMuncul(topikBersih);
    const teksDaftar = Object.values(teks).join(' | ');
    const adegan = s.buatTimestamp(topikBersih);

    const gayaDanPalet = `${s.kode}: ${s.nama} — Rasio ${rasio}, Durasi 15 detik. Palet: ${s.palet}. Tipografi: ${s.tipografi}. Struktur: ${s.struktur}.`;
    const teksMuncul = `${teksDaftar} (singkat, bahasa Indonesia)`;
    const animasiPerAdegan = adegan.join('\n');
    const negatifPrompt = s.negatif;

    const promptLengkap = [
      `### ${s.kode}: ${s.nama} (15 Detik)`,
      `1. Gaya dan Palet: ${gayaDanPalet}`,
      `2. Teks yang Muncul: ${teksMuncul}`,
      `3. Animasi per Adegan dengan Timestamp:\n${adegan.map((a) => `- ${a}`).join('\n')}`,
      `4. Negatif Prompt: ${negatifPrompt}`
    ].join('\n');

    return {
      id: s.id,
      kode: s.kode,
      nama: s.nama,
      topik: topikBersih,
      durasi: 15,
      gayaDanPalet,
      teksMuncul,
      teksDetail: teks,
      animasiPerAdegan,
      daftarTimestamp: adegan,
      negatifPrompt,
      promptLengkap
    };
  });

  return {
    topik: topikBersih,
    durasi: 15,
    rasio,
    jumlahStyle: items.length,
    styles: items
  };
}

export function eksporPrompt8StyleKeFormat(hasil8Style, format = 'txt') {
  if (!hasil8Style || !Array.isArray(hasil8Style.styles)) return '';
  if (format === 'json') return JSON.stringify(hasil8Style, null, 2);
  const md = format === 'md';
  const header = md
    ? `# Prompt Visual 8 Style (15 Detik) — Topik: ${hasil8Style.topik}\n`
    : `PROMPT VISUAL 8 STYLE (15 DETIK) — TOPIK: ${hasil8Style.topik}\n`;
  const isi = hasil8Style.styles.map((s) => s.promptLengkap).join('\n\n');
  return `${header}\n${isi}\n`;
}

