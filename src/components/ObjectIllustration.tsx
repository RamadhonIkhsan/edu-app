import type { IllustrationId } from '../types/game'

interface ObjectIllustrationProps {
  id: IllustrationId
  className?: string
  silhouette?: boolean
}

export function ObjectIllustration({
  id,
  className = 'w-28 h-28',
  silhouette = false,
}: ObjectIllustrationProps) {
  const finalClass = silhouette ? `${className} brightness-0 contrast-200` : className
  switch (id) {
    case 'kucing':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <circle cx="60" cy="64" r="36" fill="#FDBA74" stroke="#9A3412" strokeWidth="4" />
          <polygon points="28,44 26,16 50,32" fill="#FDBA74" stroke="#9A3412" strokeWidth="4" strokeLinejoin="round" />
          <polygon points="92,44 94,16 70,32" fill="#FDBA74" stroke="#9A3412" strokeWidth="4" strokeLinejoin="round" />
          <polygon points="32,39 31,24 44,33" fill="#FDA4AF" />
          <polygon points="88,39 89,24 76,33" fill="#FDA4AF" />
          <path d="M52,29 L52,38 M60,28 L60,40 M68,29 L68,38" stroke="#C2410C" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="46" cy="60" r="5" fill="#1E293B" />
          <circle cx="74" cy="60" r="5" fill="#1E293B" />
          <circle cx="44.5" cy="58.5" r="1.7" fill="#FFFFFF" />
          <circle cx="72.5" cy="58.5" r="1.7" fill="#FFFFFF" />
          <polygon points="55,69 65,69 60,75" fill="#F43F5E" />
          <path d="M52,78 Q60,84 60,75 Q60,84 68,78" fill="none" stroke="#9A3412" strokeWidth="3" strokeLinecap="round" />
          <path d="M18,66 L36,68 M18,74 L36,73 M84,68 L102,66 M84,73 L102,74" stroke="#9A3412" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )

    case 'ikan':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <polygon points="86,60 110,36 106,60 110,84" fill="#0284C7" stroke="#0C4A6E" strokeWidth="4" strokeLinejoin="round" />
          <ellipse cx="54" cy="60" rx="38" ry="26" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="4" />
          <path d="M46,35 Q56,16 70,35" fill="#FACC15" stroke="#0C4A6E" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M52,40 Q62,60 52,80" fill="none" stroke="#BAE6FD" strokeWidth="6" strokeLinecap="round" />
          <path d="M66,42 Q74,60 66,78" fill="none" stroke="#BAE6FD" strokeWidth="5" strokeLinecap="round" />
          <circle cx="34" cy="54" r="5.5" fill="#1E293B" />
          <circle cx="32.5" cy="52.5" r="2" fill="#FFFFFF" />
          <path d="M22,68 Q30,73 36,68" fill="none" stroke="#0C4A6E" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="14" cy="40" r="4" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
          <circle cx="20" cy="28" r="2.8" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
        </svg>
      )

    case 'sapi':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <path d="M36,30 Q26,16 38,16" fill="none" stroke="#D97706" strokeWidth="6" strokeLinecap="round" />
          <path d="M84,30 Q94,16 82,16" fill="none" stroke="#D97706" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="22" cy="46" rx="12" ry="7" transform="rotate(-20 22 46)" fill="#FFFFFF" stroke="#334155" strokeWidth="3.5" />
          <ellipse cx="98" cy="46" rx="12" ry="7" transform="rotate(20 98 46)" fill="#FFFFFF" stroke="#334155" strokeWidth="3.5" />
          <rect x="28" y="28" width="64" height="68" rx="28" fill="#FFFFFF" stroke="#334155" strokeWidth="4" />
          <path d="M30,40 Q48,34 46,56 Q34,58 29,48 Z" fill="#334155" />
          <circle cx="78" cy="44" r="9" fill="#334155" />
          <circle cx="46" cy="54" r="4.5" fill="#1E293B" />
          <circle cx="74" cy="54" r="4.5" fill="#1E293B" />
          <ellipse cx="60" cy="80" rx="26" ry="18" fill="#FBCFE8" stroke="#334155" strokeWidth="3.5" />
          <circle cx="50" cy="77" r="3.5" fill="#9D174D" />
          <circle cx="70" cy="77" r="3.5" fill="#9D174D" />
          <path d="M52,88 Q60,93 68,88" fill="none" stroke="#9D174D" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )

    case 'bebek':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <path d="M26,74 Q26,52 54,56 L78,56 Q98,56 96,76 Q94,96 60,96 Q26,96 26,74 Z" fill="#FDE047" stroke="#A16207" strokeWidth="4" />
          <circle cx="48" cy="42" r="22" fill="#FDE047" stroke="#A16207" strokeWidth="4" />
          <path d="M26,44 Q14,42 14,50 Q14,56 30,54 Z" fill="#F97316" stroke="#9A3412" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="42" cy="38" r="4.5" fill="#1E293B" />
          <circle cx="40.5" cy="36.5" r="1.5" fill="#FFFFFF" />
          <path d="M52,70 Q70,66 78,76 Q66,86 50,80 Z" fill="#FACC15" stroke="#A16207" strokeWidth="3" />
          <path d="M18,100 Q34,94 50,100 T82,100 T106,100" fill="none" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
        </svg>
      )

    case 'gajah':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <ellipse cx="24" cy="56" rx="18" ry="26" fill="#94A3B8" stroke="#334155" strokeWidth="4" />
          <ellipse cx="96" cy="56" rx="18" ry="26" fill="#94A3B8" stroke="#334155" strokeWidth="4" />
          <ellipse cx="26" cy="58" rx="10" ry="16" fill="#FBCFE8" />
          <ellipse cx="94" cy="58" rx="10" ry="16" fill="#FBCFE8" />
          <circle cx="60" cy="56" r="30" fill="#CBD5E1" stroke="#334155" strokeWidth="4" />
          <circle cx="48" cy="50" r="4.5" fill="#1E293B" />
          <circle cx="72" cy="50" r="4.5" fill="#1E293B" />
          <path d="M53,60 Q53,94 72,96 Q80,96 78,86 Q76,82 69,84 Q65,85 66,60" fill="#CBD5E1" stroke="#334155" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M44,68 Q38,76 46,78" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
          <path d="M76,68 Q82,76 74,78" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
        </svg>
      )

    case 'singa':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <circle cx="60" cy="60" r="44" fill="#EA580C" stroke="#7C2D12" strokeWidth="4" strokeDasharray="16 6" />
          <circle cx="60" cy="60" r="38" fill="#F97316" />
          <circle cx="34" cy="34" r="10" fill="#FCD34D" stroke="#7C2D12" strokeWidth="3.5" />
          <circle cx="86" cy="34" r="10" fill="#FCD34D" stroke="#7C2D12" strokeWidth="3.5" />
          <circle cx="60" cy="62" r="28" fill="#FDE68A" stroke="#92400E" strokeWidth="3.5" />
          <circle cx="49" cy="56" r="4.5" fill="#1E293B" />
          <circle cx="71" cy="56" r="4.5" fill="#1E293B" />
          <polygon points="54,66 66,66 60,73" fill="#92400E" />
          <path d="M51,77 Q60,84 60,73 Q60,84 69,77" fill="none" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )

    case 'kelinci':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <ellipse cx="44" cy="30" rx="10" ry="24" transform="rotate(-10 44 30)" fill="#FFFFFF" stroke="#475569" strokeWidth="4" />
          <ellipse cx="76" cy="30" rx="10" ry="24" transform="rotate(10 76 30)" fill="#FFFFFF" stroke="#475569" strokeWidth="4" />
          <ellipse cx="44" cy="31" rx="5" ry="15" transform="rotate(-10 44 31)" fill="#FDA4AF" />
          <ellipse cx="76" cy="31" rx="5" ry="15" transform="rotate(10 76 31)" fill="#FDA4AF" />
          <circle cx="60" cy="72" r="30" fill="#FFFFFF" stroke="#475569" strokeWidth="4" />
          <circle cx="48" cy="68" r="4.5" fill="#1E293B" />
          <circle cx="72" cy="68" r="4.5" fill="#1E293B" />
          <circle cx="40" cy="76" r="5" fill="#FECDD3" />
          <circle cx="80" cy="76" r="5" fill="#FECDD3" />
          <polygon points="56,75 64,75 60,80" fill="#F43F5E" />
          <path d="M53,84 Q60,89 67,84" fill="none" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )

    case 'jerapah':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <rect x="48" y="64" width="24" height="44" rx="10" fill="#FCD34D" stroke="#92400E" strokeWidth="4" />
          <circle cx="56" cy="82" r="5" fill="#B45309" />
          <circle cx="64" cy="96" r="4.5" fill="#B45309" />
          <line x1="48" y1="30" x2="44" y2="16" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
          <line x1="72" y1="30" x2="76" y2="16" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
          <circle cx="44" cy="15" r="5" fill="#92400E" />
          <circle cx="76" cy="15" r="5" fill="#92400E" />
          <ellipse cx="32" cy="38" rx="10" ry="6" transform="rotate(-20 32 38)" fill="#FCD34D" stroke="#92400E" strokeWidth="3.5" />
          <ellipse cx="88" cy="38" rx="10" ry="6" transform="rotate(20 88 38)" fill="#FCD34D" stroke="#92400E" strokeWidth="3.5" />
          <ellipse cx="60" cy="50" rx="24" ry="26" fill="#FDE68A" stroke="#92400E" strokeWidth="4" />
          <circle cx="50" cy="45" r="4" fill="#1E293B" />
          <circle cx="70" cy="45" r="4" fill="#1E293B" />
          <ellipse cx="60" cy="64" rx="18" ry="12" fill="#FED7AA" stroke="#92400E" strokeWidth="3" />
          <circle cx="54" cy="62" r="2.5" fill="#92400E" />
          <circle cx="66" cy="62" r="2.5" fill="#92400E" />
        </svg>
      )

    case 'kurakura':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <ellipse cx="34" cy="86" rx="10" ry="7" fill="#86EFAC" stroke="#166534" strokeWidth="3.5" />
          <ellipse cx="76" cy="86" rx="10" ry="7" fill="#86EFAC" stroke="#166534" strokeWidth="3.5" />
          <circle cx="96" cy="64" r="14" fill="#86EFAC" stroke="#166534" strokeWidth="4" />
          <circle cx="101" cy="60" r="3.5" fill="#1E293B" />
          <path d="M96,70 Q102,73 106,69" fill="none" stroke="#166534" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M18,78 C18,38 86,38 86,78 Z" fill="#16A34A" stroke="#14532D" strokeWidth="4" />
          <path d="M38,48 L48,66 L66,66 L74,50" fill="none" stroke="#BBF7D0" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="16" y="75" width="72" height="9" rx="4.5" fill="#FDE047" stroke="#14532D" strokeWidth="3.5" />
        </svg>
      )

    case 'paus':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <path d="M58,34 Q54,18 42,20 M58,34 Q62,18 74,20" fill="none" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
          <path d="M18,74 C18,40 76,34 86,62 L106,46 L102,68 L112,78 L86,76 C80,92 22,94 18,74 Z" fill="#0EA5E9" stroke="#0C4A6E" strokeWidth="4" strokeLinejoin="round" />
          <path d="M22,78 Q46,88 76,82" fill="none" stroke="#E0F2FE" strokeWidth="8" strokeLinecap="round" />
          <circle cx="38" cy="62" r="4.5" fill="#1E293B" />
          <circle cx="36.5" cy="60.5" r="1.5" fill="#FFFFFF" />
        </svg>
      )

    case 'gurita':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <path d="M34,74 Q20,92 26,102 M48,78 Q42,98 48,104 M72,78 Q78,98 72,104 M86,74 Q100,92 94,102" fill="none" stroke="#FB7185" strokeWidth="10" strokeLinecap="round" />
          <path d="M34,74 Q20,92 26,102 M48,78 Q42,98 48,104 M72,78 Q78,98 72,104 M86,74 Q100,92 94,102" fill="none" stroke="#9F1239" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="60" cy="52" rx="32" ry="30" fill="#FB7185" stroke="#9F1239" strokeWidth="4" />
          <circle cx="48" cy="54" r="5" fill="#1E293B" />
          <circle cx="72" cy="54" r="5" fill="#1E293B" />
          <circle cx="46.5" cy="52.5" r="1.8" fill="#FFFFFF" />
          <circle cx="70.5" cy="52.5" r="1.8" fill="#FFFFFF" />
          <path d="M52,66 Q60,72 68,66" fill="none" stroke="#9F1239" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      )

    case 'daun':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <path d="M24,96 C22,42 54,18 98,22 C96,68 72,98 24,96 Z" fill="#22C55E" stroke="#166534" strokeWidth="4" strokeLinejoin="round" />
          <path d="M18,102 L86,34" stroke="#166534" strokeWidth="4" strokeLinecap="round" />
          <path d="M46,74 L46,52 M64,56 L64,38 M56,64 L78,64" stroke="#DCFCE7" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      )

    case 'bunga':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <line x1="60" y1="68" x2="60" y2="108" stroke="#16A34A" strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="44" cy="92" rx="12" ry="6" transform="rotate(-25 44 92)" fill="#22C55E" stroke="#166534" strokeWidth="3" />
          <circle cx="60" cy="28" r="16" fill="#FB7185" stroke="#9F1239" strokeWidth="3.5" />
          <circle cx="84" cy="46" r="16" fill="#FB7185" stroke="#9F1239" strokeWidth="3.5" />
          <circle cx="74" cy="72" r="16" fill="#FB7185" stroke="#9F1239" strokeWidth="3.5" />
          <circle cx="46" cy="72" r="16" fill="#FB7185" stroke="#9F1239" strokeWidth="3.5" />
          <circle cx="36" cy="46" r="16" fill="#FB7185" stroke="#9F1239" strokeWidth="3.5" />
          <circle cx="60" cy="52" r="16" fill="#FACC15" stroke="#A16207" strokeWidth="3.5" />
          <circle cx="55" cy="50" r="2.5" fill="#78350F" />
          <circle cx="65" cy="50" r="2.5" fill="#78350F" />
          <path d="M55,57 Q60,61 65,57" fill="none" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )

    case 'pohon':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <rect x="49" y="66" width="22" height="40" rx="6" fill="#B45309" stroke="#78350F" strokeWidth="4" />
          <circle cx="38" cy="56" r="22" fill="#22C55E" stroke="#166534" strokeWidth="4" />
          <circle cx="82" cy="56" r="22" fill="#22C55E" stroke="#166534" strokeWidth="4" />
          <circle cx="60" cy="36" r="26" fill="#4ADE80" stroke="#166534" strokeWidth="4" />
          <circle cx="48" cy="40" r="5" fill="#EF4444" />
          <circle cx="72" cy="46" r="5" fill="#EF4444" />
          <circle cx="58" cy="58" r="5" fill="#EF4444" />
        </svg>
      )

    case 'jamur':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <rect x="44" y="62" width="32" height="40" rx="12" fill="#FEF3C7" stroke="#92400E" strokeWidth="4" />
          <path d="M18,66 C18,24 102,24 102,66 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="42" cy="46" r="7" fill="#FFFFFF" />
          <circle cx="74" cy="40" r="8" fill="#FFFFFF" />
          <circle cx="84" cy="56" r="5" fill="#FFFFFF" />
          <circle cx="58" cy="32" r="5" fill="#FFFFFF" />
        </svg>
      )

    case 'kaktus':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <rect x="34" y="84" width="52" height="22" rx="6" fill="#EA580C" stroke="#7C2D12" strokeWidth="4" />
          <path d="M46,84 L46,32 A14,14 0 0,1 74,32 L74,84 Z" fill="#22C55E" stroke="#166534" strokeWidth="4" />
          <path d="M46,62 L32,62 A8,8 0 0,1 24,54 L24,42 A7,7 0 0,1 38,42 L38,50 L46,50" fill="#22C55E" stroke="#166534" strokeWidth="4" strokeLinejoin="round" />
          <path d="M74,54 L88,54 A8,8 0 0,0 96,46 L96,36 A7,7 0 0,0 82,36 L82,42 L74,42" fill="#22C55E" stroke="#166534" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="60" cy="20" r="6" fill="#FB7185" stroke="#9F1239" strokeWidth="2.5" />
        </svg>
      )

    case 'apel':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <path d="M60,32 Q62,18 70,16" fill="none" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="76" cy="24" rx="12" ry="6" transform="rotate(-25 76 24)" fill="#22C55E" stroke="#166534" strokeWidth="3" />
          <path d="M60,36 C44,26 22,38 24,64 C26,90 46,104 60,96 C74,104 94,90 96,64 C98,38 76,26 60,36 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="4" />
          <path d="M36,54 Q38,44 46,44" fill="none" stroke="#FECACA" strokeWidth="5" strokeLinecap="round" />
        </svg>
      )

    case 'mangga':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <path d="M62,24 Q64,14 72,12" fill="none" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="78" cy="22" rx="14" ry="6.5" transform="rotate(-18 78 22)" fill="#22C55E" stroke="#166534" strokeWidth="3.5" />
          <path
            d="M58,26 C36,28 24,52 28,74 C32,94 48,104 68,100 C88,96 96,76 92,56 C88,36 74,24 58,26 Z"
            fill="#F59E0B"
            stroke="#92400E"
            strokeWidth="4"
          />
          <path
            d="M42,38 C34,50 34,68 42,80"
            fill="none"
            stroke="#FEF08A"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M66,34 C82,42 86,62 80,78"
            fill="none"
            stroke="#EA580C"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.55"
          />
        </svg>
      )

    case 'pisang':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <path d="M26,86 C56,96 94,74 96,26 C88,24 82,30 78,42 C70,64 48,74 28,74 Z" fill="#FACC15" stroke="#A16207" strokeWidth="4" strokeLinejoin="round" />
          <path d="M90,22 L98,28" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
          <path d="M44,82 Q68,78 82,56" fill="none" stroke="#FEF08A" strokeWidth="4" strokeLinecap="round" />
        </svg>
      )

    case 'jeruk':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <ellipse cx="72" cy="24" rx="12" ry="6" transform="rotate(-20 72 24)" fill="#22C55E" stroke="#166534" strokeWidth="3" />
          <circle cx="60" cy="64" r="36" fill="#FB923C" stroke="#C2410C" strokeWidth="4" />
          <circle cx="46" cy="50" r="3" fill="#FED7AA" />
          <circle cx="38" cy="62" r="2.5" fill="#FED7AA" />
          <circle cx="48" cy="70" r="2" fill="#FED7AA" />
          <path d="M42,42 Q50,36 60,38" fill="none" stroke="#FFEDD5" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      )

    case 'semangka':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <path d="M16,66 A46,46 0 0,0 104,66 Z" fill="#16A34A" stroke="#14532D" strokeWidth="4" strokeLinejoin="round" />
          <path d="M24,66 A38,38 0 0,0 96,66 Z" fill="#DCFCE7" />
          <path d="M28,66 A34,34 0 0,0 92,66 Z" fill="#F43F5E" stroke="#9F1239" strokeWidth="3" />
          <circle cx="46" cy="76" r="3" fill="#1E293B" />
          <circle cx="60" cy="84" r="3" fill="#1E293B" />
          <circle cx="74" cy="76" r="3" fill="#1E293B" />
          <circle cx="56" cy="72" r="2.5" fill="#1E293B" />
          <circle cx="66" cy="72" r="2.5" fill="#1E293B" />
        </svg>
      )

    case 'stroberi':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <path d="M60,34 C34,34 26,56 36,78 C44,96 54,104 60,104 C66,104 76,96 84,78 C94,56 86,34 60,34 Z" fill="#F43F5E" stroke="#9F1239" strokeWidth="4" />
          <path d="M36,36 L48,44 L60,30 L72,44 L84,36 L70,26 L60,18 L50,26 Z" fill="#22C55E" stroke="#166534" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="48" cy="56" r="2.5" fill="#FDE047" />
          <circle cx="64" cy="54" r="2.5" fill="#FDE047" />
          <circle cx="74" cy="66" r="2.5" fill="#FDE047" />
          <circle cx="54" cy="72" r="2.5" fill="#FDE047" />
          <circle cx="62" cy="86" r="2.5" fill="#FDE047" />
          <circle cx="46" cy="76" r="2.5" fill="#FDE047" />
        </svg>
      )

    case 'wortel':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <path d="M74,34 Q82,16 94,20 M76,36 Q96,24 102,36 M74,38 Q92,40 94,50" fill="none" stroke="#22C55E" strokeWidth="6" strokeLinecap="round" />
          <path d="M22,96 L64,32 C72,26 88,42 82,52 Z" fill="#F97316" stroke="#9A3412" strokeWidth="4" strokeLinejoin="round" />
          <path d="M56,48 L66,56 M44,64 L54,70 M34,78 L42,84" stroke="#FED7AA" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      )

    case 'brokoli':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <path d="M48,66 L44,102 L76,102 L72,66 Z" fill="#86EFAC" stroke="#166534" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="38" cy="54" r="18" fill="#16A34A" stroke="#14532D" strokeWidth="4" />
          <circle cx="82" cy="54" r="18" fill="#16A34A" stroke="#14532D" strokeWidth="4" />
          <circle cx="60" cy="40" r="22" fill="#22C55E" stroke="#14532D" strokeWidth="4" />
          <circle cx="60" cy="60" r="16" fill="#22C55E" />
        </svg>
      )

    case 'jagung':
      return (
        <svg viewBox="0 0 120 120" className={finalClass} aria-hidden="true">
          <ellipse cx="60" cy="54" rx="22" ry="36" fill="#FACC15" stroke="#A16207" strokeWidth="4" />
          <path d="M44,44 L76,44 M42,56 L78,56 M44,68 L76,68 M54,24 L54,84 M66,24 L66,84" stroke="#CA8A04" strokeWidth="2.5" />
          <path d="M36,64 C28,88 46,102 60,104 C48,92 44,78 44,64 Z" fill="#22C55E" stroke="#166534" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M84,64 C92,88 74,102 60,104 C72,92 76,78 76,64 Z" fill="#22C55E" stroke="#166534" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      )
  }
}
