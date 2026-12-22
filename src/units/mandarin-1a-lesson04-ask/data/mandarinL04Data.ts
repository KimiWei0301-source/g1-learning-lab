import type { MandarinL04MisconceptionCode, MisconceptionGuide } from '../../../types/learning';
import type { MandarinParentCheatSheet } from '../../mandarin-1a-lesson01-walk/data/mandarinL01Data';

export const MANDARIN_L04_PARENT_CHEATSHEET: MandarinParentCheatSheet = {
  lessonCode: '翰林國語一上 L4《請問》',
  chars: ['請', '問', '草', '天', '有', '多', '高', '星', '少', '太', '了', '水', '去'],
  radicalChant:
    '「大／太／天」比點橫、「小／少」比長撇、「問／們」看門裡口或人旁；上下字「草、星」。',
  polyphoneTip:
    '「太陽出來了」的「了」讀輕聲「ㄌㄜ˙」；「多少」的「少」讀三聲「ㄕㄠˇ」。',
  fifteenSecActivity:
    '睡前看夜空或繪本，輪流說「請問你，天有多大？山有多高？星星有多少？」練禮貌發問！',
};

export const MANDARIN_L04_MISCONCEPTION_GUIDES: readonly MisconceptionGuide[] = [
  {
    code: 'l04_neutral_le_tone_mix',
    studentErrorLabel: '輕聲「了」、三聲「少」或平翹舌與鼻韻母混淆',
    childHint: '先慢慢拼讀聲母和韻母，「出來了」的「了」念輕聲喔！',
    parentChatTip:
      '連讀「太陽出來了」、「星星有多少」，分辨輕聲「了（ㄌㄜ˙）」與三聲「少（ㄕㄠˇ）」。',
  },
  {
    code: 'l04_lookalike_stroke_mix',
    studentErrorLabel: '跨課形近字（大／太／天、小／少、問／們）筆畫混淆',
    childHint: '看放大鏡多出的筆畫位置，再對照字形選答案喔！',
    parentChatTip:
      '寫出「大」字，輪流在底下加一點變「太」、上面加一橫變「天」，比畫記憶最牢。',
  },
  {
    code: 'l04_question_scene_mix',
    studentErrorLabel: '自然場景與禮貌問句（多大／多高／多少／哪去）配對錯位',
    childHint: '先看夜空和早晨的畫面，再幫小偵探選最貼切的問句！',
    parentChatTip:
      '指圖說出天空、高山、星星或水珠，再配上「有多大／有多高／有多少／跑哪去」。',
  },
  {
    code: 'l04_punct_sentence_mix',
    studentErrorLabel: '問號「？」與句號「。」分辨或三詞卡問句排序錯誤',
    childHint: '有提出問題用問號「？」，說完事情用句號「。」喔！',
    parentChatTip:
      '唸出「天有多大？」（尾音上揚）與「太陽出來了。」（語氣收尾），感受標點差別。',
  },
  {
    code: 'l04_thinking_logic_mix',
    studentErrorLabel: '兩問猜字條件對照、抓錯或課文順敘排列倒置',
    childHint: '對照上面兩題線索，或想想從夜晚到早晨的先後順序！',
    parentChatTip:
      '用「先請問小草、再問天山星、最後太陽出來小水珠不見」重述整課順敘流程。',
  },
] as const;

export function getMandarinL04Hint(code: MandarinL04MisconceptionCode): string {
  const found = MANDARIN_L04_MISCONCEPTION_GUIDES.find((g) => g.code === code);
  return found ? found.childHint : '再仔細看一次題目和小草提示喔！';
}
