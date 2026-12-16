/**
 * Pure TypeScript core engine for Nanyi Grade 1 Sem 1 Unit 8 《減一減與加減應用》.
 * ZERO React dependencies. Strictly adheres to Taiwan 108 Curriculum N-1-2, N-1-3, R-1-1:
 * - All operands and results strictly satisfy 0 <= value <= 10
 * - ZERO negative numbers, ZERO sums/minuends > 10
 * - ZERO Grade-2 out-of-scope content (no regrouping, no missing-box reverse equations, no two-step mixed ops)
 */

import type { Unit08MisconceptionCode } from '../../../types/learning';

export type Rng = () => number;

export interface NumericOption {
  id: string;
  value: number;
  label: string;
  isCorrect: boolean;
  misconception: Unit08MisconceptionCode | null;
}

export interface EquationOption {
  id: string;
  left: number;
  op: '+' | '-';
  right: number;
  result: number;
  label: string;
  isCorrect: boolean;
  misconception: Unit08MisconceptionCode | null;
}

export function shuffleArray<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Deranged shuffle: guarantees output sequence NEVER equals the canonical input order
 * whenever items.length >= 2.
 */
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

export function formatEquation(left: number, op: '+' | '-', right: number, result: number): string {
  return `${left} ${op} ${right} = ${result}`;
}

function assertGrade1Range(n: number): void {
  if (!Number.isInteger(n) || n < 0 || n > 10) {
    throw new Error(`Grade 1 range violation: ${n} is outside [0..10]`);
  }
}

// ---------------------------------------------------------------------------
// Stage 1: 【F1 維修站出車】 — Take-away within 10 + 0 boundary
// ---------------------------------------------------------------------------

export type PitItemKind = 'car' | 'tire';

export interface Stage1TakeAwayQuestion {
  id: string;
  initialCount: number;
  takeAwayCount: number;
  answer: number;
  itemKind: PitItemKind;
  zeroVariant?: 'minus-zero' | 'minus-self';
  promptText: string;
  options: readonly NumericOption[];
}

/**
 * Verified 65/65 mutually-exclusive option generator for all (1 <= a <= 10, 0 <= b <= a).
 */
export function genStage1TakeAwayOptions(
  a: number,
  b: number,
  unitSuffix: string,
  rng: Rng = Math.random,
): NumericOption[] {
  assertGrade1Range(a);
  assertGrade1Range(b);
  const ans = a - b;
  assertGrade1Range(ans);

  let d1Val: number;
  let d1Misc: Unit08MisconceptionCode;
  let d2Val: number;
  const d2Misc: Unit08MisconceptionCode = 'count_off_by_one';

  if (b === 0) {
    d1Val = 0;
    d1Misc = 'sub_zero_trap';
    d2Val = a - 1 !== d1Val && a - 1 >= 0 ? a - 1 : a + 1;
  } else if (b === a) {
    d1Val = a;
    d1Misc = 'sub_zero_trap';
    d2Val = 1 !== d1Val ? 1 : 2;
  } else {
    if (a + b <= 10) {
      d1Val = a + b;
      d1Misc = 'wrong_op_add_sub';
    } else {
      d1Val = ans + 2 <= 10 ? ans + 2 : ans - 2;
      d1Misc = 'count_off_by_one';
    }
    const candidates = [ans + 1, ans - 1, ans + 2, ans - 2];
    const picked = candidates.find((v) => v >= 0 && v <= 10 && v !== ans && v !== d1Val);
    d2Val = picked ?? (ans === 0 ? 1 : 0);
  }

  assertGrade1Range(d1Val);
  assertGrade1Range(d2Val);

  const raw: NumericOption[] = [
    {
      id: `s1-opt-${ans}`,
      value: ans,
      label: `${ans} ${unitSuffix}`,
      isCorrect: true,
      misconception: null,
    },
    {
      id: `s1-opt-${d1Val}`,
      value: d1Val,
      label: `${d1Val} ${unitSuffix}`,
      isCorrect: false,
      misconception: d1Misc,
    },
    {
      id: `s1-opt-${d2Val}`,
      value: d2Val,
      label: `${d2Val} ${unitSuffix}`,
      isCorrect: false,
      misconception: d2Misc,
    },
  ];
  return shuffleArray(raw, rng);
}

export function generateStage1Round(rng: Rng = Math.random): Stage1TakeAwayQuestion[] {
  // 3 general take-away (a in [3..10], b in [1..a-1]) + 1 zero-boundary (a-0 or a-a, a in [2..9])
  const usedPairs = new Set<string>();
  const generals: Array<{ a: number; b: number }> = [];
  while (generals.length < 3) {
    const a = randInt(3, 10, rng);
    const b = randInt(1, a - 1, rng);
    const key = `${a}-${b}`;
    if (!usedPairs.has(key)) {
      usedPairs.add(key);
      generals.push({ a, b });
    }
  }

  const zeroA = randInt(2, 9, rng);
  const isMinusZero = rng() < 0.5;
  const zeroPair = { a: zeroA, b: isMinusZero ? 0 : zeroA };

  const allItems = shuffleArray(
    [
      ...generals.map((g) => ({ ...g, zeroVariant: undefined as undefined })),
      {
        ...zeroPair,
        zeroVariant: (isMinusZero ? 'minus-zero' : 'minus-self') as 'minus-zero' | 'minus-self',
      },
    ],
    rng,
  );

  return allItems.map((item, idx) => {
    const itemKind: PitItemKind = idx % 2 === 0 ? 'car' : 'tire';
    const unitSuffix = itemKind === 'car' ? '台' : '顆';
    let promptText: string;

    if (item.b === 0) {
      promptText =
        itemKind === 'car'
          ? `維修站有 ${item.a} 台賽車，開走 0 台，還剩幾台？`
          : `工具架有 ${item.a} 顆輪胎，換掉 0 顆，還剩幾顆？`;
    } else if (item.b === item.a) {
      promptText =
        itemKind === 'car'
          ? `維修站有 ${item.a} 台賽車，全部 ${item.b} 台開走，還剩幾台？`
          : `工具架有 ${item.a} 顆輪胎，換掉 ${item.b} 顆，還剩幾顆？`;
    } else {
      promptText =
        itemKind === 'car'
          ? `維修站有 ${item.a} 台賽車，開走 ${item.b} 台，還剩幾台？`
          : `工具架有 ${item.a} 顆輪胎，換掉 ${item.b} 顆，還剩幾顆？`;
    }

    return {
      id: `u8-s1-${idx}-${item.a}-${item.b}`,
      initialCount: item.a,
      takeAwayCount: item.b,
      answer: item.a - item.b,
      itemKind,
      zeroVariant: item.zeroVariant,
      promptText,
      options: genStage1TakeAwayOptions(item.a, item.b, unitSuffix, rng),
    };
  });
}

// ---------------------------------------------------------------------------
// Stage 2: 【棒球排隊比一比】 — Compare more / less within 10
// ---------------------------------------------------------------------------

export type CompareAskType = 'more' | 'less';

export interface Stage2CompareQuestion {
  id: string;
  redCount: number;
  blueCount: number;
  high: number;
  low: number;
  diff: number;
  askType: CompareAskType;
  promptText: string;
  options: readonly NumericOption[];
}

/**
 * Verified 45/45 mutually-exclusive option generator for all (1 <= low < high <= 10).
 */
export function genStage2CompareOptions(
  high: number,
  low: number,
  rng: Rng = Math.random,
): NumericOption[] {
  assertGrade1Range(high);
  assertGrade1Range(low);
  if (low < 1 || low >= high) {
    throw new Error(`Invalid Stage 2 compare pair: high=${high}, low=${low}`);
  }

  const diff = high - low;
  const d1Val = high + low <= 10 ? high + low : high;
  const candidates = [diff + 1, diff - 1, low, high];
  const d2Val =
    candidates.find((v) => v >= 1 && v <= 10 && v !== diff && v !== d1Val) ??
    (diff === 1 ? 2 : 1);

  assertGrade1Range(diff);
  assertGrade1Range(d1Val);
  assertGrade1Range(d2Val);

  const raw: NumericOption[] = [
    {
      id: `s2-opt-${diff}`,
      value: diff,
      label: `${diff} 顆`,
      isCorrect: true,
      misconception: null,
    },
    {
      id: `s2-opt-${d1Val}`,
      value: d1Val,
      label: `${d1Val} 顆`,
      isCorrect: false,
      misconception: 'keyword_more_add',
    },
    {
      id: `s2-opt-${d2Val}`,
      value: d2Val,
      label: `${d2Val} 顆`,
      isCorrect: false,
      misconception: 'count_off_by_one',
    },
  ];
  return shuffleArray(raw, rng);
}

export function generateStage2Round(rng: Rng = Math.random): Stage2CompareQuestion[] {
  // 2 'more' + 2 'less', deranged-shuffled so never fixed ['more', 'more', 'less', 'less']
  const askTypes = derangedShuffle<CompareAskType>(['more', 'more', 'less', 'less'], rng);
  const usedPairs = new Set<string>();

  return askTypes.map((askType, idx) => {
    let high = 6;
    let low = 3;
    for (let guard = 0; guard < 50; guard += 1) {
      high = randInt(3, 10, rng);
      low = randInt(1, high - 1, rng);
      const key = `${high}-${low}`;
      if (!usedPairs.has(key)) {
        usedPairs.add(key);
        break;
      }
    }

    const redHigher = idx % 2 === 0;
    const redCount = redHigher ? high : low;
    const blueCount = redHigher ? low : high;

    let promptText: string;
    if (askType === 'more') {
      promptText = redHigher
        ? `紅隊有 ${redCount} 顆球，藍隊有 ${blueCount} 顆，紅隊多幾顆？`
        : `紅隊有 ${redCount} 顆球，藍隊有 ${blueCount} 顆，藍隊多幾顆？`;
    } else {
      promptText = redHigher
        ? `紅隊有 ${redCount} 顆球，藍隊有 ${blueCount} 顆，藍隊少幾顆？`
        : `紅隊有 ${redCount} 顆球，藍隊有 ${blueCount} 顆，紅隊少幾顆？`;
    }

    return {
      id: `u8-s2-${idx}-${askType}-${redCount}-${blueCount}`,
      redCount,
      blueCount,
      high,
      low,
      diff: high - low,
      askType,
      promptText,
      options: genStage2CompareOptions(high, low, rng),
    };
  });
}

// ---------------------------------------------------------------------------
// Stage 3: 【神奇的 0 與減法算式】 — Match context to subtraction equation
// ---------------------------------------------------------------------------

export type Stage3ScenarioKind = 'minus-zero' | 'minus-self' | 'take-away' | 'compare';

export interface Stage3EquationQuestion {
  id: string;
  scenarioKind: Stage3ScenarioKind;
  left: number;
  right: number;
  answer: number;
  promptText: string;
  options: readonly EquationOption[];
}

/**
 * Verified 65/65 mutually-exclusive equation option generator for all (1 <= a <= 10, 0 <= b <= a).
 */
export function genStage3EquationOptions(
  a: number,
  b: number,
  scenarioKind: Stage3ScenarioKind = 'take-away',
  rng: Rng = Math.random,
): EquationOption[] {
  assertGrade1Range(a);
  assertGrade1Range(b);
  const ans = a - b;
  assertGrade1Range(ans);

  const raw: EquationOption[] = [];

  if (b === 0) {
    raw.push(
      {
        id: `s3-eq-correct-${a}-0`,
        left: a,
        op: '-',
        right: 0,
        result: a,
        label: formatEquation(a, '-', 0, a),
        isCorrect: true,
        misconception: null,
      },
      {
        id: `s3-eq-zero-trap-${a}`,
        left: a,
        op: '-',
        right: 0,
        result: 0,
        label: formatEquation(a, '-', 0, 0),
        isCorrect: false,
        misconception: 'sub_zero_trap',
      },
      {
        id: `s3-eq-add-zero-trap-${a}`,
        left: a,
        op: '+',
        right: 0,
        result: 0,
        label: formatEquation(a, '+', 0, 0),
        isCorrect: false,
        misconception: 'sub_zero_trap',
      },
    );
  } else if (b === a) {
    raw.push(
      {
        id: `s3-eq-correct-${a}-${a}`,
        left: a,
        op: '-',
        right: a,
        result: 0,
        label: formatEquation(a, '-', a, 0),
        isCorrect: true,
        misconception: null,
      },
      {
        id: `s3-eq-self-keep-${a}`,
        left: a,
        op: '-',
        right: a,
        result: a,
        label: formatEquation(a, '-', a, a),
        isCorrect: false,
        misconception: 'sub_zero_trap',
      },
      {
        id: `s3-eq-self-zero-${a}`,
        left: a,
        op: '-',
        right: 0,
        result: a,
        label: formatEquation(a, '-', 0, a),
        isCorrect: false,
        misconception: 'sub_zero_trap',
      },
    );
  } else {
    const correctLabel = formatEquation(a, '-', b, ans);
    raw.push({
      id: `s3-eq-correct-${a}-${b}`,
      left: a,
      op: '-',
      right: b,
      result: ans,
      label: correctLabel,
      isCorrect: true,
      misconception: null,
    });

    const usedLabels = new Set<string>([correctLabel]);

    if (a + b <= 10) {
      const addLabel = formatEquation(a, '+', b, a + b);
      usedLabels.add(addLabel);
      raw.push({
        id: `s3-eq-add-${a}-${b}`,
        left: a,
        op: '+',
        right: b,
        result: a + b,
        label: addLabel,
        isCorrect: false,
        misconception: scenarioKind === 'compare' ? 'keyword_more_add' : 'wrong_op_add_sub',
      });
    } else {
      const d1Ans = ans + 1 <= 10 ? ans + 1 : ans - 1;
      const d1Label = formatEquation(a, '-', b, d1Ans);
      usedLabels.add(d1Label);
      raw.push({
        id: `s3-eq-off1-${a}-${b}-${d1Ans}`,
        left: a,
        op: '-',
        right: b,
        result: d1Ans,
        label: d1Label,
        isCorrect: false,
        misconception: 'count_off_by_one',
      });
    }

    const wrongCandidates = [ans + 1, ans - 1, ans + 2, ans - 2];
    const d2Ans =
      wrongCandidates.find(
        (v) => v >= 0 && v <= 10 && v !== ans && !usedLabels.has(formatEquation(a, '-', b, v)),
      ) ?? 0;

    raw.push({
      id: `s3-eq-off2-${a}-${b}-${d2Ans}`,
      left: a,
      op: '-',
      right: b,
      result: d2Ans,
      label: formatEquation(a, '-', b, d2Ans),
      isCorrect: false,
      misconception: 'count_off_by_one',
    });
  }

  return shuffleArray(raw, rng);
}

export function generateStage3Round(rng: Rng = Math.random): Stage3EquationQuestion[] {
  const zeroA = randInt(2, 9, rng);
  let selfA = randInt(2, 9, rng);
  if (selfA === zeroA) selfA = zeroA === 9 ? 2 : zeroA + 1;

  const takeA = randInt(4, 10, rng);
  const takeB = randInt(1, takeA - 1, rng);

  const cmpHigh = randInt(4, 10, rng);
  const cmpLow = randInt(1, cmpHigh - 1, rng);

  const raw: Stage3EquationQuestion[] = [
    {
      id: `u8-s3-zero-${zeroA}`,
      scenarioKind: 'minus-zero',
      left: zeroA,
      right: 0,
      answer: zeroA,
      promptText: `車庫有 ${zeroA} 台賽車，開走 0 台，哪條算式才對？`,
      options: genStage3EquationOptions(zeroA, 0, 'minus-zero', rng),
    },
    {
      id: `u8-s3-self-${selfA}`,
      scenarioKind: 'minus-self',
      left: selfA,
      right: selfA,
      answer: 0,
      promptText: `球袋有 ${selfA} 顆球，拿走 ${selfA} 顆，哪條算式才對？`,
      options: genStage3EquationOptions(selfA, selfA, 'minus-self', rng),
    },
    {
      id: `u8-s3-take-${takeA}-${takeB}`,
      scenarioKind: 'take-away',
      left: takeA,
      right: takeB,
      answer: takeA - takeB,
      promptText: `維修站有 ${takeA} 台車，開走 ${takeB} 台，怎麼列算式？`,
      options: genStage3EquationOptions(takeA, takeB, 'take-away', rng),
    },
    {
      id: `u8-s3-cmp-${cmpHigh}-${cmpLow}`,
      scenarioKind: 'compare',
      left: cmpHigh,
      right: cmpLow,
      answer: cmpHigh - cmpLow,
      promptText: `紅隊 ${cmpHigh} 顆球，藍隊 ${cmpLow} 顆，紅隊多幾顆？`,
      options: genStage3EquationOptions(cmpHigh, cmpLow, 'compare', rng),
    },
  ];

  return shuffleArray(raw, rng);
}

// ---------------------------------------------------------------------------
// Stage 4: 【加減大裁判】 — Choose + or - across all 4 N-1-2 contexts
// ---------------------------------------------------------------------------

export type Stage4ContextKind = 'add-to' | 'take-away' | 'compare-more' | 'compare-less';

export interface Stage4RefereeQuestion {
  id: string;
  contextKind: Stage4ContextKind;
  left: number;
  right: number;
  correctOp: '+' | '-';
  answer: number;
  promptText: string;
  options: readonly EquationOption[];
}

export function generateStage4Round(rng: Rng = Math.random): Stage4RefereeQuestion[] {
  const canonicalContexts: readonly Stage4ContextKind[] = [
    'add-to',
    'take-away',
    'compare-more',
    'compare-less',
  ];
  const order = derangedShuffle(canonicalContexts, rng);

  return order.map((ctx, idx) => {
    if (ctx === 'add-to') {
      const a = randInt(2, 6, rng);
      const b = randInt(1, Math.min(5, 10 - a), rng);
      const sum = a + b;
      const high = Math.max(a, b);
      const low = Math.min(a, b);
      const wrongSum = sum - 1 >= 1 ? sum - 1 : sum + 1;

      const options: EquationOption[] = shuffleArray(
        [
          {
            id: `s4-add-ok-${a}-${b}`,
            left: a,
            op: '+' as const,
            right: b,
            result: sum,
            label: formatEquation(a, '+', b, sum),
            isCorrect: true,
            misconception: null,
          },
          {
            id: `s4-add-subtrap-${high}-${low}`,
            left: high,
            op: '-' as const,
            right: low,
            result: high - low,
            label: formatEquation(high, '-', low, high - low),
            isCorrect: false,
            misconception: 'wrong_op_add_sub' as const,
          },
          {
            id: `s4-add-off1-${a}-${b}`,
            left: a,
            op: '+' as const,
            right: b,
            result: wrongSum,
            label: formatEquation(a, '+', b, wrongSum),
            isCorrect: false,
            misconception: 'count_off_by_one' as const,
          },
        ],
        rng,
      );

      return {
        id: `u8-s4-${idx}-add-${a}-${b}`,
        contextKind: ctx,
        left: a,
        right: b,
        correctOp: '+',
        answer: sum,
        promptText: `原本有 ${a} 顆球，又買了 ${b} 顆，共有幾顆？`,
        options,
      };
    }

    if (ctx === 'take-away') {
      const a = randInt(4, 10, rng);
      const b = randInt(1, a - 1, rng);
      const ans = a - b;
      const wrongAns = [ans + 1, ans - 1, ans + 2, ans - 2].find(
        (v) => v >= 0 && v <= 10 && v !== ans,
      )!;

      const addConfuser: EquationOption =
        a + b <= 10
          ? {
              id: `s4-take-add-${a}-${b}`,
              left: a,
              op: '+',
              right: b,
              result: a + b,
              label: formatEquation(a, '+', b, a + b),
              isCorrect: false,
              misconception: 'wrong_op_add_sub',
            }
          : {
              id: `s4-take-addrev-${b}-${ans}`,
              left: b,
              op: '+',
              right: ans,
              result: a,
              label: formatEquation(b, '+', ans, a),
              isCorrect: false,
              misconception: 'wrong_op_add_sub',
            };

      const options = shuffleArray<EquationOption>(
        [
          {
            id: `s4-take-ok-${a}-${b}`,
            left: a,
            op: '-',
            right: b,
            result: ans,
            label: formatEquation(a, '-', b, ans),
            isCorrect: true,
            misconception: null,
          },
          addConfuser,
          {
            id: `s4-take-off1-${a}-${b}`,
            left: a,
            op: '-',
            right: b,
            result: wrongAns,
            label: formatEquation(a, '-', b, wrongAns),
            isCorrect: false,
            misconception: 'count_off_by_one',
          },
        ],
        rng,
      );

      return {
        id: `u8-s4-${idx}-take-${a}-${b}`,
        contextKind: ctx,
        left: a,
        right: b,
        correctOp: '-',
        answer: ans,
        promptText: `原本有 ${a} 台賽車，開走 ${b} 台，還剩幾台？`,
        options,
      };
    }

    if (ctx === 'compare-more') {
      const high = randInt(4, 10, rng);
      const low = randInt(1, high - 1, rng);
      const diff = high - low;
      const wrongAns = [diff + 1, diff - 1, diff + 2, diff - 2].find(
        (v) => v >= 0 && v <= 10 && v !== diff,
      )!;

      const moreAddTrap: EquationOption =
        high + low <= 10
          ? {
              id: `s4-more-add-${high}-${low}`,
              left: high,
              op: '+',
              right: low,
              result: high + low,
              label: formatEquation(high, '+', low, high + low),
              isCorrect: false,
              misconception: 'keyword_more_add',
            }
          : {
              id: `s4-more-addalt-${low}-${diff}`,
              left: low,
              op: '+',
              right: diff,
              result: high,
              label: formatEquation(low, '+', diff, high),
              isCorrect: false,
              misconception: 'keyword_more_add',
            };

      const options = shuffleArray<EquationOption>(
        [
          {
            id: `s4-more-ok-${high}-${low}`,
            left: high,
            op: '-',
            right: low,
            result: diff,
            label: formatEquation(high, '-', low, diff),
            isCorrect: true,
            misconception: null,
          },
          moreAddTrap,
          {
            id: `s4-more-off1-${high}-${low}`,
            left: high,
            op: '-',
            right: low,
            result: wrongAns,
            label: formatEquation(high, '-', low, wrongAns),
            isCorrect: false,
            misconception: 'count_off_by_one',
          },
        ],
        rng,
      );

      return {
        id: `u8-s4-${idx}-more-${high}-${low}`,
        contextKind: ctx,
        left: high,
        right: low,
        correctOp: '-',
        answer: diff,
        promptText: `紅隊得 ${high} 分，藍隊得 ${low} 分，紅隊多幾分？`,
        options,
      };
    }

    // compare-less
    const high = randInt(4, 10, rng);
    const low = randInt(1, high - 1, rng);
    const diff = high - low;
    const wrongAns = [diff + 1, diff - 1, diff + 2, diff - 2].find(
      (v) => v >= 0 && v <= 10 && v !== diff,
    )!;

    const lessAddTrap: EquationOption =
      high + low <= 10
        ? {
            id: `s4-less-add-${high}-${low}`,
            left: high,
            op: '+',
            right: low,
            result: high + low,
            label: formatEquation(high, '+', low, high + low),
            isCorrect: false,
            misconception: 'wrong_op_add_sub',
          }
        : {
            id: `s4-less-addalt-${low}-${diff}`,
            left: low,
            op: '+',
            right: diff,
            result: high,
            label: formatEquation(low, '+', diff, high),
            isCorrect: false,
            misconception: 'wrong_op_add_sub',
          };

    const options = shuffleArray<EquationOption>(
      [
        {
          id: `s4-less-ok-${high}-${low}`,
          left: high,
          op: '-',
          right: low,
          result: diff,
          label: formatEquation(high, '-', low, diff),
          isCorrect: true,
          misconception: null,
        },
        lessAddTrap,
        {
          id: `s4-less-off1-${high}-${low}`,
          left: high,
          op: '-',
          right: low,
          result: wrongAns,
          label: formatEquation(high, '-', low, wrongAns),
          isCorrect: false,
          misconception: 'count_off_by_one',
        },
      ],
      rng,
    );

    return {
      id: `u8-s4-${idx}-less-${high}-${low}`,
      contextKind: ctx,
      left: high,
      right: low,
      correctOp: '-',
      answer: diff,
      promptText: `F1 隊有 ${low} 顆輪胎，棒球車有 ${high} 顆，F1 隊少幾顆？`,
      options,
    };
  });
}

// ---------------------------------------------------------------------------
// Stage 5: 【棒球 × F1 思維挑戰室】 — 3 shared thinking games
// ---------------------------------------------------------------------------

export interface ScoreboardCandidate {
  id: string;
  boardName: string;
  left: number;
  op: '+' | '-';
  right: number;
  answer: number;
  expression: string;
  quadrant: 'add-low' | 'add-high' | 'sub-low' | 'sub-high';
}

export interface U8TwoQuestionChallenge {
  kind: 'two-question-guess';
  id: string;
  promptText: string;
  candidates: readonly ScoreboardCandidate[];
  targetId: string;
}

export interface U8SillyCard {
  id: string;
  neutralTag: string;
  statement: string;
  isSilly: boolean;
  misconceptionOnWrong: Unit08MisconceptionCode;
  wrongHint: string;
}

export interface U8SillyAssistantChallenge {
  kind: 'silly-assistant';
  id: string;
  promptText: string;
  visualKind: 'compare' | 'minus-zero' | 'minus-self' | 'take-away';
  leftCount: number;
  rightCount: number;
  evidenceCaption: string;
  cards: readonly [U8SillyCard, U8SillyCard];
}

export interface U8StoryStep {
  id: string;
  orderIndex: 0 | 1 | 2;
  beatKind: 'start' | 'change' | 'end';
  theme: 'f1' | 'baseball';
  countA: number;
  countB?: number;
  label: string;
}

export interface U8ThreeStepOrderChallenge {
  kind: 'three-step-order';
  id: string;
  promptText: string;
  items: readonly [U8StoryStep, U8StoryStep, U8StoryStep];
}

export type U8Stage5Challenge =
  | U8TwoQuestionChallenge
  | U8SillyAssistantChallenge
  | U8ThreeStepOrderChallenge;

export function isSubtractionScoreboard(c: ScoreboardCandidate): boolean {
  return c.op === '-';
}

export function isScoreboardAnswerOverFive(c: ScoreboardCandidate): boolean {
  return c.answer > 5;
}

const BOARD_NAMES = ['紅隊計分板', '藍隊計分板', 'F1 計分板', '極速計分板'] as const;

const ADD_LOW_POOL: ReadonlyArray<[number, number]> = [
  [1, 1],
  [1, 2],
  [2, 1],
  [1, 3],
  [2, 2],
  [3, 1],
];

const ADD_HIGH_POOL: ReadonlyArray<[number, number]> = [
  [3, 3],
  [4, 2],
  [3, 4],
  [5, 2],
  [4, 4],
  [5, 3],
  [4, 5],
  [6, 3],
  [5, 5],
  [6, 4],
];

const SUB_LOW_POOL: ReadonlyArray<[number, number]> = [
  [5, 4],
  [6, 4],
  [7, 4],
  [8, 5],
  [9, 5],
  [6, 2],
  [7, 3],
  [10, 6],
];

const SUB_HIGH_POOL: ReadonlyArray<[number, number]> = [
  [8, 2],
  [9, 3],
  [10, 4],
  [8, 1],
  [9, 2],
  [10, 3],
  [10, 2],
  [10, 1],
];

export function generateU8TwoQuestionChallenge(rng: Rng = Math.random): U8TwoQuestionChallenge {
  const names = shuffleArray(BOARD_NAMES, rng);
  const [al1, al2] = pickRandom(ADD_LOW_POOL, rng);
  const [ah1, ah2] = pickRandom(ADD_HIGH_POOL, rng);
  const [sl1, sl2] = pickRandom(SUB_LOW_POOL, rng);
  const [sh1, sh2] = pickRandom(SUB_HIGH_POOL, rng);

  const raw: ScoreboardCandidate[] = [
    {
      id: 'q-add-low',
      boardName: names[0],
      left: al1,
      op: '+',
      right: al2,
      answer: al1 + al2,
      expression: `${al1} + ${al2}`,
      quadrant: 'add-low',
    },
    {
      id: 'q-add-high',
      boardName: names[1],
      left: ah1,
      op: '+',
      right: ah2,
      answer: ah1 + ah2,
      expression: `${ah1} + ${ah2}`,
      quadrant: 'add-high',
    },
    {
      id: 'q-sub-low',
      boardName: names[2],
      left: sl1,
      op: '-',
      right: sl2,
      answer: sl1 - sl2,
      expression: `${sl1} - ${sl2}`,
      quadrant: 'sub-low',
    },
    {
      id: 'q-sub-high',
      boardName: names[3],
      left: sh1,
      op: '-',
      right: sh2,
      answer: sh1 - sh2,
      expression: `${sh1} - ${sh2}`,
      quadrant: 'sub-high',
    },
  ];

  const candidates = shuffleArray(raw, rng);
  const target = pickRandom(candidates, rng);

  return {
    kind: 'two-question-guess',
    id: `u8-s5-2q-${target.id}-${target.left}-${target.right}`,
    promptText: '猜猜哪張計分板是答案？問裁判兩題找出它！',
    candidates,
    targetId: target.id,
  };
}

export function generateU8SillyAssistantChallenge(
  rng: Rng = Math.random,
): U8SillyAssistantChallenge {
  const templateIdx = Math.floor(rng() * 4);
  let visualKind: U8SillyAssistantChallenge['visualKind'];
  let leftCount: number;
  let rightCount: number;
  let evidenceCaption: string;
  let trueStatement: string;
  let sillyStatement: string;
  let misconception: Unit08MisconceptionCode;
  let wrongHint: string;

  if (templateIdx === 0) {
    // Compare keyword trap: high + low <= 10
    const pairs: ReadonlyArray<[number, number]> = [
      [6, 2],
      [7, 2],
      [6, 3],
      [7, 3],
      [5, 2],
      [5, 3],
      [8, 2],
    ];
    const [h, l] = pickRandom(pairs, rng);
    visualKind = 'compare';
    leftCount = h;
    rightCount = l;
    evidenceCaption = `紅球 ${h} 顆、藍球 ${l} 顆`;
    trueStatement = `紅球比藍球多，算 ${h} - ${l} = ${h - l}`;
    sillyStatement = `看到多要用加，算 ${h} + ${l} = ${h + l}`;
    misconception = 'keyword_more_add';
    wrongHint = '這張牌說得對喔！比一比多幾顆要用減法。';
  } else if (templateIdx === 1) {
    // a - 0 = 0 trap
    const a = randInt(3, 9, rng);
    visualKind = 'minus-zero';
    leftCount = a;
    rightCount = 0;
    evidenceCaption = `原有 ${a} 台賽車，開走 0 台`;
    trueStatement = `一台都沒開走，算 ${a} - 0 = ${a}`;
    sillyStatement = `減 0 會變 0，算 ${a} - 0 = 0`;
    misconception = 'sub_zero_trap';
    wrongHint = '這張牌說得對喔！沒開走車子就還在。';
  } else if (templateIdx === 2) {
    // a - a = a trap
    const a = randInt(3, 9, rng);
    visualKind = 'minus-self';
    leftCount = a;
    rightCount = a;
    evidenceCaption = `原有 ${a} 顆球，拿走 ${a} 顆`;
    trueStatement = `全部拿光了，算 ${a} - ${a} = 0`;
    sillyStatement = `全部拿光了，算 ${a} - ${a} = ${a}`;
    misconception = 'sub_zero_trap';
    wrongHint = '這張牌說得對喔！全部拿走就會剩 0。';
  } else {
    // Take-away uses addition trap (a + b <= 10)
    const pairs: ReadonlyArray<[number, number]> = [
      [6, 2],
      [7, 3],
      [5, 2],
      [6, 3],
      [7, 2],
      [8, 2],
    ];
    const [a, b] = pickRandom(pairs, rng);
    visualKind = 'take-away';
    leftCount = a;
    rightCount = b;
    evidenceCaption = `原有 ${a} 台車，開走 ${b} 台`;
    trueStatement = `開走變少了，算 ${a} - ${b} = ${a - b}`;
    sillyStatement = `開走用加法，算 ${a} + ${b} = ${a + b}`;
    misconception = 'wrong_op_add_sub';
    wrongHint = '這張牌說得對喔！東西變少要用減法。';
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
    id: `u8-s5-silly-${templateIdx}-${leftCount}-${rightCount}`,
    promptText: '有一張計分牌說錯了！請幫裁判抓出它。',
    visualKind,
    leftCount,
    rightCount,
    evidenceCaption,
    cards: [
      {
        id: 'card-a',
        neutralTag: '計分牌 A',
        statement: first.statement,
        isSilly: first.isSilly,
        misconceptionOnWrong: misconception,
        wrongHint,
      },
      {
        id: 'card-b',
        neutralTag: '計分牌 B',
        statement: second.statement,
        isSilly: second.isSilly,
        misconceptionOnWrong: misconception,
        wrongHint,
      },
    ],
  };
}

export function generateU8ThreeStepOrderChallenge(
  rng: Rng = Math.random,
): U8ThreeStepOrderChallenge {
  const templates: ReadonlyArray<{
    theme: 'f1' | 'baseball';
    steps: readonly [Omit<U8StoryStep, 'id'>, Omit<U8StoryStep, 'id'>, Omit<U8StoryStep, 'id'>];
  }> = [
    {
      theme: 'f1',
      steps: [
        { orderIndex: 0, beatKind: 'start', theme: 'f1', countA: 8, label: '原本車庫有 8 台賽車' },
        { orderIndex: 1, beatKind: 'change', theme: 'f1', countA: 3, label: '後來開走了 3 台賽車' },
        { orderIndex: 2, beatKind: 'end', theme: 'f1', countA: 5, label: '最後還剩 5 台賽車' },
      ],
    },
    {
      theme: 'baseball',
      steps: [
        { orderIndex: 0, beatKind: 'start', theme: 'baseball', countA: 9, label: '原本球籃有 9 顆棒球' },
        { orderIndex: 1, beatKind: 'change', theme: 'baseball', countA: 4, label: '後來拿走了 4 顆棒球' },
        { orderIndex: 2, beatKind: 'end', theme: 'baseball', countA: 5, label: '最後還剩 5 顆棒球' },
      ],
    },
    {
      theme: 'baseball',
      steps: [
        { orderIndex: 0, beatKind: 'start', theme: 'baseball', countA: 4, label: '原本紅隊有 4 顆球' },
        { orderIndex: 1, beatKind: 'change', theme: 'baseball', countA: 3, label: '後來又買了 3 顆球' },
        { orderIndex: 2, beatKind: 'end', theme: 'baseball', countA: 7, label: '最後共有 7 顆棒球' },
      ],
    },
    {
      theme: 'f1',
      steps: [
        { orderIndex: 0, beatKind: 'start', theme: 'f1', countA: 6, label: '原本架上有 6 顆輪胎' },
        { orderIndex: 1, beatKind: 'change', theme: 'f1', countA: 6, label: '後來換掉了 6 顆輪胎' },
        { orderIndex: 2, beatKind: 'end', theme: 'f1', countA: 0, label: '最後還剩 0 顆輪胎' },
      ],
    },
    {
      theme: 'f1',
      steps: [
        { orderIndex: 0, beatKind: 'start', theme: 'f1', countA: 5, label: '原本賽道有 5 台賽車' },
        { orderIndex: 1, beatKind: 'change', theme: 'f1', countA: 4, label: '後來又開來 4 台賽車' },
        { orderIndex: 2, beatKind: 'end', theme: 'f1', countA: 9, label: '最後共有 9 台賽車' },
      ],
    },
  ];

  const chosen = pickRandom(templates, rng);
  const withIds: U8StoryStep[] = chosen.steps.map((s) => ({
    ...s,
    id: `u8-story-${chosen.theme}-${s.orderIndex}-${s.countA}`,
  }));
  const shuffled = derangedShuffle(withIds, rng);

  return {
    kind: 'three-step-order',
    id: `u8-s5-order-${chosen.theme}-${chosen.steps[0].countA}-${chosen.steps[1].countA}`,
    promptText: '照「原本 ➔ 變化 ➔ 最後」排好比賽故事！',
    items: [shuffled[0], shuffled[1], shuffled[2]],
  };
}

export function generateStage5Round(rng: Rng = Math.random): U8Stage5Challenge[] {
  return [
    generateU8TwoQuestionChallenge(rng),
    generateU8SillyAssistantChallenge(rng),
    generateU8ThreeStepOrderChallenge(rng),
  ];
}
