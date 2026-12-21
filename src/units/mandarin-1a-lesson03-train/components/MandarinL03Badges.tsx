import { useId } from 'react';

export interface MandarinL03BadgeProps {
  badgeId: string;
  unlocked: boolean;
  sizeClass?: string;
}

/**
 * Five original pure-vector SVG badges for Hanlin Grade-1 Mandarin 1A Lesson 3 《火車過山洞》:
 * 1. train-whistle: 火車汽笛徽章
 * 2. pictograph-magic: 象形魔術徽章
 * 3. sparkle-carriage: 亮晶晶車廂徽章
 * 4. mountain-tunnel: 山洞隧道徽章
 * 5. tunnel-master-cup: 隧道站長金盃徽章
 *
 * Strictly isolates all <defs> IDs with React useId() and contains ZERO <title> tooltips.
 */
export function MandarinL03Badge({
  badgeId,
  unlocked,
  sizeClass = 'w-16 h-16',
}: MandarinL03BadgeProps) {
  const uid = useId().replace(/:/g, '');
  const rimGrad = `m1l3-rim-${uid}`;
  const bgGrad = `m1l3-bg-${uid}`;

  const rimColors = unlocked
    ? { start: '#fb923c', end: '#dc2626' }
    : { start: '#cbd5e1', end: '#94a3b8' };

  const bgColors = unlocked
    ? { start: '#fff7ed', end: '#ffedd5' }
    : { start: '#f8fafc', end: '#e2e8f0' };

  return (
    <svg
      viewBox="0 0 96 96"
      className={`${sizeClass} shrink-0 select-none ${unlocked ? '' : 'opacity-65 grayscale'}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={rimGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={rimColors.start} />
          <stop offset="100%" stopColor={rimColors.end} />
        </linearGradient>
        <radialGradient id={bgGrad} cx="50%" cy="42%" r="58%">
          <stop offset="0%" stopColor={bgColors.start} />
          <stop offset="100%" stopColor={bgColors.end} />
        </radialGradient>
      </defs>

      <circle cx="48" cy="48" r="44" fill={`url(#${rimGrad})`} />
      <circle cx="48" cy="48" r="37" fill={`url(#${bgGrad})`} stroke="#ffffff" strokeWidth="2.5" />

      {badgeId === 'train-whistle' && (
        <g>
          {/* Brass steam whistle + white puff */}
          <circle cx="64" cy="28" r="7" fill="#ffffff" stroke="#fb923c" strokeWidth="2" />
          <circle cx="52" cy="24" r="5" fill="#ffffff" stroke="#fb923c" strokeWidth="1.8" />
          <path
            d="M24 54 C24 44 32 38 44 38 L66 38 C72 38 74 44 70 48 L58 54 C58 64 50 70 38 70 C28 70 24 62 24 54 Z"
            fill="#f59e0b"
            stroke="#92400e"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="40" cy="54" r="6" fill="#fef08a" stroke="#92400e" strokeWidth="2" />
        </g>
      )}

      {badgeId === 'pictograph-magic' && (
        <g>
          {/* Magic pictograph wand + glowing star */}
          <line x1="26" y1="68" x2="58" y2="36" stroke="#b45309" strokeWidth="6.5" strokeLinecap="round" />
          <line x1="26" y1="68" x2="36" y2="58" stroke="#fef08a" strokeWidth="6.5" strokeLinecap="round" />
          <polygon
            points="60,20 64,30 75,31 66,38 69,48 60,42 51,48 54,38 45,31 56,30"
            fill="#facc15"
            stroke="#ca8a04"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="34" r="4" fill="#38bdf8" />
          <circle cx="68" cy="64" r="4.5" fill="#f97316" />
        </g>
      )}

      {badgeId === 'sparkle-carriage' && (
        <g>
          {/* Festive train carriage + sparkle */}
          <rect x="22" y="34" width="52" height="30" rx="8" fill="#38bdf8" stroke="#0369a1" strokeWidth="3" />
          <rect x="29" y="41" width="14" height="12" rx="3" fill="#fef9c3" stroke="#0369a1" strokeWidth="2" />
          <rect x="53" y="41" width="14" height="12" rx="3" fill="#fef9c3" stroke="#0369a1" strokeWidth="2" />
          <circle cx="34" cy="68" r="6.5" fill="#334155" stroke="#fde047" strokeWidth="2.5" />
          <circle cx="62" cy="68" r="6.5" fill="#334155" stroke="#fde047" strokeWidth="2.5" />
          <polygon points="48,18 50,24 56,25 51,28 52,33 48,30 44,33 45,28 40,25 46,24" fill="#facc15" stroke="#ca8a04" strokeWidth="1.4" />
        </g>
      )}

      {badgeId === 'mountain-tunnel' && (
        <g>
          {/* Mountain arch + tracks */}
          <path d="M18 68 C18 32 32 22 48 22 C64 22 78 32 78 68 Z" fill="#10b981" stroke="#047857" strokeWidth="3" />
          <path d="M32 68 C32 46 38 40 48 40 C58 40 64 46 64 68 Z" fill="#1e293b" />
          <line x1="42" y1="54" x2="36" y2="74" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="54" y1="54" x2="60" y2="74" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="39" y1="64" x2="57" y2="64" stroke="#fde047" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {badgeId === 'tunnel-master-cup' && (
        <g>
          {/* Golden Tunnel Stationmaster Cup */}
          <path
            d="M32 28 H64 V44 C64 55 56 62 48 62 C40 62 32 55 32 44 Z"
            fill="#facc15"
            stroke="#b45309"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M32 34 H22 C22 44 26 48 32 48" fill="none" stroke="#b45309" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M64 34 H74 C74 44 70 48 64 48" fill="none" stroke="#b45309" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="44" y="61" width="8" height="9" fill="#d97706" />
          <rect x="34" y="69" width="28" height="7" rx="3.5" fill="#b45309" />
          <polygon
            points="48,34 50.5,40.5 57.5,41 52,45 54,52 48,48 42,52 44,45 38.5,41 45.5,40.5"
            fill="#ef4444"
            stroke="#991b1b"
            strokeWidth="1.5"
          />
        </g>
      )}
    </svg>
  );
}
