import { useId } from 'react';
import type { AtlasSvgProps } from './AtlasU6DinoSvg';

function MiniClockFace({
  cx,
  cy,
  r = 52,
  hourAngleDeg,
  minuteAngleDeg,
  highlightHour = false,
  highlightMinute = false,
  highlight12 = false,
  highlight6 = false,
  showHalfShade = false,
  showThreeFourArc = false,
  faceGradId,
}: {
  cx: number;
  cy: number;
  r?: number;
  hourAngleDeg: number;
  minuteAngleDeg: number;
  highlightHour?: boolean;
  highlightMinute?: boolean;
  highlight12?: boolean;
  highlight6?: boolean;
  showHalfShade?: boolean;
  showThreeFourArc?: boolean;
  faceGradId: string;
}) {
  const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const hx = cx + Math.cos(rad(hourAngleDeg)) * (r * 0.48);
  const hy = cy + Math.sin(rad(hourAngleDeg)) * (r * 0.48);
  const mx = cx + Math.cos(rad(minuteAngleDeg)) * (r * 0.62);
  const my = cy + Math.sin(rad(minuteAngleDeg)) * (r * 0.62);

  // Sector between 3 (90 deg) and 4 (120 deg)
  const p3x = cx + Math.cos(rad(90)) * (r * 0.86);
  const p3y = cy + Math.sin(rad(90)) * (r * 0.86);
  const p4x = cx + Math.cos(rad(120)) * (r * 0.86);
  const p4y = cy + Math.sin(rad(120)) * (r * 0.86);

  return (
    <g>
      {/* Outer station bezel */}
      <circle cx={cx} cy={cy} r={r + 5} fill="#d97706" />
      <circle cx={cx} cy={cy} r={r} fill={`url(#${faceGradId})`} stroke="#f59e0b" strokeWidth="2.5" />

      {/* Half-clock shading from 12 to 6 */}
      {showHalfShade && (
        <path
          d={`M ${cx} ${cy} L ${cx} ${cy - r + 4} A ${r - 4} ${r - 4} 0 0 1 ${cx} ${cy + r - 4} Z`}
          fill="#bae6fd"
          opacity="0.45"
        />
      )}

      {/* Glowing amber sector wedge between 3 and 4 */}
      {showThreeFourArc && (
        <path
          d={`M ${cx} ${cy} L ${p3x} ${p3y} A ${r * 0.86} ${r * 0.86} 0 0 1 ${p4x} ${p4y} Z`}
          fill="#fbbf24"
          opacity="0.65"
          stroke="#ea580c"
          strokeWidth="2"
        />
      )}

      {/* 12 hour tick marks */}
      {Array.from({ length: 12 }).map((_, idx) => {
        const a = rad(idx * 30);
        const major = idx % 3 === 0;
        const inner = r * (major ? 0.86 : 0.91);
        const outer = r * 0.96;
        return (
          <line
            key={`tick-${idx}`}
            x1={cx + Math.cos(a) * inner}
            y1={cy + Math.sin(a) * inner}
            x2={cx + Math.cos(a) * outer}
            y2={cy + Math.sin(a) * outer}
            stroke={major ? '#0f172a' : '#94a3b8'}
            strokeWidth={major ? 2.2 : 1.4}
            strokeLinecap="round"
          />
        );
      })}

      {/* Long blue minute hand */}
      <g className={highlightMinute ? 'animate-hand-pulse-minute' : ''}>
        <line
          x1={cx}
          y1={cy}
          x2={mx}
          y2={my}
          stroke={highlightMinute ? '#1d4ed8' : '#64748b'}
          strokeWidth={highlightMinute ? 4.6 : 3.2}
          strokeLinecap="round"
        />
      </g>

      {/* Short thick orange hour hand */}
      <g className={highlightHour ? 'animate-hand-pulse-hour' : ''}>
        {highlightHour && (
          <line
            x1={cx}
            y1={cy}
            x2={hx}
            y2={hy}
            stroke="#fde047"
            strokeWidth="12"
            strokeLinecap="round"
            opacity="0.7"
          />
        )}
        <line
          x1={cx}
          y1={cy}
          x2={hx}
          y2={hy}
          stroke="#ea580c"
          strokeWidth={highlightHour ? 7.5 : 6.2}
          strokeLinecap="round"
        />
      </g>

      {/* Highlight rings on 12 or 6 drawn cleanly around numbers */}
      {highlight12 && (
        <circle cx={cx} cy={cy - r * 0.72} r="12" fill="#dbeafe" stroke="#2563eb" strokeWidth="2.4" />
      )}
      {highlight6 && (
        <circle cx={cx} cy={cy + r * 0.72} r="12" fill="#dbeafe" stroke="#2563eb" strokeWidth="2.4" />
      )}

      {/* Basic clock dial numbers (pure clock face markings, cleanly unobstructed) */}
      <text x={cx} y={cy - r * 0.72 + 5} textAnchor="middle" fontSize="13.5" fontWeight="800" fill={highlight12 ? '#1d4ed8' : '#0f172a'} className="font-clock-num">
        12
      </text>
      <text x={cx + r * 0.72} y={cy + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f172a" className="font-clock-num">
        3
      </text>
      <text x={cx} y={cy + r * 0.72 + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill={highlight6 ? '#1d4ed8' : '#0f172a'} className="font-clock-num">
        6
      </text>
      <text x={cx - r * 0.72} y={cy + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f172a" className="font-clock-num">
        9
      </text>
      {showThreeFourArc && (
        <text
          x={cx + Math.cos(rad(120)) * (r * 0.72)}
          y={cy + Math.sin(rad(120)) * (r * 0.72) + 5}
          textAnchor="middle"
          fontSize="13.5"
          fontWeight="800"
          fill="#b45309"
          className="font-clock-num"
        >
          4
        </text>
      )}

      {/* Center pin */}
      <circle cx={cx} cy={cy} r="5.5" fill="#0f172a" stroke="#ffffff" strokeWidth="2" />
    </g>
  );
}

/**
 * U9 Pre-Exam Visual Memory Atlas: O'clock & Half-Hour Clock Tower (viewBox="0 0 800 420")
 * - Strictly Grade-1 scope ONLY (o'clock & half-hour; ZERO Grade-2 minute-reading terminology)
 * - Strict anti-spoiler in puzzle mode: hides all Chinese answer tags & digital time badges on unsolved slots,
 *   retaining only basic analog clock markings and glowing hands/arc visual cues
 * - Uses useId() isolated <defs> and ZERO <title> tooltips
 */
export function AtlasU9ClockSvg({
  mode,
  activeSlotId = null,
  solvedSlotIds = [],
  preview = false,
  className = 'w-full h-full',
}: AtlasSvgProps) {
  const uid = useId().replace(/:/g, '');
  const cardBgGrad = `u9-card-bg-${uid}`;
  const clockFaceGrad = `u9-face-${uid}`;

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
      aria-label="U9 整點與半點鐘樓圖"
      data-testid="atlas-svg-math-u9-clock-station"
    >
      <defs>
        <linearGradient id={cardBgGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="100%" stopColor="#f0f9ff" />
        </linearGradient>
        <radialGradient id={clockFaceGrad} cx="42%" cy="35%" r="68%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#fef3c7" />
        </radialGradient>
      </defs>

      {/* ==================== Q1: u9-short-hand (Thick orange short hand glowing) ==================== */}
      <g data-slot-visual="u9-short-hand">
        <rect
          x="10"
          y="8"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${cardBgGrad})`}
          stroke={cardStroke('u9-short-hand')}
          strokeWidth={isHighlighted('u9-short-hand') ? 4.5 : 2.5}
        />
        <MiniClockFace
          cx={170}
          cy={78}
          r={52}
          hourAngleDeg={90}
          minuteAngleDeg={0}
          highlightHour
          faceGradId={clockFaceGrad}
        />
        {/* Visual callout arrow pointing to short orange hand */}
        <path d="M276 78 L236 78" stroke="#ea580c" strokeWidth="4.5" strokeLinecap="round" />
        <polygon points="228,78 242,70 242,86" fill="#ea580c" />
        <circle cx="298" cy="78" r="20" fill="#ffedd5" stroke="#ea580c" strokeWidth="3" />
        <line x1="288" y1="78" x2="308" y2="78" stroke="#ea580c" strokeWidth="7" strokeLinecap="round" />

        {isRevealed('u9-short-hand') && !preview && (
          <path
            d="M342 36 L346 46 L357 48 L349 55 L351 66 L342 60 L333 66 L335 55 L327 48 L338 46 Z"
            fill="#f59e0b"
            data-testid="atlas-reveal-u9-short-hand"
          />
        )}
      </g>

      {/* ==================== Q2: u9-oclock-12 (3:00 clock face, long hand on glowing 12) ==================== */}
      <g data-slot-visual="u9-oclock-12">
        <rect
          x="406"
          y="8"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${cardBgGrad})`}
          stroke={cardStroke('u9-oclock-12')}
          strokeWidth={isHighlighted('u9-oclock-12') ? 4.5 : 2.5}
        />
        <MiniClockFace
          cx={560}
          cy={78}
          r={52}
          hourAngleDeg={90}
          minuteAngleDeg={0}
          highlightMinute
          highlight12
          faceGradId={clockFaceGrad}
        />
        {/* Upward alignment cue beside 12 */}
        <path d="M642 42 L612 42" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
        <polygon points="604,42 616,35 616,49" fill="#2563eb" />
        <circle cx="664" cy="42" r="18" fill="#dbeafe" stroke="#2563eb" strokeWidth="2.8" />
        <text x="664" y="48" textAnchor="middle" fontSize="18" fontWeight="800" fill="#1d4ed8" className="font-clock-num">
          12
        </text>

        {isRevealed('u9-oclock-12') && !preview && (
          <g data-testid="atlas-reveal-u9-oclock-12">
            <rect x="644" y="82" width="96" height="38" rx="12" fill="#2563eb" />
            <text
              x="692"
              y="109"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="24"
              fontWeight="800"
              className="font-clock-num"
            >
              3:00
            </text>
          </g>
        )}
      </g>

      {/* ==================== Q3: u9-half-6 (Long hand pointing to 6 glowing + half shade) ==================== */}
      <g data-slot-visual="u9-half-6">
        <rect
          x="10"
          y="214"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${cardBgGrad})`}
          stroke={cardStroke('u9-half-6')}
          strokeWidth={isHighlighted('u9-half-6') ? 4.5 : 2.5}
        />
        <MiniClockFace
          cx={170}
          cy={284}
          r={52}
          hourAngleDeg={105}
          minuteAngleDeg={180}
          highlightMinute
          highlight6
          showHalfShade
          faceGradId={clockFaceGrad}
        />
        {/* Callout arrow pointing to glowing 6 */}
        <path d="M254 320 L214 320" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
        <polygon points="206,320 218,313 218,327" fill="#2563eb" />
        <circle cx="276" cy="320" r="18" fill="#dbeafe" stroke="#2563eb" strokeWidth="2.8" />
        <text x="276" y="326" textAnchor="middle" fontSize="19" fontWeight="800" fill="#1d4ed8" className="font-clock-num">
          6
        </text>

        {isRevealed('u9-half-6') && !preview && (
          <path
            d="M324 244 L329 255 L341 257 L332 265 L334 277 L324 271 L314 277 L316 265 L307 257 L319 255 Z"
            fill="#38bdf8"
            stroke="#0284c7"
            strokeWidth="1.6"
            data-testid="atlas-reveal-u9-half-6"
          />
        )}
      </g>

      {/* ==================== Q4: u9-past-3-before-4 (3:30 clock + amber 3-to-4 sector arc) ==================== */}
      <g data-slot-visual="u9-past-3-before-4">
        <rect
          x="406"
          y="214"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${cardBgGrad})`}
          stroke={cardStroke('u9-past-3-before-4')}
          strokeWidth={isHighlighted('u9-past-3-before-4') ? 4.5 : 2.5}
        />
        <MiniClockFace
          cx={560}
          cy={284}
          r={52}
          hourAngleDeg={105}
          minuteAngleDeg={180}
          highlightHour
          showThreeFourArc
          faceGradId={clockFaceGrad}
        />
        {/* Zoomed visual arc indicator from 3 to 4 */}
        <path
          d="M652 254 A48 48 0 0 1 676 312"
          fill="none"
          stroke="#f59e0b"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <circle cx="652" cy="254" r="13" fill="#ffedd5" stroke="#ea580c" strokeWidth="2.5" />
        <text x="652" y="259" textAnchor="middle" fontSize="14" fontWeight="800" fill="#c2410c" className="font-clock-num">
          3
        </text>
        <circle cx="676" cy="312" r="13" fill="#fef3c7" stroke="#d97706" strokeWidth="2.5" />
        <text x="676" y="317" textAnchor="middle" fontSize="14" fontWeight="800" fill="#b45309" className="font-clock-num">
          4
        </text>

        {isRevealed('u9-past-3-before-4') && !preview && (
          <g data-testid="atlas-reveal-u9-past-3-before-4">
            <rect x="696" y="266" width="84" height="38" rx="12" fill="#ea580c" />
            <text
              x="738"
              y="293"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="23"
              fontWeight="800"
              className="font-clock-num"
            >
              3:30
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}
