import { useId } from 'react';
import type {
  L03SillyEvidenceKind,
  L03StoryStepVisualId,
  Lesson03Char,
} from '../engine/mandarinL03Engine';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';

/**
 * Train word card visual for Stage 5 Game 1 (TwoQuestionGuessGame).
 * Renders `個` explicitly with its lesson neutral tone `˙ㄍㄜ` so children see consistent readings.
 */
export function L03WordCardVisual({ char }: { char: Lesson03Char }) {
  const displayToken = char === '個' ? '個[˙ㄍㄜ]' : char;
  return (
    <div className="w-24 h-24 xl:w-28 xl:h-28 rounded-2xl bg-gradient-to-br from-orange-50 via-white to-amber-50 border-3 border-orange-400 shadow-inner flex items-center justify-center">
      <span className="text-[44px] xl:text-[54px] font-extrabold text-[#0F172A] leading-none">
        <ZhuyinText text={displayToken} className="leading-none" />
      </span>
    </div>
  );
}

/**
 * Visual evidence panel for Stage 5 Game 2 (SillyAssistantCourtGame).
 * Left-radical cards (`堆` / `洞`) strictly use `.font-parent-plain` (`data-anti-spoiler="plain-hanzi"`).
 */
export function L03SillyEvidenceVisual({
  evidenceKind,
  evidenceCaption,
}: {
  evidenceKind: L03SillyEvidenceKind;
  evidenceCaption: string;
}) {
  const uid = useId().replace(/:/g, '');
  const blockBg = `l03-silly-bg-${uid}`;

  return (
    <div className="flex flex-col items-center gap-2 w-full">
      {(evidenceKind === 'char-dui' || evidenceKind === 'char-dong') && (
        <div className="w-full py-2 flex items-center justify-center">
          <div className="relative w-32 h-32 xl:w-40 xl:h-40 rounded-3xl bg-gradient-to-br from-amber-50 to-orange-50 border-4 border-orange-400 flex items-center justify-center shadow-inner">
            <span
              className="font-parent-plain text-[72px] xl:text-[86px] font-extrabold text-[#0F172A] leading-none select-none"
              data-anti-spoiler="plain-hanzi"
            >
              {evidenceKind === 'char-dui' ? '堆' : '洞'}
            </span>
            <div
              className="pointer-events-none absolute top-3 bottom-3 left-3 w-[42%] rounded-xl border-3 border-dashed border-amber-500/95"
              aria-hidden="true"
            />
          </div>
        </div>
      )}

      {evidenceKind === 'blocks-ge' && (
        <svg viewBox="0 0 260 124" className="w-full max-w-[260px] h-auto" aria-hidden="true">
          <defs>
            <linearGradient id={blockBg} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fffbeb" />
              <stop offset="100%" stopColor="#e0f2fe" />
            </linearGradient>
          </defs>
          <rect x="6" y="6" width="248" height="112" rx="18" fill={`url(#${blockBg})`} stroke="#fb923c" strokeWidth="3" />
          {/* Colorful wooden blocks lined up one after another */}
          <rect x="26" y="64" width="42" height="36" rx="8" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.8" />
          <rect x="78" y="64" width="42" height="36" rx="8" fill="#fbbf24" stroke="#b45309" strokeWidth="2.8" />
          <rect x="130" y="64" width="42" height="36" rx="8" fill="#34d399" stroke="#047857" strokeWidth="2.8" />
          <rect x="182" y="64" width="42" height="36" rx="8" fill="#fb7185" stroke="#be123c" strokeWidth="2.8" />
          <path d="M46 46 Q98 22 150 46 T204 46" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeDasharray="6 4" strokeLinecap="round" />
        </svg>
      )}

      {evidenceKind === 'happy-smiles' && (
        <svg viewBox="0 0 260 124" className="w-full max-w-[260px] h-auto" aria-hidden="true">
          <rect x="6" y="6" width="248" height="112" rx="18" fill="#fffbeb" stroke="#fb923c" strokeWidth="3" />
          {/* Two joyful smiling faces celebrating */}
          <circle cx="84" cy="64" r="30" fill="#fde047" stroke="#ca8a04" strokeWidth="3" />
          <circle cx="74" cy="56" r="3.5" fill="#0f172a" />
          <circle cx="94" cy="56" r="3.5" fill="#0f172a" />
          <path d="M72 70 Q84 82 96 70" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />

          <circle cx="176" cy="64" r="30" fill="#bae6fd" stroke="#0284c7" strokeWidth="3" />
          <circle cx="166" cy="56" r="3.5" fill="#0f172a" />
          <circle cx="186" cy="56" r="3.5" fill="#0f172a" />
          <path d="M164 70 Q176 82 188 70" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />

          <polygon points="130,22 133,30 141,31 135,36 137,44 130,40 123,44 125,36 119,31 127,30" fill="#f97316" />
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
export function L03StoryStepVisual({ visualId }: { visualId: L03StoryStepVisualId }) {
  return (
    <svg viewBox="0 0 64 42" className="w-16 h-10 shrink-0" aria-hidden="true">
      <rect x="2" y="2" width="60" height="38" rx="9" fill="#fff7ed" stroke="#fb923c" strokeWidth="2" />
      {visualId === 'text-gather' && (
        <g>
          <circle cx="22" cy="21" r="7" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.8" />
          <circle cx="42" cy="21" r="7" fill="#fbbf24" stroke="#b45309" strokeWidth="1.8" />
          <path d="M29 21 L35 21" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {visualId === 'text-build' && (
        <g>
          <rect x="10" y="20" width="22" height="12" rx="3" fill="#ef4444" stroke="#991b1b" strokeWidth="1.6" />
          <path d="M36 32 C36 16 42 12 48 12 C54 12 58 16 58 32 Z" fill="#64748b" />
          <path d="M42 32 C42 22 45 20 48 20 C51 20 54 22 54 32 Z" fill="#0f172a" />
        </g>
      )}
      {visualId === 'text-tunnel' && (
        <g>
          <path d="M10 26 L54 26" stroke="#475569" strokeWidth="2.5" />
          <rect x="14" y="14" width="20" height="12" rx="3" fill="#2563eb" />
          <polygon points="48,10 50,15 55,16 51,19 52,24 48,21 44,24 45,19 41,16 46,15" fill="#facc15" />
        </g>
      )}
      {visualId === 'blocks-pile' && (
        <g>
          <rect x="10" y="22" width="12" height="10" rx="2" fill="#38bdf8" />
          <rect x="26" y="22" width="12" height="10" rx="2" fill="#fbbf24" />
          <rect x="42" y="22" width="12" height="10" rx="2" fill="#34d399" />
          <rect x="18" y="10" width="12" height="10" rx="2" fill="#fb7185" />
        </g>
      )}
      {visualId === 'blocks-train' && (
        <g>
          <rect x="12" y="16" width="16" height="14" rx="3" fill="#38bdf8" />
          <rect x="32" y="14" width="20" height="16" rx="3" fill="#ef4444" />
          <circle cx="20" cy="32" r="3" fill="#1e293b" />
          <circle cx="42" cy="32" r="3" fill="#1e293b" />
        </g>
      )}
      {visualId === 'blocks-cave' && (
        <g>
          <path d="M16 33 C16 14 24 10 32 10 C40 10 48 14 48 33 Z" fill="#10b981" stroke="#047857" strokeWidth="1.8" />
          <path d="M24 33 C24 22 28 19 32 19 C36 19 40 22 40 33 Z" fill="#0f172a" />
        </g>
      )}
      {visualId === 'trip-whistle' && (
        <g>
          <rect x="14" y="18" width="26" height="14" rx="4" fill="#ef4444" />
          <circle cx="44" cy="14" r="4" fill="#38bdf8" />
          <circle cx="52" cy="10" r="3" fill="#38bdf8" />
        </g>
      )}
      {visualId === 'trip-dark' && (
        <g>
          <rect x="8" y="8" width="48" height="26" rx="6" fill="#1e293b" />
          <circle cx="44" cy="21" r="4" fill="#fde047" />
          <rect x="18" y="15" width="22" height="12" rx="3" fill="#2563eb" />
        </g>
      )}
      {visualId === 'trip-sun' && (
        <g>
          <circle cx="46" cy="14" r="7" fill="#fde047" />
          <rect x="14" y="18" width="22" height="13" rx="3" fill="#ef4444" />
          <circle cx="20" cy="33" r="3" fill="#1e293b" />
          <circle cx="30" cy="33" r="3" fill="#1e293b" />
        </g>
      )}
    </svg>
  );
}
