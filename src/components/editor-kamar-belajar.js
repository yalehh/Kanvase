// Panel Editor Latar Modular: "Kamar Belajar Malam Hari"
// Mendukung varian waktu (Malam/Pagi/Sore), toggle properti, pilih/drag/skala/rotasi/flip, edit teks, pemilih warna, acak & reset.
import {
  DAFTAR_PROPERTI_KAMAR,
  VARIAN_WAKTU_KAMAR,
  SLOT_KARAKTER_KAMAR,
  normalisasiKonfigKamarBelajar,
  terapkanVarianWaktuKamar,
  acakDekorasiKamar,
  resetDekorasiKamar
} from '../lib/latar/kamar-belajar/index.js';
import { escTeksSvg } from '../lib/latar/kamar-belajar/model.js';

export function buatEditorKamarBelajar({
  getLatar,
  setLatar,
  getSlotKarakter,
  setSlotKarakter,
  propertiTerpilihId = 'kucing',
  onSelectProperti,
  onPerubahan
}) {
  const wadah = document.createElement('div');
  wadah.style.display = 'flex';
  wadah.style.flexDirection = 'column';
  wadah.style.gap = '0.75rem';
  let propAktif = propertiTerpilihId || 'kucing';
  let tab = 'suasana'; // 'suasana' | 'properti' | 'teks'

  const render = () => {
    const cfg = normalisasiKonfigKamarBelajar(getLatar());
    const metaAktif = DAFTAR_PROPERTI_KAMAR.find((p) => p.id === propAktif) || DAFTAR_PROPERTI_KAMAR[1];
    const pState = cfg.properti[metaAktif.id] || { tampil: true, dx: 0, dy: 0, skala: 1, rotasi: 0, flipH: false };
    const slotAktif = getSlotKarakter ? getSlotKarakter() : cfg.slotKarakter;

    wadah.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
        <strong style="font-size:0.92rem;">🏠 Kustomisasi Kamar Belajar</strong>
        <div style="display:flex; gap:0.35rem;">
          <button type="button" class="btn btn-kecil btn-sorot" id="kb-acak">🎲 Acak Dekorasi</button>
          <button type="button" class="btn btn-kecil" id="kb-reset">↺ Reset</button>
        </div>
      </div>

      <!-- Varian Waktu 1-Klik -->
      <div>
        <div class="label-bidang" style="margin-bottom:0.3rem;">Varian Waktu (Transisi 1s)</div>
        <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
          ${Object.values(VARIAN_WAKTU_KAMAR)
            .map(
              (v) =>
                `<button type="button" class="btn btn-kecil ${cfg.varianWaktu === v.id ? 'btn-utama' : ''}" data-varian="${v.id}">${v.ikon} ${v.nama}</button>`
            )
            .join('')}
        </div>
      </div>

      <!-- Sub-tab kontrol agar panel ringkas -->
      <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
        <button type="button" class="btn btn-kecil ${tab === 'suasana' ? 'btn-sekunder' : ''}" data-kb-tab="suasana">🎨 Warna & Posisi</button>
        <button type="button" class="btn btn-kecil ${tab === 'properti' ? 'btn-sekunder' : ''}" data-kb-tab="properti">🪑 Properti (${DAFTAR_PROPERTI_KAMAR.length})</button>
        <button type="button" class="btn btn-kecil ${tab === 'teks' ? 'btn-sekunder' : ''}" data-kb-tab="teks">✏️ Teks Ruangan</button>
      </div>

      <div id="kb-isi-tab"></div>
    `;

    wadah.querySelector('#kb-acak').addEventListener('click', () => {
      const next = acakDekorasiKamar(getLatar());
      setLatar(next);
      onPerubahan?.();
      render();
    });

    wadah.querySelector('#kb-reset').addEventListener('click', () => {
      const next = resetDekorasiKamar(cfg.varianWaktu);
      setLatar(next);
      onPerubahan?.();
      render();
    });

    wadah.querySelectorAll('[data-varian]').forEach((b) => {
      b.addEventListener('click', () => {
        const next = terapkanVarianWaktuKamar(getLatar(), b.dataset.varian);
        setLatar(next);
        onPerubahan?.({ transisiHalus: true });
        render();
      });
    });

    wadah.querySelectorAll('[data-kb-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        tab = b.dataset.kbTab;
        render();
      });
    });

    const isi = wadah.querySelector('#kb-isi-tab');

    if (tab === 'suasana') {
      isi.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:0.65rem;">
          <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:0.5rem;">
            <label style="font-size:0.78rem; font-weight:700; display:flex; justify-content:space-between; align-items:center; padding:0.35rem 0.5rem; border:2px solid var(--warna-garis); border-radius:8px;">
              <span>Dinding</span><input type="color" id="kb-w-dinding" value="${cfg.warnaDinding}" />
            </label>
            <label style="font-size:0.78rem; font-weight:700; display:flex; justify-content:space-between; align-items:center; padding:0.35rem 0.5rem; border:2px solid var(--warna-garis); border-radius:8px;">
              <span>Lantai</span><input type="color" id="kb-w-lantai" value="${cfg.warnaLantai}" />
            </label>
            <label style="font-size:0.78rem; font-weight:700; display:flex; justify-content:space-between; align-items:center; padding:0.35rem 0.5rem; border:2px solid var(--warna-garis); border-radius:8px;">
              <span>Karpet</span><input type="color" id="kb-w-karpet" value="${cfg.warnaKarpet}" />
            </label>
            <label style="font-size:0.78rem; font-weight:700; display:flex; justify-content:space-between; align-items:center; padding:0.35rem 0.5rem; border:2px solid var(--warna-garis); border-radius:8px;">
              <span>Aksen</span><input type="color" id="kb-w-aksen" value="${cfg.warnaAksen}" />
            </label>
          </div>

          <div style="display:flex; flex-direction:column; gap:0.5rem;">
            <div class="bidang">
              <label class="label-bidang">Pola Wallpaper</label>
              <select id="kb-pola" class="select">
                <option value="bintik" ${cfg.polaWallpaper === 'bintik' ? 'selected' : ''}>Bintik Hangat</option>
                <option value="garis" ${cfg.polaWallpaper === 'garis' ? 'selected' : ''}>Garis Halus</option>
              </select>
            </div>
            <div class="bidang">
              <label class="label-bidang">Slot Posisi Tokoh</label>
              <select id="kb-slot-tk" class="select">
                ${Object.values(SLOT_KARAKTER_KAMAR)
                  .map((s) => `<option value="${s.id}" ${slotAktif === s.id ? 'selected' : ''}>${s.nama}</option>`)
                  .join('')}
              </select>
            </div>
          </div>

          <div style="display:flex; gap:0.85rem; flex-wrap:wrap; font-size:0.8rem; font-weight:700;">
            <label style="display:inline-flex; gap:0.35rem; align-items:center;">
              <input type="checkbox" id="kb-parallax" ${cfg.parallaxAktif ? 'checked' : ''} /> Parallax Lapisan
            </label>
            <label style="display:inline-flex; gap:0.35rem; align-items:center;">
              <input type="checkbox" id="kb-zona-aman" ${cfg.tampilkanZonaAman ? 'checked' : ''} /> Panduan Zona Aman
            </label>
          </div>
        </div>
      `;

      const update = (fn) => {
        const next = normalisasiKonfigKamarBelajar(getLatar());
        fn(next);
        setLatar(next);
        onPerubahan?.();
      };
      isi.querySelector('#kb-w-dinding').addEventListener('input', (e) => update((n) => { n.warnaDinding = e.target.value; }));
      isi.querySelector('#kb-w-lantai').addEventListener('input', (e) => update((n) => { n.warnaLantai = e.target.value; }));
      isi.querySelector('#kb-w-karpet').addEventListener('input', (e) => update((n) => { n.warnaKarpet = e.target.value; }));
      isi.querySelector('#kb-w-aksen').addEventListener('input', (e) => update((n) => { n.warnaAksen = e.target.value; }));
      isi.querySelector('#kb-pola').addEventListener('change', (e) => update((n) => { n.polaWallpaper = e.target.value; }));
      isi.querySelector('#kb-parallax').addEventListener('change', (e) => update((n) => { n.parallaxAktif = e.target.checked; }));
      isi.querySelector('#kb-zona-aman').addEventListener('change', (e) => update((n) => { n.tampilkanZonaAman = e.target.checked; }));
      isi.querySelector('#kb-slot-tk').addEventListener('change', (e) => {
        update((n) => { n.slotKarakter = e.target.value; });
        setSlotKarakter?.(e.target.value);
      });
    } else if (tab === 'properti') {
      isi.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:0.6rem;">
          <div class="bidang">
            <label class="label-bidang">Pilih Properti untuk Ubah Ukuran / Posisi / Flip</label>
            <select id="kb-pilih-prop" class="select">
              ${DAFTAR_PROPERTI_KAMAR.map(
                (p) => `<option value="${p.id}" ${p.id === propAktif ? 'selected' : ''}>[${p.lapisan}] ${p.nama}</option>`
              ).join('')}
            </select>
          </div>

          <div style="padding:0.65rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2); display:flex; flex-direction:column; gap:0.5rem;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <label style="font-size:0.82rem; font-weight:700; display:inline-flex; gap:0.35rem; align-items:center;">
                <input type="checkbox" id="kb-prop-tampil" ${pState.tampil !== false ? 'checked' : ''} /> Tampilkan ${metaAktif.nama}
              </label>
              <button type="button" class="btn btn-kecil ${pState.flipH ? 'btn-sorot' : ''}" id="kb-prop-flip">↔ Balik</button>
            </div>

            <div class="grid-2" style="gap:0.45rem;">
              <label style="font-size:0.74rem; font-weight:700;">Geser X (${pState.dx}px)
                <input type="range" id="kb-prop-dx" min="-90" max="90" step="2" value="${pState.dx}" />
              </label>
              <label style="font-size:0.74rem; font-weight:700;">Geser Y (${pState.dy}px)
                <input type="range" id="kb-prop-dy" min="-90" max="90" step="2" value="${pState.dy}" />
              </label>
              <label style="font-size:0.74rem; font-weight:700;">Skala (${Number(pState.skala || 1).toFixed(2)}x)
                <input type="range" id="kb-prop-skala" min="0.5" max="1.8" step="0.05" value="${pState.skala || 1}" />
              </label>
              <label style="font-size:0.74rem; font-weight:700;">Rotasi (${pState.rotasi}°)
                <input type="range" id="kb-prop-rotasi" min="-45" max="45" step="1" value="${pState.rotasi || 0}" />
              </label>
            </div>
          </div>

          <div>
            <div class="label-bidang" style="margin-bottom:0.3rem;">Toggle Cepat Properti</div>
            <div style="display:flex; flex-wrap:wrap; gap:0.3rem; max-height:140px; overflow-y:auto;">
              ${DAFTAR_PROPERTI_KAMAR.map((p) => {
                const aktif = cfg.properti[p.id]?.tampil !== false;
                return `<button type="button" class="btn btn-kecil ${aktif ? 'btn-sorot' : ''}" data-toggle-prop="${p.id}" style="font-size:0.7rem; padding:0.2rem 0.45rem; min-height:26px;">${aktif ? '✓' : '✕'} ${p.nama.split(' ')[0]}</button>`;
              }).join('')}
            </div>
          </div>
        </div>
      `;

      const ubahProp = (fn) => {
        const next = normalisasiKonfigKamarBelajar(getLatar());
        fn(next.properti[propAktif], next);
        setLatar(next);
        onPerubahan?.();
      };

      isi.querySelector('#kb-pilih-prop').addEventListener('change', (e) => {
        propAktif = e.target.value;
        onSelectProperti?.(propAktif);
        render();
      });
      isi.querySelector('#kb-prop-tampil').addEventListener('change', (e) => {
        ubahProp((ps) => { ps.tampil = e.target.checked; });
        render();
      });
      isi.querySelector('#kb-prop-flip').addEventListener('click', () => {
        ubahProp((ps) => { ps.flipH = !ps.flipH; });
        render();
      });
      isi.querySelector('#kb-prop-dx').addEventListener('input', (e) => {
        ubahProp((ps) => { ps.dx = Number(e.target.value); });
      });
      isi.querySelector('#kb-prop-dy').addEventListener('input', (e) => {
        ubahProp((ps) => { ps.dy = Number(e.target.value); });
      });
      isi.querySelector('#kb-prop-skala').addEventListener('input', (e) => {
        ubahProp((ps) => { ps.skala = Number(e.target.value); });
      });
      isi.querySelector('#kb-prop-rotasi').addEventListener('input', (e) => {
        ubahProp((ps) => { ps.rotasi = Number(e.target.value); });
      });
      isi.querySelectorAll('[data-toggle-prop]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = b.dataset.toggleProp;
          const next = normalisasiKonfigKamarBelajar(getLatar());
          next.properti[id].tampil = next.properti[id].tampil === false;
          propAktif = id;
          setLatar(next);
          onPerubahan?.();
          render();
        });
      });
    } else {
      isi.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:0.55rem;">
          <div class="bidang">
            <label class="label-bidang">Teks Poster Motivasi</label>
            <input id="kb-teks-poster" class="input" value="${escTeksSvg(cfg.teks.poster)}" maxlength="22" />
          </div>
          <div class="bidang">
            <label class="label-bidang">Judul Papan Tulis</label>
            <input id="kb-teks-pt-judul" class="input" value="${escTeksSvg(cfg.teks.papanTulisJudul)}" maxlength="20" />
          </div>
          <div class="bidang">
            <label class="label-bidang">Isi Papan Tulis (maks 3 baris)</label>
            <textarea id="kb-teks-pt-baris" class="textarea" style="min-height:66px;">${escTeksSvg((cfg.teks.papanTulisBaris || []).slice(0, 3).join('\n'))}</textarea>
          </div>
          <div class="bidang">
            <label class="label-bidang">Sticky Notes (pisahkan koma)</label>
            <input id="kb-teks-notes" class="input" value="${escTeksSvg((cfg.teks.stickyNotes || []).join(', '))}" />
          </div>
          <div class="bidang">
            <label class="label-bidang">Judul Buku di Rak (pisahkan koma)</label>
            <input id="kb-teks-buku" class="input" value="${escTeksSvg((cfg.teks.judulBuku || []).join(', '))}" />
          </div>
        </div>
      `;

      const updateTeks = (fn) => {
        const next = normalisasiKonfigKamarBelajar(getLatar());
        fn(next.teks);
        setLatar(next);
        onPerubahan?.();
      };
      isi.querySelector('#kb-teks-poster').addEventListener('input', (e) => updateTeks((t) => { t.poster = e.target.value; }));
      isi.querySelector('#kb-teks-pt-judul').addEventListener('input', (e) => updateTeks((t) => { t.papanTulisJudul = e.target.value; }));
      isi.querySelector('#kb-teks-pt-baris').addEventListener('input', (e) => updateTeks((t) => { t.papanTulisBaris = e.target.value.split('\n').slice(0, 3); }));
      isi.querySelector('#kb-teks-notes').addEventListener('input', (e) => updateTeks((t) => { t.stickyNotes = e.target.value.split(',').map((s) => s.trim()).slice(0, 6); }));
      isi.querySelector('#kb-teks-buku').addEventListener('input', (e) => updateTeks((t) => { t.judulBuku = e.target.value.split(',').map((s) => s.trim().toUpperCase()).slice(0, 5); }));
    }
  };

  render();
  return {
    elemen: wadah,
    setPropertiAktif(id) {
      if (id && DAFTAR_PROPERTI_KAMAR.some((p) => p.id === id)) {
        propAktif = id;
        tab = 'properti';
        render();
      }
    },
    segarkan: render
  };
}
