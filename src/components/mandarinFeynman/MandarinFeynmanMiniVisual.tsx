import { useId } from 'react';
import type { MandarinFeynmanMissionId } from './mandarinFeynmanEngine';

export interface MandarinFeynmanMiniVisualProps {
  missionId: MandarinFeynmanMissionId;
  step?: 1 | 2 | 3;
  className?: string;
}

/**
 * Pure-vector visual illustrations for all 8 Grade-1 Mandarin StarFox Feynman Lab missions.
 * - Uses React useId() to isolate every <defs> gradient ID.
 * - Strictly ZERO SVG <title> tooltips, ZERO Zhuyin spoiler symbols, and ZERO Step 1 answer reveals.
 * - All Hanzi shapes inside SVG use `.font-parent-plain` and the SVG is marked `aria-hidden="true"`.
 */
export function MandarinFeynmanMiniVisual({
  missionId,
  step = 1,
  className = 'w-full h-full',
}: MandarinFeynmanMiniVisualProps) {
  const uid = useId().replace(/:/g, '');
  const skyGrad = `mf-sky-${uid}`;
  const emeraldCardGrad = `mf-em-${uid}`;
  const amberCardGrad = `mf-am-${uid}`;
  const valleyGrad = `mf-val-${uid}`;
  const sunGrad = `mf-sun-${uid}`;

  const showCue = step >= 2;

  return (
    <svg
      viewBox="0 0 280 180"
      className={`${className} select-none block`}
      aria-hidden="true"
      data-testid={`mandarin-feynman-visual-${missionId}`}
      data-visual-step={step}
    >
      <defs>
        <linearGradient id={skyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#fefce8" />
        </linearGradient>
        <linearGradient id={emeraldCardGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ecfdf5" />
          <stop offset="100%" stopColor="#ffffff" />
        </linearGradient>
        <linearGradient id={amberCardGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="100%" stopColor="#ffffff" />
        </linearGradient>
        <linearGradient id={valleyGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <radialGradient id={sunGrad} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </radialGradient>
      </defs>

      {/* 1. Left & Right look-alike shape inspection (ZERO answer cue on Step 1) */}
      {missionId === 'mandarin-feynman-left-right' && (
        <g>
          <rect
            x="18"
            y="22"
            width="112"
            height="136"
            rx="20"
            fill={`url(#${emeraldCardGrad})`}
            stroke={showCue ? '#10b981' : '#94a3b8'}
            strokeWidth={showCue ? 3.5 : 2.5}
          />
          <rect
            x="150"
            y="22"
            width="112"
            height="136"
            rx="20"
            fill={`url(#${amberCardGrad})`}
            stroke={showCue ? '#0284c7' : '#94a3b8'}
            strokeWidth={showCue ? 3.5 : 2.5}
          />

          {/* Soft lower-right highlight box ONLY on Step 2/3 */}
          {showCue && (
            <>
              <rect
                x="62"
                y="76"
                width="44"
                height="40"
                rx="10"
                fill="#bbf7d0"
                stroke="#059669"
                strokeWidth="2.4"
              />
              <rect
                x="194"
                y="76"
                width="44"
                height="40"
                rx="10"
                fill="#bae6fd"
                stroke="#0284c7"
                strokeWidth="2.4"
              />
            </>
          )}

          <text
            x="74"
            y="108"
            textAnchor="middle"
            className="font-parent-plain"
            fontSize="74"
            fontWeight="800"
            fill="#0f172a"
          >
            左
          </text>
          <text
            x="206"
            y="108"
            textAnchor="middle"
            className="font-parent-plain"
            fontSize="74"
            fontWeight="800"
            fill="#0f172a"
          >
            右
          </text>

          {/* Bottom clue icons ONLY after Step 1 solved */}
          {showCue ? (
            <>
              <rect x="44" y="128" width="60" height="22" rx="10" fill="#10b981" />
              <text
                x="74"
                y="144"
                textAnchor="middle"
                className="font-parent-plain"
                fontSize="16"
                fontWeight="800"
                fill="#ffffff"
              >
                工
              </text>
              <rect x="176" y="128" width="60" height="22" rx="10" fill="#0284c7" />
              <text
                x="206"
                y="144"
                textAnchor="middle"
                className="font-parent-plain"
                fontSize="16"
                fontWeight="800"
                fill="#ffffff"
              >
                口
              </text>
            </>
          ) : (
            <>
              <circle cx="140" cy="90" r="15" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2.5" />
              <text
                x="140"
                y="97"
                textAnchor="middle"
                className="font-clock-num"
                fontSize="20"
                fontWeight="900"
                fill="#d97706"
              >
                ?
              </text>
            </>
          )}
        </g>
      )}

      {/* 2. Da / Tai / Tian one-stroke look-alike comparison (ZERO spoiler on Step 1) */}
      {missionId === 'mandarin-feynman-da-tai-tian' && (
        <g>
          {[
            { ch: '大', x: 14, stroke: '#94a3b8', fill: '#f8fafc' },
            { ch: '太', x: 100, stroke: showCue ? '#f59e0b' : '#94a3b8', fill: showCue ? '#fffbeb' : '#f8fafc' },
            { ch: '天', x: 186, stroke: showCue ? '#0284c7' : '#94a3b8', fill: showCue ? '#f0f9ff' : '#f8fafc' },
          ].map((tile) => (
            <g key={tile.ch}>
              <rect
                x={tile.x}
                y="26"
                width="80"
                height="128"
                rx="18"
                fill={tile.fill}
                stroke={tile.stroke}
                strokeWidth={showCue && tile.ch !== '大' ? 3.5 : 2.4}
              />
              <text
                x={tile.x + 40}
                y="112"
                textAnchor="middle"
                className="font-parent-plain"
                fontSize="60"
                fontWeight="800"
                fill="#0f172a"
              >
                {tile.ch}
              </text>
            </g>
          ))}

          {/* Stroke position visual markers ONLY on Step 2/3 */}
          {showCue && (
            <>
              {/* Sun dot highlight below 太 */}
              <circle cx="140" cy="136" r="9" fill={`url(#${sunGrad})`} stroke="#d97706" strokeWidth="2" />
              {/* Sky bar highlight above 天 */}
              <rect x="200" y="38" width="52" height="10" rx="5" fill="#38bdf8" stroke="#0284c7" strokeWidth="2" />
            </>
          )}
        </g>
      )}

      {/* 3. Ye / Ta / Chi word family (ZERO person/water spoiler on Step 1) */}
      {missionId === 'mandarin-feynman-ye-family' && (
        <g>
          {/* Base char 也 */}
          <rect
            x="16"
            y="50"
            width="80"
            height="80"
            rx="18"
            fill="#f8fafc"
            stroke="#64748b"
            strokeWidth="2.5"
          />
          <text
            x="56"
            y="108"
            textAnchor="middle"
            className="font-parent-plain"
            fontSize="52"
            fontWeight="800"
            fill="#0f172a"
          >
            也
          </text>

          {/* Branch arrows */}
          <path
            d="M 102 82 L 138 52 M 130 50 L 140 50 L 138 60"
            fill="none"
            stroke="#64748b"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 102 98 L 138 128 M 138 120 L 140 130 L 130 130"
            fill="none"
            stroke="#64748b"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Top target: 他 */}
          <rect
            x="148"
            y="16"
            width="116"
            height="68"
            rx="16"
            fill={showCue ? '#fef3c7' : '#ffffff'}
            stroke={showCue ? '#f59e0b' : '#94a3b8'}
            strokeWidth={showCue ? 3.2 : 2.4}
          />
          <text
            x="186"
            y="67"
            textAnchor="middle"
            className="font-parent-plain"
            fontSize="48"
            fontWeight="800"
            fill="#0f172a"
          >
            他
          </text>
          {/* Friendly person icon ONLY on Step 2/3 */}
          {showCue && (
            <g transform="translate(222 28)">
              <circle cx="14" cy="12" r="8" fill="#fb923c" stroke="#c2410c" strokeWidth="2" />
              <path d="M 3 38 Q 14 22 25 38 Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />
            </g>
          )}

          {/* Bottom target: 池 */}
          <rect
            x="148"
            y="96"
            width="116"
            height="68"
            rx="16"
            fill={showCue ? '#e0f2fe' : '#ffffff'}
            stroke={showCue ? '#0284c7' : '#94a3b8'}
            strokeWidth={showCue ? 3.2 : 2.4}
          />
          <text
            x="186"
            y="147"
            textAnchor="middle"
            className="font-parent-plain"
            fontSize="48"
            fontWeight="800"
            fill="#0f172a"
          >
            池
          </text>
          {/* Water droplets icon ONLY on Step 2/3 */}
          {showCue && (
            <g transform="translate(222 108)">
              <path
                d="M 14 2 Q 24 16 24 23 A 10 10 0 1 1 4 23 Q 4 16 14 2 Z"
                fill="#38bdf8"
                stroke="#0284c7"
                strokeWidth="2"
              />
              <circle cx="11" cy="21" r="2.5" fill="#ffffff" opacity="0.85" />
            </g>
          )}
        </g>
      )}

      {/* 4. Mouth vs Speech radical (請 vs 叫/哈, ZERO spoiler on Step 1) */}
      {missionId === 'mandarin-feynman-mouth-speech' && (
        <g>
          {/* Left tile: 請 */}
          <rect
            x="16"
            y="24"
            width="114"
            height="132"
            rx="18"
            fill={showCue ? '#eef2ff' : '#f8fafc'}
            stroke={showCue ? '#4f46e5' : '#94a3b8'}
            strokeWidth={showCue ? 3.5 : 2.4}
          />
          {showCue && (
            <rect
              x="38"
              y="52"
              width="28"
              height="68"
              rx="8"
              fill="#c7d2fe"
              stroke="#4f46e5"
              strokeWidth="2.2"
            />
          )}
          <text
            x="73"
            y="108"
            textAnchor="middle"
            className="font-parent-plain"
            fontSize="66"
            fontWeight="800"
            fill="#0f172a"
          >
            請
          </text>

          {/* Right stacked tiles: 叫 & 哈 */}
          <rect
            x="150"
            y="24"
            width="114"
            height="60"
            rx="16"
            fill={showCue ? '#fff7ed' : '#f8fafc'}
            stroke={showCue ? '#ea580c' : '#94a3b8'}
            strokeWidth={showCue ? 3 : 2.4}
          />
          <text
            x="192"
            y="70"
            textAnchor="middle"
            className="font-parent-plain"
            fontSize="44"
            fontWeight="800"
            fill="#0f172a"
          >
            叫
          </text>

          <rect
            x="150"
            y="96"
            width="114"
            height="60"
            rx="16"
            fill={showCue ? '#fff7ed' : '#f8fafc'}
            stroke={showCue ? '#ea580c' : '#94a3b8'}
            strokeWidth={showCue ? 3 : 2.4}
          />
          <text
            x="192"
            y="142"
            textAnchor="middle"
            className="font-parent-plain"
            fontSize="44"
            fontWeight="800"
            fill="#0f172a"
          >
            哈
          </text>

          {/* Sound wave cue ONLY on Step 2/3 */}
          {showCue && (
            <g stroke="#ea580c" strokeWidth="2.6" fill="none" strokeLinecap="round">
              <path d="M 228 45 Q 237 54 228 63" />
              <path d="M 237 39 Q 250 54 237 69" />
              <path d="M 228 117 Q 237 126 228 135" />
              <path d="M 237 111 Q 250 126 237 141" />
            </g>
          )}
        </g>
      )}

      {/* 5. Conjunction 和 reading (STRICT ZERO Zhuyin symbols inside SVG!) */}
      {missionId === 'mandarin-feynman-he-sound' && (
        <g>
          <rect x="10" y="12" width="260" height="156" rx="22" fill={`url(#${skyGrad})`} stroke="#fcd34d" strokeWidth="2.5" />
          {/* Sunlit path */}
          <path d="M 10 132 Q 140 116 270 132 L 270 168 L 10 168 Z" fill="#bbf7d0" />
          {/* Smiling morning sun */}
          <circle cx="236" cy="42" r="18" fill={`url(#${sunGrad})`} stroke="#d97706" strokeWidth="2" />

          {/* Left child */}
          <g transform="translate(36 52)">
            <circle cx="28" cy="24" r="16" fill="#fed7aa" stroke="#9a3412" strokeWidth="2.4" />
            <circle cx="23" cy="22" r="2.4" fill="#0f172a" />
            <circle cx="33" cy="22" r="2.4" fill="#0f172a" />
            <path d="M 23 29 Q 28 34 33 29" fill="none" stroke="#9a3412" strokeWidth="2" strokeLinecap="round" />
            <rect x="14" y="42" width="28" height="36" rx="12" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.4" />
            <line x1="42" y1="54" x2="62" y2="54" stroke="#9a3412" strokeWidth="4" strokeLinecap="round" />
          </g>

          {/* Right child */}
          <g transform="translate(188 52)">
            <circle cx="28" cy="24" r="16" fill="#fed7aa" stroke="#9a3412" strokeWidth="2.4" />
            <circle cx="23" cy="22" r="2.4" fill="#0f172a" />
            <circle cx="33" cy="22" r="2.4" fill="#0f172a" />
            <path d="M 23 29 Q 28 34 33 29" fill="none" stroke="#9a3412" strokeWidth="2" strokeLinecap="round" />
            <rect x="14" y="42" width="28" height="36" rx="12" fill="#fb7185" stroke="#be123c" strokeWidth="2.4" />
            <line x1="14" y1="54" x2="-6" y2="54" stroke="#9a3412" strokeWidth="4" strokeLinecap="round" />
          </g>

          {/* Central plain-font target Hanzi badge (NO Zhuyin!) */}
          <circle
            cx="140"
            cy="96"
            r="34"
            fill="#ffffff"
            stroke={showCue ? '#ea580c' : '#f59e0b'}
            strokeWidth={showCue ? 4 : 3}
          />
          <text
            x="140"
            y="112"
            textAnchor="middle"
            className="font-parent-plain"
            fontSize="44"
            fontWeight="800"
            fill="#0f172a"
          >
            和
          </text>

          {showCue && (
            <g stroke="#f59e0b" strokeWidth="3" fill="none" strokeLinecap="round">
              <path d="M 106 46 Q 140 28 174 46" />
              <circle cx="140" cy="36" r="4.5" fill="#fbbf24" stroke="none" />
            </g>
          )}
        </g>
      )}

      {/* 6. Neutral tone at sentence end (STRICT ZERO Zhuyin spoiler!) */}
      {missionId === 'mandarin-feynman-neutral-tone' && (
        <g>
          <rect x="10" y="12" width="260" height="156" rx="22" fill={`url(#${amberCardGrad})`} stroke="#fcd34d" strokeWidth="2.5" />
          {/* Cheerful smiling cloud + sunrise */}
          <circle cx="72" cy="56" r="24" fill={`url(#${sunGrad})`} stroke="#d97706" strokeWidth="2.4" />
          <circle cx="65" cy="53" r="2.6" fill="#0f172a" />
          <circle cx="79" cy="53" r="2.6" fill="#0f172a" />
          <path d="M 65 62 Q 72 68 79 62" fill="none" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />

          {/* Plain target Hanzi tile */}
          <rect
            x="144"
            y="26"
            width="84"
            height="64"
            rx="16"
            fill="#ffffff"
            stroke={showCue ? '#10b981' : '#94a3b8'}
            strokeWidth="2.8"
          />
          <text
            x="186"
            y="74"
            textAnchor="middle"
            className="font-parent-plain"
            fontSize="44"
            fontWeight="800"
            fill="#0f172a"
          >
            嗎
          </text>

          {/* 4-beat sentence rhythm circles: neutral on Step 1, soft feather dot on Step 2/3 */}
          <circle cx="56" cy="130" r="16" fill="#fb923c" stroke="#c2410c" strokeWidth="2.4" />
          <circle cx="110" cy="130" r="16" fill="#fb923c" stroke="#c2410c" strokeWidth="2.4" />
          <circle cx="164" cy="130" r="16" fill="#fb923c" stroke="#c2410c" strokeWidth="2.4" />
          {showCue ? (
            <g>
              <circle
                cx="222"
                cy="118"
                r="11"
                fill="#bbf7d0"
                stroke="#10b981"
                strokeWidth="2.5"
                strokeDasharray="4 3"
              />
              <path d="M 218 142 Q 226 135 234 140" fill="none" stroke="#10b981" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          ) : (
            <circle cx="222" cy="130" r="16" fill="#e2e8f0" stroke="#64748b" strokeWidth="2.4" />
          )}
        </g>
      )}

      {/* 7. Question mark vs Exclamation mark */}
      {missionId === 'mandarin-feynman-punct-qe' && (
        <g>
          {/* Left cloud: Question Mark */}
          <rect
            x="18"
            y="22"
            width="112"
            height="136"
            rx="24"
            fill={showCue ? '#e0f2fe' : '#f8fafc'}
            stroke={showCue ? '#0284c7' : '#94a3b8'}
            strokeWidth={showCue ? 3.5 : 2.5}
          />
          <text
            x="74"
            y="118"
            textAnchor="middle"
            className="font-clock-num"
            fontSize="82"
            fontWeight="900"
            fill="#0284c7"
          >
            ？
          </text>

          {/* Right cloud: Exclamation Mark */}
          <rect
            x="150"
            y="22"
            width="112"
            height="136"
            rx="24"
            fill={showCue ? '#ffe4e6' : '#f8fafc'}
            stroke={showCue ? '#e11d48' : '#94a3b8'}
            strokeWidth={showCue ? 3.5 : 2.5}
          />
          <text
            x="206"
            y="118"
            textAnchor="middle"
            className="font-clock-num"
            fontSize="82"
            fontWeight="900"
            fill="#e11d48"
          >
            ！
          </text>

          {showCue && (
            <g>
              {/* Thinking bubbles for ? */}
              <circle cx="44" cy="44" r="5" fill="#7dd3fc" />
              <circle cx="56" cy="36" r="7" fill="#38bdf8" />
              {/* Cheer burst lines for ! */}
              <line x1="234" y1="36" x2="246" y2="28" stroke="#f43f5e" strokeWidth="3.2" strokeLinecap="round" />
              <line x1="240" y1="50" x2="254" y2="48" stroke="#f43f5e" strokeWidth="3.2" strokeLinecap="round" />
            </g>
          )}
        </g>
      )}

      {/* 8. Canyon Echo Story (sound waves bouncing back on Step 2/3) */}
      {missionId === 'mandarin-feynman-echo-story' && (
        <g>
          <rect x="10" y="12" width="260" height="156" rx="22" fill={`url(#${skyGrad})`} stroke="#86efac" strokeWidth="2.5" />
          {/* Left green hill & Right tall cliff */}
          <path d="M 10 168 L 10 112 Q 54 102 88 168 Z" fill={`url(#${valleyGrad})`} />
          <path d="M 188 168 L 214 34 L 270 46 L 270 168 Z" fill="#047857" stroke="#065f46" strokeWidth="2.5" />

          {/* Little explorer shouting on left hill */}
          <circle cx="54" cy="86" r="14" fill="#fed7aa" stroke="#9a3412" strokeWidth="2.4" />
          <circle cx="59" cy="84" r="2.2" fill="#0f172a" />
          <circle cx="62" cy="92" r="3" fill="#e11d48" />
          <rect x="44" y="100" width="20" height="24" rx="8" fill="#fb923c" stroke="#c2410c" strokeWidth="2.2" />

          {/* Outgoing sound waves */}
          <g stroke="#0284c7" strokeWidth="3.2" fill="none" strokeLinecap="round">
            <path d="M 80 76 Q 90 88 80 100" />
            <path d="M 96 68 Q 110 88 96 108" />
            <path d="M 116 60 Q 134 88 116 116" />
          </g>

          {/* Reflected echo bounce-back waves ONLY on Step 2/3 */}
          {showCue && (
            <g stroke="#f59e0b" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M 196 86 Q 168 128 110 132" strokeDasharray="6 4" />
              <polyline points="120,124 108,132 120,140" />
              <circle cx="204" cy="84" r="6" fill="#fde047" stroke="#d97706" strokeWidth="2" />
            </g>
          )}
        </g>
      )}
    </svg>
  );
}
