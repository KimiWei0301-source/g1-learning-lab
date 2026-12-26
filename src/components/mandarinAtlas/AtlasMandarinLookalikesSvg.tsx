import { useId } from 'react';
import { convertToZhuyinIvs } from '../zhuyin/polyphoneDict';

export interface MandarinAtlasSvgProps {
  mode: 'study' | 'puzzle';
  activeSlotId?: string | null;
  solvedSlotIds?: readonly string[];
  preview?: boolean;
  className?: string;
}

function RevealCharTile({
  x,
  y,
  w = 48,
  h = 38,
  text,
  fill = '#ffffff',
  stroke = '#10b981',
  textColor = '#0f172a',
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  text: string;
  fill?: string;
  stroke?: string;
  textColor?: string;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="10" fill={fill} stroke={stroke} strokeWidth="2.4" />
      <text
        x={x + w / 2}
        y={y + h * 0.72}
        textAnchor="middle"
        fill={textColor}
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
 * Mandarin Atlas 1: Look-Alike Characters (viewBox="0 0 800 420")
 * - Q1: Left hand w/ I-beam wrench vs. Right hand w/ spoon & open mouth
 * - Q2: Outstretched-arms kid w/ blue sky bar on top & sun orange dot underneath
 * - Q3: Night sky stars diminishing + glowing golden long diagonal stroke
 * - Q4: Central block branching left to waving friend & right to blue bubble pool
 * - STRICT ANTI-SPOILER: ZERO <text> rendered in unsolved puzzle slots
 */
export function AtlasMandarinLookalikesSvg({
  mode,
  activeSlotId = null,
  solvedSlotIds = [],
  preview = false,
  className = 'w-full h-full',
}: MandarinAtlasSvgProps) {
  const uid = useId().replace(/:/g, '');
  const bgGrad = `mlook-bg-${uid}`;
  const skyGrad = `mlook-sky-${uid}`;
  const poolGrad = `mlook-pool-${uid}`;

  const solvedSet = new Set(solvedSlotIds);
  const isRevealed = (id: string) => mode === 'study' || solvedSet.has(id);
  const isHighlighted = (id: string) =>
    !preview && (activeSlotId === id || (mode === 'puzzle' && solvedSet.has(id)));

  const cardStroke = (id: string) => {
    if (mode === 'puzzle' && solvedSet.has(id)) return '#10b981';
    if (activeSlotId === id && !preview) return '#f59e0b';
    return '#a7f3d0';
  };

  return (
    <svg
      viewBox="0 0 800 420"
      className={`${className} select-none block`}
      role="img"
      aria-label="形近字火眼金睛圖"
      data-testid="mandarin-atlas-svg-mandarin-atlas-lookalikes"
    >
      <defs>
        <linearGradient id={bgGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ecfdf5" />
          <stop offset="100%" stopColor="#fefce8" />
        </linearGradient>
        <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor="#312e81" />
        </linearGradient>
        <radialGradient id={poolGrad} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#0ea5e9" />
        </radialGradient>
      </defs>

      {/* ==================== Q1: m-look-left-right (Left wrench I-shape vs Right spoon & mouth) ==================== */}
      <g data-slot-visual="m-look-left-right">
        <rect
          x="10"
          y="8"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${bgGrad})`}
          stroke={cardStroke('m-look-left-right')}
          strokeWidth={isHighlighted('m-look-left-right') ? 4.5 : 2.5}
        />
        {/* Left side: Hand + I-beam wrench silhouette */}
        <rect x="26" y="22" width="112" height="106" rx="16" fill="#ffffff" stroke="#10b981" strokeWidth="2.4" />
        {/* Stylized left hand palm & fingers */}
        <circle cx="56" cy="96" r="16" fill="#fed7aa" stroke="#ea580c" strokeWidth="2.2" />
        <path d="M44 86 L40 68 M52 82 L50 64 M60 82 L62 66" stroke="#ea580c" strokeWidth="4.5" strokeLinecap="round" />
        {/* Bold blue tool silhouette shaped like I-beam */}
        <g className={isHighlighted('m-look-left-right') ? 'animate-atlas-glow' : ''}>
          <rect x="76" y="42" width="48" height="12" rx="5" fill="#0284c7" stroke="#0369a1" strokeWidth="2" />
          <rect x="94" y="54" width="12" height="38" rx="4" fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />
          <rect x="76" y="92" width="48" height="12" rx="5" fill="#0284c7" stroke="#0369a1" strokeWidth="2" />
        </g>

        {/* Right side: Spoon + wide happy open mouth */}
        <rect x="148" y="22" width="118" height="106" rx="16" fill="#ffffff" stroke="#f97316" strokeWidth="2.4" />
        {/* Cute face w/ wide square-rounded open mouth */}
        <circle cx="196" cy="74" r="32" fill="#ffedd5" stroke="#ea580c" strokeWidth="2.4" />
        <circle cx="185" cy="60" r="3.5" fill="#0f172a" />
        <circle cx="207" cy="60" r="3.5" fill="#0f172a" />
        <rect x="180" y="72" width="32" height="24" rx="6" fill="#fb7185" stroke="#be123c" strokeWidth="2.8" />
        <rect x="186" y="75" width="20" height="6" rx="2" fill="#ffffff" />
        {/* Spoon approaching from right */}
        <line x1="254" y1="62" x2="232" y2="82" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="228" cy="84" rx="10" ry="7" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />

        {isRevealed('m-look-left-right') && !preview && (
          <g data-testid="mandarin-atlas-reveal-m-look-left-right">
            <RevealCharTile x={282} y={32} w={92} h={40} text="左" fill="#d1fae5" stroke="#059669" />
            <RevealCharTile x={282} y={82} w={92} h={40} text="右" fill="#ffedd5" stroke="#ea580c" />
          </g>
        )}
      </g>

      {/* ==================== Q2: m-look-da-tai-tian (Outstretched kid + top sky bar + bottom sun dot) ==================== */}
      <g data-slot-visual="m-look-da-tai-tian">
        <rect
          x="406"
          y="8"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${bgGrad})`}
          stroke={cardStroke('m-look-da-tai-tian')}
          strokeWidth={isHighlighted('m-look-da-tai-tian') ? 4.5 : 2.5}
        />
        <rect x="424" y="22" width="230" height="108" rx="16" fill="#f0f9ff" stroke="#38bdf8" strokeWidth="2.4" />
        {/* Top blue sky horizontal bar (extra top stroke) */}
        <rect
          x="472"
          y="30"
          width="134"
          height="12"
          rx="6"
          fill="#0284c7"
          className={isHighlighted('m-look-da-tai-tian') ? 'animate-atlas-glow' : ''}
        />
        {/* Outstretched arms happy kid silhouette */}
        <circle cx="539" cy="56" r="10" fill="#fde047" stroke="#ca8a04" strokeWidth="2.2" />
        <line x1="484" y1="74" x2="594" y2="74" stroke="#0f172a" strokeWidth="6.5" strokeLinecap="round" />
        <path d="M539 66 L539 86 L504 118 M539 86 L574 118" fill="none" stroke="#0f172a" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Glowing orange sun dot underneath */}
        <circle
          cx="539"
          cy="112"
          r="9"
          fill="#f97316"
          stroke="#c2410c"
          strokeWidth="2.2"
          className={isHighlighted('m-look-da-tai-tian') ? 'animate-atlas-glow' : ''}
        />
        {/* Tiny fluffy clouds flanking sky bar */}
        <circle cx="448" cy="48" r="9" fill="#ffffff" />
        <circle cx="458" cy="48" r="11" fill="#ffffff" />
        <circle cx="628" cy="48" r="9" fill="#ffffff" />
        <circle cx="618" cy="48" r="11" fill="#ffffff" />

        {isRevealed('m-look-da-tai-tian') && !preview && (
          <g data-testid="mandarin-atlas-reveal-m-look-da-tai-tian">
            <RevealCharTile x={696} y={24} w={52} h={38} text="大" fill="#fef9c3" stroke="#ca8a04" />
            <RevealCharTile x={668} y={76} w={50} h={38} text="太" fill="#ffedd5" stroke="#ea580c" />
            <RevealCharTile x={726} y={76} w={50} h={38} text="天" fill="#e0f2fe" stroke="#0284c7" />
          </g>
        )}
      </g>

      {/* ==================== Q3: m-look-xiao-shao (Night sky stars diminishing + golden diagonal sweep) ==================== */}
      <g data-slot-visual="m-look-xiao-shao">
        <rect
          x="10"
          y="214"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${bgGrad})`}
          stroke={cardStroke('m-look-xiao-shao')}
          strokeWidth={isHighlighted('m-look-xiao-shao') ? 4.5 : 2.5}
        />
        {/* Starry sky panel */}
        <rect x="26" y="228" width="234" height="108" rx="16" fill={`url(#${skyGrad})`} stroke="#6366f1" strokeWidth="2.4" />
        {/* Left cluster: 5 twinkling stars -> arrow -> Right: 2 stars (fewer) */}
        {[
          [54, 250],
          [78, 244],
          [66, 268],
          [94, 260],
          [48, 276],
        ].map(([sx, sy], idx) => (
          <circle key={`s-many-${idx}`} cx={sx} cy={sy} r="5.5" fill="#fde047" />
        ))}
        <path d="M114 260 L152 260" stroke="#a5b4fc" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="5 4" />
        <polygon points="158,260 148,254 148,266" fill="#a5b4fc" />
        {/* Fewer stars on right */}
        <circle cx="188" cy="252" r="5" fill="#fde047" />
        <circle cx="216" cy="264" r="4.5" fill="#fde047" opacity="0.6" />
        <circle cx="236" cy="248" r="4" fill="#6366f1" stroke="#a5b4fc" strokeWidth="1.5" strokeDasharray="2 2" />

        {/* Glowing golden long diagonal sweep stroke beneath */}
        <path
          d="M226 284 Q158 310 68 326"
          fill="none"
          stroke="#fbbf24"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.35"
        />
        <path
          d="M226 284 Q158 310 68 326"
          fill="none"
          stroke="#fde047"
          strokeWidth="6"
          strokeLinecap="round"
          className={isHighlighted('m-look-xiao-shao') ? 'animate-atlas-glow' : ''}
        />

        {isRevealed('m-look-xiao-shao') && !preview && (
          <g data-testid="mandarin-atlas-reveal-m-look-xiao-shao">
            <RevealCharTile x={282} y={238} w={92} h={40} text="小" fill="#e0e7ff" stroke="#4f46e5" />
            <RevealCharTile x={282} y={288} w={92} h={40} text="少" fill="#fef3c7" stroke="#d97706" />
          </g>
        )}
      </g>

      {/* ==================== Q4: m-look-ye-ta-chi (Center block -> Left waving friend & Right bubble pool) ==================== */}
      <g data-slot-visual="m-look-ye-ta-chi">
        <rect
          x="406"
          y="214"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${bgGrad})`}
          stroke={cardStroke('m-look-ye-ta-chi')}
          strokeWidth={isHighlighted('m-look-ye-ta-chi') ? 4.5 : 2.5}
        />
        <rect x="424" y="228" width="234" height="108" rx="16" fill="#ffffff" stroke="#a7f3d0" strokeWidth="2.4" />
        {/* Center wooden puzzle block */}
        <rect x="520" y="236" width="42" height="34" rx="9" fill="#fde68a" stroke="#d97706" strokeWidth="2.5" />
        <circle cx="541" cy="253" r="6" fill="#f59e0b" />

        {/* Left branch arrow -> waving friendly kid */}
        <path d="M516 266 L486 282" stroke="#10b981" strokeWidth="3.5" strokeLinecap="round" />
        <polygon points="480,285 491,286 486,275" fill="#10b981" />
        <circle cx="464" cy="292" r="14" fill="#fed7aa" stroke="#ea580c" strokeWidth="2.2" />
        <circle cx="459" cy="290" r="2.2" fill="#0f172a" />
        <circle cx="469" cy="290" r="2.2" fill="#0f172a" />
        <path d="M459 298 Q464 303 469 298" fill="none" stroke="#be123c" strokeWidth="2" strokeLinecap="round" />
        <path d="M446 326 Q464 306 482 326" fill="#34d399" stroke="#059669" strokeWidth="2" />
        {/* Waving hand */}
        <path d="M480 310 L492 296" stroke="#ea580c" strokeWidth="4" strokeLinecap="round" />

        {/* Right branch arrow -> sparkling blue bubble pool */}
        <path d="M566 266 L594 282" stroke="#0284c7" strokeWidth="3.5" strokeLinecap="round" />
        <polygon points="600,285 594,275 589,286" fill="#0284c7" />
        <ellipse cx="614" cy="312" rx="34" ry="16" fill={`url(#${poolGrad})`} stroke="#0369a1" strokeWidth="2.2" />
        <circle cx="602" cy="292" r="7" fill="#e0f2fe" stroke="#0ea5e9" strokeWidth="2" />
        <circle cx="622" cy="284" r="9" fill="#ffffff" stroke="#38bdf8" strokeWidth="2" />
        <circle cx="634" cy="298" r="5" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.6" />

        {isRevealed('m-look-ye-ta-chi') && !preview && (
          <g data-testid="mandarin-atlas-reveal-m-look-ye-ta-chi">
            <RevealCharTile x={696} y={230} w={52} h={38} text="也" fill="#fef3c7" stroke="#d97706" />
            <RevealCharTile x={668} y={282} w={50} h={38} text="他" fill="#d1fae5" stroke="#059669" />
            <RevealCharTile x={726} y={282} w={50} h={38} text="池" fill="#e0f2fe" stroke="#0284c7" />
          </g>
        )}
      </g>
    </svg>
  );
}
