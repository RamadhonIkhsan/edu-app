import type { GameId } from '../types/game'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (
      command: 'event' | 'config' | 'js',
      target: string | Date,
      params?: Record<string, string | number | boolean>,
    ) => void
  }
}

let initialized = false

export function initAnalytics(): void {
  if (initialized || typeof window === 'undefined') return
  const measurementId = (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim()
  if (!measurementId) return

  initialized = true
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args)
  }
  window.gtag('js', new Date())
  window.gtag('config', measurementId)

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
  document.head.appendChild(script)
}

export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>,
): void {
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', eventName, params)
    }
  } catch {
    // Ignore analytics errors when offline or blocked
  }
}

export function trackPwaLaunchStandalone(): void {
  trackEvent('pwa_launch_standalone', {
    display_mode: 'standalone',
  })
}

export function trackPwaInstallPromptShown(): void {
  trackEvent('pwa_install_prompt_shown')
}

export function trackPwaInstalled(method: 'prompt_accepted' | 'appinstalled_event'): void {
  trackEvent('pwa_installed', { method })
}

export function trackGameStarted(gameId: GameId, level: number): void {
  trackEvent('game_started', {
    game_id: gameId,
    level,
  })
}

export function trackLevelCompleted(gameId: GameId, level: number, stars: number): void {
  trackEvent('level_completed', {
    game_id: gameId,
    level,
    stars,
  })
}

export function trackSupportClicked(): void {
  trackEvent('support_clicked', {
    destination: 'trakteer',
  })
}
