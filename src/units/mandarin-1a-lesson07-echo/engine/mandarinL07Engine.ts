/**
 * Pure TypeScript curriculum engine for Hanlin G1 Mandarin 1A Lesson 7 《回音》.
 * ZERO React imports. 100% deterministic / unit-testable with full mathematical guarantees:
 * - Stage 1: 10 official chars across 4 balanced groups (3+3+2+2), zero target leakage in hints.
 * - Stage 2: 8 sound-vault specs across 4 balanced groups (2+2+2+2), zero answer leakage in prompts/hints.
 * - Stage 3: 6 canyon echo scenes, 4 sampled per round, mutually exclusive 3-choice options.
 * - Stage 4: 2 tone/punct fills + 2 strictly-deranged 3-card sentence ordering interleaved.
 * - Stage 5: 4 disjoint quadrants (2x2x1x5 = 20 quartets x 4 targets = 80/80 unique lock), PR #9 aligned.
 */

import type { MandarinL07MisconceptionCode } from '../../../types/learning';
import type { SillyAssistantCard } from '../../../types/thinking';
import { pickWithCooldown } from '../../../utils/recentQuestionPool';

export type Lesson07Char = '回' | '音' | '到' | '谷' | '叫' | '人' | '嗎' | '也' | '笑' | '哈';

export const LESSON07_OFFICIAL_CHARS: readonly Lesson07Char[] = [
  '回',
  '音',
  '到',
  '谷',
  '叫',
  '人',
  '嗎',
  '也',
  '笑',
  '哈',
] as const;

export function shuffleArray<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Guaranteed derangement shuffle for 3-element arrays so order is NEVER [0, 1, 2].
 */
export function shuffleThreeDeranged<T extends { orderIndex: number }>(
  items: readonly [T, T, T],
  rng: () => number = Math.random,
): [T, T, T] {
  const perms: readonly [number, number, number][] = [
    [1, 2, 0],
    [2, 0, 1],
    [0, 2, 1],
    [1, 0, 2],
    [2, 1, 0],
  ];
  const pick = perms[Math.floor(rng() * perms.length)];
  return [items[pick[0]], items[pick[1]], items[pick[2]]];
}

// ============================================================================
// STAGE 1: 【山谷聲波認字站】 — 10 official chars, 4 balanced groups (3+3+2+2)
// ============================================================================

export type L07Stage1Group = 'valley' | 'arrive-call' | 'neutral-ye' | 'laugh';

export interface L07CharSpec {
  id: string;
  char: Lesson07Char;
  group: L07Stage1Group;
  promptText: string;
  plainTargetChars?: readonly string[];
  correctZhuyin: string;
  distractors: readonly [string, string];
  /** Must NEVER contain `char` itself */
  wrongHint: string;
  successNote: string;
}

export const L07_STAGE1_CHAR_BANK: readonly L07CharSpec[] = [
  // Group 1 (3): {回, 音, 谷}
  {
    id: 'l07-c-hui',
    char: '回',
    group: 'valley',
    promptText: '這個字怎麼念？',
    correctZhuyin: 'ㄏㄨㄟˊ',
    distractors: ['ㄏㄨㄟˇ', 'ㄈㄟˊ'],
    wrongHint: '大口包小口像轉彎飛來，聲調往上揚的二聲喔！',
    successNote: '答對了！山谷裡傳來的就是回音！',
  },
  {
    id: 'l07-c-yin',
    char: '音',
    group: 'valley',
    promptText: '這個字怎麼念？',
    correctZhuyin: 'ㄧㄣ',
    distractors: ['ㄧㄥ', 'ㄧㄣˊ'],
    wrongHint: '上面是「立」、下面是「日」，念平平的一聲喔！',
    successNote: '答對了！這是「聲音」的音（ㄧㄣ）！',
  },
  {
    id: 'l07-c-gu',
    char: '谷',
    group: 'valley',
    promptText: '這個字怎麼念？',
    correctZhuyin: 'ㄍㄨˇ',
    distractors: ['ㄎㄨˇ', 'ㄍㄨˋ'],
    wrongHint: '想想兩座高山中間低低的地方，念三聲喔！',
    successNote: '答對了！來到翠綠的山谷（ㄍㄨˇ）囉！',
  },
  // Group 2 (3): {到, 叫, 人}
  {
    id: 'l07-c-dao',
    char: '到',
    group: 'arrive-call',
    promptText: '這個字怎麼念？',
    correctZhuyin: 'ㄉㄠˋ',
    distractors: ['ㄉㄠˇ', 'ㄊㄠˋ'],
    wrongHint: '想想「來」字後面常用的字，念有力道的四聲喔！',
    successNote: '答對了！爬上高山來到山谷的到（ㄉㄠˋ）！',
  },
  {
    id: 'l07-c-jiao',
    char: '叫',
    group: 'arrive-call',
    promptText: '這個字怎麼念？',
    correctZhuyin: 'ㄐㄧㄠˋ',
    distractors: ['ㄐㄧㄠˇ', 'ㄑㄧㄠˋ'],
    wrongHint: '對著山谷大聲喊出聲音，念四聲喔！',
    successNote: '答對了！對山谷大叫（ㄐㄧㄠˋ）你好！',
  },
  {
    id: 'l07-c-ren',
    char: '人',
    group: 'arrive-call',
    promptText: '這個字怎麼念？',
    correctZhuyin: 'ㄖㄣˊ',
    distractors: ['ㄌㄣˊ', 'ㄖㄥˊ'],
    wrongHint: '舌頭微微捲起來，念往上揚的二聲喔！',
    successNote: '答對了！兩條腿站穩穩的人（ㄖㄣˊ）！',
  },
  // Group 3 (2): {嗎, 也}
  {
    id: 'l07-c-ma',
    char: '嗎',
    group: 'neutral-ye',
    promptText: '「你開心嗎」的「嗎」怎麼念？',
    plainTargetChars: ['嗎'],
    correctZhuyin: 'ㄇㄚ˙',
    distractors: ['ㄇㄚˇ', 'ㄇㄚ'],
    wrongHint: '放在問句最後面，念輕輕短短的輕聲喔！',
    successNote: '答對了！「你開心嗎」的嗎要念輕聲 ㄇㄚ˙！',
  },
  {
    id: 'l07-c-ye',
    char: '也',
    group: 'neutral-ye',
    promptText: '這個字怎麼念？',
    correctZhuyin: 'ㄧㄝˇ',
    distractors: ['ㄧㄝˋ', 'ㄧㄝˊ'],
    wrongHint: '想想「我笑，他」後面接著的字，念三聲喔！',
    successNote: '答對了！我笑，他也（ㄧㄝˇ）笑！',
  },
  // Group 4 (2): {笑, 哈}
  {
    id: 'l07-c-xiao',
    char: '笑',
    group: 'laugh',
    promptText: '這個字怎麼念？',
    correctZhuyin: 'ㄒㄧㄠˋ',
    distractors: ['ㄒㄧㄠˇ', 'ㄕㄠˋ'],
    wrongHint: '開心彎起眉眼，念有力道的四聲喔！',
    successNote: '答對了！大家開心的笑（ㄒㄧㄠˋ）起來！',
  },
  {
    id: 'l07-c-ha',
    char: '哈',
    group: 'laugh',
    promptText: '「哈哈大笑」的「哈」怎麼念？',
    plainTargetChars: ['哈'],
    correctZhuyin: 'ㄏㄚ',
    distractors: ['ㄏㄚˇ', 'ㄎㄚ'],
    wrongHint: '開懷大笑發出的聲音，念平平高高的一聲喔！',
    successNote: '答對了！一起哈哈（ㄏㄚ）大笑真快樂！',
  },
] as const;

export interface L07Stage1Option {
  id: string;
  zhuyin: string;
  isCorrect: boolean;
}

export interface L07Stage1Question {
  id: string;
  char: Lesson07Char;
  group: L07Stage1Group;
  promptText: string;
  plainTargetChars?: readonly string[];
  correctZhuyin: string;
  options: readonly [L07Stage1Option, L07Stage1Option, L07Stage1Option];
  wrongHint: string;
  successNote: string;
  misconceptionOnWrong: MandarinL07MisconceptionCode;
}

export function generateL07Stage1Round(rng: () => number = Math.random): L07Stage1Question[] {
  const groups: readonly L07Stage1Group[] = ['valley', 'arrive-call', 'neutral-ye', 'laugh'];
  const picked: L07CharSpec[] = groups.map((g) => {
    const pool = L07_STAGE1_CHAR_BANK.filter((c) => c.group === g);
    return pickWithCooldown(`m1l07:s1:${g}`, pool, 1, (c) => c.char, rng)[0];
  });

  return shuffleArray(picked, rng).map((spec, idx) => {
    const rawOpts: L07Stage1Option[] = [
      { id: `s1-${idx}-ok`, zhuyin: spec.correctZhuyin, isCorrect: true },
      { id: `s1-${idx}-d1`, zhuyin: spec.distractors[0], isCorrect: false },
      { id: `s1-${idx}-d2`, zhuyin: spec.distractors[1], isCorrect: false },
    ];
    const shuffled = shuffleArray(rawOpts, rng);
    return {
      id: `${spec.id}-${idx}`,
      char: spec.char,
      group: spec.group,
      promptText: spec.promptText,
      plainTargetChars: spec.plainTargetChars,
      correctZhuyin: spec.correctZhuyin,
      options: [shuffled[0], shuffled[1], shuffled[2]],
      wrongHint: spec.wrongHint,
      successNote: spec.successNote,
      misconceptionOnWrong: 'l07_reading_tone_mix',
    };
  });
}

// ============================================================================
// STAGE 2: 【口部聲音密碼鎖】 — 8 specs, 4 balanced groups (2+2+2+2), 0 spoilers
// ============================================================================

export type L07VaultVisualId =
  | 'kou-ma'
  | 'kou-he'
  | 'kou-shout'
  | 'double-box'
  | 'li-ri'
  | 'bamboo-smile'
  | 'two-legs'
  | 'ta-minus-left';

export type L07Stage2Group = 'mouth-pair' | 'mouth-enclosure' | 'sound-smile' | 'person-ye';

export interface L07VaultSpec {
  id: string;
  group: L07Stage2Group;
  visualId: L07VaultVisualId;
  promptText: string;
  answerChar: Lesson07Char;
  distractors: readonly [Lesson07Char, Lesson07Char];
  /** Must NEVER contain `answerChar` itself */
  wrongHint: string;
  revealSuccessText: string;
}

export const L07_STAGE2_VAULT_BANK: readonly L07VaultSpec[] = [
  // Group 1 (2): mouth-pair {嗎, 哈}
  {
    id: 'l07-v-ma',
    group: 'mouth-pair',
    visualId: 'kou-ma',
    promptText: '「口」字旁加上「馬」，放在問句尾的是？',
    answerChar: '嗎',
    distractors: ['哈', '叫'],
    wrongHint: '找找左邊是「口」、右邊藏著「馬」的字喔！',
    revealSuccessText: '密碼解開！「口」加「馬」就是問句尾的「嗎」！',
  },
  {
    id: 'l07-v-ha',
    group: 'mouth-pair',
    visualId: 'kou-he',
    promptText: '「口」字旁加上「合」，開懷大笑的字是？',
    answerChar: '哈',
    distractors: ['嗎', '叫'],
    wrongHint: '找找左邊是「口」、右邊是「合」的字喔！',
    revealSuccessText: '密碼解開！「口」加「合」就是大笑的「哈」！',
  },
  // Group 2 (2): mouth-enclosure {叫, 回}
  {
    id: 'l07-v-jiao',
    group: 'mouth-enclosure',
    visualId: 'kou-shout',
    promptText: '左邊是「口」，張大嘴巴大喊的是哪個字？',
    answerChar: '叫',
    distractors: ['哈', '嗎'],
    wrongHint: '看密碼盒的聲波，找左邊有「口」、右邊筆畫最簡潔的字！',
    revealSuccessText: '密碼解開！張大嘴對山谷大喊就是「叫」！',
  },
  {
    id: 'l07-v-hui',
    group: 'mouth-enclosure',
    visualId: 'double-box',
    promptText: '一個大口包著一個小口，像聲音繞圈的是？',
    answerChar: '回',
    distractors: ['谷', '音'],
    wrongHint: '找找外框方方正正、裡面再包著一個小方框的字喔！',
    revealSuccessText: '密碼解開！大口包小口繞一圈就是「回」！',
  },
  // Group 3 (2): sound-smile {音, 笑}
  {
    id: 'l07-v-yin',
    group: 'sound-smile',
    visualId: 'li-ri',
    promptText: '「立」下面放著「日」，代表聲響的是？',
    answerChar: '音',
    distractors: ['回', '笑'],
    wrongHint: '看看上下兩塊積木，上面「立」、下面「日」拼起來喔！',
    revealSuccessText: '密碼解開！「立」加「日」就是響亮的「音」！',
  },
  {
    id: 'l07-v-xiao',
    group: 'sound-smile',
    visualId: 'bamboo-smile',
    promptText: '上面是竹字頭，像眼睛彎彎很開心的是？',
    answerChar: '笑',
    distractors: ['音', '谷'],
    wrongHint: '找找頭頂戴著兩片小竹葉的開心字喔！',
    revealSuccessText: '密碼解開！竹字頭加上彎彎眉眼就是「笑」！',
  },
  // Group 4 (2): person-ye {人, 也}
  {
    id: 'l07-v-ren',
    group: 'person-ye',
    visualId: 'two-legs',
    promptText: '兩條腿穩穩站立的圖案，變身成哪個字？',
    answerChar: '人',
    distractors: ['也', '到'],
    wrongHint: '看兩撇斜斜張開像兩條腿，筆畫最簡單的那個字喔！',
    revealSuccessText: '密碼解開！兩條腿站穩穩就變身成「人」！',
  },
  {
    id: 'l07-v-ye',
    group: 'person-ye',
    visualId: 'ta-minus-left',
    promptText: '把「他」的單人旁拿掉，剩下哪一個字？',
    answerChar: '也',
    distractors: ['人', '到'],
    wrongHint: '遮住「他」左邊的單人旁，看看右半邊長什麼樣子喔！',
    revealSuccessText: '密碼解開！「他」拿掉單人旁就是「也」，跟「池」同一家！',
  },
] as const;

export interface L07Stage2Option {
  id: string;
  char: Lesson07Char;
  isCorrect: boolean;
}

export interface L07Stage2Question {
  id: string;
  group: L07Stage2Group;
  visualId: L07VaultVisualId;
  promptText: string;
  answerChar: Lesson07Char;
  options: readonly [L07Stage2Option, L07Stage2Option, L07Stage2Option];
  wrongHint: string;
  revealSuccessText: string;
  misconceptionOnWrong: MandarinL07MisconceptionCode;
}

export function generateL07Stage2Round(rng: () => number = Math.random): L07Stage2Question[] {
  const groups: readonly L07Stage2Group[] = [
    'mouth-pair',
    'mouth-enclosure',
    'sound-smile',
    'person-ye',
  ];
  const picked: L07VaultSpec[] = groups.map((g) => {
    const pool = L07_STAGE2_VAULT_BANK.filter((s) => s.group === g);
    return pickWithCooldown(`m1l07:s2:${g}`, pool, 1, (s) => s.id, rng)[0];
  });

  return shuffleArray(picked, rng).map((spec, idx) => {
    const rawOpts: L07Stage2Option[] = [
      { id: `s2-${idx}-ok`, char: spec.answerChar, isCorrect: true },
      { id: `s2-${idx}-d1`, char: spec.distractors[0], isCorrect: false },
      { id: `s2-${idx}-d2`, char: spec.distractors[1], isCorrect: false },
    ];
    const shuffled = shuffleArray(rawOpts, rng);
    return {
      id: `${spec.id}-${idx}`,
      group: spec.group,
      visualId: spec.visualId,
      promptText: spec.promptText,
      answerChar: spec.answerChar,
      options: [shuffled[0], shuffled[1], shuffled[2]],
      wrongHint: spec.wrongHint,
      revealSuccessText: spec.revealSuccessText,
      misconceptionOnWrong: 'l07_sound_radical_mix',
    };
  });
}

// ============================================================================
// STAGE 3: 【山谷回音傳聲筒】 — 6 canyon scenes, 4 sampled per round
// ============================================================================

export type L07EchoSceneId =
  | 'climb_valley'
  | 'shout_hello'
  | 'ask_happy'
  | 'laugh_together'
  | 'echo_bounce'
  | 'same_echo';

export interface L07SceneSpec {
  id: string;
  sceneId: L07EchoSceneId;
  promptText: string;
  correctOption: string;
  distractors: readonly [string, string];
  wrongHint: string;
  successNote: string;
}

export const L07_STAGE3_SCENE_BANK: readonly L07SceneSpec[] = [
  {
    id: 'l07-s-climb',
    sceneId: 'climb_valley',
    promptText: '小探險家先爬上高山，接著來到哪裡？',
    correctOption: '來到山谷',
    distractors: ['來到泡泡池', '來到花田'],
    wrongHint: '看看插圖裡兩座高山中間低低的地方是哪裡喔！',
    successNote: '答對了！爬上高山，接著來到翠綠的山谷！',
  },
  {
    id: 'l07-s-hello',
    sceneId: 'shout_hello',
    promptText: '我對山谷大叫「你好！」，山谷傳回什麼？',
    correctOption: '你好！',
    distractors: ['早安！', '再見！'],
    wrongHint: '回音會把你剛剛大喊的話，照樣彈回來喔！',
    successNote: '答對了！我大叫「你好！」，山谷也回「你好！」',
  },
  {
    id: 'l07-s-happy',
    sceneId: 'ask_happy',
    promptText: '我問「你開心嗎？」，回音會跟著怎麼問？',
    correctOption: '你開心嗎？',
    distractors: ['天有多大？', '山有多高？'],
    wrongHint: '想想小探險家剛才問了哪一句，回音會重複同一句喔！',
    successNote: '答對了！我也問「你開心嗎？」，回音也這樣問！',
  },
  {
    id: 'l07-s-laugh',
    sceneId: 'laugh_together',
    promptText: '我笑，他也笑，最後大家怎麼樣？',
    correctOption: '一起哈哈大笑',
    distractors: ['一起停下來', '一起向前走'],
    wrongHint: '看看插圖裡大家彎起笑眼、滿天跳躍的快樂音符喔！',
    successNote: '答對了！我笑，他也笑，我們一起哈哈大笑！',
  },
  {
    id: 'l07-s-bounce',
    sceneId: 'echo_bounce',
    promptText: '聲音撞到山壁又彈回來，這叫什麼？',
    correctOption: '回音',
    distractors: ['大風', '彩虹'],
    wrongHint: '看看金色聲波撞到對面山壁又飛回來的樣子喔！',
    successNote: '答對了！聲音撞到山壁彈回來，就叫做回音！',
  },
  {
    id: 'l07-s-same',
    sceneId: 'same_echo',
    promptText: '為什麼山谷一直說出跟我一樣的話？',
    correctOption: '聲音撞山壁彈回來',
    distractors: ['對面有小恐龍', '山谷裡藏著火車'],
    wrongHint: '看看聲波從小探險家飛去山壁，再反彈回來的路線喔！',
    successNote: '答對了！原來是自己的聲音撞山壁彈回來了！',
  },
  {
    id: 'l07-s-climb-2',
    sceneId: 'climb_valley',
    promptText: '兩座翠綠高山中間低低的平地，叫做？',
    correctOption: '山谷',
    distractors: ['天空', '泡泡池'],
    wrongHint: '看看插圖裡左右高山夾著的翠綠低谷喔！',
    successNote: '答對了！兩座高山中間低低的地方叫做「山谷」！',
  },
  {
    id: 'l07-s-hello-2',
    sceneId: 'shout_hello',
    promptText: '站在山谷裡熱情打招呼，小探險家怎麼喊？',
    correctOption: '大叫「你好！」',
    distractors: ['小聲說晚安', '默默不開口'],
    wrongHint: '看看插圖裡雙手圍著嘴巴往對面山壁大喊喔！',
    successNote: '答對了！對著寬闊山谷熱情大叫「你好！」！',
  },
  {
    id: 'l07-s-happy-2',
    sceneId: 'ask_happy',
    promptText: '想知道對面的聲音開不開心，課文怎麼問？',
    correctOption: '我問：「你開心嗎？」',
    distractors: ['我說：「再見了。」', '我喊：「快停下！」'],
    wrongHint: '看看問號泡泡裡，小探險家關心的問話喔！',
    successNote: '答對了！小探險家禮貌問「你開心嗎？」！',
  },
  {
    id: 'l07-s-laugh-2',
    sceneId: 'laugh_together',
    promptText: '聽到山谷也跟著大笑，大家的心情怎麼樣？',
    correctOption: '開心得哈哈大笑',
    distractors: ['嚇得不敢說話', '覺得有點無聊'],
    wrongHint: '看看插圖裡彎起笑眼和跳動的快樂音符喔！',
    successNote: '答對了！和回音一起笑，大家開心得哈哈大笑！',
  },
  {
    id: 'l07-s-bounce-2',
    sceneId: 'echo_bounce',
    promptText: '聲音在山谷撞到石壁飛回來，會聽到什麼？',
    correctOption: '一樣的回音',
    distractors: ['大風的呼呼聲', '火車的鳴笛聲'],
    wrongHint: '看看金色聲波撞到對面山壁再反彈回來的箭頭喔！',
    successNote: '答對了！聲音撞山壁彈回來，會聽到一樣的回音！',
  },
  {
    id: 'l07-s-same-2',
    sceneId: 'same_echo',
    promptText: '對面山谷沒有人躲著，那是誰的聲音？',
    correctOption: '自己彈回來的聲音',
    distractors: ['雲朵唱歌的聲音', '小草悄悄話'],
    wrongHint: '順著聲波飛出去再飛回來的路線看看喔！',
    successNote: '答對了！山谷傳回來的，原來是自己彈回來的聲音！',
  },
] as const;

export interface L07Stage3Option {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface L07Stage3Question {
  id: string;
  sceneId: L07EchoSceneId;
  promptText: string;
  options: readonly [L07Stage3Option, L07Stage3Option, L07Stage3Option];
  wrongHint: string;
  successNote: string;
  misconceptionOnWrong: MandarinL07MisconceptionCode;
}

const L07_ALL_STAGE3_SCENES: readonly L07EchoSceneId[] = [
  'climb_valley',
  'shout_hello',
  'ask_happy',
  'laugh_together',
  'echo_bounce',
  'same_echo',
] as const;

export function generateL07Stage3Round(rng: () => number = Math.random): L07Stage3Question[] {
  const pickedScenes = pickWithCooldown(
    'm1l07:s3:scenes',
    L07_ALL_STAGE3_SCENES,
    4,
    (sceneId) => sceneId,
    rng,
  );
  const picked = pickedScenes.map((sceneId) => {
    const variants = L07_STAGE3_SCENE_BANK.filter((spec) => spec.sceneId === sceneId);
    return pickWithCooldown(`m1l07:s3:scene:${sceneId}`, variants, 1, (spec) => spec.id, rng)[0];
  });
  return picked.map((spec, idx) => {
    const rawOpts: L07Stage3Option[] = [
      { id: `s3-${idx}-ok`, text: spec.correctOption, isCorrect: true },
      { id: `s3-${idx}-d1`, text: spec.distractors[0], isCorrect: false },
      { id: `s3-${idx}-d2`, text: spec.distractors[1], isCorrect: false },
    ];
    const shuffled = shuffleArray(rawOpts, rng);
    return {
      id: `${spec.id}-${idx}`,
      sceneId: spec.sceneId,
      promptText: spec.promptText,
      options: [shuffled[0], shuffled[1], shuffled[2]],
      wrongHint: spec.wrongHint,
      successNote: spec.successNote,
      misconceptionOnWrong: 'l07_echo_scene_mix',
    };
  });
}

// ============================================================================
// STAGE 4: 【「嗎？／！」語氣與回音排句】 — 2 pattern-fill + 2 sentence-order
// ============================================================================

export interface L07PatternFillSpec {
  id: string;
  promptText: string;
  sentenceDisplay: string;
  correctChoice: string;
  distractors: readonly [string, string];
  wrongHint: string;
  successNote: string;
}

export const L07_STAGE4_PATTERN_FILL_POOL: readonly L07PatternFillSpec[] = [
  {
    id: 'l07-f-exclaim',
    promptText: '對山谷大叫要放哪一個標點符號？',
    sentenceDisplay: '我大叫：「你好（　）」',
    correctChoice: '！',
    distractors: ['？', '，'],
    wrongHint: '大聲喊出打招呼的話，要用有精神的驚嘆號喔！',
    successNote: '答對了！大叫打招呼要用驚嘆號「！」！',
  },
  {
    id: 'l07-f-question',
    promptText: '這句是在發問，要放哪一個標點符號？',
    sentenceDisplay: '我問：「你開心嗎（　）」',
    correctChoice: '？',
    distractors: ['！', '，'],
    wrongHint: '句子裡有「問」又有「嗎」，結尾要用問號喔！',
    successNote: '答對了！發問句結尾要用問號「？」！',
  },
  {
    id: 'l07-f-ye',
    promptText: '選出最適合填進空格的字！',
    sentenceDisplay: '我笑，他（　）笑。',
    correctChoice: '也',
    distractors: ['嗎', '谷'],
    wrongHint: '兩個人做一樣開心的事，想想課文怎麼念喔！',
    successNote: '答對了！我笑，他也笑！',
  },
  {
    id: 'l07-f-haha',
    promptText: '選出最適合填進空格的語詞！',
    sentenceDisplay: '我們一起（　）大笑。',
    correctChoice: '哈哈',
    distractors: ['回音', '山谷'],
    wrongHint: '想想大家開懷大笑時發出的聲音喔！',
    successNote: '答對了！我們一起哈哈大笑！',
  },
  {
    id: 'l07-f-period',
    promptText: '這句話完整說完了，尾端放哪個標點？',
    sentenceDisplay: '爬上高山，來到山谷（　）',
    correctChoice: '。',
    distractors: ['？', '，'],
    wrongHint: '這句話不是發問也沒有大喊，說完放句號喔！',
    successNote: '答對了！完整說完一句話要用句號「。」！',
  },
  {
    id: 'l07-f-comma',
    promptText: '句子才說到一半，中間停一下放什麼？',
    sentenceDisplay: '爬上高山（　）來到山谷。',
    correctChoice: '，',
    distractors: ['。', '？'],
    wrongHint: '這句還沒說完，中間輕輕停頓要用逗號喔！',
    successNote: '答對了！句中停一下用逗號「，」最通順！',
  },
  {
    id: 'l07-f-ma',
    promptText: '想把句子變成發問句，空格要放哪個字？',
    sentenceDisplay: '我問：「你開心（　）？」',
    correctChoice: '嗎',
    distractors: ['也', '哈'],
    wrongHint: '放在問號前面念輕聲 ㄇㄚ˙ 的發問字喔！',
    successNote: '答對了！發問句尾加上「嗎」就變成「你開心嗎？」',
  },
  {
    id: 'l07-f-echo',
    promptText: '選出最適合填進空格的語詞！',
    sentenceDisplay: '聲音撞山壁彈回來，叫做（　）。',
    correctChoice: '回音',
    distractors: ['大風', '花田'],
    wrongHint: '在山谷裡大叫後又傳回來的聲音叫什麼喔！',
    successNote: '答對了！聲音撞山壁彈回來就叫做「回音」！',
  },
] as const;

export interface L07SentenceOrderSpec {
  id: string;
  promptText: string;
  orderedChunks: readonly [string, string, string];
  wrongHint: string;
  successNote: string;
}

export const L07_STAGE4_SENTENCE_POOL: readonly L07SentenceOrderSpec[] = [
  {
    id: 'l07-o-valley',
    promptText: '照順序點三張詞卡，排成通順的課文句子！',
    orderedChunks: ['爬上高山，', '來到', '山谷。'],
    wrongHint: '先爬上高山，再看看接著來到哪裡喔！',
    successNote: '排對了！爬上高山，來到山谷。',
  },
  {
    id: 'l07-o-ask',
    promptText: '照順序點三張詞卡，排成通順的問句！',
    orderedChunks: ['我問：', '「你開心', '嗎？」'],
    wrongHint: '先說「我問：」，再把問句和問號排在後面喔！',
    successNote: '排對了！我問：「你開心嗎？」',
  },
  {
    id: 'l07-o-laugh',
    promptText: '照順序點三張詞卡，排成開心的句子！',
    orderedChunks: ['我笑，', '他也笑，', '一起哈哈大笑。'],
    wrongHint: '先是我笑，再來他也笑，最後大家一起哈哈大笑喔！',
    successNote: '排對了！我笑，他也笑，一起哈哈大笑。',
  },
  {
    id: 'l07-o-shout',
    promptText: '照順序點三張詞卡，排成回音對話！',
    orderedChunks: ['我大叫：', '「你好！」', '有人回你好。'],
    wrongHint: '先是我大叫打招呼，接著才會有人回應喔！',
    successNote: '排對了！我大叫：「你好！」有人回你好。',
  },
  {
    id: 'l07-o-friend-climb',
    promptText: '照順序點三張詞卡，排成爬山句子！',
    orderedChunks: ['我和朋友', '一起爬上', '翠綠高山。'],
    wrongHint: '先放「我和朋友」，再一起爬上，最後放句號喔！',
    successNote: '排對了！我和朋友一起爬上翠綠高山。',
  },
  {
    id: 'l07-o-echo-back',
    promptText: '照順序點三張詞卡，排成回音經過！',
    orderedChunks: ['大叫你好，', '聲音撞山壁', '又彈回來。'],
    wrongHint: '先大叫你好，接著聲音撞山壁，最後又彈回來喔！',
    successNote: '排對了！大叫你好，聲音撞山壁又彈回來。',
  },
  {
    id: 'l07-o-ask-echo',
    promptText: '照順序點三張詞卡，排成山谷發問！',
    orderedChunks: ['對山谷問，', '你開心嗎，', '回音也這樣問。'],
    wrongHint: '先對山谷問，再說問話內容，最後回音也這樣問！',
    successNote: '排對了！對山谷問，你開心嗎，回音也這樣問。',
  },
  {
    id: 'l07-o-happy-valley',
    promptText: '照順序點三張詞卡，排成開心句子！',
    orderedChunks: ['發現回音，', '我們在山谷', '哈哈大笑。'],
    wrongHint: '先發現回音，再放我們在山谷，最後哈哈大笑喔！',
    successNote: '排對了！發現回音，我們在山谷哈哈大笑。',
  },
] as const;

export interface L07PatternFillOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

export interface L07SentenceCard {
  id: string;
  text: string;
  orderIndex: number;
}

export type L07Stage4Question =
  | {
      kind: 'pattern-fill';
      id: string;
      promptText: string;
      sentenceDisplay: string;
      correctChoice: string;
      options: readonly [L07PatternFillOption, L07PatternFillOption, L07PatternFillOption];
      wrongHint: string;
      successNote: string;
      misconceptionOnWrong: MandarinL07MisconceptionCode;
    }
  | {
      kind: 'sentence-order';
      id: string;
      promptText: string;
      cards: readonly [L07SentenceCard, L07SentenceCard, L07SentenceCard];
      fullSentence: string;
      wrongHint: string;
      successNote: string;
      misconceptionOnWrong: MandarinL07MisconceptionCode;
    };

export function generateL07Stage4Round(rng: () => number = Math.random): L07Stage4Question[] {
  const fills = pickWithCooldown(
    'm1l07:s4:fill',
    L07_STAGE4_PATTERN_FILL_POOL,
    2,
    (spec) => spec.id,
    rng,
  );
  const sents = pickWithCooldown(
    'm1l07:s4:sent',
    L07_STAGE4_SENTENCE_POOL,
    2,
    (spec) => spec.id,
    rng,
  );

  const buildFill = (spec: L07PatternFillSpec, idx: number): L07Stage4Question => {
    const rawOpts: L07PatternFillOption[] = [
      { id: `s4-f-${idx}-ok`, label: spec.correctChoice, isCorrect: true },
      { id: `s4-f-${idx}-d1`, label: spec.distractors[0], isCorrect: false },
      { id: `s4-f-${idx}-d2`, label: spec.distractors[1], isCorrect: false },
    ];
    const shuffled = shuffleArray(rawOpts, rng);
    return {
      kind: 'pattern-fill',
      id: `${spec.id}-${idx}`,
      promptText: spec.promptText,
      sentenceDisplay: spec.sentenceDisplay,
      correctChoice: spec.correctChoice,
      options: [shuffled[0], shuffled[1], shuffled[2]],
      wrongHint: spec.wrongHint,
      successNote: spec.successNote,
      misconceptionOnWrong: 'l07_punct_sentence_mix',
    };
  };

  const buildSent = (spec: L07SentenceOrderSpec, idx: number): L07Stage4Question => {
    const ordered: [L07SentenceCard, L07SentenceCard, L07SentenceCard] = [
      { id: `s4-o-${idx}-0`, text: spec.orderedChunks[0], orderIndex: 0 },
      { id: `s4-o-${idx}-1`, text: spec.orderedChunks[1], orderIndex: 1 },
      { id: `s4-o-${idx}-2`, text: spec.orderedChunks[2], orderIndex: 2 },
    ];
    const deranged = shuffleThreeDeranged(ordered, rng);
    return {
      kind: 'sentence-order',
      id: `${spec.id}-${idx}`,
      promptText: spec.promptText,
      cards: deranged,
      fullSentence: spec.orderedChunks.join(''),
      wrongHint: spec.wrongHint,
      successNote: spec.successNote,
      misconceptionOnWrong: 'l07_punct_sentence_mix',
    };
  };

  return [buildFill(fills[0], 0), buildSent(sents[0], 1), buildFill(fills[1], 2), buildSent(sents[1], 3)];
}

// ============================================================================
// STAGE 5: 【山谷思維挑戰室】 — 3 Shared Games (PR #9 aligned, 80/80 4-quadrant)
// ============================================================================

export interface L07GuessCandidate {
  id: string;
  char: Lesson07Char;
  cardTag: string;
  isLeftRight: boolean;
  isFourthTone: boolean;
}

/**
 * 4 strictly disjoint quadrants across all 10 Lesson 7 official chars:
 * - Q1 (leftRight=true,  fourthTone=true ): {到, 叫} (2)
 * - Q2 (leftRight=true,  fourthTone=false): {嗎, 哈} (2)
 * - Q3 (leftRight=false, fourthTone=true ): {笑} (1)
 * - Q4 (leftRight=false, fourthTone=false): {回, 音, 谷, 人, 也} (5)
 * Total quartets = 2 * 2 * 1 * 5 = 20 -> x 4 targets = 80 / 80 uniquely locked!
 */
export const L07_QUADRANT_CHARS: Readonly<{
  q1LeftRightFourth: readonly Lesson07Char[];
  q2LeftRightNotFourth: readonly Lesson07Char[];
  q3NotLeftRightFourth: readonly Lesson07Char[];
  q4NotLeftRightNotFourth: readonly Lesson07Char[];
}> = {
  q1LeftRightFourth: ['到', '叫'],
  q2LeftRightNotFourth: ['嗎', '哈'],
  q3NotLeftRightFourth: ['笑'],
  q4NotLeftRightNotFourth: ['回', '音', '谷', '人', '也'],
} as const;

export type L07SillyEvidenceKind = 'ma-tone' | 'mouth-sound' | 'question-punct' | 'echo-cause';

export interface L07SillyCaseSpec {
  id: string;
  evidenceKind: L07SillyEvidenceKind;
  evidenceCaption: string;
  sillyStatement: string;
  correctStatement: string;
  plainChars?: readonly string[];
  wrongHintWhenPickingCorrect: string;
}

export const L07_STAGE5_SILLY_POOL: readonly L07SillyCaseSpec[] = [
  {
    id: 'l07-silly-ma',
    evidenceKind: 'ma-tone',
    evidenceCaption: '「你開心嗎？」怎麼念？',
    sillyStatement: '「你開心嗎？」的「嗎」念三聲 ㄇㄚˇ',
    correctStatement: '「你開心嗎？」的「嗎」念輕聲 ㄇㄚ˙',
    plainChars: ['嗎'],
    wrongHintWhenPickingCorrect: '這張牌說得對喔！問句尾念輕聲，找說錯的那張！',
  },
  {
    id: 'l07-silly-mouth',
    evidenceKind: 'mouth-sound',
    evidenceCaption: '看看這兩個字的左邊！',
    sillyStatement: '「叫」和「哈」都跟聲音無關，沒有「口」',
    correctStatement: '「叫」和「哈」都用嘴巴發聲，左邊是「口」',
    plainChars: ['叫', '哈'],
    wrongHintWhenPickingCorrect: '這張牌說得對喔！左邊都是口字旁，找說錯的那張！',
  },
  {
    id: 'l07-silly-punct',
    evidenceKind: 'question-punct',
    evidenceCaption: '發問句子後面放什麼？',
    sillyStatement: '「你開心嗎」後面要用驚嘆號「！」',
    correctStatement: '「你開心嗎」是在發問，後面要用問號「？」',
    wrongHintWhenPickingCorrect: '這張牌說得對喔！發問句用問號，再找說錯的那張！',
  },
  {
    id: 'l07-silly-echo',
    evidenceKind: 'echo-cause',
    evidenceCaption: '山谷為什麼傳回一樣的話？',
    sillyStatement: '山谷傳回一樣的話，是對面有人躲著學我',
    correctStatement: '山谷傳回一樣的話，是聲音撞山壁的回音',
    wrongHintWhenPickingCorrect: '這張牌說得對喔！聲音撞山壁彈回來才是回音，找錯牌！',
  },
  {
    id: 'l07-silly-ma-right',
    evidenceKind: 'ma-tone',
    evidenceCaption: '看看這個字的左右部件',
    sillyStatement: '「你開心嗎」的「嗎」右邊是「合」',
    correctStatement: '「你開心嗎」的「嗎」右邊是「馬」',
    plainChars: ['嗎'],
    wrongHintWhenPickingCorrect: '這張牌說得對喔！右邊藏著馬，找說錯的那張！',
  },
  {
    id: 'l07-silly-jiao-ha-tone',
    evidenceKind: 'mouth-sound',
    evidenceCaption: '比一比兩張字卡聲調',
    sillyStatement: '「叫」和「哈」都念四聲 ˋ 結尾',
    correctStatement: '「叫」念四聲 ㄐㄧㄠˋ，「哈」念一聲 ㄏㄚ',
    plainChars: ['叫', '哈'],
    wrongHintWhenPickingCorrect: '這張牌念對了喔！找把聲調說錯的那張山谷牌！',
  },
  {
    id: 'l07-silly-shout-punct',
    evidenceKind: 'question-punct',
    evidenceCaption: '大叫和發問的標點不同',
    sillyStatement: '對山谷大叫「你好」是在發問，要用問號「？」',
    correctStatement: '對山谷大叫「你好」是熱情喊話，要用驚嘆號「！」',
    wrongHintWhenPickingCorrect: '這張牌說得對喔！熱情大叫用驚嘆號，找錯牌！',
  },
  {
    id: 'l07-silly-echo-repeat',
    evidenceKind: 'echo-cause',
    evidenceCaption: '看看山谷彈回來的聲波',
    sillyStatement: '我對山谷大叫「你好！」，回音會改回「再見！」',
    correctStatement: '我對山谷大叫「你好！」，回音會照樣彈回「你好！」',
    wrongHintWhenPickingCorrect: '這張牌說得對喔！回音會重複一樣的話，找錯牌！',
  },
] as const;

export type L07StoryStepVisualId =
  | 'climb-mountain'
  | 'shout-hello'
  | 'laugh-together'
  | 'echo-call'
  | 'wave-bounce'
  | 'find-echo'
  | 'friends-climb'
  | 'valley-ask'
  | 'echo-laugh';

export interface L07OrderStepSpec {
  id: string;
  orderIndex: 0 | 1 | 2;
  label: string;
  visualId: L07StoryStepVisualId;
}

export interface L07OrderSetSpec {
  id: string;
  promptText: string;
  steps: readonly [L07OrderStepSpec, L07OrderStepSpec, L07OrderStepSpec];
  wrongHint: string;
}

export const L07_STAGE5_ORDER_SETS: readonly L07OrderSetSpec[] = [
  {
    id: 'l07-order-text',
    promptText: '照課文故事順序，排排看小探險家在山谷發生什麼事！',
    steps: [
      { id: 't0', orderIndex: 0, label: '爬上高山，來到山谷。', visualId: 'climb-mountain' },
      {
        id: 't1',
        orderIndex: 1,
        label: '我大叫「你好！」有人回「你好！」',
        visualId: 'shout-hello',
      },
      {
        id: 't2',
        orderIndex: 2,
        label: '我笑，他也笑，我們一起哈哈大笑。',
        visualId: 'laugh-together',
      },
    ],
    wrongHint: '先爬上高山到山谷，再大叫你好，最後一起哈哈大笑喔！',
  },
  {
    id: 'l07-order-secret',
    promptText: '照聲音彈回來的順序，排排看回音的秘密！',
    steps: [
      { id: 's0', orderIndex: 0, label: '對著山谷大喊一聲「你好！」', visualId: 'echo-call' },
      { id: 's1', orderIndex: 1, label: '聲音飛到山壁，又彈回來。', visualId: 'wave-bounce' },
      { id: 's2', orderIndex: 2, label: '原來不是別人，是自己的回音！', visualId: 'find-echo' },
    ],
    wrongHint: '要先大喊出聲音，聲音才會撞到山壁彈回來喔！',
  },
  {
    id: 'l07-order-play',
    promptText: '照山谷遊玩的先後順序，幫三張卡片排排隊！',
    steps: [
      { id: 'p0', orderIndex: 0, label: '我和好朋友一起爬上高山。', visualId: 'friends-climb' },
      { id: 'p1', orderIndex: 1, label: '來到山谷問：「你開心嗎？」', visualId: 'valley-ask' },
      { id: 'p2', orderIndex: 2, label: '聽到回音，我們一起哈哈大笑。', visualId: 'echo-laugh' },
    ],
    wrongHint: '先爬上高山，再來到山谷發問，最後聽到回音哈哈大笑喔！',
  },
  {
    id: 'l07-order-family-hike',
    promptText: '週末全家爬山聽回音，怎麼依序發生？',
    steps: [
      { id: 'f0', orderIndex: 0, label: '週末我和家人一起爬上翠綠高山。', visualId: 'friends-climb' },
      { id: 'f1', orderIndex: 1, label: '站在山谷對著山壁大叫「你好！」', visualId: 'shout-hello' },
      { id: 'f2', orderIndex: 2, label: '聽見回音也說你好，大家哈哈大笑。', visualId: 'laugh-together' },
    ],
    wrongHint: '先爬上高山，再對山壁大叫，最後聽見回音大笑喔！',
  },
  {
    id: 'l07-order-sound-lab',
    promptText: '山谷聲波小實驗，順序怎麼排？',
    steps: [
      { id: 'b0', orderIndex: 0, label: '雙手圍嘴對遠方喊出一聲問候。', visualId: 'echo-call' },
      { id: 'b1', orderIndex: 1, label: '聲音飛過去撞到石壁，立刻反彈回來。', visualId: 'wave-bounce' },
      { id: 'b2', orderIndex: 2, label: '原來沒有人躲著，是自己的回音！', visualId: 'find-echo' },
    ],
    wrongHint: '要先喊出問候，聲音撞石壁反彈，才發現是回音喔！',
  },
  {
    id: 'l07-order-greet-valley',
    promptText: '和好朋友在山谷打招呼，先後順序是？',
    steps: [
      { id: 'g0', orderIndex: 0, label: '大家一起爬上高山，走到山谷。', visualId: 'climb-mountain' },
      { id: 'g1', orderIndex: 1, label: '大聲對山谷問：「你開心嗎？」', visualId: 'valley-ask' },
      { id: 'g2', orderIndex: 2, label: '聽到回音也問好，大家開心大笑。', visualId: 'echo-laugh' },
    ],
    wrongHint: '先爬上山到山谷，再大聲發問，最後聽見回音大笑喔！',
  },
] as const;

export type L07Stage5Challenge =
  | {
      kind: 'two-question-guess';
      id: string;
      promptText: string;
      candidates: readonly [L07GuessCandidate, L07GuessCandidate, L07GuessCandidate, L07GuessCandidate];
      targetId: string;
    }
  | {
      kind: 'silly-assistant';
      id: string;
      promptText: string;
      evidenceKind: L07SillyEvidenceKind;
      evidenceCaption: string;
      cards: readonly [SillyAssistantCard, SillyAssistantCard];
    }
  | {
      kind: 'three-step-order';
      id: string;
      promptText: string;
      items: readonly [L07OrderStepSpec, L07OrderStepSpec, L07OrderStepSpec];
      wrongHint: string;
    };

export function generateL07Stage5Round(rng: () => number = Math.random): L07Stage5Challenge[] {
  // 1. TwoQuestionGuessGame (4 disjoint quadrants -> 80/80 guaranteed unique lock + cooldown)
  const c1 = pickWithCooldown(
    'm1l07:s5:q1',
    L07_QUADRANT_CHARS.q1LeftRightFourth,
    1,
    (ch) => ch,
    rng,
  )[0];
  const c2 = pickWithCooldown(
    'm1l07:s5:q2',
    L07_QUADRANT_CHARS.q2LeftRightNotFourth,
    1,
    (ch) => ch,
    rng,
  )[0];
  const c3 = L07_QUADRANT_CHARS.q3NotLeftRightFourth[0];
  const c4 = pickWithCooldown(
    'm1l07:s5:q4',
    L07_QUADRANT_CHARS.q4NotLeftRightNotFourth,
    1,
    (ch) => ch,
    rng,
  )[0];

  const rawQuartet = shuffleArray(
    [
      { char: c1, isLeftRight: true, isFourthTone: true },
      { char: c2, isLeftRight: true, isFourthTone: false },
      { char: c3, isLeftRight: false, isFourthTone: true },
      { char: c4, isLeftRight: false, isFourthTone: false },
    ],
    rng,
  );
  const tags = ['甲卡', '乙卡', '丙卡', '丁卡'] as const;
  const candidates: [L07GuessCandidate, L07GuessCandidate, L07GuessCandidate, L07GuessCandidate] = [
    { id: `l07-cand-0-${rawQuartet[0].char}`, cardTag: tags[0], ...rawQuartet[0] },
    { id: `l07-cand-1-${rawQuartet[1].char}`, cardTag: tags[1], ...rawQuartet[1] },
    { id: `l07-cand-2-${rawQuartet[2].char}`, cardTag: tags[2], ...rawQuartet[2] },
    { id: `l07-cand-3-${rawQuartet[3].char}`, cardTag: tags[3], ...rawQuartet[3] },
  ];
  const target = pickWithCooldown('m1l07:s5:twoq-target', candidates, 1, (c) => c.char, rng)[0];

  // 2. SillyAssistantCourtGame (neutral tags 山谷牌 A / 山谷牌 B, exact SillyAssistantCard shape)
  const sillySpec = pickWithCooldown(
    'm1l07:s5:silly',
    L07_STAGE5_SILLY_POOL,
    1,
    (spec) => spec.id,
    rng,
  )[0];
  const sillyFirst = rng() < 0.5;
  const sillyCard: SillyAssistantCard = {
    id: `${sillySpec.id}-silly`,
    neutralTag: sillyFirst ? '山谷牌 A' : '山谷牌 B',
    statement: sillySpec.sillyStatement,
    plainTargetChars: sillySpec.plainChars,
    isSilly: true,
    wrongHint: sillySpec.wrongHintWhenPickingCorrect,
    misconceptionOnWrong: 'l07_thinking_logic_mix',
  };
  const truthfulCard: SillyAssistantCard = {
    id: `${sillySpec.id}-truth`,
    neutralTag: sillyFirst ? '山谷牌 B' : '山谷牌 A',
    statement: sillySpec.correctStatement,
    plainTargetChars: sillySpec.plainChars,
    isSilly: false,
    wrongHint: sillySpec.wrongHintWhenPickingCorrect,
    misconceptionOnWrong: 'l07_thinking_logic_mix',
  };
  const cards: [SillyAssistantCard, SillyAssistantCard] = sillyFirst
    ? [sillyCard, truthfulCard]
    : [truthfulCard, sillyCard];

  // 3. ThreeStepOrderGame (strictly deranged 3-step story sequence)
  const orderSpec = pickWithCooldown(
    'm1l07:s5:order',
    L07_STAGE5_ORDER_SETS,
    1,
    (spec) => spec.id,
    rng,
  )[0];
  const derangedSteps = shuffleThreeDeranged(orderSpec.steps, rng);

  return [
    {
      kind: 'two-question-guess',
      id: `l07-guess-${target.char}`,
      promptText: '問兩題，找出山谷藏起來的是哪張生字卡！',
      candidates,
      targetId: target.id,
    },
    {
      kind: 'silly-assistant',
      id: sillySpec.id,
      promptText: '誰說錯了？點出迷糊小助手的那張山谷牌！',
      evidenceKind: sillySpec.evidenceKind,
      evidenceCaption: sillySpec.evidenceCaption,
      cards,
    },
    {
      kind: 'three-step-order',
      id: orderSpec.id,
      promptText: orderSpec.promptText,
      items: derangedSteps,
      wrongHint: orderSpec.wrongHint,
    },
  ];
}
