import { useEffect, useState } from 'react'
import { HomeScreen } from './components/HomeScreen'
import { LevelRoadmapScreen } from './components/LevelRoadmapScreen'
import { AnimalSoundGame } from './games/AnimalSoundGame'
import { CategorySortingGame } from './games/CategorySortingGame'
import { CountingBasketGame } from './games/CountingBasketGame'
import { LineMatchGame } from './games/LineMatchGame'
import { MemoryMatchGame } from './games/MemoryMatchGame'
import { PatternSequenceGame } from './games/PatternSequenceGame'
import { WordBuilderGame } from './games/WordBuilderGame'
import { getMaxLevel, type GameId, type UserProgress } from './types/game'
import { playPop, setSoundEnabled } from './utils/sound'
import { loadProgress, recordLevelCompletion, saveProgress } from './utils/storage'

type ScreenState =
  | { view: 'home' }
  | { view: 'roadmap'; gameId: GameId }
  | { view: 'play'; gameId: GameId; level: number }

export function App() {
  const [screen, setScreen] = useState<ScreenState>({ view: 'home' })
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress())

  useEffect(() => {
    setSoundEnabled(progress.soundEnabled)
  }, [progress.soundEnabled])

  const handleToggleSound = () => {
    setProgress((prev) => {
      const next = { ...prev, soundEnabled: !prev.soundEnabled }
      setSoundEnabled(next.soundEnabled)
      saveProgress(next)
      if (next.soundEnabled) playPop()
      return next
    })
  }

  const handleLevelComplete = (gameId: GameId, level: number, starsEarned: number) => {
    setProgress((prev) => recordLevelCompletion(prev, gameId, level, starsEarned))
  }

  const handleNextLevel = (gameId: GameId, currentLevel: number) => {
    if (currentLevel >= getMaxLevel(gameId)) {
      setScreen({ view: 'roadmap', gameId })
      return
    }
    setScreen({ view: 'play', gameId, level: currentLevel + 1 })
  }

  if (screen.view === 'roadmap') {
    return (
      <LevelRoadmapScreen
        gameId={screen.gameId}
        gameProgress={progress.games[screen.gameId]}
        soundEnabled={progress.soundEnabled}
        onBack={() => setScreen({ view: 'home' })}
        onSelectLevel={(level) => setScreen({ view: 'play', gameId: screen.gameId, level })}
        onToggleSound={handleToggleSound}
      />
    )
  }

  if (screen.view === 'play') {
    const { gameId, level } = screen
    const sharedProps = {
      level,
      soundEnabled: progress.soundEnabled,
      onBack: () => setScreen({ view: 'roadmap', gameId }),
      onNextLevel: () => handleNextLevel(gameId, level),
      onToggleSound: handleToggleSound,
      onComplete: (stars: number) => handleLevelComplete(gameId, level, stars),
    }

    switch (gameId) {
      case 'susun-huruf':
        return <WordBuilderGame {...sharedProps} />
      case 'hitung-buah':
        return <CountingBasketGame {...sharedProps} />
      case 'kelompokkan':
        return <CategorySortingGame {...sharedProps} />
      case 'tebak-suara':
        return <AnimalSoundGame {...sharedProps} />
      case 'cocokkan-kartu':
        return <MemoryMatchGame {...sharedProps} />
      case 'lengkapi-pola':
        return <PatternSequenceGame {...sharedProps} />
      case 'tarik-garis':
        return <LineMatchGame {...sharedProps} />
    }
  }

  return (
    <HomeScreen
      progress={progress}
      onOpenRoadmap={(gameId) => setScreen({ view: 'roadmap', gameId })}
      onToggleSound={handleToggleSound}
    />
  )
}

export default App
