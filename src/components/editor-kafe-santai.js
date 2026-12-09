// Panel Editor Latar Modular: "Kafe Santai"
// Mendukung varian waktu (Malam/Pagi/Sore), toggle properti + 8 properti cerita kecil,
// ganti teks menu & papan, ganti warna dinding & lantai, slot karakter Kiri/Tengah/Kanan + garis lantai.
import {
  DAFTAR_PROPERTI_KAFE,
  PROPERTI_CERITA_KAFE,
  VARIAN_WAKTU_KAFE,
  SLOT_KARAKTER_KAFE,
  normalisasiKonfigKafeSantai,
  terapkanVarianWaktuKafe,
  acakDekorasiKafe,
  resetDekorasiKafe
} from '../lib/latar/kafe-santai/index.js';
import { escTeksKafe } from '../lib/latar/kafe-santai/model.js';

export function buatEditorKafeSantai({
  getLatar,
  setLatar,
  getSlotKarakter,
  setSlotKarakter,
  propertiTerpilihId = 'kucingKursi',
  onSelectProperti,
  onPerubahan
}) {
  const wadah = document.createElement('div');
  wadah.style.display = 'flex';
  wadah.style.flexDirection = 'column';
  wadah.style.gap = '0.75rem';
  let propAktif = propertiTerpilihId || 'kucingKursi';
  let tab = 'suasana'; // 'suasana' | 'properti' | 'teks'

  const render = () => {
    const cfg = normalisasiKonfigKafeSantai(getLatar());
    const metaAktif = DAFTAR_PROPERTI_KAFE.find((p) => p.id === propAktif) || DAFTAR_PROPERTI_KAFE[1];
    const pState = cfg.properti[metaAktif.id] || { tampil: true, dx: 0, dy: 0, skala: 1, rotasi: 0, flipH: false };
    const slotAktif = getSlotKarakter ? getSlotKarakter() : cfg.slotKarakter;

    wadah.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.4rem;">
        <strong style="font-size:0.92rem;">☕ Kustomisasi Kafe Santai</strong>
        <div style="display:flex; gap:0.35rem;">
          <button type="button" class="btn btn-kecil btn-sorot" id="kf-acak">🎲 Acak Dekorasi</button>
          <button type="button" class="btn btn-kecil" id="kf-reset">↺ Reset</button>
        </div>
      </div>

      <!-- Varian Waktu 1-Klik -->
      <div>
        <div class="label-bidang" style="margin-bottom:0.3rem;">Varian Waktu (Transisi 1s)</div>
        <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
          ${Object.values(VARIAN_WAKTU_KAFE)
            .map(
              (v) =>
                `<button type="button" class="btn btn-kecil ${cfg.varianWaktu === v.id ? 'btn-utama' : ''}" data-kf-varian="${v.id}">${v.ikon} ${v.nama}</button>`
            )
            .join('')}
        </div>
      </div>

      <!-- Sub-tab kontrol -->
      <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
        <button type="button" class="btn btn-kecil ${tab === 'suasana' ? 'btn-sekunder' : ''}" data-kf-tab="suasana">🎨 Warna & Posisi</button>
        <button type="button" class="btn btn-kecil ${tab === 'properti' ? 'btn-sekunder' : ''}" data-kf-tab="properti">🪑 Properti (${DAFTAR_PROPERTI_KAFE.length})</button>
        <button type="button" class="btn btn-kecil ${tab === 'teks' ? 'btn-sekunder' : ''}" data-kf-tab="teks">✏️ Teks Menu & Papan</button>
      </div>

      <div id="kf-isi-tab"></div>
    `;

    wadah.querySelector('#kf-acak').addEventListener('click', () => {
      setLatar(acakDekorasiKafe(getLatar()));
      onPerubahan?.();
      render();
    });

    wadah.querySelector('#kf-reset').addEventListener('click', () => {
      setLatar(resetDekorasiKafe(cfg.varianWaktu));
      onPerubahan?.();
      render();
    });

    wadah.querySelectorAll('[data-kf-varian]').forEach((b) => {
      b.addEventListener('click', () => {
        setLatar(terapkanVarianWaktuKafe(getLatar(), b.dataset.kfVarian));
        onPerubahan?.({ transisiHalus: true });
        render();
      });
    });

    wadah.querySelectorAll('[data-kf-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        tab = b.dataset.kfTab;
        render();
      });
    });

    const isi = wadah.querySelector('#kf-isi-tab');

    if (tab === 'suasana') {
      isi.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:0.65rem;">
          <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:0.5rem;">
            <label style="font-size:0.78rem; font-weight:700; display:flex; justify-content:space-between; align-items:center; padding:0.35rem 0.5rem; border:2px solid var(--warna-garis); border-radius:8px;">
              <span>Dinding</span><input type="color" id="kf-w-dinding" value="${cfg.warnaDinding}" />
            </label>
            <label style="font-size:0.78rem; font-weight:700; display:flex; justify-content:space-between; align-items:center; padding:0.35rem 0.5rem; border:2px solid var(--warna-garis); border-radius:8px;">
              <span>Lantai 1</span><input type="color" id="kf-w-lantai" value="${cfg.warnaLantai}" />
            </label>
            <label style="font-size:0.78rem; font-weight:700; display:flex; justify-content:space-between; align-items:center; padding:0.35rem 0.5rem; border:2px solid var(--warna-garis); border-radius:8px;">
              <span>Lantai 2</span><input type="color" id="kf-w-lantai2" value="${cfg.warnaLantaiKedua}" />
            </label>
            <label style="font-size:0.78rem; font-weight:700; display:flex; justify-content:space-between; align-items:center; padding:0.35rem 0.5rem; border:2px solid var(--warna-garis); border-radius:8px;">
              <span>Aksen</span><input type="color" id="kf-w-aksen" value="${cfg.warnaAksen}" />
            </label>
          </div>

          <div style="display:flex; flex-direction:column; gap:0.5rem;">
            <div class="bidang">
              <label class="label-bidang">Pola Dinding Bata</label>
              <select id="kf-pola" class="select">
                <option value="klasik" ${cfg.polaDinding === 'klasik' ? 'selected' : ''}>Bata Oranye Klasik</option>
                <option value="halus" ${cfg.polaDinding === 'halus' ? 'selected' : ''}>Garis Bata Halus</option>
              </select>
            </div>
            <div class="bidang">
              <label class="label-bidang">Slot Posisi Tokoh (Kiri / Tengah / Kanan)</label>
              <select id="kf-slot-tk" class="select">
                ${Object.values(SLOT_KARAKTER_KAFE)
                  .map((s) => `<option value="${s.id}" ${slotAktif === s.id ? 'selected' : ''}>${s.nama}</option>`)
                  .join('')}
              </select>
            </div>
          </div>

          <div style="display:flex; gap:0.75rem; flex-wrap:wrap; font-size:0.78rem; font-weight:700;">
            <label style="display:inline-flex; gap:0.35rem; align-items:center;">
              <input type="checkbox" id="kf-garis-lantai" ${cfg.tampilkanGarisLantai ? 'checked' : ''} /> Garis Lantai & Slot
            </label>
            <label style="display:inline-flex; gap:0.35rem; align-items:center;">
              <input type="checkbox" id="kf-parallax" ${cfg.parallaxAktif ? 'checked' : ''} /> Parallax Lapisan
            </label>
            <label style="display:inline-flex; gap:0.35rem; align-items:center;">
              <input type="checkbox" id="kf-zona-aman" ${cfg.tampilkanZonaAman ? 'checked' : ''} /> Panduan Zona Aman
            </label>
          </div>
        </div>
      `;

      const update = (fn) => {
        const next = normalisasiKonfigKafeSantai(getLatar());
        fn(next);
        setLatar(next);
        onPerubahan?.();
      };
      isi.querySelector('#kf-w-dinding').addEventListener('input', (e) => update((n) => { n.warnaDinding = e.target.value; }));
      isi.querySelector('#kf-w-lantai').addEventListener('input', (e) => update((n) => { n.warnaLantai = e.target.value; }));
      isi.querySelector('#kf-w-lantai2').addEventListener('input', (e) => update((n) => { n.warnaLantaiKedua = e.target.value; }));
      isi.querySelector('#kf-w-aksen').addEventListener('input', (e) => update((n) => { n.warnaAksen = e.target.value; }));
      isi.querySelector('#kf-pola').addEventListener('change', (e) => update((n) => { n.polaDinding = e.target.value; }));
      isi.querySelector('#kf-garis-lantai').addEventListener('change', (e) => update((n) => { n.tampilkanGarisLantai = e.target.checked; }));
      isi.querySelector('#kf-parallax').addEventListener('change', (e) => update((n) => { n.parallaxAktif = e.target.checked; }));
      isi.querySelector('#kf-zona-aman').addEventListener('change', (e) => update((n) => { n.tampilkanZonaAman = e.target.checked; }));
      isi.querySelector('#kf-slot-tk').addEventListener('change', (e) => {
        update((n) => { n.slotKarakter = e.target.value; });
        setSlotKarakter?.(e.target.value);
      });
    } else if (tab === 'properti') {
      isi.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:0.6rem;">
          <div>
            <div class="label-bidang" style="margin-bottom:0.3rem;">8 Properti Kecil Bercerita</div>
            <div style="display:flex; flex-wrap:wrap; gap:0.3rem;">
              ${PROPERTI_CERITA_KAFE.map((id) => {
                const meta = DAFTAR_PROPERTI_KAFE.find((p) => p.id === id);
                const aktif = cfg.properti[id]?.tampil !== false;
                return `<button type="button" class="btn btn-kecil ${aktif ? 'btn-sorot' : ''}" data-kf-toggle="${id}" style="font-size:0.7rem; padding:0.2rem 0.45rem; min-height:26px;">${aktif ? '✓' : '✕'} ${(meta?.nama || id).replace(' (Cerita)', '')}</button>`;
              }).join('')}
            </div>
          </div>

          <div class="bidang">
            <label class="label-bidang">Pilih Semua Properti (Posisi / Skala / Flip)</label>
            <select id="kf-pilih-prop" class="select">
              ${DAFTAR_PROPERTI_KAFE.map(
                (p) => `<option value="${p.id}" ${p.id === propAktif ? 'selected' : ''}>[${p.lapisan}] ${p.nama}</option>`
              ).join('')}
            </select>
          </div>

          <div style="padding:0.65rem; border:2px solid var(--warna-garis); border-radius:10px; background:var(--warna-permukaan-2); display:flex; flex-direction:column; gap:0.5rem;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <label style="font-size:0.82rem; font-weight:700; display:inline-flex; gap:0.35rem; align-items:center;">
                <input type="checkbox" id="kf-prop-tampil" ${pState.tampil !== false ? 'checked' : ''} /> Tampilkan ${metaAktif.nama}
              </label>
              <button type="button" class="btn btn-kecil ${pState.flipH ? 'btn-sorot' : ''}" id="kf-prop-flip">↔ Balik</button>
            </div>

            <div class="grid-2" style="gap:0.45rem;">
              <label style="font-size:0.74rem; font-weight:700;">Geser X (${pState.dx}px)
                <input type="range" id="kf-prop-dx" min="-90" max="90" step="2" value="${pState.dx}" />
              </label>
              <label style="font-size:0.74rem; font-weight:700;">Geser Y (${pState.dy}px)
                <input type="range" id="kf-prop-dy" min="-90" max="90" step="2" value="${pState.dy}" />
              </label>
              <label style="font-size:0.74rem; font-weight:700;">Skala (${Number(pState.skala || 1).toFixed(2)}x)
                <input type="range" id="kf-prop-skala" min="0.5" max="1.8" step="0.05" value="${pState.skala || 1}" />
              </label>
              <label style="font-size:0.74rem; font-weight:700;">Rotasi (${pState.rotasi}°)
                <input type="range" id="kf-prop-rotasi" min="-45" max="45" step="1" value="${pState.rotasi || 0}" />
              </label>
            </div>
          </div>

          <div>
            <div class="label-bidang" style="margin-bottom:0.3rem;">Toggle Cepat Semua Properti</div>
            <div style="display:flex; flex-wrap:wrap; gap:0.3rem; max-height:110px; overflow-y:auto;">
              ${DAFTAR_PROPERTI_KAFE.map((p) => {
                const aktif = cfg.properti[p.id]?.tampil !== false;
                return `<button type="button" class="btn btn-kecil ${aktif ? 'btn-sorot' : ''}" data-kf-toggle="${p.id}" style="font-size:0.68rem; padding:0.18rem 0.42rem; min-height:24px;">${aktif ? '✓' : '✕'} ${p.nama.split(' ')[0]}</button>`;
              }).join('')}
            </div>
          </div>
        </div>
      `;

      const ubahProp = (fn) => {
        const next = normalisasiKonfigKafeSantai(getLatar());
        fn(next.properti[propAktif], next);
        setLatar(next);
        onPerubahan?.();
      };

      isi.querySelector('#kf-pilih-prop').addEventListener('change', (e) => {
        propAktif = e.target.value;
        onSelectProperti?.(propAktif);
        render();
      });
      isi.querySelector('#kf-prop-tampil').addEventListener('change', (e) => {
        ubahProp((ps) => { ps.tampil = e.target.checked; });
        render();
      });
      isi.querySelector('#kf-prop-flip').addEventListener('click', () => {
        ubahProp((ps) => { ps.flipH = !ps.flipH; });
        render();
      });
      isi.querySelector('#kf-prop-dx').addEventListener('input', (e) => { ubahProp((ps) => { ps.dx = Number(e.target.value); }); });
      isi.querySelector('#kf-prop-dy').addEventListener('input', (e) => { ubahProp((ps) => { ps.dy = Number(e.target.value); }); });
      isi.querySelector('#kf-prop-skala').addEventListener('input', (e) => { ubahProp((ps) => { ps.skala = Number(e.target.value); }); });
      isi.querySelector('#kf-prop-rotasi').addEventListener('input', (e) => { ubahProp((ps) => { ps.rotasi = Number(e.target.value); }); });
      isi.querySelectorAll('[data-kf-toggle]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = b.dataset.kfToggle;
          const next = normalisasiKonfigKafeSantai(getLatar());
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
            <label class="label-bidang">Judul Papan Menu</label>
            <input id="kf-teks-judul" class="input" value="${escTeksKafe(cfg.teks.menuJudul)}" maxlength="18" />
          </div>
          <div class="bidang">
            <label class="label-bidang">Isi Papan Menu Kapur (maks 3 baris)</label>
            <textarea id="kf-teks-menu" class="textarea" style="min-height:66px;">${escTeksKafe((cfg.teks.menuBaris || []).slice(0, 3).join('\n'))}</textarea>
          </div>
          <div class="bidang">
            <label class="label-bidang">Teks Papan Neon Depan</label>
            <input id="kf-teks-open" class="input" value="${escTeksKafe(cfg.teks.papanOpen)}" maxlength="8" />
          </div>
          <div class="bidang">
            <label class="label-bidang">Teks Sticky Note Counter</label>
            <input id="kf-teks-sticky" class="input" value="${escTeksKafe(cfg.teks.stickyNote)}" maxlength="16" />
          </div>
          <div class="bidang">
            <label class="label-bidang">Label Botol Rak (pisahkan koma)</label>
            <input id="kf-teks-botol" class="input" value="${escTeksKafe((cfg.teks.labelBotol || []).join(', '))}" />
          </div>
        </div>
      `;

      const updateTeks = (fn) => {
        const next = normalisasiKonfigKafeSantai(getLatar());
        fn(next.teks);
        setLatar(next);
        onPerubahan?.();
      };
      isi.querySelector('#kf-teks-judul').addEventListener('input', (e) => updateTeks((t) => { t.menuJudul = e.target.value; }));
      isi.querySelector('#kf-teks-menu').addEventListener('input', (e) => updateTeks((t) => { t.menuBaris = e.target.value.split('\n').slice(0, 3); }));
      isi.querySelector('#kf-teks-open').addEventListener('input', (e) => updateTeks((t) => { t.papanOpen = e.target.value; }));
      isi.querySelector('#kf-teks-sticky').addEventListener('input', (e) => updateTeks((t) => { t.stickyNote = e.target.value; }));
      isi.querySelector('#kf-teks-botol').addEventListener('input', (e) => updateTeks((t) => { t.labelBotol = e.target.value.split(',').map((s) => s.trim().toUpperCase()).slice(0, 4); }));
    }
  };

  render();
  return {
    elemen: wadah,
    setPropertiAktif(id) {
      if (id && DAFTAR_PROPERTI_KAFE.some((p) => p.id === id)) {
        propAktif = id;
        tab = 'properti';
        render();
      }
    },
    segarkan: render
  };
}
