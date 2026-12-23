import type { IllustrationId } from '../types/game'
import { isSoundEnabled } from './sound'

let animalAudioCtx: AudioContext | null = null
let activeAudioEl: HTMLAudioElement | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!animalAudioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (Ctor) animalAudioCtx = new Ctor()
  }
  if (animalAudioCtx && animalAudioCtx.state === 'suspended') {
    void animalAudioCtx.resume()
  }
  return animalAudioCtx
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate
  const length = Math.floor(sampleRate * durationSec)
  const buffer = ctx.createBuffer(1, length, sampleRate)
  const data = buffer.getChannelData(0)
  let lastOut = 0
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1
    // Pink-ish smoothing for warmer natural texture
    data[i] = (lastOut + 0.08 * white) / 1.08
    lastOut = data[i]
    data[i] *= 2.8
  }
  return buffer
}

function synthLionRoar(ctx: AudioContext): number {
  const now = ctx.currentTime
  const dur = 1.25

  // Low guttural vocal cord oscillator
  const osc = ctx.createOscillator()
  osc.type = 'sawtooth'
  osc.frequency.setValueAtTime(105, now)
  osc.frequency.exponentialRampToValueAtTime(145, now + 0.28)
  osc.frequency.exponentialRampToValueAtTime(72, now + dur)

  // Growl amplitude modulation (~26 Hz throat rattle)
  const lfo = ctx.createOscillator()
  lfo.type = 'sine'
  lfo.frequency.setValueAtTime(26, now)
  const lfoGain = ctx.createGain()
  lfoGain.gain.setValueAtTime(0.35, now)

  const vocalFilter = ctx.createBiquadFilter()
  vocalFilter.type = 'bandpass'
  vocalFilter.frequency.setValueAtTime(340, now)
  vocalFilter.frequency.exponentialRampToValueAtTime(520, now + 0.3)
  vocalFilter.frequency.exponentialRampToValueAtTime(210, now + dur)
  vocalFilter.Q.value = 1.8

  const vocalGain = ctx.createGain()
  vocalGain.gain.setValueAtTime(0.001, now)
  vocalGain.gain.linearRampToValueAtTime(0.32, now + 0.16)
  vocalGain.gain.setValueAtTime(0.28, now + 0.55)
  vocalGain.gain.exponentialRampToValueAtTime(0.001, now + dur)

  lfo.connect(lfoGain)
  lfoGain.connect(vocalGain.gain)
  osc.connect(vocalFilter)
  vocalFilter.connect(vocalGain)
  vocalGain.connect(ctx.destination)

  // Breath / roar air noise layer
  const noise = ctx.createBufferSource()
  noise.buffer = createNoiseBuffer(ctx, dur)
  const noiseFilter = ctx.createBiquadFilter()
  noiseFilter.type = 'bandpass'
  noiseFilter.frequency.setValueAtTime(420, now)
  noiseFilter.frequency.exponentialRampToValueAtTime(240, now + dur)
  noiseFilter.Q.value = 1.2
  const noiseGain = ctx.createGain()
  noiseGain.gain.setValueAtTime(0.001, now)
  noiseGain.gain.linearRampToValueAtTime(0.28, now + 0.2)
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + dur)

  noise.connect(noiseFilter)
  noiseFilter.connect(noiseGain)
  noiseGain.connect(ctx.destination)

  osc.start(now)
  lfo.start(now)
  noise.start(now)
  osc.stop(now + dur + 0.05)
  lfo.stop(now + dur + 0.05)
  noise.stop(now + dur + 0.05)
  return dur * 1000
}

function synthCatMeow(ctx: AudioContext): number {
  const now = ctx.currentTime
  const playOne = (offset: number, dur: number, pitchScale: number) => {
    const start = now + offset
    const osc = ctx.createOscillator()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(460 * pitchScale, start)
    osc.frequency.exponentialRampToValueAtTime(740 * pitchScale, start + dur * 0.35)
    osc.frequency.exponentialRampToValueAtTime(390 * pitchScale, start + dur)

    const formant = ctx.createBiquadFilter()
    formant.type = 'bandpass'
    formant.frequency.setValueAtTime(1100, start)
    formant.frequency.exponentialRampToValueAtTime(1950, start + dur * 0.35)
    formant.frequency.exponentialRampToValueAtTime(850, start + dur)
    formant.Q.value = 3.2

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, start)
    gain.gain.linearRampToValueAtTime(0.28, start + 0.08)
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur)

    osc.connect(formant)
    formant.connect(gain)
    gain.connect(ctx.destination)
    osc.start(start)
    osc.stop(start + dur + 0.04)
  }

  playOne(0, 0.52, 1)
  playOne(0.62, 0.56, 0.94)
  return 1220
}

function synthCowMoo(ctx: AudioContext): number {
  const now = ctx.currentTime
  const dur = 1.25
  const osc = ctx.createOscillator()
  osc.type = 'sawtooth'
  osc.frequency.setValueAtTime(128, now)
  osc.frequency.linearRampToValueAtTime(152, now + 0.35)
  osc.frequency.linearRampToValueAtTime(118, now + dur)

  const vibrato = ctx.createOscillator()
  vibrato.frequency.value = 4.8
  const vibGain = ctx.createGain()
  vibGain.gain.value = 4
  vibrato.connect(vibGain)
  vibGain.connect(osc.frequency)

  const f1 = ctx.createBiquadFilter()
  f1.type = 'bandpass'
  f1.frequency.setValueAtTime(360, now)
  f1.frequency.linearRampToValueAtTime(480, now + 0.4)
  f1.frequency.linearRampToValueAtTime(310, now + dur)
  f1.Q.value = 2.6

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.001, now)
  gain.gain.linearRampToValueAtTime(0.32, now + 0.18)
  gain.gain.setValueAtTime(0.28, now + 0.85)
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur)

  osc.connect(f1)
  f1.connect(gain)
  gain.connect(ctx.destination)

  osc.start(now)
  vibrato.start(now)
  osc.stop(now + dur + 0.04)
  vibrato.stop(now + dur + 0.04)
  return dur * 1000
}

function synthDuckQuack(ctx: AudioContext): number {
  const now = ctx.currentTime
  const offsets = [0, 0.24, 0.48]
  offsets.forEach((off, idx) => {
    const start = now + off
    const dur = 0.16
    const osc = ctx.createOscillator()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(idx === 1 ? 350 : 320, start)
    osc.frequency.exponentialRampToValueAtTime(220, start + dur)

    const nasal = ctx.createBiquadFilter()
    nasal.type = 'bandpass'
    nasal.frequency.setValueAtTime(1280, start)
    nasal.frequency.exponentialRampToValueAtTime(860, start + dur)
    nasal.Q.value = 5.5

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, start)
    gain.gain.linearRampToValueAtTime(0.34, start + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur)

    osc.connect(nasal)
    nasal.connect(gain)
    gain.connect(ctx.destination)
    osc.start(start)
    osc.stop(start + dur + 0.03)
  })
  return 720
}

function synthElephantTrumpet(ctx: AudioContext): number {
  const now = ctx.currentTime
  const dur = 0.95
  const osc = ctx.createOscillator()
  osc.type = 'sawtooth'
  osc.frequency.setValueAtTime(220, now)
  osc.frequency.exponentialRampToValueAtTime(620, now + 0.22)
  osc.frequency.exponentialRampToValueAtTime(490, now + 0.7)
  osc.frequency.exponentialRampToValueAtTime(340, now + dur)

  const vib = ctx.createOscillator()
  vib.frequency.value = 15
  const vibGain = ctx.createGain()
  vibGain.gain.value = 14
  vib.connect(vibGain)
  vibGain.connect(osc.frequency)

  const brass = ctx.createBiquadFilter()
  brass.type = 'bandpass'
  brass.frequency.setValueAtTime(900, now)
  brass.frequency.exponentialRampToValueAtTime(1850, now + 0.25)
  brass.frequency.exponentialRampToValueAtTime(1100, now + dur)
  brass.Q.value = 2.4

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.001, now)
  gain.gain.linearRampToValueAtTime(0.3, now + 0.09)
  gain.gain.setValueAtTime(0.25, now + 0.65)
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur)

  osc.connect(brass)
  brass.connect(gain)
  gain.connect(ctx.destination)

  osc.start(now)
  vib.start(now)
  osc.stop(now + dur + 0.04)
  vib.stop(now + dur + 0.04)
  return dur * 1000
}

function synthBubbles(ctx: AudioContext, count = 6): number {
  const now = ctx.currentTime
  for (let i = 0; i < count; i++) {
    const start = now + i * 0.11
    const base = 300 + (i % 3) * 110
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(base, start)
    osc.frequency.exponentialRampToValueAtTime(base * 2.3, start + 0.085)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, start)
    gain.gain.linearRampToValueAtTime(0.22, start + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.09)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(start)
    osc.stop(start + 0.1)
  }
  return count * 110 + 120
}

function synthWhaleSong(ctx: AudioContext): number {
  const now = ctx.currentTime
  const dur = 1.35
  const osc = ctx.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(180, now)
  osc.frequency.exponentialRampToValueAtTime(340, now + 0.55)
  osc.frequency.exponentialRampToValueAtTime(140, now + dur)

  const osc2 = ctx.createOscillator()
  osc2.type = 'triangle'
  osc2.frequency.setValueAtTime(360, now)
  osc2.frequency.exponentialRampToValueAtTime(680, now + 0.55)
  osc2.frequency.exponentialRampToValueAtTime(280, now + dur)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.001, now)
  gain.gain.linearRampToValueAtTime(0.24, now + 0.25)
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur)

  const gain2 = ctx.createGain()
  gain2.gain.value = 0.06

  osc.connect(gain)
  osc2.connect(gain2)
  gain2.connect(gain)
  gain.connect(ctx.destination)

  osc.start(now)
  osc2.start(now)
  osc.stop(now + dur + 0.04)
  osc2.stop(now + dur + 0.04)
  return dur * 1000
}

function synthRabbitHopSqueak(ctx: AudioContext): number {
  const now = ctx.currentTime
  // 2 soft hops + 2 gentle squeaks
  ;[0, 0.22].forEach((off) => {
    const start = now + off
    const thump = ctx.createOscillator()
    thump.type = 'sine'
    thump.frequency.setValueAtTime(160, start)
    thump.frequency.exponentialRampToValueAtTime(55, start + 0.11)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.22, start)
    g.gain.exponentialRampToValueAtTime(0.001, start + 0.12)
    thump.connect(g)
    g.connect(ctx.destination)
    thump.start(start)
    thump.stop(start + 0.13)
  })
  ;[0.46, 0.64].forEach((off) => {
    const start = now + off
    const sq = ctx.createOscillator()
    sq.type = 'triangle'
    sq.frequency.setValueAtTime(1150, start)
    sq.frequency.exponentialRampToValueAtTime(1680, start + 0.09)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.001, start)
    g.gain.linearRampToValueAtTime(0.16, start + 0.02)
    g.gain.exponentialRampToValueAtTime(0.001, start + 0.11)
    sq.connect(g)
    g.connect(ctx.destination)
    sq.start(start)
    sq.stop(start + 0.12)
  })
  return 820
}

function synthWaterSplash(ctx: AudioContext): number {
  const now = ctx.currentTime
  const dur = 0.65
  const noise = ctx.createBufferSource()
  noise.buffer = createNoiseBuffer(ctx, dur)
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(900, now)
  filter.frequency.exponentialRampToValueAtTime(320, now + dur)
  filter.Q.value = 1.4
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.001, now)
  gain.gain.linearRampToValueAtTime(0.26, now + 0.06)
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur)

  noise.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  noise.start(now)
  noise.stop(now + dur + 0.04)
  synthBubbles(ctx, 4)
  return 720
}

function synthTurtleTap(ctx: AudioContext): number {
  const now = ctx.currentTime
  ;[0, 0.24, 0.48].forEach((off, i) => {
    const start = now + off
    const osc = ctx.createOscillator()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(i === 1 ? 620 : 520, start)
    osc.frequency.exponentialRampToValueAtTime(240, start + 0.08)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.24, start)
    g.gain.exponentialRampToValueAtTime(0.001, start + 0.09)
    osc.connect(g)
    g.connect(ctx.destination)
    osc.start(start)
    osc.stop(start + 0.1)
  })
  return 680
}

function synthGiraffeHumMunch(ctx: AudioContext): number {
  const now = ctx.currentTime
  // Low gentle hum
  const osc = ctx.createOscillator()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(165, now)
  osc.frequency.linearRampToValueAtTime(145, now + 0.55)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.001, now)
  g.gain.linearRampToValueAtTime(0.2, now + 0.1)
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.55)
  osc.connect(g)
  g.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.6)

  // 2 soft leaf munches
  ;[0.62, 0.84].forEach((off) => {
    const start = now + off
    const noise = ctx.createBufferSource()
    noise.buffer = createNoiseBuffer(ctx, 0.14)
    const f = ctx.createBiquadFilter()
    f.type = 'highpass'
    f.frequency.value = 1400
    const ng = ctx.createGain()
    ng.gain.setValueAtTime(0.18, start)
    ng.gain.exponentialRampToValueAtTime(0.001, start + 0.13)
    noise.connect(f)
    f.connect(ng)
    ng.connect(ctx.destination)
    noise.start(start)
    noise.stop(start + 0.15)
  })
  return 1020
}

function playSynthesizedAnimal(animalId: IllustrationId): number {
  const ctx = getCtx()
  if (!ctx) return 500

  switch (animalId) {
    case 'singa':
      return synthLionRoar(ctx)
    case 'kucing':
      return synthCatMeow(ctx)
    case 'sapi':
      return synthCowMoo(ctx)
    case 'bebek':
      return synthDuckQuack(ctx)
    case 'gajah':
      return synthElephantTrumpet(ctx)
    case 'ikan':
      return synthBubbles(ctx, 6)
    case 'paus':
      return synthWhaleSong(ctx)
    case 'kelinci':
      return synthRabbitHopSqueak(ctx)
    case 'gurita':
      return synthWaterSplash(ctx)
    case 'kurakura':
      return synthTurtleTap(ctx)
    case 'jerapah':
      return synthGiraffeHumMunch(ctx)
    default:
      return synthCatMeow(ctx)
  }
}

/**
 * Plays realistic animal sound:
 * 1) Tries local bundled recording at `./sounds/animals/{id}.mp3` if present.
 * 2) Falls back seamlessly to dedicated acoustic Web Audio animal synthesis (zero TTS onomatopoeia).
 * Returns approximate playback duration in milliseconds for UI waveform animation.
 */
export async function playAnimalSound(animalId: IllustrationId): Promise<number> {
  if (!isSoundEnabled()) return 0

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }

  if (activeAudioEl) {
    activeAudioEl.pause()
    activeAudioEl = null
  }

  try {
    const audio = new Audio(`./sounds/animals/${animalId}.mp3`)
    activeAudioEl = audio
    await audio.play()
    const durMs = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration * 1000 : 1200
    return durMs
  } catch {
    activeAudioEl = null
    return playSynthesizedAnimal(animalId)
  }
}
