import type { MandarinL01MisconceptionCode, MisconceptionGuide } from '../../../types/learning';

export interface MandarinParentCheatSheet {
  lessonCode: string;
  chars: readonly string[];
  radicalChant: string;
  polyphoneTip: string;
  fifteenSecActivity: string;
}

/**
 * Plain-text parent co-learning cheat sheet for Hanlin G1 Mandarin 1A Lesson 1 《一起走》.
 * Rendered strictly inside `.font-parent-plain` (NO Zhuyin font, NO IVS characters).
 */
export const MANDARIN_L01_PARENT_CHEATSHEET: MandarinParentCheatSheet = {
  lessonCode: '翰林國語一上 L1《一起走》',
  chars: ['起', '走', '你', '在', '左', '我', '右', '和', '向', '前'],
  radicalChant: '「左工右口」：左字下面是工、右字下面是口；「走＋己＝起」。',
  polyphoneTip: '課文「你和我」中的連詞「和」依教育部標準讀作「ㄏㄢˋ」（非 ㄏㄜˊ）。',
  fifteenSecActivity:
    '原地踏步念「一二一，你在左；一二一，我在右」，左手比工、右手比口一起向前走！',
};

export const MANDARIN_L01_MISCONCEPTION_GUIDES: readonly MisconceptionGuide[] = [
  {
    code: 'tone_or_reading_mix',
    studentErrorLabel: '生字聲調混淆或把「你和我」念成 ㄏㄜˊ',
    childHint: '慢慢拼出聲母和聲調，再輕輕念一遍就會很清楚喔！',
    parentChatTip:
      '帶孩子指讀「你和我」時特別停頓念出 ㄏㄢˋ，並區分三聲拐彎與四聲短促。',
  },
  {
    code: 'left_right_radical_swap',
    studentErrorLabel: '「左／右」下方部件「工／口」或部首搞混',
    childHint: '用放大鏡看字的最下面，想想「左工右口」的小秘密喔！',
    parentChatTip:
      '請孩子左手比出「工」的直線、右手圈出「口」的圓形，邊動手邊認字形。',
  },
  {
    code: 'direction_word_swap',
    studentErrorLabel: '畫面的左邊、右邊或向前方向語詞搞反',
    childHint: '先看看哪一隻小恐龍腳下發光，再對照自己的左右手喔！',
    parentChatTip:
      '走路或散步時玩「誰在左、誰在右」口令，把身體方位連結到語詞。',
  },
  {
    code: 'sentence_or_punct_mix',
    studentErrorLabel: '短句詞卡排反或逗號、句號、問號誤用',
    childHint: '把排好的句子從頭念一次，看看話說完了還是正在問問題！',
    parentChatTip:
      '朗讀課文時遇到逗號拍一下手、句號停兩拍，讓孩子聽出停頓與語氣差別。',
  },
  {
    code: 'thinking_logic_mix',
    studentErrorLabel: '兩問篩選字卡、抓錯對照或順敘順序倒置',
    childHint: '先看清楚發亮的線索，再想一想事情先做什麼、後來做什麼！',
    parentChatTip:
      '睡前請孩子用「先…再…最後…」三句話重述今天發生的事，培養順敘感。',
  },
] as const;

export function getMandarinL01MisconceptionHint(code: MandarinL01MisconceptionCode): string {
  const found = MANDARIN_L01_MISCONCEPTION_GUIDES.find((g) => g.code === code);
  return found ? found.childHint : '再仔細看一次題目和小恐龍提示喔！';
}
