import { useId } from 'react';
import { convertToZhuyinIvs } from '../zhuyin/polyphoneDict';
import type { MandarinAtlasSvgProps } from './AtlasMandarinLookalikesSvg';

function ToneRevealTile({
  x,
  y,
  w = 50,
  h = 38,
  text,
  fill,
  stroke,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  text: string;
  fill: string;
  stroke: string;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="10" fill={fill} stroke={stroke} strokeWidth="2.4" />
      <text
        x={x + w / 2}
        y={y + h * 0.72}
        textAnchor="middle"
        fill="#0f172a"
        fontSize="24"
        fontWeight="700"
        className="font-zhuyin"
      >
        {convertToZhuyinIvs(text)}
      </text>
    </g>
  );
}

/**
 * Mandarin Atlas 3: Neutral Tones & Pronunciation Radar (viewBox="0 0 800 420")
 * - Q1: Two friends holding hands walking toward sunny sky
 * - Q2: Rising sun + floating light white feather at tail end of sound track
 * - Q3: Mini train & cloud swing beside gently bouncing music-note bubble
 * - Q4: Tall mountain peaks with curling spiral wind ribbons
 * - STRICT ANTI-SPOILER: ZERO <text> rendered in unsolved puzzle slots
 */
export function AtlasMandarinTonesSvg({
  mode,
  activeSlotId = null,
  solvedSlotIds = [],
  preview = false,
  className = 'w-full h-full',
}: MandarinAtlasSvgProps) {
  const uid = useId().replace(/:/g, '');
  const bgGrad = `mtone-bg-${uid}`;
  const sunGrad = `mtone-sun-${uid}`;
  const mtnGrad = `mtone-mtn-${uid}`;

  const solvedSet = new Set(solvedSlotIds);
  const isRevealed = (id: string) => mode === 'study' || solvedSet.has(id);
  const isHighlighted = (id: string) =>
    !preview && (activeSlotId === id || (mode === 'puzzle' && solvedSet.has(id)));

  const cardStroke = (id: string) => {
    if (mode === 'puzzle' && solvedSet.has(id)) return '#10b981';
    if (activeSlotId === id && !preview) return '#f59e0b';
    return '#fde68a';
  };

  return (
    <svg
      viewBox="0 0 800 420"
      className={`${className} select-none block`}
      role="img"
      aria-label="輕聲與易錯音雷達圖"
      data-testid="mandarin-atlas-svg-mandarin-atlas-tones"
    >
      <defs>
        <linearGradient id={bgGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="100%" stopColor="#f0f9ff" />
        </linearGradient>
        <radialGradient id={sunGrad} cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#f97316" />
        </radialGradient>
        <linearGradient id={mtnGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>

      {/* ==================== Q1: m-tone-he-han (Two friends holding hands walking to sunny sky) ==================== */}
      <g data-slot-visual="m-tone-he-han">
        <rect
          x="10"
          y="8"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${bgGrad})`}
          stroke={cardStroke('m-tone-he-han')}
          strokeWidth={isHighlighted('m-tone-he-han') ? 4.5 : 2.5}
        />
        <rect x="26" y="22" width="224" height="108" rx="16" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="2.4" />
        {/* Sunny sky & grassy path */}
        <circle cx="214" cy="46" r="16" fill={`url(#${sunGrad})`} />
        <path d="M28 112 Q138 96 248 112 L248 128 L28 128 Z" fill="#86efac" />
        {/* Friend 1 (left) */}
        <circle cx="88" cy="64" r="15" fill="#fed7aa" stroke="#c2410c" strokeWidth="2.2" />
        <circle cx="84" cy="62" r="2.2" fill="#0f172a" />
        <circle cx="93" cy="62" r="2.2" fill="#0f172a" />
        <path d="M84 69 Q88 73 93 69" fill="none" stroke="#be123c" strokeWidth="2" strokeLinecap="round" />
        <rect x="76" y="80" width="24" height="26" rx="8" fill="#38bdf8" stroke="#0284c7" strokeWidth="2" />
        <line x1="82" y1="106" x2="78" y2="120" stroke="#0369a1" strokeWidth="4" strokeLinecap="round" />
        <line x1="94" y1="106" x2="98" y2="120" stroke="#0369a1" strokeWidth="4" strokeLinecap="round" />

        {/* Friend 2 (right) */}
        <circle cx="154" cy="64" r="15" fill="#fed7aa" stroke="#c2410c" strokeWidth="2.2" />
        <circle cx="149" cy="62" r="2.2" fill="#0f172a" />
        <circle cx="158" cy="62" r="2.2" fill="#0f172a" />
        <path d="M149 69 Q154 73 158 69" fill="none" stroke="#be123c" strokeWidth="2" strokeLinecap="round" />
        <rect x="142" y="80" width="24" height="26" rx="8" fill="#fb7185" stroke="#e11d48" strokeWidth="2" />
        <line x1="148" y1="106" x2="144" y2="120" stroke="#be123c" strokeWidth="4" strokeLinecap="round" />
        <line x1="160" y1="106" x2="164" y2="120" stroke="#be123c" strokeWidth="4" strokeLinecap="round" />

        {/* Holding hands link with warm heart */}
        <path d="M100 88 Q121 98 142 88" fill="none" stroke="#ea580c" strokeWidth="5" strokeLinecap="round" />
        <circle cx="121" cy="94" r="7" fill="#fbbf24" stroke="#d97706" strokeWidth="1.8" className={isHighlighted('m-tone-he-han') ? 'animate-atlas-glow' : ''} />

        {isRevealed('m-tone-he-han') && !preview && (
          <g data-testid="mandarin-atlas-reveal-m-tone-he-han">
            <ToneRevealTile x={262} y={32} w={120} h={40} text="和[ㄏㄢˋ]" fill="#fef3c7" stroke="#d97706" />
            <rect x="262" y={82} width={120} height={38} rx="10" fill="#ea580c" />
            <text
              x="328"
              y="108"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="22"
              fontWeight="800"
              letterSpacing="-1"
              className="font-zhuyin"
            >
              ㄏㄢˋ
            </text>
          </g>
        )}
      </g>

      {/* ==================== Q2: m-tone-end-neutral (Rising sun + feather floating at track tail) ==================== */}
      <g data-slot-visual="m-tone-end-neutral">
        <rect
          x="406"
          y="8"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${bgGrad})`}
          stroke={cardStroke('m-tone-end-neutral')}
          strokeWidth={isHighlighted('m-tone-end-neutral') ? 4.5 : 2.5}
        />
        <rect x="424" y="22" width="224" height="108" rx="16" fill="#fffbeb" stroke="#fcd34d" strokeWidth="2.4" />
        {/* Rising warm sun on left */}
        <path d="M438 106 Q468 72 498 106 Z" fill={`url(#${sunGrad})`} stroke="#ea580c" strokeWidth="2" />
        <line x1="468" y1="62" x2="468" y2="72" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
        <line x1="444" y1="72" x2="452" y2="80" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
        <line x1="492" y1="72" x2="484" y2="80" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />

        {/* Sentence rhythm beat beads (3 solid beads -> 1 gentle dotted tail dot) */}
        <line x1="454" y1="108" x2="626" y2="108" stroke="#94a3b8" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="516" cy="108" r="9" fill="#0ea5e9" />
        <circle cx="546" cy="108" r="9" fill="#0ea5e9" />
        <circle cx="576" cy="108" r="9" fill="#0ea5e9" />
        <circle cx="614" cy="108" r="6" fill="#fde047" stroke="#f59e0b" strokeWidth="2" />

        {/* Floating light white feather hovering above the sentence tail */}
        <g className={isHighlighted('m-tone-end-neutral') ? 'animate-atlas-glow' : ''}>
          <path
            d="M598 76 C600 46, 628 32, 638 40 C642 54, 624 80, 598 76 Z"
            fill="#ffffff"
            stroke="#38bdf8"
            strokeWidth="2.6"
          />
          <path d="M592 86 Q612 64 632 44" fill="none" stroke="#0284c7" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M582 64 Q588 54 596 58" fill="none" stroke="#7dd3fc" strokeWidth="2.2" strokeDasharray="3 3" />
        </g>

        {isRevealed('m-tone-end-neutral') && !preview && (
          <g data-testid="mandarin-atlas-reveal-m-tone-end-neutral">
            <ToneRevealTile x={674} y={32} w={96} h={40} text="嗎[˙ㄇㄚ]" fill="#e0f2fe" stroke="#0284c7" />
            <ToneRevealTile x={674} y={82} w={96} h={40} text="了[˙ㄌㄜ]" fill="#fef3c7" stroke="#d97706" />
          </g>
        )}
      </g>

      {/* ==================== Q3: m-tone-ge-zi (Mini train + cloud swing + bouncing note bubble) ==================== */}
      <g data-slot-visual="m-tone-ge-zi">
        <rect
          x="10"
          y="214"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${bgGrad})`}
          stroke={cardStroke('m-tone-ge-zi')}
          strokeWidth={isHighlighted('m-tone-ge-zi') ? 4.5 : 2.5}
        />
        <rect x="26" y="228" width="224" height="108" rx="16" fill="#f0f9ff" stroke="#93c5fd" strokeWidth="2.4" />
        {/* Left: Cloud swing */}
        <circle cx="62" cy="248" r="12" fill="#ffffff" />
        <circle cx="78" cy="245" r="15" fill="#ffffff" />
        <circle cx="94" cy="248" r="12" fill="#ffffff" />
        <line x1="66" y1="256" x2="66" y2="294" stroke="#64748b" strokeWidth="2.4" />
        <line x1="90" y1="256" x2="90" y2="294" stroke="#64748b" strokeWidth="2.4" />
        <rect x="58" y="294" width="40" height="8" rx="4" fill="#d97706" />
        <circle cx="78" cy="284" r="8" fill="#fb7185" />

        {/* Right-bottom: Mini steam train */}
        <rect x="122" y="294" width="52" height="24" rx="6" fill="#f97316" stroke="#c2410c" strokeWidth="2" />
        <rect x="156" y="280" width="16" height="16" rx="3" fill="#fbbf24" stroke="#c2410c" strokeWidth="2" />
        <rect x="128" y="284" width="10" height="12" rx="2" fill="#334155" />
        <circle cx="134" cy="322" r="6" fill="#1e293b" />
        <circle cx="164" cy="322" r="6" fill="#1e293b" />

        {/* Gently bouncing pastel music-note bubble */}
        <g className={isHighlighted('m-tone-ge-zi') ? 'animate-atlas-glow' : ''}>
          <circle cx="212" cy="264" r="24" fill="#fce7f3" stroke="#ec4899" strokeWidth="2.5" />
          <path d="M206 274 L206 252 L222 248 L222 268" fill="none" stroke="#db2777" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="202" cy="274" r="5" fill="#db2777" />
          <circle cx="218" cy="268" r="5" fill="#db2777" />
          <path d="M188 296 Q202 288 216 296" fill="none" stroke="#f472b6" strokeWidth="2.5" strokeDasharray="4 3" />
        </g>

        {isRevealed('m-tone-ge-zi') && !preview && (
          <g data-testid="mandarin-atlas-reveal-m-tone-ge-zi">
            <ToneRevealTile x={274} y={238} w={96} h={40} text="個[˙ㄍㄜ]" fill="#fce7f3" stroke="#db2777" />
            <ToneRevealTile x={274} y={288} w={96} h={40} text="子[˙ㄗ]" fill="#e0e7ff" stroke="#4f46e5" />
          </g>
        )}
      </g>

      {/* ==================== Q4: m-tone-retroflex (High mountain peaks + curling spiral wind ribbons) ==================== */}
      <g data-slot-visual="m-tone-retroflex">
        <rect
          x="406"
          y="214"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${bgGrad})`}
          stroke={cardStroke('m-tone-retroflex')}
          strokeWidth={isHighlighted('m-tone-retroflex') ? 4.5 : 2.5}
        />
        <rect x="424" y="228" width="224" height="108" rx="16" fill="#ecfdf5" stroke="#6ee7b7" strokeWidth="2.4" />
        {/* High mountain peaks */}
        <polygon points="434,332 496,256 558,332" fill={`url(#${mtnGrad})`} stroke="#065f46" strokeWidth="2.4" strokeLinejoin="round" />
        <polygon points="526,332 580,268 638,332" fill="#10b981" stroke="#065f46" strokeWidth="2.4" strokeLinejoin="round" />
        {/* Snow caps */}
        <polygon points="496,256 481,274 511,274" fill="#ffffff" />
        <polygon points="580,268 568,282 592,282" fill="#ffffff" />

        {/* Curling spiral wind ribbons sweeping over the summit */}
        <g className={isHighlighted('m-tone-retroflex') ? 'animate-atlas-glow' : ''}>
          <path
            d="M446 254 C486 244, 526 244, 548 256 C562 264, 558 278, 544 276 C534 274, 534 264, 544 264"
            fill="none"
            stroke="#0284c7"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M544 242 C578 234, 608 236, 624 248 C634 256, 630 268, 618 266 C610 264, 610 256, 618 256"
            fill="none"
            stroke="#f97316"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
        </g>

        {isRevealed('m-tone-retroflex') && !preview && (
          <g data-testid="mandarin-atlas-reveal-m-tone-retroflex">
            <ToneRevealTile x={692} y={232} text="吹" fill="#e0f2fe" stroke="#0284c7" />
            <ToneRevealTile x={662} y={284} text="山" fill="#dcfce7" stroke="#059669" />
            <ToneRevealTile x={722} y={284} text="誰" fill="#ffedd5" stroke="#ea580c" />
          </g>
        )}
      </g>
    </svg>
  );
}
