export type Difficulty = 'mudah' | 'sedang' | 'sulit'

export type GameId =
  | 'susun-huruf'
  | 'hitung-buah'
  | 'kelompokkan'
  | 'cocokkan-kartu'
  | 'lengkapi-pola'
  | 'tarik-garis'
  | 'puzzle-bentuk'
  | 'mewarnai-angka'

export type ObjectCategory = 'hewan' | 'tumbuhan' | 'buah' | 'sayur'
export type HabitatType = 'darat' | 'air'

export type IllustrationId =
  | 'kucing'
  | 'ikan'
  | 'sapi'
  | 'bebek'
  | 'gajah'
  | 'singa'
  | 'kelinci'
  | 'jerapah'
  | 'kurakura'
  | 'paus'
  | 'gurita'
  | 'daun'
  | 'bunga'
  | 'pohon'
  | 'jamur'
  | 'kaktus'
  | 'apel'
  | 'mangga'
  | 'pisang'
  | 'jeruk'
  | 'semangka'
  | 'stroberi'
  | 'wortel'
  | 'brokoli'
  | 'jagung'

export interface EduObject {
  id: IllustrationId
  name: string
  category: ObjectCategory
  habitat?: HabitatType
  hint: string
  accentBg: string
}

export interface WordPuzzleItem {
  objectId: IllustrationId
  word: string
  difficulty: Difficulty
  distractors: string[]
  hint: string
}

export interface CountingLevel {
  id: string
  difficulty: Difficulty
  objectId: IllustrationId
  objectName: string
  prompt: string
  expression?: string
  targetCount: number
  availableCount: number
}

export interface SortingCategoryDef {
  id: string
  label: string
  subtitle: string
  accent: 'amber' | 'emerald' | 'sky' | 'orange'
}

export interface SortingRound {
  id: string
  title: string
  difficulty: Difficulty
  categories: SortingCategoryDef[]
  items: {
    objectId: IllustrationId
    name: string
    targetCategoryId: string
  }[]
}

export interface MemoryMatchLevel {
  level: number
  difficulty: Difficulty
  mode: 'image-image' | 'image-word'
  pairs: {
    objectId: IllustrationId
    name: string
  }[]
}

export interface PatternQuestion {
  id: string
  difficulty: Difficulty
  patternLabel: string
  sequence: (IllustrationId | null)[]
  missingIndex: number
  answerId: IllustrationId
  options: IllustrationId[]
}

export type CountShapeId =
  | 'star'
  | 'triangle'
  | 'moon'
  | 'square'
  | 'circle'
  | 'hexagon'
  | 'diamond'
  | 'heart'

export interface LineMatchPair {
  id: string
  kind: 'count' | 'shadow'
  /** For 'count': number 1-9 */
  count?: number
  shapeId?: CountShapeId
  /** For 'shadow' (or optional count object): illustration id */
  objectId?: IllustrationId
  label: string
}

export interface LineMatchLevel {
  level: number
  mode: 'count' | 'shadow' | 'mixed'
  title: string
  subtitle: string
  pairs: LineMatchPair[]
}

export type PuzzleShapeKind =
  | 'rect'
  | 'triangle'
  | 'circle'
  | 'semicircle'
  | 'diamond'
  | 'trapezoid'

export interface ShapePuzzlePiece {
  id: string
  kind: PuzzleShapeKind
  x: number
  y: number
  w: number
  h: number
  color: string
  stroke: string
  label: string
}

export interface ShapePuzzleLevel {
  level: number
  title: string
  hintColor: boolean
  pieces: ShapePuzzlePiece[]
  distractors: ShapePuzzlePiece[]
}

export interface ColoringPaletteEntry {
  num: number
  name: string
  hex: string
  stroke: string
}

export interface ColoringRegion {
  id: string
  path: string
  labelX: number
  labelY: number
  colorNum: number
  displayLabel: string
}

export interface ColorByNumberLevel {
  level: number
  title: string
  mathMode: boolean
  palette: ColoringPaletteEntry[]
  regions: ColoringRegion[]
}

export interface GameLevelProgress {
  highestUnlocked: number
  /** Best star count (1-3) recorded for each completed level number (1-50) */
  levelStars: Record<number, number>
}

export interface UserProgress {
  totalStars: number
  soundEnabled: boolean
  games: Record<GameId, GameLevelProgress>
}

export const MAX_LEVEL = 50

export const GAME_MAX_LEVELS: Record<GameId, number> = {
  'susun-huruf': 50,
  'hitung-buah': 50,
  kelompokkan: 50,
  'cocokkan-kartu': 50,
  'lengkapi-pola': 50,
  'tarik-garis': 50,
  'puzzle-bentuk': 50,
  'mewarnai-angka': 50,
}

export function getMaxLevel(gameId: GameId): number {
  return GAME_MAX_LEVELS[gameId]
}
