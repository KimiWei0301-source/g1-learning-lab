/**
 * Pure TypeScript core engine for Nanyi Grade 1 Sem 1 Unit 8 《減一減與加減應用》.
 * ZERO React dependencies. Strictly adheres to Taiwan 108 Curriculum N-1-2, N-1-3, R-1-1:
 * - All operands and results strictly satisfy 0 <= value <= 10
 * - ZERO negative numbers, ZERO sums/minuends > 10
 * - ZERO Grade-2 out-of-scope content (no regrouping, no missing-box reverse equations, no two-step mixed ops)
 */

import type { Unit08MisconceptionCode } from '../../../types/learning';
import { pickWithCooldown } from '../../../utils/recentQuestionPool';
import { pickG1MathStorySkin, U8_MATH_STORY_SKINS } from '../../../utils/g1s1MathStorySkins';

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

export function formatEquation(left: number, op: '+' | '-', right: number, result: number): string {
  return `${left} ${op} ${right} = ${result}`;
}

function assertGrade1Range(n: number): void {
  if (!Number.isInteger(n) || n < 0 || n > 10) {
    throw new Error(`Grade 1 range violation: ${n} is outside [0..10]`);
  }
}

// ---------------------------------------------------------------------------
// 6 Favorite Story Themes for Stages 1–4 (all prompts strictly <= 30 Hanzi)
// ---------------------------------------------------------------------------

export const U8_STORY_THEMES = [
  { id: 'baseball-hits', label: '棒球安打與全壘打差' },
  { id: 'f1-pit-tire', label: 'F1 賽車進站換胎' },
  { id: 'f1-grid-diff', label: '起跑格車數差' },
  { id: 'bat-glove-compare', label: '球棒與手套比多比少' },
  { id: 'dino-sticker-share', label: '恐龍貼紙分享' },
  { id: 'train-cargo-unload', label: '火車車廂卸貨' },
] as const;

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

interface U8Stage1Skin {
  id: string;
  formatGeneral: (a: number, b: number) => string;
  formatMinusZero: (a: number) => string;
  formatMinusSelf: (a: number) => string;
}

const STAGE1_CAR_SKINS: readonly U8Stage1Skin[] = [
  {
    id: 'car-pit',
    formatGeneral: (a, b) => `維修站有 ${a} 台賽車，開走 ${b} 台，還剩幾台？`,
    formatMinusZero: (a) => `維修站有 ${a} 台賽車，開走 0 台，還剩幾台？`,
    formatMinusSelf: (a) => `維修站有 ${a} 台賽車，全部 ${a} 台開走，還剩幾台？`,
  },
  {
    id: 'car-grid',
    formatGeneral: (a, b) => `起跑格停了 ${a} 台賽車，出發 ${b} 台，還剩幾台？`,
    formatMinusZero: (a) => `起跑格停了 ${a} 台賽車，出發 0 台，還剩幾台？`,
    formatMinusSelf: (a) => `起跑格停了 ${a} 台賽車，全部 ${a} 台出發，還剩幾台？`,
  },
  {
    id: 'car-garage',
    formatGeneral: (a, b) => `F1 車庫有 ${a} 台賽車，開去熱身 ${b} 台，還剩幾台？`,
    formatMinusZero: (a) => `F1 車庫有 ${a} 台賽車，沒車開出，還剩幾台？`,
    formatMinusSelf: (a) => `F1 車庫有 ${a} 台賽車，全部 ${a} 台開走，還剩幾台？`,
  },
  {
    id: 'car-track',
    formatGeneral: (a, b) => `測試賽道有 ${a} 台賽車，進站 ${b} 台，場上剩幾台？`,
    formatMinusZero: (a) => `測試賽道有 ${a} 台賽車，進站 0 台，場上剩幾台？`,
    formatMinusSelf: (a) => `測試賽道有 ${a} 台賽車，${a} 台都進站，場上剩幾台？`,
  },
  {
    id: 'car-redteam',
    formatGeneral: (a, b) => `極速隊有 ${a} 台賽車，派出 ${b} 台上賽道，剩幾台？`,
    formatMinusZero: (a) => `極速隊有 ${a} 台賽車，派出 0 台，車庫還剩幾台？`,
    formatMinusSelf: (a) => `極速隊有 ${a} 台賽車，${a} 台都派出，還剩幾台？`,
  },
  {
    id: 'car-sprint',
    formatGeneral: (a, b) => `衝刺區有 ${a} 台賽車，駛離 ${b} 台，還剩幾台？`,
    formatMinusZero: (a) => `衝刺區有 ${a} 台賽車，駛離 0 台，還剩幾台？`,
    formatMinusSelf: (a) => `衝刺區有 ${a} 台賽車，${a} 台都駛離，還剩幾台？`,
  },
];

const STAGE1_TIRE_SKINS: readonly U8Stage1Skin[] = [
  {
    id: 'tire-rack',
    formatGeneral: (a, b) => `工具架有 ${a} 顆輪胎，換掉 ${b} 顆，還剩幾顆？`,
    formatMinusZero: (a) => `工具架有 ${a} 顆輪胎，換掉 0 顆，還剩幾顆？`,
    formatMinusSelf: (a) => `工具架有 ${a} 顆輪胎，換掉 ${a} 顆，還剩幾顆？`,
  },
  {
    id: 'tire-pitstop',
    formatGeneral: (a, b) => `進站換胎區有 ${a} 顆輪胎，裝走 ${b} 顆，還剩幾顆？`,
    formatMinusZero: (a) => `進站換胎區有 ${a} 顆輪胎，裝走 0 顆，還剩幾顆？`,
    formatMinusSelf: (a) => `進站換胎區有 ${a} 顆輪胎，${a} 顆全裝走，剩幾顆？`,
  },
  {
    id: 'tire-spare',
    formatGeneral: (a, b) => `備胎箱有 ${a} 顆輪胎，拿走 ${b} 顆，還剩幾顆？`,
    formatMinusZero: (a) => `備胎箱有 ${a} 顆輪胎，拿走 0 顆，還剩幾顆？`,
    formatMinusSelf: (a) => `備胎箱有 ${a} 顆輪胎，${a} 顆全拿走，還剩幾顆？`,
  },
  {
    id: 'tire-cart',
    formatGeneral: (a, b) => `輪胎推車有 ${a} 顆輪胎，卸下 ${b} 顆，車上剩幾顆？`,
    formatMinusZero: (a) => `輪胎推車有 ${a} 顆輪胎，卸下 0 顆，車上剩幾顆？`,
    formatMinusSelf: (a) => `輪胎推車有 ${a} 顆輪胎，${a} 顆全卸下，剩幾顆？`,
  },
  {
    id: 'tire-rain',
    formatGeneral: (a, b) => `雨胎區有 ${a} 顆輪胎，借走 ${b} 顆，還剩幾顆？`,
    formatMinusZero: (a) => `雨胎區有 ${a} 顆輪胎，借走 0 顆，還剩幾顆？`,
    formatMinusSelf: (a) => `雨胎區有 ${a} 顆輪胎，${a} 顆全借走，還剩幾顆？`,
  },
  {
    id: 'tire-crew',
    formatGeneral: (a, b) => `技師準備 ${a} 顆輪胎，用掉 ${b} 顆，還剩幾顆？`,
    formatMinusZero: (a) => `技師準備 ${a} 顆輪胎，用掉 0 顆，還剩幾顆？`,
    formatMinusSelf: (a) => `技師準備 ${a} 顆輪胎，${a} 顆全用掉，還剩幾顆？`,
  },
];

const ALL_STAGE1_GENERAL_PAIRS: ReadonlyArray<[number, number]> = (() => {
  const list: Array<[number, number]> = [];
  for (let a = 3; a <= 10; a += 1) {
    for (let b = 1; b < a; b += 1) {
      list.push([a, b]);
    }
  }
  return list;
})();

const ALL_STAGE1_ZERO_ITEMS: ReadonlyArray<{
  a: number;
  b: number;
  zeroVariant: 'minus-zero' | 'minus-self';
}> = (() => {
  const list: Array<{ a: number; b: number; zeroVariant: 'minus-zero' | 'minus-self' }> = [];
  for (let a = 2; a <= 9; a += 1) {
    list.push({ a, b: 0, zeroVariant: 'minus-zero' });
    list.push({ a, b: a, zeroVariant: 'minus-self' });
  }
  return list;
})();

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
  const generals = pickWithCooldown(
    'u8-s1-general-pairs',
    ALL_STAGE1_GENERAL_PAIRS,
    3,
    ([a, b]) => `${a}-${b}`,
    rng,
  ).map(([a, b]) => ({ a, b, zeroVariant: undefined as 'minus-zero' | 'minus-self' | undefined }));

  const [zeroItem] = pickWithCooldown(
    'u8-s1-zero-pairs',
    ALL_STAGE1_ZERO_ITEMS,
    1,
    (z) => `${z.a}-${z.b}`,
    rng,
  );

  const carSkins = pickWithCooldown('u8-s1-car-skins', STAGE1_CAR_SKINS, 1, (s) => s.id, rng);
  const tireSkins = pickWithCooldown('u8-s1-tire-skins', STAGE1_TIRE_SKINS, 2, (s) => s.id, rng);
  const carCitySkin = U8_MATH_STORY_SKINS.find((s) => s.supportsStage1Car);

  const allItems = shuffleArray([...generals, zeroItem], rng);

  return allItems.map((item, idx) => {
    const itemKind: PitItemKind = idx % 2 === 0 ? 'car' : 'tire';
    const unitSuffix = itemKind === 'car' ? '台' : '顆';

    let promptText: string;
    if (itemKind === 'car' && idx === 0 && carCitySkin?.formatStage1Car) {
      const variant =
        item.b === 0 ? 'minus-zero' : item.b === item.a ? 'minus-self' : 'general';
      promptText = carCitySkin.formatStage1Car(item.a, item.b, variant);
    } else {
      const skin = itemKind === 'car' ? carSkins[0] : tireSkins[Math.floor(idx / 2)];
      if (item.b === 0) {
        promptText = skin.formatMinusZero(item.a);
      } else if (item.b === item.a) {
        promptText = skin.formatMinusSelf(item.a);
      } else {
        promptText = skin.formatGeneral(item.a, item.b);
      }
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

interface U8Stage2Skin {
  id: string;
  formatMore: (red: number, blue: number, winner: '紅隊' | '藍隊') => string;
  formatLess: (red: number, blue: number, loser: '紅隊' | '藍隊') => string;
}

const STAGE2_COMPARE_SKINS: readonly U8Stage2Skin[] = [
  {
    id: 'cmp-hits',
    formatMore: (r, b, w) => `紅隊打出 ${r} 顆安打球，藍隊 ${b} 顆，${w}多幾顆？`,
    formatLess: (r, b, l) => `紅隊打出 ${r} 顆安打球，藍隊 ${b} 顆，${l}少幾顆？`,
  },
  {
    id: 'cmp-homerun',
    formatMore: (r, b, w) => `紅隊 ${r} 顆全壘打球，藍隊 ${b} 顆，${w}多幾顆？`,
    formatLess: (r, b, l) => `紅隊 ${r} 顆全壘打球，藍隊 ${b} 顆，${l}少幾顆？`,
  },
  {
    id: 'cmp-practice',
    formatMore: (r, b, w) => `紅隊有 ${r} 顆棒球，藍隊有 ${b} 顆，${w}多幾顆？`,
    formatLess: (r, b, l) => `紅隊有 ${r} 顆棒球，藍隊有 ${b} 顆，${l}少幾顆？`,
  },
  {
    id: 'cmp-strike',
    formatMore: (r, b, w) => `紅隊投出 ${r} 顆好球，藍隊 ${b} 顆，${w}多幾顆？`,
    formatLess: (r, b, l) => `紅隊投出 ${r} 顆好球，藍隊 ${b} 顆，${l}少幾顆？`,
  },
  {
    id: 'cmp-catch',
    formatMore: (r, b, w) => `紅隊接住 ${r} 顆飛球，藍隊 ${b} 顆，${w}多幾顆？`,
    formatLess: (r, b, l) => `紅隊接住 ${r} 顆飛球，藍隊 ${b} 顆，${l}少幾顆？`,
  },
  {
    id: 'cmp-bag',
    formatMore: (r, b, w) => `紅隊球袋 ${r} 顆球，藍隊球袋 ${b} 顆，${w}多幾顆？`,
    formatLess: (r, b, l) => `紅隊球袋 ${r} 顆球，藍隊球袋 ${b} 顆，${l}少幾顆？`,
  },
];

const ALL_STAGE2_COMPARE_PAIRS: ReadonlyArray<[number, number]> = (() => {
  const list: Array<[number, number]> = [];
  for (let high = 3; high <= 10; high += 1) {
    for (let low = 1; low < high; low += 1) {
      list.push([high, low]);
    }
  }
  return list;
})();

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
  const pairs = pickWithCooldown(
    'u8-s2-compare-pairs',
    ALL_STAGE2_COMPARE_PAIRS,
    4,
    ([h, l]) => `${h}-${l}`,
    rng,
  );
  const skins = pickWithCooldown('u8-s2-skins', STAGE2_COMPARE_SKINS, 4, (s) => s.id, rng);

  return askTypes.map((askType, idx) => {
    const [high, low] = pairs[idx];
    const redHigher = idx % 2 === 0;
    const redCount = redHigher ? high : low;
    const blueCount = redHigher ? low : high;
    const skin = skins[idx];

    const promptText =
      askType === 'more'
        ? skin.formatMore(redCount, blueCount, redHigher ? '紅隊' : '藍隊')
        : skin.formatLess(redCount, blueCount, redHigher ? '藍隊' : '紅隊');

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

const ZERO_OPERANDS = [2, 3, 4, 5, 6, 7, 8, 9] as const;

const ALL_STAGE3_SUB_PAIRS: ReadonlyArray<[number, number]> = (() => {
  const list: Array<[number, number]> = [];
  for (let a = 4; a <= 10; a += 1) {
    for (let b = 1; b < a; b += 1) {
      list.push([a, b]);
    }
  }
  return list;
})();

const STAGE3_MINUS_ZERO_SKINS: ReadonlyArray<{ id: string; format: (a: number) => string }> = [
  { id: 's3-z-garage', format: (a) => `車庫有 ${a} 台賽車，開走 0 台，哪條算式才對？` },
  { id: 's3-z-grid', format: (a) => `起跑格有 ${a} 台賽車，出發 0 台，哪條算式才對？` },
  { id: 's3-z-pit', format: (a) => `維修站停了 ${a} 台車，開走 0 台，哪條算式才對？` },
  { id: 's3-z-train', format: (a) => `月台有 ${a} 節火車，開走 0 節，哪條算式才對？` },
  { id: 's3-z-sprint', format: (a) => `賽道有 ${a} 台賽車，進站 0 台，哪條算式才對？` },
  { id: 's3-z-supply', format: (a) => `補給站有 ${a} 台車，派出 0 台，哪條算式才對？` },
];

const STAGE3_MINUS_SELF_SKINS: ReadonlyArray<{ id: string; format: (a: number) => string }> = [
  { id: 's3-s-ball', format: (a) => `球袋有 ${a} 顆棒球，拿走 ${a} 顆，哪條算式才對？` },
  { id: 's3-s-sticker', format: (a) => `桌上有 ${a} 張恐龍貼紙，分送 ${a} 張，哪條算式才對？` },
  { id: 's3-s-cargo', format: (a) => `火車車廂有 ${a} 箱貨，卸下 ${a} 箱，哪條算式才對？` },
  { id: 's3-s-tire', format: (a) => `換胎區有 ${a} 顆輪胎，裝走 ${a} 顆，哪條算式才對？` },
  { id: 's3-s-glove', format: (a) => `架上有 ${a} 隻手套，借走 ${a} 隻，哪條算式才對？` },
  { id: 's3-s-bat', format: (a) => `球架有 ${a} 支球棒，拿走 ${a} 支，哪條算式才對？` },
];

const STAGE3_TAKE_AWAY_SKINS: ReadonlyArray<{ id: string; format: (a: number, b: number) => string }> = [
  { id: 's3-t-pit', format: (a, b) => `F1 維修站有 ${a} 顆輪胎，換掉 ${b} 顆，怎麼列算式？` },
  { id: 's3-t-grid', format: (a, b) => `起跑格停了 ${a} 台賽車，開走 ${b} 台，怎麼列算式？` },
  { id: 's3-t-sticker', format: (a, b) => `小恐龍有 ${a} 張貼紙，分享 ${b} 張，怎麼列算式？` },
  { id: 's3-t-train', format: (a, b) => `火車車廂載 ${a} 箱貨，卸下 ${b} 箱，怎麼列算式？` },
  { id: 's3-t-glove', format: (a, b) => `球袋有 ${a} 隻手套，借出 ${b} 隻，怎麼列算式？` },
  { id: 's3-t-ball', format: (a, b) => `棒球籃有 ${a} 顆安打球，拿走 ${b} 顆，怎麼列算式？` },
];

const STAGE3_COMPARE_SKINS: ReadonlyArray<{ id: string; format: (h: number, l: number) => string }> = [
  { id: 's3-c-hits', format: (h, l) => `紅隊 ${h} 支安打，藍隊 ${l} 支，紅隊多幾支？` },
  { id: 's3-c-homerun', format: (h, l) => `紅隊 ${h} 支全壘打，藍隊 ${l} 支，紅隊多幾支？` },
  { id: 's3-c-grid', format: (h, l) => `紅隊起跑格 ${h} 台車，藍隊 ${l} 台，紅隊多幾台？` },
  { id: 's3-c-glove', format: (h, l) => `紅隊 ${h} 隻手套，藍隊 ${l} 隻，紅隊多幾隻？` },
  { id: 's3-c-sticker', format: (h, l) => `紅隊 ${h} 張恐龍貼紙，藍隊 ${l} 張，紅隊多幾張？` },
  { id: 's3-c-train', format: (h, l) => `紅隊火車 ${h} 節車廂，藍隊 ${l} 節，紅隊多幾節？` },
];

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
  const [zeroA, selfA] = pickWithCooldown(
    'u8-s3-zero-nums',
    ZERO_OPERANDS,
    2,
    (n) => String(n),
    rng,
  );
  const [[takeA, takeB], [cmpHigh, cmpLow]] = pickWithCooldown(
    'u8-s3-sub-pairs',
    ALL_STAGE3_SUB_PAIRS,
    2,
    ([a, b]) => `${a}-${b}`,
    rng,
  );

  const [zeroSkin] = pickWithCooldown('u8-s3-skin-zero', STAGE3_MINUS_ZERO_SKINS, 1, (s) => s.id, rng);
  const [selfSkin] = pickWithCooldown('u8-s3-skin-self', STAGE3_MINUS_SELF_SKINS, 1, (s) => s.id, rng);
  const [takeSkin] = pickWithCooldown('u8-s3-skin-take', STAGE3_TAKE_AWAY_SKINS, 1, (s) => s.id, rng);
  const [cmpSkin] = pickWithCooldown('u8-s3-skin-cmp', STAGE3_COMPARE_SKINS, 1, (s) => s.id, rng);
  const minusZeroCarSkin = U8_MATH_STORY_SKINS.find((s) => s.supportsStage3MinusZero);

  const orderedSpecs = shuffleArray(
    [
      {
        id: `u8-s3-zero-${zeroA}`,
        scenarioKind: 'minus-zero' as const,
        left: zeroA,
        right: 0,
        answer: zeroA,
      },
      {
        id: `u8-s3-self-${selfA}`,
        scenarioKind: 'minus-self' as const,
        left: selfA,
        right: selfA,
        answer: 0,
      },
      {
        id: `u8-s3-take-${takeA}-${takeB}`,
        scenarioKind: 'take-away' as const,
        left: takeA,
        right: takeB,
        answer: takeA - takeB,
      },
      {
        id: `u8-s3-cmp-${cmpHigh}-${cmpLow}`,
        scenarioKind: 'compare' as const,
        left: cmpHigh,
        right: cmpLow,
        answer: cmpHigh - cmpLow,
      },
    ],
    rng,
  );

  return orderedSpecs.map((spec, idx) => {
    const useSoft = idx % 2 === 0;
    let promptText: string;

    if (spec.scenarioKind === 'minus-zero') {
      promptText =
        useSoft && minusZeroCarSkin?.formatStage3MinusZero
          ? minusZeroCarSkin.formatStage3MinusZero(spec.left)
          : zeroSkin.format(spec.left);
    } else if (spec.scenarioKind === 'minus-self') {
      promptText = useSoft
        ? pickG1MathStorySkin('u8', { rng }).formatStage3MinusSelf(spec.left)
        : selfSkin.format(spec.left);
    } else if (spec.scenarioKind === 'take-away') {
      promptText = useSoft
        ? pickG1MathStorySkin('u8', { rng }).formatStage3TakeAway(spec.left, spec.right)
        : takeSkin.format(spec.left, spec.right);
    } else {
      promptText = useSoft
        ? pickG1MathStorySkin('u8', { rng }).formatStage3Compare(spec.left, spec.right)
        : cmpSkin.format(spec.left, spec.right);
    }

    return {
      ...spec,
      promptText,
      options: genStage3EquationOptions(spec.left, spec.right, spec.scenarioKind, rng),
    };
  });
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

const ALL_STAGE4_ADD_PAIRS: ReadonlyArray<[number, number]> = (() => {
  const list: Array<[number, number]> = [];
  for (let a = 2; a <= 6; a += 1) {
    for (let b = 1; b <= Math.min(5, 10 - a); b += 1) {
      list.push([a, b]);
    }
  }
  return list;
})();

const STAGE4_ADD_SKINS: ReadonlyArray<{ id: string; format: (a: number, b: number) => string }> = [
  { id: 's4-a-ball', format: (a, b) => `原本有 ${a} 顆棒球，又買了 ${b} 顆，共有幾顆？` },
  { id: 's4-a-tire', format: (a, b) => `維修站原有 ${a} 顆輪胎，又買來 ${b} 顆，共有幾顆？` },
  { id: 's4-a-sticker', format: (a, b) => `原有 ${a} 張恐龍貼紙，又買來 ${b} 張，共有幾張？` },
  { id: 's4-a-glove', format: (a, b) => `球隊原有 ${a} 隻手套，又買來 ${b} 隻，共有幾隻？` },
  { id: 's4-a-train', format: (a, b) => `火車原有 ${a} 節車廂，又買來 ${b} 節，共有幾節？` },
  { id: 's4-a-bat', format: (a, b) => `架上原有 ${a} 支球棒，又買來 ${b} 支，共有幾支？` },
];

const STAGE4_TAKE_SKINS: ReadonlyArray<{ id: string; format: (a: number, b: number) => string }> = [
  { id: 's4-t-car', format: (a, b) => `起跑格有 ${a} 台賽車，開走 ${b} 台，還剩幾台？` },
  { id: 's4-t-tire', format: (a, b) => `進站換胎有 ${a} 顆輪胎，換掉 ${b} 顆，還剩幾顆？` },
  { id: 's4-t-sticker', format: (a, b) => `原有 ${a} 張恐龍貼紙，分享 ${b} 張，還剩幾張？` },
  { id: 's4-t-train', format: (a, b) => `火車車廂有 ${a} 箱貨，卸下 ${b} 箱，還剩幾箱？` },
  { id: 's4-t-bat', format: (a, b) => `球架原有 ${a} 支球棒，借走 ${b} 支，還剩幾支？` },
  { id: 's4-t-ball', format: (a, b) => `球籃原有 ${a} 顆棒球，拿走 ${b} 顆，還剩幾顆？` },
];

const STAGE4_MORE_SKINS: ReadonlyArray<{ id: string; format: (h: number, l: number) => string }> = [
  { id: 's4-m-score', format: (h, l) => `紅隊得 ${h} 分，藍隊得 ${l} 分，紅隊多幾分？` },
  { id: 's4-m-hits', format: (h, l) => `紅隊 ${h} 支安打，藍隊 ${l} 支，紅隊多幾支？` },
  { id: 's4-m-homerun', format: (h, l) => `紅隊 ${h} 支全壘打，藍隊 ${l} 支，紅隊多幾支？` },
  { id: 's4-m-glove', format: (h, l) => `紅隊有 ${h} 隻手套，藍隊 ${l} 隻，紅隊多幾隻？` },
  { id: 's4-m-sticker', format: (h, l) => `紅隊有 ${h} 張恐龍貼紙，藍隊 ${l} 張，紅隊多幾張？` },
  { id: 's4-m-grid', format: (h, l) => `紅隊起跑格 ${h} 台車，藍隊 ${l} 台，紅隊多幾台？` },
];

const STAGE4_LESS_SKINS: ReadonlyArray<{ id: string; format: (h: number, l: number) => string }> = [
  { id: 's4-l-tire', format: (h, l) => `F1 隊有 ${l} 顆輪胎，棒球車有 ${h} 顆，F1 隊少幾顆？` },
  { id: 's4-l-grid', format: (h, l) => `F1 隊起跑格 ${l} 台車，棒球車 ${h} 台，F1 隊少幾台？` },
  { id: 's4-l-bat', format: (h, l) => `F1 隊有 ${l} 支球棒，棒球車有 ${h} 支，F1 隊少幾支？` },
  { id: 's4-l-glove', format: (h, l) => `F1 隊有 ${l} 隻手套，棒球車有 ${h} 隻，F1 隊少幾隻？` },
  { id: 's4-l-sticker', format: (h, l) => `F1 隊 ${l} 張貼紙，棒球車 ${h} 張，F1 隊少幾張？` },
  { id: 's4-l-cargo', format: (h, l) => `F1 隊載 ${l} 箱貨，棒球車載 ${h} 箱，F1 隊少幾箱？` },
];

export function generateStage4Round(rng: Rng = Math.random): Stage4RefereeQuestion[] {
  const canonicalContexts: readonly Stage4ContextKind[] = [
    'add-to',
    'take-away',
    'compare-more',
    'compare-less',
  ];
  const order = derangedShuffle(canonicalContexts, rng);

  const [[addA, addB]] = pickWithCooldown(
    'u8-s4-add-pairs',
    ALL_STAGE4_ADD_PAIRS,
    1,
    ([a, b]) => `${a}+${b}`,
    rng,
  );
  const [takePair, morePair, lessPair] = pickWithCooldown(
    'u8-s4-sub-pairs',
    ALL_STAGE3_SUB_PAIRS,
    3,
    ([a, b]) => `${a}-${b}`,
    rng,
  );

  const [addSkin] = pickWithCooldown('u8-s4-skin-add', STAGE4_ADD_SKINS, 1, (s) => s.id, rng);
  const [takeSkin] = pickWithCooldown('u8-s4-skin-take', STAGE4_TAKE_SKINS, 1, (s) => s.id, rng);
  const [moreSkin] = pickWithCooldown('u8-s4-skin-more', STAGE4_MORE_SKINS, 1, (s) => s.id, rng);
  const [lessSkin] = pickWithCooldown('u8-s4-skin-less', STAGE4_LESS_SKINS, 1, (s) => s.id, rng);

  const compatibleIndices = order
    .map((ctx, i) => (ctx !== 'compare-less' ? i : -1))
    .filter((i) => i >= 0);
  const softSlotSet = new Set<number>([compatibleIndices[0], compatibleIndices[2]]);

  return order.map((ctx, idx) => {
    const useSoft = softSlotSet.has(idx);
    if (ctx === 'add-to') {
      const a = addA;
      const b = addB;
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
        promptText: useSoft
          ? pickG1MathStorySkin('u8', { rng }).formatStage4AddTo(a, b)
          : addSkin.format(a, b),
        options,
      };
    }

    if (ctx === 'take-away') {
      const [a, b] = takePair;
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
        promptText: useSoft
          ? pickG1MathStorySkin('u8', { rng }).formatStage4TakeAway(a, b)
          : takeSkin.format(a, b),
        options,
      };
    }

    if (ctx === 'compare-more') {
      const [high, low] = morePair;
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
        promptText: useSoft
          ? pickG1MathStorySkin('u8', { rng }).formatStage4CompareMore(high, low)
          : moreSkin.format(high, low),
        options,
      };
    }

    // compare-less
    const [high, low] = lessPair;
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
      promptText: lessSkin.format(high, low),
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
  templateId: string;
  promptText: string;
  visualKind: 'compare' | 'compare-less' | 'minus-zero' | 'minus-self' | 'take-away' | 'add-to';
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
  setId: string;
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

const BOARD_NAMES = [
  '紅隊計分板',
  '藍隊計分板',
  'F1 計分板',
  '極速計分板',
  '安打計分板',
  '起跑計分板',
] as const;

const U8_QUADRANTS: readonly ScoreboardCandidate['quadrant'][] = [
  'add-low',
  'add-high',
  'sub-low',
  'sub-high',
] as const;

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
  const names = pickWithCooldown('u8-s5-2q-names', BOARD_NAMES, 4, (n) => n, rng);
  const [[al1, al2]] = pickWithCooldown(
    'u8-s5-2q-al',
    ADD_LOW_POOL,
    1,
    ([a, b]) => `${a}+${b}`,
    rng,
  );
  const [[ah1, ah2]] = pickWithCooldown(
    'u8-s5-2q-ah',
    ADD_HIGH_POOL,
    1,
    ([a, b]) => `${a}+${b}`,
    rng,
  );
  const [[sl1, sl2]] = pickWithCooldown(
    'u8-s5-2q-sl',
    SUB_LOW_POOL,
    1,
    ([a, b]) => `${a}-${b}`,
    rng,
  );
  const [[sh1, sh2]] = pickWithCooldown(
    'u8-s5-2q-sh',
    SUB_HIGH_POOL,
    1,
    ([a, b]) => `${a}-${b}`,
    rng,
  );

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
  const [targetQuadrant] = pickWithCooldown('u8-s5-2q-target', U8_QUADRANTS, 1, (q) => q, rng);
  const target = candidates.find((c) => c.quadrant === targetQuadrant) ?? candidates[0];

  return {
    kind: 'two-question-guess',
    id: `u8-s5-2q-${target.id}-${target.left}-${target.right}`,
    promptText: '猜猜哪張計分板是答案？問裁判兩題找出它！',
    candidates,
    targetId: target.id,
  };
}

export interface U8SillyTemplateSpec {
  id: string;
  build: (rng: Rng) => {
    visualKind: U8SillyAssistantChallenge['visualKind'];
    leftCount: number;
    rightCount: number;
    evidenceCaption: string;
    trueStatement: string;
    sillyStatement: string;
    misconception: Unit08MisconceptionCode;
    wrongHint: string;
  };
}

/** 8 distinct Grade-1 Subtraction & Add/Sub misconception templates (cooldown guarantees 8 consecutive plays with 0 repeats). */
export const U8_STAGE5_SILLY_TEMPLATES: readonly U8SillyTemplateSpec[] = [
  {
    id: 'u8-silly-compare-more-add',
    build: (rng) => {
      const [h, l] = pickRandom(
        [
          [6, 2],
          [7, 2],
          [6, 3],
          [7, 3],
          [5, 2],
          [5, 3],
          [8, 2],
        ] as const,
        rng,
      );
      return {
        visualKind: 'compare',
        leftCount: h,
        rightCount: l,
        evidenceCaption: `紅球 ${h} 顆、藍球 ${l} 顆`,
        trueStatement: `紅球比藍球多，算 ${h} - ${l} = ${h - l}`,
        sillyStatement: `看到多要用加，算 ${h} + ${l} = ${h + l}`,
        misconception: 'keyword_more_add',
        wrongHint: '這張牌說得對喔！比一比多幾顆要用減法。',
      };
    },
  },
  {
    id: 'u8-silly-minus-zero',
    build: (rng) => {
      const a = pickRandom([3, 4, 5, 6, 7, 8, 9] as const, rng);
      return {
        visualKind: 'minus-zero',
        leftCount: a,
        rightCount: 0,
        evidenceCaption: `原有 ${a} 台賽車，開走 0 台`,
        trueStatement: `一台都沒開走，算 ${a} - 0 = ${a}`,
        sillyStatement: `減 0 會變 0，算 ${a} - 0 = 0`,
        misconception: 'sub_zero_trap',
        wrongHint: '這張牌說得對喔！沒開走車子就還在。',
      };
    },
  },
  {
    id: 'u8-silly-minus-self',
    build: (rng) => {
      const a = pickRandom([3, 4, 5, 6, 7, 8, 9] as const, rng);
      return {
        visualKind: 'minus-self',
        leftCount: a,
        rightCount: a,
        evidenceCaption: `原有 ${a} 顆球，拿走 ${a} 顆`,
        trueStatement: `全部拿光了，算 ${a} - ${a} = 0`,
        sillyStatement: `全部拿光了，算 ${a} - ${a} = ${a}`,
        misconception: 'sub_zero_trap',
        wrongHint: '這張牌說得對喔！全部拿走就會剩 0。',
      };
    },
  },
  {
    id: 'u8-silly-take-away-add',
    build: (rng) => {
      const [a, b] = pickRandom(
        [
          [6, 2],
          [7, 3],
          [5, 2],
          [6, 3],
          [7, 2],
          [8, 2],
        ] as const,
        rng,
      );
      return {
        visualKind: 'take-away',
        leftCount: a,
        rightCount: b,
        evidenceCaption: `原有 ${a} 台車，開走 ${b} 台`,
        trueStatement: `開走變少了，算 ${a} - ${b} = ${a - b}`,
        sillyStatement: `開走用加法，算 ${a} + ${b} = ${a + b}`,
        misconception: 'wrong_op_add_sub',
        wrongHint: '這張牌說得對喔！東西變少要用減法。',
      };
    },
  },
  {
    id: 'u8-silly-reverse-operands',
    build: (rng) => {
      const [h, l] = pickRandom(
        [
          [8, 3],
          [9, 4],
          [7, 2],
          [8, 2],
          [9, 3],
        ] as const,
        rng,
      );
      return {
        visualKind: 'compare',
        leftCount: h,
        rightCount: l,
        evidenceCaption: `紅隊 ${h} 支安打、藍隊 ${l} 支安打`,
        trueStatement: `大數寫前面減小數，算 ${h} - ${l} = ${h - l}`,
        sillyStatement: `小數寫前面減大數，算成 ${l} - ${h} 才對`,
        misconception: 'story_order_mix',
        wrongHint: '這張牌說得對喔！減法要從比較大的數開始減。',
      };
    },
  },
  {
    id: 'u8-silly-remain-count-off',
    build: (rng) => {
      const [a, b] = pickRandom(
        [
          [8, 3],
          [9, 4],
          [7, 3],
          [10, 4],
          [8, 2],
        ] as const,
        rng,
      );
      const ans = a - b;
      return {
        visualKind: 'take-away',
        leftCount: a,
        rightCount: b,
        evidenceCaption: `原有 ${a} 張恐龍貼紙，分享 ${b} 張`,
        trueStatement: `數一數還剩幾張，算 ${a} - ${b} = ${ans}`,
        sillyStatement: `多數了一張，算 ${a} - ${b} = ${ans + 1}`,
        misconception: 'count_off_by_one',
        wrongHint: '這張牌說得對喔！再指著圖慢慢數一次剩幾個。',
      };
    },
  },
  {
    id: 'u8-silly-compare-less-add',
    build: (rng) => {
      const [h, l] = pickRandom(
        [
          [7, 3],
          [6, 2],
          [8, 2],
          [6, 3],
          [7, 2],
        ] as const,
        rng,
      );
      return {
        visualKind: 'compare-less',
        leftCount: h,
        rightCount: l,
        evidenceCaption: `棒球車 ${h} 顆輪胎、F1 隊 ${l} 顆`,
        trueStatement: `比一比少幾顆，算 ${h} - ${l} = ${h - l}`,
        sillyStatement: `看到比一比要用加，算 ${h} + ${l} = ${h + l}`,
        misconception: 'keyword_more_add',
        wrongHint: '這張牌說得對喔！比少幾顆一樣要用減法。',
      };
    },
  },
  {
    id: 'u8-silly-add-to-sub',
    build: (rng) => {
      const [a, b] = pickRandom(
        [
          [5, 3],
          [6, 3],
          [4, 3],
          [5, 4],
          [6, 2],
        ] as const,
        rng,
      );
      return {
        visualKind: 'add-to',
        leftCount: a,
        rightCount: b,
        evidenceCaption: `原本 ${a} 顆棒球，又買來 ${b} 顆`,
        trueStatement: `棒球變多了要用加，算 ${a} + ${b} = ${a + b}`,
        sillyStatement: `又買來變多用減法，算 ${a} - ${b} = ${a - b}`,
        misconception: 'wrong_op_add_sub',
        wrongHint: '這張牌說得對喔！又買來變多要用加法。',
      };
    },
  },
] as const;

export function generateU8SillyAssistantChallenge(
  rng: Rng = Math.random,
): U8SillyAssistantChallenge {
  const [template] = pickWithCooldown(
    'u8-s5-silly',
    U8_STAGE5_SILLY_TEMPLATES,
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
    id: `u8-s5-silly-${template.id}-${built.leftCount}-${built.rightCount}`,
    templateId: template.id,
    promptText: '有一張計分牌說錯了！請幫裁判抓出它。',
    visualKind: built.visualKind,
    leftCount: built.leftCount,
    rightCount: built.rightCount,
    evidenceCaption: built.evidenceCaption,
    cards: [
      {
        id: 'card-a',
        neutralTag: '計分牌 A',
        statement: first.statement,
        isSilly: first.isSilly,
        misconceptionOnWrong: built.misconception,
        wrongHint: built.wrongHint,
      },
      {
        id: 'card-b',
        neutralTag: '計分牌 B',
        statement: second.statement,
        isSilly: second.isSilly,
        misconceptionOnWrong: built.misconception,
        wrongHint: built.wrongHint,
      },
    ],
  };
}

export interface U8OrderStorySet {
  id: string;
  theme: 'f1' | 'baseball';
  promptText: string;
  steps: readonly [Omit<U8StoryStep, 'id'>, Omit<U8StoryStep, 'id'>, Omit<U8StoryStep, 'id'>];
}

/** 6 distinct 3-step story sets (cooldown guarantees 6 consecutive plays with 0 repeats). */
export const U8_STAGE5_ORDER_SETS: readonly U8OrderStorySet[] = [
  {
    id: 'u8-order-f1-pit',
    theme: 'f1',
    promptText: '照「原本 ➔ 變化 ➔ 最後」排好比賽故事！',
    steps: [
      { orderIndex: 0, beatKind: 'start', theme: 'f1', countA: 8, label: '原本車庫有 8 台賽車' },
      { orderIndex: 1, beatKind: 'change', theme: 'f1', countA: 3, label: '後來開走了 3 台賽車' },
      { orderIndex: 2, beatKind: 'end', theme: 'f1', countA: 5, label: '最後還剩 5 台賽車' },
    ],
  },
  {
    id: 'u8-order-baseball-take',
    theme: 'baseball',
    promptText: '照「原本 ➔ 變化 ➔ 最後」排好棒球故事！',
    steps: [
      { orderIndex: 0, beatKind: 'start', theme: 'baseball', countA: 9, label: '原本球籃有 9 顆棒球' },
      { orderIndex: 1, beatKind: 'change', theme: 'baseball', countA: 4, label: '後來拿走了 4 顆棒球' },
      { orderIndex: 2, beatKind: 'end', theme: 'baseball', countA: 5, label: '最後還剩 5 顆棒球' },
    ],
  },
  {
    id: 'u8-order-baseball-buy',
    theme: 'baseball',
    promptText: '照「原本 ➔ 變化 ➔ 最後」排好紅隊故事！',
    steps: [
      { orderIndex: 0, beatKind: 'start', theme: 'baseball', countA: 4, label: '原本紅隊有 4 顆球' },
      { orderIndex: 1, beatKind: 'change', theme: 'baseball', countA: 3, label: '後來又買了 3 顆球' },
      { orderIndex: 2, beatKind: 'end', theme: 'baseball', countA: 7, label: '最後共有 7 顆棒球' },
    ],
  },
  {
    id: 'u8-order-tire-all',
    theme: 'f1',
    promptText: '照「原本 ➔ 變化 ➔ 最後」排好換胎故事！',
    steps: [
      { orderIndex: 0, beatKind: 'start', theme: 'f1', countA: 6, label: '原本架上有 6 顆輪胎' },
      { orderIndex: 1, beatKind: 'change', theme: 'f1', countA: 6, label: '後來換掉了 6 顆輪胎' },
      { orderIndex: 2, beatKind: 'end', theme: 'f1', countA: 0, label: '最後還剩 0 顆輪胎' },
    ],
  },
  {
    id: 'u8-order-grid-add',
    theme: 'f1',
    promptText: '照「原本 ➔ 變化 ➔ 最後」排好賽道故事！',
    steps: [
      { orderIndex: 0, beatKind: 'start', theme: 'f1', countA: 5, label: '原本賽道有 5 台賽車' },
      { orderIndex: 1, beatKind: 'change', theme: 'f1', countA: 4, label: '後來又開來 4 台賽車' },
      { orderIndex: 2, beatKind: 'end', theme: 'f1', countA: 9, label: '最後共有 9 台賽車' },
    ],
  },
  {
    id: 'u8-order-glove-zero',
    theme: 'baseball',
    promptText: '照「原本 ➔ 變化 ➔ 最後」排好手套故事！',
    steps: [
      { orderIndex: 0, beatKind: 'start', theme: 'baseball', countA: 7, label: '原本架上有 7 隻手套' },
      { orderIndex: 1, beatKind: 'change', theme: 'baseball', countA: 0, label: '後來借出了 0 隻手套' },
      { orderIndex: 2, beatKind: 'end', theme: 'baseball', countA: 7, label: '最後還剩 7 隻手套' },
    ],
  },
] as const;

export function generateU8ThreeStepOrderChallenge(
  rng: Rng = Math.random,
): U8ThreeStepOrderChallenge {
  const [chosen] = pickWithCooldown(
    'u8-s5-order',
    U8_STAGE5_ORDER_SETS,
    1,
    (set) => set.id,
    rng,
  );
  const withIds: U8StoryStep[] = chosen.steps.map((s) => ({
    ...s,
    id: `u8-story-${chosen.id}-${s.orderIndex}`,
  }));
  const shuffled = derangedShuffle(withIds, rng);

  return {
    kind: 'three-step-order',
    id: `u8-s5-order-${chosen.id}`,
    setId: chosen.id,
    promptText: chosen.promptText,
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
