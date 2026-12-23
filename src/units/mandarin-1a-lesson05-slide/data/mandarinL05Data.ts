import type { MandarinL05MisconceptionCode, MisconceptionGuide } from '../../../types/learning';
import type { MandarinParentCheatSheet } from '../../mandarin-1a-lesson01-walk/data/mandarinL01Data';

export const MANDARIN_L05_PARENT_CHEATSHEET: MandarinParentCheatSheet = {
  lessonCode: '翰林國語一上 L5《七彩的滑梯》',
  chars: ['彩', '上', '好', '想', '爬', '看', '沒', '棉', '花', '下', '泡', '池'],
  radicalChant:
    '三點水「沒／泡／池」；木旁「棉」、綠芽「花」；「手目」為「看」、「相心」為「想」。',
  polyphoneTip:
    '「沒有」讀「ㄇㄟˊ」、「好想」讀「ㄏㄠˇ」、「看一看」讀「ㄎㄢˋ」、「露臉」讀「ㄌㄡˋ」。',
  fifteenSecActivity:
    '看天空雲朵輪流造句「好想爬上去，看一看有沒有…？」練習童詩想像與表達！',
};

export const MANDARIN_L05_MISCONCEPTION_GUIDES: readonly MisconceptionGuide[] = [
  {
    code: 'l05_reading_tone_mix',
    studentErrorLabel: '「沒／好／看」讀音或平翹舌、送氣聲母混淆',
    childHint: '慢慢拼讀聲母和韻母，念出「沒有」「好想」「看一看」！',
    parentChatTip:
      '連讀「沒有、好想、看一看」，分辨「沒（ㄇㄟˊ）」「好（ㄏㄠˇ）」「看（ㄎㄢˋ）」。',
  },
  {
    code: 'l05_radical_structure_mix',
    studentErrorLabel: '三點水（沒／泡／池）、木與芽或「看／想」部件混淆',
    childHint: '看調色盤的水滴、木枝、綠芽或手目線索，再選字卡喔！',
    parentChatTip:
      '用手遮眼睛演「看」、摸心口演「想」，再找「沒、泡、池」左邊共同的三點水。',
  },
  {
    code: 'l05_slide_direction_mix',
    studentErrorLabel: '彩虹滑梯上下方向（爬上去／滑下去）或場景語詞錯配',
    childHint: '先看小精靈在滑梯上面還是下面，再選對的動作語詞喔！',
    parentChatTip:
      '逛公園玩滑梯時邊做動作邊說「一步一步爬上去、咻一聲滑下去」，連結方向感。',
  },
  {
    code: 'l05_sentence_pattern_mix',
    studentErrorLabel: '「好想…看一看有沒有…」句型填空或三詞卡排句錯誤',
    childHint: '照著「好想＋動作＋看一看」的順序念念看順不順喔！',
    parentChatTip:
      '帶孩子口頭接龍「好想爬上去，看一看有沒有…」，熟悉課文句型節奏。',
  },
  {
    code: 'l05_thinking_logic_mix',
    studentErrorLabel: '兩問猜字條件對照、抓錯或滑梯順敘排列倒置',
    childHint: '對照上面兩題線索，或想想爬上再滑下的先後順序喔！',
    parentChatTip:
      '用「先排隊爬上去、再看一看下面、最後滑下去落地」帶孩子說出先後順序。',
  },
] as const;

export function getMandarinL05Hint(code: MandarinL05MisconceptionCode): string {
  const found = MANDARIN_L05_MISCONCEPTION_GUIDES.find((g) => g.code === code);
  return found ? found.childHint : '再仔細看一次題目和滑梯提示喔！';
}
