import { useId } from 'react';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';

export interface ScenarioPictureProps {
  kind: 'minus-zero' | 'minus-self' | 'take-away' | 'compare' | 'add-to' | 'compare-more' | 'compare-less';
  left: number;
  right: number;
}

/**
 * Compact pure-vector visual picture for Stage 3 & Stage 4 questions.
 * Shows concrete visual icons without revealing the numerical answer or equation operator.
 * Uses useId() and ZERO <title>.
 */
export function ScenarioPicture({ kind, left, right }: ScenarioPictureProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `scen-bg-${uid}`;

  const renderDotRow = (
    count: number,
    fill: string,
    stroke: string,
    crossedCount = 0,
  ) => (
    <div className="flex flex-wrap justify-center gap-2 max-w-[260px]">
      {Array.from({ length: count }).map((_, i) => {
        const isGone = i >= count - crossedCount;
        return (
          <div
            key={i}
            className={`w-10 h-10 lg:w-11 lg:h-11 rounded-xl border-2 flex items-center justify-center ${
              isGone
                ? 'bg-slate-100 border-dashed border-slate-400 opacity-50'
                : 'bg-white border-amber-300 shadow-2xs'
            }`}
          >
            <svg viewBox="0 0 36 36" className="w-8 h-8" aria-hidden="true">
              <circle cx="18" cy="18" r="13" fill={isGone ? '#cbd5e1' : fill} stroke={stroke} strokeWidth="2.5" />
              {isGone && (
                <line x1="8" y1="28" x2="28" y2="8" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
              )}
            </svg>
          </div>
        );
      })}
    </div>
  );

  if (kind === 'compare' || kind === 'compare-more' || kind === 'compare-less') {
    return (
      <div className="w-full rounded-3xl bg-white/95 border-2 border-amber-300 shadow-md p-3 xl:p-4 flex flex-col gap-2.5">
        <div className="flex items-center gap-2.5">
          <span className="shrink-0 w-28 rounded-xl bg-rose-100 border border-rose-300 py-1 text-center text-[22px] xl:text-[24px] font-bold text-rose-900 leading-[1.2] whitespace-nowrap">
            <ZhuyinText text={kind === 'compare-less' ? '棒球車' : '紅隊'} className="leading-[1.2]" />
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {Array.from({ length: left }).map((_, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="w-5 h-5 xl:w-7 xl:h-7 rounded-full bg-rose-500 border-2 border-rose-700 inline-block shrink-0 shadow-2xs"
              />
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="shrink-0 w-28 rounded-xl bg-sky-100 border border-sky-300 py-1 text-center text-[22px] xl:text-[24px] font-bold text-sky-900 leading-[1.2] whitespace-nowrap">
            <ZhuyinText text={kind === 'compare-less' ? 'F1 隊' : '藍隊'} className="leading-[1.2]" />
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {Array.from({ length: right }).map((_, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="w-5 h-5 xl:w-7 xl:h-7 rounded-full bg-sky-500 border-2 border-sky-700 inline-block shrink-0 shadow-2xs"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'add-to') {
    return (
      <div className="w-full rounded-3xl bg-white/95 border-2 border-amber-300 shadow-md p-3 xl:p-4 flex flex-col items-center gap-2.5">
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <div className="rounded-2xl bg-amber-50 border border-amber-300 p-2.5 flex flex-col items-center gap-1.5">
            <span className="text-[22px] xl:text-[24px] font-bold text-amber-950 leading-[1.2]">
              <ZhuyinText text="原本有" className="leading-[1.2]" />
            </span>
            <div className="flex flex-wrap gap-1.5 max-w-[160px] justify-center">
              {Array.from({ length: left }).map((_, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className="w-7 h-7 rounded-full bg-rose-500 border-2 border-rose-700 inline-block"
                />
              ))}
            </div>
          </div>

          <span aria-hidden="true" className="text-2xl font-extrabold text-amber-500">
            ➔
          </span>

          <div className="rounded-2xl bg-sky-50 border border-sky-300 p-2.5 flex flex-col items-center gap-1.5">
            <span className="text-[22px] xl:text-[24px] font-bold text-sky-950 leading-[1.2]">
              <ZhuyinText text="又買來" className="leading-[1.2]" />
            </span>
            <div className="flex flex-wrap gap-1.5 max-w-[160px] justify-center">
              {Array.from({ length: right }).map((_, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className="w-7 h-7 rounded-full bg-orange-400 border-2 border-orange-600 inline-block"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // minus-zero / minus-self / take-away
  return (
    <div className="w-full rounded-3xl bg-white/95 border-2 border-amber-300 shadow-md p-3 xl:p-4 flex flex-col items-center gap-2">
      <svg viewBox="0 0 220 20" className="w-44 h-3.5" aria-hidden="true">
        <defs>
          <linearGradient id={bgId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
        </defs>
        <rect x="0" y="6" width="220" height="8" rx="4" fill={`url(#${bgId})`} />
      </svg>
      {renderDotRow(left, '#ef4444', '#991b1b', right)}
      <span className="text-[22px] xl:text-[24px] font-bold text-[#0F172A] leading-[1.26] text-center">
        <ZhuyinText
          text={
            right === 0
              ? '一台都沒有開走喔！'
              : right === left
                ? '全部都拿走光光囉！'
                : `原本 ${left} 個，畫掉 ${right} 個`
          }
          className="leading-[1.26]"
        />
      </span>
    </div>
  );
}

export interface ScoreboardVisualProps {
  expression: string;
}

export function ScoreboardVisual({ expression }: ScoreboardVisualProps) {
  return (
    <div className="w-full rounded-2xl bg-slate-900 border-4 border-amber-400 px-3 py-3 xl:py-4 flex items-center justify-center shadow-inner">
      <span className="font-clock-num text-[28px] xl:text-[32px] font-extrabold text-amber-300 tracking-wider leading-none">
        {expression}
      </span>
    </div>
  );
}

export interface StoryStepBadgeProps {
  beatKind: 'start' | 'change' | 'end';
  theme: 'f1' | 'baseball';
}

export function StoryStepVisual({ beatKind: _beatKind, theme }: StoryStepBadgeProps) {
  const uid = useId().replace(/:/g, '');
  const grad = `sb-step-${uid}`;
  const isF1 = theme === 'f1';

  return (
    <svg viewBox="0 0 112 52" className="w-[94px] h-[42px] xl:w-[104px] xl:h-[48px] shrink-0 select-none" aria-hidden="true">
      <defs>
        <linearGradient id={grad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={isF1 ? '#fee2e2' : '#e0f2fe'} />
          <stop offset="100%" stopColor={isF1 ? '#fed7aa' : '#dcfce7'} />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="108" height="48" rx="12" fill={`url(#${grad})`} stroke="#cbd5e1" strokeWidth="2" />
      {isF1 ? (
        <g>
          {/* Mini F1 car icon */}
          <rect x="18" y="22" width="44" height="14" rx="5" fill="#dc2626" />
          <circle cx="38" cy="20" r="5" fill="#fbbf24" />
          <circle cx="28" cy="37" r="5" fill="#1e293b" />
          <circle cx="54" cy="37" r="5" fill="#1e293b" />
        </g>
      ) : (
        <g>
          {/* Mini baseball icon */}
          <circle cx="38" cy="26" r="14" fill="#ffffff" stroke="#dc2626" strokeWidth="2.5" />
          <path d="M31 16 Q35 26 31 36 M45 16 Q41 26 45 36" fill="none" stroke="#dc2626" strokeWidth="1.8" strokeDasharray="3 2" />
        </g>
      )}
      {/* Uniform neutral decorative dot across all 3 beats (zero order spoilers) */}
      <circle
        cx="86"
        cy="26"
        r="10"
        fill={isF1 ? '#f59e0b' : '#38bdf8'}
        opacity="0.22"
      />
      <circle cx="86" cy="26" r="5" fill={isF1 ? '#ea580c' : '#0284c7'} />
    </svg>
  );
}
