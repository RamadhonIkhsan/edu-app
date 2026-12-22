import { useEffect, useMemo, useRef, useState } from 'react'
import { ConfettiBurst } from '../components/ConfettiBurst'
import { GameHeader } from '../components/GameHeader'
import { ObjectIllustration } from '../components/ObjectIllustration'
import { RoundCompleteModal } from '../components/RoundCompleteModal'
import { generateSortingLevel } from '../data/levelGenerator'
import type { IllustrationId } from '../types/game'
import {
  playCorrect,
  playPop,
  playVictory,
  playWrong,
  speakIndonesian,
} from '../utils/sound'

interface CategorySortingGameProps {
  level: number
  soundEnabled: boolean
  onBack: () => void
  onNextLevel: () => void
  onToggleSound: () => void
  onComplete: (starsEarned: number) => void
}

interface SortCard {
  id: string
  objectId: IllustrationId
  name: string
  targetCategoryId: string
}

interface DragCardState {
  card: SortCard
  startX: number
  startY: number
  x: number
  y: number
  moved: boolean
  hoverCategoryId: string | null
}

const ACCENT_STYLES = {
  amber: {
    box: 'bg-amber-50 border-amber-300',
    active: 'bg-amber-100 border-amber-500 scale-[1.02]',
    title: 'text-amber-900',
  },
  emerald: {
    box: 'bg-emerald-50 border-emerald-300',
    active: 'bg-emerald-100 border-emerald-500 scale-[1.02]',
    title: 'text-emerald-900',
  },
  sky: {
    box: 'bg-sky-50 border-sky-300',
    active: 'bg-sky-100 border-sky-500 scale-[1.02]',
    title: 'text-sky-900',
  },
  orange: {
    box: 'bg-orange-50 border-orange-300',
    active: 'bg-orange-100 border-orange-500 scale-[1.02]',
    title: 'text-orange-900',
  },
} as const

function calculateStars(mistakes: number): number {
  if (mistakes <= 1) return 3
  if (mistakes <= 3) return 2
  return 1
}

export function CategorySortingGame({
  level,
  soundEnabled,
  onBack,
  onNextLevel,
  onToggleSound,
  onComplete,
}: CategorySortingGameProps) {
  const currentRound = useMemo(() => generateSortingLevel(level), [level])
  const [placedMap, setPlacedMap] = useState<Record<string, SortCard[]>>({})
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null)
  const [wrongCategoryId, setWrongCategoryId] = useState<string | null>(null)
  const [mistakes, setMistakes] = useState(0)
  const [finished, setFinished] = useState(false)
  const [drag, setDrag] = useState<DragCardState | null>(null)
  const dragRef = useRef<DragCardState | null>(null)

  const cards: SortCard[] = useMemo(
    () =>
      currentRound.items.map((item, idx) => ({
        id: `${currentRound.id}-${idx}-${item.objectId}`,
        ...item,
      })),
    [currentRound],
  )

  const currentStars = calculateStars(mistakes)

  const resetRound = () => {
    const init: Record<string, SortCard[]> = {}
    currentRound.categories.forEach((cat) => {
      init[cat.id] = []
    })
    setPlacedMap(init)
    setSelectedCardId(null)
    setWrongCategoryId(null)
    setMistakes(0)
    setFinished(false)
  }

  useEffect(() => {
    resetRound()
  }, [currentRound])

  const placedIds = new Set(
    Object.values(placedMap)
      .flat()
      .map((c) => c.id),
  )
  const remainingCards = cards.filter((c) => !placedIds.has(c.id))

  const attemptDrop = (card: SortCard, categoryId: string) => {
    if (finished) return
    if (card.targetCategoryId === categoryId) {
      playCorrect()
      speakIndonesian(card.name)
      setSelectedCardId(null)
      setWrongCategoryId(null)
      setPlacedMap((prev) => {
        const next = {
          ...prev,
          [categoryId]: [...(prev[categoryId] ?? []), card],
        }
        const totalPlaced = Object.values(next).reduce((acc, list) => acc + list.length, 0)
        if (totalPlaced === cards.length) {
          const earned = calculateStars(mistakes)
          playVictory()
          setFinished(true)
          onComplete(earned)
        }
        return next
      })
    } else {
      playWrong()
      setMistakes((prev) => prev + 1)
      setWrongCategoryId(categoryId)
      window.setTimeout(() => setWrongCategoryId(null), 450)
    }
  }

  useEffect(() => {
    if (!drag) return

    const handleMove = (e: PointerEvent) => {
      const curr = dragRef.current
      if (!curr) return
      const moved = curr.moved || Math.hypot(e.clientX - curr.startX, e.clientY - curr.startY) > 8
      const els = document.elementsFromPoint(e.clientX, e.clientY)
      let hoverCategoryId: string | null = null
      for (const el of els) {
        const zone = el.getAttribute('data-sort-zone')
        if (zone) {
          hoverCategoryId = zone
          break
        }
      }
      const next: DragCardState = { ...curr, x: e.clientX, y: e.clientY, moved, hoverCategoryId }
      dragRef.current = next
      setDrag(next)
    }

    const handleUp = () => {
      const curr = dragRef.current
      dragRef.current = null
      setDrag(null)
      if (!curr) return
      if (!curr.moved) {
        setSelectedCardId((prev) => (prev === curr.card.id ? null : curr.card.id))
        return
      }
      if (curr.hoverCategoryId) {
        attemptDrop(curr.card, curr.hoverCategoryId)
      }
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    window.addEventListener('pointercancel', handleUp)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      window.removeEventListener('pointercancel', handleUp)
    }
  }, [drag !== null, finished, placedMap, mistakes])

  return (
    <div className="min-h-dvh bg-[#FFF9F0] safe-bottom flex flex-col">
      <ConfettiBurst active={finished} />

      <GameHeader
        title="Kelompokkan!"
        level={level}
        currentStep={cards.length - remainingCards.length}
        totalSteps={cards.length}
        currentStars={currentStars}
        soundEnabled={soundEnabled}
        onBack={onBack}
        onToggleSound={onToggleSound}
      />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-between gap-5 px-4 py-5">
        <section className="rounded-3xl bg-white border-2 border-[#E7DEC8] p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-800">
                {currentRound.title}
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-stone-500">
                Seret kartu ke kotak kategori di bawah, atau ketuk kartu lalu ketuk kotaknya.
              </p>
            </div>
            <span className="rounded-xl bg-[#F6EFE2] px-3 py-1 text-xs font-extrabold text-stone-600">
              Tersisa: {remainingCards.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 py-2 min-h-[112px]">
            {remainingCards.map((card) => {
              const isSelected = selectedCardId === card.id
              const isDragging = drag?.card.id === card.id && drag.moved

              return (
                <button
                  key={card.id}
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault()
                    playPop()
                    const initial: DragCardState = {
                      card,
                      startX: e.clientX,
                      startY: e.clientY,
                      x: e.clientX,
                      y: e.clientY,
                      moved: false,
                      hoverCategoryId: null,
                    }
                    dragRef.current = initial
                    setDrag(initial)
                  }}
                  style={{ touchAction: 'none' }}
                  className={`flex w-26 sm:w-28 flex-col items-center gap-1 rounded-2xl border-2 border-b-4 p-2.5 transition-all ${
                    isDragging
                      ? 'opacity-30 scale-95 bg-white border-amber-400'
                      : isSelected
                        ? 'bg-amber-50 border-orange-500 -translate-y-1 shadow-sm cursor-pointer'
                        : 'bg-[#FFFDF9] border-[#DECFAF] hover:bg-amber-50 cursor-grab active:cursor-grabbing'
                  }`}
                >
                  <ObjectIllustration id={card.objectId} className="w-15 h-15" />
                  <span className="font-display text-sm font-bold text-slate-800">
                    {card.name}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <section
          aria-label="Kotak kategori"
          className={`grid gap-4 ${
            currentRound.categories.length === 3
              ? 'grid-cols-1 sm:grid-cols-3'
              : 'grid-cols-1 sm:grid-cols-2'
          }`}
        >
          {currentRound.categories.map((cat) => {
            const style = ACCENT_STYLES[cat.accent]
            const isHovered = drag?.hoverCategoryId === cat.id
            const isWrong = wrongCategoryId === cat.id
            const collected = placedMap[cat.id] ?? []

            return (
              <button
                key={cat.id}
                type="button"
                data-sort-zone={cat.id}
                onClick={() => {
                  if (!selectedCardId) return
                  const card = remainingCards.find((c) => c.id === selectedCardId)
                  if (card) attemptDrop(card, cat.id)
                }}
                className={`flex min-h-[170px] flex-col justify-between rounded-3xl border-2 border-b-8 p-4 text-left transition-all cursor-pointer ${
                  isWrong
                    ? 'bg-rose-50 border-rose-400 animate-shake'
                    : isHovered
                      ? style.active
                      : style.box
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className={`font-display text-lg font-bold ${style.title}`}>
                      {cat.label}
                    </h3>
                    <span className="rounded-lg bg-white/85 px-2.5 py-0.5 text-xs font-extrabold text-stone-600">
                      {collected.length}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-stone-600">{cat.subtitle}</p>
                </div>

                <div className="mt-3 flex min-h-[76px] flex-wrap items-center gap-2 rounded-2xl bg-white/75 border-2 border-dashed border-stone-300/80 p-2.5">
                  {collected.length === 0 ? (
                    <span className="mx-auto text-xs font-bold text-stone-400">
                      Letakkan di sini
                    </span>
                  ) : (
                    collected.map((item) => (
                      <div
                        key={item.id}
                        className="animate-pop flex items-center gap-1 rounded-xl bg-white border border-stone-200 px-2 py-1"
                      >
                        <ObjectIllustration id={item.objectId} className="w-8 h-8" />
                        <span className="text-xs font-bold text-slate-700">{item.name}</span>
                      </div>
                    ))
                  )}
                </div>
              </button>
            )
          })}
        </section>
      </main>

      {drag && drag.moved && (
        <div
          style={{
            left: drag.x,
            top: drag.y,
            transform: 'translate(-50%, -50%) scale(1.08)',
          }}
          className="pointer-events-none fixed z-50 flex w-28 flex-col items-center gap-1 rounded-2xl bg-white border-2 border-orange-500 border-b-4 p-2.5 shadow-xl"
        >
          <ObjectIllustration id={drag.card.objectId} className="w-16 h-16" />
          <span className="font-display text-sm font-bold text-slate-800">{drag.card.name}</span>
        </div>
      )}

      {finished && (
        <RoundCompleteModal
          gameTitle="Kelompokkan!"
          level={level}
          starsEarned={currentStars}
          onNextLevel={onNextLevel}
          onReplay={resetRound}
          onRoadmap={onBack}
        />
      )}
    </div>
  )
}
