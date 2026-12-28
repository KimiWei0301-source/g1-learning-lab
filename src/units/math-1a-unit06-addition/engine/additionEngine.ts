/**
 * Pure TypeScript core engine for Nanyi Grade 1 Sem 1 Unit 6 《加一加》.
 * ZERO React dependencies. Strictly adheres to Taiwan 108 Curriculum N-1-2, N-1-3, R-1-1, R-1-2:
 * - All operands and sums strictly satisfy 0 <= value <= 10
 * - ZERO carrying > 10, ZERO 3-term chained addition, ZERO missing-box reverse equations
 */

import type { Unit06MisconceptionCode } from '../../../types/learning';
import { pickWithCooldown } from '../../../utils/recentQuestionPool';
import { pickG1MathStorySkin } from '../../../utils/g1s1MathStorySkins';

export type Rng = () => number;

export interface U6NumericOption {
  id: string;
  value: number;
  label: string;
  isCorrect: boolean;
  misconception: Unit06MisconceptionCode | null;
}

export interface U6EquationOption {
  id: string;
  left: number;
  op: '+' | '-';
  right: number;
  result: number;
  label: string;
  isCorrect: boolean;
  misconception: Unit06MisconceptionCode | null;
}

export interface U6ExpressionOption {
  id: string;
  left: number;
  right: number;
  sum: number;
  label: string;
  isCorrect: boolean;
  misconception: Unit06MisconceptionCode | null;
}

export function shuffleArray<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function derangedShuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  if (items.length < 2) return [...items];
  for (let attempt = 0; attempt < 24; attempt += 1) {
    const candidate = shuffleArray(items, rng);
    const sameOrder = candidate.every((item, idx) => item === items[idx]);
    if (!sameOrder) return candidate;
  }
  return [...items.slice(1), items[0]];
}

function pickRandom<T>(items: readonly T[], rng: Rng): T {
  return items[Math.floor(rng() * items.length)];
}

function assertGrade1Range(n: number): void {
  if (!Number.isInteger(n) || n < 0 || n > 10) {
    throw new Error(`Grade 1 range violation: ${n} outside [0..10]`);
  }
}

export function formatEquation(left: number, op: '+' | '-', right: number, result: number): string {
  return `${left} ${op} ${right} = ${result}`;
}

// ---------------------------------------------------------------------------
// 6 Dinosaur-Egg Story Skins for Stages 1–4 (all prompts strictly <= 30 Hanzi)
// ---------------------------------------------------------------------------

export interface U6StorySkin {
  id: string;
  themeLabel: string;
  formatCombine: (a: number, b: number) => string;
  formatAddTo: (a: number, b: number) => string;
  formatPlusZero: (a: number) => string;
  formatZeroPlus: (b: number) => string;
  formatEquationCombine: (a: number, b: number) => string;
  formatEquationAddTo: (a: number, b: number) => string;
  formatEquationPlusZero: (a: number) => string;
  formatEquationZeroPlus: (b: number) => string;
  formatCommutative: (a: number, b: number) => string;
  formatMakeTen: (initial: number) => string;
}

export const U6_STORY_SKINS: readonly U6StorySkin[] = [
  {
    id: 'rex-trike',
    themeLabel: '暴龍蛋與三角龍蛋',
    formatCombine: (a, b) => `暴龍綠蛋 ${a} 顆、三角龍橘蛋 ${b} 顆，合起來共幾顆？`,
    formatAddTo: (a, b) => `暴龍巢有 ${a} 顆蛋，又生了 ${b} 顆橘蛋，現在幾顆？`,
    formatPlusZero: (a) => `暴龍巢有 ${a} 顆蛋，沒有再生新蛋，現在有幾顆？`,
    formatZeroPlus: (b) => `暴龍空巢 0 顆蛋，媽媽生了 ${b} 顆，現在有幾顆？`,
    formatEquationCombine: (a, b) => `暴龍綠蛋 ${a} 顆、三角龍橘蛋 ${b} 顆，怎麼列式？`,
    formatEquationAddTo: (a, b) => `暴龍巢原有 ${a} 顆蛋，又生了 ${b} 顆，怎麼列式？`,
    formatEquationPlusZero: (a) => `暴龍巢有 ${a} 顆蛋，又生 0 顆，哪條算式才對？`,
    formatEquationZeroPlus: (b) => `暴龍空巢 0 顆蛋，生下 ${b} 顆，哪條算式才對？`,
    formatCommutative: (a, b) => `哪張暴龍蛋卡合起來跟 ${a} + ${b} 一樣多？`,
    formatMakeTen: (initial) => `暴龍巢已有 ${initial} 顆蛋，再補幾顆剛好滿 10 格？`,
  },
  {
    id: 'stego-ptero',
    themeLabel: '劍龍與翼龍保育巢',
    formatCombine: (a, b) => `劍龍巢 ${a} 顆綠蛋、翼龍巢 ${b} 顆橘蛋，共幾顆？`,
    formatAddTo: (a, b) => `保育巢原有 ${a} 顆蛋，翼龍又放進 ${b} 顆，現在幾顆？`,
    formatPlusZero: (a) => `保育巢有 ${a} 顆蛋，今天多出 0 顆，現在有幾顆？`,
    formatZeroPlus: (b) => `保育空巢 0 顆蛋，劍龍放進 ${b} 顆，現在有幾顆？`,
    formatEquationCombine: (a, b) => `劍龍綠蛋 ${a} 顆、翼龍橘蛋 ${b} 顆合起來，怎麼列式？`,
    formatEquationAddTo: (a, b) => `保育巢原有 ${a} 顆蛋，又放進 ${b} 顆，怎麼列式？`,
    formatEquationPlusZero: (a) => `保育巢有 ${a} 顆蛋，又進 0 顆，哪條算式才對？`,
    formatEquationZeroPlus: (b) => `保育空巢 0 顆蛋，放進 ${b} 顆，哪條算式才對？`,
    formatCommutative: (a, b) => `哪張保育巢蛋卡跟 ${a} + ${b} 合起來一樣多？`,
    formatMakeTen: (initial) => `保育巢已有 ${initial} 顆蛋，還差幾顆才滿 10 格？`,
  },
  {
    id: 'volcano-camp',
    themeLabel: '火山營地撿蛋',
    formatCombine: (a, b) => `火山營地撿到 ${a} 顆綠蛋和 ${b} 顆橘蛋，共幾顆？`,
    formatAddTo: (a, b) => `營地籃有 ${a} 顆蛋，小隊又撿到 ${b} 顆，現在幾顆？`,
    formatPlusZero: (a) => `營地籃有 ${a} 顆蛋，後來沒再撿到，現在有幾顆？`,
    formatZeroPlus: (b) => `空蛋籃原本 0 顆，在火山撿到 ${b} 顆，現在幾顆？`,
    formatEquationCombine: (a, b) => `火山撿到綠蛋 ${a} 顆、橘蛋 ${b} 顆，怎麼列算式？`,
    formatEquationAddTo: (a, b) => `營地原有 ${a} 顆蛋，又撿回 ${b} 顆，怎麼列算式？`,
    formatEquationPlusZero: (a) => `營地有 ${a} 顆蛋，又撿 0 顆，哪條算式才對？`,
    formatEquationZeroPlus: (b) => `空蛋籃 0 顆蛋，撿進 ${b} 顆，哪條算式才對？`,
    formatCommutative: (a, b) => `營地哪一張蛋卡跟 ${a} + ${b} 合起來一樣多？`,
    formatMakeTen: (initial) => `營地蛋箱已有 ${initial} 顆蛋，再放幾顆滿 10 格？`,
  },
  {
    id: 'dino-museum',
    themeLabel: '恐龍博物館展示蛋',
    formatCombine: (a, b) => `恐龍館展示 ${a} 顆綠蛋、${b} 顆橘蛋，共有幾顆？`,
    formatAddTo: (a, b) => `展示櫃原有 ${a} 顆蛋，館長又擺進 ${b} 顆，現在幾顆？`,
    formatPlusZero: (a) => `展示櫃有 ${a} 顆蛋，今天新增 0 顆，現在有幾顆？`,
    formatZeroPlus: (b) => `空展示櫃 0 顆蛋，剛擺上 ${b} 顆，現在有幾顆？`,
    formatEquationCombine: (a, b) => `展示綠蛋 ${a} 顆、橘蛋 ${b} 顆合起來，怎麼列式？`,
    formatEquationAddTo: (a, b) => `展示櫃有 ${a} 顆蛋，又擺上 ${b} 顆，怎麼列式？`,
    formatEquationPlusZero: (a) => `展示櫃有 ${a} 顆蛋，又擺 0 顆，哪條算式才對？`,
    formatEquationZeroPlus: (b) => `空櫃原本 0 顆蛋，擺上 ${b} 顆，哪條算式才對？`,
    formatCommutative: (a, b) => `哪張展示蛋卡合起來跟 ${a} + ${b} 一樣多？`,
    formatMakeTen: (initial) => `展示盒已有 ${initial} 顆蛋，再擺幾顆剛好滿 10 格？`,
  },
  {
    id: 'baby-easter',
    themeLabel: '小恐龍找彩蛋',
    formatCombine: (a, b) => `小恐龍找到 ${a} 顆綠彩蛋、${b} 顆橘彩蛋，共幾顆？`,
    formatAddTo: (a, b) => `小恐龍已有 ${a} 顆彩蛋，又找到 ${b} 顆，共有幾顆？`,
    formatPlusZero: (a) => `小恐龍有 ${a} 顆彩蛋，後來找 0 顆，現在有幾顆？`,
    formatZeroPlus: (b) => `小恐龍原本 0 顆彩蛋，剛找到 ${b} 顆，現在幾顆？`,
    formatEquationCombine: (a, b) => `綠彩蛋 ${a} 顆、橘彩蛋 ${b} 顆合起來，怎麼列式？`,
    formatEquationAddTo: (a, b) => `原有 ${a} 顆彩蛋，又找到 ${b} 顆，怎麼列算式？`,
    formatEquationPlusZero: (a) => `原有 ${a} 顆彩蛋，又找 0 顆，哪條算式才對？`,
    formatEquationZeroPlus: (b) => `空袋原本 0 顆彩蛋，找到 ${b} 顆，哪條算式才對？`,
    formatCommutative: (a, b) => `哪一張彩蛋卡合起來跟 ${a} + ${b} 一樣多？`,
    formatMakeTen: (initial) => `彩蛋盒已有 ${initial} 顆，再找幾顆剛好滿 10 格？`,
  },
  {
    id: 'nest-rollcall',
    themeLabel: '蛋巢點名',
    formatCombine: (a, b) => `蛋巢點名：綠蛋 ${a} 顆、橘蛋 ${b} 顆，合計幾顆？`,
    formatAddTo: (a, b) => `巢裡原本 ${a} 顆蛋，恐龍媽媽又生 ${b} 顆，現在幾顆？`,
    formatPlusZero: (a) => `巢裡有 ${a} 顆蛋，沒有再生新蛋，現在有幾顆？`,
    formatZeroPlus: (b) => `空巢原本 0 顆蛋，恐龍媽媽生了 ${b} 顆，現在幾顆？`,
    formatEquationCombine: (a, b) => `綠蛋 ${a} 顆、橘蛋 ${b} 顆合起來，怎麼列式？`,
    formatEquationAddTo: (a, b) => `原本有 ${a} 顆蛋，又生了 ${b} 顆，怎麼列式？`,
    formatEquationPlusZero: (a) => `巢裡有 ${a} 顆蛋，又生了 0 顆，哪條算式才對？`,
    formatEquationZeroPlus: (b) => `空巢原本 0 顆蛋，生下 ${b} 顆，哪條算式才對？`,
    formatCommutative: (a, b) => `哪一張卡合起來跟 ${a} + ${b} 一樣多？`,
    formatMakeTen: (initial) => `巢裡已有 ${initial} 顆蛋，再補幾顆剛好滿 10 格？`,
  },
] as const;

// ---------------------------------------------------------------------------
// Stage 1: 【雙色恐龍蛋合起來】 — Combining addition within 10 (45/45 verified)
// ---------------------------------------------------------------------------

export interface Stage1CombineQuestion {
  id: string;
  greenCount: number;
  orangeCount: number;
  sum: number;
  promptText: string;
  options: readonly U6NumericOption[];
}

/**
 * Verified 45/45 mutually-exclusive option generator for all (a >= 1, b >= 1, a + b <= 10).
 */
export function genStage1CombineOptions(
  a: number,
  b: number,
  rng: Rng = Math.random,
): U6NumericOption[] {
  assertGrade1Range(a);
  assertGrade1Range(b);
  const ans = a + b;
  assertGrade1Range(ans);
  if (a < 1 || b < 1) {
    throw new Error(`Stage 1 combine requires a >= 1, b >= 1 (got ${a}, ${b})`);
  }

  const d1Val = ans + 1 <= 10 ? ans + 1 : ans - 1;
  const diffVal = Math.abs(a - b);
  const d2Candidates = [diffVal, ans - 1, ans - 2, ans + 2];
  const d2Val =
    d2Candidates.find((v) => v >= 1 && v <= 10 && v !== ans && v !== d1Val) ??
    (ans === 10 ? 8 : ans + 2);
  const d2Misc: Unit06MisconceptionCode =
    d2Val === diffVal && a !== b ? 'add_used_sub' : 'ten_frame_count_error';

  assertGrade1Range(d1Val);
  assertGrade1Range(d2Val);

  const raw: U6NumericOption[] = [
    {
      id: `u6-s1-opt-${ans}`,
      value: ans,
      label: `${ans} 顆`,
      isCorrect: true,
      misconception: null,
    },
    {
      id: `u6-s1-opt-${d1Val}`,
      value: d1Val,
      label: `${d1Val} 顆`,
      isCorrect: false,
      misconception: 'ten_frame_count_error',
    },
    {
      id: `u6-s1-opt-${d2Val}`,
      value: d2Val,
      label: `${d2Val} 顆`,
      isCorrect: false,
      misconception: d2Misc,
    },
  ];
  return shuffleArray(raw, rng);
}

const SUM_TEN_PAIRS: ReadonlyArray<[number, number]> = [
  [1, 9],
  [2, 8],
  [3, 7],
  [4, 6],
  [5, 5],
  [6, 4],
  [7, 3],
  [8, 2],
  [9, 1],
];

const SUM_CROSS_FIVE_PAIRS: ReadonlyArray<[number, number]> = (() => {
  const list: Array<[number, number]> = [];
  for (let a = 1; a <= 8; a += 1) {
    for (let b = 1; b <= 8; b += 1) {
      if (a + b >= 6 && a + b <= 9) list.push([a, b]);
    }
  }
  return list;
})();

const SUM_SMALL_PAIRS: ReadonlyArray<[number, number]> = (() => {
  const list: Array<[number, number]> = [];
  for (let a = 1; a <= 4; a += 1) {
    for (let b = 1; b <= 4; b += 1) {
      if (a + b >= 2 && a + b <= 5) list.push([a, b]);
    }
  }
  return list;
})();

export function generateStage1Round(rng: Rng = Math.random): Stage1CombineQuestion[] {
  // Guaranteed coverage: 1 sum=10 + 1 sum in [6..9] + 2 distinct sums in [2..5]
  const [tenPair] = pickWithCooldown(
    'u6-s1-ten-pairs',
    SUM_TEN_PAIRS,
    1,
    ([a, b]) => `${a}+${b}`,
    rng,
  );
  const [crossPair] = pickWithCooldown(
    'u6-s1-cross-pairs',
    SUM_CROSS_FIVE_PAIRS,
    1,
    ([a, b]) => `${a}+${b}`,
    rng,
  );
  const smallPairs = pickWithCooldown(
    'u6-s1-small-pairs',
    SUM_SMALL_PAIRS,
    2,
    ([a, b]) => `${a}+${b}`,
    rng,
  );
  const classicSkins = pickWithCooldown('u6-s1-skins', U6_STORY_SKINS, 2, (s) => s.id, rng);

  const allPairs = shuffleArray([tenPair, crossPair, smallPairs[0], smallPairs[1]], rng);

  return allPairs.map(([a, b], idx) => {
    const skin =
      idx % 2 === 0
        ? pickG1MathStorySkin('u6', { rng })
        : classicSkins[Math.floor(idx / 2)];
    return {
      id: `u6-s1-${idx}-${a}-${b}`,
      greenCount: a,
      orangeCount: b,
      sum: a + b,
      promptText: skin.formatCombine(a, b),
      options: genStage1CombineOptions(a, b, rng),
    };
  });
}

// ---------------------------------------------------------------------------
// Stage 2: 【又生蛋了！添加型加法】 — Add-to + 0 boundary (16/16 verified)
// ---------------------------------------------------------------------------

export interface Stage2AddToQuestion {
  id: string;
  initialCount: number;
  addedCount: number;
  sum: number;
  isZeroBoundary: boolean;
  promptText: string;
  options: readonly U6NumericOption[];
}

const ALL_STAGE2_GENERAL_PAIRS: ReadonlyArray<[number, number]> = (() => {
  const list: Array<[number, number]> = [];
  for (let a = 1; a <= 8; a += 1) {
    for (let b = 1; b <= 10 - a; b += 1) {
      list.push([a, b]);
    }
  }
  return list;
})();

const ALL_STAGE2_ZERO_PAIRS: ReadonlyArray<[number, number]> = (() => {
  const list: Array<[number, number]> = [];
  for (let n = 2; n <= 9; n += 1) {
    list.push([n, 0], [0, n]);
  }
  return list;
})();

/**
 * Verified 16/16 zero-boundary (a+0, 0+b for 2..9) + 45/45 general add-to option generator.
 */
export function genStage2AddToOptions(
  a: number,
  b: number,
  rng: Rng = Math.random,
): U6NumericOption[] {
  assertGrade1Range(a);
  assertGrade1Range(b);
  const ans = a + b;
  assertGrade1Range(ans);

  if (a === 0 || b === 0) {
    const d1Val = 0;
    const d2Val = ans + 1 <= 10 ? ans + 1 : ans - 1;
    assertGrade1Range(d2Val);
    return shuffleArray<U6NumericOption>(
      [
        {
          id: `u6-s2-opt-${ans}`,
          value: ans,
          label: `${ans} 顆`,
          isCorrect: true,
          misconception: null,
        },
        {
          id: `u6-s2-opt-0`,
          value: d1Val,
          label: '0 顆',
          isCorrect: false,
          misconception: 'add_zero_trap',
        },
        {
          id: `u6-s2-opt-${d2Val}`,
          value: d2Val,
          label: `${d2Val} 顆`,
          isCorrect: false,
          misconception: 'ten_frame_count_error',
        },
      ],
      rng,
    );
  }

  return genStage1CombineOptions(a, b, rng);
}

export function generateStage2Round(rng: Rng = Math.random): Stage2AddToQuestion[] {
  // 3 general add-to (a>=1, b>=1, a+b<=10) + 1 zero-boundary (a+0 or 0+b, 2..9)
  const generals = pickWithCooldown(
    'u6-s2-general-pairs',
    ALL_STAGE2_GENERAL_PAIRS,
    3,
    ([a, b]) => `${a}+${b}`,
    rng,
  ).map(([a, b]) => ({ a, b, isZeroBoundary: false }));

  const [[zeroA, zeroB]] = pickWithCooldown(
    'u6-s2-zero-pairs',
    ALL_STAGE2_ZERO_PAIRS,
    1,
    ([a, b]) => `${a}+${b}`,
    rng,
  );
  const zeroItem = { a: zeroA, b: zeroB, isZeroBoundary: true };

  const classicSkins = pickWithCooldown('u6-s2-skins', U6_STORY_SKINS, 2, (s) => s.id, rng);
  const allItems = shuffleArray([...generals, zeroItem], rng);

  return allItems.map((item, idx) => {
    const skin =
      idx % 2 === 0
        ? pickG1MathStorySkin('u6', { rng })
        : classicSkins[Math.floor(idx / 2)];
    let promptText: string;
    if (item.b === 0) {
      promptText = skin.formatPlusZero(item.a);
    } else if (item.a === 0) {
      promptText = skin.formatZeroPlus(item.b);
    } else {
      promptText = skin.formatAddTo(item.a, item.b);
    }

    return {
      id: `u6-s2-${idx}-${item.a}-${item.b}`,
      initialCount: item.a,
      addedCount: item.b,
      sum: item.a + item.b,
      isZeroBoundary: item.isZeroBoundary,
      promptText,
      options: genStage2AddToOptions(item.a, item.b, rng),
    };
  });
}

// ---------------------------------------------------------------------------
// Stage 3: 【神奇的 0 與加法算式】 — Match context to equation (61/61 verified)
// ---------------------------------------------------------------------------

export type Stage3AddScenarioKind = 'plus-zero' | 'zero-plus' | 'combine' | 'add-to';

export interface Stage3AddEquationQuestion {
  id: string;
  scenarioKind: Stage3AddScenarioKind;
  left: number;
  right: number;
  sum: number;
  promptText: string;
  options: readonly U6EquationOption[];
}

const ZERO_OPERANDS = [2, 3, 4, 5, 6, 7, 8, 9] as const;

const STAGE3_GENERAL_PAIRS: ReadonlyArray<[number, number]> = (() => {
  const list: Array<[number, number]> = [];
  for (let a = 1; a <= 7; a += 1) {
    for (let b = 1; b <= 10 - a; b += 1) {
      list.push([a, b]);
    }
  }
  return list;
})();

/**
 * Verified 61/61 mutually-exclusive equation option generator:
 * - 45 general pairs (a >= 1, b >= 1, a + b <= 10)
 * - 8 a + 0 pairs (a in [2..9])
 * - 8 0 + b pairs (b in [2..9])
 */
export function genStage3EquationOptions(
  a: number,
  b: number,
  rng: Rng = Math.random,
): U6EquationOption[] {
  assertGrade1Range(a);
  assertGrade1Range(b);
  const ans = a + b;
  assertGrade1Range(ans);

  if (b === 0) {
    return shuffleArray<U6EquationOption>(
      [
        {
          id: `u6-s3-ok-${a}-0`,
          left: a,
          op: '+',
          right: 0,
          result: a,
          label: formatEquation(a, '+', 0, a),
          isCorrect: true,
          misconception: null,
        },
        {
          id: `u6-s3-z1-${a}`,
          left: a,
          op: '+',
          right: 0,
          result: 0,
          label: formatEquation(a, '+', 0, 0),
          isCorrect: false,
          misconception: 'add_zero_trap',
        },
        {
          id: `u6-s3-z2-${a}`,
          left: a,
          op: '-',
          right: 0,
          result: 0,
          label: formatEquation(a, '-', 0, 0),
          isCorrect: false,
          misconception: 'add_zero_trap',
        },
      ],
      rng,
    );
  }

  if (a === 0) {
    return shuffleArray<U6EquationOption>(
      [
        {
          id: `u6-s3-ok-0-${b}`,
          left: 0,
          op: '+',
          right: b,
          result: b,
          label: formatEquation(0, '+', b, b),
          isCorrect: true,
          misconception: null,
        },
        {
          id: `u6-s3-z1-0-${b}`,
          left: 0,
          op: '+',
          right: b,
          result: 0,
          label: formatEquation(0, '+', b, 0),
          isCorrect: false,
          misconception: 'add_zero_trap',
        },
        {
          id: `u6-s3-z2-0-${b}`,
          left: b,
          op: '-',
          right: b,
          result: 0,
          label: formatEquation(b, '-', b, 0),
          isCorrect: false,
          misconception: 'add_zero_trap',
        },
      ],
      rng,
    );
  }

  const high = Math.max(a, b);
  const low = Math.min(a, b);
  const diff = high - low;
  const wrongSum = ans + 1 <= 10 ? ans + 1 : ans - 1;

  assertGrade1Range(diff);
  assertGrade1Range(wrongSum);

  return shuffleArray<U6EquationOption>(
    [
      {
        id: `u6-s3-ok-${a}-${b}`,
        left: a,
        op: '+',
        right: b,
        result: ans,
        label: formatEquation(a, '+', b, ans),
        isCorrect: true,
        misconception: null,
      },
      {
        id: `u6-s3-sub-${high}-${low}`,
        left: high,
        op: '-',
        right: low,
        result: diff,
        label: formatEquation(high, '-', low, diff),
        isCorrect: false,
        misconception: 'add_used_sub',
      },
      {
        id: `u6-s3-off-${a}-${b}-${wrongSum}`,
        left: a,
        op: '+',
        right: b,
        result: wrongSum,
        label: formatEquation(a, '+', b, wrongSum),
        isCorrect: false,
        misconception: 'ten_frame_count_error',
      },
    ],
    rng,
  );
}

export function generateStage3Round(rng: Rng = Math.random): Stage3AddEquationQuestion[] {
  const [plusZeroA, zeroPlusB] = pickWithCooldown(
    'u6-s3-zero-nums',
    ZERO_OPERANDS,
    2,
    (n) => String(n),
    rng,
  );

  const [[combineA, combineB], [addToA, addToB]] = pickWithCooldown(
    'u6-s3-general-pairs',
    STAGE3_GENERAL_PAIRS,
    2,
    ([a, b]) => `${a}+${b}`,
    rng,
  );

  const classicSkins = pickWithCooldown('u6-s3-skins', U6_STORY_SKINS, 2, (s) => s.id, rng);

  const orderedSpecs = shuffleArray(
    [
      {
        id: `u6-s3-pz-${plusZeroA}`,
        scenarioKind: 'plus-zero' as const,
        left: plusZeroA,
        right: 0,
        sum: plusZeroA,
      },
      {
        id: `u6-s3-zp-${zeroPlusB}`,
        scenarioKind: 'zero-plus' as const,
        left: 0,
        right: zeroPlusB,
        sum: zeroPlusB,
      },
      {
        id: `u6-s3-cmb-${combineA}-${combineB}`,
        scenarioKind: 'combine' as const,
        left: combineA,
        right: combineB,
        sum: combineA + combineB,
      },
      {
        id: `u6-s3-add-${addToA}-${addToB}`,
        scenarioKind: 'add-to' as const,
        left: addToA,
        right: addToB,
        sum: addToA + addToB,
      },
    ],
    rng,
  );

  return orderedSpecs.map((spec, idx) => {
    const skin =
      idx % 2 === 0
        ? pickG1MathStorySkin('u6', { rng })
        : classicSkins[Math.floor(idx / 2)];
    let promptText: string;
    if (spec.scenarioKind === 'plus-zero') {
      promptText = skin.formatEquationPlusZero(spec.left);
    } else if (spec.scenarioKind === 'zero-plus') {
      promptText = skin.formatEquationZeroPlus(spec.right);
    } else if (spec.scenarioKind === 'combine') {
      promptText = skin.formatEquationCombine(spec.left, spec.right);
    } else {
      promptText = skin.formatEquationAddTo(spec.left, spec.right);
    }

    return {
      ...spec,
      promptText,
      options: genStage3EquationOptions(spec.left, spec.right, rng),
    };
  });
}

// ---------------------------------------------------------------------------
// Stage 4: 【交換秘密＆滿巢湊十】 — Commutative Law (40/40) + Make-Ten (9/9)
// ---------------------------------------------------------------------------

export type Stage4AddQuestion =
  | {
      id: string;
      kind: 'commutative';
      left: number;
      right: number;
      sum: number;
      promptText: string;
      options: readonly U6ExpressionOption[];
    }
  | {
      id: string;
      kind: 'make-ten';
      initialCount: number;
      needCount: number;
      promptText: string;
      options: readonly U6NumericOption[];
    };

/**
 * Verified 40/40 commutative-law distractor generator (a >= 1, b >= 1, a !== b, a + b <= 10).
 * Correct option is `b + a` (same sum); both distractors have sums strictly !== a + b and <= 10.
 */
export function genStage4CommutativeOptions(
  a: number,
  b: number,
  rng: Rng = Math.random,
): U6ExpressionOption[] {
  assertGrade1Range(a);
  assertGrade1Range(b);
  const sum = a + b;
  assertGrade1Range(sum);
  if (a < 1 || b < 1 || a === b) {
    throw new Error(`Invalid commutative pair: (${a}, ${b})`);
  }

  const candidateExprs: Array<[number, number]> = [
    [a, b + 1],
    [b, a + 1],
    [a, b - 1],
    [b, a - 1],
    [a + 1, b + 1],
    [a - 1, b - 1],
    [b, b],
    [a, a],
    [1, 1],
    [2, 3],
    [3, 4],
    [4, 5],
  ];

  const distractors: Array<[number, number]> = [];
  const usedLabels = new Set<string>([`${b} + ${a}`, `${a} + ${b}`]);

  for (const [x, y] of candidateExprs) {
    if (distractors.length >= 2) break;
    if (x < 1 || y < 1 || x + y > 10 || x + y === sum) continue;
    const lbl = `${x} + ${y}`;
    if (usedLabels.has(lbl)) continue;
    usedLabels.add(lbl);
    distractors.push([x, y]);
  }

  const raw: U6ExpressionOption[] = [
    {
      id: `u6-s4-comm-ok-${b}-${a}`,
      left: b,
      right: a,
      sum,
      label: `${b} + ${a}`,
      isCorrect: true,
      misconception: null,
    },
    {
      id: `u6-s4-comm-d1-${distractors[0][0]}-${distractors[0][1]}`,
      left: distractors[0][0],
      right: distractors[0][1],
      sum: distractors[0][0] + distractors[0][1],
      label: `${distractors[0][0]} + ${distractors[0][1]}`,
      isCorrect: false,
      misconception: 'commutative_confusion',
    },
    {
      id: `u6-s4-comm-d2-${distractors[1][0]}-${distractors[1][1]}`,
      left: distractors[1][0],
      right: distractors[1][1],
      sum: distractors[1][0] + distractors[1][1],
      label: `${distractors[1][0]} + ${distractors[1][1]}`,
      isCorrect: false,
      misconception: 'commutative_confusion',
    },
  ];
  return shuffleArray(raw, rng);
}

/**
 * Verified 9/9 make-ten option generator for initialCount a in [1..9] (answer = 10 - a).
 */
export function genStage4MakeTenOptions(
  initialCount: number,
  rng: Rng = Math.random,
): U6NumericOption[] {
  if (initialCount < 1 || initialCount > 9) {
    throw new Error(`Invalid make-ten initialCount: ${initialCount}`);
  }
  const need = 10 - initialCount;
  const d1Val = need + 1 <= 9 ? need + 1 : need - 1;
  const d2Candidates = [need - 1, initialCount, need + 2, need - 2];
  const d2Val =
    d2Candidates.find((v) => v >= 1 && v <= 9 && v !== need && v !== d1Val) ??
    (need === 1 ? 3 : 1);

  assertGrade1Range(need);
  assertGrade1Range(d1Val);
  assertGrade1Range(d2Val);

  return shuffleArray<U6NumericOption>(
    [
      {
        id: `u6-s4-ten-ok-${need}`,
        value: need,
        label: `${need} 顆`,
        isCorrect: true,
        misconception: null,
      },
      {
        id: `u6-s4-ten-d1-${d1Val}`,
        value: d1Val,
        label: `${d1Val} 顆`,
        isCorrect: false,
        misconception: 'make_ten_gap_error',
      },
      {
        id: `u6-s4-ten-d2-${d2Val}`,
        value: d2Val,
        label: `${d2Val} 顆`,
        isCorrect: false,
        misconception: 'make_ten_gap_error',
      },
    ],
    rng,
  );
}

const ALL_COMMUTATIVE_PAIRS: ReadonlyArray<[number, number]> = (() => {
  const list: Array<[number, number]> = [];
  for (let a = 1; a <= 9; a += 1) {
    for (let b = 1; b <= 10 - a; b += 1) {
      if (a !== b) list.push([a, b]);
    }
  }
  return list;
})();

const MAKE_TEN_INITIALS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export function generateStage4Round(rng: Rng = Math.random): Stage4AddQuestion[] {
  const commPairs = pickWithCooldown(
    'u6-s4-comm-pairs',
    ALL_COMMUTATIVE_PAIRS,
    2,
    ([a, b]) => `${a}+${b}`,
    rng,
  );
  const tenInitials = pickWithCooldown(
    'u6-s4-ten-initials',
    MAKE_TEN_INITIALS,
    2,
    (n) => String(n),
    rng,
  );
  const classicSkins = pickWithCooldown('u6-s4-skins', U6_STORY_SKINS, 2, (s) => s.id, rng);

  const canonical: Stage4AddQuestion[] = [
    {
      id: `u6-s4-comm-0-${commPairs[0][0]}-${commPairs[0][1]}`,
      kind: 'commutative',
      left: commPairs[0][0],
      right: commPairs[0][1],
      sum: commPairs[0][0] + commPairs[0][1],
      promptText: '',
      options: genStage4CommutativeOptions(commPairs[0][0], commPairs[0][1], rng),
    },
    {
      id: `u6-s4-comm-1-${commPairs[1][0]}-${commPairs[1][1]}`,
      kind: 'commutative',
      left: commPairs[1][0],
      right: commPairs[1][1],
      sum: commPairs[1][0] + commPairs[1][1],
      promptText: '',
      options: genStage4CommutativeOptions(commPairs[1][0], commPairs[1][1], rng),
    },
    {
      id: `u6-s4-ten-0-${tenInitials[0]}`,
      kind: 'make-ten',
      initialCount: tenInitials[0],
      needCount: 10 - tenInitials[0],
      promptText: '',
      options: genStage4MakeTenOptions(tenInitials[0], rng),
    },
    {
      id: `u6-s4-ten-1-${tenInitials[1]}`,
      kind: 'make-ten',
      initialCount: tenInitials[1],
      needCount: 10 - tenInitials[1],
      promptText: '',
      options: genStage4MakeTenOptions(tenInitials[1], rng),
    },
  ];

  const ordered = derangedShuffle(canonical, rng);
  return ordered.map((q, idx) => {
    const skin =
      idx % 2 === 0
        ? pickG1MathStorySkin('u6', { rng })
        : classicSkins[Math.floor(idx / 2)];
    if (q.kind === 'commutative') {
      return { ...q, promptText: skin.formatCommutative(q.left, q.right) };
    }
    return { ...q, promptText: skin.formatMakeTen(q.initialCount) };
  });
}

// ---------------------------------------------------------------------------
// Stage 5: 【恐龍樂園思維挑戰室】 — Direct reuse of 3 shared thinking games
// ---------------------------------------------------------------------------

export interface DinoNestCandidate {
  id: string;
  nestName: string;
  left: number;
  right: number;
  sum: number;
  expression: string;
  quadrant: 'low-same' | 'low-diff' | 'high-same' | 'high-diff';
}

export interface U6TwoQuestionChallenge {
  kind: 'two-question-guess';
  id: string;
  promptText: string;
  candidates: readonly DinoNestCandidate[];
  targetId: string;
}

export interface U6SillyCard {
  id: string;
  neutralTag: string;
  statement: string;
  isSilly: boolean;
  misconceptionOnWrong: Unit06MisconceptionCode;
  wrongHint: string;
}

export interface U6SillyAssistantChallenge {
  kind: 'silly-assistant';
  id: string;
  templateId: string;
  promptText: string;
  visualKind: 'plus-zero' | 'zero-plus' | 'combine' | 'add-to' | 'commutative' | 'make-ten';
  leftCount: number;
  rightCount: number;
  evidenceCaption: string;
  cards: readonly [U6SillyCard, U6SillyCard];
}

export interface U6StoryStep {
  id: string;
  orderIndex: 0 | 1 | 2;
  count: number;
  label: string;
}

export interface U6ThreeStepOrderChallenge {
  kind: 'three-step-order';
  id: string;
  setId: string;
  promptText: string;
  items: readonly [U6StoryStep, U6StoryStep, U6StoryStep];
}

export type U6Stage5Challenge =
  | U6TwoQuestionChallenge
  | U6SillyAssistantChallenge
  | U6ThreeStepOrderChallenge;

export function isDinoSumOverFive(c: DinoNestCandidate): boolean {
  return c.sum > 5;
}

export function areDinoOperandsEqual(c: DinoNestCandidate): boolean {
  return c.left === c.right;
}

const NEST_NAMES = [
  '暴龍蛋窩',
  '三角龍蛋窩',
  '劍龍蛋窩',
  '翼龍蛋窩',
  '雷龍蛋窩',
  '甲龍蛋窩',
] as const;

const U6_QUADRANTS: readonly DinoNestCandidate['quadrant'][] = [
  'low-same',
  'low-diff',
  'high-same',
  'high-diff',
] as const;

const LOW_SAME_POOL: ReadonlyArray<[number, number]> = [
  [1, 1],
  [2, 2],
];

const LOW_DIFF_POOL: ReadonlyArray<[number, number]> = [
  [1, 2],
  [2, 1],
  [1, 3],
  [3, 1],
  [1, 4],
  [4, 1],
  [2, 3],
  [3, 2],
];

const HIGH_SAME_POOL: ReadonlyArray<[number, number]> = [
  [3, 3],
  [4, 4],
  [5, 5],
];

const HIGH_DIFF_POOL: ReadonlyArray<[number, number]> = [
  [2, 4],
  [4, 2],
  [2, 5],
  [5, 2],
  [3, 4],
  [4, 3],
  [2, 6],
  [6, 2],
  [3, 5],
  [5, 3],
  [4, 5],
  [5, 4],
  [3, 7],
  [7, 3],
  [4, 6],
  [6, 4],
];

export function generateU6TwoQuestionChallenge(rng: Rng = Math.random): U6TwoQuestionChallenge {
  const names = pickWithCooldown('u6-s5-2q-names', NEST_NAMES, 4, (n) => n, rng);
  const [[ls1, ls2]] = pickWithCooldown(
    'u6-s5-2q-ls',
    LOW_SAME_POOL,
    1,
    ([a, b]) => `${a}+${b}`,
    rng,
  );
  const [[ld1, ld2]] = pickWithCooldown(
    'u6-s5-2q-ld',
    LOW_DIFF_POOL,
    1,
    ([a, b]) => `${a}+${b}`,
    rng,
  );
  const [[hs1, hs2]] = pickWithCooldown(
    'u6-s5-2q-hs',
    HIGH_SAME_POOL,
    1,
    ([a, b]) => `${a}+${b}`,
    rng,
  );
  const [[hd1, hd2]] = pickWithCooldown(
    'u6-s5-2q-hd',
    HIGH_DIFF_POOL,
    1,
    ([a, b]) => `${a}+${b}`,
    rng,
  );

  const raw: DinoNestCandidate[] = [
    {
      id: 'q-low-same',
      nestName: names[0],
      left: ls1,
      right: ls2,
      sum: ls1 + ls2,
      expression: `${ls1} + ${ls2}`,
      quadrant: 'low-same',
    },
    {
      id: 'q-low-diff',
      nestName: names[1],
      left: ld1,
      right: ld2,
      sum: ld1 + ld2,
      expression: `${ld1} + ${ld2}`,
      quadrant: 'low-diff',
    },
    {
      id: 'q-high-same',
      nestName: names[2],
      left: hs1,
      right: hs2,
      sum: hs1 + hs2,
      expression: `${hs1} + ${hs2}`,
      quadrant: 'high-same',
    },
    {
      id: 'q-high-diff',
      nestName: names[3],
      left: hd1,
      right: hd2,
      sum: hd1 + hd2,
      expression: `${hd1} + ${hd2}`,
      quadrant: 'high-diff',
    },
  ];

  const candidates = shuffleArray(raw, rng);
  const [targetQuadrant] = pickWithCooldown('u6-s5-2q-target', U6_QUADRANTS, 1, (q) => q, rng);
  const target = candidates.find((c) => c.quadrant === targetQuadrant) ?? candidates[0];

  return {
    kind: 'two-question-guess',
    id: `u6-s5-2q-${target.id}-${target.left}-${target.right}`,
    promptText: '猜猜哪一窩要孵化？問博士兩題找出它！',
    candidates,
    targetId: target.id,
  };
}

export interface U6SillyTemplateSpec {
  id: string;
  build: (rng: Rng) => {
    visualKind: U6SillyAssistantChallenge['visualKind'];
    leftCount: number;
    rightCount: number;
    evidenceCaption: string;
    trueStatement: string;
    sillyStatement: string;
    misconception: Unit06MisconceptionCode;
    wrongHint: string;
  };
}

/** 8 distinct Grade-1 Addition misconception templates (cooldown guarantees 8 consecutive plays with 0 repeats). */
export const U6_STAGE5_SILLY_TEMPLATES: readonly U6SillyTemplateSpec[] = [
  {
    id: 'u6-silly-plus-zero',
    build: (rng) => {
      const a = pickRandom([3, 4, 5, 6, 7, 8, 9] as const, rng);
      return {
        visualKind: 'plus-zero',
        leftCount: a,
        rightCount: 0,
        evidenceCaption: `原有 ${a} 顆蛋，又生 0 顆`,
        trueStatement: `沒有多出新蛋，算 ${a} + 0 = ${a}`,
        sillyStatement: `加 0 會變 0，算 ${a} + 0 = 0`,
        misconception: 'add_zero_trap',
        wrongHint: '這張牌說得對喔！加 0 數量不會變少。',
      };
    },
  },
  {
    id: 'u6-silly-commutative',
    build: (rng) => {
      const [a, b] = pickRandom(
        [
          [3, 4],
          [2, 5],
          [3, 6],
          [2, 7],
          [4, 5],
        ] as const,
        rng,
      );
      return {
        visualKind: 'commutative',
        leftCount: a,
        rightCount: b,
        evidenceCaption: `左巢 ${a} 綠 ${b} 橘，右巢 ${b} 綠 ${a} 橘`,
        trueStatement: `${a} + ${b} 和 ${b} + ${a} 合起來一樣多`,
        sillyStatement: `換順序後 ${a} + ${b} 和 ${b} + ${a} 不一樣多`,
        misconception: 'commutative_confusion',
        wrongHint: '這張牌說得對喔！交換順序總數都一樣多。',
      };
    },
  },
  {
    id: 'u6-silly-op-swap',
    build: (rng) => {
      const [a, b] = pickRandom(
        [
          [4, 3],
          [5, 2],
          [6, 3],
          [5, 4],
          [7, 2],
        ] as const,
        rng,
      );
      return {
        visualKind: 'add-to',
        leftCount: a,
        rightCount: b,
        evidenceCaption: `原本 ${a} 顆蛋，又生了 ${b} 顆`,
        trueStatement: `蛋變多了要用加，算 ${a} + ${b} = ${a + b}`,
        sillyStatement: `又生新蛋用減法，算 ${a} - ${b} = ${a - b}`,
        misconception: 'add_used_sub',
        wrongHint: '這張牌說得對喔！合起來變多要用加法。',
      };
    },
  },
  {
    id: 'u6-silly-make-ten',
    build: (rng) => {
      const a = pickRandom([4, 5, 6, 7, 8] as const, rng);
      const need = 10 - a;
      const wrongNeed = need + 1;
      return {
        visualKind: 'make-ten',
        leftCount: a,
        rightCount: need,
        evidenceCaption: `十格陣已有 ${a} 顆蛋，要補滿 10 格`,
        trueStatement: `已有 ${a} 顆蛋，再放 ${need} 顆剛好滿 10 格`,
        sillyStatement: `已有 ${a} 顆蛋，再放 ${wrongNeed} 顆剛好滿 10 格`,
        misconception: 'make_ten_gap_error',
        wrongHint: '這張牌說得對喔！數數看十格陣還差幾格。',
      };
    },
  },
  {
    id: 'u6-silly-count-over',
    build: (rng) => {
      const [a, b] = pickRandom(
        [
          [4, 3],
          [5, 3],
          [6, 2],
          [3, 5],
          [5, 4],
        ] as const,
        rng,
      );
      const sum = a + b;
      return {
        visualKind: 'combine',
        leftCount: a,
        rightCount: b,
        evidenceCaption: `暴龍綠蛋 ${a} 顆、三角龍橘蛋 ${b} 顆`,
        trueStatement: `數一數合起來，${a} + ${b} = ${sum} 顆`,
        sillyStatement: `合起來多數一顆，算 ${a} + ${b} = ${sum + 1} 顆`,
        misconception: 'ten_frame_count_error',
        wrongHint: '這張牌說得對喔！看十格陣再慢慢數一次。',
      };
    },
  },
  {
    id: 'u6-silly-count-under',
    build: (rng) => {
      const [a, b] = pickRandom(
        [
          [5, 3],
          [6, 3],
          [4, 4],
          [5, 5],
          [6, 4],
        ] as const,
        rng,
      );
      const sum = a + b;
      return {
        visualKind: 'add-to',
        leftCount: a,
        rightCount: b,
        evidenceCaption: `火山營地原有 ${a} 顆蛋，又撿 ${b} 顆`,
        trueStatement: `全部合起來數，${a} + ${b} = ${sum} 顆`,
        sillyStatement: `漏數一顆了，算 ${a} + ${b} = ${sum - 1} 顆`,
        misconception: 'ten_frame_count_error',
        wrongHint: '這張牌說得對喔！從 5 接著往後數最準。',
      };
    },
  },
  {
    id: 'u6-silly-zero-plus',
    build: (rng) => {
      const b = pickRandom([3, 4, 5, 6, 7, 8, 9] as const, rng);
      return {
        visualKind: 'zero-plus',
        leftCount: 0,
        rightCount: b,
        evidenceCaption: `空巢原本 0 顆蛋，剛生下 ${b} 顆`,
        trueStatement: `空巢生下新蛋，算 0 + ${b} = ${b}`,
        sillyStatement: `前面有 0 就變 0，算 0 + ${b} = 0`,
        misconception: 'add_zero_trap',
        wrongHint: '這張牌說得對喔！0 加一個數還是那個數。',
      };
    },
  },
  {
    id: 'u6-silly-full-ten-cap',
    build: (rng) => {
      const a = pickRandom([5, 6, 7] as const, rng);
      const need = 10 - a;
      const tooMany = need + 2;
      return {
        visualKind: 'make-ten',
        leftCount: a,
        rightCount: need,
        evidenceCaption: `十格陣已有 ${a} 顆蛋，想再放 ${tooMany} 顆`,
        trueStatement: `空格只剩 ${need} 格，放 ${tooMany} 顆會超出滿巢`,
        sillyStatement: `十格陣還有空格，放 ${tooMany} 顆剛好滿 10 格`,
        misconception: 'make_ten_gap_error',
        wrongHint: '這張牌說得對喔！十格陣最多只能放 10 顆。',
      };
    },
  },
] as const;

export function generateU6SillyAssistantChallenge(
  rng: Rng = Math.random,
): U6SillyAssistantChallenge {
  const [template] = pickWithCooldown(
    'u6-s5-silly',
    U6_STAGE5_SILLY_TEMPLATES,
    1,
    (t) => t.id,
    rng,
  );
  const built = template.build(rng);

  const sillyFirst = rng() < 0.5;
  const first = sillyFirst
    ? { statement: built.sillyStatement, isSilly: true }
    : { statement: built.trueStatement, isSilly: false };
  const second = sillyFirst
    ? { statement: built.trueStatement, isSilly: false }
    : { statement: built.sillyStatement, isSilly: true };

  return {
    kind: 'silly-assistant',
    id: `u6-s5-silly-${template.id}-${built.leftCount}-${built.rightCount}`,
    templateId: template.id,
    promptText: '有一張恐龍牌說錯了！請幫博士抓出它。',
    visualKind: built.visualKind,
    leftCount: built.leftCount,
    rightCount: built.rightCount,
    evidenceCaption: built.evidenceCaption,
    cards: [
      {
        id: 'card-a',
        neutralTag: '恐龍牌 A',
        statement: first.statement,
        isSilly: first.isSilly,
        misconceptionOnWrong: built.misconception,
        wrongHint: built.wrongHint,
      },
      {
        id: 'card-b',
        neutralTag: '恐龍牌 B',
        statement: second.statement,
        isSilly: second.isSilly,
        misconceptionOnWrong: built.misconception,
        wrongHint: built.wrongHint,
      },
    ],
  };
}

export interface U6OrderStorySet {
  id: string;
  promptText: string;
  steps: readonly [Omit<U6StoryStep, 'id'>, Omit<U6StoryStep, 'id'>, Omit<U6StoryStep, 'id'>];
}

/** 6 distinct 3-step addition story sets (cooldown guarantees 6 consecutive plays with 0 repeats). */
export const U6_STAGE5_ORDER_SETS: readonly U6OrderStorySet[] = [
  {
    id: 'u6-order-hatch',
    promptText: '照「原本 ➔ 又生 ➔ 全部孵化」排好順序！',
    steps: [
      { orderIndex: 0, count: 4, label: '巢裡原本有 4 顆綠蛋' },
      { orderIndex: 1, count: 3, label: '恐龍媽媽又生 3 顆蛋' },
      { orderIndex: 2, count: 7, label: '全部合起來 7 顆孵化' },
    ],
  },
  {
    id: 'u6-order-make-ten',
    promptText: '照「原本 ➔ 補進 ➔ 湊滿十格」排好順序！',
    steps: [
      { orderIndex: 0, count: 6, label: '十格巢原本有 6 顆綠蛋' },
      { orderIndex: 1, count: 4, label: '保育員又補進 4 顆橘蛋' },
      { orderIndex: 2, count: 10, label: '合起來滿 10 顆一起破殼' },
    ],
  },
  {
    id: 'u6-order-lineup',
    promptText: '照「先進巢 ➔ 又排隊 ➔ 全部集合」排順序！',
    steps: [
      { orderIndex: 0, count: 5, label: '先有 5 顆暴龍蛋進巢' },
      { orderIndex: 1, count: 2, label: '又排隊放進 2 顆三角龍蛋' },
      { orderIndex: 2, count: 7, label: '蛋巢裡共有 7 顆恐龍蛋' },
    ],
  },
  {
    id: 'u6-order-volcano',
    promptText: '照「先撿到 ➔ 又找到 ➔ 全部帶回」排順序！',
    steps: [
      { orderIndex: 0, count: 3, label: '火山營地先撿到 3 顆蛋' },
      { orderIndex: 1, count: 5, label: '小隊員又找到 5 顆橘蛋' },
      { orderIndex: 2, count: 8, label: '全部合起來 8 顆帶回巢' },
    ],
  },
  {
    id: 'u6-order-museum',
    promptText: '照「先展示 ➔ 再擺上 ➔ 湊滿十顆」排順序！',
    steps: [
      { orderIndex: 0, count: 7, label: '恐龍館先展示 7 顆綠蛋' },
      { orderIndex: 1, count: 3, label: '館長再擺上 3 顆橘蛋' },
      { orderIndex: 2, count: 10, label: '展示櫃剛好滿 10 顆蛋' },
    ],
  },
  {
    id: 'u6-order-easter',
    promptText: '照「先找到 ➔ 又撿到 ➔ 全部數完」排順序！',
    steps: [
      { orderIndex: 0, count: 2, label: '小恐龍先找到 2 顆彩蛋' },
      { orderIndex: 1, count: 6, label: '草叢裡又撿到 6 顆彩蛋' },
      { orderIndex: 2, count: 8, label: '數一數全部共有 8 顆彩蛋' },
    ],
  },
] as const;

export function generateU6ThreeStepOrderChallenge(
  rng: Rng = Math.random,
): U6ThreeStepOrderChallenge {
  const [chosen] = pickWithCooldown(
    'u6-s5-order',
    U6_STAGE5_ORDER_SETS,
    1,
    (set) => set.id,
    rng,
  );
  const withIds: U6StoryStep[] = chosen.steps.map((s) => ({
    ...s,
    id: `u6-story-${chosen.id}-${s.orderIndex}`,
  }));
  const shuffled = derangedShuffle(withIds, rng);

  return {
    kind: 'three-step-order',
    id: `u6-s5-order-${chosen.id}`,
    setId: chosen.id,
    promptText: chosen.promptText,
    items: [shuffled[0], shuffled[1], shuffled[2]],
  };
}

export function generateStage5Round(rng: Rng = Math.random): U6Stage5Challenge[] {
  return [
    generateU6TwoQuestionChallenge(rng),
    generateU6SillyAssistantChallenge(rng),
    generateU6ThreeStepOrderChallenge(rng),
  ];
}
