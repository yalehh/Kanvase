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
