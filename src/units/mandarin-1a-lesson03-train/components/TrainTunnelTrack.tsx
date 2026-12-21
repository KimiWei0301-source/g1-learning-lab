import { useId } from 'react';
import type { L03TrainCarOption } from '../engine/mandarinL03Engine';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';

export interface TrainTunnelTrackProps {
  /** Compact static preview mode used on HomePage Mandarin 3-column card */
  compact?: boolean;
  /** Coupled carriages in Slot 0 & Slot 1 (interactive Stage 3 mode) */
  slots?: readonly [L03TrainCarOption | null, L03TrainCarOption | null];
  /** True once coupled correctly -> white steam puffs & glide toward tunnel */
  departed?: boolean;
  /** Disabled once solved */
  locked?: boolean;
  /** Tap a coupled slot to uncouple and return the carriage below */
  onDetachSlot?: (slotIndex: 0 | 1) => void;
  className?: string;
}

const CAR_BG_MAP: Record<L03TrainCarOption['carColor'], string> = {
  sky: 'bg-sky-100 border-sky-500 text-sky-950 hover:bg-sky-200/80',
  amber: 'bg-amber-100 border-amber-500 text-amber-950 hover:bg-amber-200/80',
  emerald: 'bg-emerald-100 border-emerald-500 text-emerald-950 hover:bg-emerald-200/80',
};

/**
 * Original Stage 3 & HomePage preview manipulative for Mandarin 1A Lesson 3 《火車過山洞》:
 * - viewBox="0 0 640 205", all SVG <defs> isolated via useId(), ZERO <title> tooltips.
 * - Left: red-blue steam locomotive; Center: 2 click-to-detach coupling slots; Right: stone mountain tunnel.
 * - Zero drag-and-drop; zero pre-solve Chinese text inside the SVG.
 */
export function TrainTunnelTrack({
  compact = false,
  slots = [null, null],
  departed = false,
  locked = false,
  onDetachSlot,
  className = '',
}: TrainTunnelTrackProps) {
  const uid = useId().replace(/:/g, '');
  const skyGrad = `train-sky-${uid}`;
  const hillGrad = `train-hill-${uid}`;
  const tunnelGrad = `train-tunnel-${uid}`;
  const frameClip = `train-clip-${uid}`;

  if (compact) {
    return (
      <div
        className={`w-full flex items-center justify-center ${className}`}
        data-testid="train-tunnel-track"
        data-compact="true"
      >
        <svg viewBox="0 0 640 205" className="w-full h-auto max-h-[112px] xl:max-h-[136px] select-none" aria-hidden="true">
          <defs>
            <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="65%" stopColor="#e0f2fe" />
              <stop offset="100%" stopColor="#fef9c3" />
            </linearGradient>
            <linearGradient id={hillGrad} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#86efac" />
              <stop offset="100%" stopColor="#22c55e" />
            </linearGradient>
            <linearGradient id={tunnelGrad} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
            <clipPath id={frameClip}>
              <rect x="6" y="6" width="628" height="193" rx="26" />
            </clipPath>
          </defs>

          <rect x="6" y="6" width="628" height="193" rx="26" fill={`url(#${skyGrad})`} />

          <g clipPath={`url(#${frameClip})`}>
            <circle cx="92" cy="40" r="18" fill="#fde047" />
            <g fill="#ffffff" opacity="0.9">
              <ellipse cx="220" cy="36" rx="26" ry="10" />
              <ellipse cx="378" cy="42" rx="24" ry="9" />
            </g>

            {/* Rolling green hill */}
            <path d="M6 122 Q180 96 360 112 T634 102 L634 199 L6 199 Z" fill={`url(#${hillGrad})`} />

            {/* Stone mountain tunnel on right */}
            <path d="M474 176 C474 72 512 42 566 42 C618 42 640 72 640 176 Z" fill={`url(#${tunnelGrad})`} stroke="#334155" strokeWidth="3.5" />
            <path d="M510 176 C510 106 530 88 564 88 C598 88 618 106 618 176 Z" fill="#0f172a" />

            {/* Railway sleepers & rails */}
            <rect x="6" y="168" width="628" height="31" fill="#d97706" opacity="0.32" />
            {Array.from({ length: 19 }).map((_, idx) => (
              <rect key={idx} x={18 + idx * 32} y="168" width="16" height="10" rx="2" fill="#92400e" />
            ))}
            <line x1="6" y1="168" x2="634" y2="168" stroke="#475569" strokeWidth="4.5" />
            <line x1="6" y1="178" x2="634" y2="178" stroke="#475569" strokeWidth="4.5" />

            {/* White steam clouds */}
            <circle cx="384" cy="64" r="12" fill="#ffffff" opacity="0.92" />
            <circle cx="364" cy="50" r="15" fill="#ffffff" opacity="0.82" />
            <circle cx="340" cy="42" r="11" fill="#ffffff" opacity="0.7" />

            {/* Car 1 (amber) & Car 2 (sky) coupled behind locomotive */}
            <rect x="52" y="114" width="112" height="44" rx="10" fill="#fbbf24" stroke="#b45309" strokeWidth="3" />
            <rect x="66" y="124" width="32" height="18" rx="4" fill="#fef9c3" />
            <rect x="114" y="124" width="32" height="18" rx="4" fill="#fef9c3" />
            <circle cx="80" cy="164" r="11" fill="#334155" stroke="#f8fafc" strokeWidth="2.5" />
            <circle cx="138" cy="164" r="11" fill="#334155" stroke="#f8fafc" strokeWidth="2.5" />

            <line x1="164" y1="142" x2="188" y2="142" stroke="#334155" strokeWidth="5" strokeLinecap="round" />

            <rect x="188" y="114" width="112" height="44" rx="10" fill="#38bdf8" stroke="#0369a1" strokeWidth="3" />
            <rect x="202" y="124" width="32" height="18" rx="4" fill="#e0f2fe" />
            <rect x="250" y="124" width="32" height="18" rx="4" fill="#e0f2fe" />
            <circle cx="216" cy="164" r="11" fill="#334155" stroke="#f8fafc" strokeWidth="2.5" />
            <circle cx="274" cy="164" r="11" fill="#334155" stroke="#f8fafc" strokeWidth="2.5" />

            <line x1="300" y1="142" x2="324" y2="142" stroke="#334155" strokeWidth="5" strokeLinecap="round" />

            {/* Cute red-blue steam locomotive heading toward tunnel */}
            <rect x="324" y="88" width="54" height="70" rx="10" fill="#ef4444" stroke="#991b1b" strokeWidth="3" />
            <rect x="334" y="98" width="32" height="24" rx="5" fill="#bae6fd" stroke="#0369a1" strokeWidth="2" />
            <rect x="376" y="108" width="66" height="50" rx="10" fill="#2563eb" stroke="#1e3a8a" strokeWidth="3" />
            <rect x="404" y="80" width="22" height="30" rx="5" fill="#1e293b" />
            <polygon points="442,136 462,158 442,158" fill="#f59e0b" stroke="#b45309" strokeWidth="2.5" />
            <circle cx="442" cy="122" r="7" fill="#fef08a" stroke="#ca8a04" strokeWidth="2" />
            <circle cx="350" cy="164" r="13" fill="#1e293b" stroke="#fde047" strokeWidth="3" />
            <circle cx="408" cy="164" r="12" fill="#1e293b" stroke="#fde047" strokeWidth="3" />
          </g>

          <rect x="6" y="6" width="628" height="193" rx="26" fill="none" stroke="#fb923c" strokeWidth="3" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full max-w-5xl mx-auto rounded-3xl overflow-hidden border-2 border-orange-300 shadow-sm bg-gradient-to-b from-sky-100 via-sky-50 to-emerald-100 ${className}`}
      data-testid="train-tunnel-track"
      data-departed={departed ? 'true' : 'false'}
    >
      {/* Background sky, rolling hill, stone tunnel & railway track SVG (viewBox="0 0 640 205") */}
      <svg
        viewBox="0 0 640 205"
        className="w-full h-[188px] xl:h-[220px] block select-none"
        preserveAspectRatio="xMaxYMax slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#bae6fd" />
            <stop offset="62%" stopColor="#e0f2fe" />
            <stop offset="100%" stopColor="#fef9c3" />
          </linearGradient>
          <linearGradient id={hillGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>
          <linearGradient id={tunnelGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="640" height="205" fill={`url(#${skyGrad})`} />
        <circle cx="48" cy="100" r="11" fill="#fde047" />
        <g fill="#ffffff" opacity="0.88">
          <ellipse cx="164" cy="96" rx="22" ry="7" />
          <ellipse cx="352" cy="100" rx="20" ry="6.5" />
        </g>

        {/* Rolling lawn */}
        <path d="M0 132 Q180 112 360 124 T640 112 L640 205 L0 205 Z" fill={`url(#${hillGrad})`} />

        {/* Stone mountain tunnel arch on far right */}
        <path d="M518 180 C518 106 550 90 594 90 C628 90 644 106 644 180 Z" fill={`url(#${tunnelGrad})`} stroke="#334155" strokeWidth="3.5" />
        {/* Stone block texture accents */}
        <path d="M532 134 L552 134 M548 110 L574 110 M586 100 L612 100" stroke="#cbd5e1" strokeWidth="2.8" strokeLinecap="round" opacity="0.65" />
        <path d="M544 180 C544 128 564 114 594 114 C622 114 638 128 638 180 Z" fill="#0f172a" />

        {/* Railway bed & sleepers */}
        <rect x="0" y="170" width="640" height="35" fill="#b45309" opacity="0.28" />
        {Array.from({ length: 20 }).map((_, idx) => (
          <rect key={idx} x={8 + idx * 32} y="172" width="16" height="10" rx="2" fill="#92400e" />
        ))}
        <line x1="0" y1="172" x2="640" y2="172" stroke="#475569" strokeWidth="4.5" />
        <line x1="0" y1="183" x2="640" y2="183" stroke="#475569" strokeWidth="4.5" />
      </svg>

      {/* Interactive Train Consist sitting right above the rails: [Locomotive] — [Slot 0] — [Slot 1] -> [Tunnel] */}
      <div
        className={`absolute inset-x-0 bottom-[18px] pl-3 xl:pl-5 pr-[21%] flex items-end gap-1.5 xl:gap-2.5 transition-transform duration-500 ${
          departed ? 'translate-x-4 xl:translate-x-6' : 'translate-x-0'
        }`}
      >
        {/* Left cute red-blue steam locomotive facing rightward toward the tunnel */}
        <div className="shrink-0 w-[132px] xl:w-[152px] flex flex-col items-center">
          <svg viewBox="0 0 150 116" className="w-full h-auto" aria-hidden="true">
            {/* Steam clouds (pop prominently when departed) */}
            <g className={departed ? 'opacity-100 animate-atlas-star-pop' : 'opacity-45'}>
              <circle cx="102" cy="22" r="11" fill="#ffffff" />
              <circle cx="82" cy="14" r="14" fill="#ffffff" />
              <circle cx="60" cy="18" r="10" fill="#ffffff" />
            </g>
            {/* Red cab (left) */}
            <rect x="16" y="38" width="54" height="58" rx="10" fill="#ef4444" stroke="#991b1b" strokeWidth="3" />
            <rect x="26" y="48" width="32" height="22" rx="5" fill="#bae6fd" stroke="#0369a1" strokeWidth="2.5" />
            {/* Blue boiler (right) */}
            <rect x="66" y="54" width="60" height="42" rx="10" fill="#2563eb" stroke="#1e3a8a" strokeWidth="3" />
            {/* Chimney */}
            <rect x="94" y="34" width="18" height="24" rx="4" fill="#1e293b" />
            {/* Golden headlight facing right */}
            <circle cx="126" cy="68" r="6.5" fill="#fef08a" stroke="#ca8a04" strokeWidth="2" />
            {/* Wheels */}
            <circle cx="42" cy="100" r="13" fill="#1e293b" stroke="#fde047" strokeWidth="3" />
            <circle cx="100" cy="100" r="12" fill="#1e293b" stroke="#fde047" strokeWidth="3" />
            {/* Hitch bar connecting to Slot 1 */}
            <line x1="128" y1="84" x2="148" y2="84" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
          </svg>
        </div>

        {/* Two interactive click-to-detach coupling slots */}
        {([0, 1] as const).map((slotIdx) => {
          const coupledCar = slots[slotIdx];
          return (
            <div key={slotIdx} className="flex-1 min-w-0 flex items-center gap-1.5 xl:gap-2.5">
              <button
                type="button"
                disabled={!coupledCar || locked}
                onClick={() => coupledCar && onDetachSlot?.(slotIdx)}
                data-testid={`train-slot-${slotIdx}`}
                data-coupled={coupledCar ? 'true' : 'false'}
                className={`relative w-full min-w-[56px] min-h-[84px] xl:min-h-[96px] rounded-2xl border-3 px-2.5 py-2 flex flex-col items-center justify-center gap-1 transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                  departed && coupledCar
                    ? 'bg-emerald-100 border-emerald-500 text-emerald-950 shadow-md'
                    : coupledCar
                      ? `${CAR_BG_MAP[coupledCar.carColor]} shadow-sm cursor-pointer`
                      : 'bg-white/85 border-dashed border-amber-500 text-slate-600 cursor-default'
                }`}
              >
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-200/95 px-2.5 py-0.5 text-[22px] font-extrabold text-amber-950 leading-[1.15] whitespace-nowrap">
                  <span className="font-clock-num">{slotIdx + 1}</span>
                  <ZhuyinText text="號車廂" className="leading-[1.15]" />
                </span>
                {coupledCar ? (
                  <span className="text-[24px] xl:text-[28px] font-extrabold leading-[1.2]">
                    <ZhuyinText text={coupledCar.text} className="leading-[1.2]" />
                  </span>
                ) : (
                  <span className="text-[22px] font-bold text-slate-500 leading-[1.2]">
                    <ZhuyinText text="點下方掛上" className="leading-[1.2]" />
                  </span>
                )}
              </button>
              {slotIdx === 0 && (
                <span
                  aria-hidden="true"
                  className="shrink-0 w-4 h-1.5 rounded-full bg-slate-700"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
