import { ArrowLeft, Lock, Play, Star, Volume2, VolumeX } from 'lucide-react'
import {
  getMaxLevel,
  type GameId,
  type GameLevelProgress,
  type IllustrationId,
} from '../types/game'
import { playPop } from '../utils/sound'
import { computeGameStars } from '../utils/storage'
import { ObjectIllustration } from './ObjectIllustration'

interface LevelRoadmapScreenProps {
  gameId: GameId
  gameProgress: GameLevelProgress
  soundEnabled: boolean
  onBack: () => void
  onSelectLevel: (level: number) => void
  onToggleSound: () => void
}

const GAME_META: Record<
  GameId,
  {
    title: string
    subtitle: string
    illustration: IllustrationId
    zoneNotes: [string, string, string]
  }
> = {
  'susun-huruf': {
    title: 'Susun Huruf',
    subtitle: 'Susun huruf menjadi nama hewan, tumbuhan & buah',
    illustration: 'kucing',
    zoneNotes: [
      'Kata pendek 4–5 huruf, tanpa atau sedikit huruf pengecoh',
      'Kata 5–7 huruf dengan tambahan 2 huruf pengecoh',
      'Kata panjang 6–8 huruf dengan 3–4 huruf pengecoh',
    ],
  },
  'hitung-buah': {
    title: 'Hitung Buah',
    subtitle: 'Tarik buah ke keranjang sesuai target hitungan',
    illustration: 'apel',
    zoneNotes: [
      'Berhitung langsung 1–6 buah & penjumlahan awal',
      'Penjumlahan sedang & pengurangan dasar',
      'Soal penjumlahan & pengurangan hingga 12 buah',
    ],
  },
  kelompokkan: {
    title: 'Kelompokkan!',
    subtitle: 'Kelompokkan kartu objek ke kategori yang tepat',
    illustration: 'ikan',
    zoneNotes: [
      '2 kategori dasar (Hewan vs Tumbuhan / Buah), 4–6 kartu',
      '2 kategori spesifik (Darat vs Air / Buah vs Sayur), 6–8 kartu',
      '3 kategori sekaligus dengan 8–10 kartu objek',
    ],
  },
  'tebak-suara': {
    title: 'Tebak Suara Hewan',
    subtitle: 'Dengarkan suara khas hewan lalu pilih gambarnya',
    illustration: 'singa',
    zoneNotes: [
      '2–3 pilihan gambar hewan dengan teks bunyi suara',
      '4 pilihan gambar hewan untuk melatih ketelitian',
      '4–6 pilihan hewan tanpa teks suara (fokus mendengarkan)',
    ],
  },
  'cocokkan-kartu': {
    title: 'Cocokkan Pasangan',
    subtitle: 'Buka kartu dan temukan semua pasangan yang cocok',
    illustration: 'kelinci',
    zoneNotes: [
      'Cocokkan gambar dengan gambar yang sama (3–4 pasang)',
      'Cocokkan gambar dengan nama katanya (4–6 pasang)',
      'Tantangan memori gambar & kata (6–8 pasang kartu)',
    ],
  },
  'lengkapi-pola': {
    title: 'Lengkapi Pola',
    subtitle: 'Amati urutan gambar dan isi bagian pola yang kosong',
    illustration: 'bunga',
    zoneNotes: [
      'Pola selang-seling sederhana (A-B-A-B) dengan 3 pilihan',
      'Pola ganda & 3 objek (A-A-B, A-B-B, A-B-C) dengan 4 pilihan',
      'Pola 4 objek & slot kosong di tengah urutan pola',
    ],
  },
  'tarik-garis': {
    title: 'Tarik Garis',
    subtitle: 'Hubungkan angka dengan jumlah gambar & cocokkan bayangan hitam',
    illustration: 'mangga',
    zoneNotes: [
      'Matching Count: tarik garis angka 1–6 ke jumlah bentuk yang tepat',
      'Matching Shadow: cocokkan gambar buah, hewan & tumbuhan ke bayangan hitamnya',
      'Mode Campuran: gabungkan Matching Count (1–9) + Matching Shadow sekaligus',
    ],
  },
}

const ZONES_50 = [
  {
    id: 'mudah',
    title: 'Zona 1 • Pemula (Mudah)',
    range: [1, 15] as const,
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    ringClass: 'border-emerald-300 bg-emerald-50/70',
  },
  {
    id: 'sedang',
    title: 'Zona 2 • Petualang (Sedang)',
    range: [16, 35] as const,
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
    ringClass: 'border-amber-300 bg-amber-50/70',
  },
  {
    id: 'sulit',
    title: 'Zona 3 • Juara (Sulit)',
    range: [36, 50] as const,
    badgeClass: 'bg-orange-100 text-orange-800 border-orange-300',
    ringClass: 'border-orange-300 bg-orange-50/70',
  },
]

const ZONES_10 = [
  {
    id: 'mudah',
    title: 'Zona 1 • Matching Count',
    range: [1, 3] as const,
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    ringClass: 'border-emerald-300 bg-emerald-50/70',
  },
  {
    id: 'sedang',
    title: 'Zona 2 • Matching Shadow',
    range: [4, 6] as const,
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
    ringClass: 'border-amber-300 bg-amber-50/70',
  },
  {
    id: 'sulit',
    title: 'Zona 3 • Campuran Count + Shadow',
    range: [7, 10] as const,
    badgeClass: 'bg-orange-100 text-orange-800 border-orange-300',
    ringClass: 'border-orange-300 bg-orange-50/70',
  },
]

export function LevelRoadmapScreen({
  gameId,
  gameProgress,
  soundEnabled,
  onBack,
  onSelectLevel,
  onToggleSound,
}: LevelRoadmapScreenProps) {
  const meta = GAME_META[gameId]
  const maxLevel = getMaxLevel(gameId)
  const zones = maxLevel <= 10 ? ZONES_10 : ZONES_50
  const totalGameStars = computeGameStars(gameProgress)
  const completedCount = Object.keys(gameProgress.levelStars).length
  const progressPct = Math.round((completedCount / maxLevel) * 100)

  return (
    <div className="min-h-dvh bg-[#FFF9F0] safe-bottom">
      <header className="safe-top sticky top-0 z-30 bg-[#FFF9F0]/95 backdrop-blur-xs border-b border-[#EADFCB] px-4 pb-3">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              playPop()
              onBack()
            }}
            aria-label="Kembali ke beranda"
            className="tactile-btn flex h-11 w-11 items-center justify-center rounded-2xl bg-white border-2 border-[#E2D6BE] border-b-4 text-slate-700 hover:bg-amber-50 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2.6} />
          </button>

          <div className="min-w-0 text-center">
            <h1 className="font-display text-lg sm:text-xl font-bold text-slate-800 truncate">
              Peta Level • {meta.title}
            </h1>
            <p className="text-xs font-bold text-stone-500">
              {completedCount} dari {maxLevel} level selesai
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div
              className="flex h-11 items-center gap-1.5 rounded-2xl bg-amber-100 border-2 border-amber-300 px-3 font-display text-sm font-bold text-amber-800"
              aria-label={`Bintang terkumpul: ${totalGameStars} dari ${maxLevel * 3}`}
            >
              <Star className="h-4 w-4 fill-amber-500 text-amber-600" />
              <span>
                {totalGameStars}/{maxLevel * 3}
              </span>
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
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-5 pb-12 space-y-6">
        {/* Summary & Continue Next Level Banner */}
        <section className="rounded-3xl bg-white border-2 border-[#E7DEC8] border-b-8 p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 w-full sm:w-auto">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-amber-50 border-2 border-amber-200 p-2">
                <ObjectIllustration id={meta.illustration} className="w-14 h-14" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display text-base sm:text-lg font-bold text-slate-800">
                  {meta.subtitle}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#EFE5D1]">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-extrabold text-stone-600">{progressPct}%</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playPop()
                onSelectLevel(gameProgress.highestUnlocked)
              }}
              className="tactile-btn inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-2xl bg-orange-500 border-2 border-orange-700 border-b-4 px-5 py-3 font-display text-base font-bold text-white hover:bg-orange-600 cursor-pointer"
            >
              <Play className="h-5 w-5 fill-current" />
              <span>Lanjut Level {gameProgress.highestUnlocked}</span>
            </button>
          </div>
        </section>

        {/* Roadmap Zones */}
        {zones.map((zone, zoneIdx) => {
          const [start, end] = zone.range
          const levels = Array.from({ length: end - start + 1 }, (_, i) => start + i)
          const zoneStars = levels.reduce(
            (sum, lvl) => sum + (gameProgress.levelStars[lvl] ?? 0),
            0,
          )
          const zoneMaxStars = levels.length * 3

          return (
            <section
              key={zone.id}
              aria-labelledby={`zone-${zone.id}`}
              className={`rounded-3xl border-2 p-4 sm:p-5 ${zone.ringClass}`}
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id={`zone-${zone.id}`}
                      className="font-display text-lg font-bold text-slate-800"
                    >
                      {zone.title}
                    </h2>
                    <span
                      className={`rounded-lg border px-2 py-0.5 text-xs font-extrabold ${zone.badgeClass}`}
                    >
                      Lv {start}–{end}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs sm:text-sm font-semibold text-stone-600">
                    {meta.zoneNotes[zoneIdx]}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1 rounded-xl bg-white/90 border border-[#E5D8BE] px-3 py-1 text-xs font-extrabold text-amber-800">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                  {zoneStars}/{zoneMaxStars}
                </span>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2.5 sm:gap-3">
                {levels.map((lvl) => {
                  const earned = gameProgress.levelStars[lvl] ?? 0
                  const isUnlocked = lvl <= gameProgress.highestUnlocked
                  const isCurrent = lvl === gameProgress.highestUnlocked && earned === 0
                  const isCompleted = earned > 0

                  return (
                    <button
                      key={lvl}
                      type="button"
                      disabled={!isUnlocked}
                      onClick={() => {
                        if (!isUnlocked) return
                        playPop()
                        onSelectLevel(lvl)
                      }}
                      aria-label={
                        !isUnlocked
                          ? `Level ${lvl} terkunci`
                          : isCompleted
                            ? `Level ${lvl}, ${earned} dari 3 bintang, ketuk untuk main`
                            : `Level ${lvl} terbuka, ketuk untuk mulai`
                      }
                      className={`tactile-btn relative flex flex-col items-center justify-center rounded-2xl border-2 border-b-4 py-2.5 px-1.5 transition-all ${
                        !isUnlocked
                          ? 'bg-[#EFE7D7] border-[#DDD1BA] text-stone-400 cursor-not-allowed'
                          : isCurrent
                            ? 'bg-orange-500 border-orange-700 text-white shadow-sm cursor-pointer hover:bg-orange-600'
                            : 'bg-white border-[#DECFAF] text-slate-800 cursor-pointer hover:bg-amber-50'
                      }`}
                    >
                      {!isUnlocked ? (
                        <>
                          <Lock className="h-4 w-4 text-stone-400 mb-0.5" />
                          <span className="font-display text-sm font-bold">{lvl}</span>
                        </>
                      ) : (
                        <>
                          <span className="font-display text-lg sm:text-xl font-bold leading-none">
                            {lvl}
                          </span>
                          <div className="mt-1.5 flex items-center gap-0.5" aria-hidden="true">
                            {[1, 2, 3].map((starNum) => (
                              <Star
                                key={starNum}
                                className={`h-3.5 w-3.5 ${
                                  starNum <= earned
                                    ? 'fill-amber-400 text-amber-500'
                                    : isCurrent
                                      ? 'text-orange-200'
                                      : 'text-stone-300'
                                }`}
                              />
                            ))}
                          </div>
                        </>
                      )}
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })}
      </main>
    </div>
  )
}
