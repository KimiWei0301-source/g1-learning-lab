import { ZhuyinText } from '../zhuyin/ZhuyinText';

export interface FeedbackBannerProps {
  tone: 'idle' | 'hint' | 'success';
  message: string;
  /** Slightly tighter 24px text at 1024x768 when paired side-by-side with ConfirmAnswerBar */
  compact?: boolean;
}

/**
 * Unified gentle feedback banner:
 * - Never displays cold red X or point deduction.
 * - Uses warm amber guidance on misconceptions, warm emerald on correct answers.
 */
export function FeedbackBanner({ tone, message, compact = false }: FeedbackBannerProps) {
  const textSizeClass = compact ? 'text-[24px] xl:text-[28px]' : 'text-[26px] xl:text-[28px]';

  if (tone === 'idle') {
    return (
      <div
        className={`min-h-[56px] w-full rounded-2xl border-2 border-dashed border-amber-300/90 bg-white/75 px-3.5 py-1.5 flex items-center justify-center text-slate-700 ${textSizeClass} font-bold leading-[1.28] text-center`}
        aria-live="polite"
      >
        <ZhuyinText text={message} className="leading-[1.28]" />
      </div>
    );
  }

  if (tone === 'hint') {
    return (
      <div
        role="status"
        aria-live="polite"
        data-testid="gentle-amber-hint"
        className={`min-h-[56px] w-full rounded-2xl border-2 border-amber-400 bg-amber-100/95 px-3.5 py-1.5 flex items-center justify-center gap-2.5 text-amber-950 ${textSizeClass} font-bold leading-[1.28] shadow-sm text-center`}
      >
        <span
          aria-hidden="true"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-400 text-amber-950 text-lg font-extrabold"
        >
          !
        </span>
        <ZhuyinText text={message} className="leading-[1.28]" />
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="success-feedback"
      className={`min-h-[56px] w-full rounded-2xl border-2 border-emerald-400 bg-emerald-100/95 px-3.5 py-1.5 flex items-center justify-center gap-2.5 text-emerald-950 ${textSizeClass} font-bold leading-[1.28] shadow-sm text-center`}
    >
      <span
        aria-hidden="true"
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white text-lg font-extrabold"
      >
        ★
      </span>
      <ZhuyinText text={message} className="leading-[1.28]" />
    </div>
  );
}
