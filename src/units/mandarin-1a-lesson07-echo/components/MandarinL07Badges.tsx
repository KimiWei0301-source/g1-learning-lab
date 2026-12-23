import { useId } from 'react';

export interface MandarinL07BadgeProps {
  badgeId: string;
  unlocked: boolean;
  sizeClass?: string;
}

/**
 * Five original pure-vector valley-echo SVG badges for Hanlin G1 Mandarin 1A Lesson 7 《回音》:
 * - canyon-megaphone (Stage 1: 山谷傳聲筒徽章)
 * - sound-vault-lock (Stage 2: 聲音密碼鎖徽章)
 * - golden-echo-wave (Stage 3: 金色聲波徽章)
 * - haha-smile-badge (Stage 4: 哈哈笑臉徽章)
 * - valley-echo-cup  (Stage 5: 山谷回音金盃徽章)
 * Uses React `useId()` to scope `<defs>` and ZERO `<title>` tooltips.
 */
export function MandarinL07Badge({
  badgeId,
  unlocked,
  sizeClass = 'w-16 h-16',
}: MandarinL07BadgeProps) {
  const uid = useId().replace(/:/g, '');
  const bgGrad = `l07-bg-${uid}`;
  const goldGrad = `l07-gold-${uid}`;
  const mountainGrad = `l07-mtn-${uid}`;

  return (
    <svg
      viewBox="0 0 96 96"
      className={`${sizeClass} shrink-0 select-none transition-transform duration-300 ${
        unlocked ? 'drop-shadow-sm' : 'opacity-45 grayscale'
      }`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={unlocked ? '#fef3c7' : '#e2e8f0'} />
          <stop offset="55%" stopColor={unlocked ? '#d1fae5' : '#cbd5e1'} />
          <stop offset="100%" stopColor={unlocked ? '#fde68a' : '#94a3b8'} />
        </linearGradient>
        <linearGradient id={goldGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id={mountainGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>

      {/* Outer medallion */}
      <circle
        cx="48"
        cy="48"
        r="44"
        fill={`url(#${bgGrad})`}
        stroke={unlocked ? '#d97706' : '#94a3b8'}
        strokeWidth="4"
      />
      <circle
        cx="48"
        cy="48"
        r="37"
        fill="none"
        stroke={unlocked ? '#ffffff' : '#cbd5e1'}
        strokeWidth="2"
        strokeDasharray="4 4"
      />

      {badgeId === 'canyon-megaphone' && (
        <g>
          {/* Distant emerald valley */}
          <path d="M18 68 L34 48 L48 64 L64 44 L78 68 Z" fill={`url(#${mountainGrad})`} opacity="0.35" />
          {/* Megaphone body */}
          <path
            d="M24 44 L54 30 L54 62 L24 52 Z"
            fill={`url(#${goldGrad})`}
            stroke="#78350f"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <rect x="20" y="43" width="8" height="10" rx="3" fill="#0f766e" stroke="#134e4a" strokeWidth="2" />
          <path d="M30 53 L34 66 L41 64 L37 54 Z" fill="#92400e" stroke="#78350f" strokeWidth="1.8" />
          {/* Sound wave arcs */}
          <path d="M61 38 Q68 46 61 54" fill="none" stroke="#059669" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M68 32 Q78 46 68 60" fill="none" stroke="#f59e0b" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      )}

      {badgeId === 'sound-vault-lock' && (
        <g>
          {/* Padlock shackle */}
          <path
            d="M34 44 V34 A14 14 0 0 1 62 34 V44"
            fill="none"
            stroke="#0f766e"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Wooden-gold vault body */}
          <rect
            x="24"
            y="42"
            width="48"
            height="34"
            rx="10"
            fill={`url(#${goldGrad})`}
            stroke="#78350f"
            strokeWidth="2.6"
          />
          {/* Mouth-square sound keyhole */}
          <rect x="37" y="50" width="22" height="17" rx="4" fill="#ffffff" stroke="#047857" strokeWidth="2.4" />
          <rect x="43" y="55" width="10" height="7" rx="2" fill="#f59e0b" />
          {/* Top sound sparkles */}
          <circle cx="24" cy="28" r="3" fill="#10b981" />
          <circle cx="72" cy="28" r="3" fill="#f59e0b" />
        </g>
      )}

      {badgeId === 'golden-echo-wave' && (
        <g>
          {/* Twin green canyon peaks */}
          <path d="M14 70 L28 32 L40 70 Z" fill={`url(#${mountainGrad})`} stroke="#065f46" strokeWidth="2" />
          <path d="M56 70 L68 30 L82 70 Z" fill={`url(#${mountainGrad})`} stroke="#065f46" strokeWidth="2" />
          {/* Outgoing turquoise wave */}
          <path d="M35 44 Q48 36 60 44" fill="none" stroke="#0ea5e9" strokeWidth="3.4" strokeLinecap="round" />
          {/* Rebounding golden echo waves */}
          <path d="M60 54 Q48 63 35 54" fill="none" stroke="#f59e0b" strokeWidth="3.8" strokeLinecap="round" />
          <polygon points="33,54 41,49 40,59" fill="#d97706" />
          {/* Sparkle star */}
          <polygon
            points="48,20 50,26 57,26 51,30 53,36 48,32 43,36 45,30 39,26 46,26"
            fill="#facc15"
            stroke="#b45309"
            strokeWidth="1.4"
          />
        </g>
      )}

      {badgeId === 'haha-smile-badge' && (
        <g>
          {/* Sunny laughing face */}
          <circle cx="48" cy="50" r="24" fill="#fde047" stroke="#b45309" strokeWidth="2.8" />
          {/* Happy curved eyes */}
          <path d="M35 44 Q40 38 44 44" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          <path d="M52 44 Q56 38 61 44" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          {/* Rosy cheeks */}
          <circle cx="33" cy="52" r="4" fill="#fda4af" opacity="0.85" />
          <circle cx="63" cy="52" r="4" fill="#fda4af" opacity="0.85" />
          {/* Wide open joyful laugh mouth */}
          <path d="M36 54 Q48 69 60 54 Z" fill="#ea580c" stroke="#7c2d12" strokeWidth="2.2" />
          <path d="M41 60 Q48 65 55 60" fill="none" stroke="#fecdd3" strokeWidth="2.2" strokeLinecap="round" />
          {/* Tiny floating joy sparkles */}
          <circle cx="24" cy="30" r="3.5" fill="#10b981" />
          <circle cx="72" cy="30" r="3.5" fill="#0ea5e9" />
        </g>
      )}

      {badgeId === 'valley-echo-cup' && (
        <g>
          {/* Twin golden handles */}
          <path d="M27 32 C17 32 17 50 29 50" fill="none" stroke="#d97706" strokeWidth="4" strokeLinecap="round" />
          <path d="M69 32 C79 32 79 50 67 50" fill="none" stroke="#d97706" strokeWidth="4" strokeLinecap="round" />
          {/* Cup chalice */}
          <path
            d="M27 26 H69 V44 C69 58 59 64 48 64 C37 64 27 58 27 44 Z"
            fill={`url(#${goldGrad})`}
            stroke="#78350f"
            strokeWidth="2.6"
          />
          {/* Stem & base */}
          <rect x="44" y="64" width="8" height="10" fill="#d97706" stroke="#78350f" strokeWidth="2" />
          <rect x="31" y="73" width="34" height="7" rx="3.5" fill="#047857" stroke="#064e3b" strokeWidth="2" />
          {/* Center emerald star + mini sound arcs */}
          <polygon
            points="48,34 51,41 59,41 53,46 55,53 48,49 41,53 43,46 37,41 45,41"
            fill="#ffffff"
            stroke="#047857"
            strokeWidth="1.5"
          />
        </g>
      )}
    </svg>
  );
}
