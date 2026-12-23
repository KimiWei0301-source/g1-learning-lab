import type { MandarinL07MisconceptionCode, MisconceptionGuide } from '../../../types/learning';
import type { MandarinParentCheatSheet } from '../../mandarin-1a-lesson01-walk/data/mandarinL01Data';

export const MANDARIN_L07_PARENT_CHEATSHEET: MandarinParentCheatSheet = {
  lessonCode: '翰林國語一上 L7《回音》',
  chars: ['回', '音', '到', '谷', '叫', '人', '嗎', '也', '笑', '哈'],
  radicalChant:
    '口部三兄弟「叫／嗎／哈」、大口包小口「回」、「立＋日」音；跨三課「也／他／池」字族大團圓。',
  polyphoneTip:
    '「你開心嗎」讀輕聲「˙ㄇㄚ」、「哈哈大笑」讀一聲「ㄏㄚ」、「彈回來」讀二聲「ㄊㄢˊ」、「叫和哈」讀「ㄏㄢˋ」。',
  fifteenSecActivity:
    '在浴室或客廳當山谷：大人喊「你好！」「你開心嗎？」，孩子當小回音跟著重複並一起哈哈大笑！',
};

export const MANDARIN_L07_MISCONCEPTION_GUIDES: readonly MisconceptionGuide[] = [
  {
    code: 'l07_reading_tone_mix',
    studentErrorLabel: '輕聲「嗎（˙ㄇㄚ）」、一聲「哈（ㄏㄚ）」或聲調鼻韻混淆',
    childHint: '慢慢念出「你開心嗎」和「哈哈大笑」，聽聽輕聲與一聲喔！',
    parentChatTip:
      '帶孩子連念「你開心嗎、哈哈大笑、山谷」，分辨「嗎（˙ㄇㄚ）」輕聲與「哈（ㄏㄚ）」一聲。',
  },
  {
    code: 'l07_sound_radical_mix',
    studentErrorLabel: '口部聲音三兄弟（叫／嗎／哈）、「回／音」或「也／他」混淆',
    childHint: '看看密碼盒上的部件和聲波圖案，再配對正確生字喔！',
    parentChatTip:
      '把「也、他、池」寫在一起，告訴孩子左邊換上不同部首就會變成新字，記憶最牢固。',
  },
  {
    code: 'l07_echo_scene_mix',
    studentErrorLabel: '山谷回音場景推論或對話傳回內容錯配',
    childHint: '看山谷裡的聲波和場景，想想聲音彈回來會說什麼喔！',
    parentChatTip:
      '請孩子先觀察插圖中探險家在做什麼，再用一句話說出「聲音撞到山壁會彈回一樣的話」。',
  },
  {
    code: 'l07_punct_sentence_mix',
    studentErrorLabel: '驚嘆號（！）與問號（？）語氣、或三詞卡排句順序錯誤',
    childHint: '大喊用驚嘆號、發問用問號，再照故事順著念一次喔！',
    parentChatTip:
      '用誇張語氣比較「你好！」和「你開心嗎？」，讓孩子用耳朵聽出大喊與提問的不同。',
  },
  {
    code: 'l07_thinking_logic_mix',
    studentErrorLabel: '兩問猜字條件對照、抓錯判斷或回音事件順敘倒置',
    childHint: '對照上面兩題線索，或想想大喊和回音的先後順序再選喔！',
    parentChatTip:
      '請孩子口頭說出「先大喊、再撞山壁彈回來、最後聽見回音」，幫助建立因果與先後順序。',
  },
] as const;

export function getMandarinL07Hint(code: MandarinL07MisconceptionCode): string {
  const found = MANDARIN_L07_MISCONCEPTION_GUIDES.find((g) => g.code === code);
  return found ? found.childHint : '再仔細看一次題目和山谷提示喔！';
}
