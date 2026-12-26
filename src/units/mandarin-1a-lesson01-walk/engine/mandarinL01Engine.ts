/**
 * Pure TypeScript question & challenge generator for Hanlin Grade-1 Mandarin 1A
 * Lesson 1 《一起走》 ── 恐龍探險左右走 (`mandarin-1a-lesson01-walk`).
 *
 * Strictly ZERO React imports. Injectable `rng` supports deterministic tests &
 * 100-round randomized stress verification.
 */

import type { MandarinL01MisconceptionCode } from '../../../types/learning';
import { pickWithCooldown } from '../../../utils/recentQuestionPool';

export type TrailHighlightMode = 'left' | 'right' | 'forward' | 'together' | 'neutral';

export interface L01ChoiceOption {
  id: string;
  label: string;
  isCorrect: boolean;
  /** Gentle amber hint when this distractor is tapped (<= 30 Chinese chars) */
  wrongHint?: string;
}

/** Official 10 characters for Hanlin 1A Lesson 1 《一起走》 */
export const LESSON01_CHARS = [
  '起',
  '走',
  '你',
  '在',
  '左',
  '我',
  '右',
  '和',
  '向',
  '前',
] as const;

export type Lesson01Char = (typeof LESSON01_CHARS)[number];

/** Official lesson text lines */
export const LESSON01_TEXT_LINES = [
  '一二一，你在左。',
  '一二一，我在右。',
  '一二一二，一起走。',
  '你和我，一起向前走。',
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
export function derangeThree<T extends { orderIndex: 0 | 1 | 2 }>(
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
// Stage 1: 生字讀音探險島 (10 chars, 4-group stratified round of 4, 3-choice)
// ============================================================================

export type Stage1GroupKey = 'left-right' | 'qi-zou' | 'xiang-qian' | 'core-four';

export interface Stage1CharSpec {
  char: Lesson01Char;
  group: Stage1GroupKey;
  reading: string;
  distractors: readonly [string, string];
  promptText: string;
  /** Target Hanzi isolated to plain font inside the prompt to prevent Zhuyin spoilers */
  plainTargetChars?: readonly string[];
  wrongHint: string;
  successNote: string;
}

export const STAGE1_CHAR_BANK: readonly Stage1CharSpec[] = [
  {
    char: '左',
    group: 'left-right',
    reading: 'ㄗㄨㄛˇ',
    distractors: ['ㄗㄡˇ', 'ㄗㄨㄛˋ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這個字是三聲，中間還有介音 ㄨ 喔！再拼拼看。',
    successNote: '答對了！左右手的「左」念 ㄗㄨㄛˇ！',
  },
  {
    char: '右',
    group: 'left-right',
    reading: 'ㄧㄡˋ',
    distractors: ['ㄧㄡˇ', 'ㄗㄨㄛˇ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '看看字下面是「口」，讀音是短促的四聲喔！',
    successNote: '答對了！右邊的「右」念 ㄧㄡˋ！',
  },
  {
    char: '起',
    group: 'qi-zou',
    reading: 'ㄑㄧˇ',
    distractors: ['ㄑㄧˋ', 'ㄐㄧˇ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這個字是三聲，而且聲母 ㄑ 有送氣音喔！',
    successNote: '答對了！一起走的「起」念 ㄑㄧˇ！',
  },
  {
    char: '走',
    group: 'qi-zou',
    reading: 'ㄗㄡˇ',
    distractors: ['ㄗㄨㄛˇ', 'ㄘㄡˇ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這個字不送氣，是三聲 ㄗ 開頭喔！',
    successNote: '答對了！走路的「走」念 ㄗㄡˇ！',
  },
  {
    char: '向',
    group: 'xiang-qian',
    reading: 'ㄒㄧㄤˋ',
    distractors: ['ㄒㄧㄤˇ', 'ㄕㄤˋ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這個字是四聲，聲母是 ㄒ 不是 ㄕ 喔！',
    successNote: '答對了！向前走的「向」念 ㄒㄧㄤˋ！',
  },
  {
    char: '前',
    group: 'xiang-qian',
    reading: 'ㄑㄧㄢˊ',
    distractors: ['ㄑㄧㄢˇ', 'ㄐㄧㄢˊ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這個字是二聲往上揚，聲母有送氣喔！',
    successNote: '答對了！前面的「前」念 ㄑㄧㄢˊ！',
  },
  {
    char: '你',
    group: 'core-four',
    reading: 'ㄋㄧˇ',
    distractors: ['ㄌㄧˇ', 'ㄋㄧˋ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這個字是鼻音 ㄋ 開頭，而且是三聲喔！',
    successNote: '答對了！你在左的「你」念 ㄋㄧˇ！',
  },
  {
    char: '在',
    group: 'core-four',
    reading: 'ㄗㄞˋ',
    distractors: ['ㄗㄞˇ', 'ㄘㄞˋ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這個字不送氣，是短促的四聲喔！',
    successNote: '答對了！在左邊的「在」念 ㄗㄞˋ！',
  },
  {
    char: '我',
    group: 'core-four',
    reading: 'ㄨㄛˇ',
    distractors: ['ㄨㄛˋ', 'ㄛˇ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '前面要先嘟起嘴巴念 ㄨ，再接三聲喔！',
    successNote: '答對了！我在右的「我」念 ㄨㄛˇ！',
  },
  {
    char: '和',
    group: 'core-four',
    reading: 'ㄏㄢˋ',
    distractors: ['ㄏㄜˊ', 'ㄏㄢˇ'],
    promptText: '「你和我」的「和」怎麼念？',
    plainTargetChars: ['和'],
    wrongHint: '想一想課文裡好朋友一起走時，這個字要念四聲喔！',
    successNote: '答對了！「你和我」念 ㄏㄢˋ，你記得好清楚！',
  },
] as const;

export interface L01Stage1Question {
  id: string;
  targetChar: Lesson01Char;
  group: Stage1GroupKey;
  promptText: string;
  plainTargetChars?: readonly string[];
  correctReading: string;
  options: readonly [L01ChoiceOption, L01ChoiceOption, L01ChoiceOption];
  wrongHint: string;
  successNote: string;
}

export function generateL01Stage1Round(rng: () => number = Math.random): L01Stage1Question[] {
  const groups: readonly Stage1GroupKey[] = ['left-right', 'qi-zou', 'xiang-qian', 'core-four'];
  const picked = groups.map((g) => {
    const pool = STAGE1_CHAR_BANK.filter((item) => item.group === g);
    return pickWithCooldown(`m1l01:s1:${g}`, pool, 1, (item) => item.char, rng)[0];
  });

  const ordered = shuffleArray(picked, rng);

  return ordered.map((spec, idx) => {
    const rawOptions: L01ChoiceOption[] = [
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
      L01ChoiceOption,
      L01ChoiceOption,
      L01ChoiceOption,
    ];
    return {
      id: `l01-s1-${idx + 1}-${spec.char}`,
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
// Stage 2: 左右部件放大鏡 (8 questions, 4 per round, plain-font single-char options)
// ============================================================================

export type Stage2ClueVisualKind =
  | 'bottom-gong'
  | 'bottom-kou'
  | 'combine-zou-ji'
  | 'radical-zou'
  | 'combine-he-kou'
  | 'left-person'
  | 'inside-tu'
  | 'inside-kou';

export type Stage2GroupKey = 'left-right' | 'qi-zou' | 'other';

export interface Stage2RadicalSpec {
  id: string;
  group: Stage2GroupKey;
  promptText: string;
  clueVisual: Stage2ClueVisualKind;
  correctChar: Lesson01Char;
  distractors: readonly [Lesson01Char, Lesson01Char];
  wrongHint: string;
  successNote: string;
}

export const STAGE2_RADICAL_BANK: readonly Stage2RadicalSpec[] = [
  {
    id: 'rad-left-gong',
    group: 'left-right',
    promptText: '哪一個字的下面是「工」？',
    clueVisual: 'bottom-gong',
    correctChar: '左',
    distractors: ['右', '在'],
    wrongHint: '再仔細看看字的最下面，是「工」還是「口」喔！',
    successNote: '答對了！「左」的下面是「工」，左工右口記得牢！',
  },
  {
    id: 'rad-right-kou',
    group: 'left-right',
    promptText: '哪一個字的下面是「口」？',
    clueVisual: 'bottom-kou',
    correctChar: '右',
    distractors: ['左', '在'],
    wrongHint: '再看看字的最下面，四方形「口」藏在哪個字？',
    successNote: '答對了！「右」的下面是「口」，左工右口好清楚！',
  },
  {
    id: 'rad-qi-combine',
    group: 'qi-zou',
    promptText: '「走」加上「己」，會變成哪個字？',
    clueVisual: 'combine-zou-ji',
    correctChar: '起',
    distractors: ['走', '前'],
    wrongHint: '看看哪個字有「走」，右邊還多了一個「己」喔！',
    successNote: '答對了！「走」加上「己」就是一起走的「起」！',
  },
  {
    id: 'rad-qi-radical',
    group: 'qi-zou',
    promptText: '哪一個字的部首是「走」？',
    clueVisual: 'radical-zou',
    correctChar: '起',
    distractors: ['向', '右'],
    wrongHint: '用放大鏡找找看，哪個字的左下方包著一個「走」？',
    successNote: '答對了！「起」的部首就是「走」喔！',
  },
  {
    id: 'rad-he-combine',
    group: 'other',
    promptText: '「禾」加上「口」，會變成哪個字？',
    clueVisual: 'combine-he-kou',
    correctChar: '和',
    distractors: ['你', '我'],
    wrongHint: '找找左邊是「禾」、右邊有一個「口」的字喔！',
    successNote: '答對了！「禾」加上「口」就是你和我的「和[ㄏㄢˋ]」！',
  },
  {
    id: 'rad-ni-person',
    group: 'other',
    promptText: '哪一個字的左邊是單人旁？',
    clueVisual: 'left-person',
    correctChar: '你',
    distractors: ['我', '和'],
    wrongHint: '看看哪個字的最左邊有一撇一豎的單人旁喔！',
    successNote: '答對了！「你」的左邊就是單人旁喔！',
  },
  {
    id: 'rad-zai-tu',
    group: 'other',
    promptText: '哪一個字的裡面藏著「土」？',
    clueVisual: 'inside-tu',
    correctChar: '在',
    distractors: ['左', '右'],
    wrongHint: '注意看字裡面的「土」，不是「工」也不是「口」喔！',
    successNote: '答對了！「在」的裡面藏著一個「土」字！',
  },
  {
    id: 'rad-xiang-kou',
    group: 'other',
    promptText: '哪一個字的裡面藏著「口」？',
    clueVisual: 'inside-kou',
    correctChar: '向',
    distractors: ['前', '我'],
    wrongHint: '像小房子一樣，裡面框住一個「口」的是哪個字？',
    successNote: '答對了！「向」的裡面就藏著一個「口」！',
  },
] as const;

export interface L01Stage2Question {
  id: string;
  specId: string;
  group: Stage2GroupKey;
  promptText: string;
  clueVisual: Stage2ClueVisualKind;
  correctChar: Lesson01Char;
  options: readonly [L01ChoiceOption, L01ChoiceOption, L01ChoiceOption];
  wrongHint: string;
  successNote: string;
}

export function generateL01Stage2Round(rng: () => number = Math.random): L01Stage2Question[] {
  const lrPool = STAGE2_RADICAL_BANK.filter((q) => q.group === 'left-right');
  const qzPool = STAGE2_RADICAL_BANK.filter((q) => q.group === 'qi-zou');
  const otherPool = STAGE2_RADICAL_BANK.filter((q) => q.group === 'other');

  const pickedLr = pickWithCooldown('m1l01:s2:left-right', lrPool, 1, (q) => q.id, rng)[0];
  const pickedQz = pickWithCooldown('m1l01:s2:qi-zou', qzPool, 1, (q) => q.id, rng)[0];
  const pickedOthers = pickWithCooldown('m1l01:s2:other', otherPool, 2, (q) => q.id, rng);

  const selected = shuffleArray([pickedLr, pickedQz, ...pickedOthers], rng);

  return selected.map((spec, idx) => {
    const rawOptions: L01ChoiceOption[] = [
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
      L01ChoiceOption,
      L01ChoiceOption,
      L01ChoiceOption,
    ];
    return {
      id: `l01-s2-${idx + 1}-${spec.id}`,
      specId: spec.id,
      group: spec.group,
      promptText: spec.promptText,
      clueVisual: spec.clueVisual,
      correctChar: spec.correctChar,
      options: shuffled,
      wrongHint: spec.wrongHint,
      successNote: spec.successNote,
    };
  });
}

// ============================================================================
// Stage 3: 恐龍小隊走哪邊 (8 questions across 4 spatial themes, 4 per round)
// ============================================================================

export type Stage3SpatialCategory = 'left' | 'right' | 'forward' | 'together';

export interface Stage3DirectionSpec {
  id: string;
  category: Stage3SpatialCategory;
  highlight: TrailHighlightMode;
  promptText: string;
  correctLabel: string;
  distractors: readonly [string, string];
  wrongHint: string;
  successNote: string;
}

export const STAGE3_DIRECTION_BANK: readonly Stage3DirectionSpec[] = [
  {
    id: 'dir-green-left',
    category: 'left',
    highlight: 'left',
    promptText: '綠恐龍站在畫面的哪一邊？',
    correctLabel: '在左邊',
    distractors: ['在右邊', '在前面'],
    wrongHint: '看看戴探險帽的綠恐龍腳下發光的石板，是在哪一邊？',
    successNote: '答對了！綠恐龍就在畫面的左邊喔！',
  },
  {
    id: 'dir-hand-left',
    category: 'left',
    highlight: 'left',
    promptText: '想舉起「工」在下面的那一隻手，是哪隻手？',
    correctLabel: '左手',
    distractors: ['右手', '雙手'],
    wrongHint: '回想「左工右口」口訣，下面是「工」的是哪隻手？',
    successNote: '答對了！「工」在下面就是「左」，舉起左手！',
  },
  {
    id: 'dir-orange-right',
    category: 'right',
    highlight: 'right',
    promptText: '橘恐龍站在畫面的哪一邊？',
    correctLabel: '在右邊',
    distractors: ['在左邊', '在後面'],
    wrongHint: '看看繫領巾的橘恐龍腳下發光的石板，是在哪一邊？',
    successNote: '答對了！橘恐龍就在畫面的右邊喔！',
  },
  {
    id: 'dir-hand-right',
    category: 'right',
    highlight: 'right',
    promptText: '想舉起「口」在下面的那一隻手，是哪隻手？',
    correctLabel: '右手',
    distractors: ['左手', '雙手'],
    wrongHint: '回想「左工右口」口訣，下面是「口」的是哪隻手？',
    successNote: '答對了！「口」在下面就是「右」，舉起右手！',
  },
  {
    id: 'dir-arrow-forward',
    category: 'forward',
    highlight: 'forward',
    promptText: '大箭頭指著路的前面，要怎麼走？',
    correctLabel: '向前走',
    distractors: ['向後退', '停下來'],
    wrongHint: '順著發光的大箭頭往前看，恐龍要往哪裡邁步？',
    successNote: '答對了！順著箭頭一起向前走吧！',
  },
  {
    id: 'dir-sign-front',
    category: 'forward',
    highlight: 'forward',
    promptText: '路標指著前面，恐龍小隊要往哪裡走？',
    correctLabel: '向前方',
    distractors: ['向後面', '回原地'],
    wrongHint: '看看發光的木頭路標指著哪裡，跟著箭頭就對囉！',
    successNote: '答對了！大家整齊地向前方出發！',
  },
  {
    id: 'dir-walk-together',
    category: 'together',
    highlight: 'together',
    promptText: '兩隻小恐龍並肩前進，要怎麼說？',
    correctLabel: '一起走',
    distractors: ['自己走', '向後走'],
    wrongHint: '兩隻小恐龍沒有分開，手牽手並肩邁步叫什麼？',
    successNote: '答對了！兩隻好朋友要「一起走」！',
  },
  {
    id: 'dir-you-and-me',
    category: 'together',
    highlight: 'together',
    promptText: '綠恐龍在左，橘恐龍在右，誰要一起走？',
    correctLabel: '你和我',
    distractors: ['只有我', '向左轉'],
    wrongHint: '課文最後一句說：「誰」一起向前走呢？',
    successNote: '答對了！就是「你和我，一起向前走」！',
  },
  {
    id: 'dir-dino-left-side',
    category: 'left',
    highlight: 'left',
    promptText: '戴探險帽的小恐龍在隊伍的哪邊？',
    correctLabel: '左邊',
    distractors: ['右邊', '後面'],
    wrongHint: '找找腳下石板發光的綠恐龍，站在哪一邊喔！',
    successNote: '答對了！戴探險帽的綠恐龍站在隊伍的左邊！',
  },
  {
    id: 'dir-dino-right-side',
    category: 'right',
    highlight: 'right',
    promptText: '戴藍色領巾的小恐龍在隊伍哪邊？',
    correctLabel: '右邊',
    distractors: ['左邊', '前面'],
    wrongHint: '找找腳下石板發光的橘恐龍，站在哪一邊喔！',
    successNote: '答對了！戴領巾的橘恐龍站在隊伍的右邊！',
  },
  {
    id: 'dir-step-forward',
    category: 'forward',
    highlight: 'forward',
    promptText: '踏步喊「一二一」，小隊要往哪邊邁步？',
    correctLabel: '往前走',
    distractors: ['往後退', '站在原地'],
    wrongHint: '看發光的路標箭頭指著前面，勇敢邁步吧！',
    successNote: '答對了！喊著一二一，一起往前走真有精神！',
  },
  {
    id: 'dir-friends-together',
    category: 'together',
    highlight: 'together',
    promptText: '好朋友牽手並肩出發，課文裡怎麼說？',
    correctLabel: '一起向前走',
    distractors: ['自己慢慢走', '向左轉個彎'],
    wrongHint: '兩隻小恐龍都發光並肩看前面，課文最後一句是？',
    successNote: '答對了！好朋友手牽手「一起向前走」！',
  },
] as const;

export interface L01Stage3Question {
  id: string;
  specId: string;
  category: Stage3SpatialCategory;
  highlight: TrailHighlightMode;
  promptText: string;
  options: readonly [L01ChoiceOption, L01ChoiceOption, L01ChoiceOption];
  wrongHint: string;
  successNote: string;
}

export function generateL01Stage3Round(rng: () => number = Math.random): L01Stage3Question[] {
  const categories: readonly Stage3SpatialCategory[] = ['left', 'right', 'forward', 'together'];
  const picked = categories.map((cat) => {
    const pool = STAGE3_DIRECTION_BANK.filter((q) => q.category === cat);
    return pickWithCooldown(`m1l01:s3:${cat}`, pool, 1, (q) => q.id, rng)[0];
  });

  const ordered = shuffleArray(picked, rng);

  return ordered.map((spec, idx) => {
    const rawOptions: L01ChoiceOption[] = [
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
    const shuffled = shuffleArray(rawOptions, rng) as [
      L01ChoiceOption,
      L01ChoiceOption,
      L01ChoiceOption,
    ];
    return {
      id: `l01-s3-${idx + 1}-${spec.id}`,
      specId: spec.id,
      category: spec.category,
      highlight: spec.highlight,
      promptText: spec.promptText,
      options: shuffled,
      wrongHint: spec.wrongHint,
      successNote: spec.successNote,
    };
  });
}

// ============================================================================
// Stage 4: 短句拼圖與小標點 (2 sentence ordering + 2 Stage-I punctuation)
// ============================================================================

export type Stage1PunctMark = '，' | '。' | '？' | '！';

export const PUNCT_MARK_NAMES: Readonly<Record<Stage1PunctMark, string>> = {
  '，': '逗號',
  '。': '句號',
  '？': '問號',
  '！': '驚嘆號',
};

export interface SentenceCardToken {
  id: string;
  orderIndex: 0 | 1 | 2;
  text: string;
}

export interface Stage4SentenceSpec {
  id: string;
  tokens: readonly [string, string, string];
  fullSentence: string;
  wrongHint: string;
}

export const STAGE4_SENTENCE_POOL: readonly Stage4SentenceSpec[] = [
  {
    id: 'sent-you-me-walk',
    tokens: ['你和我，', '一起', '向前走。'],
    fullSentence: '你和我，一起向前走。',
    wrongHint: '先說「誰」，再說「一起」做什麼喔！句號放在最後面。',
  },
  {
    id: 'sent-121-lr',
    tokens: ['一二一，', '你在左，', '我在右。'],
    fullSentence: '一二一，你在左，我在右。',
    wrongHint: '先喊踏步口令「一二一，」，再排你在左、我在右喔！',
  },
  {
    id: 'sent-dino-forward',
    tokens: ['小恐龍', '一起', '向前走。'],
    fullSentence: '小恐龍一起向前走。',
    wrongHint: '想想看：誰在走？再接「一起」和最後有句號的詞卡喔！',
  },
  {
    id: 'sent-me-you-here',
    tokens: ['我和你，', '在這裡', '一起走。'],
    fullSentence: '我和你，在這裡一起走。',
    wrongHint: '先放「我和你，」，再放地點「在這裡」，最後有句號喔！',
  },
  {
    id: 'sent-school-walk',
    tokens: ['我和你，', '排好隊', '去上學。'],
    fullSentence: '我和你，排好隊去上學。',
    wrongHint: '先放「我和你，」，再排好隊，最後去上學喔！',
  },
  {
    id: 'sent-left-right-look',
    tokens: ['過馬路，', '先看左，', '再看右。'],
    fullSentence: '過馬路，先看左，再看右。',
    wrongHint: '先說「過馬路，」，再先看左，最後有句號喔！',
  },
  {
    id: 'sent-park-step',
    tokens: ['好朋友', '手牽手', '向前走。'],
    fullSentence: '好朋友手牽手向前走。',
    wrongHint: '先說誰，再說手牽手，最後有句號的向前走喔！',
  },
  {
    id: 'sent-stand-up',
    tokens: ['大家', '站起來，', '一起向前走。'],
    fullSentence: '大家站起來，一起向前走。',
    wrongHint: '先放「大家」，再站起來，最後一起向前走喔！',
  },
] as const;

export interface Stage4PunctSpec {
  id: string;
  beforeBlank: string;
  afterBlank: string;
  correctMark: Stage1PunctMark;
  distractors: readonly [Stage1PunctMark, Stage1PunctMark];
  wrongHint: string;
  successNote: string;
}

export const STAGE4_PUNCT_POOL: readonly Stage4PunctSpec[] = [
  {
    id: 'punct-comma',
    beforeBlank: '一二一',
    afterBlank: '你在左。',
    correctMark: '，',
    distractors: ['。', '？'],
    wrongHint: '這句話還沒說完，中間停一下要用逗號喔！',
    successNote: '答對了！中間停一下用逗號「，」最順口！',
  },
  {
    id: 'punct-period',
    beforeBlank: '你和我，一起向前走',
    afterBlank: '',
    correctMark: '。',
    distractors: ['，', '？'],
    wrongHint: '這句話已經完整說完了，結尾要用句號喔！',
    successNote: '答對了！一句話說完用句號「。」畫下結尾！',
  },
  {
    id: 'punct-question',
    beforeBlank: '我們可以一起走嗎',
    afterBlank: '',
    correctMark: '？',
    distractors: ['。', '，'],
    wrongHint: '句尾有「嗎」在發問喔！問問題要用哪個標點？',
    successNote: '答對了！問問題的時候要用問號「？」喔！',
  },
  {
    id: 'punct-exclaim',
    beforeBlank: '太棒了，我們走到終點了',
    afterBlank: '',
    correctMark: '！',
    distractors: ['？', '，'],
    wrongHint: '聽起來超開心很有力氣喔！表達驚喜要用哪個標點？',
    successNote: '答對了！開心地大喊要用驚嘆號「！」喔！',
  },
  {
    id: 'punct-comma-2',
    beforeBlank: '你和我',
    afterBlank: '一起向前走。',
    correctMark: '，',
    distractors: ['。', '！'],
    wrongHint: '句子才念到一半，中間停頓一下要用逗號喔！',
    successNote: '答對了！中間停一下用逗號「，」唸起來最穩！',
  },
  {
    id: 'punct-period-2',
    beforeBlank: '一二一，我在右',
    afterBlank: '',
    correctMark: '。',
    distractors: ['，', '？'],
    wrongHint: '這句話已經說完了，最後面要放句號喔！',
    successNote: '答對了！完整說完一句話要用句號「。」！',
  },
  {
    id: 'punct-question-2',
    beforeBlank: '綠恐龍站在左邊嗎',
    afterBlank: '',
    correctMark: '？',
    distractors: ['。', '！'],
    wrongHint: '看到「嗎」就知道正在發問，尾端放問號喔！',
    successNote: '答對了！問問題的句子尾端要放問號「？」！',
  },
  {
    id: 'punct-exclaim-2',
    beforeBlank: '哇，我們一起走到了',
    afterBlank: '',
    correctMark: '！',
    distractors: ['，', '？'],
    wrongHint: '開心的歡呼語氣很有精神，尾端要用驚嘆號喔！',
    successNote: '答對了！開心的歡呼要用驚嘆號「！」！',
  },
] as const;

export interface L01Stage4SentenceQuestion {
  id: string;
  kind: 'sentence-order';
  specId: string;
  promptText: string;
  /** Pre-shuffled with strict derangement guarantee (never [0, 1, 2]) */
  shuffledCards: readonly [SentenceCardToken, SentenceCardToken, SentenceCardToken];
  fullSentence: string;
  wrongHint: string;
}

export interface L01Stage4PunctQuestion {
  id: string;
  kind: 'punctuation';
  specId: string;
  promptText: string;
  beforeBlank: string;
  afterBlank: string;
  correctMark: Stage1PunctMark;
  options: readonly [
    L01ChoiceOption & { mark: Stage1PunctMark },
    L01ChoiceOption & { mark: Stage1PunctMark },
    L01ChoiceOption & { mark: Stage1PunctMark },
  ];
  wrongHint: string;
  successNote: string;
}

export type L01Stage4Question = L01Stage4SentenceQuestion | L01Stage4PunctQuestion;

export function generateL01Stage4Round(rng: () => number = Math.random): L01Stage4Question[] {
  const chosenSentences = pickWithCooldown(
    'm1l01:s4:sent',
    STAGE4_SENTENCE_POOL,
    2,
    (spec) => spec.id,
    rng,
  );
  const chosenPuncts = pickWithCooldown(
    'm1l01:s4:punct',
    STAGE4_PUNCT_POOL,
    2,
    (spec) => spec.id,
    rng,
  );

  const sentenceQuestions: L01Stage4SentenceQuestion[] = chosenSentences.map((spec, idx) => {
    const orderedTokens: [SentenceCardToken, SentenceCardToken, SentenceCardToken] = [
      { id: `${spec.id}-tok-0`, orderIndex: 0, text: spec.tokens[0] },
      { id: `${spec.id}-tok-1`, orderIndex: 1, text: spec.tokens[1] },
      { id: `${spec.id}-tok-2`, orderIndex: 2, text: spec.tokens[2] },
    ];
    return {
      id: `l01-s4-sent-${idx + 1}-${spec.id}`,
      kind: 'sentence-order',
      specId: spec.id,
      promptText: '把三張詞卡依順序排成一句話！',
      shuffledCards: derangeThree(orderedTokens, rng),
      fullSentence: spec.fullSentence,
      wrongHint: spec.wrongHint,
    };
  });

  const punctQuestions: L01Stage4PunctQuestion[] = chosenPuncts.map((spec, idx) => {
    const rawOpts: Array<L01ChoiceOption & { mark: Stage1PunctMark }> = [
      {
        id: `${spec.id}-correct`,
        mark: spec.correctMark,
        label: `${spec.correctMark} ${PUNCT_MARK_NAMES[spec.correctMark]}`,
        isCorrect: true,
      },
      {
        id: `${spec.id}-d1`,
        mark: spec.distractors[0],
        label: `${spec.distractors[0]} ${PUNCT_MARK_NAMES[spec.distractors[0]]}`,
        isCorrect: false,
        wrongHint: spec.wrongHint,
      },
      {
        id: `${spec.id}-d2`,
        mark: spec.distractors[1],
        label: `${spec.distractors[1]} ${PUNCT_MARK_NAMES[spec.distractors[1]]}`,
        isCorrect: false,
        wrongHint: spec.wrongHint,
      },
    ];
    const shuffled = shuffleArray(rawOpts, rng) as [
      L01ChoiceOption & { mark: Stage1PunctMark },
      L01ChoiceOption & { mark: Stage1PunctMark },
      L01ChoiceOption & { mark: Stage1PunctMark },
    ];
    return {
      id: `l01-s4-punct-${idx + 1}-${spec.id}`,
      kind: 'punctuation',
      specId: spec.id,
      promptText: '哪一個小標點要回到格子裡？',
      beforeBlank: spec.beforeBlank,
      afterBlank: spec.afterBlank,
      correctMark: spec.correctMark,
      options: shuffled,
      wrongHint: spec.wrongHint,
      successNote: spec.successNote,
    };
  });

  // Interleave [sentence, punctuation, sentence, punctuation] so child alternates smoothly
  return [sentenceQuestions[0], punctQuestions[0], sentenceQuestions[1], punctQuestions[1]];
}

// ============================================================================
// Stage 5: 一起走思維挑戰室 (Reuses 3 shared Thinking Games)
// ============================================================================

export interface L01WordCardCandidate {
  id: string;
  char: Lesson01Char;
  /** Zhuyin-safe display token (explicitly locks 和 -> 和[ㄏㄢˋ]) */
  zhuyinDisplay: string;
  hasMouth: boolean;
  isDirection: boolean;
  cardTag: string;
}

/**
 * Mathematically verified 4 disjoint quadrants (2 x 1 x 2 x 5 = 80 combinations).
 * Every 4-card draw (1 per quadrant) is uniquely identified by 2 yes/no questions:
 * Q1: 字裡面有「口」嗎？ (`hasMouth`)
 * Q2: 是表示方向的字嗎？ (`isDirection`)
 */
export const STAGE5_FOUR_QUADRANTS = {
  mouthAndDirection: ['右', '向'] as const satisfies readonly Lesson01Char[],
  mouthOnly: ['和'] as const satisfies readonly Lesson01Char[],
  directionOnly: ['左', '前'] as const satisfies readonly Lesson01Char[],
  neither: ['起', '走', '你', '在', '我'] as const satisfies readonly Lesson01Char[],
} as const;

export function hasMouthComponent(char: Lesson01Char): boolean {
  return char === '右' || char === '向' || char === '和';
}

export function isDirectionChar(char: Lesson01Char): boolean {
  return char === '右' || char === '向' || char === '左' || char === '前';
}

export interface L01Stage5TwoQuestionChallenge {
  id: string;
  kind: 'two-question-guess';
  promptText: string;
  candidates: readonly [
    L01WordCardCandidate,
    L01WordCardCandidate,
    L01WordCardCandidate,
    L01WordCardCandidate,
  ];
  targetId: string;
}

export type L01SillyEvidenceKind = 'char-left' | 'trail-together' | 'sentence-board' | 'trail-left';

export interface L01SillyCardSpec {
  id: string;
  neutralTag: string;
  statement: string;
  isSilly: boolean;
  misconceptionOnWrong: MandarinL01MisconceptionCode;
  wrongHint: string;
  plainTargetChars?: readonly string[];
}

export interface L01Stage5SillyChallenge {
  id: string;
  kind: 'silly-assistant';
  promptText: string;
  evidenceKind: L01SillyEvidenceKind;
  evidenceCaption: string;
  cards: readonly [L01SillyCardSpec, L01SillyCardSpec];
}

export type L01StoryStepVisualId =
  | 'text-left'
  | 'text-right'
  | 'text-forward'
  | 'go-shoes'
  | 'go-lr'
  | 'go-hands'
  | 'bridge-look'
  | 'bridge-line'
  | 'bridge-step';

export interface L01OrderStepSpec {
  id: string;
  orderIndex: 0 | 1 | 2;
  label: string;
  visualId: L01StoryStepVisualId;
}

export interface L01Stage5OrderChallenge {
  id: string;
  kind: 'three-step-order';
  promptText: string;
  items: readonly [L01OrderStepSpec, L01OrderStepSpec, L01OrderStepSpec];
  wrongHint: string;
}

export type L01Stage5Challenge =
  | L01Stage5TwoQuestionChallenge
  | L01Stage5SillyChallenge
  | L01Stage5OrderChallenge;

interface RawSillyPair {
  id: string;
  evidenceKind: L01SillyEvidenceKind;
  evidenceCaption: string;
  sillyStatement: string;
  truthfulStatement: string;
  wrongHintOnTruthful: string;
  misconception: MandarinL01MisconceptionCode;
  plainTargetChars?: readonly string[];
}

export const STAGE5_SILLY_POOL: readonly RawSillyPair[] = [
  {
    id: 'silly-left-bottom',
    evidenceKind: 'char-left',
    evidenceCaption: '放大鏡看「左」的下面',
    sillyStatement: '「左」字下面是「口」',
    truthfulStatement: '「左」字下面是「工」',
    wrongHintOnTruthful: '這張牌說得對喔！再找出把「左」的下面說錯的那張牌。',
    misconception: 'left_right_radical_swap',
    plainTargetChars: ['左'],
  },
  {
    id: 'silly-he-reading',
    evidenceKind: 'trail-together',
    evidenceCaption: '恐龍並肩念課文',
    sillyStatement: '「你和我」的「和」念 ㄏㄜˊ',
    truthfulStatement: '「你和我」的「和」念 ㄏㄢˋ',
    wrongHintOnTruthful: '「你和我」真的念 ㄏㄢˋ 喔！請點出念錯的那張牌。',
    misconception: 'tone_or_reading_mix',
    plainTargetChars: ['和'],
  },
  {
    id: 'silly-end-punct',
    evidenceKind: 'sentence-board',
    evidenceCaption: '一二一，你在左。',
    sillyStatement: '一句話說完要用逗號「，」',
    truthfulStatement: '一句話說完要用句號「。」',
    wrongHintOnTruthful: '一句話說完確實要用句號喔！請找出說錯的牌。',
    misconception: 'sentence_or_punct_mix',
  },
  {
    id: 'silly-green-left',
    evidenceKind: 'trail-left',
    evidenceCaption: '看綠恐龍站哪一邊',
    sillyStatement: '綠恐龍在左邊卻說「在右邊」',
    truthfulStatement: '綠恐龍在左邊要說「在左邊」',
    wrongHintOnTruthful: '綠恐龍真的在左邊喔！點出方向說反的那張迷糊牌。',
    misconception: 'direction_word_swap',
  },
  {
    id: 'silly-left-reading',
    evidenceKind: 'char-left',
    evidenceCaption: '看清楚字卡怎麼念',
    sillyStatement: '「左邊」的「左」念翹舌音 ㄓㄨㄛˇ',
    truthfulStatement: '「左邊」的「左」念平舌音 ㄗㄨㄛˇ',
    wrongHintOnTruthful: '這張牌念對了喔！請找出念錯聲母的那張迷糊牌。',
    misconception: 'tone_or_reading_mix',
    plainTargetChars: ['左'],
  },
  {
    id: 'silly-together-walk',
    evidenceKind: 'trail-together',
    evidenceCaption: '看看兩隻恐龍怎麼走',
    sillyStatement: '「一起走」是指自己一個人分開走',
    truthfulStatement: '「一起走」是指你和我並肩向前走',
    wrongHintOnTruthful: '這張牌說得對喔！點出把「一起」說錯的那張牌。',
    misconception: 'direction_word_swap',
  },
  {
    id: 'silly-comma-pause',
    evidenceKind: 'sentence-board',
    evidenceCaption: '一二一，我在右。',
    sillyStatement: '話還沒說完，中間停一下要用句號「。」',
    truthfulStatement: '話還沒說完，中間停一下要用逗號「，」',
    wrongHintOnTruthful: '中間停一下確實要用逗號喔！請找出說錯的牌。',
    misconception: 'sentence_or_punct_mix',
  },
  {
    id: 'silly-lr-opposite',
    evidenceKind: 'trail-left',
    evidenceCaption: '比一比兩隻恐龍的位置',
    sillyStatement: '「左」和「右」指的是同一個方向',
    truthfulStatement: '「左」和「右」是相反的兩個方向',
    wrongHintOnTruthful: '左和右確實是相反方向喔！請找出說錯的那張牌。',
    misconception: 'direction_word_swap',
  },
] as const;

interface RawOrderSet {
  id: string;
  promptText: string;
  steps: readonly [
    { label: string; visualId: L01StoryStepVisualId },
    { label: string; visualId: L01StoryStepVisualId },
    { label: string; visualId: L01StoryStepVisualId },
  ];
  wrongHint: string;
}

export const STAGE5_ORDER_SETS: readonly RawOrderSet[] = [
  {
    id: 'order-lesson-text',
    promptText: '照課文《一起走》的順序排排站！',
    steps: [
      { label: '一二一，你在左。', visualId: 'text-left' },
      { label: '一二一，我在右。', visualId: 'text-right' },
      { label: '你和我，一起向前走。', visualId: 'text-forward' },
    ],
    wrongHint: '先念你在左，再念我在右，最後才一起向前走喔！',
  },
  {
    id: 'order-go-out',
    promptText: '出門一起走，先做哪一件事？',
    steps: [
      { label: '穿好鞋子站起來。', visualId: 'go-shoes' },
      { label: '你在左，我在右。', visualId: 'go-lr' },
      { label: '手牽手一起向前走。', visualId: 'go-hands' },
    ],
    wrongHint: '要先穿好鞋子站起來，排好左右，最後再手牽手向前走！',
  },
  {
    id: 'order-dino-bridge',
    promptText: '小恐龍要過橋了，怎麼排才安全？',
    steps: [
      { label: '先看左邊和右邊。', visualId: 'bridge-look' },
      { label: '大家排好小隊伍。', visualId: 'bridge-line' },
      { label: '一步一步向前走。', visualId: 'bridge-step' },
    ],
    wrongHint: '過橋要先看左邊和右邊，再排好隊伍，最後一步一步走！',
  },
  {
    id: 'order-school-line',
    promptText: '上學排路隊，先做哪一件事？',
    steps: [
      { label: '拿好書包穿好鞋子。', visualId: 'go-shoes' },
      { label: '同學在走廊排好隊伍。', visualId: 'bridge-line' },
      { label: '你和我一起向前走出門。', visualId: 'go-hands' },
    ],
    wrongHint: '要先穿好鞋子，在走廊排好隊，最後才一起走出門！',
  },
  {
    id: 'order-forest-trail',
    promptText: '兩隻恐龍逛森林，先發生什麼事？',
    steps: [
      { label: '綠恐龍先站到左邊石板。', visualId: 'text-left' },
      { label: '橘恐龍再站到右邊石板。', visualId: 'text-right' },
      { label: '兩隻恐龍一起向前探險。', visualId: 'text-forward' },
    ],
    wrongHint: '先左邊石板，再右邊石板，最後一起向前探險喔！',
  },
  {
    id: 'order-sports-march',
    promptText: '運動會進場踏步，怎麼排才對？',
    steps: [
      { label: '先看左邊和右邊對齊。', visualId: 'bridge-look' },
      { label: '喊一二一，你在左我在右。', visualId: 'go-lr' },
      { label: '整齊踏步一起向前走。', visualId: 'bridge-step' },
    ],
    wrongHint: '先看左右對齊，再喊口令排好，最後整齊踏步向前走！',
  },
] as const;

export function generateL01Stage5Round(rng: () => number = Math.random): L01Stage5Challenge[] {
  // 1. TwoQuestionGuessGame (4 disjoint quadrants + cooldown rotation)
  const drawnChars: Lesson01Char[] = [
    pickWithCooldown(
      'm1l01:s5:q1',
      STAGE5_FOUR_QUADRANTS.mouthAndDirection,
      1,
      (ch) => ch,
      rng,
    )[0],
    STAGE5_FOUR_QUADRANTS.mouthOnly[0],
    pickWithCooldown('m1l01:s5:q3', STAGE5_FOUR_QUADRANTS.directionOnly, 1, (ch) => ch, rng)[0],
    pickWithCooldown('m1l01:s5:q4', STAGE5_FOUR_QUADRANTS.neither, 1, (ch) => ch, rng)[0],
  ];
  const shuffledChars = shuffleArray(drawnChars, rng);
  const candidates = shuffledChars.map((ch, idx): L01WordCardCandidate => ({
    id: `word-card-${idx + 1}-${ch}`,
    char: ch,
    zhuyinDisplay: ch === '和' ? '和[ㄏㄢˋ]' : ch,
    hasMouth: hasMouthComponent(ch),
    isDirection: isDirectionChar(ch),
    cardTag: `探險字卡 ${idx + 1}`,
  })) as [
    L01WordCardCandidate,
    L01WordCardCandidate,
    L01WordCardCandidate,
    L01WordCardCandidate,
  ];
  const targetCandidate = pickWithCooldown(
    'm1l01:s5:twoq-target',
    candidates,
    1,
    (c) => c.char,
    rng,
  )[0];

  const twoQ: L01Stage5TwoQuestionChallenge = {
    id: `l01-s5-twoq-${targetCandidate.char}`,
    kind: 'two-question-guess',
    promptText: '問 2 個問題，猜猜恐龍藏了哪張字卡？',
    candidates,
    targetId: targetCandidate.id,
  };

  // 2. SillyAssistantCourtGame
  const pair = pickWithCooldown('m1l01:s5:silly', STAGE5_SILLY_POOL, 1, (p) => p.id, rng)[0];
  const sillyFirst = rng() < 0.5;
  const sillyObj: L01SillyCardSpec = {
    id: `${pair.id}-silly`,
    neutralTag: sillyFirst ? '探險牌 A' : '探險牌 B',
    statement: pair.sillyStatement,
    isSilly: true,
    misconceptionOnWrong: pair.misconception,
    wrongHint: pair.wrongHintOnTruthful,
    plainTargetChars: pair.plainTargetChars,
  };
  const truthObj: L01SillyCardSpec = {
    id: `${pair.id}-truth`,
    neutralTag: sillyFirst ? '探險牌 B' : '探險牌 A',
    statement: pair.truthfulStatement,
    isSilly: false,
    misconceptionOnWrong: pair.misconception,
    wrongHint: pair.wrongHintOnTruthful,
    plainTargetChars: pair.plainTargetChars,
  };
  const sillyChallenge: L01Stage5SillyChallenge = {
    id: `l01-s5-silly-${pair.id}`,
    kind: 'silly-assistant',
    promptText: '迷糊小助手說錯了！哪一張牌有錯？',
    evidenceKind: pair.evidenceKind,
    evidenceCaption: pair.evidenceCaption,
    cards: sillyFirst ? [sillyObj, truthObj] : [truthObj, sillyObj],
  };

  // 3. ThreeStepOrderGame (guaranteed derangement)
  const orderSet = pickWithCooldown('m1l01:s5:order', STAGE5_ORDER_SETS, 1, (s) => s.id, rng)[0];
  const rawSteps: [L01OrderStepSpec, L01OrderStepSpec, L01OrderStepSpec] = [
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
  const orderChallenge: L01Stage5OrderChallenge = {
    id: `l01-s5-order-${orderSet.id}`,
    kind: 'three-step-order',
    promptText: orderSet.promptText,
    items: derangeThree(rawSteps, rng),
    wrongHint: orderSet.wrongHint,
  };

  return [twoQ, sillyChallenge, orderChallenge];
}
