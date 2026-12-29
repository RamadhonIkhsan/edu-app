import {
  getMaxLevel,
  type GameId,
  type GameLevelProgress,
  type UserProgress,
} from '../types/game'

const STORAGE_KEY = 'ceriaedu_progress_v2'

function createEmptyGameProgress(): GameLevelProgress {
  return {
    highestUnlocked: 1,
    levelStars: {},
  }
}

export function createDefaultProgress(): UserProgress {
  return {
    totalStars: 0,
    soundEnabled: true,
    games: {
      'susun-huruf': createEmptyGameProgress(),
      'hitung-buah': createEmptyGameProgress(),
      kelompokkan: createEmptyGameProgress(),
      'cocokkan-kartu': createEmptyGameProgress(),
      'lengkapi-pola': createEmptyGameProgress(),
      'tarik-garis': createEmptyGameProgress(),
      'puzzle-bentuk': createEmptyGameProgress(),
      'mewarnai-angka': createEmptyGameProgress(),
    },
  }
}

function sanitizeGameProgress(
  gameId: GameId,
  raw?: Partial<GameLevelProgress>,
): GameLevelProgress {
  const maxLevel = getMaxLevel(gameId)
  const highestUnlocked =
    typeof raw?.highestUnlocked === 'number'
      ? Math.max(1, Math.min(maxLevel, Math.floor(raw.highestUnlocked)))
      : 1

  const levelStars: Record<number, number> = {}
  if (raw?.levelStars && typeof raw.levelStars === 'object') {
    for (const [k, v] of Object.entries(raw.levelStars)) {
      const lvl = Number(k)
      const stars = Number(v)
      if (Number.isInteger(lvl) && lvl >= 1 && lvl <= maxLevel && stars >= 1 && stars <= 3) {
        levelStars[lvl] = Math.floor(stars)
      }
    }
  }

  return { highestUnlocked, levelStars }
}

export function computeGameStars(gameProgress: GameLevelProgress): number {
  return Object.values(gameProgress.levelStars).reduce((sum, s) => sum + s, 0)
}

export function computeTotalStars(games: UserProgress['games']): number {
  return Object.values(games).reduce((sum, g) => sum + computeGameStars(g), 0)
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDefaultProgress()
    const parsed = JSON.parse(raw) as Partial<UserProgress>
    const games: UserProgress['games'] = {
      'susun-huruf': sanitizeGameProgress('susun-huruf', parsed.games?.['susun-huruf']),
      'hitung-buah': sanitizeGameProgress('hitung-buah', parsed.games?.['hitung-buah']),
      kelompokkan: sanitizeGameProgress('kelompokkan', parsed.games?.kelompokkan),
      'cocokkan-kartu': sanitizeGameProgress('cocokkan-kartu', parsed.games?.['cocokkan-kartu']),
      'lengkapi-pola': sanitizeGameProgress('lengkapi-pola', parsed.games?.['lengkapi-pola']),
      'tarik-garis': sanitizeGameProgress('tarik-garis', parsed.games?.['tarik-garis']),
      'puzzle-bentuk': sanitizeGameProgress('puzzle-bentuk', parsed.games?.['puzzle-bentuk']),
      'mewarnai-angka': sanitizeGameProgress('mewarnai-angka', parsed.games?.['mewarnai-angka']),
    }

    return {
      totalStars: computeTotalStars(games),
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      games,
    }
  } catch {
    return createDefaultProgress()
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // Ignore storage quota errors
  }
}

export function recordLevelCompletion(
  current: UserProgress,
  gameId: GameId,
  level: number,
  earnedStars: number,
): UserProgress {
  const maxLevel = getMaxLevel(gameId)
  const clampedStars = Math.max(1, Math.min(3, Math.round(earnedStars)))
  const prevGame = current.games[gameId]
  const prevBest = prevGame.levelStars[level] ?? 0
  const nextBest = Math.max(prevBest, clampedStars)
  const nextUnlocked = Math.min(maxLevel, Math.max(prevGame.highestUnlocked, level + 1))

  const nextGames: UserProgress['games'] = {
    ...current.games,
    [gameId]: {
      highestUnlocked: nextUnlocked,
      levelStars: {
        ...prevGame.levelStars,
        [level]: nextBest,
      },
    },
  }

  const next: UserProgress = {
    ...current,
    games: nextGames,
    totalStars: computeTotalStars(nextGames),
  }
  saveProgress(next)
  return next
}
