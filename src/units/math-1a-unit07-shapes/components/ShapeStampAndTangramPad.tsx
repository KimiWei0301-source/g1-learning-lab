import { useId, useState } from 'react';
import {
  SOLID_LABELS,
  type CollageBlueprint,
  type PlaneShapeKind,
  type SpiritColor,
  type StampSolidKind,
} from '../engine/shapesEngine';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';

const SPIRIT_PALETTE: Record<SpiritColor, { fill: string; stroke: string; light: string }> = {
  red: { fill: '#f43f5e', stroke: '#9f1239', light: '#ffe4e6' },
  blue: { fill: '#3b82f6', stroke: '#1d4ed8', light: '#dbeafe' },
  yellow: { fill: '#f59e0b', stroke: '#b45309', light: '#fef3c7' },
  green: { fill: '#10b981', stroke: '#047857', light: '#d1fae5' },
  purple: { fill: '#8b5cf6', stroke: '#5b21b6', light: '#ede9fe' },
};

export function PlaneShapeSvg({
  shape,
  color = 'purple',
  sizeClass = 'w-11 h-11',
  cuteFace = false,
}: {
  shape: PlaneShapeKind;
  color?: SpiritColor;
  sizeClass?: string;
  cuteFace?: boolean;
}) {
  const pal = SPIRIT_PALETTE[color];
  return (
    <svg viewBox="0 0 80 80" className={`${sizeClass} select-none`} aria-hidden="true">
      {shape === 'square' && (
        <rect
          x="14"
          y="14"
          width="52"
          height="52"
          rx="4"
          fill={pal.fill}
          stroke={pal.stroke}
          strokeWidth="4"
        />
      )}
      {shape === 'rectangle' && (
        <rect
          x="6"
          y="21"
          width="68"
          height="38"
          rx="4"
          fill={pal.fill}
          stroke={pal.stroke}
          strokeWidth="4"
        />
      )}
      {shape === 'triangle' && (
        <polygon
          points="40,10 70,66 10,66"
          fill={pal.fill}
          stroke={pal.stroke}
          strokeWidth="4"
          strokeLinejoin="round"
        />
      )}
      {shape === 'circle' && (
        <circle
          cx="40"
          cy="40"
          r="28"
          fill={pal.fill}
          stroke={pal.stroke}
          strokeWidth="4"
        />
      )}

      {cuteFace && (
        <g>
          <circle cx="33" cy={shape === 'triangle' ? 46 : 38} r="3.4" fill="#fff" />
          <circle cx="47" cy={shape === 'triangle' ? 46 : 38} r="3.4" fill="#fff" />
          <path
            d={shape === 'triangle' ? 'M35 55 Q40 59 45 55' : 'M34 48 Q40 53 46 48'}
            fill="none"
            stroke="#fff"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Mode 1: Stage 2 Stamping Manipulative
// ---------------------------------------------------------------------------

export interface StampPadVisualProps {
  solid: StampSolidKind;
  targetShape: PlaneShapeKind;
  solved: boolean;
}

export function StampPadVisual({ solid, targetShape, solved }: StampPadVisualProps) {
  const uid = useId().replace(/:/g, '');
  const padGrad = `stamp-pad-${uid}`;
  const [stamped, setStamped] = useState(false);
  const [pressSeq, setPressSeq] = useState(0);

  const showImprint = stamped || solved;

  const handleStamp = () => {
    setStamped(true);
    setPressSeq((s) => s + 1);
  };

  return (
    <div
      className="w-full rounded-3xl bg-white/95 border-4 border-indigo-300 shadow-md p-3 xl:p-3.5 flex flex-col items-center gap-2"
      data-testid="shape-stamp-pad"
      data-stamped={showImprint ? 'true' : 'false'}
    >
      <svg viewBox="0 0 280 176" className="w-full max-w-[280px] h-[136px] xl:h-[160px] select-none" aria-hidden="true">
        <defs>
          <linearGradient id={padGrad} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ede9fe" />
            <stop offset="100%" stopColor="#e0e7ff" />
          </linearGradient>
        </defs>

        {/* White drawing paper at bottom */}
        <polygon
          points="36,120 244,120 264,166 16,166"
          fill={`url(#${padGrad})`}
          stroke="#818cf8"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Glowing 2D imprint left on paper after pressing */}
        {showImprint && (
          <g data-testid="stamp-imprint-mark">
            {targetShape === 'square' && (
              <rect x="114" y="128" width="52" height="30" rx="3" fill="#6366f1" fillOpacity="0.28" stroke="#4f46e5" strokeWidth="3.2" />
            )}
            {targetShape === 'rectangle' && (
              <rect x="92" y="130" width="96" height="26" rx="3" fill="#2563eb" fillOpacity="0.28" stroke="#1d4ed8" strokeWidth="3.2" />
            )}
            {targetShape === 'circle' && (
              <ellipse cx="140" cy="143" rx="34" ry="15" fill="#10b981" fillOpacity="0.28" stroke="#047857" strokeWidth="3.2" />
            )}
            {targetShape === 'triangle' && (
              <polygon points="140,126 176,158 104,158" fill="#f43f5e" fillOpacity="0.28" stroke="#be123c" strokeWidth="3.2" strokeLinejoin="round" />
            )}
          </g>
        )}

        {/* 3D solid hovering above paper and pressing down */}
        <g key={`press-${solid}-${pressSeq}`} className={pressSeq > 0 ? 'animate-stamp-press' : ''}>
          {solid === 'cube' && (
            <g transform="translate(140, 56)">
              <polygon points="-28,-16 0,-32 28,-16 0,0" fill="#fde68a" stroke="#b45309" strokeWidth="2.8" strokeLinejoin="round" />
              <polygon points="-28,-16 0,0 0,32 -28,16" fill="#fbbf24" stroke="#b45309" strokeWidth="2.8" strokeLinejoin="round" />
              <polygon points="28,-16 0,0 0,32 28,16" fill="#f59e0b" stroke="#b45309" strokeWidth="2.8" strokeLinejoin="round" />
            </g>
          )}
          {solid === 'box' && (
            <g transform="translate(140, 58)">
              <polygon points="-46,-14 0,-28 46,-14 0,0" fill="#bfdbfe" stroke="#1d4ed8" strokeWidth="2.8" strokeLinejoin="round" />
              <polygon points="-46,-14 0,0 0,28 -46,14" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="2.8" strokeLinejoin="round" />
              <polygon points="46,-14 0,0 0,28 46,14" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="2.8" strokeLinejoin="round" />
            </g>
          )}
          {solid === 'can' && (
            <g transform="translate(140, 56)">
              <rect x="-26" y="-22" width="52" height="48" rx="4" fill="#14b8a6" stroke="#0f766e" strokeWidth="2.8" />
              <ellipse cx="0" cy="-22" rx="26" ry="10" fill="#99f6e4" stroke="#0f766e" strokeWidth="2.8" />
              <ellipse cx="0" cy="26" rx="26" ry="9" fill="#0d9488" stroke="#0f766e" strokeWidth="2.8" />
            </g>
          )}
          {solid === 'roof' && (
            <g transform="translate(140, 58)">
              <polygon points="0,-32 34,24 -34,24" fill="#fb7185" stroke="#be123c" strokeWidth="2.8" strokeLinejoin="round" />
              <polygon points="0,-32 22,-42 52,14 34,24" fill="#fda4af" stroke="#be123c" strokeWidth="2.4" strokeLinejoin="round" />
            </g>
          )}
        </g>
      </svg>

      <div className="w-full flex items-center justify-between gap-2">
        <span className="text-[22px] xl:text-[26px] font-bold text-indigo-950 leading-[1.24]">
          <ZhuyinText text={SOLID_LABELS[solid]} className="leading-[1.24]" />
        </span>
        <TouchButton
          variant="primary"
          onClick={handleStamp}
          className="px-4 text-[24px] xl:text-[26px] shrink-0 whitespace-nowrap"
          data-testid="stamp-press-button"
        >
          <ZhuyinText text={showImprint ? '再壓印一次！' : '壓印看看！'} className="leading-[1.2]" />
        </TouchButton>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Mode 2: Stage 3 Anti-Rotation Observation Pad
// ---------------------------------------------------------------------------

export interface RotatedShapeVisualProps {
  shape: PlaneShapeKind;
  angleDeg: number;
  sizeScale: 'normal' | 'large' | 'small';
  color: SpiritColor;
  straightened: boolean;
}

export function RotatedShapeVisual({
  shape,
  angleDeg,
  sizeScale,
  color,
  straightened,
}: RotatedShapeVisualProps) {
  const displayAngle = straightened ? 0 : angleDeg;
  const scaleClass =
    sizeScale === 'large' ? 'scale-115' : sizeScale === 'small' ? 'scale-75' : 'scale-100';

  return (
    <div
      className="w-full rounded-3xl bg-white/95 border-4 border-indigo-300 shadow-md p-3 xl:p-4 flex flex-col items-center justify-center gap-2 min-h-[220px]"
      data-testid="rotated-shape-pad"
      data-straightened={straightened ? 'true' : 'false'}
      data-angle={String(displayAngle)}
    >
      <div className="h-[146px] w-[146px] xl:h-[164px] xl:w-[164px] rounded-full bg-indigo-50/90 border-2 border-dashed border-indigo-300 flex items-center justify-center">
        <div
          className={`transition-transform duration-700 ease-out ${scaleClass}`}
          style={{ transform: `rotate(${displayAngle}deg)` }}
        >
          <PlaneShapeSvg shape={shape} color={color} sizeClass="w-24 h-24 xl:w-28 xl:h-28" cuteFace />
        </div>
      </div>

      <span className="text-[22px] xl:text-[24px] font-bold text-indigo-950 leading-[1.26] text-center">
        <ZhuyinText
          text={
            straightened
              ? '轉正看看！形狀還是同一個喔！'
              : '仔細看它的邊和角喔！'
          }
          className="leading-[1.26]"
        />
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Mode 3: Stage 4 Collage Counting Pad (Every piece >= 56x56px, zero overlap, zero count spoiler!)
// ---------------------------------------------------------------------------

export interface CollageCountingPadProps {
  blueprint: CollageBlueprint;
  disabled?: boolean;
}

export function CollageCountingPad({ blueprint, disabled = false }: CollageCountingPadProps) {
  const [markedIds, setMarkedIds] = useState<readonly string[]>([]);

  const toggleMark = (id: string) => {
    if (disabled) return;
    setMarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const pieceMap = new Map(blueprint.pieces.map((p) => [`${p.row}-${p.col}`, p]));

  return (
    <div
      className="w-full rounded-3xl bg-indigo-950/92 border-4 border-indigo-500 p-2.5 xl:p-3 shadow-md flex flex-col gap-2"
      data-testid="collage-counting-pad"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[22px] xl:text-[24px] font-bold text-amber-100 leading-[1.24]">
          <ZhuyinText text={`${blueprint.title}｜點圖做記號！`} className="leading-[1.24]" />
        </span>
        <TouchButton
          variant="amber"
          disabled={disabled || markedIds.length === 0}
          onClick={() => setMarkedIds([])}
          className="px-3 text-[22px] xl:text-[24px] shrink-0 whitespace-nowrap"
          data-testid="collage-clear-marks-button"
        >
          <ZhuyinText text="清除記號" className="leading-[1.2]" />
        </TouchButton>
      </div>

      {/* 4x3 structured mosaic grid: every interactive piece is >= 58x58px with gap-2 (zero overlap!) */}
      <div className="rounded-2xl bg-indigo-900/75 border-2 border-indigo-700 p-2 grid grid-cols-4 gap-1.5 xl:gap-2">
        {[0, 1, 2].map((r) =>
          [0, 1, 2, 3].map((c) => {
            const piece = pieceMap.get(`${r}-${c}`);
            if (!piece) {
              return (
                <div
                  key={`empty-${r}-${c}`}
                  className="min-w-[58px] min-h-[58px] xl:min-h-[66px] rounded-2xl bg-indigo-950/25"
                  aria-hidden="true"
                />
              );
            }
            const isMarked = markedIds.includes(piece.id);
            return (
              <button
                key={piece.id}
                type="button"
                disabled={disabled}
                onClick={() => toggleMark(piece.id)}
                data-testid={`collage-piece-${piece.id}`}
                data-shape={piece.shape}
                data-marked={isMarked ? 'true' : 'false'}
                className={`relative min-w-[58px] min-h-[58px] xl:min-h-[66px] rounded-2xl border-2 flex items-center justify-center transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                  isMarked
                    ? 'bg-amber-100 border-amber-400 shadow-md scale-[1.02]'
                    : 'bg-white/95 border-indigo-300 hover:border-amber-300'
                }`}
              >
                <PlaneShapeSvg shape={piece.shape} color={piece.color} sizeClass="w-10 h-10 xl:w-12 xl:h-12" />
                {isMarked && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1 right-1 h-4 w-4 rounded-full bg-amber-400 border-2 border-amber-700 shadow-xs"
                  />
                )}
              </button>
            );
          }),
        )}
      </div>
    </div>
  );
}
