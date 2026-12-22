import { useId } from 'react';
import type {
  L04SillyEvidenceKind,
  L04StoryStepVisualId,
  Lesson04Char,
} from '../engine/mandarinL04Engine';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';

/**
 * Starry word card visual for Stage 5 Game 1 (TwoQuestionGuessGame).
 * Explicitly locks `了[˙ㄌㄜ]` and `少[ㄕㄠˇ]` so displayed Zhuyin matches Lesson 4 tone rules.
 */
export function L04WordCardVisual({ char }: { char: Lesson04Char }) {
  const displayToken = char === '了' ? '了[˙ㄌㄜ]' : char === '少' ? '少[ㄕㄠˇ]' : char;
  return (
    <div className="w-24 h-24 xl:w-28 xl:h-28 rounded-2xl bg-gradient-to-br from-indigo-50 via-white to-amber-50 border-3 border-indigo-400 shadow-inner flex items-center justify-center">
      <span className="text-[44px] xl:text-[54px] font-extrabold text-[#0F172A] leading-none">
        <ZhuyinText text={displayToken} className="leading-none" />
      </span>
    </div>
  );
}

/**
 * Visual evidence panel for Stage 5 Game 2 (SillyAssistantCourtGame).
 * Look-alike card (`大`) strictly uses `.font-parent-plain` (`data-anti-spoiler="plain-hanzi"`).
 */
export function L04SillyEvidenceVisual({
  evidenceKind,
  evidenceCaption,
}: {
  evidenceKind: L04SillyEvidenceKind;
  evidenceCaption: string;
}) {
  const uid = useId().replace(/:/g, '');
  const nightBg = `l04-silly-night-${uid}`;
  const dawnBg = `l04-silly-dawn-${uid}`;

  return (
    <div className="flex flex-col items-center gap-2 w-full">
      {evidenceKind === 'lookalike-da-dot' && (
        <div className="w-full py-2 flex items-center justify-center">
          <div className="relative w-32 h-32 xl:w-40 xl:h-40 rounded-3xl bg-gradient-to-br from-indigo-50 to-amber-50 border-4 border-indigo-400 flex items-center justify-center shadow-inner">
            <span
              className="font-parent-plain text-[72px] xl:text-[84px] font-extrabold text-[#0F172A] leading-none select-none"
              data-anti-spoiler="plain-hanzi"
            >
              大
            </span>
            <span
              className="absolute bottom-3 w-5 h-5 rounded-full bg-orange-500 ring-4 ring-amber-200"
              aria-hidden="true"
            />
          </div>
        </div>
      )}

      {evidenceKind === 'punct-ask' && (
        <svg viewBox="0 0 260 124" className="w-full max-w-[260px] h-auto" aria-hidden="true">
          <rect x="6" y="6" width="248" height="112" rx="18" fill="#eef2ff" stroke="#818cf8" strokeWidth="3" />
          {/* Three short speech bar dashes ending in glowing golden question mark */}
          <rect x="28" y="54" width="38" height="16" rx="8" fill="#cbd5e1" />
          <rect x="76" y="54" width="38" height="16" rx="8" fill="#cbd5e1" />
          <rect x="124" y="54" width="38" height="16" rx="8" fill="#cbd5e1" />
          <circle cx="204" cy="62" r="32" fill="#fef3c7" stroke="#f59e0b" strokeWidth="3.5" />
          <path d="M194 52 C194 40 215 40 215 53 C215 61 204 62 204 71" fill="none" stroke="#d97706" strokeWidth="6" strokeLinecap="round" />
          <circle cx="204" cy="81" r="3.8" fill="#d97706" />
        </svg>
      )}

      {evidenceKind === 'sunrise-le' && (
        <svg viewBox="0 0 260 124" className="w-full max-w-[260px] h-auto" aria-hidden="true">
          <defs>
            <linearGradient id={dawnBg} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fed7aa" />
              <stop offset="100%" stopColor="#fef9c3" />
            </linearGradient>
          </defs>
          <rect x="6" y="6" width="248" height="112" rx="18" fill={`url(#${dawnBg})`} stroke="#fb923c" strokeWidth="3" />
          <circle cx="130" cy="84" r="30" fill="#facc15" stroke="#f97316" strokeWidth="3" />
          <path d="M6 94 Q130 74 254 94 L254 118 L6 118 Z" fill="#4ade80" />
          <circle cx="72" cy="36" r="5" fill="#f59e0b" opacity="0.65" />
          <circle cx="188" cy="36" r="5" fill="#f59e0b" opacity="0.65" />
        </svg>
      )}

      {evidenceKind === 'stars-count' && (
        <svg viewBox="0 0 260 124" className="w-full max-w-[260px] h-auto" aria-hidden="true">
          <defs>
            <linearGradient id={nightBg} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#4338ca" />
            </linearGradient>
          </defs>
          <rect x="6" y="6" width="248" height="112" rx="18" fill={`url(#${nightBg})`} stroke="#818cf8" strokeWidth="3" />
          {[
            [52, 62],
            [102, 42],
            [154, 68],
            [206, 46],
          ].map(([cx, cy], idx) => (
            <polygon
              key={idx}
              transform={`translate(${cx}, ${cy})`}
              points="0,-16 4.5,-5 16,-4 7,3.5 10,15 0,9 -10,15 -7,3.5 -16,-4 -4.5,-5"
              fill="#fde047"
            />
          ))}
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
export function L04StoryStepVisual({ visualId }: { visualId: L04StoryStepVisualId }) {
  return (
    <svg viewBox="0 0 64 42" className="w-16 h-10 shrink-0" aria-hidden="true">
      <rect x="2" y="2" width="60" height="38" rx="9" fill="#eef2ff" stroke="#818cf8" strokeWidth="2" />

      {(visualId === 'upper-greet' || visualId === 'lower-greet') && (
        <g>
          {/* Smiling little grass sprout greeting */}
          <path d="M32 34 Q24 20 16 18" fill="none" stroke="#16a34a" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M32 34 Q40 20 48 18" fill="none" stroke="#16a34a" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="32" cy="24" r="6" fill="#86efac" stroke="#15803d" strokeWidth="1.8" />
        </g>
      )}

      {visualId === 'upper-sky-mtn' && (
        <g>
          <circle cx="18" cy="14" r="5" fill="#fde047" />
          <polygon points="18,34 32,14 46,34" fill="#0f766e" />
          <polygon points="34,34 46,18 56,34" fill="#475569" />
        </g>
      )}

      {(visualId === 'upper-stars' || visualId === 'time-night') && (
        <g>
          <rect x="5" y="5" width="54" height="32" rx="6" fill="#312e81" />
          <polygon points="20,13 22,18 27,18.5 23,21.5 24,26.5 20,23.5 16,26.5 17,21.5 13,18.5 18,18" fill="#fde047" />
          <polygon points="42,15 43.5,19 48,19.5 44.5,22 45.5,26 42,23.5 38.5,26 39.5,22 36,19.5 40.5,19" fill="#fef08a" />
        </g>
      )}

      {(visualId === 'lower-sun' || visualId === 'time-morning') && (
        <g>
          <rect x="5" y="5" width="54" height="32" rx="6" fill="#fef3c7" />
          <circle cx="32" cy="24" r="10" fill="#facc15" stroke="#f97316" strokeWidth="2" />
          <path d="M5 30 Q32 24 59 30 L59 37 L5 37 Z" fill="#4ade80" />
        </g>
      )}

      {(visualId === 'lower-dew' || visualId === 'time-dew-gone') && (
        <g>
          <path d="M14 32 Q32 24 50 32" fill="none" stroke="#22c55e" strokeWidth="4" strokeLinecap="round" />
          <path d="M26 22 Q32 12 38 22 A6 6 0 1 1 26 22 Z" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" strokeDasharray="2.5 2" />
          <circle cx="46" cy="14" r="3" fill="#38bdf8" opacity="0.7" />
        </g>
      )}
    </svg>
  );
}
