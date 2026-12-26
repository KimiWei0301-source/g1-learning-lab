/**
 * Pure TypeScript question & challenge generator for Hanlin Grade-1 Mandarin 1A
 * Lesson 2 《大風吹》 ── 精靈操場大風吹 (`mandarin-1a-lesson02-wind`).
 *
 * Strictly ZERO React imports. Injectable `rng` supports deterministic unit tests,
 * 100-round stress verification, and exhaustive 96/96 four-quadrant verification.
 */

import type { MandarinL02MisconceptionCode } from '../../../types/learning';
import { pickWithCooldown } from '../../../utils/recentQuestionPool';

export type WindFieldScene = 'blowing' | 'running' | 'stopped' | 'playing';

export interface L02ChoiceOption {
  id: string;
  label: string;
  isCorrect: boolean;
  /** Gentle amber hint when this distractor is tapped (<= 30 Chinese chars) */
  wrongHint?: string;
}

/** Official 10 characters for Hanlin 1A Lesson 2 《大風吹》 */
export const LESSON02_CHARS = [
  '大',
  '風',
  '吹',
  '們',
  '來',
  '玩',
  '不',
  '停',
  '的',
  '跑',
] as const;

export type Lesson02Char = (typeof LESSON02_CHARS)[number];

/** Official lesson text lines */
export const LESSON02_TEXT_LINES = [
  '大風吹，我們來玩大風吹。',
  '大風吹，大風吹，',
  '我們不停的跑，大風不停的吹。',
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
export function derangeThreeL02<T extends { orderIndex: 0 | 1 | 2 }>(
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
// Stage 1: 輕聲旋風讀音站 (10 chars, 4 balanced groups, guaranteed neutral tone)
// Groups: {們, 的} (2) | {大, 風, 不} (3) | {吹, 跑} (2) | {來, 玩, 停} (3)
// ============================================================================

export type L02Stage1GroupKey = 'neutral-tone' | 'wind-core' | 'action-pair' | 'play-trio';

export interface L02Stage1CharSpec {
  char: Lesson02Char;
  group: L02Stage1GroupKey;
  reading: string;
  distractors: readonly [string, string];
  promptText: string;
  /** Target Hanzi isolated to plain font inside the prompt to prevent Zhuyin spoilers */
  plainTargetChars?: readonly string[];
  /** Anti-spoiler hint: MUST NEVER contain `char` itself */
  wrongHint: string;
  successNote: string;
}

export const L02_STAGE1_CHAR_BANK: readonly L02Stage1CharSpec[] = [
  {
    char: '們',
    group: 'neutral-tone',
    reading: 'ㄇㄣ˙',
    distractors: ['ㄇㄣˊ', 'ㄇㄣˋ'],
    promptText: '「我們」的「們」怎麼念？',
    plainTargetChars: ['們'],
    wrongHint: '這個字念起來要短短輕輕的，是輕聲喔！',
    successNote: '答對了！「我們」的「們」念輕聲 ㄇㄣ˙！',
  },
  {
    char: '的',
    group: 'neutral-tone',
    reading: 'ㄉㄜ˙',
    distractors: ['ㄉㄜˊ', 'ㄉㄧˋ'],
    promptText: '「不停的」的「的」怎麼念？',
    plainTargetChars: ['的'],
    wrongHint: '這個字念起來短短輕輕，是輕聲喔！',
    successNote: '答對了！「不停的」的「的」念輕聲 ㄉㄜ˙！',
  },
  {
    char: '大',
    group: 'wind-core',
    reading: 'ㄉㄚˋ',
    distractors: ['ㄉㄚˇ', 'ㄊㄚˋ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這個字聲母是 ㄉ 不送氣，而且是四聲喔！',
    successNote: '答對了！大風吹的「大」念 ㄉㄚˋ！',
  },
  {
    char: '風',
    group: 'wind-core',
    reading: 'ㄈㄥ',
    distractors: ['ㄈㄥˊ', 'ㄏㄨㄥ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這個字是一聲平平的，聲母是 ㄈ 開頭喔！',
    successNote: '答對了！大風吹的「風」念 ㄈㄥ！',
  },
  {
    char: '不',
    group: 'wind-core',
    reading: 'ㄅㄨˋ',
    distractors: ['ㄅㄨˊ', 'ㄆㄨˋ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這個字聲母是 ㄅ，而且是短促有力的四聲喔！',
    successNote: '答對了！不停的「不」念本調 ㄅㄨˋ！',
  },
  {
    char: '吹',
    group: 'action-pair',
    reading: 'ㄔㄨㄟ',
    distractors: ['ㄘㄨㄟ', 'ㄔㄨㄟˊ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這個字聲母是翹舌音 ㄔ，念平平的一聲喔！',
    successNote: '答對了！大風吹的「吹」念 ㄔㄨㄟ！',
  },
  {
    char: '跑',
    group: 'action-pair',
    reading: 'ㄆㄠˇ',
    distractors: ['ㄅㄠˇ', 'ㄆㄠˋ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這個字有送氣音 ㄆ，而且是三聲拐個彎喔！',
    successNote: '答對了！跑步的「跑」念 ㄆㄠˇ！',
  },
  {
    char: '來',
    group: 'play-trio',
    reading: 'ㄌㄞˊ',
    distractors: ['ㄋㄞˊ', 'ㄌㄞˇ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這個字是 ㄌ 開頭，而且是二聲往上揚喔！',
    successNote: '答對了！一起來的「來」念 ㄌㄞˊ！',
  },
  {
    char: '玩',
    group: 'play-trio',
    reading: 'ㄨㄢˊ',
    distractors: ['ㄨㄢˇ', 'ㄨㄤˊ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這是二聲往上揚，韻母是 ㄢ 不是 ㄤ 喔！',
    successNote: '答對了！玩遊戲的「玩」念 ㄨㄢˊ！',
  },
  {
    char: '停',
    group: 'play-trio',
    reading: 'ㄊㄧㄥˊ',
    distractors: ['ㄊㄧㄥˇ', 'ㄉㄧㄥˊ'],
    promptText: '這張生字卡怎麼念？',
    wrongHint: '這個字有送氣音 ㄊ，而且是二聲往上揚喔！',
    successNote: '答對了！停下來的「停」念 ㄊㄧㄥˊ！',
  },
] as const;

export interface L02Stage1Question {
  id: string;
  targetChar: Lesson02Char;
  group: L02Stage1GroupKey;
  promptText: string;
  plainTargetChars?: readonly string[];
  correctReading: string;
  options: readonly [L02ChoiceOption, L02ChoiceOption, L02ChoiceOption];
  wrongHint: string;
  successNote: string;
}

export function generateL02Stage1Round(rng: () => number = Math.random): L02Stage1Question[] {
  const groups: readonly L02Stage1GroupKey[] = [
    'neutral-tone',
    'wind-core',
    'action-pair',
    'play-trio',
  ];
  const picked = groups.map((g) => {
    const pool = L02_STAGE1_CHAR_BANK.filter((item) => item.group === g);
    return pickWithCooldown(`m1l02:s1:${g}`, pool, 1, (item) => item.char, rng)[0];
  });

  const ordered = shuffleArray(picked, rng);

  return ordered.map((spec, idx) => {
    const rawOptions: L02ChoiceOption[] = [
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
      L02ChoiceOption,
      L02ChoiceOption,
      L02ChoiceOption,
    ];
    return {
      id: `l02-s1-${idx + 1}-${spec.char}`,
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
// Stage 2: 口足人部首偵探 (8 questions, 4 per round, plain-font single-char options)
// ============================================================================

export type L02Stage2ClueVisualKind =
  | 'left-mouth'
  | 'left-foot'
  | 'person-men'
  | 'person-ting'
  | 'wang-yuan'
  | 'bai-shao'
  | 'ren-spread'
  | 'inside-chong';

export type L02Stage2GroupKey = 'mouth-foot' | 'person-radical' | 'other';

export interface L02Stage2RadicalSpec {
  id: string;
  group: L02Stage2GroupKey;
  promptText: string;
  clueVisual: L02Stage2ClueVisualKind;
  correctChar: Lesson02Char;
  distractors: readonly [Lesson02Char, Lesson02Char];
  /** Anti-spoiler hint: MUST NEVER contain `correctChar` itself */
  wrongHint: string;
  successNote: string;
}

export const L02_STAGE2_RADICAL_BANK: readonly L02Stage2RadicalSpec[] = [
  {
    id: 'rad-mouth-chui',
    group: 'mouth-foot',
    promptText: '用嘴巴呼氣，哪個字左邊是「口」？',
    clueVisual: 'left-mouth',
    correctChar: '吹',
    distractors: ['跑', '玩'],
    wrongHint: '用嘴巴的動作，左邊會藏著一個「口」字旁喔！',
    successNote: '答對了！用嘴巴呼氣就是「口」字旁的「吹」！',
  },
  {
    id: 'rad-foot-pao',
    group: 'mouth-foot',
    promptText: '用雙腳飛奔，哪個字左邊是「足」？',
    clueVisual: 'left-foot',
    correctChar: '跑',
    distractors: ['吹', '停'],
    wrongHint: '用雙腳的動作，左邊會藏著一個「足」字旁喔！',
    successNote: '答對了！用雙腳飛奔就是「足」字旁的「跑」！',
  },
  {
    id: 'rad-person-men',
    group: 'person-radical',
    promptText: '單人旁加上「門」，會變成哪個字？',
    clueVisual: 'person-men',
    correctChar: '們',
    distractors: ['停', '來'],
    wrongHint: '左邊找單人旁，右邊找找看哪個字藏著「門」喔！',
    successNote: '答對了！單人旁加上「門」就是我們的「們」！',
  },
  {
    id: 'rad-person-ting',
    group: 'person-radical',
    promptText: '單人旁加上「亭」，會變成哪個字？',
    clueVisual: 'person-ting',
    correctChar: '停',
    distractors: ['們', '跑'],
    wrongHint: '左邊找單人旁，右邊找找看哪個字藏著「亭」喔！',
    successNote: '答對了！單人旁加上「亭」就是停下來的「停」！',
  },
  {
    id: 'rad-wang-yuan-wan',
    group: 'other',
    promptText: '「王」加上「元」，會變成哪個字？',
    clueVisual: 'wang-yuan',
    correctChar: '玩',
    distractors: ['吹', '的'],
    wrongHint: '看看哪個字左邊是「王」、右邊加上「元」喔！',
    successNote: '答對了！「王」加上「元」就是玩遊戲的「玩」！',
  },
  {
    id: 'rad-bai-shao-de',
    group: 'other',
    promptText: '「白」加上「勺」，會變成哪個字？',
    clueVisual: 'bai-shao',
    correctChar: '的',
    distractors: ['玩', '們'],
    wrongHint: '找找左邊是「白」、右邊是「勺」那一個字喔！',
    successNote: '答對了！「白」加上「勺」就是輕聲字「的」！',
  },
  {
    id: 'rad-ren-da',
    group: 'other',
    promptText: '「人」張開雙手，變成哪一個字？',
    clueVisual: 'ren-spread',
    correctChar: '大',
    distractors: ['不', '來'],
    wrongHint: '找找看「人」中間多了一橫，像張開雙手喔！',
    successNote: '答對了！「人」張開雙手就是「大」！',
  },
  {
    id: 'rad-chong-feng',
    group: 'other',
    promptText: '哪一個字的裡面藏著「虫」？',
    clueVisual: 'inside-chong',
    correctChar: '風',
    distractors: ['大', '不'],
    wrongHint: '仔細看外框像小房子，裡面藏著一隻「虫」喔！',
    successNote: '答對了！「風」的裡面就藏著一隻「虫」！',
  },
] as const;

export interface L02Stage2Question {
  id: string;
  specId: string;
  group: L02Stage2GroupKey;
  promptText: string;
  clueVisual: L02Stage2ClueVisualKind;
  correctChar: Lesson02Char;
  options: readonly [L02ChoiceOption, L02ChoiceOption, L02ChoiceOption];
  wrongHint: string;
  successNote: string;
}

export function generateL02Stage2Round(rng: () => number = Math.random): L02Stage2Question[] {
  const mfPool = L02_STAGE2_RADICAL_BANK.filter((q) => q.group === 'mouth-foot');
  const prPool = L02_STAGE2_RADICAL_BANK.filter((q) => q.group === 'person-radical');
  const otherPool = L02_STAGE2_RADICAL_BANK.filter((q) => q.group === 'other');

  const pickedMf = pickWithCooldown('m1l02:s2:mouth-foot', mfPool, 1, (q) => q.id, rng)[0];
  const pickedPr = pickWithCooldown('m1l02:s2:person-radical', prPool, 1, (q) => q.id, rng)[0];
  const pickedOthers = pickWithCooldown('m1l02:s2:other', otherPool, 2, (q) => q.id, rng);

  const selected = shuffleArray([pickedMf, pickedPr, ...pickedOthers], rng);

  return selected.map((spec, idx) => {
    const rawOptions: L02ChoiceOption[] = [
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
      L02ChoiceOption,
      L02ChoiceOption,
      L02ChoiceOption,
    ];
    return {
      id: `l02-s2-${idx + 1}-${spec.id}`,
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
// Stage 3: 精靈操場玩什麼 (8 questions across 4 scenes, 4 per round)
// ============================================================================

export interface L02Stage3SceneSpec {
  id: string;
  scene: WindFieldScene;
  promptText: string;
  correctLabel: string;
  distractors: readonly [string, string];
  wrongHint: string;
  successNote: string;
}

export const L02_STAGE3_SCENE_BANK: readonly L02Stage3SceneSpec[] = [
  {
    id: 'scene-blow-1',
    scene: 'blowing',
    promptText: '樹葉一直飛，呼呼響，是哪個詞？',
    correctLabel: '大風吹',
    distractors: ['停下來', '跑起來'],
    wrongHint: '看看操場上的氣流線和飛舞的葉子，是誰來了？',
    successNote: '答對了！呼呼響把葉子吹起就是「大風吹」！',
  },
  {
    id: 'scene-blow-2',
    scene: 'blowing',
    promptText: '風一直沒有變小，可以怎麼說？',
    correctLabel: '不停的吹',
    distractors: ['停下來', '一起來'],
    wrongHint: '風一直吹著沒有停下來，課文裡怎麼說呢？',
    successNote: '答對了！風一直吹就是「不停的吹」！',
  },
  {
    id: 'scene-run-1',
    scene: 'running',
    promptText: '能量精靈一直衝、沒休息，怎麼說？',
    correctLabel: '不停的跑',
    distractors: ['停下來', '大風吹'],
    wrongHint: '看看三隻精靈身後的速度線，牠們一直做什麼動作？',
    successNote: '答對了！精靈一直向前衝就是「不停的跑」！',
  },
  {
    id: 'scene-run-2',
    scene: 'running',
    promptText: '用「足」字旁表示動作的詞是？',
    correctLabel: '跑起來',
    distractors: ['吹起來', '停下來'],
    wrongHint: '想一想「足」字旁是用雙腳做的動作喔！',
    successNote: '答對了！「跑起來」的「跑」就是「足」字旁！',
  },
  {
    id: 'scene-stop-1',
    scene: 'stopped',
    promptText: '精靈跑到終點站好不動了，叫做？',
    correctLabel: '停下來',
    distractors: ['不停的跑', '大風吹'],
    wrongHint: '看看終點線前立定微笑的精靈，牠們已經不動囉！',
    successNote: '答對了！在終點站好休息就是「停下來」！',
  },
  {
    id: 'scene-stop-2',
    scene: 'stopped',
    promptText: '想請朋友一起過來，要說哪個字？',
    correctLabel: '來',
    distractors: ['停', '不'],
    wrongHint: '招招手請好朋友走到身邊一起玩，要說哪個字？',
    successNote: '答對了！請朋友過來一起玩就是說「來」！',
  },
  {
    id: 'scene-play-1',
    scene: 'playing',
    promptText: '大家圍成圓圈一起遊戲，怎麼說？',
    correctLabel: '來玩大風吹',
    distractors: ['不停的吹', '停下來'],
    wrongHint: '看看草地中央圍成圓圈歡呼的精靈們在做什麼？',
    successNote: '答對了！大家圍成圓圈就是「來玩大風吹」！',
  },
  {
    id: 'scene-play-2',
    scene: 'playing',
    promptText: '「你和我」合在一起，可以說成？',
    correctLabel: '我們',
    distractors: ['大風', '不停'],
    wrongHint: '把自己和好朋友一起算進去，要怎麼稱呼大家？',
    successNote: '答對了！你和我合在一起就是「我們」！',
  },
  {
    id: 'scene-blow-3',
    scene: 'blowing',
    promptText: '操場上吹起陣陣強風，葉子飛起來了，是？',
    correctLabel: '風吹起來了',
    distractors: ['精靈停下來', '大家圍圓圈'],
    wrongHint: '看看操場上藍色氣流和飄動的葉子，發生什麼事？',
    successNote: '答對了！操場上呼呼響，就是「風吹起來了」！',
  },
  {
    id: 'scene-run-3',
    scene: 'running',
    promptText: '聽到起跑哨音，精靈大步向前衝，是？',
    correctLabel: '用力跑',
    distractors: ['停原地', '吹大風'],
    wrongHint: '看看精靈邁開雙腳往前衝刺的模樣喔！',
    successNote: '答對了！聽到哨音就邁開雙腳「用力跑」！',
  },
  {
    id: 'scene-stop-3',
    scene: 'stopped',
    promptText: '跑完步要擦擦汗休息，精靈現在怎麼了？',
    correctLabel: '站好不動',
    distractors: ['不停的跑', '大風呼呼吹'],
    wrongHint: '看看終點線前立定休息的精靈，還在奔跑嗎？',
    successNote: '答對了！跑到終點後要「站好不動」喘口氣！',
  },
  {
    id: 'scene-play-3',
    scene: 'playing',
    promptText: '下課鐘響了，大家笑著招手邀你做什麼？',
    correctLabel: '一起來玩',
    distractors: ['自己回家', '大風停了'],
    wrongHint: '看看操場中央圍成大圓圈開心的精靈們喔！',
    successNote: '答對了！下課和好朋友「一起來玩」最開心！',
  },
] as const;

export interface L02Stage3Question {
  id: string;
  specId: string;
  scene: WindFieldScene;
  promptText: string;
  options: readonly [L02ChoiceOption, L02ChoiceOption, L02ChoiceOption];
  wrongHint: string;
  successNote: string;
}

export function generateL02Stage3Round(rng: () => number = Math.random): L02Stage3Question[] {
  const scenes: readonly WindFieldScene[] = ['blowing', 'running', 'stopped', 'playing'];
  const picked = scenes.map((sc) => {
    const pool = L02_STAGE3_SCENE_BANK.filter((q) => q.scene === sc);
    return pickWithCooldown(`m1l02:s3:${sc}`, pool, 1, (q) => q.id, rng)[0];
  });

  const ordered = shuffleArray(picked, rng);

  return ordered.map((spec, idx) => {
    const rawOptions: L02ChoiceOption[] = [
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
      L02ChoiceOption,
      L02ChoiceOption,
      L02ChoiceOption,
    ];
    return {
      id: `l02-s3-${idx + 1}-${spec.id}`,
      specId: spec.id,
      scene: spec.scene,
      promptText: spec.promptText,
      options: shuffled,
      wrongHint: spec.wrongHint,
      successNote: spec.successNote,
    };
  });
}

// ============================================================================
// Stage 4: 不停的短句接力 (2 sentence ordering + 2 fill/punctuation)
// ============================================================================

export interface L02SentenceToken {
  id: string;
  orderIndex: 0 | 1 | 2;
  text: string;
}

export interface L02Stage4SentenceSpec {
  id: string;
  tokens: readonly [string, string, string];
  fullSentence: string;
  wrongHint: string;
}

export const L02_STAGE4_SENTENCE_POOL: readonly L02Stage4SentenceSpec[] = [
  {
    id: 'sent-play-wind',
    tokens: ['我們', '來玩', '大風吹。'],
    fullSentence: '我們來玩大風吹。',
    wrongHint: '先放「我們」，再放「來玩」，最後接有句號的遊戲名稱喔！',
  },
  {
    id: 'sent-keep-running',
    tokens: ['我們', '不停的', '跑。'],
    fullSentence: '我們不停的跑。',
    wrongHint: '先說「誰」，再放「不停的」，最後接動作和句號喔！',
  },
  {
    id: 'sent-wind-blowing',
    tokens: ['大風', '不停的', '吹。'],
    fullSentence: '大風不停的吹。',
    wrongHint: '先放「大風」，再放「不停的」，句號放在最後喔！',
  },
  {
    id: 'sent-play-game',
    tokens: ['大家', '一起來', '玩遊戲。'],
    fullSentence: '大家一起來玩遊戲。',
    wrongHint: '先放「大家」，再放「一起來」，最後接「玩遊戲。」喔！',
  },
  {
    id: 'sent-field-play',
    tokens: ['下課了，', '我們一起', '去操場玩。'],
    fullSentence: '下課了，我們一起去操場玩。',
    wrongHint: '先放「下課了，」，再放「我們一起」，最後有句號喔！',
  },
  {
    id: 'sent-wind-leaves',
    tokens: ['一陣大風', '把樹葉', '吹起來了。'],
    fullSentence: '一陣大風把樹葉吹起來了。',
    wrongHint: '先放「一陣大風」，再放「把樹葉」，最後有句號喔！',
  },
  {
    id: 'sent-stop-rest',
    tokens: ['跑到終點，', '大家就', '停下來。'],
    fullSentence: '跑到終點，大家就停下來。',
    wrongHint: '先說「跑到終點，」，再接「大家就」，最後停下來喔！',
  },
  {
    id: 'sent-friends-run',
    tokens: ['我和同學', '在草地上', '不停的跑。'],
    fullSentence: '我和同學在草地上不停的跑。',
    wrongHint: '先放「我和同學」，再放地點，最後接「不停的跑。」！',
  },
] as const;

export type L02FillSubtype = 'phrase' | 'punct';

export interface L02Stage4FillSpec {
  id: string;
  subtype: L02FillSubtype;
  promptText: string;
  beforeBlank: string;
  afterBlank: string;
  correctFill: string;
  correctOptionLabel: string;
  distractorLabels: readonly [string, string];
  wrongHint: string;
  successNote: string;
}

export const L02_STAGE4_FILL_POOL: readonly L02Stage4FillSpec[] = [
  {
    id: 'fill-keep-running',
    subtype: 'phrase',
    promptText: '哪一個語詞放進格子裡最通順？',
    beforeBlank: '小精靈在操場上',
    afterBlank: '跑。',
    correctFill: '不停的',
    correctOptionLabel: '不停的',
    distractorLabels: ['大風吹', '我們來'],
    wrongHint: '讀讀看整句話：小精靈一直跑沒停，格子裡要填什麼？',
    successNote: '答對了！「小精靈在操場上不停的跑。」好通順！',
  },
  {
    id: 'fill-together-play',
    subtype: 'phrase',
    promptText: '哪一個語詞放進格子裡最通順？',
    beforeBlank: '下課了，大家',
    afterBlank: '玩大風吹。',
    correctFill: '一起來',
    correctOptionLabel: '一起來',
    distractorLabels: ['不停的', '大風吹'],
    wrongHint: '下課時邀請大家共同遊戲，要用哪個語詞？',
    successNote: '答對了！「下課了，大家一起來玩大風吹。」！',
  },
  {
    id: 'fill-wind-blowing',
    subtype: 'phrase',
    promptText: '哪一個語詞放進格子裡最通順？',
    beforeBlank: '樹枝搖呀搖，大風',
    afterBlank: '吹。',
    correctFill: '不停的',
    correctOptionLabel: '不停的',
    distractorLabels: ['停下來', '大圓圈'],
    wrongHint: '風一直沒有停，把樹枝吹得搖來搖去喔！',
    successNote: '答對了！「樹枝搖呀搖，大風不停的吹。」！',
  },
  {
    id: 'fill-stop-rest',
    subtype: 'phrase',
    promptText: '哪一個語詞放進格子裡最通順？',
    beforeBlank: '跑到終點線，大家就',
    afterBlank: '休息。',
    correctFill: '停下來',
    correctOptionLabel: '停下來',
    distractorLabels: ['不停的', '大風吹'],
    wrongHint: '到了終點要站好喘口氣，應該放哪個語詞？',
    successNote: '答對了！「跑到終點線，大家就停下來休息。」！',
  },
  {
    id: 'punct-wind-comma',
    subtype: 'punct',
    promptText: '哪一個小標點要回到格子裡？',
    beforeBlank: '大風吹',
    afterBlank: '我們來玩大風吹。',
    correctFill: '，',
    correctOptionLabel: '， 逗號',
    distractorLabels: ['？ 問號', '。 句號'],
    wrongHint: '這句話還沒說完，中間輕輕停一下要用逗號喔！',
    successNote: '答對了！中間停頓一下用逗號「，」最順口！',
  },
  {
    id: 'punct-wind-period',
    subtype: 'punct',
    promptText: '哪一個小標點要回到格子裡？',
    beforeBlank: '大風不停的吹',
    afterBlank: '',
    correctFill: '。',
    correctOptionLabel: '。 句號',
    distractorLabels: ['， 逗號', '？ 問號'],
    wrongHint: '這句話已經完整說完了，結尾要用句號喔！',
    successNote: '答對了！說完一句話用句號「。」畫下結尾！',
  },
  {
    id: 'punct-wind-question',
    subtype: 'punct',
    promptText: '哪一個小標點要回到格子裡？',
    beforeBlank: '你要一起玩大風吹嗎',
    afterBlank: '',
    correctFill: '？',
    correctOptionLabel: '？ 問號',
    distractorLabels: ['。 句號', '， 逗號'],
    wrongHint: '句尾有「嗎」正在問朋友，要放問號喔！',
    successNote: '答對了！發問的時候要在最後放問號「？」！',
  },
  {
    id: 'punct-wind-exclaim',
    subtype: 'punct',
    promptText: '哪一個小標點要回到格子裡？',
    beforeBlank: '哇，這陣大風好涼快呀',
    afterBlank: '',
    correctFill: '！',
    correctOptionLabel: '！ 驚嘆號',
    distractorLabels: ['， 逗號', '？ 問號'],
    wrongHint: '感覺好涼快好驚喜，最後要放驚嘆號喔！',
    successNote: '答對了！開心驚嘆的句子尾端要用驚嘆號「！」！',
  },
] as const;

export interface L02Stage4SentenceQuestion {
  id: string;
  kind: 'sentence-order';
  specId: string;
  promptText: string;
  shuffledCards: readonly [L02SentenceToken, L02SentenceToken, L02SentenceToken];
  fullSentence: string;
  wrongHint: string;
}

export interface L02Stage4FillQuestion {
  id: string;
  kind: 'fill-punct';
  subtype: L02FillSubtype;
  specId: string;
  promptText: string;
  beforeBlank: string;
  afterBlank: string;
  correctFill: string;
  options: readonly [L02ChoiceOption, L02ChoiceOption, L02ChoiceOption];
  wrongHint: string;
  successNote: string;
}

export type L02Stage4Question = L02Stage4SentenceQuestion | L02Stage4FillQuestion;

export function generateL02Stage4Round(rng: () => number = Math.random): L02Stage4Question[] {
  const chosenSentences = pickWithCooldown(
    'm1l02:s4:sent',
    L02_STAGE4_SENTENCE_POOL,
    2,
    (spec) => spec.id,
    rng,
  );
  const chosenPhrase = pickWithCooldown(
    'm1l02:s4:phrase',
    L02_STAGE4_FILL_POOL.filter((q) => q.subtype === 'phrase'),
    1,
    (spec) => spec.id,
    rng,
  )[0];
  const chosenPunct = pickWithCooldown(
    'm1l02:s4:punct',
    L02_STAGE4_FILL_POOL.filter((q) => q.subtype === 'punct'),
    1,
    (spec) => spec.id,
    rng,
  )[0];
  const chosenFills = shuffleArray([chosenPhrase, chosenPunct], rng);

  const sentenceQs: L02Stage4SentenceQuestion[] = chosenSentences.map((spec, idx) => {
    const orderedTokens: [L02SentenceToken, L02SentenceToken, L02SentenceToken] = [
      { id: `${spec.id}-tok-0`, orderIndex: 0, text: spec.tokens[0] },
      { id: `${spec.id}-tok-1`, orderIndex: 1, text: spec.tokens[1] },
      { id: `${spec.id}-tok-2`, orderIndex: 2, text: spec.tokens[2] },
    ];
    return {
      id: `l02-s4-sent-${idx + 1}-${spec.id}`,
      kind: 'sentence-order',
      specId: spec.id,
      promptText: '把三張詞卡依順序排成一句話！',
      shuffledCards: derangeThreeL02(orderedTokens, rng),
      fullSentence: spec.fullSentence,
      wrongHint: spec.wrongHint,
    };
  });

  const fillQs: L02Stage4FillQuestion[] = chosenFills.map((spec, idx) => {
    const rawOpts: L02ChoiceOption[] = [
      { id: `${spec.id}-correct`, label: spec.correctOptionLabel, isCorrect: true },
      {
        id: `${spec.id}-d1`,
        label: spec.distractorLabels[0],
        isCorrect: false,
        wrongHint: spec.wrongHint,
      },
      {
        id: `${spec.id}-d2`,
        label: spec.distractorLabels[1],
        isCorrect: false,
        wrongHint: spec.wrongHint,
      },
    ];
    const shuffled = shuffleArray(rawOpts, rng) as [
      L02ChoiceOption,
      L02ChoiceOption,
      L02ChoiceOption,
    ];
    return {
      id: `l02-s4-fill-${idx + 1}-${spec.id}`,
      kind: 'fill-punct',
      subtype: spec.subtype,
      specId: spec.id,
      promptText: spec.promptText,
      beforeBlank: spec.beforeBlank,
      afterBlank: spec.afterBlank,
      correctFill: spec.correctFill,
      options: shuffled,
      wrongHint: spec.wrongHint,
      successNote: spec.successNote,
    };
  });

  return [sentenceQs[0], fillQs[0], sentenceQs[1], fillQs[1]];
}

// ============================================================================
// Stage 5: 大風吹思維挑戰室 (Reuses 3 shared Thinking Games, PR #9 aligned)
// ============================================================================

export interface L02WordCardCandidate {
  id: string;
  char: Lesson02Char;
  isLeftRight: boolean;
  isSecondTone: boolean;
  cardTag: string;
}

/**
 * Mathematically verified 4 disjoint quadrants (2 x 4 x 1 x 3 = 24 quartets x 4 targets = 96 cases).
 * Q1: 是「左邊＋右邊」的字嗎？ (`isLeftRight`)
 * Q2: 讀音是二聲（ˊ）嗎？ (`isSecondTone`)
 */
export const L02_STAGE5_FOUR_QUADRANTS = {
  leftRightAndSecondTone: ['玩', '停'] as const satisfies readonly Lesson02Char[],
  leftRightOnly: ['吹', '們', '的', '跑'] as const satisfies readonly Lesson02Char[],
  secondToneOnly: ['來'] as const satisfies readonly Lesson02Char[],
  neither: ['大', '風', '不'] as const satisfies readonly Lesson02Char[],
} as const;

export function isLeftRightStructure(char: Lesson02Char): boolean {
  return char === '玩' || char === '停' || char === '吹' || char === '們' || char === '的' || char === '跑';
}

export function isSecondToneChar(char: Lesson02Char): boolean {
  return char === '玩' || char === '停' || char === '來';
}

export interface L02Stage5TwoQuestionChallenge {
  id: string;
  kind: 'two-question-guess';
  promptText: string;
  candidates: readonly [
    L02WordCardCandidate,
    L02WordCardCandidate,
    L02WordCardCandidate,
    L02WordCardCandidate,
  ];
  targetId: string;
}

export type L02SillyEvidenceKind =
  | 'field-playing'
  | 'char-pao'
  | 'char-chui'
  | 'field-stopped';

export interface L02SillyCardSpec {
  id: string;
  neutralTag: string;
  statement: string;
  isSilly: boolean;
  misconceptionOnWrong: MandarinL02MisconceptionCode;
  wrongHint: string;
  plainTargetChars?: readonly string[];
}

export interface L02Stage5SillyChallenge {
  id: string;
  kind: 'silly-assistant';
  promptText: string;
  evidenceKind: L02SillyEvidenceKind;
  evidenceCaption: string;
  cards: readonly [L02SillyCardSpec, L02SillyCardSpec];
}

export type L02StoryStepVisualId =
  | 'text-play'
  | 'text-blow'
  | 'text-run-blow'
  | 'game-circle'
  | 'game-run'
  | 'game-stop'
  | 'wind-breeze'
  | 'wind-leaves'
  | 'wind-grass';

export interface L02OrderStepSpec {
  id: string;
  orderIndex: 0 | 1 | 2;
  label: string;
  visualId: L02StoryStepVisualId;
}

export interface L02Stage5OrderChallenge {
  id: string;
  kind: 'three-step-order';
  promptText: string;
  items: readonly [L02OrderStepSpec, L02OrderStepSpec, L02OrderStepSpec];
  wrongHint: string;
}

export type L02Stage5Challenge =
  | L02Stage5TwoQuestionChallenge
  | L02Stage5SillyChallenge
  | L02Stage5OrderChallenge;

interface RawL02SillyPair {
  id: string;
  evidenceKind: L02SillyEvidenceKind;
  evidenceCaption: string;
  sillyStatement: string;
  truthfulStatement: string;
  wrongHintOnTruthful: string;
  misconception: MandarinL02MisconceptionCode;
  plainTargetChars?: readonly string[];
}

export const L02_STAGE5_SILLY_POOL: readonly RawL02SillyPair[] = [
  {
    id: 'silly-men-neutral',
    evidenceKind: 'field-playing',
    evidenceCaption: '精靈圍圈念課文',
    sillyStatement: '「我們」的「們」念四聲 ㄇㄣˋ',
    truthfulStatement: '「我們」的「們」念輕聲 ㄇㄣ˙',
    wrongHintOnTruthful: '這張牌念對了喔！請找出念錯聲調的那張迷糊牌。',
    misconception: 'l02_neutral_tone_mix',
    plainTargetChars: ['們'],
  },
  {
    id: 'silly-pao-radical',
    evidenceKind: 'char-pao',
    evidenceCaption: '偵探鏡看「跑」的左邊',
    sillyStatement: '「跑」是用腳，左邊是「口」字旁',
    truthfulStatement: '「跑」是用腳，左邊是「足」字旁',
    wrongHintOnTruthful: '這張牌說得對喔！再找出把部首說錯的那張迷糊牌。',
    misconception: 'l02_action_radical_swap',
    plainTargetChars: ['跑'],
  },
  {
    id: 'silly-chui-radical',
    evidenceKind: 'char-chui',
    evidenceCaption: '偵探鏡看「吹」的左邊',
    sillyStatement: '「吹」是用嘴巴，左邊是「足」字旁',
    truthfulStatement: '「吹」是用嘴巴，左邊是「口」字旁',
    wrongHintOnTruthful: '這張牌說得對喔！再找出把部首說錯的那張迷糊牌。',
    misconception: 'l02_action_radical_swap',
    plainTargetChars: ['吹'],
  },
  {
    id: 'silly-stopped-run',
    evidenceKind: 'field-stopped',
    evidenceCaption: '看看操場上的精靈',
    sillyStatement: '精靈站著不動，卻說「不停的跑」',
    truthfulStatement: '精靈一直衝刺，才叫「不停的跑」',
    wrongHintOnTruthful: '這張牌說得對喔！點出把操場畫面說錯的那張迷糊牌。',
    misconception: 'l02_wind_scene_vocab_mix',
  },
  {
    id: 'silly-de-neutral',
    evidenceKind: 'field-playing',
    evidenceCaption: '精靈圍圈玩大風吹',
    sillyStatement: '「不停的」的「的」念四聲 ㄉㄜˋ',
    truthfulStatement: '「不停的」的「的」念輕聲 ㄉㄜ˙',
    wrongHintOnTruthful: '這張牌念對了喔！請找出把輕聲念錯的那張迷糊牌。',
    misconception: 'l02_neutral_tone_mix',
    plainTargetChars: ['的'],
  },
  {
    id: 'silly-pao-reading',
    evidenceKind: 'char-pao',
    evidenceCaption: '看清楚字卡怎麼念',
    sillyStatement: '「跑步」的「跑」念不送氣 ㄅㄠˇ',
    truthfulStatement: '「跑步」的「跑」念送氣音 ㄆㄠˇ',
    wrongHintOnTruthful: '這張牌念對了喔！請找出念錯聲母的那張迷糊牌。',
    misconception: 'l02_neutral_tone_mix',
    plainTargetChars: ['跑'],
  },
  {
    id: 'silly-chui-reading',
    evidenceKind: 'char-chui',
    evidenceCaption: '看清楚字卡怎麼念',
    sillyStatement: '「大風吹」的「吹」念平舌音 ㄘㄨㄟ',
    truthfulStatement: '「大風吹」的「吹」念翹舌音 ㄔㄨㄟ',
    wrongHintOnTruthful: '這張牌念對了喔！請找出把翹舌音念錯的迷糊牌。',
    misconception: 'l02_neutral_tone_mix',
    plainTargetChars: ['吹'],
  },
  {
    id: 'silly-ting-meaning',
    evidenceKind: 'field-stopped',
    evidenceCaption: '看操場上休息的精靈',
    sillyStatement: '「停下來」是指要越跑越快不休息',
    truthfulStatement: '「停下來」是指不再繼續跑，站好休息',
    wrongHintOnTruthful: '這張牌說得對喔！點出把「停下來」說反的迷糊牌。',
    misconception: 'l02_wind_scene_vocab_mix',
  },
] as const;

interface RawL02OrderSet {
  id: string;
  promptText: string;
  steps: readonly [
    { label: string; visualId: L02StoryStepVisualId },
    { label: string; visualId: L02StoryStepVisualId },
    { label: string; visualId: L02StoryStepVisualId },
  ];
  wrongHint: string;
}

export const L02_STAGE5_ORDER_SETS: readonly RawL02OrderSet[] = [
  {
    id: 'order-l02-text',
    promptText: '照課文《大風吹》的順序排排站！',
    steps: [
      { label: '大風吹，我們來玩大風吹。', visualId: 'text-play' },
      { label: '大風吹，大風吹，', visualId: 'text-blow' },
      { label: '我們不停的跑，大風不停的吹。', visualId: 'text-run-blow' },
    ],
    wrongHint: '先請大家來玩大風吹，再喊大風吹，最後不停的跑與吹！',
  },
  {
    id: 'order-sprite-game',
    promptText: '精靈玩大風吹，先做哪一件事？',
    steps: [
      { label: '大家在操場圍成大圓圈。', visualId: 'game-circle' },
      { label: '聽到口令，大家不停的跑。', visualId: 'game-run' },
      { label: '找到位子，就停下來休息。', visualId: 'game-stop' },
    ],
    wrongHint: '先圍成大圓圈，聽到口令開始跑，最後找到位子停下來！',
  },
  {
    id: 'order-wind-field',
    promptText: '操場吹起大風，事情怎麼發生？',
    steps: [
      { label: '操場上吹起一陣涼涼的大風。', visualId: 'wind-breeze' },
      { label: '落葉在空中不停的飛舞。', visualId: 'wind-leaves' },
      { label: '大家開心的在草地上跑。', visualId: 'wind-grass' },
    ],
    wrongHint: '先吹起大風，落葉跟著飛舞，大家開心的在草地上跑！',
  },
  {
    id: 'order-recess-race',
    promptText: '下課操場玩賽跑，先做哪一件事？',
    steps: [
      { label: '大家到操場圍圈做暖身。', visualId: 'game-circle' },
      { label: '聽到起跑哨音，大家不停的跑。', visualId: 'game-run' },
      { label: '衝過終點線，大家停下來休息。', visualId: 'game-stop' },
    ],
    wrongHint: '先圍圈暖身，聽到哨音不停的跑，最後衝線停下來！',
  },
  {
    id: 'order-kite-wind',
    promptText: '草地放風箏起風了，怎麼發生？',
    steps: [
      { label: '草地上吹起一陣涼涼的大風。', visualId: 'wind-breeze' },
      { label: '樹葉和彩帶在空中不停飛舞。', visualId: 'wind-leaves' },
      { label: '大家在草地上開心的奔跑。', visualId: 'wind-grass' },
    ],
    wrongHint: '先吹起涼涼大風，樹葉彩帶飛舞，大家才在草地奔跑！',
  },
  {
    id: 'order-freeze-game',
    promptText: '操場玩一二三木頭人，怎麼排？',
    steps: [
      { label: '好朋友手牽手圍成圈一起玩。', visualId: 'text-play' },
      { label: '背對時大家不停的往前跑。', visualId: 'text-run-blow' },
      { label: '喊停時立刻站好不動。', visualId: 'game-stop' },
    ],
    wrongHint: '先圍圈開始玩，接著不停往前跑，最後喊停站好不動！',
  },
] as const;

export function generateL02Stage5Round(rng: () => number = Math.random): L02Stage5Challenge[] {
  // 1. TwoQuestionGuessGame (4 disjoint quadrants + cooldown rotation)
  const drawnChars: Lesson02Char[] = [
    pickWithCooldown(
      'm1l02:s5:q1',
      L02_STAGE5_FOUR_QUADRANTS.leftRightAndSecondTone,
      1,
      (ch) => ch,
      rng,
    )[0],
    pickWithCooldown(
      'm1l02:s5:q2',
      L02_STAGE5_FOUR_QUADRANTS.leftRightOnly,
      1,
      (ch) => ch,
      rng,
    )[0],
    L02_STAGE5_FOUR_QUADRANTS.secondToneOnly[0],
    pickWithCooldown('m1l02:s5:q4', L02_STAGE5_FOUR_QUADRANTS.neither, 1, (ch) => ch, rng)[0],
  ];
  const shuffledChars = shuffleArray(drawnChars, rng);
  const candidates = shuffledChars.map((ch, idx): L02WordCardCandidate => ({
    id: `wind-card-${idx + 1}-${ch}`,
    char: ch,
    isLeftRight: isLeftRightStructure(ch),
    isSecondTone: isSecondToneChar(ch),
    cardTag: `精靈字卡 ${idx + 1}`,
  })) as [
    L02WordCardCandidate,
    L02WordCardCandidate,
    L02WordCardCandidate,
    L02WordCardCandidate,
  ];
  const targetCandidate = pickWithCooldown(
    'm1l02:s5:twoq-target',
    candidates,
    1,
    (c) => c.char,
    rng,
  )[0];

  const twoQ: L02Stage5TwoQuestionChallenge = {
    id: `l02-s5-twoq-${targetCandidate.char}`,
    kind: 'two-question-guess',
    promptText: '問 2 個問題，猜猜精靈藏了哪張字卡？',
    candidates,
    targetId: targetCandidate.id,
  };

  // 2. SillyAssistantCourtGame
  const pair = pickWithCooldown('m1l02:s5:silly', L02_STAGE5_SILLY_POOL, 1, (p) => p.id, rng)[0];
  const sillyFirst = rng() < 0.5;
  const sillyObj: L02SillyCardSpec = {
    id: `${pair.id}-silly`,
    neutralTag: sillyFirst ? '操場牌 A' : '操場牌 B',
    statement: pair.sillyStatement,
    isSilly: true,
    misconceptionOnWrong: pair.misconception,
    wrongHint: pair.wrongHintOnTruthful,
    plainTargetChars: pair.plainTargetChars,
  };
  const truthObj: L02SillyCardSpec = {
    id: `${pair.id}-truth`,
    neutralTag: sillyFirst ? '操場牌 B' : '操場牌 A',
    statement: pair.truthfulStatement,
    isSilly: false,
    misconceptionOnWrong: pair.misconception,
    wrongHint: pair.wrongHintOnTruthful,
    plainTargetChars: pair.plainTargetChars,
  };
  const sillyChallenge: L02Stage5SillyChallenge = {
    id: `l02-s5-silly-${pair.id}`,
    kind: 'silly-assistant',
    promptText: '迷糊小助手說錯了！哪一張牌有錯？',
    evidenceKind: pair.evidenceKind,
    evidenceCaption: pair.evidenceCaption,
    cards: sillyFirst ? [sillyObj, truthObj] : [truthObj, sillyObj],
  };

  // 3. ThreeStepOrderGame (guaranteed derangement)
  const orderSet = pickWithCooldown('m1l02:s5:order', L02_STAGE5_ORDER_SETS, 1, (s) => s.id, rng)[0];
  const rawSteps: [L02OrderStepSpec, L02OrderStepSpec, L02OrderStepSpec] = [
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
  const orderChallenge: L02Stage5OrderChallenge = {
    id: `l02-s5-order-${orderSet.id}`,
    kind: 'three-step-order',
    promptText: orderSet.promptText,
    items: derangeThreeL02(rawSteps, rng),
    wrongHint: orderSet.wrongHint,
  };

  return [twoQ, sillyChallenge, orderChallenge];
}
