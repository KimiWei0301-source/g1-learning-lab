import { useId } from 'react';
import { convertToZhuyinIvs } from '../zhuyin/polyphoneDict';
import type { MandarinAtlasSvgProps } from './AtlasMandarinLookalikesSvg';

function RadicalCharTile({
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
 * Mandarin Atlas 2: Radical Superpowers (viewBox="0 0 800 420")
 * - Q1: 3 glossy water drops splashing into colorful bubble pool & water cave
 * - Q2: Smiling open mouth blowing colorful sound waves & echo arcs
 * - Q3: Polite smiling bowing child with warm heart speech bubbles
 * - Q4: Fresh green sprouts & blooming golden sunflower
 * - STRICT ANTI-SPOILER: ZERO <text> rendered in unsolved puzzle slots
 */
export function AtlasMandarinRadicalsSvg({
  mode,
  activeSlotId = null,
  solvedSlotIds = [],
  preview = false,
  className = 'w-full h-full',
}: MandarinAtlasSvgProps) {
  const uid = useId().replace(/:/g, '');
  const bgGrad = `mrad-bg-${uid}`;
  const dropGrad = `mrad-drop-${uid}`;
  const poolGrad = `mrad-pool-${uid}`;

  const solvedSet = new Set(solvedSlotIds);
  const isRevealed = (id: string) => mode === 'study' || solvedSet.has(id);
  const isHighlighted = (id: string) =>
    !preview && (activeSlotId === id || (mode === 'puzzle' && solvedSet.has(id)));

  const cardStroke = (id: string) => {
    if (mode === 'puzzle' && solvedSet.has(id)) return '#10b981';
    if (activeSlotId === id && !preview) return '#f59e0b';
    return '#bae6fd';
  };

  return (
    <svg
      viewBox="0 0 800 420"
      className={`${className} select-none block`}
      role="img"
      aria-label="部首超能力圖"
      data-testid="mandarin-atlas-svg-mandarin-atlas-radicals"
    >
      <defs>
        <linearGradient id={bgGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f0f9ff" />
          <stop offset="100%" stopColor="#ecfdf5" />
        </linearGradient>
        <radialGradient id={dropGrad} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="55%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </radialGradient>
        <linearGradient id={poolGrad} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0ea5e9" />
        </linearGradient>
      </defs>

      {/* ==================== Q1: m-rad-water (3 blue water drops into bubble pool & cave) ==================== */}
      <g data-slot-visual="m-rad-water">
        <rect
          x="10"
          y="8"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${bgGrad})`}
          stroke={cardStroke('m-rad-water')}
          strokeWidth={isHighlighted('m-rad-water') ? 4.5 : 2.5}
        />
        <rect x="26" y="22" width="224" height="108" rx="16" fill="#ffffff" stroke="#7dd3fc" strokeWidth="2.4" />
        {/* Three glossy blue water droplets falling diagonally */}
        {[
          [60, 44],
          [82, 66],
          [66, 94],
        ].map(([dx, dy], idx) => (
          <path
            key={`drop-${idx}`}
            d={`M${dx} ${dy - 14} C${dx + 12} ${dy + 2}, ${dx + 11} ${dy + 14}, ${dx} ${dy + 14} C${dx - 11} ${dy + 14}, ${dx - 12} ${dy + 2}, ${dx} ${dy - 14} Z`}
            fill={`url(#${dropGrad})`}
            stroke="#0369a1"
            strokeWidth="2"
            className={isHighlighted('m-rad-water') ? 'animate-atlas-glow' : ''}
          />
        ))}
        {/* Water cave arch & colorful bubble pool */}
        <path d="M126 116 L126 70 A42 36 0 0 1 210 70 L210 116 Z" fill="#cbd5e1" stroke="#64748b" strokeWidth="2.4" />
        <path d="M142 116 L142 82 A26 24 0 0 1 194 82 L194 116 Z" fill="#0369a1" />
        <ellipse cx="168" cy="112" rx="64" ry="13" fill={`url(#${poolGrad})`} stroke="#0369a1" strokeWidth="2" />
        {/* Colorful floating bubbles */}
        <circle cx="122" cy="84" r="9" fill="#fbcfe8" stroke="#ec4899" strokeWidth="2" />
        <circle cx="218" cy="76" r="11" fill="#fde68a" stroke="#f59e0b" strokeWidth="2" />
        <circle cx="228" cy="54" r="7" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />

        {isRevealed('m-rad-water') && !preview && (
          <g data-testid="mandarin-atlas-reveal-m-rad-water">
            <RadicalCharTile x={264} y={28} text="洞" fill="#e0f2fe" stroke="#0284c7" />
            <RadicalCharTile x={324} y={28} text="沒" fill="#e0f2fe" stroke="#0284c7" />
            <RadicalCharTile x={264} y={80} text="泡" fill="#e0f2fe" stroke="#0284c7" />
            <RadicalCharTile x={324} y={80} text="池" fill="#e0f2fe" stroke="#0284c7" />
          </g>
        )}
      </g>

      {/* ==================== Q2: m-rad-mouth (Cute open mouth blowing sound waves & echo arcs) ==================== */}
      <g data-slot-visual="m-rad-mouth">
        <rect
          x="406"
          y="8"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${bgGrad})`}
          stroke={cardStroke('m-rad-mouth')}
          strokeWidth={isHighlighted('m-rad-mouth') ? 4.5 : 2.5}
        />
        <rect x="424" y="22" width="224" height="108" rx="16" fill="#fff7ed" stroke="#fdba74" strokeWidth="2.4" />
        {/* Cute smiling face blowing wind & shouting */}
        <circle cx="476" cy="76" r="34" fill="#ffedd5" stroke="#ea580c" strokeWidth="2.6" />
        <path d="M462 62 Q468 56 474 62" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
        <path d="M482 62 Q488 56 494 62" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="484" cy="84" rx="14" ry="11" fill="#fb7185" stroke="#be123c" strokeWidth="2.6" />
        <ellipse cx="484" cy="89" rx="7" ry="4" fill="#fda4af" />
        {/* Colorful sound waves & canyon echo arcs */}
        <path
          d="M524 58 Q542 76 524 94"
          fill="none"
          stroke="#f97316"
          strokeWidth="4.5"
          strokeLinecap="round"
          className={isHighlighted('m-rad-mouth') ? 'animate-atlas-glow' : ''}
        />
        <path d="M546 44 Q572 76 546 108" fill="none" stroke="#0ea5e9" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M570 34 Q606 76 570 118" fill="none" stroke="#10b981" strokeWidth="4.5" strokeLinecap="round" />
        {/* Little musical puff dots */}
        <circle cx="614" cy="54" r="6" fill="#fbbf24" />
        <circle cx="624" cy="84" r="8" fill="#fb7185" />
        <circle cx="608" cy="108" r="5" fill="#38bdf8" />

        {isRevealed('m-rad-mouth') && !preview && (
          <g data-testid="mandarin-atlas-reveal-m-rad-mouth">
            <RadicalCharTile x={662} y={28} text="吹" fill="#ffedd5" stroke="#ea580c" />
            <RadicalCharTile x={722} y={28} text="叫" fill="#ffedd5" stroke="#ea580c" />
            <RadicalCharTile x={662} y={80} text="嗎" fill="#ffedd5" stroke="#ea580c" />
            <RadicalCharTile x={722} y={80} text="哈" fill="#ffedd5" stroke="#ea580c" />
          </g>
        )}
      </g>

      {/* ==================== Q3: m-rad-speech (Polite bowing child + warm dialogue bubbles) ==================== */}
      <g data-slot-visual="m-rad-speech">
        <rect
          x="10"
          y="214"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${bgGrad})`}
          stroke={cardStroke('m-rad-speech')}
          strokeWidth={isHighlighted('m-rad-speech') ? 4.5 : 2.5}
        />
        <rect x="26" y="228" width="224" height="108" rx="16" fill="#faf5ff" stroke="#d8b4fe" strokeWidth="2.4" />
        {/* Polite smiling bowing kid */}
        <circle cx="88" cy="272" r="22" fill="#fed7aa" stroke="#c2410c" strokeWidth="2.4" />
        <circle cx="81" cy="268" r="2.8" fill="#0f172a" />
        <circle cx="95" cy="268" r="2.8" fill="#0f172a" />
        <path d="M81 278 Q88 286 95 278" fill="none" stroke="#be123c" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M62 328 Q88 296 114 328" fill="#8b5cf6" stroke="#6d28d9" strokeWidth="2.4" />
        {/* Warm speech bubbles with heart & sparkle */}
        <g className={isHighlighted('m-rad-speech') ? 'animate-atlas-glow' : ''}>
          <rect x="128" y="238" width="104" height="44" rx="16" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2.6" />
          <polygon points="136,280 124,292 150,282" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" strokeLinejoin="round" />
          {/* Little heart inside bubble */}
          <path
            d="M162 256 C162 250, 152 250, 152 257 C152 264, 162 270, 162 270 C162 270, 172 264, 172 257 C172 250, 162 250, 162 256 Z"
            fill="#f43f5e"
          />
          <line x1="184" y1="255" x2="216" y2="255" stroke="#d97706" strokeWidth="4" strokeLinecap="round" />
          <line x1="184" y1="267" x2="206" y2="267" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
        </g>
        {/* Reply speech bubble */}
        <rect x="148" y="292" width="84" height="32" rx="13" fill="#e0e7ff" stroke="#6366f1" strokeWidth="2.4" />
        <circle cx="172" cy="308" r="4.5" fill="#6366f1" />
        <circle cx="190" cy="308" r="4.5" fill="#818cf8" />
        <circle cx="208" cy="308" r="4.5" fill="#a5b4fc" />

        {isRevealed('m-rad-speech') && !preview && (
          <g data-testid="mandarin-atlas-reveal-m-rad-speech">
            <RadicalCharTile x={294} y={232} text="請" fill="#f3e8ff" stroke="#7c3aed" />
            <RadicalCharTile x={264} y={284} text="說" fill="#f3e8ff" stroke="#7c3aed" />
            <RadicalCharTile x={324} y={284} text="誰" fill="#f3e8ff" stroke="#7c3aed" />
          </g>
        )}
      </g>

      {/* ==================== Q4: m-rad-grass (Fresh green sprouts & blooming sunflower) ==================== */}
      <g data-slot-visual="m-rad-grass">
        <rect
          x="406"
          y="214"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${bgGrad})`}
          stroke={cardStroke('m-rad-grass')}
          strokeWidth={isHighlighted('m-rad-grass') ? 4.5 : 2.5}
        />
        <rect x="424" y="228" width="224" height="108" rx="16" fill="#f0fdf4" stroke="#86efac" strokeWidth="2.4" />
        {/* Soft green grassy ground hill */}
        <path d="M426 320 Q536 296 646 320 L646 334 L426 334 Z" fill="#86efac" />
        {/* Two fresh emerald sprouts on left */}
        <g>
          <path d="M474 316 L474 282" stroke="#15803d" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="460" cy="278" rx="14" ry="8" transform="rotate(-24 460 278)" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
          <ellipse cx="488" cy="278" rx="14" ry="8" transform="rotate(24 488 278)" fill="#4ade80" stroke="#15803d" strokeWidth="2" />

          <path d="M520 318 L520 292" stroke="#15803d" strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="509" cy="288" rx="11" ry="6.5" transform="rotate(-26 509 288)" fill="#4ade80" stroke="#15803d" strokeWidth="2" />
          <ellipse cx="531" cy="288" rx="11" ry="6.5" transform="rotate(26 531 288)" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
        </g>

        {/* Blooming golden sunflower on right */}
        <g className={isHighlighted('m-rad-grass') ? 'animate-atlas-glow' : ''}>
          <path d="M594 318 L594 274" stroke="#15803d" strokeWidth="5.5" strokeLinecap="round" />
          <ellipse cx="580" cy="298" rx="13" ry="7" transform="rotate(-22 580 298)" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={`petal-${deg}`}
              cx={594 + Math.cos((deg * Math.PI) / 180) * 20}
              cy={262 + Math.sin((deg * Math.PI) / 180) * 20}
              rx="10"
              ry="7"
              transform={`rotate(${deg} ${594 + Math.cos((deg * Math.PI) / 180) * 20} ${262 + Math.sin((deg * Math.PI) / 180) * 20})`}
              fill="#facc15"
              stroke="#ca8a04"
              strokeWidth="1.8"
            />
          ))}
          <circle cx="594" cy="262" r="14" fill="#92400e" stroke="#78350f" strokeWidth="2" />
          <circle cx="590" cy="259" r="2" fill="#fef3c7" />
          <circle cx="598" cy="259" r="2" fill="#fef3c7" />
          <path d="M589 266 Q594 270 599 266" fill="none" stroke="#fef3c7" strokeWidth="2" strokeLinecap="round" />
        </g>

        {isRevealed('m-rad-grass') && !preview && (
          <g data-testid="mandarin-atlas-reveal-m-rad-grass">
            <RadicalCharTile x={678} y={238} w={92} h={40} text="草" fill="#dcfce7" stroke="#16a34a" />
            <RadicalCharTile x={678} y={288} w={92} h={40} text="花" fill="#fef9c3" stroke="#ca8a04" />
          </g>
        )}
      </g>
    </svg>
  );
}
