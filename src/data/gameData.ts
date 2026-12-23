import type {
  CountingLevel,
  Difficulty,
  EduObject,
  IllustrationId,
  SortingRound,
  WordPuzzleItem,
} from '../types/game'

export const EDU_OBJECTS: Record<IllustrationId, EduObject> = {
  kucing: {
    id: 'kucing',
    name: 'Kucing',
    category: 'hewan',
    habitat: 'darat',
    hint: 'Hewan berbulu lembut yang suka mengeong',
    accentBg: 'bg-amber-50',
  },
  ikan: {
    id: 'ikan',
    name: 'Ikan',
    category: 'hewan',
    habitat: 'air',
    hint: 'Hewan bersirip yang berenang di air',
    accentBg: 'bg-sky-50',
  },
  sapi: {
    id: 'sapi',
    name: 'Sapi',
    category: 'hewan',
    habitat: 'darat',
    hint: 'Hewan ternak penghasil susu segar',
    accentBg: 'bg-stone-100',
  },
  bebek: {
    id: 'bebek',
    name: 'Bebek',
    category: 'hewan',
    habitat: 'air',
    hint: 'Unggas berparuh lebar yang suka berenang',
    accentBg: 'bg-yellow-50',
  },
  gajah: {
    id: 'gajah',
    name: 'Gajah',
    category: 'hewan',
    habitat: 'darat',
    hint: 'Hewan darat terbesar yang punya belalai panjang',
    accentBg: 'bg-sky-50',
  },
  singa: {
    id: 'singa',
    name: 'Singa',
    category: 'hewan',
    habitat: 'darat',
    hint: 'Dijuluki raja hutan dengan surai lebat',
    accentBg: 'bg-orange-50',
  },
  kelinci: {
    id: 'kelinci',
    name: 'Kelinci',
    category: 'hewan',
    habitat: 'darat',
    hint: 'Bertelinga panjang dan suka melompat',
    accentBg: 'bg-rose-50',
  },
  jerapah: {
    id: 'jerapah',
    name: 'Jerapah',
    category: 'hewan',
    habitat: 'darat',
    hint: 'Hewan tertinggi dengan leher sangat panjang',
    accentBg: 'bg-amber-50',
  },
  kurakura: {
    id: 'kurakura',
    name: 'Kura-kura',
    category: 'hewan',
    habitat: 'air',
    hint: 'Memiliki tempurung keras di punggungnya',
    accentBg: 'bg-emerald-50',
  },
  paus: {
    id: 'paus',
    name: 'Paus',
    category: 'hewan',
    habitat: 'air',
    hint: 'Mamalia raksasa yang hidup di lautan',
    accentBg: 'bg-sky-50',
  },
  gurita: {
    id: 'gurita',
    name: 'Gurita',
    category: 'hewan',
    habitat: 'air',
    hint: 'Hewan laut yang punya delapan lengan',
    accentBg: 'bg-rose-50',
  },
  daun: {
    id: 'daun',
    name: 'Daun',
    category: 'tumbuhan',
    hint: 'Bagian hijau tumbuhan tempat membuat makanan',
    accentBg: 'bg-emerald-50',
  },
  bunga: {
    id: 'bunga',
    name: 'Bunga',
    category: 'tumbuhan',
    hint: 'Bagian tumbuhan yang berwarna indah dan harum',
    accentBg: 'bg-rose-50',
  },
  pohon: {
    id: 'pohon',
    name: 'Pohon',
    category: 'tumbuhan',
    hint: 'Tumbuhan besar berbatang kayu dan rindang',
    accentBg: 'bg-emerald-50',
  },
  jamur: {
    id: 'jamur',
    name: 'Jamur',
    category: 'tumbuhan',
    hint: 'Bentuknya mirip payung kecil di tempat lembap',
    accentBg: 'bg-orange-50',
  },
  kaktus: {
    id: 'kaktus',
    name: 'Kaktus',
    category: 'tumbuhan',
    hint: 'Tumbuhan berduri yang tahan di gurun pasir',
    accentBg: 'bg-emerald-50',
  },
  apel: {
    id: 'apel',
    name: 'Apel',
    category: 'buah',
    hint: 'Buah merah renyah dan manis',
    accentBg: 'bg-rose-50',
  },
  mangga: {
    id: 'mangga',
    name: 'Mangga',
    category: 'buah',
    hint: 'Buah tropis manis berkulit hijau kekuningan',
    accentBg: 'bg-amber-50',
  },
  pisang: {
    id: 'pisang',
    name: 'Pisang',
    category: 'buah',
    hint: 'Buah kuning melengkung berkulit mudah dikupas',
    accentBg: 'bg-amber-50',
  },
  jeruk: {
    id: 'jeruk',
    name: 'Jeruk',
    category: 'buah',
    hint: 'Buah bulat berwarna oranye kaya vitamin C',
    accentBg: 'bg-orange-50',
  },
  semangka: {
    id: 'semangka',
    name: 'Semangka',
    category: 'buah',
    hint: 'Buah besar berkulit hijau dengan daging merah segar',
    accentBg: 'bg-emerald-50',
  },
  stroberi: {
    id: 'stroberi',
    name: 'Stroberi',
    category: 'buah',
    hint: 'Buah merah kecil berbintik dengan rasa asam manis',
    accentBg: 'bg-rose-50',
  },
  wortel: {
    id: 'wortel',
    name: 'Wortel',
    category: 'sayur',
    hint: 'Sayuran oranye yang baik untuk kesehatan mata',
    accentBg: 'bg-orange-50',
  },
  brokoli: {
    id: 'brokoli',
    name: 'Brokoli',
    category: 'sayur',
    hint: 'Sayuran hijau yang bentuknya seperti pohon mini',
    accentBg: 'bg-emerald-50',
  },
  jagung: {
    id: 'jagung',
    name: 'Jagung',
    category: 'sayur',
    hint: 'Tongkol berisi biji-biji kuning manis',
    accentBg: 'bg-amber-50',
  },
}

export const WORD_PUZZLES: Record<Difficulty, WordPuzzleItem[]> = {
  mudah: [
    { objectId: 'ikan', word: 'IKAN', difficulty: 'mudah', distractors: [], hint: EDU_OBJECTS.ikan.hint },
    { objectId: 'apel', word: 'APEL', difficulty: 'mudah', distractors: [], hint: EDU_OBJECTS.apel.hint },
    { objectId: 'sapi', word: 'SAPI', difficulty: 'mudah', distractors: [], hint: EDU_OBJECTS.sapi.hint },
    { objectId: 'daun', word: 'DAUN', difficulty: 'mudah', distractors: [], hint: EDU_OBJECTS.daun.hint },
    { objectId: 'paus', word: 'PAUS', difficulty: 'mudah', distractors: [], hint: EDU_OBJECTS.paus.hint },
    { objectId: 'bunga', word: 'BUNGA', difficulty: 'mudah', distractors: [], hint: EDU_OBJECTS.bunga.hint },
  ],
  sedang: [
    { objectId: 'kucing', word: 'KUCING', difficulty: 'sedang', distractors: ['A', 'M'], hint: EDU_OBJECTS.kucing.hint },
    { objectId: 'gajah', word: 'GAJAH', difficulty: 'sedang', distractors: ['L', 'O'], hint: EDU_OBJECTS.gajah.hint },
    { objectId: 'pohon', word: 'POHON', difficulty: 'sedang', distractors: ['S', 'A'], hint: EDU_OBJECTS.pohon.hint },
    { objectId: 'pisang', word: 'PISANG', difficulty: 'sedang', distractors: ['R', 'E'], hint: EDU_OBJECTS.pisang.hint },
    { objectId: 'wortel', word: 'WORTEL', difficulty: 'sedang', distractors: ['K', 'A'], hint: EDU_OBJECTS.wortel.hint },
    { objectId: 'singa', word: 'SINGA', difficulty: 'sedang', distractors: ['B', 'U'], hint: EDU_OBJECTS.singa.hint },
  ],
  sulit: [
    { objectId: 'jerapah', word: 'JERAPAH', difficulty: 'sulit', distractors: ['K', 'O', 'N'], hint: EDU_OBJECTS.jerapah.hint },
    { objectId: 'kelinci', word: 'KELINCI', difficulty: 'sulit', distractors: ['A', 'M', 'S'], hint: EDU_OBJECTS.kelinci.hint },
    { objectId: 'semangka', word: 'SEMANGKA', difficulty: 'sulit', distractors: ['R', 'I', 'L'], hint: EDU_OBJECTS.semangka.hint },
    { objectId: 'stroberi', word: 'STROBERI', difficulty: 'sulit', distractors: ['A', 'N', 'U'], hint: EDU_OBJECTS.stroberi.hint },
    { objectId: 'brokoli', word: 'BROKOLI', difficulty: 'sulit', distractors: ['A', 'T', 'E'], hint: EDU_OBJECTS.brokoli.hint },
    { objectId: 'kaktus', word: 'KAKTUS', difficulty: 'sulit', distractors: ['R', 'O', 'L'], hint: EDU_OBJECTS.kaktus.hint },
  ],
}

export const COUNTING_LEVELS: Record<Difficulty, CountingLevel[]> = {
  mudah: [
    { id: 'cm-1', difficulty: 'mudah', objectId: 'apel', objectName: 'Apel', prompt: 'Masukkan 3 apel ke dalam keranjang!', targetCount: 3, availableCount: 6 },
    { id: 'cm-2', difficulty: 'mudah', objectId: 'pisang', objectName: 'Pisang', prompt: 'Masukkan 4 pisang ke dalam keranjang!', targetCount: 4, availableCount: 6 },
    { id: 'cm-3', difficulty: 'mudah', objectId: 'jeruk', objectName: 'Jeruk', prompt: 'Masukkan 2 jeruk ke dalam keranjang!', targetCount: 2, availableCount: 6 },
    { id: 'cm-4', difficulty: 'mudah', objectId: 'stroberi', objectName: 'Stroberi', prompt: 'Masukkan 5 stroberi ke dalam keranjang!', targetCount: 5, availableCount: 7 },
    { id: 'cm-5', difficulty: 'mudah', objectId: 'wortel', objectName: 'Wortel', prompt: 'Masukkan 4 wortel untuk kelinci!', targetCount: 4, availableCount: 7 },
  ],
  sedang: [
    { id: 'cs-1', difficulty: 'sedang', objectId: 'apel', objectName: 'Apel', prompt: 'Hitung hasil penjumlahan lalu masukkan apel!', expression: '2 + 3 = ?', targetCount: 5, availableCount: 8 },
    { id: 'cs-2', difficulty: 'sedang', objectId: 'jeruk', objectName: 'Jeruk', prompt: 'Hitung hasil penjumlahan lalu masukkan jeruk!', expression: '4 + 2 = ?', targetCount: 6, availableCount: 9 },
    { id: 'cs-3', difficulty: 'sedang', objectId: 'pisang', objectName: 'Pisang', prompt: 'Hitung hasil penjumlahan lalu masukkan pisang!', expression: '3 + 4 = ?', targetCount: 7, availableCount: 9 },
    { id: 'cs-4', difficulty: 'sedang', objectId: 'stroberi', objectName: 'Stroberi', prompt: 'Hitung hasil penjumlahan lalu masukkan stroberi!', expression: '5 + 3 = ?', targetCount: 8, availableCount: 10 },
    { id: 'cs-5', difficulty: 'sedang', objectId: 'jagung', objectName: 'Jagung', prompt: 'Hitung hasil penjumlahan lalu masukkan jagung!', expression: '2 + 4 = ?', targetCount: 6, availableCount: 9 },
  ],
  sulit: [
    { id: 'ch-1', difficulty: 'sulit', objectId: 'apel', objectName: 'Apel', prompt: 'Pecahkan soal lalu isi keranjang dengan tepat!', expression: '9 - 3 = ?', targetCount: 6, availableCount: 10 },
    { id: 'ch-2', difficulty: 'sulit', objectId: 'stroberi', objectName: 'Stroberi', prompt: 'Pecahkan soal lalu isi keranjang dengan tepat!', expression: '5 + 4 = ?', targetCount: 9, availableCount: 12 },
    { id: 'ch-3', difficulty: 'sulit', objectId: 'jeruk', objectName: 'Jeruk', prompt: 'Pecahkan soal lalu isi keranjang dengan tepat!', expression: '10 - 3 = ?', targetCount: 7, availableCount: 10 },
    { id: 'ch-4', difficulty: 'sulit', objectId: 'pisang', objectName: 'Pisang', prompt: 'Pecahkan soal lalu isi keranjang dengan tepat!', expression: '6 + 4 = ?', targetCount: 10, availableCount: 12 },
    { id: 'ch-5', difficulty: 'sulit', objectId: 'wortel', objectName: 'Wortel', prompt: 'Pecahkan soal lalu isi keranjang dengan tepat!', expression: '12 - 4 = ?', targetCount: 8, availableCount: 11 },
  ],
}

export const SORTING_ROUNDS: Record<Difficulty, SortingRound[]> = {
  mudah: [
    {
      id: 'sm-1',
      title: 'Hewan vs Tumbuhan',
      difficulty: 'mudah',
      categories: [
        { id: 'hewan', label: 'Hewan', subtitle: 'Makhluk yang bergerak', accent: 'amber' },
        { id: 'tumbuhan', label: 'Tumbuhan', subtitle: 'Daun, bunga & pohon', accent: 'emerald' },
      ],
      items: [
        { objectId: 'kucing', name: 'Kucing', targetCategoryId: 'hewan' },
        { objectId: 'bunga', name: 'Bunga', targetCategoryId: 'tumbuhan' },
        { objectId: 'ikan', name: 'Ikan', targetCategoryId: 'hewan' },
        { objectId: 'pohon', name: 'Pohon', targetCategoryId: 'tumbuhan' },
        { objectId: 'gajah', name: 'Gajah', targetCategoryId: 'hewan' },
        { objectId: 'daun', name: 'Daun', targetCategoryId: 'tumbuhan' },
      ],
    },
    {
      id: 'sm-2',
      title: 'Hewan vs Buah',
      difficulty: 'mudah',
      categories: [
        { id: 'hewan', label: 'Hewan', subtitle: 'Sahabat satwa', accent: 'orange' },
        { id: 'buah', label: 'Buah', subtitle: 'Segar & manis', accent: 'emerald' },
      ],
      items: [
        { objectId: 'apel', name: 'Apel', targetCategoryId: 'buah' },
        { objectId: 'sapi', name: 'Sapi', targetCategoryId: 'hewan' },
        { objectId: 'pisang', name: 'Pisang', targetCategoryId: 'buah' },
        { objectId: 'bebek', name: 'Bebek', targetCategoryId: 'hewan' },
        { objectId: 'jeruk', name: 'Jeruk', targetCategoryId: 'buah' },
        { objectId: 'kelinci', name: 'Kelinci', targetCategoryId: 'hewan' },
      ],
    },
  ],
  sedang: [
    {
      id: 'ss-1',
      title: 'Hewan Darat vs Hewan Air',
      difficulty: 'sedang',
      categories: [
        { id: 'darat', label: 'Hewan Darat', subtitle: 'Hidup di daratan', accent: 'amber' },
        { id: 'air', label: 'Hewan Air', subtitle: 'Berenang di air', accent: 'sky' },
      ],
      items: [
        { objectId: 'singa', name: 'Singa', targetCategoryId: 'darat' },
        { objectId: 'ikan', name: 'Ikan', targetCategoryId: 'air' },
        { objectId: 'jerapah', name: 'Jerapah', targetCategoryId: 'darat' },
        { objectId: 'paus', name: 'Paus', targetCategoryId: 'air' },
        { objectId: 'gurita', name: 'Gurita', targetCategoryId: 'air' },
        { objectId: 'gajah', name: 'Gajah', targetCategoryId: 'darat' },
      ],
    },
    {
      id: 'ss-2',
      title: 'Buah vs Sayur',
      difficulty: 'sedang',
      categories: [
        { id: 'buah', label: 'Buah-buahan', subtitle: 'Rasa manis & segar', accent: 'orange' },
        { id: 'sayur', label: 'Sayuran', subtitle: 'Bergizi untuk tubuh', accent: 'emerald' },
      ],
      items: [
        { objectId: 'semangka', name: 'Semangka', targetCategoryId: 'buah' },
        { objectId: 'wortel', name: 'Wortel', targetCategoryId: 'sayur' },
        { objectId: 'stroberi', name: 'Stroberi', targetCategoryId: 'buah' },
        { objectId: 'brokoli', name: 'Brokoli', targetCategoryId: 'sayur' },
        { objectId: 'jagung', name: 'Jagung', targetCategoryId: 'sayur' },
        { objectId: 'apel', name: 'Apel', targetCategoryId: 'buah' },
      ],
    },
  ],
  sulit: [
    {
      id: 'sh-1',
      title: 'Hewan, Buah & Tumbuhan',
      difficulty: 'sulit',
      categories: [
        { id: 'hewan', label: 'Hewan', subtitle: 'Satwa darat & air', accent: 'amber' },
        { id: 'buah', label: 'Buah', subtitle: 'Hasil panen manis', accent: 'orange' },
        { id: 'tumbuhan', label: 'Tumbuhan', subtitle: 'Flora & tanaman', accent: 'emerald' },
      ],
      items: [
        { objectId: 'kurakura', name: 'Kura-kura', targetCategoryId: 'hewan' },
        { objectId: 'semangka', name: 'Semangka', targetCategoryId: 'buah' },
        { objectId: 'kaktus', name: 'Kaktus', targetCategoryId: 'tumbuhan' },
        { objectId: 'jerapah', name: 'Jerapah', targetCategoryId: 'hewan' },
        { objectId: 'jamur', name: 'Jamur', targetCategoryId: 'tumbuhan' },
        { objectId: 'stroberi', name: 'Stroberi', targetCategoryId: 'buah' },
        { objectId: 'gurita', name: 'Gurita', targetCategoryId: 'hewan' },
        { objectId: 'bunga', name: 'Bunga', targetCategoryId: 'tumbuhan' },
        { objectId: 'pisang', name: 'Pisang', targetCategoryId: 'buah' },
      ],
    },
  ],
}

export const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; desc: string; badgeClass: string; activeClass: string }
> = {
  mudah: {
    label: 'Mudah',
    desc: 'PAUD / TK • Kata pendek & angka kecil',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    activeClass: 'bg-emerald-500 text-white border-emerald-700',
  },
  sedang: {
    label: 'Sedang',
    desc: 'TK B / SD 1 • Tambahan huruf pengecoh & penjumlahan',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
    activeClass: 'bg-amber-500 text-white border-amber-700',
  },
  sulit: {
    label: 'Sulit',
    desc: 'SD Awal • Kata panjang, pengurangan & 3 kategori',
    badgeClass: 'bg-orange-100 text-orange-800 border-orange-300',
    activeClass: 'bg-orange-500 text-white border-orange-700',
  },
}

export const UPCOMING_GAMES = [
  {
    id: 'tebak-suara',
    title: 'Tebak Suara Hewan',
    desc: 'Dengarkan suara lalu pilih gambar hewan yang sesuai.',
  },
  {
    id: 'cocokkan-kartu',
    title: 'Cocokkan Pasangan',
    desc: 'Latih daya ingat dengan membuka pasangan kartu gambar & kata.',
  },
  {
    id: 'lengkapi-pola',
    title: 'Lengkapi Pola',
    desc: 'Tebak gambar selanjutnya untuk melatih logika dasar.',
  },
] as const
