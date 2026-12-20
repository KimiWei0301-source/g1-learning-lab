import type { MisconceptionGuide, Unit07MisconceptionCode } from '../../../types/learning';

export const UNIT07_MISCONCEPTION_GUIDES: readonly MisconceptionGuide[] = [
  {
    code: 'roll_stack_mix',
    studentErrorLabel: '以為球能疊高高或罐頭不能疊',
    childHint: '摸摸看有沒有平平的面喔！平平的面才疊得穩喔。',
    parentChatTip:
      '拿家裡的罐頭、紙盒與球一起試滾試疊，觀察「為什麼罐頭站著能疊、躺著會滾？」',
  },
  {
    code: 'stamp_face_error',
    studentErrorLabel: '把立體積木印出的平面圖形搞混',
    childHint: '看看積木貼在紙上那個面！是圓圓的還是方方的呢？',
    parentChatTip:
      '用積木沾一點水壓在紙上留水痕，讓孩子親眼看見立體積木的「面」就是平面圖形。',
  },
  {
    code: 'rotated_shape_trap',
    studentErrorLabel: '正方形轉 45° 或三角形倒立就認不出來',
    childHint: '把頭歪一下看看！形狀轉個方向，名字還是一樣喔。',
    parentChatTip:
      '把一張正方形色紙轉成斜斜的，問孩子「它轉身後還是正方形嗎？」',
  },
  {
    code: 'collage_count_miss',
    studentErrorLabel: '拼貼圖形數漏或重複數',
    childHint: '點一下數過的形狀做記號，再慢慢數一次會更準喔！',
    parentChatTip:
      '找家裡的物品或繪本插圖，請孩子邊指邊數找出裡面的三角形與圓形。',
  },
  {
    code: 'classify_rule_mix',
    studentErrorLabel: '沒看出分類是依顏色還是依形狀',
    childHint: '比比看同一堆裡面的精靈，大家哪裡長得一樣呢？',
    parentChatTip:
      '把積木或玩具倒出來，先請孩子「照顏色分」，再挑戰「照形狀分」。',
  },
] as const;

export function getUnit07MisconceptionHint(code: Unit07MisconceptionCode): string {
  const found = UNIT07_MISCONCEPTION_GUIDES.find((g) => g.code === code);
  return found ? found.childHint : '再仔細觀察一下形狀的邊和面喔！';
}
