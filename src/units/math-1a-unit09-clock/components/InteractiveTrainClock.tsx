import { useId } from 'react';
import { getClockAngles, type ClockTime } from '../engine/clockEngine';

export type ClockHintMode = 'none' | 'half_next_hour' | 'hand_pulse';

export interface InteractiveTrainClockProps {
  time: ClockTime;
  sizeClass?: string;
  hintMode?: ClockHintMode;
  /** Optional tap-a-hand interaction for Stage 1 Q1 (no nested <button>) */
  onPickHand?: (hand: 'hour' | 'minute') => void;
  highlightedHand?: 'hour' | 'minute' | null;
  testId?: string;
}

const CENTER = 160;

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function describeSectorPath(
  cx: number,
  cy: number,
  radius: number,
  startDeg: number,
  endDeg: number,
): string {
  const start = polarToCartesian(cx, cy, radius, startDeg);
  const end = polarToCartesian(cx, cy, radius, endDeg);
  const largeArcFlag = endDeg - startDeg <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
}

function describeArcPath(
  cx: number,
  cy: number,
  radius: number,
  startDeg: number,
  endDeg: number,
): string {
  const start = polarToCartesian(cx, cy, radius, startDeg);
  const end = polarToCartesian(cx, cy, radius, endDeg);
  const largeArcFlag = endDeg - startDeg <= 180 ? '0' : '1';
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

/**
 * Shared pure-vector railway station clock (`viewBox="0 0 320 320"`).
 * - Uses React `useId()` to isolate all SVG `<defs>` IDs
 * - Strictly ZERO `<title>` tooltips
 * - Half-hour short hand sits precisely halfway between `hour` and `(hour % 12) + 1`
 */
export function InteractiveTrainClock({
  time,
  sizeClass = 'w-[250px] h-[250px] lg:w-[292px] lg:h-[292px]',
  hintMode = 'none',
  onPickHand,
  highlightedHand = null,
  testId = 'interactive-train-clock',
}: InteractiveTrainClockProps) {
  const uid = useId().replace(/:/g, '');
  const rimGradId = `rim-${uid}`;
  const faceGradId = `face-${uid}`;
  const brassGradId = `brass-${uid}`;
  const arcGradId = `arc-${uid}`;

  const { hourDeg, minuteDeg } = getClockAngles(time);

  // Amber sector between `hour` and `hour + 1` shown ONLY when half_next_hour hint is triggered
  const startSectorDeg = (time.hour % 12) * 30;
  const endSectorDeg = startSectorDeg + 30;
  const showHalfSector = hintMode === 'half_next_hour' && time.minute === 30;
  const showHandPulse = hintMode === 'hand_pulse';

  const numbers = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;

  return (
    <svg
      viewBox="0 0 320 320"
      className={`${sizeClass} shrink-0 select-none overflow-visible`}
      role="img"
      aria-label="火車站時鐘"
      data-testid={testId}
      data-hour-deg={hourDeg}
      data-minute-deg={minuteDeg}
    >
      <defs>
        <linearGradient id={rimGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="48%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
        <radialGradient id={faceGradId} cx="45%" cy="38%" r="65%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="78%" stopColor="#fffbeb" />
          <stop offset="100%" stopColor="#fef3c7" />
        </radialGradient>
        <radialGradient id={brassGradId} cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="55%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#78350f" />
        </radialGradient>
        <linearGradient id={arcGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.22" />
        </linearGradient>
      </defs>

      {/* Top station bell hanger decorative ears */}
      <rect x="138" y="4" width="44" height="16" rx="8" fill={`url(#${rimGradId})`} />
      <circle cx="160" cy="11" r="4" fill="#fef3c7" />

      {/* Outer brass station rim */}
      <circle
        cx={CENTER}
        cy={CENTER}
        r="146"
        fill={`url(#${rimGradId})`}
        stroke="#78350f"
        strokeWidth="3"
      />
      {/* Inner recessed cream clock face */}
      <circle
        cx={CENTER}
        cy={CENTER}
        r="134"
        fill={`url(#${faceGradId})`}
        stroke="#fde68a"
        strokeWidth="3"
      />

      {/* Subtle railway inner ring */}
      <circle
        cx={CENTER}
        cy={CENTER}
        r="122"
        fill="none"
        stroke="#fcd34d"
        strokeWidth="1.5"
        strokeDasharray="3 5"
      />

      {/* Misconception Guide Overlay: soft amber half-hour wedge (hidden before wrong answer) */}
      {showHalfSector && (
        <g data-testid="clock-half-sector-hint">
          <path
            d={describeSectorPath(CENTER, CENTER, 126, startSectorDeg, endSectorDeg)}
            fill={`url(#${arcGradId})`}
          />
          <path
            d={describeArcPath(CENTER, CENTER, 122, startSectorDeg, endSectorDeg)}
            fill="none"
            stroke="#d97706"
            strokeWidth="7"
            strokeLinecap="round"
          />
          {(() => {
            const startDot = polarToCartesian(CENTER, CENTER, 122, startSectorDeg);
            return <circle cx={startDot.x} cy={startDot.y} r="6" fill="#ea580c" />;
          })()}
        </g>
      )}

      {/* 12 Main hour ticks (12/3/6/9 emphasized) */}
      {numbers.map((num, idx) => {
        const deg = idx * 30;
        const isCardinal = num % 3 === 0;
        const outer = polarToCartesian(CENTER, CENTER, 130, deg);
        const inner = polarToCartesian(CENTER, CENTER, isCardinal ? 117 : 121, deg);
        return (
          <line
            key={`tick-${num}`}
            x1={inner.x}
            y1={inner.y}
            x2={outer.x}
            y2={outer.y}
            stroke={isCardinal ? '#92400e' : '#b45309'}
            strokeWidth={isCardinal ? 5.5 : 3}
            strokeLinecap="round"
          />
        );
      })}

      {/* 12 Large crisp numerals inside the ticks */}
      {numbers.map((num, idx) => {
        const deg = idx * 30;
        const pos = polarToCartesian(CENTER, CENTER, 99, deg);
        const isCardinal = num % 3 === 0;
        return (
          <text
            key={`num-${num}`}
            x={pos.x}
            y={pos.y}
            textAnchor="middle"
            dominantBaseline="central"
            className="font-clock-num font-extrabold"
            fontSize={isCardinal ? 27 : 23}
            fill={num === 12 || num === 6 ? '#1e3a8a' : '#1e293b'}
          >
            {num}
          </text>
        );
      })}

      {/* Long Hand (Minute Hand — sleek deep ocean blue pointing cleanly toward 12 or 6 without touching numerals) */}
      <g
        transform={`rotate(${minuteDeg} ${CENTER} ${CENTER})`}
        data-testid="clock-minute-hand"
        className={`${showHandPulse ? 'animate-hand-pulse-minute' : ''} ${
          onPickHand ? 'cursor-pointer' : ''
        }`}
        onClick={onPickHand ? () => onPickHand('minute') : undefined}
        style={{ transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)' }}
      >
        {/* Invisible wide touch hit area for Stage 1 direct tap */}
        {onPickHand && (
          <line
            x1={CENTER}
            y1={CENTER + 16}
            x2={CENTER}
            y2={CENTER - 86}
            stroke="transparent"
            strokeWidth="40"
            strokeLinecap="round"
          />
        )}
        {highlightedHand === 'minute' && (
          <line
            x1={CENTER}
            y1={CENTER + 12}
            x2={CENTER}
            y2={CENTER - 82}
            stroke="#93c5fd"
            strokeWidth="16"
            strokeLinecap="round"
            opacity="0.7"
          />
        )}
        <line
          x1={CENTER}
          y1={CENTER + 14}
          x2={CENTER}
          y2={CENTER - 73}
          stroke="#1d4ed8"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <polygon
          points={`${CENTER},${CENTER - 84} ${CENTER - 6.5},${CENTER - 70} ${CENTER + 6.5},${CENTER - 70}`}
          fill="#1d4ed8"
        />
      </g>

      {/* Short Hand (Hour Hand — chunky warm orange-red, clearly shorter than minute hand) */}
      <g
        transform={`rotate(${hourDeg} ${CENTER} ${CENTER})`}
        data-testid="clock-hour-hand"
        className={`${showHandPulse ? 'animate-hand-pulse-hour' : ''} ${
          onPickHand ? 'cursor-pointer' : ''
        }`}
        onClick={onPickHand ? () => onPickHand('hour') : undefined}
        style={{ transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)' }}
      >
        {onPickHand && (
          <line
            x1={CENTER}
            y1={CENTER + 10}
            x2={CENTER}
            y2={CENTER - 60}
            stroke="transparent"
            strokeWidth="44"
            strokeLinecap="round"
          />
        )}
        {highlightedHand === 'hour' && (
          <line
            x1={CENTER}
            y1={CENTER + 8}
            x2={CENTER}
            y2={CENTER - 56}
            stroke="#fdba74"
            strokeWidth="20"
            strokeLinecap="round"
            opacity="0.75"
          />
        )}
        <line
          x1={CENTER}
          y1={CENTER + 10}
          x2={CENTER}
          y2={CENTER - 54}
          stroke="#dc2626"
          strokeWidth="13"
          strokeLinecap="round"
        />
        <line
          x1={CENTER}
          y1={CENTER + 5}
          x2={CENTER}
          y2={CENTER - 51}
          stroke="#f97316"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>

      {/* Brass center hub cap */}
      <circle
        cx={CENTER}
        cy={CENTER}
        r="12"
        fill={`url(#${brassGradId})`}
        stroke="#78350f"
        strokeWidth="2.5"
      />
      <circle cx={CENTER - 3} cy={CENTER - 3} r="3" fill="#fef3c7" opacity="0.85" />
    </svg>
  );
}
