import { Check, HelpCircle } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { ConfettiBurst } from '../components/ConfettiBurst'
import { GameHeader } from '../components/GameHeader'
import { ObjectIllustration } from '../components/ObjectIllustration'
import { RoundCompleteModal } from '../components/RoundCompleteModal'
import { generateMemoryMatchLevel } from '../data/levelGenerator'
import type { IllustrationId } from '../types/game'
import {
  playCorrect,
  playPop,
  playVictory,
  playWrong,
  speakIndonesian,
} from '../utils/sound'

interface MemoryMatchGameProps {
  level: number
  soundEnabled: boolean
  onBack: () => void
  onNextLevel: () => void
  onToggleSound: () => void
  onComplete: (starsEarned: number) => void
}

interface MemoryCard {
  uid: string
  pairId: IllustrationId
  kind: 'image' | 'word'
  label: string
}

function shuffleWithSeed<T>(items: T[], seed: number): T[] {
  const arr = [...items]
  let s = (seed * 9301 + 49297) % 233280
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280
    const j = s % (i + 1)
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function calculateStars(mistakes: number, pairCount: number): number {
  if (mistakes <= Math.max(1, Math.floor(pairCount * 0.5))) return 3
  if (mistakes <= Math.max(3, Math.ceil(pairCount * 1.25))) return 2
  return 1
}

export function MemoryMatchGame({
  level,
  soundEnabled,
  onBack,
  onNextLevel,
  onToggleSound,
  onComplete,
}: MemoryMatchGameProps) {
  const config = useMemo(() => generateMemoryMatchLevel(level), [level])
  const [replaySeed, setReplaySeed] = useState(0)
  const [flippedUids, setFlippedUids] = useState<string[]>([])
  const [matchedPairIds, setMatchedPairIds] = useState<IllustrationId[]>([])
  const [mismatchUids, setMismatchUids] = useState<string[]>([])
  const [locked, setLocked] = useState(false)
  const [mistakes, setMistakes] = useState(0)
  const [finished, setFinished] = useState(false)

  const cards = useMemo<MemoryCard[]>(() => {
    const raw: MemoryCard[] = []
    config.pairs.forEach((pair) => {
      raw.push({
        uid: `${pair.objectId}-a`,
        pairId: pair.objectId,
        kind: 'image',
        label: pair.name,
      })
      raw.push({
        uid: `${pair.objectId}-b`,
        pairId: pair.objectId,
        kind: config.mode === 'image-word' ? 'word' : 'image',
        label: pair.name,
      })
    })
    return shuffleWithSeed(raw, level * 71 + replaySeed * 23 + raw.length)
  }, [config, level, replaySeed])

  useEffect(() => {
    setFlippedUids([])
    setMatchedPairIds([])
    setMismatchUids([])
    setLocked(false)
    setMistakes(0)
    setFinished(false)
  }, [level, replaySeed])

  const currentStars = calculateStars(mistakes, config.pairs.length)

  const handleCardClick = (card: MemoryCard) => {
    if (locked || finished) return
    if (matchedPairIds.includes(card.pairId)) return
    if (flippedUids.includes(card.uid)) return

    playPop()
    const nextFlipped = [...flippedUids, card.uid]
    setFlippedUids(nextFlipped)

    if (nextFlipped.length < 2) return

    const firstCard = cards.find((c) => c.uid === nextFlipped[0])
    const secondCard = cards.find((c) => c.uid === nextFlipped[1])
    if (!firstCard || !secondCard) return

    if (firstCard.pairId === secondCard.pairId) {
      playCorrect()
      speakIndonesian(firstCard.label)
      const nextMatched = [...matchedPairIds, firstCard.pairId]
      setMatchedPairIds(nextMatched)
      setFlippedUids([])

      if (nextMatched.length === config.pairs.length) {
        const earned = calculateStars(mistakes, config.pairs.length)
        window.setTimeout(() => {
          playVictory()
          setFinished(true)
          onComplete(earned)
        }, 420)
      }
    } else {
      setLocked(true)
      setMistakes((prev) => prev + 1)
      setMismatchUids(nextFlipped)
      playWrong()
      window.setTimeout(() => {
        setFlippedUids([])
        setMismatchUids([])
        setLocked(false)
      }, 720)
    }
  }

  const handleReplay = () => {
    setReplaySeed((prev) => prev + 1)
  }

  const gridColsClass =
    cards.length <= 6
      ? 'grid-cols-3'
      : cards.length === 8
        ? 'grid-cols-2 sm:grid-cols-4'
        : cards.length === 12
          ? 'grid-cols-3 sm:grid-cols-4'
          : 'grid-cols-4'

  return (
    <div className="min-h-dvh bg-[#FFF9F0] safe-bottom flex flex-col">
      <ConfettiBurst active={finished} />

      <GameHeader
        title="Cocokkan Pasangan"
        level={level}
        currentStep={matchedPairIds.length}
        totalSteps={config.pairs.length}
        currentStars={currentStars}
        soundEnabled={soundEnabled}
        onBack={onBack}
        onToggleSound={onToggleSound}
      />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 px-4 py-5">
        <section className="rounded-3xl bg-white border-2 border-[#E7DEC8] p-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-800">
              {config.mode === 'image-image'
                ? 'Cocokkan 2 Gambar yang Sama!'
                : 'Cocokkan Gambar dengan Namanya!'}
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-stone-500">
              Ketuk dua kartu untuk membuka dan temukan semua pasangannya.
            </p>
          </div>
          <span className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-extrabold text-emerald-800">
            Cocok: {matchedPairIds.length} / {config.pairs.length}
          </span>
        </section>

        <section
          aria-label="Papan kartu memori"
          className={`grid gap-3 flex-1 content-start ${gridColsClass}`}
        >
          {cards.map((card) => {
            const isMatched = matchedPairIds.includes(card.pairId)
            const isFlipped = flippedUids.includes(card.uid) || isMatched
            const isMismatch = mismatchUids.includes(card.uid)

            return (
              <button
                key={card.uid}
                type="button"
                disabled={isMatched || locked}
                onClick={() => handleCardClick(card)}
                aria-label={
                  isFlipped
                    ? card.kind === 'image'
                      ? `Gambar ${card.label}`
                      : `Kata ${card.label}`
                    : 'Kartu tertutup'
                }
                className={`tactile-btn relative flex aspect-square flex-col items-center justify-center rounded-2xl sm:rounded-3xl border-2 border-b-6 p-2 transition-all cursor-pointer ${
                  isMatched
                    ? 'bg-emerald-50 border-emerald-400 cursor-default'
                    : isMismatch
                      ? 'bg-rose-50 border-rose-400 animate-shake'
                      : isFlipped
                        ? 'bg-white border-amber-400 animate-pop'
                        : 'bg-amber-400 border-amber-600 hover:bg-amber-300'
                }`}
              >
                {!isFlipped ? (
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-300/70 text-amber-900">
                    <HelpCircle className="h-7 w-7" strokeWidth={2.5} />
                  </div>
                ) : card.kind === 'image' ? (
                  <ObjectIllustration
                    id={card.pairId}
                    className="w-16 h-16 sm:w-20 sm:h-20"
                  />
                ) : (
                  <span className="font-display text-base sm:text-xl font-bold uppercase tracking-wide text-slate-800 text-center leading-tight px-1">
                    {card.label}
                  </span>
                )}

                {isMatched && (
                  <span
                    className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white"
                    aria-hidden="true"
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                )}
              </button>
            )
          })}
        </section>
      </main>

      {finished && (
        <RoundCompleteModal
          gameTitle="Cocokkan Pasangan"
          level={level}
          starsEarned={currentStars}
          onNextLevel={onNextLevel}
          onReplay={handleReplay}
          onRoadmap={onBack}
        />
      )}
    </div>
  )
}
