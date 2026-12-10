// Data terpisah: Gaya Bahasa Lisan Indonesia, Profil Bicara Tokoh, Kamus Penggantian Santai,
// serta Daftar 12 Bahasa, Tingkat Tutur Jawa/Sunda, dan Padanan Idiom/Kamus Terjemahan Lokal.

export const DAFTAR_GAYA_BAHASA = [
  { id: 'baku', nama: 'Baku (Formal)', contoh: 'Kita perlu memeriksa langkah pertama dengan teliti.', deskripsi: 'Bahasa Indonesia resmi dan rapi.' },
  { id: 'santai', nama: 'Santai (Sehari-hari)', contoh: 'Kita nggak perlu buru-buru kok, cek pelan-pelan aja.', deskripsi: 'Bahasa ngobrol sehari-hari yang ringan dan akrab.' },
  { id: 'gaul-jakarta', nama: 'Gaul Jakarta', contoh: 'Santai aja sih, gue juga udah sering nemu masalah kayak gini.', deskripsi: 'Gaya urban cepat dengan partikel dong, sih, nih, banget.' },
  { id: 'santai-jawa', nama: 'Santai Jawa', contoh: 'Pelan-pelan aja lho Mas, yang penting hasilnya beres toh.', deskripsi: 'Bahasa Indonesia santai dengan sentuhan logat & partikel Jawa.' },
  { id: 'santai-sunda', nama: 'Santai Sunda', contoh: 'Sok dicoba dulu atuh Teh, gampang pisan ini mah.', deskripsi: 'Bahasa Indonesia ramah dengan sentuhan partikel Sunda.' },
  { id: 'santai-bocah', nama: 'Santai Bocah', contoh: 'Wah keren banget! Aku mau coba lagi dong!', deskripsi: 'Kalimat pendek, polos, dan penuh rasa ingin tahu untuk anak.' },
  { id: 'hangat-orang-tua', nama: 'Hangat Orang Tua', contoh: 'Pelan-pelan saja Nak, setiap usaha kecil itu pasti ada hasilnya.', deskripsi: 'Nada sabar, mengayomi, dan penuh kehangatan.' }
];

export const PROFIL_BICARA_TOKOH = [
  { id: 'narator', nama: 'Narator Cerita', gayaBawaan: 'santai', sapaan: 'kamu', akhiran: ['nih', 'ya', 'kan'] },
  { id: 'orang-tua', nama: 'Orang Tua / Sesepuh', gayaBawaan: 'hangat-orang-tua', sapaan: 'Nak', akhiran: ['ya', 'kok', 'lho'] },
  { id: 'anak', nama: 'Anak-anak', gayaBawaan: 'santai-bocah', sapaan: 'Kak', akhiran: ['dong', 'nih', 'lho'] },
  { id: 'pedagang', nama: 'Pedagang / Warga', gayaBawaan: 'santai', sapaan: 'Mas/Mbak', akhiran: ['nih', 'deh', 'kok'] },
  { id: 'remaja', nama: 'Remaja / Kreator', gayaBawaan: 'gaul-jakarta', sapaan: 'kalian', akhiran: ['sih', 'banget', 'kan'] }
];

// Kata & frasa formal -> lisan Indonesia (dipakai saat tingkatSantai > 0)
export const KAMUS_PENGGANTIAN_SANTAI = {
  frasaFormal: [
    ['oleh karena itu', 'makanya'],
    ['oleh sebab itu', 'makanya'],
    ['pada kesempatan kali ini', 'kali ini'],
    ['dalam rangka', 'buat'],
    ['sehubungan dengan', 'soal'],
    ['di samping itu', 'selain itu'],
    ['dengan demikian', 'jadi'],
    ['tidak hanya itu', 'nggak cuma itu'],
    ['apa yang terjadi', 'kenapa bisa gitu'],
    ['merupakan faktor penting', 'penting banget'],
    ['sangat bermanfaat', 'berguna banget'],
    ['terlebih dahulu', 'dulu'],
    ['apabila anda', 'kalau kamu'],
    ['apabila kamu', 'kalau kamu'],
    ['sebagai contoh', 'misalnya'],
    ['pada akhirnya', 'ujung-ujungnya'],
    ['secara perlahan', 'pelan-pelan'],
    ['secara langsung', 'langsung'],
    ['hal tersebut', 'hal itu'],
    ['saat ini', 'sekarang'],
    ['mengapa hal ini', 'kenapa ini']
  ],
  kataUmum: [
    ['tidak', 'nggak'],
    ['sudah', 'udah'],
    ['sangat', 'banget'],
    ['mengapa', 'kenapa'],
    ['bagaimana', 'gimana'],
    ['apakah', 'apa'],
    ['hanya', 'cuma'],
    ['sekarang', 'sekarang'],
    ['untuk', 'buat'],
    ['kepada', 'ke'],
    ['dengan', 'sama'],
    ['tetapi', 'tapi'],
    ['namun', 'tapi'],
    ['karena', 'soalnya'],
    ['sebab', 'soalnya'],
    ['jika', 'kalau'],
    ['bila', 'kalau'],
    ['apabila', 'kalau'],
    ['melihat', 'lihat'],
    ['membuat', 'bikin'],
    ['mencoba', 'coba'],
    ['membeli', 'beli'],
    ['mengambil', 'ambil'],
    ['mengetahui', 'tahu'],
    ['mengerti', 'paham'],
    ['memiliki', 'punya'],
    ['berkata', 'bilang'],
    ['berbicara', 'ngobrol'],
    ['terlihat', 'kelihatan'],
    ['benar-benar', 'beneran'],
    ['sedikit', 'dikit'],
    ['banyak sekali', 'banyak banget'],
    ['anda', 'kamu'],
    ['saya', 'aku'],
    ['kami', 'kita']
  ],
  hapusKaku: ['tersebut', 'merupakan', 'adalah']
};

export const PENYESUAIAN_LOGAT = {
  'gaul-jakarta': {
    gantiKata: [
      ['aku', 'gue'],
      ['kamu', 'lu'],
      ['nggak', 'nggak'],
      ['lihat', 'liat'],
      ['seperti', 'kayak'],
      ['memang', 'emang']
    ],
    partikel: ['sih', 'dong', 'nih', 'banget']
  },
  'santai-jawa': {
    gantiKata: [
      ['banget', 'tenan'],
      ['ya sudah', 'yo wis'],
      ['sebentar', 'sebentar lho'],
      ['teman', 'konco'],
      ['jangan', 'aja']
    ],
    partikel: ['lho', 'toh', 'kok', 'rek']
  },
  'santai-sunda': {
    gantiKata: [
      ['banget', 'pisan'],
      ['mari', 'hayu'],
      ['coba', 'cobian'],
      ['lihat', 'tingali'],
      ['sangat', 'pisan']
    ],
    partikel: ['atuh', 'teh', 'mah', 'euy']
  },
  'santai-bocah': {
    gantiKata: [
      ['aku', 'aku'],
      ['sangat', 'banget'],
      ['mengerti', 'ngerti'],
      ['lihat', 'tengok']
    ],
    partikel: ['dong', 'lho', 'nih', 'deh']
  },
  'hangat-orang-tua': {
    gantiKata: [
      ['nggak', 'tidak'],
      ['banget', 'sekali'],
      ['udah', 'sudah'],
      ['kamu', 'Nak']
    ],
    partikel: ['ya', 'kok', 'lho']
  }
};

export const DAFTAR_BAHASA_PENERJEMAH = [
  { id: 'Indonesia', nama: 'Bahasa Indonesia', kodeBcp47: 'id-ID', dukunganTts: 'tinggi', catatanTts: 'Suara id-ID tersedia luas di browser modern.' },
  { id: 'Inggris', nama: 'Inggris (English)', kodeBcp47: 'en-US', dukunganTts: 'tinggi', catatanTts: 'Suara en-US/en-GB didukung hampir semua perangkat.' },
  { id: 'Jawa', nama: 'Basa Jawa', kodeBcp47: 'jv-ID', dukunganTts: 'sedang', catatanTts: 'Sebagian perangkat memakai suara id-ID bila jv-ID belum terpasang.', adaTingkatTutur: true, tingkatTutur: [{ id: 'ngoko', label: 'Ngoko (Akrab)' }, { id: 'krama', label: 'Krama (Sopan)' }] },
  { id: 'Sunda', nama: 'Basa Sunda', kodeBcp47: 'su-ID', dukunganTts: 'sedang', catatanTts: 'Sebagian perangkat memakai suara id-ID sebagai cadangan.', adaTingkatTutur: true, tingkatTutur: [{ id: 'loma', label: 'Loma (Akrab)' }, { id: 'lemes', label: 'Lemes (Sopan)' }] },
  { id: 'Bali', nama: 'Basa Bali', kodeBcp47: 'ban-ID', dukunganTts: 'terbatas', catatanTts: 'TTS perangkat terbatas; dibantu pelafalan Indonesia halus.' },
  { id: 'Minang', nama: 'Baso Minang', kodeBcp47: 'min-ID', dukunganTts: 'terbatas', catatanTts: 'TTS perangkat terbatas; dibantu pelafalan Melayu/Indonesia.' },
  { id: 'Betawi', nama: 'Bahasa Betawi', kodeBcp47: 'id-ID', dukunganTts: 'tinggi', catatanTts: 'Menggunakan mesin suara Indonesia dengan ritme santai.' },
  { id: 'Melayu', nama: 'Bahasa Melayu', kodeBcp47: 'ms-MY', dukunganTts: 'tinggi', catatanTts: 'Didukung suara ms-MY atau cadangan id-ID.' },
  { id: 'Arab', nama: 'Bahasa Arab', kodeBcp47: 'ar-SA', dukunganTts: 'sedang', catatanTts: 'Membutuhkan paket suara ar-SA di sistem jika ingin pengucapan asli.' },
  { id: 'Mandarin', nama: 'Bahasa Mandarin', kodeBcp47: 'zh-CN', dukunganTts: 'tinggi', catatanTts: 'Didukung luas dengan suara zh-CN.' },
  { id: 'Jepang', nama: 'Bahasa Jepang', kodeBcp47: 'ja-JP', dukunganTts: 'tinggi', catatanTts: 'Didukung luas dengan suara ja-JP.' },
  { id: 'Korea', nama: 'Bahasa Korea', kodeBcp47: 'ko-KR', dukunganTts: 'tinggi', catatanTts: 'Didukung luas dengan suara ko-KR.' }
];

// Padanan idiom Indonesia -> bahasa tujuan agar terjemahan menjaga makna alami
export const IDIOM_PADANAN = [
  { frasaId: 'jangan lupa', Inggris: "don't forget", Jawa: { ngoko: 'aja lali', krama: 'sampun kesupen' }, Sunda: { loma: 'ulah poho', lemes: 'teu kenging hilap' }, Melayu: 'jangan lupa', Jepang: 'wasurenaide', Korea: 'ijeobeoriji maseyo', Mandarin: 'bié wàng le', Arab: 'la tansa', Betawi: 'jangan ampe lupa', Bali: 'eda engsap', Minang: 'jan lupo' },
  { frasaId: 'banting tulang', Inggris: 'work tirelessly', Jawa: { ngoko: 'nyambut gawe mempeng', krama: 'nyambut damel mempeng' }, Sunda: { loma: 'gawe toh-tohan', lemes: 'damel sungguh-sungguh' }, Melayu: 'membanting tulang', Jepang: 'isshokenmei hataraku', Korea: 'yeolsimhi ilhada', Mandarin: 'pīnmìng gōngzuò', Arab: 'yajtahid bijiddin', Betawi: 'kerja keras beneran', Bali: 'mekarya keras', Minang: 'karajo kareh' },
  { frasaId: 'panjang lebar', Inggris: 'in great detail', Jawa: { ngoko: 'dawa banget', krama: 'panjang sanget' }, Sunda: { loma: 'panjang lebar', lemes: 'panjang pisan' }, Melayu: 'panjang lebar', Jepang: 'kuwashiku', Korea: 'jasehi', Mandarin: 'xiángxì', Arab: 'bi-tafsil', Betawi: 'ngalor-ngidul panjang', Bali: 'dawa pesan', Minang: 'panjang leba' },
  { frasaId: 'buah tangan', Inggris: 'souvenir', Jawa: { ngoko: 'oleh-oleh', krama: 'oleh-oleh' }, Sunda: { loma: 'oleh-oleh', lemes: 'cacandakan' }, Melayu: 'buah tangan', Jepang: 'omiyage', Korea: 'seonmul', Mandarin: 'bànshǒulǐ', Arab: 'hadiyah', Betawi: 'oleh-oleh', Bali: 'oleh-oleh', Minang: 'buah tangan' },
  { frasaId: 'kecil-kecilan', Inggris: 'on a small scale', Jawa: { ngoko: 'cilik-cilikan', krama: 'alit-alitan' }, Sunda: { loma: 'leuleutikan', lemes: 'alit-alitan' }, Melayu: 'secara kecil-kecilan', Jepang: 'chīsaku', Korea: 'jag-eun gyumolo', Mandarin: 'xiǎo guīmó', Arab: 'ala nitaq saghir', Betawi: 'kecil-kecilan aja', Bali: 'cenik-cenikan', Minang: 'ketek-ketekan' },
  { frasaId: 'sehari-hari', Inggris: 'everyday life', Jawa: { ngoko: 'saben dina', krama: 'saben dinten' }, Sunda: { loma: 'sapopoe', lemes: 'sadidinten' }, Melayu: 'harian', Jepang: 'mainichi no', Korea: 'ilsang', Mandarin: 'rìcháng', Arab: 'yawmiyah', Betawi: 'tiap hari', Bali: 'serahina', Minang: 'sahari-hari' },
  { frasaId: 'terima kasih', Inggris: 'thank you', Jawa: { ngoko: 'matur nuwun', krama: 'matur sembah nuwun' }, Sunda: { loma: 'nuhun', lemes: 'hatur nuhun' }, Melayu: 'terima kasih', Jepang: 'arigato gozaimasu', Korea: 'gamsahamnida', Mandarin: 'xièxie', Arab: 'shukran', Betawi: 'makasih ya', Bali: 'suksma', Minang: 'tarimo kasih' },
  { frasaId: 'tahukah kamu', Inggris: 'did you know', Jawa: { ngoko: 'apa kowe ngerti', krama: 'punapa panjenengan mangertos' }, Sunda: { loma: 'ari maneh nyaho teu', lemes: 'naha anjeun terang' }, Melayu: 'tahukah anda', Jepang: 'shitte imashita ka', Korea: 'algo gyesyeossnayo', Mandarin: 'nǐ zhīdào ma', Arab: 'hal talam', Betawi: 'tau nggak lu', Bali: 'nawang ke cai', Minang: 'tau ndak sanak' }
];

// Kamus leksikon cadangan lokal ketika mode AI tidak aktif
export const KAMUS_TERJEMAHAN_LOKAL = {
  Inggris: {
    saya: 'I', aku: 'I', kita: 'we', kami: 'we', kamu: 'you', kalian: 'you all', mereka: 'they',
    ini: 'this', itu: 'that', dan: 'and', atau: 'or', tapi: 'but', karena: 'because', untuk: 'for',
    di: 'in', ke: 'to', dari: 'from', yang: 'that', dengan: 'with', tidak: 'not', nggak: 'not',
    sudah: 'already', udah: 'already', akan: 'will', bisa: 'can', harus: 'must', mau: 'want',
    orang: 'people', rumah: 'house', sawah: 'rice field', kota: 'city', lampu: 'light',
    merah: 'red', hijau: 'green', pagi: 'morning', malam: 'night', hari: 'day', waktu: 'time',
    cerita: 'story', video: 'video', langkah: 'step', cara: 'way', kecil: 'small', besar: 'big',
    hangat: 'warm', cepat: 'fast', pelan: 'slowly', baru: 'new', lama: 'long', nasi: 'rice',
    belajar: 'learn', kerja: 'work', lihat: 'see', tunggu: 'wait', jalan: 'walk', makan: 'eat',
    senang: 'happy', sedih: 'sad', kaget: 'surprised', tertawa: 'laugh', tersenyum: 'smile',
    semua: 'everyone', setiap: 'every', sangat: 'very', banget: 'really', bagus: 'good',
    penting: 'important', coba: 'try', simpan: 'save', tulis: 'write', komentar: 'comment',
    kalung: 'necklace', nenek: 'grandmother', buku: 'book', perpustakaan: 'library', bulan: 'moon'
  },
  Jawa: {
    ngoko: {
      aku: 'aku', saya: 'aku', kamu: 'kowe', kita: 'awak dhewe', kami: 'awak dhewe',
      tidak: 'ora', nggak: 'ora', sudah: 'wis', udah: 'wis', belum: 'durung', bisa: 'isa',
      mau: 'gelem', akan: 'arep', ini: 'iki', itu: 'kuwi', di: 'ning', ke: 'menyang',
      dari: 'saka', dengan: 'karo', dan: 'lan', tapi: 'ning', karena: 'merga', untuk: 'kanggo',
      orang: 'wong', rumah: 'omah', sawah: 'sawah', kota: 'kutha', pagi: 'esuk', malam: 'bengi',
      hari: 'dina', waktu: 'wektu', cerita: 'crita', jalan: 'mlaku', lihat: 'delok', tunggu: 'enteni',
      makan: 'mangan', nasi: 'sega', belajar: 'sinau', kecil: 'cilik', besar: 'gedhe',
      senang: 'seneng', sedih: 'sedhih', sangat: 'banget', cepat: 'cepet', pelan: 'alon-alon',
      baik: 'apik', bagus: 'apik', coba: 'jajal', simpan: 'simpen', tulis: 'tulis'
    },
    krama: {
      aku: 'kula', saya: 'kula', kamu: 'panjenengan', kita: 'kita sedaya', kami: 'kula sedaya',
      tidak: 'mboten', nggak: 'mboten', sudah: 'sampun', udah: 'sampun', belum: 'dereng',
      bisa: 'saged', mau: 'kersa', akan: 'badhe', ini: 'punika', itu: 'punika', di: 'wonten',
      ke: 'dhateng', dari: 'saking', dengan: 'kaliyan', dan: 'saha', tapi: 'nanging',
      karena: 'amargi', untuk: 'kagem', orang: 'tiyang', rumah: 'griya', sawah: 'sabin',
      pagi: 'enjang', malam: 'dalu', hari: 'dinten', waktu: 'wekdal', cerita: 'cariyos',
      jalan: 'mlampah', lihat: 'mriksani', makan: 'dhahar', nasi: 'sekul', belajar: 'sinau',
      kecil: 'alit', besar: 'ageng', senang: 'remen', sangat: 'sanget', cepat: 'enggal',
      pelan: 'alon-alon', bagus: 'sae', baik: 'sae', coba: 'cobi', simpan: 'simpen'
    }
  },
  Sunda: {
    loma: {
      aku: 'urang', saya: 'abdi', kamu: 'maneh', kita: 'urang sarerea', tidak: 'teu', nggak: 'henteu',
      sudah: 'geus', udah: 'geus', belum: 'acan', bisa: 'bisa', mau: 'hayang', akan: 'rek',
      ini: 'ieu', itu: 'eta', di: 'di', ke: 'ka', dari: 'ti', dengan: 'jeung', dan: 'jeung',
      tapi: 'tapi', karena: 'sabab', untuk: 'pikeun', orang: 'jalma', rumah: 'imah', sawah: 'sawah',
      pagi: 'isuk', malam: 'peuting', hari: 'poe', waktu: 'waktu', cerita: 'carita', jalan: 'leumpang',
      lihat: 'tingali', makan: 'dahar', nasi: 'sangu', belajar: 'diajar', kecil: 'leutik',
      besar: 'gede', senang: 'bungah', sangat: 'pisan', cepat: 'gancang', pelan: 'lalaunan', bagus: 'alus'
    },
    lemes: {
      aku: 'abdi', saya: 'abdi', kamu: 'anjeun', kita: 'urang sadayana', tidak: 'henteu', nggak: 'henteu',
      sudah: 'parantos', udah: 'parantos', belum: 'teu acan', bisa: 'tiasa', mau: 'palay', akan: 'bade',
      ini: 'ieu', itu: 'eta', di: 'di', ke: 'ka', dari: 'ti', dengan: 'sareng', dan: 'sareng',
      tapi: 'nanging', karena: 'jalaran', untuk: 'kanggo', orang: 'jalmi', rumah: 'bumi',
      pagi: 'enjing', malam: 'wengi', hari: 'dinten', waktu: 'waktos', cerita: 'carios',
      jalan: 'ngalangkung', lihat: 'ningali', makan: 'tuang', nasi: 'sangu', belajar: 'diajar',
      kecil: 'alit', besar: 'ageung', senang: 'bingah', sangat: 'pisan', pelan: 'lalaunan', bagus: 'sae'
    }
  },
  Bali: {
    aku: 'tiang', saya: 'tiang', kamu: 'ragane', tidak: 'sing', nggak: 'sing', sudah: 'suba',
    ini: 'ene', itu: 'ento', dan: 'lan', tapi: 'nanging', rumah: 'umah', pagi: 'semeng',
    malam: 'peteng', cerita: 'satua', makan: 'ngajeng', jalan: 'majalan', kecil: 'cenik',
    besar: 'gede', senang: 'liang', bagus: 'melah', sangat: 'pesan'
  },
  Minang: {
    aku: 'ambo', saya: 'ambo', kamu: 'awak', tidak: 'indak', nggak: 'ndak', sudah: 'lah',
    ini: 'iko', itu: 'itu', dan: 'jo', tapi: 'tapi', karena: 'dek', untuk: 'untuak',
    rumah: 'rumah', pagi: 'pagi', malam: 'malam', cerita: 'carito', jalan: 'bajalan',
    makan: 'makan', kecil: 'ketek', besar: 'gadang', senang: 'sanang', bagus: 'rancak', sangat: 'bana'
  },
  Betawi: {
    aku: 'aye', saya: 'aye', kamu: 'elu', kita: 'kite', tidak: 'kagak', nggak: 'kagak',
    sudah: 'udeh', apa: 'ape', kenapa: 'ngape', gimana: 'gimane', cerita: 'cerite',
    saja: 'aje', banget: 'bener', semua: 'semue', punya: 'punye', lihat: 'liat'
  },
  Melayu: {
    aku: 'saya', nggak: 'tidak', udah: 'sudah', kamu: 'anda', lihat: 'lihat', bikin: 'buat',
    uang: 'wang', mobil: 'kereta', motor: 'motosikal', sangat: 'amat', cepat: 'pantas',
    bagus: 'bagus', cerita: 'kisah', semua: 'semua'
  },
  Arab: {
    saya: 'ana', kamu: 'anta', tidak: 'la', sudah: 'qad', ini: 'hadha', itu: 'dhalika',
    dan: 'wa', tapi: 'lakin', rumah: 'bayt', pagi: 'sabah', malam: 'layl', cerita: 'qissah',
    waktu: 'waqt', kecil: 'saghir', besar: 'kabir', bagus: 'jamil', semua: 'jami'
  },
  Mandarin: {
    saya: 'wǒ', aku: 'wǒ', kamu: 'nǐ', kita: 'wǒmen', tidak: 'bù', sudah: 'le',
    ini: 'zhège', itu: 'nàge', dan: 'hé', tapi: 'dànshì', rumah: 'jiā', pagi: 'zǎoshang',
    malam: 'wǎnshang', cerita: 'gùshi', waktu: 'shíjiān', kecil: 'xiǎo', besar: 'dà',
    bagus: 'hǎo', lihat: 'kàn', jalan: 'zǒu', belajar: 'xuéxí'
  },
  Jepang: {
    saya: 'watashi', aku: 'boku', kamu: 'anata', kita: 'watashitachi', tidak: 'nai',
    sudah: 'mō', ini: 'kore', itu: 'sore', dan: 'to', tapi: 'demo', rumah: 'ie',
    pagi: 'asa', malam: 'yoru', cerita: 'hanashi', waktu: 'jikan', kecil: 'chīsai',
    besar: 'ōkii', bagus: 'ii', lihat: 'miru', jalan: 'aruku', belajar: 'manabu'
  },
  Korea: {
    saya: 'jeo', aku: 'na', kamu: 'neo', kita: 'uri', tidak: 'aniyo', sudah: 'imi',
    ini: 'igeo', itu: 'geugeo', dan: 'geurigo', tapi: 'hajiman', rumah: 'jip',
    pagi: 'achim', malam: 'bam', cerita: 'iyagi', waktu: 'sigan', kecil: 'jagda',
    besar: 'keuda', bagus: 'johda', lihat: 'boda', jalan: 'geotda', belajar: 'baeuda'
  }
};
