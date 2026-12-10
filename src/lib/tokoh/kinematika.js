// Kinematika Rig Bertulang (FK Hirarkis, IK 2-Sendi Analitik, Kontak Lantai, & Fisika Sekunder Deterministik)

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

const RAD_KE_DER = 180 / Math.PI;
const DER_KE_RAD = Math.PI / 180;

/**
 * Solver Inverse Kinematics 2-Sendi Analitik untuk lengan & kaki rig Kanvas Cerita.
 * Konvensi tulang rig mengarah ke bawah (0, L) saat rotasi = 0°.
 * Rotasi positif (+deg) memutar ke kiri layar (-X), negatif (-deg) memutar ke kanan (+X).
 * Mengembalikan sudut { sudut1, sudut2, jangkauanClamped } dalam derajat tanpa NaN/patah.
 */
export function selesaikanIkDuaSendi(pangkalX, pangkalY, targetX, targetY, L1 = 15, L2 = 13, arahTekuk = 1) {
  const dx = Number(targetX || 0) - Number(pangkalX || 0);
  const dy = Number(targetY || 0) - Number(pangkalY || 0);
  const l1 = Math.max(1, Number(L1) || 15);
  const l2 = Math.max(1, Number(L2) || 13);

  const minD = Math.abs(l1 - l2) + 0.15;
  const maxD = l1 + l2 - 0.15;
  const distAsli = Math.hypot(dx, dy);
  const d = clamp(distAsli, minD, maxD);
  const jangkauanClamped = distAsli > maxD || distAsli < minD;

  // Sudut dasar dari sumbu +Y ke bawah menuju target (dalam konvensi SVG rotate)
  const baseAngle = Math.atan2(-dx, dy);
  const cosAlpha = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const alpha = Math.acos(cosAlpha);

  const cosBeta = clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1);
  const beta = Math.acos(cosBeta);

  const arah = arahTekuk >= 0 ? 1 : -1;
  const theta1 = baseAngle + arah * alpha;
  const theta2 = -arah * (Math.PI - beta);

  return {
    sudut1: Number((theta1 * RAD_KE_DER).toFixed(2)),
    sudut2: Number((theta2 * RAD_KE_DER).toFixed(2)),
    jangkauanClamped
  };
}

/**
 * Hitung koordinat dunia tiap sendi berdasarkan Forward Kinematics hierarkis.
 */
export function hitungFkSendiTubuh(sendi = {}, ukuran = {}) {
  const wBahu = Number(ukuran.wBahu || 44);
  const hBadan = Number(ukuran.hBadan || 46);
  const pLengan = Number(ukuran.pLengan || 24);
  const pKaki = Number(ukuran.pKaki ?? 28);
  const L1A = pLengan * 0.55;
  const L2A = pLengan * 0.5;
  const L1K = pKaki * 0.55;
  const L2K = pKaki * 0.48;

  const badanX = Number(sendi.xOffset || 0);
  const badanY = Number(sendi.badanY || 0);
  const badanRot = Number(sendi.badanRot || 0) * DER_KE_RAD;

  const putarTitik = (lx, ly, originRotRad = badanRot, ox = badanX, oy = badanY) => {
    const c = Math.cos(originRotRad);
    const s = Math.sin(originRotRad);
    return {
      x: ox + lx * c - ly * s,
      y: oy + lx * s + ly * c
    };
  };

  const rantai2 = (px, py, rot1Deg, l1, rot2Deg, l2) => {
    const r1 = badanRot + Number(rot1Deg || 0) * DER_KE_RAD;
    const r2 = r1 + Number(rot2Deg || 0) * DER_KE_RAD;
    const tengah = { x: px - l1 * Math.sin(r1), y: py + l1 * Math.cos(r1) };
    const ujung = { x: tengah.x - l2 * Math.sin(r2), y: tengah.y + l2 * Math.cos(r2) };
    return { pangkal: { x: px, y: py }, tengah, ujung };
  };

  const bahuKiriPos = putarTitik(-wBahu * 0.44, 8);
  const bahuKananPos = putarTitik(wBahu * 0.44, 8);
  const pinggulKiriPos = putarTitik(-wBahu * 0.24, hBadan - 2);
  const pinggulKananPos = putarTitik(wBahu * 0.24, hBadan - 2);
  const leherPos = putarTitik(0, -22);

  return {
    leher: leherPos,
    lenganKiri: rantai2(bahuKiriPos.x, bahuKiriPos.y, sendi.bahuKiri, L1A, sendi.sikuKiri, L2A),
    lenganKanan: rantai2(bahuKananPos.x, bahuKananPos.y, sendi.bahuKanan, L1A, sendi.sikuKanan, L2A),
    kakiKiri: pKaki > 0 ? rantai2(pinggulKiriPos.x, pinggulKiriPos.y, sendi.pinggulKiri, L1K, sendi.lututKiri, L2K) : null,
    kakiKanan: pKaki > 0 ? rantai2(pinggulKananPos.x, pinggulKananPos.y, sendi.pinggulKanan, L1K, sendi.lututKanan, L2K) : null
  };
}

/**
 * Terapkan target IK opsional pada tangan/kaki + penjangkaran kontak lantai agar kaki tidak tembus lantai.
 * Berjalan murni deterministik terhadap sendi saat ini.
 */
export function terapkanIkDanKontakLantai(sendi = {}, ukuran = {}) {
  const hasil = {
    ...sendi,
    pergelanganKiri: Number(sendi.pergelanganKiri || 0),
    pergelanganKanan: Number(sendi.pergelanganKanan || 0),
    pergelanganTanganKiri: Number(sendi.pergelanganTanganKiri || 0),
    pergelanganTanganKanan: Number(sendi.pergelanganTanganKanan || 0)
  };

  const wBahu = Number(ukuran.wBahu || 44);
  const hBadan = Number(ukuran.hBadan || 46);
  const pLengan = Number(ukuran.pLengan || 24);
  const pKaki = Number(ukuran.pKaki ?? 28);
  const L1A = pLengan * 0.55;
  const L2A = pLengan * 0.5;
  const L1K = pKaki * 0.55;
  const L2K = pKaki * 0.48;

  // Target IK tangan kiri/kanan (koordinat lokal badan relatif bahu)
  if (hasil.ikTanganKiri) {
    const ik = selesaikanIkDuaSendi(-wBahu * 0.44, 8, hasil.ikTanganKiri.x, hasil.ikTanganKiri.y, L1A, L2A, 1);
    hasil.bahuKiri = ik.sudut1;
    hasil.sikuKiri = ik.sudut2;
  }
  if (hasil.ikTanganKanan) {
    const ik = selesaikanIkDuaSendi(wBahu * 0.44, 8, hasil.ikTanganKanan.x, hasil.ikTanganKanan.y, L1A, L2A, -1);
    hasil.bahuKanan = ik.sudut1;
    hasil.sikuKanan = ik.sudut2;
  }

  // Target IK kaki kiri/kanan (misal menyentuh lantai saat jongkok/berlutut/mendarat)
  if (pKaki > 0) {
    if (hasil.ikKakiKiri) {
      const ik = selesaikanIkDuaSendi(-wBahu * 0.24, hBadan - 2, hasil.ikKakiKiri.x, hasil.ikKakiKiri.y, L1K, L2K, -1);
      hasil.pinggulKiri = ik.sudut1;
      hasil.lututKiri = ik.sudut2;
    }
    if (hasil.ikKakiKanan) {
      const ik = selesaikanIkDuaSendi(wBahu * 0.24, hBadan - 2, hasil.ikKakiKanan.x, hasil.ikKakiKanan.y, L1K, L2K, -1);
      hasil.pinggulKanan = ik.sudut1;
      hasil.lututKanan = ik.sudut2;
    }

    // Pastikan kaki menapak rapi tanpa tembus ke bawah lantai dasar (kakiY = hBadan - 2 + pKaki * 1.03)
    const lantaiLokalY = hBadan - 2 + pKaki * 1.03;
    const fk = hitungFkSendiTubuh(hasil, { wBahu, hBadan, pLengan, pKaki });
    if (fk.kakiKiri && fk.kakiKanan && !hasil.izinkanTembusLantai) {
      const maxKakiY = Math.max(fk.kakiKiri.ujung.y, fk.kakiKanan.ujung.y);
      if (maxKakiY > lantaiLokalY + 0.5) {
        const selisih = maxKakiY - lantaiLokalY;
        // Jika posisi turun (jongkok/duduk), tekuk lutut atau angkat badan secukupnya agar sepatu tetap menyentuh lantai
        hasil.badanY = Number((hasil.badanY - selisih * 0.92).toFixed(2));
      }
    }

    // Pergelangan kaki otomatis menjaga telapak sepatu tetap rata saat menumpu lantai
    const fkSetelah = hitungFkSendiTubuh(hasil, { wBahu, hBadan, pLengan, pKaki });
    if (fkSetelah.kakiKiri && fkSetelah.kakiKanan) {
      const tinggiKiri = lantaiLokalY - fkSetelah.kakiKiri.ujung.y;
      const tinggiKanan = lantaiLokalY - fkSetelah.kakiKanan.ujung.y;
      const faktorRataKiri = clamp(1 - Math.abs(tinggiKiri) / 8, 0, 1);
      const faktorRataKanan = clamp(1 - Math.abs(tinggiKanan) / 8, 0, 1);
      const rotBadan = Number(hasil.badanRot || 0);
      hasil.pergelanganKiri = Number(
        (hasil.pergelanganKiri * (1 - faktorRataKiri) - (rotBadan + hasil.pinggulKiri + hasil.lututKiri) * faktorRataKiri).toFixed(2)
      );
      hasil.pergelanganKanan = Number(
        (hasil.pergelanganKanan * (1 - faktorRataKanan) - (rotBadan + hasil.pinggulKanan + hasil.lututKanan) * faktorRataKanan).toFixed(2)
      );
    }
  }

  return hasil;
}
