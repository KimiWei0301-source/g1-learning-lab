import type {
  L07SillyEvidenceKind,
  L07StoryStepVisualId,
  Lesson07Char,
} from '../engine/mandarinL07Engine';
import { AntiSpoilerZhuyinText, ZhuyinText } from '../../../components/zhuyin/ZhuyinText';

/**
 * Valley word card visual for Stage 5 Game 1 (TwoQuestionGuessGame, PR #9 equal brightness).
 * Explicitly documents readings `谷[ㄍㄨˇ]`, `嗎[˙ㄇㄚ]`, `哈[ㄏㄚ]` (font default base glyphs).
 */
export function L07WordCardVisual({ char }: { char: Lesson07Char }) {
  const displayToken =
    char === '谷' ? '谷[ㄍㄨˇ]' : char === '嗎' ? '嗎[˙ㄇㄚ]' : char === '哈' ? '哈[ㄏㄚ]' : char;
  return (
    <div className="w-24 h-24 xl:w-28 xl:h-28 rounded-2xl border-3 border-amber-400 bg-gradient-to-br from-amber-50 via-white to-emerald-50 shadow-inner flex items-center justify-center">
      <span className="text-[44px] xl:text-[54px] font-extrabold text-[#0F172A] leading-none">
        <ZhuyinText text={displayToken} className="leading-none" />
      </span>
    </div>
  );
}

/**
 * Evidence visual for Stage 5 Game 2 (SillyAssistantCourtGame) with strict anti-spoiler isolation.
 * Target Hanzi (`嗎`, `叫`, `哈`) strictly use `.font-parent-plain` (`[data-anti-spoiler="plain-hanzi"]`).
 */
export function L07SillyEvidenceVisual({
  evidenceKind,
  evidenceCaption,
  plainChars,
}: {
  evidenceKind: L07SillyEvidenceKind;
  evidenceCaption: string;
  plainChars?: readonly string[];
}) {
  return (
    <div className="flex flex-col items-center gap-2 w-full">
      {evidenceKind === 'ma-tone' && (
        <div className="w-full py-2 flex items-center justify-center">
          <div className="w-32 h-32 xl:w-40 xl:h-40 rounded-3xl bg-gradient-to-br from-amber-50 to-emerald-50 border-4 border-amber-400 flex items-center justify-center shadow-inner">
            <span
              className="font-parent-plain text-[72px] xl:text-[84px] font-extrabold text-[#0F172A] leading-none select-none"
              data-anti-spoiler="plain-hanzi"
            >
              嗎
            </span>
          </div>
        </div>
      )}

      {evidenceKind === 'mouth-sound' && (
        <div className="w-full py-2 flex items-center justify-center gap-3">
          {(['叫', '哈'] as const).map((ch) => (
            <div
              key={ch}
              className="relative w-24 h-28 xl:w-28 xl:h-32 rounded-2xl bg-gradient-to-br from-amber-50 to-emerald-50 border-4 border-amber-400 flex items-center justify-center shadow-inner"
            >
              <span
                className="font-parent-plain text-[56px] xl:text-[64px] font-extrabold text-[#0F172A] leading-none select-none"
                data-anti-spoiler="plain-hanzi"
              >
                {ch}
              </span>
              <div
                className="pointer-events-none absolute top-2.5 bottom-2.5 left-2 w-[40%] rounded-xl border-3 border-dashed border-emerald-600/95"
                aria-hidden="true"
              />
            </div>
          ))}
        </div>
      )}

      {evidenceKind === 'question-punct' && (
        <div className="w-full max-w-[260px] rounded-2xl border-3 border-sky-300 bg-gradient-to-br from-sky-50 via-white to-amber-50 py-3 flex items-center justify-center">
          <svg viewBox="0 0 220 104" className="w-full h-auto block" aria-hidden="true">
            <rect x="28" y="12" width="164" height="68" rx="22" fill="#e0f2fe" stroke="#0284c7" strokeWidth="3.5" />
            <polygon points="84,80 68,96 104,80" fill="#e0f2fe" stroke="#0284c7" strokeWidth="3" />
            <circle cx="72" cy="46" r="10" fill="#fde047" stroke="#b45309" strokeWidth="2" />
            <circle cx="69" cy="44" r="1.6" fill="#0f172a" />
            <circle cx="75" cy="44" r="1.6" fill="#0f172a" />
            <path d="M68 49 Q72 53 76 49" fill="none" stroke="#0f172a" strokeWidth="1.6" strokeLinecap="round" />
            <path
              d="M114 36 C114 25 134 25 134 36 C134 44 124 44 124 51"
              fill="none"
              stroke="#0369a1"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx="124" cy="61" r="3.5" fill="#0369a1" />
            <circle cx="162" cy="30" r="4" fill="#f59e0b" />
            <circle cx="168" cy="58" r="3.5" fill="#10b981" />
          </svg>
        </div>
      )}

      {evidenceKind === 'echo-cause' && (
        <div className="w-full max-w-[260px] rounded-2xl border-3 border-emerald-300 bg-gradient-to-b from-sky-100 via-amber-50 to-emerald-100 overflow-hidden flex items-center justify-center">
          <svg viewBox="0 0 240 120" className="w-full h-auto block" aria-hidden="true">
            <path d="M0 70 L58 84 L82 120 L0 120 Z" fill="#10b981" />
            <path d="M180 20 L240 12 L240 120 L162 120 Z" fill="#047857" />
            <circle cx="38" cy="58" r="9" fill="#fde047" stroke="#0f172a" strokeWidth="1.8" />
            <path d="M56 54 Q114 36 170 56" fill="none" stroke="#0284c7" strokeWidth="3.5" strokeDasharray="6 4" strokeLinecap="round" />
            <polygon points="178,58 167,50 166,64" fill="#0284c7" />
            <path d="M172 78 Q114 96 60 76" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
            <polygon points="52,73 64,67 63,81" fill="#d97706" />
            <polygon points="178,66 181,72 188,73 182,77 184,84 178,80 172,84 174,77 168,73 175,72" fill="#facc15" />
          </svg>
        </div>
      )}

      <p className="text-[22px] xl:text-[24px] font-bold text-slate-800 text-center leading-[1.3]">
        <AntiSpoilerZhuyinText
          text={evidenceCaption}
          plainChars={plainChars}
          className="leading-[1.3]"
        />
      </p>
    </div>
  );
}

/** Mini scene icon for Stage 5 Game 3 (ThreeStepOrderGame) — pure SVG, zero Chinese spoilers. */
export function L07StoryStepVisual({ visualId }: { visualId: L07StoryStepVisualId }) {
  return (
    <div className="w-12 h-8 xl:w-14 xl:h-9 rounded-xl border border-amber-300 bg-amber-50/70 flex items-center justify-center shrink-0">
      <svg viewBox="0 0 56 36" className="w-11 h-7 block" aria-hidden="true">
        {(visualId === 'climb-mountain' || visualId === 'friends-climb') && (
          <g>
            <path d="M4 32 L18 10 L32 32 Z" fill="#10b981" />
            <path d="M24 32 L40 8 L52 32 Z" fill="#047857" />
            <circle cx="18" cy="7" r="3" fill="#f59e0b" />
          </g>
        )}
        {(visualId === 'shout-hello' || visualId === 'echo-call') && (
          <g>
            <path d="M8 16 L24 8 L24 28 L8 22 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="1.4" />
            <path d="M30 12 Q36 18 30 24" fill="none" stroke="#0284c7" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M38 8 Q46 18 38 28" fill="none" stroke="#059669" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )}
        {visualId === 'wave-bounce' && (
          <g>
            <path d="M38 6 L50 6 L50 32 L36 32 Z" fill="#047857" />
            <path d="M8 12 L34 14" stroke="#0284c7" strokeWidth="2.4" strokeDasharray="3 2" strokeLinecap="round" />
            <path d="M34 24 L10 24" stroke="#f59e0b" strokeWidth="2.8" strokeLinecap="round" />
            <polygon points="6,24 13,20 13,28" fill="#d97706" />
          </g>
        )}
        {visualId === 'valley-ask' && (
          <g>
            <rect x="10" y="6" width="36" height="22" rx="8" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
            <path d="M25 14 C25 10 31 10 31 14 C31 17 28 17 28 20" fill="none" stroke="#0369a1" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="28" cy="24" r="1.4" fill="#0369a1" />
          </g>
        )}
        {(visualId === 'laugh-together' || visualId === 'echo-laugh' || visualId === 'find-echo') && (
          <g>
            <circle cx="28" cy="18" r="12" fill="#fde047" stroke="#b45309" strokeWidth="1.8" />
            <path d="M22 15 Q24 12 26 15" fill="none" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M30 15 Q32 12 34 15" fill="none" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M22 20 Q28 26 34 20 Z" fill="#ea580c" />
          </g>
        )}
      </svg>
    </div>
  );
}
