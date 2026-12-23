import { ArrowLeft, Star, Volume2, VolumeX } from 'lucide-react'
import { DIFFICULTY_META } from '../data/gameData'
import { getDifficultyForLevel } from '../data/levelGenerator'
import { MAX_LEVEL } from '../types/game'
import { playPop } from '../utils/sound'

interface GameHeaderProps {
  title: string
  level: number
  maxLevel?: number
  currentStep: number
  totalSteps: number
  currentStars: number
  soundEnabled: boolean
  onBack: () => void
  onToggleSound: () => void
}

export function GameHeader({
  title,
  level,
  maxLevel = MAX_LEVEL,
  currentStep,
  totalSteps,
  currentStars,
  soundEnabled,
  onBack,
  onToggleSound,
}: GameHeaderProps) {
  const difficulty =
    maxLevel <= 10
      ? level <= 3
        ? 'mudah'
        : level <= 6
          ? 'sedang'
          : 'sulit'
      : getDifficultyForLevel(level)
  const diffMeta = DIFFICULTY_META[difficulty]
  const progressPct = Math.min(100, Math.round(((currentStep + 1) / totalSteps) * 100))

  return (
    <header className="safe-top sticky top-0 z-30 bg-[#FFF9F0]/95 backdrop-blur-xs border-b border-[#EADFCB] px-4 pb-3">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              playPop()
              onBack()
            }}
            aria-label="Kembali ke peta level"
            className="tactile-btn flex h-11 w-11 items-center justify-center rounded-2xl bg-white border-2 border-[#E2D6BE] border-b-4 text-slate-700 hover:bg-amber-50 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2.6} />
          </button>

          <div className="flex flex-col items-center min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-lg sm:text-xl font-bold text-slate-800 truncate">
                {title} • Lv {level}
              </h1>
              <span
                className={`rounded-lg border px-2 py-0.5 text-xs font-bold ${diffMeta.badgeClass}`}
              >
                {diffMeta.label}
              </span>
            </div>
            <p className="text-xs font-bold text-stone-500">
              {totalSteps > 1
                ? `Soal ${Math.min(currentStep + 1, totalSteps)} dari ${totalSteps}`
                : `Level ${level} dari ${maxLevel}`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div
              className="flex h-11 items-center gap-0.5 rounded-2xl bg-amber-100 border-2 border-amber-300 px-2.5"
              aria-label={`Target bintang saat ini: ${currentStars} dari 3`}
            >
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`h-4 w-4 ${
                    n <= currentStars ? 'fill-amber-500 text-amber-600' : 'text-amber-300'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Matikan suara' : 'Nyalakan suara'}
              className="tactile-btn flex h-11 w-11 items-center justify-center rounded-2xl bg-white border-2 border-[#E2D6BE] border-b-4 text-slate-700 hover:bg-sky-50 cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="h-5 w-5 text-sky-600" />
              ) : (
                <VolumeX className="h-5 w-5 text-stone-400" />
              )}
            </button>
          </div>
        </div>

        <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EFE5D1]">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </header>
  )
}
