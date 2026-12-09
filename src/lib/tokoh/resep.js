// Utilitas resep rakitan tokoh, jarak kemiripan, acak, dan alt-text aksesibilitas

export function buatResepBaku(bagian) {
  const b = bagian || {};
  return {
    tubuh: b.tubuh?.[2]?.id || 'bulat',
    kepala: b.kepala?.[0]?.id || 'kep-bulat',
    mata: b.mata?.[2] || 'oval-cerah',
    mulut: b.mulut?.[1] || 'senyum-lebar',
    alis: b.alis?.[0] || 'lengkung-ramah',
    hidung: b.hidung?.[5] || 'pipi-merah',
    rambut: b.rambut?.[1]?.id || 'pendek-rapi',
    pakaian: b.pakaian?.[0] || 'kaos-polos',
    aksesori: b.aksesori?.[0] || 'tanpa-aksesori'
  };
}

export function buatWarnaBaku() {
  return {
    kulit: '#C68B59',
    rambut: '#2B2622',
    baju: '#E4572E',
    aksen: '#F6C85F',
    garis: '#2B2622'
  };
}

// Hitung jarak kemiripan antara dua tokoh (0 = identik, lebih besar = makin berbeda)
export function hitungJarakKemiripan(tokohA, tokohB) {
  const rA = tokohA.rakitan || {};
  const rB = tokohB.rakitan || {};
  const wA = tokohA.warna || {};
  const wB = tokohB.warna || {};

  let jarak = 0;
  const bobotSlot = {
    tubuh: 3,
    kepala: 2,
    rambut: 2.5,
    pakaian: 2,
    aksesori: 2,
    mata: 1,
    mulut: 1,
    alis: 0.5,
    hidung: 0.5
  };

  for (const [slot, bobot] of Object.entries(bobotSlot)) {
    if (rA[slot] !== rB[slot]) jarak += bobot;
  }
  if (wA.kulit !== wB.kulit) jarak += 1.5;
  if (wA.baju !== wB.baju) jarak += 1.5;
  if (wA.rambut !== wB.rambut) jarak += 1;

  return jarak;
}

export function acakResep(bagian, resepSekarang = {}, kunciSlot = {}, rng = Math.random) {
  const pilih = (arr, key) => {
    if (!arr || !arr.length) return '';
    const item = arr[Math.floor(rng() * arr.length)];
    return typeof item === 'string' ? item : item[key || 'id'];
  };

  const rakitan = {
    tubuh: kunciSlot.tubuh ? resepSekarang.tubuh : pilih(bagian.tubuh, 'id'),
    kepala: kunciSlot.kepala ? resepSekarang.kepala : pilih(bagian.kepala, 'id'),
    mata: kunciSlot.mata ? resepSekarang.mata : pilih(bagian.mata),
    mulut: kunciSlot.mulut ? resepSekarang.mulut : pilih(bagian.mulut),
    alis: kunciSlot.alis ? resepSekarang.alis : pilih(bagian.alis),
    hidung: kunciSlot.hidung ? resepSekarang.hidung : pilih(bagian.hidung),
    rambut: kunciSlot.rambut ? resepSekarang.rambut : pilih(bagian.rambut, 'id'),
    pakaian: kunciSlot.pakaian ? resepSekarang.pakaian : pilih(bagian.pakaian),
    aksesori: kunciSlot.aksesori ? resepSekarang.aksesori : pilih(bagian.aksesori)
  };

  const kulitItem = bagian.paletKulit[Math.floor(rng() * bagian.paletKulit.length)];
  const warna = {
    kulit: kunciSlot.kulit ? resepSekarang.warnaKulit : kulitItem.hex,
    rambut: kunciSlot.warnaRambut ? resepSekarang.warnaRambut : ['#2B2622', '#4A3426', '#7A4928', '#D97706', '#94A3B8', '#1F7A8C', '#E4572E'][Math.floor(rng() * 7)],
    baju: kunciSlot.warnaBaju ? resepSekarang.warnaBaju : bagian.warnaBaju[Math.floor(rng() * bagian.warnaBaju.length)],
    aksen: '#F6C85F',
    garis: '#2B2622'
  };

  return { rakitan, warna };
}

export function buatAltTextTokoh(tokoh) {
  if (!tokoh) return 'Tokoh Kanvas Cerita';
  const r = tokoh.rakitan || {};
  const label = (s) => String(s || '').replace(/-/g, ' ');
  const aksesori = r.aksesori && r.aksesori !== 'tanpa-aksesori' ? `, membawa ${label(r.aksesori)}` : '';
  return `${tokoh.nama || 'Tokoh'} (${tokoh.peran || 'karakter'}), tubuh ${label(r.tubuh)}, ${label(r.rambut)}, memakai ${label(r.pakaian)}${aksesori}`;
}
