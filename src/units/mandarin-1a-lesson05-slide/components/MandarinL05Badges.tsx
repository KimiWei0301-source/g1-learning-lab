import { useId } from 'react';

export interface MandarinL05BadgeProps {
  badgeId: string;
  unlocked: boolean;
  sizeClass?: string;
}

/**
 * 5 Original Pure-Vector Rainbow Slide SVG Badges for Mandarin 1A Lesson 5 《七彩的滑梯》:
 * - seven-color-rainbow: 七彩彩虹徽章 (Stage 1)
 * - rainbow-palette:     彩虹調色盤徽章 (Stage 2)
 * - bubble-cloud:        泡泡雲朵徽章 (Stage 3)
 * - cloud-slide:         雲朵滑梯徽章 (Stage 4)
 * - rainbow-park-cup:    彩虹樂園金盃徽章 (Stage 5)
 * All `<defs>` isolated via React `useId()`, ZERO `<title>` tooltips.
 */
export function MandarinL05Badge({
  badgeId,
  unlocked,
  sizeClass = 'w-16 h-16',
}: MandarinL05BadgeProps) {
  const uid = useId().replace(/:/g, '');
  const ringGrad = `m1l5-ring-${uid}`;
  const innerGrad = `m1l5-inner-${uid}`;

  const strokeColor = unlocked ? '#be185d' : '#94a3b8';

  return (
    <svg
      viewBox="0 0 80 80"
      className={`${sizeClass} shrink-0 select-none`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={ringGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={unlocked ? '#f472b6' : '#e2e8f0'} />
          <stop offset="50%" stopColor={unlocked ? '#fb923c' : '#cbd5e1'} />
          <stop offset="100%" stopColor={unlocked ? '#38bdf8' : '#cbd5e1'} />
        </linearGradient>
        <linearGradient id={innerGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={unlocked ? '#fdf2f8' : '#f8fafc'} />
          <stop offset="100%" stopColor={unlocked ? '#fef9c3' : '#f1f5f9'} />
        </linearGradient>
      </defs>

      <circle cx="40" cy="40" r="36" fill={`url(#${ringGrad})`} />
      <circle cx="40" cy="40" r="30" fill={`url(#${innerGrad})`} stroke={strokeColor} strokeWidth="2" />

      {badgeId === 'seven-color-rainbow' && (
        <g>
          <path d="M18 50 A22 22 0 0 1 62 50" fill="none" stroke={unlocked ? '#ef4444' : '#94a3b8'} strokeWidth="4.5" strokeLinecap="round" />
          <path d="M23 50 A17 17 0 0 1 57 50" fill="none" stroke={unlocked ? '#facc15' : '#cbd5e1'} strokeWidth="4.5" strokeLinecap="round" />
          <path d="M28 50 A12 12 0 0 1 52 50" fill="none" stroke={unlocked ? '#22c55e' : '#94a3b8'} strokeWidth="4.5" strokeLinecap="round" />
          <path d="M33 50 A7 7 0 0 1 47 50" fill="none" stroke={unlocked ? '#38bdf8' : '#cbd5e1'} strokeWidth="4" strokeLinecap="round" />
          <circle cx="22" cy="52" r="6" fill="#ffffff" stroke={strokeColor} strokeWidth="1.6" />
          <circle cx="58" cy="52" r="6" fill="#ffffff" stroke={strokeColor} strokeWidth="1.6" />
        </g>
      )}

      {badgeId === 'rainbow-palette' && (
        <g>
          <path
            d="M20 42 C20 26 34 20 48 22 C58 24 62 32 60 44 C58 54 48 58 38 56 C33 55 32 50 28 50 C22 50 20 48 20 42 Z"
            fill={unlocked ? '#fde68a' : '#e2e8f0'}
            stroke={strokeColor}
            strokeWidth="2.2"
          />
          <circle cx="31" cy="34" r="3.8" fill={unlocked ? '#ef4444' : '#94a3b8'} />
          <circle cx="42" cy="30" r="3.8" fill={unlocked ? '#facc15' : '#94a3b8'} />
          <circle cx="52" cy="36" r="3.8" fill={unlocked ? '#22c55e' : '#94a3b8'} />
          <circle cx="49" cy="47" r="3.8" fill={unlocked ? '#38bdf8' : '#94a3b8'} />
          <circle cx="29" cy="45" r="3.5" fill="#ffffff" stroke={strokeColor} strokeWidth="1.5" />
        </g>
      )}

      {badgeId === 'bubble-cloud' && (
        <g>
          <circle cx="32" cy="46" r="10" fill="#ffffff" stroke={strokeColor} strokeWidth="2" />
          <circle cx="44" cy="44" r="12" fill="#ffffff" stroke={strokeColor} strokeWidth="2" />
          <circle cx="52" cy="48" r="8" fill="#ffffff" stroke={strokeColor} strokeWidth="2" />
          <circle cx="32" cy="26" r="7" fill={unlocked ? '#fbcfe8' : '#e2e8f0'} stroke={unlocked ? '#ec4899' : '#94a3b8'} strokeWidth="2" />
          <circle cx="48" cy="24" r="5.5" fill={unlocked ? '#bae6fd' : '#e2e8f0'} stroke={unlocked ? '#0284c7' : '#94a3b8'} strokeWidth="2" />
          <circle cx="58" cy="34" r="4.5" fill={unlocked ? '#fef08a' : '#e2e8f0'} stroke={unlocked ? '#eab308' : '#94a3b8'} strokeWidth="1.8" />
        </g>
      )}

      {badgeId === 'cloud-slide' && (
        <g>
          <line x1="24" y1="56" x2="32" y2="28" stroke={strokeColor} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M32 30 Q46 30 58 54" fill="none" stroke={unlocked ? '#f43f5e' : '#94a3b8'} strokeWidth="5" strokeLinecap="round" />
          <path d="M31 35 Q44 35 55 56" fill="none" stroke={unlocked ? '#38bdf8' : '#cbd5e1'} strokeWidth="4" strokeLinecap="round" />
          <circle cx="30" cy="26" r="7" fill="#ffffff" stroke={strokeColor} strokeWidth="1.8" />
          <circle cx="38" cy="25" r="6" fill="#ffffff" stroke={strokeColor} strokeWidth="1.8" />
        </g>
      )}

      {badgeId === 'rainbow-park-cup' && (
        <g>
          <path
            d="M25 22 H55 V34 C55 44 48 50 40 50 C32 50 25 44 25 34 Z"
            fill={unlocked ? '#facc15' : '#cbd5e1'}
            stroke={strokeColor}
            strokeWidth="2.4"
          />
          <path d="M25 26 H19 C19 36 22 40 27 40" fill="none" stroke={strokeColor} strokeWidth="2.4" />
          <path d="M55 26 H61 C61 36 58 40 53 40" fill="none" stroke={strokeColor} strokeWidth="2.4" />
          <rect x="36" y="50" width="8" height="9" fill={unlocked ? '#f472b6' : '#94a3b8'} />
          <rect x="27" y="58" width="26" height="6" rx="3" fill={strokeColor} />
          <polygon points="40,26 42.5,32 49,32.5 44,36.5 45.5,43 40,39.5 34.5,43 36,36.5 31,32.5 37.5,32" fill="#ffffff" />
        </g>
      )}
    </svg>
  );
}
