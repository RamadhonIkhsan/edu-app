import type {
  AnimalSoundQuestion,
  CountShapeId,
  CountingLevel,
  Difficulty,
  IllustrationId,
  LineMatchLevel,
  LineMatchPair,
  MemoryMatchLevel,
  PatternQuestion,
  SortingCategoryDef,
  SortingRound,
  WordPuzzleItem,
} from '../types/game'
import { EDU_OBJECTS } from './gameData'

export function getDifficultyForLevel(level: number): Difficulty {
  if (level <= 15) return 'mudah'
  if (level <= 35) return 'sedang'
  return 'sulit'
}

export function getZoneLabelForLevel(level: number): string {
  if (level <= 15) return 'Zona Pemula (Mudah)'
  if (level <= 35) return 'Zona Petualang (Sedang)'
  return 'Zona Juara (Sulit)'
}

function seededRandom(seed: number): () => number {
  let s = (seed * 1664525 + 1013904223) >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function pickShuffled<T>(items: T[], count: number, rand: () => number): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr.slice(0, Math.min(count, arr.length))
}

const ALPHABET = 'ABCDEFGHIKLMNOPRSTUWY'.split('')

const WORD_POOL: { objectId: IllustrationId; word: string }[] = [
  { objectId: 'ikan', word: 'IKAN' },
  { objectId: 'apel', word: 'APEL' },
  { objectId: 'sapi', word: 'SAPI' },
  { objectId: 'daun', word: 'DAUN' },
  { objectId: 'paus', word: 'PAUS' },
  { objectId: 'bunga', word: 'BUNGA' },
  { objectId: 'pohon', word: 'POHON' },
  { objectId: 'gajah', word: 'GAJAH' },
  { objectId: 'singa', word: 'SINGA' },
  { objectId: 'bebek', word: 'BEBEK' },
  { objectId: 'jamur', word: 'JAMUR' },
  { objectId: 'jeruk', word: 'JERUK' },
  { objectId: 'kucing', word: 'KUCING' },
  { objectId: 'pisang', word: 'PISANG' },
  { objectId: 'wortel', word: 'WORTEL' },
  { objectId: 'jagung', word: 'JAGUNG' },
  { objectId: 'gurita', word: 'GURITA' },
  { objectId: 'kaktus', word: 'KAKTUS' },
  { objectId: 'kelinci', word: 'KELINCI' },
  { objectId: 'jerapah', word: 'JERAPAH' },
  { objectId: 'brokoli', word: 'BROKOLI' },
  { objectId: 'semangka', word: 'SEMANGKA' },
  { objectId: 'stroberi', word: 'STROBERI' },
  { objectId: 'kurakura', word: 'KURAKURA' },
]

export function generateWordLevel(level: number): WordPuzzleItem[] {
  const difficulty = getDifficultyForLevel(level)
  const rand = seededRandom(level * 101 + 7)

  let eligible: typeof WORD_POOL
  let questionCount: number
  let distractorCount: number

  if (level <= 10) {
    eligible = WORD_POOL.filter((w) => w.word.length <= 5)
    questionCount = 3
    distractorCount = 0
  } else if (level <= 15) {
    eligible = WORD_POOL.filter((w) => w.word.length <= 6)
    questionCount = 3
    distractorCount = 1
  } else if (level <= 25) {
    eligible = WORD_POOL.filter((w) => w.word.length >= 5 && w.word.length <= 6)
    questionCount = 4
    distractorCount = 2
  } else if (level <= 35) {
    eligible = WORD_POOL.filter((w) => w.word.length >= 5 && w.word.length <= 7)
    questionCount = 4
    distractorCount = 2
  } else if (level <= 45) {
    eligible = WORD_POOL.filter((w) => w.word.length >= 6)
    questionCount = 5
    distractorCount = 3
  } else {
    eligible = WORD_POOL.filter((w) => w.word.length >= 6)
    questionCount = 5
    distractorCount = 4
  }

  const chosen = pickShuffled(eligible, questionCount, rand)

  return chosen.map((item) => {
    const wordChars = new Set(item.word.split(''))
    const candidateDistractors = ALPHABET.filter((ch) => !wordChars.has(ch))
    const distractors = pickShuffled(candidateDistractors, distractorCount, rand)

    return {
      objectId: item.objectId,
      word: item.word,
      difficulty,
      distractors,
      hint: EDU_OBJECTS[item.objectId].hint,
    }
  })
}

const COUNTABLE_OBJECTS: IllustrationId[] = [
  'apel',
  'pisang',
  'jeruk',
  'stroberi',
  'wortel',
  'jagung',
  'semangka',
  'brokoli',
]

export function generateCountingLevel(level: number): CountingLevel[] {
  const difficulty = getDifficultyForLevel(level)
  const rand = seededRandom(level * 211 + 19)
  const questionCount = level <= 15 ? 3 : level <= 35 ? 4 : 5
  const objects = pickShuffled(COUNTABLE_OBJECTS, questionCount, rand)

  return objects.map((objectId, idx) => {
    const obj = EDU_OBJECTS[objectId]
    const lowerName = obj.name.toLowerCase()

    if (level <= 10) {
      const minTarget = level <= 4 ? 1 : 2
      const maxTarget = Math.min(6, 3 + Math.floor(level / 2))
      const targetCount = minTarget + Math.floor(rand() * (maxTarget - minTarget + 1))
      const availableCount = Math.min(9, targetCount + 2 + Math.floor(rand() * 2))
      return {
        id: `c-${level}-${idx}`,
        difficulty,
        objectId,
        objectName: obj.name,
        prompt: `Masukkan ${targetCount} ${lowerName} ke dalam keranjang!`,
        targetCount,
        availableCount,
      }
    }

    if (level <= 20) {
      const a = 1 + Math.floor(rand() * 4)
      const b = 1 + Math.floor(rand() * (level <= 15 ? 3 : 4))
      const targetCount = a + b
      const availableCount = Math.min(11, targetCount + 2 + Math.floor(rand() * 2))
      return {
        id: `c-${level}-${idx}`,
        difficulty,
        objectId,
        objectName: obj.name,
        prompt: `Hitung penjumlahan lalu masukkan ${lowerName}!`,
        expression: `${a} + ${b} = ?`,
        targetCount,
        availableCount,
      }
    }

    if (level <= 35) {
      const useSub = idx % 2 === 1 && level >= 24
      if (useSub) {
        const b = 1 + Math.floor(rand() * 4)
        const targetCount = 2 + Math.floor(rand() * 6)
        const a = targetCount + b
        const availableCount = Math.min(12, targetCount + 3)
        return {
          id: `c-${level}-${idx}`,
          difficulty,
          objectId,
          objectName: obj.name,
          prompt: `Hitung pengurangan lalu masukkan ${lowerName}!`,
          expression: `${a} - ${b} = ?`,
          targetCount,
          availableCount,
        }
      }
      const a = 2 + Math.floor(rand() * 5)
      const b = 2 + Math.floor(rand() * 5)
      const targetCount = a + b
      const availableCount = Math.min(12, targetCount + 2)
      return {
        id: `c-${level}-${idx}`,
        difficulty,
        objectId,
        objectName: obj.name,
        prompt: `Hitung hasil penjumlahan lalu masukkan ${lowerName}!`,
        expression: `${a} + ${b} = ?`,
        targetCount,
        availableCount,
      }
    }

    // Level 36-50: harder addition and subtraction up to 12 items
    const useSub = (idx + level) % 2 === 0
    if (useSub) {
      const b = 2 + Math.floor(rand() * 6)
      const targetCount = 4 + Math.floor(rand() * 7)
      const a = targetCount + b
      const availableCount = Math.min(13, targetCount + 3)
      return {
        id: `c-${level}-${idx}`,
        difficulty,
        objectId,
        objectName: obj.name,
        prompt: `Pecahkan soal lalu isi keranjang dengan tepat!`,
        expression: `${a} - ${b} = ?`,
        targetCount,
        availableCount,
      }
    }

    const a = 4 + Math.floor(rand() * 5)
    const b = 3 + Math.floor(rand() * 5)
    const targetCount = Math.min(12, a + b)
    const finalB = targetCount - a
    const availableCount = Math.min(14, targetCount + 2)
    return {
      id: `c-${level}-${idx}`,
      difficulty,
      objectId,
      objectName: obj.name,
      prompt: `Pecahkan soal lalu isi keranjang dengan tepat!`,
      expression: `${a} + ${finalB} = ?`,
      targetCount,
      availableCount,
    }
  })
}

interface SortingThemeTemplate {
  title: string
  categories: SortingCategoryDef[]
  pool: { objectId: IllustrationId; targetCategoryId: string }[]
}

const EASY_SORT_TEMPLATES: SortingThemeTemplate[] = [
  {
    title: 'Hewan vs Tumbuhan',
    categories: [
      { id: 'hewan', label: 'Hewan', subtitle: 'Makhluk hidup bergerak', accent: 'amber' },
      { id: 'tumbuhan', label: 'Tumbuhan', subtitle: 'Daun, bunga & pohon', accent: 'emerald' },
    ],
    pool: [
      { objectId: 'kucing', targetCategoryId: 'hewan' },
      { objectId: 'ikan', targetCategoryId: 'hewan' },
      { objectId: 'sapi', targetCategoryId: 'hewan' },
      { objectId: 'gajah', targetCategoryId: 'hewan' },
      { objectId: 'bebek', targetCategoryId: 'hewan' },
      { objectId: 'bunga', targetCategoryId: 'tumbuhan' },
      { objectId: 'daun', targetCategoryId: 'tumbuhan' },
      { objectId: 'pohon', targetCategoryId: 'tumbuhan' },
      { objectId: 'jamur', targetCategoryId: 'tumbuhan' },
      { objectId: 'kaktus', targetCategoryId: 'tumbuhan' },
    ],
  },
  {
    title: 'Hewan vs Buah',
    categories: [
      { id: 'hewan', label: 'Hewan', subtitle: 'Sahabat satwa', accent: 'orange' },
      { id: 'buah', label: 'Buah', subtitle: 'Segar & manis', accent: 'emerald' },
    ],
    pool: [
      { objectId: 'kelinci', targetCategoryId: 'hewan' },
      { objectId: 'singa', targetCategoryId: 'hewan' },
      { objectId: 'jerapah', targetCategoryId: 'hewan' },
      { objectId: 'paus', targetCategoryId: 'hewan' },
      { objectId: 'kucing', targetCategoryId: 'hewan' },
      { objectId: 'apel', targetCategoryId: 'buah' },
      { objectId: 'pisang', targetCategoryId: 'buah' },
      { objectId: 'jeruk', targetCategoryId: 'buah' },
      { objectId: 'semangka', targetCategoryId: 'buah' },
      { objectId: 'stroberi', targetCategoryId: 'buah' },
    ],
  },
]

const MEDIUM_SORT_TEMPLATES: SortingThemeTemplate[] = [
  {
    title: 'Hewan Darat vs Hewan Air',
    categories: [
      { id: 'darat', label: 'Hewan Darat', subtitle: 'Hidup di daratan', accent: 'amber' },
      { id: 'air', label: 'Hewan Air', subtitle: 'Berenang di air', accent: 'sky' },
    ],
    pool: [
      { objectId: 'kucing', targetCategoryId: 'darat' },
      { objectId: 'sapi', targetCategoryId: 'darat' },
      { objectId: 'gajah', targetCategoryId: 'darat' },
      { objectId: 'singa', targetCategoryId: 'darat' },
      { objectId: 'jerapah', targetCategoryId: 'darat' },
      { objectId: 'ikan', targetCategoryId: 'air' },
      { objectId: 'paus', targetCategoryId: 'air' },
      { objectId: 'gurita', targetCategoryId: 'air' },
      { objectId: 'bebek', targetCategoryId: 'air' },
      { objectId: 'kurakura', targetCategoryId: 'air' },
    ],
  },
  {
    title: 'Buah vs Sayur',
    categories: [
      { id: 'buah', label: 'Buah-buahan', subtitle: 'Rasa manis & segar', accent: 'orange' },
      { id: 'sayur', label: 'Sayuran', subtitle: 'Bergizi untuk tubuh', accent: 'emerald' },
    ],
    pool: [
      { objectId: 'apel', targetCategoryId: 'buah' },
      { objectId: 'pisang', targetCategoryId: 'buah' },
      { objectId: 'jeruk', targetCategoryId: 'buah' },
      { objectId: 'semangka', targetCategoryId: 'buah' },
      { objectId: 'stroberi', targetCategoryId: 'buah' },
      { objectId: 'wortel', targetCategoryId: 'sayur' },
      { objectId: 'brokoli', targetCategoryId: 'sayur' },
      { objectId: 'jagung', targetCategoryId: 'sayur' },
    ],
  },
]

const HARD_SORT_TEMPLATES: SortingThemeTemplate[] = [
  {
    title: 'Hewan, Buah & Tumbuhan',
    categories: [
      { id: 'hewan', label: 'Hewan', subtitle: 'Satwa darat & air', accent: 'amber' },
      { id: 'buah', label: 'Buah', subtitle: 'Hasil panen manis', accent: 'orange' },
      { id: 'tumbuhan', label: 'Tumbuhan', subtitle: 'Flora & tanaman', accent: 'emerald' },
    ],
    pool: [
      { objectId: 'kurakura', targetCategoryId: 'hewan' },
      { objectId: 'jerapah', targetCategoryId: 'hewan' },
      { objectId: 'gurita', targetCategoryId: 'hewan' },
      { objectId: 'singa', targetCategoryId: 'hewan' },
      { objectId: 'semangka', targetCategoryId: 'buah' },
      { objectId: 'stroberi', targetCategoryId: 'buah' },
      { objectId: 'pisang', targetCategoryId: 'buah' },
      { objectId: 'jeruk', targetCategoryId: 'buah' },
      { objectId: 'kaktus', targetCategoryId: 'tumbuhan' },
      { objectId: 'jamur', targetCategoryId: 'tumbuhan' },
      { objectId: 'bunga', targetCategoryId: 'tumbuhan' },
      { objectId: 'pohon', targetCategoryId: 'tumbuhan' },
    ],
  },
  {
    title: 'Hewan Darat, Air & Sayur',
    categories: [
      { id: 'darat', label: 'Hewan Darat', subtitle: 'Hidup di darat', accent: 'amber' },
      { id: 'air', label: 'Hewan Air', subtitle: 'Hidup di air', accent: 'sky' },
      { id: 'sayur', label: 'Sayuran', subtitle: 'Sayur sehat', accent: 'emerald' },
    ],
    pool: [
      { objectId: 'kelinci', targetCategoryId: 'darat' },
      { objectId: 'gajah', targetCategoryId: 'darat' },
      { objectId: 'sapi', targetCategoryId: 'darat' },
      { objectId: 'kucing', targetCategoryId: 'darat' },
      { objectId: 'paus', targetCategoryId: 'air' },
      { objectId: 'ikan', targetCategoryId: 'air' },
      { objectId: 'gurita', targetCategoryId: 'air' },
      { objectId: 'bebek', targetCategoryId: 'air' },
      { objectId: 'wortel', targetCategoryId: 'sayur' },
      { objectId: 'brokoli', targetCategoryId: 'sayur' },
      { objectId: 'jagung', targetCategoryId: 'sayur' },
    ],
  },
]

export function generateSortingLevel(level: number): SortingRound {
  const difficulty = getDifficultyForLevel(level)
  const rand = seededRandom(level * 307 + 43)

  const templates =
    level <= 15
      ? EASY_SORT_TEMPLATES
      : level <= 35
        ? MEDIUM_SORT_TEMPLATES
        : HARD_SORT_TEMPLATES

  const template = templates[(level - 1) % templates.length]

  const itemCount =
    level <= 6
      ? 4
      : level <= 15
        ? 6
        : level <= 25
          ? 6
          : level <= 35
            ? 8
            : level <= 44
              ? 8
              : 10

  // Guarantee at least 1 item per category
  const picked: { objectId: IllustrationId; targetCategoryId: string }[] = []
  const used = new Set<string>()

  for (const cat of template.categories) {
    const catPool = template.pool.filter((p) => p.targetCategoryId === cat.id)
    const [first] = pickShuffled(catPool, 1, rand)
    if (first) {
      picked.push(first)
      used.add(first.objectId)
    }
  }

  const remainingPool = template.pool.filter((p) => !used.has(p.objectId))
  const extras = pickShuffled(remainingPool, Math.max(0, itemCount - picked.length), rand)
  const combined = pickShuffled([...picked, ...extras], itemCount, rand)

  return {
    id: `sort-lvl-${level}`,
    title: template.title,
    difficulty,
    categories: template.categories,
    items: combined.map((entry) => ({
      objectId: entry.objectId,
      name: EDU_OBJECTS[entry.objectId].name,
      targetCategoryId: entry.targetCategoryId,
    })),
  }
}

interface AnimalSoundEntry {
  objectId: IllustrationId
  soundText: string
  spokenPrompt: string
}

const ANIMAL_SOUND_BANK: AnimalSoundEntry[] = [
  { objectId: 'kucing', soundText: 'Suara mengeong lembut', spokenPrompt: 'Hewan berbulu lembut yang suka mengeong' },
  { objectId: 'sapi', soundText: 'Suara lenguhan panjang', spokenPrompt: 'Hewan ternak penghasil susu segar' },
  { objectId: 'bebek', soundText: 'Suara kwek-kwek di kolam', spokenPrompt: 'Unggas berparuh lebar yang suka berenang' },
  { objectId: 'singa', soundText: 'Suara auman menggelegar', spokenPrompt: 'Hewan yang dijuluki raja hutan dengan surai lebat' },
  { objectId: 'gajah', soundText: 'Suara trompet belalai', spokenPrompt: 'Hewan darat terbesar yang punya belalai panjang' },
  { objectId: 'ikan', soundText: 'Suara gelembung air', spokenPrompt: 'Hewan bersirip yang berenang di air' },
  { objectId: 'kelinci', soundText: 'Suara lompatan & cicit halus', spokenPrompt: 'Hewan bertelinga panjang yang suka melompat' },
  { objectId: 'jerapah', soundText: 'Suara dengungan & kunyahan daun', spokenPrompt: 'Hewan tertinggi dengan leher sangat panjang' },
  { objectId: 'paus', soundText: 'Suara nyanyian laut dalam', spokenPrompt: 'Mamalia raksasa yang hidup di lautan' },
  { objectId: 'kurakura', soundText: 'Suara ketukan tempurung', spokenPrompt: 'Hewan berjalan pelan yang memiliki tempurung keras' },
  { objectId: 'gurita', soundText: 'Suara cipratan air laut', spokenPrompt: 'Hewan laut yang punya delapan lengan' },
]

export function generateAnimalSoundLevel(level: number): AnimalSoundQuestion[] {
  const difficulty = getDifficultyForLevel(level)
  const rand = seededRandom(level * 409 + 29)
  const questionCount = level <= 15 ? 3 : level <= 35 ? 4 : 5
  const optionCount = level <= 8 ? 2 : level <= 15 ? 3 : level <= 35 ? 4 : 6
  const hideSoundText = level >= 36

  const targets = pickShuffled(ANIMAL_SOUND_BANK, questionCount, rand)

  return targets.map((entry, idx) => {
    const others = ANIMAL_SOUND_BANK.filter((a) => a.objectId !== entry.objectId).map(
      (a) => a.objectId,
    )
    const distractors = pickShuffled(others, optionCount - 1, rand)
    const options = pickShuffled([entry.objectId, ...distractors], optionCount, rand)
    const obj = EDU_OBJECTS[entry.objectId]

    return {
      id: `sound-${level}-${idx}`,
      difficulty,
      targetId: entry.objectId,
      targetName: obj.name,
      soundText: entry.soundText,
      spokenPrompt: entry.spokenPrompt,
      clue: obj.hint,
      hideSoundText,
      options,
    }
  })
}

const ALL_ILLUSTRATION_IDS = Object.keys(EDU_OBJECTS) as IllustrationId[]

export function generateMemoryMatchLevel(level: number): MemoryMatchLevel {
  const difficulty = getDifficultyForLevel(level)
  const rand = seededRandom(level * 503 + 61)

  let pairCount: number
  let mode: 'image-image' | 'image-word'

  if (level <= 8) {
    pairCount = 3
    mode = 'image-image'
  } else if (level <= 15) {
    pairCount = 4
    mode = 'image-image'
  } else if (level <= 25) {
    pairCount = 4
    mode = 'image-word'
  } else if (level <= 35) {
    pairCount = 6
    mode = 'image-word'
  } else if (level <= 42) {
    pairCount = 6
    mode = 'image-word'
  } else {
    pairCount = 8
    mode = 'image-word'
  }

  const chosen = pickShuffled(ALL_ILLUSTRATION_IDS, pairCount, rand)

  return {
    level,
    difficulty,
    mode,
    pairs: chosen.map((objectId) => ({
      objectId,
      name: EDU_OBJECTS[objectId].name,
    })),
  }
}

export function generatePatternLevel(level: number): PatternQuestion[] {
  const difficulty = getDifficultyForLevel(level)
  const rand = seededRandom(level * 613 + 73)
  const questionCount = level <= 15 ? 3 : level <= 35 ? 4 : 5

  return Array.from({ length: questionCount }, (_, idx) => {
    const picked = pickShuffled(ALL_ILLUSTRATION_IDS, 6, rand)
    const [A, B, C, D, E, F] = picked

    let fullSeq: IllustrationId[]
    let patternLabel: string
    let missingIndex: number
    let optionCount: number

    if (level <= 15) {
      // Easy: ABAB pattern, missing at end
      fullSeq = level <= 7 ? [A, B, A, B] : [A, B, A, B, A, B]
      patternLabel = 'Pola Selang-Seling (A-B)'
      missingIndex = fullSeq.length - 1
      optionCount = 3
    } else if (level <= 35) {
      // Medium: AAB, ABB, or ABC
      const variant = (level + idx) % 3
      if (variant === 0) {
        fullSeq = [A, A, B, A, A, B]
        patternLabel = 'Pola Ganda (A-A-B)'
      } else if (variant === 1) {
        fullSeq = [A, B, B, A, B, B]
        patternLabel = 'Pola Ganda (A-B-B)'
      } else {
        fullSeq = [A, B, C, A, B, C]
        patternLabel = 'Pola Tiga Objek (A-B-C)'
      }
      missingIndex = level >= 28 && idx % 2 === 1 ? fullSeq.length - 2 : fullSeq.length - 1
      optionCount = 4
    } else {
      // Hard: ABC / ABAC / ABCD with middle or end gap
      const variant = (level + idx) % 3
      if (variant === 0) {
        fullSeq = [A, B, C, A, B, C]
        patternLabel = 'Pola 3 Langkah (Tengah Kosong)'
        missingIndex = 3
      } else if (variant === 1) {
        fullSeq = [A, B, A, C, A, B, A, C]
        patternLabel = 'Pola Bergantian (A-B-A-C)'
        missingIndex = idx % 2 === 0 ? 5 : 7
      } else {
        fullSeq = [A, B, C, D, A, B, C, D]
        patternLabel = 'Pola 4 Objek (A-B-C-D)'
        missingIndex = idx % 2 === 0 ? 4 : 7
      }
      optionCount = 4
    }

    const answerId = fullSeq[missingIndex]
    const sequence: (IllustrationId | null)[] = fullSeq.map((item, i) =>
      i === missingIndex ? null : item,
    )

    const optionPool = Array.from(new Set([A, B, C, D, E, F])).filter((id) => id !== answerId)
    const distractors = pickShuffled(optionPool, optionCount - 1, rand)
    const options = pickShuffled([answerId, ...distractors], optionCount, rand)

    return {
      id: `pat-${level}-${idx}`,
      difficulty,
      patternLabel,
      sequence,
      missingIndex,
      answerId,
      options,
    }
  })
}

const COUNT_SHAPES: CountShapeId[] = [
  'star',
  'triangle',
  'moon',
  'square',
  'circle',
  'hexagon',
  'diamond',
  'heart',
]

const SHADOW_FRUIT_POOL: IllustrationId[] = [
  'mangga',
  'apel',
  'pisang',
  'semangka',
  'stroberi',
  'jeruk',
]

const SHADOW_ANIMAL_POOL: IllustrationId[] = [
  'kucing',
  'gajah',
  'ikan',
  'bebek',
  'kelinci',
  'singa',
  'paus',
  'kurakura',
]

const SHADOW_PLANT_POOL: IllustrationId[] = [
  'mangga',
  'bunga',
  'pohon',
  'jamur',
  'kaktus',
  'wortel',
  'daun',
  'jagung',
]

export function generateLineMatchLevel(level: number): LineMatchLevel {
  const clamped = Math.max(1, Math.min(10, level))
  const rand = seededRandom(clamped * 719 + 89)

  // Levels 1-3: Matching Count (number <-> count of shapes)
  if (clamped <= 3) {
    const countTotal = clamped === 1 ? 4 : clamped === 2 ? 5 : 6
    const numbers = Array.from({ length: countTotal }, (_, i) => i + 1)
    const shapes = pickShuffled(COUNT_SHAPES, countTotal, rand)

    const pairs: LineMatchPair[] = numbers.map((num, idx) => ({
      id: `cnt-${clamped}-${num}`,
      kind: 'count',
      count: num,
      shapeId: shapes[idx % shapes.length],
      label: `${num}`,
    }))

    return {
      level: clamped,
      mode: 'count',
      title: 'Cocokkan Angka & Jumlah',
      subtitle: 'Tarik garis dari angka di kiri ke kelompok gambar yang jumlahnya sama.',
      pairs,
    }
  }

  // Levels 4-6: Matching Shadow (colored object <-> full black silhouette)
  if (clamped <= 6) {
    const pool =
      clamped === 4
        ? SHADOW_FRUIT_POOL
        : clamped === 5
          ? SHADOW_ANIMAL_POOL
          : SHADOW_PLANT_POOL
    const pairCount = clamped === 4 ? 4 : clamped === 5 ? 5 : 6
    // Always include 'mangga' on Level 4 and Level 6 for variety & familiarity
    const mustInclude: IllustrationId[] = clamped === 4 || clamped === 6 ? ['mangga'] : []
    const restPool = pool.filter((id) => !mustInclude.includes(id))
    const chosen = [...mustInclude, ...pickShuffled(restPool, pairCount - mustInclude.length, rand)]

    const pairs: LineMatchPair[] = chosen.map((objectId) => ({
      id: `shd-${clamped}-${objectId}`,
      kind: 'shadow',
      objectId,
      label: EDU_OBJECTS[objectId].name,
    }))

    return {
      level: clamped,
      mode: 'shadow',
      title: 'Cocokkan Gambar & Bayangan',
      subtitle: 'Tarik garis dari gambar berwarna di kiri ke bayangan hitamnya di kanan.',
      pairs,
    }
  }

  // Levels 7-10: Mixed (Matching Count + Matching Shadow on the same board!)
  const countSpecs: Record<number, { counts: number[]; shadowCount: number }> = {
    7: { counts: [2, 4, 6], shadowCount: 2 },
    8: { counts: [3, 5, 7], shadowCount: 3 },
    9: { counts: [1, 4, 6, 8], shadowCount: 3 },
    10: { counts: [1, 3, 5, 7, 9], shadowCount: 3 },
  }

  const spec = countSpecs[clamped] ?? countSpecs[10]
  const shapes = pickShuffled(COUNT_SHAPES, spec.counts.length, rand)
  const countPairs: LineMatchPair[] = spec.counts.map((num, idx) => ({
    id: `mix-cnt-${clamped}-${num}`,
    kind: 'count',
    count: num,
    shapeId: shapes[idx % shapes.length],
    label: `${num}`,
  }))

  const mixedShadowPool: IllustrationId[] = [
    'mangga',
    'apel',
    'kucing',
    'gajah',
    'bunga',
    'ikan',
    'pisang',
    'pohon',
    'kelinci',
    'semangka',
  ]
  const restShadow = mixedShadowPool.filter((id) => id !== 'mangga')
  const shadowIds: IllustrationId[] = [
    'mangga',
    ...pickShuffled(restShadow, Math.max(0, spec.shadowCount - 1), rand),
  ]

  const shadowPairs: LineMatchPair[] = shadowIds.map((objectId) => ({
    id: `mix-shd-${clamped}-${objectId}`,
    kind: 'shadow',
    objectId,
    label: EDU_OBJECTS[objectId].name,
  }))

  return {
    level: clamped,
    mode: 'mixed',
    title: 'Campuran: Hitung & Bayangan',
    subtitle: 'Tarik garis untuk mencocokkan angka dengan jumlah bentuk, serta gambar dengan bayangannya!',
    pairs: [...countPairs, ...shadowPairs],
  }
}

