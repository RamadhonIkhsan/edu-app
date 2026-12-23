import { Map, Star, Volume2, VolumeX } from 'lucide-react'
import { getMaxLevel, type GameId, type IllustrationId, type UserProgress } from '../types/game'
import { playPop } from '../utils/sound'
import { computeGameStars } from '../utils/storage'
import { InstallPwaBanner } from './InstallPwaBanner'
import { ObjectIllustration } from './ObjectIllustration'

interface HomeScreenProps {
  progress: UserProgress
  onOpenRoadmap: (gameId: GameId) => void
  onToggleSound: () => void
}

interface GameCardMeta {
  id: GameId
  title: string
  desc: string
  illustration: IllustrationId
  secondIllustration?: IllustrationId
  borderClass: string
  iconBgClass: string
  badgeClass: string
  barClass: string
  btnClass: string
}

const ALL_GAMES: GameCardMeta[] = [
  {
    id: 'susun-huruf',
    title: 'Susun Huruf',
    desc: 'Seret dan susun kartu huruf menjadi nama hewan, tumbuhan, atau buah.',
    illustration: 'kucing',
    borderClass: 'border-amber-300',
    iconBgClass: 'bg-amber-50 border-amber-200',
    badgeClass: 'bg-amber-50 border-amber-200 text-amber-800',
    barClass: 'bg-amber-500',
    btnClass: 'bg-orange-500 border-orange-700 hover:bg-orange-600',
  },
  {
    id: 'hitung-buah',
    title: 'Hitung Buah',
    desc: 'Tarik buah ke keranjang sesuai angka target, penjumlahan, hingga pengurangan.',
    illustration: 'apel',
    borderClass: 'border-emerald-300',
    iconBgClass: 'bg-emerald-50 border-emerald-200',
    badgeClass: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    barClass: 'bg-emerald-500',
    btnClass: 'bg-emerald-500 border-emerald-700 hover:bg-emerald-600',
  },
  {
    id: 'kelompokkan',
    title: 'Kelompokkan!',
    desc: 'Seret kartu hewan, buah, dan tumbuhan ke keranjang kategori yang tepat.',
    illustration: 'ikan',
    secondIllustration: 'bunga',
    borderClass: 'border-sky-300',
    iconBgClass: 'bg-sky-50 border-sky-200',
    badgeClass: 'bg-sky-50 border-sky-200 text-sky-800',
    barClass: 'bg-sky-500',
    btnClass: 'bg-sky-500 border-sky-700 hover:bg-sky-600',
  },
  {
    id: 'tebak-suara',
    title: 'Tebak Suara Hewan',
    desc: 'Dengarkan suara khas hewan lalu pilih gambar hewan yang cocok.',
    illustration: 'singa',
    borderClass: 'border-orange-300',
    iconBgClass: 'bg-orange-50 border-orange-200',
    badgeClass: 'bg-orange-50 border-orange-200 text-orange-800',
    barClass: 'bg-orange-500',
    btnClass: 'bg-orange-500 border-orange-700 hover:bg-orange-600',
  },
  {
    id: 'cocokkan-kartu',
    title: 'Cocokkan Pasangan',
    desc: 'Buka kartu memori dan temukan pasangan gambar atau gambar dan kata.',
    illustration: 'kelinci',
    borderClass: 'border-rose-300',
    iconBgClass: 'bg-rose-50 border-rose-200',
    badgeClass: 'bg-rose-50 border-rose-200 text-rose-800',
    barClass: 'bg-rose-500',
    btnClass: 'bg-rose-500 border-rose-700 hover:bg-rose-600',
  },
  {
    id: 'lengkapi-pola',
    title: 'Lengkapi Pola',
    desc: 'Amati urutan gambar lalu seret atau pilih objek pelengkap pola.',
    illustration: 'bunga',
    secondIllustration: 'daun',
    borderClass: 'border-amber-300',
    iconBgClass: 'bg-amber-50 border-amber-200',
    badgeClass: 'bg-amber-50 border-amber-200 text-amber-800',
    barClass: 'bg-amber-500',
    btnClass: 'bg-amber-500 border-amber-700 hover:bg-amber-600',
  },
  {
    id: 'tarik-garis',
    title: 'Tarik Garis',
    desc: 'Hubungkan angka dengan jumlah gambar dan cocokkan bayangan hitamnya.',
    illustration: 'mangga',
    borderClass: 'border-teal-300',
    iconBgClass: 'bg-teal-50 border-teal-200',
    badgeClass: 'bg-teal-50 border-teal-200 text-teal-800',
    barClass: 'bg-teal-500',
    btnClass: 'bg-teal-500 border-teal-700 hover:bg-teal-600',
  },
]

export function HomeScreen({ progress, onOpenRoadmap, onToggleSound }: HomeScreenProps) {
  return (
    <div className="min-h-dvh bg-[#FFF9F0] safe-bottom">
      <header className="safe-top sticky top-0 z-20 bg-[#FFF9F0]/95 backdrop-blur-xs border-b border-[#EADFCB] px-4 pb-3">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500 border-2 border-orange-700 border-b-4 font-display text-xl font-bold text-white">
              CE
            </div>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold leading-tight text-slate-800">
                CeriaEdu
              </h1>
              <p className="text-xs font-bold text-stone-500">Belajar Sambil Bermain</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className="flex h-11 items-center gap-1.5 rounded-2xl bg-amber-100 border-2 border-amber-300 px-3.5 font-display font-bold text-amber-800"
              aria-label={`Total bintang: ${progress.totalStars}`}
            >
              <Star className="h-4 w-4 fill-amber-500 text-amber-600" />
              <span>{progress.totalStars}</span>
            </div>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={progress.soundEnabled ? 'Matikan suara' : 'Nyalakan suara'}
              className="tactile-btn flex h-11 w-11 items-center justify-center rounded-2xl bg-white border-2 border-[#E2D6BE] border-b-4 text-slate-700 hover:bg-sky-50 cursor-pointer"
            >
              {progress.soundEnabled ? (
                <Volume2 className="h-5 w-5 text-sky-600" />
              ) : (
                <VolumeX className="h-5 w-5 text-stone-400" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-3.5 sm:px-4 pt-5 pb-10">
        <InstallPwaBanner />

        <section aria-labelledby="playable-games-heading" className="space-y-4">
          <div className="flex items-baseline justify-between px-0.5">
            <h2
              id="playable-games-heading"
              className="font-display text-lg sm:text-xl font-bold text-slate-800"
            >
              Pilih Kategori Permainan
            </h2>
            <span className="text-xs font-bold text-stone-500">{ALL_GAMES.length} Game Edukasi</span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {ALL_GAMES.map((game) => {
              const prog = progress.games[game.id]
              const maxLevel = getMaxLevel(game.id)
              const stars = computeGameStars(prog)
              const doneCount = Object.keys(prog.levelStars).length

              return (
                <article
                  key={game.id}
                  className={`flex flex-col justify-between rounded-2xl sm:rounded-3xl bg-white border-2 border-b-6 sm:border-b-8 p-3.5 sm:p-5 ${game.borderClass}`}
                >
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div
                        className={`flex h-14 sm:h-20 items-center justify-center gap-0.5 sm:gap-1 rounded-2xl border-2 p-1.5 sm:p-2 ${
                          game.secondIllustration ? 'w-18 sm:w-24' : 'w-14 sm:w-20'
                        } ${game.iconBgClass}`}
                      >
                        <ObjectIllustration
                          id={game.illustration}
                          className={
                            game.secondIllustration
                              ? 'w-7 h-7 sm:w-10 sm:h-10'
                              : 'w-11 h-11 sm:w-16 sm:h-16'
                          }
                        />
                        {game.secondIllustration && (
                          <ObjectIllustration
                            id={game.secondIllustration}
                            className="w-7 h-7 sm:w-10 sm:h-10"
                          />
                        )}
                      </div>

                      <div className="flex flex-col items-end gap-0.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg sm:rounded-xl border px-2 py-0.5 text-[11px] sm:text-xs font-bold ${game.badgeClass}`}
                        >
                          <Star className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-amber-400 text-amber-500" />
                          {stars}/{maxLevel * 3}
                        </span>
                        <span className="text-[11px] sm:text-xs font-bold text-stone-500">
                          Lv {prog.highestUnlocked}/{maxLevel}
                        </span>
                      </div>
                    </div>

                    <h3 className="mt-2.5 sm:mt-3 font-display text-base sm:text-xl font-bold text-slate-800 leading-snug">
                      {game.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm font-semibold text-stone-600 leading-relaxed">
                      {game.desc}
                    </p>

                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EFE5D1]">
                      <div
                        className={`h-full rounded-full ${game.barClass}`}
                        style={{ width: `${Math.round((doneCount / maxLevel) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      playPop()
                      onOpenRoadmap(game.id)
                    }}
                    className={`tactile-btn mt-3.5 sm:mt-4 inline-flex w-full items-center justify-center gap-1.5 sm:gap-2 rounded-xl sm:rounded-2xl border-2 border-b-4 px-3 py-2.5 font-display text-sm sm:text-base font-bold text-white cursor-pointer ${game.btnClass}`}
                  >
                    <Map className="h-4 w-4 shrink-0" />
                    <span>Pilih Level</span>
                  </button>
                </article>
              )
            })}
          </div>
        </section>
      </main>
    </div>
  )
}
