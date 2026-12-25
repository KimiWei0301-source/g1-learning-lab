/**
 * Pure TypeScript Curriculum Engine for Hanlin Grade 1 Mandarin 1A Lesson 6 《秋千》
 * (ZERO React imports; 100% deterministic-compatible via injectable `rng`).
 *
 * Official 11 curriculum characters: 秋、千、子、空、說、早、田、是、誰、陪、他
 * - Stage 1 【秋千微風認字站】: 4 balanced groups (3+3+3+2 = 11 chars), anti-spoiler plain cards
 * - Stage 2 【字族會意拼圖板】: 8 specs across 4 groups (ideograph / yan-family / person-field / top-bottom), 0 spoiler
 * - Stage 3 【雲朵秋千高低配】: 6 dynamic cloud-swing height & greeting scenes -> 4 per round
 * - Stage 4 【「一下子」句型機】: 2 pattern-fill + 2 strictly-deranged 3-card sentence ordering
 * - Stage 5 【秋千思維挑戰室】: 4-quadrant TwoQuestionGuess (192/192 unique lock, PR #9 aligned),
 *   4 neutral-tag SillyAssistant pairs, and 3 chronological 3-step order sets.
 */
import type { MandarinL06MisconceptionCode } from '../../../types/learning';
import type { SillyAssistantCard } from '../../../types/thinking';
import { pickWithCooldown } from '../../../utils/recentQuestionPool';

export type Lesson06Char =
  | '秋'
  | '千'
  | '子'
  | '空'
  | '說'
  | '早'
  | '田'
  | '是'
  | '誰'
  | '陪'
  | '他';

export const LESSON06_ALL_CHARS: readonly Lesson06Char[] = [
  '秋',
  '千',
  '子',
  '空',
  '說',
  '早',
  '田',
  '是',
  '誰',
  '陪',
  '他',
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
// STAGE 1: 【秋千微風認字站】 (11 chars in 4 balanced groups: 3+3+3+2)
// ============================================================================

export interface L06Stage1CharSpec {
  id: string;
  char: Lesson06Char;
  group: 1 | 2 | 3 | 4;
  promptText: string;
  plainTargetChars?: readonly string[];
  correctZhuyin: string;
  distractors: readonly [string, string];
  /** Gentle amber hint (<= 30 Chinese chars, strictly ZERO mention of `char`) */
  wrongHint: string;
  successNote: string;
}

export interface L06Stage1Option {
  id: string;
  zhuyin: string;
  isCorrect: boolean;
}

export interface L06Stage1Question {
  id: string;
  char: Lesson06Char;
  promptText: string;
  plainTargetChars?: readonly string[];
  options: readonly [L06Stage1Option, L06Stage1Option, L06Stage1Option];
  wrongHint: string;
  successNote: string;
  misconceptionOnWrong: MandarinL06MisconceptionCode;
}

export const L06_STAGE1_CHAR_BANK: readonly L06Stage1CharSpec[] = [
  // Group 1 (3 chars): 秋、千、子
  {
    id: 'l06-s1-qiu',
    char: '秋',
    group: 1,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄑㄧㄡ',
    distractors: ['ㄑㄧㄡˊ', 'ㄐㄧㄡ'],
    wrongHint: '吐氣聲母 ㄑ 拼 ㄧㄡ，念平平高高的一聲喔！',
    successNote: '答對了！盪秋千的「秋」念 ㄑㄧㄡ！',
  },
  {
    id: 'l06-s1-qian',
    char: '千',
    group: 1,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄑㄧㄢ',
    distractors: ['ㄑㄧㄢˊ', 'ㄐㄧㄢ'],
    wrongHint: '吐氣聲母 ㄑ 拼 ㄧㄢ，念平平高高的一聲喔！',
    successNote: '答對了！秋千的「千」念 ㄑㄧㄢ！',
  },
  {
    id: 'l06-s1-zi',
    char: '子',
    group: 1,
    promptText: '「一下子」的「子」怎麼念？',
    plainTargetChars: ['子'],
    correctZhuyin: 'ㄗ˙',
    distractors: ['ㄗˇ', 'ㄓˇ'],
    wrongHint: '放在詞尾要念又輕又短的輕聲喔！',
    successNote: '答對了！「一下子」的「子」念輕聲 ㄗ˙！',
  },
  // Group 2 (3 chars): 空、早、田
  {
    id: 'l06-s1-kong',
    char: '空',
    group: 2,
    promptText: '「天空」的「空」怎麼念？',
    plainTargetChars: ['空'],
    correctZhuyin: 'ㄎㄨㄥ',
    distractors: ['ㄎㄨㄥˋ', 'ㄍㄨㄥ'],
    wrongHint: '抬頭望向藍藍高處，念平平的一聲 ㄎㄨㄥ 喔！',
    successNote: '答對了！「天空」的「空」念一聲 ㄎㄨㄥ！',
  },
  {
    id: 'l06-s1-zao',
    char: '早',
    group: 2,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄗㄠˇ',
    distractors: ['ㄓㄠˇ', 'ㄗㄠˋ'],
    wrongHint: '平舌音 ㄗ 拼 ㄠ，念往下再上揚的三聲喔！',
    successNote: '答對了！和天空說早的「早」念 ㄗㄠˇ！',
  },
  {
    id: 'l06-s1-tian',
    char: '田',
    group: 2,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄊㄧㄢˊ',
    distractors: ['ㄊㄧㄢ', 'ㄉㄧㄢˊ'],
    wrongHint: '吐氣聲母 ㄊ 拼 ㄧㄢ，念往上揚的二聲喔！',
    successNote: '答對了！花田的「田」念 ㄊㄧㄢˊ！',
  },
  // Group 3 (3 chars): 說、是、誰
  {
    id: 'l06-s1-shuo',
    char: '說',
    group: 3,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄕㄨㄛ',
    distractors: ['ㄙㄨㄛ', 'ㄕㄨㄛˊ'],
    wrongHint: '翹舌音 ㄕ 拼 ㄨㄛ，念平平高高的一聲喔！',
    successNote: '答對了！和天空說早的「說」念 ㄕㄨㄛ！',
  },
  {
    id: 'l06-s1-shi',
    char: '是',
    group: 3,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄕˋ',
    distractors: ['ㄙˋ', 'ㄕˇ'],
    wrongHint: '翹舌音 ㄕ，念乾脆有力的四聲喔！',
    successNote: '答對了！「是誰」的「是」念 ㄕˋ！',
  },
  {
    id: 'l06-s1-shei',
    char: '誰',
    group: 3,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄕㄟˊ',
    distractors: ['ㄙㄟˊ', 'ㄕㄨㄟˇ'],
    wrongHint: '翹舌音 ㄕ 拼 ㄟ，念往上揚的二聲喔！',
    successNote: '答對了！「是誰」的「誰」念 ㄕㄟˊ！',
  },
  // Group 4 (2 chars): 陪、他
  {
    id: 'l06-s1-pei',
    char: '陪',
    group: 4,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄆㄟˊ',
    distractors: ['ㄅㄟˊ', 'ㄆㄟˇ'],
    wrongHint: '吐氣聲母 ㄆ 拼 ㄟ，念往上揚的二聲喔！',
    successNote: '答對了！陪伴的「陪」念 ㄆㄟˊ！',
  },
  {
    id: 'l06-s1-ta',
    char: '他',
    group: 4,
    promptText: '這張生字卡怎麼念？',
    correctZhuyin: 'ㄊㄚ',
    distractors: ['ㄉㄚ', 'ㄊㄚˊ'],
    wrongHint: '吐氣聲母 ㄊ 拼 ㄚ，念平平高高的一聲喔！',
    successNote: '答對了！陪他的「他」念 ㄊㄚ！',
  },
] as const;

export function generateL06Stage1Round(rng: RngFn = Math.random): L06Stage1Question[] {
  const g1 = pickWithCooldown(
    'm1l06:s1:g1',
    L06_STAGE1_CHAR_BANK.filter((c) => c.group === 1),
    1,
    (c) => c.char,
    rng,
  )[0];
  const g2 = pickWithCooldown(
    'm1l06:s1:g2',
    L06_STAGE1_CHAR_BANK.filter((c) => c.group === 2),
    1,
    (c) => c.char,
    rng,
  )[0];
  const g3 = pickWithCooldown(
    'm1l06:s1:g3',
    L06_STAGE1_CHAR_BANK.filter((c) => c.group === 3),
    1,
    (c) => c.char,
    rng,
  )[0];
  const g4 = pickWithCooldown(
    'm1l06:s1:g4',
    L06_STAGE1_CHAR_BANK.filter((c) => c.group === 4),
    1,
    (c) => c.char,
    rng,
  )[0];

  const picked = shuffleWithRng([g1, g2, g3, g4], rng);

  return picked.map((spec) => {
    const rawOpts: L06Stage1Option[] = [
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
      misconceptionOnWrong: 'l06_reading_tone_mix',
    };
  });
}

// ============================================================================
// STAGE 2: 【字族會意拼圖板】 (8 specs across 4 groups -> 4 per round, 0 spoiler)
// ============================================================================

export type L06PuzzleVisualId =
  | 'he-huo'
  | 'ri-shi'
  | 'person-ye'
  | 'yan-zhui'
  | 'yan-speak'
  | 'four-field'
  | 'xue-gong'
  | 'pie-shi';

export type L06PuzzleGroup = 'ideograph' | 'yan-family' | 'person-field' | 'top-bottom';

export interface L06PuzzleSpec {
  id: string;
  group: L06PuzzleGroup;
  visualId: L06PuzzleVisualId;
  promptText: string;
  plainTargetChars?: readonly string[];
  answerChar: Lesson06Char;
  distractors: readonly [Lesson06Char, Lesson06Char];
  /** Gentle amber hint (<= 30 Chinese chars, strictly ZERO mention of `answerChar`) */
  wrongHint: string;
  revealSuccessText: string;
}

export interface L06Stage2Option {
  id: string;
  char: Lesson06Char;
  isCorrect: boolean;
}

export interface L06Stage2Question {
  id: string;
  group: L06PuzzleGroup;
  visualId: L06PuzzleVisualId;
  promptText: string;
  plainTargetChars?: readonly string[];
  answerChar: Lesson06Char;
  options: readonly [L06Stage2Option, L06Stage2Option, L06Stage2Option];
  wrongHint: string;
  revealSuccessText: string;
  misconceptionOnWrong: MandarinL06MisconceptionCode;
}

export const L06_STAGE2_PUZZLE_BANK: readonly L06PuzzleSpec[] = [
  // Group 1: Ideograph (會意組合: 禾+火 / 日+十)
  {
    id: 'l06-s2-he-huo',
    group: 'ideograph',
    visualId: 'he-huo',
    promptText: '「禾」加上「火」，代表稻穗金黃的字是？',
    plainTargetChars: ['禾', '火'],
    answerChar: '秋',
    distractors: ['早', '空'],
    wrongHint: '左邊有「禾」苗，右邊配「火」光，代表金黃季節喔！',
    revealSuccessText: '拼合成功！「禾」加上「火」就是「秋」！',
  },
  {
    id: 'l06-s2-ri-shi',
    group: 'ideograph',
    visualId: 'ri-shi',
    promptText: '「日」下面放「十」，太陽升起是哪個字？',
    plainTargetChars: ['日', '十'],
    answerChar: '早',
    distractors: ['是', '田'],
    wrongHint: '上面有「日」頭，下面放「十」，代表天亮問安喔！',
    revealSuccessText: '拼合成功！「日」下面放「十」就是「早」！',
  },
  // Group 2: Yan-family (言部雙兄弟: 誰 / 說)
  {
    id: 'l06-s2-yan-zhui',
    group: 'yan-family',
    visualId: 'yan-zhui',
    promptText: '「言」字旁加上「隹」，用來發問的是？',
    plainTargetChars: ['言', '隹'],
    answerChar: '誰',
    distractors: ['說', '陪'],
    wrongHint: '左邊是「言」字旁，右邊配「隹」，用來發問找人喔！',
    revealSuccessText: '拼合成功！「言」加上「隹」就是「誰」！',
  },
  {
    id: 'l06-s2-yan-speak',
    group: 'yan-family',
    visualId: 'yan-speak',
    promptText: '左邊是「言」字旁，表示開口講話的是？',
    plainTargetChars: ['言'],
    answerChar: '說',
    distractors: ['誰', '他'],
    wrongHint: '左邊有「言」字旁，表示開口和天空打招呼喔！',
    revealSuccessText: '拼合成功！左邊有「言」表示開口講話就是「說」！',
  },
  // Group 3: Person radical + Pictograph field (單人旁與四格農田: 他 / 田)
  {
    id: 'l06-s2-person-ye',
    group: 'person-field',
    visualId: 'person-ye',
    promptText: '單人旁加上「也」，指好朋友的是哪個字？',
    plainTargetChars: ['也'],
    answerChar: '他',
    distractors: ['陪', '誰'],
    wrongHint: '左邊是單人旁，右邊配「也」，代表身旁好朋友喔！',
    revealSuccessText: '拼合成功！單人旁加上「也」就是「他」！',
  },
  {
    id: 'l06-s2-four-field',
    group: 'person-field',
    visualId: 'four-field',
    promptText: '方方正正分成四格的農地，像哪個字？',
    answerChar: '田',
    distractors: ['早', '千'],
    wrongHint: '看木牌裡方方正正分成四塊小格的農地形狀喔！',
    revealSuccessText: '拼合成功！方正四格農地就是「田」！',
  },
  // Group 4: Top-bottom combinations (穴+工 / 一撇+十)
  {
    id: 'l06-s2-xue-gong',
    group: 'top-bottom',
    visualId: 'xue-gong',
    promptText: '「穴」下面放「工」，高高藍天的是？',
    plainTargetChars: ['穴', '工'],
    answerChar: '空',
    distractors: ['秋', '是'],
    wrongHint: '上面有「穴」蓋，下面配「工」，高高在藍天喔！',
    revealSuccessText: '拼合成功！「穴」下面放「工」就是「空」！',
  },
  {
    id: 'l06-s2-pie-shi',
    group: 'top-bottom',
    visualId: 'pie-shi',
    promptText: '「十」上面加一撇，念 ㄑㄧㄢ 的是？',
    plainTargetChars: ['十'],
    answerChar: '千',
    distractors: ['田', '子'],
    wrongHint: '看「十」字最上面多了一撇，就是這個字喔！',
    revealSuccessText: '拼合成功！「十」上面加一撇就是「千」！',
  },
] as const;

export function generateL06Stage2Round(rng: RngFn = Math.random): L06Stage2Question[] {
  const gIdeo = pickWithCooldown(
    'm1l06:s2:ideograph',
    L06_STAGE2_PUZZLE_BANK.filter((s) => s.group === 'ideograph'),
    1,
    (s) => s.id,
    rng,
  )[0];
  const gYan = pickWithCooldown(
    'm1l06:s2:yan-family',
    L06_STAGE2_PUZZLE_BANK.filter((s) => s.group === 'yan-family'),
    1,
    (s) => s.id,
    rng,
  )[0];
  const gPerson = pickWithCooldown(
    'm1l06:s2:person-field',
    L06_STAGE2_PUZZLE_BANK.filter((s) => s.group === 'person-field'),
    1,
    (s) => s.id,
    rng,
  )[0];
  const gTopBot = pickWithCooldown(
    'm1l06:s2:top-bottom',
    L06_STAGE2_PUZZLE_BANK.filter((s) => s.group === 'top-bottom'),
    1,
    (s) => s.id,
    rng,
  )[0];

  const picked = shuffleWithRng([gIdeo, gYan, gPerson, gTopBot], rng);

  return picked.map((spec) => {
    const rawOpts: L06Stage2Option[] = [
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
      misconceptionOnWrong: 'l06_word_family_mix',
    };
  });
}

// ============================================================================
// STAGE 3: 【雲朵秋千高低配】 (6 scenes -> 4 per round)
// ============================================================================

export type L06SwingSceneId =
  | 'high_sky'
  | 'low_grass'
  | 'flower_field'
  | 'sky_search'
  | 'accompany'
  | 'up_down';

export interface L06Stage3SceneSpec {
  id: string;
  sceneId: L06SwingSceneId;
  promptText: string;
  correctPhrase: string;
  distractors: readonly [string, string];
  wrongHint: string;
  successNote: string;
}

export interface L06Stage3Option {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface L06Stage3Question {
  id: string;
  sceneId: L06SwingSceneId;
  promptText: string;
  options: readonly [L06Stage3Option, L06Stage3Option, L06Stage3Option];
  wrongHint: string;
  successNote: string;
  misconceptionOnWrong: MandarinL06MisconceptionCode;
}

export const L06_STAGE3_SCENE_BANK: readonly L06Stage3SceneSpec[] = [
  {
    id: 'l06-s3-high-sky',
    sceneId: 'high_sky',
    promptText: '秋千盪到最高靠近雲朵，要做什麼？',
    correctPhrase: '和天空說早',
    distractors: ['向小草問好', '去花田問一問'],
    wrongHint: '看秋千飛到高高白雲和太陽旁邊，在跟誰打招呼呢？',
    successNote: '答對了！秋千盪高高，和天空說早！',
  },
  {
    id: 'l06-s3-low-grass',
    sceneId: 'low_grass',
    promptText: '秋千降到最低靠近草地，要做什麼？',
    correctPhrase: '向小草問好',
    distractors: ['和天空說早', '去天上找一找'],
    wrongHint: '看秋千垂到低低綠草旁邊，在跟誰親切問候呢？',
    successNote: '答對了！秋千降低低，向小草問好！',
  },
  {
    id: 'l06-s3-flower-field',
    sceneId: 'flower_field',
    promptText: '秋千想找好朋友，先到哪裡打聽？',
    correctPhrase: '去花田問一問',
    distractors: ['和天空說早', '向小草問好'],
    wrongHint: '看右邊滿滿開著彩色小花的地方，是哪裡呢？',
    successNote: '答對了！秋千先去花田問一問！',
  },
  {
    id: 'l06-s3-sky-search',
    sceneId: 'sky_search',
    promptText: '秋千抬頭望向高處，還去哪裡找？',
    correctPhrase: '去天上找一找',
    distractors: ['去花田問一問', '向小草問好'],
    wrongHint: '看小精靈抬頭望著高高藍天白雲，在找哪裡呢？',
    successNote: '答對了！秋千還去天上找一找！',
  },
  {
    id: 'l06-s3-accompany',
    sceneId: 'accompany',
    promptText: '好朋友一起搖擺玩耍，課文怎麼說？',
    correctPhrase: '陪他上上下下',
    distractors: ['和天空說早', '去花田問一問'],
    wrongHint: '看兩位好朋友並肩一起擺盪，課文最後怎麼說呢？',
    successNote: '答對了！好朋友一起陪他上上下下！',
  },
  {
    id: 'l06-s3-up-down',
    sceneId: 'up_down',
    promptText: '秋千搖來搖去，高度怎麼變化？',
    correctPhrase: '一下子高，一下子低',
    distractors: ['一直停在空中', '永遠在草地上'],
    wrongHint: '看秋千的擺盪弧線，有時盪高高、有時降低低喔！',
    successNote: '答對了！秋千一下子高，一下子低！',
  },
  {
    id: 'l06-s3-high-sky-2',
    sceneId: 'high_sky',
    promptText: '秋千盪得高高的，在跟哪裡打招呼？',
    correctPhrase: '向高高天空說早',
    distractors: ['向草地小蟲問好', '去河邊找小魚'],
    wrongHint: '看看秋千飛得跟白雲一樣高，在向哪裡打招呼喔！',
    successNote: '答對了！秋千飛高高，向高高天空說早！',
  },
  {
    id: 'l06-s3-low-grass-2',
    sceneId: 'low_grass',
    promptText: '秋千輕輕降到草地旁，親切向誰問候？',
    correctPhrase: '向綠綠小草問好',
    distractors: ['和白雲太陽說早', '去星空數星星'],
    wrongHint: '看看秋千降到低低草地旁，跟誰輕輕打招呼喔！',
    successNote: '答對了！秋千降低低，向綠綠小草問好！',
  },
  {
    id: 'l06-s3-flower-field-2',
    sceneId: 'flower_field',
    promptText: '看見滿地盛開彩色小花，秋千來做什麼？',
    correctPhrase: '在花田打聽消息',
    distractors: ['在空中睡午覺', '在山洞堆積木'],
    wrongHint: '看看開滿彩色花朵的田地，秋千在問一問喔！',
    successNote: '答對了！秋千來到花田問一問、打聽消息！',
  },
  {
    id: 'l06-s3-sky-search-2',
    sceneId: 'sky_search',
    promptText: '想找出是誰陪秋千，還望向藍天做什麼？',
    correctPhrase: '往天上仔細找一找',
    distractors: ['在草地原地停下來', '低頭看鞋子'],
    wrongHint: '看看小精靈仰頭望向高高藍天白雲喔！',
    successNote: '答對了！秋千仰頭往天上仔細找一找！',
  },
  {
    id: 'l06-s3-accompany-2',
    sceneId: 'accompany',
    promptText: '好朋友一直守在身旁一起盪，這是什麼？',
    correctPhrase: '好朋友互相陪伴',
    distractors: ['自己躲起來不玩', '把繩子放開'],
    wrongHint: '看看兩位好朋友並肩一起搖擺的溫馨畫面喔！',
    successNote: '答對了！好朋友一起玩就是互相陪伴！',
  },
  {
    id: 'l06-s3-up-down-2',
    sceneId: 'up_down',
    promptText: '雙腳用力一踢一收，秋千會怎麼擺動？',
    correctPhrase: '上上下下盪不停',
    distractors: ['一動也不動', '貼在地上不飛'],
    wrongHint: '看看秋千一下飛到高處、一下降回低處的弧線喔！',
    successNote: '答對了！用力擺盪時秋千上上下下盪不停！',
  },
] as const;

const L06_ALL_STAGE3_SCENES: readonly L06SwingSceneId[] = [
  'high_sky',
  'low_grass',
  'flower_field',
  'sky_search',
  'accompany',
  'up_down',
] as const;

export function generateL06Stage3Round(rng: RngFn = Math.random): L06Stage3Question[] {
  const pickedScenes = pickWithCooldown(
    'm1l06:s3:scenes',
    L06_ALL_STAGE3_SCENES,
    4,
    (sceneId) => sceneId,
    rng,
  );
  const picked = pickedScenes.map((sceneId) => {
    const variants = L06_STAGE3_SCENE_BANK.filter((spec) => spec.sceneId === sceneId);
    return pickWithCooldown(`m1l06:s3:scene:${sceneId}`, variants, 1, (spec) => spec.id, rng)[0];
  });
  return picked.map((spec) => {
    const rawOpts: L06Stage3Option[] = [
      { id: `${spec.id}-correct`, text: spec.correctPhrase, isCorrect: true },
      { id: `${spec.id}-d1`, text: spec.distractors[0], isCorrect: false },
      { id: `${spec.id}-d2`, text: spec.distractors[1], isCorrect: false },
    ];
    const shuffled = shuffleWithRng(rawOpts, rng);
    return {
      id: spec.id,
      sceneId: spec.sceneId,
      promptText: spec.promptText,
      options: [shuffled[0], shuffled[1], shuffled[2]] as const,
      wrongHint: spec.wrongHint,
      successNote: spec.successNote,
      misconceptionOnWrong: 'l06_swing_height_mix',
    };
  });
}

// ============================================================================
// STAGE 4: 【「一下子」句型機】 (2 pattern-fill + 2 sentence-order interleaved)
// ============================================================================

export interface L06PatternFillSpec {
  id: string;
  promptText: string;
  sentenceDisplay: string;
  correctChoice: string;
  distractors: readonly [string, string];
  wrongHint: string;
  successNote: string;
}

export interface L06PatternFillOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

export interface L06Stage4PatternFillQuestion {
  kind: 'pattern-fill';
  id: string;
  promptText: string;
  sentenceDisplay: string;
  correctChoice: string;
  options: readonly [L06PatternFillOption, L06PatternFillOption, L06PatternFillOption];
  wrongHint: string;
  successNote: string;
  misconceptionOnWrong: MandarinL06MisconceptionCode;
}

export interface L06SentenceSpec {
  id: string;
  promptText: string;
  orderedChunks: readonly [string, string, string];
  wrongHint: string;
  successNote: string;
}

export interface L06SentenceCard {
  id: string;
  text: string;
  orderIndex: 0 | 1 | 2;
}

export interface L06Stage4SentenceQuestion {
  kind: 'sentence-order';
  id: string;
  promptText: string;
  cards: readonly [L06SentenceCard, L06SentenceCard, L06SentenceCard];
  expectedSentence: string;
  wrongHint: string;
  successNote: string;
  misconceptionOnWrong: MandarinL06MisconceptionCode;
}

export type L06Stage4Question = L06Stage4PatternFillQuestion | L06Stage4SentenceQuestion;

export const L06_STAGE4_PATTERN_FILL_POOL: readonly L06PatternFillSpec[] = [
  {
    id: 'l06-s4-pf-zao',
    promptText: '念念看，空格裡要放哪個字？',
    sentenceDisplay: '秋千一下子高，和天空說（　）。',
    correctChoice: '早',
    distractors: ['好', '走'],
    wrongHint: '清晨看見高高太陽和天空，親切打招呼說什麼？',
    successNote: '答對了！「秋千一下子高，和天空說早。」',
  },
  {
    id: 'l06-s4-pf-hao',
    promptText: '念念看，空格裡要放哪個字？',
    sentenceDisplay: '秋千一下子低，向小草問（　）。',
    correctChoice: '好',
    distractors: ['早', '誰'],
    wrongHint: '秋千降下來靠近草地，親切地向小草問什麼？',
    successNote: '答對了！「秋千一下子低，向小草問好。」',
  },
  {
    id: 'l06-s4-pf-shei',
    promptText: '念念看，空格裡要放哪個字？',
    sentenceDisplay: '是（　）陪他上上下下？',
    correctChoice: '誰',
    distractors: ['空', '田'],
    wrongHint: '想知道哪一位好朋友陪著秋千，要用發問字喔！',
    successNote: '答對了！「是誰陪他上上下下？」',
  },
  {
    id: 'l06-s4-pf-qmark',
    promptText: '這句話在發問，句尾要放哪個符號？',
    sentenceDisplay: '是誰陪他上上下下（　）',
    correctChoice: '？',
    distractors: ['。', '，'],
    wrongHint: '句子裡有「是誰」在發問，句尾要放問號喔！',
    successNote: '答對了！發問的句子尾端要放「？」。',
  },
  {
    id: 'l06-s4-pf-sky',
    promptText: '念念看，空格裡要放哪個詞？',
    sentenceDisplay: '秋千盪高高，去（　）找一找。',
    correctChoice: '天上',
    distractors: ['草地', '水裡'],
    wrongHint: '秋千盪到最高靠近白雲，是去哪裡找一找？',
    successNote: '答對了！「秋千盪高高，去天上找一找。」',
  },
  {
    id: 'l06-s4-pf-field',
    promptText: '念念看，空格裡要放哪個詞？',
    sentenceDisplay: '秋千去（　）問一問好朋友在哪。',
    correctChoice: '花田',
    distractors: ['山洞', '泡泡池'],
    wrongHint: '開滿彩色花朵的田地，課文怎麼說呢？',
    successNote: '答對了！「秋千去花田問一問好朋友在哪。」',
  },
  {
    id: 'l06-s4-pf-updown',
    promptText: '秋千擺來擺去，空格要放哪個詞？',
    sentenceDisplay: '好朋友一直陪他（　）。',
    correctChoice: '上上下下',
    distractors: ['停在原地', '一動不動'],
    wrongHint: '秋千一下高一下低，課文最後怎麼形容喔！',
    successNote: '答對了！「好朋友一直陪他上上下下。」',
  },
  {
    id: 'l06-s4-pf-period',
    promptText: '這句話說完了，句尾要放哪個符號？',
    sentenceDisplay: '秋千一下子高，和天空說早（　）',
    correctChoice: '。',
    distractors: ['？', '，'],
    wrongHint: '這句話不是發問，已經完整說完了，放句號喔！',
    successNote: '答對了！完整說完一句話，尾端要放句號「。」！',
  },
] as const;

export const L06_STAGE4_SENTENCE_POOL: readonly L06SentenceSpec[] = [
  {
    id: 'l06-s4-sent-high',
    promptText: '把三張秋千詞卡排成完整句子！',
    orderedChunks: ['秋千', '一下子高，', '和天空說早。'],
    wrongHint: '先放「秋千」，再接「一下子高，」，最後放句號喔！',
    successNote: '排得好棒：「秋千一下子高，和天空說早。」',
  },
  {
    id: 'l06-s4-sent-low',
    promptText: '把三張秋千詞卡排成完整句子！',
    orderedChunks: ['秋千', '一下子低，', '向小草問好。'],
    wrongHint: '先放「秋千」，再接「一下子低，」，最後放句號喔！',
    successNote: '排得好棒：「秋千一下子低，向小草問好。」',
  },
  {
    id: 'l06-s4-sent-flower',
    promptText: '把三張秋千詞卡排成完整句子！',
    orderedChunks: ['秋千', '去花田', '問一問。'],
    wrongHint: '先放「秋千」，再去花田，最後放「問一問。」喔！',
    successNote: '排得好棒：「秋千去花田問一問。」',
  },
  {
    id: 'l06-s4-sent-who',
    promptText: '把三張秋千詞卡排成完整問句！',
    orderedChunks: ['是誰', '陪他', '上上下下？'],
    wrongHint: '先放「是誰」，再接「陪他」，最後放問號喔！',
    successNote: '排得好棒：「是誰陪他上上下下？」',
  },
  {
    id: 'l06-s4-sent-sky-find',
    promptText: '把三張秋千詞卡排成完整句子！',
    orderedChunks: ['秋千', '去天上', '找一找。'],
    wrongHint: '先放「秋千」，再接「去天上」，最後放句號喔！',
    successNote: '排得好棒：「秋千去天上找一找。」',
  },
  {
    id: 'l06-s4-sent-friend-play',
    promptText: '把三張秋千詞卡排成完整句子！',
    orderedChunks: ['好朋友', '一直陪他', '上上下下。'],
    wrongHint: '先放「好朋友」，再接一直陪他，最後放句號喔！',
    successNote: '排得好棒：「好朋友一直陪他上上下下。」',
  },
  {
    id: 'l06-s4-sent-morning-park',
    promptText: '把三張秋千詞卡排成完整句子！',
    orderedChunks: ['早上的公園，', '微風輕輕', '吹過花田。'],
    wrongHint: '先放「早上的公園，」，再接微風輕輕，最後放句號！',
    successNote: '排得好棒：「早上的公園，微風輕輕吹過花田。」',
  },
  {
    id: 'l06-s4-sent-swing-highlow',
    promptText: '把三張秋千詞卡排成完整句子！',
    orderedChunks: ['我盪秋千，', '一下子高，', '一下子低。'],
    wrongHint: '先說「我盪秋千，」，再一下子高，最後放句號喔！',
    successNote: '排得好棒：「我盪秋千，一下子高，一下子低。」',
  },
] as const;

export function generateL06Stage4Round(rng: RngFn = Math.random): L06Stage4Question[] {
  const pickedFill = pickWithCooldown(
    'm1l06:s4:fill',
    L06_STAGE4_PATTERN_FILL_POOL,
    2,
    (spec) => spec.id,
    rng,
  );
  const pickedSent = pickWithCooldown(
    'm1l06:s4:sent',
    L06_STAGE4_SENTENCE_POOL,
    2,
    (spec) => spec.id,
    rng,
  );

  const fillQuestions: L06Stage4PatternFillQuestion[] = pickedFill.map((spec) => {
    const rawOpts: L06PatternFillOption[] = [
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
      misconceptionOnWrong: 'l06_sentence_pattern_mix',
    };
  });

  const sentenceQuestions: L06Stage4SentenceQuestion[] = pickedSent.map((spec) => {
    const ordered: readonly [L06SentenceCard, L06SentenceCard, L06SentenceCard] = [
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
      misconceptionOnWrong: 'l06_sentence_pattern_mix',
    };
  });

  // Interleave: Pattern Fill -> Sentence Order -> Pattern Fill -> Sentence Order
  return [fillQuestions[0], sentenceQuestions[0], fillQuestions[1], sentenceQuestions[1]];
}

// ============================================================================
// STAGE 5: 【秋千思維挑戰室】 (Reuses 3 Shared Thinking Games, PR #9 aligned)
// ============================================================================

export interface L06GuessCandidateData {
  id: string;
  char: Lesson06Char;
  cardTag: string;
  /** Left-right structure: 秋, 說, 他, 誰, 陪 */
  isLeftRight: boolean;
  /** First tone (no tone mark): 秋, 說, 他, 千, 空 */
  isFirstTone: boolean;
}

export interface L06Stage5TwoQuestionChallenge {
  kind: 'two-question-guess';
  id: string;
  promptText: string;
  candidates: readonly [
    L06GuessCandidateData,
    L06GuessCandidateData,
    L06GuessCandidateData,
    L06GuessCandidateData,
  ];
  targetId: string;
}

export type L06SillyEvidenceKind =
  | 'zi-tone'
  | 'kong-tone'
  | 'yan-radical'
  | 'high-greeting';

export interface L06Stage5SillyChallenge {
  kind: 'silly-assistant';
  id: string;
  promptText: string;
  evidenceKind: L06SillyEvidenceKind;
  evidenceCaption: string;
  cards: readonly [SillyAssistantCard, SillyAssistantCard];
}

export type L06StoryStepVisualId =
  | 'text-high'
  | 'text-low'
  | 'text-ask'
  | 'park-hold'
  | 'park-kick'
  | 'park-turn'
  | 'find-sky'
  | 'find-field'
  | 'find-friend';

export interface L06Stage5OrderItem {
  id: string;
  orderIndex: 0 | 1 | 2;
  label: string;
  visualId: L06StoryStepVisualId;
}

export interface L06Stage5OrderChallenge {
  kind: 'three-step-order';
  id: string;
  promptText: string;
  items: readonly [L06Stage5OrderItem, L06Stage5OrderItem, L06Stage5OrderItem];
  wrongHint: string;
}

export type L06Stage5Challenge =
  | L06Stage5TwoQuestionChallenge
  | L06Stage5SillyChallenge
  | L06Stage5OrderChallenge;

/**
 * 4 strictly disjoint quadrants across all 11 official Lesson 6 characters:
 *   Q1 (leftRight=true,  firstTone=true ): 秋, 說, 他          (3)
 *   Q2 (leftRight=true,  firstTone=false): 誰, 陪              (2)
 *   Q3 (leftRight=false, firstTone=true ): 千, 空              (2)
 *   Q4 (leftRight=false, firstTone=false): 子, 早, 田, 是      (4)
 * Total unique 4-card quartets = 3 * 2 * 2 * 4 = 48; x 4 targets = 192/192 unique locks.
 */
export const L06_STAGE5_QUADRANTS = {
  leftRightFirst: ['秋', '說', '他'] as readonly Lesson06Char[],
  leftRightOther: ['誰', '陪'] as readonly Lesson06Char[],
  nonLeftRightFirst: ['千', '空'] as readonly Lesson06Char[],
  nonLeftRightOther: ['子', '早', '田', '是'] as readonly Lesson06Char[],
} as const;

export const L06_CHAR_STRUCTURE_META: Readonly<
  Record<Lesson06Char, { isLeftRight: boolean; isFirstTone: boolean }>
> = {
  秋: { isLeftRight: true, isFirstTone: true },
  說: { isLeftRight: true, isFirstTone: true },
  他: { isLeftRight: true, isFirstTone: true },
  誰: { isLeftRight: true, isFirstTone: false },
  陪: { isLeftRight: true, isFirstTone: false },
  千: { isLeftRight: false, isFirstTone: true },
  空: { isLeftRight: false, isFirstTone: true },
  子: { isLeftRight: false, isFirstTone: false },
  早: { isLeftRight: false, isFirstTone: false },
  田: { isLeftRight: false, isFirstTone: false },
  是: { isLeftRight: false, isFirstTone: false },
};

export interface L06SillyPairSpec {
  id: string;
  evidenceKind: L06SillyEvidenceKind;
  evidenceCaption: string;
  sillyStatement: string;
  sillyPlainTargetChars?: readonly string[];
  correctStatement: string;
  correctPlainTargetChars?: readonly string[];
  wrongHintWhenPickingCorrect: string;
}

export const L06_STAGE5_SILLY_POOL: readonly L06SillyPairSpec[] = [
  {
    id: 'l06-silly-zi-tone',
    evidenceKind: 'zi-tone',
    evidenceCaption: '念念看詞尾輕聲',
    sillyStatement: '「一下子」的「子」念三聲 ㄗˇ',
    sillyPlainTargetChars: ['子'],
    correctStatement: '「一下子」的「子」念輕聲 ㄗ˙',
    correctPlainTargetChars: ['子'],
    wrongHintWhenPickingCorrect: '這張牌說得對喔！再找出把輕聲說錯的迷糊牌。',
  },
  {
    id: 'l06-silly-kong-tone',
    evidenceKind: 'kong-tone',
    evidenceCaption: '念念看藍藍高處讀音',
    sillyStatement: '「天空」的「空」念四聲 ㄎㄨㄥˋ',
    sillyPlainTargetChars: ['空'],
    correctStatement: '「天空」的「空」念一聲 ㄎㄨㄥ',
    correctPlainTargetChars: ['空'],
    wrongHintWhenPickingCorrect: '這張牌說得對喔！再找出把讀音說錯的迷糊牌。',
  },
  {
    id: 'l06-silly-yan-radical',
    evidenceKind: 'yan-radical',
    evidenceCaption: '看清楚左邊部首形狀',
    sillyStatement: '「說」和「誰」左邊都是三點水',
    sillyPlainTargetChars: ['說', '誰'],
    correctStatement: '「說」和「誰」左邊都是「言」字旁',
    correctPlainTargetChars: ['說', '誰'],
    wrongHintWhenPickingCorrect: '這張牌說得對喔！再找出把部首說錯的迷糊牌。',
  },
  {
    id: 'l06-silly-high-greeting',
    evidenceKind: 'high-greeting',
    evidenceCaption: '秋千盪到高高雲朵旁',
    sillyStatement: '秋千盪到最高時，向地上的小草問好',
    correctStatement: '秋千盪到最高時，和天空說早',
    wrongHintWhenPickingCorrect: '這張牌說得對喔！盪到最高時不會靠近小草喔！',
  },
  {
    id: 'l06-silly-zi-consonant',
    evidenceKind: 'zi-tone',
    evidenceCaption: '念念看詞尾平舌音',
    sillyStatement: '「一下子」的「子」念翹舌音 ㄓ˙',
    sillyPlainTargetChars: ['子'],
    correctStatement: '「一下子」的「子」念平舌音 ㄗ˙',
    correctPlainTargetChars: ['子'],
    wrongHintWhenPickingCorrect: '這張牌念對了喔！請找出念錯聲母的那張迷糊牌。',
  },
  {
    id: 'l06-silly-kong-bottom',
    evidenceKind: 'kong-tone',
    evidenceCaption: '看清楚字卡上下形狀',
    sillyStatement: '「天空」的「空」下面是「土」字',
    sillyPlainTargetChars: ['空'],
    correctStatement: '「天空」的「空」下面是「工」字',
    correctPlainTargetChars: ['空'],
    wrongHintWhenPickingCorrect: '這張牌說得對喔！再找出把下面部件說錯的迷糊牌。',
  },
  {
    id: 'l06-silly-yan-initial',
    evidenceKind: 'yan-radical',
    evidenceCaption: '看清楚兩張字卡讀音',
    sillyStatement: '「說」和「誰」都是平舌音 ㄙ 開頭',
    sillyPlainTargetChars: ['說', '誰'],
    correctStatement: '「說」和「誰」都是翹舌音 ㄕ 開頭',
    correctPlainTargetChars: ['說', '誰'],
    wrongHintWhenPickingCorrect: '這張牌念對了喔！再找出把翹舌音說錯的迷糊牌。',
  },
  {
    id: 'l06-silly-low-greeting',
    evidenceKind: 'high-greeting',
    evidenceCaption: '比一比秋千高低的問候',
    sillyStatement: '秋千降到最低時，抬頭和天空說早',
    correctStatement: '秋千降到最低時，親切向小草問好',
    wrongHintWhenPickingCorrect: '這張牌說得對喔！降到最低靠近小草，找出錯牌！',
  },
] as const;

export interface L06OrderSetSpec {
  id: string;
  promptText: string;
  wrongHint: string;
  steps: readonly [
    { label: string; visualId: L06StoryStepVisualId },
    { label: string; visualId: L06StoryStepVisualId },
    { label: string; visualId: L06StoryStepVisualId },
  ];
}

export const L06_STAGE5_ORDER_SETS: readonly L06OrderSetSpec[] = [
  {
    id: 'l06-order-text',
    promptText: '《秋千》課文怎麼依序說的？',
    wrongHint: '先高高和天空說早，再低低向小草問好，最後問是誰！',
    steps: [
      { label: '秋千一下子高，和天空說早。', visualId: 'text-high' },
      { label: '秋千一下子低，向小草問好。', visualId: 'text-low' },
      { label: '去花田問一問，是誰陪他上上下下？', visualId: 'text-ask' },
    ],
  },
  {
    id: 'l06-order-park',
    promptText: '到公園盪秋千，動作先後順序是？',
    wrongHint: '先坐好抓緊繩子，再踢腳高低擺盪，最後停下換人！',
    steps: [
      { label: '坐上秋千，雙手抓緊繩子。', visualId: 'park-hold' },
      { label: '雙腳用力踢，秋千一下子高、一下子低。', visualId: 'park-kick' },
      { label: '停下來微笑，和好朋友換人玩。', visualId: 'park-turn' },
    ],
  },
  {
    id: 'l06-order-find',
    promptText: '秋千尋找好朋友，事情怎麼發生？',
    wrongHint: '先飛高去天上找，再降低去花田問，最後發現好朋友！',
    steps: [
      { label: '秋千飛到高處，先去天上找一找。', visualId: 'find-sky' },
      { label: '秋千降到低處，再去花田問一問。', visualId: 'find-field' },
      { label: '原來是好朋友，一直陪他上上下下。', visualId: 'find-friend' },
    ],
  },
  {
    id: 'l06-order-morning-swing',
    promptText: '早晨公園盪秋千，動作先後順序是？',
    wrongHint: '先坐穩抓緊繩子，再盪高和天空說早，最後換人玩！',
    steps: [
      { label: '先坐穩秋千板，雙手抓緊繩子。', visualId: 'park-hold' },
      { label: '用力盪到高高空中，和天空說早。', visualId: 'text-high' },
      { label: '停下來微笑起身，換好朋友玩。', visualId: 'park-turn' },
    ],
  },
  {
    id: 'l06-order-greet-search',
    promptText: '秋千打招呼找夥伴，怎麼依序發生？',
    wrongHint: '先飛高向天空說早，再降低向小草問好，最後去花田！',
    steps: [
      { label: '秋千先飛到高處，和天空說早。', visualId: 'text-high' },
      { label: '接著降到草地旁，向小草問好。', visualId: 'text-low' },
      { label: '最後飛去花田，問問誰在陪他。', visualId: 'find-field' },
    ],
  },
  {
    id: 'l06-order-share-turns',
    promptText: '好朋友輪流盪秋千，順序怎麼排？',
    wrongHint: '先抓緊繩子坐好，再踢腳高低擺盪，最後道謝換人！',
    steps: [
      { label: '坐好抓緊繩子，準備開始擺盪。', visualId: 'park-hold' },
      { label: '雙腳輕快踢高，一下子高一下子低。', visualId: 'park-kick' },
      { label: '停下向好友道謝，謝謝他一直陪我。', visualId: 'find-friend' },
    ],
  },
] as const;

export function generateL06Stage5Round(rng: RngFn = Math.random): L06Stage5Challenge[] {
  // Game 1: Two-Question Guess (strictly 1 char from each of the 4 disjoint quadrants + cooldown)
  const q1Char = pickWithCooldown(
    'm1l06:s5:q1',
    L06_STAGE5_QUADRANTS.leftRightFirst,
    1,
    (ch) => ch,
    rng,
  )[0];
  const q2Char = pickWithCooldown(
    'm1l06:s5:q2',
    L06_STAGE5_QUADRANTS.leftRightOther,
    1,
    (ch) => ch,
    rng,
  )[0];
  const q3Char = pickWithCooldown(
    'm1l06:s5:q3',
    L06_STAGE5_QUADRANTS.nonLeftRightFirst,
    1,
    (ch) => ch,
    rng,
  )[0];
  const q4Char = pickWithCooldown(
    'm1l06:s5:q4',
    L06_STAGE5_QUADRANTS.nonLeftRightOther,
    1,
    (ch) => ch,
    rng,
  )[0];

  const chosenFour = shuffleWithRng([q1Char, q2Char, q3Char, q4Char], rng);
  const candidates = chosenFour.map((ch, idx) => {
    const meta = L06_CHAR_STRUCTURE_META[ch];
    return {
      id: `l06-g1-${ch}`,
      char: ch,
      cardTag: `秋千字卡 ${idx + 1}`,
      isLeftRight: meta.isLeftRight,
      isFirstTone: meta.isFirstTone,
    };
  });
  const target = pickWithCooldown('m1l06:s5:twoq-target', candidates, 1, (c) => c.char, rng)[0];

  const game1: L06Stage5TwoQuestionChallenge = {
    kind: 'two-question-guess',
    id: `l06-two-q-${target.char}`,
    promptText: '問 2 個問題，猜猜秋千藏了哪張字卡？',
    candidates: [candidates[0], candidates[1], candidates[2], candidates[3]] as const,
    targetId: target.id,
  };

  // Game 2: Silly Assistant Court (neutral tags 秋千牌 A / B + anti-spoiler)
  const pairSpec = pickWithCooldown(
    'm1l06:s5:silly',
    L06_STAGE5_SILLY_POOL,
    1,
    (spec) => spec.id,
    rng,
  )[0];
  const sillyFirst = rng() < 0.5;
  const sillyCardData: SillyAssistantCard = {
    id: `${pairSpec.id}-silly`,
    neutralTag: sillyFirst ? '秋千牌 A' : '秋千牌 B',
    statement: pairSpec.sillyStatement,
    plainTargetChars: pairSpec.sillyPlainTargetChars,
    isSilly: true,
    misconceptionOnWrong: 'l06_thinking_logic_mix',
    wrongHint: pairSpec.wrongHintWhenPickingCorrect,
  };
  const correctCardData: SillyAssistantCard = {
    id: `${pairSpec.id}-correct`,
    neutralTag: sillyFirst ? '秋千牌 B' : '秋千牌 A',
    statement: pairSpec.correctStatement,
    plainTargetChars: pairSpec.correctPlainTargetChars,
    isSilly: false,
    misconceptionOnWrong: 'l06_thinking_logic_mix',
    wrongHint: pairSpec.wrongHintWhenPickingCorrect,
  };
  const orderedPair: readonly [SillyAssistantCard, SillyAssistantCard] = sillyFirst
    ? [sillyCardData, correctCardData]
    : [correctCardData, sillyCardData];

  const game2: L06Stage5SillyChallenge = {
    kind: 'silly-assistant',
    id: pairSpec.id,
    promptText: '迷糊小助手說錯了！哪一張牌有錯？',
    evidenceKind: pairSpec.evidenceKind,
    evidenceCaption: pairSpec.evidenceCaption,
    cards: orderedPair,
  };

  // Game 3: Three-Step Chronological Order (strictly deranged)
  const orderSpec = pickWithCooldown(
    'm1l06:s5:order',
    L06_STAGE5_ORDER_SETS,
    1,
    (spec) => spec.id,
    rng,
  )[0];
  const rawSteps: readonly [L06Stage5OrderItem, L06Stage5OrderItem, L06Stage5OrderItem] = [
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
  const derangedSteps = derangeThree(rawSteps, rng);

  const game3: L06Stage5OrderChallenge = {
    kind: 'three-step-order',
    id: orderSpec.id,
    promptText: orderSpec.promptText,
    items: derangedSteps,
    wrongHint: orderSpec.wrongHint,
  };

  return [game1, game2, game3];
}
