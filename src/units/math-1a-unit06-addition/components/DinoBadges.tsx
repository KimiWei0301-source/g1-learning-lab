import { useId } from 'react';

export type DinoBadgeId =
  | 'jade-egg'
  | 'trex-hatch'
  | 'triceratops-shield'
  | 'twin-nest-star'
  | 'dino-professor-cup';

export interface DinoBadgeProps {
  badgeId: DinoBadgeId | string;
  unlocked: boolean;
  sizeClass?: string;
}

/**
 * 5 original dinosaur-themed pure-vector SVG badges for Unit 6:
 * 1. jade-egg: 翡翠恐龍蛋徽章
 * 2. trex-hatch: 小霸王龍破殼徽章
 * 3. triceratops-shield: 三角龍盾牌徽章
 * 4. twin-nest-star: 雙巢星星徽章
 * 5. dino-professor-cup: 恐龍大博士金盃徽章
 * All SVG defs IDs are isolated via useId() and ZERO title elements are used.
 */
export function DinoBadge({
  badgeId,
  unlocked,
  sizeClass = 'w-16 h-16',
}: DinoBadgeProps) {
  const uid = useId().replace(/:/g, '');
  const rimGrad = `dino-rim-${uid}`;
  const bgGrad = `dino-bg-${uid}`;
  const goldGrad = `dino-gold-${uid}`;

  return (
    <svg
      viewBox="0 0 96 96"
      className={`${sizeClass} shrink-0 select-none transition-transform`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={rimGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={unlocked ? '#34d399' : '#cbd5e1'} />
          <stop offset="50%" stopColor={unlocked ? '#059669' : '#94a3b8'} />
          <stop offset="100%" stopColor={unlocked ? '#065f46' : '#64748b'} />
        </linearGradient>
        <radialGradient id={bgGrad} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor={unlocked ? '#ffffff' : '#f1f5f9'} />
          <stop offset="100%" stopColor={unlocked ? '#d1fae5' : '#e2e8f0'} />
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
        {badgeId === 'jade-egg' && (
          <g>
            {/* Spotted jade dinosaur egg in warm nest */}
            <path
              d="M48 22 C61 22 68 38 67 54 C66 66 58 72 48 72 C38 72 30 66 29 54 C28 38 35 22 48 22 Z"
              fill={unlocked ? '#10b981' : '#94a3b8'}
              stroke={unlocked ? '#065f46' : '#475569'}
              strokeWidth="2.8"
            />
            <circle cx="41" cy="42" r="5" fill={unlocked ? '#a7f3d0' : '#cbd5e1'} />
            <circle cx="55" cy="52" r="6" fill={unlocked ? '#6ee7b7' : '#cbd5e1'} />
            <circle cx="44" cy="60" r="3.8" fill={unlocked ? '#a7f3d0' : '#cbd5e1'} />
            <path
              d="M27 65 Q48 78 69 65"
              fill="none"
              stroke={unlocked ? '#d97706' : '#64748b'}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </g>
        )}

        {badgeId === 'trex-hatch' && (
          <g>
            {/* Cute baby T-Rex peeking out of cracked shell */}
            <circle
              cx="48"
              cy="40"
              r="14"
              fill={unlocked ? '#22c55e' : '#94a3b8'}
              stroke={unlocked ? '#14532d' : '#475569'}
              strokeWidth="2.5"
            />
            <circle cx="43" cy="38" r="2.6" fill="#0f172a" />
            <circle cx="54" cy="38" r="2.6" fill="#0f172a" />
            <path
              d="M44 45 Q48 49 53 45"
              fill="none"
              stroke="#14532d"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M28 52 L35 46 L42 53 L48 45 L54 53 L61 46 L68 52 C67 66 59 73 48 73 C37 73 29 66 28 52 Z"
              fill={unlocked ? '#fef3c7' : '#cbd5e1'}
              stroke={unlocked ? '#d97706' : '#475569'}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </g>
        )}

        {badgeId === 'triceratops-shield' && (
          <g>
            {/* Friendly Triceratops frill shield */}
            <path
              d="M24 38 C24 26 36 22 48 22 C60 22 72 26 72 38 C72 56 60 68 48 72 C36 68 24 56 24 38 Z"
              fill={unlocked ? '#f97316' : '#94a3b8'}
              stroke={unlocked ? '#9a3412' : '#475569'}
              strokeWidth="2.6"
            />
            <circle cx="48" cy="48" r="14" fill={unlocked ? '#fed7aa' : '#cbd5e1'} />
            <polygon points="35,34 29,23 41,29" fill={unlocked ? '#fef08a' : '#e2e8f0'} />
            <polygon points="61,34 67,23 55,29" fill={unlocked ? '#fef08a' : '#e2e8f0'} />
            <path
              d="M43 48 L53 48 M48 43 L48 53"
              stroke={unlocked ? '#c2410c' : '#475569'}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>
        )}

        {badgeId === 'twin-nest-star' && (
          <g>
            {/* Twin green & orange eggs with commutative golden star */}
            <ellipse
              cx="35"
              cy="54"
              rx="11"
              ry="14"
              fill={unlocked ? '#10b981' : '#94a3b8'}
              stroke={unlocked ? '#065f46' : '#475569'}
              strokeWidth="2.2"
            />
            <ellipse
              cx="61"
              cy="54"
              rx="11"
              ry="14"
              fill={unlocked ? '#f97316' : '#94a3b8'}
              stroke={unlocked ? '#9a3412' : '#475569'}
              strokeWidth="2.2"
            />
            <polygon
              points="48,20 51.5,29 61,29.8 53.6,35.8 56,45 48,39.8 40,45 42.4,35.8 35,29.8 44.5,29"
              fill={`url(#${goldGrad})`}
              stroke={unlocked ? '#92400e' : '#475569'}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </g>
        )}

        {badgeId === 'dino-professor-cup' && (
          <g>
            {/* Dino Professor golden trophy cup */}
            <path
              d="M30 27 L66 27 L62 49 C60 57 54 61 48 61 C42 61 36 57 34 49 Z"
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
            <ellipse cx="48" cy="42" rx="7" ry="9" fill={unlocked ? '#10b981' : '#cbd5e1'} />
            <circle cx="46" cy="40" r="2" fill="#a7f3d0" />
          </g>
        )}
      </g>
    </svg>
  );
}
