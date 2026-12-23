import { useId } from 'react';
import type { L06PuzzleVisualId, Lesson06Char } from '../engine/mandarinL06Engine';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';

export interface SwingWordFamilyCardProps {
  visualId: L06PuzzleVisualId;
  answerChar: Lesson06Char;
  revealed: boolean;
  className?: string;
}

/**
 * Original Grade-1 vector manipulative for Mandarin L6 Stage 2 【字族會意拼圖板】.
 * - `viewBox="0 0 560 185"`, `useId()`-scoped `<defs>`, ZERO `<title>` tooltips.
 * - Left: interlocking wooden puzzle blocks reflecting actual left-right or top-bottom structure.
 *   All component Hanzi strictly use `.font-parent-plain` (`[data-anti-spoiler="plain-hanzi"]`).
 * - Right: glowing dashed `?` slot pre-solve -> golden-teal illuminated reveal post-solve.
 */
export function SwingWordFamilyCard({
  visualId,
  answerChar,
  revealed,
  className = '',
}: SwingWordFamilyCardProps) {
  const uid = useId().replace(/:/g, '');
  const boardGrad = `l06-wood-${uid}`;
  const revealGrad = `l06-reveal-${uid}`;
  const glowBorderGrad = `l06-glow-${uid}`;

  const renderPlainBlock = (
    ch: string,
    compactSize = false,
  ) => (
    <span
      className={`inline-flex items-center justify-center rounded-xl bg-amber-50 border-2 border-amber-500 shadow-xs font-parent-plain font-extrabold text-[#0F172A] leading-none select-none ${
        compactSize
          ? 'w-[74px] h-[44px] xl:w-[88px] xl:h-[50px] text-[32px] xl:text-[38px]'
          : 'w-[68px] h-[72px] xl:w-[78px] xl:h-[82px] text-[40px] xl:text-[48px]'
      }`}
      data-anti-spoiler="plain-hanzi"
    >
      {ch}
    </span>
  );

  return (
    <div
      className={`relative w-full max-w-[560px] xl:max-w-[640px] aspect-[560/185] mx-auto rounded-3xl border-2 border-teal-300 bg-white/95 shadow-sm overflow-hidden select-none ${className}`}
      data-testid="swing-word-family-card"
      data-visual-id={visualId}
      data-revealed={revealed ? 'true' : 'false'}
    >
      {/* Background SVG frame: wooden swing plaque + arrow + right slot */}
      <svg viewBox="0 0 560 185" className="w-full h-full block" aria-hidden="true">
        <defs>
          <linearGradient id={boardGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="55%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
          <linearGradient id={revealGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="50%" stopColor="#ccfbf1" />
            <stop offset="100%" stopColor="#e0f2fe" />
          </linearGradient>
          <linearGradient id={glowBorderGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="50%" stopColor="#14b8a6" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="560" height="185" fill="#f0fdfa" />

        {/* Subtle swing ropes holding the left wooden plaque */}
        <line x1="72" y1="0" x2="72" y2="24" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
        <line x1="216" y1="0" x2="216" y2="24" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
        <circle cx="72" cy="24" r="4.5" fill="#78350f" />
        <circle cx="216" cy="24" r="4.5" fill="#78350f" />

        {/* Left wooden puzzle board */}
        <rect
          x="22"
          y="22"
          width="244"
          height="144"
          rx="26"
          fill={`url(#${boardGrad})`}
          stroke="#b45309"
          strokeWidth="3.5"
        />
        <rect
          x="36"
          y="34"
          width="216"
          height="120"
          rx="18"
          fill="#ffffff"
          stroke="#fcd34d"
          strokeWidth="2"
        />

        {/* Center golden sparkle + arrow */}
        <polygon
          points="296,42 300,52 311,53 302,60 305,71 296,65 287,71 290,60 281,53 292,52"
          fill="#facc15"
          stroke="#ca8a04"
          strokeWidth="1.6"
        />
        <path
          d="M288 86 L312 100 L288 114 Z"
          fill={revealed ? '#0d9488' : '#f59e0b'}
        />
        <circle cx="284" cy="136" r="4" fill="#14b8a6" />
        <circle cx="298" cy="142" r="4.5" fill="#38bdf8" />
        <circle cx="312" cy="134" r="4" fill="#f59e0b" />

        {/* Right reveal / mystery slot */}
        {revealed ? (
          <g>
            <rect
              x="336"
              y="22"
              width="202"
              height="144"
              rx="26"
              fill={`url(#${revealGrad})`}
              stroke={`url(#${glowBorderGrad})`}
              strokeWidth="4.5"
            />
            <polygon
              points="360,36 363,43 371,44 365,49 367,56 360,52 353,56 355,49 349,44 357,43"
              fill="#facc15"
              stroke="#ca8a04"
              strokeWidth="1.2"
            />
            <polygon
              points="514,36 517,43 525,44 519,49 521,56 514,52 507,56 509,49 503,44 511,43"
              fill="#2dd4bf"
              stroke="#0f766e"
              strokeWidth="1.2"
            />
            <circle cx="360" cy="146" r="4.5" fill="#f59e0b" />
            <circle cx="514" cy="146" r="4.5" fill="#0ea5e9" />
          </g>
        ) : (
          <rect
            x="336"
            y="22"
            width="202"
            height="144"
            rx="26"
            fill="#fef3c7"
            stroke="#f59e0b"
            strokeWidth="3.5"
            strokeDasharray="10 8"
          />
        )}
      </svg>

      {/* Left wooden clue well overlay (exact positioning inside white inner frame) */}
      <div
        className="absolute left-[6.5%] top-[19%] w-[38.5%] h-[64%] flex items-center justify-center"
        data-testid="puzzle-clue-well"
      >
        {/* Horizontal Left + Right interlocking wood blocks */}
        {visualId === 'he-huo' && (
          <div className="flex items-center justify-center gap-1.5">
            {renderPlainBlock('禾')}
            <span className="text-[22px] font-extrabold text-amber-600 leading-none" aria-hidden="true">
              ＋
            </span>
            {renderPlainBlock('火')}
          </div>
        )}

        {visualId === 'yan-zhui' && (
          <div className="flex items-center justify-center gap-1.5">
            {renderPlainBlock('言')}
            <span className="text-[22px] font-extrabold text-amber-600 leading-none" aria-hidden="true">
              ＋
            </span>
            {renderPlainBlock('隹')}
          </div>
        )}

        {visualId === 'person-ye' && (
          <div className="flex items-center justify-center gap-1.5">
            {/* Pure vector standing person / single-person radical icon (ZERO rare U+4EBB codepoint) */}
            <div className="w-[68px] h-[72px] xl:w-[78px] xl:h-[82px] rounded-xl bg-teal-50 border-2 border-teal-500 shadow-xs flex items-center justify-center">
              <svg viewBox="0 0 64 68" className="w-12 h-14" aria-hidden="true">
                {/* Friendly standing person beside radical stroke hint */}
                <circle cx="24" cy="15" r="8" fill="#0d9488" />
                <path
                  d="M24 25 L24 44 M14 34 L34 34 M24 44 L15 60 M24 44 L33 60"
                  fill="none"
                  stroke="#0f766e"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Crisp vector single-person radical silhouette (slanted + vertical) */}
                <path
                  d="M52 14 L42 32 M47 26 L47 58"
                  fill="none"
                  stroke="#b45309"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span className="text-[22px] font-extrabold text-amber-600 leading-none" aria-hidden="true">
              ＋
            </span>
            {renderPlainBlock('也')}
          </div>
        )}

        {visualId === 'yan-speak' && (
          <div className="flex items-center justify-center gap-1.5">
            {renderPlainBlock('言')}
            <span className="text-[22px] font-extrabold text-amber-600 leading-none" aria-hidden="true">
              ＋
            </span>
            {/* Pure vector speaking mouth + joyful sound waves */}
            <div className="w-[68px] h-[72px] xl:w-[78px] xl:h-[82px] rounded-xl bg-sky-50 border-2 border-sky-400 shadow-xs flex items-center justify-center">
              <svg viewBox="0 0 68 68" className="w-14 h-14" aria-hidden="true">
                {/* Smiling speech bubble with sound arcs */}
                <rect x="8" y="14" width="38" height="30" rx="12" fill="#38bdf8" stroke="#0284c7" strokeWidth="2.6" />
                <polygon points="18,44 12,55 28,44" fill="#38bdf8" stroke="#0284c7" strokeWidth="2.2" strokeLinejoin="round" />
                <circle cx="20" cy="27" r="3" fill="#ffffff" />
                <circle cx="34" cy="27" r="3" fill="#ffffff" />
                <path d="M21 35 Q27 40 33 35" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" />
                <path d="M51 22 Q58 29 51 36" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M57 16 Q66 29 57 42" fill="none" stroke="#f97316" strokeWidth="3.5" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        )}

        {/* Vertical Top + Bottom interlocking wood blocks */}
        {visualId === 'ri-shi' && (
          <div className="flex flex-col items-center justify-center gap-1">
            {renderPlainBlock('日', true)}
            {renderPlainBlock('十', true)}
          </div>
        )}

        {visualId === 'xue-gong' && (
          <div className="flex flex-col items-center justify-center gap-1">
            {renderPlainBlock('穴', true)}
            {renderPlainBlock('工', true)}
          </div>
        )}

        {visualId === 'pie-shi' && (
          <div className="flex flex-col items-center justify-center gap-1">
            {/* Pure vector top leftward brush stroke (一撇) */}
            <div className="w-[74px] h-[34px] xl:w-[88px] xl:h-[38px] rounded-xl bg-teal-50 border-2 border-teal-500 shadow-xs flex items-center justify-center">
              <svg viewBox="0 0 84 32" className="w-16 h-7" aria-hidden="true">
                <path
                  d="M66 7 Q42 15 16 25"
                  fill="none"
                  stroke="#0f766e"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                />
                <circle cx="66" cy="7" r="3.5" fill="#14b8a6" />
              </svg>
            </div>
            {renderPlainBlock('十', true)}
          </div>
        )}

        {/* Four-grid farmland pictograph for 田 */}
        {visualId === 'four-field' && (
          <svg viewBox="0 0 132 104" className="w-32 h-24" aria-hidden="true">
            <rect
              x="14"
              y="8"
              width="104"
              height="88"
              rx="10"
              fill="#fef08a"
              stroke="#92400e"
              strokeWidth="6"
            />
            {/* Four lush fertile plots */}
            <rect x="20" y="14" width="42" height="34" rx="4" fill="#86efac" />
            <rect x="70" y="14" width="42" height="34" rx="4" fill="#4ade80" />
            <rect x="20" y="56" width="42" height="34" rx="4" fill="#4ade80" />
            <rect x="70" y="56" width="42" height="34" rx="4" fill="#86efac" />
            {/* Crisp cross ridges forming the 4-grid field */}
            <line x1="66" y1="8" x2="66" y2="96" stroke="#92400e" strokeWidth="6" />
            <line x1="14" y1="52" x2="118" y2="52" stroke="#92400e" strokeWidth="6" />
            {/* Tiny golden sprouts in each plot */}
            <circle cx="41" cy="31" r="4" fill="#facc15" />
            <circle cx="91" cy="31" r="4" fill="#facc15" />
            <circle cx="41" cy="73" r="4" fill="#facc15" />
            <circle cx="91" cy="73" r="4" fill="#facc15" />
          </svg>
        )}
      </div>

      {/* Right reveal / mystery slot overlay */}
      <div className="absolute right-[3.8%] top-[12%] w-[36%] h-[76%] flex items-center justify-center">
        {revealed ? (
          <span
            className="text-[58px] xl:text-[68px] font-extrabold text-teal-900 leading-none"
            data-testid="puzzle-revealed-hanzi"
          >
            <ZhuyinText text={answerChar} className="leading-none" />
          </span>
        ) : (
          <span
            className="text-[54px] xl:text-[64px] font-extrabold text-amber-500 font-clock-num leading-none"
            data-testid="puzzle-mystery-box"
          >
            ?
          </span>
        )}
      </div>
    </div>
  );
}
