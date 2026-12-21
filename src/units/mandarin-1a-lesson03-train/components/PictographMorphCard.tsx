import { useId } from 'react';
import type { L03PictographVisualKind, Lesson03Char } from '../engine/mandarinL03Engine';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';

export interface PictographMorphCardProps {
  visualKind: L03PictographVisualKind;
  revealed: boolean;
  revealedChar: Lesson03Char;
}

/**
 * Original Stage 2 manipulative for Mandarin 1A Lesson 3 《火車過山洞》:
 * 【象形字變身魔術卡】
 * - viewBox="0 0 560 185", all SVG <defs> isolated via useId(), ZERO <title> tooltips.
 * - Left: pure-vector real-life pictograph/structure illustration (ZERO Chinese text before solving).
 * - Center: glowing magic morph arrow.
 * - Right: mystery `?` chamber that transforms with a golden glow into the revealed Hanzi upon solving.
 */
export function PictographMorphCard({
  visualKind,
  revealed,
  revealedChar,
}: PictographMorphCardProps) {
  const uid = useId().replace(/:/g, '');
  const leftBg = `pic-left-bg-${uid}`;
  const rightIdleBg = `pic-right-idle-${uid}`;
  const rightWinBg = `pic-right-win-${uid}`;
  const flameOuter = `pic-flame-outer-${uid}`;
  const flameInner = `pic-flame-inner-${uid}`;
  const mountainGrad = `pic-mtn-${uid}`;
  const heartGrad = `pic-heart-${uid}`;

  const renderLeftIllustration = () => {
    switch (visualKind) {
      case 'fire':
        return (
          <g>
            {/* Warm campfire logs */}
            <rect x="66" y="138" width="112" height="14" rx="7" fill="#92400e" transform="rotate(-8 122 145)" />
            <rect x="66" y="138" width="112" height="14" rx="7" fill="#b45309" transform="rotate(8 122 145)" />
            {/* Main leaping flame silhouette echoing 火 */}
            <path
              d="M122 30 C138 56 154 78 154 106 C154 128 140 142 122 142 C104 142 90 128 90 106 C90 78 106 56 122 30 Z"
              fill={`url(#${flameOuter})`}
              stroke="#c2410c"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M122 64 C132 82 140 96 140 112 C140 126 132 135 122 135 C112 135 104 126 104 112 C104 96 112 82 122 64 Z"
              fill={`url(#${flameInner})`}
            />
            {/* Two dancing side sparks echoing the two side dots of 火 */}
            <path d="M68 74 Q76 86 84 96 Q70 96 66 86 Z" fill="#f97316" stroke="#c2410c" strokeWidth="2" />
            <path d="M176 74 Q168 86 160 96 Q174 96 178 86 Z" fill="#f97316" stroke="#c2410c" strokeWidth="2" />
            <circle cx="72" cy="58" r="5" fill="#fde047" />
            <circle cx="172" cy="58" r="5" fill="#fde047" />
          </g>
        );
      case 'mountain':
        return (
          <g>
            {/* Sun behind peaks */}
            <circle cx="182" cy="46" r="15" fill="#fde047" />
            {/* Three peaks echoing 山 (tallest center peak + left & right lower peaks) */}
            <path
              d="M36 146 L68 78 L98 122 L122 40 L148 122 L176 82 L208 146 Z"
              fill={`url(#${mountainGrad})`}
              stroke="#047857"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            {/* Snow caps */}
            <polygon points="122,40 110,74 122,68 134,74" fill="#ffffff" opacity="0.92" />
            <polygon points="68,78 58,99 68,94 78,99" fill="#ffffff" opacity="0.88" />
            <polygon points="176,82 167,101 176,97 185,101" fill="#ffffff" opacity="0.88" />
            {/* Ground base line */}
            <line x1="34" y1="146" x2="210" y2="146" stroke="#065f46" strokeWidth="5" strokeLinecap="round" />
          </g>
        );
      case 'train-car':
        return (
          <g>
            {/* Stylized symmetrical cart / carriage echoing 車 (top & bottom axles + central frame + wheels) */}
            <line x1="48" y1="54" x2="196" y2="54" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
            <line x1="48" y1="136" x2="196" y2="136" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
            <line x1="122" y1="30" x2="122" y2="156" stroke="#475569" strokeWidth="7" strokeLinecap="round" />
            {/* Carriage body box */}
            <rect x="76" y="62" width="92" height="66" rx="12" fill="#ef4444" stroke="#991b1b" strokeWidth="3.5" />
            <rect x="90" y="74" width="26" height="22" rx="5" fill="#bae6fd" stroke="#0369a1" strokeWidth="2.5" />
            <rect x="128" y="74" width="26" height="22" rx="5" fill="#bae6fd" stroke="#0369a1" strokeWidth="2.5" />
            <line x1="78" y1="108" x2="166" y2="108" stroke="#fde047" strokeWidth="4" />
            {/* Left & right spoked wheels */}
            <circle cx="52" cy="95" r="18" fill="#fef3c7" stroke="#b45309" strokeWidth="5" />
            <circle cx="52" cy="95" r="5" fill="#b45309" />
            <circle cx="192" cy="95" r="18" fill="#fef3c7" stroke="#b45309" strokeWidth="5" />
            <circle cx="192" cy="95" r="5" fill="#b45309" />
          </g>
        );
      case 'heart':
        return (
          <g>
            {/* Soft rhythmic beat rings */}
            <circle cx="122" cy="94" r="58" fill="none" stroke="#fda4af" strokeWidth="3" strokeDasharray="8 6" opacity="0.7" />
            {/* Vivid beating heart */}
            <path
              d="M122 142 C122 142 66 108 66 74 C66 54 82 42 98 42 C110 42 118 49 122 57 C126 49 134 42 146 42 C162 42 178 54 178 74 C178 108 122 142 122 142 Z"
              fill={`url(#${heartGrad})`}
              stroke="#be123c"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <ellipse cx="96" cy="66" rx="11" ry="6" fill="#ffffff" opacity="0.55" transform="rotate(-24 96 66)" />
            {/* 3 golden beat dots echoing 心's 3 dots */}
            <circle cx="70" cy="44" r="5" fill="#f59e0b" />
            <circle cx="122" cy="30" r="6" fill="#f59e0b" />
            <circle cx="174" cy="44" r="5" fill="#f59e0b" />
          </g>
        );
      case 'pebbles':
        return (
          <g>
            {/* Soft sand ground */}
            <ellipse cx="122" cy="140" rx="76" ry="15" fill="#fde68a" opacity="0.75" />
            {/* Center pebble + two tiny side pebbles echoing 小 */}
            <path
              d="M122 46 C133 46 138 64 136 96 C134 124 128 138 118 138 C108 138 106 118 108 92 C110 62 113 46 122 46 Z"
              fill="#60a5fa"
              stroke="#1d4ed8"
              strokeWidth="3"
            />
            <ellipse cx="70" cy="108" rx="16" ry="12" fill="#34d399" stroke="#047857" strokeWidth="3" transform="rotate(-18 70 108)" />
            <ellipse cx="174" cy="108" rx="16" ry="12" fill="#fb923c" stroke="#c2410c" strokeWidth="3" transform="rotate(18 174 108)" />
            {/* Sparkle dots */}
            <circle cx="70" cy="76" r="4" fill="#38bdf8" />
            <circle cx="174" cy="76" r="4" fill="#f59e0b" />
          </g>
        );
      case 'open-door':
        return (
          <g>
            {/* Sunlit open doorway */}
            <rect x="64" y="34" width="116" height="114" rx="10" fill="#fef9c3" stroke="#b45309" strokeWidth="4" />
            {/* Sun rays shining through open door */}
            <circle cx="122" cy="78" r="18" fill="#fde047" />
            {/* Left & right door panels swung wide open */}
            <polygon points="64,34 98,46 98,136 64,148" fill="#d97706" stroke="#78350f" strokeWidth="3" strokeLinejoin="round" />
            <polygon points="180,34 146,46 146,136 180,148" fill="#d97706" stroke="#78350f" strokeWidth="3" strokeLinejoin="round" />
            {/* Outward push arrows showing hands pushing doors open */}
            <path d="M114 114 L84 114 M92 106 L82 114 L92 122" fill="none" stroke="#0284c7" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M130 114 L160 114 M152 106 L162 114 L152 122" fill="none" stroke="#0284c7" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case 'earth-pile':
        return (
          <g>
            {/* Highlighted left earth mound zone */}
            <rect x="34" y="34" width="72" height="116" rx="14" fill="#fef3c7" stroke="#d97706" strokeWidth="3" strokeDasharray="6 4" />
            {/* Earth mound (土 imagery) on left */}
            <path d="M44 134 Q70 76 96 134 Z" fill="#b45309" stroke="#78350f" strokeWidth="3" />
            <line x1="42" y1="134" x2="98" y2="134" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
            <circle cx="62" cy="116" r="3" fill="#fde68a" />
            <circle cx="78" cy="122" r="3" fill="#fde68a" />
            {/* Stacked blocks piled high on right */}
            <rect x="118" y="114" width="80" height="24" rx="6" fill="#f59e0b" stroke="#92400e" strokeWidth="2.8" />
            <rect x="128" y="88" width="60" height="24" rx="6" fill="#fb923c" stroke="#9a3412" strokeWidth="2.8" />
            <rect x="140" y="62" width="36" height="24" rx="6" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.8" />
            {/* Upward stacking arrow */}
            <path d="M158 54 L158 34 M150 42 L158 34 L166 42" fill="none" stroke="#ea580c" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case 'water-cave':
        return (
          <g>
            {/* Highlighted left three water drops zone */}
            <rect x="34" y="34" width="64" height="116" rx="14" fill="#e0f2fe" stroke="#0284c7" strokeWidth="3" strokeDasharray="6 4" />
            {/* Three vivid water droplets (三點水 imagery) on left */}
            <path d="M64 46 C72 58 74 66 64 70 C54 66 56 58 64 46 Z" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2.2" />
            <path d="M56 80 C64 92 66 100 56 104 C46 100 48 92 56 80 Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.2" />
            <path d="M72 112 C80 124 82 132 72 136 C62 132 64 124 72 112 Z" fill="#0284c7" stroke="#075985" strokeWidth="2.2" />
            {/* Stone cave arch on right */}
            <path d="M108 144 C108 66 130 48 158 48 C186 48 206 66 206 144 Z" fill="#94a3b8" stroke="#475569" strokeWidth="3.5" />
            <path d="M128 144 C128 94 140 80 158 80 C176 80 188 94 188 144 Z" fill="#1e293b" />
            {/* Gentle stream flowing through cave */}
            <path d="M132 142 Q158 134 184 142" fill="none" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
          </g>
        );
    }
  };

  return (
    <div
      className="relative aspect-[560/185] w-full max-w-[560px] xl:max-w-[640px] mx-auto select-none"
      data-testid="pictograph-morph-card"
      data-visual-kind={visualKind}
      data-revealed={revealed ? 'true' : 'false'}
    >
      <svg viewBox="0 0 560 185" className="w-full h-full block" aria-hidden="true">
        <defs>
          <linearGradient id={leftBg} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="100%" stopColor="#e0f2fe" />
          </linearGradient>
          <linearGradient id={rightIdleBg} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#fef3c7" />
          </linearGradient>
          <linearGradient id={rightWinBg} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#fffbeb" />
            <stop offset="100%" stopColor="#d1fae5" />
          </linearGradient>
          <linearGradient id={flameOuter} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#facc15" />
            <stop offset="55%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
          <linearGradient id={flameInner} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
          <linearGradient id={mountainGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <linearGradient id={heartGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#e11d48" />
          </linearGradient>
        </defs>

        {/* Left real-life pictograph panel */}
        <rect
          x="16"
          y="14"
          width="212"
          height="157"
          rx="24"
          fill={`url(#${leftBg})`}
          stroke="#38bdf8"
          strokeWidth="3.5"
        />
        {renderLeftIllustration()}

        {/* Center magic morph arrow */}
        <g>
          <path
            d="M244 92 L296 92"
            fill="none"
            stroke={revealed ? '#10b981' : '#f59e0b'}
            strokeWidth="10"
            strokeLinecap="round"
          />
          <polygon
            points="288,72 318,92 288,112"
            fill={revealed ? '#10b981' : '#f59e0b'}
          />
          {/* Twinkling magic stars */}
          <polygon
            points="274,48 277,56 285,57 279,62 281,70 274,66 267,70 269,62 263,57 271,56"
            fill="#facc15"
            stroke="#d97706"
            strokeWidth="1.5"
          />
          <circle cx="256" cy="126" r="5" fill="#38bdf8" />
          <circle cx="292" cy="128" r="4" fill="#fb923c" />
        </g>

        {/* Right mystery / revealed Hanzi chamber */}
        <rect
          x="332"
          y="14"
          width="212"
          height="157"
          rx="24"
          fill={revealed ? `url(#${rightWinBg})` : `url(#${rightIdleBg})`}
          stroke={revealed ? '#10b981' : '#f59e0b'}
          strokeWidth="4"
          strokeDasharray={revealed ? undefined : '10 6'}
        />

        {/* Crisp corner golden celebration stars when morphed */}
        {revealed && (
          <g>
            <polygon
              points="356,28 359,35 367,36 361,41 363,48 356,44 349,48 351,41 345,36 353,35"
              fill="#facc15"
              stroke="#ca8a04"
              strokeWidth="1.5"
            />
            <polygon
              points="520,28 523,35 531,36 525,41 527,48 520,44 513,48 515,41 509,36 517,35"
              fill="#facc15"
              stroke="#ca8a04"
              strokeWidth="1.5"
            />
          </g>
        )}
      </svg>

      {/* Overlay aligned strictly inside right chamber (x: 332..544 of 560 -> left 59.3%, width 37.8%) */}
      <div
        className="pointer-events-none absolute top-[7.5%] bottom-[7.5%] left-[59.3%] w-[37.8%] flex items-center justify-center"
        data-testid="pictograph-mystery-box"
      >
        {revealed ? (
          <span
            className="text-[64px] xl:text-[76px] font-extrabold text-emerald-900 leading-none"
            data-testid="pictograph-revealed-hanzi"
          >
            <ZhuyinText text={revealedChar} className="leading-none" />
          </span>
        ) : (
          <span
            className="font-clock-num text-[76px] xl:text-[88px] font-extrabold text-amber-500 leading-none"
            data-testid="pictograph-question-mark"
          >
            ?
          </span>
        )}
      </div>
    </div>
  );
}
