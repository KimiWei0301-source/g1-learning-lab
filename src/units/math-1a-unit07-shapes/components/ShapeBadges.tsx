import { useId } from 'react';

export type ShapeBadgeId =
  | 'rolling-star-orb'
  | 'stamp-square-spirit'
  | 'whirl-triangle-spirit'
  | 'rainbow-collage-spirit'
  | 'gym-champion-star';

export interface ShapeBadgeProps {
  badgeId: ShapeBadgeId | string;
  unlocked: boolean;
  sizeClass?: string;
}

/**
 * 5 original geometric energy-spirit pure-vector SVG badges for Unit 7:
 * 1. rolling-star-orb: 滾滾星光球精靈徽章
 * 2. stamp-square-spirit: 印泥方方精靈徽章
 * 3. whirl-triangle-spirit: 旋風三角精靈徽章
 * 4. rainbow-collage-spirit: 彩虹拼貼精靈徽章
 * 5. gym-champion-star: 道館冠軍金星徽章
 * All SVG defs IDs are isolated via useId() and ZERO title elements are used.
 */
export function ShapeBadge({
  badgeId,
  unlocked,
  sizeClass = 'w-16 h-16',
}: ShapeBadgeProps) {
  const uid = useId().replace(/:/g, '');
  const rimGrad = `shp-rim-${uid}`;
  const bgGrad = `shp-bg-${uid}`;
  const orbGrad = `shp-orb-${uid}`;

  return (
    <svg
      viewBox="0 0 96 96"
      className={`${sizeClass} shrink-0 select-none transition-transform`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={rimGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={unlocked ? '#818cf8' : '#cbd5e1'} />
          <stop offset="50%" stopColor={unlocked ? '#6366f1' : '#94a3b8'} />
          <stop offset="100%" stopColor={unlocked ? '#4338ca' : '#64748b'} />
        </linearGradient>
        <radialGradient id={bgGrad} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor={unlocked ? '#eef2ff' : '#f1f5f9'} />
          <stop offset="100%" stopColor={unlocked ? '#c7d2fe' : '#e2e8f0'} />
        </radialGradient>
        <radialGradient id={orbGrad} cx="32%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="55%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#4c1d95" />
        </radialGradient>
      </defs>

      <circle cx="48" cy="48" r="44" fill={`url(#${rimGrad})`} />
      <circle cx="48" cy="48" r="37" fill={`url(#${bgGrad})`} />

      {badgeId === 'rolling-star-orb' && (
        <g opacity={unlocked ? 1 : 0.45}>
          <circle
            cx="48"
            cy="48"
            r="22"
            fill={unlocked ? `url(#${orbGrad})` : '#94a3b8'}
            stroke={unlocked ? '#3730a3' : '#64748b'}
            strokeWidth="3"
          />
          <circle cx="41" cy="44" r="3" fill="#fff" />
          <circle cx="55" cy="44" r="3" fill="#fff" />
          <path d="M42 53 Q48 58 54 53" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
          <polygon
            points="70,22 72,27 77,28 73,31 74,36 70,33 66,36 67,31 63,28 68,27"
            fill={unlocked ? '#f59e0b' : '#cbd5e1'}
          />
        </g>
      )}

      {badgeId === 'stamp-square-spirit' && (
        <g opacity={unlocked ? 1 : 0.45}>
          <rect
            x="26"
            y="26"
            width="44"
            height="44"
            rx="7"
            fill={unlocked ? '#38bdf8' : '#94a3b8'}
            stroke={unlocked ? '#0369a1' : '#64748b'}
            strokeWidth="3.2"
          />
          <rect
            x="33"
            y="33"
            width="30"
            height="30"
            rx="4"
            fill="none"
            stroke="#e0f2fe"
            strokeWidth="2.2"
            strokeDasharray="4 3"
          />
          <circle cx="42" cy="45" r="2.8" fill="#0c4a6e" />
          <circle cx="54" cy="45" r="2.8" fill="#0c4a6e" />
          <path d="M43 54 Q48 58 53 54" fill="none" stroke="#0c4a6e" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )}

      {badgeId === 'whirl-triangle-spirit' && (
        <g opacity={unlocked ? 1 : 0.45}>
          <path
            d="M22 64 A30 30 0 0 1 74 32"
            fill="none"
            stroke={unlocked ? '#f59e0b' : '#cbd5e1'}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="6 4"
          />
          <polygon
            points="48,22 72,66 24,66"
            fill={unlocked ? '#f43f5e' : '#94a3b8'}
            stroke={unlocked ? '#9f1239' : '#64748b'}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="43" cy="50" r="2.6" fill="#fff" />
          <circle cx="53" cy="50" r="2.6" fill="#fff" />
          <path d="M44 58 Q48 61 52 58" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}

      {badgeId === 'rainbow-collage-spirit' && (
        <g opacity={unlocked ? 1 : 0.45}>
          <polygon
            points="48,20 63,40 33,40"
            fill={unlocked ? '#fb7185' : '#94a3b8'}
            stroke={unlocked ? '#be123c' : '#64748b'}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect
            x="33"
            y="43"
            width="30"
            height="22"
            rx="4"
            fill={unlocked ? '#34d399' : '#94a3b8'}
            stroke={unlocked ? '#047857' : '#64748b'}
            strokeWidth="2.5"
          />
          <circle cx="38" cy="70" r="6" fill={unlocked ? '#fbbf24' : '#cbd5e1'} stroke={unlocked ? '#b45309' : '#64748b'} strokeWidth="2" />
          <circle cx="58" cy="70" r="6" fill={unlocked ? '#60a5fa' : '#cbd5e1'} stroke={unlocked ? '#1d4ed8' : '#64748b'} strokeWidth="2" />
        </g>
      )}

      {badgeId === 'gym-champion-star' && (
        <g opacity={unlocked ? 1 : 0.45}>
          <polygon
            points="48,17 56,35 76,37 61,50 65,70 48,60 31,70 35,50 20,37 40,35"
            fill={unlocked ? '#fbbf24' : '#94a3b8'}
            stroke={unlocked ? '#b45309' : '#64748b'}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="48" cy="46" r="10" fill={unlocked ? '#6366f1' : '#cbd5e1'} />
          <circle cx="45" cy="45" r="2" fill="#fff" />
          <circle cx="51" cy="45" r="2" fill="#fff" />
          <path d="M45 50 Q48 53 51 50" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
