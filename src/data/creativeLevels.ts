import type {
  ColorByNumberLevel,
  ColoringPaletteEntry,
  ColoringRegion,
  PuzzleShapeKind,
  ShapePuzzleLevel,
  ShapePuzzlePiece,
} from '../types/game'

function seededRandom(seed: number): () => number {
  let s = (seed * 1664525 + 1013904223) >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/* ============================================================================
 * 1. PUZZLE BENTUK & TANGRAM MINI (50 LEVELS)
 * ViewBox: 0 0 280 220
 * ========================================================================== */

interface PuzzleTemplate {
  title: string
  tier: 'easy' | 'medium' | 'hard'
  pieces: Omit<ShapePuzzlePiece, 'id'>[]
}

const PUZZLE_TEMPLATES: PuzzleTemplate[] = [
  // EASY (2-3 pieces)
  {
    title: 'Rumah Ceria',
    tier: 'easy',
    pieces: [
      { kind: 'triangle', x: 75, y: 24, w: 130, h: 72, color: '#EF4444', stroke: '#991B1B', label: 'Atap' },
      { kind: 'rect', x: 90, y: 96, w: 100, h: 92, color: '#FDE047', stroke: '#A16207', label: 'Dinding' },
      { kind: 'rect', x: 124, y: 136, w: 32, h: 52, color: '#B45309', stroke: '#78350F', label: 'Pintu' },
    ],
  },
  {
    title: 'Pohon Rindang',
    tier: 'easy',
    pieces: [
      { kind: 'circle', x: 92, y: 22, w: 96, h: 96, color: '#22C55E', stroke: '#166534', label: 'Daun' },
      { kind: 'rect', x: 124, y: 112, w: 32, h: 80, color: '#B45309', stroke: '#78350F', label: 'Batang' },
    ],
  },
  {
    title: 'Perahu Layar',
    tier: 'easy',
    pieces: [
      { kind: 'triangle', x: 112, y: 24, w: 72, h: 102, color: '#38BDF8', stroke: '#0369A1', label: 'Layar' },
      { kind: 'trapezoid', x: 60, y: 132, w: 160, h: 52, color: '#F97316', stroke: '#9A3412', label: 'Badan' },
    ],
  },
  {
    title: 'Jamur Hutan',
    tier: 'easy',
    pieces: [
      { kind: 'semicircle', x: 64, y: 34, w: 152, h: 84, color: '#F43F5E', stroke: '#9F1239', label: 'Tudung' },
      { kind: 'rect', x: 116, y: 118, w: 48, h: 72, color: '#FEF08A', stroke: '#A16207', label: 'Tangkai' },
    ],
  },
  {
    title: 'Es Krim Kerucut',
    tier: 'easy',
    pieces: [
      { kind: 'circle', x: 102, y: 24, w: 76, h: 76, color: '#FB7185', stroke: '#9F1239', label: 'Skop' },
      { kind: 'diamond', x: 104, y: 98, w: 72, h: 96, color: '#F59E0B', stroke: '#92400E', label: 'Kerucut' },
    ],
  },

  // MEDIUM (4 pieces)
  {
    title: 'Roket Angkasa',
    tier: 'medium',
    pieces: [
      { kind: 'triangle', x: 104, y: 16, w: 72, h: 56, color: '#EF4444', stroke: '#991B1B', label: 'Moncong' },
      { kind: 'rect', x: 104, y: 72, w: 72, h: 98, color: '#38BDF8', stroke: '#0369A1', label: 'Badan' },
      { kind: 'circle', x: 122, y: 94, w: 36, h: 36, color: '#FEF08A', stroke: '#A16207', label: 'Jendela' },
      { kind: 'trapezoid', x: 86, y: 170, w: 108, h: 34, color: '#F97316', stroke: '#9A3412', label: 'Sayap' },
    ],
  },
  {
    title: 'Robot Pintar',
    tier: 'medium',
    pieces: [
      { kind: 'rect', x: 104, y: 18, w: 72, h: 54, color: '#60A5FA', stroke: '#1E40AF', label: 'Kepala' },
      { kind: 'rect', x: 90, y: 78, w: 100, h: 76, color: '#34D399', stroke: '#065F46', label: 'Tubuh' },
      { kind: 'rect', x: 96, y: 160, w: 32, h: 44, color: '#F59E0B', stroke: '#92400E', label: 'Kaki Kiri' },
      { kind: 'rect', x: 152, y: 160, w: 32, h: 44, color: '#F59E0B', stroke: '#92400E', label: 'Kaki Kanan' },
    ],
  },
  {
    title: 'Kereta Mini',
    tier: 'medium',
    pieces: [
      { kind: 'rect', x: 52, y: 84, w: 112, h: 66, color: '#10B981', stroke: '#065F46', label: 'Gerbong' },
      { kind: 'rect', x: 164, y: 54, w: 62, h: 96, color: '#F97316', stroke: '#9A3412', label: 'Kabin' },
      { kind: 'circle', x: 74, y: 154, w: 42, h: 42, color: '#334155', stroke: '#0F172A', label: 'Roda 1' },
      { kind: 'circle', x: 168, y: 154, w: 42, h: 42, color: '#334155', stroke: '#0F172A', label: 'Roda 2' },
    ],
  },
  {
    title: 'Ikan Geometri',
    tier: 'medium',
    pieces: [
      { kind: 'diamond', x: 62, y: 54, w: 120, h: 112, color: '#38BDF8', stroke: '#0369A1', label: 'Badan' },
      { kind: 'triangle', x: 176, y: 68, w: 56, h: 84, color: '#FACC15', stroke: '#A16207', label: 'Ekor' },
      { kind: 'triangle', x: 102, y: 20, w: 48, h: 36, color: '#FB7185', stroke: '#9F1239', label: 'Sirip Atas' },
      { kind: 'circle', x: 86, y: 94, w: 22, h: 22, color: '#1E293B', stroke: '#0F172A', label: 'Mata' },
    ],
  },

  // HARD (5-6 pieces)
  {
    title: 'Istana Dongeng',
    tier: 'hard',
    pieces: [
      { kind: 'triangle', x: 46, y: 20, w: 56, h: 52, color: '#F43F5E', stroke: '#9F1239', label: 'Menara Kiri' },
      { kind: 'triangle', x: 178, y: 20, w: 56, h: 52, color: '#F43F5E', stroke: '#9F1239', label: 'Menara Kanan' },
      { kind: 'rect', x: 54, y: 72, w: 40, h: 120, color: '#FDE047', stroke: '#A16207', label: 'Tiang Kiri' },
      { kind: 'rect', x: 186, y: 72, w: 40, h: 120, color: '#FDE047', stroke: '#A16207', label: 'Tiang Kanan' },
      { kind: 'rect', x: 94, y: 98, w: 92, h: 94, color: '#60A5FA', stroke: '#1E40AF', label: 'Tembok' },
      { kind: 'semicircle', x: 118, y: 146, w: 44, h: 46, color: '#B45309', stroke: '#78350F', label: 'Gerbang' },
    ],
  },
  {
    title: 'Truk Pengangkut',
    tier: 'hard',
    pieces: [
      { kind: 'rect', x: 34, y: 66, w: 132, h: 84, color: '#10B981', stroke: '#065F46', label: 'Bak Truk' },
      { kind: 'rect', x: 170, y: 92, w: 72, h: 58, color: '#F97316', stroke: '#9A3412', label: 'Kepala Truk' },
      { kind: 'rect', x: 194, y: 102, w: 36, h: 24, color: '#BAE6FD', stroke: '#0369A1', label: 'Kaca' },
      { kind: 'circle', x: 64, y: 154, w: 40, h: 40, color: '#334155', stroke: '#0F172A', label: 'Roda Belakang' },
      { kind: 'circle', x: 184, y: 154, w: 40, h: 40, color: '#334155', stroke: '#0F172A', label: 'Roda Depan' },
    ],
  },
  {
    title: 'Bunga Taman',
    tier: 'hard',
    pieces: [
      { kind: 'circle', x: 118, y: 18, w: 44, h: 44, color: '#FB7185', stroke: '#9F1239', label: 'Kelopak Atas' },
      { kind: 'circle', x: 76, y: 58, w: 44, h: 44, color: '#FB7185', stroke: '#9F1239', label: 'Kelopak Kiri' },
      { kind: 'circle', x: 160, y: 58, w: 44, h: 44, color: '#FB7185', stroke: '#9F1239', label: 'Kelopak Kanan' },
      { kind: 'circle', x: 118, y: 58, w: 44, h: 44, color: '#FACC15', stroke: '#A16207', label: 'Putik' },
      { kind: 'rect', x: 132, y: 106, w: 16, h: 94, color: '#22C55E', stroke: '#166534', label: 'Tangkai' },
    ],
  },
]

const DISTRACTOR_SHAPES: { kind: PuzzleShapeKind; color: string; stroke: string; label: string }[] = [
  { kind: 'diamond', color: '#A78BFA', stroke: '#5B21B6', label: 'Belah Ketupat' },
  { kind: 'triangle', color: '#2DD4BF', stroke: '#115E59', label: 'Segitiga' },
  { kind: 'circle', color: '#F472B6', stroke: '#9D174D', label: 'Lingkaran' },
  { kind: 'trapezoid', color: '#FBBF24', stroke: '#92400E', label: 'Trapesium' },
  { kind: 'semicircle', color: '#38BDF8', stroke: '#075985', label: 'Setengah Lingkaran' },
]

export function generateShapePuzzleLevel(level: number): ShapePuzzleLevel {
  const clamped = Math.max(1, Math.min(50, level))
  const rand = seededRandom(clamped * 811 + 37)

  const tier: 'easy' | 'medium' | 'hard' =
    clamped <= 15 ? 'easy' : clamped <= 35 ? 'medium' : 'hard'
  const pool = PUZZLE_TEMPLATES.filter((t) => t.tier === tier)
  const template = pool[(clamped - 1) % pool.length]

  const pieces: ShapePuzzlePiece[] = template.pieces.map((p, idx) => ({
    ...p,
    id: `sp-${clamped}-${idx}`,
  }))

  const distractorCount = clamped <= 15 ? 0 : clamped <= 35 ? 1 : 2
  const usedKinds = new Set(pieces.map((p) => p.kind))
  const candidates = DISTRACTOR_SHAPES.filter((d) => !usedKinds.has(d.kind))
  const source = candidates.length >= distractorCount ? candidates : DISTRACTOR_SHAPES

  const distractors: ShapePuzzlePiece[] = []
  for (let i = 0; i < distractorCount; i++) {
    const pick = source[(Math.floor(rand() * source.length) + i) % source.length]
    distractors.push({
      id: `sp-dist-${clamped}-${i}`,
      kind: pick.kind,
      x: 0,
      y: 0,
      w: 64,
      h: 64,
      color: pick.color,
      stroke: pick.stroke,
      label: pick.label,
    })
  }

  return {
    level: clamped,
    title: template.title,
    hintColor: clamped <= 15,
    pieces,
    distractors,
  }
}

/* ============================================================================
 * 2. MEWARNAI SESUAI ANGKA (COLOR BY NUMBER, 50 LEVELS)
 * ViewBox: 0 0 280 220
 * ========================================================================== */

const MASTER_PALETTE: Record<number, ColoringPaletteEntry> = {
  1: { num: 1, name: 'Merah', hex: '#EF4444', stroke: '#991B1B' },
  2: { num: 2, name: 'Kuning', hex: '#FACC15', stroke: '#A16207' },
  3: { num: 3, name: 'Hijau', hex: '#22C55E', stroke: '#166534' },
  4: { num: 4, name: 'Biru', hex: '#38BDF8', stroke: '#0369A1' },
  5: { num: 5, name: 'Oranye', hex: '#F97316', stroke: '#9A3412' },
  6: { num: 6, name: 'Ungu', hex: '#A78BFA', stroke: '#5B21B6' },
  7: { num: 7, name: 'Pink', hex: '#FB7185', stroke: '#9F1239' },
  8: { num: 8, name: 'Cokelat', hex: '#B45309', stroke: '#78350F' },
}

interface ColoringTemplate {
  title: string
  tier: 'easy' | 'medium' | 'hard'
  regions: Omit<ColoringRegion, 'displayLabel'>[]
}

const COLORING_TEMPLATES: ColoringTemplate[] = [
  // EASY (4 regions)
  {
    title: 'Rumah Impian',
    tier: 'easy',
    regions: [
      { id: 'sky', path: 'M 10,10 H 270 V 150 H 10 Z', labelX: 44, labelY: 42, colorNum: 4 },
      { id: 'grass', path: 'M 10,150 H 270 V 210 H 10 Z', labelX: 44, labelY: 185, colorNum: 3 },
      { id: 'roof', path: 'M 74,104 L 140,38 L 206,104 Z', labelX: 140, labelY: 82, colorNum: 1 },
      { id: 'wall', path: 'M 92,104 H 188 V 184 H 92 Z', labelX: 140, labelY: 146, colorNum: 2 },
    ],
  },
  {
    title: 'Ikan Ceria',
    tier: 'easy',
    regions: [
      { id: 'water', path: 'M 10,10 H 270 V 210 H 10 Z', labelX: 44, labelY: 42, colorNum: 4 },
      { id: 'tail', path: 'M 184,110 L 244,62 L 234,110 L 244,158 Z', labelX: 218, labelY: 112, colorNum: 2 },
      { id: 'fin', path: 'M 108,66 Q 134,26 164,68 Z', labelX: 136, labelY: 54, colorNum: 1 },
      { id: 'body', path: 'M 44,110 C 44,62 178,62 192,110 C 178,158 44,158 44,110 Z', labelX: 118, labelY: 112, colorNum: 5 },
    ],
  },
  {
    title: 'Es Krim Manis',
    tier: 'easy',
    regions: [
      { id: 'bg', path: 'M 10,10 H 270 V 210 H 10 Z', labelX: 44, labelY: 44, colorNum: 4 },
      { id: 'cone', path: 'M 104,116 H 176 L 140,200 Z', labelX: 140, labelY: 148, colorNum: 5 },
      { id: 'scoop1', path: 'M 98,116 A 42,42 0 0,1 182,116 Z', labelX: 140, labelY: 96, colorNum: 7 },
      { id: 'cherry', path: 'M 124,60 A 16,16 0 1,0 156,60 A 16,16 0 1,0 124,60 Z', labelX: 140, labelY: 62, colorNum: 1 },
    ],
  },

  // MEDIUM (5-6 regions)
  {
    title: 'Kupu-kupu Indah',
    tier: 'medium',
    regions: [
      { id: 'bg', path: 'M 10,10 H 270 V 210 H 10 Z', labelX: 42, labelY: 38, colorNum: 4 },
      { id: 'wing-lt', path: 'M 130,102 C 64,24 24,66 64,112 C 86,120 112,116 130,108 Z', labelX: 84, labelY: 84, colorNum: 7 },
      { id: 'wing-rt', path: 'M 150,102 C 216,24 256,66 216,112 C 194,120 168,116 150,108 Z', labelX: 196, labelY: 84, colorNum: 7 },
      { id: 'wing-lb', path: 'M 130,116 C 72,116 56,174 100,180 C 120,182 128,154 130,126 Z', labelX: 98, labelY: 150, colorNum: 2 },
      { id: 'wing-rb', path: 'M 150,116 C 208,116 224,174 180,180 C 160,182 152,154 150,126 Z', labelX: 182, labelY: 150, colorNum: 2 },
      { id: 'body', path: 'M 130,68 H 150 V 172 H 130 Z', labelX: 140, labelY: 122, colorNum: 6 },
    ],
  },
  {
    title: 'Kapal di Laut',
    tier: 'medium',
    regions: [
      { id: 'sky', path: 'M 10,10 H 270 V 152 H 10 Z', labelX: 44, labelY: 42, colorNum: 4 },
      { id: 'sun', path: 'M 210,44 A 24,24 0 1,0 258,44 A 24,24 0 1,0 210,44 Z', labelX: 234, labelY: 46, colorNum: 2 },
      { id: 'sea', path: 'M 10,152 H 270 V 210 H 10 Z', labelX: 46, labelY: 184, colorNum: 6 },
      { id: 'sail1', path: 'M 136,36 L 74,128 H 136 Z', labelX: 112, labelY: 102, colorNum: 1 },
      { id: 'sail2', path: 'M 144,48 L 204,128 H 144 Z', labelX: 168, labelY: 104, colorNum: 5 },
      { id: 'hull', path: 'M 64,132 H 216 L 194,172 H 86 Z', labelX: 140, labelY: 154, colorNum: 8 },
    ],
  },
  {
    title: 'Bunga Matahari',
    tier: 'medium',
    regions: [
      { id: 'sky', path: 'M 10,10 H 270 V 164 H 10 Z', labelX: 44, labelY: 40, colorNum: 4 },
      { id: 'ground', path: 'M 10,164 H 270 V 210 H 10 Z', labelX: 46, labelY: 190, colorNum: 3 },
      { id: 'stem', path: 'M 132,116 H 148 V 188 H 132 Z', labelX: 140, labelY: 158, colorNum: 3 },
      { id: 'leaf', path: 'M 148,144 Q 194,124 198,150 Q 174,166 148,154 Z', labelX: 176, labelY: 148, colorNum: 3 },
      { id: 'petals', path: 'M 86,74 A 54,54 0 1,0 194,74 A 54,54 0 1,0 86,74 Z', labelX: 140, labelY: 36, colorNum: 2 },
      { id: 'center', path: 'M 110,74 A 30,30 0 1,0 170,74 A 30,30 0 1,0 110,74 Z', labelX: 140, labelY: 76, colorNum: 8 },
    ],
  },

  // HARD (7 regions)
  {
    title: 'Roket Luar Angkasa',
    tier: 'hard',
    regions: [
      { id: 'space', path: 'M 10,10 H 270 V 210 H 10 Z', labelX: 44, labelY: 40, colorNum: 6 },
      { id: 'nose', path: 'M 108,68 L 140,20 L 172,68 Z', labelX: 140, labelY: 54, colorNum: 1 },
      { id: 'body', path: 'M 108,68 H 172 V 156 H 108 Z', labelX: 140, labelY: 138, colorNum: 4 },
      { id: 'window', path: 'M 122,96 A 18,18 0 1,0 158,96 A 18,18 0 1,0 122,96 Z', labelX: 140, labelY: 98, colorNum: 2 },
      { id: 'fin-l', path: 'M 108,118 L 76,162 H 108 Z', labelX: 96, labelY: 148, colorNum: 5 },
      { id: 'fin-r', path: 'M 172,118 L 204,162 H 172 Z', labelX: 184, labelY: 148, colorNum: 5 },
      { id: 'flame', path: 'M 116,156 H 164 L 140,202 Z', labelX: 140, labelY: 176, colorNum: 2 },
    ],
  },
  {
    title: 'Kue Ulang Tahun',
    tier: 'hard',
    regions: [
      { id: 'bg', path: 'M 10,10 H 270 V 210 H 10 Z', labelX: 44, labelY: 40, colorNum: 4 },
      { id: 'plate', path: 'M 54,182 H 226 V 198 H 54 Z', labelX: 140, labelY: 192, colorNum: 6 },
      { id: 'tier1', path: 'M 72,136 H 208 V 182 H 72 Z', labelX: 140, labelY: 162, colorNum: 7 },
      { id: 'tier2', path: 'M 94,94 H 186 V 136 H 94 Z', labelX: 140, labelY: 118, colorNum: 2 },
      { id: 'icing', path: 'M 94,84 H 186 V 98 H 94 Z', labelX: 140, labelY: 93, colorNum: 1 },
      { id: 'candle', path: 'M 132,48 H 148 V 84 H 132 Z', labelX: 140, labelY: 68, colorNum: 3 },
      { id: 'flame', path: 'M 140,20 Q 154,36 140,48 Q 126,36 140,20 Z', labelX: 140, labelY: 38, colorNum: 5 },
    ],
  },
]

function makeMathLabel(target: number, rand: () => number): string {
  if (target <= 1) return '2-1'
  const useAdd = rand() > 0.3
  if (useAdd) {
    const a = 1 + Math.floor(rand() * (target - 1))
    const b = target - a
    return `${a}+${b}`
  }
  const b = 1 + Math.floor(rand() * 3)
  return `${target + b}-${b}`
}

export function generateColorByNumberLevel(level: number): ColorByNumberLevel {
  const clamped = Math.max(1, Math.min(50, level))
  const rand = seededRandom(clamped * 907 + 53)

  const tier: 'easy' | 'medium' | 'hard' =
    clamped <= 15 ? 'easy' : clamped <= 35 ? 'medium' : 'hard'
  const pool = COLORING_TEMPLATES.filter((t) => t.tier === tier)
  const template = pool[(clamped - 1) % pool.length]

  const mathMode = clamped >= 36

  // Remap color numbers cleanly to 1..K for this level so palette is always compact
  const uniqueColorNums = Array.from(new Set(template.regions.map((r) => r.colorNum)))
  const colorMap = new Map<number, number>()
  const palette: ColoringPaletteEntry[] = uniqueColorNums.map((origNum, idx) => {
    const displayNum = idx + 1
    colorMap.set(origNum, displayNum)
    const entry = MASTER_PALETTE[origNum] ?? MASTER_PALETTE[1]
    return {
      ...entry,
      num: displayNum,
    }
  })

  const regions: ColoringRegion[] = template.regions.map((r) => {
    const mappedNum = colorMap.get(r.colorNum) ?? 1
    return {
      ...r,
      colorNum: mappedNum,
      displayLabel: mathMode ? makeMathLabel(mappedNum, rand) : `${mappedNum}`,
    }
  })

  return {
    level: clamped,
    title: template.title,
    mathMode,
    palette,
    regions,
  }
}
