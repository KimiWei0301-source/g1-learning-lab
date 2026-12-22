import { useId } from 'react';
import type { L04StarrySceneId } from '../engine/mandarinL04Engine';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';

export interface StarryQuestionSceneProps {
  sceneId?: L04StarrySceneId;
  /** Compact static thumbnail for HomePage 2x2 Mandarin card */
  compact?: boolean;
  /** Populated ONLY once the child chooses the correct question bubble */
  filledBubbleText?: string | null;
  className?: string;
}

/**
 * Original Stage 3 & HomePage manipulative for Mandarin 1A Lesson 4 《請問》:
 * Starry Question Bubble Stage (`viewBox="0 0 640 205"`).
 * - All `<defs>` isolated via `useId()`, ZERO `<title>`, ZERO pre-solve Chinese text inside SVG.
 * - Supports 6 natural night-sky & morning scenes + detective speech bubble (`?` -> filled polite question).
 */
export function StarryQuestionScene({
  sceneId = 'many_stars',
  compact = false,
  filledBubbleText = null,
  className = '',
}: StarryQuestionSceneProps) {
  const uid = useId().replace(/:/g, '');
  const skyGrad = `l04-sky-${uid}`;
  const hillGrad = `l04-hill-${uid}`;
  const frameClip = `l04-clip-${uid}`;

  const isMorningScene =
    sceneId === 'big_sky' ||
    sceneId === 'tall_mountain' ||
    sceneId === 'sunrise_dew' ||
    sceneId === 'ask_polite';

  const skyTop = isMorningScene
    ? sceneId === 'sunrise_dew'
      ? '#fed7aa'
      : '#38bdf8'
    : '#1e1b4b';
  const skyMid = isMorningScene
    ? sceneId === 'sunrise_dew'
      ? '#fef08a'
      : '#bae6fd'
    : '#312e81';
  const skyBottom = isMorningScene
    ? sceneId === 'sunrise_dew'
      ? '#fef9c3'
      : '#e0f2fe'
    : '#4338ca';

  const hillTop = isMorningScene ? '#86efac' : '#34d399';
  const hillBottom = isMorningScene ? '#22c55e' : '#059669';

  if (compact) {
    return (
      <div
        className={`w-full flex items-center justify-center ${className}`}
        data-testid="starry-question-scene"
        data-compact="true"
      >
        <svg
          viewBox="0 0 640 205"
          className="w-full h-auto max-h-[82px] xl:max-h-[112px] select-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="65%" stopColor="#312e81" />
              <stop offset="100%" stopColor="#4f46e5" />
            </linearGradient>
            <linearGradient id={hillGrad} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4ade80" />
              <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
            <clipPath id={frameClip}>
              <rect x="6" y="6" width="628" height="193" rx="26" />
            </clipPath>
          </defs>

          <rect x="6" y="6" width="628" height="193" rx="26" fill={`url(#${skyGrad})`} />

          <g clipPath={`url(#${frameClip})`}>
            {/* Crescent moon & glowing stars */}
            <circle cx="96" cy="54" r="24" fill="#fde047" />
            <circle cx="106" cy="46" r="20" fill="#1e1b4b" />
            <polygon points="186,38 190,48 201,49 193,56 195,66 186,60 177,66 179,56 171,49 182,48" fill="#fde047" />
            <polygon points="274,58 277,65 285,66 279,71 280,78 274,74 268,78 269,71 263,66 271,65" fill="#fef08a" />
            <polygon points="354,36 357,44 366,45 359,51 361,59 354,54 347,59 349,51 342,45 351,44" fill="#fde047" />
            <circle cx="232" cy="34" r="4" fill="#ffffff" opacity="0.9" />
            <circle cx="318" cy="72" r="3.5" fill="#ffffff" opacity="0.85" />

            {/* Rolling night meadow & cute tall grass sprout */}
            <path d="M6 144 Q190 112 380 132 T634 126 L634 199 L6 199 Z" fill={`url(#${hillGrad})`} />
            <path d="M168 158 Q154 130 136 126" fill="none" stroke="#15803d" strokeWidth="6" strokeLinecap="round" />
            <path d="M168 158 Q182 128 202 124" fill="none" stroke="#15803d" strokeWidth="6" strokeLinecap="round" />
            <circle cx="168" cy="148" r="10" fill="#86efac" stroke="#15803d" strokeWidth="2.5" />

            {/* Cute starry detective & mystery bubble */}
            <rect x="434" y="28" width="156" height="62" rx="22" fill="#ffffff" stroke="#fbbf24" strokeWidth="4" />
            <polygon points="484,88 502,88 490,104" fill="#ffffff" stroke="#fbbf24" strokeWidth="3" />
            <rect x="480" y="82" width="26" height="10" fill="#ffffff" />
            <circle cx="512" cy="59" r="18" fill="#fef3c7" />
            <path d="M506 53 C506 47 518 47 518 54 C518 58 512 59 512 64" fill="none" stroke="#d97706" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="512" cy="71" r="2.8" fill="#d97706" />

            {/* Little detective head & magnifier */}
            <circle cx="496" cy="140" r="24" fill="#fde68a" stroke="#92400e" strokeWidth="3" />
            <path d="M470 128 Q496 106 522 128 Z" fill="#6366f1" stroke="#312e81" strokeWidth="2.5" />
            <circle cx="488" cy="138" r="3" fill="#0f172a" />
            <circle cx="504" cy="138" r="3" fill="#0f172a" />
            <path d="M490 148 Q496 154 502 148" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="450" cy="136" r="14" fill="#e0f2fe" stroke="#f59e0b" strokeWidth="4" />
            <line x1="460" y1="146" x2="472" y2="158" stroke="#92400e" strokeWidth="5" strokeLinecap="round" />
          </g>

          <rect x="6" y="6" width="628" height="193" rx="26" fill="none" stroke="#818cf8" strokeWidth="3" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full max-w-[640px] xl:max-w-[740px] aspect-[640/205] mx-auto rounded-3xl overflow-hidden border-2 border-indigo-300 shadow-sm select-none ${className}`}
      data-testid="starry-question-scene"
      data-scene-id={sceneId}
      data-filled={filledBubbleText ? 'true' : 'false'}
    >
      <svg viewBox="0 0 640 205" className="w-full h-full block" aria-hidden="true">
        <defs>
          <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="60%" stopColor={skyMid} />
            <stop offset="100%" stopColor={skyBottom} />
          </linearGradient>
          <linearGradient id={hillGrad} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={hillTop} />
            <stop offset="100%" stopColor={hillBottom} />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="640" height="205" fill={`url(#${skyGrad})`} />

        {/* Scene-specific pure vector nature backdrop on left/center */}
        {sceneId === 'big_sky' && (
          <g>
            {/* Expansive blue sky with fluffy clouds & wide horizon arrows */}
            <g fill="#ffffff" opacity="0.92">
              <ellipse cx="92" cy="52" rx="38" ry="15" />
              <ellipse cx="116" cy="44" rx="24" ry="13" />
              <ellipse cx="222" cy="70" rx="34" ry="13" />
              <ellipse cx="242" cy="63" rx="20" ry="11" />
            </g>
            {/* Golden wide-open sky expanse arcs */}
            <path d="M36 98 Q145 24 268 98" fill="none" stroke="#fbbf24" strokeWidth="4" strokeDasharray="8 6" strokeLinecap="round" />
            <polygon points="32,92 22,104 40,104" fill="#fbbf24" />
            <polygon points="272,92 282,104 264,104" fill="#fbbf24" />
            <circle cx="154" cy="36" r="14" fill="#fde047" />
          </g>
        )}

        {sceneId === 'tall_mountain' && (
          <g>
            {/* Towering mountain peaks reaching clouds */}
            <polygon points="18,162 104,46 190,162" fill="#475569" stroke="#334155" strokeWidth="3" />
            <polygon points="84,73 104,46 124,73 112,68 104,76 96,68" fill="#f8fafc" />
            <polygon points="118,166 198,28 286,166" fill="#0f766e" stroke="#115e59" strokeWidth="3" />
            <polygon points="175,66 198,28 221,66 208,58 198,68 188,58" fill="#f8fafc" />
            {/* Upward height sparkle arrow */}
            <line x1="252" y1="128" x2="252" y2="38" stroke="#f59e0b" strokeWidth="4.5" strokeDasharray="6 5" strokeLinecap="round" />
            <polygon points="242,46 252,26 262,46" fill="#f59e0b" />
          </g>
        )}

        {sceneId === 'many_stars' && (
          <g>
            <circle cx="64" cy="48" r="22" fill="#fde047" />
            <circle cx="74" cy="40" r="18" fill="#1e1b4b" />
            <polygon points="146,34 150,45 162,46 153,54 155,65 146,59 137,65 139,54 130,46 142,45" fill="#fde047" />
            <polygon points="222,52 226,62 237,63 229,70 231,80 222,74 213,80 215,70 207,63 218,62" fill="#fef08a" />
            <polygon points="104,96 108,104 117,105 110,111 112,119 104,114 96,119 98,111 91,105 100,104" fill="#fde047" />
            <polygon points="178,94 181,101 189,102 183,107 185,115 178,110 171,115 173,107 167,102 175,101" fill="#facc15" />
            <polygon points="264,34 267,42 276,43 269,48 271,56 264,51 257,56 259,48 252,43 261,42" fill="#fde047" />
            <circle cx="192" cy="30" r="4" fill="#ffffff" />
            <circle cx="132" cy="76" r="3.5" fill="#ffffff" />
            <circle cx="258" cy="96" r="4" fill="#ffffff" />
            <circle cx="48" cy="108" r="3" fill="#fef08a" />
          </g>
        )}

        {sceneId === 'sunrise_dew' && (
          <g>
            {/* Glowing golden sunrise peeking over meadow */}
            <circle cx="122" cy="126" r="46" fill="#f59e0b" opacity="0.28" />
            <circle cx="122" cy="126" r="32" fill="#facc15" stroke="#f97316" strokeWidth="3" />
            {[-60, -30, 0, 30, 60].map((deg) => (
              <line
                key={deg}
                x1="122"
                y1="126"
                x2={122 + Math.sin((deg * Math.PI) / 180) * 62}
                y2={126 - Math.cos((deg * Math.PI) / 180) * 62}
                stroke="#f59e0b"
                strokeWidth="4"
                strokeLinecap="round"
                opacity="0.7"
              />
            ))}
            {/* Dashed evaporating tiny blue water droplets floating up from grass */}
            <path d="M214 140 Q222 126 230 140 A9 9 0 1 1 214 140 Z" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.5" strokeDasharray="3 2" />
            <path d="M248 112 Q254 100 260 112 A7 7 0 1 1 248 112 Z" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" strokeDasharray="3 2" opacity="0.8" />
            <path d="M226 86 Q230 78 234 86 A5 5 0 1 1 226 86 Z" fill="#f0f9ff" stroke="#0284c7" strokeWidth="1.8" strokeDasharray="2 2" opacity="0.6" />
          </g>
        )}

        {sceneId === 'ask_polite' && (
          <g>
            <circle cx="72" cy="44" r="18" fill="#fde047" />
            <g fill="#ffffff" opacity="0.9">
              <ellipse cx="182" cy="44" rx="28" ry="11" />
              <ellipse cx="204" cy="39" rx="18" ry="9" />
            </g>
            {/* Friendly waving sprout of grass with cute face */}
            <path d="M138 156 Q116 112 88 106" fill="none" stroke="#16a34a" strokeWidth="8" strokeLinecap="round" />
            <path d="M138 156 Q160 110 188 104" fill="none" stroke="#16a34a" strokeWidth="8" strokeLinecap="round" />
            <path d="M138 156 L138 92" fill="none" stroke="#22c55e" strokeWidth="8" strokeLinecap="round" />
            <circle cx="138" cy="126" r="18" fill="#bbf7d0" stroke="#15803d" strokeWidth="2.8" />
            <circle cx="132" cy="123" r="2.6" fill="#0f172a" />
            <circle cx="144" cy="123" r="2.6" fill="#0f172a" />
            <path d="M132 131 Q138 136 144 131" fill="none" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
            {/* Friendly polite wave arcs */}
            <path d="M210 116 Q224 106 238 116" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M216 128 Q228 120 240 128" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        )}

        {sceneId === 'high_sky_reply' && (
          <g>
            {/* Five glowing stars arranged in a neat countable arc */}
            {[
              [58, 86],
              [106, 56],
              [162, 44],
              [218, 56],
              [266, 86],
            ].map(([cx, cy], idx) => (
              <g key={idx} transform={`translate(${cx}, ${cy})`}>
                <polygon
                  points="0,-16 4.5,-5 16,-4 7,3.5 10,15 0,9 -10,15 -7,3.5 -16,-4 -4.5,-5"
                  fill="#fde047"
                  stroke="#f59e0b"
                  strokeWidth="1.8"
                />
              </g>
            ))}
            <path d="M58 110 Q162 84 266 110" fill="none" stroke="#93c5fd" strokeWidth="3" strokeDasharray="6 5" strokeLinecap="round" />
          </g>
        )}

        {/* Rolling meadow lawn */}
        <path d="M0 148 Q190 122 390 140 T640 132 L640 205 L0 205 Z" fill={`url(#${hillGrad})`} />

        {/* Small grass tufts on meadow */}
        <path d="M72 178 L66 164 M72 178 L78 164" stroke="#15803d" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M242 174 L236 160 M242 174 L248 160" stroke="#15803d" strokeWidth="3.5" strokeLinecap="round" />

        {/* Right-side little starry detective holding magnifying glass */}
        <g transform="translate(546, 134) scale(0.88)">
          {/* Detective cloak */}
          <path d="M-24 68 L-16 26 L16 26 L24 68 Z" fill="#6366f1" stroke="#312e81" strokeWidth="2.8" />
          {/* Head */}
          <circle cx="0" cy="8" r="22" fill="#fde68a" stroke="#92400e" strokeWidth="2.8" />
          {/* Starry detective cap */}
          <path d="M-24 -2 Q0 -24 24 -2 Z" fill="#4f46e5" stroke="#312e81" strokeWidth="2.5" />
          <polygon points="0,-16 2.5,-10 9,-9.5 4,-5.5 5.5,0.5 0,-3 -5.5,0.5 -4,-5.5 -9,-9.5 -2.5,-10" fill="#fde047" />
          {/* Smiling eyes & mouth */}
          <circle cx="-7" cy="8" r="2.8" fill="#0f172a" />
          <circle cx="7" cy="8" r="2.8" fill="#0f172a" />
          <path d="M-6 17 Q0 23 6 17" fill="none" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
          {/* Mini golden magnifier in hand */}
          <circle cx="-36" cy="18" r="14" fill="#e0f2fe" stroke="#f59e0b" strokeWidth="4" />
          <line x1="-26" y1="28" x2="-15" y2="40" stroke="#92400e" strokeWidth="5" strokeLinecap="round" />
        </g>

        {/* Speech bubble pointer tail */}
        <polygon
          points="492,90 512,90 524,108"
          fill={filledBubbleText ? '#ecfdf5' : '#ffffff'}
          stroke={filledBubbleText ? '#10b981' : '#f59e0b'}
          strokeWidth="3.5"
        />
      </svg>

      {/* Speech Bubble overlay positioned cleanly on upper-right above detective */}
      <div
        className={`absolute flex items-center justify-center rounded-3xl border-4 px-4 py-1.5 shadow-md transition-all ${
          filledBubbleText
            ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
            : 'bg-white/95 border-amber-400 text-amber-500'
        }`}
        style={{ left: '46%', top: '6%', width: '49%', height: '39%' }}
      >
        {filledBubbleText ? (
          <span
            className="text-[26px] xl:text-[30px] font-extrabold leading-[1.2] text-center"
            data-testid="starry-bubble-filled"
          >
            <ZhuyinText text={filledBubbleText} className="leading-[1.2]" />
          </span>
        ) : (
          <span
            className="font-clock-num text-[48px] xl:text-[54px] font-extrabold leading-none"
            data-testid="starry-bubble-mystery"
          >
            ?
          </span>
        )}
      </div>
    </div>
  );
}
