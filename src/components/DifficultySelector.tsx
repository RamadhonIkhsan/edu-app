import { DIFFICULTY_META } from '../data/gameData'
import type { Difficulty } from '../types/game'
import { playPop } from '../utils/sound'

interface DifficultySelectorProps {
  value: Difficulty
  onChange: (difficulty: Difficulty) => void
  compact?: boolean
}

const LEVELS: Difficulty[] = ['mudah', 'sedang', 'sulit']

export function DifficultySelector({ value, onChange, compact = false }: DifficultySelectorProps) {
  return (
    <div
      className="inline-flex rounded-2xl bg-[#F3EAD8] p-1 border border-[#E5D8BE]"
      role="tablist"
      aria-label="Pilih tingkat kesulitan"
    >
      {LEVELS.map((level) => {
        const meta = DIFFICULTY_META[level]
        const active = value === level
        return (
          <button
            key={level}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => {
              playPop()
              onChange(level)
            }}
            className={`tactile-btn font-display rounded-xl font-semibold transition-colors cursor-pointer ${
              compact ? 'px-3 py-1.5 text-sm' : 'px-4 py-2 text-sm sm:text-base'
            } ${
              active
                ? `${meta.activeClass} border-b-2 shadow-xs`
                : 'text-stone-700 hover:bg-white/60'
            }`}
          >
            {meta.label}
          </button>
        )
      })}
    </div>
  )
}
