import type { ElementType } from 'react';
import { convertToZhuyinIvs } from './polyphoneDict';

export interface ZhuyinTextProps {
  text: string;
  as?: ElementType;
  className?: string;
}

/**
 * Renders child-facing Traditional Chinese text with Taiwan MOE right-side vertical Zhuyin
 * using the bundled BpmfGenSenRounded-M font and Unicode IVS polyphone conversion.
 * Never uses HTML <ruby> / <rt>.
 */
export function ZhuyinText({ text, as: Component = 'span', className = '' }: ZhuyinTextProps) {
  const ivsText = convertToZhuyinIvs(text);
  const combinedClass = className ? `font-zhuyin ${className}` : 'font-zhuyin';
  return <Component className={combinedClass}>{ivsText}</Component>;
}

export interface AntiSpoilerZhuyinTextProps {
  text: string;
  plainChars?: readonly string[];
  className?: string;
}

/**
 * Renders child-facing Zhuyin text while isolating specified target Hanzi characters
 * into `.font-parent-plain` (`data-anti-spoiler="plain-hanzi"`) so Mandarin reading
 * questions never leak Zhuyin answers inside the prompt or statement.
 */
export function AntiSpoilerZhuyinText({
  text,
  plainChars,
  className = '',
}: AntiSpoilerZhuyinTextProps) {
  if (!plainChars || plainChars.length === 0) {
    return <ZhuyinText text={text} className={className} />;
  }

  const plainSet = new Set(plainChars);
  const runs: Array<{ value: string; plain: boolean }> = [];
  for (const ch of Array.from(text)) {
    const isPlain = plainSet.has(ch);
    const prev = runs[runs.length - 1];
    if (prev && prev.plain === isPlain) {
      prev.value += ch;
    } else {
      runs.push({ value: ch, plain: isPlain });
    }
  }

  return (
    <>
      {runs.map((run, idx) =>
        run.plain ? (
          <span
            key={idx}
            className="font-parent-plain font-extrabold inline-block mx-0.5"
            data-anti-spoiler="plain-hanzi"
          >
            {run.value}
          </span>
        ) : (
          <ZhuyinText key={idx} text={run.value} className={className} />
        ),
      )}
    </>
  );
}
