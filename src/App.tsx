import { useCallback, useEffect, useRef, useState } from 'react'
import { HomeScreen } from './components/HomeScreen'
import { LevelRoadmapScreen } from './components/LevelRoadmapScreen'
import { CategorySortingGame } from './games/CategorySortingGame'
import { ColorByNumberGame } from './games/ColorByNumberGame'
import { CountingBasketGame } from './games/CountingBasketGame'
import { LineMatchGame } from './games/LineMatchGame'
import { MemoryMatchGame } from './games/MemoryMatchGame'
import { PatternSequenceGame } from './games/PatternSequenceGame'
import { ShapePuzzleGame } from './games/ShapePuzzleGame'
import { WordBuilderGame } from './games/WordBuilderGame'
import { getMaxLevel, type GameId, type UserProgress } from './types/game'
import { trackGameStarted, trackLevelCompleted } from './utils/analytics'
import { loadProgress, recordLevelCompletion } from './utils/storage'

type ScreenState =
  | { view: 'home' }
  | { view: 'roadmap'; gameId: GameId }
  | { view: 'play'; gameId: GameId; level: number }

interface HistoryPayload {
  ceriaEduScreen?: ScreenState
}

export function App() {
  const [screen, setScreen] = useState<ScreenState>({ view: 'home' })
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress())
  const historyDepthRef = useRef(0)

  useEffect(() => {
    // Seed initial history entry so hardware/gesture Back returns to previous screen instead of exiting immediately
    const initial: ScreenState = { view: 'home' }
    window.history.replaceState({ ceriaEduScreen: initial } satisfies HistoryPayload, '')

    const handlePopState = (event: PopStateEvent) => {
      const payload = event.state as HistoryPayload | null
      historyDepthRef.current = Math.max(0, historyDepthRef.current - 1)
      if (payload?.ceriaEduScreen) {
        setScreen(payload.ceriaEduScreen)
      } else {
        setScreen({ view: 'home' })
      }
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigatePush = useCallback((next: ScreenState) => {
    window.history.pushState({ ceriaEduScreen: next } satisfies HistoryPayload, '')
    historyDepthRef.current += 1
    setScreen(next)
  }, [])

  const navigateReplace = useCallback((next: ScreenState) => {
    window.history.replaceState({ ceriaEduScreen: next } satisfies HistoryPayload, '')
    setScreen(next)
  }, [])

  const navigateBack = useCallback((fallback: ScreenState) => {
    if (historyDepthRef.current > 0) {
      window.history.back()
    } else {
      window.history.replaceState({ ceriaEduScreen: fallback } satisfies HistoryPayload, '')
      setScreen(fallback)
    }
  }, [])

  const handleLevelComplete = (gameId: GameId, level: number, starsEarned: number) => {
    trackLevelCompleted(gameId, level, starsEarned)
    setProgress((prev) => recordLevelCompletion(prev, gameId, level, starsEarned))
  }

  const handleNextLevel = (gameId: GameId, currentLevel: number) => {
    if (currentLevel >= getMaxLevel(gameId)) {
      navigateBack({ view: 'roadmap', gameId })
      return
    }
    trackGameStarted(gameId, currentLevel + 1)
    // Replace current play entry so pressing Back from any level returns straight to the Roadmap
    navigateReplace({ view: 'play', gameId, level: currentLevel + 1 })
  }

  if (screen.view === 'roadmap') {
    return (
      <LevelRoadmapScreen
        gameId={screen.gameId}
        gameProgress={progress.games[screen.gameId]}
        onBack={() => navigateBack({ view: 'home' })}
        onSelectLevel={(level) => {
          trackGameStarted(screen.gameId, level)
          navigatePush({ view: 'play', gameId: screen.gameId, level })
        }}
      />
    )
  }

  if (screen.view === 'play') {
    const { gameId, level } = screen
    const sharedProps = {
      level,
      onBack: () => navigateBack({ view: 'roadmap', gameId }),
      onNextLevel: () => handleNextLevel(gameId, level),
      onComplete: (stars: number) => handleLevelComplete(gameId, level, stars),
    }

    switch (gameId) {
      case 'susun-huruf':
        return <WordBuilderGame {...sharedProps} />
      case 'hitung-buah':
        return <CountingBasketGame {...sharedProps} />
      case 'kelompokkan':
        return <CategorySortingGame {...sharedProps} />
      case 'cocokkan-kartu':
        return <MemoryMatchGame {...sharedProps} />
      case 'lengkapi-pola':
        return <PatternSequenceGame {...sharedProps} />
      case 'tarik-garis':
        return <LineMatchGame {...sharedProps} />
      case 'puzzle-bentuk':
        return <ShapePuzzleGame {...sharedProps} />
      case 'mewarnai-angka':
        return <ColorByNumberGame {...sharedProps} />
    }
  }

  return (
    <HomeScreen
      progress={progress}
      onOpenRoadmap={(gameId) => navigatePush({ view: 'roadmap', gameId })}
    />
  )
}

export default App
