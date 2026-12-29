import type { MathDeepThinkingMisconceptionCode, MisconceptionGuide } from '../../../types/learning';

/**
 * 5 cross-unit deep thinking misconception guides for Nanyi Grade 1 Sem 1 Math
 * 【★ 數學深度思考館：跨單元思維大冒險】.
 * - `childHint`: gentle amber guidance (<= 30 Chinese chars, zero red cross, zero spoiler)
 * - `parentChatTip`: plain Traditional Chinese for ParentNotesDrawer (.font-parent-plain)
 */
export const DEEP_THINKING_MISCONCEPTION_GUIDES: readonly MisconceptionGuide[] = [
  {
    code: 'dt_two_q_logic_mix',
    studentErrorLabel: '2 問邏輯排除漏看其中一條線索',
    childHint: '把上面兩張線索卡都對照一次，再找全都符合的喔！',
    parentChatTip:
      '引導孩子用手指逐一核對第 1 題與第 2 題的「是／不是」，練習靠雙條件排除法鎖定唯一目標。',
  },
  {
    code: 'dt_reverse_op_mix',
    studentErrorLabel: '逆向求原數或未知數時選錯加減方向',
    childHint: '想想哪一邊比較多，照圖倒推回去就能找回未知數喔！',
    parentChatTip:
      '別只看「多、加、剩」就套公式，請孩子用積木或十格陣把「原來 ➔ 變化 ➔ 現在」演一次再倒推。',
  },
  {
    code: 'dt_time_shift_mix',
    studentErrorLabel: '整點半點加減小時弄錯「過」與「早」或漏看半點',
    childHint: '過幾小時往前數、早幾小時倒回數，半點要記得保留半喔！',
    parentChatTip:
      '拿家裡時鐘一起撥短針：加減整小時只動短針，長針位置不變（整點維持整點、半點維持半點）。',
  },
  {
    code: 'dt_causal_order_mix',
    studentErrorLabel: '跨單元解題或時間先後步驟排反',
    childHint: '想想第一步要先做什麼，再照順序一路排到最後喔！',
    parentChatTip:
      '陪孩子大聲唸出「先…再…最後…」，把時間順序、湊十與蓋印步驟說順了就能穩穩排對。',
  },
  {
    code: 'dt_court_trap_mix',
    studentErrorLabel: '落入關鍵字加法、減 0 變 0 或形狀旋轉陷阱',
    childHint: '看左邊圖示和小助手的話，再仔細挑出有道理的說法喔！',
    parentChatTip:
      '請孩子當小法官說出迷糊小助手哪裡想錯了，能親口說破迷思就代表真正內化觀念。',
  },
] as const;

export function getDeepThinkingHint(code: MathDeepThinkingMisconceptionCode): string {
  const found = DEEP_THINKING_MISCONCEPTION_GUIDES.find((g) => g.code === code);
  return found ? found.childHint : '再仔細看一次題目跟圖示線索，你一定找得到喔！';
}
