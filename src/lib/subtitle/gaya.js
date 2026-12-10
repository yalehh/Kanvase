// Mesin Subtitle: 52 gaya subtitle, 20 font, deteksi kata kunci, zona aman, dan parser/eksporter SRT/VTT

export const DAFTAR_FONT_SUBTITLE = [
  'Plus Jakarta Sans', 'Bricolage Grotesque', 'Outfit', 'Manrope', 'DM Sans',
  'Fredoka', 'Baloo 2', 'Rubik', 'Syne', 'Righteous',
  'Oswald', 'Bebas Neue', 'Fraunces', 'Playfair Display', 'Lora',
  'Caveat', 'Patrick Hand', 'Space Mono', 'JetBrains Mono', 'VT323'
];

const GRUP_GAYA_SUBTITLE = [
  {
    kelompok: 'Bersih',
    mode: 'kelompok',
    items: [
      ['Putih Garis Hitam', '#FFFFFF', '#F6C85F', 'transparent', '#111111', 'Plus Jakarta Sans', 700],
      ['Kotak Gelap Lembut', '#FFFFFF', '#F6C85F', 'rgba(20,20,20,0.75)', 'transparent', 'Plus Jakarta Sans', 600],
      ['Bayangan Lembut', '#FFFDF7', '#E4572E', 'transparent', 'rgba(0,0,0,0.8)', 'DM Sans', 700],
      ['Garis Bawah Aksen', '#FFFFFF', '#38BDF8', 'rgba(15,23,42,0.7)', '#0F172A', 'Manrope', 700],
      ['Kertas Terang Minimal', '#2B2622', '#E4572E', '#FFFFFF', '#2B2622', 'Plus Jakarta Sans', 700]
    ]
  },
  {
    kelompok: 'Ala Shorts/Reels',
    mode: 'kelompok',
    items: [
      ['Shorts Tebal Kuning', '#FFFFFF', '#F6C85F', 'transparent', '#18181B', 'Rubik', 800],
      ['Reels Melompat Cerah', '#FFFFFF', '#FB7185', 'transparent', '#0F172A', 'Outfit', 800],
      ['Pop-In Kontras Tinggi', '#FDE047', '#FFFFFF', '#18181B', '#18181B', 'Bricolage Grotesque', 800],
      ['Goyang Energi', '#FFFFFF', '#4ADE80', 'transparent', '#09090B', 'Fredoka', 700],
      ['Sorot Terakota Tegas', '#FFFFFF', '#FFFFFF', '#E4572E', '#2B2622', 'Outfit', 800],
      ['Kata Kunci Hijau Segar', '#FFFFFF', '#34D399', 'rgba(0,0,0,0.55)', '#000000', 'Baloo 2', 800]
    ]
  },
  {
    kelompok: 'Karaoke',
    mode: 'karaoke',
    items: [
      ['Karaoke Sorot Emas', '#E2E8F0', '#F6C85F', 'rgba(15,23,42,0.75)', '#0F172A', 'Plus Jakarta Sans', 700],
      ['Karaoke Bola Memantul', '#FFFFFF', '#38BDF8', 'rgba(0,0,0,0.65)', '#000000', 'Fredoka', 700],
      ['Karaoke Isi Kiri-Kanan', '#CBD5E1', '#F43F5E', 'rgba(24,24,27,0.8)', '#09090B', 'Rubik', 800],
      ['Karaoke Panggung Biru', '#E0F2FE', '#FDE047', '#0369A1', '#0C4A6E', 'Outfit', 700],
      ['Karaoke Hangat', '#FEF3C7', '#E4572E', '#2B2622', '#2B2622', 'Bricolage Grotesque', 800]
    ]
  },
  {
    kelompok: 'Komik',
    mode: 'kelompok',
    items: [
      ['Balon Kata Komik', '#2B2622', '#E4572E', '#FFFFFF', '#2B2622', 'Fredoka', 700],
      ['Kotak Komik Kuning', '#18181B', '#DC2626', '#FACC15', '#18181B', 'Baloo 2', 800],
      ['Huruf Kartun Tebal', '#FFFFFF', '#FB923C', 'transparent', '#1E1B4B', 'Righteous', 700],
      ['Aksi Onomatope', '#FEF08A', '#FFFFFF', '#DC2626', '#18181B', 'Bebas Neue', 700],
      ['Komik Koran', '#1C1917', '#1F7A8C', '#F5EFE6', '#1C1917', 'Bricolage Grotesque', 800]
    ]
  },
  {
    kelompok: 'Kertas & Tulisan Tangan',
    mode: 'kelompok',
    items: [
      ['Sticky Note Kuning', '#2B2622', '#E4572E', '#FEF08A', '#2B2622', 'Patrick Hand', 700],
      ['Kapur Papan Tulis', '#F8FAFC', '#FDE047', '#1E3A2F', '#0F291E', 'Caveat', 700],
      ['Tinta Catatan Harian', '#2B2622', '#1F7A8C', '#FBF6EC', '#2B2622', 'Caveat', 700],
      ['Stiker Tempel Putih', '#18181B', '#E11D48', '#FFFFFF', '#18181B', 'Patrick Hand', 700],
      ['Kertas Kraft Hangat', '#FFFBEB', '#FDE68A', '#78350F', '#451A03', 'Lora', 700]
    ]
  },
  {
    kelompok: 'Retro',
    mode: 'ketik',
    items: [
      ['Gim 8-Bit Piksel', '#00E436', '#FFEC27', '#1D2B53', '#000000', 'VT323', 400],
      ['Kaset VHS 90-an', '#FFFFFF', '#FF4D6D', 'rgba(24,24,38,0.85)', '#00BBF9', 'Space Mono', 700],
      ['Mesin Ketik Klasik', '#1C1917', '#B91C1C', '#FAF7F2', '#1C1917', 'Space Mono', 700],
      ['TV Lawas Hangat', '#FEF3C7', '#F97316', '#292524', '#000000', 'JetBrains Mono', 600],
      ['Poster Bioskop Jadul', '#F2CC8F', '#FFFFFF', '#BC4749', '#2B2D42', 'Oswald', 700]
    ]
  },
  {
    kelompok: 'Neon & Futuristik',
    mode: 'kata',
    items: [
      ['Neon Menyala Biru', '#E0F2FE', '#38BDF8', 'rgba(15,23,42,0.85)', '#0284C7', 'Syne', 800],
      ['Glitch Merah Muda', '#FFFFFF', '#F472B6', '#18181B', '#06B6D4', 'Outfit', 800],
      ['Hologram Orbit', '#CCFBF1', '#2DD4BF', 'rgba(13,148,136,0.35)', '#0F172A', 'JetBrains Mono', 700],
      ['Terminal Kode', '#4ADE80', '#FACC15', '#09090B', '#14532D', 'JetBrains Mono', 600],
      ['Cyber Kuning Gelap', '#FACC15', '#FFFFFF', '#09090B', '#FACC15', 'Syne', 800]
    ]
  },
  {
    kelompok: 'Elegan',
    mode: 'kalimat',
    items: [
      ['Serif Tipis Klasik', '#FBF6EC', '#F6C85F', 'rgba(27,24,21,0.72)', 'transparent', 'Fraunces', 600],
      ['Editorial Berjarak', '#FFFFFF', '#E9C46A', 'rgba(0,0,0,0.5)', 'transparent', 'Playfair Display', 700],
      ['Garis Emas Hangat', '#FFFBEB', '#FDE047', '#291D10', '#D97706', 'Lora', 700],
      ['Majalah Desain', '#111827', '#E4572E', '#FFFFFF', '#E5E7EB', 'Playfair Display', 700],
      ['Puisi Senja', '#FDF2F8', '#F472B6', 'rgba(59,7,100,0.72)', 'transparent', 'Lora', 500]
    ]
  },
  {
    kelompok: 'Berita',
    mode: 'kalimat',
    items: [
      ['Lower-Third Merah', '#FFFFFF', '#FACC15', '#B91C1C', '#111827', 'Oswald', 700],
      ['Ticker Berita Biru', '#FFFFFF', '#38BDF8', '#1E3A8A', '#0F172A', 'Plus Jakarta Sans', 700],
      ['Breaking News Kuning', '#111827', '#DC2626', '#FACC15', '#111827', 'Bebas Neue', 700],
      ['Laporan Lapangan', '#F8FAFC', '#22C55E', 'rgba(15,23,42,0.88)', '#334155', 'Manrope', 700],
      ['Dokumenter Bersih', '#FFFFFF', '#F6C85F', 'rgba(0,0,0,0.78)', 'transparent', 'DM Sans', 600]
    ]
  },
  {
    kelompok: 'Tradisional',
    mode: 'kelompok',
    items: [
      ['Aksen Batik Sogan', '#FBF6EC', '#F6C85F', '#5C3317', '#D97706', 'Fraunces', 700],
      ['Wayang Emas', '#FEF3C7', '#E4572E', '#2B1B12', '#F6C85F', 'Bricolage Grotesque', 700],
      ['Tenun Merah Putih', '#FFFFFF', '#FDE047', '#991B1B', '#FFFFFF', 'Plus Jakarta Sans', 700],
      ['Lontar Klasik', '#291D10', '#B44323', '#F3E8D2', '#8C4A27', 'Lora', 700],
      ['Pesisir Cerah', '#FFFFFF', '#F6C85F', '#0E7490', '#2B2622', 'Outfit', 700],
      ['Pendopo Hangat', '#FAEDCD', '#E76F51', '#261C15', '#D4A373', 'Fraunces', 700]
    ]
  }
];

function slugify(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export const DAFTAR_GAYA_SUBTITLE = GRUP_GAYA_SUBTITLE.flatMap((g) =>
  g.items.map(([nama, warnaTeks, warnaKunci, warnaLatar, warnaGaris, font, tebal]) => ({
    id: slugify(nama),
    nama,
    kelompok: g.kelompok,
    mode: g.mode,
    warnaTeks,
    warnaKunci,
    warnaLatar,
    warnaGaris,
    font,
    tebal
  }))
);

export const KELOMPOK_GAYA_SUBTITLE = ['Semua', ...GRUP_GAYA_SUBTITLE.map((g) => g.kelompok)];

export function ambilGayaSubtitle(id) {
  return DAFTAR_GAYA_SUBTITLE.find((g) => g.id === id) || DAFTAR_GAYA_SUBTITLE[0];
}

const KATA_KUAT = new Set([
  'gratis', 'rahasia', 'penting', 'jangan', 'wajib', 'cepat', 'mudah', 'hemat',
  'terbukti', 'salah', 'fakta', 'mitos', 'baru', 'bahaya', 'untung', 'rugi', 'pertama'
]);

export function deteksiKataKunci(kata) {
  const bersih = String(kata || '').replace(/[^a-zA-Z0-9%]/g, '').toLowerCase();
  if (!bersih) return false;
  if (/^\d/.test(bersih)) return true;
  return KATA_KUAT.has(bersih);
}

export function bersihkanNarasiUntukSuara(teks) {
  return String(teks || '')
    .replace(/\s*\/\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Format subtitle maksimal 2 baris & maksimal 28 karakter per baris (tetap mempertahankan tanda "/" persis kata demi kata)
export function formatSubtitleDuaBaris(teks, maksPerBaris = 28) {
  const mentah = String(teks || '').trim();
  if (!mentah) return '';
  if (mentah.includes('/')) {
    const bagian = mentah
      .split('/')
      .map((b) => b.trim())
      .filter(Boolean);
    if (bagian.length <= 2) return bagian.join('\n');
    return [bagian[0], bagian.slice(1).join(' ')].join('\n');
  }

  const kata = mentah.split(/\s+/).filter(Boolean);
  if (mentah.length <= maksPerBaris || kata.length <= 1) return kata.join(' ');

  let baris1 = '';
  let idxSplit = kata.length;
  const target = Math.min(maksPerBaris, Math.ceil(mentah.length / 2) + 2);
  for (let i = 0; i < kata.length; i++) {
    const calon = baris1 ? `${baris1} ${kata[i]}` : kata[i];
    if (calon.length <= maksPerBaris && (calon.length <= target || !baris1)) {
      baris1 = calon;
      idxSplit = i + 1;
    } else {
      break;
    }
  }
  const baris2 = kata.slice(idxSplit).join(' ');
  return baris2 ? `${baris1}\n${baris2}` : baris1;
}

// Pecah teks narasi menjadi segmen subtitle berbobot panjang kata & tanda baca
export function pecahTeksKeSegmen(teks, mulaiDetik = 0, durasiDetik = 5, kataPerKelompok = 3, opsi = {}) {
  const mentah = String(teks || '').trim();
  if (!mentah) return [];

  const mode = opsi.mode || 'kelompok';
  const maksPerBaris = Number(opsi.maksKarakterPerBaris || 28);
  const bersih = bersihkanNarasiUntukSuara(mentah);
  const kataList = bersih.split(/\s+/).filter(Boolean);
  if (kataList.length === 0) return [];

  const bobotKata = kataList.map((k) => {
    const dasar = Math.max(2, k.length);
    const jedaTanda = /[,.!?]$/.test(k) ? 3 : 0;
    return dasar + jedaTanda;
  });
  const totalBobot = bobotKata.reduce((a, b) => a + b, 0);

  let kursor = mulaiDetik;
  const kataDenganWaktu = kataList.map((kata, i) => {
    const durKata = (bobotKata[i] / totalBobot) * durasiDetik;
    const item = {
      kata,
      mulai: kursor,
      selesai: kursor + durKata,
      kunci: deteksiKataKunci(kata)
    };
    kursor += durKata;
    return item;
  });

  // Mode verbatim 2-baris: jika ada "/" atau mode 'dua-baris'/'kalimat'
  if (mentah.includes('/') || mode === 'dua-baris' || mode === 'kalimat') {
    if (mentah.includes('/') || bersih.length <= maksPerBaris * 2) {
      return [
        {
          mulai: mulaiDetik,
          selesai: mulaiDetik + durasiDetik,
          teks: formatSubtitleDuaBaris(mentah, maksPerBaris),
          kataList: kataDenganWaktu
        }
      ];
    }
    // Bagi menjadi kelompok maks 2 baris <= maksPerBaris karakter secara utuh (kata demi kata persis)
    const segmen = [];
    let i = 0;
    while (i < kataDenganWaktu.length) {
      let b1 = '';
      let b2 = '';
      const ambil = [];
      while (i < kataDenganWaktu.length) {
        const k = kataDenganWaktu[i].kata;
        const calon1 = b1 ? `${b1} ${k}` : k;
        if (!b2 && (calon1.length <= maksPerBaris || !b1)) {
          b1 = calon1;
          ambil.push(kataDenganWaktu[i]);
          i++;
        } else {
          const calon2 = b2 ? `${b2} ${k}` : k;
          if (calon2.length <= maksPerBaris || !b2) {
            b2 = calon2;
            ambil.push(kataDenganWaktu[i]);
            i++;
          } else {
            break;
          }
        }
      }
      segmen.push({
        mulai: ambil[0].mulai,
        selesai: ambil[ambil.length - 1].selesai,
        teks: b2 ? `${b1}\n${b2}` : b1,
        kataList: ambil
      });
    }
    return segmen;
  }

  const kelompok = [];
  const ukuran = Math.max(1, Math.min(6, Number(kataPerKelompok) || 3));
  for (let i = 0; i < kataDenganWaktu.length; i += ukuran) {
    const irisan = kataDenganWaktu.slice(i, i + ukuran);
    kelompok.push({
      mulai: irisan[0].mulai,
      selesai: irisan[irisan.length - 1].selesai,
      teks: irisan.map((x) => x.kata).join(' '),
      kataList: irisan
    });
  }
  return kelompok;
}

export function kumpulkanSemuaSegmenProyek(proyek) {
  const scenes = proyek?.scenes || [];
  const kataPer = proyek?.subtitle?.kataPerKelompok || 3;
  const mode = proyek?.subtitle?.mode || 'kelompok';
  const maksKarakterPerBaris = proyek?.subtitle?.maksKarakterPerBaris || 28;
  const tokohList = proyek?.tokoh || [];
  const hasil = [];
  let posisi = 0;
  for (const s of scenes) {
    const dur = Math.max(1, Number(s.durasi || 5));
    if (s.subtitle?.aktif !== false) {
      const slotDialog = (Array.isArray(s.penempatan) ? s.penempatan : [])
        .map((p, idx) => ({
          p,
          idx,
          teks: String(p?.teksDialog || '').trim()
        }))
        .filter((x) => Boolean(x.teks));

      if (slotDialog.length > 0 && !(s.narasi || '').trim()) {
        const bobot = slotDialog.map((x) => Math.max(2, x.teks.split(/\s+/).filter(Boolean).length));
        const total = bobot.reduce((a, b) => a + b, 0);
        let kursor = posisi;
        slotDialog.forEach((item, i) => {
          const dSlot = (bobot[i] / total) * dur;
          const tk = tokohList.find((t) => t.id === item.p.tokohId);
          const prefix = tk?.nama ? `${tk.nama}: ` : '';
          const segs = pecahTeksKeSegmen(`${prefix}${item.teks}`, kursor, dSlot, kataPer, { mode, maksKarakterPerBaris });
          for (const seg of segs) {
            hasil.push({ ...seg, sceneId: s.id, gayaId: s.subtitle?.gayaId || proyek?.subtitle?.gayaDefault });
          }
          kursor += dSlot;
        });
      } else if ((s.narasi || '').trim()) {
        const segs = pecahTeksKeSegmen(s.narasi, posisi, dur, kataPer, { mode, maksKarakterPerBaris });
        for (const seg of segs) {
          hasil.push({ ...seg, sceneId: s.id, gayaId: s.subtitle?.gayaId || proyek?.subtitle?.gayaDefault });
        }
      }
    }
    posisi += dur;
  }
  return hasil;
}

function formatWaktuSrt(detik) {
  const msTotal = Math.max(0, Math.round(detik * 1000));
  const jam = Math.floor(msTotal / 3600000);
  const menit = Math.floor((msTotal % 3600000) / 60000);
  const dtk = Math.floor((msTotal % 60000) / 1000);
  const ms = msTotal % 1000;
  const pad = (n, l = 2) => String(n).padStart(l, '0');
  return `${pad(jam)}:${pad(menit)}:${pad(dtk)},${pad(ms, 3)}`;
}

export function eksporKeSrt(segmenList) {
  return segmenList
    .map((s, idx) => `${idx + 1}\n${formatWaktuSrt(s.mulai)} --> ${formatWaktuSrt(s.selesai)}\n${s.teks}\n`)
    .join('\n');
}

export function eksporKeVtt(segmenList) {
  const isi = segmenList
    .map((s) => `${formatWaktuSrt(s.mulai).replace(',', '.')} --> ${formatWaktuSrt(s.selesai).replace(',', '.')}\n${s.teks}\n`)
    .join('\n');
  return `WEBVTT\n\n${isi}`;
}

export function parseSrtKeSegmen(teksSrt) {
  const blok = String(teksSrt || '')
    .replace(/\r/g, '')
    .trim()
    .split(/\n\s*\n/);
  const keDetik = (ts) => {
    const m = ts.trim().match(/(\d+):(\d+):(\d+)[,.](\d+)/);
    if (!m) return 0;
    return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
  };
  const hasil = [];
  for (const b of blok) {
    const baris = b.split('\n').map((l) => l.trim()).filter(Boolean);
    const idxPanah = baris.findIndex((l) => l.includes('-->'));
    if (idxPanah < 0) continue;
    const [awal, akhir] = baris[idxPanah].split('-->');
    const teks = baris.slice(idxPanah + 1).join('\n');
    hasil.push({ mulai: keDetik(awal), selesai: keDetik(akhir), teks });
  }
  return hasil;
}

// Gambar subtitle aktif (mendukung 1–2 baris \n, tengah/atas/bawah) ke Canvas 2D saat ekspor video offline
export function gambarSubtitleKeCanvas(ctx, segmenList, waktu, proyek, lebar, tinggi) {
  const aktif = segmenList.find((s) => waktu >= s.mulai && waktu <= s.selesai);
  if (!aktif) return;

  const gaya = ambilGayaSubtitle(aktif.gayaId || proyek?.subtitle?.gayaDefault);
  const posisi = proyek?.subtitle?.posisi || 'bawah';
  const barisList = String(aktif.teks || '')
    .split('\n')
    .map((b) => b.trim())
    .filter(Boolean)
    .slice(0, 2);
  if (barisList.length === 0) return;

  const sisiPendek = Math.min(lebar, tinggi);
  const dasarUkuran = Math.round(((proyek?.subtitle?.ukuran || 40) / 1080) * sisiPendek * 1.28);
  const fontDipakai = proyek?.subtitle?.font || gaya.font;
  let ukuran = Math.max(18, dasarUkuran);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Pastikan baris terpanjang selalu muat di lebar zona aman (84% lebar video)
  const batasLebar = lebar * 0.84;
  while (ukuran > 16) {
    ctx.font = `${gaya.tebal} ${ukuran}px "${fontDipakai}", sans-serif`;
    const terlebar = Math.max(...barisList.map((b) => ctx.measureText(b).width));
    if (terlebar <= batasLebar) break;
    ukuran -= 2;
  }

  const lineH = Math.round(ukuran * 1.32);
  const terlebar = Math.max(...barisList.map((b) => ctx.measureText(b).width));
  const padX = Math.max(18, Math.round(ukuran * 0.65));
  const padY = Math.max(12, Math.round(ukuran * 0.42));
  const boxW = Math.min(lebar * 0.9, terlebar + padX * 2);
  const boxH = barisList.length * lineH + padY * 2;
  const yPos = posisi === 'atas' ? tinggi * 0.22 : posisi === 'tengah' ? tinggi * 0.45 : tinggi * 0.76;

  if (gaya.warnaLatar && gaya.warnaLatar !== 'transparent') {
    ctx.fillStyle = gaya.warnaLatar;
    ctx.beginPath();
    ctx.roundRect(lebar / 2 - boxW / 2, yPos - boxH / 2, boxW, boxH, 14);
    ctx.fill();
    if (gaya.warnaGaris && gaya.warnaGaris !== 'transparent' && !gaya.warnaLatar.startsWith('rgba')) {
      ctx.lineWidth = Math.max(2, Math.round(lebar * 0.003));
      ctx.strokeStyle = gaya.warnaGaris;
      ctx.stroke();
    }
  }

  const startY = yPos - ((barisList.length - 1) * lineH) / 2;
  for (let i = 0; i < barisList.length; i++) {
    const baris = barisList[i];
    const yBaris = startY + i * lineH;
    if (gaya.warnaGaris && gaya.warnaGaris !== 'transparent' && gaya.warnaLatar === 'transparent') {
      ctx.lineWidth = Math.max(3, Math.round(ukuran * 0.14));
      ctx.strokeStyle = gaya.warnaGaris;
      ctx.strokeText(baris, lebar / 2, yBaris, batasLebar);
    }
    ctx.fillStyle = gaya.warnaTeks;
    ctx.fillText(baris, lebar / 2, yBaris, batasLebar);
  }
  ctx.restore();
}
