import type { ReactNode } from 'react';
import { FeedbackBanner } from '../layout/FeedbackBanner';
import { TouchButton } from '../layout/TouchButton';
import { ZhuyinText } from '../zhuyin/ZhuyinText';

/** Standard child-friendly prompt shown when a choice is pre-selected awaiting confirmation */
export const CONFIRM_SELECT_PROMPT = '選好了！按右邊「確認答案」送出喔！';

export interface ConfirmAnswerBarProps {
  /** Standard FeedbackBanner state (ignored if custom feedbackNode is supplied) */
  feedback?: { tone: 'idle' | 'hint' | 'success'; message: string };
  /** Custom left banner node (used by MandarinFeynmanStage for anti-spoiler rendering) */
  feedbackNode?: ReactNode;
  /** True only when a fresh candidate/option is currently pre-selected */
  canConfirm: boolean;
  /** True after the child confirmed the correct answer */
  solved: boolean;
  /** Invoked when the child presses 「確認答案」 */
  onConfirm: () => void;
  /** Rendered in-place on the right when solved === true (0px vertical height increase) */
  nextAction?: ReactNode;
  /** Button label while unsolved (defaults to 「確認答案」) */
  confirmLabel?: string;
  /** Optional wrapper classes (e.g., max-w-6xl mx-auto) */
  className?: string;
}

/**
 * Shared single-row Select-Then-Confirm bottom action bar:
 * - Left: gentle FeedbackBanner (idle / amber hint / emerald success) or custom anti-spoiler banner
 * - Right: 「確認答案」 (>= 56x56px, >= 24px Zhuyin, disabled soft-gray in idle/wrong, active CTA in selected),
 *   swapping IN-PLACE to `nextAction` once solved for 0px vertical height growth at 1024x768.
 */
export function ConfirmAnswerBar({
  feedback,
  feedbackNode,
  canConfirm,
  solved,
  onConfirm,
  nextAction,
  confirmLabel = '確認答案',
  className = '',
}: ConfirmAnswerBarProps) {
  return (
    <div className={`shrink-0 flex items-center gap-2.5 xl:gap-3 w-full ${className}`.trim()}>
      <div className="flex-1 min-w-0">
        {feedbackNode ??
          (feedback ? (
            <FeedbackBanner tone={feedback.tone} message={feedback.message} compact />
          ) : null)}
      </div>

      {!solved ? (
        <TouchButton
          variant={canConfirm ? 'primary' : 'ghost'}
          disabled={!canConfirm}
          onClick={onConfirm}
          data-testid="confirm-answer-button"
          className={`px-4 xl:px-5 text-[24px] xl:text-[26px] shrink-0 whitespace-nowrap ${
            canConfirm
              ? ''
              : '!bg-slate-200 !border-slate-300 !text-slate-600 !shadow-none disabled:!opacity-100'
          }`}
        >
          <ZhuyinText text={confirmLabel} className="leading-[1.2]" />
        </TouchButton>
      ) : (
        nextAction ?? null
      )}
    </div>
  );
}
