import { useId } from 'react';
import type { Stage2ClueVisualKind } from '../engine/mandarinL01Engine';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';

export interface RadicalMagnifierCardProps {
  clueVisual: Stage2ClueVisualKind;
}

/**
 * Stage 2 magnifying-glass visual clue card.
 * Highlights structural zones (bottom / left / inside / combination) using pure vector SVG
 * with useId() isolation and ZERO <title> elements, never revealing the target answer Hanzi.
 */
export function RadicalMagnifierCard({ clueVisual }: RadicalMagnifierCardProps) {
  const uid = useId().replace(/:/g, '');
  const lensGrad = `mag-lens-${uid}`;

  const renderClueBadge = () => {
    switch (clueVisual) {
      case 'bottom-gong':
        return (
          <div className="flex items-center gap-3">
            <span className="text-[24px] xl:text-[26px] font-bold text-emerald-900">
              <ZhuyinText text="找最下面：" />
            </span>
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 border-3 border-amber-400 text-[36px] xl:text-[40px] font-extrabold text-[#0F172A]">
              <ZhuyinText text="工" />
            </span>
          </div>
        );
      case 'bottom-kou':
        return (
          <div className="flex items-center gap-3">
            <span className="text-[24px] xl:text-[26px] font-bold text-emerald-900">
              <ZhuyinText text="找最下面：" />
            </span>
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 border-3 border-amber-400 text-[36px] xl:text-[40px] font-extrabold text-[#0F172A]">
              <ZhuyinText text="口" />
            </span>
          </div>
        );
      case 'combine-zou-ji':
        return (
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-16 px-3 items-center justify-center rounded-2xl bg-emerald-100 border-2 border-emerald-400 text-[34px] font-extrabold text-[#0F172A]">
              <ZhuyinText text="走" />
            </span>
            <span className="text-[32px] font-extrabold text-amber-600 font-clock-num">＋</span>
            <span className="inline-flex h-16 px-3 items-center justify-center rounded-2xl bg-amber-100 border-2 border-amber-400 text-[34px] font-extrabold text-[#0F172A]">
              <ZhuyinText text="己" />
            </span>
            <span className="text-[32px] font-extrabold text-emerald-700 font-clock-num">＝ ？</span>
          </div>
        );
      case 'radical-zou':
        return (
          <div className="flex items-center gap-3">
            <span className="text-[24px] xl:text-[26px] font-bold text-emerald-900">
              <ZhuyinText text="部首放大看：" />
            </span>
            <span className="inline-flex h-16 px-3.5 items-center justify-center rounded-2xl bg-emerald-100 border-3 border-emerald-400 text-[36px] font-extrabold text-[#0F172A]">
              <ZhuyinText text="走" />
            </span>
          </div>
        );
      case 'combine-he-kou':
        return (
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-16 px-3 items-center justify-center rounded-2xl bg-emerald-100 border-2 border-emerald-400 text-[34px] font-extrabold text-[#0F172A]">
              <ZhuyinText text="禾" />
            </span>
            <span className="text-[32px] font-extrabold text-amber-600 font-clock-num">＋</span>
            <span className="inline-flex h-16 px-3 items-center justify-center rounded-2xl bg-amber-100 border-2 border-amber-400 text-[34px] font-extrabold text-[#0F172A]">
              <ZhuyinText text="口" />
            </span>
            <span className="text-[32px] font-extrabold text-emerald-700 font-clock-num">＝ ？</span>
          </div>
        );
      case 'left-person':
        return (
          <div className="flex items-center gap-3">
            <span className="text-[24px] xl:text-[26px] font-bold text-emerald-900">
              <ZhuyinText text="找最左邊：" />
            </span>
            <span className="inline-flex h-16 px-3.5 items-center justify-center gap-2 rounded-2xl bg-amber-100 border-3 border-amber-400 text-[26px] font-extrabold text-[#0F172A]">
              <svg viewBox="0 0 36 44" className="w-8 h-10 shrink-0" aria-hidden="true">
                <path
                  d="M24 6 Q16 18 7 28"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <path
                  d="M19 18 L19 40"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              </svg>
              <ZhuyinText text="單人旁" />
            </span>
          </div>
        );
      case 'inside-tu':
        return (
          <div className="flex items-center gap-3">
            <span className="text-[24px] xl:text-[26px] font-bold text-emerald-900">
              <ZhuyinText text="找裡面藏著：" />
            </span>
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 border-3 border-amber-400 text-[36px] xl:text-[40px] font-extrabold text-[#0F172A]">
              <ZhuyinText text="土" />
            </span>
          </div>
        );
      case 'inside-kou':
        return (
          <div className="flex items-center gap-3">
            <span className="text-[24px] xl:text-[26px] font-bold text-emerald-900">
              <ZhuyinText text="找裡面藏著：" />
            </span>
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 border-3 border-amber-400 text-[36px] xl:text-[40px] font-extrabold text-[#0F172A]">
              <ZhuyinText text="口" />
            </span>
          </div>
        );
    }
  };

  const highlightRect =
    clueVisual === 'bottom-gong' || clueVisual === 'bottom-kou'
      ? { x: 24, y: 48, w: 36, h: 24 }
      : clueVisual === 'left-person'
        ? { x: 20, y: 20, w: 18, h: 52 }
        : clueVisual === 'inside-tu' || clueVisual === 'inside-kou'
          ? { x: 30, y: 34, w: 28, h: 28 }
          : { x: 20, y: 24, w: 44, h: 44 };

  return (
    <div
      className="rounded-3xl bg-white/95 border-2 border-emerald-300 shadow-sm px-5 py-3 xl:px-7 xl:py-4 flex items-center justify-center gap-5 xl:gap-7 max-w-3xl w-full mx-auto"
      data-testid="radical-magnifier-card"
    >
      {/* Pure-vector magnifying glass inspecting structural zone */}
      <svg viewBox="0 0 108 100" className="w-20 h-20 xl:w-24 xl:h-24 shrink-0" aria-hidden="true">
        <defs>
          <radialGradient id={lensGrad} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#d1fae5" />
          </radialGradient>
        </defs>
        <line
          x1="70"
          y1="68"
          x2="96"
          y2="92"
          stroke="#d97706"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <circle
          cx="44"
          cy="46"
          r="36"
          fill={`url(#${lensGrad})`}
          stroke="#059669"
          strokeWidth="5"
        />
        {/* Faint square frame grid representing a Chinese character cell */}
        <rect
          x="18"
          y="18"
          width="52"
          height="56"
          rx="6"
          fill="none"
          stroke="#94a3b8"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        {/* Highlighted structural target zone */}
        <rect
          x={highlightRect.x}
          y={highlightRect.y}
          width={highlightRect.w}
          height={highlightRect.h}
          rx="6"
          fill="#fef08a"
          stroke="#d97706"
          strokeWidth="3"
          opacity="0.92"
        />
      </svg>

      {renderClueBadge()}
    </div>
  );
}
