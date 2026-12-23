import { useId } from 'react';
import type { L07EchoSceneId } from '../engine/mandarinL07Engine';

export interface CanyonEchoStageProps {
  sceneId?: L07EchoSceneId;
  solved?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Original Grade-1 vector manipulative for Mandarin L7 Stage 3 【山谷回音傳聲筒】 & HomePage preview.
 * - `viewBox="0 0 640 205"`, `useId()`-scoped `<defs>`, ZERO `<title>`, ZERO Chinese spoilers.
 * - Supports 6 dynamic canyon-echo scenes:
 *   `climb_valley`, `shout_hello`, `ask_happy`, `laugh_together`, `echo_bounce`, `same_echo`.
 * - Triggers celebratory golden rebounding soundwave illumination when `solved` is true.
 */
export function CanyonEchoStage({
  sceneId = 'echo_bounce',
  solved = false,
  compact = false,
  className = '',
}: CanyonEchoStageProps) {
  const uid = useId().replace(/:/g, '');
  const skyGrad = `l07-canyon-sky-${uid}`;
  const leftPeakGrad = `l07-left-peak-${uid}`;
  const rightCliffGrad = `l07-right-cliff-${uid}`;
  const valleyGrad = `l07-valley-floor-${uid}`;

  const renderExplorer = (
    cx: number,
    cy: number,
    cupHands = true,
    laughing = false,
    shirtColor = '#f59e0b',
  ) => (
    <g>
      {/* Explorer body */}
      <ellipse cx={cx} cy={cy + 18} rx="12" ry="13" fill={shirtColor} stroke="#0f172a" strokeWidth="2" />
      {/* Legs */}
      <line x1={cx - 5} y1={cy + 29} x2={cx - 8} y2={cy + 40} stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
      <line x1={cx + 5} y1={cy + 29} x2={cx + 8} y2={cy + 40} stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
      {/* Head */}
      <circle cx={cx} cy={cy - 2} r="13" fill="#fde047" stroke="#0f172a" strokeWidth="2" />
      {/* Explorer cap */}
      <path d={`M${cx - 12} ${cy - 7} Q${cx} ${cy - 20} ${cx + 13} ${cy - 7} Z`} fill="#059669" stroke="#064e3b" strokeWidth="1.8" />
      <line x1={cx + 6} y1={cy - 7} x2={cx + 18} y2={cy - 6} stroke="#064e3b" strokeWidth="2.8" strokeLinecap="round" />
      {/* Eyes & expression */}
      {laughing ? (
        <>
          <path d={`M${cx - 7} ${cy - 3} Q${cx - 4} ${cy - 7} ${cx - 1} ${cy - 3}`} fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
          <path d={`M${cx + 2} ${cy - 3} Q${cx + 5} ${cy - 7} ${cx + 8} ${cy - 3}`} fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
          <path d={`M${cx - 4} ${cy + 2} Q${cx + 1} ${cy + 9} ${cx + 6} ${cy + 2} Z`} fill="#ea580c" stroke="#7c2d12" strokeWidth="1.4" />
        </>
      ) : (
        <>
          <circle cx={cx - 3} cy={cy - 3} r="1.9" fill="#0f172a" />
          <circle cx={cx + 5} cy={cy - 3} r="1.9" fill="#0f172a" />
          <ellipse cx={cx + 5} cy={cy + 4} rx="3.5" ry="3" fill="#ea580c" stroke="#7c2d12" strokeWidth="1.2" />
        </>
      )}
      {/* Arms */}
      {cupHands ? (
        <>
          <path
            d={`M${cx + 7} ${cy + 14} Q${cx + 18} ${cy + 10} ${cx + 14} ${cy + 3}`}
            fill="none"
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Small cupped-hands megaphone cone */}
          <path
            d={`M${cx + 12} ${cy + 2} L${cx + 21} ${cy - 3} L${cx + 21} ${cy + 9} Z`}
            fill="#fed7aa"
            stroke="#9a3412"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <>
          <line x1={cx - 10} y1={cy + 14} x2={cx - 21} y2={cy + 2} stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          <line x1={cx + 10} y1={cy + 14} x2={cx + 21} y2={cy + 2} stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
    </g>
  );

  if (compact) {
    return (
      <div
        className={`w-full flex items-center justify-center select-none ${className}`}
        data-testid="canyon-echo-stage"
      >
        <svg viewBox="0 0 640 205" className="w-full h-full block rounded-lg overflow-hidden" aria-hidden="true">
          <defs>
            <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="65%" stopColor="#fef9c3" />
              <stop offset="100%" stopColor="#d1fae5" />
            </linearGradient>
            <linearGradient id={leftPeakGrad} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
            <linearGradient id={rightCliffGrad} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="55%" stopColor="#047857" />
              <stop offset="100%" stopColor="#065f46" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="640" height="205" fill={`url(#${skyGrad})`} />
          <circle cx="320" cy="44" r="24" fill="#fde047" stroke="#f59e0b" strokeWidth="3" />
          {/* Background rolling mountains */}
          <path d="M120 205 L240 94 L360 205 Z" fill="#6ee7b7" opacity="0.65" />
          <path d="M290 205 L410 88 L520 205 Z" fill="#34d399" opacity="0.55" />
          {/* Foreground canyon walls */}
          <path d="M0 78 L168 122 L238 205 L0 205 Z" fill={`url(#${leftPeakGrad})`} />
          <path d="M474 44 L640 30 L640 205 L418 205 Z" fill={`url(#${rightCliffGrad})`} />
          {/* Explorer shouting from left ledge */}
          {renderExplorer(112, 74, true, false)}
          {/* Outgoing turquoise sound waves */}
          <path d="M168 74 Q295 44 440 78" fill="none" stroke="#0284c7" strokeWidth="6" strokeDasharray="12 8" strokeLinecap="round" />
          <polygon points="452,80 434,68 432,88" fill="#0284c7" />
          {/* Rebounding golden echo waves */}
          <path d="M446 112 Q310 144 176 112" fill="none" stroke="#f59e0b" strokeWidth="6.5" strokeLinecap="round" />
          <polygon points="164,109 182,99 183,119" fill="#d97706" />
          {/* Cliff impact sparkle */}
          <polygon
            points="460,94 464,103 474,104 466,110 468,120 460,114 452,120 454,110 446,104 456,103"
            fill="#facc15"
            stroke="#b45309"
            strokeWidth="2"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`w-full max-w-[640px] xl:max-w-[700px] mx-auto rounded-3xl border-2 border-amber-300 bg-white/95 shadow-sm overflow-hidden select-none ${className}`}
      data-testid="canyon-echo-stage"
      data-scene-id={sceneId}
      data-solved={solved ? 'true' : 'false'}
    >
      <svg viewBox="0 0 640 205" className="w-full h-auto block" aria-hidden="true">
        <defs>
          <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="58%" stopColor="#e0f2fe" />
            <stop offset="100%" stopColor="#fef9c3" />
          </linearGradient>
          <linearGradient id={leftPeakGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
          <linearGradient id={rightCliffGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#059669" />
            <stop offset="50%" stopColor="#047857" />
            <stop offset="100%" stopColor="#064e3b" />
          </linearGradient>
          <linearGradient id={valleyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="100%" stopColor="#15803d" />
          </linearGradient>
        </defs>

        {/* Bright mountain valley sky */}
        <rect x="0" y="0" width="640" height="205" fill={`url(#${skyGrad})`} />

        {/* Warm valley sun & clouds */}
        <circle cx="318" cy="38" r="21" fill="#fde047" stroke="#f59e0b" strokeWidth="2.6" />
        <g fill="#ffffff" opacity="0.9">
          <circle cx="192" cy="34" r="14" />
          <circle cx="210" cy="28" r="17" />
          <circle cx="228" cy="34" r="13" />
          <circle cx="406" cy="36" r="13" />
          <circle cx="422" cy="30" r="16" />
          <circle cx="440" cy="36" r="13" />
        </g>

        {/* Layered distant emerald ridges */}
        <path d="M110 205 L235 92 L355 205 Z" fill="#6ee7b7" opacity="0.7" />
        <path d="M275 205 L408 86 L530 205 Z" fill="#34d399" opacity="0.65" />

        {/* Valley meadow basin */}
        <path d="M150 176 Q320 198 485 174 L485 205 L150 205 Z" fill={`url(#${valleyGrad})`} />

        {/* Left cliff ledge */}
        <path d="M0 98 L166 116 L228 205 L0 205 Z" fill={`url(#${leftPeakGrad})`} stroke="#065f46" strokeWidth="2" />
        {/* Right tall canyon rock wall */}
        <path d="M474 42 L640 28 L640 205 L420 205 L458 102 Z" fill={`url(#${rightCliffGrad})`} stroke="#064e3b" strokeWidth="2" />
        {/* Rock cliff facets */}
        <path d="M482 68 L516 92 L494 146 L462 126 Z" fill="#065f46" opacity="0.45" />
        <path d="M524 102 L582 88 L566 164 L508 152 Z" fill="#064e3b" opacity="0.35" />

        {/* Scene 1: climb_valley — hiking trail up peak and down into lush valley */}
        {sceneId === 'climb_valley' && (
          <g>
            {/* Mountain flag at left peak */}
            <line x1="60" y1="68" x2="60" y2="104" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
            <polygon points="60,68 88,77 60,86" fill="#f97316" stroke="#9a3412" strokeWidth="1.5" />
            {/* Curved hiking trail into the valley floor */}
            <path
              d="M66 112 Q160 144 290 174"
              fill="none"
              stroke="#fef08a"
              strokeWidth="5.5"
              strokeDasharray="9 7"
              strokeLinecap="round"
            />
            <polygon points="304,176 286,166 285,184" fill="#f59e0b" />
            {/* Explorer happily standing in the valley with arms raised */}
            {renderExplorer(322, 134, false, true)}
            {/* Twin valley direction markers pointing into basin */}
            <circle cx="246" cy="186" r="6" fill="#f472b6" />
            <circle cx="394" cy="186" r="6" fill="#fb923c" />
          </g>
        )}

        {/* Scene 2: shout_hello — explorer shouts greeting across valley, echo arcs bounce back */}
        {sceneId === 'shout_hello' && (
          <g>
            {renderExplorer(114, 70, true, false)}
            {/* Outgoing cheerful greeting wave arcs */}
            <path d="M160 72 Q174 82 160 92" fill="none" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
            <path d="M178 64 Q198 82 178 100" fill="none" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
            <path d="M210 74 Q326 52 444 82" fill="none" stroke="#0284c7" strokeWidth="4.5" strokeDasharray="10 7" strokeLinecap="round" />
            <polygon points="454,84 438,74 436,92" fill="#0284c7" />
            {/* Rebounding warm golden echo wave */}
            <path d="M446 110 Q328 136 202 108" fill="none" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
            <polygon points="190,105 208,97 207,115" fill="#d97706" />
            {/* Friendly waving sunbeam sparkle at cliff */}
            <circle cx="464" cy="96" r="11" fill="#fef08a" stroke="#f59e0b" strokeWidth="2.5" />
            <circle cx="464" cy="96" r="4.5" fill="#f97316" />
          </g>
        )}

        {/* Scene 3: ask_happy — explorer asks with pure-vector `?` bubble, mirrored `?` echoes back */}
        {sceneId === 'ask_happy' && (
          <g>
            {renderExplorer(114, 70, true, false)}
            {/* Outgoing sky-blue question bubble (symbol only, zero Chinese) */}
            <ellipse cx="236" cy="72" rx="34" ry="24" fill="#e0f2fe" stroke="#0284c7" strokeWidth="3" />
            <polygon points="208,82 192,88 212,92" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.4" />
            <path d="M230 66 C230 58 244 58 244 66 C244 72 237 72 237 77" fill="none" stroke="#0369a1" strokeWidth="3.8" strokeLinecap="round" />
            <circle cx="237" cy="84" r="2.6" fill="#0369a1" />

            {/* Outgoing dashed curve to cliff */}
            <path d="M276 74 Q360 66 446 84" fill="none" stroke="#0284c7" strokeWidth="4" strokeDasharray="8 6" strokeLinecap="round" />

            {/* Echoing amber question bubble bouncing back */}
            <ellipse cx="372" cy="126" rx="34" ry="24" fill="#fef3c7" stroke="#d97706" strokeWidth="3" />
            <polygon points="402,118 418,112 400,108" fill="#fef3c7" stroke="#d97706" strokeWidth="2.4" />
            <path d="M366 120 C366 112 380 112 380 120 C380 126 373 126 373 131" fill="none" stroke="#b45309" strokeWidth="3.8" strokeLinecap="round" />
            <circle cx="373" cy="138" r="2.6" fill="#b45309" />
            <path d="M332 126 Q260 132 194 114" fill="none" stroke="#f59e0b" strokeWidth="4.5" strokeLinecap="round" />
            <polygon points="182,111 199,104 198,121" fill="#d97706" />
          </g>
        )}

        {/* Scene 4: laugh_together — happy laughing explorers + joyful floating music notes & sparkles */}
        {sceneId === 'laugh_together' && (
          <g>
            {renderExplorer(114, 70, false, true, '#f59e0b')}
            {renderExplorer(318, 128, false, true, '#38bdf8')}
            {/* Joyful curved echo ribbons & musical notes */}
            <path d="M168 78 Q272 52 442 86" fill="none" stroke="#f59e0b" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M442 110 Q320 138 176 106" fill="none" stroke="#10b981" strokeWidth="4.5" strokeLinecap="round" />
            {/* Pure vector music notes */}
            <g fill="#ea580c">
              <circle cx="242" cy="84" r="6" />
              <line x1="247" y1="84" x2="247" y2="62" stroke="#ea580c" strokeWidth="3" />
              <line x1="247" y1="62" x2="262" y2="58" stroke="#ea580c" strokeWidth="3.5" strokeLinecap="round" />
            </g>
            <g fill="#0284c7">
              <circle cx="386" cy="86" r="6" />
              <line x1="391" y1="86" x2="391" y2="64" stroke="#0284c7" strokeWidth="3" />
              <line x1="391" y1="64" x2="406" y2="60" stroke="#0284c7" strokeWidth="3.5" strokeLinecap="round" />
            </g>
            <polygon points="296,62 299,69 307,70 301,75 303,82 296,78 289,82 291,75 285,70 293,69" fill="#facc15" />
          </g>
        )}

        {/* Scene 5: echo_bounce — dramatic cliff impact + golden rebounding soundwave */}
        {sceneId === 'echo_bounce' && (
          <g>
            {renderExplorer(114, 70, true, false)}
            {/* Outgoing turquoise wave straight to cliff wall */}
            <path d="M162 78 L434 86" fill="none" stroke="#0284c7" strokeWidth="5" strokeDasharray="11 7" strokeLinecap="round" />
            <polygon points="448,86 430,76 430,96" fill="#0284c7" />
            {/* Dramatic cliff impact starburst */}
            <polygon
              points="460,72 465,86 480,88 468,97 472,112 460,103 448,112 452,97 440,88 455,86"
              fill="#facc15"
              stroke="#d97706"
              strokeWidth="2.4"
            />
            {/* Three bold rebounding golden echo arcs */}
            <path d="M430 112 Q314 146 184 114" fill="none" stroke="#f59e0b" strokeWidth="5.5" strokeLinecap="round" />
            <polygon points="170,110 189,102 188,121" fill="#d97706" />
            <path d="M376 110 Q364 126 376 142" fill="none" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
            <path d="M312 114 Q300 130 312 146" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}

        {/* Scene 6: same_echo — symmetric mirrored triple ripples showing identical sound returning */}
        {sceneId === 'same_echo' && (
          <g>
            {renderExplorer(114, 70, true, false)}
            {/* Outgoing triple blue ripple arcs */}
            <path d="M174 66 Q186 78 174 90" fill="none" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
            <path d="M192 60 Q208 78 192 96" fill="none" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
            <path d="M210 54 Q230 78 210 102" fill="none" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
            <path d="M236 78 L434 78" fill="none" stroke="#0284c7" strokeWidth="4.2" strokeDasharray="9 6" strokeLinecap="round" />
            <polygon points="446,78 430,69 430,87" fill="#0284c7" />
            {/* Cliff mirror wall highlight */}
            <line x1="458" y1="62" x2="458" y2="142" stroke="#facc15" strokeWidth="6" strokeLinecap="round" />
            {/* Identical mirrored golden triple ripple returning */}
            <path d="M442 124 L250 124" fill="none" stroke="#f59e0b" strokeWidth="4.5" strokeLinecap="round" />
            <polygon points="236,124 252,115 252,133" fill="#d97706" />
            <path d="M388 112 Q376 124 388 136" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
            <path d="M368 106 Q352 124 368 142" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
            <path d="M348 100 Q328 124 348 148" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}

        {/* Celebratory golden echo glow burst on solved */}
        {solved && (
          <g data-testid="canyon-echo-celebration">
            <path
              d="M454 96 Q314 166 156 102"
              fill="none"
              stroke="#facc15"
              strokeWidth="7"
              opacity="0.85"
              strokeLinecap="round"
            />
            <polygon
              points="266,44 270,53 280,54 272,60 275,70 266,64 257,70 260,60 252,54 262,53"
              fill="#facc15"
              stroke="#b45309"
              strokeWidth="1.6"
            />
            <polygon
              points="372,46 376,55 386,56 378,62 381,72 372,66 363,72 366,62 358,56 368,55"
              fill="#fbbf24"
              stroke="#b45309"
              strokeWidth="1.6"
            />
            <circle cx="176" cy="54" r="5" fill="#10b981" />
            <circle cx="436" cy="54" r="5" fill="#f59e0b" />
          </g>
        )}
      </svg>
    </div>
  );
}
