import { useId } from 'react';

export type MandarinL06BadgeId =
  | 'breeze-swing'
  | 'wood-puzzle-tag'
  | 'cloud-greeting'
  | 'flower-sentence'
  | 'cloud-swing-cup';

export interface MandarinL06BadgeProps {
  badgeId: string;
  unlocked: boolean;
  sizeClass?: string;
}

/**
 * 5 Original SVG badges for Hanlin Grade 1 Mandarin 1A Lesson 6 《秋千》.
 * All `<defs>` IDs are isolated via `useId()`, with ZERO `<title>` tooltips.
 */
export function MandarinL06Badge({
  badgeId,
  unlocked,
  sizeClass = 'w-12 h-12',
}: MandarinL06BadgeProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `m1l6-bg-${uid}`;
  const strokeMain = unlocked ? '#0f766e' : '#94a3b8';

  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 ${sizeClass}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="w-full h-full block">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={unlocked ? '#ccfbf1' : '#f1f5f9'} />
            <stop offset="100%" stopColor={unlocked ? '#99f6e4' : '#e2e8f0'} />
          </linearGradient>
        </defs>

        <circle
          cx="32"
          cy="32"
          r="29"
          fill={`url(#${gradId})`}
          stroke={unlocked ? '#14b8a6' : '#cbd5e1'}
          strokeWidth="3.5"
        />

        {badgeId === 'breeze-swing' && (
          <g>
            {/* Mini wooden A-frame swing + gentle breeze arc */}
            <line x1="16" y1="18" x2="48" y2="18" stroke={unlocked ? '#92400e' : '#94a3b8'} strokeWidth="4" strokeLinecap="round" />
            <line x1="20" y1="18" x2="14" y2="48" stroke={unlocked ? '#b45309' : '#94a3b8'} strokeWidth="3.5" strokeLinecap="round" />
            <line x1="44" y1="18" x2="50" y2="48" stroke={unlocked ? '#b45309' : '#94a3b8'} strokeWidth="3.5" strokeLinecap="round" />
            <line x1="26" y1="20" x2="28" y2="39" stroke={unlocked ? '#d97706' : '#cbd5e1'} strokeWidth="2.5" />
            <line x1="38" y1="20" x2="40" y2="39" stroke={unlocked ? '#d97706' : '#cbd5e1'} strokeWidth="2.5" />
            <rect x="24" y="38" width="20" height="5" rx="2.5" fill={unlocked ? '#0d9488' : '#94a3b8'} />
            <path d="M16 52 Q32 48 48 52" fill="none" stroke={unlocked ? '#38bdf8' : '#cbd5e1'} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {badgeId === 'wood-puzzle-tag' && (
          <g>
            {/* Two interlocking wooden puzzle blocks + sparkle */}
            <rect x="13" y="21" width="18" height="24" rx="5" fill={unlocked ? '#fcd34d' : '#cbd5e1'} stroke={unlocked ? '#b45309' : '#94a3b8'} strokeWidth="2.5" />
            <rect x="33" y="21" width="18" height="24" rx="5" fill={unlocked ? '#5eead4' : '#e2e8f0'} stroke={strokeMain} strokeWidth="2.5" />
            <circle cx="32" cy="33" r="4.5" fill={unlocked ? '#f59e0b' : '#94a3b8'} />
            <polygon
              points="32,10 34,15 39,16 35,19 36,24 32,21 28,24 29,19 25,16 30,15"
              fill={unlocked ? '#facc15' : '#cbd5e1'}
            />
          </g>
        )}

        {badgeId === 'cloud-greeting' && (
          <g>
            {/* Smiling cloud + rising golden sun */}
            <circle cx="43" cy="22" r="9" fill={unlocked ? '#fde047' : '#cbd5e1'} stroke={unlocked ? '#f59e0b' : '#94a3b8'} strokeWidth="2" />
            <circle cx="23" cy="37" r="9" fill="#ffffff" stroke={unlocked ? '#0ea5e9' : '#94a3b8'} strokeWidth="2.2" />
            <circle cx="34" cy="33" r="11" fill="#ffffff" stroke={unlocked ? '#0ea5e9' : '#94a3b8'} strokeWidth="2.2" />
            <circle cx="44" cy="38" r="8" fill="#ffffff" stroke={unlocked ? '#0ea5e9' : '#94a3b8'} strokeWidth="2.2" />
            <rect x="22" y="34" width="22" height="11" fill="#ffffff" />
            <circle cx="30" cy="36" r="1.6" fill={strokeMain} />
            <circle cx="38" cy="36" r="1.6" fill={strokeMain} />
            <path d="M31 40 Q34 43 37 40" fill="none" stroke={strokeMain} strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )}

        {badgeId === 'flower-sentence' && (
          <g>
            {/* Meadow flower trio + sunny stem */}
            <line x1="32" y1="30" x2="32" y2="50" stroke={unlocked ? '#16a34a' : '#94a3b8'} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M32 42 Q22 38 19 44" fill="none" stroke={unlocked ? '#22c55e' : '#94a3b8'} strokeWidth="3" strokeLinecap="round" />
            <path d="M32 40 Q42 36 45 42" fill="none" stroke={unlocked ? '#22c55e' : '#94a3b8'} strokeWidth="3" strokeLinecap="round" />
            <circle cx="32" cy="20" r="6" fill={unlocked ? '#f472b6' : '#cbd5e1'} />
            <circle cx="24" cy="27" r="6" fill={unlocked ? '#fb923c' : '#cbd5e1'} />
            <circle cx="40" cy="27" r="6" fill={unlocked ? '#c084fc' : '#cbd5e1'} />
            <circle cx="27" cy="34" r="5.5" fill={unlocked ? '#38bdf8' : '#cbd5e1'} />
            <circle cx="37" cy="34" r="5.5" fill={unlocked ? '#4ade80' : '#cbd5e1'} />
            <circle cx="32" cy="28" r="5.5" fill={unlocked ? '#fde047' : '#94a3b8'} />
          </g>
        )}

        {badgeId === 'cloud-swing-cup' && (
          <g>
            {/* Golden cloud-swing championship trophy */}
            <path
              d="M21 19 H43 V31 C43 38 38 43 32 43 C26 43 21 38 21 31 Z"
              fill={unlocked ? '#facc15' : '#cbd5e1'}
              stroke={unlocked ? '#b45309' : '#94a3b8'}
              strokeWidth="2.6"
            />
            <path d="M21 22 H15 C15 30 18 33 22 33" fill="none" stroke={unlocked ? '#b45309' : '#94a3b8'} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M43 22 H49 C49 30 46 33 42 33" fill="none" stroke={unlocked ? '#b45309' : '#94a3b8'} strokeWidth="2.6" strokeLinecap="round" />
            <rect x="29" y="43" width="6" height="6" fill={unlocked ? '#d97706' : '#94a3b8'} />
            <rect x="22" y="49" width="20" height="5" rx="2.5" fill={unlocked ? '#0f766e' : '#94a3b8'} />
            <polygon
              points="32,23 34,28 39,28.5 35,31.5 36.2,36.5 32,33.5 27.8,36.5 29,31.5 25,28.5 30,28"
              fill="#ffffff"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
