import { Check } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ConfettiBurst } from '../components/ConfettiBurst'
import { GameHeader } from '../components/GameHeader'
import { ObjectIllustration } from '../components/ObjectIllustration'
import { RoundCompleteModal } from '../components/RoundCompleteModal'
import { generateLineMatchLevel } from '../data/levelGenerator'
import type { CountShapeId, LineMatchPair } from '../types/game'
import {
  playCorrect,
  playPop,
  playVictory,
  playWrong,
  speakIndonesian,
} from '../utils/sound'

interface LineMatchGameProps {
  level: number
  soundEnabled: boolean
  onBack: () => void
  onNextLevel: () => void
  onToggleSound: () => void
  onComplete: (starsEarned: number) => void
}

interface Point {
  x: number
  y: number
}

interface ActiveDrag {
  side: 'left' | 'right'
  pairId: string
  startX: number
  startY: number
  currX: number
  currY: number
  moved: boolean
  hoverOppositeId: string | null
}

const LINE_COLORS = [
  '#10B981', // emerald
  '#0EA5E9', // sky
  '#F97316', // orange
  '#F43F5E', // rose
  '#8B5CF6', // violet
  '#EAB308', // yellow
  '#14B8A6', // teal
  '#EC4899', // pink
]

function shuffleDifferentOrder<T extends { id: string }>(items: T[], seed: number): T[] {
  const arr = [...items]
  let s = (seed * 9301 + 49297) % 233280
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280
    const j = s % (i + 1)
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  // Ensure at least some visual crossing (avoid identical order)
  if (arr.length > 1 && arr.every((item, idx) => item.id === items[idx].id)) {
    ;[arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]]
  }
  return arr
}

function calculateStars(mistakes: number): number {
  if (mistakes === 0) return 3
  if (mistakes <= 2) return 2
  return 1
}

function ShapeGlyph({ shape }: { shape: CountShapeId }) {
  switch (shape) {
    case 'star':
      return (
        <svg viewBox="0 0 28 28" className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true">
          <polygon
            points="14,2 17.6,9.5 26,10.6 19.8,16.4 21.4,24.8 14,20.7 6.6,24.8 8.2,16.4 2,10.6 10.4,9.5"
            fill="#FACC15"
            stroke="#A16207"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'triangle':
      return (
        <svg viewBox="0 0 28 28" className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true">
          <polygon
            points="14,3 25,24 3,24"
            fill="#34D399"
            stroke="#065F46"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'moon':
      return (
        <svg viewBox="0 0 28 28" className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true">
          <path
            d="M19,4 C11,4 6,10 6,16 C6,21 11,25 18,24 C13,22 12,18 12,14 C12,9 14,6 19,4 Z"
            fill="#FDBA74"
            stroke="#9A3412"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'square':
      return (
        <svg viewBox="0 0 28 28" className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true">
          <rect
            x="4"
            y="4"
            width="20"
            height="20"
            rx="4"
            fill="#60A5FA"
            stroke="#1E40AF"
            strokeWidth="2.2"
          />
        </svg>
      )
    case 'circle':
      return (
        <svg viewBox="0 0 28 28" className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true">
          <circle cx="14" cy="14" r="10" fill="#FB7185" stroke="#9F1239" strokeWidth="2.2" />
        </svg>
      )
    case 'hexagon':
      return (
        <svg viewBox="0 0 28 28" className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true">
          <polygon
            points="14,2 24,8 24,20 14,26 4,20 4,8"
            fill="#A78BFA"
            stroke="#5B21B6"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'diamond':
      return (
        <svg viewBox="0 0 28 28" className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true">
          <polygon
            points="14,2 25,14 14,26 3,14"
            fill="#38BDF8"
            stroke="#075985"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'heart':
      return (
        <svg viewBox="0 0 28 28" className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true">
          <path
            d="M14,24 C6,18 3,13 3,9 C3,5.5 6,3 9.2,3 C11.4,3 13,4.2 14,6 C15,4.2 16.6,3 18.8,3 C22,3 25,5.5 25,9 C25,13 22,18 14,24 Z"
            fill="#F43F5E"
            stroke="#881337"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      )
  }
}

function buildCurvePath(p1: Point, p2: Point): string {
  const dx = Math.abs(p2.x - p1.x) * 0.45
  const c1x = p1.x + (p2.x >= p1.x ? dx : -dx)
  const c2x = p2.x - (p2.x >= p1.x ? dx : -dx)
  return `M ${p1.x} ${p1.y} C ${c1x} ${p1.y}, ${c2x} ${p2.y}, ${p2.x} ${p2.y}`
}

export function LineMatchGame({
  level,
  soundEnabled,
  onBack,
  onNextLevel,
  onToggleSound,
  onComplete,
}: LineMatchGameProps) {
  const config = useMemo(() => generateLineMatchLevel(level), [level])
  const [replaySeed, setReplaySeed] = useState(0)
  const [matchedIds, setMatchedIds] = useState<string[]>([])
  const [selected, setSelected] = useState<{ side: 'left' | 'right'; id: string } | null>(null)
  const [wrongIds, setWrongIds] = useState<{ left?: string; right?: string } | null>(null)
  const [mistakes, setMistakes] = useState(0)
  const [finished, setFinished] = useState(false)
  const [drag, setDrag] = useState<ActiveDrag | null>(null)
  const [dotCoords, setDotCoords] = useState<{
    left: Record<string, Point>
    right: Record<string, Point>
  }>({ left: {}, right: {} })

  const boardRef = useRef<HTMLDivElement | null>(null)
  const leftDotRefs = useRef<Record<string, HTMLSpanElement | null>>({})
  const rightDotRefs = useRef<Record<string, HTMLSpanElement | null>>({})
  const dragRef = useRef<ActiveDrag | null>(null)

  const leftItems: LineMatchPair[] = useMemo(() => config.pairs, [config])
  const rightItems: LineMatchPair[] = useMemo(
    () => shuffleDifferentOrder(config.pairs, level * 97 + replaySeed * 37),
    [config, level, replaySeed],
  )

  useEffect(() => {
    setMatchedIds([])
    setSelected(null)
    setWrongIds(null)
    setMistakes(0)
    setFinished(false)
    setDrag(null)
    dragRef.current = null
  }, [level, replaySeed])

  const measureDots = useCallback(() => {
    const board = boardRef.current
    if (!board) return
    const boardRect = board.getBoundingClientRect()
    const left: Record<string, Point> = {}
    const right: Record<string, Point> = {}

    for (const pair of leftItems) {
      const el = leftDotRefs.current[pair.id]
      if (el) {
        const r = el.getBoundingClientRect()
        left[pair.id] = {
          x: r.left - boardRect.left + r.width / 2,
          y: r.top - boardRect.top + r.height / 2,
        }
      }
    }

    for (const pair of rightItems) {
      const el = rightDotRefs.current[pair.id]
      if (el) {
        const r = el.getBoundingClientRect()
        right[pair.id] = {
          x: r.left - boardRect.left + r.width / 2,
          y: r.top - boardRect.top + r.height / 2,
        }
      }
    }

    setDotCoords({ left, right })
  }, [leftItems, rightItems])

  useEffect(() => {
    const raf = window.requestAnimationFrame(measureDots)
    window.addEventListener('resize', measureDots)
    const observer = new ResizeObserver(measureDots)
    if (boardRef.current) observer.observe(boardRef.current)
    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', measureDots)
      observer.disconnect()
    }
  }, [measureDots, matchedIds.length])

  const currentStars = calculateStars(mistakes)

  const tryConnect = useCallback(
    (leftId: string, rightId: string) => {
      if (finished) return
      if (matchedIds.includes(leftId) || matchedIds.includes(rightId)) return

      if (leftId === rightId) {
        const pair = leftItems.find((p) => p.id === leftId)
        playCorrect()
        if (pair) {
          speakIndonesian(pair.kind === 'count' ? `Angka ${pair.label}` : pair.label)
        }
        setSelected(null)
        setWrongIds(null)
        setMatchedIds((prev) => {
          const next = prev.includes(leftId) ? prev : [...prev, leftId]
          if (next.length === leftItems.length) {
            const earned = calculateStars(mistakes)
            window.setTimeout(() => {
              playVictory()
              setFinished(true)
              onComplete(earned)
            }, 420)
          }
          return next
        })
      } else {
        playWrong()
        setMistakes((prev) => prev + 1)
        setWrongIds({ left: leftId, right: rightId })
        setSelected(null)
        window.setTimeout(() => setWrongIds(null), 460)
      }
    },
    [finished, leftItems, matchedIds, mistakes, onComplete],
  )

  const handleTapItem = useCallback(
    (side: 'left' | 'right', id: string) => {
      if (finished || matchedIds.includes(id)) return
      if (!selected) {
        setSelected({ side, id })
        return
      }
      if (selected.side === side) {
        setSelected(selected.id === id ? null : { side, id })
        return
      }
      if (side === 'right') {
        tryConnect(selected.id, id)
      } else {
        tryConnect(id, selected.id)
      }
    },
    [finished, matchedIds, selected, tryConnect],
  )

  useEffect(() => {
    if (!drag) return

    const handleMove = (e: PointerEvent) => {
      const curr = dragRef.current
      const board = boardRef.current
      if (!curr || !board) return

      const boardRect = board.getBoundingClientRect()
      const localX = e.clientX - boardRect.left
      const localY = e.clientY - boardRect.top
      const moved = curr.moved || Math.hypot(localX - curr.startX, localY - curr.startY) > 10

      const targetSide = curr.side === 'left' ? 'right' : 'left'
      let hoverOppositeId: string | null = null
      const els = document.elementsFromPoint(e.clientX, e.clientY)
      for (const el of els) {
        const sideAttr = el.getAttribute('data-line-side')
        const idAttr = el.getAttribute('data-line-id')
        if (sideAttr === targetSide && idAttr) {
          hoverOppositeId = idAttr
          break
        }
      }

      const next: ActiveDrag = {
        ...curr,
        currX: localX,
        currY: localY,
        moved,
        hoverOppositeId,
      }
      dragRef.current = next
      setDrag(next)
    }

    const handleUp = () => {
      const curr = dragRef.current
      dragRef.current = null
      setDrag(null)
      if (!curr) return

      if (!curr.moved) {
        handleTapItem(curr.side, curr.pairId)
        return
      }

      if (curr.hoverOppositeId) {
        if (curr.side === 'left') {
          tryConnect(curr.pairId, curr.hoverOppositeId)
        } else {
          tryConnect(curr.hoverOppositeId, curr.pairId)
        }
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
  }, [drag !== null, handleTapItem, tryConnect])

  const startLineDrag = (side: 'left' | 'right', pairId: string, e: React.PointerEvent) => {
    if (finished || matchedIds.includes(pairId)) return
    const board = boardRef.current
    if (!board) return
    e.preventDefault()
    playPop()

    const boardRect = board.getBoundingClientRect()
    const anchor = side === 'left' ? dotCoords.left[pairId] : dotCoords.right[pairId]
    const startX = anchor ? anchor.x : e.clientX - boardRect.left
    const startY = anchor ? anchor.y : e.clientY - boardRect.top

    const initial: ActiveDrag = {
      side,
      pairId,
      startX,
      startY,
      currX: e.clientX - boardRect.left,
      currY: e.clientY - boardRect.top,
      moved: false,
      hoverOppositeId: null,
    }
    dragRef.current = initial
    setDrag(initial)
  }

  const modeBadge =
    config.mode === 'count'
      ? { label: 'Matching Count', cls: 'bg-emerald-100 text-emerald-800 border-emerald-300' }
      : config.mode === 'shadow'
        ? { label: 'Matching Shadow', cls: 'bg-slate-800 text-white border-slate-900' }
        : { label: 'Campuran Count + Shadow', cls: 'bg-orange-100 text-orange-800 border-orange-300' }

  return (
    <div className="min-h-dvh bg-[#FFF9F0] safe-bottom flex flex-col">
      <ConfettiBurst active={finished} />

      <GameHeader
        title="Tarik Garis"
        level={level}
        maxLevel={10}
        currentStep={matchedIds.length}
        totalSteps={leftItems.length}
        currentStars={currentStars}
        soundEnabled={soundEnabled}
        onBack={onBack}
        onToggleSound={onToggleSound}
      />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 px-3 sm:px-4 py-4">
        <section className="rounded-3xl bg-white border-2 border-[#E7DEC8] p-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-800">
                {config.title}
              </h2>
              <span className={`rounded-lg border px-2 py-0.5 text-xs font-extrabold ${modeBadge.cls}`}>
                {modeBadge.label}
              </span>
            </div>
            <p className="mt-0.5 text-xs sm:text-sm font-semibold text-stone-500">
              {config.subtitle}
            </p>
          </div>

          <span className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-extrabold text-amber-800">
            Terhubung: {matchedIds.length} / {leftItems.length}
          </span>
        </section>

        {/* Interactive Line-Matching Board */}
        <section
          ref={boardRef}
          className="relative rounded-3xl bg-white border-2 border-[#E7DEC8] border-b-8 p-3 sm:p-6 select-none"
        >
          {/* SVG Overlay for Matched & Active Lines */}
          <svg
            className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
            aria-hidden="true"
          >
            {matchedIds.map((id, idx) => {
              const p1 = dotCoords.left[id]
              const p2 = dotCoords.right[id]
              if (!p1 || !p2) return null
              const color = LINE_COLORS[idx % LINE_COLORS.length]
              return (
                <path
                  key={id}
                  d={buildCurvePath(p1, p2)}
                  fill="none"
                  stroke={color}
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              )
            })}

            {drag && drag.moved && (
              <path
                d={buildCurvePath(
                  { x: drag.startX, y: drag.startY },
                  { x: drag.currX, y: drag.currY },
                )}
                fill="none"
                stroke="#F97316"
                strokeWidth="5"
                strokeDasharray="10 6"
                strokeLinecap="round"
              />
            )}
          </svg>

          <div className="relative z-20 grid grid-cols-[minmax(88px,1fr)_minmax(44px,0.55fr)_minmax(130px,1.35fr)] sm:grid-cols-[1fr_0.8fr_1.3fr] items-center gap-y-2.5 sm:gap-y-3">
            {/* Left Column */}
            <div className="flex flex-col gap-2.5 sm:gap-3">
              {leftItems.map((item) => {
                const matchIdx = matchedIds.indexOf(item.id)
                const isMatched = matchIdx !== -1
                const isSelected = selected?.side === 'left' && selected.id === item.id
                const isWrong = wrongIds?.left === item.id
                const isHovered = drag?.side === 'right' && drag.hoverOppositeId === item.id
                const dotColor = isMatched ? LINE_COLORS[matchIdx % LINE_COLORS.length] : undefined

                return (
                  <div
                    key={item.id}
                    data-line-side="left"
                    data-line-id={item.id}
                    onPointerDown={(e) => startLineDrag('left', item.id, e)}
                    style={{ touchAction: 'none' }}
                    className={`relative flex min-h-[68px] sm:min-h-[76px] items-center justify-between gap-2 rounded-2xl border-2 border-b-4 px-3 py-2 transition-all ${
                      isMatched
                        ? 'bg-emerald-50/90 border-emerald-400 cursor-default'
                        : isWrong
                          ? 'bg-rose-50 border-rose-400 animate-shake'
                          : isSelected || isHovered
                            ? 'bg-amber-50 border-orange-500 scale-[1.02] cursor-pointer'
                            : 'bg-[#FFFDF9] border-[#DECFAF] hover:bg-amber-50 cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    <div className="flex flex-1 items-center justify-center">
                      {item.kind === 'count' ? (
                        <span className="font-display text-3xl sm:text-4xl font-bold text-slate-800">
                          {item.count}
                        </span>
                      ) : (
                        item.objectId && (
                          <ObjectIllustration
                            id={item.objectId}
                            className="w-12 h-12 sm:w-14 sm:h-14"
                          />
                        )
                      )}
                    </div>

                    {/* Right Anchor Dot */}
                    <span
                      ref={(el) => {
                        leftDotRefs.current[item.id] = el
                      }}
                      style={dotColor ? { backgroundColor: dotColor, borderColor: dotColor } : undefined}
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-transform ${
                        isMatched
                          ? 'text-white'
                          : isSelected || isHovered
                            ? 'bg-orange-500 border-orange-700 scale-125'
                            : 'bg-slate-800 border-slate-900'
                      }`}
                    >
                      {isMatched && <Check className="h-3 w-3" strokeWidth={3.5} />}
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Middle Spacer for Lines */}
            <div aria-hidden="true" />

            {/* Right Column */}
            <div className="flex flex-col gap-2.5 sm:gap-3">
              {rightItems.map((item) => {
                const matchIdx = matchedIds.indexOf(item.id)
                const isMatched = matchIdx !== -1
                const isSelected = selected?.side === 'right' && selected.id === item.id
                const isWrong = wrongIds?.right === item.id
                const isHovered = drag?.side === 'left' && drag.hoverOppositeId === item.id
                const dotColor = isMatched ? LINE_COLORS[matchIdx % LINE_COLORS.length] : undefined

                return (
                  <div
                    key={item.id}
                    data-line-side="right"
                    data-line-id={item.id}
                    onPointerDown={(e) => startLineDrag('right', item.id, e)}
                    style={{ touchAction: 'none' }}
                    className={`relative flex min-h-[68px] sm:min-h-[76px] items-center justify-between gap-2 rounded-2xl border-2 border-b-4 px-2.5 sm:px-3 py-2 transition-all ${
                      isMatched
                        ? 'bg-emerald-50/90 border-emerald-400 cursor-default'
                        : isWrong
                          ? 'bg-rose-50 border-rose-400 animate-shake'
                          : isSelected || isHovered
                            ? 'bg-amber-50 border-orange-500 scale-[1.02] cursor-pointer'
                            : 'bg-[#FFFDF9] border-[#DECFAF] hover:bg-amber-50 cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    {/* Left Anchor Dot */}
                    <span
                      ref={(el) => {
                        rightDotRefs.current[item.id] = el
                      }}
                      style={dotColor ? { backgroundColor: dotColor, borderColor: dotColor } : undefined}
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-transform ${
                        isMatched
                          ? 'text-white'
                          : isSelected || isHovered
                            ? 'bg-orange-500 border-orange-700 scale-125'
                            : 'bg-slate-800 border-slate-900'
                      }`}
                    >
                      {isMatched && <Check className="h-3 w-3" strokeWidth={3.5} />}
                    </span>

                    <div className="flex flex-1 flex-wrap items-center justify-center gap-1">
                      {item.kind === 'count' && item.count && item.shapeId ? (
                        <div className="flex max-w-[140px] sm:max-w-[180px] flex-wrap items-center justify-center gap-1">
                          {Array.from({ length: item.count }, (_, idx) => (
                            <ShapeGlyph key={idx} shape={item.shapeId!} />
                          ))}
                        </div>
                      ) : (
                        item.objectId && (
                          <ObjectIllustration
                            id={item.objectId}
                            silhouette
                            className="w-12 h-12 sm:w-14 sm:h-14"
                          />
                        )
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      </main>

      {finished && (
        <RoundCompleteModal
          gameTitle="Tarik Garis"
          level={level}
          maxLevel={10}
          starsEarned={currentStars}
          onNextLevel={onNextLevel}
          onReplay={() => setReplaySeed((prev) => prev + 1)}
          onRoadmap={onBack}
        />
      )}
    </div>
  )
}
