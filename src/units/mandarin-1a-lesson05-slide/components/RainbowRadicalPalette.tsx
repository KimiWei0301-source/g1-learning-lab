import { useId } from 'react';
import type { L05PaletteVisualId, Lesson05Char } from '../engine/mandarinL05Engine';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';

export interface RainbowRadicalPaletteProps {
  visualId: L05PaletteVisualId;
  /** Revealed ONLY once `revealed === true` */
  answerChar: Lesson05Char;
  /** True after child taps the matching character */
  revealed: boolean;
  className?: string;
}

/**
 * Original Stage 2 manipulative for Mandarin 1A Lesson 5 《七彩的滑梯》:
 * Rainbow Radical Palette Card (`viewBox="0 0 560 185"`).
 * - All `<defs>` isolated via `useId()`, ZERO `<title>`, ZERO pre-solve answer spoilers.
 * - Left: wooden artist palette with rainbow paint dabs & pure-vector/plain-font radical clues.
 * - Right: mystery `?` color well -> illuminates with rainbow halo & Zhuyin answer on solve.
 */
export function RainbowRadicalPalette({
  visualId,
  answerChar,
  revealed,
  className = '',
}: RainbowRadicalPaletteProps) {
  const uid = useId().replace(/:/g, '');
  const boardGrad = `l05-pal-board-${uid}`;
  const woodGrad = `l05-pal-wood-${uid}`;
  const arrowGrad = `l05-pal-arrow-${uid}`;
  const revealGrad = `l05-pal-reveal-${uid}`;
  const mysteryGrad = `l05-pal-mystery-${uid}`;
  const rainbowRing = `l05-pal-ring-${uid}`;

  const revealedToken =
    answerChar === '泡'
      ? '泡[ㄆㄠˋ]'
      : answerChar === '看'
        ? '看[ㄎㄢˋ]'
        : answerChar === '好'
          ? '好[ㄏㄠˇ]'
          : answerChar === '沒'
            ? '沒[ㄇㄟˊ]'
            : answerChar;

  return (
    <div
      className={`relative w-full max-w-[540px] xl:max-w-[600px] aspect-[560/185] mx-auto select-none ${className}`}
      data-testid="rainbow-radical-palette"
      data-visual-id={visualId}
      data-revealed={revealed ? 'true' : 'false'}
    >
      <svg viewBox="0 0 560 185" className="w-full h-full block" aria-hidden="true">
        <defs>
          <linearGradient id={boardGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff7ed" />
            <stop offset="50%" stopColor="#fefce8" />
            <stop offset="100%" stopColor="#f0f9ff" />
          </linearGradient>
          <linearGradient id={woodGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <linearGradient id={arrowGrad} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f43f5e" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
          <linearGradient id={mysteryGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="100%" stopColor="#fef3c7" />
          </linearGradient>
          <linearGradient id={revealGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#ecfdf5" />
            <stop offset="100%" stopColor="#e0f2fe" />
          </linearGradient>
          <linearGradient id={rainbowRing} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="25%" stopColor="#f59e0b" />
            <stop offset="50%" stopColor="#22c55e" />
            <stop offset="75%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>

        {/* Soft pastel studio mat */}
        <rect
          x="6"
          y="6"
          width="548"
          height="173"
          rx="26"
          fill={`url(#${boardGrad})`}
          stroke="#fdba74"
          strokeWidth="2.5"
        />

        {/* Wooden artist rainbow palette on left */}
        <path
          d="M28 96 C24 38 82 14 152 16 C214 18 256 48 254 94 C252 140 218 168 162 168 C134 168 122 154 104 156 C62 162 32 138 28 96 Z"
          fill={`url(#${woodGrad})`}
          stroke="#b45309"
          strokeWidth="3.5"
        />

        {/* 6 tiny rainbow paint dabs curving along outer left-top edge */}
        <circle cx="52" cy="58" r="7.5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.8" />
        <circle cx="76" cy="36" r="7.5" fill="#f97316" stroke="#ffffff" strokeWidth="1.8" />
        <circle cx="110" cy="27" r="7.5" fill="#facc15" stroke="#ffffff" strokeWidth="1.8" />
        <circle cx="148" cy="26" r="7.5" fill="#22c55e" stroke="#ffffff" strokeWidth="1.8" />
        <circle cx="184" cy="31" r="7.5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.8" />
        <circle cx="216" cy="44" r="7.5" fill="#a855f7" stroke="#ffffff" strokeWidth="1.8" />

        {/* Palette thumb hole bottom-left */}
        <ellipse cx="64" cy="134" rx="14" ry="10" fill="#fff7ed" stroke="#b45309" strokeWidth="2.5" />

        {/* Glowing central clue well inside palette */}
        <rect
          x="86"
          y="46"
          width="148"
          height="104"
          rx="22"
          fill="#ffffff"
          stroke="#fb923c"
          strokeWidth="3"
        />

        {/* Rainbow transition arrow */}
        <g>
          <path
            d="M268 92 L308 92"
            stroke={revealed ? `url(#${rainbowRing})` : `url(#${arrowGrad})`}
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          <polygon
            points="304,76 330,92 304,108"
            fill={revealed ? '#10b981' : '#f59e0b'}
          />
          <polygon
            points="292,48 295,56 304,57 297,62 299,71 292,66 285,71 287,62 280,57 289,56"
            fill="#facc15"
            stroke="#ca8a04"
            strokeWidth="1.4"
          />
          <circle cx="278" cy="126" r="4.5" fill="#ec4899" />
          <circle cx="294" cy="130" r="4" fill="#38bdf8" />
          <circle cx="310" cy="124" r="3.5" fill="#a855f7" />
        </g>

        {/* Right mystery / rainbow-illuminated reveal well */}
        <rect
          x="344"
          y="22"
          width="190"
          height="140"
          rx="24"
          fill={revealed ? `url(#${revealGrad})` : `url(#${mysteryGrad})`}
          stroke={revealed ? `url(#${rainbowRing})` : '#f59e0b'}
          strokeWidth={revealed ? '5.5' : '4'}
          strokeDasharray={revealed ? undefined : '10 7'}
        />

        {revealed && (
          <g aria-hidden="true">
            <polygon
              points="364,34 367,41 374,42 369,47 370,54 364,50 358,54 359,47 354,42 361,41"
              fill="#facc15"
              stroke="#ca8a04"
              strokeWidth="1.4"
            />
            <polygon
              points="514,34 517,41 524,42 519,47 520,54 514,50 508,54 509,47 504,42 511,41"
              fill="#38bdf8"
              stroke="#0284c7"
              strokeWidth="1.4"
            />
            <circle cx="366" cy="144" r="4.5" fill="#f43f5e" />
            <circle cx="512" cy="144" r="4.5" fill="#a855f7" />
          </g>
        )}
      </svg>

      {/* Left Palette Clue Overlay (pure vector icons + `.font-parent-plain` clues, ZERO answerChar) */}
      <div
        className="pointer-events-none absolute flex items-center justify-center"
        style={{ left: '15.4%', top: '25%', width: '26.4%', height: '56%' }}
        data-testid="palette-clue-well"
      >
        {(visualId === 'water-bao' || visualId === 'water-ye') && (
          <div className="flex items-center justify-center gap-1.5">
            {/* Pure vector three-drop water radical */}
            <svg viewBox="0 0 36 74" className="w-8 h-16 shrink-0" aria-hidden="true">
              <path d="M18 4 Q26 16 18 22 Q10 16 18 4 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="2" />
              <path d="M12 28 Q20 40 12 46 Q4 40 12 28 Z" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2" />
              <path d="M22 50 Q30 62 22 68 Q14 62 22 50 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="2" />
            </svg>
            <span className="text-[24px] font-extrabold text-orange-500 leading-none" aria-hidden="true">
              ＋
            </span>
            <span
              className="font-parent-plain text-[48px] xl:text-[56px] font-extrabold text-[#0F172A] leading-none"
              data-anti-spoiler="plain-hanzi"
            >
              {visualId === 'water-bao' ? '包' : '也'}
            </span>
          </div>
        )}

        {visualId === 'wood-branch' && (
          <div className="flex items-center justify-center gap-2">
            {/* Pure vector wooden tree + fluffy white cotton boll */}
            <svg viewBox="0 0 124 78" className="w-28 h-[72px]" aria-hidden="true">
              {/* Cute leafy tree (unmistakably wood / plant) */}
              <rect x="29" y="38" width="10" height="30" rx="4" fill="#92400e" />
              <line x1="34" y1="48" x2="22" y2="38" stroke="#92400e" strokeWidth="4.5" strokeLinecap="round" />
              <line x1="34" y1="45" x2="46" y2="37" stroke="#92400e" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="22" cy="30" r="12" fill="#4ade80" stroke="#16a34a" strokeWidth="2" />
              <circle cx="46" cy="30" r="12" fill="#4ade80" stroke="#16a34a" strokeWidth="2" />
              <circle cx="34" cy="20" r="14" fill="#22c55e" stroke="#16a34a" strokeWidth="2" />
              <circle cx="34" cy="28" r="12" fill="#4ade80" />
              {/* Soft white fluffy cotton boll */}
              <circle cx="90" cy="42" r="14" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2.5" />
              <circle cx="80" cy="48" r="11" fill="#ffffff" stroke="#94a3b8" strokeWidth="2.5" />
              <circle cx="100" cy="48" r="11" fill="#ffffff" stroke="#94a3b8" strokeWidth="2.5" />
              <circle cx="90" cy="32" r="11" fill="#ffffff" stroke="#94a3b8" strokeWidth="2.5" />
              <circle cx="90" cy="44" r="12" fill="#ffffff" />
            </svg>
          </div>
        )}

        {visualId === 'sprout-hua' && (
          <div className="flex flex-col items-center justify-center gap-0.5">
            {/* Pure vector green two-leaf sprout top radical */}
            <svg viewBox="0 0 80 28" className="w-16 h-6" aria-hidden="true">
              <line x1="10" y1="17" x2="70" y2="17" stroke="#16a34a" strokeWidth="5" strokeLinecap="round" />
              <line x1="28" y1="6" x2="28" y2="25" stroke="#16a34a" strokeWidth="5" strokeLinecap="round" />
              <line x1="52" y1="6" x2="52" y2="25" stroke="#16a34a" strokeWidth="5" strokeLinecap="round" />
              <circle cx="28" cy="6" r="4" fill="#4ade80" />
              <circle cx="52" cy="6" r="4" fill="#4ade80" />
            </svg>
            <span
              className="font-parent-plain text-[42px] xl:text-[48px] font-extrabold text-[#0F172A] leading-none"
              data-anti-spoiler="plain-hanzi"
            >
              化
            </span>
          </div>
        )}

        {visualId === 'star-above-line' && (
          <svg viewBox="0 0 124 84" className="w-28 h-[76px]" aria-hidden="true">
            <polygon
              points="62,8 67,21 81,22 70,30 73,44 62,36 51,44 54,30 43,22 57,21"
              fill="#facc15"
              stroke="#ca8a04"
              strokeWidth="2.4"
            />
            <line x1="16" y1="60" x2="108" y2="60" stroke="#4338ca" strokeWidth="7" strokeLinecap="round" />
            <path d="M28 42 L28 24 M22 30 L28 22 L34 30" fill="none" stroke="#f97316" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M96 42 L96 24 M90 30 L96 22 L102 30" fill="none" stroke="#f97316" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}

        {visualId === 'star-below-line' && (
          <svg viewBox="0 0 124 84" className="w-28 h-[76px]" aria-hidden="true">
            <line x1="16" y1="24" x2="108" y2="24" stroke="#4338ca" strokeWidth="7" strokeLinecap="round" />
            <polygon
              points="62,38 67,51 81,52 70,60 73,74 62,66 51,74 54,60 43,52 57,51"
              fill="#38bdf8"
              stroke="#0284c7"
              strokeWidth="2.4"
            />
            <path d="M28 40 L28 58 M22 52 L28 60 L34 52" fill="none" stroke="#f97316" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M96 40 L96 58 M90 52 L96 60 L102 52" fill="none" stroke="#f97316" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}

        {visualId === 'hand-above-eye' && (
          <svg viewBox="0 0 124 84" className="w-28 h-[76px]" aria-hidden="true">
            {/* Cute hand shading above eye */}
            <path
              d="M24 28 Q62 12 100 26 L94 36 Q62 26 28 36 Z"
              fill="#fde68a"
              stroke="#b45309"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Bright gazing eye below */}
            <path
              d="M24 58 Q62 36 100 58 Q62 80 24 58 Z"
              fill="#ffffff"
              stroke="#1e293b"
              strokeWidth="3.2"
            />
            <circle cx="62" cy="58" r="11" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2.4" />
            <circle cx="62" cy="58" r="5" fill="#0f172a" />
            <circle cx="66" cy="54" r="2.6" fill="#ffffff" />
          </svg>
        )}

        {visualId === 'xiang-above-heart' && (
          <div className="flex flex-col items-center justify-center gap-0.5">
            <span
              className="font-parent-plain text-[34px] xl:text-[38px] font-extrabold text-[#0F172A] leading-none"
              data-anti-spoiler="plain-hanzi"
            >
              相
            </span>
            <svg viewBox="0 0 60 36" className="w-12 h-7" aria-hidden="true">
              <path
                d="M30 32 C12 20 8 10 16 6 C22 3 27 7 30 12 C33 7 38 3 44 6 C52 10 48 20 30 32 Z"
                fill="#fb7185"
                stroke="#be123c"
                strokeWidth="2.4"
              />
            </svg>
          </div>
        )}
      </div>

      {/* Right Mystery / Rainbow Reveal Well */}
      <div
        className="pointer-events-none absolute flex items-center justify-center"
        style={{ left: '61.4%', top: '12%', width: '34%', height: '75.5%' }}
      >
        {revealed ? (
          <span
            className="text-[54px] xl:text-[64px] font-extrabold text-emerald-900 leading-none"
            data-testid="palette-revealed-hanzi"
          >
            <ZhuyinText text={revealedToken} className="leading-none" />
          </span>
        ) : (
          <span
            className="font-clock-num text-[58px] xl:text-[66px] font-extrabold text-amber-500 leading-none"
            data-testid="palette-mystery-box"
          >
            ?
          </span>
        )}
      </div>
    </div>
  );
}
