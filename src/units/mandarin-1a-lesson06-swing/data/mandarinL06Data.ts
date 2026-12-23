import type { MandarinL06MisconceptionCode, MisconceptionGuide } from '../../../types/learning';
import type { MandarinParentCheatSheet } from '../../mandarin-1a-lesson01-walk/data/mandarinL01Data';

export const MANDARIN_L06_PARENT_CHEATSHEET: MandarinParentCheatSheet = {
  lessonCode: '翰林國語一上 L6《秋千》',
  chars: ['秋', '千', '子', '空', '說', '早', '田', '是', '誰', '陪', '他'],
  radicalChant:
    '「禾火」秋、「日十」早；「言」部說／誰；「也」族他／池（跨課）。',
  polyphoneTip:
    '「一下子／繩子」讀輕聲「˙ㄗ」、「天空」讀一聲「ㄎㄨㄥ」、「和天空」讀「ㄏㄢˋ」。',
  fifteenSecActivity:
    '公園盪秋千時輪流造句「一下子高，和…說早；一下子低，向…問好」練口語！',
};

export const MANDARIN_L06_MISCONCEPTION_GUIDES: readonly MisconceptionGuide[] = [
  {
    code: 'l06_reading_tone_mix',
    studentErrorLabel: '輕聲「子（˙ㄗ）」、一聲「空（ㄎㄨㄥ）」或平翹舌混淆',
    childHint: '慢慢念出「一下子」和「天空」，聽聽輕聲和聲調喔！',
    parentChatTip:
      '連念「一下子、繩子、天空、問好」，分辨「子（˙ㄗ）」和「空（ㄎㄨㄥ）」。',
  },
  {
    code: 'l06_word_family_mix',
    studentErrorLabel: '會意部件（禾火／日十）、言部（說／誰）或「也」族混淆',
    childHint: '看看木牌上的兩個部件和圖案線索，再配對生字喔！',
    parentChatTip:
      '把「他」和第 5 課「池」放在一起比一比，左邊換成不同部首就能變出新字。',
  },
  {
    code: 'l06_swing_height_mix',
    studentErrorLabel: '秋千高低位置（高對天空／低對小草）或場景語句錯配',
    childHint: '先看秋千盪到高高天空還是低低小草，再選貼切語句！',
    parentChatTip:
      '看插圖先說「秋千現在高還是低」，再連結「和天空說早、向小草問好」。',
  },
  {
    code: 'l06_sentence_pattern_mix',
    studentErrorLabel: '「一下子…，一下子…」句型、問號或三詞卡排句錯誤',
    childHint: '照「秋千＋高低動作＋問候」或問句順著念念看喔！',
    parentChatTip:
      '和孩子玩接龍：「一下子高，＿＿＿；一下子低，＿＿＿」，熟悉句型節奏。',
  },
  {
    code: 'l06_thinking_logic_mix',
    studentErrorLabel: '兩問猜字條件對照、抓錯或盪秋千順敘排列倒置',
    childHint: '對照上面兩題線索，或想想盪秋千先後順序再選喔！',
    parentChatTip:
      '請孩子說出「先抓緊繩子、再踢腳高盪、最後停下換人」，建立時間順序。',
  },
] as const;

export function getMandarinL06Hint(code: MandarinL06MisconceptionCode): string {
  const found = MANDARIN_L06_MISCONCEPTION_GUIDES.find((g) => g.code === code);
  return found ? found.childHint : '再仔細看一次題目和秋千提示喔！';
}
