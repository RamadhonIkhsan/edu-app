import { ArrowRight, CheckCircle2, RotateCcw, ShoppingBasket, Volume2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ConfettiBurst } from '../components/ConfettiBurst'
import { GameHeader } from '../components/GameHeader'
import { ObjectIllustration } from '../components/ObjectIllustration'
import { RoundCompleteModal } from '../components/RoundCompleteModal'
import { generateCountingLevel } from '../data/levelGenerator'
import {
  playCorrect,
  playPop,
  playSnap,
  playVictory,
  playWrong,
  speakIndonesian,
} from '../utils/sound'

interface CountingBasketGameProps {
  level: number
  soundEnabled: boolean
  onBack: () => void
  onNextLevel: () => void
  onToggleSound: () => void
  onComplete: (starsEarned: number) => void
}

interface DragFruitState {
  itemId: number
  startX: number
  startY: number
  x: number
  y: number
  moved: boolean
  overBasket: boolean
}

function calculateStars(mistakes: number): number {
  if (mistakes === 0) return 3
  if (mistakes <= 2) return 2
  return 1
}

export function CountingBasketGame({
  level,
  soundEnabled,
  onBack,
  onNextLevel,
  onToggleSound,
  onComplete,
}: CountingBasketGameProps) {
  const levels = useMemo(() => generateCountingLevel(level), [level])
  const [roundIndex, setRoundIndex] = useState(0)
  const [basketIds, setBasketIds] = useState<number[]>([])
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'low' | 'high'>('idle')
  const [mistakes, setMistakes] = useState(0)
  const [finished, setFinished] = useState(false)
  const [drag, setDrag] = useState<DragFruitState | null>(null)
  const dragRef = useRef<DragFruitState | null>(null)

  useEffect(() => {
    setRoundIndex(0)
    setBasketIds([])
    setFeedback('idle')
    setMistakes(0)
    setFinished(false)
  }, [level])

  const currentLevel = levels[roundIndex] ?? levels[0]
  const currentStars = calculateStars(mistakes)
  const allItemIds = Array.from({ length: currentLevel.availableCount }, (_, i) => i)
  const trayIds = allItemIds.filter((id) => !basketIds.includes(id))

  useEffect(() => {
    setBasketIds([])
    setFeedback('idle')
  }, [roundIndex, level])

  const addToBasket = (itemId: number) => {
    if (feedback === 'correct') return
    setBasketIds((prev) => (prev.includes(itemId) ? prev : [...prev, itemId]))
    setFeedback('idle')
    playSnap()
  }

  const removeFromBasket = (itemId: number) => {
    if (feedback === 'correct') return
    playPop()
    setBasketIds((prev) => prev.filter((id) => id !== itemId))
    setFeedback('idle')
  }

  useEffect(() => {
    if (!drag) return

    const handleMove = (e: PointerEvent) => {
      const curr = dragRef.current
      if (!curr) return
      const moved = curr.moved || Math.hypot(e.clientX - curr.startX, e.clientY - curr.startY) > 8
      const els = document.elementsFromPoint(e.clientX, e.clientY)
      const overBasket = els.some((el) => el.getAttribute('data-drop-zone') === 'basket')
      const next: DragFruitState = { ...curr, x: e.clientX, y: e.clientY, moved, overBasket }
      dragRef.current = next
      setDrag(next)
    }

    const handleUp = () => {
      const curr = dragRef.current
      dragRef.current = null
      setDrag(null)
      if (!curr) return
      if (!curr.moved || curr.overBasket) {
        addToBasket(curr.itemId)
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
  }, [drag !== null, feedback])

  const handleCheck = () => {
    if (feedback === 'correct') return
    if (basketIds.length === currentLevel.targetCount) {
      setFeedback('correct')
      playCorrect()
      speakIndonesian(`Benar! Ada ${currentLevel.targetCount} ${currentLevel.objectName}`)
    } else if (basketIds.length < currentLevel.targetCount) {
      setFeedback('low')
      setMistakes((prev) => prev + 1)
      playWrong()
    } else {
      setFeedback('high')
      setMistakes((prev) => prev + 1)
      playWrong()
    }
  }

  const handleNext = () => {
    playPop()
    if (roundIndex + 1 >= levels.length) {
      playVictory()
      const finalStars = calculateStars(mistakes)
      setFinished(true)
      onComplete(finalStars)
    } else {
      setRoundIndex((prev) => prev + 1)
    }
  }

  const handleReplay = () => {
    setFinished(false)
    setRoundIndex(0)
    setMistakes(0)
    setBasketIds([])
    setFeedback('idle')
  }

  return (
    <div className="min-h-dvh bg-[#FFF9F0] safe-bottom flex flex-col">
      <ConfettiBurst active={feedback === 'correct'} />

      <GameHeader
        title="Hitung Buah"
        level={level}
        currentStep={roundIndex}
        totalSteps={levels.length}
        currentStars={currentStars}
        soundEnabled={soundEnabled}
        onBack={onBack}
        onToggleSound={onToggleSound}
      />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 py-5">
        <section className="rounded-3xl bg-white border-2 border-[#E7DEC8] p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 text-center sm:text-left">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 border-2 border-emerald-200 font-display text-2xl sm:text-3xl font-bold text-emerald-700">
              {currentLevel.expression ? '?' : currentLevel.targetCount}
            </div>
            <div>
              {currentLevel.expression && (
                <p className="font-display text-2xl font-bold text-orange-600">
                  {currentLevel.expression}
                </p>
              )}
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-800">
                {currentLevel.prompt}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => speakIndonesian(currentLevel.prompt)}
            className="tactile-btn inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-sky-500 border-2 border-sky-700 border-b-4 px-4 py-2 font-display text-sm font-bold text-white hover:bg-sky-600 cursor-pointer"
          >
            <Volume2 className="h-4 w-4" />
            <span>Bacakan</span>
          </button>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
          <section
            data-drop-zone="basket"
            className={`flex flex-col justify-between rounded-3xl border-2 border-b-8 p-5 transition-colors ${
              feedback === 'correct'
                ? 'bg-emerald-50 border-emerald-400'
                : drag?.overBasket
                  ? 'bg-amber-50 border-amber-500'
                  : feedback === 'low' || feedback === 'high'
                    ? 'bg-rose-50 border-rose-300 animate-shake'
                    : 'bg-white border-amber-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBasket className="h-6 w-6 text-amber-700" />
                <h3 className="font-display text-lg font-bold text-slate-800">Keranjang</h3>
              </div>
              <span className="rounded-xl bg-amber-100 border border-amber-300 px-3 py-1 font-display text-base font-bold text-amber-900">
                Jumlah: {basketIds.length}
              </span>
            </div>

            <div className="my-4 flex min-h-[140px] flex-wrap content-center items-center justify-center gap-2 rounded-2xl bg-[#FFF9F0] border-2 border-dashed border-[#DFD1B8] p-3">
              {basketIds.length === 0 ? (
                <p className="text-sm font-bold text-stone-400 text-center">
                  Seret atau ketuk {currentLevel.objectName.toLowerCase()} ke sini
                </p>
              ) : (
                basketIds.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => removeFromBasket(id)}
                    aria-label={`Keluarkan ${currentLevel.objectName} dari keranjang`}
                    className="animate-pop tactile-btn rounded-xl p-1 hover:bg-amber-100 cursor-pointer"
                  >
                    <ObjectIllustration id={currentLevel.objectId} className="w-13 h-13" />
                  </button>
                ))
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              {feedback === 'low' && (
                <p className="text-xs font-extrabold text-rose-700">
                  Masih kurang! Tambah lagi ya.
                </p>
              )}
              {feedback === 'high' && (
                <p className="text-xs font-extrabold text-rose-700">
                  Kelebihan! Ketuk buah di keranjang untuk mengeluarkannya.
                </p>
              )}
              {feedback === 'correct' && (
                <p className="text-sm font-extrabold text-emerald-700">Tepat sekali!</p>
              )}
              {feedback === 'idle' && (
                <button
                  type="button"
                  onClick={() => {
                    playPop()
                    setBasketIds([])
                  }}
                  disabled={basketIds.length === 0}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-stone-500 hover:text-stone-700 disabled:opacity-40 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Kosongkan</span>
                </button>
              )}

              {feedback === 'correct' ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="tactile-btn inline-flex items-center gap-1.5 rounded-2xl bg-emerald-500 border-2 border-emerald-700 border-b-4 px-5 py-2.5 font-display text-base font-bold text-white hover:bg-emerald-600 cursor-pointer"
                >
                  <span>{roundIndex + 1 >= levels.length ? 'Selesai Level' : 'Soal Lanjut'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCheck}
                  className="tactile-btn inline-flex items-center gap-1.5 rounded-2xl bg-orange-500 border-2 border-orange-700 border-b-4 px-5 py-2.5 font-display text-base font-bold text-white hover:bg-orange-600 cursor-pointer"
                >
                  <CheckCircle2 className="h-5 w-5" />
                  <span>Periksa</span>
                </button>
              )}
            </div>
          </section>

          <section className="rounded-3xl bg-[#F6EFE2] border-2 border-[#E5D8BE] p-5 flex flex-col">
            <p className="mb-3 text-center text-xs font-extrabold uppercase tracking-wide text-stone-500">
              Seret ke Keranjang atau Ketuk ({trayIds.length} tersisa)
            </p>
            <div className="flex flex-1 flex-wrap content-center items-center justify-center gap-3">
              {trayIds.map((id) => {
                const isDragging = drag?.itemId === id && drag.moved
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={feedback === 'correct'}
                    onPointerDown={(e) => {
                      if (feedback === 'correct') return
                      e.preventDefault()
                      playPop()
                      const initial: DragFruitState = {
                        itemId: id,
                        startX: e.clientX,
                        startY: e.clientY,
                        x: e.clientX,
                        y: e.clientY,
                        moved: false,
                        overBasket: false,
                      }
                      dragRef.current = initial
                      setDrag(initial)
                    }}
                    style={{ touchAction: 'none' }}
                    className={`flex h-18 w-18 items-center justify-center rounded-2xl bg-white border-2 border-[#DECFAF] border-b-4 p-2 transition-transform ${
                      isDragging
                        ? 'opacity-30 scale-95'
                        : 'hover:bg-amber-50 cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    <ObjectIllustration id={currentLevel.objectId} className="w-14 h-14" />
                  </button>
                )
              })}
            </div>
          </section>
        </div>
      </main>

      {drag && drag.moved && (
        <div
          style={{
            left: drag.x,
            top: drag.y,
            transform: 'translate(-50%, -50%) scale(1.15)',
          }}
          className="pointer-events-none fixed z-50 flex h-20 w-20 items-center justify-center rounded-2xl bg-white border-2 border-amber-500 shadow-lg p-2"
        >
          <ObjectIllustration id={currentLevel.objectId} className="w-16 h-16" />
        </div>
      )}

      {finished && (
        <RoundCompleteModal
          gameTitle="Hitung Buah"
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
