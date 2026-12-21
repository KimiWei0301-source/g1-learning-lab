import { useId } from 'react';

export type StarFoxMood = 'confused' | 'thinking' | 'celebrate';

export interface StarFoxMascotSvgProps {
  mood: StarFoxMood;
  className?: string;
}

/**
 * Original pure-vector StarFox mascot for Grade-1 Feynman Lab:
 * - Three expressions: `confused` (Step 1 head-scratch), `thinking` (Step 2 perked ears listening),
 *   `celebrate` (Step 3 thumbs-up cheer + golden teacher stars).
 * - Isolates every <defs> ID with React useId().
 * - Strictly ZERO SVG <title> tooltips.
 */
export function StarFoxMascotSvg({
  mood,
  className = 'w-28 h-28',
}: StarFoxMascotSvgProps) {
  const uid = useId().replace(/:/g, '');
  const bgHaloId = `sf-halo-${uid}`;
  const furGradId = `sf-fur-${uid}`;
  const darkFurId = `sf-dark-fur-${uid}`;
  const creamGradId = `sf-cream-${uid}`;
  const scarfGradId = `sf-scarf-${uid}`;
  const starGradId = `sf-star-${uid}`;

  const headTransform =
    mood === 'confused'
      ? 'rotate(-5 90 92)'
      : mood === 'celebrate'
        ? 'translate(0 -3)'
        : 'translate(0 0)';

  return (
    <svg
      viewBox="0 0 180 180"
      className={`${className} select-none block shrink-0`}
      role="img"
      aria-label={
        mood === 'confused'
          ? '迷糊抓頭的星狐小助手'
          : mood === 'thinking'
            ? '豎耳認真聽講的星狐小助手'
            : '開心比讚慶祝的星狐小助手'
      }
      data-testid="starfox-mascot"
      data-mood={mood}
    >
      <defs>
        <radialGradient id={bgHaloId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={mood === 'celebrate' ? '#fef08a' : '#fed7aa'} stopOpacity="0.9" />
          <stop offset="70%" stopColor={mood === 'thinking' ? '#e0e7ff' : '#ffedd5'} stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={furGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fdba74" />
          <stop offset="52%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
        <linearGradient id={darkFurId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#7c2d12" />
          <stop offset="100%" stopColor="#9a3412" />
        </linearGradient>
        <linearGradient id={creamGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
        <linearGradient id={scarfGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#1e1b4b" />
        </linearGradient>
        <linearGradient id={starGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>

      {/* Soft circular backdrop halo */}
      <circle cx="90" cy="94" r="78" fill={`url(#${bgHaloId})`} />

      {/* Torso + Cosmic Explorer Scarf */}
      <path
        d="M 52 162 Q 56 130 90 130 Q 124 130 128 162 Z"
        fill={`url(#${furGradId})`}
        stroke="#9a3412"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Chest cream fur */}
      <path d="M 74 140 Q 90 158 106 140 L 100 162 L 80 162 Z" fill={`url(#${creamGradId})`} />
      {/* Starry indigo scarf */}
      <path
        d="M 56 132 Q 90 148 124 132 Q 126 144 114 148 Q 90 156 66 148 Q 54 144 56 132 Z"
        fill={`url(#${scarfGradId})`}
        stroke="#312e81"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Scarf tail & gold star clasp */}
      <path
        d="M 104 146 L 122 164 L 111 168 L 96 150 Z"
        fill={`url(#${scarfGradId})`}
        stroke="#312e81"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <polygon
        points="90,136 92.4,141.2 98,141.8 93.8,145.6 95,151 90,148 85,151 86.2,145.6 82,141.8 87.6,141.2"
        fill={`url(#${starGradId})`}
        stroke="#b45309"
        strokeWidth="1.2"
      />

      {/* Head Group (tilts when confused, bounces slightly when celebrating) */}
      <g transform={headTransform}>
        {/* Left Ear */}
        <g
          transform={
            mood === 'confused'
              ? 'rotate(-10 56 54)'
              : mood === 'thinking'
                ? 'translate(0 -5)'
                : 'rotate(-4 56 54)'
          }
        >
          <path
            d="M 46 72 L 38 24 Q 42 18 52 24 L 74 52 Z"
            fill={`url(#${furGradId})`}
            stroke="#9a3412"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M 42 25 L 48 38 L 57 30 Z" fill={`url(#${darkFurId})`} />
          <path d="M 50 64 L 46 34 L 66 54 Z" fill={`url(#${creamGradId})`} />
        </g>

        {/* Right Ear */}
        <g
          transform={
            mood === 'confused'
              ? 'rotate(14 124 54)'
              : mood === 'thinking'
                ? 'translate(0 -5)'
                : 'rotate(4 124 54)'
          }
        >
          <path
            d="M 134 72 L 142 24 Q 138 18 128 24 L 106 52 Z"
            fill={`url(#${furGradId})`}
            stroke="#9a3412"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M 138 25 L 132 38 L 123 30 Z" fill={`url(#${darkFurId})`} />
          <path d="M 130 64 L 134 34 L 114 54 Z" fill={`url(#${creamGradId})`} />
        </g>

        {/* Fox Head Contour with Fluffy Cheek Tufts */}
        <path
          d="M 42 86 Q 42 52 90 50 Q 138 52 138 86 L 146 96 L 134 104 Q 126 132 90 134 Q 54 132 46 104 L 34 96 Z"
          fill={`url(#${furGradId})`}
          stroke="#9a3412"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Forehead Mini Star Mark */}
        <polygon
          points="90,58 92,63 97,63.5 93.2,66.8 94.3,71.8 90,69.1 85.7,71.8 86.8,66.8 83,63.5 88,63"
          fill="#fef08a"
          stroke="#d97706"
          strokeWidth="1.2"
        />

        {/* Cream Lower Face / Muzzle */}
        <path
          d="M 48 102 Q 66 94 78 104 Q 90 96 102 104 Q 114 94 132 102 Q 124 130 90 132 Q 56 130 48 102 Z"
          fill={`url(#${creamGradId})`}
        />

        {/* Rosy Cheeks */}
        <ellipse
          cx="58"
          cy="104"
          rx="9"
          ry="5.5"
          fill="#fda4af"
          opacity={mood === 'celebrate' ? 0.75 : 0.45}
        />
        <ellipse
          cx="122"
          cy="104"
          rx="9"
          ry="5.5"
          fill="#fda4af"
          opacity={mood === 'celebrate' ? 0.75 : 0.45}
        />

        {/* Eyes & Eyebrows by Mood */}
        {mood === 'confused' && (
          <g>
            {/* Slanted puzzled eyebrows */}
            <path d="M 56 76 Q 66 72 74 78" fill="none" stroke="#7c2d12" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M 106 80 Q 114 72 124 75" fill="none" stroke="#7c2d12" strokeWidth="3.2" strokeLinecap="round" />
            {/* Wide puzzled eyes */}
            <circle cx="67" cy="91" r="9.5" fill="#1e293b" />
            <circle cx="64" cy="87.5" r="3.4" fill="#ffffff" />
            <circle cx="70" cy="94" r="1.6" fill="#ffffff" />
            <circle cx="113" cy="91" r="8" fill="#1e293b" />
            <circle cx="110.5" cy="88" r="2.8" fill="#ffffff" />
            {/* Squiggly uncertain mouth */}
            <path
              d="M 79 117 Q 84.5 113 90 117 Q 95.5 121 101 117"
              fill="none"
              stroke="#7c2d12"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        )}

        {mood === 'thinking' && (
          <g>
            {/* Attentive lifted eyebrows */}
            <path d="M 57 75 Q 67 70 76 75" fill="none" stroke="#7c2d12" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M 104 75 Q 113 70 123 75" fill="none" stroke="#7c2d12" strokeWidth="3.2" strokeLinecap="round" />
            {/* Bright attentive eyes */}
            <circle cx="67" cy="90" r="9.5" fill="#0f172a" />
            <circle cx="69.5" cy="86.5" r="3.6" fill="#ffffff" />
            <circle cx="64.5" cy="93.5" r="1.8" fill="#fef08a" />
            <circle cx="113" cy="90" r="9.5" fill="#0f172a" />
            <circle cx="115.5" cy="86.5" r="3.6" fill="#ffffff" />
            <circle cx="110.5" cy="93.5" r="1.8" fill="#fef08a" />
            {/* Curious little smile */}
            <path
              d="M 81 116 Q 90 122 99 116"
              fill="none"
              stroke="#7c2d12"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        )}

        {mood === 'celebrate' && (
          <g>
            {/* Joyful curved ^ ^ eyes */}
            <path
              d="M 57 92 Q 67 80 77 92"
              fill="none"
              stroke="#0f172a"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d="M 103 92 Q 113 80 123 92"
              fill="none"
              stroke="#0f172a"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            {/* Cheerful open smile */}
            <path
              d="M 78 112 Q 90 128 102 112 Z"
              fill="#e11d48"
              stroke="#7c2d12"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path d="M 83 119 Q 90 115 97 119 Q 90 124 83 119 Z" fill="#fda4af" />
          </g>
        )}

        {/* Cute Dark Fox Nose */}
        <ellipse cx="90" cy="105" rx="6.5" ry="4.5" fill="#1e293b" />
        <ellipse cx="88.5" cy="103.8" rx="2" ry="1.2" fill="#94a3b8" />
      </g>

      {/* Paws & Mood Props */}
      {mood === 'confused' && (
        <g>
          {/* Paw scratching head */}
          <ellipse
            cx="138"
            cy="80"
            rx="12"
            ry="15"
            transform="rotate(24 138 80)"
            fill={`url(#${furGradId})`}
            stroke="#9a3412"
            strokeWidth="2.8"
          />
          <circle cx="136" cy="76" r="4" fill="#fef3c7" />
          {/* Floating Question Mark Sparkle */}
          <g className="animate-atlas-glow">
            <circle cx="154" cy="36" r="15" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2.5" />
            <text
              x="154"
              y="43"
              textAnchor="middle"
              className="font-clock-num"
              fontSize="22"
              fontWeight="900"
              fill="#d97706"
            >
              ?
            </text>
          </g>
        </g>
      )}

      {mood === 'thinking' && (
        <g>
          {/* Paw resting under chin */}
          <ellipse
            cx="64"
            cy="134"
            rx="13"
            ry="10"
            transform="rotate(-18 64 134)"
            fill={`url(#${furGradId})`}
            stroke="#9a3412"
            strokeWidth="2.8"
          />
          <circle cx="62" cy="133" r="4" fill="#fef3c7" />
          {/* Thought bubbles rising */}
          <circle cx="145" cy="60" r="5" fill="#e0e7ff" stroke="#6366f1" strokeWidth="2" />
          <circle cx="155" cy="46" r="7.5" fill="#e0e7ff" stroke="#6366f1" strokeWidth="2" />
          <circle cx="163" cy="28" r="10.5" fill="#fef9c3" stroke="#f59e0b" strokeWidth="2.2" />
        </g>
      )}

      {mood === 'celebrate' && (
        <g>
          {/* Raised cheering paws */}
          <g transform="rotate(-24 38 118)">
            <ellipse cx="38" cy="118" rx="11" ry="15" fill={`url(#${furGradId})`} stroke="#9a3412" strokeWidth="2.8" />
            <circle cx="38" cy="113" r="4.2" fill="#fef3c7" />
          </g>
          <g transform="rotate(24 142 118)">
            <ellipse cx="142" cy="118" rx="11" ry="15" fill={`url(#${furGradId})`} stroke="#9a3412" strokeWidth="2.8" />
            <circle cx="142" cy="113" r="4.2" fill="#fef3c7" />
          </g>
          {/* Radiant Golden Teacher Stars */}
          <polygon
            points="28,36 31.8,44.4 41,45.4 34,51.6 36,60.6 28,55.8 20,60.6 22,51.6 15,45.4 24.2,44.4"
            fill={`url(#${starGradId})`}
            stroke="#b45309"
            strokeWidth="1.8"
            className="animate-atlas-star-pop"
          />
          <polygon
            points="154,30 157.8,38.4 167,39.4 160,45.6 162,54.6 154,49.8 146,54.6 148,45.6 141,39.4 150.2,38.4"
            fill={`url(#${starGradId})`}
            stroke="#b45309"
            strokeWidth="1.8"
            className="animate-atlas-star-pop"
          />
          <polygon
            points="158,78 160,83 165,83.5 161.2,87 162.3,92 158,89.2 153.7,92 154.8,87 151,83.5 156,83"
            fill="#fde047"
            stroke="#ca8a04"
            strokeWidth="1.4"
          />
        </g>
      )}
    </svg>
  );
}
