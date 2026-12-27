import { useId } from 'react';
import type { MathMockVisualKey } from './mathMockBank';
import type { MandarinMockVisualKey } from './mandarinMockBank';

export type MockExamVisualKey = MathMockVisualKey | MandarinMockVisualKey;

export interface MockExamMiniVisualProps {
  visualKey: MockExamVisualKey;
  questionId: string;
  className?: string;
}

/**
 * Reusable pure-vector golden trophy icon (aria-hidden, useId-isolated gradient, ZERO <title>).
 */
export function MockExamTrophySvg({ className = 'w-6 h-6' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const cupGrad = `trophy-cup-${uid}`;
  const baseGrad = `trophy-base-${uid}`;
  return (
    <svg
      viewBox="0 0 64 64"
      className={`${className} shrink-0 select-none`}
      aria-hidden="true"
      data-testid="mock-exam-trophy-svg"
    >
      <defs>
        <linearGradient id={cupGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id={baseGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
      </defs>
      {/* Handles */}
      <path
        d="M 18 16 C 8 16 8 32 19 32"
        fill="none"
        stroke="#d97706"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M 46 16 C 56 16 56 32 45 32"
        fill="none"
        stroke="#d97706"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Cup body */}
      <path
        d="M 17 11 L 47 11 L 44 30 C 43 38 37 42 32 42 C 27 42 21 38 20 30 Z"
        fill={`url(#${cupGrad})`}
        stroke="#b45309"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Star emblem */}
      <polygon
        points="32,17 34.4,22.2 40,22.8 35.8,26.6 37,32 32,29.1 27,32 28.2,26.6 24,22.8 29.6,22.2"
        fill="#fef9c3"
      />
      {/* Stem & base */}
      <rect x="28" y="42" width="8" height="9" rx="2" fill="#d97706" />
      <rect x="19" y="50" width="26" height="8" rx="3" fill={`url(#${baseGrad})`} />
      <rect x="23" y="52.5" width="18" height="3" rx="1.5" fill="#fde68a" opacity="0.8" />
    </svg>
  );
}

function MiniEgg({
  cx,
  cy,
  fill,
  stroke,
  spot,
}: {
  cx: number;
  cy: number;
  fill: string;
  stroke: string;
  spot: string;
}) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx="12" ry="15" fill={fill} stroke={stroke} strokeWidth="2.2" />
      <circle cx={cx - 3.5} cy={cy - 3} r="2.8" fill={spot} opacity="0.72" />
      <circle cx={cx + 3.2} cy={cy + 2.8} r="2.2" fill={spot} opacity="0.65" />
      <ellipse cx={cx - 3} cy={cy - 6} rx="2.3" ry="1.8" fill="#ffffff" opacity="0.78" />
    </g>
  );
}

function MiniBall({
  cx,
  cy,
  r = 11,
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
        d={`M ${cx - r * 0.45} ${cy - r * 0.62} Q ${cx - r * 0.12} ${cy} ${cx - r * 0.45} ${cy + r * 0.62}`}
        fill="none"
        stroke={seam}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d={`M ${cx + r * 0.45} ${cy - r * 0.62} Q ${cx + r * 0.12} ${cy} ${cx + r * 0.45} ${cy + r * 0.62}`}
        fill="none"
        stroke={seam}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </g>
  );
}

function MiniCar({ x, y, fill, departed = false }: { x: number; y: number; fill: string; departed?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={departed ? 0.42 : 1}>
      <rect
        x="2"
        y="10"
        width="34"
        height="11"
        rx="4.5"
        fill={fill}
        stroke="#991b1b"
        strokeWidth="1.8"
        strokeDasharray={departed ? '4 2' : undefined}
      />
      <path d="M 10 10 L 15 4 L 25 4 L 30 10 Z" fill="#fecaca" stroke="#991b1b" strokeWidth="1.4" />
      <circle cx="10" cy="22" r="3.8" fill="#0f172a" />
      <circle cx="28" cy="22" r="3.8" fill="#0f172a" />
      {departed && (
        <path
          d="M 38 15 L 48 15 M 44 11 L 48 15 L 44 19"
          fill="none"
          stroke="#d97706"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </g>
  );
}

function MiniTrainCar({ x, y, departed = false }: { x: number; y: number; departed?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={departed ? 0.42 : 1}>
      <rect
        x="2"
        y="6"
        width="34"
        height="16"
        rx="4"
        fill="#f97316"
        stroke="#9a3412"
        strokeWidth="1.8"
        strokeDasharray={departed ? '4 2' : undefined}
      />
      <rect x="7" y="9" width="8" height="6" rx="1.5" fill="#fef3c7" />
      <rect x="20" y="9" width="8" height="6" rx="1.5" fill="#fef3c7" />
      <circle cx="10" cy="24" r="3.6" fill="#0f172a" />
      <circle cx="28" cy="24" r="3.6" fill="#0f172a" />
    </g>
  );
}

function MiniGlove({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g transform={`translate(${cx - 11} ${cy - 11})`}>
      <path
        d="M 5 18 C 3 13 4 5 11 4 C 17 3 21 8 20 14 C 19 19 11 21 5 18 Z"
        fill="#d97706"
        stroke="#78350f"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="12" r="3.5" fill="#fef3c7" opacity="0.7" />
    </g>
  );
}

function AnalogClockFace({
  cx,
  cy,
  r,
  hour,
  minute,
  faceGradId,
  mystery = false,
}: {
  cx: number;
  cy: number;
  r: number;
  hour: number;
  minute: number;
  faceGradId: string;
  mystery?: boolean;
}) {
  const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const hourDeg = ((hour % 12) + minute / 60) * 30;
  const minDeg = minute * 6;
  const hx = cx + Math.cos(rad(hourDeg)) * (r * 0.48);
  const hy = cy + Math.sin(rad(hourDeg)) * (r * 0.48);
  const mx = cx + Math.cos(rad(minDeg)) * (r * 0.68);
  const my = cy + Math.sin(rad(minDeg)) * (r * 0.68);

  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 5} fill="#f59e0b" />
      <circle cx={cx} cy={cy} r={r} fill={`url(#${faceGradId})`} stroke="#b45309" strokeWidth="2.4" />
      {Array.from({ length: 12 }).map((_, i) => {
        const n = i + 1;
        const angle = rad(n * 30);
        const nx = cx + Math.cos(angle) * (r * 0.78);
        const ny = cy + Math.sin(angle) * (r * 0.78);
        return (
          <text
            key={n}
            x={nx}
            y={ny + 4.5}
            textAnchor="middle"
            className="font-clock-num"
            fontSize={r >= 60 ? '13' : '10.5'}
            fontWeight="800"
            fill="#1e293b"
          >
            {n}
          </text>
        );
      })}
      {mystery ? (
        <text
          x={cx}
          y={cy + 14}
          textAnchor="middle"
          className="font-clock-num"
          fontSize="38"
          fontWeight="900"
          fill="#d97706"
        >
          ?
        </text>
      ) : (
        <>
          <line
            x1={cx}
            y1={cy}
            x2={mx}
            y2={my}
            stroke="#2563eb"
            strokeWidth={r >= 60 ? '4.5' : '3.5'}
            strokeLinecap="round"
          />
          <line
            x1={cx}
            y1={cy}
            x2={hx}
            y2={hy}
            stroke="#ea580c"
            strokeWidth={r >= 60 ? '6.5' : '5'}
            strokeLinecap="round"
          />
          <circle cx={cx} cy={cy} r={r >= 60 ? '5.5' : '4.2'} fill="#0f172a" />
        </>
      )}
    </g>
  );
}

/**
 * Pure-vector spoiler-free illustrations covering all 24 Math and 28 Mandarin mock exam questions.
 * - Uses React useId() to isolate every <defs> gradient ID.
 * - Marked aria-hidden="true" with ZERO <title> tags and ZERO answer spoilers.
 */
export function MockExamMiniVisual({
  visualKey,
  questionId,
  className = 'w-full h-full',
}: MockExamMiniVisualProps) {
  const uid = useId().replace(/:/g, '');
  const bgGrad = `me-bg-${uid}`;
  const clockGrad = `me-clk-${uid}`;
  const skyGrad = `me-sky-${uid}`;
  const orbGrad = `me-orb-${uid}`;

  const renderTenFrame = (
    firstCount: number,
    secondCount: number,
    mode: 'eggs' | 'balls' | 'make10',
  ) => {
    const startX = 50;
    const startY = 38;
    const cellW = 44;
    const cellH = 48;
    return (
      <g>
        <rect
          x={startX - 8}
          y={startY - 8}
          width={cellW * 5 + 16}
          height={cellH * 2 + 16}
          rx="16"
          fill="#fffbeb"
          stroke="#d97706"
          strokeWidth="3"
        />
        {Array.from({ length: 10 }).map((_, idx) => {
          const row = Math.floor(idx / 5);
          const col = idx % 5;
          const x = startX + col * cellW;
          const y = startY + row * cellH;
          const cx = x + cellW / 2;
          const cy = y + cellH / 2;
          const isFirst = idx < firstCount;
          const isSecond = !isFirst && idx < firstCount + secondCount;
          return (
            <g key={idx}>
              <rect
                x={x + 2}
                y={y + 2}
                width={cellW - 4}
                height={cellH - 4}
                rx="8"
                fill={mode === 'make10' && !isFirst ? '#fef3c7' : '#ffffff'}
                stroke={mode === 'make10' && !isFirst ? '#f59e0b' : '#cbd5e1'}
                strokeWidth={mode === 'make10' && !isFirst ? '2.2' : '1.6'}
                strokeDasharray={mode === 'make10' && !isFirst ? '4 3' : undefined}
              />
              {isFirst &&
                (mode === 'balls' ? (
                  <MiniBall cx={cx} cy={cy} r={13} fill="#ef4444" stroke="#991b1b" seam="#ffffff" />
                ) : (
                  <MiniEgg cx={cx} cy={cy} fill="#4ade80" stroke="#15803d" spot="#166534" />
                ))}
              {isSecond &&
                (mode === 'balls' ? (
                  <MiniBall cx={cx} cy={cy} r={13} fill="#38bdf8" stroke="#0369a1" seam="#ffffff" />
                ) : (
                  <MiniEgg cx={cx} cy={cy} fill="#fb923c" stroke="#c2410c" spot="#9a3412" />
                ))}
              {mode === 'make10' && !isFirst && (
                <text
                  x={cx}
                  y={cy + 6}
                  textAnchor="middle"
                  className="font-clock-num"
                  fontSize="18"
                  fontWeight="800"
                  fill="#d97706"
                >
                  ?
                </text>
              )}
            </g>
          );
        })}
      </g>
    );
  };

  const renderToneWave = (accent: string, motif: 'l1' | 'l2' | 'l3' | 'l4' | 'l5' | 'l6' | 'l7') => (
    <g>
      <rect x="20" y="16" width="280" height="148" rx="22" fill={`url(#${skyGrad})`} stroke={accent} strokeWidth="2.6" />
      {/* Gentle acoustic ripples (zero Bopomofo/text spoilers) */}
      <circle cx="96" cy="90" r="24" fill={accent} opacity="0.18" />
      <path d="M 126 66 Q 144 90 126 114" fill="none" stroke={accent} strokeWidth="4.5" strokeLinecap="round" />
      <path d="M 142 52 Q 168 90 142 128" fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" opacity="0.72" />
      <path d="M 158 40 Q 190 90 158 140" fill="none" stroke={accent} strokeWidth="3.5" strokeLinecap="round" opacity="0.45" />
      {/* Musical note */}
      <circle cx="90" cy="98" r="10" fill={accent} />
      <path d="M 99 98 L 99 64 L 116 58 L 116 68 L 104 72" fill={accent} />
      {/* Small lesson theme vignette on right */}
      {motif === 'l1' && (
        <g transform="translate(205 56)">
          <ellipse cx="18" cy="24" rx="11" ry="18" fill="#10b981" transform="rotate(-12 18 24)" />
          <ellipse cx="46" cy="40" rx="11" ry="18" fill="#0ea5e9" transform="rotate(12 46 40)" />
        </g>
      )}
      {motif === 'l2' && (
        <g transform="translate(200 48)">
          <path d="M 6 24 Q 34 10 62 24" fill="none" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
          <path d="M 12 44 Q 40 30 68 44" fill="none" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
          <circle cx="64" cy="22" r="6" fill="#22c55e" />
        </g>
      )}
      {motif === 'l3' && (
        <g transform="translate(194 64)">
          <MiniTrainCar x={0} y={0} />
          <MiniTrainCar x={40} y={0} />
        </g>
      )}
      {motif === 'l4' && (
        <g transform="translate(216 54)">
          <circle cx="28" cy="28" r="18" fill="#facc15" stroke="#eab308" strokeWidth="3" />
          <path d="M 8 56 Q 28 40 48 56" fill="none" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {motif === 'l5' && (
        <g transform="translate(196 48)">
          <path d="M 8 56 A 32 32 0 0 1 72 56" fill="none" stroke="#f43f5e" strokeWidth="6" strokeLinecap="round" />
          <path d="M 16 56 A 24 24 0 0 1 64 56" fill="none" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
          <path d="M 24 56 A 16 16 0 0 1 56 56" fill="none" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}
      {motif === 'l6' && (
        <g transform="translate(204 42)">
          <line x1="18" y1="6" x2="18" y2="54" stroke="#92400e" strokeWidth="3" />
          <line x1="50" y1="6" x2="50" y2="54" stroke="#92400e" strokeWidth="3" />
          <rect x="10" y="54" width="48" height="10" rx="4" fill="#14b8a6" />
        </g>
      )}
      {motif === 'l7' && (
        <g transform="translate(196 46)">
          <polygon points="4,64 26,18 48,64" fill="#10b981" />
          <polygon points="30,64 52,12 74,64" fill="#059669" />
        </g>
      )}
    </g>
  );

  const renderFormLens = (cueElement: React.ReactNode, accent: string) => (
    <g>
      <rect x="20" y="16" width="280" height="148" rx="22" fill={`url(#${bgGrad})`} stroke={accent} strokeWidth="2.6" />
      {/* Magnifier ring */}
      <circle cx="148" cy="84" r="54" fill="#ffffff" stroke={accent} strokeWidth="5" />
      <line x1="188" y1="122" x2="222" y2="150" stroke={accent} strokeWidth="10" strokeLinecap="round" />
      {cueElement}
    </g>
  );

  return (
    <svg
      viewBox="0 0 320 180"
      className={`${className} select-none block`}
      aria-hidden="true"
      data-testid={`mock-exam-visual-${questionId}`}
      data-visual-key={visualKey}
    >
      <defs>
        <linearGradient id={bgGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="100%" stopColor="#ffffff" />
        </linearGradient>
        <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#fefce8" />
        </linearGradient>
        <radialGradient id={clockGrad} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#fef3c7" />
        </radialGradient>
        <radialGradient id={orbGrad} cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#a5f3fc" />
          <stop offset="100%" stopColor="#0284c7" />
        </radialGradient>
      </defs>

      {/* ==================== MATH U6 ==================== */}
      {visualKey === 'tenframe:5+3' && renderTenFrame(5, 3, 'eggs')}
      {visualKey === 'tenframe:6+4' && renderTenFrame(6, 4, 'eggs')}
      {visualKey === 'tenframe:7+0' && renderTenFrame(7, 0, 'eggs')}
      {visualKey === 'tenframe:4+5' && renderTenFrame(4, 5, 'balls')}
      {visualKey === 'make10:7+?' && renderTenFrame(7, 0, 'make10')}

      {visualKey === 'swap:3+6' && (
        <g>
          <rect x="20" y="24" width="108" height="132" rx="18" fill="#ecfdf5" stroke="#10b981" strokeWidth="2.8" />
          {[0, 1, 2].map((i) => (
            <MiniEgg key={i} cx={44 + i * 30} cy={90} fill="#4ade80" stroke="#15803d" spot="#166534" />
          ))}
          {/* Swap double arrow */}
          <path d="M 138 78 L 182 78 M 174 71 L 182 78 L 174 85" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 182 104 L 138 104 M 146 97 L 138 104 L 146 111" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="192" y="24" width="108" height="132" rx="18" fill="#fff7ed" stroke="#f97316" strokeWidth="2.8" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <MiniEgg
              key={i}
              cx={216 + (i % 3) * 30}
              cy={66 + Math.floor(i / 3) * 48}
              fill="#fb923c"
              stroke="#c2410c"
              spot="#9a3412"
            />
          ))}
        </g>
      )}

      {/* ==================== MATH U7 ==================== */}
      {visualKey === 'shape:sphere-ramp' && (
        <g>
          <rect x="16" y="14" width="288" height="152" rx="20" fill={`url(#${skyGrad})`} stroke="#818cf8" strokeWidth="2.5" />
          <polygon points="36,144 268,144 36,68" fill="#cbd5e1" stroke="#64748b" strokeWidth="2.5" />
          {/* Sphere rolling */}
          <circle cx="114" cy="76" r="20" fill="#fb7185" stroke="#be123c" strokeWidth="2.6" />
          <path d="M 140 84 Q 160 88 172 100" fill="none" stroke="#e11d48" strokeWidth="3" strokeDasharray="5 4" strokeLinecap="round" />
          {/* Cube & rectangular box resting */}
          <rect x="200" y="96" width="32" height="32" rx="3" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="2.4" />
          <rect x="242" y="84" width="38" height="44" rx="3" fill="#34d399" stroke="#047857" strokeWidth="2.4" />
        </g>
      )}

      {visualKey === 'shape:can-stack' && (
        <g>
          <rect x="16" y="14" width="288" height="152" rx="20" fill={`url(#${bgGrad})`} stroke="#6366f1" strokeWidth="2.5" />
          {/* Left: standing can stacked cleanly */}
          <g transform="translate(64 34)">
            <rect x="0" y="64" width="64" height="44" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="2.4" />
            <ellipse cx="32" cy="108" rx="32" ry="10" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="2.4" />
            <ellipse cx="32" cy="64" rx="32" ry="10" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="2.4" />
            <rect x="8" y="18" width="48" height="38" fill="#34d399" stroke="#047857" strokeWidth="2.4" />
            <ellipse cx="32" cy="56" rx="24" ry="8" fill="#10b981" stroke="#047857" strokeWidth="2.4" />
            <ellipse cx="32" cy="18" rx="24" ry="8" fill="#a7f3d0" stroke="#047857" strokeWidth="2.4" />
          </g>
          {/* Right: lying can rolling */}
          <g transform="translate(182 88)">
            <rect x="12" y="0" width="76" height="48" fill="#fbbf24" stroke="#b45309" strokeWidth="2.4" />
            <ellipse cx="12" cy="24" rx="10" ry="24" fill="#fde68a" stroke="#b45309" strokeWidth="2.4" />
            <ellipse cx="88" cy="24" rx="10" ry="24" fill="#f59e0b" stroke="#b45309" strokeWidth="2.4" />
          </g>
        </g>
      )}

      {visualKey === 'shape:rot-square' && (
        <g>
          <rect x="20" y="16" width="280" height="148" rx="20" fill={`url(#${bgGrad})`} stroke="#6366f1" strokeWidth="2.5" />
          <g transform="translate(160 90) rotate(45)">
            <rect x="-42" y="-42" width="84" height="84" rx="4" fill="#a5b4fc" stroke="#4338ca" strokeWidth="4" />
          </g>
        </g>
      )}

      {visualKey === 'shape:stamp-can' && (
        <g>
          <rect x="20" y="16" width="280" height="148" rx="20" fill={`url(#${bgGrad})`} stroke="#6366f1" strokeWidth="2.5" />
          {/* Can descending toward ink pad (zero stamped circle answer spoiler) */}
          <g transform="translate(116 26)">
            <rect x="8" y="16" width="72" height="58" fill="#fb923c" stroke="#c2410c" strokeWidth="2.6" />
            <ellipse cx="44" cy="74" rx="36" ry="11" fill="#ea580c" stroke="#c2410c" strokeWidth="2.6" />
            <ellipse cx="44" cy="16" rx="36" ry="11" fill="#fed7aa" stroke="#c2410c" strokeWidth="2.6" />
          </g>
          <path d="M 160 112 L 160 132 M 153 125 L 160 132 L 167 125" fill="none" stroke="#4f46e5" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="84" y="138" width="152" height="16" rx="6" fill="#e0e7ff" stroke="#6366f1" strokeWidth="2.4" />
        </g>
      )}

      {visualKey === 'shape:flip-tri' && (
        <g>
          <rect x="20" y="16" width="280" height="148" rx="20" fill={`url(#${bgGrad})`} stroke="#6366f1" strokeWidth="2.5" />
          <polygon points="96,42 224,42 160,144" fill="#6ee7b7" stroke="#047857" strokeWidth="4" strokeLinejoin="round" />
        </g>
      )}

      {visualKey === 'shape:rect-card' && (
        <g>
          <rect x="20" y="16" width="280" height="148" rx="20" fill={`url(#${bgGrad})`} stroke="#6366f1" strokeWidth="2.5" />
          <rect x="64" y="52" width="192" height="76" rx="4" fill="#fde68a" stroke="#d97706" strokeWidth="4" />
          {/* Equal-length tick marks on top/bottom vs left/right */}
          <line x1="156" y1="45" x2="156" y2="59" stroke="#b45309" strokeWidth="3" />
          <line x1="164" y1="45" x2="164" y2="59" stroke="#b45309" strokeWidth="3" />
          <line x1="156" y1="121" x2="156" y2="135" stroke="#b45309" strokeWidth="3" />
          <line x1="164" y1="121" x2="164" y2="135" stroke="#b45309" strokeWidth="3" />
          <line x1="57" y1="90" x2="71" y2="90" stroke="#0284c7" strokeWidth="3" />
          <line x1="249" y1="90" x2="263" y2="90" stroke="#0284c7" strokeWidth="3" />
        </g>
      )}

      {/* ==================== MATH U8 ==================== */}
      {visualKey === 'sub:cars:9-3' && (
        <g>
          <rect x="14" y="16" width="292" height="148" rx="20" fill="#fff1f2" stroke="#fb7185" strokeWidth="2.5" />
          {Array.from({ length: 9 }).map((_, idx) => (
            <MiniCar
              key={idx}
              x={24 + (idx % 5) * 56}
              y={idx < 5 ? 42 : 104}
              fill={idx >= 6 ? '#fca5a5' : '#ef4444'}
              departed={idx >= 6}
            />
          ))}
        </g>
      )}

      {visualKey === 'sub:cars:8-0' && (
        <g>
          <rect x="14" y="16" width="292" height="148" rx="20" fill="#fff1f2" stroke="#fb7185" strokeWidth="2.5" />
          {Array.from({ length: 8 }).map((_, idx) => (
            <MiniCar
              key={idx}
              x={38 + (idx % 4) * 62}
              y={idx < 4 ? 44 : 104}
              fill="#ef4444"
            />
          ))}
        </g>
      )}

      {visualKey === 'sub:cars:6-6' && (
        <g>
          <rect x="14" y="16" width="292" height="148" rx="20" fill="#fff7ed" stroke="#fb923c" strokeWidth="2.5" />
          <line x1="26" y1="74" x2="294" y2="74" stroke="#94a3b8" strokeWidth="3" strokeDasharray="6 4" />
          <line x1="26" y1="134" x2="294" y2="134" stroke="#94a3b8" strokeWidth="3" strokeDasharray="6 4" />
          {Array.from({ length: 6 }).map((_, idx) => (
            <MiniTrainCar
              key={idx}
              x={44 + (idx % 3) * 82}
              y={idx < 3 ? 44 : 104}
              departed
            />
          ))}
        </g>
      )}

      {visualKey === 'sub:cars:10-4' && (
        <g>
          <rect x="14" y="16" width="292" height="148" rx="20" fill="#f0f9ff" stroke="#38bdf8" strokeWidth="2.5" />
          {Array.from({ length: 10 }).map((_, idx) => {
            const given = idx >= 6;
            const cx = 56 + (idx % 5) * 52;
            const cy = idx < 5 ? 62 : 118;
            return (
              <g key={idx} opacity={given ? 0.42 : 1}>
                <circle
                  cx={cx}
                  cy={cy}
                  r="16"
                  fill={`url(#${orbGrad})`}
                  stroke="#0369a1"
                  strokeWidth="2.2"
                  strokeDasharray={given ? '4 3' : undefined}
                />
                <circle cx={cx - 5} cy={cy - 5} r="4" fill="#ffffff" opacity="0.7" />
              </g>
            );
          })}
        </g>
      )}

      {visualKey === 'compare:balls:8v5' && (
        <g>
          <rect x="14" y="16" width="292" height="148" rx="20" fill="#fffbeb" stroke="#f59e0b" strokeWidth="2.5" />
          {Array.from({ length: 8 }).map((_, i) => (
            <MiniBall key={`r-${i}`} cx={44 + i * 33} cy={62} r={12} fill="#ef4444" stroke="#991b1b" seam="#ffffff" />
          ))}
          {Array.from({ length: 5 }).map((_, i) => (
            <g key={`b-${i}`}>
              <line x1={44 + i * 33} y1={76} x2={44 + i * 33} y2={104} stroke="#cbd5e1" strokeWidth="2" strokeDasharray="3 3" />
              <MiniBall cx={44 + i * 33} cy={118} r={12} fill="#38bdf8" stroke="#0369a1" seam="#ffffff" />
            </g>
          ))}
        </g>
      )}

      {visualKey === 'compare:balls:9v4' && (
        <g>
          <rect x="14" y="16" width="292" height="148" rx="20" fill="#fffbeb" stroke="#f59e0b" strokeWidth="2.5" />
          {Array.from({ length: 9 }).map((_, i) => (
            <MiniGlove key={`g-${i}`} cx={38 + i * 30} cy={62} />
          ))}
          {Array.from({ length: 4 }).map((_, i) => (
            <g key={`bl-${i}`}>
              <line x1={38 + i * 30} y1={76} x2={38 + i * 30} y2={104} stroke="#cbd5e1" strokeWidth="2" strokeDasharray="3 3" />
              <MiniBall cx={38 + i * 30} cy={118} r={11} fill="#f43f5e" stroke="#9f1239" seam="#ffffff" />
            </g>
          ))}
        </g>
      )}

      {/* ==================== MATH U9 CLOCKS ==================== */}
      {visualKey === 'clock:4:00' && (
        <AnalogClockFace cx={160} cy={90} r={72} hour={4} minute={0} faceGradId={clockGrad} />
      )}
      {visualKey === 'clock:3:30' && (
        <AnalogClockFace cx={160} cy={90} r={72} hour={3} minute={30} faceGradId={clockGrad} />
      )}
      {visualKey === 'clock:8:30' && (
        <AnalogClockFace cx={160} cy={90} r={72} hour={8} minute={30} faceGradId={clockGrad} />
      )}
      {visualKey === 'clock:10:00' && (
        <AnalogClockFace cx={160} cy={90} r={72} hour={10} minute={0} faceGradId={clockGrad} />
      )}
      {visualKey === 'clock:12:30' && (
        <AnalogClockFace cx={160} cy={90} r={72} hour={12} minute={30} faceGradId={clockGrad} />
      )}
      {visualKey === 'clock:7:00->8:00' && (
        <g>
          <AnalogClockFace cx={84} cy={90} r={54} hour={7} minute={0} faceGradId={clockGrad} />
          <path d="M 148 90 L 172 90 M 165 82 L 172 90 L 165 98" fill="none" stroke="#ea580c" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <text x="160" y="72" textAnchor="middle" className="font-clock-num" fontSize="16" fontWeight="900" fill="#ea580c">
            +1
          </text>
          <AnalogClockFace cx={236} cy={90} r={54} hour={8} minute={0} faceGradId={clockGrad} mystery />
        </g>
      )}

      {/* ==================== MANDARIN TONES (7 題, ZERO SPOILER) ==================== */}
      {visualKey === 'mandarin:tone-wave-l1' && renderToneWave('#10b981', 'l1')}
      {visualKey === 'mandarin:tone-wave-l2' && renderToneWave('#0ea5e9', 'l2')}
      {visualKey === 'mandarin:tone-wave-l3' && renderToneWave('#f97316', 'l3')}
      {visualKey === 'mandarin:tone-wave-l4' && renderToneWave('#6366f1', 'l4')}
      {visualKey === 'mandarin:tone-wave-l5' && renderToneWave('#ec4899', 'l5')}
      {visualKey === 'mandarin:tone-wave-l6' && renderToneWave('#14b8a6', 'l6')}
      {visualKey === 'mandarin:tone-wave-l7' && renderToneWave('#d97706', 'l7')}

      {/* ==================== MANDARIN FORMS (7 題, ZERO ANSWER SPOILER) ==================== */}
      {visualKey === 'mandarin:form-lens-gong' &&
        renderFormLens(
          <g stroke="#059669" strokeWidth="7" strokeLinecap="round">
            <line x1="126" y1="64" x2="170" y2="64" />
            <line x1="148" y1="64" x2="148" y2="104" />
            <line x1="122" y1="104" x2="174" y2="104" />
          </g>,
          '#10b981',
        )}

      {visualKey === 'mandarin:form-lens-top-bar' &&
        renderFormLens(
          <g>
            <line x1="116" y1="54" x2="180" y2="54" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" strokeDasharray="8 5" />
            <text x="148" y="114" textAnchor="middle" className="font-parent-plain" fontSize="50" fontWeight="800" fill="#1e293b">
              大
            </text>
          </g>,
          '#0ea5e9',
        )}

      {visualKey === 'mandarin:form-lens-water' &&
        renderFormLens(
          <g fill="#0284c7">
            <path d="M 134 52 C 134 52 142 62 134 66 C 126 62 134 52 134 52 Z" />
            <path d="M 126 78 C 126 78 134 88 126 92 C 118 88 126 78 126 78 Z" />
            <path d="M 134 102 C 134 102 142 114 134 118 C 126 114 134 102 134 102 Z" />
            <rect x="150" y="56" width="32" height="58" rx="8" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.4" strokeDasharray="4 3" />
          </g>,
          '#0284c7',
        )}

      {visualKey === 'mandarin:form-lens-slash' &&
        renderFormLens(
          <g>
            <text x="148" y="92" textAnchor="middle" className="font-parent-plain" fontSize="48" fontWeight="800" fill="#1e293b">
              小
            </text>
            <path d="M 174 86 Q 154 112 122 122" fill="none" stroke="#f59e0b" strokeWidth="5.5" strokeLinecap="round" strokeDasharray="7 5" />
          </g>,
          '#6366f1',
        )}

      {visualKey === 'mandarin:form-lens-water-ye' &&
        renderFormLens(
          <g>
            <g fill="#0284c7">
              <circle cx="122" cy="64" r="5" />
              <circle cx="116" cy="84" r="5" />
              <circle cx="122" cy="104" r="5" />
            </g>
            <text x="160" y="102" textAnchor="middle" className="font-parent-plain" fontSize="46" fontWeight="800" fill="#1e293b">
              也
            </text>
          </g>,
          '#ec4899',
        )}

      {visualKey === 'mandarin:form-lens-speech' &&
        renderFormLens(
          <g>
            <rect x="116" y="54" width="64" height="44" rx="14" fill="#ccfbf1" stroke="#0f766e" strokeWidth="3.2" />
            <polygon points="134,98 124,114 148,98" fill="#ccfbf1" stroke="#0f766e" strokeWidth="3" strokeLinejoin="round" />
            <line x1="130" y1="68" x2="166" y2="68" stroke="#0f766e" strokeWidth="4" strokeLinecap="round" />
            <line x1="130" y1="80" x2="156" y2="80" stroke="#0f766e" strokeWidth="4" strokeLinecap="round" />
          </g>,
          '#14b8a6',
        )}

      {visualKey === 'mandarin:form-lens-mouth' &&
        renderFormLens(
          <g>
            <rect x="118" y="60" width="60" height="48" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="4.5" />
            <path d="M 132 82 Q 148 96 164 82" fill="none" stroke="#d97706" strokeWidth="4" strokeLinecap="round" />
          </g>,
          '#f59e0b',
        )}

      {/* ==================== MANDARIN READING SCENES (7 題) ==================== */}
      {visualKey === 'mandarin:scene-l1-walk' && (
        <g>
          <rect x="20" y="16" width="280" height="148" rx="20" fill={`url(#${skyGrad})`} stroke="#10b981" strokeWidth="2.5" />
          <path d="M 64 156 L 136 62 L 184 62 L 256 156 Z" fill="#fde68a" stroke="#d97706" strokeWidth="2.4" />
          <circle cx="122" cy="108" r="16" fill="#34d399" stroke="#047857" strokeWidth="2.5" />
          <circle cx="198" cy="108" r="16" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.5" />
          <path d="M 160 120 L 160 76 M 150 86 L 160 76 L 170 86" fill="none" stroke="#059669" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {visualKey === 'mandarin:scene-l2-wind' && (
        <g>
          <rect x="20" y="16" width="280" height="148" rx="20" fill={`url(#${skyGrad})`} stroke="#0ea5e9" strokeWidth="2.5" />
          <rect x="22" y="122" width="276" height="40" rx="12" fill="#86efac" />
          <path d="M 48 56 Q 124 34 196 56 T 272 52" fill="none" stroke="#0284c7" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 64 84 Q 140 62 212 84" fill="none" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="230" cy="70" rx="10" ry="5" fill="#22c55e" transform="rotate(-20 230 70)" />
          <ellipse cx="144" cy="98" rx="9" ry="5" fill="#16a34a" transform="rotate(15 144 98)" />
        </g>
      )}

      {visualKey === 'mandarin:scene-l3-train' && (
        <g>
          <rect x="20" y="16" width="280" height="148" rx="20" fill={`url(#${skyGrad})`} stroke="#f97316" strokeWidth="2.5" />
          <path d="M 176 154 C 186 58 274 58 286 154 Z" fill="#16a34a" stroke="#15803d" strokeWidth="2.5" />
          <path d="M 206 154 C 212 96 252 96 258 154 Z" fill="#1e293b" />
          <MiniTrainCar x={46} y={120} />
          <MiniTrainCar x={92} y={120} />
          <MiniTrainCar x={138} y={120} />
        </g>
      )}

      {visualKey === 'mandarin:scene-l4-ask' && (
        <g>
          <rect x="20" y="16" width="280" height="148" rx="20" fill={`url(#${skyGrad})`} stroke="#6366f1" strokeWidth="2.5" />
          <circle cx="88" cy="60" r="24" fill="#facc15" stroke="#eab308" strokeWidth="3" />
          <path d="M 22 134 Q 160 116 298 134 L 298 162 L 22 162 Z" fill="#4ade80" />
          <path d="M 174 134 Q 186 96 198 134" fill="none" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
          <path d="M 204 134 Q 216 90 228 134" fill="none" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
          <circle cx="206" cy="96" r="8" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.2" strokeDasharray="3 3" />
        </g>
      )}

      {visualKey === 'mandarin:scene-l5-slide' && (
        <g>
          <rect x="20" y="16" width="280" height="148" rx="20" fill={`url(#${skyGrad})`} stroke="#ec4899" strokeWidth="2.5" />
          <path d="M 64 140 A 96 96 0 0 1 256 140" fill="none" stroke="#f43f5e" strokeWidth="10" strokeLinecap="round" />
          <path d="M 78 140 A 82 82 0 0 1 242 140" fill="none" stroke="#f59e0b" strokeWidth="10" strokeLinecap="round" />
          <path d="M 92 140 A 68 68 0 0 1 228 140" fill="none" stroke="#38bdf8" strokeWidth="10" strokeLinecap="round" />
          <circle cx="238" cy="138" r="10" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
          <circle cx="256" cy="144" r="7" fill="#fce7f3" stroke="#db2777" strokeWidth="2" />
        </g>
      )}

      {visualKey === 'mandarin:scene-l6-swing' && (
        <g>
          <rect x="20" y="16" width="280" height="148" rx="20" fill={`url(#${skyGrad})`} stroke="#14b8a6" strokeWidth="2.5" />
          <ellipse cx="92" cy="52" rx="34" ry="16" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <ellipse cx="224" cy="46" rx="30" ry="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <line x1="138" y1="20" x2="118" y2="108" stroke="#92400e" strokeWidth="3" />
          <line x1="184" y1="20" x2="164" y2="108" stroke="#92400e" strokeWidth="3" />
          <rect x="110" y="106" width="62" height="12" rx="5" fill="#14b8a6" stroke="#0f766e" strokeWidth="2.2" />
        </g>
      )}

      {visualKey === 'mandarin:scene-l7-echo' && (
        <g>
          <rect x="20" y="16" width="280" height="148" rx="20" fill={`url(#${skyGrad})`} stroke="#d97706" strokeWidth="2.5" />
          <polygon points="24,160 88,46 144,160" fill="#10b981" />
          <polygon points="184,160 244,38 296,160" fill="#059669" />
          <path d="M 118 82 Q 160 64 202 82" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
          <path d="M 202 104 Q 160 122 118 104" fill="none" stroke="#d97706" strokeWidth="4" strokeDasharray="6 4" strokeLinecap="round" />
        </g>
      )}

      {/* ==================== MANDARIN SENTENCES & PUNCTUATION (7 題, ZERO SPOILER) ==================== */}
      {(visualKey === 'mandarin:punct-bubble-l1' ||
        visualKey === 'mandarin:punct-bubble-l3' ||
        visualKey === 'mandarin:punct-bubble-l4' ||
        visualKey === 'mandarin:punct-bubble-l6' ||
        visualKey === 'mandarin:punct-bubble-l7') && (
        <g>
          <rect x="20" y="16" width="280" height="148" rx="22" fill={`url(#${bgGrad})`} stroke="#f59e0b" strokeWidth="2.6" />
          <rect x="44" y="42" width="178" height="84" rx="20" fill="#ffffff" stroke="#0ea5e9" strokeWidth="3" />
          <line x1="68" y1="70" x2="196" y2="70" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
          <line x1="68" y1="96" x2="168" y2="96" stroke="#cbd5e1" strokeWidth="6" strokeLinecap="round" />
          {/* Neutral blank punctuation slot (never leaks 。/？/！) */}
          <rect x="234" y="56" width="48" height="56" rx="14" fill="#fef3c7" stroke="#d97706" strokeWidth="3" strokeDasharray="6 4" />
          <circle cx="258" cy="84" r="5" fill="#d97706" opacity="0.45" />
        </g>
      )}

      {(visualKey === 'mandarin:order-blocks-l2' || visualKey === 'mandarin:order-blocks-l5') && (
        <g>
          <rect x="20" y="16" width="280" height="148" rx="22" fill={`url(#${bgGrad})`} stroke="#10b981" strokeWidth="2.6" />
          <rect x="40" y="60" width="68" height="58" rx="14" fill="#d1fae5" stroke="#059669" strokeWidth="3" />
          <rect x="126" y="60" width="68" height="58" rx="14" fill="#e0f2fe" stroke="#0284c7" strokeWidth="3" />
          <rect x="212" y="60" width="68" height="58" rx="14" fill="#fef3c7" stroke="#d97706" strokeWidth="3" />
          <text x="74" y="98" textAnchor="middle" className="font-clock-num" fontSize="24" fontWeight="900" fill="#047857">
            1
          </text>
          <text x="160" y="98" textAnchor="middle" className="font-clock-num" fontSize="24" fontWeight="900" fill="#0369a1">
            2
          </text>
          <text x="246" y="98" textAnchor="middle" className="font-clock-num" fontSize="24" fontWeight="900" fill="#b45309">
            3
          </text>
        </g>
      )}
    </svg>
  );
}
