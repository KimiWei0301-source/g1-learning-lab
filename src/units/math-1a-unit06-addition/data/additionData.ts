import type { MisconceptionGuide, Unit06MisconceptionCode } from '../../../types/learning';

export const UNIT06_MISCONCEPTION_GUIDES: readonly MisconceptionGuide[] = [
  {
    code: 'add_zero_trap',
    studentErrorLabel: '以為 a + 0 = 0 或 0 + b = 0',
    childHint: '加 0 就是沒有多出新蛋喔！原本的恐龍蛋還在巢裡。',
    parentChatTip:
      '拿一個空盤子跟裝 5 顆水果的盤子合起來，讓孩子看見「加 0 數量不會變」。',
  },
  {
    code: 'add_used_sub',
    studentErrorLabel: '把合起來／又來了誤算成減法',
    childHint: '恐龍蛋變多了喔！合起來要用加號，再數數看全部幾顆。',
    parentChatTip:
      '讓孩子先比手勢把兩堆合在一起，說出「變多了要用加」。',
  },
  {
    code: 'ten_frame_count_error',
    studentErrorLabel: '數十格陣多數或漏數 1 顆',
    childHint: '上排滿了剛好是 5 顆喔！從 5 接著往後數會更準喔。',
    parentChatTip:
      '練習一眼認出十格陣上排是 5 顆，再往後接著數 6、7、8，不用每次從 1 重數。',
  },
  {
    code: 'commutative_confusion',
    studentErrorLabel: '不知道 a + b 與 b + a 一樣多',
    childHint: '把綠蛋和橘蛋換個位子排，總數有變多或變少嗎？',
    parentChatTip:
      '左右手各拿不同數量的積木交換位置，讓孩子發現「換順序合起來都一樣多」。',
  },
  {
    code: 'make_ten_gap_error',
    studentErrorLabel: '湊 10 時數錯還差幾顆空位',
    childHint: '把空著的格子一格一格點滿，再數數看剛才補了幾顆蛋！',
    parentChatTip:
      '玩「10 的好朋友」配對遊戲（如喊 7、孩子秒答 3），為未來進位加法打底。',
  },
] as const;

export function getUnit06MisconceptionHint(code: Unit06MisconceptionCode): string {
  const found = UNIT06_MISCONCEPTION_GUIDES.find((g) => g.code === code);
  return found ? found.childHint : '再看十格陣數數看有幾顆恐龍蛋喔！';
}
