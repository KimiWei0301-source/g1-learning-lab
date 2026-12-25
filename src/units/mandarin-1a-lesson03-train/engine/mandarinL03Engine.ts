/**
 * Pure TypeScript question & challenge generator for Hanlin Grade-1 Mandarin 1A
 * Lesson 3 《火車過山洞》 ── 象形變身 × 小火車掛車廂 (`mandarin-1a-lesson03-train`).
 *
 * Strictly ZERO React imports. Injectable `rng` supports deterministic unit tests,
 * 100-round stress verification, Stage 3 dual-car verification, and exhaustive 120/120
 * four-quadrant mathematical proof.
 */

import type { MandarinL03MisconceptionCode } from '../../../types/learning';
import { pickWithCooldown } from '../../../utils/recentQuestionPool';

export interface L03ChoiceOption {
  id: string;
  label: string;
  isCorrect: boolean;
  /** Gentle amber hint when this distractor is tapped (<= 30 Chinese chars) */
  wrongHint?: string;
}

/** Official 11 characters for Hanlin 1A Lesson 3 《火車過山洞》 */
export const LESSON03_CHARS = [
  '火',
  '車',
  '山',
  '洞',
  '個',
  '又',
  '出',
  '小',
  '堆',
  '開',
  '心',
] as const;

export type Lesson03Char = (typeof LESSON03_CHARS)[number];

/** Official lesson text lines */
export const LESSON03_TEXT_LINES = [
  '來來來，一起玩，你一個，我一個，',
  '一個又一個，做出小火車，',
  '一個又一個，堆出大山洞。',
  'ㄨㄨㄨ—— 火車過山洞，開開心心一起玩。',
] as const;

function shuffleArray<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickOne<T>(items: readonly T[], rng: () => number): T {
  const idx = Math.min(items.length - 1, Math.floor(rng() * items.length));
  return items[idx];
}

/**
 * Derangement shuffle for 3 items: guarantees output order is NEVER [0, 1, 2].
 */
export function derangeThreeL03<T extends { orderIndex: 0 | 1 | 2 }>(
  items: readonly [T, T, T],
  rng: () => number = Math.random,
): [T, T, T] {
  const derangements: ReadonlyArray<readonly [0 | 1 | 2, 0 | 1 | 2, 0 | 1 | 2]> = [
    [1, 2, 0],
    [2, 0, 1],
    [1, 0, 2],
    [2, 1, 0],
    [0, 2, 1],
  ];
  const pattern = pickOne(derangements, rng);
  return [items[pattern[0]], items[pattern[1]], items[pattern[2]]];
}

// ============================================================================
// Stage 1: 火車鳴笛認字站 (11 chars, 4 balanced groups: 3 + 3 + 3 + 2)
// Groups: {火, 車, 山} | {洞, 堆, 個} | {又, 出, 小} | {開, 心}
// ============================================================================

export type L03Stage1GroupKey =
  | 'pictograph-trio'
  | 'tunnel-ge-trio'
  | 'action-trio'
  | 'happy-pair';

export interface L03Stage1CharSpec {
  char: Lesson03Char;
  group: L03Stage1GroupKey;
  reading: string;
  distractors: readonly [string, string];
  promptText: string;
  /** Target Hanzi isolated to plain font inside the prompt to prevent Zhuyin spoilers */
  plainTargetChars?: readonly string[];
  /** Anti-spoiler hint: MUST NEVER contain `char` itself */
  wrongHint: string;
  successNote: string;
}

export const L03_STAGE1_CHAR_BANK: readonly L03Stage1CharSpec[] = [
  {
    char: '火',
    group: 'pictograph-trio',
    reading: 'ㄏㄨㄛˇ',
    distractors: ['ㄏㄨㄛˋ', 'ㄈㄨㄛˇ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這張字卡聲母是 ㄏ，而且是三聲拐個彎喔！',
    successNote: '答對了！小火車的「火」念 ㄏㄨㄛˇ！',
  },
  {
    char: '車',
    group: 'pictograph-trio',
    reading: 'ㄔㄜ',
    distractors: ['ㄘㄜ', 'ㄔㄜˊ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這張字卡聲母是翹舌音 ㄔ，念平平的一聲喔！',
    successNote: '答對了！小火車的「車」念 ㄔㄜ！',
  },
  {
    char: '山',
    group: 'pictograph-trio',
    reading: 'ㄕㄢ',
    distractors: ['ㄙㄢ', 'ㄕㄤ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這張字卡是翹舌音 ㄕ，韻母是 ㄢ 不是 ㄤ 喔！',
    successNote: '答對了！大山洞的「山」念 ㄕㄢ！',
  },
  {
    char: '洞',
    group: 'tunnel-ge-trio',
    reading: 'ㄉㄨㄥˋ',
    distractors: ['ㄉㄨㄥˇ', 'ㄊㄨㄥˋ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這張字卡聲母是 ㄉ 不送氣，而且是四聲喔！',
    successNote: '答對了！大山洞的「洞」念 ㄉㄨㄥˋ！',
  },
  {
    char: '堆',
    group: 'tunnel-ge-trio',
    reading: 'ㄉㄨㄟ',
    distractors: ['ㄉㄨㄟˋ', 'ㄊㄨㄟ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這張字卡聲母是 ㄉ 不送氣，念平平的一聲喔！',
    successNote: '答對了！堆出山洞的「堆」念 ㄉㄨㄟ！',
  },
  {
    char: '個',
    group: 'tunnel-ge-trio',
    reading: 'ㄍㄜ˙',
    distractors: ['ㄍㄜˇ', 'ㄎㄜˋ'],
    promptText: '「一個」的「個」怎麼念？',
    plainTargetChars: ['個'],
    wrongHint: '這張字卡念起來短短輕輕的，是輕聲喔！',
    successNote: '答對了！「一個」的「個」念輕聲 ㄍㄜ˙！',
  },
  {
    char: '又',
    group: 'action-trio',
    reading: 'ㄧㄡˋ',
    distractors: ['ㄧㄡˇ', 'ㄧㄡ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這張字卡是四聲往下掉，念起來短促有力喔！',
    successNote: '答對了！一個又一個的「又」念 ㄧㄡˋ！',
  },
  {
    char: '出',
    group: 'action-trio',
    reading: 'ㄔㄨ',
    distractors: ['ㄘㄨ', 'ㄔㄨˊ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這張字卡聲母是翹舌音 ㄔ，念平平的一聲喔！',
    successNote: '答對了！做出火車的「出」念 ㄔㄨ！',
  },
  {
    char: '小',
    group: 'action-trio',
    reading: 'ㄒㄧㄠˇ',
    distractors: ['ㄒㄧㄠˋ', 'ㄕㄠˇ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這張字卡是 ㄒ 開頭，而且是三聲拐個彎喔！',
    successNote: '答對了！小火車的「小」念 ㄒㄧㄠˇ！',
  },
  {
    char: '開',
    group: 'happy-pair',
    reading: 'ㄎㄞ',
    distractors: ['ㄍㄞ', 'ㄎㄞˇ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這張字卡有送氣音 ㄎ，念平平的一聲喔！',
    successNote: '答對了！開開心心的「開」念 ㄎㄞ！',
  },
  {
    char: '心',
    group: 'happy-pair',
    reading: 'ㄒㄧㄣ',
    distractors: ['ㄒㄧㄥ', 'ㄒㄧㄣˊ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這張字卡韻母是 ㄣ，念平平的一聲喔！',
    successNote: '答對了！開開心心的「心」念 ㄒㄧㄣ！',
  },
] as const;

export interface L03Stage1Question {
  id: string;
  targetChar: Lesson03Char;
  group: L03Stage1GroupKey;
  promptText: string;
  plainTargetChars?: readonly string[];
  correctReading: string;
  options: readonly [L03ChoiceOption, L03ChoiceOption, L03ChoiceOption];
  wrongHint: string;
  successNote: string;
}

export function generateL03Stage1Round(rng: () => number = Math.random): L03Stage1Question[] {
  const groups: readonly L03Stage1GroupKey[] = [
    'pictograph-trio',
    'tunnel-ge-trio',
    'action-trio',
    'happy-pair',
  ];
  const picked = groups.map((g) => {
    const pool = L03_STAGE1_CHAR_BANK.filter((item) => item.group === g);
    return pickWithCooldown(`m1l03:s1:${g}`, pool, 1, (item) => item.char, rng)[0];
  });

  const ordered = shuffleArray(picked, rng);

  return ordered.map((spec, idx) => {
    const rawOptions: L03ChoiceOption[] = [
      { id: `${spec.char}-correct`, label: spec.reading, isCorrect: true },
      {
        id: `${spec.char}-d1`,
        label: spec.distractors[0],
        isCorrect: false,
        wrongHint: spec.wrongHint,
      },
      {
        id: `${spec.char}-d2`,
        label: spec.distractors[1],
        isCorrect: false,
        wrongHint: spec.wrongHint,
      },
    ];
    const shuffled = shuffleArray(rawOptions, rng) as [
      L03ChoiceOption,
      L03ChoiceOption,
      L03ChoiceOption,
    ];
    return {
      id: `l03-s1-${idx + 1}-${spec.char}`,
      targetChar: spec.char,
      group: spec.group,
      promptText: spec.promptText,
      plainTargetChars: spec.plainTargetChars,
      correctReading: spec.reading,
      options: shuffled,
      wrongHint: spec.wrongHint,
      successNote: spec.successNote,
    };
  });
}

// ============================================================================
// Stage 2: 象形字變身魔術 (8 pictograph/structure morph specs, 2 core + 2 structure)
// ============================================================================

export type L03PictographVisualKind =
  | 'fire'
  | 'mountain'
  | 'train-car'
  | 'heart'
  | 'pebbles'
  | 'open-door'
  | 'earth-pile'
  | 'water-cave';

export type L03Stage2GroupKey = 'core-pictograph' | 'structure-image';

export interface L03Stage2PictographSpec {
  id: string;
  group: L03Stage2GroupKey;
  promptText: string;
  visualKind: L03PictographVisualKind;
  correctChar: Lesson03Char;
  distractors: readonly [Lesson03Char, Lesson03Char];
  /** Anti-spoiler hint: MUST NEVER contain `correctChar` itself */
  wrongHint: string;
  successNote: string;
}

export const L03_STAGE2_PICTOGRAPH_BANK: readonly L03Stage2PictographSpec[] = [
  {
    id: 'pic-fire',
    group: 'core-pictograph',
    promptText: '看左邊跳動的光焰，會變身成哪個字？',
    visualKind: 'fire',
    correctChar: '火',
    distractors: ['山', '小'],
    wrongHint: '橘紅光焰中間高高、左右各有亮點，像哪張字卡？',
    successNote: '變身成功！跳動的火焰就是象形字「火」！',
  },
  {
    id: 'pic-mountain',
    group: 'core-pictograph',
    promptText: '看左邊三座高高尖峰，會變身成哪個字？',
    visualKind: 'mountain',
    correctChar: '山',
    distractors: ['出', '火'],
    wrongHint: '中間最高、左右兩座矮峰連在一起，像哪張字卡？',
    successNote: '變身成功！三座山峰就是象形字「山」！',
  },
  {
    id: 'pic-train-car',
    group: 'core-pictograph',
    promptText: '看左邊圓輪和箱子，會變身成哪個字？',
    visualKind: 'train-car',
    correctChar: '車',
    distractors: ['開', '洞'],
    wrongHint: '中間方方框、上下兩橫加直軸，像哪張字卡？',
    successNote: '變身成功！車廂和輪子就是象形字「車」！',
  },
  {
    id: 'pic-heart',
    group: 'core-pictograph',
    promptText: '胸口撲通撲通跳，會變身成哪個字？',
    visualKind: 'heart',
    correctChar: '心',
    distractors: ['小', '又'],
    wrongHint: '下面彎彎一條勾，上面藏著三個點，像哪張字卡？',
    successNote: '變身成功！跳動的小愛心就是象形字「心」！',
  },
  {
    id: 'pic-pebbles',
    group: 'structure-image',
    promptText: '看左邊三顆細細石粒，會變身成哪個字？',
    visualKind: 'pebbles',
    correctChar: '小',
    distractors: ['火', '心'],
    wrongHint: '中間豎勾、左右各一點像細石粒，像哪張字卡？',
    successNote: '變身成功！三顆小石粒就是「小」！',
  },
  {
    id: 'pic-open-door',
    group: 'structure-image',
    promptText: '看左邊雙手往外推門，會變身成哪個字？',
    visualKind: 'open-door',
    correctChar: '開',
    distractors: ['出', '車'],
    wrongHint: '大門裡面有兩橫兩豎像雙手推門，是哪張字卡？',
    successNote: '變身成功！雙手推開大門就是「開」！',
  },
  {
    id: 'pic-earth-pile',
    group: 'structure-image',
    promptText: '泥土一塊一塊疊高高，左邊是「土」的是？',
    visualKind: 'earth-pile',
    correctChar: '堆',
    distractors: ['洞', '山'],
    wrongHint: '找找看左邊藏著「土」字旁的那一張字卡喔！',
    successNote: '變身成功！泥土疊高高就是「土」字旁的「堆」！',
  },
  {
    id: 'pic-water-cave',
    group: 'structure-image',
    promptText: '水滴穿過大石壁，左邊是三點水的是？',
    visualKind: 'water-cave',
    correctChar: '洞',
    distractors: ['堆', '個'],
    wrongHint: '找找看左邊藏著三點水的那一張字卡喔！',
    successNote: '變身成功！水流穿過山壁就是三點水的「洞」！',
  },
] as const;

export interface L03Stage2Question {
  id: string;
  specId: string;
  group: L03Stage2GroupKey;
  promptText: string;
  visualKind: L03PictographVisualKind;
  correctChar: Lesson03Char;
  options: readonly [L03ChoiceOption, L03ChoiceOption, L03ChoiceOption];
  wrongHint: string;
  successNote: string;
}

export function generateL03Stage2Round(rng: () => number = Math.random): L03Stage2Question[] {
  const corePool = L03_STAGE2_PICTOGRAPH_BANK.filter((q) => q.group === 'core-pictograph');
  const structPool = L03_STAGE2_PICTOGRAPH_BANK.filter((q) => q.group === 'structure-image');

  const pickedCore = pickWithCooldown('m1l03:s2:core-pictograph', corePool, 2, (q) => q.id, rng);
  const pickedStruct = pickWithCooldown('m1l03:s2:structure-image', structPool, 2, (q) => q.id, rng);
  const selected = shuffleArray([...pickedCore, ...pickedStruct], rng);

  return selected.map((spec, idx) => {
    const rawOptions: L03ChoiceOption[] = [
      { id: `${spec.id}-correct`, label: spec.correctChar, isCorrect: true },
      {
        id: `${spec.id}-d1`,
        label: spec.distractors[0],
        isCorrect: false,
        wrongHint: spec.wrongHint,
      },
      {
        id: `${spec.id}-d2`,
        label: spec.distractors[1],
        isCorrect: false,
        wrongHint: spec.wrongHint,
      },
    ];
    const shuffled = shuffleArray(rawOptions, rng) as [
      L03ChoiceOption,
      L03ChoiceOption,
      L03ChoiceOption,
    ];
    return {
      id: `l03-s2-${idx + 1}-${spec.id}`,
      specId: spec.id,
      group: spec.group,
      promptText: spec.promptText,
      visualKind: spec.visualKind,
      correctChar: spec.correctChar,
      options: shuffled,
      wrongHint: spec.wrongHint,
      successNote: spec.successNote,
    };
  });
}

// ============================================================================
// Stage 3: 小火車掛車廂 (6 dual-slot phrase coupling tasks, 4 per round)
// ============================================================================

export type L03TrainCarRole = 'first' | 'second' | 'distractor';

export interface L03TrainCarOption {
  id: string;
  text: string;
  role: L03TrainCarRole;
  carColor: 'sky' | 'amber' | 'emerald';
}

export interface L03Stage3CouplingSpec {
  id: string;
  promptText: string;
  firstCar: string;
  secondCar: string;
  distractorCar: string;
  fullPhrase: string;
  wrongOrderHint: string;
  wrongDistractorHint: string;
  successNote: string;
}

export const L03_STAGE3_COUPLING_BANK: readonly L03Stage3CouplingSpec[] = [
  {
    id: 'couple-make-train',
    promptText: '幫火車掛上 2 節車廂：做火車！',
    firstCar: '做出',
    secondCar: '小火車',
    distractorCar: '大山洞',
    fullPhrase: '做出小火車',
    wrongOrderHint: '兩節車廂順序反囉！點車廂拆下來，先放「做出」再接「小火車」！',
    wrongDistractorHint: '這題要做火車喔！點車廂拆下，換成「做出」和「小火車」！',
    successNote: 'ㄨㄨㄨ！掛對「做出小火車」，火車開進山洞囉！',
  },
  {
    id: 'couple-pile-tunnel',
    promptText: '幫火車掛上 2 節車廂：疊山洞！',
    firstCar: '堆出',
    secondCar: '大山洞',
    distractorCar: '小火車',
    fullPhrase: '堆出大山洞',
    wrongOrderHint: '順序反囉！點車廂拆下來，先放「堆出」再接「大山洞」！',
    wrongDistractorHint: '這題要疊山洞喔！點車廂拆下，掛上「堆出」和「大山洞」！',
    successNote: 'ㄨㄨㄨ！掛對「堆出大山洞」，火車開過去囉！',
  },
  {
    id: 'couple-one-by-one',
    promptText: '積木一塊接一塊，掛上 2 節車廂！',
    firstCar: '一個',
    secondCar: '又一個',
    distractorCar: '過山洞',
    fullPhrase: '一個又一個',
    wrongOrderHint: '順序反囉！先掛「一個」，後面再接「又一個」喔！',
    wrongDistractorHint: '積木一塊接一塊，課文裡怎麼說？拆下換掛看看！',
    successNote: 'ㄨㄨㄨ！掛對「一個又一個」，積木排好出發！',
  },
  {
    id: 'couple-pass-tunnel',
    promptText: '火車鳴笛出發了，掛上 2 節車廂！',
    firstCar: '火車',
    secondCar: '過山洞',
    distractorCar: '堆出來',
    fullPhrase: '火車過山洞',
    wrongOrderHint: '順序反囉！先放「火車」，後面再接「過山洞」喔！',
    wrongDistractorHint: '火車鳴笛要開去哪裡呢？點車廂拆下再試試看！',
    successNote: 'ㄨㄨㄨ！掛對「火車過山洞」，鳴笛前進囉！',
  },
  {
    id: 'couple-happy-play',
    promptText: '大家笑哈哈，掛上 2 節車廂！',
    firstCar: '開開心心',
    secondCar: '一起玩',
    distractorCar: '大山洞',
    fullPhrase: '開開心心一起玩',
    wrongOrderHint: '順序反囉！先掛「開開心心」，再掛「一起玩」喔！',
    wrongDistractorHint: '大家笑哈哈要怎麼說呢？把多出來的車廂拆下換掛吧！',
    successNote: 'ㄨㄨㄨ！掛對「開開心心一起玩」，出發囉！',
  },
  {
    id: 'couple-you-and-me',
    promptText: '一人拿一塊積木，掛上 2 節車廂！',
    firstCar: '你一個，',
    secondCar: '我一個',
    distractorCar: '小火車',
    fullPhrase: '你一個，我一個',
    wrongOrderHint: '順序反囉！先掛有逗號的「你一個，」，再接「我一個」！',
    wrongDistractorHint: '一人拿一塊積木，拆下多餘車廂，掛上你和我的車廂吧！',
    successNote: 'ㄨㄨㄨ！掛對「你一個，我一個」，大家一起玩！',
  },
  {
    id: 'couple-come-play',
    promptText: '招手邀大家來玩，掛上 2 節車廂！',
    firstCar: '來來來，',
    secondCar: '一起玩',
    distractorCar: '大山洞',
    fullPhrase: '來來來，一起玩',
    wrongOrderHint: '順序反囉！先掛有逗號的「來來來，」，再接「一起玩」！',
    wrongDistractorHint: '這題要熱情邀大家一起玩喔！拆下多餘車廂換掛吧！',
    successNote: 'ㄨㄨㄨ！掛對「來來來，一起玩」，大家來囉！',
  },
  {
    id: 'couple-small-train-go',
    promptText: '小火車要出發了，掛上 2 節車廂！',
    firstCar: '小火車',
    secondCar: '開出來',
    distractorCar: '山洞裡',
    fullPhrase: '小火車開出來',
    wrongOrderHint: '順序反囉！先放「小火車」，後面再接「開出來」喔！',
    wrongDistractorHint: '這題要讓小火車開出來喔！把不合的車廂拆下換掛！',
    successNote: 'ㄨㄨㄨ！掛對「小火車開出來」，鳴笛出發！',
  },
  {
    id: 'couple-pile-high',
    promptText: '積木疊得高高的，掛上 2 節車廂！',
    firstCar: '小積木',
    secondCar: '堆高高',
    distractorCar: '過山洞',
    fullPhrase: '小積木堆高高',
    wrongOrderHint: '順序反囉！先掛「小積木」，再接「堆高高」喔！',
    wrongDistractorHint: '這題要把積木疊高高喔！拆下多餘車廂換掛看看！',
    successNote: 'ㄨㄨㄨ！掛對「小積木堆高高」，好壯觀！',
  },
  {
    id: 'couple-open-heart',
    promptText: '和好朋友玩得好歡喜，掛上 2 節車廂！',
    firstCar: '大家',
    secondCar: '真開心',
    distractorCar: '大山洞',
    fullPhrase: '大家真開心',
    wrongOrderHint: '順序反囉！先掛「大家」，後面再接「真開心」喔！',
    wrongDistractorHint: '這題要說大家玩得很歡喜喔！換掛對的兩節車廂吧！',
    successNote: 'ㄨㄨㄨ！掛對「大家真開心」，笑聲滿山谷！',
  },
  {
    id: 'couple-big-tunnel',
    promptText: '火車慢慢開進洞裡，掛上 2 節車廂！',
    firstCar: '開進',
    secondCar: '大山洞',
    distractorCar: '你一個',
    fullPhrase: '開進大山洞',
    wrongOrderHint: '順序反囉！先放「開進」，後面再接「大山洞」喔！',
    wrongDistractorHint: '這題要讓火車開進山洞喔！拆下不合的車廂換掛吧！',
    successNote: 'ㄨㄨㄨ！掛對「開進大山洞」，準備穿過去囉！',
  },
  {
    id: 'couple-out-tunnel',
    promptText: '火車穿過山洞見陽光，掛上 2 節車廂！',
    firstCar: '衝出',
    secondCar: '大山洞',
    distractorCar: '堆出來',
    fullPhrase: '衝出大山洞',
    wrongOrderHint: '順序反囉！先掛「衝出」，後面再接「大山洞」喔！',
    wrongDistractorHint: '火車要穿出山洞見陽光囉！拆下不合車廂再試試！',
    successNote: 'ㄨㄨㄨ！掛對「衝出大山洞」，看見亮陽光囉！',
  },
] as const;

export interface L03Stage3Question {
  id: string;
  specId: string;
  promptText: string;
  cars: readonly [L03TrainCarOption, L03TrainCarOption, L03TrainCarOption];
  fullPhrase: string;
  wrongOrderHint: string;
  wrongDistractorHint: string;
  successNote: string;
}

export function generateL03Stage3Round(rng: () => number = Math.random): L03Stage3Question[] {
  const picked = pickWithCooldown(
    'm1l03:s3:coupling',
    L03_STAGE3_COUPLING_BANK,
    4,
    (spec) => spec.id,
    rng,
  );
  const colors: readonly ['sky', 'amber', 'emerald'] = ['sky', 'amber', 'emerald'];

  return picked.map((spec, idx) => {
    const ordered: [
      { id: string; text: string; role: L03TrainCarRole; orderIndex: 0 | 1 | 2 },
      { id: string; text: string; role: L03TrainCarRole; orderIndex: 0 | 1 | 2 },
      { id: string; text: string; role: L03TrainCarRole; orderIndex: 0 | 1 | 2 },
    ] = [
      { id: `${spec.id}-first`, text: spec.firstCar, role: 'first', orderIndex: 0 },
      { id: `${spec.id}-second`, text: spec.secondCar, role: 'second', orderIndex: 1 },
      { id: `${spec.id}-dist`, text: spec.distractorCar, role: 'distractor', orderIndex: 2 },
    ];
    const deranged = derangeThreeL03(ordered, rng);
    const cars = deranged.map((item, cIdx): L03TrainCarOption => ({
      id: item.id,
      text: item.text,
      role: item.role,
      carColor: colors[cIdx],
    })) as [L03TrainCarOption, L03TrainCarOption, L03TrainCarOption];

    return {
      id: `l03-s3-${idx + 1}-${spec.id}`,
      specId: spec.id,
      promptText: spec.promptText,
      cars,
      fullPhrase: spec.fullPhrase,
      wrongOrderHint: spec.wrongOrderHint,
      wrongDistractorHint: spec.wrongDistractorHint,
      successNote: spec.successNote,
    };
  });
}

// ============================================================================
// Stage 4: 疊詞節奏過山洞 (2 rhythm/reduplication + 2 3-card sentence ordering)
// ============================================================================

export interface L03Stage4RhythmSpec {
  id: string;
  promptText: string;
  correctLabel: string;
  distractors: readonly [string, string];
  wrongHint: string;
  successNote: string;
}

export const L03_STAGE4_RHYTHM_POOL: readonly L03Stage4RhythmSpec[] = [
  {
    id: 'rhythm-kaixin',
    promptText: '把「開心」變成更熱鬧的疊詞！',
    correctLabel: '開開心心',
    distractors: ['心心開開', '開開小小'],
    wrongHint: '照順序每個字念兩次：開、開、心、心喔！',
    successNote: '答對了！「開心」變成「開開心心」，好熱鬧！',
  },
  {
    id: 'rhythm-daxiao',
    promptText: '把「大小」變成重疊的說法！',
    correctLabel: '大大小小',
    distractors: ['大小大小', '小小大大'],
    wrongHint: '先把「大」念兩次，再把「小」念兩次喔！',
    successNote: '答對了！「大小」重疊起來就是「大大小小」！',
  },
  {
    id: 'rhythm-yige',
    promptText: '積木一塊接一塊，課文裡怎麼說？',
    correctLabel: '一個又一個',
    distractors: ['一個不一個', '又個一又個'],
    wrongHint: '想想看積木排好時，「一個」中間要加「又」喔！',
    successNote: '答對了！積木一塊接一塊就是「一個又一個」！',
  },
  {
    id: 'rhythm-whistle',
    promptText: '小火車過山洞時，發出什麼聲音？',
    correctLabel: 'ㄨㄨㄨ——',
    distractors: ['哈哈哈哈', '呼呼呼呼'],
    wrongHint: '課文裡小火車鳴笛時，會發出長長的 ㄨㄨㄨ 喔！',
    successNote: '答對了！小火車鳴笛發出「ㄨㄨㄨ——」的聲音！',
  },
  {
    id: 'rhythm-huanxi',
    promptText: '把「歡喜」變成更熱鬧的疊詞！',
    correctLabel: '歡歡喜喜',
    distractors: ['喜喜歡歡', '歡喜歡喜'],
    wrongHint: '先把「歡」念兩次，再把「喜」念兩次喔！',
    successNote: '答對了！「歡喜」變疊詞就是「歡歡喜喜」！',
  },
  {
    id: 'rhythm-kuaile',
    promptText: '把「快樂」變成更熱鬧的疊詞！',
    correctLabel: '快快樂樂',
    distractors: ['樂樂快快', '快快小小'],
    wrongHint: '先把「快」念兩次，再把「樂」念兩次喔！',
    successNote: '答對了！「快樂」變疊詞就是「快快樂樂」！',
  },
  {
    id: 'rhythm-lailai',
    promptText: '熱情邀朋友一起玩，課文開頭怎麼念？',
    correctLabel: '來來來，一起玩',
    distractors: ['走走走，不玩了', '停停停，站原地'],
    wrongHint: '課文開頭招手喊三次「來」，請大家一起玩喔！',
    successNote: '答對了！熱情招呼就是「來來來，一起玩」！',
  },
  {
    id: 'rhythm-pingan',
    promptText: '火車安全抵達，把「平安」變成疊詞！',
    correctLabel: '平平安安',
    distractors: ['安安平平', '平平開開'],
    wrongHint: '先把「平」念兩次，再把「安」念兩次喔！',
    successNote: '答對了！「平安」重疊起來就是「平平安安」！',
  },
] as const;

export interface L03SentenceToken {
  id: string;
  orderIndex: 0 | 1 | 2;
  text: string;
}

export interface L03Stage4SentenceSpec {
  id: string;
  tokens: readonly [string, string, string];
  fullSentence: string;
  wrongHint: string;
}

export const L03_STAGE4_SENTENCE_POOL: readonly L03Stage4SentenceSpec[] = [
  {
    id: 'sent-make-train',
    tokens: ['一個', '又一個，', '做出小火車。'],
    fullSentence: '一個又一個，做出小火車。',
    wrongHint: '先放「一個」，再接有逗號的「又一個，」，最後放句號喔！',
  },
  {
    id: 'sent-pile-tunnel',
    tokens: ['一個', '又一個，', '堆出大山洞。'],
    fullSentence: '一個又一個，堆出大山洞。',
    wrongHint: '先放「一個」再放「又一個，」，最後堆出大山洞喔！',
  },
  {
    id: 'sent-happy-tunnel',
    tokens: ['火車', '過山洞，', '開開心心一起玩。'],
    fullSentence: '火車過山洞，開開心心一起玩。',
    wrongHint: '先說「火車」再接「過山洞，」，句號放最後喔！',
  },
  {
    id: 'sent-play-train',
    tokens: ['你一個，', '我一個，', '一起玩火車。'],
    fullSentence: '你一個，我一個，一起玩火車。',
    wrongHint: '先說「你一個，」再接「我一個，」，最後一起玩火車喔！',
  },
  {
    id: 'sent-come-play-blocks',
    tokens: ['來來來，', '大家一起', '玩積木。'],
    fullSentence: '來來來，大家一起玩積木。',
    wrongHint: '先喊「來來來，」，再接「大家一起」，最後放句號喔！',
  },
  {
    id: 'sent-train-whistle',
    tokens: ['小火車', '鳴笛出發，', '開進山洞。'],
    fullSentence: '小火車鳴笛出發，開進山洞。',
    wrongHint: '先放「小火車」，再鳴笛出發，最後開進山洞喔！',
  },
  {
    id: 'sent-out-sunshine',
    tokens: ['火車衝出', '大山洞，', '看見陽光。'],
    fullSentence: '火車衝出大山洞，看見陽光。',
    wrongHint: '先放「火車衝出」，再接「大山洞，」，最後看見陽光喔！',
  },
  {
    id: 'sent-happy-friends',
    tokens: ['好朋友', '開開心心，', '做出小火車。'],
    fullSentence: '好朋友開開心心，做出小火車。',
    wrongHint: '先說「好朋友」，再放「開開心心，」，最後做出小火車！',
  },
] as const;

export interface L03Stage4RhythmQuestion {
  id: string;
  kind: 'rhythm';
  specId: string;
  promptText: string;
  options: readonly [L03ChoiceOption, L03ChoiceOption, L03ChoiceOption];
  wrongHint: string;
  successNote: string;
}

export interface L03Stage4SentenceQuestion {
  id: string;
  kind: 'sentence-order';
  specId: string;
  promptText: string;
  shuffledCards: readonly [L03SentenceToken, L03SentenceToken, L03SentenceToken];
  fullSentence: string;
  wrongHint: string;
}

export type L03Stage4Question = L03Stage4RhythmQuestion | L03Stage4SentenceQuestion;

export function generateL03Stage4Round(rng: () => number = Math.random): L03Stage4Question[] {
  const chosenRhythm = pickWithCooldown(
    'm1l03:s4:rhythm',
    L03_STAGE4_RHYTHM_POOL,
    2,
    (spec) => spec.id,
    rng,
  );
  const chosenSent = pickWithCooldown(
    'm1l03:s4:sent',
    L03_STAGE4_SENTENCE_POOL,
    2,
    (spec) => spec.id,
    rng,
  );

  const rhythmQs: L03Stage4RhythmQuestion[] = chosenRhythm.map((spec, idx) => {
    const rawOpts: L03ChoiceOption[] = [
      { id: `${spec.id}-correct`, label: spec.correctLabel, isCorrect: true },
      {
        id: `${spec.id}-d1`,
        label: spec.distractors[0],
        isCorrect: false,
        wrongHint: spec.wrongHint,
      },
      {
        id: `${spec.id}-d2`,
        label: spec.distractors[1],
        isCorrect: false,
        wrongHint: spec.wrongHint,
      },
    ];
    const shuffled = shuffleArray(rawOpts, rng) as [
      L03ChoiceOption,
      L03ChoiceOption,
      L03ChoiceOption,
    ];
    return {
      id: `l03-s4-rhy-${idx + 1}-${spec.id}`,
      kind: 'rhythm',
      specId: spec.id,
      promptText: spec.promptText,
      options: shuffled,
      wrongHint: spec.wrongHint,
      successNote: spec.successNote,
    };
  });

  const sentQs: L03Stage4SentenceQuestion[] = chosenSent.map((spec, idx) => {
    const orderedTokens: [L03SentenceToken, L03SentenceToken, L03SentenceToken] = [
      { id: `${spec.id}-tok-0`, orderIndex: 0, text: spec.tokens[0] },
      { id: `${spec.id}-tok-1`, orderIndex: 1, text: spec.tokens[1] },
      { id: `${spec.id}-tok-2`, orderIndex: 2, text: spec.tokens[2] },
    ];
    return {
      id: `l03-s4-sent-${idx + 1}-${spec.id}`,
      kind: 'sentence-order',
      specId: spec.id,
      promptText: '把三節車廂詞卡依順序排成一句話！',
      shuffledCards: derangeThreeL03(orderedTokens, rng),
      fullSentence: spec.fullSentence,
      wrongHint: spec.wrongHint,
    };
  });

  return [rhythmQs[0], sentQs[0], rhythmQs[1], sentQs[1]];
}

// ============================================================================
// Stage 5: 山洞思維挑戰室 (Reuses 3 shared Thinking Games, PR #9 aligned)
// ============================================================================

export interface L03WordCardCandidate {
  id: string;
  char: Lesson03Char;
  isLeftRight: boolean;
  isFirstTone: boolean;
  cardTag: string;
}

/**
 * Mathematically verified 4 disjoint quadrants (1 x 2 x 5 x 3 = 30 quartets x 4 targets = 120 cases).
 * Q1: 是「左邊＋右邊」的字嗎？ (`isLeftRightStructureL03`)
 * Q2: 讀音是一聲（沒標符號）嗎？ (`isFirstToneCharL03`)
 */
export const L03_STAGE5_FOUR_QUADRANTS = {
  leftRightAndFirstTone: ['堆'] as const satisfies readonly Lesson03Char[],
  leftRightOnly: ['洞', '個'] as const satisfies readonly Lesson03Char[],
  firstToneOnly: ['車', '山', '出', '開', '心'] as const satisfies readonly Lesson03Char[],
  neither: ['火', '又', '小'] as const satisfies readonly Lesson03Char[],
} as const;

export function isLeftRightStructureL03(char: Lesson03Char): boolean {
  return char === '堆' || char === '洞' || char === '個';
}

export function isFirstToneCharL03(char: Lesson03Char): boolean {
  return (
    char === '堆' ||
    char === '車' ||
    char === '山' ||
    char === '出' ||
    char === '開' ||
    char === '心'
  );
}

export interface L03Stage5TwoQuestionChallenge {
  id: string;
  kind: 'two-question-guess';
  promptText: string;
  candidates: readonly [
    L03WordCardCandidate,
    L03WordCardCandidate,
    L03WordCardCandidate,
    L03WordCardCandidate,
  ];
  targetId: string;
}

export type L03SillyEvidenceKind =
  | 'char-dui'
  | 'char-dong'
  | 'blocks-ge'
  | 'happy-smiles';

export interface L03SillyCardSpec {
  id: string;
  neutralTag: string;
  statement: string;
  isSilly: boolean;
  misconceptionOnWrong: MandarinL03MisconceptionCode;
  wrongHint: string;
  plainTargetChars?: readonly string[];
}

export interface L03Stage5SillyChallenge {
  id: string;
  kind: 'silly-assistant';
  promptText: string;
  evidenceKind: L03SillyEvidenceKind;
  evidenceCaption: string;
  cards: readonly [L03SillyCardSpec, L03SillyCardSpec];
}

export type L03StoryStepVisualId =
  | 'text-gather'
  | 'text-build'
  | 'text-tunnel'
  | 'blocks-pile'
  | 'blocks-train'
  | 'blocks-cave'
  | 'trip-whistle'
  | 'trip-dark'
  | 'trip-sun';

export interface L03OrderStepSpec {
  id: string;
  orderIndex: 0 | 1 | 2;
  label: string;
  visualId: L03StoryStepVisualId;
}

export interface L03Stage5OrderChallenge {
  id: string;
  kind: 'three-step-order';
  promptText: string;
  items: readonly [L03OrderStepSpec, L03OrderStepSpec, L03OrderStepSpec];
  wrongHint: string;
}

export type L03Stage5Challenge =
  | L03Stage5TwoQuestionChallenge
  | L03Stage5SillyChallenge
  | L03Stage5OrderChallenge;

interface RawL03SillyPair {
  id: string;
  evidenceKind: L03SillyEvidenceKind;
  evidenceCaption: string;
  sillyStatement: string;
  truthfulStatement: string;
  wrongHintOnTruthful: string;
  misconception: MandarinL03MisconceptionCode;
  plainTargetChars?: readonly string[];
}

export const L03_STAGE5_SILLY_POOL: readonly RawL03SillyPair[] = [
  {
    id: 'silly-dui-radical',
    evidenceKind: 'char-dui',
    evidenceCaption: '看清楚左邊部首',
    sillyStatement: '「堆」大山洞左邊是三點水',
    truthfulStatement: '「堆」大山洞左邊是「土」字旁',
    wrongHintOnTruthful: '這張牌說得對喔！再找出把部首說錯的那張迷糊牌。',
    misconception: 'l03_pictograph_shape_mix',
    plainTargetChars: ['堆'],
  },
  {
    id: 'silly-dong-radical',
    evidenceKind: 'char-dong',
    evidenceCaption: '看清楚左邊部首',
    sillyStatement: '「山洞」的「洞」左邊是「土」字旁',
    truthfulStatement: '「山洞」的「洞」左邊是三點水',
    wrongHintOnTruthful: '這張牌說得對喔！再找出把部首說錯的那張迷糊牌。',
    misconception: 'l03_pictograph_shape_mix',
    plainTargetChars: ['洞'],
  },
  {
    id: 'silly-ge-neutral',
    evidenceKind: 'blocks-ge',
    evidenceCaption: '積木排成一長排',
    sillyStatement: '「一個」的「個」念三聲 ㄍㄜˇ',
    truthfulStatement: '「一個」的「個」念輕聲 ㄍㄜ˙',
    wrongHintOnTruthful: '這張牌念對了喔！請找出念錯聲調的那張迷糊牌。',
    misconception: 'l03_neutral_ge_tone_mix',
    plainTargetChars: ['個'],
  },
  {
    id: 'silly-kaixin-redup',
    evidenceKind: 'happy-smiles',
    evidenceCaption: '火車過山洞一起笑',
    sillyStatement: '「開心」變疊詞要說「心心開開」',
    truthfulStatement: '「開心」變疊詞要說「開開心心」',
    wrongHintOnTruthful: '這張牌說得對喔！點出把疊詞說錯的那張迷糊牌。',
    misconception: 'l03_reduplication_order_mix',
  },
  {
    id: 'silly-dui-reading',
    evidenceKind: 'char-dui',
    evidenceCaption: '看清楚字卡怎麼念',
    sillyStatement: '「堆出」的「堆」念三聲 ㄉㄨㄟˇ',
    truthfulStatement: '「堆出」的「堆」念一聲 ㄉㄨㄟ',
    wrongHintOnTruthful: '這張牌念對了喔！請找出念錯聲調的那張迷糊牌。',
    misconception: 'l03_neutral_ge_tone_mix',
    plainTargetChars: ['堆'],
  },
  {
    id: 'silly-dong-reading',
    evidenceKind: 'char-dong',
    evidenceCaption: '看清楚字卡怎麼念',
    sillyStatement: '「山洞」的「洞」念二聲 ㄉㄨㄥˊ',
    truthfulStatement: '「山洞」的「洞」念四聲 ㄉㄨㄥˋ',
    wrongHintOnTruthful: '這張牌念對了喔！請找出念錯聲調的那張迷糊牌。',
    misconception: 'l03_neutral_ge_tone_mix',
    plainTargetChars: ['洞'],
  },
  {
    id: 'silly-ge-chain',
    evidenceKind: 'blocks-ge',
    evidenceCaption: '積木一個接一個排好',
    sillyStatement: '「一個又一個」表示桌上只有一塊積木',
    truthfulStatement: '「一個又一個」表示好多塊積木接在一起',
    wrongHintOnTruthful: '這張牌說得對喔！點出把意思說反的那張迷糊牌。',
    misconception: 'l03_reduplication_order_mix',
  },
  {
    id: 'silly-lailai-invite',
    evidenceKind: 'happy-smiles',
    evidenceCaption: '好朋友一起開心笑',
    sillyStatement: '「來來來」是叫大家快點走開不要玩',
    truthfulStatement: '「來來來」是熱情邀大家一起來玩',
    wrongHintOnTruthful: '這張牌說得對喔！點出把意思說錯的那張迷糊牌。',
    misconception: 'l03_reduplication_order_mix',
  },
] as const;

interface RawL03OrderSet {
  id: string;
  promptText: string;
  steps: readonly [
    { label: string; visualId: L03StoryStepVisualId },
    { label: string; visualId: L03StoryStepVisualId },
    { label: string; visualId: L03StoryStepVisualId },
  ];
  wrongHint: string;
}

export const L03_STAGE5_ORDER_SETS: readonly RawL03OrderSet[] = [
  {
    id: 'order-l03-text',
    promptText: '照課文《火車過山洞》的順序排排站！',
    steps: [
      { label: '來來來，一起玩，你一個，我一個。', visualId: 'text-gather' },
      { label: '做出小火車，堆出大山洞。', visualId: 'text-build' },
      { label: '火車過山洞，開開心心一起玩。', visualId: 'text-tunnel' },
    ],
    wrongHint: '先邀大家一起玩，再做出火車和山洞，最後火車過山洞！',
  },
  {
    id: 'order-build-train',
    promptText: '大家搭積木火車，先做哪一件事？',
    steps: [
      { label: '大家拿出好多積木排成一排。', visualId: 'blocks-pile' },
      { label: '一個又一個，先做出小火車。', visualId: 'blocks-train' },
      { label: '再堆出大山洞，讓火車開過去。', visualId: 'blocks-cave' },
    ],
    wrongHint: '先拿出積木排好，再做出小火車，最後堆出大山洞！',
  },
  {
    id: 'order-tunnel-trip',
    promptText: '小火車過山洞探險，事情怎麼發生？',
    steps: [
      { label: '小火車鳴笛出發，準備過山洞。', visualId: 'trip-whistle' },
      { label: '火車慢慢開進黑黑的山洞裡。', visualId: 'trip-dark' },
      { label: '衝出山洞見陽光，大家開心歡呼。', visualId: 'trip-sun' },
    ],
    wrongHint: '先鳴笛準備出發，再慢慢開進山洞，最後衝出見陽光！',
  },
  {
    id: 'order-sibling-track',
    promptText: '兄妹合作搭積木，先做哪一件事？',
    steps: [
      { label: '先打開積木盒，把積木排出來。', visualId: 'blocks-pile' },
      { label: '你一個我一個，接成小火車。', visualId: 'blocks-train' },
      { label: '最後堆出大山洞讓火車開過。', visualId: 'blocks-cave' },
    ],
    wrongHint: '先拿出積木排出來，再接成小火車，最後堆出大山洞！',
  },
  {
    id: 'order-sunny-train',
    promptText: '搭火車出門去旅行，怎麼發生？',
    steps: [
      { label: '火車在車站鳴笛準備出發。', visualId: 'trip-whistle' },
      { label: '接著開進黑漆漆的山洞裡。', visualId: 'trip-dark' },
      { label: '穿過山洞又看見暖暖的陽光。', visualId: 'trip-sun' },
    ],
    wrongHint: '先在車站鳴笛出發，再開進山洞裡，最後穿出見陽光！',
  },
  {
    id: 'order-class-share',
    promptText: '下課在教室分享積木，怎麼排？',
    steps: [
      { label: '熱情喊「來來來，大家一起玩！」', visualId: 'text-gather' },
      { label: '一起合作做出火車和山洞。', visualId: 'text-build' },
      { label: '火車穿過山洞，大家開開心心。', visualId: 'text-tunnel' },
    ],
    wrongHint: '先邀大家一起玩，再合作做火車山洞，最後開心過山洞！',
  },
] as const;

export function generateL03Stage5Round(rng: () => number = Math.random): L03Stage5Challenge[] {
  // 1. TwoQuestionGuessGame (4 disjoint quadrants -> 30 x 4 = 120/120 unique lock)
  const drawnChars: Lesson03Char[] = [
    L03_STAGE5_FOUR_QUADRANTS.leftRightAndFirstTone[0],
    pickWithCooldown(
      'm1l03:s5:q2',
      L03_STAGE5_FOUR_QUADRANTS.leftRightOnly,
      1,
      (ch) => ch,
      rng,
    )[0],
    pickWithCooldown(
      'm1l03:s5:q3',
      L03_STAGE5_FOUR_QUADRANTS.firstToneOnly,
      1,
      (ch) => ch,
      rng,
    )[0],
    pickWithCooldown('m1l03:s5:q4', L03_STAGE5_FOUR_QUADRANTS.neither, 1, (ch) => ch, rng)[0],
  ];
  const shuffledChars = shuffleArray(drawnChars, rng);
  const candidates = shuffledChars.map((ch, idx): L03WordCardCandidate => ({
    id: `train-card-${idx + 1}-${ch}`,
    char: ch,
    isLeftRight: isLeftRightStructureL03(ch),
    isFirstTone: isFirstToneCharL03(ch),
    cardTag: `火車字卡 ${idx + 1}`,
  })) as [
    L03WordCardCandidate,
    L03WordCardCandidate,
    L03WordCardCandidate,
    L03WordCardCandidate,
  ];
  const targetCandidate = pickWithCooldown(
    'm1l03:s5:twoq-target',
    candidates,
    1,
    (c) => c.char,
    rng,
  )[0];

  const twoQ: L03Stage5TwoQuestionChallenge = {
    id: `l03-s5-twoq-${targetCandidate.char}`,
    kind: 'two-question-guess',
    promptText: '問 2 個問題，猜猜火車藏了哪張字卡？',
    candidates,
    targetId: targetCandidate.id,
  };

  // 2. SillyAssistantCourtGame
  const pair = pickWithCooldown('m1l03:s5:silly', L03_STAGE5_SILLY_POOL, 1, (p) => p.id, rng)[0];
  const sillyFirst = rng() < 0.5;
  const sillyObj: L03SillyCardSpec = {
    id: `${pair.id}-silly`,
    neutralTag: sillyFirst ? '車廂牌 A' : '車廂牌 B',
    statement: pair.sillyStatement,
    isSilly: true,
    misconceptionOnWrong: pair.misconception,
    wrongHint: pair.wrongHintOnTruthful,
    plainTargetChars: pair.plainTargetChars,
  };
  const truthObj: L03SillyCardSpec = {
    id: `${pair.id}-truth`,
    neutralTag: sillyFirst ? '車廂牌 B' : '車廂牌 A',
    statement: pair.truthfulStatement,
    isSilly: false,
    misconceptionOnWrong: pair.misconception,
    wrongHint: pair.wrongHintOnTruthful,
    plainTargetChars: pair.plainTargetChars,
  };
  const sillyChallenge: L03Stage5SillyChallenge = {
    id: `l03-s5-silly-${pair.id}`,
    kind: 'silly-assistant',
    promptText: '迷糊小助手說錯了！哪一張牌有錯？',
    evidenceKind: pair.evidenceKind,
    evidenceCaption: pair.evidenceCaption,
    cards: sillyFirst ? [sillyObj, truthObj] : [truthObj, sillyObj],
  };

  // 3. ThreeStepOrderGame (guaranteed derangement)
  const orderSet = pickWithCooldown('m1l03:s5:order', L03_STAGE5_ORDER_SETS, 1, (s) => s.id, rng)[0];
  const rawSteps: [L03OrderStepSpec, L03OrderStepSpec, L03OrderStepSpec] = [
    {
      id: `${orderSet.id}-0`,
      orderIndex: 0,
      label: orderSet.steps[0].label,
      visualId: orderSet.steps[0].visualId,
    },
    {
      id: `${orderSet.id}-1`,
      orderIndex: 1,
      label: orderSet.steps[1].label,
      visualId: orderSet.steps[1].visualId,
    },
    {
      id: `${orderSet.id}-2`,
      orderIndex: 2,
      label: orderSet.steps[2].label,
      visualId: orderSet.steps[2].visualId,
    },
  ];
  const orderChallenge: L03Stage5OrderChallenge = {
    id: `l03-s5-order-${orderSet.id}`,
    kind: 'three-step-order',
    promptText: orderSet.promptText,
    items: derangeThreeL03(rawSteps, rng),
    wrongHint: orderSet.wrongHint,
  };

  return [twoQ, sillyChallenge, orderChallenge];
}
