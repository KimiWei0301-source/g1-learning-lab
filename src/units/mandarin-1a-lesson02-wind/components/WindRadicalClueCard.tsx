import { useId } from 'react';
import type { L02Stage2ClueVisualKind } from '../engine/mandarinL02Engine';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';

export interface WindRadicalClueCardProps {
  clueVisual: L02Stage2ClueVisualKind;
}

function SinglePersonRadicalIcon() {
  return (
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
  );
}

/**
 * Stage 2 detective-lens radical & component clue card for Mandarin L02.
 * Highlights target zone (left / inside / whole) using pure SVG with useId() & ZERO <title>,
 * never rendering the target answer character or rare Unicode radical codepoints.
 */
export function WindRadicalClueCard({ clueVisual }: WindRadicalClueCardProps) {
  const uid = useId().replace(/:/g, '');
  const lensGrad = `wrad-lens-${uid}`;

  const renderClueBadge = () => {
    switch (clueVisual) {
      case 'left-mouth':
        return (
          <div className="flex items-center gap-3">
            <span className="text-[24px] xl:text-[26px] font-bold text-sky-900">
              <ZhuyinText text="找左邊部首：" />
            </span>
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 border-2 border-amber-400 text-[36px] xl:text-[40px] font-extrabold text-[#0F172A]">
              <ZhuyinText text="口" />
            </span>
          </div>
        );
      case 'left-foot':
        return (
          <div className="flex items-center gap-3">
            <span className="text-[24px] xl:text-[26px] font-bold text-sky-900">
              <ZhuyinText text="找左邊部首：" />
            </span>
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 border-2 border-amber-400 text-[36px] xl:text-[40px] font-extrabold text-[#0F172A]">
              <ZhuyinText text="足" />
            </span>
          </div>
        );
      case 'person-men':
        return (
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-16 px-3 items-center justify-center gap-1.5 rounded-2xl bg-sky-100 border-2 border-sky-400 text-[24px] font-extrabold text-[#0F172A]">
              <SinglePersonRadicalIcon />
              <ZhuyinText text="單人旁" />
            </span>
            <span className="text-[32px] font-extrabold text-amber-600 font-clock-num">＋</span>
            <span className="inline-flex h-16 px-3.5 items-center justify-center rounded-2xl bg-amber-100 border-2 border-amber-400 text-[34px] font-extrabold text-[#0F172A]">
              <ZhuyinText text="門" />
            </span>
            <span className="text-[32px] font-extrabold text-sky-700 font-clock-num">＝ ？</span>
          </div>
        );
      case 'person-ting':
        return (
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-16 px-3 items-center justify-center gap-1.5 rounded-2xl bg-sky-100 border-2 border-sky-400 text-[24px] font-extrabold text-[#0F172A]">
              <SinglePersonRadicalIcon />
              <ZhuyinText text="單人旁" />
            </span>
            <span className="text-[32px] font-extrabold text-amber-600 font-clock-num">＋</span>
            <span className="inline-flex h-16 px-3.5 items-center justify-center rounded-2xl bg-amber-100 border-2 border-amber-400 text-[34px] font-extrabold text-[#0F172A]">
              <ZhuyinText text="亭" />
            </span>
            <span className="text-[32px] font-extrabold text-sky-700 font-clock-num">＝ ？</span>
          </div>
        );
      case 'wang-yuan':
        return (
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-16 px-3.5 items-center justify-center rounded-2xl bg-sky-100 border-2 border-sky-400 text-[34px] font-extrabold text-[#0F172A]">
              <ZhuyinText text="王" />
            </span>
            <span className="text-[32px] font-extrabold text-amber-600 font-clock-num">＋</span>
            <span className="inline-flex h-16 px-3.5 items-center justify-center rounded-2xl bg-amber-100 border-2 border-amber-400 text-[34px] font-extrabold text-[#0F172A]">
              <ZhuyinText text="元" />
            </span>
            <span className="text-[32px] font-extrabold text-sky-700 font-clock-num">＝ ？</span>
          </div>
        );
      case 'bai-shao':
        return (
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-16 px-3.5 items-center justify-center rounded-2xl bg-sky-100 border-2 border-sky-400 text-[34px] font-extrabold text-[#0F172A]">
              <ZhuyinText text="白" />
            </span>
            <span className="text-[32px] font-extrabold text-amber-600 font-clock-num">＋</span>
            <span className="inline-flex h-16 px-3.5 items-center justify-center rounded-2xl bg-amber-100 border-2 border-amber-400 text-[34px] font-extrabold text-[#0F172A]">
              <ZhuyinText text="勺" />
            </span>
            <span className="text-[32px] font-extrabold text-sky-700 font-clock-num">＝ ？</span>
          </div>
        );
      case 'ren-spread':
        return (
          <div className="flex items-center gap-3">
            <span className="inline-flex h-16 px-3.5 items-center justify-center rounded-2xl bg-sky-100 border-2 border-sky-400 text-[34px] font-extrabold text-[#0F172A]">
              <ZhuyinText text="人" />
            </span>
            <span className="text-[24px] xl:text-[26px] font-bold text-sky-900">
              <ZhuyinText text="張開雙手變哪個字？" />
            </span>
          </div>
        );
      case 'inside-chong':
        return (
          <div className="flex items-center gap-3">
            <span className="text-[24px] xl:text-[26px] font-bold text-sky-900">
              <ZhuyinText text="找裡面藏著：" />
            </span>
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 border-2 border-amber-400 text-[36px] xl:text-[40px] font-extrabold text-[#0F172A]">
              <ZhuyinText text="虫" />
            </span>
          </div>
        );
    }
  };

  const highlightRect =
    clueVisual === 'left-mouth' || clueVisual === 'left-foot'
      ? { x: 20, y: 20, w: 20, h: 52 }
      : clueVisual === 'inside-chong'
        ? { x: 30, y: 34, w: 28, h: 28 }
        : { x: 20, y: 22, w: 48, h: 48 };

  return (
    <div
      className="rounded-3xl bg-white/95 border-2 border-sky-300 shadow-sm px-5 py-3 xl:px-7 xl:py-4 flex items-center justify-center gap-5 xl:gap-7 max-w-3xl w-full mx-auto"
      data-testid="wind-radical-clue-card"
    >
      <svg viewBox="0 0 108 100" className="w-20 h-20 xl:w-24 xl:h-24 shrink-0" aria-hidden="true">
        <defs>
          <radialGradient id={lensGrad} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#e0f2fe" />
          </radialGradient>
        </defs>
        <line
          x1="70"
          y1="68"
          x2="96"
          y2="92"
          stroke="#ea580c"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <circle
          cx="44"
          cy="46"
          r="36"
          fill={`url(#${lensGrad})`}
          stroke="#0284c7"
          strokeWidth="5"
        />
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
