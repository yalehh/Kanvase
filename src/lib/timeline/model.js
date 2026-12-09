// Model Timeline Multi-Track: sinkron dua arah dengan scenes, snapping, split, dan ripple edit

export function bangkitkanTimelineDariProyek(proyek) {
  const scenes = proyek?.scenes || [];
  let posisi = 0;

  const klipVisual = [];
  const klipTeks = [];
  const klipNarasi = [];
  const klipSubtitle = [];

  for (const s of scenes) {
    const dur = Math.max(1, Number(s.durasi || 5));
    klipVisual.push({
      id: `kv_${s.id}`,
      mulai: posisi,
      durasi: dur,
      sumberRef: s.id,
      properti: { label: s.judul || 'Adegan' }
    });
    if ((s.teksLayar || '').trim()) {
      klipTeks.push({
        id: `kt_${s.id}`,
        mulai: posisi,
        durasi: Math.min(dur, 4),
        sumberRef: s.id,
        properti: { label: s.teksLayar }
      });
    }
    if (s.audio?.sumber !== 'senyap' && (s.narasi || '').trim()) {
      klipNarasi.push({
        id: `kn_${s.id}`,
        mulai: posisi,
        durasi: Math.min(dur, Number(s.audio?.durasiNarasi || dur * 0.9)),
        sumberRef: s.id,
        properti: { label: s.narasi.slice(0, 28) }
      });
    }
    if (s.subtitle?.aktif !== false && (s.narasi || '').trim()) {
      klipSubtitle.push({
        id: `ks_${s.id}`,
        mulai: posisi,
        durasi: dur,
        sumberRef: s.id,
        properti: { label: s.narasi.slice(0, 24) }
      });
    }
    posisi += dur;
  }

  const klipMusik =
    proyek?.audio?.musik?.trackId && proyek.audio.musik.trackId !== 'senyap'
      ? [
          {
            id: 'km_utama',
            mulai: 0,
            durasi: Math.max(5, posisi),
            sumberRef: proyek.audio.musik.trackId,
            properti: { label: proyek.audio.musik.trackId }
          }
        ]
      : [];

  const klipEfek = (proyek?.audio?.efek || []).map((e) => ({
    id: e.id,
    mulai: Number(e.waktu || 0),
    durasi: Number(e.durasi || 0.8),
    sumberRef: e.sfxId,
    properti: { label: e.sfxId }
  }));

  return {
    track: [
      { id: 'trk_visual', nama: 'Visual', jenis: 'visual', klip: klipVisual, kunci: false, bisu: false, solo: false, tinggi: 52 },
      { id: 'trk_teks', nama: 'Teks Layar', jenis: 'teks', klip: klipTeks, kunci: false, bisu: false, solo: false, tinggi: 52 },
      { id: 'trk_narasi', nama: 'Narasi', jenis: 'narasi', klip: klipNarasi, kunci: false, bisu: false, solo: false, tinggi: 52 },
      { id: 'trk_musik', nama: 'Musik', jenis: 'musik', klip: klipMusik, kunci: false, bisu: false, solo: false, tinggi: 52 },
      { id: 'trk_efek', nama: 'Efek Suara', jenis: 'efek', klip: klipEfek, kunci: false, bisu: false, solo: false, tinggi: 52 },
      { id: 'trk_sub', nama: 'Subtitle', jenis: 'subtitle', klip: klipSubtitle, kunci: false, bisu: false, solo: false, tinggi: 52 }
    ],
    zoom: 36, // piksel per detik
    playhead: 0,
    penanda: []
  };
}

export function pastikanTimeline(proyek) {
  if (proyek?.timeline && Array.isArray(proyek.timeline.track) && proyek.timeline.track.length >= 6) {
    return proyek.timeline;
  }
  return bangkitkanTimelineDariProyek(proyek);
}

export function cariTitikSnap(timeline, waktuKandidat, kecualiKlipId = null, ambang = 0.25) {
  const titik = [0, Number(timeline.playhead || 0)];
  for (const tr of timeline.track || []) {
    for (const k of tr.klip || []) {
      if (k.id === kecualiKlipId) continue;
      titik.push(k.mulai, k.mulai + k.durasi);
    }
  }
  let terbaik = waktuKandidat;
  let jarakMin = ambang;
  for (const t of titik) {
    const d = Math.abs(t - waktuKandidat);
    if (d < jarakMin) {
      jarakMin = d;
      terbaik = t;
    }
  }
  return Number(Math.max(0, terbaik).toFixed(2));
}

export function pisahKlipDiPlayhead(track, klipId, waktuPlayhead) {
  const idx = track.klip.findIndex((k) => k.id === klipId);
  if (idx < 0) return false;
  const k = track.klip[idx];
  if (waktuPlayhead <= k.mulai + 0.3 || waktuPlayhead >= k.mulai + k.durasi - 0.3) {
    return false;
  }
  const durasiKiri = Number((waktuPlayhead - k.mulai).toFixed(2));
  const durasiKanan = Number((k.durasi - durasiKiri).toFixed(2));
  k.durasi = durasiKiri;
  track.klip.splice(idx + 1, 0, {
    ...structuredClone(k),
    id: `${k.id}_b_${Date.now().toString(36).slice(-3)}`,
    mulai: Number(waktuPlayhead.toFixed(2)),
    durasi: durasiKanan
  });
  return true;
}

export function sinkronTimelineKeScenes(proyek) {
  const trVisual = proyek?.timeline?.track?.find((t) => t.jenis === 'visual');
  if (!trVisual) return;
  for (const k of trVisual.klip) {
    const s = proyek.scenes.find((sc) => sc.id === k.sumberRef);
    if (s) {
      s.durasi = Math.max(1, Number(k.durasi.toFixed(1)));
    }
  }
}
