import { useId } from 'react';

export type MandarinL01BadgeId =
  | 'explorer-compass'
  | 'dino-magnifier'
  | 'left-right-footprints'
  | 'sentence-blocks'
  | 'trail-captain-cup';

export interface MandarinL01BadgeProps {
  badgeId: MandarinL01BadgeId | string;
  unlocked: boolean;
  sizeClass?: string;
}

/**
 * 5 original dinosaur-trail exploration pure-vector SVG badges for Mandarin 1A Lesson 1 《一起走》:
 * 1. explorer-compass: 探險指南針徽章
 * 2. dino-magnifier: 恐龍放大鏡徽章
 * 3. left-right-footprints: 左右腳印徽章
 * 4. sentence-blocks: 句型積木徽章
 * 5. trail-captain-cup: 探險小隊長金盃徽章
 * All SVG <defs> IDs are isolated via useId() and ZERO <title> elements are used.
 */
export function MandarinL01Badge({
  badgeId,
  unlocked,
  sizeClass = 'w-16 h-16',
}: MandarinL01BadgeProps) {
  const uid = useId().replace(/:/g, '');
  const rimGrad = `m1l1-rim-${uid}`;
  const bgGrad = `m1l1-bg-${uid}`;
  const goldGrad = `m1l1-gold-${uid}`;

  return (
    <svg
      viewBox="0 0 96 96"
      className={`${sizeClass} shrink-0 select-none transition-transform`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={rimGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={unlocked ? '#2dd4bf' : '#cbd5e1'} />
          <stop offset="50%" stopColor={unlocked ? '#059669' : '#94a3b8'} />
          <stop offset="100%" stopColor={unlocked ? '#065f46' : '#64748b'} />
        </linearGradient>
        <radialGradient id={bgGrad} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor={unlocked ? '#ffffff' : '#f1f5f9'} />
          <stop offset="100%" stopColor={unlocked ? '#ccfbf1' : '#e2e8f0'} />
        </radialGradient>
        <linearGradient id={goldGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={unlocked ? '#fef08a' : '#cbd5e1'} />
          <stop offset="55%" stopColor={unlocked ? '#f59e0b' : '#94a3b8'} />
          <stop offset="100%" stopColor={unlocked ? '#b45309' : '#64748b'} />
        </linearGradient>
      </defs>

      <circle
        cx="48"
        cy="48"
        r="44"
        fill={`url(#${rimGrad})`}
        stroke={unlocked ? '#064e3b' : '#64748b'}
        strokeWidth="2.5"
      />
      <circle cx="48" cy="48" r="37" fill={`url(#${bgGrad})`} />

      <g opacity={unlocked ? 1 : 0.42}>
        {badgeId === 'explorer-compass' && (
          <g>
            {/* Explorer brass compass */}
            <circle
              cx="48"
              cy="48"
              r="24"
              fill={unlocked ? '#fef3c7' : '#e2e8f0'}
              stroke={unlocked ? '#b45309' : '#64748b'}
              strokeWidth="3.5"
            />
            <circle cx="48" cy="48" r="18" fill="none" stroke={unlocked ? '#d97706' : '#94a3b8'} strokeWidth="1.5" strokeDasharray="3 3" />
            {/* North/South needle */}
            <polygon
              points="48,26 54,48 48,52 42,48"
              fill={unlocked ? '#ef4444' : '#64748b'}
              stroke={unlocked ? '#991b1b' : '#475569'}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <polygon
              points="48,70 54,48 48,44 42,48"
              fill={unlocked ? '#0ea5e9' : '#94a3b8'}
              stroke={unlocked ? '#0369a1' : '#475569'}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <circle cx="48" cy="48" r="4.5" fill={`url(#${goldGrad})`} stroke={unlocked ? '#78350f' : '#475569'} strokeWidth="1.5" />
          </g>
        )}

        {badgeId === 'dino-magnifier' && (
          <g>
            {/* Magnifier handle */}
            <line
              x1="58"
              y1="58"
              x2="72"
              y2="72"
              stroke={unlocked ? '#b45309' : '#64748b'}
              strokeWidth="8"
              strokeLinecap="round"
            />
            {/* Magnifier lens rim */}
            <circle
              cx="44"
              cy="44"
              r="20"
              fill={unlocked ? '#ecfdf5' : '#e2e8f0'}
              stroke={unlocked ? '#059669' : '#64748b'}
              strokeWidth="4.5"
            />
            {/* Cute baby dino silhouette inside lens */}
            <circle cx="44" cy="44" r="11" fill={unlocked ? '#22c55e' : '#94a3b8'} />
            <circle cx="40" cy="42" r="2.2" fill="#0f172a" />
            <circle cx="48" cy="42" r="2.2" fill="#0f172a" />
            <path d="M40 48 Q44 52 48 48" fill="none" stroke="#065f46" strokeWidth="2" strokeLinecap="round" />
            {/* Lens shine */}
            <path d="M32 34 Q36 29 42 30" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {badgeId === 'left-right-footprints' && (
          <g>
            {/* Left green dino footprint */}
            <g transform="translate(34, 52) rotate(-10)">
              <ellipse cx="0" cy="6" rx="9" ry="11" fill={unlocked ? '#10b981' : '#94a3b8'} stroke={unlocked ? '#065f46' : '#475569'} strokeWidth="2" />
              <circle cx="-8" cy="-8" r="4" fill={unlocked ? '#10b981' : '#94a3b8'} />
              <circle cx="0" cy="-12" r="4.2" fill={unlocked ? '#10b981' : '#94a3b8'} />
              <circle cx="8" cy="-8" r="4" fill={unlocked ? '#10b981' : '#94a3b8'} />
            </g>
            {/* Right orange dino footprint */}
            <g transform="translate(62, 44) rotate(10)">
              <ellipse cx="0" cy="6" rx="9" ry="11" fill={unlocked ? '#f97316' : '#94a3b8'} stroke={unlocked ? '#9a3412' : '#475569'} strokeWidth="2" />
              <circle cx="-8" cy="-8" r="4" fill={unlocked ? '#f97316' : '#94a3b8'} />
              <circle cx="0" cy="-12" r="4.2" fill={unlocked ? '#f97316' : '#94a3b8'} />
              <circle cx="8" cy="-8" r="4" fill={unlocked ? '#f97316' : '#94a3b8'} />
            </g>
          </g>
        )}

        {badgeId === 'sentence-blocks' && (
          <g>
            {/* 3 interlocking colorful sentence blocks */}
            <rect
              x="21"
              y="46"
              width="22"
              height="22"
              rx="5"
              fill={unlocked ? '#10b981' : '#94a3b8'}
              stroke={unlocked ? '#065f46' : '#475569'}
              strokeWidth="2.2"
            />
            <rect
              x="47"
              y="46"
              width="22"
              height="22"
              rx="5"
              fill={unlocked ? '#f97316' : '#94a3b8'}
              stroke={unlocked ? '#9a3412' : '#475569'}
              strokeWidth="2.2"
            />
            <rect
              x="34"
              y="24"
              width="22"
              height="22"
              rx="5"
              fill={`url(#${goldGrad})`}
              stroke={unlocked ? '#92400e' : '#475569'}
              strokeWidth="2.2"
            />
            <circle cx="45" cy="35" r="4" fill="#ffffff" opacity="0.85" />
            <circle cx="32" cy="57" r="4" fill="#ffffff" opacity="0.85" />
            <circle cx="58" cy="57" r="4" fill="#ffffff" opacity="0.85" />
          </g>
        )}

        {badgeId === 'trail-captain-cup' && (
          <g>
            {/* Golden explorer captain trophy cup */}
            <path
              d="M30 28 L66 28 L62 49 C60 57 54 61 48 61 C42 61 36 57 34 49 Z"
              fill={`url(#${goldGrad})`}
              stroke={unlocked ? '#92400e' : '#475569'}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M30 34 C22 34 21 44 29 47 M66 34 C74 34 75 44 67 47"
              fill="none"
              stroke={unlocked ? '#d97706' : '#64748b'}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <rect x="44" y="61" width="8" height="8" fill={unlocked ? '#b45309' : '#64748b'} />
            <rect x="33" y="69" width="30" height="6" rx="3" fill={unlocked ? '#92400e' : '#475569'} />
            <polygon
              points="48,34 50.8,41 58,41.6 52.4,46.2 54.2,53 48,49.2 41.8,53 43.6,46.2 38,41.6 45.2,41"
              fill={unlocked ? '#059669' : '#cbd5e1'}
              stroke={unlocked ? '#064e3b' : '#475569'}
              strokeWidth="1.5"
            />
          </g>
        )}
      </g>
    </svg>
  );
}
