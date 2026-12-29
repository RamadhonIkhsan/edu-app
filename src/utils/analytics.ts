import type { GameId } from '../types/game'

declare global {
  interface Window {
    gtag?: (
      command: 'event' | 'config' | 'js',
      target: string | Date,
      params?: Record<string, string | number | boolean>,
    ) => void
  }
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
