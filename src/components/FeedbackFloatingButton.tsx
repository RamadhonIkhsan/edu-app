import { ExternalLink, MessageCircle, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { trackSupportClicked } from '../utils/analytics'
import { playPop } from '../utils/sound'

const SUPPORT_URL = 'https://trakteer.id/madonisme?quantity=1'

export function FeedbackFloatingButton() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={() => {
          playPop()
          setOpen(true)
        }}
        aria-label="Kirim pesan, kritik, saran, dan dukungan"
        className="tactile-btn fixed right-4 bottom-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-orange-500 border-2 border-orange-700 border-b-4 text-white shadow-lg hover:bg-orange-600 cursor-pointer"
        style={{ bottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
      >
        <MessageCircle className="h-6 w-6" strokeWidth={2.4} />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="feedback-popup-title"
          onClick={() => setOpen(false)}
        >
          <div
            className="animate-pop relative w-full max-w-sm rounded-3xl bg-white border-2 border-[#E5D8BE] border-b-8 p-6 text-center shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                playPop()
                setOpen(false)
              }}
              aria-label="Tutup popup"
              className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-xl text-stone-400 hover:bg-stone-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 border-2 border-orange-300 text-orange-600">
              <MessageCircle className="h-7 w-7" strokeWidth={2.4} />
            </div>

            <h2
              id="feedback-popup-title"
              className="font-display text-xl font-bold text-slate-800"
            >
              Pesan &amp; Dukungan
            </h2>

            <p className="mt-2 text-sm font-semibold text-stone-600 leading-relaxed">
              Sampaikan pesan, kritik, saran, request mode serta dukungan pada tombol berikut
            </p>

            <a
              href={SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                playPop()
                trackSupportClicked()
              }}
              className="tactile-btn mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 border-2 border-orange-700 border-b-4 px-5 py-3 font-display text-base font-bold text-white hover:bg-orange-600"
            >
              <span>Traktir Cendol</span>
              <ExternalLink className="h-4 w-4 shrink-0" />
            </a>
          </div>
        </div>
      )}
    </>
  )
}
