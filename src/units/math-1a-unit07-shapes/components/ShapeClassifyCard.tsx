import { useId } from 'react';
import type {
  ClassifyPile,
  PlaneShapeKind,
  U7SillyAssistantChallenge,
} from '../engine/shapesEngine';
import { PlaneShapeSvg } from './ShapeStampAndTangramPad';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';

// ---------------------------------------------------------------------------
// Stage 4: Dual-Criterion Classification Piles Visual (D-1-1)
// ---------------------------------------------------------------------------

export function ClassifyPilesBoard({ piles }: { piles: readonly ClassifyPile[] }) {
  return (
    <div
      className="w-full rounded-3xl bg-white/95 border-4 border-indigo-300 shadow-md p-3.5 flex flex-col gap-2.5"
      data-testid="classify-piles-board"
    >
      <div
        className={`grid gap-2.5 ${piles.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}
      >
        {piles.map((pile, idx) => (
          <div
            key={pile.id}
            className="rounded-2xl bg-indigo-50/90 border-2 border-indigo-200 p-2 flex flex-col items-center gap-1.5"
            data-testid={`classify-pile-${idx}`}
          >
            <span className="rounded-xl bg-indigo-600 text-white px-2.5 py-0.5 text-[22px] xl:text-[24px] font-bold leading-[1.2] whitespace-nowrap">
              <ZhuyinText text={`第 ${idx + 1} 堆`} className="leading-[1.2]" />
            </span>
            <div className="flex flex-wrap items-center justify-center gap-1.5 xl:gap-2 py-1">
              {pile.items.map((item) => (
                <div
                  key={item.id}
                  className="w-11 h-11 xl:w-14 xl:h-14 rounded-xl bg-white border border-indigo-200 shadow-2xs flex items-center justify-center"
                >
                  <PlaneShapeSvg
                    shape={item.shape}
                    color={item.color}
                    sizeClass="w-9 h-9 xl:w-11 xl:h-11"
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Stage 5: TwoQuestionGuessGame Candidate Visual
// ---------------------------------------------------------------------------

export function SpiritGuessVisual({
  shape,
  color,
}: {
  shape: PlaneShapeKind;
  color: 'red' | 'blue';
}) {
  return (
    <div className="w-full rounded-2xl bg-indigo-950/95 border-4 border-indigo-400 py-2 xl:py-3 flex items-center justify-center shadow-inner">
      <PlaneShapeSvg shape={shape} color={color} sizeClass="w-14 h-14 xl:w-18 xl:h-18" cuteFace />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Stage 5: SillyAssistantCourtGame Evidence Visual
// ---------------------------------------------------------------------------

export function SillyShapeEvidenceVisual({
  evidenceKind,
}: {
  evidenceKind: U7SillyAssistantChallenge['evidenceKind'];
}) {
  const uid = useId().replace(/:/g, '');
  const bg = `u7-ev-${uid}`;

  return (
    <div className="w-full rounded-2xl bg-indigo-50/90 border-2 border-indigo-200 p-2.5 flex items-center justify-center">
      {evidenceKind === 'rotated-square' && (
        <div className="h-[104px] flex items-center justify-center">
          <div style={{ transform: 'rotate(45deg)' }}>
            <PlaneShapeSvg shape="square" color="purple" sizeClass="w-18 h-18" cuteFace />
          </div>
        </div>
      )}

      {evidenceKind === 'ball-stack' && (
        <svg viewBox="0 0 180 116" className="w-40 h-[104px] select-none" aria-hidden="true">
          <defs>
            <radialGradient id={bg} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="60%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#4c1d95" />
            </radialGradient>
          </defs>
          <rect x="24" y="96" width="132" height="10" rx="5" fill="#4338ca" />
          <circle cx="88" cy="74" r="21" fill={`url(#${bg})`} stroke="#4c1d95" strokeWidth="2.5" />
          <circle cx="116" cy="34" r="18" fill={`url(#${bg})`} stroke="#4c1d95" strokeWidth="2.5" opacity="0.88" />
          <path d="M98 44 Q112 46 122 58" fill="none" stroke="#f59e0b" strokeWidth="3" strokeDasharray="4 4" strokeLinecap="round" />
        </svg>
      )}

      {evidenceKind === 'can-stamp' && (
        <svg viewBox="0 0 180 116" className="w-40 h-[104px] select-none" aria-hidden="true">
          <defs>
            <linearGradient id={bg} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#5eead4" />
              <stop offset="100%" stopColor="#0d9488" />
            </linearGradient>
          </defs>
          <rect x="64" y="16" width="52" height="44" rx="4" fill={`url(#${bg})`} stroke="#0f766e" strokeWidth="2.5" />
          <ellipse cx="90" cy="16" rx="26" ry="8" fill="#99f6e4" stroke="#0f766e" strokeWidth="2.5" />
          <ellipse cx="90" cy="60" rx="26" ry="8" fill="#0d9488" stroke="#0f766e" strokeWidth="2.5" />
          <polygon points="34,76 146,76 160,108 20,108" fill="#fff" stroke="#818cf8" strokeWidth="2.5" />
          <ellipse cx="90" cy="92" rx="26" ry="11" fill="#10b981" fillOpacity="0.3" stroke="#047857" strokeWidth="2.8" />
        </svg>
      )}

      {evidenceKind === 'dual-classify' && (
        <div className="grid grid-cols-3 gap-2 py-1">
          <PlaneShapeSvg shape="circle" color="red" sizeClass="w-10 h-10" />
          <PlaneShapeSvg shape="square" color="red" sizeClass="w-10 h-10" />
          <PlaneShapeSvg shape="triangle" color="blue" sizeClass="w-10 h-10" />
          <PlaneShapeSvg shape="circle" color="blue" sizeClass="w-10 h-10" />
          <PlaneShapeSvg shape="square" color="blue" sizeClass="w-10 h-10" />
          <PlaneShapeSvg shape="triangle" color="red" sizeClass="w-10 h-10" />
        </div>
      )}

      {evidenceKind === 'circle-corners' && (
        <div className="h-[104px] flex items-center justify-center">
          <PlaneShapeSvg shape="circle" color="green" sizeClass="w-20 h-20" cuteFace />
        </div>
      )}

      {evidenceKind === 'triangle-sides' && (
        <div className="h-[104px] flex items-center justify-center">
          <PlaneShapeSvg shape="triangle" color="red" sizeClass="w-20 h-20" cuteFace />
        </div>
      )}

      {evidenceKind === 'square-equal-sides' && (
        <div className="h-[104px] flex items-center justify-center">
          <PlaneShapeSvg shape="square" color="purple" sizeClass="w-20 h-20" cuteFace />
        </div>
      )}

      {evidenceKind === 'rectangle-equal-sides' && (
        <div className="h-[104px] flex items-center justify-center">
          <PlaneShapeSvg shape="rectangle" color="blue" sizeClass="w-24 h-20" cuteFace />
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Stage 5: ThreeStepOrderGame Neutral Step Visual (zero step-number spoilers!)
// ---------------------------------------------------------------------------

export function StampStoryVisual() {
  const uid = useId().replace(/:/g, '');
  const bg = `u7-st-${uid}`;

  return (
    <svg viewBox="0 0 112 52" className="w-[94px] h-[42px] xl:w-[104px] xl:h-[48px] shrink-0 select-none" aria-hidden="true">
      <defs>
        <linearGradient id={bg} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e0e7ff" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="108" height="48" rx="12" fill={`url(#${bg})`} stroke="#a5b4fc" strokeWidth="2" />
      <rect x="20" y="14" width="22" height="22" rx="4" fill="#6366f1" stroke="#3730a3" strokeWidth="2" />
      <polygon points="56,14 68,36 44,36" fill="#f43f5e" stroke="#9f1239" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="84" cy="25" r="11" fill="#10b981" stroke="#047857" strokeWidth="2" />
    </svg>
  );
}
