// Lapisan AI: memanggil endpoint yang dikonfigurasi pengguna atau Mode Demo lokal
import { ambilPengaturanAI } from './storage.js';
import { ambilDataSinkron, muatData } from './data-loader.js';

export function bersihkanPagarJson(teks) {
  if (typeof teks !== 'string') return '';
  return teks
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/i, '')
    .trim();
}

export function cekApakahModeDemo() {
  const cfg = ambilPengaturanAI();
  return cfg.modeDemo || !cfg.apiKey.trim();
}

function jedaAcak(min = 600, maks = 900) {
  const ms = Math.floor(min + Math.random() * (maks - min));
  return new Promise((r) => setTimeout(r, ms));
}

function terapkanTopik(teks, topik) {
  return String(teks || '').replace(/\{\{topik\}\}/g, topik || 'topik pilihanmu');
}

async function hasilDemo(format, konteks = {}) {
  await jedaAcak(620, 880);
  const demo = ambilDataSinkron('demo') || (await muatData('demo'));
  const topik = (konteks.topik || 'mengatur waktu dan keuangan').trim();

  switch (format) {
    case 'hooks': {
      const daftar = (demo.hooks || []).map((h, idx) => ({
        id: `hk_${idx + 1}`,
        teks: terapkanTopik(h, topik),
        terkunci: false
      }));
      return { hooks: daftar };
    }
    case 'ide': {
      const kata = konteks.kataKunci || topik;
      return {
        ide: (demo.ide || []).map((item, idx) => ({
          id: `ide_${idx + 1}`,
          judul: `${item.judul}: ${kata}`,
          sudutPandang: item.sudutPandang
        }))
      };
    }
    case 'tren': {
      const baris = (konteks.daftarTopik || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const klaster = (demo.tren || []).map((t, idx) => ({
        ...t,
        contohTopik: baris[idx] || topik
      }));
      return { klaster };
    }
    case 'uji-hook': {
      const hooks = (demo.hooks || []).slice(0, 10).map((h, i) => {
        const base = terapkanTopik(h, topik);
        const penambah = i >= 5 ? ` (Versi ${i - 4}: fokus ke dampak nyata)` : '';
        return {
          teks: `${base}${penambah}`,
          skor: {
            penasaran: 74 + ((i * 7) % 24),
            kejelasan: 78 + ((i * 5) % 20),
            emosi: 70 + ((i * 9) % 26),
            kesingkatan: 80 + ((i * 3) % 18)
          },
          alasan: 'Pembuka langsung menyentuh rasa ingin tahu dan menyebut konteks yang akrab.'
        };
      });
      return { hooks };
    }
    case 'ringkasan': {
      return demo.ringkasan;
    }
    case 'naskah': {
      if (/pelangi/i.test(topik)) {
        const { ADEGAN_PELANGI_SPEC } = await import('./cerita-edukasi.js');
        return {
          scenes: ADEGAN_PELANGI_SPEC.map((s) => ({
            ...s,
            teksLayar: '',
            latar: 'halaman-setelah-hujan',
            kamera: s.efekKamera
          }))
        };
      }
      const durasiTotal = Number(konteks.durasi || 30);
      const pola = demo.naskahTemplate || [];
      const faktor = durasiTotal / 30;
      const hook = konteks.hook || `Tahukah kamu rahasia di balik ${topik}?`;
      const scenes = pola.map((p, idx) => {
        const narasiMap = [
          hook,
          `Banyak orang mengira ${topik} itu rumit, padahal masalahnya ada di langkah awal.`,
          `Coba terapkan cara sederhana ini: pecah jadi bagian kecil yang bisa dikerjakan hari ini.`,
          `Lihat bedanya saat dipraktikkan langsung di keseharian—lebih hemat waktu dan rapi.`,
          `Simpan video ini untuk dicoba nanti, dan tulis pengalamanmu di komentar!`
        ];
        return {
          judul: p.bagian,
          durasi: Math.max(3, Math.round(p.durasi * faktor)),
          narasi: narasiMap[idx] || `Penjelasan bagian ${idx + 1} tentang ${topik}.`,
          deskripsiVisual: `Adegan ${p.bagian.toLowerCase()} dengan suasana ${p.latar} yang hidup.`,
          teksLayar: idx === 0 ? 'Jangan skip!' : p.bagian,
          pose: p.pose,
          ekspresi: p.ekspresi,
          latar: p.latar,
          kamera: p.kamera
        };
      });
      return { scenes };
    }
    case 'terjemahan': {
      const daftar = konteks.scenes || [];
      const target = konteks.bahasaTarget || 'Inggris';
      return {
        terjemahan: daftar.map((s) => ({
          sceneId: s.id,
          teks: `[${target} - Demo] ${s.narasi}`
        }))
      };
    }
    case 'panel-komik': {
      const baris = (konteks.naskah || topik).split(/\n+/).map((x) => x.trim()).filter(Boolean);
      const panel = (baris.length ? baris : [
        `Eh, kamu masih ribet ngatur ${topik}?`,
        'Dulu juga pusing sampai nemu pola 3 langkah ini!',
        'Langkah 1-2 langsung beres dalam 5 menit.',
        'Cobain sekarang dan tulis hasilnya di komentar!'
      ]).slice(0, 6).map((teks, i) => ({
        judul: `Panel ${i + 1}`,
        dialog: teks.slice(0, 68),
        ekspresi: i % 2 === 0 ? 'kaget' : 'senang',
        onomatope: i === 0 ? 'JENG!' : i === 2 ? 'KLIK!' : 'MANTAP!'
      }));
      return { panel };
    }
    case 'karusel': {
      const judul = konteks.judul || topik;
      return {
        slides: [
          { tipe: 'sampul', judul: judul.slice(0, 46), isi: 'Geser untuk panduan singkat yang langsung bisa dipraktikkan.' },
          { tipe: 'masalah', judul: 'Kesalahan Paling Sering', isi: 'Banyak pemula langsung meloncat ke alat rumit sebelum paham inti pesan.' },
          { tipe: 'langkah', judul: 'Langkah 1: Mulai dari 1 Tujuan', isi: 'Pilih satu pesan utama agar audiens tidak bingung.' },
          { tipe: 'langkah', judul: 'Langkah 2: Buat Contoh Nyata', isi: 'Tunjukkan perbandingan sebelum dan sesudah dalam 1 layar.' },
          { tipe: 'cta', judul: 'Simpan & Coba Hari Ini', isi: 'Bagikan ke teman timmu yang butuh pengingat ini.' }
        ]
      };
    }
    case 'caption': {
      const platform = konteks.platform || 'TikTok';
      return {
        variasi: [
          { gaya: 'Ringkas & Penasaran', teks: `Masih sering keliru soal ${topik}? Cek trik 30 detik di video ini sebelum terlewat!` },
          { gaya: 'Cerita & Edukatif', teks: `Dulu aku pikir ${topik} butuh waktu lama. Ternyata kuncinya cuma di 3 langkah kecil di video ini. Kamu sudah coba yang mana?` },
          { gaya: 'Ajakan Diskusi', teks: `Setuju atau punya cara lain untuk ${topik}? Tulis versimu di kolom komentar ya! (${platform})` }
        ],
        hashtag: {
          luas: ['#kontenkreatif', '#tipsharian', '#belajarditiktok', '#edukasi'],
          niche: ['#kanvascerita', '#kreatorindonesia', '#videopendek', '#produktivitas'],
          tren: ['#fypindonesia', '#kontenlokal', '#serunyabelajar']
        }
      };
    }
    case 'seri-episode': {
      const jumlah = Math.max(5, Math.min(30, Number(konteks.jumlah || 10)));
      const tema = konteks.topik || topik;
      const episode = Array.from({ length: jumlah }, (_, i) => ({
        nomor: i + 1,
        judul: `${tema} — Bagian ${i + 1}`,
        hook: `Episode ${i + 1}: Bagian paling sering terlewat dari ${tema}!`,
        ringkasan: `Membahas poin kunci ke-${i + 1} secara ringkas dengan contoh praktis.`
      }));
      return { episode };
    }
    case 'pecah-video': {
      const paragraf = (konteks.transkrip || '').split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 20);
      const sumber = paragraf.length ? paragraf : [
        `Banyak kreator pemula kelelahan karena mencoba semua hal sekaligus pada ${topik}.`,
        'Saat kita fokus pada tiga menit pertama, penonton langsung paham manfaatnya.',
        'Contoh nyata di lapangan selalu mengalahkan teori panjang yang membosankan.',
        'Tutup setiap video dengan satu langkah kecil yang bisa dicoba hari ini.'
      ];
      const jumlahKlip = Math.min(5, Math.max(3, sumber.length));
      const klip = Array.from({ length: jumlahKlip }, (_, i) => {
        const kutipan = sumber[i % sumber.length];
        return {
          judul: `Klip #${i + 1}: ${kutipan.split(/\s+/).slice(0, 5).join(' ')}`,
          hook: `Banyak yang belum sadar poin ke-${i + 1} ini:`,
          kutipan,
          estimasiMulai: `${String(i * 45).padStart(2, '0')}:00`,
          estimasiSelesai: `${String(i * 45 + 35).padStart(2, '0')}:00`
        };
      });
      return { klip, catatan: 'Rekomendasi dibuat dari analisis teks lokal (perkiraan — tinjau ulang sebelum potong).' };
    }
    case 'dialog': {
      return {
        dialog: [
          { tokoh: 'Budi', ekspresi: 'bingung', teks: `Eh Sari, kenapa video tentang ${topik} punyaku sepi terus ya?` },
          { tokoh: 'Sari', ekspresi: 'antusias', teks: 'Coba cek 3 detik pertamanya! Jangan langsung sapa "halo guys".' },
          { tokoh: 'Budi', ekspresi: 'kaget', teks: 'Wah iya, aku kelamaan basa-basi di awal!' },
          { tokoh: 'Sari', ekspresi: 'senang', teks: 'Langsung lempar masalahnya di kalimat pertama, baru jelaskan solusinya.' }
        ]
      };
    }
    case 'pemoles-naskah': {
      const asal = (konteks.teks || topik).trim();
      const gaya = konteks.gaya || 'santai';
      return {
        hasil: `[Gaya ${gaya}] ${asal.replace(/\b(tersebut|adalah|merupakan)\b/gi, '').replace(/\s+/g, ' ').trim()} — langsung cobain sekarang ya!`,
        catatan: 'Kalimat diringkas agar lebih nyaman diucapkan sebagai sulih suara.'
      };
    }
    default:
      return { pesan: 'Hasil demo berhasil dibuat.', topik };
  }
}

export async function panggilAI({ sistem = '', pengguna = '', format = 'json', konteks = {} }) {
  const cfg = ambilPengaturanAI();
  if (cfg.modeDemo || !cfg.apiKey.trim()) {
    return {
      modeDemo: true,
      data: await hasilDemo(format, konteks)
    };
  }

  const endpoint = cfg.endpoint.replace('{model}', encodeURIComponent(cfg.model));
  const promptGabungan = `${sistem}\n\n${pengguna}\n\nPENTING: Keluarkan HANYA JSON valid tanpa teks pengantar dan tanpa markdown.`;

  let url = endpoint;
  const headers = { 'Content-Type': 'application/json' };
  let bodyObj;

  if (endpoint.includes('generativelanguage.googleapis.com')) {
    url = `${endpoint}${endpoint.includes('?') ? '&' : '?'}key=${encodeURIComponent(cfg.apiKey.trim())}`;
    bodyObj = {
      contents: [{ role: 'user', parts: [{ text: promptGabungan }] }],
      generationConfig: { responseMimeType: 'application/json' }
    };
  } else {
    headers.Authorization = `Bearer ${cfg.apiKey.trim()}`;
    bodyObj = {
      model: cfg.model,
      messages: [
        { role: 'system', content: sistem },
        { role: 'user', content: promptGabungan }
      ]
    };
  }

  let resp;
  try {
    resp = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(bodyObj)
    });
  } catch {
    throw new Error('Koneksi ke layanan AI gagal. Periksa jaringan atau nyalakan Mode Demo.');
  }

  if (resp.status === 401 || resp.status === 403) {
    throw new Error('API key AI tidak valid atau tidak memiliki izin.');
  }
  if (resp.status === 429) {
    throw new Error('Kuota permintaan AI sedang penuh. Coba sesaat lagi atau gunakan Mode Demo.');
  }
  if (!resp.ok) {
    throw new Error(`Layanan AI mengembalikan status ${resp.status}.`);
  }

  const json = await resp.json();
  const teksMentah =
    json?.candidates?.[0]?.content?.parts?.[0]?.text ||
    json?.choices?.[0]?.message?.content ||
    '';

  const bersih = bersihkanPagarJson(teksMentah);
  try {
    return {
      modeDemo: false,
      data: JSON.parse(bersih)
    };
  } catch {
    throw new Error('Respons AI tidak berbentuk JSON yang valid. Coba ulangi permintaan.');
  }
}
