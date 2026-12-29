import { Check, Paintbrush } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { ConfettiBurst } from '../components/ConfettiBurst'
import { GameHeader } from '../components/GameHeader'
import { RoundCompleteModal } from '../components/RoundCompleteModal'
import { generateColorByNumberLevel } from '../data/creativeLevels'
import {
  playCorrect,
  playPop,
  playVictory,
  playWrong,
  speakIndonesian,
} from '../utils/sound'

interface ColorByNumberGameProps {
  level: number
  onBack: () => void
  onNextLevel: () => void
  onComplete: (starsEarned: number) => void
}

function calculateStars(mistakes: number): number {
  if (mistakes <= 1) return 3
  if (mistakes <= 3) return 2
  return 1
}

export function ColorByNumberGame({
  level,
  onBack,
  onNextLevel,
  onComplete,
}: ColorByNumberGameProps) {
  const config = useMemo(() => generateColorByNumberLevel(level), [level])
  const [filledIds, setFilledIds] = useState<string[]>([])
  const [selectedColorNum, setSelectedColorNum] = useState<number>(1)
  const [wrongRegionId, setWrongRegionId] = useState<string | null>(null)
  const [hintMsg, setHintMsg] = useState<string | null>(null)
  const [mistakes, setMistakes] = useState(0)
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    setFilledIds([])
    setSelectedColorNum(config.palette[0]?.num ?? 1)
    setWrongRegionId(null)
    setHintMsg(null)
    setMistakes(0)
    setFinished(false)
  }, [config])

  const paletteMap = useMemo(() => {
    const map = new Map<number, (typeof config.palette)[number]>()
    config.palette.forEach((p) => map.set(p.num, p))
    return map
  }, [config.palette])

  const isColorCompleted = (colorNum: number, currentFilled: string[]) =>
    config.regions
      .filter((r) => r.colorNum === colorNum)
      .every((r) => currentFilled.includes(r.id))

  const handleRegionTap = (regionId: string, expectedColorNum: number) => {
    if (finished || filledIds.includes(regionId)) return

    if (selectedColorNum === expectedColorNum) {
      playCorrect()
      setWrongRegionId(null)
      setHintMsg(null)

      const nextFilled = [...filledIds, regionId]
      setFilledIds(nextFilled)

      if (nextFilled.length === config.regions.length) {
        const earned = calculateStars(mistakes)
        window.setTimeout(() => {
          playVictory()
          speakIndonesian(`Indah sekali! Gambar ${config.title} selesai diwarnai`)
          setFinished(true)
          onComplete(earned)
        }, 420)
        return
      }

      // Auto-advance brush to next unfinished color if current color is complete
      if (isColorCompleted(selectedColorNum, nextFilled)) {
        const nextUnfinished = config.palette.find((p) => !isColorCompleted(p.num, nextFilled))
        if (nextUnfinished) {
          setSelectedColorNum(nextUnfinished.num)
        }
      }
    } else {
      playWrong()
      setMistakes((prev) => prev + 1)
      setWrongRegionId(regionId)
      const needed = paletteMap.get(expectedColorNum)
      setHintMsg(
        needed
          ? `Bidang ini cocok dengan warna nomor ${expectedColorNum} (${needed.name})!`
          : 'Coba pilih nomor warna yang sesuai ya!',
      )
      window.setTimeout(() => setWrongRegionId(null), 460)
    }
  }

  const handleReplay = () => {
    setFilledIds([])
    setSelectedColorNum(config.palette[0]?.num ?? 1)
    setWrongRegionId(null)
    setHintMsg(null)
    setMistakes(0)
    setFinished(false)
  }

  const currentStars = calculateStars(mistakes)

  return (
    <div className="min-h-dvh bg-[#FFF9F0] safe-bottom flex flex-col">
      <ConfettiBurst active={finished} />

      <GameHeader
        title="Mewarnai Angka"
        level={level}
        currentStep={filledIds.length}
        totalSteps={config.regions.length}
        currentStars={currentStars}
        onBack={onBack}
      />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-between gap-4 px-4 py-4">
        <section className="rounded-3xl bg-white border-2 border-[#E7DEC8] p-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-800">
                Warnai: {config.title}
              </h2>
              {config.mathMode && (
                <span className="rounded-lg bg-orange-100 border border-orange-300 px-2 py-0.5 text-xs font-extrabold text-orange-800">
                  Mode Hitung + Warna
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm font-semibold text-stone-500">
              {hintMsg ??
                (config.mathMode
                  ? 'Hitung angka di bidang gambar, pilih warna hasilnya, lalu ketuk bidangnya!'
                  : 'Pilih kuas warna di bawah lalu ketuk bidang gambar sesuai nomornya.')}
            </p>
          </div>
          <span className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-extrabold text-emerald-800">
            Bidang: {filledIds.length} / {config.regions.length}
          </span>
        </section>

        {/* Coloring Book SVG Canvas */}
        <section className="flex items-center justify-center rounded-3xl bg-white border-2 border-[#E7DEC8] border-b-8 p-4 sm:p-5">
          <svg
            viewBox="0 0 280 220"
            className="w-full max-w-[380px] h-auto select-none"
            role="img"
            aria-label={`Kanvas mewarnai ${config.title}`}
          >
            {config.regions.map((region) => {
              const isFilled = filledIds.includes(region.id)
              const isWrong = wrongRegionId === region.id
              const colorEntry = paletteMap.get(region.colorNum)
              const fillHex = isFilled
                ? (colorEntry?.hex ?? '#FACC15')
                : isWrong
                  ? '#FFE4E6'
                  : '#FFFFFF'

              return (
                <g
                  key={region.id}
                  onClick={() => handleRegionTap(region.id, region.colorNum)}
                  className={isFilled ? 'cursor-default' : 'cursor-pointer'}
                >
                  <path
                    d={region.path}
                    fill={fillHex}
                    stroke="#1E293B"
                    strokeWidth="3"
                    strokeLinejoin="round"
                    style={{ transition: 'fill 0.22s ease' }}
                  />
                  {!isFilled && (
                    <g pointerEvents="none">
                      <rect
                        x={region.labelX - (config.mathMode ? 17 : 12)}
                        y={region.labelY - 11}
                        width={config.mathMode ? 34 : 24}
                        height={22}
                        rx="8"
                        fill="#FFF9F0"
                        stroke="#94A3B8"
                        strokeWidth="1.5"
                      />
                      <text
                        x={region.labelX}
                        y={region.labelY + 4}
                        textAnchor="middle"
                        fontSize={config.mathMode ? '11' : '13'}
                        fontWeight="800"
                        fill="#1E293B"
                      >
                        {region.displayLabel}
                      </text>
                    </g>
                  )}
                </g>
              )
            })}
          </svg>
        </section>

        {/* Color Brush Palette */}
        <section
          aria-label="Palet warna"
          className="rounded-3xl bg-[#F6EFE2] border-2 border-[#E5D8BE] p-4"
        >
          <div className="mb-3 flex items-center justify-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-stone-500">
            <Paintbrush className="h-3.5 w-3.5" />
            <span>Pilih Kuas Warna</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {config.palette.map((entry) => {
              const isSelected = selectedColorNum === entry.num
              const done = isColorCompleted(entry.num, filledIds)

              return (
                <button
                  key={entry.num}
                  type="button"
                  disabled={done || finished}
                  onClick={() => {
                    playPop()
                    setSelectedColorNum(entry.num)
                    setHintMsg(null)
                  }}
                  className={`tactile-btn relative flex items-center gap-2 rounded-2xl border-2 border-b-4 px-3.5 py-2 transition-all ${
                    done
                      ? 'bg-stone-100 border-stone-300 opacity-55 cursor-default'
                      : isSelected
                        ? 'bg-white border-slate-800 -translate-y-1 shadow-md cursor-pointer'
                        : 'bg-white border-[#DECFAF] hover:bg-amber-50 cursor-pointer'
                  }`}
                >
                  <span
                    style={{ backgroundColor: entry.hex, borderColor: entry.stroke }}
                    className="flex h-8 w-8 items-center justify-center rounded-xl border-2 font-display text-sm font-bold text-white shadow-xs"
                  >
                    {done ? <Check className="h-4 w-4" strokeWidth={3} /> : entry.num}
                  </span>
                  <span className="font-display text-sm font-bold text-slate-800">
                    {entry.name}
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      </main>

      {finished && (
        <RoundCompleteModal
          gameTitle="Mewarnai Angka"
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
