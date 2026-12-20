/**
 * Pure TypeScript core engine for Nanyi Grade 1 Sem 1 Unit 6 《加一加》.
 * ZERO React dependencies. Strictly adheres to Taiwan 108 Curriculum N-1-2, N-1-3, R-1-1, R-1-2:
 * - All operands and sums strictly satisfy 0 <= value <= 10
 * - ZERO carrying > 10, ZERO 3-term chained addition, ZERO missing-box reverse equations
 */

import type { Unit06MisconceptionCode } from '../../../types/learning';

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

function randInt(min: number, max: number, rng: Rng): number {
  return min + Math.floor(rng() * (max - min + 1));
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
  const tenPair = pickRandom(SUM_TEN_PAIRS, rng);
  const crossPair = pickRandom(SUM_CROSS_FIVE_PAIRS, rng);
  const smallPairs = shuffleArray(SUM_SMALL_PAIRS, rng).slice(0, 2);

  const allPairs = shuffleArray([tenPair, crossPair, smallPairs[0], smallPairs[1]], rng);

  return allPairs.map(([a, b], idx) => ({
    id: `u6-s1-${idx}-${a}-${b}`,
    greenCount: a,
    orangeCount: b,
    sum: a + b,
    promptText: `綠蛋有 ${a} 顆，橘蛋有 ${b} 顆，合起來共幾顆？`,
    options: genStage1CombineOptions(a, b, rng),
  }));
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
  const usedKeys = new Set<string>();
  const generals: Array<{ a: number; b: number; isZeroBoundary: boolean }> = [];
  while (generals.length < 3) {
    const a = randInt(1, 8, rng);
    const b = randInt(1, 10 - a, rng);
    const key = `${a}-${b}`;
    if (!usedKeys.has(key)) {
      usedKeys.add(key);
      generals.push({ a, b, isZeroBoundary: false });
    }
  }

  const zeroN = randInt(2, 9, rng);
  const zeroItem =
    rng() < 0.5
      ? { a: zeroN, b: 0, isZeroBoundary: true }
      : { a: 0, b: zeroN, isZeroBoundary: true };

  const allItems = shuffleArray([...generals, zeroItem], rng);

  return allItems.map((item, idx) => {
    let promptText: string;
    if (item.b === 0) {
      promptText = `巢裡有 ${item.a} 顆蛋，沒有再生新蛋，現在有幾顆？`;
    } else if (item.a === 0) {
      promptText = `空巢原本 0 顆蛋，恐龍媽媽生了 ${item.b} 顆，現在有幾顆？`;
    } else {
      promptText = `巢裡有 ${item.a} 顆蛋，恐龍媽媽又生了 ${item.b} 顆，現在有幾顆？`;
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
  const plusZeroA = randInt(2, 9, rng);
  let zeroPlusB = randInt(2, 9, rng);
  if (zeroPlusB === plusZeroA) zeroPlusB = plusZeroA === 9 ? 2 : plusZeroA + 1;

  const combineA = randInt(1, 7, rng);
  const combineB = randInt(1, 10 - combineA, rng);

  const addToA = randInt(1, 7, rng);
  const addToB = randInt(1, 10 - addToA, rng);

  const raw: Stage3AddEquationQuestion[] = [
    {
      id: `u6-s3-pz-${plusZeroA}`,
      scenarioKind: 'plus-zero',
      left: plusZeroA,
      right: 0,
      sum: plusZeroA,
      promptText: `巢裡有 ${plusZeroA} 顆蛋，又生了 0 顆，哪條算式才對？`,
      options: genStage3EquationOptions(plusZeroA, 0, rng),
    },
    {
      id: `u6-s3-zp-${zeroPlusB}`,
      scenarioKind: 'zero-plus',
      left: 0,
      right: zeroPlusB,
      sum: zeroPlusB,
      promptText: `空巢原本 0 顆蛋，生下 ${zeroPlusB} 顆，哪條算式才對？`,
      options: genStage3EquationOptions(0, zeroPlusB, rng),
    },
    {
      id: `u6-s3-cmb-${combineA}-${combineB}`,
      scenarioKind: 'combine',
      left: combineA,
      right: combineB,
      sum: combineA + combineB,
      promptText: `綠蛋 ${combineA} 顆、橘蛋 ${combineB} 顆合起來，怎麼列式？`,
      options: genStage3EquationOptions(combineA, combineB, rng),
    },
    {
      id: `u6-s3-add-${addToA}-${addToB}`,
      scenarioKind: 'add-to',
      left: addToA,
      right: addToB,
      sum: addToA + addToB,
      promptText: `原本有 ${addToA} 顆蛋，又生了 ${addToB} 顆，怎麼列式？`,
      options: genStage3EquationOptions(addToA, addToB, rng),
    },
  ];

  return shuffleArray(raw, rng);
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

export function generateStage4Round(rng: Rng = Math.random): Stage4AddQuestion[] {
  const commPairs = shuffleArray(ALL_COMMUTATIVE_PAIRS, rng).slice(0, 2);
  const tenInitials = shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9], rng).slice(0, 2);

  const canonical: Stage4AddQuestion[] = [
    {
      id: `u6-s4-comm-0-${commPairs[0][0]}-${commPairs[0][1]}`,
      kind: 'commutative',
      left: commPairs[0][0],
      right: commPairs[0][1],
      sum: commPairs[0][0] + commPairs[0][1],
      promptText: `哪一張卡合起來跟 ${commPairs[0][0]} + ${commPairs[0][1]} 一樣多？`,
      options: genStage4CommutativeOptions(commPairs[0][0], commPairs[0][1], rng),
    },
    {
      id: `u6-s4-comm-1-${commPairs[1][0]}-${commPairs[1][1]}`,
      kind: 'commutative',
      left: commPairs[1][0],
      right: commPairs[1][1],
      sum: commPairs[1][0] + commPairs[1][1],
      promptText: `哪一張卡合起來跟 ${commPairs[1][0]} + ${commPairs[1][1]} 一樣多？`,
      options: genStage4CommutativeOptions(commPairs[1][0], commPairs[1][1], rng),
    },
    {
      id: `u6-s4-ten-0-${tenInitials[0]}`,
      kind: 'make-ten',
      initialCount: tenInitials[0],
      needCount: 10 - tenInitials[0],
      promptText: `巢裡已有 ${tenInitials[0]} 顆蛋，再補幾顆剛好滿 10 格？`,
      options: genStage4MakeTenOptions(tenInitials[0], rng),
    },
    {
      id: `u6-s4-ten-1-${tenInitials[1]}`,
      kind: 'make-ten',
      initialCount: tenInitials[1],
      needCount: 10 - tenInitials[1],
      promptText: `巢裡已有 ${tenInitials[1]} 顆蛋，再補幾顆剛好滿 10 格？`,
      options: genStage4MakeTenOptions(tenInitials[1], rng),
    },
  ];

  return derangedShuffle(canonical, rng);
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
  promptText: string;
  visualKind: 'plus-zero' | 'commutative' | 'add-to' | 'make-ten';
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

const NEST_NAMES = ['暴龍蛋窩', '三角龍蛋窩', '劍龍蛋窩', '翼龍蛋窩'] as const;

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
  const names = shuffleArray(NEST_NAMES, rng);
  const [ls1, ls2] = pickRandom(LOW_SAME_POOL, rng);
  const [ld1, ld2] = pickRandom(LOW_DIFF_POOL, rng);
  const [hs1, hs2] = pickRandom(HIGH_SAME_POOL, rng);
  const [hd1, hd2] = pickRandom(HIGH_DIFF_POOL, rng);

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
  const target = pickRandom(candidates, rng);

  return {
    kind: 'two-question-guess',
    id: `u6-s5-2q-${target.id}-${target.left}-${target.right}`,
    promptText: '猜猜哪一窩要孵化？問博士兩題找出它！',
    candidates,
    targetId: target.id,
  };
}

export function generateU6SillyAssistantChallenge(
  rng: Rng = Math.random,
): U6SillyAssistantChallenge {
  const templateIdx = Math.floor(rng() * 4);
  let visualKind: U6SillyAssistantChallenge['visualKind'];
  let leftCount: number;
  let rightCount: number;
  let evidenceCaption: string;
  let trueStatement: string;
  let sillyStatement: string;
  let misconception: Unit06MisconceptionCode;
  let wrongHint: string;

  if (templateIdx === 0) {
    const a = randInt(3, 9, rng);
    visualKind = 'plus-zero';
    leftCount = a;
    rightCount = 0;
    evidenceCaption = `原有 ${a} 顆蛋，又生 0 顆`;
    trueStatement = `沒有多出新蛋，算 ${a} + 0 = ${a}`;
    sillyStatement = `加 0 會變 0，算 ${a} + 0 = 0`;
    misconception = 'add_zero_trap';
    wrongHint = '這張牌說得對喔！加 0 數量不會變少。';
  } else if (templateIdx === 1) {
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
    visualKind = 'commutative';
    leftCount = a;
    rightCount = b;
    evidenceCaption = `左巢 ${a} 綠 ${b} 橘，右巢 ${b} 綠 ${a} 橘`;
    trueStatement = `${a} + ${b} 和 ${b} + ${a} 合起來一樣多`;
    sillyStatement = `換順序後 ${a} + ${b} 和 ${b} + ${a} 不一樣多`;
    misconception = 'commutative_confusion';
    wrongHint = '這張牌說得對喔！交換順序總數都一樣多。';
  } else if (templateIdx === 2) {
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
    visualKind = 'add-to';
    leftCount = a;
    rightCount = b;
    evidenceCaption = `原本 ${a} 顆蛋，又生了 ${b} 顆`;
    trueStatement = `蛋變多了要用加，算 ${a} + ${b} = ${a + b}`;
    sillyStatement = `又生新蛋用減法，算 ${a} - ${b} = ${a - b}`;
    misconception = 'add_used_sub';
    wrongHint = '這張牌說得對喔！合起來變多要用加法。';
  } else {
    const a = randInt(4, 8, rng);
    const need = 10 - a;
    const wrongNeed = need + 1;
    visualKind = 'make-ten';
    leftCount = a;
    rightCount = need;
    evidenceCaption = `十格陣已有 ${a} 顆蛋，要補滿 10 格`;
    trueStatement = `已有 ${a} 顆蛋，再放 ${need} 顆剛好滿 10 格`;
    sillyStatement = `已有 ${a} 顆蛋，再放 ${wrongNeed} 顆剛好滿 10 格`;
    misconception = 'make_ten_gap_error';
    wrongHint = '這張牌說得對喔！數數看十格陣還差幾格。';
  }

  const sillyFirst = rng() < 0.5;
  const first = sillyFirst
    ? { statement: sillyStatement, isSilly: true }
    : { statement: trueStatement, isSilly: false };
  const second = sillyFirst
    ? { statement: trueStatement, isSilly: false }
    : { statement: sillyStatement, isSilly: true };

  return {
    kind: 'silly-assistant',
    id: `u6-s5-silly-${templateIdx}-${leftCount}-${rightCount}`,
    promptText: '有一張恐龍牌說錯了！請幫博士抓出它。',
    visualKind,
    leftCount,
    rightCount,
    evidenceCaption,
    cards: [
      {
        id: 'card-a',
        neutralTag: '恐龍牌 A',
        statement: first.statement,
        isSilly: first.isSilly,
        misconceptionOnWrong: misconception,
        wrongHint,
      },
      {
        id: 'card-b',
        neutralTag: '恐龍牌 B',
        statement: second.statement,
        isSilly: second.isSilly,
        misconceptionOnWrong: misconception,
        wrongHint,
      },
    ],
  };
}

export function generateU6ThreeStepOrderChallenge(
  rng: Rng = Math.random,
): U6ThreeStepOrderChallenge {
  const stories: ReadonlyArray<readonly [Omit<U6StoryStep, 'id'>, Omit<U6StoryStep, 'id'>, Omit<U6StoryStep, 'id'>]> = [
    [
      { orderIndex: 0, count: 4, label: '巢裡原本有 4 顆綠蛋' },
      { orderIndex: 1, count: 3, label: '恐龍媽媽又生 3 顆蛋' },
      { orderIndex: 2, count: 7, label: '全部合起來 7 顆孵化' },
    ],
    [
      { orderIndex: 0, count: 6, label: '巢裡原本有 6 顆綠蛋' },
      { orderIndex: 1, count: 4, label: '恐龍媽媽又生 4 顆蛋' },
      { orderIndex: 2, count: 10, label: '全部合起來 10 顆破殼' },
    ],
    [
      { orderIndex: 0, count: 5, label: '巢裡原本有 5 顆綠蛋' },
      { orderIndex: 1, count: 2, label: '恐龍媽媽又生 2 顆蛋' },
      { orderIndex: 2, count: 7, label: '全部合起來 7 顆孵化' },
    ],
    [
      { orderIndex: 0, count: 3, label: '巢裡原本有 3 顆綠蛋' },
      { orderIndex: 1, count: 5, label: '恐龍媽媽又生 5 顆蛋' },
      { orderIndex: 2, count: 8, label: '全部合起來 8 顆孵化' },
    ],
    [
      { orderIndex: 0, count: 7, label: '巢裡原本有 7 顆綠蛋' },
      { orderIndex: 1, count: 3, label: '恐龍媽媽又生 3 顆蛋' },
      { orderIndex: 2, count: 10, label: '全部合起來 10 顆破殼' },
    ],
  ];

  const chosen = pickRandom(stories, rng);
  const withIds: U6StoryStep[] = chosen.map((s) => ({
    ...s,
    id: `u6-story-${s.orderIndex}-${s.count}`,
  }));
  const shuffled = derangedShuffle(withIds, rng);

  return {
    kind: 'three-step-order',
    id: `u6-s5-order-${chosen[0].count}-${chosen[1].count}`,
    promptText: '照「原本 ➔ 又生 ➔ 全部孵化」排好順序！',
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
