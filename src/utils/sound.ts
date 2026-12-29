let audioCtx: AudioContext | null = null
let clickAudioTemplate: HTMLAudioElement | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (AudioContextClass) {
      audioCtx = new AudioContextClass()
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    void audioCtx.resume()
  }
  return audioCtx
}

function getClickAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null
  if (!clickAudioTemplate) {
    clickAudioTemplate = new Audio(`${import.meta.env.BASE_URL}sfx-button-click.mp3`)
    clickAudioTemplate.preload = 'auto'
  }
  return clickAudioTemplate
}

export function isSoundEnabled(): boolean {
  return true
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.14,
  delay = 0,
): void {
  const ctx = getAudioContext()
  if (!ctx) return

  const start = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(frequency, start)

  gain.gain.setValueAtTime(0.001, start)
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)

  osc.start(start)
  osc.stop(start + duration + 0.02)
}

export function playPop(): void {
  const tpl = getClickAudio()
  if (!tpl) {
    playTone(520, 0.08, 'triangle', 0.12)
    return
  }

  try {
    const instance = tpl.cloneNode(true) as HTMLAudioElement
    instance.volume = 0.85
    void instance.play().catch(() => {
      playTone(520, 0.08, 'triangle', 0.12)
    })
  } catch {
    playTone(520, 0.08, 'triangle', 0.12)
  }
}

export function playSnap(): void {
  playTone(660, 0.09, 'sine', 0.14)
  playTone(880, 0.08, 'sine', 0.1, 0.04)
}

export function playWrong(): void {
  playTone(230, 0.14, 'sawtooth', 0.09)
  playTone(180, 0.18, 'sawtooth', 0.08, 0.11)
}

export function playCorrect(): void {
  playTone(523.25, 0.12, 'triangle', 0.14, 0)
  playTone(659.25, 0.12, 'triangle', 0.14, 0.09)
  playTone(783.99, 0.22, 'triangle', 0.16, 0.18)
}

export function playVictory(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5]
  notes.forEach((freq, idx) => {
    playTone(freq, idx === notes.length - 1 ? 0.35 : 0.14, 'triangle', 0.15, idx * 0.1)
  })
}

export function speakIndonesian(text: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return

  try {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'id-ID'
    utterance.rate = 0.88
    utterance.pitch = 1.08

    const voices = window.speechSynthesis.getVoices()
    const idVoice = voices.find((v) => v.lang.toLowerCase().startsWith('id'))
    if (idVoice) {
      utterance.voice = idVoice
    }
    window.speechSynthesis.speak(utterance)
  } catch {
    // Ignore speech synthesis errors on unsupported WebViews
  }
}
