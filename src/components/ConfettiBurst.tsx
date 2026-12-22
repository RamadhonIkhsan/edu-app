interface ConfettiBurstProps {
  active: boolean
}

const PIECES = [
  { left: '10%', color: '#F59E0B', delay: '0ms', size: 10 },
  { left: '22%', color: '#10B981', delay: '60ms', size: 12 },
  { left: '34%', color: '#F97316', delay: '20ms', size: 9 },
  { left: '48%', color: '#0EA5E9', delay: '90ms', size: 11 },
  { left: '62%', color: '#F43F5E', delay: '40ms', size: 10 },
  { left: '75%', color: '#FACC15', delay: '75ms', size: 12 },
  { left: '88%', color: '#22C55E', delay: '15ms', size: 9 },
]

export function ConfettiBurst({ active }: ConfettiBurstProps) {
  if (!active) return null

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-12 z-50 h-60 overflow-hidden"
      aria-hidden="true"
    >
      {PIECES.map((piece, idx) => (
        <span
          key={idx}
          style={{
            left: piece.left,
            width: piece.size,
            height: piece.size,
            backgroundColor: piece.color,
            animation: `confetti-drop 0.95s ease-out ${piece.delay} forwards`,
          }}
          className="absolute top-0 rounded-sm"
        />
      ))}
    </div>
  )
}
