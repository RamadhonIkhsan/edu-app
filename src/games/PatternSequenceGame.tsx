import { ArrowRight, HelpCircle } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ConfettiBurst } from '../components/ConfettiBurst'
import { GameHeader } from '../components/GameHeader'
import { ObjectIllustration } from '../components/ObjectIllustration'
import { RoundCompleteModal } from '../components/RoundCompleteModal'
import { EDU_OBJECTS } from '../data/gameData'
import { generatePatternLevel } from '../data/levelGenerator'
import type { IllustrationId } from '../types/game'
import {
  playCorrect,
  playPop,
  playVictory,
  playWrong,
  speakIndonesian,
} from '../utils/sound'

interface PatternSequenceGameProps {
  level: number
  soundEnabled: boolean
  onBack: () => void
  onNextLevel: () => void
  onToggleSound: () => void
  onComplete: (starsEarned: number) => void
}

interface DragOptionState {
  optionId: IllustrationId
  startX: number
  startY: number
  x: number
  y: number
  moved: boolean
  overTarget: boolean
}

function calculateStars(mistakes: number): number {
  if (mistakes === 0) return 3
  if (mistakes <= 2) return 2
  return 1
}

export function PatternSequenceGame({
  level,
  soundEnabled,
  onBack,
  onNextLevel,
  onToggleSound,
  onComplete,
}: PatternSequenceGameProps) {
  const questions = useMemo(() => generatePatternLevel(level), [level])
  const [roundIndex, setRoundIndex] = useState(0)
  const [status, setStatus] = useState<'playing' | 'correct'>('playing')
  const [wrongOptionId, setWrongOptionId] = useState<IllustrationId | null>(null)
  const [mistakes, setMistakes] = useState(0)
  const [finished, setFinished] = useState(false)
  const [drag, setDrag] = useState<DragOptionState | null>(null)
  const dragRef = useRef<DragOptionState | null>(null)

  useEffect(() => {
    setRoundIndex(0)
    setStatus('playing')
    setWrongOptionId(null)
    setMistakes(0)
    setFinished(false)
  }, [level])

  const current = questions[roundIndex] ?? questions[0]
  const currentStars = calculateStars(mistakes)

  const submitAnswer = (optionId: IllustrationId) => {
    if (status === 'correct' || finished) return
    if (optionId === current.answerId) {
      setStatus('correct')
      setWrongOptionId(null)
      playCorrect()
      speakIndonesian(`Benar! Jawabannya ${EDU_OBJECTS[optionId].name}`)
    } else {
      setWrongOptionId(optionId)
      setMistakes((prev) => prev + 1)
      playWrong()
      window.setTimeout(() => setWrongOptionId(null), 450)
    }
  }

  useEffect(() => {
    if (!drag) return

    const handleMove = (e: PointerEvent) => {
      const curr = dragRef.current
      if (!curr) return
      const moved = curr.moved || Math.hypot(e.clientX - curr.startX, e.clientY - curr.startY) > 8
      const els = document.elementsFromPoint(e.clientX, e.clientY)
      const overTarget = els.some((el) => el.getAttribute('data-pattern-slot') === 'target')
      const next: DragOptionState = { ...curr, x: e.clientX, y: e.clientY, moved, overTarget }
      dragRef.current = next
      setDrag(next)
    }

    const handleUp = () => {
      const curr = dragRef.current
      dragRef.current = null
      setDrag(null)
      if (!curr) return
      if (!curr.moved || curr.overTarget) {
        submitAnswer(curr.optionId)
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
  }, [drag !== null, status, current])

  const handleNext = () => {
    playPop()
    if (roundIndex + 1 >= questions.length) {
      playVictory()
      const earned = calculateStars(mistakes)
      setFinished(true)
      onComplete(earned)
    } else {
      setRoundIndex((prev) => prev + 1)
      setStatus('playing')
      setWrongOptionId(null)
    }
  }

  const handleReplay = () => {
    setFinished(false)
    setRoundIndex(0)
    setStatus('playing')
    setWrongOptionId(null)
    setMistakes(0)
  }

  return (
    <div className="min-h-dvh bg-[#FFF9F0] safe-bottom flex flex-col">
      <ConfettiBurst active={status === 'correct'} />

      <GameHeader
        title="Lengkapi Pola"
        level={level}
        currentStep={roundIndex}
        totalSteps={questions.length}
        currentStars={currentStars}
        soundEnabled={soundEnabled}
        onBack={onBack}
        onToggleSound={onToggleSound}
      />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-between gap-5 px-4 py-5">
        {/* Pattern Sequence Stage */}
        <section className="rounded-3xl bg-white border-2 border-[#E7DEC8] border-b-8 p-5">
          <div className="mb-4 text-center">
            <span className="inline-block rounded-lg bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-800">
              {current.patternLabel}
            </span>
            <h2 className="mt-1.5 font-display text-xl sm:text-2xl font-bold text-slate-800">
              Gambar apa yang melengkapi pola ini?
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm font-semibold text-stone-500">
              Seret gambar yang tepat ke kotak bertanda tanya, atau ketuk langsung pilihannya.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 py-3">
            {current.sequence.map((itemId, idx) => {
              const isMissingSlot = itemId === null
              if (isMissingSlot) {
                return (
                  <div
                    key={idx}
                    data-pattern-slot="target"
                    className={`flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-2xl border-2 transition-all ${
                      status === 'correct'
                        ? 'bg-emerald-50 border-emerald-500 border-b-4 animate-pop'
                        : drag?.overTarget
                          ? 'bg-sky-100 border-sky-500 scale-105'
                          : 'bg-amber-50 border-dashed border-amber-400'
                    }`}
                  >
                    {status === 'correct' ? (
                      <ObjectIllustration
                        id={current.answerId}
                        className="w-16 h-16 sm:w-20 sm:h-20"
                      />
                    ) : (
                      <HelpCircle className="h-9 w-9 text-amber-500" strokeWidth={2.5} />
                    )}
                  </div>
                )
              }

              return (
                <div
                  key={idx}
                  className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-2xl bg-[#FFFDF9] border-2 border-[#E2D6BE] border-b-4 p-2"
                >
                  <ObjectIllustration id={itemId} className="w-16 h-16 sm:w-20 sm:h-20" />
                </div>
              )
            })}
          </div>

          {status === 'correct' && (
            <div className="animate-pop mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-50 border-2 border-emerald-300 px-4 py-3">
              <div>
                <p className="font-display text-base font-bold text-emerald-900">
                  Benar! Pola lengkap dengan {EDU_OBJECTS[current.answerId].name}.
                </p>
                <p className="text-xs font-semibold text-emerald-700">
                  Soal {roundIndex + 1} dari {questions.length} selesai
                </p>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 border-2 border-emerald-700 border-b-4 px-4 py-2 font-display text-sm font-bold text-white hover:bg-emerald-600 cursor-pointer"
              >
                <span>{roundIndex + 1 >= questions.length ? 'Selesai Level' : 'Soal Lanjut'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </section>

        {/* Draggable / Tappable Choices Tray */}
        <section
          aria-label="Pilihan gambar pelengkap pola"
          className="rounded-3xl bg-[#F6EFE2] border-2 border-[#E5D8BE] p-4 sm:p-5"
        >
          <p className="mb-3 text-center text-xs font-extrabold uppercase tracking-wide text-stone-500">
            Seret ke Kotak Kosong atau Ketuk Jawaban
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {current.options.map((optId) => {
              const obj = EDU_OBJECTS[optId]
              const isWrong = wrongOptionId === optId
              const isDragging = drag?.optionId === optId && drag.moved

              return (
                <button
                  key={optId}
                  type="button"
                  disabled={status === 'correct'}
                  onPointerDown={(e) => {
                    if (status === 'correct') return
                    e.preventDefault()
                    playPop()
                    const initial: DragOptionState = {
                      optionId: optId,
                      startX: e.clientX,
                      startY: e.clientY,
                      x: e.clientX,
                      y: e.clientY,
                      moved: false,
                      overTarget: false,
                    }
                    dragRef.current = initial
                    setDrag(initial)
                  }}
                  style={{ touchAction: 'none' }}
                  className={`flex w-28 sm:w-32 flex-col items-center gap-1.5 rounded-2xl border-2 border-b-4 p-3 transition-all ${
                    isDragging
                      ? 'opacity-30 scale-95 bg-white border-amber-400'
                      : isWrong
                        ? 'bg-rose-50 border-rose-400 animate-shake'
                        : 'bg-white border-[#DECFAF] hover:bg-amber-50 cursor-grab active:cursor-grabbing'
                  }`}
                >
                  <ObjectIllustration id={optId} className="w-16 h-16" />
                  <span className="font-display text-sm font-bold text-slate-800">{obj.name}</span>
                </button>
              )
            })}
          </div>
        </section>
      </main>

      {drag && drag.moved && (
        <div
          style={{
            left: drag.x,
            top: drag.y,
            transform: 'translate(-50%, -50%) scale(1.12)',
          }}
          className="pointer-events-none fixed z-50 flex h-24 w-24 items-center justify-center rounded-2xl bg-white border-2 border-orange-500 border-b-4 p-2 shadow-xl"
        >
          <ObjectIllustration id={drag.optionId} className="w-18 h-18" />
        </div>
      )}

      {finished && (
        <RoundCompleteModal
          gameTitle="Lengkapi Pola"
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
