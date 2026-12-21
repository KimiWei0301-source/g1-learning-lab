import { useId } from 'react';
import type { WindFieldScene } from '../engine/mandarinL02Engine';

export interface SpriteWindFieldProps {
  scene: WindFieldScene;
  celebrate?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Original pure-vector playground manipulative for Mandarin 1A Lesson 2 《大風吹》:
 * - viewBox="0 0 640 210", all SVG <defs> isolated via useId(), ZERO <title> tooltips.
 * - Sunlit red-clay school running track & emerald grass field with 3 original energy sprites
 *   (Sky-blue Wind Sprite, Bright-yellow Electric Sprite, Fresh-green Grass Sprite).
 * - Supports 4 dynamic scenes: blowing | running | stopped | playing.
 * - Strictly ZERO Chinese text inside SVG so it never spoils answers before solving.
 */
export function SpriteWindField({
  scene,
  celebrate = false,
  compact = false,
  className = '',
}: SpriteWindFieldProps) {
  const uid = useId().replace(/:/g, '');
  const skyGrad = `wind-sky-${uid}`;
  const grassGrad = `wind-grass-${uid}`;
  const trackGrad = `wind-track-${uid}`;
  const glowGrad = `wind-glow-${uid}`;

  const renderWindSprite = (x: number, y: number, armsUp = false, lean = false) => (
    <g transform={`translate(${x}, ${y}) ${lean ? 'skewX(-8)' : ''}`}>
      {/* Shadow */}
      <ellipse cx="0" cy="28" rx="20" ry="6" fill="#0f172a" opacity="0.14" />
      {/* Swirl tuft */}
      <path
        d="M-6 -24 Q0 -38 12 -30 Q18 -24 8 -20"
        fill="none"
        stroke="#0284c7"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Body */}
      <circle cx="0" cy="0" r="22" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.8" />
      <ellipse cx="-6" cy="-7" rx="8" ry="5" fill="#bae6fd" opacity="0.7" />
      {/* Arms */}
      {armsUp ? (
        <>
          <path d="M-20 -2 Q-30 -16 -24 -24" fill="none" stroke="#0369a1" strokeWidth="4" strokeLinecap="round" />
          <path d="M20 -2 Q30 -16 24 -24" fill="none" stroke="#0369a1" strokeWidth="4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M-20 4 Q-29 8 -26 14" fill="none" stroke="#0369a1" strokeWidth="4" strokeLinecap="round" />
          <path d="M20 4 Q29 -2 30 6" fill="none" stroke="#0369a1" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {/* Feet */}
      <ellipse cx="-8" cy="23" rx="6" ry="4" fill="#0284c7" />
      <ellipse cx="8" cy="23" rx="6" ry="4" fill="#0284c7" />
      {/* Eyes + rosy cheeks + smile */}
      <circle cx="-7" cy="-3" r="3.4" fill="#0f172a" />
      <circle cx="7" cy="-3" r="3.4" fill="#0f172a" />
      <circle cx="-5.8" cy="-4.3" r="1.2" fill="#ffffff" />
      <circle cx="8.2" cy="-4.3" r="1.2" fill="#ffffff" />
      <circle cx="-13" cy="3" r="3.2" fill="#fda4af" opacity="0.75" />
      <circle cx="13" cy="3" r="3.2" fill="#fda4af" opacity="0.75" />
      <path d="M-5 5 Q0 10 5 5" fill="none" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );

  const renderElectricSprite = (x: number, y: number, armsUp = false, lean = false) => (
    <g transform={`translate(${x}, ${y}) ${lean ? 'skewX(-8)' : ''}`}>
      <ellipse cx="0" cy="28" rx="20" ry="6" fill="#0f172a" opacity="0.14" />
      {/* Lightning ear tufts */}
      <polygon points="-14,-16 -22,-34 -6,-21" fill="#facc15" stroke="#a16207" strokeWidth="2.2" strokeLinejoin="round" />
      <polygon points="14,-16 22,-34 6,-21" fill="#facc15" stroke="#a16207" strokeWidth="2.2" strokeLinejoin="round" />
      {/* Body */}
      <circle cx="0" cy="0" r="22" fill="#fde047" stroke="#ca8a04" strokeWidth="2.8" />
      <ellipse cx="-6" cy="-7" rx="8" ry="5" fill="#fef9c3" opacity="0.8" />
      {/* Arms */}
      {armsUp ? (
        <>
          <path d="M-20 -2 Q-30 -16 -24 -24" fill="none" stroke="#a16207" strokeWidth="4" strokeLinecap="round" />
          <path d="M20 -2 Q30 -16 24 -24" fill="none" stroke="#a16207" strokeWidth="4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M-20 4 Q-29 8 -26 14" fill="none" stroke="#a16207" strokeWidth="4" strokeLinecap="round" />
          <path d="M20 4 Q29 -2 30 6" fill="none" stroke="#a16207" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {/* Feet */}
      <ellipse cx="-8" cy="23" rx="6" ry="4" fill="#ca8a04" />
      <ellipse cx="8" cy="23" rx="6" ry="4" fill="#ca8a04" />
      {/* Face */}
      <circle cx="-7" cy="-3" r="3.4" fill="#0f172a" />
      <circle cx="7" cy="-3" r="3.4" fill="#0f172a" />
      <circle cx="-5.8" cy="-4.3" r="1.2" fill="#ffffff" />
      <circle cx="8.2" cy="-4.3" r="1.2" fill="#ffffff" />
      <circle cx="-13" cy="3" r="3.4" fill="#fb7185" opacity="0.7" />
      <circle cx="13" cy="3" r="3.4" fill="#fb7185" opacity="0.7" />
      <path d="M-5 5 Q0 10 5 5" fill="none" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );

  const renderGrassSprite = (x: number, y: number, armsUp = false, lean = false) => (
    <g transform={`translate(${x}, ${y}) ${lean ? 'skewX(-8)' : ''}`}>
      <ellipse cx="0" cy="28" rx="20" ry="6" fill="#0f172a" opacity="0.14" />
      {/* Twin sprout leaf ears */}
      <path d="M0 -21 Q-14 -36 -18 -22 Q-8 -18 0 -21 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2.2" />
      <path d="M0 -21 Q14 -36 18 -22 Q8 -18 0 -21 Z" fill="#4ade80" stroke="#15803d" strokeWidth="2.2" />
      {/* Body */}
      <circle cx="0" cy="0" r="22" fill="#4ade80" stroke="#15803d" strokeWidth="2.8" />
      <ellipse cx="-6" cy="-7" rx="8" ry="5" fill="#bbf7d0" opacity="0.75" />
      {/* Arms */}
      {armsUp ? (
        <>
          <path d="M-20 -2 Q-30 -16 -24 -24" fill="none" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
          <path d="M20 -2 Q30 -16 24 -24" fill="none" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M-20 4 Q-29 8 -26 14" fill="none" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
          <path d="M20 4 Q29 -2 30 6" fill="none" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {/* Feet */}
      <ellipse cx="-8" cy="23" rx="6" ry="4" fill="#15803d" />
      <ellipse cx="8" cy="23" rx="6" ry="4" fill="#15803d" />
      {/* Face */}
      <circle cx="-7" cy="-3" r="3.4" fill="#0f172a" />
      <circle cx="7" cy="-3" r="3.4" fill="#0f172a" />
      <circle cx="-5.8" cy="-4.3" r="1.2" fill="#ffffff" />
      <circle cx="8.2" cy="-4.3" r="1.2" fill="#ffffff" />
      <circle cx="-13" cy="3" r="3.2" fill="#fda4af" opacity="0.75" />
      <circle cx="13" cy="3" r="3.2" fill="#fda4af" opacity="0.75" />
      <path d="M-5 5 Q0 10 5 5" fill="none" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );

  return (
    <div
      className={`w-full flex items-center justify-center ${className}`}
      data-testid="sprite-wind-field"
      data-scene={scene}
      data-celebrate={celebrate ? 'true' : 'false'}
    >
      <svg
        viewBox="0 0 640 210"
        className={`w-full h-auto select-none ${
          compact ? 'max-h-[124px] xl:max-h-[146px]' : 'max-h-[184px] xl:max-h-[224px]'
        }`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#bae6fd" />
            <stop offset="58%" stopColor="#e0f2fe" />
            <stop offset="100%" stopColor="#fef9c3" />
          </linearGradient>
          <linearGradient id={grassGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>
          <linearGradient id={trackGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
          <radialGradient id={glowGrad} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
            <stop offset="70%" stopColor="#38bdf8" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
          <clipPath id={`wind-frame-clip-${uid}`}>
            <rect x="6" y="6" width="628" height="198" rx="26" />
          </clipPath>
        </defs>

        {/* Rounded sky frame */}
        <rect
          x="6"
          y="6"
          width="628"
          height="198"
          rx="26"
          fill={`url(#${skyGrad})`}
          stroke="#7dd3fc"
          strokeWidth="3"
        />

        {/* Sun & soft clouds */}
        <circle cx="576" cy="38" r="19" fill="#fde047" />
        <g fill="#ffffff" opacity="0.88">
          <ellipse cx="96" cy="38" rx="30" ry="11" />
          <ellipse cx="118" cy="34" rx="20" ry="9" />
          <ellipse cx="478" cy="40" rx="24" ry="10" />
        </g>

        {/* Playground lawn & red-clay running track cleanly clipped inside rounded frame */}
        <g clipPath={`url(#wind-frame-clip-${uid})`}>
          <path d="M6 106 Q160 88 320 94 T634 104 L634 204 L6 204 Z" fill={`url(#${grassGrad})`} />
          <rect x="6" y="138" width="628" height="66" rx="0" fill={`url(#${trackGrad})`} opacity="0.92" />
          {/* White track lane stripes */}
          <line x1="16" y1="158" x2="624" y2="158" stroke="#ffedd5" strokeWidth="2.5" strokeDasharray="14 10" opacity="0.85" />
          <line x1="16" y1="184" x2="624" y2="184" stroke="#ffedd5" strokeWidth="2.5" strokeDasharray="14 10" opacity="0.85" />
        </g>
        <rect x="6" y="6" width="628" height="198" rx="26" fill="none" stroke="#7dd3fc" strokeWidth="3" />

        {/* ==================== SCENE 1: BLOWING (Big Wind + Flying Leaves) ==================== */}
        {scene === 'blowing' && (
          <g>
            <ellipse cx="320" cy="84" rx="190" ry="52" fill={`url(#${glowGrad})`} className="animate-atlas-glow" />
            {/* Sweeping curly wind gusts */}
            <path
              d="M36 62 Q150 42 260 66 T460 56 C485 52 490 30 468 28 C448 26 446 46 462 48"
              fill="none"
              stroke="#0284c7"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              d="M64 96 Q190 78 320 98 T542 86 C568 82 572 62 550 60 C532 58 532 76 546 78"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <path
              d="M90 128 Q230 112 374 128 T568 118"
              fill="none"
              stroke="#ffffff"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.9"
            />

            {/* 3 flying leaves riding the wind */}
            <g transform="translate(214, 52) rotate(-22)">
              <path d="M-16 0 Q0 -14 16 0 Q0 14 -16 0 Z" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
              <line x1="-12" y1="0" x2="12" y2="0" stroke="#bbf7d0" strokeWidth="1.8" />
            </g>
            <g transform="translate(384, 72) rotate(18)">
              <path d="M-15 0 Q0 -13 15 0 Q0 13 -15 0 Z" fill="#84cc16" stroke="#3f6212" strokeWidth="2" />
              <line x1="-11" y1="0" x2="11" y2="0" stroke="#ecfccb" strokeWidth="1.8" />
            </g>
            <g transform="translate(502, 108) rotate(-14)">
              <path d="M-14 0 Q0 -12 14 0 Q0 12 -14 0 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
              <line x1="-10" y1="0" x2="10" y2="0" stroke="#fef3c7" strokeWidth="1.8" />
            </g>

            {/* Sprites happily riding the breeze */}
            {renderWindSprite(142, 152, false, true)}
            {renderElectricSprite(308, 154, false, true)}
            {renderGrassSprite(474, 152, false, true)}
          </g>
        )}

        {/* ==================== SCENE 2: RUNNING (Sprinting with Speed Lines) ==================== */}
        {scene === 'running' && (
          <g>
            {/* Dynamic white & sky speed trails behind each sprite */}
            <g stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" opacity="0.92">
              <line x1="60" y1="138" x2="136" y2="138" />
              <line x1="42" y1="152" x2="128" y2="152" />
              <line x1="72" y1="166" x2="136" y2="166" />

              <line x1="230" y1="138" x2="306" y2="138" />
              <line x1="212" y1="152" x2="298" y2="152" />
              <line x1="242" y1="166" x2="306" y2="166" />

              <line x1="406" y1="138" x2="482" y2="138" />
              <line x1="388" y1="152" x2="474" y2="152" />
              <line x1="418" y1="166" x2="482" y2="166" />
            </g>
            {/* Forward motion chevrons */}
            <path d="M566 138 L582 152 L566 166" fill="none" stroke="#fef08a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M584 138 L600 152 L584 166" fill="none" stroke="#fef08a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />

            {renderWindSprite(178, 150, false, true)}
            {renderElectricSprite(348, 150, false, true)}
            {renderGrassSprite(524, 150, false, true)}
          </g>
        )}

        {/* ==================== SCENE 3: STOPPED (Standing Tall at Finish Line) ==================== */}
        {scene === 'stopped' && (
          <g>
            {/* Finish line tape & checkered flag post */}
            <rect x="492" y="138" width="16" height="66" fill="#ffffff" />
            <rect x="492" y="138" width="8" height="11" fill="#0f172a" />
            <rect x="500" y="149" width="8" height="11" fill="#0f172a" />
            <rect x="492" y="160" width="8" height="11" fill="#0f172a" />
            <rect x="500" y="171" width="8" height="11" fill="#0f172a" />
            <rect x="492" y="182" width="8" height="11" fill="#0f172a" />
            <rect x="500" y="193" width="8" height="11" fill="#0f172a" />
            {/* Flag pole */}
            <line x1="500" y1="74" x2="500" y2="140" stroke="#475569" strokeWidth="4.5" strokeLinecap="round" />
            <polygon points="500,74 544,88 500,102" fill="#f59e0b" stroke="#b45309" strokeWidth="2.5" strokeLinejoin="round" />

            {/* Soft resting halo behind standing sprites */}
            <ellipse cx="290" cy="148" rx="170" ry="38" fill={`url(#${glowGrad})`} />

            {renderWindSprite(166, 150, true, false)}
            {renderElectricSprite(292, 150, true, false)}
            {renderGrassSprite(418, 150, true, false)}
          </g>
        )}

        {/* ==================== SCENE 4: PLAYING (Circle Game on Central Lawn) ==================== */}
        {scene === 'playing' && (
          <g>
            {/* Glowing circle game ring on lawn */}
            <ellipse
              cx="320"
              cy="144"
              rx="172"
              ry="42"
              fill="#fef9c3"
              fillOpacity="0.65"
              stroke="#f59e0b"
              strokeWidth="4.5"
              strokeDasharray="12 8"
            />
            {/* Playful swirling breeze ribbons around circle */}
            <path d="M236 92 Q320 66 404 92" fill="none" stroke="#38bdf8" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="8 6" />
            {/* Confetti sparkles */}
            <circle cx="204" cy="76" r="5" fill="#f59e0b" />
            <circle cx="320" cy="60" r="6" fill="#0ea5e9" />
            <circle cx="436" cy="76" r="5" fill="#10b981" />

            {renderWindSprite(200, 134, true, false)}
            {renderElectricSprite(320, 118, true, false)}
            {renderGrassSprite(440, 134, true, false)}
          </g>
        )}

        {/* Celebratory golden stars on correct answer */}
        {celebrate && (
          <g className="animate-atlas-star-pop">
            <polygon
              points="118,46 122,55 132,56 124,62 127,72 118,66 109,72 112,62 104,56 114,55"
              fill="#facc15"
              stroke="#ca8a04"
              strokeWidth="1.8"
            />
            <polygon
              points="522,46 526,55 536,56 528,62 531,72 522,66 513,72 516,62 508,56 518,55"
              fill="#facc15"
              stroke="#ca8a04"
              strokeWidth="1.8"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
