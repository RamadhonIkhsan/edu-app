import { Download, Share, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  trackPwaInstalled,
  trackPwaInstallPromptShown,
  trackPwaLaunchStandalone,
} from '../utils/analytics'
import { playPop } from '../utils/sound'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  )
}

function isIosSafari(): boolean {
  if (typeof window === 'undefined') return false
  const ua = window.navigator.userAgent
  const isIos = /iPhone|iPad|iPod/i.test(ua)
  const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua)
  return isIos && isSafari
}

export function InstallPwaBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showIosTip, setShowIosTip] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [installed, setInstalled] = useState(() => isStandaloneMode())

  useEffect(() => {
    if (isStandaloneMode()) {
      setInstalled(true)
      trackPwaLaunchStandalone()
      return
    }

    if (isIosSafari()) {
      setShowIosTip(true)
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      trackPwaInstallPromptShown()
    }

    const handleInstalled = () => {
      setInstalled(true)
      setDeferredPrompt(null)
      setShowIosTip(false)
      trackPwaInstalled('appinstalled_event')
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    window.addEventListener('appinstalled', handleInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])

  if (installed || dismissed) return null
  if (!deferredPrompt && !showIosTip) return null

  const handleInstallClick = async () => {
    if (!deferredPrompt) return
    playPop()
    await deferredPrompt.prompt()
    const choice = await deferredPrompt.userChoice
    if (choice.outcome === 'accepted') {
      setInstalled(true)
      trackPwaInstalled('prompt_accepted')
    }
    setDeferredPrompt(null)
  }

  return (
    <div className="mb-4 rounded-2xl sm:rounded-3xl bg-white border-2 border-orange-300 border-b-4 p-3.5 sm:p-4 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
          {deferredPrompt ? <Download className="h-5 w-5" /> : <Share className="h-5 w-5" />}
        </div>
        <div className="min-w-0">
          <p className="font-display text-sm sm:text-base font-bold text-slate-800">
            Install CeriaEdu di HP
          </p>
          <p className="text-xs font-semibold text-stone-600">
            {deferredPrompt
              ? 'Bisa langsung main atau install aplikasi di HP.'
              : 'Ketuk ikon Bagikan di Safari, lalu pilih "Tambah ke Layar Utama".'}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {deferredPrompt && (
          <button
            type="button"
            onClick={() => void handleInstallClick()}
            className="tactile-btn rounded-xl bg-orange-500 border-2 border-orange-700 border-b-4 px-3.5 py-2 font-display text-xs sm:text-sm font-bold text-white hover:bg-orange-600 cursor-pointer"
          >
            Install
          </button>
        )}
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Tutup pemberitahuan install"
          className="flex h-9 w-9 items-center justify-center rounded-xl text-stone-400 hover:bg-stone-100 hover:text-stone-600 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
