import { AntiSpoilerZhuyinText, ZhuyinText } from '../zhuyin/ZhuyinText';
import { countChineseChars } from '../zhuyin/polyphoneDict';

export interface PromptHeadingProps {
  text: string;
  className?: string;
  testId?: string;
  /** Optional target Hanzi isolated to plain font (.font-parent-plain) to prevent Zhuyin spoilers */
  plainTargetChars?: readonly string[];
}

/**
 * Unified Grade-1 eye-care core prompt heading (Option B):
 * - 1440x900 (xl+): fixed 34px
 * - 1024x768: 32px default, 30px floor for long 21-30 Hanzi sentences
 * - Tight line-height (1.30) and high-contrast ink (#0F172A)
 * - Exposes `data-role="core-prompt"` for automated Playwright typography gates
 */
export function PromptHeading({
  text,
  className = '',
  testId = 'question-prompt',
  plainTargetChars,
}: PromptHeadingProps) {
  const hanziCount = countChineseChars(text);
  const sizeClass = hanziCount >= 21 ? 'text-[30px] xl:text-[34px]' : 'text-[32px] xl:text-[34px]';

  return (
    <div className={`shrink-0 text-center ${className}`}>
      <p
        className={`${sizeClass} font-bold text-[#0F172A] leading-[1.30]`}
        data-testid={testId}
        data-role="core-prompt"
      >
        {plainTargetChars && plainTargetChars.length > 0 ? (
          <AntiSpoilerZhuyinText
            text={text}
            plainChars={plainTargetChars}
            className="leading-[1.30]"
          />
        ) : (
          <ZhuyinText text={text} className="leading-[1.30]" />
        )}
      </p>
    </div>
  );
}
