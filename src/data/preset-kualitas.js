// Struktur data konstan Preset Kualitas Video (terpisah dari logika utama).
// Mengubah pilihan rasio, resolusi, fps, atau paket cepat cukup mengedit objek ini.

export const presetKualitas = {
  fpsMaksimum: 60,
  rasio: [
    {
      id: '16:9',
      label: '16:9 Horizontal (YouTube, TV)',
      labelSingkat: '16:9 Horizontal',
      lebarRasio: 16,
      tinggiRasio: 9
    },
    {
      id: '9:16',
      label: '9:16 Vertikal (TikTok, Reels, Shorts)',
      labelSingkat: '9:16 Vertikal',
      lebarRasio: 9,
      tinggiRasio: 16
    },
    {
      id: '1:1',
      label: '1:1 Persegi (feed Instagram)',
      labelSingkat: '1:1 Persegi',
      lebarRasio: 1,
      tinggiRasio: 1
    }
  ],
  resolusi: [
    {
      id: 480,
      label: '480p (hemat, cepat)',
      singkat: '480p',
      faktorBitrate: 0.42,
      berat: false,
      labelPeringatan: ''
    },
    {
      id: 720,
      label: '720p HD',
      singkat: '720p',
      faktorBitrate: 0.72,
      berat: false,
      labelPeringatan: ''
    },
    {
      id: 1080,
      label: '1080p Full HD',
      singkat: '1080p',
      faktorBitrate: 1.0,
      berat: false,
      labelPeringatan: ''
    },
    {
      id: 1440,
      label: '1440p QHD',
      singkat: '1440p',
      faktorBitrate: 1.85,
      berat: true,
      labelPeringatan: ''
    },
    {
      id: 2160,
      label: '2160p 4K',
      singkat: '2160p',
      faktorBitrate: 3.4,
      berat: true,
      labelPeringatan: 'Berat, butuh perangkat kuat'
    }
  ],
  fps: [
    { nilai: 24, label: '24 fps (sinematik)', singkat: '24 fps' },
    { nilai: 30, label: '30 fps (standar)', singkat: '30 fps' },
    { nilai: 60, label: '60 fps (mulus, maksimum)', singkat: '60 fps' }
  ],
  paketCepat: [
    {
      id: 'hemat-cepat',
      nama: 'Hemat Cepat',
      resolusi: 480,
      fps: 24
    },
    {
      id: 'standar-sosmed',
      nama: 'Standar Sosmed',
      resolusi: 720,
      fps: 30
    },
    {
      id: 'jernih-sosmed-vertikal',
      nama: 'Jernih Sosmed Vertikal',
      resolusi: 1080,
      fps: 60,
      rasio: '9:16'
    },
    {
      id: 'mulus-maksimal',
      nama: 'Mulus Maksimal',
      resolusi: 1080,
      fps: 60,
      rasio: '16:9'
    },
    {
      id: 'ultra',
      nama: 'Ultra',
      resolusi: 2160,
      fps: 60,
      rasio: '16:9'
    }
  ]
};
