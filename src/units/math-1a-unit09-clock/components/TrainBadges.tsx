import { useId } from 'react';

export type TrainBadgeId = 'whistle' | 'locomotive' | 'station-clock' | 'sky-train' | 'dispatcher';

export interface TrainBadgeProps {
  badgeId: TrainBadgeId | string;
  unlocked: boolean;
  sizeClass?: string;
}

/**
 * 5 original train-themed pure-vector SVG badges for Unit 9:
 * 1. whistle: 金色小站長哨子徽章
 * 2. locomotive: 蒸汽準點火車頭徽章
 * 3. station-clock: 月台黃金大鐘徽章
 * 4. sky-train: 日月星空列車徽章
 * 5. dispatcher: 特級火車調度員徽章
 * All `<defs>` IDs are isolated via `useId()`, and ZERO `<title>` elements are used.
 */
export function TrainBadge({
  badgeId,
  unlocked,
  sizeClass = 'w-16 h-16',
}: TrainBadgeProps) {
  const uid = useId().replace(/:/g, '');
  const medalBg = `medal-bg-${uid}`;
  const medalRim = `medal-rim-${uid}`;
  const nightBg = `night-bg-${uid}`;

  return (
    <svg
      viewBox="0 0 96 96"
      className={`${sizeClass} shrink-0 select-none transition-transform`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={medalRim} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={unlocked ? '#fde047' : '#cbd5e1'} />
          <stop offset="50%" stopColor={unlocked ? '#f59e0b' : '#94a3b8'} />
          <stop offset="100%" stopColor={unlocked ? '#b45309' : '#64748b'} />
        </linearGradient>
        <radialGradient id={medalBg} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor={unlocked ? '#fffbeb' : '#f1f5f9'} />
          <stop offset="100%" stopColor={unlocked ? '#fde68a' : '#e2e8f0'} />
        </radialGradient>
        <linearGradient id={nightBg} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={unlocked ? '#38bdf8' : '#e2e8f0'} />
          <stop offset="55%" stopColor={unlocked ? '#f97316' : '#cbd5e1'} />
          <stop offset="100%" stopColor={unlocked ? '#1e3a8a' : '#94a3b8'} />
        </linearGradient>
      </defs>

      {/* Outer badge medallion */}
      <circle
        cx="48"
        cy="48"
        r="44"
        fill={`url(#${medalRim})`}
        stroke={unlocked ? '#92400e' : '#64748b'}
        strokeWidth="2.5"
      />
      <circle
        cx="48"
        cy="48"
        r="37"
        fill={badgeId === 'sky-train' ? `url(#${nightBg})` : `url(#${medalBg})`}
      />

      {/* Badge-specific original vector art */}
      <g opacity={unlocked ? 1 : 0.42}>
        {badgeId === 'whistle' && (
          <g>
            {/* Golden stationmaster whistle */}
            <path
              d="M24 52 C24 39 36 33 49 36 L68 38 L73 46 L56 54 C54 63 45 69 36 67 C28 65 24 59 24 52 Z"
              fill={unlocked ? '#f59e0b' : '#94a3b8'}
              stroke={unlocked ? '#78350f' : '#475569'}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <circle cx="38" cy="53" r="6" fill={unlocked ? '#fef3c7' : '#cbd5e1'} />
            <circle cx="22" cy="40" r="5" fill="none" stroke={unlocked ? '#d97706' : '#64748b'} strokeWidth="3" />
            <path d="M72 30 L78 24 M76 38 L83 36" stroke={unlocked ? '#ea580c' : '#64748b'} strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {badgeId === 'locomotive' && (
          <g>
            {/* Steam locomotive front/side */}
            <circle cx="32" cy="27" r="5" fill={unlocked ? '#ffffff' : '#cbd5e1'} />
            <circle cx="40" cy="22" r="6.5" fill={unlocked ? '#ffffff' : '#cbd5e1'} />
            <rect x="26" y="32" width="9" height="12" rx="2" fill={unlocked ? '#334155' : '#64748b'} />
            <rect x="24" y="42" width="32" height="20" rx="5" fill={unlocked ? '#dc2626' : '#94a3b8'} stroke={unlocked ? '#7f1d1d' : '#475569'} strokeWidth="2.5" />
            <rect x="50" y="32" width="22" height="30" rx="4" fill={unlocked ? '#0284c7' : '#94a3b8'} stroke={unlocked ? '#0c4a6e' : '#475569'} strokeWidth="2.5" />
            <rect x="55" y="37" width="12" height="10" rx="2" fill={unlocked ? '#fef08a' : '#e2e8f0'} />
            <circle cx="34" cy="65" r="7" fill={unlocked ? '#fbbf24' : '#64748b'} stroke={unlocked ? '#78350f' : '#475569'} strokeWidth="2.5" />
            <circle cx="58" cy="65" r="7" fill={unlocked ? '#fbbf24' : '#64748b'} stroke={unlocked ? '#78350f' : '#475569'} strokeWidth="2.5" />
          </g>
        )}

        {badgeId === 'station-clock' && (
          <g>
            {/* Platform golden clock */}
            <circle cx="48" cy="48" r="24" fill="#ffffff" stroke={unlocked ? '#b45309' : '#64748b'} strokeWidth="4" />
            <circle cx="48" cy="30" r="2.2" fill={unlocked ? '#1e3a8a' : '#475569'} />
            <circle cx="66" cy="48" r="2.2" fill={unlocked ? '#1e3a8a' : '#475569'} />
            <circle cx="48" cy="66" r="2.2" fill={unlocked ? '#1e3a8a' : '#475569'} />
            <circle cx="30" cy="48" r="2.2" fill={unlocked ? '#1e3a8a' : '#475569'} />
            {/* 3:30 half-hour hands */}
            <line x1="48" y1="48" x2="48" y2="63" stroke={unlocked ? '#1d4ed8' : '#64748b'} strokeWidth="3.5" strokeLinecap="round" />
            <line x1="48" y1="48" x2="59" y2="51" stroke={unlocked ? '#ea580c' : '#475569'} strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="48" cy="48" r="3.5" fill={unlocked ? '#d97706' : '#475569'} />
          </g>
        )}

        {badgeId === 'sky-train' && (
          <g>
            {/* Sun + Moon + Starry Train */}
            <circle cx="33" cy="34" r="9" fill={unlocked ? '#fde047' : '#cbd5e1'} />
            <path d="M66 25 A10 10 0 1 0 74 39 A8 8 0 1 1 66 25 Z" fill={unlocked ? '#fef08a' : '#cbd5e1'} />
            <rect x="24" y="51" width="48" height="16" rx="5" fill={unlocked ? '#ffffff' : '#94a3b8'} stroke={unlocked ? '#1e3a8a' : '#475569'} strokeWidth="2.5" />
            <rect x="30" y="55" width="9" height="6" rx="1.5" fill={unlocked ? '#38bdf8' : '#cbd5e1'} />
            <rect x="43" y="55" width="9" height="6" rx="1.5" fill={unlocked ? '#38bdf8' : '#cbd5e1'} />
            <rect x="56" y="55" width="10" height="6" rx="1.5" fill={unlocked ? '#fbbf24' : '#cbd5e1'} />
            <circle cx="35" cy="70" r="4.5" fill={unlocked ? '#f59e0b' : '#475569'} />
            <circle cx="61" cy="70" r="4.5" fill={unlocked ? '#f59e0b' : '#475569'} />
          </g>
        )}

        {badgeId === 'dispatcher' && (
          <g>
            {/* Master train dispatcher winged star emblem */}
            <path
              d="M17 44 L36 44 L33 56 L22 54 Z M79 44 L60 44 L63 56 L74 54 Z"
              fill={unlocked ? '#0284c7' : '#94a3b8'}
              stroke={unlocked ? '#0c4a6e' : '#475569'}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <polygon
              points="48,22 55,39 73,40 59,51 64,69 48,59 32,69 37,51 23,40 41,39"
              fill={unlocked ? '#f97316' : '#94a3b8'}
              stroke={unlocked ? '#7c2d12' : '#475569'}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <circle cx="48" cy="48" r="7" fill={unlocked ? '#fef08a' : '#e2e8f0'} />
          </g>
        )}
      </g>
    </svg>
  );
}
