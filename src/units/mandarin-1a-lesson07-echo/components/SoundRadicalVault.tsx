import { useId } from 'react';
import type { L07VaultVisualId, Lesson07Char } from '../engine/mandarinL07Engine';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';

export interface SoundRadicalVaultProps {
  visualId: L07VaultVisualId;
  answerChar: Lesson07Char;
  revealed: boolean;
  className?: string;
}

/**
 * Original Grade-1 vector manipulative for Mandarin L7 Stage 2 【口部聲音密碼鎖】.
 * - `viewBox="0 0 560 185"`, `useId()`-scoped `<defs>`, ZERO `<title>` tooltips.
 * - Left: wooden valley sound vault showing plain-Hanzi component blocks (`.font-parent-plain`,
 *   `[data-anti-spoiler="plain-hanzi"]`) or pure-vector pictographs. For `ta-minus-left`, shows
 *   plain `他` with a dashed left-radical lift-away badge (zero `也` leak, zero U+4EBB).
 * - Right: glowing dashed `?` chamber pre-solve -> golden soundwave illuminated Hanzi post-solve.
 */
export function SoundRadicalVault({
  visualId,
  answerChar,
  revealed,
  className = '',
}: SoundRadicalVaultProps) {
  const uid = useId().replace(/:/g, '');
  const vaultWoodGrad = `l07-vault-wood-${uid}`;
  const revealGrad = `l07-vault-reveal-${uid}`;
  const ringGrad = `l07-vault-ring-${uid}`;

  const renderPlainBlock = (ch: string, compactSize = false) => (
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

  const revealToken =
    answerChar === '嗎'
      ? '嗎[˙ㄇㄚ]'
      : answerChar === '哈'
        ? '哈[ㄏㄚ]'
        : answerChar === '谷'
          ? '谷[ㄍㄨˇ]'
          : answerChar;

  return (
    <div
      className={`relative w-full max-w-[560px] xl:max-w-[640px] aspect-[560/185] mx-auto rounded-3xl border-2 border-amber-400 bg-white/95 shadow-sm overflow-hidden select-none ${className}`}
      data-testid="sound-radical-vault"
      data-visual-id={visualId}
      data-revealed={revealed ? 'true' : 'false'}
    >
      {/* Background SVG frame: wooden canyon vault + golden soundwave chevron + right chamber */}
      <svg viewBox="0 0 560 185" className="w-full h-full block" aria-hidden="true">
        <defs>
          <linearGradient id={vaultWoodGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="55%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id={revealGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="52%" stopColor="#d1fae5" />
            <stop offset="100%" stopColor="#fef3c7" />
          </linearGradient>
          <linearGradient id={ringGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="50%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>

        {/* Soft canyon morning backdrop */}
        <rect x="0" y="0" width="560" height="185" fill="#fffbeb" />
        <path d="M0 185 L75 138 L155 185 Z" fill="#d1fae5" opacity="0.6" />
        <path d="M405 185 L495 132 L560 185 Z" fill="#d1fae5" opacity="0.6" />

        {/* Left wooden sound-vault box */}
        <rect
          x="20"
          y="20"
          width="246"
          height="145"
          rx="24"
          fill={`url(#${vaultWoodGrad})`}
          stroke="#92400e"
          strokeWidth="3.5"
        />
        {/* Decorative emerald vault corner bolts */}
        <circle cx="34" cy="34" r="4" fill="#059669" />
        <circle cx="252" cy="34" r="4" fill="#059669" />
        <circle cx="34" cy="151" r="4" fill="#059669" />
        <circle cx="252" cy="151" r="4" fill="#059669" />
        {/* Inner white clue stage */}
        <rect
          x="36"
          y="33"
          width="214"
          height="119"
          rx="16"
          fill="#ffffff"
          stroke="#fcd34d"
          strokeWidth="2"
        />

        {/* Center golden sound arcs + directional arrow */}
        <path
          d="M277 68 Q286 92 277 116"
          fill="none"
          stroke={revealed ? '#10b981' : '#f59e0b'}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M289 58 Q301 92 289 126"
          fill="none"
          stroke={revealed ? '#059669' : '#d97706'}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M304 82 L322 92 L304 102 Z"
          fill={revealed ? '#059669' : '#d97706'}
        />

        {/* Right mystery / illuminated answer chamber */}
        {revealed ? (
          <g>
            {/* Celebratory golden soundwave halo */}
            <circle
              cx="438"
              cy="92"
              r="76"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="2.5"
              strokeDasharray="6 5"
              opacity="0.7"
            />
            <rect
              x="342"
              y="22"
              width="192"
              height="141"
              rx="26"
              fill={`url(#${revealGrad})`}
              stroke={`url(#${ringGrad})`}
              strokeWidth="4.5"
            />
            {/* Sparkles around unlocked answer */}
            <polygon
              points="356,34 359,41 366,42 360,47 362,54 356,50 350,54 352,47 346,42 353,41"
              fill="#facc15"
            />
            <polygon
              points="518,34 521,41 528,42 522,47 524,54 518,50 512,54 514,47 508,42 515,41"
              fill="#10b981"
            />
          </g>
        ) : (
          <g>
            <rect
              x="342"
              y="22"
              width="192"
              height="141"
              rx="26"
              fill="#fefce8"
              stroke="#d97706"
              strokeWidth="3.5"
              strokeDasharray="10 7"
            />
            {/* Mini vault keyhole dots */}
            <circle cx="362" cy="40" r="3.5" fill="#fbbf24" />
            <circle cx="514" cy="40" r="3.5" fill="#fbbf24" />
            <circle cx="362" cy="145" r="3.5" fill="#34d399" />
            <circle cx="514" cy="145" r="3.5" fill="#34d399" />
          </g>
        )}
      </svg>

      {/* Left clue content overlay */}
      <div className="pointer-events-none absolute top-[17.5%] bottom-[17.5%] left-[6.4%] w-[38.2%] flex items-center justify-center">
        {visualId === 'kou-ma' && (
          <div className="flex items-center justify-center gap-2">
            {renderPlainBlock('口')}
            <span className="text-[26px] xl:text-[30px] font-extrabold text-amber-600">＋</span>
            {renderPlainBlock('馬')}
          </div>
        )}

        {visualId === 'kou-he' && (
          <div className="flex items-center justify-center gap-2">
            {renderPlainBlock('口')}
            <span className="text-[26px] xl:text-[30px] font-extrabold text-amber-600">＋</span>
            {renderPlainBlock('合')}
          </div>
        )}

        {visualId === 'kou-shout' && (
          <div className="flex items-center justify-center gap-2.5">
            {renderPlainBlock('口')}
            <svg viewBox="0 0 88 76" className="w-[74px] h-[64px] xl:w-[88px] xl:h-[76px]" aria-hidden="true">
              {/* Megaphone cone + vibrant soundwave arcs */}
              <path
                d="M10 34 L36 20 L36 56 L10 44 Z"
                fill="#fbbf24"
                stroke="#92400e"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <path d="M46 26 Q56 38 46 50" fill="none" stroke="#059669" strokeWidth="4" strokeLinecap="round" />
              <path d="M58 18 Q72 38 58 58" fill="none" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
              <path d="M70 12 Q86 38 70 64" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </div>
        )}

        {visualId === 'double-box' && (
          <svg viewBox="0 0 180 106" className="w-[162px] h-[96px] xl:w-[180px] xl:h-[106px]" aria-hidden="true">
            {/* Outer large emerald mouth frame */}
            <rect
              x="34"
              y="10"
              width="112"
              height="86"
              rx="14"
              fill="#ecfdf5"
              stroke="#059669"
              strokeWidth="6"
            />
            {/* Inner golden mouth frame */}
            <rect
              x="64"
              y="32"
              width="52"
              height="42"
              rx="8"
              fill="#fef3c7"
              stroke="#d97706"
              strokeWidth="5"
            />
            {/* Subtle circling echo arrows */}
            <path
              d="M22 44 A24 24 0 0 1 28 24"
              fill="none"
              stroke="#0284c7"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <polygon points="30,19 22,25 32,29" fill="#0284c7" />
            <path
              d="M158 62 A24 24 0 0 1 152 82"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <polygon points="150,87 158,81 148,77" fill="#f59e0b" />
          </svg>
        )}

        {visualId === 'li-ri' && (
          <div className="flex flex-col items-center justify-center gap-1.5">
            {renderPlainBlock('立', true)}
            {renderPlainBlock('日', true)}
          </div>
        )}

        {visualId === 'bamboo-smile' && (
          <svg viewBox="0 0 180 106" className="w-[162px] h-[96px] xl:w-[180px] xl:h-[106px]" aria-hidden="true">
            {/* Top twin bamboo leaf clusters */}
            <path d="M54 32 Q66 12 82 26 Q68 38 54 32 Z" fill="#10b981" stroke="#047857" strokeWidth="2.4" />
            <path d="M98 26 Q114 12 126 32 Q112 38 98 26 Z" fill="#10b981" stroke="#047857" strokeWidth="2.4" />
            <line x1="66" y1="28" x2="66" y2="42" stroke="#047857" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="114" y1="28" x2="114" y2="42" stroke="#047857" strokeWidth="3.2" strokeLinecap="round" />
            {/* Joyful smiling curved eyes & warm cheeks */}
            <path d="M52 68 Q68 50 84 68" fill="none" stroke="#b45309" strokeWidth="5" strokeLinecap="round" />
            <path d="M96 68 Q112 50 128 68" fill="none" stroke="#b45309" strokeWidth="5" strokeLinecap="round" />
            <circle cx="50" cy="80" r="7" fill="#fda4af" opacity="0.85" />
            <circle cx="130" cy="80" r="7" fill="#fda4af" opacity="0.85" />
            <path d="M74 82 Q90 96 106 82" fill="none" stroke="#ea580c" strokeWidth="4.2" strokeLinecap="round" />
          </svg>
        )}

        {visualId === 'two-legs' && (
          <svg viewBox="0 0 180 106" className="w-[162px] h-[96px] xl:w-[180px] xl:h-[106px]" aria-hidden="true">
            {/* Friendly standing explorer silhouette emphasizing two sturdy legs */}
            <circle cx="90" cy="22" r="11" fill="#fde047" stroke="#92400e" strokeWidth="2.8" />
            <path d="M90 34 Q82 64 52 92" fill="none" stroke="#047857" strokeWidth="9" strokeLinecap="round" />
            <path d="M84 52 Q104 72 128 92" fill="none" stroke="#047857" strokeWidth="9" strokeLinecap="round" />
            <line x1="34" y1="95" x2="146" y2="95" stroke="#d97706" strokeWidth="4" strokeLinecap="round" />
          </svg>
        )}

        {visualId === 'ta-minus-left' && (
          <div className="flex items-center justify-center gap-2">
            {/* Lift-away curved arrow showing removing the left side radical */}
            <svg viewBox="0 0 54 78" className="w-[42px] h-[64px] xl:w-[50px] xl:h-[74px]" aria-hidden="true">
              <path
                d="M46 44 Q24 44 16 18"
                fill="none"
                stroke="#e11d48"
                strokeWidth="4.2"
                strokeDasharray="5 4"
                strokeLinecap="round"
              />
              <polygon points="14,10 8,24 23,21" fill="#e11d48" />
              <circle cx="30" cy="58" r="11" fill="#ffe4e6" stroke="#e11d48" strokeWidth="2.4" />
              <line x1="24" y1="58" x2="36" y2="58" stroke="#e11d48" strokeWidth="3.5" strokeLinecap="round" />
            </svg>

            {/* Plain Hanzi '他' with dashed rose removal mask strictly over its left radical */}
            <div className="relative inline-flex items-center justify-center w-[84px] h-[84px] xl:w-[96px] xl:h-[96px] rounded-2xl bg-amber-50 border-2 border-amber-500 shadow-xs">
              <span
                className="font-parent-plain text-[54px] xl:text-[62px] font-extrabold text-[#0F172A] leading-none select-none"
                data-anti-spoiler="plain-hanzi"
              >
                他
              </span>
              <div
                className="pointer-events-none absolute top-2 bottom-2 left-1.5 w-[35%] rounded-lg border-2 border-dashed border-rose-500 bg-rose-200/40"
                aria-hidden="true"
              />
            </div>
          </div>
        )}
      </div>

      {/* Right vault slot: mystery `?` before solve -> illuminated Zhuyin Hanzi after solve */}
      <div className="pointer-events-none absolute top-[12%] bottom-[12%] left-[61%] right-[4.5%] flex items-center justify-center">
        {revealed ? (
          <span
            className="text-[58px] xl:text-[70px] font-extrabold text-[#0F172A] leading-none drop-shadow-xs"
            data-testid="vault-revealed-hanzi"
          >
            <ZhuyinText text={revealToken} className="leading-none" />
          </span>
        ) : (
          <span
            className="font-clock-num text-[66px] xl:text-[78px] font-extrabold text-amber-600 leading-none"
            data-testid="vault-mystery-box"
          >
            ?
          </span>
        )}
      </div>
    </div>
  );
}
