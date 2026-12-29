import { useEffect, useMemo, useRef, useState } from 'react'
import { ConfettiBurst } from '../components/ConfettiBurst'
import { GameHeader } from '../components/GameHeader'
import { RoundCompleteModal } from '../components/RoundCompleteModal'
import { generateShapePuzzleLevel } from '../data/creativeLevels'
import type { PuzzleShapeKind, ShapePuzzlePiece } from '../types/game'
import {
  playCorrect,
  playPop,
  playVictory,
  playWrong,
  speakIndonesian,
} from '../utils/sound'

interface ShapePuzzleGameProps {
  level: number
  onBack: () => void
  onNextLevel: () => void
  onComplete: (starsEarned: number) => void
}

interface DragShapeState {
  piece: ShapePuzzlePiece
  startX: number
  startY: number
  x: number
  y: number
  moved: boolean
  hoverSlotId: string | null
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

function calculateStars(mistakes: number): number {
  if (mistakes <= 1) return 3
  if (mistakes <= 3) return 2
  return 1
}

function shapePathForBox(kind: PuzzleShapeKind, x: number, y: number, w: number, h: number): string {
  switch (kind) {
    case 'rect':
      return `M ${x},${y} H ${x + w} V ${y + h} H ${x} Z`
    case 'triangle':
      return `M ${x + w / 2},${y} L ${x + w},${y + h} L ${x},${y + h} Z`
    case 'circle': {
      const rx = w / 2
      const ry = h / 2
      const cx = x + rx
      const cy = y + ry
      return `M ${cx - rx},${cy} A ${rx},${ry} 0 1,0 ${cx + rx},${cy} A ${rx},${ry} 0 1,0 ${cx - rx},${cy} Z`
    }
    case 'semicircle': {
      const rx = w / 2
      return `M ${x},${y + h} A ${rx},${h} 0 0,1 ${x + w},${y + h} Z`
    }
    case 'diamond':
      return `M ${x + w / 2},${y} L ${x + w},${y + h / 2} L ${x + w / 2},${y + h} L ${x},${y + h / 2} Z`
    case 'trapezoid': {
      const inset = w * 0.16
      return `M ${x + inset},${y} L ${x + w - inset},${y} L ${x + w},${y + h} L ${x},${y + h} Z`
    }
  }
}

function MiniShapePreview({ piece, size = 54 }: { piece: ShapePuzzlePiece; size?: number }) {
  const ratio = piece.w / Math.max(1, piece.h)
  const boxW = ratio >= 1 ? 64 : Math.max(28, Math.round(64 * ratio))
  const boxH = ratio <= 1 ? 64 : Math.max(28, Math.round(64 / ratio))
  const ox = (80 - boxW) / 2
  const oy = (80 - boxH) / 2
  const d = shapePathForBox(piece.kind, ox, oy, boxW, boxH)

  return (
    <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden="true">
      <path d={d} fill={piece.color} stroke={piece.stroke} strokeWidth="4" strokeLinejoin="round" />
    </svg>
  )
}

export function ShapePuzzleGame({
  level,
  onBack,
  onNextLevel,
  onComplete,
}: ShapePuzzleGameProps) {
  const config = useMemo(() => generateShapePuzzleLevel(level), [level])
  const [replaySeed, setReplaySeed] = useState(0)
  const [placedSlotMap, setPlacedSlotMap] = useState<Record<string, ShapePuzzlePiece>>({})
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null)
  const [wrongSlotId, setWrongSlotId] = useState<string | null>(null)
  const [mistakes, setMistakes] = useState(0)
  const [finished, setFinished] = useState(false)
  const [drag, setDrag] = useState<DragShapeState | null>(null)
  const dragRef = useRef<DragShapeState | null>(null)

  const trayPieces = useMemo(
    () =>
      shuffleWithSeed(
        [...config.pieces, ...config.distractors],
        level * 67 + replaySeed * 19 + config.pieces.length,
      ),
    [config, level, replaySeed],
  )

  useEffect(() => {
    setPlacedSlotMap({})
    setSelectedPieceId(null)
    setWrongSlotId(null)
    setMistakes(0)
    setFinished(false)
    setDrag(null)
    dragRef.current = null
  }, [level, replaySeed])

  const usedPieceIds = useMemo(
    () => new Set(Object.values(placedSlotMap).map((p) => p.id)),
    [placedSlotMap],
  )
  const placedCount = Object.keys(placedSlotMap).length
  const currentStars = calculateStars(mistakes)

  const isPieceCompatible = (piece: ShapePuzzlePiece, slot: ShapePuzzlePiece): boolean => {
    if (piece.id === slot.id) return true
    if (piece.id.startsWith('sp-dist-')) return false
    return (
      piece.kind === slot.kind &&
      piece.color === slot.color &&
      Math.abs(piece.w - slot.w) <= 6 &&
      Math.abs(piece.h - slot.h) <= 6
    )
  }

  const attemptPlace = (piece: ShapePuzzlePiece, slotId: string) => {
    if (finished || placedSlotMap[slotId]) return
    const targetSlot = config.pieces.find((p) => p.id === slotId)
    if (!targetSlot) return

    if (isPieceCompatible(piece, targetSlot)) {
      playCorrect()
      speakIndonesian(targetSlot.label)
      setSelectedPieceId(null)
      setWrongSlotId(null)
      setPlacedSlotMap((prev) => {
        const next = { ...prev, [slotId]: piece }
        if (Object.keys(next).length === config.pieces.length) {
          const earned = calculateStars(mistakes)
          window.setTimeout(() => {
            playVictory()
            speakIndonesian(`Hebat! ${config.title} selesai disusun`)
            setFinished(true)
            onComplete(earned)
          }, 420)
        }
        return next
      })
    } else {
      playWrong()
      setMistakes((prev) => prev + 1)
      setWrongSlotId(slotId)
      window.setTimeout(() => setWrongSlotId(null), 460)
    }
  }

  useEffect(() => {
    if (!drag) return

    const handleMove = (e: PointerEvent) => {
      const curr = dragRef.current
      if (!curr) return
      const moved = curr.moved || Math.hypot(e.clientX - curr.startX, e.clientY - curr.startY) > 8
      const els = document.elementsFromPoint(e.clientX, e.clientY)
      let hoverSlotId: string | null = null
      for (const el of els) {
        const slotAttr = el.getAttribute('data-shape-slot')
        if (slotAttr) {
          hoverSlotId = slotAttr
          break
        }
      }
      const next: DragShapeState = { ...curr, x: e.clientX, y: e.clientY, moved, hoverSlotId }
      dragRef.current = next
      setDrag(next)
    }

    const handleUp = () => {
      const curr = dragRef.current
      dragRef.current = null
      setDrag(null)
      if (!curr) return

      if (!curr.moved) {
        setSelectedPieceId((prev) => (prev === curr.piece.id ? null : curr.piece.id))
        return
      }

      if (curr.hoverSlotId) {
        attemptPlace(curr.piece, curr.hoverSlotId)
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
  }, [drag !== null, placedSlotMap, finished, mistakes])

  return (
    <div className="min-h-dvh bg-[#FFF9F0] safe-bottom flex flex-col">
      <ConfettiBurst active={finished} />

      <GameHeader
        title="Puzzle Bentuk"
        level={level}
        currentStep={placedCount}
        totalSteps={config.pieces.length}
        currentStars={currentStars}
        onBack={onBack}
      />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-between gap-4 px-4 py-4">
        <section className="rounded-3xl bg-white border-2 border-[#E7DEC8] p-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-800">
              Susun Bentuk: {config.title}
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-stone-500">
              Seret potongan bentuk ke bayangan yang cocok, atau ketuk potongan lalu ketuk bayangannya.
            </p>
          </div>
          <span className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-extrabold text-amber-800">
            Terpasang: {placedCount} / {config.pieces.length}
          </span>
        </section>

        {/* Silhouette Puzzle Canvas */}
        <section className="flex items-center justify-center rounded-3xl bg-white border-2 border-[#E7DEC8] border-b-8 p-4 sm:p-6">
          <svg
            viewBox="0 0 280 220"
            className="w-full max-w-[360px] h-auto select-none"
            role="img"
            aria-label={`Papan puzzle ${config.title}`}
          >
            <rect
              x="6"
              y="6"
              width="268"
              height="208"
              rx="22"
              fill="#FFFDF8"
              stroke="#EADFCB"
              strokeWidth="2.5"
            />

            {config.pieces.map((slot) => {
              const isPlaced = Boolean(placedSlotMap[slot.id])
              const isHovered = drag?.hoverSlotId === slot.id && !isPlaced
              const isWrong = wrongSlotId === slot.id
              const d = shapePathForBox(slot.kind, slot.x, slot.y, slot.w, slot.h)

              return (
                <g
                  key={slot.id}
                  onClick={() => {
                    if (isPlaced || !selectedPieceId) return
                    const chosen = trayPieces.find((p) => p.id === selectedPieceId)
                    if (chosen) attemptPlace(chosen, slot.id)
                  }}
                  className={isPlaced ? 'cursor-default' : 'cursor-pointer'}
                >
                  <path
                    d={d}
                    data-shape-slot={isPlaced ? undefined : slot.id}
                    fill={
                      isPlaced
                        ? slot.color
                        : isWrong
                          ? '#FFE4E6'
                          : isHovered
                            ? '#E0F2FE'
                            : config.hintColor
                              ? `${slot.color}26`
                              : '#E7E5E4'
                    }
                    stroke={
                      isPlaced
                        ? slot.stroke
                        : isWrong
                          ? '#E11D48'
                          : isHovered
                            ? '#0284C7'
                            : config.hintColor
                              ? slot.stroke
                              : '#78716C'
                    }
                    strokeWidth={isPlaced ? 3.5 : 2.5}
                    strokeDasharray={isPlaced ? undefined : '7 5'}
                    strokeLinejoin="round"
                  />
                </g>
              )
            })}
          </svg>
        </section>

        {/* Draggable Pieces Tray */}
        <section
          aria-label="Pilihan potongan bentuk"
          className="rounded-3xl bg-[#F6EFE2] border-2 border-[#E5D8BE] p-4"
        >
          <p className="mb-3 text-center text-xs font-extrabold uppercase tracking-wide text-stone-500">
            Potongan Bentuk — Seret ke Papan atau Ketuk
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {trayPieces.map((piece) => {
              const isUsed = usedPieceIds.has(piece.id)
              const isSelected = selectedPieceId === piece.id
              const isDragging = drag?.piece.id === piece.id && drag.moved

              return (
                <button
                  key={piece.id}
                  type="button"
                  disabled={isUsed || finished}
                  onPointerDown={(e) => {
                    if (isUsed || finished) return
                    e.preventDefault()
                    playPop()
                    const initial: DragShapeState = {
                      piece,
                      startX: e.clientX,
                      startY: e.clientY,
                      x: e.clientX,
                      y: e.clientY,
                      moved: false,
                      hoverSlotId: null,
                    }
                    dragRef.current = initial
                    setDrag(initial)
                  }}
                  style={{ touchAction: 'none' }}
                  aria-label={`Potongan ${piece.label}`}
                  className={`flex h-20 w-20 sm:h-22 sm:w-22 items-center justify-center rounded-2xl border-2 border-b-4 transition-all ${
                    isUsed
                      ? 'bg-[#EAE0CC] border-dashed border-[#D6C7AA] opacity-30 cursor-default'
                      : isDragging
                        ? 'opacity-30 scale-95 bg-white border-amber-400'
                        : isSelected
                          ? 'bg-amber-50 border-orange-500 -translate-y-1 shadow-sm cursor-pointer'
                          : 'bg-white border-[#DECFAF] hover:bg-amber-50 cursor-grab active:cursor-grabbing'
                  }`}
                >
                  {!isUsed && <MiniShapePreview piece={piece} size={56} />}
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
            transform: 'translate(-50%, -50%) scale(1.15)',
          }}
          className="pointer-events-none fixed z-50 flex h-24 w-24 items-center justify-center rounded-2xl bg-white/95 border-2 border-orange-500 shadow-xl"
        >
          <MiniShapePreview piece={drag.piece} size={66} />
        </div>
      )}

      {finished && (
        <RoundCompleteModal
          gameTitle="Puzzle Bentuk"
          level={level}
          starsEarned={currentStars}
          onNextLevel={onNextLevel}
          onReplay={() => setReplaySeed((prev) => prev + 1)}
          onRoadmap={onBack}
        />
      )}
    </div>
  )
}
