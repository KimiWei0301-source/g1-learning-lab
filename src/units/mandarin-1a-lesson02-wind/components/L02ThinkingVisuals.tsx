import { useId } from 'react';
import type { L02SillyEvidenceKind, L02StoryStepVisualId } from '../engine/mandarinL02Engine';
import { SpriteWindField } from './SpriteWindField';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';

/**
 * Sprite word card visual for Stage 5 Game 1 (TwoQuestionGuessGame).
 */
export function L02WordCardVisual({ char }: { char: string }) {
  return (
    <div className="w-24 h-24 xl:w-28 xl:h-28 rounded-2xl bg-gradient-to-br from-sky-50 via-white to-amber-50 border-2 border-sky-400 shadow-inner flex items-center justify-center">
      <span className="text-[44px] xl:text-[54px] font-extrabold text-[#0F172A] leading-none">
        <ZhuyinText text={char} className="leading-none" />
      </span>
    </div>
  );
}

/**
 * Visual evidence block for Stage 5 Game 2 (SillyAssistantCourtGame).
 */
export function L02SillyEvidenceVisual({
  evidenceKind,
  evidenceCaption,
}: {
  evidenceKind: L02SillyEvidenceKind;
  evidenceCaption: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2 w-full">
      {(evidenceKind === 'char-pao' || evidenceKind === 'char-chui') && (
        <div className="w-full py-2 flex items-center justify-center">
          <div className="relative w-32 h-32 xl:w-40 xl:h-40 rounded-3xl bg-gradient-to-br from-sky-50 to-amber-50 border-4 border-sky-400 flex items-center justify-center shadow-inner">
            <span
              className="font-parent-plain text-[72px] xl:text-[86px] font-extrabold text-[#0F172A] leading-none select-none"
              data-anti-spoiler="plain-hanzi"
            >
              {evidenceKind === 'char-pao' ? '跑' : '吹'}
            </span>
            {/* Left-radical inspection frame */}
            <div
              className="pointer-events-none absolute top-3 bottom-3 left-3 w-12 xl:w-14 rounded-xl border-2 border-dashed border-amber-500/90"
              aria-hidden="true"
            />
          </div>
        </div>
      )}

      {evidenceKind === 'field-playing' && <SpriteWindField scene="playing" compact />}
      {evidenceKind === 'field-stopped' && <SpriteWindField scene="stopped" compact />}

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
export function L02StoryStepVisual({ visualId }: { visualId: L02StoryStepVisualId }) {
  const uid = useId().replace(/:/g, '');
  const bgId = `l02-step-bg-${uid}`;

  return (
    <svg viewBox="0 0 88 52" className="w-20 h-12 shrink-0 select-none" aria-hidden="true">
      <defs>
        <linearGradient id={bgId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#fef9c3" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="84" height="48" rx="12" fill={`url(#${bgId})`} stroke="#7dd3fc" strokeWidth="2" />

      {(visualId === 'text-play' || visualId === 'game-circle') && (
        <g>
          <ellipse cx="44" cy="30" rx="28" ry="12" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="5 4" />
          <circle cx="24" cy="28" r="7" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.6" />
          <circle cx="44" cy="20" r="7" fill="#fde047" stroke="#ca8a04" strokeWidth="1.6" />
          <circle cx="64" cy="28" r="7" fill="#4ade80" stroke="#15803d" strokeWidth="1.6" />
        </g>
      )}

      {(visualId === 'text-blow' || visualId === 'wind-breeze') && (
        <g>
          <path d="M14 22 Q36 14 56 22 C66 24 68 15 60 14" fill="none" stroke="#0284c7" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M18 34 Q42 26 68 34" fill="none" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="72" cy="22" r="3" fill="#f59e0b" />
        </g>
      )}

      {(visualId === 'text-run-blow' || visualId === 'game-run') && (
        <g>
          <line x1="12" y1="22" x2="28" y2="22" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" />
          <line x1="10" y1="30" x2="26" y2="30" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
          <circle cx="42" cy="26" r="8" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.8" />
          <circle cx="64" cy="26" r="8" fill="#fde047" stroke="#ca8a04" strokeWidth="1.8" />
        </g>
      )}

      {visualId === 'game-stop' && (
        <g>
          <circle cx="32" cy="28" r="9" fill="#4ade80" stroke="#15803d" strokeWidth="1.8" />
          <path d="M24 22 L20 14 M40 22 L44 14" stroke="#15803d" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="60" y1="12" x2="60" y2="42" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          <polygon points="60,12 76,18 60,24" fill="#f59e0b" />
        </g>
      )}

      {visualId === 'wind-leaves' && (
        <g>
          <path d="M14 26 Q40 16 70 26" fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="28" cy="20" rx="7" ry="4" transform="rotate(-20 28 20)" fill="#22c55e" />
          <ellipse cx="50" cy="30" rx="7" ry="4" transform="rotate(18 50 30)" fill="#84cc16" />
          <ellipse cx="68" cy="18" rx="6" ry="3.5" transform="rotate(-12 68 18)" fill="#f59e0b" />
        </g>
      )}

      {visualId === 'wind-grass' && (
        <g>
          <rect x="4" y="34" width="80" height="14" rx="6" fill="#4ade80" />
          <circle cx="30" cy="26" r="7.5" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.6" />
          <circle cx="54" cy="26" r="7.5" fill="#fde047" stroke="#ca8a04" strokeWidth="1.6" />
          <circle cx="72" cy="14" r="5" fill="#facc15" />
        </g>
      )}
    </svg>
  );
}
