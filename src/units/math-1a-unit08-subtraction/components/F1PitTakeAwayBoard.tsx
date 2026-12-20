import { useId, useState } from 'react';
import type { PitItemKind } from '../engine/subtractionEngine';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';

export interface F1PitTakeAwayBoardProps {
  initialCount: number;
  itemKind: PitItemKind;
  disabled?: boolean;
}

/**
 * Concrete Manipulative 1: F1 Pit Garage 5x2 Take-Away Grid (max 10 bays).
 * - Child taps individual cars/tires to drive them out (dashed empty bay + exhaust trail).
 * - STRICT ANTI-SPOILER: NEVER displays how many were tapped or how many remain!
 * - Every interactive bay is >= 56x56px, uses useId() for SVG defs, ZERO <title>.
 */
export function F1PitTakeAwayBoard({
  initialCount,
  itemKind,
  disabled = false,
}: F1PitTakeAwayBoardProps) {
  const uid = useId().replace(/:/g, '');
  const carGradId = `f1-car-${uid}`;
  const [goneIndices, setGoneIndices] = useState<number[]>([]);

  const goneSet = new Set(goneIndices);

  const toggleSlot = (idx: number) => {
    if (disabled) return;
    setGoneIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx],
    );
  };

  const resetAll = () => {
    if (disabled) return;
    setGoneIndices([]);
  };

  return (
    <div
      className="w-full rounded-3xl bg-slate-800/95 border-4 border-slate-600 p-2.5 xl:p-3.5 shadow-md flex flex-col gap-2"
      data-testid="f1-pit-board"
    >
      {/* Pit header stripe — strictly no counts displayed */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-3.5 w-3.5 rounded-full bg-amber-400 shrink-0"
          />
          <span className="text-[22px] xl:text-[24px] font-bold text-amber-100 leading-[1.24]">
            <ZhuyinText
              text={
                itemKind === 'car'
                  ? '點賽車開出車格，再數還剩幾台！'
                  : '點輪胎換掉，再數還剩幾顆！'
              }
              className="leading-[1.24]"
            />
          </span>
        </div>

        <TouchButton
          variant="amber"
          disabled={disabled || goneIndices.length === 0}
          onClick={resetAll}
          className="px-3 text-[22px] xl:text-[24px] shrink-0 whitespace-nowrap"
          data-testid="f1-pit-reset"
        >
          <ZhuyinText text="全部放回" className="leading-[1.2]" />
        </TouchButton>
      </div>

      {/* 5x2 Pit Garage Grid (each bay >= 70px tall) */}
      <div className="grid grid-cols-5 gap-2">
        {Array.from({ length: initialCount }).map((_, idx) => {
          const isGone = goneSet.has(idx);
          return (
            <button
              key={idx}
              type="button"
              disabled={disabled}
              onClick={() => toggleSlot(idx)}
              data-testid={`pit-slot-${idx}`}
              data-gone={isGone ? 'true' : 'false'}
              className={`min-w-[56px] min-h-[70px] xl:min-h-[88px] rounded-2xl border-2 flex items-center justify-center p-1.5 transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                isGone
                  ? 'bg-slate-700/60 border-dashed border-slate-400/80'
                  : 'bg-slate-100 border-amber-400 hover:bg-amber-50 hover:scale-[1.02] shadow-sm'
              }`}
            >
              {isGone ? (
                <svg viewBox="0 0 88 56" className="w-full h-12 select-none" aria-hidden="true">
                  {/* Empty pit bay with departure speed lines */}
                  <line
                    x1="12"
                    y1="22"
                    x2="48"
                    y2="22"
                    stroke="#94a3b8"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray="6 5"
                  />
                  <line
                    x1="20"
                    y1="34"
                    x2="62"
                    y2="34"
                    stroke="#94a3b8"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray="6 5"
                  />
                  <polygon points="74,28 60,19 60,37" fill="#cbd5e1" />
                </svg>
              ) : itemKind === 'car' ? (
                <svg viewBox="0 0 88 56" className="w-full h-14 select-none" aria-hidden="true">
                  <defs>
                    <linearGradient id={`${carGradId}-${idx}`} x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#ef4444" />
                      <stop offset="100%" stopColor="#b91c1c" />
                    </linearGradient>
                  </defs>
                  {/* Rear wing */}
                  <rect x="6" y="16" width="8" height="16" rx="2" fill="#0f172a" />
                  {/* F1 sleek chassis */}
                  <path
                    d="M12 30 L26 20 L56 20 L78 28 L78 36 L12 36 Z"
                    fill={`url(#${carGradId}-${idx})`}
                    stroke="#7f1d1d"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  {/* Cockpit helmet */}
                  <circle cx="44" cy="21" r="6" fill="#fbbf24" stroke="#78350f" strokeWidth="1.5" />
                  {/* Front wing */}
                  <rect x="74" y="30" width="9" height="6" rx="2" fill="#f59e0b" />
                  {/* Racing wheels */}
                  <circle cx="24" cy="39" r="8.5" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
                  <circle cx="24" cy="39" r="3.5" fill="#e2e8f0" />
                  <circle cx="64" cy="39" r="8.5" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
                  <circle cx="64" cy="39" r="3.5" fill="#e2e8f0" />
                </svg>
              ) : (
                <svg viewBox="0 0 64 64" className="w-14 h-14 select-none" aria-hidden="true">
                  {/* F1 Racing Tire */}
                  <circle cx="32" cy="32" r="24" fill="#1e293b" stroke="#0f172a" strokeWidth="3" />
                  <circle
                    cx="32"
                    cy="32"
                    r="18"
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="3.5"
                    strokeDasharray="16 6"
                  />
                  <circle cx="32" cy="32" r="11" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
                  <circle cx="32" cy="32" r="4" fill="#475569" />
                </svg>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
