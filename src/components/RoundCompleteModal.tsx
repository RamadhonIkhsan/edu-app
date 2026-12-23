import { ArrowRight, Map, RotateCcw, Star, Trophy } from 'lucide-react'
import { MAX_LEVEL } from '../types/game'
import { playPop } from '../utils/sound'

interface RoundCompleteModalProps {
  gameTitle: string
  level: number
  maxLevel?: number
  starsEarned: number
  onNextLevel: () => void
  onReplay: () => void
  onRoadmap: () => void
}

export function RoundCompleteModal({
  gameTitle,
  level,
  maxLevel = MAX_LEVEL,
  starsEarned,
  onNextLevel,
  onReplay,
  onRoadmap,
}: RoundCompleteModalProps) {
  const hasNext = level < maxLevel

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="round-complete-title"
    >
      <div className="animate-pop w-full max-w-md rounded-3xl bg-white border-2 border-[#E5D8BE] border-b-8 p-6 text-center shadow-xl">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 border-2 border-amber-300 text-amber-600">
          <Trophy className="h-9 w-9" strokeWidth={2.3} />
        </div>

        <h2
          id="round-complete-title"
          className="font-display text-2xl font-bold text-slate-800"
        >
          {hasNext ? `Level ${level} Selesai!` : `Selamat! Semua ${maxLevel} Level Tamat!`}
        </h2>
        <p className="mt-1 text-sm font-semibold text-stone-600">
          Kamu hebat di <span className="text-slate-800">{gameTitle}</span>.
        </p>

        {/* 3-Star Rating Display */}
        <div className="my-5 flex flex-col items-center justify-center gap-2 rounded-2xl bg-[#FFF9F0] border border-[#EADFCB] py-4">
          <div className="flex items-center gap-2">
            {[1, 2, 3].map((num) => (
              <Star
                key={num}
                className={`h-10 w-10 transition-transform ${
                  num <= starsEarned
                    ? 'fill-amber-400 text-amber-500 scale-105'
                    : 'text-stone-300'
                }`}
              />
            ))}
          </div>
          <p className="font-display text-sm font-bold text-amber-800">
            {starsEarned === 3
              ? 'Sempurna! 3 Bintang'
              : starsEarned === 2
                ? 'Bagus! 2 Bintang'
                : 'Berhasil! 1 Bintang'}
          </p>
        </div>

        <div className="space-y-2.5">
          {hasNext && (
            <button
              type="button"
              onClick={() => {
                playPop()
                onNextLevel()
              }}
              className="tactile-btn flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 border-2 border-emerald-700 border-b-4 px-4 py-3 font-display text-base font-bold text-white hover:bg-emerald-600 cursor-pointer"
            >
              <span>Lanjut ke Level {level + 1}</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                playPop()
                onRoadmap()
              }}
              className="tactile-btn flex items-center justify-center gap-2 rounded-2xl bg-stone-100 border-2 border-stone-300 border-b-4 px-4 py-2.5 font-display text-sm font-bold text-slate-700 hover:bg-stone-200 cursor-pointer"
            >
              <Map className="h-4 w-4" />
              <span>Peta Level</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playPop()
                onReplay()
              }}
              className="tactile-btn flex items-center justify-center gap-2 rounded-2xl bg-amber-100 border-2 border-amber-300 border-b-4 px-4 py-2.5 font-display text-sm font-bold text-amber-900 hover:bg-amber-200 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Ulangi</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
