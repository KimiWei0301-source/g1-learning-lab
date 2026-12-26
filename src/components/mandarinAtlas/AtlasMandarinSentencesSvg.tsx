import { useId } from 'react';
import { convertToZhuyinIvs } from '../zhuyin/polyphoneDict';
import type { MandarinAtlasSvgProps } from './AtlasMandarinLookalikesSvg';

/**
 * Mandarin Atlas 4: Punctuation & Short-Sentence Magic (viewBox="0 0 800 420")
 * - Q1: Steam train parked at terminal platform beside large hollow circle sign
 * - Q2: Curious tilted-head explorer beside glowing ear-curved question contour (pure SVG path)
 * - Q3: Valley megaphone beside glowing vertical light pillar & bottom dot (pure SVG shapes)
 * - Q4: Two matching binocular picture cards flanking a glowing horizontal bar
 * - STRICT ANTI-SPOILER: ZERO <text> rendered in unsolved puzzle slots
 */
export function AtlasMandarinSentencesSvg({
  mode,
  activeSlotId = null,
  solvedSlotIds = [],
  preview = false,
  className = 'w-full h-full',
}: MandarinAtlasSvgProps) {
  const uid = useId().replace(/:/g, '');
  const bgGrad = `msent-bg-${uid}`;
  const goldGrad = `msent-gold-${uid}`;

  const solvedSet = new Set(solvedSlotIds);
  const isRevealed = (id: string) => mode === 'study' || solvedSet.has(id);
  const isHighlighted = (id: string) =>
    !preview && (activeSlotId === id || (mode === 'puzzle' && solvedSet.has(id)));

  const cardStroke = (id: string) => {
    if (mode === 'puzzle' && solvedSet.has(id)) return '#10b981';
    if (activeSlotId === id && !preview) return '#f59e0b';
    return '#fecdd3';
  };

  return (
    <svg
      viewBox="0 0 800 420"
      className={`${className} select-none block`}
      role="img"
      aria-label="標點與短句小魔法圖"
      data-testid="mandarin-atlas-svg-mandarin-atlas-sentences"
    >
      <defs>
        <linearGradient id={bgGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff1f2" />
          <stop offset="100%" stopColor="#fffbeb" />
        </linearGradient>
        <linearGradient id={goldGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>

      {/* ==================== Q1: m-sent-period (Train stopped at terminal beside hollow circle sign) ==================== */}
      <g data-slot-visual="m-sent-period">
        <rect
          x="10"
          y="8"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${bgGrad})`}
          stroke={cardStroke('m-sent-period')}
          strokeWidth={isHighlighted('m-sent-period') ? 4.5 : 2.5}
        />
        <rect x="26" y="22" width="242" height="108" rx="16" fill="#ffffff" stroke="#fda4af" strokeWidth="2.4" />
        {/* Railway track */}
        <line x1="38" y1="114" x2="254" y2="114" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
        {/* Parked steam train */}
        <rect x="48" y="72" width="102" height="34" rx="8" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2.4" />
        <rect x="114" y="54" width="34" height="22" rx="5" fill="#fbbf24" stroke="#b45309" strokeWidth="2.2" />
        <rect x="60" y="54" width="14" height="20" rx="3" fill="#334155" />
        <circle cx="68" cy="108" r="8" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
        <circle cx="102" cy="108" r="8" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
        <circle cx="134" cy="108" r="8" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
        {/* Terminal stop signpost with large hollow circle */}
        <line x1="212" y1="78" x2="212" y2="114" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
        <rect x="182" y="34" width="60" height="48" rx="12" fill="#d1fae5" stroke="#059669" strokeWidth="2.6" />
        <circle
          cx="212"
          cy="58"
          r="15"
          fill="#ffffff"
          stroke="#059669"
          strokeWidth="5.5"
          className={isHighlighted('m-sent-period') ? 'animate-atlas-glow' : ''}
        />

        {isRevealed('m-sent-period') && !preview && (
          <g data-testid="mandarin-atlas-reveal-m-sent-period">
            <rect x="284" y="42" width="88" height="66" rx="16" fill="#d1fae5" stroke="#059669" strokeWidth="2.8" />
            <text
              x="337"
              y="81"
              textAnchor="middle"
              fill="#065f46"
              fontSize="42"
              fontWeight="800"
              className="font-zhuyin"
            >
              。
            </text>
          </g>
        )}
      </g>

      {/* ==================== Q2: m-sent-question (Curious tilted-head explorer + curved ear contour) ==================== */}
      <g data-slot-visual="m-sent-question">
        <rect
          x="406"
          y="8"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${bgGrad})`}
          stroke={cardStroke('m-sent-question')}
          strokeWidth={isHighlighted('m-sent-question') ? 4.5 : 2.5}
        />
        <rect x="424" y="22" width="242" height="108" rx="16" fill="#eef2ff" stroke="#a5b4fc" strokeWidth="2.4" />
        {/* Curious little explorer tilting head */}
        <g transform="rotate(-10 494 82)">
          <circle cx="494" cy="72" r="24" fill="#fed7aa" stroke="#ea580c" strokeWidth="2.4" />
          {/* Explorer cap */}
          <path d="M470 64 Q494 42 518 64 Z" fill="#4f46e5" stroke="#312e81" strokeWidth="2" />
          <line x1="466" y1="64" x2="524" y2="64" stroke="#312e81" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="486" cy="72" r="2.8" fill="#0f172a" />
          <circle cx="502" cy="72" r="2.8" fill="#0f172a" />
          <circle cx="495" cy="83" r="4" fill="#fb7185" />
        </g>
        <path d="M468 124 Q494 98 520 124" fill="#6366f1" stroke="#4338ca" strokeWidth="2.2" />

        {/* Glowing curved ear-shaped contour (pure vector path + circle, zero text) */}
        <g className={isHighlighted('m-sent-question') ? 'animate-atlas-glow' : ''}>
          <circle cx="598" cy="74" r="38" fill="#ffffff" stroke="#818cf8" strokeWidth="2.4" />
          <path
            d="M582 58 C582 44, 614 44, 614 58 C614 70, 598 72, 598 84"
            fill="none"
            stroke="#4f46e5"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <circle cx="598" cy="99" r="5.5" fill="#4f46e5" />
        </g>

        {isRevealed('m-sent-question') && !preview && (
          <g data-testid="mandarin-atlas-reveal-m-sent-question">
            <rect x="682" y="42" width="88" height="66" rx="16" fill="#e0e7ff" stroke="#4f46e5" strokeWidth="2.8" />
            <text
              x="726"
              y="88"
              textAnchor="middle"
              fill="#312e81"
              fontSize="40"
              fontWeight="800"
              className="font-zhuyin"
            >
              ？
            </text>
          </g>
        )}
      </g>

      {/* ==================== Q3: m-sent-exclaim (Valley megaphone + glowing vertical pillar & dot) ==================== */}
      <g data-slot-visual="m-sent-exclaim">
        <rect
          x="10"
          y="214"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${bgGrad})`}
          stroke={cardStroke('m-sent-exclaim')}
          strokeWidth={isHighlighted('m-sent-exclaim') ? 4.5 : 2.5}
        />
        <rect x="26" y="228" width="242" height="108" rx="16" fill="#fff7ed" stroke="#fdba74" strokeWidth="2.4" />
        {/* Valley silhouette background */}
        <polygon points="28,334 72,272 118,334" fill="#a7f3d0" />
        <polygon points="104,334 150,282 196,334" fill="#6ee7b7" />
        {/* Loud megaphone */}
        <polygon points="56,286 112,262 112,308 56,294" fill="#f97316" stroke="#c2410c" strokeWidth="2.4" strokeLinejoin="round" />
        <rect x="64" y="294" width="12" height="18" rx="4" fill="#9a3412" />
        <ellipse cx="112" cy="285" rx="7" ry="23" fill="#fef08a" stroke="#c2410c" strokeWidth="2.2" />
        {/* Sound wave arcs */}
        <path d="M128 270 Q142 285 128 300" fill="none" stroke="#f97316" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M142 260 Q162 285 142 310" fill="none" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" />

        {/* Vertical bright golden light pillar + bottom dot (pure vector shapes, zero text) */}
        <g className={isHighlighted('m-sent-exclaim') ? 'animate-atlas-glow' : ''}>
          <circle cx="212" cy="282" r="38" fill="#ffffff" stroke="#fb923c" strokeWidth="2.4" />
          <rect x="204" y="250" width="16" height="44" rx="8" fill={`url(#${goldGrad})`} stroke="#ea580c" strokeWidth="2.4" />
          <circle cx="212" cy="308" r="7.5" fill="#ea580c" />
        </g>

        {isRevealed('m-sent-exclaim') && !preview && (
          <g data-testid="mandarin-atlas-reveal-m-sent-exclaim">
            <rect x="284" y="248" width="88" height="66" rx="16" fill="#ffedd5" stroke="#ea580c" strokeWidth="2.8" />
            <text
              x="328"
              y="294"
              textAnchor="middle"
              fill="#9a3412"
              fontSize="40"
              fontWeight="800"
              className="font-zhuyin"
            >
              ！
            </text>
          </g>
        )}
      </g>

      {/* ==================== Q4: m-sent-a-yi-a (Twin binocular cards flanking glowing horizontal bar) ==================== */}
      <g data-slot-visual="m-sent-a-yi-a">
        <rect
          x="406"
          y="214"
          width="384"
          height="198"
          rx="22"
          fill={`url(#${bgGrad})`}
          stroke={cardStroke('m-sent-a-yi-a')}
          strokeWidth={isHighlighted('m-sent-a-yi-a') ? 4.5 : 2.5}
        />
        <rect x="424" y="228" width="242" height="108" rx="16" fill="#ffffff" stroke="#f9a8d4" strokeWidth="2.4" />

        {/* Left identical binocular picture card */}
        <rect x="438" y="250" width="66" height="64" rx="14" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
        <circle cx="458" cy="282" r="13" fill="#ffffff" stroke="#0369a1" strokeWidth="3" />
        <circle cx="484" cy="282" r="13" fill="#ffffff" stroke="#0369a1" strokeWidth="3" />
        <circle cx="458" cy="282" r="5" fill="#0ea5e9" />
        <circle cx="484" cy="282" r="5" fill="#0ea5e9" />
        <line x1="468" y1="274" x2="474" y2="274" stroke="#0369a1" strokeWidth="4" />

        {/* Glowing golden horizontal bar in the middle */}
        <g className={isHighlighted('m-sent-a-yi-a') ? 'animate-atlas-glow' : ''}>
          <rect x="514" y="274" width="62" height="16" rx="8" fill="#fef08a" stroke="#f59e0b" strokeWidth="2.6" />
          <rect x="520" y="279" width="50" height="6" rx="3" fill="#ea580c" />
        </g>

        {/* Right identical binocular picture card */}
        <rect x="586" y="250" width="66" height="64" rx="14" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />
        <circle cx="606" cy="282" r="13" fill="#ffffff" stroke="#0369a1" strokeWidth="3" />
        <circle cx="632" cy="282" r="13" fill="#ffffff" stroke="#0369a1" strokeWidth="3" />
        <circle cx="606" cy="282" r="5" fill="#0ea5e9" />
        <circle cx="632" cy="282" r="5" fill="#0ea5e9" />
        <line x1="616" y1="274" x2="622" y2="274" stroke="#0369a1" strokeWidth="4" />

        {isRevealed('m-sent-a-yi-a') && !preview && (
          <g data-testid="mandarin-atlas-reveal-m-sent-a-yi-a">
            <rect x="682" y="248" width="88" height="66" rx="16" fill="#fef3c7" stroke="#d97706" strokeWidth="2.8" />
            <text
              x="726"
              y="292"
              textAnchor="middle"
              fill="#0f172a"
              fontSize="28"
              fontWeight="800"
              className="font-zhuyin"
            >
              {convertToZhuyinIvs('一')}
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}
