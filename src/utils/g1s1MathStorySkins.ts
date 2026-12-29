/**
 * Pure TypeScript 16-theme soft story skin pool for Nanyi Grade 1 Sem 1 Math (U6–U9).
 * ZERO React dependencies. ZERO commercial trademarks. ZERO new localStorage keys.
 *
 * Storage isolation:
 * - Exclusively reuses `pickWithCooldown` (`src/utils/recentQuestionPool.ts`) under dedicated
 *   namespaces `skin:g1s1:math:u6..u9` inside the existing `g1_learning_lab_recent_pool_v1` key.
 * - Includes an explicit adjacent non-repeat guard so consecutive draws within the same unit
 *   NEVER repeat the immediately preceding skin.
 */

import { getRecentPoolIds, pickWithCooldown, type PoolRng } from './recentQuestionPool';

export type G1MathUnitId = 'u6' | 'u7' | 'u8' | 'u9';

export type U7SkinRampSolidKind = 'ball' | 'can' | 'cube' | 'box';
export type U7SkinStampSolidKind = 'cube' | 'box' | 'can' | 'roof';
export type U7SkinPlaneShapeKind = 'square' | 'rectangle' | 'triangle' | 'circle';
export type U9SkinDayPeriod = 'morning' | 'noon' | 'afternoon' | 'evening';

export interface G1MathStorySkinBase {
  readonly id: string;
  readonly unit: G1MathUnitId;
  /** Zero-trademark original Grade-1 friendly theme name */
  readonly themeName: string;
  /** Concise setting prefix */
  readonly shortPlace: string;
  /** Canonical template string (with `{a}`, `{b}`, or `{time}` placeholders when parameterized) */
  readonly samplePrompt: string;
  /** Worst-case rendered prompt preview at max Grade-1 values (`10` / `12 點半`) */
  readonly maxPromptPreview: string;
}

export interface U6MathStorySkin extends G1MathStorySkinBase {
  readonly unit: 'u6';
  /** Canonical text-only word problem from the 16-theme spec */
  readonly formatWordProblem: (a: number, b: number) => string;
  /** Visual-safe formatters aligned 100% with U6 DinoEggTenFrame / DinoNestScenarioCard (綠蛋/橘蛋/顆) */
  readonly formatCombine: (a: number, b: number) => string;
  readonly formatAddTo: (a: number, b: number) => string;
  readonly formatPlusZero: (a: number) => string;
  readonly formatZeroPlus: (b: number) => string;
  readonly formatEquationCombine: (a: number, b: number) => string;
  readonly formatEquationAddTo: (a: number, b: number) => string;
  readonly formatEquationPlusZero: (a: number) => string;
  readonly formatEquationZeroPlus: (b: number) => string;
  readonly formatCommutative: (a: number, b: number) => string;
  readonly formatMakeTen: (initial: number) => string;
}

export interface U7MathStorySkin extends G1MathStorySkinBase {
  readonly unit: 'u7';
  /** Stage 1 (ShapeRampAndStackLab): mission framing + exact roll/stack physics clue */
  readonly formatStage1RollStack: (solid: U7SkinRampSolidKind) => string;
  /** Stage 2 (StampPadVisual): mission framing matched 100% to displayed 3D solid */
  readonly formatStage2Stamp: (solid: U7SkinStampSolidKind, solidLabel: string) => string;
  /** Stage 3 (RotatedShapeVisual): rotated non-circle vs unrotated circle (zero shape-name spoiler) */
  readonly formatStage3Rotated: (shape: U7SkinPlaneShapeKind, angleDeg: number) => string;
  /** Stage 4 classify (ClassifyPilesBoard): mission framing for dual-criterion piles */
  readonly formatStage4Classify: () => string;
}

export interface U8MathStorySkin extends G1MathStorySkinBase {
  readonly unit: 'u8';
  /** Canonical text-only word problem from the 16-theme spec */
  readonly formatWordProblem: (a: number, b: number) => string;
  /** True ONLY when compatible with F1PitTakeAwayBoard car SVG + `台` unit */
  readonly supportsStage1Car: boolean;
  readonly formatStage1Car?: (
    a: number,
    b: number,
    variant: 'general' | 'minus-zero' | 'minus-self',
  ) => string;
  /** True ONLY when compatible with ScenarioPicture minus-zero caption「一台都沒有開走喔！」 */
  readonly supportsStage3MinusZero: boolean;
  readonly formatStage3MinusZero?: (a: number) => string;
  /** Stage 3 minus-self (ScenarioPicture abstract dots +「全部都拿走光光囉！」) */
  readonly formatStage3MinusSelf: (a: number) => string;
  /** Stage 3 take-away (ScenarioPicture abstract dots +「原本 a 個，畫掉 b 個」) */
  readonly formatStage3TakeAway: (a: number, b: number) => string;
  /** Stage 3 compare (ScenarioPicture abstract Red vs Blue dots) */
  readonly formatStage3Compare: (high: number, low: number) => string;
  /** Stage 4 add-to (ScenarioPicture abstract dots +「原本有 ➔ 又買來」) */
  readonly formatStage4AddTo: (a: number, b: number) => string;
  /** Stage 4 take-away (ScenarioPicture abstract dots +「原本 a 個，畫掉 b 個」) */
  readonly formatStage4TakeAway: (a: number, b: number) => string;
  /** Stage 4 compare-more (ScenarioPicture abstract Red vs Blue dots) */
  readonly formatStage4CompareMore: (high: number, low: number) => string;
}

export interface U9Stage4ActivitySkin {
  readonly id: string;
  readonly period: U9SkinDayPeriod;
  readonly periodLabel: string;
  readonly hour: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  readonly minute: 0 | 30;
  readonly activityName: string;
  readonly promptText: string;
  readonly iconKey:
    | 'brush'
    | 'school'
    | 'lunch'
    | 'nap'
    | 'baseball'
    | 'homework'
    | 'dinner'
    | 'story';
  readonly shortOrderLabel: string;
  readonly minutesFromMidnight: number;
}

export interface U9MathStorySkin extends G1MathStorySkinBase {
  readonly unit: 'u9';
  /** Canonical parameterized prompt from the 16-theme spec */
  readonly formatSamplePrompt: (timeLabel: string) => string;
  /** Stage 1 read-whole-hour (InteractiveTrainClock only — strictly no `{time}` spoiler) */
  readonly stage1Prompt: string;
  /** Stage 2 interactive dialing (InteractiveTrainClock + TrainPlatformFeedback) */
  readonly formatStage2: (train: string, timeLabel: string) => string;
  /** Stage 3 half-hour reading (InteractiveTrainClock only — strictly no `{time}` spoiler) */
  readonly stage3Prompt: string;
  /** Stage 4 daily schedule activity (SkySceneBanner + activityName badge + clock) */
  readonly stage4Activity: U9Stage4ActivitySkin;
}

export type G1MathStorySkin =
  | U6MathStorySkin
  | U7MathStorySkin
  | U8MathStorySkin
  | U9MathStorySkin;

// ---------------------------------------------------------------------------
// U6: Addition within 10 (4 original zero-trademark soft themes)
// ---------------------------------------------------------------------------

export const U6_MATH_STORY_SKINS: readonly U6MathStorySkin[] = [
  {
    id: 'u6-cube-workshop',
    unit: 'u6',
    themeName: '方塊工坊',
    shortPlace: '方塊工坊',
    samplePrompt: '方塊工坊有 {a} 塊木頭，又挖到 {b} 塊，共有幾塊？',
    maxPromptPreview: '方塊工坊有 10 塊木頭，又挖到 10 塊，共有幾塊？',
    formatWordProblem: (a, b) => `方塊工坊有 ${a} 塊木頭，又挖到 ${b} 塊，共有幾塊？`,
    formatCombine: (a, b) => `方塊工坊有 ${a} 顆綠蛋、${b} 顆橘蛋，共有幾顆？`,
    formatAddTo: (a, b) => `方塊工坊有 ${a} 顆蛋，又挖到 ${b} 顆，共有幾顆？`,
    formatPlusZero: (a) => `方塊工坊有 ${a} 顆蛋，又挖 0 顆，現在有幾顆？`,
    formatZeroPlus: (b) => `方塊空巢 0 顆蛋，剛挖到 ${b} 顆，現在有幾顆？`,
    formatEquationCombine: (a, b) => `方塊工坊綠蛋 ${a} 顆、橘蛋 ${b} 顆，怎麼列式？`,
    formatEquationAddTo: (a, b) => `方塊工坊原有 ${a} 顆蛋，又挖 ${b} 顆，怎麼列式？`,
    formatEquationPlusZero: (a) => `方塊工坊有 ${a} 顆蛋，又挖 0 顆，哪條算式對？`,
    formatEquationZeroPlus: (b) => `方塊空巢 0 顆蛋，挖到 ${b} 顆，哪條算式對？`,
    formatCommutative: (a, b) => `方塊工坊哪張蛋卡跟 ${a} + ${b} 合起來一樣多？`,
    formatMakeTen: (initial) => `方塊工坊已有 ${initial} 顆蛋，再補幾顆剛好滿 10 格？`,
  },
  {
    id: 'u6-brick-city',
    unit: 'u6',
    themeName: '顆粒積木工坊',
    shortPlace: '積木桌',
    samplePrompt: '積木桌上有 {a} 顆積木，又放 {b} 顆，共有幾顆？',
    maxPromptPreview: '積木桌上有 10 顆積木，又放 10 顆，共有幾顆？',
    formatWordProblem: (a, b) => `積木桌上有 ${a} 顆積木，又放 ${b} 顆，共有幾顆？`,
    formatCombine: (a, b) => `積木桌有 ${a} 顆綠蛋、${b} 顆橘蛋，共有幾顆？`,
    formatAddTo: (a, b) => `積木桌上有 ${a} 顆蛋，又放 ${b} 顆，共有幾顆？`,
    formatPlusZero: (a) => `積木桌上有 ${a} 顆蛋，又放 0 顆，現在有幾顆？`,
    formatZeroPlus: (b) => `積木空巢 0 顆蛋，剛放進 ${b} 顆，現在有幾顆？`,
    formatEquationCombine: (a, b) => `積木桌綠蛋 ${a} 顆、橘蛋 ${b} 顆，怎麼列式？`,
    formatEquationAddTo: (a, b) => `積木桌原有 ${a} 顆蛋，又放 ${b} 顆，怎麼列式？`,
    formatEquationPlusZero: (a) => `積木桌有 ${a} 顆蛋，又放 0 顆，哪條算式對？`,
    formatEquationZeroPlus: (b) => `積木空巢 0 顆蛋，放進 ${b} 顆，哪條算式對？`,
    formatCommutative: (a, b) => `積木工坊哪張蛋卡跟 ${a} + ${b} 合起來一樣多？`,
    formatMakeTen: (initial) => `積木桌已有 ${initial} 顆蛋，再放幾顆剛好滿 10 格？`,
  },
  {
    id: 'u6-gem-arena',
    unit: 'u6',
    themeName: '星際寶石競技場',
    shortPlace: '寶石小隊',
    samplePrompt: '小隊撿到 {a} 顆寶石，又找到 {b} 顆，共有幾顆？',
    maxPromptPreview: '小隊撿到 10 顆寶石，又找到 10 顆，共有幾顆？',
    formatWordProblem: (a, b) => `小隊撿到 ${a} 顆寶石，又找到 ${b} 顆，共有幾顆？`,
    formatCombine: (a, b) => `寶石小隊撿到 ${a} 顆綠蛋、${b} 顆橘蛋，共幾顆？`,
    formatAddTo: (a, b) => `寶石小隊有 ${a} 顆蛋，又找到 ${b} 顆，共有幾顆？`,
    formatPlusZero: (a) => `寶石小隊有 ${a} 顆蛋，又找 0 顆，現在有幾顆？`,
    formatZeroPlus: (b) => `星際空巢 0 顆蛋，小隊找到 ${b} 顆，現在幾顆？`,
    formatEquationCombine: (a, b) => `寶石場綠蛋 ${a} 顆、橘蛋 ${b} 顆，怎麼列式？`,
    formatEquationAddTo: (a, b) => `寶石小隊原有 ${a} 顆蛋，又找到 ${b} 顆，怎麼列式？`,
    formatEquationPlusZero: (a) => `寶石小隊有 ${a} 顆蛋，又找 0 顆，哪條算式對？`,
    formatEquationZeroPlus: (b) => `星際空巢 0 顆蛋，找到 ${b} 顆，哪條算式對？`,
    formatCommutative: (a, b) => `寶石場哪張蛋卡跟 ${a} + ${b} 合起來一樣多？`,
    formatMakeTen: (initial) => `寶石巢已有 ${initial} 顆蛋，再找幾顆剛好滿 10 格？`,
  },
  {
    id: 'u6-mushroom-kart',
    unit: 'u6',
    themeName: '蘑菇跳台王國',
    shortPlace: '跳台賽道',
    samplePrompt: '跳台賽道有 {a} 枚金幣，又吃到 {b} 枚，共有幾枚？',
    maxPromptPreview: '跳台賽道有 10 枚金幣，又吃到 10 枚，共有幾枚？',
    formatWordProblem: (a, b) => `跳台賽道有 ${a} 枚金幣，又吃到 ${b} 枚，共有幾枚？`,
    formatCombine: (a, b) => `跳台賽道有 ${a} 顆綠蛋、${b} 顆橘蛋，共有幾顆？`,
    formatAddTo: (a, b) => `蘑菇跳台有 ${a} 顆蛋，又收到 ${b} 顆，共有幾顆？`,
    formatPlusZero: (a) => `蘑菇跳台有 ${a} 顆蛋，又收 0 顆，現在有幾顆？`,
    formatZeroPlus: (b) => `跳台空巢 0 顆蛋，剛收到 ${b} 顆，現在有幾顆？`,
    formatEquationCombine: (a, b) => `跳台賽道綠蛋 ${a} 顆、橘蛋 ${b} 顆，怎麼列式？`,
    formatEquationAddTo: (a, b) => `蘑菇跳台原有 ${a} 顆蛋，又收 ${b} 顆，怎麼列式？`,
    formatEquationPlusZero: (a) => `蘑菇跳台有 ${a} 顆蛋，又收 0 顆，哪條算式對？`,
    formatEquationZeroPlus: (b) => `跳台空巢 0 顆蛋，收到 ${b} 顆，哪條算式對？`,
    formatCommutative: (a, b) => `蘑菇王國哪張蛋卡跟 ${a} + ${b} 合起來一樣多？`,
    formatMakeTen: (initial) => `跳台巢已有 ${initial} 顆蛋，再補幾顆剛好滿 10 格？`,
  },
] as const;

// ---------------------------------------------------------------------------
// U7: Shapes & Classification (4 original zero-trademark soft themes)
// ---------------------------------------------------------------------------

export const U7_MATH_STORY_SKINS: readonly U7MathStorySkin[] = [
  {
    id: 'u7-detective-house',
    unit: 'u7',
    themeName: '小小偵探事務所',
    shortPlace: '小小偵探',
    samplePrompt: '小小偵探找到這件線索，它摸起來是哪種形狀？',
    maxPromptPreview: '小小偵探找到這件線索，它摸起來是哪種形狀？',
    formatStage1RollStack: (solid) => {
      if (solid === 'ball') return '小小偵探：哪種積木圓滾滾會滾、疊不穩？';
      if (solid === 'cube') return '小小偵探：哪種積木六面平平一樣大好疊？';
      if (solid === 'can') return '小小偵探：哪種積木躺著會滾、站著疊得穩？';
      return '小小偵探：哪種積木有長平面、疊起來很穩？';
    },
    formatStage2Stamp: (_solid, solidLabel) =>
      `小小偵探把${solidLabel}壓印，會印出哪種形狀？`,
    formatStage3Rotated: (shape) =>
      shape === 'circle'
        ? '小小偵探找到沒尖角的圖，它是哪種形狀？'
        : '小小偵探找到轉斜的線索，它是哪種形狀？',
    formatStage4Classify: () => '小小偵探：這幾堆精靈卡是照什麼分堆？',
  },
  {
    id: 'u7-dino-camp',
    unit: 'u7',
    themeName: '化石挖掘營',
    shortPlace: '化石營',
    samplePrompt: '化石營印出這個圖案框，它叫什麼形狀？',
    maxPromptPreview: '化石營印出這個圖案框，它叫什麼形狀？',
    formatStage1RollStack: (solid) => {
      if (solid === 'ball') return '化石營測積木：哪種沒平平的面、會滾走？';
      if (solid === 'cube') return '化石營測積木：哪種六面平平一樣大好疊？';
      if (solid === 'can') return '化石營測積木：哪種躺著會滾、站著疊得穩？';
      return '化石營測積木：哪種有長平面、不滾疊得穩？';
    },
    formatStage2Stamp: (_solid, solidLabel) =>
      `化石營把${solidLabel}壓印，印出的是哪種形狀？`,
    formatStage3Rotated: (shape) =>
      shape === 'circle'
        ? '化石營印出彎彎沒尖角，它叫什麼形狀？'
        : '化石營印出這個圖案框，它叫什麼形狀？',
    formatStage4Classify: () => '化石營排好這幾堆精靈卡，照什麼分類？',
  },
  {
    id: 'u7-mecha-dock',
    unit: 'u7',
    themeName: '星際機甲整備塢',
    shortPlace: '機甲整備塢',
    samplePrompt: '機甲整備塢的零件轉斜了，它還是什麼形狀？',
    maxPromptPreview: '機甲整備塢的零件轉斜了，它還是什麼形狀？',
    formatStage1RollStack: (solid) => {
      if (solid === 'ball') return '機甲整備塢：哪種積木圓滾滾會滾疊不穩？';
      if (solid === 'cube') return '機甲整備塢：哪種積木六面平一樣大好疊？';
      if (solid === 'can') return '機甲整備塢：哪種積木躺著滾、站著疊得穩？';
      return '機甲整備塢：哪種積木有長平面、疊得穩？';
    },
    formatStage2Stamp: (_solid, solidLabel) =>
      `機甲整備塢壓印${solidLabel}，會出現哪種形狀？`,
    formatStage3Rotated: (shape) =>
      shape === 'circle'
        ? '機甲整備塢沒尖角的零件，叫什麼形狀？'
        : '機甲整備塢的零件轉斜了，它還是什麼形狀？',
    formatStage4Classify: () => '機甲整備塢的精靈卡，是照哪種規則分堆？',
  },
  {
    id: 'u7-space-sea',
    unit: 'u7',
    themeName: '火星基地與海研號',
    shortPlace: '海研號',
    samplePrompt: '海研號搬運箱平平的面，可以蓋出哪個圖形？',
    maxPromptPreview: '海研號搬運箱平平的面，可以蓋出哪個圖形？',
    formatStage1RollStack: (solid) => {
      if (solid === 'ball') return '海研號搬積木：哪種放斜坡會滾、疊不穩？';
      if (solid === 'cube') return '海研號搬積木：哪種六面平平一樣大好疊？';
      if (solid === 'can') return '海研號搬積木：哪種躺著會滾、站著好疊？';
      return '海研號搬積木：哪種有長平面、不滾疊得穩？';
    },
    formatStage2Stamp: (solid, solidLabel) =>
      solid === 'cube' || solid === 'box'
        ? '海研號搬運箱平平的面，可以蓋出哪個圖形？'
        : `海研號把${solidLabel}平壓，可以蓋出哪個圖形？`,
    formatStage3Rotated: (shape) =>
      shape === 'circle'
        ? '海研號掃到彎彎沒尖角的圖，是哪個圖形？'
        : '海研號掃描到轉斜的圖案，它還是哪個圖形？',
    formatStage4Classify: () => '海研號整理好精靈卡，是照什麼分在一起？',
  },
] as const;

// ---------------------------------------------------------------------------
// U8: Subtraction & Add/Sub Application (4 original zero-trademark soft themes)
// ---------------------------------------------------------------------------

export const U8_MATH_STORY_SKINS: readonly U8MathStorySkin[] = [
  {
    id: 'u8-mini-car-city',
    unit: 'u8',
    themeName: '迷你合金車城',
    shortPlace: '合金車城',
    samplePrompt: '合金車城停了 {a} 台小車，開走 {b} 台，還剩幾台？',
    maxPromptPreview: '合金車城停了 10 台小車，開走 10 台，還剩幾台？',
    formatWordProblem: (a, b) => `合金車城停了 ${a} 台小車，開走 ${b} 台，還剩幾台？`,
    supportsStage1Car: true,
    formatStage1Car: (a, b, variant) => {
      if (variant === 'minus-zero') return `合金車城停了 ${a} 台車，開走 0 台，還剩幾台？`;
      if (variant === 'minus-self') return `合金車城有 ${a} 台車，全部 ${a} 台開走，剩幾台？`;
      return `合金車城停了 ${a} 台車，開走 ${b} 台，還剩幾台？`;
    },
    supportsStage3MinusZero: true,
    formatStage3MinusZero: (a) => `合金車城停 ${a} 台車，開走 0 台，哪條算式對？`,
    formatStage3MinusSelf: (a) => `合金車城有 ${a} 台車，拿走 ${a} 台，哪條算式對？`,
    formatStage3TakeAway: (a, b) => `合金車城停 ${a} 台車，開走 ${b} 台，怎麼列式？`,
    formatStage3Compare: (h, l) => `車城紅隊 ${h} 台小車，藍隊 ${l} 台，紅隊多幾台？`,
    formatStage4AddTo: (a, b) => `合金車城原有 ${a} 台車，又買來 ${b} 台，共幾台？`,
    formatStage4TakeAway: (a, b) => `合金車城停了 ${a} 台車，開走 ${b} 台，還剩幾台？`,
    formatStage4CompareMore: (h, l) => `車城紅隊 ${h} 台小車，藍隊 ${l} 台，紅隊多幾台？`,
  },
  {
    id: 'u8-railway-station',
    unit: 'u8',
    themeName: '環島小火車調度站',
    shortPlace: '山海車站',
    samplePrompt: '山海車站有 {a} 節車廂，開走 {b} 節，還剩幾節？',
    maxPromptPreview: '山海車站有 10 節車廂，開走 10 節，還剩幾節？',
    formatWordProblem: (a, b) => `山海車站有 ${a} 節車廂，開走 ${b} 節，還剩幾節？`,
    supportsStage1Car: false,
    supportsStage3MinusZero: false,
    formatStage3MinusSelf: (a) => `山海車站 ${a} 節車廂，開走 ${a} 節，哪條算式對？`,
    formatStage3TakeAway: (a, b) => `山海車站有 ${a} 節車廂，開走 ${b} 節，怎麼列式？`,
    formatStage3Compare: (h, l) => `車站紅隊 ${h} 節車廂，藍隊 ${l} 節，紅隊多幾節？`,
    formatStage4AddTo: (a, b) => `車站原有 ${a} 節車廂，又買來 ${b} 節，共有幾節？`,
    formatStage4TakeAway: (a, b) => `山海車站有 ${a} 節車廂，開走 ${b} 節，還剩幾節？`,
    formatStage4CompareMore: (h, l) => `車站紅隊 ${h} 節車廂，藍隊 ${l} 節，紅隊多幾節？`,
  },
  {
    id: 'u8-card-tower',
    unit: 'u8',
    themeName: '聖水卡牌塔防',
    shortPlace: '小隊長',
    samplePrompt: '小隊長有 {a} 滴能量，用掉 {b} 滴出牌，還剩幾滴？',
    maxPromptPreview: '小隊長有 10 滴能量，用掉 10 滴出牌，還剩幾滴？',
    formatWordProblem: (a, b) => `小隊長有 ${a} 滴能量，用掉 ${b} 滴出牌，還剩幾滴？`,
    supportsStage1Car: false,
    supportsStage3MinusZero: false,
    formatStage3MinusSelf: (a) => `小隊長 ${a} 張能量卡，拿走 ${a} 張，哪條算式對？`,
    formatStage3TakeAway: (a, b) => `小隊長有 ${a} 滴能量，用掉 ${b} 滴，怎麼列式？`,
    formatStage3Compare: (h, l) => `塔防紅隊 ${h} 滴能量，藍隊 ${l} 滴，紅隊多幾滴？`,
    formatStage4AddTo: (a, b) => `小隊長有 ${a} 張能量卡，又買來 ${b} 張，共幾張？`,
    formatStage4TakeAway: (a, b) => `小隊長有 ${a} 滴能量，用掉 ${b} 滴，還剩幾滴？`,
    formatStage4CompareMore: (h, l) => `塔防紅隊 ${h} 滴能量，藍隊 ${l} 滴，紅隊多幾滴？`,
  },
  {
    id: 'u8-volleyball-club',
    unit: 'u8',
    themeName: '熱血排球社',
    shortPlace: '排球社',
    samplePrompt: '排球社紅隊有 {a} 顆球，藍隊 {b} 顆，紅隊多幾顆？',
    maxPromptPreview: '排球社紅隊有 10 顆球，藍隊 9 顆，紅隊多幾顆？',
    formatWordProblem: (a, b) => `排球社紅隊有 ${a} 顆球，藍隊 ${b} 顆，紅隊多幾顆？`,
    supportsStage1Car: false,
    supportsStage3MinusZero: false,
    formatStage3MinusSelf: (a) => `排球社有 ${a} 顆球，拿走 ${a} 顆，哪條算式對？`,
    formatStage3TakeAway: (a, b) => `排球社有 ${a} 顆排球，借走 ${b} 顆，怎麼列式？`,
    formatStage3Compare: (h, l) => `排球社紅隊 ${h} 顆球，藍隊 ${l} 顆，紅隊多幾顆？`,
    formatStage4AddTo: (a, b) => `排球社原有 ${a} 顆球，又買來 ${b} 顆，共有幾顆？`,
    formatStage4TakeAway: (a, b) => `排球社有 ${a} 顆排球，借走 ${b} 顆，還剩幾顆？`,
    formatStage4CompareMore: (h, l) => `排球社紅隊 ${h} 顆球，藍隊 ${l} 顆，紅隊多幾顆？`,
  },
] as const;

// ---------------------------------------------------------------------------
// U9: Reading Clocks (4 original zero-trademark soft themes)
// ---------------------------------------------------------------------------

export const U9_MATH_STORY_SKINS: readonly U9MathStorySkin[] = [
  {
    id: 'u9-baseball-park',
    unit: 'u9',
    themeName: '熱血棒球場',
    shortPlace: '棒球隊',
    samplePrompt: '棒球隊 {time} 開始練揮棒，時鐘是哪一個？',
    maxPromptPreview: '棒球隊 12 點半開始練揮棒，時鐘是哪一個？',
    formatSamplePrompt: (timeLabel) => `棒球隊 ${timeLabel} 開始練揮棒，時鐘是哪一個？`,
    stage1Prompt: '棒球隊準備練揮棒囉！時鐘現在是幾點鐘？',
    formatStage2: (train, timeLabel) => `${train}載棒球隊 ${timeLabel}去揮棒！請撥好鐘。`,
    stage3Prompt: '棒球隊半點練揮棒！看看短針現在是幾點？',
    stage4Activity: {
      id: 'skin-u9-evening-baseball-park',
      period: 'evening',
      periodLabel: '晚上',
      hour: 7,
      minute: 0,
      activityName: '棒球隊揮棒',
      promptText: '球場亮起星光燈！棒球隊開始練揮棒是幾點？',
      iconKey: 'baseball',
      shortOrderLabel: '晚上 7 點棒球隊揮棒',
      minutesFromMidnight: 19 * 60,
    },
  },
  {
    id: 'u9-f1-circuit',
    unit: 'u9',
    themeName: '極速賽車場',
    shortPlace: '小賽車手',
    samplePrompt: '小賽車手 {time} 出發暖胎，時鐘指哪裡？',
    maxPromptPreview: '小賽車手 12 點半出發暖胎，時鐘指哪裡？',
    formatSamplePrompt: (timeLabel) => `小賽車手 ${timeLabel} 出發暖胎，時鐘指哪裡？`,
    stage1Prompt: '小賽車手出發暖胎囉！時鐘現在是幾點鐘？',
    formatStage2: (train, timeLabel) => `${train}載賽車手 ${timeLabel}去暖胎！請撥好鐘。`,
    stage3Prompt: '小賽車手出發暖胎囉！長針指 6，現在是幾點？',
    stage4Activity: {
      id: 'skin-u9-morning-speed-circuit',
      period: 'morning',
      periodLabel: '上午',
      hour: 8,
      minute: 30,
      activityName: '賽車手暖胎',
      promptText: '早晨太陽升起！小賽車手出發暖胎是幾點？',
      iconKey: 'school',
      shortOrderLabel: '上午 8 點半賽車暖胎',
      minutesFromMidnight: 8 * 60 + 30,
    },
  },
  {
    id: 'u9-spirit-camp',
    unit: 'u9',
    themeName: '原創能量精靈營',
    shortPlace: '能量精靈',
    samplePrompt: '能量精靈 {time} 集合充電，現在是幾點？',
    maxPromptPreview: '能量精靈 12 點半集合充電，現在是幾點？',
    formatSamplePrompt: (timeLabel) => `能量精靈 ${timeLabel} 集合充電，現在是幾點？`,
    stage1Prompt: '能量精靈集合充電囉！現在時鐘是幾點鐘？',
    formatStage2: (train, timeLabel) => `${train}載精靈隊 ${timeLabel}去充電！請撥好鐘。`,
    stage3Prompt: '能量精靈集合充電囉！半點鐘面現在是幾點？',
    stage4Activity: {
      id: 'skin-u9-noon-spirit-camp',
      period: 'noon',
      periodLabel: '中午',
      hour: 12,
      minute: 0,
      activityName: '精靈來充電',
      promptText: '大太陽在頭頂！能量精靈集合充電是幾點？',
      iconKey: 'lunch',
      shortOrderLabel: '中午 12 點精靈充電',
      minutesFromMidnight: 12 * 60,
    },
  },
  {
    id: 'u9-court-tactics',
    unit: 'u9',
    themeName: '熱血羽籃球場',
    shortPlace: '羽球小隊',
    samplePrompt: '羽球小隊 {time} 上場暖身，時鐘是哪一個？',
    maxPromptPreview: '羽球小隊 12 點半上場暖身，時鐘是哪一個？',
    formatSamplePrompt: (timeLabel) => `羽球小隊 ${timeLabel} 上場暖身，時鐘是哪一個？`,
    stage1Prompt: '羽球小隊上場暖身囉！時鐘現在是幾點鐘？',
    formatStage2: (train, timeLabel) => `${train}載羽球隊 ${timeLabel}去暖身！請撥好鐘。`,
    stage3Prompt: '羽球小隊上場暖身囉！看看短針現在是幾點？',
    stage4Activity: {
      id: 'skin-u9-afternoon-court-tactics',
      period: 'afternoon',
      periodLabel: '下午',
      hour: 3,
      minute: 30,
      activityName: '羽球隊暖身',
      promptText: '橘紅夕陽照球場！羽球小隊上場暖身是幾點？',
      iconKey: 'baseball',
      shortOrderLabel: '下午 3 點半羽球暖身',
      minutesFromMidnight: 15 * 60 + 30,
    },
  },
] as const;

/** All 16 original zero-trademark soft story skins covering Math U6–U9 (4 per unit). */
export const G1S1_MATH_STORY_SKINS: readonly G1MathStorySkin[] = [
  ...U6_MATH_STORY_SKINS,
  ...U7_MATH_STORY_SKINS,
  ...U8_MATH_STORY_SKINS,
  ...U9_MATH_STORY_SKINS,
] as const;

export type G1MathStorySkinMap = {
  u6: U6MathStorySkin;
  u7: U7MathStorySkin;
  u8: U8MathStorySkin;
  u9: U9MathStorySkin;
};

export function getG1MathStorySkinPoolKey(unit: G1MathUnitId): string {
  return `skin:g1s1:math:${unit}`;
}

export function getG1MathStorySkinsByUnit<U extends G1MathUnitId>(
  unit: U,
): readonly G1MathStorySkinMap[U][] {
  const map: { readonly [K in G1MathUnitId]: readonly G1MathStorySkinMap[K][] } = {
    u6: U6_MATH_STORY_SKINS,
    u7: U7_MATH_STORY_SKINS,
    u8: U8_MATH_STORY_SKINS,
    u9: U9_MATH_STORY_SKINS,
  };
  return map[unit];
}

export interface PickG1MathStorySkinOptions<T extends G1MathStorySkin = G1MathStorySkin> {
  rng?: PoolRng;
  excludeId?: string;
  filter?: (skin: T) => boolean;
}

const lastPickedSkinByUnit = new Map<G1MathUnitId, string>();

/** Reset in-memory adjacent non-repeat guard (intended for unit tests). */
export function resetG1MathStorySkinGuard(unit?: G1MathUnitId): void {
  if (unit) {
    lastPickedSkinByUnit.delete(unit);
  } else {
    lastPickedSkinByUnit.clear();
  }
}

/**
 * Picks 1 soft story skin for `unit` reusing `pickWithCooldown` under `skin:g1s1:math:<unit>`
 * (ZERO new localStorage keys) with a strict adjacent non-repeat guard.
 */
export function pickG1MathStorySkin<U extends G1MathUnitId>(
  unit: U,
  options?: PickG1MathStorySkinOptions<G1MathStorySkinMap[U]>,
): G1MathStorySkinMap[U] {
  const rng = options?.rng ?? Math.random;
  const poolKey = getG1MathStorySkinPoolKey(unit);
  const unitSkins = getG1MathStorySkinsByUnit(unit);
  const filtered = options?.filter ? unitSkins.filter(options.filter) : unitSkins;
  const pool = filtered.length > 0 ? filtered : unitSkins;

  if (pool.length === 1) {
    lastPickedSkinByUnit.set(unit, pool[0].id);
    return pool[0];
  }

  const memPrev = lastPickedSkinByUnit.get(unit);
  const recent = getRecentPoolIds(poolKey);
  const recentLast = recent.length > 0 ? recent[recent.length - 1] : undefined;

  const forbidden = new Set<string>();
  if (memPrev) forbidden.add(memPrev);
  if (recentLast) forbidden.add(recentLast);
  if (options?.excludeId) forbidden.add(options.excludeId);

  const recentCoversForbidden =
    recent.length > 0 &&
    recent.length < pool.length &&
    [...forbidden].every((id) => recent.includes(id));

  let candidatePool: readonly G1MathStorySkinMap[U][];
  if (recentCoversForbidden) {
    // Full pool keeps maxHistory = pool.length - 1 (4/4 full cycle) while fresh items exclude forbidden
    candidatePool = pool;
  } else {
    const withoutForbidden = pool.filter((s) => !forbidden.has(s.id));
    if (withoutForbidden.length > 0) {
      candidatePool = withoutForbidden;
    } else {
      const withoutImmediate = pool.filter(
        (s) => s.id !== memPrev && s.id !== options?.excludeId,
      );
      candidatePool = withoutImmediate.length > 0 ? withoutImmediate : pool;
    }
  }

  let [picked] = pickWithCooldown(poolKey, candidatePool, 1, (s) => s.id, rng);

  // Belt-and-suspenders adjacent non-repeat guard
  if (picked.id === memPrev || picked.id === options?.excludeId) {
    const fallback = pool.find((s) => s.id !== memPrev && s.id !== options?.excludeId);
    if (fallback) {
      picked = fallback;
    }
  }

  lastPickedSkinByUnit.set(unit, picked.id);
  return picked;
}
