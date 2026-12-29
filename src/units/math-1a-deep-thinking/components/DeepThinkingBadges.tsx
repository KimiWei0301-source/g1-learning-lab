import { useId } from 'react';

export type DeepThinkingBadgeId =
  | 'dt-detective-star'
  | 'dt-reverse-key'
  | 'dt-time-chronometer'
  | 'dt-order-crown'
  | 'dt-court-gavel';

export interface DeepThinkingBadgeProps {
  badgeId: DeepThinkingBadgeId | string;
  unlocked: boolean;
  sizeClass?: string;
}

/**
 * 5 original golden deep-thinking pure-vector SVG badges for Math Unit 5 (Capstone Hall):
 * 1. dt-detective-star: 雙問推理金星徽章
 * 2. dt-reverse-key: 逆向解密金鑰徽章
 * 3. dt-time-chronometer: 時間加減金錶徽章
 * 4. dt-order-crown: 因果排序金冠徽章
 * 5. dt-court-gavel: 思維法庭金槌徽章
 * All SVG defs IDs are isolated via useId() and ZERO <title> elements are used.
 */
export function DeepThinkingBadge({
  badgeId,
  unlocked,
  sizeClass = 'w-16 h-16',
}: DeepThinkingBadgeProps) {
  const uid = useId().replace(/:/g, '');
  const rimGrad = `dt-rim-${uid}`;
  const bgGrad = `dt-bg-${uid}`;
  const goldGrad = `dt-gold-${uid}`;

  return (
    <svg
      viewBox="0 0 96 96"
      className={`${sizeClass} shrink-0 select-none transition-transform`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={rimGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={unlocked ? '#fde047' : '#cbd5e1'} />
          <stop offset="50%" stopColor={unlocked ? '#f59e0b' : '#94a3b8'} />
          <stop offset="100%" stopColor={unlocked ? '#b45309' : '#64748b'} />
        </linearGradient>
        <radialGradient id={bgGrad} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor={unlocked ? '#fffbeb' : '#f1f5f9'} />
          <stop offset="100%" stopColor={unlocked ? '#fef08a' : '#e2e8f0'} />
        </radialGradient>
        <linearGradient id={goldGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#c2410c" />
        </linearGradient>
      </defs>

      <circle cx="48" cy="48" r="44" fill={`url(#${rimGrad})`} />
      <circle cx="48" cy="48" r="37" fill={`url(#${bgGrad})`} />
      <circle
        cx="48"
        cy="48"
        r="33"
        fill="none"
        stroke={unlocked ? '#f59e0b' : '#cbd5e1'}
        strokeWidth="1.6"
        strokeDasharray="4 3"
      />

      {badgeId === 'dt-detective-star' && (
        <g opacity={unlocked ? 1 : 0.45}>
          {/* Magnifying glass ring + golden star core */}
          <line
            x1="58"
            y1="58"
            x2="72"
            y2="72"
            stroke={unlocked ? '#92400e' : '#64748b'}
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle
            cx="44"
            cy="44"
            r="20"
            fill={unlocked ? '#ffffff' : '#e2e8f0'}
            stroke={unlocked ? '#d97706' : '#64748b'}
            strokeWidth="4.5"
          />
          <polygon
            points="44,29 48,38 58,39 50.5,45.5 52.5,55 44,50 35.5,55 37.5,45.5 30,39 40,38"
            fill={unlocked ? `url(#${goldGrad})` : '#94a3b8'}
            stroke={unlocked ? '#b45309' : '#64748b'}
            strokeWidth="1.5"
          />
        </g>
      )}

      {badgeId === 'dt-reverse-key' && (
        <g opacity={unlocked ? 1 : 0.45}>
          {/* Golden puzzle key */}
          <circle
            cx="35"
            cy="48"
            r="14"
            fill={unlocked ? `url(#${goldGrad})` : '#94a3b8'}
            stroke={unlocked ? '#92400e' : '#64748b'}
            strokeWidth="3"
          />
          <circle cx="35" cy="48" r="5.5" fill={unlocked ? '#fffbeb' : '#e2e8f0'} />
          <rect
            x="47"
            y="44"
            width="28"
            height="8"
            rx="3.5"
            fill={unlocked ? `url(#${goldGrad})` : '#94a3b8'}
            stroke={unlocked ? '#92400e' : '#64748b'}
            strokeWidth="2.4"
          />
          <rect
            x="61"
            y="51"
            width="5"
            height="10"
            rx="2"
            fill={unlocked ? '#d97706' : '#64748b'}
          />
          <rect
            x="69"
            y="51"
            width="5"
            height="8"
            rx="2"
            fill={unlocked ? '#d97706' : '#64748b'}
          />
          <polygon
            points="66,24 68,29 73,30 69,33 70,38 66,35 62,38 63,33 59,30 64,29"
            fill={unlocked ? '#f59e0b' : '#cbd5e1'}
          />
        </g>
      )}

      {badgeId === 'dt-time-chronometer' && (
        <g opacity={unlocked ? 1 : 0.45}>
          {/* Golden pocket chronometer */}
          <rect
            x="43"
            y="18"
            width="10"
            height="6"
            rx="2"
            fill={unlocked ? '#b45309' : '#64748b'}
          />
          <circle
            cx="48"
            cy="50"
            r="23"
            fill={unlocked ? '#ffffff' : '#e2e8f0'}
            stroke={unlocked ? '#d97706' : '#64748b'}
            strokeWidth="4.5"
          />
          {[0, 90, 180, 270].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <circle
                key={deg}
                cx={48 + Math.sin(rad) * 16}
                cy={50 - Math.cos(rad) * 16}
                r="2.2"
                fill={unlocked ? '#b45309' : '#64748b'}
              />
            );
          })}
          <line
            x1="48"
            y1="50"
            x2="48"
            y2="36"
            stroke={unlocked ? '#0284c7' : '#64748b'}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <line
            x1="48"
            y1="50"
            x2="60"
            y2="54"
            stroke={unlocked ? '#ea580c' : '#64748b'}
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <circle cx="48" cy="50" r="3.4" fill={unlocked ? '#b45309' : '#64748b'} />
        </g>
      )}

      {badgeId === 'dt-order-crown' && (
        <g opacity={unlocked ? 1 : 0.45}>
          {/* Three-peak golden crown */}
          <path
            d="M22 64 L26 36 L40 48 L48 28 L56 48 L70 36 L74 64 Z"
            fill={unlocked ? `url(#${goldGrad})` : '#94a3b8'}
            stroke={unlocked ? '#92400e' : '#64748b'}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect
            x="22"
            y="62"
            width="52"
            height="8"
            rx="3.5"
            fill={unlocked ? '#b45309' : '#64748b'}
          />
          <circle cx="26" cy="34" r="3.8" fill={unlocked ? '#38bdf8' : '#cbd5e1'} />
          <circle cx="48" cy="25" r="4.5" fill={unlocked ? '#fb7185' : '#cbd5e1'} />
          <circle cx="70" cy="34" r="3.8" fill={unlocked ? '#34d399' : '#cbd5e1'} />
        </g>
      )}

      {badgeId === 'dt-court-gavel' && (
        <g opacity={unlocked ? 1 : 0.45}>
          {/* Golden courtroom gavel + sound block */}
          <rect
            x="25"
            y="65"
            width="46"
            height="8"
            rx="4"
            fill={unlocked ? '#92400e' : '#64748b'}
          />
          <g transform="rotate(-32 48 44)">
            <rect
              x="44"
              y="34"
              width="8"
              height="32"
              rx="4"
              fill={unlocked ? '#b45309' : '#64748b'}
            />
            <rect
              x="30"
              y="22"
              width="36"
              height="16"
              rx="4"
              fill={unlocked ? `url(#${goldGrad})` : '#94a3b8'}
              stroke={unlocked ? '#92400e' : '#64748b'}
              strokeWidth="2.8"
            />
          </g>
          <polygon
            points="70,22 72,27 77,28 73,31 74,36 70,33 66,36 67,31 63,28 68,27"
            fill={unlocked ? '#f59e0b' : '#cbd5e1'}
          />
        </g>
      )}
    </svg>
  );
}
