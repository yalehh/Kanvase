// Komponen Timeline Multi-Track Interaktif (seret, ubah durasi, split, snapping, zoom, pintasan)
import {
  pastikanTimeline,
  cariTitikSnap,
  pisahKlipDiPlayhead,
  sinkronTimelineKeScenes
} from '../lib/timeline/model.js';
import { hitungTotalDurasiProyek } from '../lib/mixer.js';
import { tampilkanToast } from './toast.js';

const WARNA_TRACK = {
  visual: '#F6C85F',
  teks: '#A8DADC',
  narasi: '#E4572E',
  musik: '#1F7A8C',
  efek: '#80ED99',
  subtitle: '#CDB4DB'
};

export function buatTimelineUI(proyek, { onUbah, onScrub, onPutarJeda }) {
  proyek.timeline = pastikanTimeline(proyek);
  const wadah = document.createElement('div');
  wadah.className = 'timeline-wadah';
  wadah.tabIndex = 0;
  wadah.setAttribute('aria-label', 'Timeline multi-track video');

  let klipTerpilih = null; // { trackId, klipId }

  const render = () => {
    const tl = proyek.timeline;
    const zoom = tl.zoom || 36;
    const totalDur = Math.max(12, hitungTotalDurasiProyek(proyek) + 4);
    const lebarPx = Math.round(totalDur * zoom);

    wadah.innerHTML = `
      <div class="timeline-toolbar">
        <div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-kecil" id="tl-split" title="Pisah klip di posisi playhead (S)">✂ Pisah (S)</button>
          <button type="button" class="btn btn-kecil" id="tl-duplikat" title="Duplikat klip terpilih">⧉ Duplikat</button>
          <button type="button" class="btn btn-kecil" id="tl-hapus" title="Hapus klip terpilih (Del)">🗑 Hapus</button>
          <button type="button" class="btn btn-kecil" id="tl-tambah-penanda" title="Tambah penanda berwarna">⚑ Penanda</button>
        </div>
        <div style="display:flex; align-items:center; gap:0.6rem;">
          <label for="tl-zoom" style="font-size:0.78rem; font-weight:700;">Zoom</label>
          <input id="tl-zoom" type="range" min="18" max="90" value="${zoom}" style="width:110px;" />
          <span class="mono" style="font-size:0.78rem;" id="tl-playhead-label">${Number(tl.playhead || 0).toFixed(2)}s</span>
        </div>
      </div>

      <div class="timeline-badan">
        <div class="timeline-sidebar">
          <div style="height:28px; border-bottom:2px solid var(--warna-garis); font-size:0.72rem; font-weight:700; padding:4px 8px;">TRACK</div>
          ${tl.track
            .map(
              (tr) => `
            <div class="timeline-track-label">
              <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${tr.nama}</span>
              <span style="display:flex; gap:2px;">
                <button type="button" class="btn-polos" data-tr-aksi="bisu" data-tr-id="${tr.id}" title="Bisu track" aria-pressed="${tr.bisu}" style="padding:2px 4px; font-size:0.7rem; opacity:${tr.bisu ? 1 : 0.5};">🔇</button>
                <button type="button" class="btn-polos" data-tr-aksi="kunci" data-tr-id="${tr.id}" title="Kunci track" aria-pressed="${tr.kunci}" style="padding:2px 4px; font-size:0.7rem; opacity:${tr.kunci ? 1 : 0.5};">🔒</button>
              </span>
            </div>
          `
            )
            .join('')}
        </div>

        <div class="timeline-scroll" id="tl-scroll">
          <div style="position:relative; width:${lebarPx}px;">
            <div id="tl-penggaris" style="height:28px; border-bottom:2px solid var(--warna-garis); position:relative; cursor:pointer; background:var(--warna-permukaan-2);">
              ${Array.from({ length: Math.ceil(totalDur) + 1 }, (_, d) => {
                return `<span class="mono" style="position:absolute; left:${d * zoom}px; top:4px; font-size:0.68rem; border-left:1px solid var(--warna-garis-halus); padding-left:3px;">${d}s</span>`;
              }).join('')}
              ${(tl.penanda || [])
                .map(
                  (m) =>
                    `<span title="Penanda ${m.waktu.toFixed(1)}s" style="position:absolute; left:${m.waktu * zoom}px; top:0; bottom:0; width:6px; background:${m.warna || '#E4572E'};"></span>`
                )
                .join('')}
            </div>

            ${tl.track
              .map(
                (tr) => `
              <div class="timeline-track-baris" data-track-id="${tr.id}">
                ${tr.klip
                  .map((k) => {
                    const left = k.mulai * zoom;
                    const width = Math.max(24, k.durasi * zoom);
                    const terpilih = klipTerpilih?.klipId === k.id;
                    const warna = WARNA_TRACK[tr.jenis] || '#F6C85F';
                    return `
                      <div class="timeline-klip" data-track-id="${tr.id}" data-klip-id="${k.id}" data-terpilih="${terpilih}"
                           style="left:${left}px; width:${width}px; background:${warna}; color:#1B1815;"
                           title="${k.properti?.label || tr.nama} (${k.durasi.toFixed(1)}s)">
                        <span style="overflow:hidden; text-overflow:ellipsis;">${k.properti?.label || tr.nama}</span>
                        <span data-resize="kanan" title="Ubah durasi" style="position:absolute; right:0; top:0; bottom:0; width:8px; cursor:ew-resize; background:rgba(0,0,0,0.18);"></span>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            `
              )
              .join('')}

            <div class="timeline-playhead" id="tl-playhead" style="left:${(tl.playhead || 0) * zoom}px;"></div>
          </div>
        </div>
      </div>
    `;

    // Hubungkan event penggaris scrub
    const penggaris = wadah.querySelector('#tl-penggaris');
    penggaris.addEventListener('mousedown', (e) => {
      const rect = penggaris.getBoundingClientRect();
      const t = Math.max(0, (e.clientX - rect.left) / zoom);
      tl.playhead = Number(t.toFixed(2));
      wadah.querySelector('#tl-playhead').style.left = `${tl.playhead * zoom}px`;
      wadah.querySelector('#tl-playhead-label').textContent = `${tl.playhead.toFixed(2)}s`;
      if (onScrub) onScrub(tl.playhead);
    });

    // Zoom
    wadah.querySelector('#tl-zoom').addEventListener('input', (e) => {
      tl.zoom = Number(e.target.value);
      render();
    });

    // Tombol track bisu/kunci
    wadah.querySelectorAll('[data-tr-aksi]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tr = tl.track.find((t) => t.id === btn.dataset.trId);
        if (!tr) return;
        if (btn.dataset.trAksi === 'bisu') tr.bisu = !tr.bisu;
        if (btn.dataset.trAksi === 'kunci') tr.kunci = !tr.kunci;
        render();
        if (onUbah) onUbah();
      });
    });

    // Interaksi seret & ubah durasi klip
    wadah.querySelectorAll('.timeline-klip').forEach((el) => {
      el.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        const trId = el.dataset.trackId;
        const kId = el.dataset.klipId;
        klipTerpilih = { trackId: trId, klipId: kId };
        const tr = tl.track.find((t) => t.id === trId);
        const klip = tr?.klip.find((k) => k.id === kId);
        if (!klip || tr.kunci) {
          render();
          return;
        }

        const isResize = e.target.dataset?.resize === 'kanan';
        const awalX = e.clientX;
        const mulaiAwal = klip.mulai;
        const durAwal = klip.durasi;

        const onMove = (ev) => {
          const dxDetik = (ev.clientX - awalX) / zoom;
          if (isResize) {
            const akhirKandidat = cariTitikSnap(tl, Math.max(mulaiAwal + 0.5, mulaiAwal + durAwal + dxDetik), klip.id);
            klip.durasi = Number(Math.max(0.5, akhirKandidat - mulaiAwal).toFixed(2));
            el.style.width = `${Math.max(24, klip.durasi * zoom)}px`;
          } else {
            klip.mulai = cariTitikSnap(tl, Math.max(0, mulaiAwal + dxDetik), klip.id);
            el.style.left = `${klip.mulai * zoom}px`;
          }
        };

        const onUp = () => {
          window.removeEventListener('mousemove', onMove);
          window.removeEventListener('mouseup', onUp);
          sinkronTimelineKeScenes(proyek);
          render();
          if (onUbah) onUbah();
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
      });
    });

    // Tombol toolbar
    wadah.querySelector('#tl-split').addEventListener('click', () => aksiSplit());
    wadah.querySelector('#tl-duplikat').addEventListener('click', () => aksiDuplikat());
    wadah.querySelector('#tl-hapus').addEventListener('click', () => aksiHapus());
    wadah.querySelector('#tl-tambah-penanda').addEventListener('click', () => {
      tl.penanda = tl.penanda || [];
      tl.penanda.push({ waktu: Number(tl.playhead || 0), warna: '#E4572E' });
      render();
      if (onUbah) onUbah();
    });
  };

  const aksiSplit = () => {
    if (!klipTerpilih) {
      tampilkanToast('Pilih satu klip di timeline terlebih dahulu.');
      return;
    }
    const tr = proyek.timeline.track.find((t) => t.id === klipTerpilih.trackId);
    if (!tr || tr.kunci) return;
    if (pisahKlipDiPlayhead(tr, klipTerpilih.klipId, proyek.timeline.playhead || 0)) {
      render();
      if (onUbah) onUbah();
      tampilkanToast('Klip dipisah di posisi playhead.', 'sukses');
    } else {
      tampilkanToast('Geser playhead ke tengah klip untuk memisah.');
    }
  };

  const aksiDuplikat = () => {
    if (!klipTerpilih) return;
    const tr = proyek.timeline.track.find((t) => t.id === klipTerpilih.trackId);
    const k = tr?.klip.find((x) => x.id === klipTerpilih.klipId);
    if (!k || tr.kunci) return;
    tr.klip.push({
      ...structuredClone(k),
      id: `${k.id}_dup_${Date.now().toString(36).slice(-3)}`,
      mulai: Number((k.mulai + k.durasi).toFixed(2))
    });
    render();
    if (onUbah) onUbah();
  };

  const aksiHapus = () => {
    if (!klipTerpilih) return;
    const tr = proyek.timeline.track.find((t) => t.id === klipTerpilih.trackId);
    if (!tr || tr.kunci) return;
    tr.klip = tr.klip.filter((x) => x.id !== klipTerpilih.klipId);
    klipTerpilih = null;
    render();
    if (onUbah) onUbah();
  };

  // Pintasan keyboard (Space, J/K/L, Panah, S, Delete)
  wadah.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    const tl = proyek.timeline;
    if (e.code === 'Space') {
      e.preventDefault();
      if (onPutarJeda) onPutarJeda();
    } else if (e.key === 's' || e.key === 'S') {
      e.preventDefault();
      aksiSplit();
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      aksiHapus();
    } else if (e.key === 'ArrowRight' || e.key === 'l' || e.key === 'L') {
      e.preventDefault();
      tl.playhead = Number(((tl.playhead || 0) + (e.key === 'ArrowRight' ? 0.04 : 0.5)).toFixed(2));
      if (onScrub) onScrub(tl.playhead);
      render();
    } else if (e.key === 'ArrowLeft' || e.key === 'j' || e.key === 'J') {
      e.preventDefault();
      tl.playhead = Number(Math.max(0, (tl.playhead || 0) - (e.key === 'ArrowLeft' ? 0.04 : 0.5)).toFixed(2));
      if (onScrub) onScrub(tl.playhead);
      render();
    }
  });

  render();

  return {
    elemen: wadah,
    perbaruiPlayhead(t) {
      proyek.timeline.playhead = Number(t || 0);
      const ph = wadah.querySelector('#tl-playhead');
      const lbl = wadah.querySelector('#tl-playhead-label');
      if (ph) ph.style.left = `${proyek.timeline.playhead * (proyek.timeline.zoom || 36)}px`;
      if (lbl) lbl.textContent = `${proyek.timeline.playhead.toFixed(2)}s`;
    },
    muatUlang: render
  };
}
