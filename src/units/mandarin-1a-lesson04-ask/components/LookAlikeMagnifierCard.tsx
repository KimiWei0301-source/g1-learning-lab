import { useId } from 'react';
import type { L04LookAlikeVisualId } from '../engine/mandarinL04Engine';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';

export interface LookAlikeMagnifierCardProps {
  visualId: L04LookAlikeVisualId;
  /** Plain-font clue base shown beside revealed answer after solving */
  compareBase: string;
  /** Correct character revealed ONLY once `revealed === true` */
  answerChar: string;
  /** True after child picks the right look-alike character */
  revealed: boolean;
  className?: string;
}

/**
 * Original Stage 2 manipulative for Mandarin 1A Lesson 4 《請問》:
 * Cross-lesson Look-Alike Magnifier Card (`viewBox="0 0 560 185"`).
 * - All SVG `<defs>` isolated via `useId()`, ZERO `<title>` tooltips.
 * - Pre-solve: detective magnifying glass displays stroke-difference clue using
 *   `.font-parent-plain` (`data-anti-spoiler="plain-hanzi"`) and NEVER shows `answerChar`.
 * - Post-solve: right mystery box illuminates with golden stars and full Zhuyin comparison.
 */
export function LookAlikeMagnifierCard({
  visualId,
  compareBase,
  answerChar,
  revealed,
  className = '',
}: LookAlikeMagnifierCardProps) {
  const uid = useId().replace(/:/g, '');
  const deskGrad = `l04-mag-desk-${uid}`;
  const lensGrad = `l04-mag-lens-${uid}`;
  const revealGrad = `l04-mag-reveal-${uid}`;
  const mysteryGrad = `l04-mag-mystery-${uid}`;

  const revealedToken = answerChar === '少' ? '少[ㄕㄠˇ]' : answerChar;

  return (
    <div
      className={`relative w-full max-w-[540px] xl:max-w-[600px] aspect-[560/185] mx-auto select-none ${className}`}
      data-testid="lookalike-magnifier-card"
      data-visual-id={visualId}
      data-revealed={revealed ? 'true' : 'false'}
    >
      <svg
        viewBox="0 0 560 185"
        className="w-full h-full block"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={deskGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="100%" stopColor="#fef3c7" />
          </linearGradient>
          <radialGradient id={lensGrad} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="75%" stopColor="#f0f9ff" />
            <stop offset="100%" stopColor="#e0f2fe" />
          </radialGradient>
          <linearGradient id={mysteryGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="100%" stopColor="#fef3c7" />
          </linearGradient>
          <linearGradient id={revealGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="55%" stopColor="#ecfdf5" />
            <stop offset="100%" stopColor="#d1fae5" />
          </linearGradient>
        </defs>

        {/* Warm detective desk backdrop */}
        <rect
          x="6"
          y="6"
          width="548"
          height="173"
          rx="26"
          fill={`url(#${deskGrad})`}
          stroke="#fcd34d"
          strokeWidth="2.5"
        />

        {/* Detective magnifying glass handle (angled bottom-left) */}
        <line
          x1="98"
          y1="138"
          x2="52"
          y2="168"
          stroke="#92400e"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <line
          x1="98"
          y1="138"
          x2="52"
          y2="168"
          stroke="#d97706"
          strokeWidth="8"
          strokeLinecap="round"
        />
        {/* Metallic collar */}
        <circle cx="96" cy="139" r="8" fill="#fbbf24" stroke="#b45309" strokeWidth="2.5" />

        {/* Magnifying glass outer gold ring & circular lens */}
        <circle
          cx="166"
          cy="90"
          r="72"
          fill={`url(#${lensGrad})`}
          stroke="#f59e0b"
          strokeWidth="6"
        />
        <circle
          cx="166"
          cy="90"
          r="64"
          fill="none"
          stroke="#bae6fd"
          strokeWidth="2"
          strokeDasharray="6 5"
        />
        {/* Subtle glass specular glint */}
        <path
          d="M122 50 A58 58 0 0 1 158 34"
          fill="none"
          stroke="#ffffff"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.85"
        />

        {/* Center morph arrow */}
        <g>
          <path
            d="M254 92 L298 92"
            stroke={revealed ? '#10b981' : '#f59e0b'}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <polygon
            points="296,76 322,92 296,108"
            fill={revealed ? '#10b981' : '#f59e0b'}
          />
          <polygon
            points="284,48 287,56 296,57 289,62 291,71 284,66 277,71 279,62 272,57 281,56"
            fill="#facc15"
            stroke="#ca8a04"
            strokeWidth="1.5"
          />
          <circle cx="270" cy="126" r="4.5" fill="#38bdf8" />
          <circle cx="298" cy="126" r="3.5" fill="#fb923c" />
        </g>

        {/* Right card: mystery dashed box -> emerald-gold revealed comparison card */}
        <rect
          x="336"
          y="22"
          width="198"
          height="140"
          rx="24"
          fill={revealed ? `url(#${revealGrad})` : `url(#${mysteryGrad})`}
          stroke={revealed ? '#10b981' : '#f59e0b'}
          strokeWidth="4"
          strokeDasharray={revealed ? undefined : '10 7'}
        />

        {revealed && (
          <g aria-hidden="true">
            <polygon
              points="356,34 359,41 366,42 361,47 362,54 356,50 350,54 351,47 346,42 353,41"
              fill="#facc15"
              stroke="#ca8a04"
              strokeWidth="1.4"
            />
            <polygon
              points="514,34 517,41 524,42 519,47 520,54 514,50 508,54 509,47 504,42 511,41"
              fill="#facc15"
              stroke="#ca8a04"
              strokeWidth="1.4"
            />
          </g>
        )}
      </svg>

      {/* Left lens interactive stroke-clue overlay (strictly plain font, ZERO answerChar) */}
      <div
        className="pointer-events-none absolute flex items-center justify-center"
        style={{ left: '16.5%', top: '12%', width: '26.2%', height: '74%' }}
        data-testid="magnifier-lens-clue"
      >
        {visualId === 'da-add-dot' && (
          <div className="relative flex items-center justify-center">
            <span
              className="font-parent-plain text-[54px] xl:text-[62px] font-extrabold text-[#0F172A] leading-none"
              data-anti-spoiler="plain-hanzi"
            >
              大
            </span>
            <span
              className="absolute -bottom-1 w-4 h-4 rounded-full bg-orange-500 ring-4 ring-amber-200"
              aria-hidden="true"
            />
          </div>
        )}

        {visualId === 'da-add-bar' && (
          <div className="relative flex flex-col items-center justify-center">
            <span
              className="w-12 h-2 rounded-full bg-orange-500 ring-4 ring-amber-200 mb-1"
              aria-hidden="true"
            />
            <span
              className="font-parent-plain text-[50px] xl:text-[56px] font-extrabold text-[#0F172A] leading-none"
              data-anti-spoiler="plain-hanzi"
            >
              大
            </span>
          </div>
        )}

        {visualId === 'xiao-add-pie' && (
          <div className="relative flex items-center justify-center">
            <span
              className="font-parent-plain text-[50px] xl:text-[56px] font-extrabold text-[#0F172A] leading-none -mt-3"
              data-anti-spoiler="plain-hanzi"
            >
              小
            </span>
            <svg
              viewBox="0 0 80 34"
              className="absolute -bottom-4 w-16 h-7"
              aria-hidden="true"
            >
              <path
                d="M66 6 Q42 22 14 28"
                fill="none"
                stroke="#f97316"
                strokeWidth="7"
                strokeLinecap="round"
              />
            </svg>
          </div>
        )}

        {visualId === 'men-add-kou' && (
          <div className="relative flex items-center justify-center">
            <span
              className="font-parent-plain text-[58px] xl:text-[66px] font-extrabold text-[#0F172A] leading-none"
              data-anti-spoiler="plain-hanzi"
            >
              門
            </span>
            <span
              className="absolute bottom-1.5 rounded-md bg-amber-100/95 border-2 border-dashed border-orange-500 px-1 py-0.5 font-parent-plain text-[22px] font-extrabold text-orange-700 leading-none"
              data-anti-spoiler="plain-hanzi"
            >
              口
            </span>
          </div>
        )}

        {visualId === 'remove-dot-bar-da' && (
          <div className="flex items-center justify-center gap-2">
            <div className="relative flex items-center justify-center">
              <span
                className="font-parent-plain text-[36px] xl:text-[42px] font-extrabold text-slate-700 leading-none"
                data-anti-spoiler="plain-hanzi"
              >
                太
              </span>
              <span
                className="absolute bottom-0 w-4 h-4 rounded-full border-2 border-dashed border-orange-500 bg-orange-100/50"
                aria-hidden="true"
              />
            </div>
            <div className="relative flex items-center justify-center">
              <span
                className="font-parent-plain text-[36px] xl:text-[42px] font-extrabold text-slate-700 leading-none"
                data-anti-spoiler="plain-hanzi"
              >
                天
              </span>
              <span
                className="absolute top-0 w-8 h-2.5 rounded-full border-2 border-dashed border-orange-500 bg-orange-100/50"
                aria-hidden="true"
              />
            </div>
          </div>
        )}

        {visualId === 'remove-pie-xiao' && (
          <div className="relative flex items-center justify-center">
            <span
              className="font-parent-plain text-[54px] xl:text-[62px] font-extrabold text-slate-700 leading-none"
              data-anti-spoiler="plain-hanzi"
            >
              少
            </span>
            <span
              className="absolute bottom-0.5 right-0 w-10 h-5 rounded-full border-2 border-dashed border-orange-500 bg-orange-100/45 -rotate-24"
              aria-hidden="true"
            />
          </div>
        )}

        {visualId === 'leaves-above-zao' && (
          <div className="flex flex-col items-center justify-center gap-0.5">
            {/* Pure vector green two-leaf sprout top radical (ZERO rare Unicode, ZERO 草) */}
            <svg viewBox="0 0 80 30" className="w-16 h-6" aria-hidden="true">
              <line x1="10" y1="18" x2="70" y2="18" stroke="#16a34a" strokeWidth="5.5" strokeLinecap="round" />
              <line x1="28" y1="6" x2="28" y2="26" stroke="#16a34a" strokeWidth="5.5" strokeLinecap="round" />
              <line x1="52" y1="6" x2="52" y2="26" stroke="#16a34a" strokeWidth="5.5" strokeLinecap="round" />
              <circle cx="28" cy="6" r="4" fill="#4ade80" />
              <circle cx="52" cy="6" r="4" fill="#4ade80" />
            </svg>
            <span
              className="font-parent-plain text-[42px] xl:text-[48px] font-extrabold text-[#0F172A] leading-none"
              data-anti-spoiler="plain-hanzi"
            >
              早
            </span>
          </div>
        )}

        {visualId === 'ri-above-sheng' && (
          <div className="flex flex-col items-center justify-center leading-none">
            <span
              className="font-parent-plain text-[32px] xl:text-[36px] font-extrabold text-amber-600 leading-none"
              data-anti-spoiler="plain-hanzi"
            >
              日
            </span>
            <span
              className="font-parent-plain text-[32px] xl:text-[36px] font-extrabold text-[#0F172A] leading-none mt-1"
              data-anti-spoiler="plain-hanzi"
            >
              生
            </span>
          </div>
        )}
      </div>

      {/* Right mystery / golden reveal box */}
      <div
        className="pointer-events-none absolute flex items-center justify-center"
        style={{ left: '60%', top: '12%', width: '35.4%', height: '75.5%' }}
      >
        {revealed ? (
          <div
            className="flex items-center justify-center gap-2"
            data-testid="magnifier-revealed-hanzi"
          >
            <span
              className="font-parent-plain text-[22px] xl:text-[26px] font-extrabold text-slate-600 leading-none"
              data-anti-spoiler="plain-hanzi"
            >
              {compareBase}
            </span>
            <span className="text-[22px] font-extrabold text-emerald-600 leading-none" aria-hidden="true">
              ➔
            </span>
            <span className="text-[48px] xl:text-[56px] font-extrabold text-emerald-900 leading-none">
              <ZhuyinText text={revealedToken} className="leading-none" />
            </span>
          </div>
        ) : (
          <span
            className="font-clock-num text-[58px] xl:text-[66px] font-extrabold text-amber-500 leading-none"
            data-testid="magnifier-mystery-box"
          >
            ?
          </span>
        )}
      </div>
    </div>
  );
}
