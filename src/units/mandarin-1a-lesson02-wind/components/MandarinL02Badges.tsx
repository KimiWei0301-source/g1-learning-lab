import { useId } from 'react';

export type MandarinL02BadgeId =
  | 'whirlwind-start'
  | 'sprite-detective'
  | 'field-pinwheel'
  | 'relay-sentence'
  | 'wind-chaser-cup';

export interface MandarinL02BadgeProps {
  badgeId: MandarinL02BadgeId | string;
  unlocked: boolean;
  sizeClass?: string;
}

/**
 * 5 original wind-sprite pure-vector SVG badges for Mandarin 1A Lesson 2 《大風吹》:
 * 1. whirlwind-start: 旋風起跑徽章
 * 2. sprite-detective: 精靈偵探鏡徽章
 * 3. field-pinwheel: 操場風車徽章
 * 4. relay-sentence: 接力短句徽章
 * 5. wind-chaser-cup: 追風精靈金盃徽章
 * All SVG <defs> IDs are isolated via useId() and ZERO <title> elements are used.
 */
export function MandarinL02Badge({
  badgeId,
  unlocked,
  sizeClass = 'w-16 h-16',
}: MandarinL02BadgeProps) {
  const uid = useId().replace(/:/g, '');
  const rimGrad = `m1l2-rim-${uid}`;
  const bgGrad = `m1l2-bg-${uid}`;
  const goldGrad = `m1l2-gold-${uid}`;

  return (
    <svg
      viewBox="0 0 96 96"
      className={`${sizeClass} shrink-0 select-none transition-transform`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={rimGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={unlocked ? '#38bdf8' : '#cbd5e1'} />
          <stop offset="50%" stopColor={unlocked ? '#0284c7' : '#94a3b8'} />
          <stop offset="100%" stopColor={unlocked ? '#0369a1' : '#64748b'} />
        </linearGradient>
        <radialGradient id={bgGrad} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor={unlocked ? '#ffffff' : '#f1f5f9'} />
          <stop offset="100%" stopColor={unlocked ? '#e0f2fe' : '#e2e8f0'} />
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
        stroke={unlocked ? '#0c4a6e' : '#64748b'}
        strokeWidth="2.5"
      />
      <circle cx="48" cy="48" r="37" fill={`url(#${bgGrad})`} />

      <g opacity={unlocked ? 1 : 0.42}>
        {badgeId === 'whirlwind-start' && (
          <g>
            {/* Swirling sky-blue whirlwind with golden sparkle */}
            <path
              d="M24 34 Q48 24 68 34 C74 37 74 45 64 46 L30 46"
              fill="none"
              stroke={unlocked ? '#0284c7' : '#64748b'}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <path
              d="M28 54 L64 54 C72 54 72 64 62 65 Q48 68 36 62"
              fill="none"
              stroke={unlocked ? '#38bdf8' : '#94a3b8'}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <polygon
              points="48,18 51,25 58,26 52.5,30.5 54,37 48,33.5 42,37 43.5,30.5 38,26 45,25"
              fill={`url(#${goldGrad})`}
              stroke={unlocked ? '#b45309' : '#475569'}
              strokeWidth="1.4"
            />
          </g>
        )}

        {badgeId === 'sprite-detective' && (
          <g>
            <line
              x1="58"
              y1="58"
              x2="72"
              y2="72"
              stroke={unlocked ? '#ea580c' : '#64748b'}
              strokeWidth="8"
              strokeLinecap="round"
            />
            <circle
              cx="44"
              cy="44"
              r="20"
              fill={unlocked ? '#f0f9ff' : '#e2e8f0'}
              stroke={unlocked ? '#0284c7' : '#64748b'}
              strokeWidth="4.5"
            />
            {/* Smiling wind sprite inside lens */}
            <circle cx="44" cy="45" r="11" fill={unlocked ? '#38bdf8' : '#94a3b8'} />
            <circle cx="40" cy="43" r="2.2" fill="#0f172a" />
            <circle cx="48" cy="43" r="2.2" fill="#0f172a" />
            <path d="M40 49 Q44 53 48 49" fill="none" stroke="#0c4a6e" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {badgeId === 'field-pinwheel' && (
          <g>
            {/* Pinwheel stick */}
            <line
              x1="48"
              y1="48"
              x2="48"
              y2="76"
              stroke={unlocked ? '#b45309' : '#64748b'}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            {/* 4 colorful pinwheel blades */}
            <path d="M48 46 L48 22 Q64 26 60 46 Z" fill={unlocked ? '#38bdf8' : '#94a3b8'} stroke={unlocked ? '#0369a1' : '#475569'} strokeWidth="1.8" />
            <path d="M48 46 L72 46 Q68 62 48 58 Z" fill={unlocked ? '#facc15' : '#cbd5e1'} stroke={unlocked ? '#a16207' : '#475569'} strokeWidth="1.8" />
            <path d="M48 46 L48 70 Q32 66 36 46 Z" fill={unlocked ? '#4ade80' : '#94a3b8'} stroke={unlocked ? '#15803d' : '#475569'} strokeWidth="1.8" />
            <path d="M48 46 L24 46 Q28 30 48 34 Z" fill={unlocked ? '#fb923c' : '#cbd5e1'} stroke={unlocked ? '#c2410c' : '#475569'} strokeWidth="1.8" />
            <circle cx="48" cy="46" r="5" fill={`url(#${goldGrad})`} stroke={unlocked ? '#92400e' : '#475569'} strokeWidth="1.6" />
          </g>
        )}

        {badgeId === 'relay-sentence' && (
          <g>
            {/* Relay baton angled across 3 glowing gems */}
            <g transform="translate(48, 48) rotate(-28)">
              <rect
                x="-26"
                y="-8"
                width="52"
                height="16"
                rx="8"
                fill={`url(#${goldGrad})`}
                stroke={unlocked ? '#92400e' : '#475569'}
                strokeWidth="2.4"
              />
              <rect x="-10" y="-8" width="20" height="16" fill={unlocked ? '#0ea5e9' : '#94a3b8'} />
            </g>
            <circle cx="30" cy="64" r="5.5" fill={unlocked ? '#22c55e' : '#94a3b8'} stroke="#ffffff" strokeWidth="1.8" />
            <circle cx="48" cy="64" r="5.5" fill={unlocked ? '#38bdf8' : '#94a3b8'} stroke="#ffffff" strokeWidth="1.8" />
            <circle cx="66" cy="64" r="5.5" fill={unlocked ? '#f97316' : '#94a3b8'} stroke="#ffffff" strokeWidth="1.8" />
          </g>
        )}

        {badgeId === 'wind-chaser-cup' && (
          <g>
            {/* Winged golden trophy cup */}
            <path
              d="M30 28 L66 28 L62 49 C60 57 54 61 48 61 C42 61 36 57 34 49 Z"
              fill={`url(#${goldGrad})`}
              stroke={unlocked ? '#92400e' : '#475569'}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M30 34 C20 32 19 44 29 47 M66 34 C76 32 77 44 67 47"
              fill="none"
              stroke={unlocked ? '#0ea5e9' : '#64748b'}
              strokeWidth="3.8"
              strokeLinecap="round"
            />
            <rect x="44" y="61" width="8" height="8" fill={unlocked ? '#b45309' : '#64748b'} />
            <rect x="33" y="69" width="30" height="6" rx="3" fill={unlocked ? '#92400e' : '#475569'} />
            <polygon
              points="48,34 50.8,41 58,41.6 52.4,46.2 54.2,53 48,49.2 41.8,53 43.6,46.2 38,41.6 45.2,41"
              fill={unlocked ? '#0284c7' : '#cbd5e1'}
              stroke={unlocked ? '#0c4a6e' : '#475569'}
              strokeWidth="1.5"
            />
          </g>
        )}
      </g>
    </svg>
  );
}
