import type {
  L06SillyEvidenceKind,
  L06StoryStepVisualId,
  Lesson06Char,
} from '../engine/mandarinL06Engine';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';

/**
 * Swing word card visual for Stage 5 Game 1 (TwoQuestionGuessGame, PR #9 equal brightness).
 * Explicitly documents 1st-tone readings `空[ㄎㄨㄥ]` & `說[ㄕㄨㄛ]` (font default base glyphs).
 */
export function L06WordCardVisual({ char }: { char: Lesson06Char }) {
  const displayToken = char === '空' ? '空[ㄎㄨㄥ]' : char === '說' ? '說[ㄕㄨㄛ]' : char;
  return (
    <div className="w-24 h-24 xl:w-28 xl:h-28 rounded-2xl border-3 border-teal-400 bg-gradient-to-br from-teal-50 via-white to-amber-50 shadow-inner flex items-center justify-center">
      <span className="text-[44px] xl:text-[54px] font-extrabold text-[#0F172A] leading-none">
        <ZhuyinText text={displayToken} className="leading-none" />
      </span>
    </div>
  );
}

/**
 * Evidence visual for Stage 5 Game 2 (SillyAssistantCourtGame) with strict anti-spoiler isolation.
 * Anti-spoiler cards (`子`, `空`, `說`, `誰`) strictly use `.font-parent-plain` (`data-anti-spoiler="plain-hanzi"`).
 */
export function L06SillyEvidenceVisual({
  evidenceKind,
  evidenceCaption,
}: {
  evidenceKind: L06SillyEvidenceKind;
  evidenceCaption: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2 w-full">
      {evidenceKind === 'zi-tone' && (
        <div className="w-full py-2 flex items-center justify-center">
          <div className="w-32 h-32 xl:w-40 xl:h-40 rounded-3xl bg-gradient-to-br from-teal-50 to-amber-50 border-4 border-teal-400 flex items-center justify-center shadow-inner">
            <span
              className="font-parent-plain text-[72px] xl:text-[84px] font-extrabold text-[#0F172A] leading-none select-none"
              data-anti-spoiler="plain-hanzi"
            >
              子
            </span>
          </div>
        </div>
      )}

      {evidenceKind === 'kong-tone' && (
        <div className="w-full py-2 flex items-center justify-center">
          <div className="w-32 h-32 xl:w-40 xl:h-40 rounded-3xl bg-gradient-to-br from-sky-50 to-teal-50 border-4 border-sky-400 flex items-center justify-center shadow-inner">
            <span
              className="font-parent-plain text-[72px] xl:text-[84px] font-extrabold text-[#0F172A] leading-none select-none"
              data-anti-spoiler="plain-hanzi"
            >
              空
            </span>
          </div>
        </div>
      )}

      {evidenceKind === 'yan-radical' && (
        <div className="w-full py-2 flex items-center justify-center gap-3">
          {(['說', '誰'] as const).map((ch) => (
            <div
              key={ch}
              className="relative w-24 h-28 xl:w-28 xl:h-32 rounded-2xl bg-gradient-to-br from-amber-50 to-teal-50 border-4 border-teal-400 flex items-center justify-center shadow-inner"
            >
              <span
                className="font-parent-plain text-[56px] xl:text-[64px] font-extrabold text-[#0F172A] leading-none select-none"
                data-anti-spoiler="plain-hanzi"
              >
                {ch}
              </span>
              <div
                className="pointer-events-none absolute top-2.5 bottom-2.5 left-2 w-[42%] rounded-xl border-3 border-dashed border-amber-500/95"
                aria-hidden="true"
              />
            </div>
          ))}
        </div>
      )}

      {evidenceKind === 'high-greeting' && (
        <div className="w-full max-w-[260px] rounded-2xl border-3 border-sky-300 bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-100 overflow-hidden flex items-center justify-center">
          <svg viewBox="0 0 240 120" className="w-full h-auto block" aria-hidden="true">
            <circle cx="38" cy="30" r="15" fill="#fde047" stroke="#f59e0b" strokeWidth="2.2" />
            <g fill="#ffffff">
              <circle cx="158" cy="30" r="13" />
              <circle cx="176" cy="24" r="16" />
              <circle cx="194" cy="30" r="13" />
            </g>
            <rect x="0" y="98" width="240" height="22" fill="#4ade80" />
            <line x1="62" y1="16" x2="136" y2="16" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
            <line x1="72" y1="16" x2="56" y2="104" stroke="#92400e" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="94" y1="18" x2="140" y2="58" stroke="#d97706" strokeWidth="3" />
            <line x1="112" y1="18" x2="158" y2="58" stroke="#d97706" strokeWidth="3" />
            <rect x="136" y="56" width="26" height="6" rx="3" fill="#92400e" />
            <circle cx="149" cy="43" r="9" fill="#fde047" stroke="#0f172a" strokeWidth="1.6" />
            <path d="M104 82 Q134 80 148 66" fill="none" stroke="#f97316" strokeWidth="3.2" strokeDasharray="4 4" strokeLinecap="round" />
          </svg>
        </div>
      )}

      <p className="text-[22px] xl:text-[24px] font-bold text-slate-800 text-center leading-[1.3]">
        <ZhuyinText text={evidenceCaption} className="leading-[1.3]" />
      </p>
    </div>
  );
}

/** Mini scene icon for Stage 5 Game 3 (ThreeStepOrderGame) — pure SVG, zero Chinese spoilers. */
export function L06StoryStepVisual({ visualId }: { visualId: L06StoryStepVisualId }) {
  return (
    <div className="w-12 h-8 xl:w-14 xl:h-9 rounded-xl border border-teal-300 bg-teal-50/70 flex items-center justify-center shrink-0">
      <svg viewBox="0 0 56 36" className="w-11 h-7 block" aria-hidden="true">
        {(visualId === 'text-high' || visualId === 'find-sky') && (
          <g>
            <circle cx="15" cy="14" r="6" fill="#fde047" stroke="#f59e0b" strokeWidth="1.5" />
            <circle cx="34" cy="16" r="6" fill="#ffffff" stroke="#38bdf8" strokeWidth="1.6" />
            <circle cx="42" cy="16" r="5" fill="#ffffff" stroke="#38bdf8" strokeWidth="1.6" />
            <path d="M18 28 L34 18" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}
        {visualId === 'text-low' && (
          <g>
            <rect x="4" y="24" width="48" height="8" rx="3" fill="#4ade80" />
            <path d="M18 24 L15 16 M28 24 L28 14 M38 24 L41 16" stroke="#15803d" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="28" cy="10" r="5" fill="#fde047" stroke="#0d9488" strokeWidth="1.5" />
          </g>
        )}
        {(visualId === 'text-ask' || visualId === 'find-field') && (
          <g>
            <circle cx="16" cy="18" r="6" fill="#f472b6" />
            <circle cx="16" cy="18" r="2.2" fill="#fef08a" />
            <circle cx="29" cy="16" r="6" fill="#fb923c" />
            <circle cx="29" cy="16" r="2.2" fill="#ffffff" />
            <circle cx="42" cy="19" r="6" fill="#c084fc" />
            <circle cx="42" cy="19" r="2.2" fill="#fef08a" />
          </g>
        )}
        {visualId === 'park-hold' && (
          <g>
            <line x1="18" y1="4" x2="18" y2="26" stroke="#b45309" strokeWidth="3" />
            <line x1="38" y1="4" x2="38" y2="26" stroke="#b45309" strokeWidth="3" />
            <rect x="14" y="24" width="28" height="6" rx="3" fill="#0d9488" />
            <circle cx="18" cy="16" r="4" fill="#fde047" />
            <circle cx="38" cy="16" r="4" fill="#fde047" />
          </g>
        )}
        {visualId === 'park-kick' && (
          <g>
            <path d="M10 26 Q28 30 44 12" fill="none" stroke="#f97316" strokeWidth="3" strokeDasharray="4 3" strokeLinecap="round" />
            <polygon points="48,8 39,10 44,17" fill="#f97316" />
            <circle cx="28" cy="15" r="6" fill="#14b8a6" />
          </g>
        )}
        {(visualId === 'park-turn' || visualId === 'find-friend') && (
          <g>
            <circle cx="18" cy="18" r="7" fill="#14b8a6" />
            <circle cx="38" cy="18" r="7" fill="#f97316" />
            <path d="M28 14 C28 11 24 11 24 14 C24 17 28 20 28 20 C28 20 32 17 32 14 C32 11 28 11 28 14 Z" fill="#fb7185" />
          </g>
        )}
      </svg>
    </div>
  );
}
