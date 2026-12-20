import { useId } from 'react';

export interface AtlasSvgProps {
  mode: 'study' | 'puzzle';
  activeSlotId?: string | null;
  solvedSlotIds?: readonly string[];
  preview?: boolean;
  className?: string;
}

function DinoEgg({
  cx,
  cy,
  rx = 15,
  ry = 19,
  fillId,
  spotColor,
  strokeColor,
}: {
  cx: number;
  cy: number;
  rx?: number;
  ry?: number;
  fillId: string;
  spotColor: string;
  strokeColor: string;
}) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${fillId})`} stroke={strokeColor} strokeWidth="2.5" />
      <circle cx={cx - rx * 0.3} cy={cy - ry * 0.25} r={rx * 0.22} fill={spotColor} opacity="0.72" />
      <circle cx={cx + rx * 0.28} cy={cy + ry * 0.15} r={rx * 0.18} fill={spotColor} opacity="0.65" />
      <ellipse cx={cx - rx * 0.28} cy={cy - ry * 0.42} rx={rx * 0.18} ry={ry * 0.12} fill="#ffffff" opacity="0.75" />
    </g>
  );
}

/**
 * U6 Pre-Exam Visual Memory Atlas: Dinosaur Egg Ten-Frame (viewBox="0 0 800 420")
 * - 4 quadrants matching u6-top-five, u6-full-ten, u6-swap-same, u6-add-zero
 * - Strict anti-spoiler in puzzle mode: hides all numeric answer badges on unsolved slots
 * - Uses useId() for all <defs> and contains ZERO <title> tooltips
 */
export function AtlasU6DinoSvg({
  mode,
  activeSlotId = null,
  solvedSlotIds = [],
  preview = false,
  className = 'w-full h-full',
}: AtlasSvgProps) {
  const uid = useId().replace(/:/g, '');
  const greenEggGrad = `u6-green-egg-${uid}`;
  const orangeEggGrad = `u6-orange-egg-${uid}`;
  const cardBgGrad = `u6-card-bg-${uid}`;
  const glowGrad = `u6-glow-${uid}`;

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
      aria-label="U6 恐龍蛋湊十記憶圖"
      data-testid="atlas-svg-math-u6-ten-frame-dino"
    >
      <defs>
        <linearGradient id={cardBgGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f0fdf4" />
          <stop offset="100%" stopColor="#fefce8" />
        </linearGradient>
        <radialGradient id={greenEggGrad} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#bbf7d0" />
          <stop offset="65%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#059669" />
        </radialGradient>
        <radialGradient id={orangeEggGrad} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="62%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#ea580c" />
        </radialGradient>
        <radialGradient id={glowGrad} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ==================== Q1: u6-top-five (Top row 5 green dino eggs glowing) ==================== */}
      <g data-slot-visual="u6-top-five">
        <rect
          x="10"
          y="8"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${cardBgGrad})`}
          stroke={cardStroke('u6-top-five')}
          strokeWidth={isHighlighted('u6-top-five') ? 4.5 : 2.5}
        />
        {/* Golden highlight bar behind top row */}
        <rect
          x="52"
          y="22"
          width="244"
          height="54"
          rx="14"
          fill="#fef08a"
          opacity={isHighlighted('u6-top-five') ? 0.85 : 0.55}
          stroke="#f59e0b"
          strokeWidth="2.5"
        />
        {/* 2x5 Ten-Frame */}
        <rect x="58" y="27" width="232" height="100" rx="12" fill="#ffffff" stroke="#059669" strokeWidth="3" />
        {[1, 2, 3, 4].map((col) => (
          <line
            key={col}
            x1={58 + col * 46.4}
            y1="27"
            x2={58 + col * 46.4}
            y2="127"
            stroke="#6ee7b7"
            strokeWidth="2"
          />
        ))}
        <line x1="58" y1="77" x2="290" y2="77" stroke="#059669" strokeWidth="2.5" />

        {/* Top row: 5 glowing green dino eggs */}
        {[0, 1, 2, 3, 4].map((i) => (
          <DinoEgg
            key={`q1-egg-${i}`}
            cx={81.2 + i * 46.4}
            cy={52}
            rx={13.5}
            ry={17.5}
            fillId={greenEggGrad}
            spotColor="#065f46"
            strokeColor="#047857"
          />
        ))}
        {/* Bottom row: 5 empty dotted hollows */}
        {[0, 1, 2, 3, 4].map((i) => (
          <ellipse
            key={`q1-empty-${i}`}
            cx={81.2 + i * 46.4}
            cy={102}
            rx={12}
            ry={15}
            fill="#f8fafc"
            stroke="#cbd5e1"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
        ))}

        {/* Sparkle star indicator (visual only) */}
        <path
          d="M326 42 L331 53 L343 55 L334 63 L336 75 L326 69 L316 75 L318 63 L309 55 L321 53 Z"
          fill="#fbbf24"
          stroke="#d97706"
          strokeWidth="1.8"
          className={isHighlighted('u6-top-five') ? 'animate-atlas-glow' : ''}
        />
        {/* Reveal numeric badge ONLY in study mode or when solved */}
        {isRevealed('u6-top-five') && !preview && (
          <g data-testid="atlas-reveal-u6-top-five">
            <rect x="305" y="84" width="66" height="42" rx="14" fill="#10b981" />
            <text
              x="338"
              y="114"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="28"
              fontWeight="800"
              className="font-clock-num"
            >
              5
            </text>
          </g>
        )}
      </g>

      {/* ==================== Q2: u6-full-ten (7 green + 3 orange fill all 10) ==================== */}
      <g data-slot-visual="u6-full-ten">
        <rect
          x="406"
          y="8"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${cardBgGrad})`}
          stroke={cardStroke('u6-full-ten')}
          strokeWidth={isHighlighted('u6-full-ten') ? 4.5 : 2.5}
        />
        {/* Full nest golden halo */}
        <ellipse cx="566" cy="77" rx="140" ry="62" fill={`url(#${glowGrad})`} />
        <rect x="444" y="27" width="232" height="100" rx="12" fill="#ffffff" stroke="#d97706" strokeWidth="3.5" />
        {[1, 2, 3, 4].map((col) => (
          <line
            key={col}
            x1={444 + col * 46.4}
            y1="27"
            x2={444 + col * 46.4}
            y2="127"
            stroke="#fcd34d"
            strokeWidth="2"
          />
        ))}
        <line x1="444" y1="77" x2="676" y2="77" stroke="#d97706" strokeWidth="2.5" />

        {/* 7 green eggs (top 5 + bottom first 2) */}
        {[0, 1, 2, 3, 4].map((i) => (
          <DinoEgg
            key={`q2-g-top-${i}`}
            cx={467.2 + i * 46.4}
            cy={52}
            rx={13.5}
            ry={17.5}
            fillId={greenEggGrad}
            spotColor="#065f46"
            strokeColor="#047857"
          />
        ))}
        {[0, 1].map((i) => (
          <DinoEgg
            key={`q2-g-bot-${i}`}
            cx={467.2 + i * 46.4}
            cy={102}
            rx={13.5}
            ry={17.5}
            fillId={greenEggGrad}
            spotColor="#065f46"
            strokeColor="#047857"
          />
        ))}
        {/* 3 orange eggs completing 10 */}
        {[2, 3, 4].map((i) => (
          <DinoEgg
            key={`q2-o-bot-${i}`}
            cx={467.2 + i * 46.4}
            cy={102}
            rx={13.5}
            ry={17.5}
            fillId={orangeEggGrad}
            spotColor="#9a3412"
            strokeColor="#c2410c"
          />
        ))}

        {/* Crown sparkles */}
        <path
          d="M726 32 L731 44 L744 46 L734 54 L737 67 L726 60 L715 67 L718 54 L708 46 L721 44 Z"
          fill="#f59e0b"
          stroke="#b45309"
          strokeWidth="1.8"
          className={isHighlighted('u6-full-ten') ? 'animate-atlas-glow' : ''}
        />
        {isRevealed('u6-full-ten') && !preview && (
          <g data-testid="atlas-reveal-u6-full-ten">
            <rect x="692" y="80" width="82" height="44" rx="14" fill="#ea580c" />
            <text
              x="733"
              y="110"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="26"
              fontWeight="800"
              className="font-clock-num"
            >
              10
            </text>
          </g>
        )}
      </g>

      {/* ==================== Q3: u6-swap-same (Twin nests 3+5 <-> 5+3 with swap arrows) ==================== */}
      <g data-slot-visual="u6-swap-same">
        <rect
          x="10"
          y="214"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${cardBgGrad})`}
          stroke={cardStroke('u6-swap-same')}
          strokeWidth={isHighlighted('u6-swap-same') ? 4.5 : 2.5}
        />
        {/* Left twin nest: 3 green + 5 orange */}
        <rect x="28" y="238" width="142" height="90" rx="16" fill="#ffffff" stroke="#10b981" strokeWidth="2.5" />
        {[0, 1, 2].map((i) => (
          <DinoEgg
            key={`q3-lg-${i}`}
            cx={55 + i * 34}
            cy={262}
            rx={11}
            ry={14}
            fillId={greenEggGrad}
            spotColor="#065f46"
            strokeColor="#047857"
          />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <DinoEgg
            key={`q3-lo-${i}`}
            cx={47 + i * 26}
            cy={304}
            rx={10.5}
            ry={13.5}
            fillId={orangeEggGrad}
            spotColor="#9a3412"
            strokeColor="#c2410c"
          />
        ))}

        {/* Curved double swap arrows in center */}
        <path
          d="M178 265 C192 250, 212 250, 224 265"
          fill="none"
          stroke="#f59e0b"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <polygon points="227,268 215,266 223,256" fill="#f59e0b" />
        <path
          d="M224 300 C212 315, 192 315, 178 300"
          fill="none"
          stroke="#059669"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <polygon points="175,297 187,299 179,309" fill="#059669" />

        {/* Right twin nest: 5 orange + 3 green */}
        <rect x="234" y="238" width="142" height="90" rx="16" fill="#ffffff" stroke="#f97316" strokeWidth="2.5" />
        {[0, 1, 2, 3, 4].map((i) => (
          <DinoEgg
            key={`q3-ro-${i}`}
            cx={253 + i * 26}
            cy={262}
            rx={10.5}
            ry={13.5}
            fillId={orangeEggGrad}
            spotColor="#9a3412"
            strokeColor="#c2410c"
          />
        ))}
        {[0, 1, 2].map((i) => (
          <DinoEgg
            key={`q3-rg-${i}`}
            cx={261 + i * 34}
            cy={304}
            rx={11}
            ry={14}
            fillId={greenEggGrad}
            spotColor="#065f46"
            strokeColor="#047857"
          />
        ))}

        {isRevealed('u6-swap-same') && !preview && (
          <g data-testid="atlas-reveal-u6-swap-same">
            <rect x="176" y="272" width="52" height="22" rx="11" fill="#0f172a" />
            <text
              x="202"
              y="289"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="19"
              fontWeight="800"
              className="font-clock-num"
            >
              =
            </text>
          </g>
        )}
      </g>

      {/* ==================== Q4: u6-add-zero (6 eggs nest + empty nest -> still 6) ==================== */}
      <g data-slot-visual="u6-add-zero">
        <rect
          x="406"
          y="214"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${cardBgGrad})`}
          stroke={cardStroke('u6-add-zero')}
          strokeWidth={isHighlighted('u6-add-zero') ? 4.5 : 2.5}
        />
        {/* Nest with 6 eggs */}
        <ellipse cx="512" cy="312" rx="76" ry="26" fill="#fde68a" stroke="#d97706" strokeWidth="3" />
        {[0, 1, 2].map((i) => (
          <DinoEgg
            key={`q4-top-${i}`}
            cx={478 + i * 34}
            cy={266}
            rx={12}
            ry={15.5}
            fillId={greenEggGrad}
            spotColor="#065f46"
            strokeColor="#047857"
          />
        ))}
        {[0, 1, 2].map((i) => (
          <DinoEgg
            key={`q4-bot-${i}`}
            cx={478 + i * 34}
            cy={300}
            rx={12}
            ry={15.5}
            fillId={greenEggGrad}
            spotColor="#065f46"
            strokeColor="#047857"
          />
        ))}

        {/* Soft plus link icon */}
        <circle cx="614" cy="285" r="18" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2.5" />
        <line x1="605" y1="285" x2="623" y2="285" stroke="#b45309" strokeWidth="4" strokeLinecap="round" />
        <line x1="614" y1="276" x2="614" y2="294" stroke="#b45309" strokeWidth="4" strokeLinecap="round" />

        {/* Empty dotted nest */}
        <ellipse
          cx="706"
          cy="296"
          rx="58"
          ry="34"
          fill="#ffffff"
          stroke="#94a3b8"
          strokeWidth="3"
          strokeDasharray="7 6"
        />
        <path
          d="M684 276 Q696 266 708 276 T730 276"
          fill="none"
          stroke="#cbd5e1"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {isRevealed('u6-add-zero') && !preview && (
          <g data-testid="atlas-reveal-u6-add-zero">
            <rect x="684" y="279" width="44" height="34" rx="12" fill="#64748b" />
            <text
              x="706"
              y="304"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="24"
              fontWeight="800"
              className="font-clock-num"
            >
              0
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}
