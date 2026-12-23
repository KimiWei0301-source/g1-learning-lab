import { useId } from 'react';
import type { L06SwingSceneId } from '../engine/mandarinL06Engine';

export interface CloudSwingStageProps {
  sceneId?: L06SwingSceneId;
  solved?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Original Grade-1 vector manipulative for Mandarin L6 Stage 3 【雲朵秋千高低配】 & HomePage preview.
 * - `viewBox="0 0 640 205"`, `useId()`-scoped `<defs>`, ZERO `<title>`, ZERO Chinese spoilers.
 * - Supports 6 dynamic cloud-swing height & nature greeting scenes:
 *   `high_sky`, `low_grass`, `flower_field`, `sky_search`, `accompany`, `up_down`.
 */
export function CloudSwingStage({
  sceneId = 'high_sky',
  solved = false,
  compact = false,
  className = '',
}: CloudSwingStageProps) {
  const uid = useId().replace(/:/g, '');
  const skyGrad = `l06-sky-${uid}`;
  const grassGrad = `l06-grass-${uid}`;

  const renderSprite = (
    cx: number,
    cy: number,
    shirtColor: string,
    headColor = '#fde047',
    waveArms = false,
  ) => (
    <g>
      {/* Body */}
      <ellipse cx={cx} cy={cy + 14} rx="12" ry="12" fill={shirtColor} stroke="#0f172a" strokeWidth="1.8" />
      {/* Arms */}
      {waveArms ? (
        <>
          <line x1={cx - 10} y1={cy + 8} x2={cx - 21} y2={cy - 4} stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
          <line x1={cx + 10} y1={cy + 8} x2={cx + 21} y2={cy - 4} stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
        </>
      ) : (
        <>
          <line x1={cx - 10} y1={cy + 10} x2={cx - 16} y2={cy + 2} stroke="#0f172a" strokeWidth="2.6" strokeLinecap="round" />
          <line x1={cx + 10} y1={cy + 10} x2={cx + 16} y2={cy + 2} stroke="#0f172a" strokeWidth="2.6" strokeLinecap="round" />
        </>
      )}
      {/* Head */}
      <circle cx={cx} cy={cy - 4} r="12" fill={headColor} stroke="#0f172a" strokeWidth="1.8" />
      <circle cx={cx - 4} cy={cy - 6} r="1.8" fill="#0f172a" />
      <circle cx={cx + 4} cy={cy - 6} r="1.8" fill="#0f172a" />
      <path d={`M${cx - 4} ${cy} Q${cx} ${cy + 4} ${cx + 4} ${cy}`} fill="none" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />
      {/* Little cheeks */}
      <circle cx={cx - 7} cy={cy - 2} r="2" fill="#fda4af" opacity="0.8" />
      <circle cx={cx + 7} cy={cy - 2} r="2" fill="#fda4af" opacity="0.8" />
    </g>
  );

  if (compact) {
    return (
      <div
        className={`w-full flex items-center justify-center select-none ${className}`}
        data-testid="cloud-swing-stage"
      >
        <svg viewBox="0 0 640 205" className="w-full h-full block rounded-lg overflow-hidden" aria-hidden="true">
          <defs>
            <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="60%" stopColor="#bae6fd" />
              <stop offset="100%" stopColor="#fef9c3" />
            </linearGradient>
            <linearGradient id={grassGrad} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#86efac" />
              <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="640" height="205" fill={`url(#${skyGrad})`} />
          {/* Smiling sun & clouds */}
          <circle cx="96" cy="48" r="24" fill="#fde047" stroke="#f59e0b" strokeWidth="3" />
          <g fill="#ffffff" opacity="0.95">
            <circle cx="432" cy="48" r="20" />
            <circle cx="456" cy="40" r="24" />
            <circle cx="482" cy="48" r="19" />
            <circle cx="456" cy="54" r="18" />
          </g>
          {/* Meadow & wildflowers */}
          <path d="M0 156 Q180 138 360 154 T640 148 L640 205 L0 205 Z" fill={`url(#${grassGrad})`} />
          <circle cx="470" cy="172" r="9" fill="#f472b6" />
          <circle cx="470" cy="172" r="3.5" fill="#fef08a" />
          <circle cx="520" cy="164" r="9" fill="#fb923c" />
          <circle cx="520" cy="164" r="3.5" fill="#ffffff" />
          <circle cx="566" cy="176" r="9" fill="#c084fc" />
          <circle cx="566" cy="176" r="3.5" fill="#fef08a" />
          {/* Wooden A-frame swing set */}
          <line x1="190" y1="32" x2="152" y2="178" stroke="#92400e" strokeWidth="10" strokeLinecap="round" />
          <line x1="190" y1="32" x2="226" y2="178" stroke="#b45309" strokeWidth="9" strokeLinecap="round" />
          <line x1="350" y1="32" x2="318" y2="178" stroke="#b45309" strokeWidth="9" strokeLinecap="round" />
          <line x1="350" y1="32" x2="388" y2="178" stroke="#92400e" strokeWidth="10" strokeLinecap="round" />
          <line x1="176" y1="32" x2="364" y2="32" stroke="#78350f" strokeWidth="12" strokeLinecap="round" />
          {/* Swing soaring high toward the cloud */}
          <line x1="258" y1="34" x2="338" y2="96" stroke="#d97706" strokeWidth="4" />
          <line x1="286" y1="34" x2="366" y2="96" stroke="#d97706" strokeWidth="4" />
          <rect x="330" y="92" width="44" height="10" rx="5" fill="#92400e" />
          {renderSprite(352, 74, '#14b8a6', '#fde047', true)}
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full max-w-[640px] xl:max-w-[740px] aspect-[640/205] mx-auto rounded-3xl overflow-hidden border-2 shadow-sm select-none transition-all ${
        solved ? 'border-emerald-400 ring-4 ring-emerald-200/70' : 'border-teal-300'
      } ${className}`}
      data-testid="cloud-swing-stage"
      data-scene-id={sceneId}
      data-solved={solved ? 'true' : 'false'}
    >
      <svg viewBox="0 0 640 205" className="w-full h-full block" aria-hidden="true">
        <defs>
          <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="58%" stopColor="#bae6fd" />
            <stop offset="100%" stopColor="#fef9c3" />
          </linearGradient>
          <linearGradient id={grassGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="100%" stopColor="#16a34a" />
          </linearGradient>
        </defs>

        {/* Sky backdrop */}
        <rect x="0" y="0" width="640" height="205" fill={`url(#${skyGrad})`} />

        {/* Smiling sun at upper-left */}
        <g>
          <circle cx="76" cy="46" r="24" fill="#fde047" stroke="#f59e0b" strokeWidth="2.8" />
          <circle cx="69" cy="42" r="2.2" fill="#92400e" />
          <circle cx="83" cy="42" r="2.2" fill="#92400e" />
          <path d="M70 51 Q76 56 82 51" fill="none" stroke="#92400e" strokeWidth="2.2" strokeLinecap="round" />
        </g>

        {/* Fluffy upper clouds */}
        <g fill="#ffffff" opacity="0.96">
          <circle cx="448" cy="44" r="18" />
          <circle cx="472" cy="36" r="24" />
          <circle cx="498" cy="44" r="19" />
          <circle cx="472" cy="50" r="18" />
          <circle cx="556" cy="58" r="13" />
          <circle cx="574" cy="52" r="16" />
          <circle cx="592" cy="58" r="13" />
        </g>

        {/* Green lawn meadow */}
        <path d="M0 156 Q190 138 380 154 T640 146 L640 205 L0 205 Z" fill={`url(#${grassGrad})`} />

        {/* Cute grass tufts at bottom-left */}
        <g stroke="#15803d" strokeWidth="3.5" strokeLinecap="round" fill="none">
          <path d="M96 184 Q90 166 82 162" />
          <path d="M104 184 Q104 162 104 156" />
          <path d="M112 184 Q118 166 126 162" />
          <path d="M150 188 Q144 172 138 168" />
          <path d="M158 188 Q162 170 168 166" />
        </g>

        {/* Vibrant flower field at right */}
        <g>
          {[
            { x: 468, y: 170, c: '#f472b6' },
            { x: 504, y: 162, c: '#fb923c' },
            { x: 540, y: 174, c: '#c084fc' },
            { x: 576, y: 164, c: '#facc15' },
            { x: 608, y: 176, c: '#fb7185' },
          ].map((fl) => (
            <g key={fl.x}>
              <line x1={fl.x} y1={fl.y} x2={fl.x} y2={fl.y + 20} stroke="#15803d" strokeWidth="3" strokeLinecap="round" />
              <circle cx={fl.x - 6} cy={fl.y} r="5.5" fill={fl.c} />
              <circle cx={fl.x + 6} cy={fl.y} r="5.5" fill={fl.c} />
              <circle cx={fl.x} cy={fl.y - 6} r="5.5" fill={fl.c} />
              <circle cx={fl.x} cy={fl.y + 6} r="5.5" fill={fl.c} />
              <circle cx={fl.x} cy={fl.y} r="4.5" fill="#fef08a" />
            </g>
          ))}
        </g>

        {/* Wooden A-frame swing structure */}
        <line x1="176" y1="30" x2="138" y2="178" stroke="#92400e" strokeWidth="9.5" strokeLinecap="round" />
        <line x1="176" y1="30" x2="210" y2="178" stroke="#b45309" strokeWidth="8.5" strokeLinecap="round" />
        <line x1="376" y1="30" x2="344" y2="178" stroke="#b45309" strokeWidth="8.5" strokeLinecap="round" />
        <line x1="376" y1="30" x2="414" y2="178" stroke="#92400e" strokeWidth="9.5" strokeLinecap="round" />
        <line x1="162" y1="30" x2="390" y2="30" stroke="#78350f" strokeWidth="11" strokeLinecap="round" />

        {/* Scene-specific swing pose & highlight cues (ZERO Chinese text) */}
        {sceneId === 'high_sky' && (
          <g>
            {/* Glowing sky-greeting halo near upper cloud */}
            <ellipse
              cx="474"
              cy="46"
              rx="60"
              ry="32"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="3.5"
              strokeDasharray="8 6"
            />
            {/* Swing soaring high right toward cloud */}
            <line x1="258" y1="32" x2="352" y2="82" stroke="#d97706" strokeWidth="3.8" />
            <line x1="286" y1="32" x2="380" y2="82" stroke="#d97706" strokeWidth="3.8" />
            <rect x="344" y="78" width="44" height="10" rx="5" fill="#92400e" />
            {renderSprite(366, 60, '#14b8a6', '#fde047', true)}
            {/* Upward breeze arc */}
            <path
              d="M272 138 Q330 132 356 100"
              fill="none"
              stroke="#f97316"
              strokeWidth="4"
              strokeDasharray="7 6"
              strokeLinecap="round"
            />
            <polygon points="362,92 348,98 358,108" fill="#f97316" />
          </g>
        )}

        {sceneId === 'low_grass' && (
          <g>
            {/* Glowing highlight around bottom grass tufts */}
            <ellipse
              cx="126"
              cy="172"
              rx="62"
              ry="24"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="3.5"
              strokeDasharray="8 6"
            />
            {/* Swing dipping low near the green grass */}
            <line x1="256" y1="32" x2="210" y2="152" stroke="#d97706" strokeWidth="3.8" />
            <line x1="284" y1="32" x2="238" y2="152" stroke="#d97706" strokeWidth="3.8" />
            <rect x="202" y="148" width="44" height="10" rx="5" fill="#92400e" />
            {renderSprite(224, 130, '#0ea5e9', '#fde047', true)}
            {/* Friendly wave lines toward grass */}
            <path d="M196 146 Q180 152 172 162" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeDasharray="5 5" strokeLinecap="round" />
          </g>
        )}

        {sceneId === 'flower_field' && (
          <g>
            {/* Highlight around vibrant flower field */}
            <ellipse
              cx="536"
              cy="168"
              rx="88"
              ry="28"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="3.5"
              strokeDasharray="8 6"
            />
            {/* Swing leaning toward flower field */}
            <line x1="264" y1="32" x2="322" y2="132" stroke="#d97706" strokeWidth="3.8" />
            <line x1="292" y1="32" x2="350" y2="132" stroke="#d97706" strokeWidth="3.8" />
            <rect x="314" y="128" width="44" height="10" rx="5" fill="#92400e" />
            {renderSprite(336, 110, '#f43f5e', '#fde047', false)}
            {/* Curious dotted line & bubble toward flowers */}
            <path d="M372 126 Q418 134 452 152" fill="none" stroke="#f97316" strokeWidth="4" strokeDasharray="6 6" strokeLinecap="round" />
            <polygon points="460,156 446,156 452,145" fill="#f97316" />
          </g>
        )}

        {sceneId === 'sky_search' && (
          <g>
            {/* Highlight halo in high blue sky with twinkling stars */}
            <ellipse
              cx="474"
              cy="46"
              rx="68"
              ry="34"
              fill="none"
              stroke="#0284c7"
              strokeWidth="3.5"
              strokeDasharray="8 6"
            />
            <polygon points="434,26 437,33 444,34 439,39 440,46 434,42 428,46 429,39 424,34 431,33" fill="#facc15" />
            <polygon points="524,24 527,31 534,32 529,37 530,44 524,40 518,44 519,37 514,32 521,31" fill="#facc15" />
            {/* Sprite sitting on swing gazing upward toward sky */}
            <line x1="258" y1="32" x2="262" y2="138" stroke="#d97706" strokeWidth="3.8" />
            <line x1="286" y1="32" x2="290" y2="138" stroke="#d97706" strokeWidth="3.8" />
            <rect x="254" y="134" width="44" height="10" rx="5" fill="#92400e" />
            {renderSprite(276, 116, '#8b5cf6', '#fde047', false)}
            {/* Upward gaze arrow toward upper sky */}
            <path d="M304 102 Q364 78 416 60" fill="none" stroke="#0284c7" strokeWidth="4" strokeDasharray="6 6" strokeLinecap="round" />
            <polygon points="424,56 410,55 415,67" fill="#0284c7" />
          </g>
        )}

        {sceneId === 'accompany' && (
          <g>
            {/* Two swings side by side with two happy friends swinging together */}
            <line x1="220" y1="32" x2="210" y2="134" stroke="#d97706" strokeWidth="3.5" />
            <line x1="246" y1="32" x2="236" y2="134" stroke="#d97706" strokeWidth="3.5" />
            <rect x="202" y="130" width="42" height="9" rx="4.5" fill="#92400e" />
            {renderSprite(223, 112, '#14b8a6', '#fde047', true)}

            <line x1="306" y1="32" x2="316" y2="134" stroke="#d97706" strokeWidth="3.5" />
            <line x1="332" y1="32" x2="342" y2="134" stroke="#d97706" strokeWidth="3.5" />
            <rect x="308" y="130" width="42" height="9" rx="4.5" fill="#92400e" />
            {renderSprite(329, 112, '#f97316', '#fed7aa', true)}

            {/* Warm friendship heart floating between both friends */}
            <path
              d="M276 82 C276 74 264 74 264 83 C264 91 276 99 276 99 C276 99 288 91 288 83 C288 74 276 74 276 82 Z"
              fill="#fb7185"
              stroke="#e11d48"
              strokeWidth="2"
            />
          </g>
        )}

        {sceneId === 'up_down' && (
          <g>
            {/* Low ghost swing silhouette (left) */}
            <g opacity="0.45">
              <line x1="258" y1="32" x2="206" y2="144" stroke="#94a3b8" strokeWidth="3" strokeDasharray="5 4" />
              <line x1="286" y1="32" x2="234" y2="144" stroke="#94a3b8" strokeWidth="3" strokeDasharray="5 4" />
              <rect x="198" y="140" width="44" height="9" rx="4.5" fill="#64748b" />
            </g>
            {/* High active swing silhouette (right) */}
            <line x1="258" y1="32" x2="346" y2="88" stroke="#d97706" strokeWidth="3.8" />
            <line x1="286" y1="32" x2="374" y2="88" stroke="#d97706" strokeWidth="3.8" />
            <rect x="338" y="84" width="44" height="10" rx="5" fill="#92400e" />
            {renderSprite(360, 66, '#14b8a6', '#fde047', true)}
            {/* Bidirectional high-low pendulum motion arc */}
            <path
              d="M222 158 Q296 164 358 112"
              fill="none"
              stroke="#f97316"
              strokeWidth="4.5"
              strokeDasharray="8 6"
              strokeLinecap="round"
            />
            <polygon points="365,105 351,110 360,120" fill="#f97316" />
            <polygon points="214,156 228,151 226,164" fill="#f97316" />
          </g>
        )}

        {/* Celebration sparkles when solved */}
        {solved && (
          <g>
            <polygon
              points="318,24 322,34 333,35 325,42 327,52 318,46 309,52 311,42 303,35 314,34"
              fill="#facc15"
              stroke="#ca8a04"
              strokeWidth="1.5"
            />
            <polygon
              points="586,28 589,36 598,37 591,42 593,50 586,45 579,50 581,42 574,37 583,36"
              fill="#fb7185"
              stroke="#e11d48"
              strokeWidth="1.4"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
