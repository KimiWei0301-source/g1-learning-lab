import { useId } from 'react';
import type { L05SlideSceneId } from '../engine/mandarinL05Engine';

export interface RainbowSlideAdventureProps {
  sceneId?: L05SlideSceneId;
  /** Compact static thumbnail for HomePage 2x3 Mandarin card */
  compact?: boolean;
  /** Highlights celebratory sparkle glow once answered correctly */
  solved?: boolean;
  className?: string;
}

const RAINBOW_COLORS = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#6366f1', '#a855f7'] as const;

/**
 * Original Stage 3 & HomePage manipulative for Mandarin 1A Lesson 5 《七彩的滑梯》:
 * Rainbow Slide Up-and-Down Adventure Stage (`viewBox="0 0 640 205"`).
 * - All `<defs>` isolated via `useId()`, ZERO `<title>`, ZERO Chinese text inside SVG.
 * - Renders 7-color rainbow slide, wooden ladder, fluffy cotton-candy cloud deck,
 *   colorful bubble pool, and sprite action cues across 6 lesson scenes.
 */
export function RainbowSlideAdventure({
  sceneId = 'rainbow_sky',
  compact = false,
  solved = false,
  className = '',
}: RainbowSlideAdventureProps) {
  const uid = useId().replace(/:/g, '');
  const skyGrad = `l05-slide-sky-${uid}`;
  const lawnGrad = `l05-slide-lawn-${uid}`;
  const frameClip = `l05-slide-clip-${uid}`;

  if (compact) {
    return (
      <div
        className={`w-full flex items-center justify-center ${className}`}
        data-testid="rainbow-slide-adventure"
        data-compact="true"
      >
        <svg
          viewBox="0 0 640 205"
          className="w-full h-auto max-h-[46px] xl:max-h-[64px] select-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="70%" stopColor="#e0f2fe" />
              <stop offset="100%" stopColor="#fef9c3" />
            </linearGradient>
            <linearGradient id={lawnGrad} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#86efac" />
              <stop offset="100%" stopColor="#22c55e" />
            </linearGradient>
            <clipPath id={frameClip}>
              <rect x="6" y="6" width="628" height="193" rx="26" />
            </clipPath>
          </defs>

          <rect x="6" y="6" width="628" height="193" rx="26" fill={`url(#${skyGrad})`} />

          <g clipPath={`url(#${frameClip})`}>
            <circle cx="76" cy="48" r="20" fill="#fde047" />
            <path d="M6 154 Q200 132 420 148 T634 140 L634 199 L6 199 Z" fill={`url(#${lawnGrad})`} />

            {/* 7-color rainbow slide arch */}
            {RAINBOW_COLORS.map((color, idx) => (
              <path
                key={color}
                d={`M150 ${66 + idx * 6} Q300 ${28 + idx * 6} 474 ${140 + idx * 4.5}`}
                fill="none"
                stroke={color}
                strokeWidth="7"
                strokeLinecap="round"
              />
            ))}

            {/* Left wooden ladder */}
            <line x1="112" y1="168" x2="152" y2="68" stroke="#92400e" strokeWidth="6" strokeLinecap="round" />
            <line x1="138" y1="168" x2="178" y2="68" stroke="#92400e" strokeWidth="6" strokeLinecap="round" />
            {[0, 1, 2, 3].map((step) => (
              <line
                key={step}
                x1={120 + step * 9}
                y1={148 - step * 22}
                x2={146 + step * 9}
                y2={148 - step * 22}
                stroke="#b45309"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            ))}

            {/* Top fluffy cotton-candy cloud */}
            <g fill="#ffffff" stroke="#f9a8d4" strokeWidth="2.5">
              <circle cx="152" cy="58" r="22" />
              <circle cx="182" cy="52" r="24" />
              <circle cx="210" cy="60" r="20" />
            </g>

            {/* Bottom-right colorful bubble pool */}
            <ellipse cx="520" cy="174" rx="88" ry="22" fill="#38bdf8" stroke="#0284c7" strokeWidth="3" />
            <circle cx="476" cy="158" r="14" fill="#fbcfe8" stroke="#ec4899" strokeWidth="2.5" opacity="0.92" />
            <circle cx="516" cy="150" r="18" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.5" opacity="0.92" />
            <circle cx="556" cy="156" r="15" fill="#fef08a" stroke="#eab308" strokeWidth="2.5" opacity="0.92" />
            <circle cx="584" cy="144" r="10" fill="#ddd6fe" stroke="#8b5cf6" strokeWidth="2" opacity="0.9" />

            {/* Joyful little sprite sliding down */}
            <g transform="translate(348, 76)">
              <circle cx="0" cy="0" r="18" fill="#fde047" stroke="#ca8a04" strokeWidth="2.8" />
              <circle cx="-6" cy="-2" r="2.6" fill="#0f172a" />
              <circle cx="6" cy="-2" r="2.6" fill="#0f172a" />
              <path d="M-6 6 Q0 12 6 6" fill="none" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          </g>

          <rect x="6" y="6" width="628" height="193" rx="26" fill="none" stroke="#f472b6" strokeWidth="3" />
        </svg>
      </div>
    );
  }

  // Sprite placement by scene
  const spritePos =
    sceneId === 'climb_up'
      ? { x: 146, y: 112 }
      : sceneId === 'slide_down'
        ? { x: 356, y: 80 }
        : sceneId === 'cotton_candy'
          ? { x: 244, y: 58 }
          : sceneId === 'bubble_pool'
            ? { x: 498, y: 136 }
            : sceneId === 'wish_think'
              ? { x: 294, y: 150 }
              : { x: 210, y: 152 };

  return (
    <div
      className={`relative w-full max-w-[640px] xl:max-w-[740px] aspect-[640/205] mx-auto rounded-3xl overflow-hidden border-2 shadow-sm select-none transition-all ${
        solved ? 'border-emerald-400 ring-4 ring-emerald-200/70' : 'border-pink-300'
      } ${className}`}
      data-testid="rainbow-slide-adventure"
      data-scene-id={sceneId}
      data-solved={solved ? 'true' : 'false'}
    >
      <svg viewBox="0 0 640 205" className="w-full h-full block" aria-hidden="true">
        <defs>
          <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="55%" stopColor="#bae6fd" />
            <stop offset="100%" stopColor="#fef9c3" />
          </linearGradient>
          <linearGradient id={lawnGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="640" height="205" fill={`url(#${skyGrad})`} />

        {/* Sun & sky clouds */}
        <circle cx="58" cy="40" r="18" fill="#fde047" />
        <g fill="#ffffff" opacity="0.88">
          <ellipse cx="446" cy="36" rx="34" ry="12" />
          <ellipse cx="470" cy="30" rx="20" ry="10" />
          <ellipse cx="566" cy="54" rx="28" ry="10" />
        </g>

        {/* Rolling sunny green park meadow */}
        <path d="M0 156 Q200 132 410 148 T640 138 L640 205 L0 205 Z" fill={`url(#${lawnGrad})`} />

        {/* 7-Color Rainbow Slide Arch */}
        {RAINBOW_COLORS.map((color, idx) => (
          <path
            key={color}
            d={`M154 ${62 + idx * 5.8} Q306 ${24 + idx * 5.8} 472 ${138 + idx * 4.4}`}
            fill="none"
            stroke={color}
            strokeWidth="6.8"
            strokeLinecap="round"
            opacity={sceneId === 'rainbow_sky' || solved ? 1 : 0.92}
          />
        ))}

        {/* Wooden ladder climbing left side */}
        <line x1="108" y1="176" x2="152" y2="68" stroke="#92400e" strokeWidth="6" strokeLinecap="round" />
        <line x1="136" y1="176" x2="180" y2="68" stroke="#92400e" strokeWidth="6" strokeLinecap="round" />
        {[0, 1, 2, 3, 4].map((step) => (
          <line
            key={step}
            x1={115 + step * 8.5}
            y1={160 - step * 21}
            x2={143 + step * 8.5}
            y2={160 - step * 21}
            stroke="#b45309"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        ))}

        {/* Fluffy Cotton-Candy Cloud Deck at top of rainbow */}
        <g
          fill="#ffffff"
          stroke={sceneId === 'cotton_candy' ? '#ec4899' : '#f9a8d4'}
          strokeWidth={sceneId === 'cotton_candy' ? '3.8' : '2.2'}
        >
          <circle cx="148" cy="58" r="22" />
          <circle cx="178" cy="48" r="26" />
          <circle cx="212" cy="54" r="23" />
          <circle cx="182" cy="64" r="20" stroke="none" fill="#fff1f2" />
        </g>

        {/* Bottom-right Colorful Bubble Pool */}
        <ellipse
          cx="526"
          cy="176"
          rx="94"
          ry="22"
          fill="#38bdf8"
          stroke={sceneId === 'bubble_pool' ? '#f59e0b' : '#0284c7'}
          strokeWidth={sceneId === 'bubble_pool' ? '4' : '3'}
        />
        <g>
          <circle cx="468" cy="158" r="14" fill="#fbcfe8" stroke="#ec4899" strokeWidth="2.4" opacity="0.92" />
          <circle cx="504" cy="148" r="18" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.4" opacity="0.92" />
          <circle cx="546" cy="154" r="16" fill="#fef08a" stroke="#eab308" strokeWidth="2.4" opacity="0.92" />
          <circle cx="584" cy="156" r="13" fill="#ddd6fe" stroke="#8b5cf6" strokeWidth="2.4" opacity="0.92" />
          <circle cx="526" cy="120" r="10" fill="#a7f3d0" stroke="#10b981" strokeWidth="2" opacity="0.88" />
          <circle cx="566" cy="126" r="8" fill="#fbcfe8" stroke="#ec4899" strokeWidth="2" opacity="0.85" />
          {/* Bubble specular highlights */}
          <circle cx="499" cy="142" r="3.5" fill="#ffffff" />
          <circle cx="542" cy="148" r="3" fill="#ffffff" />
          <circle cx="464" cy="153" r="2.5" fill="#ffffff" />
        </g>

        {/* Scene-specific visual cues (strictly ZERO Chinese text) */}
        {sceneId === 'rainbow_sky' && (
          <g>
            {/* Golden stars & upward sky radiance around the high rainbow */}
            <polygon points="306,10 310,20 321,21 313,28 315,38 306,32 297,38 299,28 291,21 302,20" fill="#fde047" stroke="#f59e0b" strokeWidth="1.5" />
            <polygon points="384,32 387,39 395,40 389,45 391,53 384,48 377,53 379,45 373,40 381,39" fill="#fde047" />
            <polygon points="244,20 247,26 254,27 249,31 250,38 244,34 238,38 239,31 234,27 241,26" fill="#fef08a" />
          </g>
        )}

        {sceneId === 'climb_up' && (
          <g>
            {/* Bright orange upward climbing arrow beside the wooden ladder */}
            <path d="M84 154 L120 74" fill="none" stroke="#f97316" strokeWidth="5.5" strokeDasharray="8 6" strokeLinecap="round" />
            <polygon points="108,76 126,60 129,84" fill="#f97316" />
          </g>
        )}

        {sceneId === 'slide_down' && (
          <g>
            {/* Curved downward whoosh arrow along the rainbow slide */}
            <path d="M276 34 Q364 46 436 106" fill="none" stroke="#f97316" strokeWidth="5.5" strokeDasharray="8 6" strokeLinecap="round" />
            <polygon points="424,112 448,116 440,94" fill="#f97316" />
          </g>
        )}

        {sceneId === 'cotton_candy' && (
          <g>
            {/* Glowing golden halo & candy stick beneath the fluffy pink-white clouds */}
            <circle cx="182" cy="54" r="46" fill="none" stroke="#f472b6" strokeWidth="3.5" strokeDasharray="7 5" />
            <polygon points="122,22 125,29 133,30 127,35 129,43 122,38 115,43 117,35 111,30 119,29" fill="#fde047" stroke="#ca8a04" strokeWidth="1.2" />
            <polygon points="240,22 243,28 250,29 245,33 246,40 240,36 234,40 235,33 230,29 237,28" fill="#f472b6" />
          </g>
        )}

        {sceneId === 'bubble_pool' && (
          <g>
            {/* Sparkling ring highlighting the colorful bubble pool */}
            <ellipse cx="526" cy="152" rx="88" ry="44" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeDasharray="8 5" />
            <polygon points="452,114 455,121 463,122 457,127 459,135 452,130 445,135 447,127 441,122 449,121" fill="#fde047" stroke="#ca8a04" strokeWidth="1.2" />
            <polygon points="592,108 595,115 603,116 597,121 599,129 592,124 585,129 587,121 581,116 589,115" fill="#38bdf8" />
          </g>
        )}

        {sceneId === 'wish_think' && (
          <g>
            {/* Pure-icon wish thought cloud above sprite (tiny cloud + tiny bubble — ZERO text!) */}
            <circle cx="316" cy="122" r="5" fill="#ffffff" stroke="#818cf8" strokeWidth="2" />
            <circle cx="326" cy="108" r="7.5" fill="#ffffff" stroke="#818cf8" strokeWidth="2" />
            <rect x="336" y="42" width="112" height="58" rx="24" fill="#ffffff" stroke="#818cf8" strokeWidth="3.2" />
            {/* Tiny cloud icon + tiny bubble icons inside thought cloud */}
            <g transform="translate(366, 70)">
              <circle cx="-6" cy="2" r="9" fill="#fbcfe8" />
              <circle cx="5" cy="-2" r="10" fill="#fce7f3" />
              <circle cx="14" cy="3" r="8" fill="#fbcfe8" />
            </g>
            <g transform="translate(418, 70)">
              <circle cx="-4" cy="4" r="9" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
              <circle cx="10" cy="-4" r="6.5" fill="#fef08a" stroke="#eab308" strokeWidth="1.8" />
            </g>
          </g>
        )}

        {/* Cute Rainbow Park Sprite */}
        <g transform={`translate(${spritePos.x}, ${spritePos.y})`}>
          {/* Body */}
          <ellipse cx="0" cy="22" rx="14" ry="15" fill="#ec4899" stroke="#9d174d" strokeWidth="2.5" />
          {/* Head */}
          <circle cx="0" cy="0" r="17" fill="#fde047" stroke="#ca8a04" strokeWidth="2.6" />
          {/* Cute rainbow bow on top */}
          <circle cx="-6" cy="-16" r="5" fill="#f43f5e" />
          <circle cx="0" cy="-18" r="5" fill="#38bdf8" />
          <circle cx="6" cy="-16" r="5" fill="#22c55e" />
          {/* Eyes & cheerful smile */}
          <circle cx="-5.5" cy="-1" r="2.4" fill="#0f172a" />
          <circle cx="5.5" cy="-1" r="2.4" fill="#0f172a" />
          <path d="M-5 6 Q0 11 5 6" fill="none" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
          {/* Waving arms */}
          <line x1="-13" y1="16" x2="-22" y2="8" stroke="#ca8a04" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="13" y1="16" x2="22" y2="8" stroke="#ca8a04" strokeWidth="3.5" strokeLinecap="round" />
        </g>

        {/* Celebration stars when solved */}
        {solved && (
          <g>
            <polygon points="320,16 324,26 335,27 327,34 329,44 320,38 311,44 313,34 305,27 316,26" fill="#fde047" stroke="#ca8a04" strokeWidth="1.4" />
            <polygon points="604,28 607,35 615,36 609,41 611,49 604,44 597,49 599,41 593,36 601,35" fill="#f472b6" />
          </g>
        )}
      </svg>
    </div>
  );
}
