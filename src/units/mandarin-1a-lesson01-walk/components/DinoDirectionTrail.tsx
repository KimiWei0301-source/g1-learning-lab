import { useId } from 'react';
import type { TrailHighlightMode } from '../engine/mandarinL01Engine';

export interface DinoDirectionTrailProps {
  highlight?: TrailHighlightMode;
  celebrate?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Original pure-vector interactive stage manipulative for Mandarin 1A Lesson 1 《一起走》:
 * - viewBox="0 0 640 210", all SVG <defs> isolated via useId(), ZERO <title> tooltips.
 * - Left stone slab: emerald baby T-Rex wearing an explorer hat.
 * - Right stone slab: warm-orange baby Triceratops wearing a sky-blue bandana scarf.
 * - Ahead on the trail: wooden directional signpost arrow.
 * - Strictly ZERO Chinese answer text inside the SVG so it never spoils answers before solving.
 */
export function DinoDirectionTrail({
  highlight = 'neutral',
  celebrate = false,
  compact = false,
  className = '',
}: DinoDirectionTrailProps) {
  const uid = useId().replace(/:/g, '');
  const skyGrad = `trail-sky-${uid}`;
  const hillGrad = `trail-hill-${uid}`;
  const pathGrad = `trail-path-${uid}`;
  const glowGrad = `trail-glow-${uid}`;
  const woodGrad = `trail-wood-${uid}`;

  const leftActive = highlight === 'left' || highlight === 'together';
  const rightActive = highlight === 'right' || highlight === 'together';
  const forwardActive = highlight === 'forward' || highlight === 'together';

  return (
    <div
      className={`w-full flex items-center justify-center ${className}`}
      data-testid="dino-direction-trail"
      data-highlight={highlight}
      data-celebrate={celebrate ? 'true' : 'false'}
    >
      <svg
        viewBox="0 0 640 210"
        className={`w-full h-auto select-none ${
          compact ? 'max-h-[128px] xl:max-h-[152px]' : 'max-h-[184px] xl:max-h-[224px]'
        }`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e0f2fe" />
            <stop offset="65%" stopColor="#fef9c3" />
            <stop offset="100%" stopColor="#dcfce7" />
          </linearGradient>
          <linearGradient id={hillGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="100%" stopColor="#4ade80" />
          </linearGradient>
          <linearGradient id={pathGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <radialGradient id={glowGrad} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
            <stop offset="70%" stopColor="#fbbf24" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={woodGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>
        </defs>

        {/* Rounded scenic backdrop */}
        <rect
          x="6"
          y="6"
          width="628"
          height="198"
          rx="26"
          fill={`url(#${skyGrad})`}
          stroke="#86efac"
          strokeWidth="3"
        />

        {/* Soft clouds & sun */}
        <circle cx="578" cy="40" r="20" fill="#fde047" opacity="0.9" />
        <g fill="#ffffff" opacity="0.85">
          <ellipse cx="94" cy="40" rx="28" ry="12" />
          <ellipse cx="114" cy="36" rx="20" ry="10" />
          <ellipse cx="486" cy="44" rx="26" ry="11" />
          <ellipse cx="506" cy="40" rx="18" ry="9" />
        </g>

        {/* Rolling meadow hills */}
        <path d="M6 126 Q140 82 280 116 T634 114 L634 204 L6 204 Z" fill={`url(#${hillGrad})`} />
        <path
          d="M6 144 Q190 124 320 132 T634 142 L634 204 L6 204 Z"
          fill="#22c55e"
          opacity="0.42"
        />

        {/* Central exploration trail receding forward */}
        <path
          d="M110 204 Q195 148 278 96 L362 96 Q445 148 530 204 Z"
          fill={`url(#${pathGrad})`}
          opacity="0.88"
        />

        {/* Forward directional stepping stones & arrow signpost */}
        <g>
          {forwardActive && (
            <ellipse
              cx="320"
              cy="64"
              rx="66"
              ry="42"
              fill={`url(#${glowGrad})`}
              className="animate-atlas-glow"
            />
          )}

          {/* Forward wooden signpost */}
          <rect
            x="314"
            y="64"
            width="12"
            height="46"
            rx="4"
            fill={`url(#${woodGrad})`}
            stroke="#78350f"
            strokeWidth="2"
          />
          {/* Upward / forward arrow board */}
          <path
            d="M320 18 L354 54 L336 54 L336 74 L304 74 L304 54 L286 54 Z"
            fill={forwardActive ? '#f59e0b' : '#fbbf24'}
            stroke={forwardActive ? '#92400e' : '#b45309'}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Inner chevron */}
          <path
            d="M308 49 L320 35 L332 49"
            fill="none"
            stroke="#ffffff"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Stepping chevrons along the forward path */}
          <path
            d="M306 132 L320 120 L334 132"
            fill="none"
            stroke={forwardActive ? '#ffffff' : '#fef3c7'}
            strokeWidth={forwardActive ? '5' : '3.5'}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={forwardActive ? 1 : 0.7}
          />
          <path
            d="M302 154 L320 140 L338 154"
            fill="none"
            stroke={forwardActive ? '#ffffff' : '#fef3c7'}
            strokeWidth={forwardActive ? '5' : '3.5'}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={forwardActive ? 1 : 0.7}
          />
        </g>

        {/* Together connecting arc between both dinos */}
        {highlight === 'together' && (
          <path
            d="M216 118 Q320 76 424 118"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="5"
            strokeDasharray="10 8"
            strokeLinecap="round"
          />
        )}

        {/* ==================== LEFT STONE SLAB + EMERALD BABY T-REX ==================== */}
        <g transform="translate(178, 152)">
          {leftActive && (
            <ellipse
              cx="0"
              cy="18"
              rx="86"
              ry="34"
              fill={`url(#${glowGrad})`}
              className="animate-atlas-glow"
            />
          )}
          {/* Left stone slab */}
          <ellipse
            cx="0"
            cy="22"
            rx="66"
            ry="20"
            fill={leftActive ? '#d1fae5' : '#e2e8f0'}
            stroke={leftActive ? '#059669' : '#94a3b8'}
            strokeWidth={leftActive ? '4.5' : '2.5'}
          />
          {/* Small decorative footprint dots on slab */}
          <circle cx="-38" cy="24" r="4" fill={leftActive ? '#10b981' : '#94a3b8'} opacity="0.65" />
          <circle cx="-28" cy="18" r="3" fill={leftActive ? '#10b981' : '#94a3b8'} opacity="0.65" />

          {/* Emerald Baby T-Rex */}
          <g transform="translate(0, -14)">
            {/* Tail */}
            <path
              d="M-24 14 Q-48 10 -50 -6 Q-36 0 -22 4 Z"
              fill="#10b981"
              stroke="#065f46"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Body */}
            <ellipse
              cx="-2"
              cy="10"
              rx="24"
              ry="22"
              fill="#10b981"
              stroke="#065f46"
              strokeWidth="2.8"
            />
            {/* Belly patch */}
            <ellipse cx="6" cy="13" rx="13" ry="15" fill="#a7f3d0" />
            {/* Legs */}
            <rect
              x="-16"
              y="24"
              width="12"
              height="14"
              rx="5"
              fill="#059669"
              stroke="#065f46"
              strokeWidth="2.2"
            />
            <rect
              x="4"
              y="24"
              width="12"
              height="14"
              rx="5"
              fill="#059669"
              stroke="#065f46"
              strokeWidth="2.2"
            />
            {/* Tiny waving arm */}
            <path
              d="M16 4 Q28 -2 30 6"
              fill="none"
              stroke="#065f46"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Head */}
            <ellipse
              cx="4"
              cy="-20"
              rx="24"
              ry="19"
              fill="#22c55e"
              stroke="#065f46"
              strokeWidth="2.8"
            />
            {/* Eye + blush + happy smile */}
            <circle cx="12" cy="-23" r="4" fill="#0f172a" />
            <circle cx="13.5" cy="-24.5" r="1.4" fill="#ffffff" />
            <circle cx="2" cy="-16" r="4" fill="#fda4af" opacity="0.65" />
            <path
              d="M8 -13 Q15 -9 21 -14"
              fill="none"
              stroke="#065f46"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Khaki Explorer Safari Hat (visual cue for green dino) */}
            <ellipse
              cx="2"
              cy="-36"
              rx="25"
              ry="6.5"
              fill="#fbbf24"
              stroke="#92400e"
              strokeWidth="2.2"
            />
            <path
              d="M-12 -36 C-12 -51 16 -51 16 -36 Z"
              fill="#f59e0b"
              stroke="#92400e"
              strokeWidth="2.2"
            />
            <rect x="-12" y="-40" width="28" height="4" rx="2" fill="#059669" />
          </g>
        </g>

        {/* ==================== RIGHT STONE SLAB + ORANGE BABY TRICERATOPS ==================== */}
        <g transform="translate(462, 152)">
          {rightActive && (
            <ellipse
              cx="0"
              cy="18"
              rx="86"
              ry="34"
              fill={`url(#${glowGrad})`}
              className="animate-atlas-glow"
            />
          )}
          {/* Right stone slab */}
          <ellipse
            cx="0"
            cy="22"
            rx="66"
            ry="20"
            fill={rightActive ? '#ffedd5' : '#e2e8f0'}
            stroke={rightActive ? '#ea580c' : '#94a3b8'}
            strokeWidth={rightActive ? '4.5' : '2.5'}
          />
          <circle cx="38" cy="24" r="4" fill={rightActive ? '#f97316' : '#94a3b8'} opacity="0.65" />
          <circle cx="28" cy="18" r="3" fill={rightActive ? '#f97316' : '#94a3b8'} opacity="0.65" />

          {/* Warm-Orange Baby Triceratops */}
          <g transform="translate(0, -14)">
            {/* Tail */}
            <path
              d="M24 14 Q48 10 50 -4 Q36 2 22 6 Z"
              fill="#f97316"
              stroke="#9a3412"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Body */}
            <ellipse
              cx="2"
              cy="10"
              rx="25"
              ry="21"
              fill="#fb923c"
              stroke="#9a3412"
              strokeWidth="2.8"
            />
            {/* Belly patch */}
            <ellipse cx="-6" cy="13" rx="13" ry="14" fill="#fed7aa" />
            {/* Legs */}
            <rect
              x="-16"
              y="24"
              width="12"
              height="14"
              rx="5"
              fill="#ea580c"
              stroke="#9a3412"
              strokeWidth="2.2"
            />
            <rect
              x="6"
              y="24"
              width="12"
              height="14"
              rx="5"
              fill="#ea580c"
              stroke="#9a3412"
              strokeWidth="2.2"
            />
            {/* Explorer sky-blue bandana scarf (visual cue for orange dino) */}
            <path
              d="M-18 -2 Q0 7 18 -2 L10 12 L-2 6 L-12 13 Z"
              fill="#0ea5e9"
              stroke="#0369a1"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Triceratops Frill */}
            <ellipse
              cx="8"
              cy="-22"
              rx="24"
              ry="22"
              fill="#f97316"
              stroke="#9a3412"
              strokeWidth="2.6"
            />
            {/* Head */}
            <ellipse
              cx="-4"
              cy="-19"
              rx="22"
              ry="17"
              fill="#fb923c"
              stroke="#9a3412"
              strokeWidth="2.6"
            />
            {/* Cute horns */}
            <polygon
              points="-14,-32 -23,-44 -7,-35"
              fill="#fef08a"
              stroke="#9a3412"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <polygon
              points="-2,-35 -4,-47 5,-35"
              fill="#fef08a"
              stroke="#9a3412"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Eye + blush + smile */}
            <circle cx="-12" cy="-22" r="4" fill="#0f172a" />
            <circle cx="-13.5" cy="-23.5" r="1.4" fill="#ffffff" />
            <circle cx="-2" cy="-15" r="4" fill="#fda4af" opacity="0.65" />
            <path
              d="M-21 -13 Q-14 -9 -8 -13"
              fill="none"
              stroke="#9a3412"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </g>
        </g>

        {/* Celebratory golden stars when answered correctly */}
        {celebrate && (
          <g className="animate-atlas-star-pop">
            <polygon
              points="120,46 124,55 134,56 126,62 129,72 120,66 111,72 114,62 106,56 116,55"
              fill="#facc15"
              stroke="#ca8a04"
              strokeWidth="1.8"
            />
            <polygon
              points="520,46 524,55 534,56 526,62 529,72 520,66 511,72 514,62 506,56 516,55"
              fill="#facc15"
              stroke="#ca8a04"
              strokeWidth="1.8"
            />
            <polygon
              points="320,90 323,97 331,98 325,103 327,111 320,106 313,111 315,103 309,98 317,97"
              fill="#fde047"
              stroke="#ca8a04"
              strokeWidth="1.6"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
