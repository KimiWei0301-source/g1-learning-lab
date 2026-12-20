import { useId } from 'react';
import type { DayPeriod } from '../data/clockData';

export interface SkySceneBannerProps {
  period: DayPeriod;
  compact?: boolean;
}

/**
 * Pure-vector sky scene illustrating Morning / Noon / Afternoon / Evening
 * without giving away the exact hour numeral. Uses useId() and ZERO <title>.
 */
export function SkySceneBanner({ period, compact = false }: SkySceneBannerProps) {
  const uid = useId().replace(/:/g, '');
  const skyGrad = `sky-${period}-${uid}`;

  return (
    <svg
      viewBox="0 0 260 120"
      className={compact ? 'w-[106px] h-[48px] xl:w-[120px] xl:h-[56px] rounded-xl shrink-0' : 'w-full max-w-[260px] h-[108px] xl:h-[122px] rounded-2xl shadow-sm shrink-0'}
      aria-hidden="true"
    >
      <defs>
        {period === 'morning' && (
          <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="65%" stopColor="#bae6fd" />
            <stop offset="100%" stopColor="#fef08a" />
          </linearGradient>
        )}
        {period === 'noon' && (
          <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0284c7" />
            <stop offset="65%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#e0f2fe" />
          </linearGradient>
        )}
        {period === 'afternoon' && (
          <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="60%" stopColor="#fdba74" />
            <stop offset="100%" stopColor="#fde68a" />
          </linearGradient>
        )}
        {period === 'evening' && (
          <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="65%" stopColor="#1e3a8a" />
            <stop offset="100%" stopColor="#312e81" />
          </linearGradient>
        )}
      </defs>

      <rect x="0" y="0" width="260" height="120" fill={`url(#${skyGrad})`} />

      {/* Rolling green/dusk hills */}
      <path
        d="M0 95 Q65 72 130 92 T260 88 L260 120 L0 120 Z"
        fill={period === 'evening' ? '#1e293b' : period === 'afternoon' ? '#65a30d' : '#22c55e'}
      />
      {/* Railway track silhouette */}
      <line
        x1="0"
        y1="106"
        x2="260"
        y2="106"
        stroke={period === 'evening' ? '#475569' : '#78350f'}
        strokeWidth="4"
      />

      {period === 'morning' && (
        <g>
          {/* Rising sun on left horizon + white clouds */}
          <circle cx="64" cy="74" r="24" fill="#fde047" />
          <circle cx="64" cy="74" r="18" fill="#facc15" />
          <g fill="#ffffff" opacity="0.92">
            <circle cx="170" cy="36" r="12" />
            <circle cx="185" cy="34" r="15" />
            <circle cx="200" cy="37" r="11" />
          </g>
        </g>
      )}

      {period === 'noon' && (
        <g>
          {/* Big bright sun directly overhead */}
          <circle cx="130" cy="34" r="22" fill="#fde047" />
          <circle cx="130" cy="34" r="16" fill="#f59e0b" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = 130 + Math.cos(rad) * 25;
            const y1 = 34 + Math.sin(rad) * 25;
            const x2 = 130 + Math.cos(rad) * 33;
            const y2 = 34 + Math.sin(rad) * 33;
            return (
              <line
                key={deg}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#fde047"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            );
          })}
          <g fill="#ffffff" opacity="0.88">
            <circle cx="48" cy="46" r="10" />
            <circle cx="60" cy="44" r="12" />
            <circle cx="204" cy="46" r="11" />
            <circle cx="218" cy="48" r="9" />
          </g>
        </g>
      )}

      {period === 'afternoon' && (
        <g>
          {/* Warm orange-red sunset sinking on right */}
          <circle cx="196" cy="72" r="25" fill="#f97316" />
          <circle cx="196" cy="72" r="18" fill="#ea580c" />
          <g fill="#ffedd5" opacity="0.85">
            <circle cx="68" cy="36" r="13" />
            <circle cx="84" cy="34" r="16" />
            <circle cx="101" cy="38" r="12" />
          </g>
        </g>
      )}

      {period === 'evening' && (
        <g>
          {/* Crescent moon + twinkling stars */}
          <path
            d="M196 22 A18 18 0 1 0 212 46 A14 14 0 1 1 196 22 Z"
            fill="#fef08a"
          />
          <circle cx="44" cy="26" r="3" fill="#fef08a" />
          <circle cx="78" cy="44" r="2.2" fill="#e0f2fe" />
          <circle cx="116" cy="24" r="3.4" fill="#fde047" />
          <circle cx="148" cy="48" r="2.4" fill="#ffffff" />
          <circle cx="232" cy="54" r="2.5" fill="#fde047" />
          <circle cx="62" cy="64" r="2" fill="#ffffff" />
        </g>
      )}
    </svg>
  );
}
