import type { MisconceptionGuide, Unit08MisconceptionCode } from '../../../types/learning';

export const UNIT08_MISCONCEPTION_GUIDES: readonly MisconceptionGuide[] = [
  {
    code: 'keyword_more_add',
    studentErrorLabel: '看到「比…多幾顆」就誤用加法',
    childHint: '比一比不是合起來喔！把兩排對齊，數數看多出來幾顆。',
    parentChatTip:
      '拿兩堆零食並排對齊，讓孩子親眼看「多出來的是切掉一樣多的部分，所以用減法」。',
  },
  {
    code: 'sub_zero_trap',
    studentErrorLabel: '以為 a - 0 = 0 或 a - a = a',
    childHint: '一台都沒有開走喔！看看維修站裡原本的賽車還在不在？',
    parentChatTip:
      '用手上的積木演給孩子看：「減 0 就是沒拿走、全拿走才會剩 0」。',
  },
  {
    code: 'wrong_op_add_sub',
    studentErrorLabel: '拿走型誤選加法，或添加型誤選減法',
    childHint: '想一想喔！東西變多了要用加，變少了要用減喔！',
    parentChatTip:
      '唸完題目先問孩子「答案會變多還是變少？」，再讓他決定寫 + 還是 -。',
  },
  {
    code: 'count_off_by_one',
    studentErrorLabel: '點數多數或漏數 1 顆',
    childHint: '慢慢指著圖再數一次喔！數過的要記好才不會漏掉。',
    parentChatTip:
      '鼓勵孩子手指點一個唸一個，每 5 個一排幫助眼睛對齊不漏數。',
  },
  {
    code: 'story_order_mix',
    studentErrorLabel: '故事先後順序（原本／變化／結果）排錯',
    childHint: '先找一開始有幾台，再看後來發生了什麼事喔！',
    parentChatTip:
      '讓孩子用「原本…、後來…、最後…」三句話把題目重新講一次。',
  },
] as const;

export function getUnit08MisconceptionHint(
  code: Unit08MisconceptionCode,
  zeroVariant?: 'minus-zero' | 'minus-self',
): string {
  if (code === 'sub_zero_trap' && zeroVariant === 'minus-self') {
    return '全部都開走光光囉！看看空空的維修站還剩幾台呢？';
  }
  const found = UNIT08_MISCONCEPTION_GUIDES.find((g) => g.code === code);
  return found ? found.childHint : '再仔細看圖數一數喔！';
}
