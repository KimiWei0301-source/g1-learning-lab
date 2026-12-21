import type { MandarinL03MisconceptionCode, MisconceptionGuide } from '../../../types/learning';
import type { MandarinParentCheatSheet } from '../../mandarin-1a-lesson01-walk/data/mandarinL01Data';

export const MANDARIN_L03_PARENT_CHEATSHEET: MandarinParentCheatSheet = {
  lessonCode: '翰林國語一上 L3《火車過山洞》',
  chars: ['火', '車', '山', '洞', '個', '又', '出', '小', '堆', '開', '心'],
  radicalChant:
    '象形畫畫認字（火＝火焰、山＝三座峰、車＝輪廂、心＝跳動愛心）；「土堆水洞」：泥土疊高是「堆」、水流穿石是「洞」。',
  polyphoneTip:
    '「一個、你一個、我一個」的「個」讀輕聲「ㄍㄜ˙」；「重疊」的「重」讀「ㄔㄨㄥˊ」。',
  fifteenSecActivity:
    '在家排積木或玩具車，輪流一邊接龍一邊唸「你一個，我一個，一個又一個，做出小火車／堆出大山洞！」。',
};

export const MANDARIN_L03_MISCONCEPTION_GUIDES: readonly MisconceptionGuide[] = [
  {
    code: 'l03_neutral_ge_tone_mix',
    studentErrorLabel: '輕聲「個」或平翹舌、鼻韻母聲調混淆',
    childHint: '先慢慢拼讀聲母和韻母，「一個」的「個」念輕聲喔！',
    parentChatTip:
      '請孩子連讀「你一個、我一個、一個又一個」，感受輕聲「個（ㄍㄜ˙）」短短輕輕收尾的節奏。',
  },
  {
    code: 'l03_pictograph_shape_mix',
    studentErrorLabel: '象形字形義或「土堆／水洞」部首混淆',
    childHint: '把左邊圖像線條和字形對照，泥土是堆、三點水是洞喔！',
    parentChatTip:
      '拿白紙和孩子一起把火焰畫成「火」、三座山畫成「山」，再比對左邊「土」字旁與三點水。',
  },
  {
    code: 'l03_train_phrase_order_mix',
    studentErrorLabel: '小火車雙槽車廂語詞搭配或順序顛倒',
    childHint: '把掛好的兩節車廂連起來念一遍，聽聽看順不順喔！',
    parentChatTip:
      '點已掛車廂可拆下重掛，請孩子大聲朗讀兩節詞卡（如「做出＋小火車」、「堆出＋大山洞」）。',
  },
  {
    code: 'l03_reduplication_order_mix',
    studentErrorLabel: '疊詞節奏（開開心心）或三詞卡短句排錯',
    childHint: '念出開開心心、大大小小的節奏，再排好三張車廂詞卡！',
    parentChatTip:
      '和孩子邊拍手邊玩疊詞接龍：開心→開開心心、大小→大大小小，建立自然語感。',
  },
  {
    code: 'l03_thinking_logic_mix',
    studentErrorLabel: '兩問猜字條件對照、抓錯或過山洞順敘倒置',
    childHint: '對照兩題線索，或想想搭火車過山洞的先後順序喔！',
    parentChatTip:
      '請孩子口頭說出過山洞的三步驟：先鳴笛進洞、再慢慢穿越黑黑的山洞、最後衝出看見陽光。',
  },
] as const;

export function getMandarinL03Hint(code: MandarinL03MisconceptionCode): string {
  const found = MANDARIN_L03_MISCONCEPTION_GUIDES.find((g) => g.code === code);
  return found ? found.childHint : '再仔細看一次題目和小火車提示喔！';
}
