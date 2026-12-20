import { useId, useState } from 'react';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';

export interface BaseballCompareBoardProps {
  redCount: number;
  blueCount: number;
  disabled?: boolean;
  /** Gently emphasizes unmatched extra balls ONLY after a wrong answer */
  highlightExtras?: boolean;
}

/**
 * Concrete Manipulative 2: Red vs. Blue 1-to-1 Aligned Baseball Compare Board (max 10 per row).
 * - Child taps "對齊排隊連線" or taps individual columns to pair top red & bottom blue balls 1-to-1.
 * - STRICT ANTI-SPOILER: NEVER prints the difference numeral! Child counts the unpaired extras visually.
 * - Every interactive control >= 56x56px, uses useId() for SVG defs, ZERO <title>.
 */
export function BaseballCompareBoard({
  redCount,
  blueCount,
  disabled = false,
  highlightExtras = false,
}: BaseballCompareBoardProps) {
  const uid = useId().replace(/:/g, '');
  const redBallId = `bb-red-${uid}`;
  const blueBallId = `bb-blue-${uid}`;

  const maxCount = Math.max(redCount, blueCount);
  const pairableCount = Math.min(redCount, blueCount);
  const [pairedCols, setPairedCols] = useState<number[]>([]);

  const pairedSet = new Set(pairedCols);
  const allPaired = pairedCols.length === pairableCount;

  const toggleColumn = (col: number) => {
    if (disabled || col >= pairableCount) return;
    setPairedCols((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col],
    );
  };

  const toggleAllPairs = () => {
    if (disabled) return;
    if (allPaired) {
      setPairedCols([]);
    } else {
      setPairedCols(Array.from({ length: pairableCount }, (_, i) => i));
    }
  };

  return (
    <div
      className="w-full rounded-3xl bg-white/95 border-2 border-emerald-300 shadow-md px-3.5 py-2 xl:px-4 xl:py-3 flex flex-col gap-2"
      data-testid="baseball-compare-board"
    >
      {/* Top toolbar */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 text-[22px] xl:text-[24px] font-bold text-[#0F172A]">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-rose-100 border border-rose-300 px-3 py-0.5 text-rose-900 whitespace-nowrap">
            <span className="h-3 w-3 rounded-full bg-rose-600 inline-block" aria-hidden="true" />
            <ZhuyinText text="紅隊" className="leading-[1.2]" />
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-sky-100 border border-sky-300 px-3 py-0.5 text-sky-900 whitespace-nowrap">
            <span className="h-3 w-3 rounded-full bg-sky-600 inline-block" aria-hidden="true" />
            <ZhuyinText text="藍隊" className="leading-[1.2]" />
          </span>
          <span className="text-slate-700 leading-[1.24]">
            <ZhuyinText text="點一欄連起來，或按「對齊排隊」！" className="leading-[1.24]" />
          </span>
        </div>

        <TouchButton
          variant="secondary"
          disabled={disabled}
          onClick={toggleAllPairs}
          className="px-4 text-[22px] xl:text-[26px] shrink-0 whitespace-nowrap"
          data-testid="compare-align-all-button"
        >
          <ZhuyinText text={allPaired ? '解開連線' : '對齊排隊'} className="leading-[1.2]" />
        </TouchButton>
      </div>

      {/* Left-aligned 1-to-1 columns (up to 10 cols, each >= 60px wide) */}
      <div className="w-full flex items-stretch justify-start gap-1.5 xl:gap-2">
        {Array.from({ length: maxCount }).map((_, col) => {
          const hasRed = col < redCount;
          const hasBlue = col < blueCount;
          const isPairable = hasRed && hasBlue;
          const isPaired = pairedSet.has(col);

          const colInner = (
            <>
              {/* Top row: Red team ball */}
              <div className="h-10 w-10 xl:h-12 xl:w-12 flex items-center justify-center">
                {hasRed && (
                  <svg viewBox="0 0 48 48" className="w-9 h-9 xl:w-11 xl:h-11 select-none" aria-hidden="true">
                    <defs>
                      <radialGradient id={`${redBallId}-${col}`} cx="35%" cy="30%" r="70%">
                        <stop offset="0%" stopColor="#ffffff" />
                        <stop offset="100%" stopColor="#ffe4e6" />
                      </radialGradient>
                    </defs>
                    <circle
                      cx="24"
                      cy="24"
                      r="19"
                      fill={`url(#${redBallId}-${col})`}
                      stroke="#dc2626"
                      strokeWidth="3"
                    />
                    <path
                      d="M15 11 Q21 24 15 37 M33 11 Q27 24 33 37"
                      fill="none"
                      stroke="#dc2626"
                      strokeWidth="2.2"
                      strokeDasharray="3 3"
                    />
                  </svg>
                )}
              </div>

              {/* Middle 1-to-1 pairing connector */}
              <div className="h-5 xl:h-7 flex items-center justify-center">
                {isPairable ? (
                  <span
                    aria-hidden="true"
                    className={`h-full w-1 rounded-full transition-all ${
                      isPaired
                        ? 'border-l-4 border-dashed border-emerald-500'
                        : 'border-l-2 border-dotted border-slate-300'
                    }`}
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className={`h-2.5 w-2.5 rounded-full transition-all ${
                      highlightExtras || allPaired ? 'bg-amber-400 scale-125' : 'bg-transparent'
                    }`}
                  />
                )}
              </div>

              {/* Bottom row: Blue team ball */}
              <div className="h-10 w-10 xl:h-12 xl:w-12 flex items-center justify-center">
                {hasBlue && (
                  <svg viewBox="0 0 48 48" className="w-9 h-9 xl:w-11 xl:h-11 select-none" aria-hidden="true">
                    <defs>
                      <radialGradient id={`${blueBallId}-${col}`} cx="35%" cy="30%" r="70%">
                        <stop offset="0%" stopColor="#ffffff" />
                        <stop offset="100%" stopColor="#e0f2fe" />
                      </radialGradient>
                    </defs>
                    <circle
                      cx="24"
                      cy="24"
                      r="19"
                      fill={`url(#${blueBallId}-${col})`}
                      stroke="#0284c7"
                      strokeWidth="3"
                    />
                    <path
                      d="M15 11 Q21 24 15 37 M33 11 Q27 24 33 37"
                      fill="none"
                      stroke="#0284c7"
                      strokeWidth="2.2"
                      strokeDasharray="3 3"
                    />
                  </svg>
                )}
              </div>
            </>
          );

          if (isPairable) {
            return (
              <button
                key={col}
                type="button"
                disabled={disabled}
                onClick={() => toggleColumn(col)}
                data-testid={`compare-col-${col}`}
                data-paired={isPaired ? 'true' : 'false'}
                className={`flex-1 min-w-[60px] max-w-[92px] min-h-[118px] xl:min-h-[138px] rounded-2xl border-2 py-1.5 xl:py-2 flex flex-col items-center justify-between transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                  isPaired
                    ? 'bg-emerald-50/90 border-emerald-400'
                    : 'bg-slate-50/80 border-slate-200 hover:border-sky-400 hover:bg-sky-50/40'
                }`}
              >
                {colInner}
              </button>
            );
          }

          return (
            <div
              key={col}
              data-testid={`compare-extra-${col}`}
              className={`flex-1 min-w-[60px] max-w-[92px] min-h-[118px] xl:min-h-[138px] rounded-2xl border-2 py-1.5 xl:py-2 flex flex-col items-center justify-between transition-all ${
                highlightExtras || allPaired
                  ? 'bg-amber-100/90 border-amber-400 shadow-xs'
                  : 'bg-white border-dashed border-amber-200'
              }`}
            >
              {colInner}
            </div>
          );
        })}
      </div>
    </div>
  );
}
