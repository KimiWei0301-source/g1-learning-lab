import { useId } from 'react';

export interface MandarinL04BadgeProps {
  badgeId: string;
  unlocked: boolean;
  sizeClass?: string;
}

/**
 * 5 Original Pure-Vector Starry Detective SVG Badges for Mandarin 1A Lesson 4 《請問》:
 * - star-telescope:       星空望遠鏡徽章 (Stage 1)
 * - sparkle-magnifier:    閃亮放大鏡徽章 (Stage 2)
 * - question-balloon:     問句氣球徽章 (Stage 3)
 * - polite-question-mark: 禮貌問號徽章 (Stage 4)
 * - starry-detective-cup: 星空偵探金盃徽章 (Stage 5)
 * All <defs> isolated via React useId(), ZERO <title> tooltips.
 */
export function MandarinL04Badge({
  badgeId,
  unlocked,
  sizeClass = 'w-16 h-16',
}: MandarinL04BadgeProps) {
  const uid = useId().replace(/:/g, '');
  const ringGrad = `m1l4-ring-${uid}`;
  const innerGrad = `m1l4-inner-${uid}`;

  const strokeColor = unlocked ? '#4338ca' : '#94a3b8';
  const accentColor = unlocked ? '#f59e0b' : '#cbd5e1';

  return (
    <svg
      viewBox="0 0 80 80"
      className={`${sizeClass} shrink-0 select-none`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={ringGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={unlocked ? '#818cf8' : '#e2e8f0'} />
          <stop offset="100%" stopColor={unlocked ? '#4f46e5' : '#cbd5e1'} />
        </linearGradient>
        <linearGradient id={innerGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={unlocked ? '#eef2ff' : '#f8fafc'} />
          <stop offset="100%" stopColor={unlocked ? '#fef9c3' : '#f1f5f9'} />
        </linearGradient>
      </defs>

      <circle cx="40" cy="40" r="36" fill={`url(#${ringGrad})`} />
      <circle cx="40" cy="40" r="30" fill={`url(#${innerGrad})`} stroke={strokeColor} strokeWidth="2" />

      {badgeId === 'star-telescope' && (
        <g>
          {/* Starry spyglass telescope angled toward twinkling star */}
          <path d="M22 52 L48 30 L55 38 L29 60 Z" fill={unlocked ? '#6366f1' : '#94a3b8'} stroke={strokeColor} strokeWidth="2" />
          <path d="M44 26 L58 18 L64 26 L50 34 Z" fill={accentColor} stroke={strokeColor} strokeWidth="2" />
          <line x1="34" y1="50" x2="26" y2="62" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
          <line x1="38" y1="50" x2="46" y2="62" stroke={strokeColor} strokeWidth="3" strokeLinecap="round" />
          <polygon points="24,20 26,25 31,26 27,29 28,34 24,31 20,34 21,29 17,26 22,25" fill={unlocked ? '#facc15' : '#cbd5e1'} />
        </g>
      )}

      {badgeId === 'sparkle-magnifier' && (
        <g>
          {/* Sparkling magnifying glass */}
          <circle cx="36" cy="34" r="15" fill={unlocked ? '#e0f2fe' : '#e2e8f0'} stroke={accentColor} strokeWidth="4.5" />
          <line x1="47" y1="45" x2="59" y2="57" stroke={strokeColor} strokeWidth="6" strokeLinecap="round" />
          <polygon points="36,24 38,30 44,31 39,35 41,41 36,37 31,41 33,35 28,31 34,30" fill={unlocked ? '#f59e0b' : '#94a3b8'} />
        </g>
      )}

      {badgeId === 'question-balloon' && (
        <g>
          {/* Floating speech balloon with clean question curve */}
          <ellipse cx="40" cy="34" rx="18" ry="15" fill={unlocked ? '#38bdf8' : '#cbd5e1'} stroke={strokeColor} strokeWidth="2.4" />
          <polygon points="36,49 44,49 40,56" fill={unlocked ? '#38bdf8' : '#cbd5e1'} />
          <path d="M40 56 Q44 62 36 66" fill="none" stroke={strokeColor} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M35 30 C35 24 45 24 45 31 C45 35 40 36 40 40" fill="none" stroke="#ffffff" strokeWidth="3.6" strokeLinecap="round" />
          <circle cx="40" cy="44" r="2.2" fill="#ffffff" />
        </g>
      )}

      {badgeId === 'polite-question-mark' && (
        <g>
          {/* Golden polite question mark with tiny star dot */}
          <path
            d="M31 28 C31 18 50 18 50 29 C50 37 40 38 40 46"
            fill="none"
            stroke={unlocked ? '#4f46e5' : '#94a3b8'}
            strokeWidth="7"
            strokeLinecap="round"
          />
          <polygon
            points="40,51 42.5,56 48,56.5 44,60 45,65.5 40,62.5 35,65.5 36,60 32,56.5 37.5,56"
            fill={unlocked ? '#f59e0b' : '#94a3b8'}
          />
        </g>
      )}

      {badgeId === 'starry-detective-cup' && (
        <g>
          {/* Starry detective golden trophy */}
          <path
            d="M25 22 H55 V34 C55 44 48 50 40 50 C32 50 25 44 25 34 Z"
            fill={unlocked ? '#facc15' : '#cbd5e1'}
            stroke={strokeColor}
            strokeWidth="2.4"
          />
          <path d="M25 26 H19 C19 36 22 40 27 40" fill="none" stroke={strokeColor} strokeWidth="2.4" />
          <path d="M55 26 H61 C61 36 58 40 53 40" fill="none" stroke={strokeColor} strokeWidth="2.4" />
          <rect x="36" y="50" width="8" height="9" fill={unlocked ? '#f59e0b' : '#94a3b8'} />
          <rect x="27" y="58" width="26" height="6" rx="3" fill={strokeColor} />
          <polygon points="40,26 42.5,32 49,32.5 44,36.5 45.5,43 40,39.5 34.5,43 36,36.5 31,32.5 37.5,32" fill="#ffffff" />
        </g>
      )}
    </svg>
  );
}
