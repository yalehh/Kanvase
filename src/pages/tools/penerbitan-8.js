// 4 Tool Penerbitan Tahap 8: caption-hashtag, jadwal-posting, pembuat-tautan-bio, catatan-performa
import { ambilDataSinkron, muatKatalogVisual } from '../../lib/data-loader.js';
import { ambilSemua, simpanSatu, hapusSatu, bersihkanTeksHtml } from '../../lib/storage.js';
import { daftarProyek, simpanProyek, buatId } from '../../lib/proyek.js';
import { panggilAI } from '../../lib/ai.js';
import { buatQrSvg } from '../../lib/media/qr.js';
import { unduhBlobTool } from '../../lib/media/ekspor-tool.js';
import { tampilkanToast } from '../../components/toast.js';

export async function renderToolPenerbitan8(kontainer, toolId) {
  const proyekList = await daftarProyek();

  // =========================================================================
  // 1. CAPTION & HASHTAG
  // =========================================================================
  if (toolId === 'caption-hashtag') {
    const platforms = ambilDataSinkron('platform') || [];
    let proyekAktif = proyekList[0] || null;
    let platformId = platforms[0]?.id || 'tiktok';
    let topik = proyekAktif?.ide?.topik || proyekAktif?.judul || 'Tips cepat produksi konten';
    let hasil = {
      variasi: [
        { gaya: 'Ringkas', teks: `Masih sering bingung soal ${topik}? Simpan video 30 detik ini sebelum hilang!` },
        { gaya: 'Cerita', teks: `Awalnya aku kira ${topik} butuh alat mahal. Ternyata trik sederhananya ada di detik ke-12!` },
        { gaya: 'Diskusi', teks: `Kamu lebih suka cara pertama atau kedua untuk ${topik}? Tulis di komentar ya!` }
      ],
      hashtag: {
        luas: ['#kontenkreatif', '#edukasi', '#tipsharian'],
        niche: ['#kanvascerita', '#kreatorindonesia', '#videopendek'],
        tren: ['#fypindonesia', '#belajarcepat']
      }
    };

    const render = () => {
      const pf = platforms.find((x) => x.id === platformId) || platforms[0];
      const teksGabungan = `${hasil.variasi[0]?.teks || ''}\n\n${[...(hasil.hashtag.luas || []), ...(hasil.hashtag.niche || []), ...(hasil.hashtag.tren || [])].join(' ')}`;
      const jumlahTag = [...(hasil.hashtag.luas || []), ...(hasil.hashtag.niche || []), ...(hasil.hashtag.tren || [])].length;
      const lewatBatas = pf && (teksGabungan.length > pf.captionMaks || jumlahTag > pf.hashtagMaks);

      kontainer.innerHTML = `
        <div class="kartu" style="display:flex; flex-direction:column; gap:0.85rem;">
          <h3>Caption & Hashtag Sesuai Platform</h3>
          <div class="grid-3">
            <div class="bidang">
              <label class="label-bidang" for="ch-proyek">Proyek (Opsional)</label>
              <select id="ch-proyek" class="select">
                <option value="">-- Mode Mandiri --</option>
                ${proyekList.map((p) => `<option value="${p.id}" ${proyekAktif?.id === p.id ? 'selected' : ''}>${bersihkanTeksHtml(p.judul)}</option>`).join('')}
              </select>
            </div>
            <div class="bidang">
              <label class="label-bidang" for="ch-pf">Platform Target</label>
              <select id="ch-pf" class="select">
                ${platforms.map((x) => `<option value="${x.id}" ${platformId === x.id ? 'selected' : ''}>${x.nama} (maks ${x.captionMaks} huruf, ${x.hashtagMaks} tag)</option>`).join('')}
              </select>
            </div>
            <div class="bidang">
              <label class="label-bidang" for="ch-topik">Topik Video</label>
              <input id="ch-topik" class="input" value="${bersihkanTeksHtml(topik)}" />
            </div>
          </div>

          <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;">
            <button type="button" class="btn btn-utama btn-kecil" id="ch-buat">✨ Buat 3 Variasi Caption + Tagar</button>
            <button type="button" class="btn btn-kecil" id="ch-salin-semua">📋 Salin Caption Utama + Hashtag</button>
            ${proyekAktif ? `<button type="button" class="btn btn-sekunder btn-kecil" id="ch-simpan-proyek">💾 Simpan ke Proyek</button>` : ''}
          </div>

          ${
            pf
              ? `<div style="padding:0.55rem 0.75rem; border:1.5px solid var(--warna-garis); border-radius:10px; font-size:0.82rem; background:${lewatBatas ? '#FEE2E2' : 'var(--warna-permukaan-2)'}; color:#2B2622;">
                  <strong>${pf.nama}:</strong> ${teksGabungan.length}/${pf.captionMaks} karakter · ${jumlahTag}/${pf.hashtagMaks} tagar · Zona aman: ${pf.zonaAman}. Jam ramai umum: ${pf.jamRamaiUmum} <em>(catatan: saran umum)</em>.
                </div>`
              : ''
          }

          <div class="grid-3">
            ${hasil.variasi
              .map(
                (v, i) => `
              <div style="border:1.5px solid var(--warna-garis); border-radius:10px; padding:0.65rem; display:flex; flex-direction:column; gap:0.4rem;">
                <strong>${bersihkanTeksHtml(v.gaya)}</strong>
                <textarea class="textarea" rows="4" data-ch-var="${i}">${bersihkanTeksHtml(v.teks)}</textarea>
                <button type="button" class="btn btn-kecil" data-ch-salin="${i}">Salin</button>
              </div>
            `
              )
              .join('')}
          </div>

          <div style="border:1.5px solid var(--warna-garis); border-radius:10px; padding:0.75rem;">
            <strong style="font-size:0.86rem;">Kelompok Tagar (Luas · Niche · Tren):</strong>
            <div style="display:flex; gap:0.35rem; flex-wrap:wrap; margin-top:0.45rem;">
              ${[...(hasil.hashtag.luas || []), ...(hasil.hashtag.niche || []), ...(hasil.hashtag.tren || [])].map((tag) => `<span class="tag-kategori">${bersihkanTeksHtml(tag)}</span>`).join('')}
            </div>
          </div>
        </div>
      `;

      kontainer.querySelector('#ch-proyek').addEventListener('change', (e) => {
        proyekAktif = proyekList.find((x) => x.id === e.target.value) || null;
        if (proyekAktif) topik = proyekAktif.ide?.topik || proyekAktif.judul;
        render();
      });
      kontainer.querySelector('#ch-pf').addEventListener('change', (e) => { platformId = e.target.value; render(); });
      kontainer.querySelector('#ch-topik').addEventListener('input', (e) => { topik = e.target.value; });
      kontainer.querySelectorAll('[data-ch-var]').forEach((ta) => {
        ta.addEventListener('input', () => { hasil.variasi[Number(ta.dataset.chVar)].teks = ta.value; });
      });
      kontainer.querySelectorAll('[data-ch-salin]').forEach((b) => {
        b.addEventListener('click', () => {
          navigator.clipboard?.writeText(hasil.variasi[Number(b.dataset.chSalin)].teks);
          tampilkanToast('Caption disalin!');
        });
      });
      kontainer.querySelector('#ch-buat').addEventListener('click', async () => {
        const res = await panggilAI({
          sistem: 'Buat 3 variasi caption + kelompok hashtag luas/niche/tren dalam JSON {"variasi":[{"gaya","teks"}],"hashtag":{"luas":[],"niche":[],"tren":[]}}.',
          pengguna: `Platform ${pf?.nama || platformId}, topik: ${topik}`,
          format: 'caption',
          konteks: { topik, platform: pf?.nama || platformId }
        });
        if (res.data?.variasi) hasil = res.data;
        render();
        tampilkanToast('Caption & hashtag siap!', 'sukses');
      });
      kontainer.querySelector('#ch-salin-semua').addEventListener('click', () => {
        navigator.clipboard?.writeText(teksGabungan);
        tampilkanToast('Caption + semua hashtag disalin!', 'sukses');
      });
      kontainer.querySelector('#ch-simpan-proyek')?.addEventListener('click', async () => {
        if (!proyekAktif) return;
        proyekAktif.unggah = {
          ...(proyekAktif.unggah || {}),
          deskripsiPendek: hasil.variasi[0]?.teks || '',
          deskripsiPanjang: hasil.variasi[1]?.teks || '',
          hashtag: [...(hasil.hashtag.luas || []), ...(hasil.hashtag.niche || []), ...(hasil.hashtag.tren || [])],
          platform: pf?.nama || platformId
        };
        await simpanProyek(proyekAktif);
        tampilkanToast(`Caption & hashtag disimpan ke "${proyekAktif.judul}"!`, 'sukses');
      });
    };
    render();
    return;
  }

  // =========================================================================
  // 2. JADWAL POSTING (Kalender, Kanban, List, Streak, .ics, .csv, Notif)
  // =========================================================================
  if (toolId === 'jadwal-posting') {
    let tampilan = 'kanban'; // 'kanban' | 'bulan' | 'daftar'
    const muatJadwal = async () => (await ambilSemua('kalender')).sort((a, b) => `${a.tanggal}${a.jam}`.localeCompare(`${b.tanggal}${b.jam}`));

    const render = async () => {
      const daftar = await muatJadwal();
      const hariIni = new Date().toISOString().slice(0, 10);
      const terbitCount = daftar.filter((x) => x.status === 'Sudah Terbit').length;
      const besokAda = daftar.filter((x) => x.tanggal === hariIni && x.status !== 'Sudah Terbit').length;

      // Deteksi jadwal bentrok tanggal & jam sama
      const kunciWaktu = new Map();
      const bentrok = new Set();
      for (const j of daftar) {
        const k = `${j.tanggal} ${j.jam}`;
        if (kunciWaktu.has(k)) bentrok.add(k);
        kunciWaktu.set(k, true);
      }

      kontainer.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:1rem;">
          <div class="kartu" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.6rem;">
            <div>
              <h3>Jadwal Posting & Papan Status</h3>
              <p class="teks-sekunder" style="font-size:0.82rem;">Total rencana: <strong>${daftar.length}</strong> · Sudah terbit: <strong>${terbitCount}</strong> · Jatuh tempo hari ini: <strong>${besokAda}</strong></p>
            </div>
            <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
              <button type="button" class="chip ${tampilan === 'kanban' ? 'aktif' : ''}" data-jp-view="kanban">Papan Kanban</button>
              <button type="button" class="chip ${tampilan === 'bulan' ? 'aktif' : ''}" data-jp-view="bulan">Kalender Bulan</button>
              <button type="button" class="chip ${tampilan === 'daftar' ? 'aktif' : ''}" data-jp-view="daftar">Daftar</button>
              <button type="button" class="btn btn-kecil" id="jp-ics">📅 Ekspor .ICS</button>
              <button type="button" class="btn btn-kecil" id="jp-csv">⬇ .CSV</button>
              <button type="button" class="btn btn-kecil" id="jp-notif">🔔 Aktifkan Pengingat</button>
            </div>
          </div>

          ${bentrok.size ? `<div style="padding:0.5rem 0.75rem; border:2px solid var(--warna-aksen); border-radius:10px; background:#FEF3C7; color:#2B2622; font-size:0.82rem;">⚠️ Terdeteksi ${bentrok.size} slot tanggal & jam yang sama (${[...bentrok].join(', ')}).</div>` : ''}

          <form id="jp-form" class="kartu" style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:flex-end;">
            <div class="bidang" style="flex:2; min-width:160px;">
              <label class="label-bidang" for="jp-judul">Judul Konten / Tautkan Proyek</label>
              <input id="jp-judul" class="input" required placeholder="Contoh: Tips hemat waktu pagi" />
            </div>
            <div class="bidang" style="width:140px;">
              <label class="label-bidang" for="jp-proyek">Proyek</label>
              <select id="jp-proyek" class="select">
                <option value="">(Mandiri)</option>
                ${proyekList.map((p) => `<option value="${p.id}">${bersihkanTeksHtml(p.judul)}</option>`).join('')}
              </select>
            </div>
            <div class="bidang" style="width:130px;">
              <label class="label-bidang" for="jp-pf">Platform</label>
              <select id="jp-pf" class="select">
                <option value="TikTok">TikTok</option>
                <option value="Instagram Reels">Instagram Reels</option>
                <option value="YouTube Shorts">YouTube Shorts</option>
                <option value="LinkedIn">LinkedIn</option>
              </select>
            </div>
            <div class="bidang" style="width:145px;">
              <label class="label-bidang" for="jp-tgl">Tanggal</label>
              <input id="jp-tgl" type="date" class="input" value="${hariIni}" required />
            </div>
            <div class="bidang" style="width:105px;">
              <label class="label-bidang" for="jp-jam">Jam</label>
              <input id="jp-jam" type="time" class="input" value="19:00" required />
            </div>
            <button type="submit" class="btn btn-utama btn-kecil">+ Jadwalkan</button>
          </form>

          <div id="jp-isi"></div>
        </div>
      `;

      const isi = kontainer.querySelector('#jp-isi');
      const statusList = ['Draf', 'Siap', 'Terjadwal', 'Sudah Terbit'];

      if (tampilan === 'kanban') {
        isi.innerHTML = `
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:0.75rem;">
            ${statusList
              .map(
                (st) => `
              <div class="kartu" data-jp-drop="${st}" style="padding:0.7rem; background:var(--warna-permukaan-2); min-height:180px;">
                <h4 style="margin-bottom:0.5rem;">${st} (${daftar.filter((x) => x.status === st).length})</h4>
                <div style="display:flex; flex-direction:column; gap:0.45rem;">
                  ${daftar
                    .filter((x) => x.status === st)
                    .map(
                      (j) => `
                    <div draggable="true" data-jp-drag="${j.id}" class="kartu" style="padding:0.55rem; cursor:grab;">
                      <strong style="font-size:0.84rem;">${bersihkanTeksHtml(j.judul)}</strong>
                      <div class="teks-sekunder" style="font-size:0.74rem; margin:0.2rem 0;">${j.platform} · ${j.tanggal} ${j.jam}</div>
                      <div style="display:flex; gap:0.25rem; flex-wrap:wrap;">
                        <select class="select" style="font-size:0.72rem; padding:0.15rem 0.3rem; width:auto;" data-jp-ubah-status="${j.id}">
                          ${statusList.map((o) => `<option value="${o}" ${j.status === o ? 'selected' : ''}>${o}</option>`).join('')}
                        </select>
                        <button type="button" class="btn btn-kecil btn-bahaya" style="padding:0.15rem 0.4rem;" data-jp-hapus="${j.id}">✕</button>
                      </div>
                    </div>
                  `
                    )
                    .join('')}
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        `;
      } else if (tampilan === 'bulan') {
        const tglSekarang = new Date();
        const tahun = tglSekarang.getFullYear();
        const bulan = tglSekarang.getMonth();
        const jmlHari = new Date(tahun, bulan + 1, 0).getDate();
        isi.innerHTML = `
          <div class="kartu">
            <h4 style="margin-bottom:0.6rem;">${tglSekarang.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</h4>
            <div style="display:grid; grid-template-columns:repeat(7, 1fr); gap:0.35rem;">
              ${Array.from({ length: jmlHari }, (_, idx) => {
                const d = idx + 1;
                const iso = `${tahun}-${String(bulan + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                const cocok = daftar.filter((x) => x.tanggal === iso);
                return `
                  <div style="border:1.5px solid var(--warna-garis); border-radius:8px; padding:0.35rem; min-height:66px; background:${iso === hariIni ? 'var(--warna-sorot)' : 'var(--warna-permukaan)'};">
                    <strong style="font-size:0.76rem;">${d}</strong>
                    ${cocok.map((c) => `<div style="font-size:0.68rem; margin-top:2px; padding:1px 3px; border-radius:4px; background:var(--warna-aksen); color:#fff; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${bersihkanTeksHtml(c.judul)}</div>`).join('')}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      } else {
        isi.innerHTML = `
          <div class="kartu" style="display:flex; flex-direction:column; gap:0.45rem;">
            ${
              daftar.length
                ? daftar
                    .map(
                      (j) => `
                  <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; border-bottom:1px solid var(--warna-garis); padding:0.45rem 0;">
                    <div>
                      <strong>${bersihkanTeksHtml(j.judul)}</strong>
                      <span class="teks-sekunder" style="font-size:0.8rem;"> · ${j.platform} · ${j.tanggal} ${j.jam} (${j.status})</span>
                    </div>
                    <button type="button" class="btn btn-kecil btn-bahaya" data-jp-hapus="${j.id}">Hapus</button>
                  </div>
                `
                    )
                    .join('')
                : `<p class="teks-sekunder">Belum ada jadwal posting.</p>`
            }
          </div>
        `;
      }

      const ubahStatusItem = async (id, statusBaru) => {
        const item = daftar.find((x) => x.id === id);
        if (!item) return;
        item.status = statusBaru;
        await simpanSatu('kalender', item);
        if (item.proyekId) {
          const pr = proyekList.find((x) => x.id === item.proyekId);
          if (pr) {
            pr.status = statusBaru === 'Sudah Terbit' ? 'terbit' : statusBaru === 'Siap' ? 'siap' : 'draf';
            await simpanProyek(pr);
          }
        }
        render();
      };

      isi.querySelectorAll('[data-jp-ubah-status]').forEach((sel) => {
        sel.addEventListener('change', () => ubahStatusItem(sel.dataset.jpUbahStatus, sel.value));
      });
      isi.querySelectorAll('[data-jp-hapus]').forEach((b) => {
        b.addEventListener('click', async () => {
          await hapusSatu('kalender', b.dataset.jpHapus);
          render();
        });
      });
      isi.querySelectorAll('[data-jp-drag]').forEach((card) => {
        card.addEventListener('dragstart', (e) => e.dataTransfer?.setData('text/plain', card.dataset.jpDrag));
      });
      isi.querySelectorAll('[data-jp-drop]').forEach((col) => {
        col.addEventListener('dragover', (e) => e.preventDefault());
        col.addEventListener('drop', (e) => {
          e.preventDefault();
          const id = e.dataTransfer?.getData('text/plain');
          if (id) ubahStatusItem(id, col.dataset.jpDrop);
        });
      });

      kontainer.querySelectorAll('[data-jp-view]').forEach((b) => {
        b.addEventListener('click', () => { tampilan = b.dataset.jpView; render(); });
      });

      kontainer.querySelector('#jp-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const judul = kontainer.querySelector('#jp-judul').value.trim();
        const proyekId = kontainer.querySelector('#jp-proyek').value;
        const platform = kontainer.querySelector('#jp-pf').value;
        const tanggal = kontainer.querySelector('#jp-tgl').value;
        const jam = kontainer.querySelector('#jp-jam').value;
        await simpanSatu('kalender', {
          id: buatId('jdw'),
          judul,
          proyekId: proyekId || null,
          platform,
          tanggal,
          jam,
          status: 'Terjadwal'
        });
        tampilkanToast('Jadwal disimpan!', 'sukses');
        render();
      });

      kontainer.querySelector('#jp-ics').addEventListener('click', () => {
        const events = daftar
          .map((j) => {
            const dt = `${j.tanggal.replace(/-/g, '')}T${j.jam.replace(/:/g, '')}00`;
            return `BEGIN:VEVENT\nUID:${j.id}@kanvascerita.local\nDTSTART:${dt}\nSUMMARY:[${j.platform}] ${j.judul}\nEND:VEVENT`;
          })
          .join('\n');
        const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Kanvas Cerita//ID\n${events}\nEND:VCALENDAR`;
        unduhTeks(ics, 'jadwal-posting-kanvas-cerita.ics', 'text/calendar');
      });

      kontainer.querySelector('#jp-csv').addEventListener('click', () => {
        const baris = ['Judul,Platform,Tanggal,Jam,Status', ...daftar.map((j) => `"${j.judul.replace(/"/g, '""')}","${j.platform}",${j.tanggal},${j.jam},${j.status}`)].join('\n');
        unduhTeks(baris, 'jadwal-posting.csv', 'text/csv');
      });

      kontainer.querySelector('#jp-notif').addEventListener('click', async () => {
        if (typeof Notification === 'undefined') {
          tampilkanToast('Notifikasi browser tidak tersedia di perangkat ini; gunakan pengingat dalam aplikasi.', 'info');
          return;
        }
        const izin = await Notification.requestPermission();
        if (izin === 'granted') {
          new Notification('Pengingat Kanvas Cerita aktif', { body: `Anda memiliki ${daftar.length} agenda konten tersimpan.` });
          tampilkanToast('Izin notifikasi diaktifkan!', 'sukses');
        } else {
          tampilkanToast('Notifikasi diblokir browser; pengingat tetap tampil di Beranda.', 'info');
        }
      });
    };
    await render();
    return;
  }

  // =========================================================================
  // 3. PEMBUAT TAUTAN BIO (22 Tema, QR Code SVG Murni JS, Ekspor HTML Mandiri)
  // =========================================================================
  if (toolId === 'pembuat-tautan-bio') {
    const katalog = await muatKatalogVisual();
    const temaList = katalog.temaTautanBio || [];
    const tersimpan = await ambilSemua('tautanBio');
    let profil = tersimpan[0] || {
      id: 'bio_utama',
      nama: 'Kreator Kanvas',
      bio: 'Berbagi tips produksi video pendek, desain, dan cerita Nusantara.',
      urlHalaman: 'https://kanvascerita.local/@kreasiku',
      temaId: temaList[0]?.id || 'bio-kertas',
      tautan: [
        { label: '🎬 Tonton Seri Terbaru', url: 'https://youtube.com' },
        { label: '📦 Unduh Templat Gratis', url: 'https://instagram.com' },
        { label: '💬 Hubungi Kerja Sama', url: 'mailto:halo@contoh.id' }
      ]
    };

    const buatHtmlMandiri = () => {
      const tm = temaList.find((x) => x.id === profil.temaId) || { latar: '#FBF6EC', aksen: '#E4572E', teks: '#2B2622', tombolBentuk: '12px' };
      const btnClr = tm.tombol || tm.aksen || '#E4572E';
      const btnRad = tm.tombolBentuk || '12px';
      return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${bersihkanTeksHtml(profil.nama)} — Tautan Bio</title>
<style>
  body { margin:0; font-family:system-ui,-apple-system,sans-serif; background:${tm.latar}; color:${tm.teks}; min-height:100vh; display:flex; justify-content:center; padding:32px 16px; }
  main { width:100%; max-width:420px; text-align:center; }
  .avatar { width:84px; height:84px; border-radius:999px; background:${btnClr}; color:#fff; font-weight:900; font-size:28px; display:inline-flex; align-items:center; justify-content:center; border:3px solid ${tm.teks}; margin-bottom:12px; }
  h1 { margin:0 0 8px; font-size:1.5rem; }
  p { margin:0 0 22px; opacity:0.85; line-height:1.5; }
  a.btn { display:block; padding:14px 18px; margin-bottom:12px; background:${btnClr}; color:#fff; text-decoration:none; font-weight:700; border-radius:${btnRad}; border:2px solid ${tm.teks}; box-shadow:4px 4px 0 ${tm.teks}; }
</style>
</head>
<body>
  <main>
    <div class="avatar">${bersihkanTeksHtml(profil.nama.slice(0, 2).toUpperCase())}</div>
    <h1>${bersihkanTeksHtml(profil.nama)}</h1>
    <p>${bersihkanTeksHtml(profil.bio)}</p>
    ${profil.tautan.map((t) => `<a class="btn" href="${bersihkanTeksHtml(t.url)}" target="_blank" rel="noopener noreferrer">${bersihkanTeksHtml(t.label)}</a>`).join('\n    ')}
  </main>
</body>
</html>`;
    };

    const render = () => {
      const tm = temaList.find((x) => x.id === profil.temaId) || { latar: '#FBF6EC', aksen: '#E4572E', teks: '#2B2622', tombolBentuk: '12px' };
      const btnClr = tm.tombol || tm.aksen || '#E4572E';
      const btnRad = tm.tombolBentuk || '12px';
      const qrSvg = buatQrSvg(profil.urlHalaman, { ukuran: 148, warna: '#2B2622', latar: '#FFFFFF' });
      kontainer.innerHTML = `
        <div class="grid-2" style="align-items:start;">
          <div class="kartu" style="display:flex; flex-direction:column; gap:0.75rem;">
            <h3>Editor Tautan Bio</h3>
            <div class="bidang">
              <label class="label-bidang" for="bio-nama">Nama Tampilan</label>
              <input id="bio-nama" class="input" value="${bersihkanTeksHtml(profil.nama)}" />
            </div>
            <div class="bidang">
              <label class="label-bidang" for="bio-desc">Bio Singkat</label>
              <textarea id="bio-desc" class="textarea" rows="2">${bersihkanTeksHtml(profil.bio)}</textarea>
            </div>
            <div class="grid-2">
              <div class="bidang">
                <label class="label-bidang" for="bio-tema">Tema (${temaList.length} pilihan)</label>
                <select id="bio-tema" class="select">
                  ${temaList.map((t) => `<option value="${t.id}" ${profil.temaId === t.id ? 'selected' : ''}>${t.nama}</option>`).join('')}
                </select>
              </div>
              <div class="bidang">
                <label class="label-bidang" for="bio-url">URL Halaman (untuk QR)</label>
                <input id="bio-url" class="input" value="${bersihkanTeksHtml(profil.urlHalaman)}" />
              </div>
            </div>

            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong>Daftar Tombol Tautan</strong>
              <button type="button" class="btn btn-kecil btn-sorot" id="bio-tambah">+ Tambah Tautan</button>
            </div>
            <div style="display:flex; flex-direction:column; gap:0.45rem;">
              ${profil.tautan
                .map(
                  (t, i) => `
                <div style="display:flex; gap:0.35rem; align-items:center;">
                  <input class="input" style="flex:1;" data-bio-lbl="${i}" value="${bersihkanTeksHtml(t.label)}" placeholder="Label tombol" />
                  <input class="input" style="flex:1;" data-bio-href="${i}" value="${bersihkanTeksHtml(t.url)}" placeholder="https://..." />
                  <button type="button" class="btn btn-kecil btn-bahaya" data-bio-del="${i}">✕</button>
                </div>
              `
                )
                .join('')}
            </div>

            <div style="display:flex; gap:0.45rem; flex-wrap:wrap; margin-top:0.4rem;">
              <button type="button" class="btn btn-utama btn-kecil" id="bio-simpan">💾 Simpan Lokal</button>
              <button type="button" class="btn btn-sekunder btn-kecil" id="bio-ekspor-html">⬇ Ekspor 1 File HTML</button>
              <button type="button" class="btn btn-kecil" id="bio-ekspor-qr">⬇ Unduh QR SVG</button>
            </div>
            <p class="teks-sekunder" style="font-size:0.76rem;">ℹ️ File HTML statis yang diekspor bebas pelacak & tanpa biaya langganan, sehingga belum menyertakan analitik klik otomatis.</p>
          </div>

          <div class="kartu" style="display:flex; flex-direction:column; gap:0.85rem; align-items:center;">
            <h3>Pratinjau Ponsel & Kode QR</h3>
            <div id="bio-hp" style="width:270px; border:3px solid var(--warna-garis); border-radius:24px; padding:1.1rem; background:${tm.latar}; color:${tm.teks}; text-align:center; box-shadow:6px 6px 0 var(--warna-garis);">
              <div style="width:56px; height:56px; border-radius:999px; background:${btnClr}; color:#fff; font-weight:900; display:inline-flex; align-items:center; justify-content:center; border:2px solid ${tm.teks}; margin-bottom:0.5rem;">
                ${bersihkanTeksHtml(profil.nama.slice(0, 2).toUpperCase())}
              </div>
              <h4 style="margin-bottom:0.25rem;">${bersihkanTeksHtml(profil.nama)}</h4>
              <p style="font-size:0.76rem; opacity:0.85; margin-bottom:0.85rem;">${bersihkanTeksHtml(profil.bio)}</p>
              <div style="display:flex; flex-direction:column; gap:0.45rem;">
                ${profil.tautan.map((t) => `<div style="padding:0.5rem; border-radius:${btnRad}; background:${btnClr}; color:#fff; font-size:0.8rem; font-weight:700; border:2px solid ${tm.teks};">${bersihkanTeksHtml(t.label)}</div>`).join('')}
              </div>
            </div>
            <div style="padding:0.5rem; background:#fff; border:2px solid var(--warna-garis); border-radius:12px;">
              ${qrSvg}
            </div>
          </div>
        </div>
      `;

      kontainer.querySelector('#bio-nama').addEventListener('input', (e) => { profil.nama = e.target.value; });
      kontainer.querySelector('#bio-desc').addEventListener('input', (e) => { profil.bio = e.target.value; });
      kontainer.querySelector('#bio-url').addEventListener('input', (e) => { profil.urlHalaman = e.target.value; });
      kontainer.querySelector('#bio-tema').addEventListener('change', (e) => { profil.temaId = e.target.value; render(); });
      kontainer.querySelectorAll('[data-bio-lbl]').forEach((el) => el.addEventListener('input', () => { profil.tautan[Number(el.dataset.bioLbl)].label = el.value; }));
      kontainer.querySelectorAll('[data-bio-href]').forEach((el) => el.addEventListener('input', () => { profil.tautan[Number(el.dataset.bioHref)].url = el.value; }));
      kontainer.querySelectorAll('[data-bio-del]').forEach((b) => b.addEventListener('click', () => { profil.tautan.splice(Number(b.dataset.bioDel), 1); render(); }));
      kontainer.querySelector('#bio-tambah').addEventListener('click', () => {
        profil.tautan.push({ label: 'Tautan Baru', url: 'https://contoh.id' });
        render();
      });
      kontainer.querySelector('#bio-simpan').addEventListener('click', async () => {
        await simpanSatu('tautanBio', profil);
        render();
        tampilkanToast('Halaman tautan bio disimpan!', 'sukses');
      });
      kontainer.querySelector('#bio-ekspor-html').addEventListener('click', () => {
        unduhBlobTool(new Blob([buatHtmlMandiri()], { type: 'text/html;charset=utf-8' }), 'tautan-bio.html');
        tampilkanToast('File HTML mandiri diunduh!', 'sukses');
      });
      kontainer.querySelector('#bio-ekspor-qr').addEventListener('click', () => {
        unduhBlobTool(new Blob([qrSvg], { type: 'image/svg+xml' }), 'qr-tautan-bio.svg');
      });
    };
    render();
    return;
  }

  // =========================================================================
  // 4. CATATAN PERFORMA
  // =========================================================================
  const muatPerforma = async () => (await ambilSemua('performa')).sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
  const renderPerforma = async () => {
    const daftar = await muatPerforma();
    const totalTayang = daftar.reduce((s, x) => s + Number(x.tayang || 0), 0);
    const rataRetensi = daftar.length ? Math.round(daftar.reduce((s, x) => s + Number(x.retensi || 0), 0) / daftar.length) : 0;
    const maksTayang = Math.max(100, ...daftar.map((x) => Number(x.tayang || 0)));

    kontainer.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:1rem;">
        <div class="kartu" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
          <div>
            <h3>Catatan Performa & Evaluasi Hook</h3>
            <p class="teks-sekunder" style="font-size:0.82rem;">Total tayang tercatat: <strong>${totalTayang.toLocaleString('id-ID')}</strong> · Rata-rata retensi: <strong>${rataRetensi}%</strong> (${daftar.length} video)</p>
          </div>
          <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-kecil btn-sorot" id="pf-demo">✨ Muat Contoh Demo</button>
            <button type="button" class="btn btn-kecil" id="pf-csv">⬇ Ekspor CSV</button>
            <label class="btn btn-kecil" style="cursor:pointer;">📥 Impor CSV<input id="pf-impor" type="file" accept=".csv" hidden /></label>
          </div>
        </div>

        ${
          daftar.length > 0 && daftar.length < 5
            ? `<div style="padding:0.5rem 0.75rem; border:1.5px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2); font-size:0.8rem;">ℹ️ Data masih sedikit (${daftar.length} unggahan). Gunakan tren sebagai petunjuk awal sampai minimal 5–10 video tercatat.</div>`
            : ''
        }

        <form id="pf-form" class="kartu" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(130px, 1fr)); gap:0.5rem; align-items:end;">
          <div class="bidang" style="grid-column:span 2;">
            <label class="label-bidang" for="pf-judul">Judul / Hook Video</label>
            <input id="pf-judul" class="input" required placeholder="Contoh: Jangan langsung buka HP pagi hari" />
          </div>
          <div class="bidang">
            <label class="label-bidang" for="pf-platform">Platform</label>
            <select id="pf-platform" class="select"><option>TikTok</option><option>Reels</option><option>Shorts</option></select>
          </div>
          <div class="bidang">
            <label class="label-bidang" for="pf-tayang">Tayangan</label>
            <input id="pf-tayang" type="number" class="input" value="1500" min="0" />
          </div>
          <div class="bidang">
            <label class="label-bidang" for="pf-suka">Suka</label>
            <input id="pf-suka" type="number" class="input" value="120" min="0" />
          </div>
          <div class="bidang">
            <label class="label-bidang" for="pf-retensi">Retensi (%)</label>
            <input id="pf-retensi" type="number" class="input" value="48" min="0" max="100" />
          </div>
          <button type="submit" class="btn btn-utama btn-kecil">+ Catat Hasil</button>
        </form>

        <div class="kartu">
          <h4 style="margin-bottom:0.6rem;">Grafik Tayangan Per Video</h4>
          ${
            daftar.length
              ? `<svg viewBox="0 0 600 180" width="100%" style="max-height:200px;">
                  ${daftar.slice(0, 8).map((item, idx) => {
                    const bw = 54;
                    const x = 18 + idx * 72;
                    const bh = Math.max(8, Math.round((Number(item.tayang || 0) / maksTayang) * 120));
                    const y = 140 - bh;
                    return `
                      <rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="6" fill="${item.isDemo ? '#1F7A8C' : '#E4572E'}" stroke="#2B2622" stroke-width="2"/>
                      <text x="${x + bw / 2}" y="${y - 6}" text-anchor="middle" font-size="10" font-weight="700" fill="#2B2622">${Number(item.tayang).toLocaleString('id-ID')}</text>
                      <text x="${x + bw / 2}" y="160" text-anchor="middle" font-size="9" fill="#2B2622">#${idx + 1}${item.isDemo ? ' (Demo)' : ''}</text>
                    `;
                  }).join('')}
                </svg>`
              : `<p class="teks-sekunder">Belum ada catatan performa. Catat hasil unggahanmu di atas.</p>`
          }
        </div>
      </div>
    `;

    kontainer.querySelector('#pf-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      await simpanSatu('performa', {
        id: buatId('prf'),
        judul: kontainer.querySelector('#pf-judul').value.trim(),
        platform: kontainer.querySelector('#pf-platform').value,
        tayang: Number(kontainer.querySelector('#pf-tayang').value || 0),
        suka: Number(kontainer.querySelector('#pf-suka').value || 0),
        retensi: Number(kontainer.querySelector('#pf-retensi').value || 0),
        tanggal: new Date().toISOString().slice(0, 10),
        isDemo: false
      });
      tampilkanToast('Catatan performa disimpan!', 'sukses');
      renderPerforma();
    });

    kontainer.querySelector('#pf-demo').addEventListener('click', async () => {
      const contoh = [
        { judul: '[Demo] Rahasia 3 Detik Pertama', platform: 'TikTok', tayang: 12400, suka: 980, retensi: 64 },
        { judul: '[Demo] Kesalahan Editing Pemula', platform: 'Reels', tayang: 5300, suka: 410, retensi: 51 },
        { judul: '[Demo] Tutorial Audio Jernih', platform: 'Shorts', tayang: 8900, suka: 640, retensi: 58 }
      ];
      for (const c of contoh) {
        await simpanSatu('performa', { id: buatId('prf'), ...c, tanggal: new Date().toISOString().slice(0, 10), isDemo: true });
      }
      tampilkanToast('Data contoh (Demo) dimuat!', 'info');
      renderPerforma();
    });

    kontainer.querySelector('#pf-csv').addEventListener('click', () => {
      const baris = ['Judul,Platform,Tayang,Suka,Retensi,Tanggal', ...daftar.map((x) => `"${x.judul.replace(/"/g, '""')}",${x.platform},${x.tayang},${x.suka},${x.retensi},${x.tanggal}`)].join('\n');
      unduhTeks(baris, 'catatan-performa.csv', 'text/csv');
    });

    kontainer.querySelector('#pf-impor').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const lines = (await f.text()).split(/\r?\n/).slice(1).filter(Boolean);
      for (const ln of lines) {
        const cols = ln.split(',');
        if (cols.length >= 4) {
          await simpanSatu('performa', {
            id: buatId('prf'),
            judul: cols[0].replace(/^"|"$/g, ''),
            platform: cols[1] || 'TikTok',
            tayang: Number(cols[2] || 0),
            suka: Number(cols[3] || 0),
            retensi: Number(cols[4] || 40),
            tanggal: cols[5] || new Date().toISOString().slice(0, 10),
            isDemo: false
          });
        }
      }
      tampilkanToast(`${lines.length} baris CSV diimpor!`, 'sukses');
      renderPerforma();
    });
  };
  await renderPerforma();
}
