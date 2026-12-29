import { useId } from 'react';
import type {
  DtClockHour,
  DtClockMinute,
  DtCourtEvidenceKey,
  DtOrderStepVisualKey,
  DtStage1CandidateVisual,
  DtStage2Template,
  DtStage2TokenKind,
} from '../engine/mathDeepThinkingEngine';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';

/**
 * Shared pure-vector analog clock for Deep Thinking Stages 1, 3, 4 & 5.
 * Strictly whole/half hours only. Uses useId() and ZERO <title>.
 */
export function DtAnalogClockSvg({
  hour,
  minute,
  sizeClass = 'w-28 h-28',
  showHalfArcHint = false,
  highlightShiftHours = 0,
}: {
  hour: DtClockHour;
  minute: DtClockMinute;
  sizeClass?: string;
  showHalfArcHint?: boolean;
  highlightShiftHours?: number;
}) {
  const uid = useId().replace(/:/g, '');
  const rimGrad = `dt-clk-rim-${uid}`;
  const minuteDeg = minute === 0 ? 0 : 180;
  const hourDeg = (hour % 12) * 30 + (minute === 30 ? 15 : 0);

  // Compute gentle arc for Stage 3 wrong-attempt hint (clean outer track inside rim, never overlaps numerals)
  const shiftArcPath = (() => {
    if (highlightShiftHours === 0) return null;
    const startDeg = (hour % 12) * 30;
    const endDeg = startDeg + highlightShiftHours * 30;
    const r = 80;
    const toXY = (deg: number) => {
      const rad = ((deg - 90) * Math.PI) / 180;
      return { x: 100 + r * Math.cos(rad), y: 100 + r * Math.sin(rad) };
    };
    const p1 = toXY(startDeg);
    const p2 = toXY(endDeg);
    const sweep = highlightShiftHours > 0 ? 1 : 0;
    return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A ${r} ${r} 0 0 ${sweep} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  })();

  const halfArcPath = (() => {
    if (!showHalfArcHint || minute !== 30) return null;
    const startDeg = (hour % 12) * 30;
    const endDeg = startDeg + 30;
    const r = 57;
    const toXY = (deg: number) => {
      const rad = ((deg - 90) * Math.PI) / 180;
      return { x: 100 + r * Math.cos(rad), y: 100 + r * Math.sin(rad) };
    };
    const p1 = toXY(startDeg);
    const p2 = toXY(endDeg);
    return `M 100 100 L ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A ${r} ${r} 0 0 1 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} Z`;
  })();

  return (
    <svg viewBox="0 0 200 200" className={`${sizeClass} shrink-0 select-none`} aria-hidden="true">
      <defs>
        <linearGradient id={rimGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="94" fill={`url(#${rimGrad})`} />
      <circle cx="100" cy="100" r="85" fill="#fffdf7" stroke="#b45309" strokeWidth="2.5" />

      {halfArcPath && <path d={halfArcPath} fill="#fef08a" opacity="0.72" />}
      {shiftArcPath && (
        <path
          d={shiftArcPath}
          fill="none"
          stroke="#f59e0b"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeDasharray="7 5"
        />
      )}

      {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((num, i) => {
        const rad = ((i * 30 - 90) * Math.PI) / 180;
        const tx = 100 + 68 * Math.cos(rad);
        const ty = 100 + 68 * Math.sin(rad);
        return (
          <text
            key={num}
            x={tx}
            y={ty}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#1e293b"
            fontSize="16"
            fontWeight="800"
            fontFamily="ui-rounded, system-ui, sans-serif"
          >
            {num}
          </text>
        );
      })}

      {/* Minute hand (blue, long — stops cleanly inside numeral ring) */}
      <g transform={`rotate(${minuteDeg} 100 100)`}>
        <line
          x1="100"
          y1="105"
          x2="100"
          y2="46"
          stroke="#1d4ed8"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
      </g>
      {/* Hour hand (orange-red, short & thick) */}
      <g transform={`rotate(${hourDeg} 100 100)`}>
        <line
          x1="100"
          y1="104"
          x2="100"
          y2="60"
          stroke="#ea580c"
          strokeWidth="8.5"
          strokeLinecap="round"
        />
      </g>
      <circle cx="100" cy="100" r="7" fill="#92400e" />
      <circle cx="100" cy="100" r="3" fill="#fef08a" />
    </svg>
  );
}

/**
 * Stage 1 (TwoQuestionGuessGame) candidate visual renderer — 100% zero answer spoilers.
 */
export function DtStage1CandidateVisualCard({
  visual,
}: {
  visual: DtStage1CandidateVisual;
}) {
  const uid = useId().replace(/:/g, '');
  const ballGrad = `dt-s1-ball-${uid}`;

  if (visual.kind === 'clock') {
    return (
      <DtAnalogClockSvg
        hour={visual.hour}
        minute={visual.minute}
        sizeClass="w-[102px] h-[102px] xl:w-[126px] xl:h-[126px]"
      />
    );
  }

  if (visual.kind === 'equation') {
    return (
      <div
        className="w-[126px] h-[88px] xl:w-[152px] xl:h-[104px] rounded-2xl bg-amber-50 border-2 border-amber-300 flex items-center justify-center shadow-inner"
        aria-hidden="true"
      >
        <span className="text-[32px] xl:text-[38px] font-extrabold font-clock-num text-amber-950 tracking-wide">
          {visual.expression}
        </span>
      </div>
    );
  }

  if (visual.kind === 'solid-count') {
    const items = Array.from({ length: visual.count });
    return (
      <svg
        viewBox="0 0 180 100"
        className="w-[138px] h-[82px] xl:w-[164px] xl:h-[96px] shrink-0"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={ballGrad} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="55%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#c2410c" />
          </radialGradient>
        </defs>
        {items.map((_, idx) => {
          const row = Math.floor(idx / 4);
          const col = idx % 4;
          const rowCount = row === 0 ? Math.min(4, visual.count) : visual.count - 4;
          const startX = 90 - ((rowCount - 1) * 38) / 2;
          const cx = startX + col * 38;
          const cy = visual.count <= 4 ? 50 : row === 0 ? 30 : 72;
          if (visual.solid === 'ball') {
            return (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r="14"
                fill={`url(#${ballGrad})`}
                stroke="#9a3412"
                strokeWidth="2"
              />
            );
          }
          return (
            <g key={idx} transform={`translate(${cx - 13}, ${cy - 13})`}>
              <rect
                x="0"
                y="4"
                width="22"
                height="22"
                rx="3"
                fill="#38bdf8"
                stroke="#0369a1"
                strokeWidth="2"
              />
              <polygon
                points="0,4 6,-1 28,-1 22,4"
                fill="#bae6fd"
                stroke="#0369a1"
                strokeWidth="1.6"
              />
              <polygon
                points="22,4 28,-1 28,21 22,26"
                fill="#0284c7"
                stroke="#0369a1"
                strokeWidth="1.6"
              />
            </g>
          );
        })}
      </svg>
    );
  }

  // plane-count: squares or triangles
  const items = Array.from({ length: visual.count });
  return (
    <svg
      viewBox="0 0 180 100"
      className="w-[138px] h-[82px] xl:w-[164px] xl:h-[96px] shrink-0"
      aria-hidden="true"
    >
      {items.map((_, idx) => {
        const row = Math.floor(idx / 4);
        const col = idx % 4;
        const rowCount = row === 0 ? Math.min(4, visual.count) : visual.count - 4;
        const startX = 90 - ((rowCount - 1) * 38) / 2;
        const cx = startX + col * 38;
        const cy = visual.count <= 4 ? 50 : row === 0 ? 30 : 72;
        if (visual.shape === 'square') {
          return (
            <rect
              key={idx}
              x={cx - 13}
              y={cy - 13}
              width="26"
              height="26"
              rx="3"
              fill="#6366f1"
              stroke="#312e81"
              strokeWidth="2.2"
            />
          );
        }
        return (
          <polygon
            key={idx}
            points={`${cx},${cy - 14} ${cx + 15},${cy + 13} ${cx - 15},${cy + 13}`}
            fill="#10b981"
            stroke="#065f46"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        );
      })}
    </svg>
  );
}

function getTokenColors(kind: DtStage2TokenKind): { fill: string; stroke: string } {
  switch (kind) {
    case 'wood':
      return { fill: '#d97706', stroke: '#78350f' };
    case 'brick':
      return { fill: '#ef4444', stroke: '#991b1b' };
    case 'gem':
      return { fill: '#38bdf8', stroke: '#0369a1' };
    case 'coin':
      return { fill: '#facc15', stroke: '#a16207' };
    case 'car':
      return { fill: '#f97316', stroke: '#9a3412' };
    case 'train':
      return { fill: '#0ea5e9', stroke: '#075985' };
    case 'drop':
      return { fill: '#a855f7', stroke: '#6b21a8' };
    case 'egg':
      return { fill: '#10b981', stroke: '#065f46' };
    case 'volleyball':
      return { fill: '#fbbf24', stroke: '#92400e' };
    default:
      return { fill: '#ef4444', stroke: '#991b1b' };
  }
}

function renderTokenGlyph(kind: DtStage2TokenKind, cx: number, cy: number, key: string) {
  const { fill, stroke } = getTokenColors(kind);
  if (kind === 'wood' || kind === 'brick' || kind === 'train') {
    return (
      <rect
        key={key}
        x={cx - 12}
        y={cy - 10}
        width="24"
        height="20"
        rx="4"
        fill={fill}
        stroke={stroke}
        strokeWidth="2.2"
      />
    );
  }
  if (kind === 'gem') {
    return (
      <polygon
        key={key}
        points={`${cx},${cy - 13} ${cx + 12},${cy} ${cx},${cy + 13} ${cx - 12},${cy}`}
        fill={fill}
        stroke={stroke}
        strokeWidth="2.2"
      />
    );
  }
  if (kind === 'drop') {
    return (
      <path
        key={key}
        d={`M ${cx} ${cy - 13} Q ${cx + 12} ${cy + 2} ${cx} ${cy + 13} Q ${cx - 12} ${cy + 2} ${cx} ${cy - 13} Z`}
        fill={fill}
        stroke={stroke}
        strokeWidth="2.2"
      />
    );
  }
  if (kind === 'egg') {
    return (
      <ellipse
        key={key}
        cx={cx}
        cy={cy}
        rx="10"
        ry="13"
        fill={fill}
        stroke={stroke}
        strokeWidth="2.2"
      />
    );
  }
  if (kind === 'car') {
    return (
      <g key={key} transform={`translate(${cx - 14}, ${cy - 9})`}>
        <rect x="2" y="5" width="24" height="10" rx="4" fill={fill} stroke={stroke} strokeWidth="2" />
        <rect x="7" y="1" width="13" height="6" rx="2.5" fill="#fde68a" stroke={stroke} strokeWidth="1.5" />
        <circle cx="8" cy="16" r="3" fill="#1e293b" />
        <circle cx="20" cy="16" r="3" fill="#1e293b" />
      </g>
    );
  }
  return (
    <circle
      key={key}
      cx={cx}
      cy={cy}
      r="11.5"
      fill={fill}
      stroke={stroke}
      strokeWidth="2.2"
    />
  );
}

/**
 * Stage 2 pure-vector reverse-thinking manipulative board.
 * Highlights the missing unknown with a glowing amber `?` badge; NEVER leaks the answer number.
 */
export function DtStage2ReverseBoard({
  template,
  solved,
}: {
  template: DtStage2Template;
  solved: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const glowGrad = `dt-s2-glow-${uid}`;

  // Ten-frame layout for make-10 / addend questions (knownA filled + ? target slots up to knownB)
  if (template.visualKind === 'unknown-addend' && template.knownB === 10) {
    return (
      <div className="w-full rounded-3xl bg-white/95 border-2 border-amber-300 shadow-sm p-3 xl:p-4 flex flex-col items-center gap-2.5">
        <svg
          viewBox="0 0 380 160"
          className="w-full max-w-[380px] h-[152px] xl:h-[176px]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={glowGrad} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
          </defs>
          <rect x="10" y="10" width="360" height="140" rx="18" fill="#fefce8" stroke="#f59e0b" strokeWidth="3" />
          {Array.from({ length: 10 }).map((_, idx) => {
            const row = Math.floor(idx / 5);
            const col = idx % 5;
            const x = 24 + col * 68;
            const y = 24 + row * 60;
            const isFilled = idx < template.knownA;
            return (
              <g key={idx}>
                <rect
                  x={x}
                  y={y}
                  width="58"
                  height="50"
                  rx="10"
                  fill={isFilled ? '#ffffff' : solved ? '#ecfdf5' : `url(#${glowGrad})`}
                  stroke={isFilled ? '#cbd5e1' : solved ? '#10b981' : '#d97706'}
                  strokeWidth="2.4"
                  strokeDasharray={isFilled ? undefined : '5 3'}
                />
                {isFilled ? (
                  renderTokenGlyph(template.tokenKind, x + 29, y + 25, `tf-${idx}`)
                ) : (
                  <text
                    x={x + 29}
                    y={y + 26}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={solved ? '#047857' : '#92400e'}
                    fontSize="24"
                    fontWeight="900"
                    fontFamily="ui-rounded, system-ui, sans-serif"
                  >
                    ?
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        <div className="inline-flex items-center gap-2 rounded-2xl bg-amber-50 border border-amber-300 px-4 py-1 text-[22px] xl:text-[24px] font-extrabold text-amber-950">
          <ZhuyinText text={`已有 ${template.knownA}，再補 ? 湊滿 ${template.knownB}`} />
        </div>
      </div>
    );
  }

  // Compare questions (Red vs Blue aligned rows, unknown row covered by glowing `?` box)
  if (template.visualKind === 'compare-less' || template.visualKind === 'compare-more') {
    const isBlueTarget = template.visualKind === 'compare-less';
    const knownLabel = isBlueTarget ? `紅球 ${template.knownA} 顆` : `藍球 ${template.knownA} 顆`;
    const unknownLabel = isBlueTarget
      ? `藍球比紅球少 ${template.knownB} 顆`
      : `紅球比藍球多 ${template.knownB} 顆`;
    const knownFill = isBlueTarget ? '#ef4444' : '#3b82f6';
    const knownStroke = isBlueTarget ? '#991b1b' : '#1d4ed8';
    return (
      <div className="w-full rounded-3xl bg-white/95 border-2 border-amber-300 shadow-sm p-3 xl:p-4 flex flex-col items-center gap-2.5">
        <svg
          viewBox="0 0 380 156"
          className="w-full max-w-[380px] h-[146px] xl:h-[170px]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={glowGrad} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
          </defs>
          {/* Row 1: known count balls */}
          <rect x="12" y="16" width="356" height="54" rx="14" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2.5" />
          {Array.from({ length: template.knownA }).map((_, i) => (
            <circle
              key={i}
              cx={38 + i * 38}
              cy="43"
              r="13"
              fill={knownFill}
              stroke={knownStroke}
              strokeWidth="2.4"
            />
          ))}
          {/* Row 2: mystery unknown bar */}
          <rect
            x="12"
            y="84"
            width="356"
            height="56"
            rx="14"
            fill={solved ? '#ecfdf5' : `url(#${glowGrad})`}
            stroke={solved ? '#10b981' : '#d97706'}
            strokeWidth="3"
            strokeDasharray="7 4"
          />
          <text
            x="190"
            y="112"
            textAnchor="middle"
            dominantBaseline="central"
            fill={solved ? '#065f46' : '#92400e'}
            fontSize="30"
            fontWeight="900"
            fontFamily="ui-rounded, system-ui, sans-serif"
          >
            {solved ? `${template.answerValue}` : '?'}
          </text>
        </svg>
        <div className="inline-flex items-center gap-2 rounded-2xl bg-amber-50 border border-amber-300 px-4 py-1 text-[22px] xl:text-[24px] font-extrabold text-amber-950">
          <ZhuyinText text={`${knownLabel}｜${unknownLabel}`} />
        </div>
      </div>
    );
  }

  // Equation flow board for unknown-start-add, unknown-subtrahend, unknown-start-sub, and 6+?=6
  const opSign =
    template.visualKind === 'unknown-start-add' || template.visualKind === 'unknown-addend'
      ? '+'
      : '-';
  const leftText =
    template.visualKind === 'unknown-start-add' || template.visualKind === 'unknown-start-sub'
      ? solved
        ? String(template.answerValue)
        : '?'
      : String(template.knownA);
  const midText =
    template.visualKind === 'unknown-addend' || template.visualKind === 'unknown-subtrahend'
      ? solved
        ? String(template.answerValue)
        : '?'
      : String(template.knownA);
  const rightText = String(template.knownB);

  const isLeftUnknown =
    template.visualKind === 'unknown-start-add' || template.visualKind === 'unknown-start-sub';
  const captionText =
    template.visualKind === 'unknown-start-add'
      ? `原本 ?，又多 ${template.knownA} ➔ 共有 ${template.knownB}`
      : template.visualKind === 'unknown-addend'
        ? `原本 ${template.knownA}，再補 ? ➔ 共有 ${template.knownB}`
        : template.visualKind === 'unknown-subtrahend'
          ? `原本 ${template.knownA}，少了 ? ➔ 還剩 ${template.knownB}`
          : `原本 ?，少了 ${template.knownA} ➔ 還剩 ${template.knownB}`;

  return (
    <div className="w-full rounded-3xl bg-white/95 border-2 border-amber-300 shadow-sm p-3 xl:p-4 flex flex-col items-center gap-2.5">
      <svg
        viewBox="0 0 400 156"
        className="w-full max-w-[400px] h-[146px] xl:h-[170px]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={glowGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
        </defs>

        {/* Left box */}
        <rect
          x="14"
          y="30"
          width="96"
          height="96"
          rx="18"
          fill={isLeftUnknown ? (solved ? '#ecfdf5' : `url(#${glowGrad})`) : '#f8fafc'}
          stroke={isLeftUnknown ? (solved ? '#10b981' : '#d97706') : '#94a3b8'}
          strokeWidth="3.5"
          strokeDasharray={isLeftUnknown && !solved ? '7 4' : undefined}
        />
        <text
          x="62"
          y="78"
          textAnchor="middle"
          dominantBaseline="central"
          fill={isLeftUnknown ? (solved ? '#047857' : '#92400e') : '#0f172a'}
          fontSize="44"
          fontWeight="900"
          fontFamily="ui-rounded, system-ui, sans-serif"
        >
          {leftText}
        </text>

        {/* Operator */}
        <text
          x="130"
          y="78"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#d97706"
          fontSize="40"
          fontWeight="900"
          fontFamily="ui-rounded, system-ui, sans-serif"
        >
          {opSign}
        </text>

        {/* Middle box */}
        <rect
          x="150"
          y="30"
          width="96"
          height="96"
          rx="18"
          fill={!isLeftUnknown ? (solved ? '#ecfdf5' : `url(#${glowGrad})`) : '#f8fafc'}
          stroke={!isLeftUnknown ? (solved ? '#10b981' : '#d97706') : '#94a3b8'}
          strokeWidth="3.5"
          strokeDasharray={!isLeftUnknown && !solved ? '7 4' : undefined}
        />
        <text
          x="198"
          y="78"
          textAnchor="middle"
          dominantBaseline="central"
          fill={!isLeftUnknown ? (solved ? '#047857' : '#92400e') : '#0f172a'}
          fontSize="44"
          fontWeight="900"
          fontFamily="ui-rounded, system-ui, sans-serif"
        >
          {midText}
        </text>

        {/* Equals */}
        <text
          x="268"
          y="78"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#475569"
          fontSize="40"
          fontWeight="900"
          fontFamily="ui-rounded, system-ui, sans-serif"
        >
          =
        </text>

        {/* Right box */}
        <rect
          x="290"
          y="30"
          width="96"
          height="96"
          rx="18"
          fill="#eef2ff"
          stroke="#6366f1"
          strokeWidth="3.5"
        />
        <text
          x="338"
          y="78"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#312e81"
          fontSize="44"
          fontWeight="900"
          fontFamily="ui-rounded, system-ui, sans-serif"
        >
          {rightText}
        </text>
      </svg>

      <div className="inline-flex items-center gap-2 rounded-2xl bg-amber-50 border border-amber-300 px-4 py-1 text-[22px] xl:text-[24px] font-extrabold text-amber-950">
        <ZhuyinText text={captionText} />
      </div>
    </div>
  );
}

/**
 * Stage 4 compact mini-illustrations for the 6x3 = 18 causal order step cards.
 */
export function DtOrderStepVisualSvg({ visualKey }: { visualKey: DtOrderStepVisualKey }) {
  if (visualKey === 'breakfast-700') {
    return <DtAnalogClockSvg hour={7} minute={0} sizeClass="w-12 h-12" />;
  }
  if (visualKey === 'bus-730') {
    return <DtAnalogClockSvg hour={7} minute={30} sizeClass="w-12 h-12" />;
  }
  if (visualKey === 'pe-900') {
    return <DtAnalogClockSvg hour={9} minute={0} sizeClass="w-12 h-12" />;
  }

  return (
    <svg viewBox="0 0 96 52" className="w-20 h-11 shrink-0" aria-hidden="true">
      <rect x="4" y="4" width="88" height="44" rx="10" fill="#fffbeb" stroke="#fcd34d" strokeWidth="2" />
      {visualKey === 'ten-top5' &&
        [0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={18 + i * 15} cy="19" r="5" fill="#10b981" />
        ))}
      {visualKey === 'ten-fill10' &&
        [0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <circle cx={18 + i * 15} cy="18" r="5" fill="#10b981" />
            <circle cx={18 + i * 15} cy="34" r="5" fill="#f97316" />
          </g>
        ))}
      {visualKey === 'ten-total' && (
        <text
          x="48"
          y="27"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#b45309"
          fontSize="20"
          fontWeight="900"
        >
          5 + 5 = 10
        </text>
      )}
      {visualKey === 'cmp-align' &&
        [0, 1, 2, 3].map((i) => (
          <g key={i}>
            <circle cx={20 + i * 18} cy="18" r="5.5" fill="#ef4444" />
            {i < 3 && <circle cx={20 + i * 18} cy="34" r="5.5" fill="#3b82f6" />}
          </g>
        ))}
      {visualKey === 'cmp-cancel' &&
        [0, 1, 2].map((i) => (
          <g key={i}>
            <line x1={22 + i * 18} y1="15" x2={22 + i * 18} y2="37" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="3 2" />
            <circle cx={22 + i * 18} cy="17" r="4.5" fill="#cbd5e1" />
            <circle cx={22 + i * 18} cy="35" r="4.5" fill="#cbd5e1" />
          </g>
        ))}
      {visualKey === 'cmp-count' && (
        <g>
          <circle cx="38" cy="26" r="7" fill="#ef4444" stroke="#f59e0b" strokeWidth="2.5" />
          <circle cx="58" cy="26" r="7" fill="#ef4444" stroke="#f59e0b" strokeWidth="2.5" />
        </g>
      )}
      {visualKey === 'can-roll' && (
        <g>
          <polygon points="16,42 78,42 16,22" fill="#fed7aa" stroke="#ea580c" strokeWidth="2" />
          <rect x="40" y="18" width="22" height="14" rx="4" transform="rotate(18 51 25)" fill="#14b8a6" stroke="#0f766e" strokeWidth="2" />
        </g>
      )}
      {visualKey === 'can-stand' && (
        <g>
          <rect x="38" y="14" width="20" height="26" rx="4" fill="#14b8a6" stroke="#0f766e" strokeWidth="2" />
          <ellipse cx="48" cy="14" rx="10" ry="3.5" fill="#5eead4" stroke="#0f766e" strokeWidth="1.5" />
        </g>
      )}
      {visualKey === 'can-stack' && (
        <g>
          <rect x="38" y="26" width="20" height="16" rx="3" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2" />
          <rect x="38" y="10" width="20" height="16" rx="3" fill="#14b8a6" stroke="#0f766e" strokeWidth="2" />
        </g>
      )}
      {visualKey === 'stamp-base' && (
        <g>
          <rect x="34" y="12" width="28" height="24" rx="4" fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />
          <line x1="30" y1="38" x2="66" y2="38" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}
      {visualKey === 'stamp-press' && (
        <g>
          <rect x="36" y="11" width="24" height="18" rx="3" fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />
          <rect x="22" y="33" width="52" height="9" rx="4" fill="#a855f7" />
        </g>
      )}
      {visualKey === 'stamp-circle' && (
        <circle cx="48" cy="26" r="14" fill="#c084fc" stroke="#6b21a8" strokeWidth="2.4" />
      )}
      {visualKey === 'rev-now8' && (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <circle cx={24 + i * 16} cy="19" r="5" fill="#f59e0b" />
              <circle cx={24 + i * 16} cy="33" r="5" fill="#f59e0b" />
            </g>
          ))}
        </g>
      )}
      {visualKey === 'rev-cut3' && (
        <text
          x="48"
          y="27"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#c2410c"
          fontSize="20"
          fontWeight="900"
        >
          8 - 3
        </text>
      )}
      {visualKey === 'rev-orig5' && (
        <g>
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={18 + i * 15} cy="26" r="5.5" fill="#10b981" />
          ))}
        </g>
      )}
    </svg>
  );
}

/**
 * Stage 5 courtroom visual evidence + silly assistant's mistaken quote (3-part courtroom design).
 */
export function DtStage5CourtEvidence({
  evidenceKey,
  sillyQuote,
}: {
  evidenceKey: DtCourtEvidenceKey;
  sillyQuote: string;
}) {
  return (
    <div className="w-full flex flex-col items-center gap-2 p-1">
      {/* Compact pure-vector diagram */}
      <div className="w-full flex items-center justify-center">
        {evidenceKey === 'clock-530' ? (
          <DtAnalogClockSvg hour={5} minute={30} sizeClass="w-[124px] h-[124px] xl:w-[152px] xl:h-[152px]" />
        ) : evidenceKey === 'clock-230-hand6' ? (
          <DtAnalogClockSvg hour={2} minute={30} sizeClass="w-[124px] h-[124px] xl:w-[152px] xl:h-[152px]" />
        ) : evidenceKey === 'dual-clock-plus2' ? (
          <div className="flex items-center gap-2">
            <DtAnalogClockSvg hour={3} minute={0} sizeClass="w-[104px] h-[104px] xl:w-[126px] xl:h-[126px]" />
            <span className="text-[24px] font-extrabold text-amber-700 font-clock-num" aria-hidden="true">
              +2
            </span>
            <DtAnalogClockSvg hour={3} minute={30} sizeClass="w-[104px] h-[104px] xl:w-[126px] xl:h-[126px]" />
          </div>
        ) : (
          <svg
            viewBox="0 0 260 112"
            className="w-full max-w-[260px] h-[108px] xl:h-[126px]"
            aria-hidden="true"
          >
            {evidenceKey === 'reverse-add-3-to-8' && (
              <g>
                <rect x="12" y="24" width="60" height="62" rx="12" fill="#fef08a" stroke="#d97706" strokeWidth="3" strokeDasharray="5 3" />
                <text x="42" y="56" textAnchor="middle" dominantBaseline="central" fill="#92400e" fontSize="30" fontWeight="900">?</text>
                <text x="90" y="56" textAnchor="middle" dominantBaseline="central" fill="#d97706" fontSize="28" fontWeight="900">+</text>
                <rect x="108" y="24" width="54" height="62" rx="12" fill="#f8fafc" stroke="#94a3b8" strokeWidth="3" />
                <text x="135" y="56" textAnchor="middle" dominantBaseline="central" fill="#0f172a" fontSize="30" fontWeight="900">3</text>
                <text x="178" y="56" textAnchor="middle" dominantBaseline="central" fill="#475569" fontSize="28" fontWeight="900">=</text>
                <rect x="194" y="24" width="54" height="62" rx="12" fill="#eef2ff" stroke="#6366f1" strokeWidth="3" />
                <text x="221" y="56" textAnchor="middle" dominantBaseline="central" fill="#312e81" fontSize="30" fontWeight="900">8</text>
              </g>
            )}
            {evidenceKey === 'compare-red8-blue5' && (
              <g>
                {Array.from({ length: 8 }).map((_, i) => (
                  <circle key={`r-${i}`} cx={24 + i * 30} cy="34" r="10.5" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
                ))}
                {Array.from({ length: 5 }).map((_, i) => (
                  <circle key={`b-${i}`} cx={24 + i * 30} cy="78" r="10.5" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="2" />
                ))}
              </g>
            )}
            {evidenceKey === 'rotated-square' && (
              <g transform="rotate(45 130 56)">
                <rect x="96" y="22" width="68" height="68" rx="6" fill="#6366f1" stroke="#312e81" strokeWidth="3.5" />
              </g>
            )}
            {evidenceKey === 'standing-can' && (
              <g>
                {/* Lying can on left + standing can on right */}
                <rect x="34" y="42" width="56" height="32" rx="8" fill="#14b8a6" stroke="#0f766e" strokeWidth="3" />
                <rect x="158" y="22" width="44" height="64" rx="6" fill="#14b8a6" stroke="#0f766e" strokeWidth="3" />
                <ellipse cx="180" cy="22" rx="22" ry="7" fill="#5eead4" stroke="#0f766e" strokeWidth="2.5" />
                <line x1="136" y1="90" x2="226" y2="90" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
              </g>
            )}
            {evidenceKey === 'cars-9-minus-0' && (
              <g>
                <rect x="10" y="10" width="240" height="92" rx="14" fill="#1e293b" />
                {Array.from({ length: 9 }).map((_, i) => {
                  const row = Math.floor(i / 5);
                  const col = i % 5;
                  const x = 24 + col * 44;
                  const y = 24 + row * 40;
                  return (
                    <g key={i} transform={`translate(${x}, ${y})`}>
                      <rect x="0" y="6" width="32" height="14" rx="5" fill="#ef4444" stroke="#fef08a" strokeWidth="1.5" />
                      <circle cx="8" cy="21" r="3.5" fill="#f8fafc" />
                      <circle cx="24" cy="21" r="3.5" fill="#f8fafc" />
                    </g>
                  );
                })}
              </g>
            )}
          </svg>
        )}
      </div>

      {/* Silly assistant's mistaken quote (always >= 22px ZhuyinText) */}
      <div
        className="w-full rounded-2xl bg-amber-50 border-2 border-amber-300 px-3 py-2 text-left"
        data-testid="dt-silly-quote"
      >
        <p className="text-[22px] font-extrabold text-amber-900 leading-[1.22] mb-0.5">
          <ZhuyinText text="迷糊小助手說：" className="leading-[1.22]" />
        </p>
        <p className="text-[22px] xl:text-[24px] font-bold text-[#0F172A] leading-[1.26]">
          <ZhuyinText text={`「${sillyQuote}」`} className="leading-[1.26]" />
        </p>
      </div>
    </div>
  );
}
