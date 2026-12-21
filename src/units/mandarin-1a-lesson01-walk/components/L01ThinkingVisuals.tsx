import { useId } from 'react';
import type { L01SillyEvidenceKind, L01StoryStepVisualId } from '../engine/mandarinL01Engine';
import { DinoDirectionTrail } from './DinoDirectionTrail';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';

/**
 * Explorer word card visual for Stage 5 Game 1 (TwoQuestionGuessGame).
 */
export function L01WordCardVisual({ zhuyinDisplay }: { zhuyinDisplay: string }) {
  return (
    <div className="w-24 h-24 xl:w-28 xl:h-28 rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-amber-50 border-3 border-emerald-400 shadow-inner flex items-center justify-center">
      <span className="text-[44px] xl:text-[54px] font-extrabold text-[#0F172A] leading-none">
        <ZhuyinText text={zhuyinDisplay} className="leading-none" />
      </span>
    </div>
  );
}

/**
 * Visual evidence block for Stage 5 Game 2 (SillyAssistantCourtGame).
 * Never spoils the answer; lets the child inspect structure, trail, or sentence end visually.
 */
export function L01SillyEvidenceVisual({
  evidenceKind,
  evidenceCaption,
}: {
  evidenceKind: L01SillyEvidenceKind;
  evidenceCaption: string;
}) {
  const uid = useId().replace(/:/g, '');
  const boardGrad = `l01-board-${uid}`;

  return (
    <div className="flex flex-col items-center gap-2 w-full">
      {evidenceKind === 'char-left' && (
        <div className="w-full py-2 flex items-center justify-center">
          <div className="relative w-32 h-32 xl:w-40 xl:h-40 rounded-3xl bg-gradient-to-br from-amber-50 to-emerald-50 border-4 border-emerald-400 flex items-center justify-center shadow-inner">
            <span
              className="font-parent-plain text-[72px] xl:text-[86px] font-extrabold text-[#0F172A] leading-none select-none"
              data-anti-spoiler="plain-hanzi"
            >
              左
            </span>
            <div
              className="pointer-events-none absolute bottom-2.5 left-5 right-5 h-12 xl:h-14 rounded-xl border-3 border-dashed border-amber-500/90"
              aria-hidden="true"
            />
          </div>
        </div>
      )}

      {evidenceKind === 'trail-together' && (
        <DinoDirectionTrail highlight="together" compact />
      )}

      {evidenceKind === 'trail-left' && <DinoDirectionTrail highlight="left" compact />}

      {evidenceKind === 'sentence-board' && (
        <div className="w-full flex items-center justify-center py-2">
          <svg
            viewBox="0 0 280 120"
            className="w-full max-w-[260px] h-auto select-none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={boardGrad} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#065f46" />
                <stop offset="100%" stopColor="#047857" />
              </linearGradient>
            </defs>
            <rect
              x="10"
              y="10"
              width="260"
              height="100"
              rx="18"
              fill={`url(#${boardGrad})`}
              stroke="#b45309"
              strokeWidth="6"
            />
            {/* Three rhythmic word bars leading to a clear stop circle */}
            <rect x="34" y="50" width="44" height="16" rx="8" fill="#fef3c7" opacity="0.9" />
            <rect x="90" y="50" width="52" height="16" rx="8" fill="#fef3c7" opacity="0.9" />
            <rect x="154" y="50" width="52" height="16" rx="8" fill="#fef3c7" opacity="0.9" />
            {/* Stop flag / end marker */}
            <circle cx="228" cy="58" r="14" fill="#fbbf24" stroke="#ffffff" strokeWidth="3" />
            <circle cx="228" cy="58" r="5" fill="#065f46" />
          </svg>
        </div>
      )}

      <span className="text-[22px] xl:text-[24px] font-bold text-[#0F172A] leading-[1.24] text-center">
        <ZhuyinText text={evidenceCaption} className="leading-[1.24]" />
      </span>
    </div>
  );
}

/**
 * Compact pure-vector story beat icon for Stage 5 Game 3 (ThreeStepOrderGame).
 * Strictly ZERO <title> and ZERO text inside SVG.
 */
export function L01StoryStepVisual({ visualId }: { visualId: L01StoryStepVisualId }) {
  const uid = useId().replace(/:/g, '');
  const bgId = `step-bg-${uid}`;

  return (
    <svg viewBox="0 0 88 52" className="w-20 h-12 shrink-0 select-none" aria-hidden="true">
      <defs>
        <linearGradient id={bgId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ecfdf5" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="84" height="48" rx="12" fill={`url(#${bgId})`} stroke="#86efac" strokeWidth="2" />

      {visualId === 'text-left' && (
        <g>
          <circle cx="26" cy="26" r="13" fill="#22c55e" stroke="#065f46" strokeWidth="2" />
          <circle cx="30" cy="24" r="2.2" fill="#0f172a" />
          <ellipse cx="26" cy="13" rx="11" ry="3.5" fill="#f59e0b" />
          <rect x="52" y="34" width="22" height="6" rx="3" fill="#cbd5e1" />
        </g>
      )}

      {visualId === 'text-right' && (
        <g>
          <rect x="14" y="34" width="22" height="6" rx="3" fill="#cbd5e1" />
          <circle cx="62" cy="26" r="13" fill="#fb923c" stroke="#9a3412" strokeWidth="2" />
          <circle cx="58" cy="24" r="2.2" fill="#0f172a" />
          <polygon points="56,14 52,8 61,13" fill="#fef08a" stroke="#9a3412" strokeWidth="1.4" />
        </g>
      )}

      {(visualId === 'text-forward' || visualId === 'go-hands') && (
        <g>
          <circle cx="28" cy="28" r="10" fill="#22c55e" stroke="#065f46" strokeWidth="1.8" />
          <circle cx="60" cy="28" r="10" fill="#fb923c" stroke="#9a3412" strokeWidth="1.8" />
          <path d="M38 28 L50 28" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M44 10 L52 18 L47 18 L47 24 L41 24 L41 18 L36 18 Z" fill="#f59e0b" />
        </g>
      )}

      {visualId === 'go-shoes' && (
        <g>
          <rect x="16" y="24" width="24" height="14" rx="6" fill="#0ea5e9" stroke="#0369a1" strokeWidth="2" />
          <rect x="48" y="24" width="24" height="14" rx="6" fill="#f97316" stroke="#9a3412" strokeWidth="2" />
          <circle cx="28" cy="24" r="4" fill="#fef08a" />
          <circle cx="60" cy="24" r="4" fill="#fef08a" />
        </g>
      )}

      {visualId === 'go-lr' && (
        <g>
          <circle cx="26" cy="27" r="11" fill="#22c55e" stroke="#065f46" strokeWidth="2" />
          <circle cx="62" cy="27" r="11" fill="#fb923c" stroke="#9a3412" strokeWidth="2" />
          <line x1="44" y1="12" x2="44" y2="40" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3 3" />
        </g>
      )}

      {visualId === 'bridge-look' && (
        <g>
          <path d="M18 26 L30 18 L30 34 Z" fill="#10b981" />
          <circle cx="44" cy="26" r="9" fill="#fbbf24" stroke="#92400e" strokeWidth="2" />
          <path d="M70 26 L58 18 L58 34 Z" fill="#f97316" />
        </g>
      )}

      {visualId === 'bridge-line' && (
        <g>
          <circle cx="24" cy="26" r="8" fill="#22c55e" stroke="#065f46" strokeWidth="1.8" />
          <circle cx="44" cy="26" r="8" fill="#fb923c" stroke="#9a3412" strokeWidth="1.8" />
          <circle cx="64" cy="26" r="8" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.8" />
          <line x1="14" y1="38" x2="74" y2="38" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {visualId === 'bridge-step' && (
        <g>
          <path d="M12 36 Q44 22 76 36" fill="none" stroke="#b45309" strokeWidth="5" strokeLinecap="round" />
          <circle cx="30" cy="24" r="7" fill="#22c55e" stroke="#065f46" strokeWidth="1.8" />
          <circle cx="52" cy="22" r="7" fill="#fb923c" stroke="#9a3412" strokeWidth="1.8" />
          <path d="M65 20 L74 20 M70 16 L75 20 L70 24" fill="none" stroke="#f59e0b" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}
