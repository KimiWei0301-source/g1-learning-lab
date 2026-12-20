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
