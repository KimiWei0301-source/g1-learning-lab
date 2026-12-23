/**
 * Pure TypeScript Curriculum Engine for Hanlin Grade 1 Mandarin 1A Lesson 5 《七彩的滑梯》
 * (ZERO React imports; 100% deterministic-compatible via injectable `rng`).
 *
 * Official 12 curriculum characters: 彩、上、好、想、爬、看、沒、棉、花、下、泡、池
 * - Stage 1 【七彩音符認字站】: 4 balanced groups (3+3+3+3 = 12 chars), anti-spoiler plain cards
 * - Stage 2 【彩虹部首調色盤】: 8 specs across 4 groups (water / plant / up-down / meaning), 0 spoiler
 * - Stage 3 【彩虹滑梯大冒險】: 6 rainbow slide / cotton candy / bubble pool scenes -> 4 per round
 * - Stage 4 【好想造句滑梯機】: 2 pattern-fill + 2 strictly-deranged 3-card sentence ordering
 * - Stage 5 【彩虹思維挑戰室】: 4-quadrant TwoQuestionGuess (180/180 unique lock, PR #9 aligned),
 *   4 neutral-tag SillyAssistant pairs, and 3 chronological 3-step order sets.
 */
import type { MandarinL05MisconceptionCode } from '../../../types/learning';
import type { SillyAssistantCard } from '../../../types/thinking';

export type Lesson05Char =
  | '彩'
  | '上'
  | '好'
  | '想'
  | '爬'
  | '看'
  | '沒'
  | '棉'
  | '花'
  | '下'
  | '泡'
  | '池';

export const LESSON05_ALL_CHARS: readonly Lesson05Char[] = [
  '彩',
  '上',
  '好',
  '想',
  '爬',
  '看',
  '沒',
  '棉',
  '花',
  '下',
  '泡',
  '池',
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
// STAGE 1: 【七彩音符認字站】 (12 chars in 4 balanced groups: 3+3+3+3)
// ============================================================================

export interface L05Stage1CharSpec {
  id: string;
  char: Lesson05Char;
  group: 1 | 2 | 3 | 4;
  promptText: string;
  plainTargetChars?: readonly string[];
  correctZhuyin: string;
  distractors: readonly [string, string];
  /** Gentle amber hint (<= 30 Chinese chars, strictly ZERO mention of `char`) */
  wrongHint: string;
  successNote: string;
}

export interface L05Stage1Option {
  id: string;
  zhuyin: string;
  isCorrect: boolean;
}

export interface L05Stage1Question {
  id: string;
  char: Lesson05Char;
  promptText: string;
  plainTargetChars?: readonly string[];
  options: readonly [L05Stage1Option, L05Stage1Option, L05Stage1Option];
  wrongHint: string;
  successNote: string;
  misconceptionOnWrong: MandarinL05MisconceptionCode;
}

export const L05_STAGE1_CHAR_BANK: readonly L05Stage1CharSpec[] = [
  // Group 1 (3 chars): 彩、上、下
  {
    id: 'l05-s1-cai',
    char: '彩',
    group: 1,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄘㄞˇ',
    distractors: ['ㄔㄞˇ', 'ㄘㄞˋ'],
    wrongHint: '平舌音 ㄘ 拼 ㄞ，念往下再上揚的三聲喔！',
    successNote: '答對了！七彩彩虹的「彩」念 ㄘㄞˇ！',
  },
  {
    id: 'l05-s1-shang',
    char: '上',
    group: 1,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄕㄤˋ',
    distractors: ['ㄙㄤˋ', 'ㄕㄤˇ'],
    wrongHint: '翹舌音 ㄕ 拼 ㄤ，念乾脆有力的四聲喔！',
    successNote: '答對了！高高在天上的「上」念 ㄕㄤˋ！',
  },
  {
    id: 'l05-s1-xia',
    char: '下',
    group: 1,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄒㄧㄚˋ',
    distractors: ['ㄒㄧㄚˇ', 'ㄕㄚˋ'],
    wrongHint: '聲母是 ㄒ 拼 ㄧㄚ，念乾脆有力的四聲喔！',
    successNote: '答對了！咻一聲滑下去的「下」念 ㄒㄧㄚˋ！',
  },
  // Group 2 (3 chars): 好、想、爬
  {
    id: 'l05-s1-hao',
    char: '好',
    group: 2,
    promptText: '「好想」的「好」怎麼念？',
    plainTargetChars: ['好'],
    correctZhuyin: 'ㄏㄠˇ',
    distractors: ['ㄏㄠˋ', 'ㄎㄠˇ'],
    wrongHint: '聲母是 ㄏ 拼 ㄠ，念三聲表示很期待喔！',
    successNote: '答對了！「好想爬上去」的「好」念 ㄏㄠˇ！',
  },
  {
    id: 'l05-s1-xiang',
    char: '想',
    group: 2,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄒㄧㄤˇ',
    distractors: ['ㄒㄧㄤˋ', 'ㄕㄤˇ'],
    wrongHint: '聲母是 ㄒ 拼 ㄧㄤ，念三聲喔！',
    successNote: '答對了！用心思考的「想」念 ㄒㄧㄤˇ！',
  },
  {
    id: 'l05-s1-pa',
    char: '爬',
    group: 2,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄆㄚˊ',
    distractors: ['ㄅㄚˊ', 'ㄆㄚˇ'],
    wrongHint: '聲母是送氣的 ㄆ 拼 ㄚ，念往上揚的二聲喔！',
    successNote: '答對了！一步一步往上登的「爬」念 ㄆㄚˊ！',
  },
  // Group 3 (3 chars): 看、棉、花
  {
    id: 'l05-s1-kan',
    char: '看',
    group: 3,
    promptText: '「看一看」的「看」怎麼念？',
    plainTargetChars: ['看'],
    correctZhuyin: 'ㄎㄢˋ',
    distractors: ['ㄎㄢ', 'ㄎㄤˋ'],
    wrongHint: '聲母是 ㄎ 拼 ㄢ，用眼睛瞧一瞧念四聲喔！',
    successNote: '答對了！「看一看」的「看」念 ㄎㄢˋ！',
  },
  {
    id: 'l05-s1-mian',
    char: '棉',
    group: 3,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄇㄧㄢˊ',
    distractors: ['ㄇㄧㄢˇ', 'ㄋㄧㄢˊ'],
    wrongHint: '聲母是 ㄇ 拼 ㄧㄢ，念往上揚的二聲喔！',
    successNote: '答對了！蓬鬆棉花糖的「棉」念 ㄇㄧㄢˊ！',
  },
  {
    id: 'l05-s1-hua',
    char: '花',
    group: 3,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄏㄨㄚ',
    distractors: ['ㄏㄨㄚˊ', 'ㄈㄚ'],
    wrongHint: '聲母是 ㄏ 拼 ㄨㄚ，念平平的一聲喔！',
    successNote: '答對了！棉花糖的「花」念 ㄏㄨㄚ！',
  },
  // Group 4 (3 chars): 沒、泡、池
  {
    id: 'l05-s1-mei',
    char: '沒',
    group: 4,
    promptText: '「沒有」的「沒」怎麼念？',
    plainTargetChars: ['沒'],
    correctZhuyin: 'ㄇㄟˊ',
    distractors: ['ㄇㄛˋ', 'ㄇㄟˇ'],
    wrongHint: '聲母是 ㄇ 拼 ㄟ，念往上揚的二聲喔！',
    successNote: '答對了！「有沒有」的「沒」念 ㄇㄟˊ！',
  },
  {
    id: 'l05-s1-pao',
    char: '泡',
    group: 4,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄆㄠˋ',
    distractors: ['ㄅㄠˋ', 'ㄆㄠˇ'],
    wrongHint: '聲母是送氣的 ㄆ 拼 ㄠ，念乾脆的四聲喔！',
    successNote: '答對了！彩色泡泡池的「泡」念 ㄆㄠˋ！',
  },
  {
    id: 'l05-s1-chi',
    char: '池',
    group: 4,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄔˊ',
    distractors: ['ㄘˊ', 'ㄔˇ'],
    wrongHint: '翹舌音 ㄔ 單獨拼，念往上揚的二聲喔！',
    successNote: '答對了！泡泡池的「池」念 ㄔˊ！',
  },
] as const;

export function generateL05Stage1Round(rng: RngFn = Math.random): L05Stage1Question[] {
  const g1 = pickOne(L05_STAGE1_CHAR_BANK.filter((s) => s.group === 1), rng);
  const g2 = pickOne(L05_STAGE1_CHAR_BANK.filter((s) => s.group === 2), rng);
  const g3 = pickOne(L05_STAGE1_CHAR_BANK.filter((s) => s.group === 3), rng);
  const g4 = pickOne(L05_STAGE1_CHAR_BANK.filter((s) => s.group === 4), rng);

  const selected = shuffleWithRng([g1, g2, g3, g4], rng);
  return selected.map((spec) => {
    const rawOpts: L05Stage1Option[] = [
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
      misconceptionOnWrong: 'l05_reading_tone_mix',
    };
  });
}

// ============================================================================
// STAGE 2: 【彩虹部首調色盤】 (RainbowRadicalPalette, 8 specs -> 4 groups × 1)
// ============================================================================

export type L05PaletteVisualId =
  | 'water-bao'
  | 'water-ye'
  | 'wood-branch'
  | 'sprout-hua'
  | 'star-above-line'
  | 'star-below-line'
  | 'hand-above-eye'
  | 'xiang-above-heart';

export type L05PaletteGroup = 'water' | 'plant' | 'updown' | 'meaning';

export interface L05PaletteSpec {
  id: string;
  group: L05PaletteGroup;
  visualId: L05PaletteVisualId;
  promptText: string;
  plainTargetChars?: readonly string[];
  answerChar: Lesson05Char;
  distractors: readonly [Lesson05Char, Lesson05Char];
  /** Gentle amber hint (<= 30 Chinese chars, strictly ZERO mention of `answerChar`) */
  wrongHint: string;
  revealSuccessText: string;
}

export interface L05Stage2Option {
  id: string;
  char: Lesson05Char;
  isCorrect: boolean;
}

export interface L05Stage2Question {
  id: string;
  group: L05PaletteGroup;
  visualId: L05PaletteVisualId;
  promptText: string;
  plainTargetChars?: readonly string[];
  answerChar: Lesson05Char;
  options: readonly [L05Stage2Option, L05Stage2Option, L05Stage2Option];
  wrongHint: string;
  revealSuccessText: string;
  misconceptionOnWrong: MandarinL05MisconceptionCode;
}

export const L05_STAGE2_PALETTE_BANK: readonly L05PaletteSpec[] = [
  // Group 1: Water (三點水)
  {
    id: 'l05-s2-water-bao',
    group: 'water',
    visualId: 'water-bao',
    promptText: '三點水加上「包」，變成哪個字？',
    plainTargetChars: ['包'],
    answerChar: '泡',
    distractors: ['池', '沒'],
    wrongHint: '左邊有三點水，右邊配「包」，像水面圓圓氣球喔！',
    revealSuccessText: '調色成功！三點水加上「包」就是「泡」！',
  },
  {
    id: 'l05-s2-water-ye',
    group: 'water',
    visualId: 'water-ye',
    promptText: '三點水加上「也」，變成哪個字？',
    plainTargetChars: ['也'],
    answerChar: '池',
    distractors: ['泡', '棉'],
    wrongHint: '左邊有三點水，右邊配「也」，用來裝滿滿的水喔！',
    revealSuccessText: '調色成功！三點水加上「也」就是「池」！',
  },
  // Group 2: Plant (木 / 兩片綠芽)
  {
    id: 'l05-s2-wood-mian',
    group: 'plant',
    visualId: 'wood-branch',
    promptText: '左邊是「木」字旁，表示柔軟植物的是？',
    plainTargetChars: ['木'],
    answerChar: '棉',
    distractors: ['花', '彩'],
    wrongHint: '左邊是「木」字旁，表示白白軟軟的植物喔！',
    revealSuccessText: '調色成功！左邊有「木」字旁的就是「棉」！',
  },
  {
    id: 'l05-s2-sprout-hua',
    group: 'plant',
    visualId: 'sprout-hua',
    promptText: '上面有兩片綠芽，下面放「化」，是哪個字？',
    plainTargetChars: ['化'],
    answerChar: '花',
    distractors: ['棉', '想'],
    wrongHint: '頭頂有兩片綠芽，下面放「化」，開得真美麗喔！',
    revealSuccessText: '調色成功！綠芽頭下面放「化」就是「花」！',
  },
  // Group 3: Up / Down (橫線上下指事)
  {
    id: 'l05-s2-star-above',
    group: 'updown',
    visualId: 'star-above-line',
    promptText: '星星閃在橫線的頂端高處，代表哪個字？',
    answerChar: '上',
    distractors: ['下', '看'],
    wrongHint: '閃亮星星在橫線的頂端高處，找指著高處的字喔！',
    revealSuccessText: '調色成功！星星閃在橫線高處就是「上」！',
  },
  {
    id: 'l05-s2-star-below',
    group: 'updown',
    visualId: 'star-below-line',
    promptText: '星星落在橫線的底端低處，代表哪個字？',
    answerChar: '下',
    distractors: ['上', '爬'],
    wrongHint: '閃亮星星落在橫線的底端低處，找指著低處的字喔！',
    revealSuccessText: '調色成功！星星落在橫線低處就是「下」！',
  },
  // Group 4: Meaning (會意字: 看 / 想)
  {
    id: 'l05-s2-hand-eye',
    group: 'meaning',
    visualId: 'hand-above-eye',
    promptText: '手放在「目」眼睛上面遠望，是哪個字？',
    plainTargetChars: ['目'],
    answerChar: '看',
    distractors: ['想', '好'],
    wrongHint: '把手放在眼睛上方遮光遠望，就是這個動作喔！',
    revealSuccessText: '調色成功！手放在「目」上遠望就是「看」！',
  },
  {
    id: 'l05-s2-xiang-heart',
    group: 'meaning',
    visualId: 'xiang-above-heart',
    promptText: '「相」下面放著「心」，用心思考是哪個字？',
    plainTargetChars: ['相', '心'],
    answerChar: '想',
    distractors: ['看', '好'],
    wrongHint: '上面放「相」，下面放「心」，用心動腦筋喔！',
    revealSuccessText: '調色成功！「相」下面放「心」就是「想」！',
  },
] as const;

export function generateL05Stage2Round(rng: RngFn = Math.random): L05Stage2Question[] {
  const gWater = pickOne(L05_STAGE2_PALETTE_BANK.filter((s) => s.group === 'water'), rng);
  const gPlant = pickOne(L05_STAGE2_PALETTE_BANK.filter((s) => s.group === 'plant'), rng);
  const gUpDown = pickOne(L05_STAGE2_PALETTE_BANK.filter((s) => s.group === 'updown'), rng);
  const gMeaning = pickOne(L05_STAGE2_PALETTE_BANK.filter((s) => s.group === 'meaning'), rng);

  const selected = shuffleWithRng([gWater, gPlant, gUpDown, gMeaning], rng);
  return selected.map((spec) => {
    const rawOpts: L05Stage2Option[] = [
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
      options: [shuffled[0], shuffled[1], shuffled[2]] as const,
      wrongHint: spec.wrongHint,
      revealSuccessText: spec.revealSuccessText,
      misconceptionOnWrong: 'l05_radical_structure_mix',
    };
  });
}

// ============================================================================
// STAGE 3: 【彩虹滑梯大冒險】 (RainbowSlideAdventure, 6 scenes -> 4 per round)
// ============================================================================

export type L05SlideSceneId =
  | 'rainbow_sky'
  | 'climb_up'
  | 'slide_down'
  | 'cotton_candy'
  | 'bubble_pool'
  | 'wish_think';

export interface L05Stage3SceneSpec {
  id: string;
  sceneId: L05SlideSceneId;
  promptText: string;
  correctPhrase: string;
  distractors: readonly [string, string];
  wrongHint: string;
  successNote: string;
}

export interface L05Stage3Option {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface L05Stage3Question {
  id: string;
  sceneId: L05SlideSceneId;
  promptText: string;
  correctPhrase: string;
  options: readonly [L05Stage3Option, L05Stage3Option, L05Stage3Option];
  wrongHint: string;
  successNote: string;
  misconceptionOnWrong: MandarinL05MisconceptionCode;
}

export const L05_STAGE3_SCENE_BANK: readonly L05Stage3SceneSpec[] = [
  {
    id: 'l05-s3-rainbow-sky',
    sceneId: 'rainbow_sky',
    promptText: '七彩的滑梯掛在天空高處，課文怎麼說？',
    correctPhrase: '高高在天上',
    distractors: ['滑下去看看', '跳進泡泡池'],
    wrongHint: '七彩彩虹掛在藍天高處，找寫著「高高在天上」的詞！',
    successNote: '答對了！七彩的滑梯「高高在天上」！',
  },
  {
    id: 'l05-s3-climb-up',
    sceneId: 'climb_up',
    promptText: '小精靈順著梯子往雲朵走，是哪個動作？',
    correctPhrase: '爬上去',
    distractors: ['滑下去', '停下來'],
    wrongHint: '看箭頭方向，從梯子一步一步往高處走喔！',
    successNote: '答對了！一步一步往雲朵「爬上去」！',
  },
  {
    id: 'l05-s3-slide-down',
    sceneId: 'slide_down',
    promptText: '小精靈從彩虹頂端咻一聲溜下，怎麼說？',
    correctPhrase: '滑下去',
    distractors: ['爬上去', '走過去'],
    wrongHint: '看滑道光點方向，從高處溜到底下喔！',
    successNote: '答對了！從彩虹頂端咻一聲「滑下去」！',
  },
  {
    id: 'l05-s3-cotton-candy',
    sceneId: 'cotton_candy',
    promptText: '天上白白蓬蓬的雲朵，像什麼點心？',
    correctPhrase: '棉花糖',
    distractors: ['泡泡池', '小火車'],
    wrongHint: '天空高處白白軟軟蓬蓬的，像甜甜的糖果喔！',
    successNote: '答對了！蓬鬆白雲像甜甜的「棉花糖」！',
  },
  {
    id: 'l05-s3-bubble-pool',
    sceneId: 'bubble_pool',
    promptText: '滑到最下面滿滿彩色氣泡，是什麼地方？',
    correctPhrase: '泡泡池',
    distractors: ['棉花糖', '大山洞'],
    wrongHint: '看滑梯最底下滿滿彩色的圓氣泡喔！',
    successNote: '答對了！滑到底下就是好玩的「泡泡池」！',
  },
  {
    id: 'l05-s3-wish-think',
    sceneId: 'wish_think',
    promptText: '心裡很期待想親自瞧瞧，課文怎麼說？',
    correctPhrase: '好想看一看',
    distractors: ['高高在天上', '大風不停吹'],
    wrongHint: '心裡滿是期待、想要用眼睛瞧一瞧喔！',
    successNote: '答對了！心裡好期待「好想看一看」！',
  },
] as const;

export function generateL05Stage3Round(rng: RngFn = Math.random): L05Stage3Question[] {
  const selected = shuffleWithRng(L05_STAGE3_SCENE_BANK, rng).slice(0, 4);
  return selected.map((spec) => {
    const rawOpts: L05Stage3Option[] = [
      { id: `${spec.id}-correct`, text: spec.correctPhrase, isCorrect: true },
      { id: `${spec.id}-d1`, text: spec.distractors[0], isCorrect: false },
      { id: `${spec.id}-d2`, text: spec.distractors[1], isCorrect: false },
    ];
    const shuffled = shuffleWithRng(rawOpts, rng);
    return {
      id: spec.id,
      sceneId: spec.sceneId,
      promptText: spec.promptText,
      correctPhrase: spec.correctPhrase,
      options: [shuffled[0], shuffled[1], shuffled[2]] as const,
      wrongHint: spec.wrongHint,
      successNote: spec.successNote,
      misconceptionOnWrong: 'l05_slide_direction_mix',
    };
  });
}

// ============================================================================
// STAGE 4: 【好想造句滑梯機】 (2 pattern-fill + 2 sentence-order interleaved)
// ============================================================================

export interface L05PatternFillSpec {
  id: string;
  promptText: string;
  sentenceDisplay: string;
  correctChoice: string;
  distractors: readonly [string, string];
  wrongHint: string;
  successNote: string;
}

export interface L05PatternFillOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

export interface L05Stage4PatternFillQuestion {
  kind: 'pattern-fill';
  id: string;
  promptText: string;
  sentenceDisplay: string;
  correctChoice: string;
  options: readonly [L05PatternFillOption, L05PatternFillOption, L05PatternFillOption];
  wrongHint: string;
  successNote: string;
  misconceptionOnWrong: MandarinL05MisconceptionCode;
}

export interface L05SentenceSpec {
  id: string;
  promptText: string;
  orderedChunks: readonly [string, string, string];
  wrongHint: string;
  successNote: string;
}

export interface L05SentenceCard {
  id: string;
  text: string;
  orderIndex: 0 | 1 | 2;
}

export interface L05Stage4SentenceQuestion {
  kind: 'sentence-order';
  id: string;
  promptText: string;
  cards: readonly [L05SentenceCard, L05SentenceCard, L05SentenceCard];
  expectedSentence: string;
  wrongHint: string;
  successNote: string;
  misconceptionOnWrong: MandarinL05MisconceptionCode;
}

export type L05Stage4Question = L05Stage4PatternFillQuestion | L05Stage4SentenceQuestion;

export const L05_STAGE4_PATTERN_FILL_POOL: readonly L05PatternFillSpec[] = [
  {
    id: 'l05-s4-pf-sky',
    promptText: '念念看，空格裡要放哪個詞？',
    sentenceDisplay: '七彩的滑梯，高高在（　）。',
    correctChoice: '天上',
    distractors: ['池裡', '地下'],
    wrongHint: '七彩彩虹掛在最高最高的地方，在哪裡呢？',
    successNote: '答對了！「七彩的滑梯，高高在天上。」',
  },
  {
    id: 'l05-s4-pf-has',
    promptText: '念念看，空格裡要放哪個詞？',
    sentenceDisplay: '好想爬上去，看一看（　）棉花糖？',
    correctChoice: '有沒有',
    distractors: ['好不好', '大不大'],
    wrongHint: '爬上去想知道雲朵裡是不是藏著棉花糖喔！',
    successNote: '答對了！「看一看有沒有棉花糖？」',
  },
  {
    id: 'l05-s4-pf-pool',
    promptText: '念念看，空格裡要放哪個詞？',
    sentenceDisplay: '好想滑下去，看一看有沒有（　）？',
    correctChoice: '泡泡池',
    distractors: ['大山洞', '小火車'],
    wrongHint: '滑到彩虹最底下，滿滿彩色氣泡的地方是？',
    successNote: '答對了！「看一看有沒有泡泡池？」',
  },
  {
    id: 'l05-s4-pf-slide',
    promptText: '從高處溜到下面，要說哪個詞？',
    sentenceDisplay: '小精靈從彩虹頂端（　）。',
    correctChoice: '滑下去',
    distractors: ['爬上去', '看一看'],
    wrongHint: '從高處咻一聲往低處溜，是哪個方向喔！',
    successNote: '答對了！從高處溜下來就是「滑下去」！',
  },
] as const;

export const L05_STAGE4_SENTENCE_POOL: readonly L05SentenceSpec[] = [
  {
    id: 'l05-s4-sent-rainbow',
    promptText: '把三張彩虹詞卡排成完整句子！',
    orderedChunks: ['七彩的', '滑梯，', '高高在天上。'],
    wrongHint: '先放「七彩的」，再接「滑梯，」，最後放句號喔！',
    successNote: '排得好棒：「七彩的滑梯，高高在天上。」',
  },
  {
    id: 'l05-s4-sent-cotton',
    promptText: '把三張彩虹詞卡排成完整句子！',
    orderedChunks: ['好想', '爬上去，', '看一看棉花糖。'],
    wrongHint: '先說「好想」，再接「爬上去，」，最後放句號喔！',
    successNote: '排得好棒：「好想爬上去，看一看棉花糖。」',
  },
  {
    id: 'l05-s4-sent-pool',
    promptText: '把三張彩虹詞卡排成完整句子！',
    orderedChunks: ['好想', '滑下去，', '看一看泡泡池。'],
    wrongHint: '先說「好想」，再接「滑下去，」，最後放句號喔！',
    successNote: '排得好棒：「好想滑下去，看一看泡泡池。」',
  },
  {
    id: 'l05-s4-sent-cloud',
    promptText: '把三張彩虹詞卡排成完整句子！',
    orderedChunks: ['天上的', '白雲，', '像棉花糖。'],
    wrongHint: '先放「天上的」，再接「白雲，」，最後放句號喔！',
    successNote: '排得好棒：「天上的白雲，像棉花糖。」',
  },
] as const;

export function generateL05Stage4Round(rng: RngFn = Math.random): L05Stage4Question[] {
  const pickedFill = shuffleWithRng(L05_STAGE4_PATTERN_FILL_POOL, rng).slice(0, 2);
  const pickedSent = shuffleWithRng(L05_STAGE4_SENTENCE_POOL, rng).slice(0, 2);

  const fillQuestions: L05Stage4PatternFillQuestion[] = pickedFill.map((spec) => {
    const rawOpts: L05PatternFillOption[] = [
      { id: `${spec.id}-correct`, label: spec.correctChoice, isCorrect: true },
      { id: `${spec.id}-d1`, label: spec.distractors[0], isCorrect: false },
      { id: `${spec.id}-d2`, label: spec.distractors[1], isCorrect: false },
    ];
    const shuffled = shuffleWithRng(rawOpts, rng);
    return {
      kind: 'pattern-fill',
      id: spec.id,
      promptText: spec.promptText,
      sentenceDisplay: spec.sentenceDisplay,
      correctChoice: spec.correctChoice,
      options: [shuffled[0], shuffled[1], shuffled[2]] as const,
      wrongHint: spec.wrongHint,
      successNote: spec.successNote,
      misconceptionOnWrong: 'l05_sentence_pattern_mix',
    };
  });

  const sentenceQuestions: L05Stage4SentenceQuestion[] = pickedSent.map((spec) => {
    const ordered: readonly [L05SentenceCard, L05SentenceCard, L05SentenceCard] = [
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
      misconceptionOnWrong: 'l05_sentence_pattern_mix',
    };
  });

  // Interleave: Pattern Fill -> Sentence Order -> Pattern Fill -> Sentence Order
  return [fillQuestions[0], sentenceQuestions[0], fillQuestions[1], sentenceQuestions[1]];
}

// ============================================================================
// STAGE 5: 【彩虹思維挑戰室】 (Reuses 3 Shared Thinking Games, PR #9 aligned)
// ============================================================================

export interface L05GuessCandidateData {
  id: string;
  char: Lesson05Char;
  cardTag: string;
  /** Left-right structure: 泡, 彩, 好, 沒, 棉, 池 */
  isLeftRight: boolean;
  /** Fourth tone (ˋ): 泡, 上, 看, 下 */
  isFourthTone: boolean;
}

export interface L05Stage5TwoQuestionChallenge {
  kind: 'two-question-guess';
  id: string;
  promptText: string;
  candidates: readonly [
    L05GuessCandidateData,
    L05GuessCandidateData,
    L05GuessCandidateData,
    L05GuessCandidateData,
  ];
  targetId: string;
}

export type L05SillyEvidenceKind =
  | 'mei-tone'
  | 'up-down-dir'
  | 'chi-water-radical'
  | 'climb-cloud';

export interface L05Stage5SillyChallenge {
  kind: 'silly-assistant';
  id: string;
  promptText: string;
  evidenceKind: L05SillyEvidenceKind;
  evidenceCaption: string;
  cards: readonly [SillyAssistantCard, SillyAssistantCard];
}

export type L05StoryStepVisualId =
  | 'text-rainbow'
  | 'text-cotton'
  | 'text-pool'
  | 'park-climb'
  | 'park-look'
  | 'park-land'
  | 'rain-sun'
  | 'rain-arch'
  | 'rain-wish';

export interface L05Stage5OrderItem {
  id: string;
  orderIndex: 0 | 1 | 2;
  label: string;
  visualId: L05StoryStepVisualId;
}

export interface L05Stage5OrderChallenge {
  kind: 'three-step-order';
  id: string;
  promptText: string;
  items: readonly [L05Stage5OrderItem, L05Stage5OrderItem, L05Stage5OrderItem];
  wrongHint: string;
}

export type L05Stage5Challenge =
  | L05Stage5TwoQuestionChallenge
  | L05Stage5SillyChallenge
  | L05Stage5OrderChallenge;

/**
 * 4 strictly disjoint quadrants across all 12 official Lesson 5 characters:
 *   Q1 (leftRight=true,  fourthTone=true ): 泡                     (1)
 *   Q2 (leftRight=true,  fourthTone=false): 彩, 好, 沒, 棉, 池     (5)
 *   Q3 (leftRight=false, fourthTone=true ): 上, 看, 下             (3)
 *   Q4 (leftRight=false, fourthTone=false): 想, 爬, 花             (3)
 * Total unique 4-card quartets = 1 * 5 * 3 * 3 = 45; x 4 targets = 180/180 unique locks.
 */
export const L05_STAGE5_QUADRANTS = {
  leftRightFourth: ['泡'] as readonly Lesson05Char[],
  leftRightOther: ['彩', '好', '沒', '棉', '池'] as readonly Lesson05Char[],
  nonLeftRightFourth: ['上', '看', '下'] as readonly Lesson05Char[],
  nonLeftRightOther: ['想', '爬', '花'] as readonly Lesson05Char[],
} as const;

export const L05_CHAR_STRUCTURE_META: Readonly<
  Record<Lesson05Char, { isLeftRight: boolean; isFourthTone: boolean }>
> = {
  泡: { isLeftRight: true, isFourthTone: true },
  彩: { isLeftRight: true, isFourthTone: false },
  好: { isLeftRight: true, isFourthTone: false },
  沒: { isLeftRight: true, isFourthTone: false },
  棉: { isLeftRight: true, isFourthTone: false },
  池: { isLeftRight: true, isFourthTone: false },
  上: { isLeftRight: false, isFourthTone: true },
  看: { isLeftRight: false, isFourthTone: true },
  下: { isLeftRight: false, isFourthTone: true },
  想: { isLeftRight: false, isFourthTone: false },
  爬: { isLeftRight: false, isFourthTone: false },
  花: { isLeftRight: false, isFourthTone: false },
};

export interface L05SillyPairSpec {
  id: string;
  evidenceKind: L05SillyEvidenceKind;
  evidenceCaption: string;
  sillyStatement: string;
  sillyPlainTargetChars?: readonly string[];
  correctStatement: string;
  correctPlainTargetChars?: readonly string[];
  wrongHintWhenPickingCorrect: string;
}

export const L05_STAGE5_SILLY_POOL: readonly L05SillyPairSpec[] = [
  {
    id: 'l05-silly-mei-tone',
    evidenceKind: 'mei-tone',
    evidenceCaption: '念念看「有無」的讀音',
    sillyStatement: '「沒有」的「沒」念四聲 ㄇㄛˋ',
    sillyPlainTargetChars: ['沒'],
    correctStatement: '「沒有」的「沒」念二聲 ㄇㄟˊ',
    correctPlainTargetChars: ['沒'],
    wrongHintWhenPickingCorrect: '這張牌說得對喔！再找出把讀音說錯的迷糊牌。',
  },
  {
    id: 'l05-silly-up-down',
    evidenceKind: 'up-down-dir',
    evidenceCaption: '比一比上和下的方向',
    sillyStatement: '「上」和「下」方向一模一樣',
    correctStatement: '「上」往高處，「下」往低處',
    wrongHintWhenPickingCorrect: '這張牌說得對喔！上和下方向相反，找出說錯的牌！',
  },
  {
    id: 'l05-silly-chi-radical',
    evidenceKind: 'chi-water-radical',
    evidenceCaption: '看清楚左邊部首形狀',
    sillyStatement: '「泡泡池」的「池」左邊是木字旁',
    sillyPlainTargetChars: ['池'],
    correctStatement: '「泡泡池」的「池」左邊是三點水',
    correctPlainTargetChars: ['池'],
    wrongHintWhenPickingCorrect: '這張牌說得對喔！再找出把部首說錯的迷糊牌。',
  },
  {
    id: 'l05-silly-climb-cloud',
    evidenceKind: 'climb-cloud',
    evidenceCaption: '往高處雲朵走的方向',
    sillyStatement: '往高處雲朵要「滑下去」才能到',
    correctStatement: '往高處雲朵要「爬上去」才能到',
    wrongHintWhenPickingCorrect: '這張牌說得對喔！往高處雲朵不是滑下去喔！',
  },
] as const;

export interface L05OrderSetSpec {
  id: string;
  promptText: string;
  wrongHint: string;
  steps: readonly [
    { label: string; visualId: L05StoryStepVisualId },
    { label: string; visualId: L05StoryStepVisualId },
    { label: string; visualId: L05StoryStepVisualId },
  ];
}

export const L05_STAGE5_ORDER_SETS: readonly L05OrderSetSpec[] = [
  {
    id: 'l05-order-text',
    promptText: '《七彩的滑梯》課文怎麼依序說的？',
    wrongHint: '先看高高七彩滑梯，再爬上去看糖，最後滑下去！',
    steps: [
      { label: '七彩的滑梯，高高在天上。', visualId: 'text-rainbow' },
      { label: '好想爬上去，看一看有沒有棉花糖？', visualId: 'text-cotton' },
      { label: '好想滑下去，看一看有沒有泡泡池？', visualId: 'text-pool' },
    ],
  },
  {
    id: 'l05-order-park',
    promptText: '到公園玩滑梯，動作先後順序是？',
    wrongHint: '先排好隊爬上去，再坐頂端看下面，最後滑下來！',
    steps: [
      { label: '排好隊，一步一步爬上去。', visualId: 'park-climb' },
      { label: '坐在滑梯頂端，看一看下面。', visualId: 'park-look' },
      { label: '咻一聲滑下去，開開心心落地。', visualId: 'park-land' },
    ],
  },
  {
    id: 'l05-order-rain',
    promptText: '雨後看見大彩虹，事情怎麼發生？',
    wrongHint: '先大雨停了太陽露臉，才出現彩虹，大家才抬頭看！',
    steps: [
      { label: '大雨停了，太陽公公露臉。', visualId: 'rain-sun' },
      { label: '天空出現七彩的大彩虹。', visualId: 'rain-arch' },
      { label: '大家抬頭看一看，好想爬上去玩。', visualId: 'rain-wish' },
    ],
  },
] as const;

export function generateL05Stage5Round(rng: RngFn = Math.random): L05Stage5Challenge[] {
  // Game 1: Two-Question Guess (strictly 1 char from each of the 4 disjoint quadrants)
  const pickedChars = shuffleWithRng(
    [
      pickOne(L05_STAGE5_QUADRANTS.leftRightFourth, rng),
      pickOne(L05_STAGE5_QUADRANTS.leftRightOther, rng),
      pickOne(L05_STAGE5_QUADRANTS.nonLeftRightFourth, rng),
      pickOne(L05_STAGE5_QUADRANTS.nonLeftRightOther, rng),
    ],
    rng,
  );
  const candidates = pickedChars.map((ch, idx) => {
    const meta = L05_CHAR_STRUCTURE_META[ch];
    return {
      id: `l05-cand-${idx}`,
      char: ch,
      cardTag: `彩虹字卡 ${idx + 1}`,
      isLeftRight: meta.isLeftRight,
      isFourthTone: meta.isFourthTone,
    };
  }) as [
    L05GuessCandidateData,
    L05GuessCandidateData,
    L05GuessCandidateData,
    L05GuessCandidateData,
  ];
  const target = pickOne(candidates, rng);

  const game1: L05Stage5TwoQuestionChallenge = {
    kind: 'two-question-guess',
    id: `l05-g1-${target.char}`,
    promptText: '問 2 個問題，猜猜彩虹藏了哪張字卡？',
    candidates,
    targetId: target.id,
  };

  // Game 2: Silly Assistant Court (2 neutral-tag cards, randomized order)
  const sillySpec = pickOne(L05_STAGE5_SILLY_POOL, rng);
  const sillyFirst = rng() < 0.5;
  const sillyCard: SillyAssistantCard = {
    id: `${sillySpec.id}-silly`,
    neutralTag: sillyFirst ? '彩虹牌 A' : '彩虹牌 B',
    statement: sillySpec.sillyStatement,
    plainTargetChars: sillySpec.sillyPlainTargetChars,
    isSilly: true,
    wrongHint: '',
    misconceptionOnWrong: 'l05_thinking_logic_mix',
  };
  const correctCard: SillyAssistantCard = {
    id: `${sillySpec.id}-correct`,
    neutralTag: sillyFirst ? '彩虹牌 B' : '彩虹牌 A',
    statement: sillySpec.correctStatement,
    plainTargetChars: sillySpec.correctPlainTargetChars,
    isSilly: false,
    wrongHint: sillySpec.wrongHintWhenPickingCorrect,
    misconceptionOnWrong: 'l05_thinking_logic_mix',
  };
  const game2: L05Stage5SillyChallenge = {
    kind: 'silly-assistant',
    id: sillySpec.id,
    promptText: '迷糊小助手說錯了！哪一張牌有錯？',
    evidenceKind: sillySpec.evidenceKind,
    evidenceCaption: sillySpec.evidenceCaption,
    cards: sillyFirst ? [sillyCard, correctCard] : [correctCard, sillyCard],
  };

  // Game 3: Three-Step Chronological Order (strictly deranged)
  const orderSpec = pickOne(L05_STAGE5_ORDER_SETS, rng);
  const orderedItems: readonly [L05Stage5OrderItem, L05Stage5OrderItem, L05Stage5OrderItem] = [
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
  const game3: L05Stage5OrderChallenge = {
    kind: 'three-step-order',
    id: orderSpec.id,
    promptText: orderSpec.promptText,
    items: derangeThree(orderedItems, rng),
    wrongHint: orderSpec.wrongHint,
  };

  return [game1, game2, game3];
}
