import { useId } from 'react';
import type { AtlasSvgProps } from './AtlasU6DinoSvg';

/**
 * U7 Pre-Exam Visual Memory Atlas: Shapes Roll, Stack, Stamp & Rotate (viewBox="0 0 800 420")
 * - Strictly Grade-1 friendly vocabulary ONLY (zero upper-grade solid geometry terms)
 * - Strict anti-spoiler in puzzle mode, useId() isolated <defs>, ZERO <title>
 */
export function AtlasU7ShapesSvg({
  mode,
  activeSlotId = null,
  solvedSlotIds = [],
  preview = false,
  className = 'w-full h-full',
}: AtlasSvgProps) {
  const uid = useId().replace(/:/g, '');
  const cardBgGrad = `u7-card-bg-${uid}`;
  const ballGrad = `u7-ball-${uid}`;
  const canGrad = `u7-can-${uid}`;
  const boxGrad = `u7-box-${uid}`;

  const solvedSet = new Set(solvedSlotIds);
  const isRevealed = (id: string) => mode === 'study' || solvedSet.has(id);
  const isHighlighted = (id: string) =>
    !preview && (activeSlotId === id || (mode === 'puzzle' && solvedSet.has(id)));

  const cardStroke = (id: string) => {
    if (mode === 'puzzle' && solvedSet.has(id)) return '#10b981';
    if (activeSlotId === id && !preview) return '#f59e0b';
    return '#c7d2fe';
  };

  return (
    <svg
      viewBox="0 0 800 420"
      className={`${className} select-none block`}
      role="img"
      aria-label="U7 形狀滾疊與蓋印圖"
      data-testid="atlas-svg-math-u7-shapes-gym"
    >
      <defs>
        <linearGradient id={cardBgGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#eef2ff" />
          <stop offset="100%" stopColor="#faf5ff" />
        </linearGradient>
        <radialGradient id={ballGrad} cx="32%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#ea580c" />
        </radialGradient>
        <linearGradient id={canGrad} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="50%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id={boxGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#a78bfa" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
      </defs>

      {/* ==================== Q1: u7-ball-roll (Energy ball rolling smoothly down ramp) ==================== */}
      <g data-slot-visual="u7-ball-roll">
        <rect
          x="10"
          y="8"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${cardBgGrad})`}
          stroke={cardStroke('u7-ball-roll')}
          strokeWidth={isHighlighted('u7-ball-roll') ? 4.5 : 2.5}
        />
        {/* Wooden slope ramp */}
        <polygon points="44,128 44,50 286,128" fill="#fed7aa" stroke="#ea580c" strokeWidth="3" strokeLinejoin="round" />
        <line x1="34" y1="128" x2="366" y2="128" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />

        {/* Rolling motion trail arcs */}
        <path
          d="M114 48 Q166 56 210 74"
          fill="none"
          stroke="#f59e0b"
          strokeWidth="3.5"
          strokeDasharray="7 6"
          strokeLinecap="round"
        />
        <polygon points="216,77 204,78 209,67" fill="#f59e0b" />

        {/* Ghost start ball */}
        <circle cx="96" cy="48" r="18" fill="#fdba74" opacity="0.35" stroke="#fb923c" strokeWidth="2" strokeDasharray="4 4" />

        {/* Rolling energy ball near bottom of slope */}
        <g className={isHighlighted('u7-ball-roll') ? 'animate-atlas-glow' : ''}>
          <circle cx="268" cy="96" r="28" fill={`url(#${ballGrad})`} stroke="#c2410c" strokeWidth="3" />
          <path d="M254 88 Q268 78 282 88" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
          <circle cx="258" cy="84" r="5" fill="#ffffff" opacity="0.7" />
          {/* Speed lines behind rolling ball */}
          <line x1="306" y1="88" x2="328" y2="88" stroke="#f97316" strokeWidth="3" strokeLinecap="round" />
          <line x1="308" y1="100" x2="338" y2="100" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
        </g>

        {isRevealed('u7-ball-roll') && !preview && (
          <path
            d="M342 36 L346 46 L357 48 L349 55 L351 66 L342 60 L333 66 L335 55 L327 48 L338 46 Z"
            fill="#fbbf24"
            stroke="#d97706"
            strokeWidth="1.6"
            data-testid="atlas-reveal-u7-ball-roll"
          />
        )}
      </g>

      {/* ==================== Q2: u7-can-roll-stack (Lying can rolls vs. standing cans stack) ==================== */}
      <g data-slot-visual="u7-can-roll-stack">
        <rect
          x="406"
          y="8"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${cardBgGrad})`}
          stroke={cardStroke('u7-can-roll-stack')}
          strokeWidth={isHighlighted('u7-can-roll-stack') ? 4.5 : 2.5}
        />
        {/* Divider */}
        <line x1="598" y1="24" x2="598" y2="132" stroke="#c7d2fe" strokeWidth="2.5" strokeDasharray="6 6" />

        {/* Left: Lying-down can rolling */}
        <line x1="428" y1="126" x2="580" y2="126" stroke="#94a3b8" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="456" y="72" width="72" height="50" rx="10" fill={`url(#${canGrad})`} stroke="#0369a1" strokeWidth="3" />
        <ellipse cx="456" cy="97" rx="10" ry="25" fill="#bae6fd" stroke="#0369a1" strokeWidth="2.8" />
        <ellipse cx="528" cy="97" rx="10" ry="25" fill="#0284c7" stroke="#0369a1" strokeWidth="2.8" />
        {/* Curved roll arrow above lying can */}
        <path d="M472 56 Q504 38 544 56" fill="none" stroke="#f97316" strokeWidth="3.5" strokeLinecap="round" />
        <polygon points="550,59 538,59 544,49" fill="#f97316" />

        {/* Right: Two upright cans stacked stably */}
        <line x1="616" y1="126" x2="768" y2="126" stroke="#94a3b8" strokeWidth="3.5" strokeLinecap="round" />
        {/* Bottom standing can */}
        <rect x="658" y="80" width="66" height="44" rx="6" fill={`url(#${canGrad})`} stroke="#0369a1" strokeWidth="2.8" />
        <ellipse cx="691" cy="80" rx="33" ry="9" fill="#bae6fd" stroke="#0369a1" strokeWidth="2.5" />
        {/* Top standing can */}
        <rect x="658" y="34" width="66" height="44" rx="6" fill={`url(#${canGrad})`} stroke="#0369a1" strokeWidth="2.8" />
        <ellipse cx="691" cy="34" rx="33" ry="9" fill="#e0f2fe" stroke="#0369a1" strokeWidth="2.5" />
        {/* Flat balance sparkle */}
        <path
          d="M746 42 L750 51 L760 53 L753 59 L755 68 L746 63 L737 68 L739 59 L732 53 L742 51 Z"
          fill="#10b981"
          data-testid={isRevealed('u7-can-roll-stack') ? 'atlas-reveal-u7-can-roll-stack' : undefined}
        />
      </g>

      {/* ==================== Q3: u7-flat-stamp (Box stamps square, can base stamps circle) ==================== */}
      <g data-slot-visual="u7-flat-stamp">
        <rect
          x="10"
          y="214"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${cardBgGrad})`}
          stroke={cardStroke('u7-flat-stamp')}
          strokeWidth={isHighlighted('u7-flat-stamp') ? 4.5 : 2.5}
        />
        {/* Left: Cube box stamping flat square */}
        <polygon points="64,234 110,222 144,234 98,246" fill="#c4b5fd" stroke="#4f46e5" strokeWidth="2.4" strokeLinejoin="round" />
        <polygon points="64,234 98,246 98,278 64,266" fill={`url(#${boxGrad})`} stroke="#4f46e5" strokeWidth="2.4" strokeLinejoin="round" />
        <polygon points="144,234 98,246 98,278 144,266" fill="#4f46e5" stroke="#3730a3" strokeWidth="2.4" strokeLinejoin="round" />
        {/* Stamp down arrow */}
        <line x1="104" y1="282" x2="104" y2="298" stroke="#4f46e5" strokeWidth="3.5" strokeLinecap="round" />
        <polygon points="104,305 97,295 111,295" fill="#4f46e5" />
        {/* Square ink stamp pad & imprint */}
        <rect x="46" y="310" width="116" height="22" rx="8" fill="#ede9fe" stroke="#8b5cf6" strokeWidth="2" />
        <rect x="86" y="304" width="34" height="34" rx="4" fill="#8b5cf6" opacity="0.28" stroke="#6d28d9" strokeWidth="3" />

        {/* Right: Upright can stamping flat circle */}
        <rect x="248" y="228" width="60" height="48" rx="6" fill={`url(#${canGrad})`} stroke="#0369a1" strokeWidth="2.5" />
        <ellipse cx="278" cy="228" rx="30" ry="8" fill="#bae6fd" stroke="#0369a1" strokeWidth="2.5" />
        <ellipse cx="278" cy="276" rx="30" ry="8" fill="#0284c7" stroke="#0369a1" strokeWidth="2.5" />
        {/* Stamp down arrow */}
        <line x1="278" y1="286" x2="278" y2="300" stroke="#0284c7" strokeWidth="3.5" strokeLinecap="round" />
        <polygon points="278,307 271,297 285,297" fill="#0284c7" />
        {/* Circle ink stamp pad & imprint */}
        <rect x="220" y="310" width="116" height="22" rx="8" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="2" />
        <circle cx="278" cy="321" r="17" fill="#38bdf8" opacity="0.32" stroke="#0284c7" strokeWidth="3" />

        {isRevealed('u7-flat-stamp') && !preview && (
          <circle cx="202" cy="274" r="8" fill="#fbbf24" data-testid="atlas-reveal-u7-flat-stamp" />
        )}
      </g>

      {/* ==================== Q4: u7-rotate-same (45° tilted square & 180° inverted triangle) ==================== */}
      <g data-slot-visual="u7-rotate-same">
        <rect
          x="406"
          y="214"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${cardBgGrad})`}
          stroke={cardStroke('u7-rotate-same')}
          strokeWidth={isHighlighted('u7-rotate-same') ? 4.5 : 2.5}
        />
        {/* Left: upright square -> curved rotate arrow -> 45° rotated square */}
        <rect x="434" y="256" width="46" height="46" rx="4" fill="#a5b4fc" stroke="#4338ca" strokeWidth="3" />
        <path d="M488 258 Q506 244 522 258" fill="none" stroke="#4f46e5" strokeWidth="3" strokeLinecap="round" />
        <polygon points="526,262 515,260 522,252" fill="#4f46e5" />
        <g transform="translate(556 279) rotate(45)">
          <rect x="-23" y="-23" width="46" height="46" rx="4" fill="#6366f1" stroke="#312e81" strokeWidth="3" />
        </g>

        {/* Right: upright triangle -> curved flip arrow -> 180° inverted triangle */}
        <polygon points="640,250 612,304 668,304" fill="#fdba74" stroke="#c2410c" strokeWidth="3" strokeLinejoin="round" />
        <path d="M674 260 Q692 244 708 260" fill="none" stroke="#ea580c" strokeWidth="3" strokeLinecap="round" />
        <polygon points="712,264 701,262 708,254" fill="#ea580c" />
        <polygon points="740,308 712,254 768,254" fill="#f97316" stroke="#9a3412" strokeWidth="3" strokeLinejoin="round" />

        {isRevealed('u7-rotate-same') && !preview && (
          <g data-testid="atlas-reveal-u7-rotate-same">
            <circle cx="598" cy="240" r="10" fill="#10b981" />
            <path d="M593 240 L597 244 L604 236" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </g>
    </svg>
  );
}
