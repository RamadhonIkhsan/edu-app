import { ArrowRight, Lightbulb, RotateCcw, Volume2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ConfettiBurst } from '../components/ConfettiBurst'
import { GameHeader } from '../components/GameHeader'
import { ObjectIllustration } from '../components/ObjectIllustration'
import { RoundCompleteModal } from '../components/RoundCompleteModal'
import { EDU_OBJECTS } from '../data/gameData'
import { generateWordLevel } from '../data/levelGenerator'
import {
  playCorrect,
  playPop,
  playSnap,
  playVictory,
  playWrong,
  speakIndonesian,
} from '../utils/sound'

interface WordBuilderGameProps {
  level: number
  onBack: () => void
  onNextLevel: () => void
  onComplete: (starsEarned: number) => void
}

interface LetterTile {
  id: string
  char: string
}

interface DragState {
  tile: LetterTile
  startX: number
  startY: number
  x: number
  y: number
  moved: boolean
  hoverSlot: number | null
}

function shuffleDeterministic<T>(items: T[], seed: number): T[] {
  const arr = [...items]
  let s = seed + 1
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280
    const j = s % (i + 1)
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function calculateStars(mistakes: number): number {
  if (mistakes === 0) return 3
  if (mistakes <= 2) return 2
  return 1
}

export function WordBuilderGame({
  level,
  onBack,
  onNextLevel,
  onComplete,
}: WordBuilderGameProps) {
  const puzzles = useMemo(() => generateWordLevel(level), [level])
  const [roundIndex, setRoundIndex] = useState(0)
  const [replaySeed, setReplaySeed] = useState(0)
  const [slots, setSlots] = useState<(LetterTile | null)[]>([])
  const [status, setStatus] = useState<'playing' | 'correct' | 'wrong'>('playing')
  const [showHint, setShowHint] = useState(false)
  const [mistakes, setMistakes] = useState(0)
  const [finished, setFinished] = useState(false)
  const [drag, setDrag] = useState<DragState | null>(null)
  const dragRef = useRef<DragState | null>(null)

  // Reset state whenever level changes
  useEffect(() => {
    setRoundIndex(0)
    setMistakes(0)
    setFinished(false)
    setStatus('playing')
    setShowHint(false)
  }, [level])

  const currentPuzzle = puzzles[roundIndex] ?? puzzles[0]
  const currentObj = EDU_OBJECTS[currentPuzzle.objectId]
  const currentStars = calculateStars(mistakes)

  const allTiles = useMemo<LetterTile[]>(() => {
    const rawChars = [...currentPuzzle.word.split(''), ...currentPuzzle.distractors]
    const tiles = rawChars.map((char, idx) => ({
      id: `${level}-${roundIndex}-${replaySeed}-${idx}-${char}`,
      char,
    }))
    return shuffleDeterministic(
      tiles,
      level * 53 + roundIndex * 31 + replaySeed * 17 + currentPuzzle.word.length,
    )
  }, [currentPuzzle, level, roundIndex, replaySeed])

  useEffect(() => {
    setSlots(Array.from({ length: currentPuzzle.word.length }, () => null))
    setStatus('playing')
    setShowHint(false)
  }, [currentPuzzle, replaySeed])

  const usedTileIds = useMemo(() => {
    const set = new Set<string>()
    slots.forEach((s) => {
      if (s) set.add(s.id)
    })
    return set
  }, [slots])

  const checkWordCompletion = (nextSlots: (LetterTile | null)[]) => {
    if (nextSlots.some((s) => s === null)) {
      if (status === 'wrong') setStatus('playing')
      return
    }
    const formed = nextSlots.map((s) => s?.char ?? '').join('')
    if (formed === currentPuzzle.word) {
      setStatus('correct')
      playCorrect()
      speakIndonesian(currentObj.name)
    } else {
      setStatus('wrong')
      setMistakes((prev) => prev + 1)
      playWrong()
    }
  }

  const placeTileInSlot = (tile: LetterTile, targetSlotIndex: number) => {
    if (status === 'correct') return
    setSlots((prev) => {
      const next = [...prev]
      const existingIdx = next.findIndex((s) => s?.id === tile.id)
      if (existingIdx !== -1) next[existingIdx] = null
      next[targetSlotIndex] = tile
      playSnap()
      checkWordCompletion(next)
      return next
    })
  }

  const tapTile = (tile: LetterTile) => {
    if (status === 'correct') return
    const firstEmpty = slots.findIndex((s) => s === null)
    if (firstEmpty === -1) return
    placeTileInSlot(tile, firstEmpty)
  }

  const removeSlotTile = (slotIndex: number) => {
    if (status === 'correct') return
    if (!slots[slotIndex]) return
    playPop()
    setSlots((prev) => {
      const next = [...prev]
      next[slotIndex] = null
      return next
    })
    if (status === 'wrong') setStatus('playing')
  }

  const clearSlots = () => {
    if (status === 'correct') return
    playPop()
    setSlots(Array.from({ length: currentPuzzle.word.length }, () => null))
    setStatus('playing')
  }

  const revealOneHint = () => {
    if (status === 'correct') return
    setShowHint(true)
    setMistakes((prev) => prev + 1)
    playPop()
    const targetWord = currentPuzzle.word
    const mismatchIdx = slots.findIndex((s, i) => !s || s.char !== targetWord[i])
    if (mismatchIdx === -1) return
    const neededChar = targetWord[mismatchIdx]
    const candidate = allTiles.find((t) => t.char === neededChar && !usedTileIds.has(t.id))
    if (candidate) {
      placeTileInSlot(candidate, mismatchIdx)
    }
  }

  useEffect(() => {
    if (!drag) return

    const handlePointerMove = (e: PointerEvent) => {
      const current = dragRef.current
      if (!current) return
      const dx = e.clientX - current.startX
      const dy = e.clientY - current.startY
      const moved = current.moved || Math.hypot(dx, dy) > 8

      let hoverSlot: number | null = null
      const elements = document.elementsFromPoint(e.clientX, e.clientY)
      for (const el of elements) {
        const attr = el.getAttribute('data-drop-slot')
        if (attr !== null) {
          hoverSlot = Number(attr)
          break
        }
      }

      const updated: DragState = {
        ...current,
        x: e.clientX,
        y: e.clientY,
        moved,
        hoverSlot,
      }
      dragRef.current = updated
      setDrag(updated)
    }

    const handlePointerUp = () => {
      const current = dragRef.current
      dragRef.current = null
      setDrag(null)
      if (!current) return

      if (!current.moved) {
        tapTile(current.tile)
        return
      }

      if (current.hoverSlot !== null) {
        placeTileInSlot(current.tile, current.hoverSlot)
      }
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('pointercancel', handlePointerUp)
    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('pointercancel', handlePointerUp)
    }
  }, [drag !== null, slots, status])

  const handleNext = () => {
    playPop()
    if (roundIndex + 1 >= puzzles.length) {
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
    setReplaySeed((prev) => prev + 1)
  }

  const categoryLabel =
    currentObj.category === 'hewan'
      ? 'Hewan'
      : currentObj.category === 'tumbuhan'
        ? 'Tumbuhan'
        : currentObj.category === 'buah'
          ? 'Buah'
          : 'Sayur'

  return (
    <div className="min-h-dvh bg-[#FFF9F0] safe-bottom flex flex-col">
      <ConfettiBurst active={status === 'correct'} />

      <GameHeader
        title="Susun Huruf"
        level={level}
        currentStep={roundIndex}
        totalSteps={puzzles.length}
        currentStars={currentStars}
        onBack={onBack}
      />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-between gap-5 px-4 py-5">
        <section className="rounded-3xl bg-white border-2 border-[#E7DEC8] border-b-8 p-4 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-5 items-center">
            <div
              className={`flex flex-row md:flex-col items-center justify-between md:justify-center gap-4 rounded-3xl border-2 border-[#EADFCB] p-4 ${currentObj.accentBg} ${
                status === 'correct' ? 'animate-celebrate' : ''
              }`}
            >
              <div className="flex flex-col items-center">
                <span className="mb-1 rounded-lg bg-white/90 border border-[#E5D8BE] px-2.5 py-0.5 text-xs font-extrabold text-stone-600">
                  {categoryLabel}
                </span>
                <ObjectIllustration
                  id={currentPuzzle.objectId}
                  className="w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36"
                />
                <span className="mt-1.5 rounded-xl bg-white/95 border-2 border-[#E5D8BE] px-3 py-0.5 font-display text-base sm:text-lg font-bold tracking-widest text-slate-800 uppercase">
                  {currentPuzzle.word}
                </span>
              </div>

              <div className="flex flex-col items-stretch md:items-center gap-2 min-w-[120px]">
                <button
                  type="button"
                  onClick={() => speakIndonesian(currentObj.name)}
                  className="tactile-btn inline-flex items-center justify-center gap-1.5 rounded-2xl bg-sky-500 border-2 border-sky-700 border-b-4 px-3.5 py-2 font-display text-sm font-bold text-white hover:bg-sky-600 cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Dengar Kata</span>
                </button>

                <button
                  type="button"
                  onClick={revealOneHint}
                  disabled={status === 'correct'}
                  className="tactile-btn inline-flex items-center justify-center gap-1.5 rounded-2xl bg-amber-100 border-2 border-amber-300 border-b-4 px-3.5 py-2 font-display text-sm font-bold text-amber-900 hover:bg-amber-200 disabled:opacity-50 cursor-pointer"
                >
                  <Lightbulb className="h-4 w-4" />
                  <span>Bantuan</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col items-center md:items-start justify-center gap-4">
              <div className="text-center md:text-left">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-800">
                  Susun nama gambar di samping!
                </h2>
                <p className="mt-1 text-sm font-semibold text-stone-500">
                  {showHint
                    ? `Petunjuk: ${currentPuzzle.hint}`
                    : 'Seret (drag & drop) atau ketuk huruf di bawah ke kotak kosong.'}
                </p>
              </div>

              <div
                className={`flex flex-wrap items-center justify-center md:justify-start gap-2 sm:gap-2.5 ${
                  status === 'wrong' ? 'animate-shake' : ''
                }`}
              >
                {slots.map((placed, idx) => {
                  const isHovered = drag?.hoverSlot === idx
                  const isWrongSlot =
                    status === 'wrong' && placed && placed.char !== currentPuzzle.word[idx]

                  return (
                    <button
                      key={idx}
                      type="button"
                      data-drop-slot={idx}
                      onClick={() => removeSlotTile(idx)}
                      aria-label={
                        placed
                          ? `Slot ${idx + 1} berisi huruf ${placed.char}, ketuk untuk melepas`
                          : `Slot kosong ${idx + 1}`
                      }
                      className={`tactile-btn flex h-13 w-12 sm:h-15 sm:w-14 items-center justify-center rounded-2xl font-display text-2xl sm:text-3xl font-bold transition-all cursor-pointer ${
                        status === 'correct'
                          ? 'bg-emerald-500 text-white border-2 border-emerald-700 border-b-4'
                          : isWrongSlot
                            ? 'bg-rose-100 text-rose-700 border-2 border-rose-400 border-b-4'
                            : placed
                              ? 'bg-amber-400 text-slate-900 border-2 border-amber-600 border-b-4'
                              : isHovered
                                ? 'bg-sky-100 text-sky-700 border-2 border-sky-500 scale-105'
                                : 'bg-[#FAF3E6] text-stone-300 border-2 border-dashed border-[#D6C7AA]'
                      }`}
                    >
                      {placed ? placed.char : ''}
                    </button>
                  )
                })}
              </div>

              <div className="min-h-[52px] w-full flex flex-wrap items-center justify-center md:justify-start gap-3">
                {status === 'correct' ? (
                  <div className="animate-pop flex flex-wrap items-center gap-3 rounded-2xl bg-emerald-50 border-2 border-emerald-300 px-4 py-2.5 w-full justify-between">
                    <div>
                      <p className="font-display text-base font-bold text-emerald-800">
                        Benar! Ini adalah {currentObj.name}.
                      </p>
                      <p className="text-xs font-semibold text-emerald-700">
                        Soal {roundIndex + 1} dari {puzzles.length} selesai
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleNext}
                      className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 border-2 border-emerald-700 border-b-4 px-4 py-2 font-display text-sm font-bold text-white hover:bg-emerald-600 cursor-pointer"
                    >
                      <span>{roundIndex + 1 >= puzzles.length ? 'Selesai Level' : 'Soal Lanjut'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                ) : status === 'wrong' ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-rose-50 border-2 border-rose-300 px-4 py-2 w-full">
                    <p className="text-sm font-bold text-rose-700">
                      Hampir tepat! Ketuk huruf yang salah untuk menukarnya.
                    </p>
                    <button
                      type="button"
                      onClick={clearSlots}
                      className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-white border-2 border-rose-300 px-3 py-1.5 text-xs font-extrabold text-rose-700 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Ulangi</span>
                    </button>
                  </div>
                ) : (
                  slots.some(Boolean) && (
                    <button
                      type="button"
                      onClick={clearSlots}
                      className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-stone-100 border border-stone-300 px-3.5 py-2 text-xs font-extrabold text-stone-600 hover:bg-stone-200 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Kosongkan Kotak</span>
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </section>

        <section
          aria-label="Pilihan huruf"
          className="rounded-3xl bg-[#F6EFE2] border-2 border-[#E5D8BE] p-4 sm:p-5"
        >
          <p className="mb-3 text-center text-xs font-extrabold uppercase tracking-wide text-stone-500">
            Kartu Huruf — Seret ke Kotak atau Ketuk
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {allTiles.map((tile) => {
              const isUsed = usedTileIds.has(tile.id)
              const isDraggingThis = drag?.tile.id === tile.id && drag.moved

              return (
                <button
                  key={tile.id}
                  type="button"
                  disabled={isUsed || status === 'correct'}
                  onPointerDown={(e) => {
                    if (isUsed || status === 'correct') return
                    e.preventDefault()
                    playPop()
                    const initial: DragState = {
                      tile,
                      startX: e.clientX,
                      startY: e.clientY,
                      x: e.clientX,
                      y: e.clientY,
                      moved: false,
                      hoverSlot: null,
                    }
                    dragRef.current = initial
                    setDrag(initial)
                  }}
                  style={{ touchAction: 'none' }}
                  className={`flex h-14 w-13 sm:h-16 sm:w-15 items-center justify-center rounded-2xl font-display text-2xl sm:text-3xl font-bold transition-transform ${
                    isUsed
                      ? 'bg-[#EAE0CC] text-transparent border-2 border-dashed border-[#D6C7AA] cursor-default'
                      : isDraggingThis
                        ? 'opacity-30 scale-95 bg-white border-2 border-amber-400'
                        : 'bg-white text-slate-800 border-2 border-[#DECFAF] border-b-4 hover:bg-amber-50 active:translate-y-0.5 cursor-grab active:cursor-grabbing'
                  }`}
                >
                  {tile.char}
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
          className="pointer-events-none fixed z-50 flex h-16 w-15 items-center justify-center rounded-2xl bg-amber-400 border-2 border-amber-700 border-b-4 font-display text-3xl font-bold text-slate-900 shadow-lg"
        >
          {drag.tile.char}
        </div>
      )}

      {finished && (
        <RoundCompleteModal
          gameTitle="Susun Huruf"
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
