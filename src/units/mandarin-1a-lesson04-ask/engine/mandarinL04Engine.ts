/**
 * Pure TypeScript Curriculum Engine for Hanlin Grade 1 Mandarin 1A Lesson 4 《請問》
 * (ZERO React imports; 100% deterministic-compatible via injectable `rng`).
 *
 * Official 13 curriculum characters: 請、問、草、天、有、多、高、星、少、太、了、水、去
 * - Stage 1 【星空讀音偵察站】: 4 balanced groups (3+3+3+4 = 13 chars), anti-spoiler plain cards
 * - Stage 2 【跨課形近字放大鏡】: 8 cross-lesson look-alike & top-bottom specs (guaranteed 4-group mix)
 * - Stage 3 【星空問句泡泡配對】: 6 starry/morning scenes -> polite question bubbles
 * - Stage 4 【問號句號與禮貌排句】: 2 punct/fill + 2 strictly-deranged 3-card sentence ordering
 * - Stage 5 【星空思維挑戰室】: 4-quadrant TwoQuestionGuess (224/224 unique lock, PR #9 aligned),
 *   4 neutral-tag SillyAssistant pairs, and 3 chronological 3-step order sets.
 */
import type { MandarinL04MisconceptionCode } from '../../../types/learning';
import type { SillyAssistantCard } from '../../../types/thinking';
import { pickWithCooldown } from '../../../utils/recentQuestionPool';

export type Lesson04Char =
  | '請'
  | '問'
  | '草'
  | '天'
  | '有'
  | '多'
  | '高'
  | '星'
  | '少'
  | '太'
  | '了'
  | '水'
  | '去';

export const LESSON04_ALL_CHARS: readonly Lesson04Char[] = [
  '請',
  '問',
  '草',
  '天',
  '有',
  '多',
  '高',
  '星',
  '少',
  '太',
  '了',
  '水',
  '去',
] as const;

export type RngFn = () => number;

function shuffleWithRng<T>(items: readonly T[], rng: RngFn): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickOne<T>(items: readonly T[], rng: RngFn): T {
  return items[Math.floor(rng() * items.length)];
}

/**
 * Guarantees a strict derangement of 3 items so shuffled cards NEVER equal [0, 1, 2].
 */
function derangeThree<T extends { orderIndex: number }>(items: readonly [T, T, T], rng: RngFn): [T, T, T] {
  const permutations: ReadonlyArray<readonly [number, number, number]> = [
    [1, 2, 0],
    [2, 0, 1],
    [1, 0, 2],
    [0, 2, 1],
    [2, 1, 0],
  ];
  const chosen = pickOne(permutations, rng);
  return [items[chosen[0]], items[chosen[1]], items[chosen[2]]];
}

// ============================================================================
// STAGE 1: 【星空讀音偵察站】 (13 chars in 4 balanced groups: 3+3+3+4)
// ============================================================================

export interface L04Stage1CharSpec {
  id: string;
  char: Lesson04Char;
  group: 1 | 2 | 3 | 4;
  promptText: string;
  /** Characters inside promptText rendered in `.font-parent-plain` to prevent Zhuyin spoilers */
  plainTargetChars?: readonly string[];
  correctZhuyin: string;
  distractors: readonly [string, string];
  /** Gentle amber hint (<= 30 Chinese chars, strictly ZERO mention of `char`) */
  wrongHint: string;
  successNote: string;
}

export interface L04Stage1Option {
  id: string;
  zhuyin: string;
  isCorrect: boolean;
}

export interface L04Stage1Question {
  id: string;
  char: Lesson04Char;
  promptText: string;
  plainTargetChars?: readonly string[];
  options: readonly [L04Stage1Option, L04Stage1Option, L04Stage1Option];
  wrongHint: string;
  successNote: string;
  misconceptionOnWrong: MandarinL04MisconceptionCode;
}

export const L04_STAGE1_CHAR_BANK: readonly L04Stage1CharSpec[] = [
  // Group 1 (3 chars): 請、問、了
  {
    id: 'l04-s1-qing',
    char: '請',
    group: 1,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄑㄧㄥˇ',
    distractors: ['ㄑㄧㄥˋ', 'ㄐㄧㄥˇ'],
    wrongHint: '聲母是 ㄑ，三聲要往下再往上彎喔！',
    successNote: '答對了！禮貌發問說「請問」的「請」念 ㄑㄧㄥˇ！',
  },
  {
    id: 'l04-s1-wen',
    char: '問',
    group: 1,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄨㄣˋ',
    distractors: ['ㄨㄣˇ', 'ㄇㄣˊ'],
    wrongHint: '門裡面藏一個「口」，四聲念短又有力喔！',
    successNote: '答對了！開口打聽事情的「問」念 ㄨㄣˋ！',
  },
  {
    id: 'l04-s1-le',
    char: '了',
    group: 1,
    promptText: '「出來了」的「了」怎麼念？',
    plainTargetChars: ['了'],
    correctZhuyin: 'ㄌㄜ˙',
    distractors: ['ㄌㄧㄠˇ', 'ㄌㄜˋ'],
    wrongHint: '放在句子後面念輕聲，短短輕輕的喔！',
    successNote: '答對了！「太陽出來了」的「了」念輕聲 ㄌㄜ˙！',
  },
  // Group 2 (3 chars): 草、天、高
  {
    id: 'l04-s1-cao',
    char: '草',
    group: 2,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄘㄠˇ',
    distractors: ['ㄔㄠˇ', 'ㄘㄠˋ'],
    wrongHint: '平舌音 ㄘ 拼 ㄠ，念三聲喔！',
    successNote: '答對了！綠油油小芽的「草」念 ㄘㄠˇ！',
  },
  {
    id: 'l04-s1-tian',
    char: '天',
    group: 2,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄊㄧㄢ',
    distractors: ['ㄊㄧㄢˊ', 'ㄉㄧㄢ'],
    wrongHint: '聲母是送氣的 ㄊ，念平平的一聲喔！',
    successNote: '答對了！寬廣天空的「天」念 ㄊㄧㄢ！',
  },
  {
    id: 'l04-s1-gao',
    char: '高',
    group: 2,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄍㄠ',
    distractors: ['ㄎㄠ', 'ㄍㄠˇ'],
    wrongHint: '聲母是不送氣的 ㄍ，念平平的一聲喔！',
    successNote: '答對了！山峰往上伸展的「高」念 ㄍㄠ！',
  },
  // Group 3 (3 chars): 有、多、少
  {
    id: 'l04-s1-you',
    char: '有',
    group: 3,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄧㄡˇ',
    distractors: ['ㄧㄡˋ', 'ㄧㄡ'],
    wrongHint: 'ㄧ 拼 ㄡ，念往下再上揚的三聲喔！',
    successNote: '答對了！「有多大」的「有」念 ㄧㄡˇ！',
  },
  {
    id: 'l04-s1-duo',
    char: '多',
    group: 3,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄉㄨㄛ',
    distractors: ['ㄉㄨㄛˇ', 'ㄊㄨㄛ'],
    wrongHint: '聲母是不送氣的 ㄉ，念平平的一聲喔！',
    successNote: '答對了！好多星星的「多」念 ㄉㄨㄛ！',
  },
  {
    id: 'l04-s1-shao',
    char: '少',
    group: 3,
    promptText: '「多少」的「少」怎麼念？',
    plainTargetChars: ['少'],
    correctZhuyin: 'ㄕㄠˇ',
    distractors: ['ㄙㄠˇ', 'ㄕㄠˋ'],
    wrongHint: '翹舌音 ㄕ 拼 ㄠ，這裡念三聲喔！',
    successNote: '答對了！「星星有多少」的「少」念 ㄕㄠˇ！',
  },
  // Group 4 (4 chars): 星、太、水、去
  {
    id: 'l04-s1-xing',
    char: '星',
    group: 4,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄒㄧㄥ',
    distractors: ['ㄒㄧㄣ', 'ㄒㄧㄥˊ'],
    wrongHint: '後鼻音 ㄥ 拼 ㄒㄧ，念平平的一聲喔！',
    successNote: '答對了！夜空閃亮的「星」念 ㄒㄧㄥ！',
  },
  {
    id: 'l04-s1-tai',
    char: '太',
    group: 4,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄊㄞˋ',
    distractors: ['ㄉㄞˋ', 'ㄊㄞˇ'],
    wrongHint: '聲母是送氣的 ㄊ，念乾脆的四聲喔！',
    successNote: '答對了！溫暖太陽的「太」念 ㄊㄞˋ！',
  },
  {
    id: 'l04-s1-shui',
    char: '水',
    group: 4,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄕㄨㄟˇ',
    distractors: ['ㄙㄨㄟˇ', 'ㄕㄨㄟˋ'],
    wrongHint: '翹舌音 ㄕ 拼 ㄨㄟ，念三聲喔！',
    successNote: '答對了！亮晶晶小水珠的「水」念 ㄕㄨㄟˇ！',
  },
  {
    id: 'l04-s1-qu',
    char: '去',
    group: 4,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄑㄩˋ',
    distractors: ['ㄑㄩˇ', 'ㄐㄩˋ'],
    wrongHint: '聲母是送氣的 ㄑ，念乾脆的四聲喔！',
    successNote: '答對了！「跑哪去」的「去」念 ㄑㄩˋ！',
  },
] as const;

export function generateL04Stage1Round(rng: RngFn = Math.random): L04Stage1Question[] {
  const g1 = pickWithCooldown(
    'm1l04:s1:g1',
    L04_STAGE1_CHAR_BANK.filter((s) => s.group === 1),
    1,
    (s) => s.char,
    rng,
  )[0];
  const g2 = pickWithCooldown(
    'm1l04:s1:g2',
    L04_STAGE1_CHAR_BANK.filter((s) => s.group === 2),
    1,
    (s) => s.char,
    rng,
  )[0];
  const g3 = pickWithCooldown(
    'm1l04:s1:g3',
    L04_STAGE1_CHAR_BANK.filter((s) => s.group === 3),
    1,
    (s) => s.char,
    rng,
  )[0];
  const g4 = pickWithCooldown(
    'm1l04:s1:g4',
    L04_STAGE1_CHAR_BANK.filter((s) => s.group === 4),
    1,
    (s) => s.char,
    rng,
  )[0];

  const selected = shuffleWithRng([g1, g2, g3, g4], rng);
  return selected.map((spec) => {
    const rawOpts: L04Stage1Option[] = [
      { id: `${spec.id}-correct`, zhuyin: spec.correctZhuyin, isCorrect: true },
      { id: `${spec.id}-d1`, zhuyin: spec.distractors[0], isCorrect: false },
      { id: `${spec.id}-d2`, zhuyin: spec.distractors[1], isCorrect: false },
    ];
    const shuffled = shuffleWithRng(rawOpts, rng);
    return {
      id: spec.id,
      char: spec.char,
      promptText: spec.promptText,
      plainTargetChars: spec.plainTargetChars,
      options: [shuffled[0], shuffled[1], shuffled[2]] as const,
      wrongHint: spec.wrongHint,
      successNote: spec.successNote,
      misconceptionOnWrong: 'l04_neutral_le_tone_mix',
    };
  });
}

// ============================================================================
// STAGE 2: 【跨課形近字放大鏡】 (LookAlikeMagnifierCard, 8 specs -> 4 per round)
// ============================================================================

export type L04LookAlikeVisualId =
  | 'da-add-dot'
  | 'da-add-bar'
  | 'xiao-add-pie'
  | 'men-add-kou'
  | 'remove-dot-bar-da'
  | 'remove-pie-xiao'
  | 'leaves-above-zao'
  | 'ri-above-sheng';

export type L04LookAlikeGroup = 'da-tai-tian' | 'xiao-shao' | 'wen-men' | 'top-bottom';

export interface L04LookAlikeSpec {
  id: string;
  group: L04LookAlikeGroup;
  visualId: L04LookAlikeVisualId;
  promptText: string;
  /** Characters inside promptText isolated in plain font */
  plainTargetChars?: readonly string[];
  answerChar: string;
  /** Plain-font clue label on left of post-solve comparison (e.g. `大`) */
  compareBase: string;
  distractors: readonly [string, string];
  /** Gentle amber hint (<= 30 Chinese chars, strictly ZERO mention of `answerChar`) */
  wrongHint: string;
  revealSuccessText: string;
}

export interface L04Stage2Option {
  id: string;
  char: string;
  isCorrect: boolean;
}

export interface L04Stage2Question {
  id: string;
  group: L04LookAlikeGroup;
  visualId: L04LookAlikeVisualId;
  promptText: string;
  plainTargetChars?: readonly string[];
  answerChar: string;
  compareBase: string;
  options: readonly [L04Stage2Option, L04Stage2Option, L04Stage2Option];
  wrongHint: string;
  revealSuccessText: string;
  misconceptionOnWrong: MandarinL04MisconceptionCode;
}

export const L04_STAGE2_LOOKALIKE_BANK: readonly L04LookAlikeSpec[] = [
  {
    id: 'l04-s2-da-dot-tai',
    group: 'da-tai-tian',
    visualId: 'da-add-dot',
    promptText: '「大」的下面多一點，變成哪個字？',
    plainTargetChars: ['大'],
    answerChar: '太',
    compareBase: '大',
    distractors: ['天', '大'],
    wrongHint: '看放大鏡下面多出的那一點，藏在兩腿中間喔！',
    revealSuccessText: '比對成功！「大」下面多一點就是「太」！',
  },
  {
    id: 'l04-s2-da-bar-tian',
    group: 'da-tai-tian',
    visualId: 'da-add-bar',
    promptText: '「大」的上面多一橫，變成哪個字？',
    plainTargetChars: ['大'],
    answerChar: '天',
    compareBase: '大',
    distractors: ['太', '大'],
    wrongHint: '看放大鏡頭頂多出的一橫，變成兩條橫線喔！',
    revealSuccessText: '比對成功！「大」上面多一橫就是「天」！',
  },
  {
    id: 'l04-s2-xiao-pie-shao',
    group: 'xiao-shao',
    visualId: 'xiao-add-pie',
    promptText: '「小」的下面加一撇，變成哪個字？',
    plainTargetChars: ['小'],
    answerChar: '少',
    compareBase: '小',
    distractors: ['小', '水'],
    wrongHint: '看放大鏡右下往左滑出的長撇，代表不多喔！',
    revealSuccessText: '比對成功！「小」下面加一撇就是「少」！',
  },
  {
    id: 'l04-s2-men-kou-wen',
    group: 'wen-men',
    visualId: 'men-add-kou',
    promptText: '「門」裡面放個「口」，變成哪個字？',
    plainTargetChars: ['門', '口'],
    answerChar: '問',
    compareBase: '門',
    distractors: ['們', '開'],
    wrongHint: '要開口打聽事情，找門裡藏著口的那張字卡！',
    revealSuccessText: '比對成功！「門」裡面放「口」就是「問」！',
  },
  {
    id: 'l04-s2-plain-da',
    group: 'da-tai-tian',
    visualId: 'remove-dot-bar-da',
    promptText: '沒有加點也沒有加橫，原本的字是？',
    answerChar: '大',
    compareBase: '太・天',
    distractors: ['太', '天'],
    wrongHint: '把上面的橫線和下面的點拿掉，剩最單純的字喔！',
    revealSuccessText: '比對成功！去掉點與橫，就是原本的「大」！',
  },
  {
    id: 'l04-s2-plain-xiao',
    group: 'xiao-shao',
    visualId: 'remove-pie-xiao',
    promptText: '沒有那一長撇，代表迷你的字是？',
    answerChar: '小',
    compareBase: '少',
    distractors: ['少', '星'],
    wrongHint: '把底下的長撇拿走，只留中間一豎和兩點喔！',
    revealSuccessText: '比對成功！去掉長撇就是迷你的「小」！',
  },
  {
    id: 'l04-s2-leaves-zao-cao',
    group: 'top-bottom',
    visualId: 'leaves-above-zao',
    promptText: '上面有兩片綠葉，下面放「早」，是哪個字？',
    plainTargetChars: ['早'],
    answerChar: '草',
    compareBase: '早',
    distractors: ['星', '高'],
    wrongHint: '頭頂有兩片綠芽葉，下面配一個早字喔！',
    revealSuccessText: '比對成功！綠葉芽頭下面放「早」就是「草」！',
  },
  {
    id: 'l04-s2-ri-sheng-xing',
    group: 'top-bottom',
    visualId: 'ri-above-sheng',
    promptText: '「日」下面放「生」，是哪個字？',
    plainTargetChars: ['日', '生'],
    answerChar: '星',
    compareBase: '日＋生',
    distractors: ['草', '天'],
    wrongHint: '上面是發亮的「日」，下面放「生」會閃亮喔！',
    revealSuccessText: '比對成功！「日」下面放「生」就是閃亮的「星」！',
  },
] as const;

export function generateL04Stage2Round(rng: RngFn = Math.random): L04Stage2Question[] {
  const gDa = pickWithCooldown(
    'm1l04:s2:da-tai-tian',
    L04_STAGE2_LOOKALIKE_BANK.filter((s) => s.group === 'da-tai-tian'),
    1,
    (s) => s.id,
    rng,
  )[0];
  const gXiao = pickWithCooldown(
    'm1l04:s2:xiao-shao',
    L04_STAGE2_LOOKALIKE_BANK.filter((s) => s.group === 'xiao-shao'),
    1,
    (s) => s.id,
    rng,
  )[0];
  const gWen = pickWithCooldown(
    'm1l04:s2:wen-men',
    L04_STAGE2_LOOKALIKE_BANK.filter((s) => s.group === 'wen-men'),
    1,
    (s) => s.id,
    rng,
  )[0];
  const gTopBottom = pickWithCooldown(
    'm1l04:s2:top-bottom',
    L04_STAGE2_LOOKALIKE_BANK.filter((s) => s.group === 'top-bottom'),
    1,
    (s) => s.id,
    rng,
  )[0];

  const selected = shuffleWithRng([gDa, gXiao, gWen, gTopBottom], rng);
  return selected.map((spec) => {
    const rawOpts: L04Stage2Option[] = [
      { id: `${spec.id}-correct`, char: spec.answerChar, isCorrect: true },
      { id: `${spec.id}-d1`, char: spec.distractors[0], isCorrect: false },
      { id: `${spec.id}-d2`, char: spec.distractors[1], isCorrect: false },
    ];
    const shuffled = shuffleWithRng(rawOpts, rng);
    return {
      id: spec.id,
      group: spec.group,
      visualId: spec.visualId,
      promptText: spec.promptText,
      plainTargetChars: spec.plainTargetChars,
      answerChar: spec.answerChar,
      compareBase: spec.compareBase,
      options: [shuffled[0], shuffled[1], shuffled[2]] as const,
      wrongHint: spec.wrongHint,
      revealSuccessText: spec.revealSuccessText,
      misconceptionOnWrong: 'l04_lookalike_stroke_mix',
    };
  });
}

// ============================================================================
// STAGE 3: 【星空問句泡泡配對】 (StarryQuestionScene, 6 scenes -> 4 per round)
// ============================================================================

export type L04StarrySceneId =
  | 'big_sky'
  | 'tall_mountain'
  | 'many_stars'
  | 'sunrise_dew'
  | 'ask_polite'
  | 'high_sky_reply';

export interface L04Stage3SceneSpec {
  id: string;
  sceneId: L04StarrySceneId;
  promptText: string;
  correctBubble: string;
  distractors: readonly [string, string];
  wrongHint: string;
  successNote: string;
}

export interface L04Stage3Option {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface L04Stage3Question {
  id: string;
  sceneId: L04StarrySceneId;
  promptText: string;
  correctBubble: string;
  options: readonly [L04Stage3Option, L04Stage3Option, L04Stage3Option];
  wrongHint: string;
  successNote: string;
  misconceptionOnWrong: MandarinL04MisconceptionCode;
}

export const L04_STAGE3_SCENE_BANK: readonly L04Stage3SceneSpec[] = [
  {
    id: 'l04-s3-big-sky',
    sceneId: 'big_sky',
    promptText: '望著寬廣天空，選最適合的問句！',
    correctBubble: '天有多大？',
    distractors: ['山有多高？', '星星有多少？'],
    wrongHint: '圖裡是寬廣無邊的藍天，問天空有多大喔！',
    successNote: '泡泡填好了！望著寬廣藍天問「天有多大？」！',
  },
  {
    id: 'l04-s3-tall-mountain',
    sceneId: 'tall_mountain',
    promptText: '看著高聳大山，選最適合的問句！',
    correctBubble: '山有多高？',
    distractors: ['天有多大？', '小水珠跑哪去？'],
    wrongHint: '圖裡是高高的山峰，想想怎麼問山有多高喔！',
    successNote: '泡泡填好了！仰望高山問「山有多高？」！',
  },
  {
    id: 'l04-s3-many-stars',
    sceneId: 'many_stars',
    promptText: '滿天一閃一閃，選最適合的問句！',
    correctBubble: '星星有多少？',
    distractors: ['天有多大？', '山有多高？'],
    wrongHint: '夜空裡數不清的星星發亮，問數量有多少喔！',
    successNote: '泡泡填好了！看著滿天星光問「星星有多少？」！',
  },
  {
    id: 'l04-s3-sunrise-dew',
    sceneId: 'sunrise_dew',
    promptText: '太陽出來露珠不見了，怎麼問？',
    correctBubble: '小水珠跑哪去？',
    distractors: ['星星有多少？', '山有多高？'],
    wrongHint: '太陽升起來後，草葉上的小水珠不見囉！',
    successNote: '泡泡填好了！好奇發問「小水珠跑哪去？」！',
  },
  {
    id: 'l04-s3-ask-polite',
    sceneId: 'ask_polite',
    promptText: '想禮貌向小草打聽事情，先說什麼？',
    correctBubble: '小草，請問你，',
    distractors: ['山有多高？', '太陽出來了，'],
    wrongHint: '發問前先禮貌叫名字，再說「請問你」喔！',
    successNote: '好有禮貌！先說「小草，請問你，」再發問！',
  },
  {
    id: 'l04-s3-high-sky-reply',
    sceneId: 'high_sky_reply',
    promptText: '「有多少」是在問什麼呢？',
    correctBubble: '數一數有幾個',
    distractors: ['有多麼高', '跑到哪裡去'],
    wrongHint: '看到「多少」兩個字，是要數一數有幾個喔！',
    successNote: '答對了！「有多少」就是在問數一數有幾個！',
  },
  {
    id: 'l04-s3-big-sky-2',
    sceneId: 'big_sky',
    promptText: '想向小草打聽天空有多寬廣，怎麼問？',
    correctBubble: '請問天有多大？',
    distractors: ['請問山有多高？', '請問星星有多少？'],
    wrongHint: '看看寬廣無邊的藍天，禮貌地問天空有多大喔！',
    successNote: '泡泡填好了！望著寬廣藍天禮貌問「請問天有多大？」',
  },
  {
    id: 'l04-s3-tall-mountain-2',
    sceneId: 'tall_mountain',
    promptText: '高山高得直衝雲端，想問高度要說什麼？',
    correctBubble: '請問山有多高？',
    distractors: ['請問天有多大？', '請問水珠去哪？'],
    wrongHint: '圖裡高聳入雲的是大山，要問山的高度喔！',
    successNote: '泡泡填好了！仰望高山禮貌問「請問山有多高？」',
  },
  {
    id: 'l04-s3-many-stars-2',
    sceneId: 'many_stars',
    promptText: '夜空星星亮晶晶數不完，怎麼向小草問？',
    correctBubble: '請問星星有多少？',
    distractors: ['請問山有多高？', '請問天有多大？'],
    wrongHint: '夜空裡閃閃發亮數不清的是星星，要問有多少喔！',
    successNote: '泡泡填好了！仰望星空問「請問星星有多少？」',
  },
  {
    id: 'l04-s3-sunrise-dew-2',
    sceneId: 'sunrise_dew',
    promptText: '太陽升起後草葉乾了，好奇怎麼問？',
    correctBubble: '露珠跑哪去了？',
    distractors: ['星星出來了嗎？', '大山有多高？'],
    wrongHint: '早上太陽出來，草葉上亮晶晶的水珠不見囉！',
    successNote: '泡泡填好了！好奇發問「露珠跑哪去了？」！',
  },
  {
    id: 'l04-s3-ask-polite-2',
    sceneId: 'ask_polite',
    promptText: '向小草打聽問題前，怎麼開口最有禮貌？',
    correctBubble: '小草，小草，請問你，',
    distractors: ['快點告訴我！', '太陽出來了。'],
    wrongHint: '發問前先親切叫小草，再說「請問你」最禮貌喔！',
    successNote: '好有禮貌！先說「小草，小草，請問你，」再發問！',
  },
  {
    id: 'l04-s3-high-sky-reply-2',
    sceneId: 'high_sky_reply',
    promptText: '「有多高」是在向小草打聽什麼呢？',
    correctBubble: '從地面到山頂的高度',
    distractors: ['星星有幾顆', '水珠跑到哪裡'],
    wrongHint: '看到「多高」兩個字，是要比比看有多麼高喔！',
    successNote: '答對了！「有多高」就是在問從地面到山頂的高度！',
  },
] as const;

const L04_ALL_STAGE3_SCENES: readonly L04StarrySceneId[] = [
  'big_sky',
  'tall_mountain',
  'many_stars',
  'sunrise_dew',
  'ask_polite',
  'high_sky_reply',
] as const;

export function generateL04Stage3Round(rng: RngFn = Math.random): L04Stage3Question[] {
  const pickedScenes = pickWithCooldown(
    'm1l04:s3:scenes',
    L04_ALL_STAGE3_SCENES,
    4,
    (sceneId) => sceneId,
    rng,
  );
  const selected = pickedScenes.map((sceneId) => {
    const variants = L04_STAGE3_SCENE_BANK.filter((spec) => spec.sceneId === sceneId);
    return pickWithCooldown(`m1l04:s3:scene:${sceneId}`, variants, 1, (spec) => spec.id, rng)[0];
  });
  return selected.map((spec) => {
    const rawOpts: L04Stage3Option[] = [
      { id: `${spec.id}-correct`, text: spec.correctBubble, isCorrect: true },
      { id: `${spec.id}-d1`, text: spec.distractors[0], isCorrect: false },
      { id: `${spec.id}-d2`, text: spec.distractors[1], isCorrect: false },
    ];
    const shuffled = shuffleWithRng(rawOpts, rng);
    return {
      id: spec.id,
      sceneId: spec.sceneId,
      promptText: spec.promptText,
      correctBubble: spec.correctBubble,
      options: [shuffled[0], shuffled[1], shuffled[2]] as const,
      wrongHint: spec.wrongHint,
      successNote: spec.successNote,
      misconceptionOnWrong: 'l04_question_scene_mix',
    };
  });
}

// ============================================================================
// STAGE 4: 【問號句號與禮貌排句】 (2 punct-fill + 2 sentence-order interleaved)
// ============================================================================

export interface L04PunctFillSpec {
  id: string;
  promptText: string;
  sentenceDisplay: string;
  correctChoice: string;
  distractors: readonly [string, string];
  wrongHint: string;
  successNote: string;
}

export interface L04PunctFillOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

export interface L04Stage4PunctFillQuestion {
  kind: 'punct-fill';
  id: string;
  promptText: string;
  sentenceDisplay: string;
  correctChoice: string;
  options: readonly [L04PunctFillOption, L04PunctFillOption, L04PunctFillOption];
  wrongHint: string;
  successNote: string;
  misconceptionOnWrong: MandarinL04MisconceptionCode;
}

export interface L04SentenceSpec {
  id: string;
  promptText: string;
  orderedChunks: readonly [string, string, string];
  wrongHint: string;
  successNote: string;
}

export interface L04SentenceCard {
  id: string;
  text: string;
  orderIndex: 0 | 1 | 2;
}

export interface L04Stage4SentenceQuestion {
  kind: 'sentence-order';
  id: string;
  promptText: string;
  cards: readonly [L04SentenceCard, L04SentenceCard, L04SentenceCard];
  expectedSentence: string;
  wrongHint: string;
  successNote: string;
  misconceptionOnWrong: MandarinL04MisconceptionCode;
}

export type L04Stage4Question = L04Stage4PunctFillQuestion | L04Stage4SentenceQuestion;

export const L04_STAGE4_PUNCT_FILL_POOL: readonly L04PunctFillSpec[] = [
  {
    id: 'l04-s4-pf-question-mark',
    promptText: '這句話後面要放哪個標點？',
    sentenceDisplay: '天有多大（　）',
    correctChoice: '？',
    distractors: ['。', '，'],
    wrongHint: '這句正在發問，句尾要放問號喔！',
    successNote: '答對了！提出問題的「天有多大？」要用問號！',
  },
  {
    id: 'l04-s4-pf-period',
    promptText: '這句話後面要放哪個標點？',
    sentenceDisplay: '太陽出來了（　）',
    correctChoice: '。',
    distractors: ['？', '，'],
    wrongHint: '這句在說太陽出來了，不是發問，放句號喔！',
    successNote: '答對了！說完事情的「太陽出來了。」要用句號！',
  },
  {
    id: 'l04-s4-pf-duo',
    promptText: '念念看，空格裡要放哪個字？',
    sentenceDisplay: '星星有（　）少？',
    correctChoice: '多',
    distractors: ['高', '大'],
    wrongHint: '課文問星星的數量，是說「有多少」喔！',
    successNote: '答對了！「星星有多少？」念起來真順口！',
  },
  {
    id: 'l04-s4-pf-gao',
    promptText: '念念看，空格裡要放哪個字？',
    sentenceDisplay: '山有多（　）？',
    correctChoice: '高',
    distractors: ['少', '去'],
    wrongHint: '高山往上伸向天空，是問山有多「高」喔！',
    successNote: '答對了！「山有多高？」念起來真有精神！',
  },
  {
    id: 'l04-s4-pf-comma',
    promptText: '這句話還沒問完，空格要放哪個標點？',
    sentenceDisplay: '小草，請問你（　）天有多大？',
    correctChoice: '，',
    distractors: ['。', '？'],
    wrongHint: '這句還沒問完，中間停一下要放逗號喔！',
    successNote: '答對了！話還沒說完，中間停一下用逗號「，」！',
  },
  {
    id: 'l04-s4-pf-exclaim',
    promptText: '看見閃亮星空好驚喜，尾端放什麼？',
    sentenceDisplay: '哇，天上的星星真亮呀（　）',
    correctChoice: '！',
    distractors: ['？', '，'],
    wrongHint: '語氣好驚喜又讚嘆，句尾要用驚嘆號喔！',
    successNote: '答對了！開心的驚嘆句尾端要放「！」！',
  },
  {
    id: 'l04-s4-pf-qu',
    promptText: '念念看，空格裡要放哪個字？',
    sentenceDisplay: '小水珠跑哪（　）？',
    correctChoice: '去',
    distractors: ['有', '太'],
    wrongHint: '露珠不見了，課文問小水珠跑哪「去」喔！',
    successNote: '答對了！「小水珠跑哪去？」問得真清楚！',
  },
  {
    id: 'l04-s4-pf-qing',
    promptText: '禮貌向小草發問，空格要放哪個字？',
    sentenceDisplay: '小草，（　）問你，天有多大？',
    correctChoice: '請',
    distractors: ['草', '水'],
    wrongHint: '禮貌打聽事情前，要加上「請」字喔！',
    successNote: '答對了！「小草，請問你」最有禮貌！',
  },
] as const;

export const L04_STAGE4_SENTENCE_POOL: readonly L04SentenceSpec[] = [
  {
    id: 'l04-s4-sent-ask-sky',
    promptText: '把三張星空詞卡排成禮貌問句！',
    orderedChunks: ['小草，', '請問你，', '天有多大？'],
    wrongHint: '先叫「小草，」，再說「請問你，」，最後問句喔！',
    successNote: '排得好棒：「小草，請問你，天有多大？」',
  },
  {
    id: 'l04-s4-sent-sunrise-dew',
    promptText: '把三張星空詞卡排成完整問句！',
    orderedChunks: ['太陽出來了，', '小水珠', '跑哪去？'],
    wrongHint: '先說「太陽出來了，」，再接「小水珠」與問號喔！',
    successNote: '排得好棒：「太陽出來了，小水珠跑哪去？」',
  },
  {
    id: 'l04-s4-sent-stars',
    promptText: '把三張星空詞卡排成完整問句！',
    orderedChunks: ['天上的', '星星', '有多少？'],
    wrongHint: '先放「天上的」，再接「星星」，最後放問號喔！',
    successNote: '排得好棒：「天上的星星有多少？」',
  },
  {
    id: 'l04-s4-sent-mountain',
    promptText: '把三張星空詞卡排成完整問句！',
    orderedChunks: ['這裡的', '高山', '有多高？'],
    wrongHint: '先放「這裡的」，再接「高山」，最後放問號喔！',
    successNote: '排得好棒：「這裡的高山有多高？」',
  },
  {
    id: 'l04-s4-sent-ask-mtn',
    promptText: '把三張星空詞卡排成禮貌問句！',
    orderedChunks: ['小草，', '請問你，', '山有多高？'],
    wrongHint: '先叫「小草，」，再說「請問你，」，最後問山高喔！',
    successNote: '排得好棒：「小草，請問你，山有多高？」',
  },
  {
    id: 'l04-s4-sent-ask-stars',
    promptText: '把三張星空詞卡排成禮貌問句！',
    orderedChunks: ['小草，', '請問你，', '星星有多少？'],
    wrongHint: '先叫「小草，」，再說「請問你，」，最後問星星喔！',
    successNote: '排得好棒：「小草，請問你，星星有多少？」',
  },
  {
    id: 'l04-s4-sent-morning-sun',
    promptText: '把三張星空詞卡排成早晨句子！',
    orderedChunks: ['早上來了，', '溫暖的太陽', '出來了。'],
    wrongHint: '先說「早上來了，」，再放太陽，最後放句號喔！',
    successNote: '排得好棒：「早上來了，溫暖的太陽出來了。」',
  },
  {
    id: 'l04-s4-sent-night-sky',
    promptText: '把三張星空詞卡排成夜晚句子！',
    orderedChunks: ['夜晚的', '藍天上，', '星星亮晶晶。'],
    wrongHint: '先放「夜晚的」，再接「藍天上，」，最後放句號喔！',
    successNote: '排得好棒：「夜晚的藍天上，星星亮晶晶。」',
  },
] as const;

export function generateL04Stage4Round(rng: RngFn = Math.random): L04Stage4Question[] {
  const pickedPunct = pickWithCooldown(
    'm1l04:s4:punct',
    L04_STAGE4_PUNCT_FILL_POOL,
    2,
    (spec) => spec.id,
    rng,
  );
  const pickedSent = pickWithCooldown(
    'm1l04:s4:sent',
    L04_STAGE4_SENTENCE_POOL,
    2,
    (spec) => spec.id,
    rng,
  );

  const punctQuestions: L04Stage4PunctFillQuestion[] = pickedPunct.map((spec) => {
    const rawOpts: L04PunctFillOption[] = [
      { id: `${spec.id}-correct`, label: spec.correctChoice, isCorrect: true },
      { id: `${spec.id}-d1`, label: spec.distractors[0], isCorrect: false },
      { id: `${spec.id}-d2`, label: spec.distractors[1], isCorrect: false },
    ];
    const shuffled = shuffleWithRng(rawOpts, rng);
    return {
      kind: 'punct-fill',
      id: spec.id,
      promptText: spec.promptText,
      sentenceDisplay: spec.sentenceDisplay,
      correctChoice: spec.correctChoice,
      options: [shuffled[0], shuffled[1], shuffled[2]] as const,
      wrongHint: spec.wrongHint,
      successNote: spec.successNote,
      misconceptionOnWrong: 'l04_punct_sentence_mix',
    };
  });

  const sentenceQuestions: L04Stage4SentenceQuestion[] = pickedSent.map((spec) => {
    const ordered: readonly [L04SentenceCard, L04SentenceCard, L04SentenceCard] = [
      { id: `${spec.id}-0`, text: spec.orderedChunks[0], orderIndex: 0 },
      { id: `${spec.id}-1`, text: spec.orderedChunks[1], orderIndex: 1 },
      { id: `${spec.id}-2`, text: spec.orderedChunks[2], orderIndex: 2 },
    ];
    const deranged = derangeThree(ordered, rng);
    return {
      kind: 'sentence-order',
      id: spec.id,
      promptText: spec.promptText,
      cards: deranged,
      expectedSentence: spec.orderedChunks.join(''),
      wrongHint: spec.wrongHint,
      successNote: spec.successNote,
      misconceptionOnWrong: 'l04_punct_sentence_mix',
    };
  });

  // Interleave: Punct/Fill -> Sentence -> Punct/Fill -> Sentence
  return [punctQuestions[0], sentenceQuestions[0], punctQuestions[1], sentenceQuestions[1]];
}

// ============================================================================
// STAGE 5: 【星空思維挑戰室】 (Reuses 3 Shared Thinking Games, PR #9 aligned)
// ============================================================================

export interface L04GuessCandidateData {
  id: string;
  char: Lesson04Char;
  cardTag: string;
  /** Top-bottom compound structure (高, 星, 草, 去) */
  isTopBottom: boolean;
  /** First tone with no tone mark (高, 星, 天, 多) */
  isFirstTone: boolean;
}

export interface L04Stage5TwoQuestionChallenge {
  kind: 'two-question-guess';
  id: string;
  promptText: string;
  candidates: readonly [
    L04GuessCandidateData,
    L04GuessCandidateData,
    L04GuessCandidateData,
    L04GuessCandidateData,
  ];
  targetId: string;
}

export type L04SillyEvidenceKind =
  | 'lookalike-da-dot'
  | 'punct-ask'
  | 'sunrise-le'
  | 'stars-count';

export interface L04Stage5SillyChallenge {
  kind: 'silly-assistant';
  id: string;
  promptText: string;
  evidenceKind: L04SillyEvidenceKind;
  evidenceCaption: string;
  cards: readonly [SillyAssistantCard, SillyAssistantCard];
}

export type L04StoryStepVisualId =
  | 'upper-greet'
  | 'upper-sky-mtn'
  | 'upper-stars'
  | 'lower-greet'
  | 'lower-sun'
  | 'lower-dew'
  | 'time-night'
  | 'time-morning'
  | 'time-dew-gone';

export interface L04Stage5OrderItem {
  id: string;
  orderIndex: 0 | 1 | 2;
  label: string;
  visualId: L04StoryStepVisualId;
}

export interface L04Stage5OrderChallenge {
  kind: 'three-step-order';
  id: string;
  promptText: string;
  items: readonly [L04Stage5OrderItem, L04Stage5OrderItem, L04Stage5OrderItem];
  wrongHint: string;
}

export type L04Stage5Challenge =
  | L04Stage5TwoQuestionChallenge
  | L04Stage5SillyChallenge
  | L04Stage5OrderChallenge;

/**
 * 4 strictly disjoint quadrants across all 13 official Lesson 4 characters:
 *   Q1 (topBottom=true,  firstTone=true ): 高, 星                     (2)
 *   Q2 (topBottom=true,  firstTone=false): 草, 去                     (2)
 *   Q3 (topBottom=false, firstTone=true ): 天, 多                     (2)
 *   Q4 (topBottom=false, firstTone=false): 請, 問, 有, 少, 太, 了, 水 (7)
 * Total unique 4-card quartets = 2 * 2 * 2 * 7 = 56; x 4 targets = 224/224 unique locks.
 */
export const L04_STAGE5_QUADRANTS = {
  topBottomFirst: ['高', '星'] as readonly Lesson04Char[],
  topBottomOther: ['草', '去'] as readonly Lesson04Char[],
  nonTopBottomFirst: ['天', '多'] as readonly Lesson04Char[],
  nonTopBottomOther: ['請', '問', '有', '少', '太', '了', '水'] as readonly Lesson04Char[],
} as const;

export const L04_CHAR_STRUCTURE_META: Readonly<
  Record<Lesson04Char, { isTopBottom: boolean; isFirstTone: boolean }>
> = {
  高: { isTopBottom: true, isFirstTone: true },
  星: { isTopBottom: true, isFirstTone: true },
  草: { isTopBottom: true, isFirstTone: false },
  去: { isTopBottom: true, isFirstTone: false },
  天: { isTopBottom: false, isFirstTone: true },
  多: { isTopBottom: false, isFirstTone: true },
  請: { isTopBottom: false, isFirstTone: false },
  問: { isTopBottom: false, isFirstTone: false },
  有: { isTopBottom: false, isFirstTone: false },
  少: { isTopBottom: false, isFirstTone: false },
  太: { isTopBottom: false, isFirstTone: false },
  了: { isTopBottom: false, isFirstTone: false },
  水: { isTopBottom: false, isFirstTone: false },
};

export interface L04SillyPairSpec {
  id: string;
  evidenceKind: L04SillyEvidenceKind;
  evidenceCaption: string;
  sillyStatement: string;
  sillyPlainTargetChars?: readonly string[];
  correctStatement: string;
  correctPlainTargetChars?: readonly string[];
  wrongHintWhenPickingCorrect: string;
}

export const L04_STAGE5_SILLY_POOL: readonly L04SillyPairSpec[] = [
  {
    id: 'l04-silly-da-tai',
    evidenceKind: 'lookalike-da-dot',
    evidenceCaption: '看下面多一點的變化',
    sillyStatement: '「大」下面加一點會變成「天」',
    sillyPlainTargetChars: ['大', '天'],
    correctStatement: '「大」下面加一點會變成「太」',
    correctPlainTargetChars: ['大', '太'],
    wrongHintWhenPickingCorrect: '這張牌說得對喔！再找出把筆畫說錯的迷糊牌。',
  },
  {
    id: 'l04-silly-punct',
    evidenceKind: 'punct-ask',
    evidenceCaption: '問號放在問句最後面',
    sillyStatement: '「小草，請問你，」後面用「？」結尾',
    correctStatement: '「天有多大」後面要用「？」結尾',
    wrongHintWhenPickingCorrect: '這張牌說得對喔！稱呼還沒問完，不該放問號喔！',
  },
  {
    id: 'l04-silly-neutral-le',
    evidenceKind: 'sunrise-le',
    evidenceCaption: '太陽出來，輕輕收尾',
    sillyStatement: '「出來了」的「了」念三聲 ㄌㄧㄠˇ',
    sillyPlainTargetChars: ['了'],
    correctStatement: '「出來了」的「了」念輕聲 ㄌㄜ˙',
    correctPlainTargetChars: ['了'],
    wrongHintWhenPickingCorrect: '這張牌說得對喔！再找出把讀音說錯的迷糊牌。',
  },
  {
    id: 'l04-silly-stars',
    evidenceKind: 'stars-count',
    evidenceCaption: '數一數滿天亮晶晶',
    sillyStatement: '問星星數量要說「星星有多高？」',
    correctStatement: '問星星數量要說「星星有多少？」',
    wrongHintWhenPickingCorrect: '這張牌說得對喔！問數量要找說成「多高」的那張牌！',
  },
  {
    id: 'l04-silly-da-dot-reading',
    evidenceKind: 'lookalike-da-dot',
    evidenceCaption: '看看下面多一點的變化',
    sillyStatement: '「大」下面多一點後，還是一樣念 ㄉㄚˋ',
    sillyPlainTargetChars: ['大'],
    correctStatement: '「大」下面多一點變成「太」，改念 ㄊㄞˋ',
    correctPlainTargetChars: ['大', '太'],
    wrongHintWhenPickingCorrect: '這張牌說得對喔！多一點後變成新字，讀音也改囉！',
  },
  {
    id: 'l04-silly-dew-punct',
    evidenceKind: 'punct-ask',
    evidenceCaption: '發問句子用問號收尾',
    sillyStatement: '「小水珠跑哪去」在發問，句尾要用句號「。」',
    correctStatement: '「小水珠跑哪去」在發問，句尾要用問號「？」',
    wrongHintWhenPickingCorrect: '這張牌說得對喔！請找出把發問句標點說錯的牌！',
  },
  {
    id: 'l04-silly-sunrise-punct',
    evidenceKind: 'sunrise-le',
    evidenceCaption: '早上太陽慢慢升起來',
    sillyStatement: '「太陽出來了」不是發問，句尾卻放問號「？」',
    correctStatement: '「太陽出來了」說完事情，句尾要放句號「。」',
    wrongHintWhenPickingCorrect: '這張牌說得對喔！這句不是發問，找出放錯問號的牌！',
  },
  {
    id: 'l04-silly-shao-tone',
    evidenceKind: 'stars-count',
    evidenceCaption: '望著夜空數星星',
    sillyStatement: '「有多少」的「少」念四聲 ㄕㄠˋ',
    sillyPlainTargetChars: ['少'],
    correctStatement: '「有多少」的「少」念三聲 ㄕㄠˇ',
    correctPlainTargetChars: ['少'],
    wrongHintWhenPickingCorrect: '這張牌念對了喔！請找出把聲調念錯的那張迷糊牌。',
  },
] as const;

export interface L04OrderSetSpec {
  id: string;
  promptText: string;
  wrongHint: string;
  steps: readonly [
    { label: string; visualId: L04StoryStepVisualId },
    { label: string; visualId: L04StoryStepVisualId },
    { label: string; visualId: L04StoryStepVisualId },
  ];
}

export const L04_STAGE5_ORDER_SETS: readonly L04OrderSetSpec[] = [
  {
    id: 'l04-order-upper',
    promptText: '課文上半段，小偵探怎麼依序發問？',
    wrongHint: '先禮貌請問小草，再問天和山，最後問星星喔！',
    steps: [
      { label: '小草，小草，請問你，', visualId: 'upper-greet' },
      { label: '天有多大？山有多高？', visualId: 'upper-sky-mtn' },
      { label: '星星有多少？', visualId: 'upper-stars' },
    ],
  },
  {
    id: 'l04-order-lower',
    promptText: '課文下半段，事情怎麼依序發生？',
    wrongHint: '先請問小草，再說太陽出來了，最後問水珠喔！',
    steps: [
      { label: '小草，小草，請問你，', visualId: 'lower-greet' },
      { label: '太陽出來了，', visualId: 'lower-sun' },
      { label: '小水珠跑哪去？', visualId: 'lower-dew' },
    ],
  },
  {
    id: 'l04-order-night-morning',
    promptText: '從夜晚到早晨，大自然怎麼變化？',
    wrongHint: '先是夜晚看星星，早上太陽升起，小水珠才不見喔！',
    steps: [
      { label: '夜晚來了，星星亮晶晶。', visualId: 'time-night' },
      { label: '早上來了，太陽升上天空。', visualId: 'time-morning' },
      { label: '草上的小水珠慢慢不見了。', visualId: 'time-dew-gone' },
    ],
  },
  {
    id: 'l04-order-stargaze',
    promptText: '夜晚觀星小散步，怎麼依序發生？',
    wrongHint: '先在夜晚看到星星，再禮貌問小草，最後數星星！',
    steps: [
      { label: '夜晚天空出現亮晶晶的星星。', visualId: 'time-night' },
      { label: '小偵探禮貌請問地上的小草。', visualId: 'upper-greet' },
      { label: '大家一起抬頭數星星有多少。', visualId: 'upper-stars' },
    ],
  },
  {
    id: 'l04-order-morning-dew',
    promptText: '早起看草地露珠，怎麼依序發生？',
    wrongHint: '先向小草問早，太陽升起來，才發現小水珠不見！',
    steps: [
      { label: '清晨來到草地，禮貌向小草問早。', visualId: 'lower-greet' },
      { label: '暖暖的太陽公公慢慢升起來。', visualId: 'time-morning' },
      { label: '草葉上的小水珠不見，好奇跑哪去。', visualId: 'lower-dew' },
    ],
  },
  {
    id: 'l04-order-day-cycle',
    promptText: '一整天的天空變化，先後順序是？',
    wrongHint: '先黑夜看星星，再清晨太陽升空，最後水珠不見了！',
    steps: [
      { label: '黑夜裡滿天星星一閃一閃發亮。', visualId: 'upper-stars' },
      { label: '清晨太陽升上天空照亮大地。', visualId: 'lower-sun' },
      { label: '暖暖陽光下，草上的小水珠不見了。', visualId: 'time-dew-gone' },
    ],
  },
] as const;

export function generateL04Stage5Round(rng: RngFn = Math.random): L04Stage5Challenge[] {
  // Game 1: Two-Question Guess (strictly 1 char from each of the 4 disjoint quadrants + cooldown)
  const pickedChars = shuffleWithRng(
    [
      pickWithCooldown('m1l04:s5:q1', L04_STAGE5_QUADRANTS.topBottomFirst, 1, (ch) => ch, rng)[0],
      pickWithCooldown('m1l04:s5:q2', L04_STAGE5_QUADRANTS.topBottomOther, 1, (ch) => ch, rng)[0],
      pickWithCooldown(
        'm1l04:s5:q3',
        L04_STAGE5_QUADRANTS.nonTopBottomFirst,
        1,
        (ch) => ch,
        rng,
      )[0],
      pickWithCooldown(
        'm1l04:s5:q4',
        L04_STAGE5_QUADRANTS.nonTopBottomOther,
        1,
        (ch) => ch,
        rng,
      )[0],
    ],
    rng,
  );
  const candidates = pickedChars.map((ch, idx) => {
    const meta = L04_CHAR_STRUCTURE_META[ch];
    return {
      id: `l04-cand-${idx}`,
      char: ch,
      cardTag: `星空字卡 ${idx + 1}`,
      isTopBottom: meta.isTopBottom,
      isFirstTone: meta.isFirstTone,
    };
  }) as [
    L04GuessCandidateData,
    L04GuessCandidateData,
    L04GuessCandidateData,
    L04GuessCandidateData,
  ];
  const target = pickWithCooldown('m1l04:s5:twoq-target', candidates, 1, (c) => c.char, rng)[0];

  const game1: L04Stage5TwoQuestionChallenge = {
    kind: 'two-question-guess',
    id: `l04-g1-${target.char}`,
    promptText: '問 2 個問題，猜猜星空藏了哪張字卡？',
    candidates,
    targetId: target.id,
  };

  // Game 2: Silly Assistant Court (2 neutral-tag cards, randomized order)
  const sillySpec = pickWithCooldown(
    'm1l04:s5:silly',
    L04_STAGE5_SILLY_POOL,
    1,
    (spec) => spec.id,
    rng,
  )[0];
  const sillyFirst = rng() < 0.5;
  const sillyCard: SillyAssistantCard = {
    id: `${sillySpec.id}-silly`,
    neutralTag: sillyFirst ? '星空牌 A' : '星空牌 B',
    statement: sillySpec.sillyStatement,
    plainTargetChars: sillySpec.sillyPlainTargetChars,
    isSilly: true,
    wrongHint: '',
    misconceptionOnWrong: 'l04_thinking_logic_mix',
  };
  const correctCard: SillyAssistantCard = {
    id: `${sillySpec.id}-correct`,
    neutralTag: sillyFirst ? '星空牌 B' : '星空牌 A',
    statement: sillySpec.correctStatement,
    plainTargetChars: sillySpec.correctPlainTargetChars,
    isSilly: false,
    wrongHint: sillySpec.wrongHintWhenPickingCorrect,
    misconceptionOnWrong: 'l04_thinking_logic_mix',
  };
  const game2: L04Stage5SillyChallenge = {
    kind: 'silly-assistant',
    id: sillySpec.id,
    promptText: '迷糊小助手說錯了！哪一張牌有錯？',
    evidenceKind: sillySpec.evidenceKind,
    evidenceCaption: sillySpec.evidenceCaption,
    cards: sillyFirst ? [sillyCard, correctCard] : [correctCard, sillyCard],
  };

  // Game 3: Three-Step Chronological Order (strictly deranged)
  const orderSpec = pickWithCooldown(
    'm1l04:s5:order',
    L04_STAGE5_ORDER_SETS,
    1,
    (spec) => spec.id,
    rng,
  )[0];
  const orderedItems: readonly [L04Stage5OrderItem, L04Stage5OrderItem, L04Stage5OrderItem] = [
    {
      id: `${orderSpec.id}-0`,
      orderIndex: 0,
      label: orderSpec.steps[0].label,
      visualId: orderSpec.steps[0].visualId,
    },
    {
      id: `${orderSpec.id}-1`,
      orderIndex: 1,
      label: orderSpec.steps[1].label,
      visualId: orderSpec.steps[1].visualId,
    },
    {
      id: `${orderSpec.id}-2`,
      orderIndex: 2,
      label: orderSpec.steps[2].label,
      visualId: orderSpec.steps[2].visualId,
    },
  ];
  const game3: L04Stage5OrderChallenge = {
    kind: 'three-step-order',
    id: orderSpec.id,
    promptText: orderSpec.promptText,
    items: derangeThree(orderedItems, rng),
    wrongHint: orderSpec.wrongHint,
  };

  return [game1, game2, game3];
}
