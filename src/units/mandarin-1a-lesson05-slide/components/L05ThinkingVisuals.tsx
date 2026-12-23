import { useId } from 'react';
import type {
  L05SillyEvidenceKind,
  L05StoryStepVisualId,
  Lesson05Char,
} from '../engine/mandarinL05Engine';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';

/**
 * Rainbow word card visual for Stage 5 Game 1 (TwoQuestionGuessGame).
 * Explicitly locks `泡[ㄆㄠˋ]`, `好[ㄏㄠˇ]`, `沒[ㄇㄟˊ]`, `看[ㄎㄢˋ]` so tone classification matches 100%.
 */
export function L05WordCardVisual({ char }: { char: Lesson05Char }) {
  const displayToken =
    char === '泡'
      ? '泡[ㄆㄠˋ]'
      : char === '好'
        ? '好[ㄏㄠˇ]'
        : char === '沒'
          ? '沒[ㄇㄟˊ]'
          : char === '看'
            ? '看[ㄎㄢˋ]'
            : char;
  return (
    <div className="w-24 h-24 xl:w-28 xl:h-28 rounded-2xl bg-gradient-to-br from-pink-50 via-white to-sky-50 border-3 border-pink-400 shadow-inner flex items-center justify-center">
      <span className="text-[44px] xl:text-[54px] font-extrabold text-[#0F172A] leading-none">
        <ZhuyinText text={displayToken} className="leading-none" />
      </span>
    </div>
  );
}

/**
 * Visual evidence panel for Stage 5 Game 2 (SillyAssistantCourtGame).
 * Anti-spoiler cards (`沒`, `池`) strictly use `.font-parent-plain` (`data-anti-spoiler="plain-hanzi"`).
 */
export function L05SillyEvidenceVisual({
  evidenceKind,
  evidenceCaption,
}: {
  evidenceKind: L05SillyEvidenceKind;
  evidenceCaption: string;
}) {
  const uid = useId().replace(/:/g, '');
  const skyBg = `l05-silly-sky-${uid}`;

  return (
    <div className="flex flex-col items-center gap-2 w-full">
      {evidenceKind === 'mei-tone' && (
        <div className="w-full py-2 flex items-center justify-center">
          <div className="w-32 h-32 xl:w-40 xl:h-40 rounded-3xl bg-gradient-to-br from-pink-50 to-amber-50 border-4 border-pink-400 flex items-center justify-center shadow-inner">
            <span
              className="font-parent-plain text-[72px] xl:text-[84px] font-extrabold text-[#0F172A] leading-none select-none"
              data-anti-spoiler="plain-hanzi"
            >
              沒
            </span>
          </div>
        </div>
      )}

      {evidenceKind === 'chi-water-radical' && (
        <div className="w-full py-2 flex items-center justify-center">
          <div className="relative w-32 h-32 xl:w-40 xl:h-40 rounded-3xl bg-gradient-to-br from-sky-50 to-pink-50 border-4 border-sky-400 flex items-center justify-center shadow-inner">
            <span
              className="font-parent-plain text-[72px] xl:text-[84px] font-extrabold text-[#0F172A] leading-none select-none"
              data-anti-spoiler="plain-hanzi"
            >
              池
            </span>
            <div
              className="pointer-events-none absolute top-3 bottom-3 left-3 w-[40%] rounded-xl border-3 border-dashed border-sky-500/95"
              aria-hidden="true"
            />
          </div>
        </div>
      )}

      {evidenceKind === 'up-down-dir' && (
        <svg viewBox="0 0 260 124" className="w-full max-w-[260px] h-auto" aria-hidden="true">
          <rect x="6" y="6" width="248" height="112" rx="18" fill="#fdf2f8" stroke="#f472b6" strokeWidth="3" />
          {/* Upward arrow on left, downward arrow on right */}
          <line x1="82" y1="92" x2="82" y2="34" stroke="#ef4444" strokeWidth="8" strokeLinecap="round" />
          <polygon points="64,44 82,20 100,44" fill="#ef4444" />
          <line x1="178" y1="32" x2="178" y2="90" stroke="#0284c7" strokeWidth="8" strokeLinecap="round" />
          <polygon points="160,80 178,104 196,80" fill="#0284c7" />
        </svg>
      )}

      {evidenceKind === 'climb-cloud' && (
        <svg viewBox="0 0 260 124" className="w-full max-w-[260px] h-auto" aria-hidden="true">
          <defs>
            <linearGradient id={skyBg} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="100%" stopColor="#fef9c3" />
            </linearGradient>
          </defs>
          <rect x="6" y="6" width="248" height="112" rx="18" fill={`url(#${skyBg})`} stroke="#38bdf8" strokeWidth="3" />
          {/* High fluffy cloud top-right + ladder climbing up */}
          <g fill="#ffffff" stroke="#f9a8d4" strokeWidth="2.5">
            <circle cx="170" cy="40" r="16" />
            <circle cx="192" cy="36" r="18" />
            <circle cx="212" cy="42" r="15" />
          </g>
          <line x1="76" y1="106" x2="138" y2="48" stroke="#92400e" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="98" y1="106" x2="160" y2="48" stroke="#92400e" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M52 94 L106 42" fill="none" stroke="#f97316" strokeWidth="4.5" strokeDasharray="6 4" strokeLinecap="round" />
          <polygon points="96,38 116,32 110,52" fill="#f97316" />
        </svg>
      )}

      <p className="text-[22px] xl:text-[24px] font-bold text-[#0F172A] text-center leading-[1.24]">
        <ZhuyinText text={evidenceCaption} className="leading-[1.24]" />
      </p>
    </div>
  );
}

/**
 * Compact vector beat illustrations for Stage 5 Game 3 (ThreeStepOrderGame).
 */
export function L05StoryStepVisual({ visualId }: { visualId: L05StoryStepVisualId }) {
  return (
    <svg viewBox="0 0 64 42" className="w-16 h-10 shrink-0" aria-hidden="true">
      <rect x="2" y="2" width="60" height="38" rx="9" fill="#fdf2f8" stroke="#f472b6" strokeWidth="2" />

      {(visualId === 'text-rainbow' || visualId === 'rain-arch') && (
        <g>
          <path d="M12 32 A20 20 0 0 1 52 32" fill="none" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M17 32 A15 15 0 0 1 47 32" fill="none" stroke="#facc15" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M22 32 A10 10 0 0 1 42 32" fill="none" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {visualId === 'text-cotton' && (
        <g>
          <circle cx="24" cy="22" r="8" fill="#ffffff" stroke="#f472b6" strokeWidth="1.8" />
          <circle cx="34" cy="18" r="9" fill="#ffffff" stroke="#f472b6" strokeWidth="1.8" />
          <circle cx="44" cy="23" r="7" fill="#ffffff" stroke="#f472b6" strokeWidth="1.8" />
        </g>
      )}

      {visualId === 'text-pool' && (
        <g>
          <ellipse cx="32" cy="30" rx="20" ry="6" fill="#38bdf8" />
          <circle cx="22" cy="20" r="5" fill="#fbcfe8" stroke="#ec4899" strokeWidth="1.4" />
          <circle cx="34" cy="16" r="6" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.4" />
          <circle cx="44" cy="22" r="4.5" fill="#fef08a" stroke="#eab308" strokeWidth="1.4" />
        </g>
      )}

      {visualId === 'park-climb' && (
        <g>
          <line x1="20" y1="34" x2="36" y2="10" stroke="#92400e" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="30" y1="34" x2="46" y2="10" stroke="#92400e" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M14 28 L24 12" fill="none" stroke="#f97316" strokeWidth="2.4" strokeLinecap="round" />
          <polygon points="20,12 27,8 27,16" fill="#f97316" />
        </g>
      )}

      {visualId === 'park-look' && (
        <g>
          <circle cx="32" cy="16" r="7" fill="#fde047" stroke="#ca8a04" strokeWidth="1.8" />
          <path d="M22 30 Q32 22 42 30" fill="none" stroke="#0ea5e9" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {visualId === 'park-land' && (
        <g>
          <path d="M14 14 Q32 14 48 30" fill="none" stroke="#ec4899" strokeWidth="4" strokeLinecap="round" />
          <circle cx="48" cy="26" r="5" fill="#fde047" stroke="#ca8a04" strokeWidth="1.6" />
        </g>
      )}

      {visualId === 'rain-sun' && (
        <g>
          <circle cx="32" cy="21" r="10" fill="#fde047" stroke="#f59e0b" strokeWidth="2" />
          <circle cx="29" cy="19" r="1.4" fill="#0f172a" />
          <circle cx="35" cy="19" r="1.4" fill="#0f172a" />
          <path d="M29 24 Q32 27 35 24" fill="none" stroke="#0f172a" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}

      {visualId === 'rain-wish' && (
        <g>
          <circle cx="22" cy="26" r="6" fill="#fde047" stroke="#ca8a04" strokeWidth="1.6" />
          <circle cx="42" cy="26" r="6" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.6" />
          <polygon points="32,8 34,13 39,13.5 35,16.5 36,21.5 32,18.5 28,21.5 29,16.5 25,13.5 30,13" fill="#facc15" />
        </g>
      )}
    </svg>
  );
}
