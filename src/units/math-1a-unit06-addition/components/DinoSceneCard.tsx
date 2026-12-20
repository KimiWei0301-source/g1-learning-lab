import { useId } from 'react';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';

export interface DinoNestScenarioProps {
  kind: 'plus-zero' | 'zero-plus' | 'combine' | 'add-to' | 'commutative' | 'make-ten';
  left: number;
  right: number;
  swapped?: boolean;
}

/**
 * Pure-vector 5x2 dinosaur nest picture for Stages 3, 4 (commutative swap), and 5.
 * Uses useId() for SVG defs and ZERO <title>.
 */
export function DinoNestScenarioCard({
  kind,
  left,
  right,
  swapped = false,
}: DinoNestScenarioProps) {
  const uid = useId().replace(/:/g, '');
  const barGrad = `dn-bar-${uid}`;

  const renderEggDot = (color: 'green' | 'orange' | 'empty', key: number) => (
    <div
      key={key}
      className={`w-9 h-10 xl:w-11 xl:h-12 rounded-xl border-2 flex items-center justify-center transition-all duration-300 ${
        color === 'empty'
          ? 'bg-emerald-50/40 border-dashed border-emerald-300'
          : 'bg-white border-amber-300 shadow-2xs'
      }`}
    >
      {color !== 'empty' && (
        <svg viewBox="0 0 36 42" className="w-6 h-7 xl:w-7 xl:h-8" aria-hidden="true">
          <path
            d="M18 3 C26 3 31 14 30 25 C29 34 24 38 18 38 C12 38 7 34 6 25 C5 14 10 3 18 3 Z"
            fill={color === 'green' ? '#10b981' : '#f97316'}
            stroke={color === 'green' ? '#065f46' : '#9a3412'}
            strokeWidth="2.2"
          />
          {color === 'green' ? (
            <circle cx="15" cy="18" r="3" fill="#d1fae5" />
          ) : (
            <line x1="10" y1="22" x2="26" y2="22" stroke="#ffedd5" strokeWidth="2.5" strokeLinecap="round" />
          )}
        </svg>
      )}
    </div>
  );

  // Build 10-slot color map
  const slots: Array<'green' | 'orange' | 'empty'> = Array.from({ length: 10 }, () => 'empty');
  if (kind === 'make-ten') {
    for (let i = 0; i < left; i += 1) slots[i] = 'green';
  } else if (kind === 'commutative' && swapped) {
    for (let i = 0; i < right; i += 1) slots[i] = 'orange';
    for (let i = 0; i < left; i += 1) slots[right + i] = 'green';
  } else if (kind === 'zero-plus') {
    for (let i = 0; i < right; i += 1) slots[i] = 'orange';
  } else {
    for (let i = 0; i < left; i += 1) slots[i] = 'green';
    for (let i = 0; i < right; i += 1) slots[left + i] = 'orange';
  }

  return (
    <div
      className="w-full rounded-3xl bg-white/95 border-2 border-emerald-300 shadow-md p-3 xl:p-4 flex flex-col items-center gap-2"
      data-testid="dino-scene-card"
      data-swapped={swapped ? 'true' : 'false'}
    >
      <svg viewBox="0 0 220 14" className="w-44 h-2.5" aria-hidden="true">
        <defs>
          <linearGradient id={barGrad} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
        </defs>
        <rect x="0" y="3" width="220" height="8" rx="4" fill={`url(#${barGrad})`} />
      </svg>

      {/* Fixed 5x2 ten-frame preview */}
      <div className="rounded-2xl bg-emerald-50/90 border border-emerald-200 p-2 flex flex-col gap-1.5">
        <div className="grid grid-cols-5 gap-1.5 xl:gap-2">
          {slots.slice(0, 5).map((c, idx) => renderEggDot(c, idx))}
        </div>
        <div className="grid grid-cols-5 gap-1.5 xl:gap-2">
          {slots.slice(5, 10).map((c, idx) => renderEggDot(c, idx + 5))}
        </div>
      </div>

      <span className="text-[22px] xl:text-[24px] font-bold text-[#0F172A] leading-[1.26] text-center">
        <ZhuyinText
          text={
            kind === 'commutative'
              ? swapped
                ? `換成 ${right} 顆橘蛋 ＋ ${left} 顆綠蛋，一樣多！`
                : `巢裡有 ${left} 顆綠蛋 ＋ ${right} 顆橘蛋`
              : kind === 'plus-zero'
                ? `原本 ${left} 顆綠蛋，又生 0 顆`
                : kind === 'zero-plus'
                  ? `原本空巢 0 顆，剛生下 ${right} 顆橘蛋`
                  : kind === 'make-ten'
                    ? `十格陣已有 ${left} 顆綠蛋`
                    : `綠蛋 ${left} 顆，橘蛋 ${right} 顆`
          }
          className="leading-[1.26]"
        />
      </span>
    </div>
  );
}

export function DinoEquationNestVisual({ expression }: { expression: string }) {
  return (
    <div className="w-full rounded-2xl bg-emerald-950 border-4 border-emerald-400 px-3 py-3 xl:py-4 flex items-center justify-center shadow-inner">
      <span className="font-clock-num text-[28px] xl:text-[32px] font-extrabold text-amber-300 tracking-wider leading-none">
        {expression}
      </span>
    </div>
  );
}

export function DinoStoryVisual() {
  const uid = useId().replace(/:/g, '');
  const bg = `dstory-${uid}`;

  return (
    <svg viewBox="0 0 112 52" className="w-[94px] h-[42px] xl:w-[104px] xl:h-[48px] shrink-0 select-none" aria-hidden="true">
      <defs>
        <linearGradient id={bg} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d1fae5" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="108" height="48" rx="12" fill={`url(#${bg})`} stroke="#a7f3d0" strokeWidth="2" />
      <ellipse cx="40" cy="27" rx="10" ry="13" fill="#10b981" stroke="#065f46" strokeWidth="2" />
      <circle cx="38" cy="24" r="2.5" fill="#d1fae5" />
      <ellipse cx="66" cy="27" rx="10" ry="13" fill="#f97316" stroke="#9a3412" strokeWidth="2" />
      <line x1="59" y1="27" x2="73" y2="27" stroke="#ffedd5" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
