import { useId } from 'react';

export interface TrainPlatformFeedbackProps {
  status: 'idle' | 'wiggle' | 'depart';
}

/**
 * Pure-vector railway platform animation for Stage 2:
 * - idle: train parked ready at platform
 * - wiggle: gentle pause on wrong dial (zero red X)
 * - depart: starry white steam puffs and joyful departure!
 */
export function TrainPlatformFeedback({ status }: TrainPlatformFeedbackProps) {
  const uid = useId().replace(/:/g, '');
  const bodyGrad = `train-body-${uid}`;

  const motionClass =
    status === 'depart'
      ? 'animate-train-depart'
      : status === 'wiggle'
        ? 'animate-train-wiggle'
        : '';

  return (
    <div
      className="w-full overflow-hidden rounded-2xl bg-sky-50/90 border-2 border-sky-200 px-3 py-1.5"
      data-testid="train-platform-feedback"
      data-train-status={status}
    >
      <svg viewBox="0 0 360 94" className="w-full h-[64px] xl:h-[80px] select-none" aria-hidden="true">
        <defs>
          <linearGradient id={bodyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#b91c1c" />
          </linearGradient>
        </defs>

        {/* Station platform & rail */}
        <rect x="0" y="76" width="360" height="12" rx="4" fill="#cbd5e1" />
        <line x1="0" y1="76" x2="360" y2="76" stroke="#64748b" strokeWidth="3" />
        {[20, 60, 100, 140, 180, 220, 260, 300, 340].map((x) => (
          <rect key={x} x={x} y="79" width="14" height="6" rx="2" fill="#94a3b8" />
        ))}

        {/* Animated Train */}
        <g className={motionClass}>
          {/* Starry white steam puffs when departing */}
          {status === 'depart' && (
            <g className="animate-puff-float">
              <circle cx="152" cy="18" r="8" fill="#ffffff" stroke="#bae6fd" strokeWidth="1.5" />
              <circle cx="132" cy="14" r="10" fill="#ffffff" stroke="#bae6fd" strokeWidth="1.5" />
              <polygon
                points="114,8 117,15 124,16 118,20 120,27 114,23 108,27 110,20 104,16 111,15"
                fill="#fbbf24"
              />
              <polygon
                points="170,6 172,11 177,12 173,15 174,20 170,17 166,20 167,15 163,12 168,11"
                fill="#f59e0b"
              />
            </g>
          )}

          {/* Passenger car */}
          <rect x="34" y="38" width="62" height="28" rx="6" fill="#0284c7" stroke="#0c4a6e" strokeWidth="2.5" />
          <rect x="42" y="44" width="14" height="11" rx="2" fill="#fef08a" />
          <rect x="61" y="44" width="14" height="11" rx="2" fill="#fef08a" />
          <rect x="80" y="44" width="10" height="11" rx="2" fill="#fef08a" />
          <line x1="96" y1="56" x2="108" y2="56" stroke="#334155" strokeWidth="4" />

          {/* Steam locomotive */}
          <rect x="148" y="22" width="12" height="18" rx="3" fill="#334155" />
          <rect x="108" y="30" width="32" height="36" rx="5" fill="#f59e0b" stroke="#92400e" strokeWidth="2.5" />
          <rect x="114" y="36" width="20" height="12" rx="2" fill="#e0f2fe" />
          <rect x="136" y="40" width="38" height="26" rx="6" fill={`url(#${bodyGrad})`} stroke="#7f1d1d" strokeWidth="2.5" />
          <polygon points="174,54 186,66 174,66" fill="#f59e0b" stroke="#92400e" strokeWidth="2" />

          {/* Wheels */}
          {[48, 82, 122, 146, 166].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="69" r="7.5" fill="#fbbf24" stroke="#78350f" strokeWidth="2.5" />
              <circle cx={cx} cy="69" r="2.5" fill="#78350f" />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
