import { ArrowRight, Lightbulb, Volume2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { ConfettiBurst } from '../components/ConfettiBurst'
import { GameHeader } from '../components/GameHeader'
import { ObjectIllustration } from '../components/ObjectIllustration'
import { RoundCompleteModal } from '../components/RoundCompleteModal'
import { EDU_OBJECTS } from '../data/gameData'
import { generateAnimalSoundLevel } from '../data/levelGenerator'
import type { IllustrationId } from '../types/game'
import { playAnimalSound } from '../utils/animalAudio'
import {
  playCorrect,
  playPop,
  playVictory,
  playWrong,
  speakIndonesian,
} from '../utils/sound'

interface AnimalSoundGameProps {
  level: number
  soundEnabled: boolean
  onBack: () => void
  onNextLevel: () => void
  onToggleSound: () => void
  onComplete: (starsEarned: number) => void
}

function calculateStars(mistakes: number): number {
  if (mistakes === 0) return 3
  if (mistakes <= 2) return 2
  return 1
}

export function AnimalSoundGame({
  level,
  soundEnabled,
  onBack,
  onNextLevel,
  onToggleSound,
  onComplete,
}: AnimalSoundGameProps) {
  const questions = useMemo(() => generateAnimalSoundLevel(level), [level])
  const [roundIndex, setRoundIndex] = useState(0)
  const [status, setStatus] = useState<'playing' | 'correct'>('playing')
  const [wrongChoiceId, setWrongChoiceId] = useState<IllustrationId | null>(null)
  const [showClue, setShowClue] = useState(false)
  const [mistakes, setMistakes] = useState(0)
  const [finished, setFinished] = useState(false)
  const [isPlayingSound, setIsPlayingSound] = useState(false)

  useEffect(() => {
    setRoundIndex(0)
    setStatus('playing')
    setWrongChoiceId(null)
    setShowClue(false)
    setMistakes(0)
    setFinished(false)
  }, [level])

  const current = questions[roundIndex] ?? questions[0]
  const currentStars = calculateStars(mistakes)

  const triggerAnimalAudio = async (animalId: IllustrationId) => {
    setIsPlayingSound(true)
    const durationMs = await playAnimalSound(animalId)
    window.setTimeout(() => setIsPlayingSound(false), Math.max(450, durationMs))
  }

  useEffect(() => {
    if (!finished && status === 'playing') {
      const timer = window.setTimeout(() => {
        void triggerAnimalAudio(current.targetId)
      }, 240)
      return () => window.clearTimeout(timer)
    }
  }, [current, finished, status])

  const handleChoose = (choiceId: IllustrationId) => {
    if (status === 'correct' || finished) return
    if (choiceId === current.targetId) {
      setStatus('correct')
      setWrongChoiceId(null)
      playCorrect()
      speakIndonesian(`Benar! Ini adalah ${current.targetName}`)
    } else {
      setWrongChoiceId(choiceId)
      setMistakes((prev) => prev + 1)
      playWrong()
      window.setTimeout(() => setWrongChoiceId(null), 450)
    }
  }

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
      setWrongChoiceId(null)
      setShowClue(false)
    }
  }

  const handleReplay = () => {
    setFinished(false)
    setRoundIndex(0)
    setStatus('playing')
    setWrongChoiceId(null)
    setShowClue(false)
    setMistakes(0)
  }

  return (
    <div className="min-h-dvh bg-[#FFF9F0] safe-bottom flex flex-col">
      <ConfettiBurst active={status === 'correct'} />

      <GameHeader
        title="Tebak Suara Hewan"
        level={level}
        currentStep={roundIndex}
        totalSteps={questions.length}
        currentStars={currentStars}
        soundEnabled={soundEnabled}
        onBack={onBack}
        onToggleSound={onToggleSound}
      />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 py-5">
        {/* Speaker Prompt Card */}
        <section className="rounded-3xl bg-white border-2 border-[#E7DEC8] border-b-8 p-5 text-center">
          <div className="mx-auto flex flex-col items-center gap-3 max-w-lg">
            <button
              type="button"
              onClick={() => void triggerAnimalAudio(current.targetId)}
              className={`tactile-btn inline-flex items-center gap-3 rounded-3xl border-2 border-b-4 px-6 py-3.5 font-display text-lg font-bold text-white cursor-pointer transition-colors ${
                isPlayingSound
                  ? 'bg-emerald-500 border-emerald-700'
                  : 'bg-sky-500 border-sky-700 hover:bg-sky-600'
              }`}
            >
              <Volume2 className="h-6 w-6" />
              <span>{isPlayingSound ? 'Memutar Suara...' : 'Putar Suara Hewan'}</span>
            </button>

            {(!current.hideSoundText || status === 'correct') && (
              <p className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-2 font-display text-base sm:text-lg font-bold text-amber-900">
                {current.soundText}
              </p>
            )}

            {current.hideSoundText && status !== 'correct' && (
              <p className="text-xs font-extrabold uppercase tracking-wide text-orange-600">
                Mode Tantangan: Dengarkan baik-baik tanpa teks suara!
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2">
              {showClue ? (
                <p className="text-sm font-semibold text-stone-600">
                  Petunjuk: <span className="text-slate-800">{current.clue}</span>
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    playPop()
                    setShowClue(true)
                    speakIndonesian(current.clue)
                  }}
                  disabled={status === 'correct'}
                  className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-amber-100 border border-amber-300 px-3 py-1.5 text-xs font-extrabold text-amber-900 hover:bg-amber-200 disabled:opacity-50 cursor-pointer"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>Lihat Petunjuk</span>
                </button>
              )}
            </div>
          </div>

          {status === 'correct' && (
            <div className="animate-pop mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-50 border-2 border-emerald-300 px-4 py-3 text-left">
              <div>
                <p className="font-display text-base font-bold text-emerald-900">
                  Benar! Itu adalah {current.targetName}.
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

        {/* Animal Options Grid */}
        <section
          aria-label="Pilihan gambar hewan"
          className={`grid gap-3.5 ${
            current.options.length === 2
              ? 'grid-cols-2'
              : current.options.length === 3
                ? 'grid-cols-2 sm:grid-cols-3'
                : current.options.length === 4
                  ? 'grid-cols-2 sm:grid-cols-4'
                  : 'grid-cols-2 sm:grid-cols-3'
          }`}
        >
          {current.options.map((optId) => {
            const obj = EDU_OBJECTS[optId]
            const isCorrectPick = status === 'correct' && optId === current.targetId
            const isWrongPick = wrongChoiceId === optId

            return (
              <button
                key={optId}
                type="button"
                disabled={status === 'correct'}
                onClick={() => handleChoose(optId)}
                className={`tactile-btn flex flex-col items-center justify-center gap-2 rounded-3xl border-2 border-b-8 p-4 transition-all cursor-pointer ${
                  isCorrectPick
                    ? 'bg-emerald-50 border-emerald-500 animate-celebrate'
                    : isWrongPick
                      ? 'bg-rose-50 border-rose-400 animate-shake'
                      : 'bg-white border-[#DECFAF] hover:bg-amber-50'
                }`}
              >
                <div
                  className={`flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-2xl ${obj.accentBg}`}
                >
                  <ObjectIllustration id={optId} className="w-20 h-20 sm:w-24 sm:h-24" />
                </div>
                <span className="font-display text-base sm:text-lg font-bold text-slate-800">
                  {obj.name}
                </span>
              </button>
            )
          })}
        </section>
      </main>

      {finished && (
        <RoundCompleteModal
          gameTitle="Tebak Suara Hewan"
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
