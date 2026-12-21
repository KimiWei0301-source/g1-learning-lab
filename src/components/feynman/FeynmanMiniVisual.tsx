import { useId } from 'react';
import type { FeynmanMissionId } from './feynmanEngine';

export interface FeynmanMiniVisualProps {
  missionId: FeynmanMissionId;
  step?: 1 | 2 | 3;
  className?: string;
}

function EggShape({
  cx,
  cy,
  rx = 12,
  ry = 15,
  fill,
  stroke,
  spot,
}: {
  cx: number;
  cy: number;
  rx?: number;
  ry?: number;
  fill: string;
  stroke: string;
  spot: string;
}) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={fill} stroke={stroke} strokeWidth="2.2" />
      <circle cx={cx - rx * 0.28} cy={cy - ry * 0.2} r={rx * 0.22} fill={spot} opacity="0.72" />
      <circle cx={cx + rx * 0.26} cy={cy + ry * 0.18} r={rx * 0.17} fill={spot} opacity="0.65" />
      <ellipse cx={cx - rx * 0.25} cy={cy - ry * 0.42} rx={rx * 0.18} ry={ry * 0.12} fill="#ffffff" opacity="0.75" />
    </g>
  );
}

function MiniBaseball({
  cx,
  cy,
  r = 12,
  fill,
  stroke,
  seam,
}: {
  cx: number;
  cy: number;
  r?: number;
  fill: string;
  stroke: string;
  seam: string;
}) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth="2" />
      <path
        d={`M ${cx - r * 0.45} ${cy - r * 0.65} Q ${cx - r * 0.12} ${cy} ${cx - r * 0.45} ${cy + r * 0.65}`}
        fill="none"
        stroke={seam}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d={`M ${cx + r * 0.45} ${cy - r * 0.65} Q ${cx + r * 0.12} ${cy} ${cx + r * 0.45} ${cy + r * 0.65}`}
        fill="none"
        stroke={seam}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </g>
  );
}

function MiniRaceCar({ x, y, fill }: { x: number; y: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="2" y="10" width="38" height="12" rx="5" fill={fill} stroke="#991b1b" strokeWidth="1.8" />
      <path d="M 11 10 L 16 4 L 28 4 L 33 10 Z" fill="#fecaca" stroke="#991b1b" strokeWidth="1.5" />
      <circle cx="11" cy="23" r="4.2" fill="#0f172a" />
      <circle cx="11" cy="23" r="1.6" fill="#cbd5e1" />
      <circle cx="31" cy="23" r="4.2" fill="#0f172a" />
      <circle cx="31" cy="23" r="1.6" fill="#cbd5e1" />
    </g>
  );
}

function MiniClockFace({
  hourAngleDeg,
  minuteAngleDeg,
  wedgeStartDeg,
  wedgeEndDeg,
  showWedge,
  showHalfShade,
  highlightNums,
  faceGradId,
}: {
  hourAngleDeg: number;
  minuteAngleDeg: number;
  wedgeStartDeg: number;
  wedgeEndDeg: number;
  showWedge: boolean;
  showHalfShade: boolean;
  highlightNums: readonly number[];
  faceGradId: string;
}) {
  const cx = 140;
  const cy = 90;
  const r = 70;
  const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const hx = cx + Math.cos(rad(hourAngleDeg)) * (r * 0.48);
  const hy = cy + Math.sin(rad(hourAngleDeg)) * (r * 0.48);
  const mx = cx + Math.cos(rad(minuteAngleDeg)) * (r * 0.66);
  const my = cy + Math.sin(rad(minuteAngleDeg)) * (r * 0.66);

  const w1x = cx + Math.cos(rad(wedgeStartDeg)) * (r * 0.88);
  const w1y = cy + Math.sin(rad(wedgeStartDeg)) * (r * 0.88);
  const w2x = cx + Math.cos(rad(wedgeEndDeg)) * (r * 0.88);
  const w2y = cy + Math.sin(rad(wedgeEndDeg)) * (r * 0.88);

  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 7} fill="#d97706" />
      <circle cx={cx} cy={cy} r={r} fill={`url(#${faceGradId})`} stroke="#f59e0b" strokeWidth="2.6" />

      {showHalfShade && (
        <path
          d={`M ${cx} ${cy} L ${cx} ${cy - r + 4} A ${r - 4} ${r - 4} 0 0 1 ${cx} ${cy + r - 4} Z`}
          fill="#bae6fd"
          opacity="0.45"
        />
      )}

      {showWedge && (
        <path
          d={`M ${cx} ${cy} L ${w1x} ${w1y} A ${r * 0.88} ${r * 0.88} 0 0 1 ${w2x} ${w2y} Z`}
          fill="#fde047"
          opacity="0.65"
          stroke="#ea580c"
          strokeWidth="2"
        />
      )}

      {/* 12 Hour Numbers */}
      {Array.from({ length: 12 }).map((_, idx) => {
        const num = idx === 0 ? 12 : idx;
        const a = rad(idx * 30);
        const nx = cx + Math.cos(a) * (r * 0.77);
        const ny = cy + Math.sin(a) * (r * 0.77);
        const isHi = highlightNums.includes(num);
        return (
          <g key={`clk-num-${num}`}>
            {isHi && (
              <circle
                cx={nx}
                cy={ny}
                r="11.5"
                fill={num === 6 ? '#dbeafe' : '#fef3c7'}
                stroke={num === 6 ? '#2563eb' : '#ea580c'}
                strokeWidth="1.8"
              />
            )}
            <text
              x={nx}
              y={ny + 4.5}
              textAnchor="middle"
              className="font-clock-num"
              fontSize={isHi ? '14' : '12'}
              fontWeight={isHi ? '900' : '700'}
              fill={num === 6 && isHi ? '#1d4ed8' : isHi ? '#c2410c' : '#334155'}
            >
              {num}
            </text>
          </g>
        );
      })}

      {/* Long blue minute hand */}
      <line
        x1={cx}
        y1={cy}
        x2={mx}
        y2={my}
        stroke="#1d4ed8"
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      {/* Short thick orange hour hand */}
      <line
        x1={cx}
        y1={cy}
        x2={hx}
        y2={hy}
        stroke="#ea580c"
        strokeWidth="6.8"
        strokeLinecap="round"
      />
      <circle cx={cx} cy={cy} r="5.5" fill="#0f172a" />
      <circle cx={cx} cy={cy} r="2.2" fill="#fef08a" />
    </g>
  );
}

/**
 * Pure-vector visual illustrations for all 8 Grade-1 StarFox Feynman Lab missions.
 * - Uses React useId() for every <defs> gradient ID.
 * - Strictly ZERO SVG <title> tooltips and ZERO answer-spoiler Hanzi labels.
 */
export function FeynmanMiniVisual({
  missionId,
  step = 1,
  className = 'w-full h-full',
}: FeynmanMiniVisualProps) {
  const uid = useId().replace(/:/g, '');
  const greenEggGrad = `fm-gegg-${uid}`;
  const amberEggGrad = `fm-aegg-${uid}`;
  const squareGrad = `fm-sq-${uid}`;
  const canGrad = `fm-can-${uid}`;
  const clockFaceGrad = `fm-clk-${uid}`;
  const carGrad = `fm-car-${uid}`;

  const showCue = step >= 2;

  return (
    <svg
      viewBox="0 0 280 180"
      className={`${className} select-none block`}
      aria-hidden="true"
      data-testid={`feynman-visual-${missionId}`}
    >
      <defs>
        <radialGradient id={greenEggGrad} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#bbf7d0" />
          <stop offset="65%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#059669" />
        </radialGradient>
        <radialGradient id={amberEggGrad} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="62%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#ea580c" />
        </radialGradient>
        <linearGradient id={squareGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#4f46e5" />
        </linearGradient>
        <linearGradient id={canGrad} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#67e8f9" />
          <stop offset="50%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#0e7490" />
        </linearGradient>
        <radialGradient id={clockFaceGrad} cx="50%" cy="42%" r="60%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#fffbeb" />
        </radialGradient>
        <linearGradient id={carGrad} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f87171" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>
      </defs>

      {missionId === 'math-u6-add-zero' && (
        <g>
          {/* Left Nest: 6 Green Dino Eggs */}
          <rect
            x="16"
            y="34"
            width="126"
            height="112"
            rx="22"
            fill="#f0fdf4"
            stroke={showCue ? '#10b981' : '#86efac'}
            strokeWidth={showCue ? 4 : 2.5}
          />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <EggShape
              key={`az-egg-${i}`}
              cx={44 + (i % 3) * 35}
              cy={68 + Math.floor(i / 3) * 44}
              fill={`url(#${greenEggGrad})`}
              stroke="#047857"
              spot="#a7f3d0"
            />
          ))}
          {/* Plus Sign */}
          <text
            x="164"
            y="102"
            textAnchor="middle"
            className="font-clock-num"
            fontSize="36"
            fontWeight="900"
            fill="#d97706"
          >
            +
          </text>
          {/* Right Empty Nest (0) */}
          <rect
            x="186"
            y="48"
            width="78"
            height="84"
            rx="22"
            fill="#fffbeb"
            stroke="#f59e0b"
            strokeWidth="3"
            strokeDasharray="7 5"
          />
          <text
            x="225"
            y="104"
            textAnchor="middle"
            className="font-clock-num"
            fontSize="40"
            fontWeight="900"
            fill="#b45309"
          >
            0
          </text>
        </g>
      )}

      {missionId === 'math-u6-commutative' && (
        <g>
          {/* Top row: 3 green + 5 orange */}
          <rect x="14" y="20" width="252" height="54" rx="16" fill="#f0fdf4" stroke="#86efac" strokeWidth="2.5" />
          {[0, 1, 2].map((i) => (
            <EggShape
              key={`cm-t-g-${i}`}
              cx={34 + i * 28}
              cy={47}
              rx={10}
              ry={13}
              fill={`url(#${greenEggGrad})`}
              stroke="#047857"
              spot="#a7f3d0"
            />
          ))}
          <text x="111" y="54" textAnchor="middle" className="font-clock-num" fontSize="22" fontWeight="900" fill="#d97706">
            +
          </text>
          {[0, 1, 2, 3, 4].map((i) => (
            <EggShape
              key={`cm-t-o-${i}`}
              cx={134 + i * 28}
              cy={47}
              rx={10}
              ry={13}
              fill={`url(#${amberEggGrad})`}
              stroke="#c2410c"
              spot="#fef08a"
            />
          ))}

          {/* Double swap arrow indicator */}
          <path
            d="M 118 82 L 118 98 M 112 92 L 118 98 L 124 92 M 162 98 L 162 82 M 156 88 L 162 82 L 168 88"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Bottom row: 5 orange + 3 green */}
          <rect
            x="14"
            y="106"
            width="252"
            height="54"
            rx="16"
            fill="#fffbeb"
            stroke={showCue ? '#f59e0b' : '#fcd34d'}
            strokeWidth={showCue ? 3.5 : 2.5}
          />
          {[0, 1, 2, 3, 4].map((i) => (
            <EggShape
              key={`cm-b-o-${i}`}
              cx={34 + i * 28}
              cy={133}
              rx={10}
              ry={13}
              fill={`url(#${amberEggGrad})`}
              stroke="#c2410c"
              spot="#fef08a"
            />
          ))}
          <text x="169" y="140" textAnchor="middle" className="font-clock-num" fontSize="22" fontWeight="900" fill="#d97706">
            +
          </text>
          {[0, 1, 2].map((i) => (
            <EggShape
              key={`cm-b-g-${i}`}
              cx={192 + i * 28}
              cy={133}
              rx={10}
              ry={13}
              fill={`url(#${greenEggGrad})`}
              stroke="#047857"
              spot="#a7f3d0"
            />
          ))}
        </g>
      )}

      {missionId === 'math-u7-rotated-square' && (
        <g>
          {/* Subtle upright ghost reference on Step 2 & 3 */}
          {showCue && (
            <rect
              x="98"
              y="48"
              width="84"
              height="84"
              rx="4"
              fill="#e0e7ff"
              fillOpacity="0.45"
              stroke="#6366f1"
              strokeWidth="2.8"
              strokeDasharray="6 5"
            />
          )}
          {/* Rotated 45-degree square */}
          <g transform="rotate(45 140 90)">
            <rect
              x="98"
              y="48"
              width="84"
              height="84"
              rx="4"
              fill={`url(#${squareGrad})`}
              stroke="#312e81"
              strokeWidth="3.5"
            />
            {/* Equal-side tick marks */}
            <line x1="140" y1="43" x2="140" y2="53" stroke="#fde047" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="140" y1="127" x2="140" y2="137" stroke="#fde047" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="93" y1="90" x2="103" y2="90" stroke="#fde047" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="177" y1="90" x2="187" y2="90" stroke="#fde047" strokeWidth="3.2" strokeLinecap="round" />
          </g>
          {/* Curved rotation arrows */}
          <path
            d="M 62 72 A 84 84 0 0 1 88 32"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray="5 4"
          />
          <polyline
            points="78,30 89,31 86,42"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 218 108 A 84 84 0 0 1 192 148"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray="5 4"
          />
          <polyline
            points="202,150 191,149 194,138"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {missionId === 'math-u7-can-stack' && (
        <g>
          {/* Left panel: Lying can rolling down gentle slope */}
          <rect x="12" y="16" width="122" height="148" rx="18" fill="#fefce8" stroke="#fde047" strokeWidth="2.5" />
          <polygon points="22,148 22,110 124,148" fill="#fed7aa" stroke="#ea580c" strokeWidth="2.2" />
          <g transform="rotate(20 74 102)">
            <rect x="48" y="84" width="46" height="32" rx="6" fill={`url(#${canGrad})`} stroke="#0e7490" strokeWidth="2.4" />
            <ellipse cx="94" cy="100" rx="8" ry="16" fill="#cffafe" stroke="#0e7490" strokeWidth="2.4" />
          </g>
          {/* Motion arcs */}
          <path d="M 96 64 Q 114 68 118 84" fill="none" stroke="#ea580c" strokeWidth="2.8" strokeLinecap="round" strokeDasharray="4 4" />

          {/* Right panel: Upright cans stacked flat-on-flat */}
          <rect
            x="146"
            y="16"
            width="122"
            height="148"
            rx="18"
            fill="#eef2ff"
            stroke={showCue ? '#4f46e5' : '#a5b4fc'}
            strokeWidth={showCue ? 3.5 : 2.5}
          />
          {/* Table floor */}
          <line x1="160" y1="148" x2="254" y2="148" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
          {/* Bottom standing can */}
          <rect x="184" y="96" width="46" height="50" rx="5" fill={`url(#${canGrad})`} stroke="#0e7490" strokeWidth="2.4" />
          <ellipse cx="207" cy="96" rx="23" ry="7" fill="#cffafe" stroke="#0e7490" strokeWidth="2.4" />
          {/* Top standing can */}
          <rect x="184" y="42" width="46" height="50" rx="5" fill={`url(#${canGrad})`} stroke="#0e7490" strokeWidth="2.4" />
          <ellipse cx="207" cy="42" rx="23" ry="7" fill="#cffafe" stroke="#0e7490" strokeWidth="2.4" />
          {/* Highlight flat contact plane */}
          {showCue && (
            <line x1="176" y1="96" x2="238" y2="96" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
          )}
        </g>
      )}

      {missionId === 'math-u8-more-keyword' && (
        <g>
          {/* 1-to-1 vertical pairing dashed lines for first 4 pairs */}
          {[0, 1, 2, 3].map((i) => (
            <line
              key={`pair-${i}`}
              x1={38 + i * 34}
              y1={56}
              x2={38 + i * 34}
              y2={122}
              stroke="#94a3b8"
              strokeWidth="2.5"
              strokeDasharray="5 4"
            />
          ))}

          {/* Extra 3 red balls dotted focus zone */}
          <rect
            x="156"
            y="28"
            width="112"
            height="56"
            rx="16"
            fill={showCue ? '#fef3c7' : '#fff1f2'}
            stroke={showCue ? '#f59e0b' : '#fda4af'}
            strokeWidth="2.8"
            strokeDasharray="6 4"
          />

          {/* Top Row: 7 Red Baseballs */}
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <MiniBaseball
              key={`rb-${i}`}
              cx={38 + i * 34}
              cy={56}
              fill="#ffe4e6"
              stroke="#e11d48"
              seam="#e11d48"
            />
          ))}

          {/* Bottom Row: 4 Blue Baseballs */}
          {[0, 1, 2, 3].map((i) => (
            <MiniBaseball
              key={`bb-${i}`}
              cx={38 + i * 34}
              cy={122}
              fill="#e0f2fe"
              stroke="#0284c7"
              seam="#0284c7"
            />
          ))}
        </g>
      )}

      {missionId === 'math-u8-sub-zero' && (
        <g>
          {/* Pit lane frame holding all 8 cars */}
          <rect
            x="14"
            y="22"
            width="196"
            height="136"
            rx="18"
            fill="#f8fafc"
            stroke={showCue ? '#10b981' : '#94a3b8'}
            strokeWidth={showCue ? 3.5 : 2.5}
          />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <g key={`car-${i}`}>
              <rect
                x={24 + (i % 4) * 45}
                y={36 + Math.floor(i / 4) * 58}
                width="42"
                height="44"
                rx="8"
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
              <MiniRaceCar
                x={24 + (i % 4) * 45}
                y={45 + Math.floor(i / 4) * 58}
                fill={`url(#${carGrad})`}
              />
            </g>
          ))}

          {/* Calm exit gate: 0 cars left */}
          <rect
            x="220"
            y="50"
            width="48"
            height="80"
            rx="14"
            fill="#fffbeb"
            stroke="#f59e0b"
            strokeWidth="2.8"
            strokeDasharray="6 4"
          />
          <text
            x="244"
            y="84"
            textAnchor="middle"
            className="font-clock-num"
            fontSize="24"
            fontWeight="900"
            fill="#b45309"
          >
            −0
          </text>
          <path
            d="M 232 106 L 256 106"
            stroke="#f59e0b"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      )}

      {missionId === 'math-u9-half-next-hour' && (
        <MiniClockFace
          hourAngleDeg={105}
          minuteAngleDeg={180}
          wedgeStartDeg={90}
          wedgeEndDeg={120}
          showWedge={showCue}
          showHalfShade={false}
          highlightNums={[3, 4, 6]}
          faceGradId={clockFaceGrad}
        />
      )}

      {missionId === 'math-u9-long-hand-six' && (
        <MiniClockFace
          hourAngleDeg={255}
          minuteAngleDeg={180}
          wedgeStartDeg={240}
          wedgeEndDeg={270}
          showWedge={showCue}
          showHalfShade={showCue}
          highlightNums={[8, 9, 6]}
          faceGradId={clockFaceGrad}
        />
      )}
    </svg>
  );
}
