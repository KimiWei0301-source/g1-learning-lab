import { ZhuyinText } from '../zhuyin/ZhuyinText';

export interface FeedbackBannerProps {
  tone: 'idle' | 'hint' | 'success';
  message: string;
}

/**
 * Unified gentle feedback banner:
 * - Never displays cold red X or point deduction.
 * - Uses warm amber guidance on misconceptions, warm emerald on correct answers.
 */
export function FeedbackBanner({ tone, message }: FeedbackBannerProps) {
  if (tone === 'idle') {
    return (
      <div
        className="min-h-[56px] w-full rounded-2xl border-2 border-dashed border-amber-200/80 bg-white/60 px-4 py-2 flex items-center justify-center text-slate-500 text-lg"
        aria-live="polite"
      >
        <ZhuyinText text={message} />
      </div>
    );
  }

  if (tone === 'hint') {
    return (
      <div
        role="status"
        aria-live="polite"
        data-testid="gentle-amber-hint"
        className="min-h-[56px] w-full rounded-2xl border-2 border-amber-400 bg-amber-100/95 px-4 py-2 flex items-center justify-center gap-2.5 text-amber-950 text-lg font-bold shadow-sm"
      >
        <span
          aria-hidden="true"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-400 text-amber-950 text-base font-extrabold"
        >
          !
        </span>
        <ZhuyinText text={message} />
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="success-feedback"
      className="min-h-[56px] w-full rounded-2xl border-2 border-emerald-400 bg-emerald-100/95 px-4 py-2 flex items-center justify-center gap-2.5 text-emerald-950 text-lg font-bold shadow-sm"
    >
      <span
        aria-hidden="true"
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white text-base font-extrabold"
      >
        ★
      </span>
      <ZhuyinText text={message} />
    </div>
  );
}
