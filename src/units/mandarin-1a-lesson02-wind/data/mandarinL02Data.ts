import type { MandarinL02MisconceptionCode, MisconceptionGuide } from '../../../types/learning';
import type { MandarinParentCheatSheet } from '../../mandarin-1a-lesson01-walk/data/mandarinL01Data';

/**
 * Plain-text parent co-learning cheat sheet for Hanlin G1 Mandarin 1A Lesson 2 《大風吹》.
 * Rendered strictly inside `.font-parent-plain` (NO Zhuyin font, NO IVS characters).
 */
export const MANDARIN_L02_PARENT_CHEATSHEET: MandarinParentCheatSheet = {
  lessonCode: '翰林國語一上 L2《大風吹》',
  chars: ['大', '風', '吹', '們', '來', '玩', '不', '停', '的', '跑'],
  radicalChant: '「口吹足跑」：嘴巴呼氣左邊是口（吹）、雙腳飛奔左邊是足（跑）；單人旁和人有關（們、停）。',
  polyphoneTip: '本課兩大輕聲字「們（ㄇㄣ˙）」、「的（ㄉㄜ˙）」念得短短輕輕；「不停」讀本調「ㄅㄨˋ ㄊㄧㄥˊ」。',
  fifteenSecActivity:
    '在家喊「大風吹，吹穿拖鞋的人！」，輪流練習說「我們一起來玩…」和「我們不停的…」。',
};

export const MANDARIN_L02_MISCONCEPTION_GUIDES: readonly MisconceptionGuide[] = [
  {
    code: 'l02_neutral_tone_mix',
    studentErrorLabel: '輕聲字「們／的」念成四聲或聲調混淆',
    childHint: '念輕聲字時聲音要短短輕輕的，不要拉長喔！',
    parentChatTip:
      '帶孩子慢讀「我們」、「不停的」，請他感受輕聲像輕輕拍一下手就收尾。',
  },
  {
    code: 'l02_action_radical_swap',
    studentErrorLabel: '「吹／跑」口足部首或單人旁部件搞混',
    childHint: '想一想這個動作是用嘴巴還是用雙腳，再找左邊部件喔！',
    parentChatTip:
      '一邊比嘴巴吹氣、一邊原地跑步，讓孩子把身體部位連結到「口」和「足」部首。',
  },
  {
    code: 'l02_wind_scene_vocab_mix',
    studentErrorLabel: '「不停的吹／不停的跑／停下來」情境語詞混淆',
    childHint: '看看操場上的小精靈是在飛奔、立定休息還是圍圈遊戲喔！',
    parentChatTip:
      '散步或到公園時用「不停的…」造短句（如風不停的吹、小狗不停的跑）。',
  },
  {
    code: 'l02_phrase_punct_mix',
    studentErrorLabel: '「不停的／一起來」短句詞序或逗號句號誤用',
    childHint: '把排好的句子從頭輕輕念一次，看看有沒有停頓或說完喔！',
    parentChatTip:
      '念課文「大風吹，我們來玩大風吹。」時，遇逗號點頭停一拍、句號停兩拍。',
  },
  {
    code: 'l02_thinking_logic_mix',
    studentErrorLabel: '兩問猜字條件對照、抓錯或順敘順序倒置',
    childHint: '先看清楚兩張線索卡的回答，再照事情先後順序排一排喔！',
    parentChatTip:
      '請孩子用三句話說出下課玩遊戲的先後順序：先集合、再奔跑、最後停下休息。',
  },
] as const;

export function getMandarinL02MisconceptionHint(code: MandarinL02MisconceptionCode): string {
  const found = MANDARIN_L02_MISCONCEPTION_GUIDES.find((g) => g.code === code);
  return found ? found.childHint : '再仔細看一次題目和精靈操場提示喔！';
}
