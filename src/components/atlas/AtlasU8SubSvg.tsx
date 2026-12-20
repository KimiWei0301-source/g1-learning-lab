import { useId } from 'react';
import type { AtlasSvgProps } from './AtlasU6DinoSvg';

function MiniF1Car({
  x,
  y,
  bodyColor = '#e11d48',
  accentColor = '#fbbf24',
  opacity = 1,
}: {
  x: number;
  y: number;
  bodyColor?: string;
  accentColor?: string;
  opacity?: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      {/* Wheels */}
      <rect x="6" y="0" width="11" height="7" rx="3" fill="#0f172a" />
      <rect x="33" y="0" width="11" height="7" rx="3" fill="#0f172a" />
      <rect x="6" y="21" width="11" height="7" rx="3" fill="#0f172a" />
      <rect x="33" y="21" width="11" height="7" rx="3" fill="#0f172a" />
      {/* Chassis */}
      <path d="M2 8 L42 6 L52 14 L42 22 L2 20 Z" fill={bodyColor} stroke="#881337" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Cockpit & wing */}
      <rect x="2" y="5" width="7" height="18" rx="2" fill={accentColor} />
      <ellipse cx="24" cy="14" rx="7" ry="4.5" fill="#fef3c7" stroke="#0f172a" strokeWidth="1.5" />
    </g>
  );
}

function MiniBaseball({
  cx,
  cy,
  r = 14,
  strokeColor,
  fillId,
}: {
  cx: number;
  cy: number;
  r?: number;
  strokeColor: string;
  fillId: string;
}) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${fillId})`} stroke={strokeColor} strokeWidth="2.5" />
      <path
        d={`M${cx - r * 0.4} ${cy - r * 0.65} Q${cx - r * 0.1} ${cy} ${cx - r * 0.4} ${cy + r * 0.65}`}
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.8"
        strokeDasharray="3 2.5"
      />
      <path
        d={`M${cx + r * 0.4} ${cy - r * 0.65} Q${cx + r * 0.1} ${cy} ${cx + r * 0.4} ${cy + r * 0.65}`}
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.8"
        strokeDasharray="3 2.5"
      />
    </g>
  );
}

/**
 * U8 Pre-Exam Visual Memory Atlas: Take Away & Compare (viewBox="0 0 800 420")
 * - 4 quadrants: F1 take-away trails, 1-to-1 aligned red/blue baseballs, sub-0 full pit, all-gone empty pit
 * - Strict anti-spoiler in puzzle mode: hides all subtraction equations & counts on unsolved slots
 * - Uses useId() isolated <defs> and ZERO <title> tooltips
 */
export function AtlasU8SubSvg({
  mode,
  activeSlotId = null,
  solvedSlotIds = [],
  preview = false,
  className = 'w-full h-full',
}: AtlasSvgProps) {
  const uid = useId().replace(/:/g, '');
  const cardBgGrad = `u8-card-bg-${uid}`;
  const redBallGrad = `u8-red-ball-${uid}`;
  const blueBallGrad = `u8-blue-ball-${uid}`;

  const solvedSet = new Set(solvedSlotIds);
  const isRevealed = (id: string) => mode === 'study' || solvedSet.has(id);
  const isHighlighted = (id: string) =>
    !preview && (activeSlotId === id || (mode === 'puzzle' && solvedSet.has(id)));

  const cardStroke = (id: string) => {
    if (mode === 'puzzle' && solvedSet.has(id)) return '#10b981';
    if (activeSlotId === id && !preview) return '#f59e0b';
    return '#fecdd3';
  };

  return (
    <svg
      viewBox="0 0 800 420"
      className={`${className} select-none block`}
      role="img"
      aria-label="U8 拿走與比多少圖"
      data-testid="atlas-svg-math-u8-sub-compare"
    >
      <defs>
        <linearGradient id={cardBgGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff1f2" />
          <stop offset="100%" stopColor="#fff7ed" />
        </linearGradient>
        <radialGradient id={redBallGrad} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#fecdd3" />
        </radialGradient>
        <radialGradient id={blueBallGrad} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#bae6fd" />
        </radialGradient>
      </defs>

      {/* ==================== Q1: u8-take-away (F1 pit cars driving out with dashed trails) ==================== */}
      <g data-slot-visual="u8-take-away">
        <rect
          x="10"
          y="8"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${cardBgGrad})`}
          stroke={cardStroke('u8-take-away')}
          strokeWidth={isHighlighted('u8-take-away') ? 4.5 : 2.5}
        />
        {/* Pit lane tarmac */}
        <rect x="26" y="26" width="352" height="106" rx="14" fill="#334155" stroke="#475569" strokeWidth="2.5" />
        {/* 5 pit bays (3 occupied on left, 2 left empty with dashed drive-out trails) */}
        {[0, 1, 2].map((i) => (
          <g key={`q1-bay-${i}`}>
            <rect x={36 + i * 64} y="38" width="56" height="36" rx="8" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.8" />
            <MiniF1Car x={38 + i * 64} y={42} />
          </g>
        ))}
        {/* Empty vacated bays + dashed driving trails */}
        {[3, 4].map((i) => (
          <g key={`q1-vac-${i}`}>
            <rect
              x={36 + i * 64}
              y="38"
              width="56"
              height="36"
              rx="8"
              fill="#1e293b"
              stroke="#fbbf24"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            <line
              x1={64 + i * 64}
              y1="74"
              x2={64 + i * 64}
              y2="92"
              stroke="#fde047"
              strokeWidth="2.5"
              strokeDasharray="4 4"
            />
          </g>
        ))}
        {/* Speeding cars exiting lower lane */}
        <line x1="172" y1="108" x2="218" y2="108" stroke="#fde047" strokeWidth="3" strokeDasharray="6 5" />
        <MiniF1Car x={228} y={94} bodyColor="#f97316" accentColor="#fde047" />
        <MiniF1Car x={294} y={94} bodyColor="#f97316" accentColor="#fde047" />
        <polygon points="366,108 354,101 354,115" fill="#fde047" />

        {isRevealed('u8-take-away') && !preview && (
          <g data-testid="atlas-reveal-u8-take-away">
            <rect x="42" y="92" width="110" height="32" rx="12" fill="#e11d48" />
            <text
              x="97"
              y="115"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="21"
              fontWeight="800"
              className="font-clock-num"
            >
              5 - 2 = 3
            </text>
          </g>
        )}
      </g>

      {/* ==================== Q2: u8-compare-line (Red & blue baseballs 1-to-1 aligned + extra box) ==================== */}
      <g data-slot-visual="u8-compare-line">
        <rect
          x="406"
          y="8"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${cardBgGrad})`}
          stroke={cardStroke('u8-compare-line')}
          strokeWidth={isHighlighted('u8-compare-line') ? 4.5 : 2.5}
        />
        <rect x="424" y="24" width="348" height="110" rx="16" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2.5" />

        {/* 1-to-1 dashed alignment lines for columns 0..3 */}
        {[0, 1, 2, 3].map((col) => (
          <line
            key={`q2-pair-${col}`}
            x1={458 + col * 48}
            y1="66"
            x2={458 + col * 48}
            y2="94"
            stroke="#10b981"
            strokeWidth="3"
            strokeDasharray="4 4"
          />
        ))}

        {/* Top row: 6 red baseballs */}
        {[0, 1, 2, 3, 4, 5].map((col) => (
          <MiniBaseball
            key={`q2-red-${col}`}
            cx={458 + col * 48}
            cy={52}
            r={15}
            strokeColor="#dc2626"
            fillId={redBallGrad}
          />
        ))}
        {/* Bottom row: 4 blue baseballs */}
        {[0, 1, 2, 3].map((col) => (
          <MiniBaseball
            key={`q2-blue-${col}`}
            cx={458 + col * 48}
            cy={108}
            r={15}
            strokeColor="#0284c7"
            fillId={blueBallGrad}
          />
        ))}

        {/* Amber highlight box around extra 2 red baseballs */}
        <rect
          x="628"
          y="30"
          width="96"
          height="46"
          rx="14"
          fill="#fef08a"
          fillOpacity="0.35"
          stroke="#f59e0b"
          strokeWidth="3"
          strokeDasharray="6 4"
        />

        {isRevealed('u8-compare-line') && !preview && (
          <g data-testid="atlas-reveal-u8-compare-line">
            <rect x="634" y="88" width="118" height="36" rx="12" fill="#0284c7" />
            <text
              x="693"
              y="113"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="21"
              fontWeight="800"
              className="font-clock-num"
            >
              6 - 4 = 2
            </text>
          </g>
        )}
      </g>

      {/* ==================== Q3: u8-sub-zero (Full row of F1 cars, ZERO leave) ==================== */}
      <g data-slot-visual="u8-sub-zero">
        <rect
          x="10"
          y="214"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${cardBgGrad})`}
          stroke={cardStroke('u8-sub-zero')}
          strokeWidth={isHighlighted('u8-sub-zero') ? 4.5 : 2.5}
        />
        <rect x="28" y="236" width="348" height="94" rx="16" fill="#334155" stroke="#475569" strokeWidth="2.5" />
        {/* 4 parked race cars staying put */}
        {[0, 1, 2, 3].map((i) => (
          <g key={`q3-stay-${i}`}>
            <rect x={42 + i * 68} y="256" width="60" height="44" rx="9" fill="#1e293b" stroke="#34d399" strokeWidth="2.5" />
            <MiniF1Car x={46 + i * 68} y={264} bodyColor="#e11d48" />
          </g>
        ))}
        {/* Friendly closed emerald barrier gate on right (zero drive-outs) */}
        <line x1="322" y1="244" x2="322" y2="322" stroke="#10b981" strokeWidth="5" strokeLinecap="round" />
        <circle cx="348" cy="282" r="18" fill="#10b981" />
        <path d="M339 282 L345 288 L357 275" fill="none" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />

        {isRevealed('u8-sub-zero') && !preview && (
          <g data-testid="atlas-reveal-u8-sub-zero">
            <rect x="134" y="302" width="114" height="26" rx="10" fill="#10b981" />
            <text
              x="191"
              y="321"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="19"
              fontWeight="800"
              className="font-clock-num"
            >
              4 - 0 = 4
            </text>
          </g>
        )}
      </g>

      {/* ==================== Q4: u8-sub-all-zero (All empty dashed pit slots, 0 left) ==================== */}
      <g data-slot-visual="u8-sub-all-zero">
        <rect
          x="406"
          y="214"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${cardBgGrad})`}
          stroke={cardStroke('u8-sub-all-zero')}
          strokeWidth={isHighlighted('u8-sub-all-zero') ? 4.5 : 2.5}
        />
        <rect x="424" y="236" width="348" height="94" rx="16" fill="#334155" stroke="#475569" strokeWidth="2.5" />
        {/* 4 empty dashed pit bays */}
        {[0, 1, 2, 3].map((i) => (
          <g key={`q4-empty-${i}`}>
            <rect
              x={438 + i * 68}
              y="256"
              width="60"
              height="44"
              rx="9"
              fill="#1e293b"
              stroke="#94a3b8"
              strokeWidth="2.2"
              strokeDasharray="6 5"
            />
            <line
              x1={450 + i * 68}
              y1="278"
              x2={486 + i * 68}
              y2="278"
              stroke="#64748b"
              strokeWidth="2.5"
              strokeDasharray="4 4"
            />
          </g>
        ))}
        {/* Exiting speed puffs at far right */}
        <path d="M718 268 Q736 262 752 268" fill="none" stroke="#fde047" strokeWidth="3" strokeDasharray="5 4" />
        <path d="M722 284 Q742 278 758 284" fill="none" stroke="#fb923c" strokeWidth="3" strokeDasharray="5 4" />
        <polygon points="764,284 752,277 752,291" fill="#fb923c" />

        {isRevealed('u8-sub-all-zero') && !preview && (
          <g data-testid="atlas-reveal-u8-sub-all-zero">
            <rect x="530" y="302" width="114" height="26" rx="10" fill="#f97316" />
            <text
              x="587"
              y="321"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="19"
              fontWeight="800"
              className="font-clock-num"
            >
              4 - 4 = 0
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}
