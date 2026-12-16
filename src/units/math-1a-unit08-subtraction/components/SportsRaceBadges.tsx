import { useId } from 'react';

export type SportsRaceBadgeId =
  | 'checkered-flag'
  | 'baseball'
  | 'bat-trophy'
  | 'referee-whistle'
  | 'double-crown';

export interface SportsRaceBadgeProps {
  badgeId: SportsRaceBadgeId | string;
  unlocked: boolean;
  sizeClass?: string;
}

/**
 * 5 original Baseball x F1 pure-vector SVG badges for Unit 8:
 * 1. checkered-flag: 極速方格旗徽章
 * 2. baseball: 紅白縫線棒球徽章
 * 3. bat-trophy: 金色球棒獎盃徽章
 * 4. referee-whistle: 裁判金哨徽章
 * 5. double-crown: 雙冠王金盃徽章
 * All defs IDs are isolated via useId() and ZERO title tooltips are used.
 */
export function SportsRaceBadge({
  badgeId,
  unlocked,
  sizeClass = 'w-16 h-16',
}: SportsRaceBadgeProps) {
  const uid = useId().replace(/:/g, '');
  const rimGrad = `sr-rim-${uid}`;
  const bgGrad = `sr-bg-${uid}`;
  const goldGrad = `sr-gold-${uid}`;

  return (
    <svg
      viewBox="0 0 96 96"
      className={`${sizeClass} shrink-0 select-none transition-transform`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={rimGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={unlocked ? '#f97316' : '#cbd5e1'} />
          <stop offset="50%" stopColor={unlocked ? '#dc2626' : '#94a3b8'} />
          <stop offset="100%" stopColor={unlocked ? '#991b1b' : '#64748b'} />
        </linearGradient>
        <radialGradient id={bgGrad} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor={unlocked ? '#ffffff' : '#f1f5f9'} />
          <stop offset="100%" stopColor={unlocked ? '#ffedd5' : '#e2e8f0'} />
        </radialGradient>
        <linearGradient id={goldGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={unlocked ? '#fef08a' : '#cbd5e1'} />
          <stop offset="50%" stopColor={unlocked ? '#f59e0b' : '#94a3b8'} />
          <stop offset="100%" stopColor={unlocked ? '#b45309' : '#64748b'} />
        </linearGradient>
      </defs>

      <circle
        cx="48"
        cy="48"
        r="44"
        fill={`url(#${rimGrad})`}
        stroke={unlocked ? '#7f1d1d' : '#64748b'}
        strokeWidth="2.5"
      />
      <circle cx="48" cy="48" r="37" fill={`url(#${bgGrad})`} />

      <g opacity={unlocked ? 1 : 0.42}>
        {badgeId === 'checkered-flag' && (
          <g>
            {/* F1 Checkered flag + red speed stripe */}
            <line
              x1="28"
              y1="24"
              x2="28"
              y2="72"
              stroke={unlocked ? '#334155' : '#64748b'}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <rect
              x="31"
              y="26"
              width="38"
              height="26"
              rx="3"
              fill="#ffffff"
              stroke={unlocked ? '#0f172a' : '#475569'}
              strokeWidth="2.5"
            />
            <rect x="31" y="26" width="9.5" height="8.6" fill={unlocked ? '#0f172a' : '#64748b'} />
            <rect x="50" y="26" width="9.5" height="8.6" fill={unlocked ? '#0f172a' : '#64748b'} />
            <rect x="40.5" y="34.6" width="9.5" height="8.6" fill={unlocked ? '#0f172a' : '#64748b'} />
            <rect x="59.5" y="34.6" width="9.5" height="8.6" fill={unlocked ? '#0f172a' : '#64748b'} />
            <rect x="31" y="43.2" width="9.5" height="8.8" fill={unlocked ? '#0f172a' : '#64748b'} />
            <rect x="50" y="43.2" width="9.5" height="8.8" fill={unlocked ? '#0f172a' : '#64748b'} />
            <path
              d="M36 64 L66 64"
              stroke={unlocked ? '#dc2626' : '#94a3b8'}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M44 71 L62 71"
              stroke={unlocked ? '#f59e0b' : '#94a3b8'}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>
        )}

        {badgeId === 'baseball' && (
          <g>
            {/* Classic red-stitched baseball */}
            <circle
              cx="48"
              cy="48"
              r="24"
              fill="#ffffff"
              stroke={unlocked ? '#94a3b8' : '#64748b'}
              strokeWidth="2.5"
            />
            <path
              d="M32 30 Q43 48 32 66"
              fill="none"
              stroke={unlocked ? '#dc2626' : '#64748b'}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="4 4"
            />
            <path
              d="M64 30 Q53 48 64 66"
              fill="none"
              stroke={unlocked ? '#dc2626' : '#64748b'}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="4 4"
            />
            <circle cx="48" cy="48" r="24" fill="none" stroke={unlocked ? '#dc2626' : '#64748b'} strokeWidth="2" />
          </g>
        )}

        {badgeId === 'bat-trophy' && (
          <g>
            {/* Crossed golden baseball bats + star */}
            <line
              x1="27"
              y1="68"
              x2="67"
              y2="28"
              stroke={`url(#${goldGrad})`}
              strokeWidth="9"
              strokeLinecap="round"
            />
            <line
              x1="69"
              y1="68"
              x2="29"
              y2="28"
              stroke={`url(#${goldGrad})`}
              strokeWidth="9"
              strokeLinecap="round"
            />
            <circle
              cx="48"
              cy="48"
              r="11"
              fill={unlocked ? '#ffffff' : '#e2e8f0'}
              stroke={unlocked ? '#b45309' : '#64748b'}
              strokeWidth="2.5"
            />
            <polygon
              points="48,39 50.6,45 57,45.6 52,49.8 53.5,56 48,52.6 42.5,56 44,49.8 39,45.6 45.4,45"
              fill={unlocked ? '#f59e0b' : '#64748b'}
            />
          </g>
        )}

        {badgeId === 'referee-whistle' && (
          <g>
            {/* Golden referee whistle + + / - emblem */}
            <path
              d="M23 53 C23 40 35 34 48 37 L69 39 L74 47 L56 55 C54 64 45 70 36 68 C27 66 23 60 23 53 Z"
              fill={`url(#${goldGrad})`}
              stroke={unlocked ? '#78350f' : '#475569'}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <circle cx="38" cy="54" r="6" fill="#ffffff" />
            <path
              d="M36 25 L44 25 M40 21 L40 29"
              stroke={unlocked ? '#0284c7' : '#64748b'}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M54 25 L62 25"
              stroke={unlocked ? '#dc2626' : '#64748b'}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </g>
        )}

        {badgeId === 'double-crown' && (
          <g>
            {/* Double champion gold trophy cup */}
            <path
              d="M30 28 L66 28 L62 49 C60 57 54 61 48 61 C42 61 36 57 34 49 Z"
              fill={`url(#${goldGrad})`}
              stroke={unlocked ? '#92400e' : '#475569'}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M30 33 C22 33 21 44 29 47 M66 33 C74 33 75 44 67 47"
              fill="none"
              stroke={unlocked ? '#d97706' : '#64748b'}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <rect x="44" y="61" width="8" height="9" fill={unlocked ? '#b45309' : '#64748b'} />
            <rect x="33" y="69" width="30" height="6" rx="3" fill={unlocked ? '#92400e' : '#475569'} />
            <polygon
              points="48,34 50.5,40 57,40.6 52,44.8 53.5,51 48,47.5 42.5,51 44,44.8 39,40.6 45.5,40"
              fill="#ffffff"
            />
          </g>
        )}
      </g>
    </svg>
  );
}
