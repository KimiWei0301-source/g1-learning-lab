/**
 * Pure TypeScript core engine for Nanyi Grade 1 Sem 1 Math Unit 5 (Capstone Hall)
 * 【★ 數學深度思考館：跨單元思維大冒險】 (`math-1a-deep-thinking`).
 *
 * ZERO React dependencies. ZERO new localStorage keys (reuses `recentQuestionPool.ts`
 * under `dt:math:s1..s5`). Strictly adheres to Taiwan 108 Curriculum Stage I:
 * - Arithmetic strictly within 0..10 (no negatives, no carrying/borrowing, no mult/div)
 * - Geometry strictly Grade 1 roll/stack/stamp/rotation (zero upper-grade terms)
 * - Clock strictly whole hours (:00) and half hours (:30) with +-1..3 whole-hour shifts
 */

import type { MathDeepThinkingMisconceptionCode } from '../../../types/learning';
import { pickWithCooldown, type PoolRng } from '../../../utils/recentQuestionPool';
import {
  pickDtStage1Intro,
  pickDtStage2AddSkin,
  pickDtStage2SubSkin,
  pickDtStage3TimeSkin,
  pickDtStage4Intro,
  pickDtStage5CourtScript,
  type DtStage4IntroSkin,
} from '../../../utils/g1s1DeepThinkingSkins';

export type Rng = PoolRng;

export type DtClockHour = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type DtClockMinute = 0 | 30;

export function shuffleArray<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Deranged shuffle: guarantees output order is NEVER identical to original `[0, 1, 2]`
 * whenever `items.length >= 2`.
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

// ============================================================================
// STAGE 1: 跨單元小小偵探 (4 four-quadrant sets, 16/16 unique lock, 2 per round)
// ============================================================================

export type DtStage1SetId =
  | 'dt-s1-shape-count'
  | 'dt-s1-clock-time'
  | 'dt-s1-make10-op'
  | 'dt-s1-plane-count';

export type DtStage1CandidateVisual =
  | { kind: 'solid-count'; solid: 'ball' | 'cube'; count: number }
  | { kind: 'clock'; hour: DtClockHour; minute: DtClockMinute }
  | { kind: 'equation'; expression: string; operator: '+' | '-'; result: number }
  | { kind: 'plane-count'; shape: 'square' | 'triangle'; count: number };

export interface DtStage1Candidate {
  readonly id: string;
  readonly label: string;
  readonly visual: DtStage1CandidateVisual;
  readonly q1Answer: boolean;
  readonly q2Answer: boolean;
}

export interface DtStage1SetTemplate {
  readonly id: DtStage1SetId;
  readonly themeName: string;
  readonly promptText: string;
  readonly q1Text: string;
  readonly q2Text: string;
  readonly candidates: readonly [
    DtStage1Candidate,
    DtStage1Candidate,
    DtStage1Candidate,
    DtStage1Candidate,
  ];
}

export interface DtStage1Question {
  readonly id: string;
  readonly setId: DtStage1SetId;
  readonly themeName: string;
  readonly promptText: string;
  readonly q1Text: string;
  readonly q2Text: string;
  readonly candidates: readonly DtStage1Candidate[];
  readonly targetId: string;
  readonly misconception: MathDeepThinkingMisconceptionCode;
}

export const DT_STAGE1_DETECTIVE_SETS: readonly DtStage1SetTemplate[] = [
  {
    id: 'dt-s1-shape-count',
    themeName: '小小偵探事務所',
    promptText: '小小偵探猜猜看！先問2題再找目標！',
    q1Text: '這個物品放在斜坡上會滾動嗎？',
    q2Text: '它的數量有超過5個嗎？',
    candidates: [
      {
        id: 'ball-3',
        label: '3顆球',
        visual: { kind: 'solid-count', solid: 'ball', count: 3 },
        q1Answer: true,
        q2Answer: false,
      },
      {
        id: 'ball-7',
        label: '7顆球',
        visual: { kind: 'solid-count', solid: 'ball', count: 7 },
        q1Answer: true,
        q2Answer: true,
      },
      {
        id: 'box-4',
        label: '4個正方盒',
        visual: { kind: 'solid-count', solid: 'cube', count: 4 },
        q1Answer: false,
        q2Answer: false,
      },
      {
        id: 'box-8',
        label: '8個正方盒',
        visual: { kind: 'solid-count', solid: 'cube', count: 8 },
        q1Answer: false,
        q2Answer: true,
      },
    ],
  },
  {
    id: 'dt-s1-clock-time',
    themeName: '極速賽車場',
    promptText: '極速賽場猜猜看！先問2題再找時鐘！',
    q1Text: '時鐘的長針指著6（半點）嗎？',
    q2Text: '時間已經超過6點鐘了嗎？',
    candidates: [
      {
        id: 'clock-300',
        label: '3點鐘',
        visual: { kind: 'clock', hour: 3, minute: 0 },
        q1Answer: false,
        q2Answer: false,
      },
      {
        id: 'clock-330',
        label: '3點半',
        visual: { kind: 'clock', hour: 3, minute: 30 },
        q1Answer: true,
        q2Answer: false,
      },
      {
        id: 'clock-800',
        label: '8點鐘',
        visual: { kind: 'clock', hour: 8, minute: 0 },
        q1Answer: false,
        q2Answer: true,
      },
      {
        id: 'clock-830',
        label: '8點半',
        visual: { kind: 'clock', hour: 8, minute: 30 },
        q1Answer: true,
        q2Answer: true,
      },
    ],
  },
  {
    id: 'dt-s1-make10-op',
    themeName: '方塊工坊',
    promptText: '方塊工坊猜猜看！先問2題再找算式！',
    q1Text: '這張算式卡算出來的答案是10嗎？',
    q2Text: '這張卡片是用減號算的嗎？',
    candidates: [
      {
        id: 'eq-6-plus-4',
        label: '6 + 4',
        visual: { kind: 'equation', expression: '6 + 4', operator: '+', result: 10 },
        q1Answer: true,
        q2Answer: false,
      },
      {
        id: 'eq-5-plus-3',
        label: '5 + 3',
        visual: { kind: 'equation', expression: '5 + 3', operator: '+', result: 8 },
        q1Answer: false,
        q2Answer: false,
      },
      {
        id: 'eq-10-minus-0',
        label: '10 - 0',
        visual: { kind: 'equation', expression: '10 - 0', operator: '-', result: 10 },
        q1Answer: true,
        q2Answer: true,
      },
      {
        id: 'eq-9-minus-2',
        label: '9 - 2',
        visual: { kind: 'equation', expression: '9 - 2', operator: '-', result: 7 },
        q1Answer: false,
        q2Answer: true,
      },
    ],
  },
  {
    id: 'dt-s1-plane-count',
    themeName: '星際機甲整備塢',
    promptText: '機甲整備塢猜猜看！先問2題找圖卡！',
    q1Text: '這個圖形有4條直直的邊嗎？',
    q2Text: '圖卡上的數量有超過5個嗎？',
    candidates: [
      {
        id: 'sq-4',
        label: '4個正方形',
        visual: { kind: 'plane-count', shape: 'square', count: 4 },
        q1Answer: true,
        q2Answer: false,
      },
      {
        id: 'sq-7',
        label: '7個正方形',
        visual: { kind: 'plane-count', shape: 'square', count: 7 },
        q1Answer: true,
        q2Answer: true,
      },
      {
        id: 'tri-4',
        label: '4個三角形',
        visual: { kind: 'plane-count', shape: 'triangle', count: 4 },
        q1Answer: false,
        q2Answer: false,
      },
      {
        id: 'tri-7',
        label: '7個三角形',
        visual: { kind: 'plane-count', shape: 'triangle', count: 7 },
        q1Answer: false,
        q2Answer: true,
      },
    ],
  },
] as const;

export function generateStage1DetectiveRound(rng: Rng = Math.random): DtStage1Question[] {
  const pickedSets = pickWithCooldown(
    'dt:math:s1',
    DT_STAGE1_DETECTIVE_SETS,
    2,
    (s) => s.id,
    rng,
  );
  return pickedSets.map((set, idx) => {
    const shuffled = shuffleArray(set.candidates, rng);
    const target = shuffled[Math.floor(rng() * shuffled.length)];
    const intro = pickDtStage1Intro(set.id, { rng });
    return {
      id: `${set.id}-r${idx + 1}-${target.id}`,
      setId: set.id,
      themeName: intro.themeName,
      promptText: intro.promptText,
      q1Text: set.q1Text,
      q2Text: set.q2Text,
      candidates: shuffled,
      targetId: target.id,
      misconception: 'dt_two_q_logic_mix',
    };
  });
}

// ============================================================================
// STAGE 2: 逆向思維小達人 (12 questions, 0..10 bounds, 4 per round)
// ============================================================================

export type DtStage2VisualKind =
  | 'unknown-start-add'
  | 'unknown-addend'
  | 'unknown-subtrahend'
  | 'unknown-start-sub'
  | 'compare-less'
  | 'compare-more';

export type DtStage2TokenKind =
  | 'wood'
  | 'brick'
  | 'gem'
  | 'coin'
  | 'car'
  | 'train'
  | 'drop'
  | 'egg'
  | 'volleyball'
  | 'ball';

export interface DtStage2Template {
  readonly id: string;
  readonly promptText: string;
  readonly unitLabel: string;
  readonly answerValue: number;
  readonly distractorValues: readonly [number, number];
  readonly visualKind: DtStage2VisualKind;
  readonly tokenKind: DtStage2TokenKind;
  /** Known visible numbers rendered on visual diagram (NEVER includes answerValue as a spoiler) */
  readonly knownA: number;
  readonly knownB: number;
  readonly wrongHint: string;
}

export interface DtChoiceOption {
  readonly id: string;
  readonly label: string;
  readonly isCorrect: boolean;
  readonly misconception: MathDeepThinkingMisconceptionCode | null;
}

export interface DtStage2Question {
  readonly id: string;
  readonly template: DtStage2Template;
  readonly promptText: string;
  readonly options: readonly DtChoiceOption[];
  readonly wrongHint: string;
}

export const DT_STAGE2_REVERSE_BANK: readonly DtStage2Template[] = [
  {
    id: 'dt-s2-01',
    promptText: '方塊工坊原有幾塊木頭？又挖3塊共有8塊。',
    unitLabel: '塊',
    answerValue: 5,
    distractorValues: [4, 6],
    visualKind: 'unknown-start-add',
    tokenKind: 'wood',
    knownA: 3,
    knownB: 8,
    wrongHint: '後來共有8塊，先扣掉又挖來的3塊就能找到原本喔！',
  },
  {
    id: 'dt-s2-02',
    promptText: '積木桌原本有4顆積木，再放幾顆會湊滿10顆？',
    unitLabel: '顆',
    answerValue: 6,
    distractorValues: [5, 7],
    visualKind: 'unknown-addend',
    tokenKind: 'brick',
    knownA: 4,
    knownB: 10,
    wrongHint: '看看十格陣還空著幾格，從4往後數到10看看喔！',
  },
  {
    id: 'dt-s2-03',
    promptText: '小隊撿了幾顆寶石，又找到5顆，共有9顆？',
    unitLabel: '顆',
    answerValue: 4,
    distractorValues: [3, 5],
    visualKind: 'unknown-start-add',
    tokenKind: 'gem',
    knownA: 5,
    knownB: 9,
    wrongHint: '現在共有9顆，把後來找到的5顆扣掉就找到原本喔！',
  },
  {
    id: 'dt-s2-04',
    promptText: '跳台賽道有7枚金幣，再吃幾枚剛好有10枚？',
    unitLabel: '枚',
    answerValue: 3,
    distractorValues: [2, 4],
    visualKind: 'unknown-addend',
    tokenKind: 'coin',
    knownA: 7,
    knownB: 10,
    wrongHint: '十格陣上已有7枚，數數還差幾格才滿10枚喔！',
  },
  {
    id: 'dt-s2-05',
    promptText: '合金車城停了9台小車，開走幾台後還剩4台？',
    unitLabel: '台',
    answerValue: 5,
    distractorValues: [4, 6],
    visualKind: 'unknown-subtrahend',
    tokenKind: 'car',
    knownA: 9,
    knownB: 4,
    wrongHint: '原本有9台、現在剩4台，從9扣掉4就知道開走幾台喔！',
  },
  {
    id: 'dt-s2-06',
    promptText: '山海車站有8節車廂，開走幾節後還剩2節？',
    unitLabel: '節',
    answerValue: 6,
    distractorValues: [5, 7],
    visualKind: 'unknown-subtrahend',
    tokenKind: 'train',
    knownA: 8,
    knownB: 2,
    wrongHint: '原本有8節、現在剩2節，從8拿走2就找到開走幾節喔！',
  },
  {
    id: 'dt-s2-07',
    promptText: '小隊長原本有幾滴能量？用掉3滴後還剩5滴。',
    unitLabel: '滴',
    answerValue: 8,
    distractorValues: [2, 7],
    visualKind: 'unknown-start-sub',
    tokenKind: 'drop',
    knownA: 3,
    knownB: 5,
    wrongHint: '原本一定比較多！把用掉的3滴跟剩下的5滴合起來喔！',
  },
  {
    id: 'dt-s2-08',
    promptText: '恐龍巢原本有幾顆蛋？滾走4顆後還剩6顆。',
    unitLabel: '顆',
    answerValue: 10,
    distractorValues: [2, 9],
    visualKind: 'unknown-start-sub',
    tokenKind: 'egg',
    knownA: 4,
    knownB: 6,
    wrongHint: '滾走前蛋比較多喔！把滾走的4顆跟剩下的6顆合起來！',
  },
  {
    id: 'dt-s2-09',
    promptText: '排球社有6顆球，再借幾顆一樣是6顆？',
    unitLabel: '顆',
    answerValue: 0,
    distractorValues: [1, 6],
    visualKind: 'unknown-addend',
    tokenKind: 'volleyball',
    knownA: 6,
    knownB: 6,
    wrongHint: '原本6顆後來還是6顆沒變多，代表沒有多借球喔！',
  },
  {
    id: 'dt-s2-10',
    promptText: '原本有幾台賽車，開走0台後現在還有7台？',
    unitLabel: '台',
    answerValue: 7,
    distractorValues: [0, 8],
    visualKind: 'unknown-start-sub',
    tokenKind: 'car',
    knownA: 0,
    knownB: 7,
    wrongHint: '開走0台就是一台都沒開走，原本的賽車都還在喔！',
  },
  {
    id: 'dt-s2-11',
    promptText: '紅球有8顆，藍球比紅球少3顆，藍球有幾顆？',
    unitLabel: '顆',
    answerValue: 5,
    distractorValues: [4, 6],
    visualKind: 'compare-less',
    tokenKind: 'ball',
    knownA: 8,
    knownB: 3,
    wrongHint: '藍球比較少喔！從紅球8顆往回減掉3顆看看！',
  },
  {
    id: 'dt-s2-12',
    promptText: '藍球有4顆，紅球比藍球多5顆，紅球有幾顆？',
    unitLabel: '顆',
    answerValue: 9,
    distractorValues: [8, 10],
    visualKind: 'compare-more',
    tokenKind: 'ball',
    knownA: 4,
    knownB: 5,
    wrongHint: '紅球比藍球多喔！從藍球4顆再往上加5顆看看！',
  },
] as const;

export function generateStage2ReverseRound(rng: Rng = Math.random): DtStage2Question[] {
  const picked = pickWithCooldown('dt:math:s2', DT_STAGE2_REVERSE_BANK, 4, (q) => q.id, rng);
  const usedSkinIds = new Set<string>();

  return picked.map((tpl) => {
    let effectiveTpl: DtStage2Template = tpl;
    let promptText = tpl.promptText;
    let wrongHint = tpl.wrongHint;

    if (tpl.visualKind === 'unknown-start-add') {
      const skin = pickDtStage2AddSkin({ rng, excludeIds: usedSkinIds });
      usedSkinIds.add(skin.id);
      effectiveTpl = { ...tpl, unitLabel: skin.unitLabel, tokenKind: skin.tokenKind };
      promptText = skin.formatUnknownStartAdd(tpl.knownA, tpl.knownB);
      wrongHint = skin.formatUnknownStartAddHint(tpl.knownA, tpl.knownB);
    } else if (tpl.visualKind === 'unknown-addend' && tpl.knownB === 10) {
      const skin = pickDtStage2AddSkin({ rng, excludeIds: usedSkinIds });
      usedSkinIds.add(skin.id);
      effectiveTpl = { ...tpl, unitLabel: skin.unitLabel, tokenKind: skin.tokenKind };
      promptText = skin.formatUnknownAddend(tpl.knownA, tpl.knownB);
      wrongHint = skin.formatUnknownAddendHint(tpl.knownA, tpl.knownB);
    } else if (tpl.visualKind === 'unknown-subtrahend') {
      const skin = pickDtStage2SubSkin({ rng, excludeIds: usedSkinIds });
      usedSkinIds.add(skin.id);
      effectiveTpl = { ...tpl, unitLabel: skin.unitLabel, tokenKind: skin.tokenKind };
      promptText = skin.formatUnknownSubtrahend(tpl.knownA, tpl.knownB);
      wrongHint = skin.formatUnknownSubtrahendHint(tpl.knownA, tpl.knownB);
    } else if (tpl.visualKind === 'unknown-start-sub' && tpl.knownA > 0) {
      const skin = pickDtStage2SubSkin({ rng, excludeIds: usedSkinIds });
      usedSkinIds.add(skin.id);
      effectiveTpl = { ...tpl, unitLabel: skin.unitLabel, tokenKind: skin.tokenKind };
      promptText = skin.formatUnknownStartSub(tpl.knownA, tpl.knownB);
      wrongHint = skin.formatUnknownStartSubHint(tpl.knownA, tpl.knownB);
    }

    const rawOptions: DtChoiceOption[] = [
      {
        id: `${tpl.id}-opt-correct`,
        label: `${tpl.answerValue}${effectiveTpl.unitLabel}`,
        isCorrect: true,
        misconception: null,
      },
      {
        id: `${tpl.id}-opt-d1`,
        label: `${tpl.distractorValues[0]}${effectiveTpl.unitLabel}`,
        isCorrect: false,
        misconception: 'dt_reverse_op_mix',
      },
      {
        id: `${tpl.id}-opt-d2`,
        label: `${tpl.distractorValues[1]}${effectiveTpl.unitLabel}`,
        isCorrect: false,
        misconception: 'dt_reverse_op_mix',
      },
    ];
    return {
      id: tpl.id,
      template: effectiveTpl,
      promptText,
      options: shuffleArray(rawOptions, rng),
      wrongHint,
    };
  });
}

// ============================================================================
// STAGE 3: 跨單元時間加減 (10 questions, whole/half hour only, 4 per round)
// ============================================================================

export interface DtStage3Template {
  readonly id: string;
  readonly promptText: string;
  readonly startHour: DtClockHour;
  readonly startMinute: DtClockMinute;
  /** Positive = 過了 N 小時; Negative = 早 N 小時 */
  readonly deltaHours: number;
  readonly answerHour: DtClockHour;
  readonly answerMinute: DtClockMinute;
  readonly answerLabel: string;
  readonly distractorLabels: readonly [string, string];
  readonly badgeHintText: string;
  readonly wrongHint: string;
}

export interface DtStage3Question {
  readonly id: string;
  readonly template: DtStage3Template;
  readonly promptText: string;
  readonly options: readonly DtChoiceOption[];
  readonly wrongHint: string;
}

export const DT_STAGE3_TIME_BANK: readonly DtStage3Template[] = [
  {
    id: 'dt-s3-01',
    promptText: '棒球隊3點練球，過2小時休息，是幾點鐘？',
    startHour: 3,
    startMinute: 0,
    deltaHours: 2,
    answerHour: 5,
    answerMinute: 0,
    answerLabel: '5點鐘',
    distractorLabels: ['4點鐘', '5點半'],
    badgeHintText: '過 2 小時',
    wrongHint: '從3點鐘往後數2小時，長針還是整點指12喔！',
  },
  {
    id: 'dt-s3-02',
    promptText: '小賽車手8點暖胎，過1小時開跑，是幾點？',
    startHour: 8,
    startMinute: 0,
    deltaHours: 1,
    answerHour: 9,
    answerMinute: 0,
    answerLabel: '9點鐘',
    distractorLabels: ['7點鐘', '8點半'],
    badgeHintText: '過 1 小時',
    wrongHint: '過1小時要往前走一格，短針從8走到下一個數字喔！',
  },
  {
    id: 'dt-s3-03',
    promptText: '能量精靈4點半集合，過1小時下課，幾點？',
    startHour: 4,
    startMinute: 30,
    deltaHours: 1,
    answerHour: 5,
    answerMinute: 30,
    answerLabel: '5點半',
    distractorLabels: ['5點鐘', '6點半'],
    badgeHintText: '過 1 小時',
    wrongHint: '4點半再過1小時，短針往後走1格、半點維持不變喔！',
  },
  {
    id: 'dt-s3-04',
    promptText: '羽球小隊9點半比賽，早1小時熱身，幾點？',
    startHour: 9,
    startMinute: 30,
    deltaHours: -1,
    answerHour: 8,
    answerMinute: 30,
    answerLabel: '8點半',
    distractorLabels: ['10點半', '8點鐘'],
    badgeHintText: '早 1 小時',
    wrongHint: '「早1小時」要往回倒退1格，半點要記得留著喔！',
  },
  {
    id: 'dt-s3-05',
    promptText: '化石營10點鐘開門，早2小時準備，是幾點？',
    startHour: 10,
    startMinute: 0,
    deltaHours: -2,
    answerHour: 8,
    answerMinute: 0,
    answerLabel: '8點鐘',
    distractorLabels: ['12點鐘', '9點鐘'],
    badgeHintText: '早 2 小時',
    wrongHint: '「早2小時」要從10往回數2格，10 ➔ 9 ➔ 再退1格喔！',
  },
  {
    id: 'dt-s3-06',
    promptText: '小火車6點半發車，過2小時到站，是幾點？',
    startHour: 6,
    startMinute: 30,
    deltaHours: 2,
    answerHour: 8,
    answerMinute: 30,
    answerLabel: '8點半',
    distractorLabels: ['8點鐘', '7點半'],
    badgeHintText: '過 2 小時',
    wrongHint: '從6點半往後數2小時，短針加2、長針還是半點喔！',
  },
  {
    id: 'dt-s3-07',
    promptText: '火星基地2點開會，過3小時結束，是幾點鐘？',
    startHour: 2,
    startMinute: 0,
    deltaHours: 3,
    answerHour: 5,
    answerMinute: 0,
    answerLabel: '5點鐘',
    distractorLabels: ['4點鐘', '6點鐘'],
    badgeHintText: '過 3 小時',
    wrongHint: '從2點鐘往後慢慢數3小時，2 ➔ 3 ➔ 4 ➔ 下一個喔！',
  },
  {
    id: 'dt-s3-08',
    promptText: '現在短針過7、長針指6，再過1小時是幾點半？',
    startHour: 7,
    startMinute: 30,
    deltaHours: 1,
    answerHour: 8,
    answerMinute: 30,
    answerLabel: '8點半',
    distractorLabels: ['7點半', '9點半'],
    badgeHintText: '過 1 小時',
    wrongHint: '短針剛過7、長針指6就是7點半，再往後走1小時喔！',
  },
  {
    id: 'dt-s3-09',
    promptText: '海研號11點出發，早1小時查裝備，是幾點？',
    startHour: 11,
    startMinute: 0,
    deltaHours: -1,
    answerHour: 10,
    answerMinute: 0,
    answerLabel: '10點鐘',
    distractorLabels: ['12點鐘', '10點半'],
    badgeHintText: '早 1 小時',
    wrongHint: '「早1小時」要往回退1小時，長針一樣指12是整點喔！',
  },
  {
    id: 'dt-s3-10',
    promptText: '小小偵探5點半找線索，過2小時破案，幾點？',
    startHour: 5,
    startMinute: 30,
    deltaHours: 2,
    answerHour: 7,
    answerMinute: 30,
    answerLabel: '7點半',
    distractorLabels: ['7點鐘', '8點半'],
    badgeHintText: '過 2 小時',
    wrongHint: '從5點半往後數2小時，半點不變、短針往後走2格喔！',
  },
] as const;

function formatStartClockLabel(hour: DtClockHour, minute: DtClockMinute): string {
  return minute === 0 ? `${hour}點` : `${hour}點半`;
}

export function generateStage3TimeRound(rng: Rng = Math.random): DtStage3Question[] {
  const picked = pickWithCooldown('dt:math:s3', DT_STAGE3_TIME_BANK, 4, (q) => q.id, rng);
  const usedSkinIds = new Set<string>();

  return picked.map((tpl) => {
    const skin = pickDtStage3TimeSkin({ rng, excludeIds: usedSkinIds });
    usedSkinIds.add(skin.id);

    const deltaAbs = Math.abs(tpl.deltaHours);
    const promptText =
      tpl.id === 'dt-s3-08'
        ? skin.formatHandReading(deltaAbs)
        : tpl.deltaHours > 0
          ? skin.formatForward(formatStartClockLabel(tpl.startHour, tpl.startMinute), deltaAbs)
          : skin.formatBackward(formatStartClockLabel(tpl.startHour, tpl.startMinute), deltaAbs);

    const rawOptions: DtChoiceOption[] = [
      {
        id: `${tpl.id}-opt-correct`,
        label: tpl.answerLabel,
        isCorrect: true,
        misconception: null,
      },
      {
        id: `${tpl.id}-opt-d1`,
        label: tpl.distractorLabels[0],
        isCorrect: false,
        misconception: 'dt_time_shift_mix',
      },
      {
        id: `${tpl.id}-opt-d2`,
        label: tpl.distractorLabels[1],
        isCorrect: false,
        misconception: 'dt_time_shift_mix',
      },
    ];
    return {
      id: tpl.id,
      template: tpl,
      promptText,
      options: shuffleArray(rawOptions, rng),
      wrongHint: tpl.wrongHint,
    };
  });
}

// ============================================================================
// STAGE 4: 跨單元因果排排站 (6 sets, deranged shuffle, 2 per round)
// ============================================================================

export type DtOrderStepVisualKey =
  | 'breakfast-700'
  | 'bus-730'
  | 'pe-900'
  | 'ten-top5'
  | 'ten-fill10'
  | 'ten-total'
  | 'cmp-align'
  | 'cmp-cancel'
  | 'cmp-count'
  | 'can-roll'
  | 'can-stand'
  | 'can-stack'
  | 'stamp-base'
  | 'stamp-press'
  | 'stamp-circle'
  | 'rev-now8'
  | 'rev-cut3'
  | 'rev-orig5';

export interface DtOrderStepItem {
  readonly id: string;
  readonly orderIndex: 0 | 1 | 2;
  readonly label: string;
  readonly visualKey: DtOrderStepVisualKey;
}

export interface DtStage4OrderSet {
  readonly id: string;
  readonly promptText: string;
  readonly steps: readonly [DtOrderStepItem, DtOrderStepItem, DtOrderStepItem];
  readonly wrongHint: string;
}

export interface DtStage4Question {
  readonly id: string;
  readonly promptText: string;
  readonly shuffledSteps: readonly [DtOrderStepItem, DtOrderStepItem, DtOrderStepItem];
  readonly wrongHint: string;
}

export const DT_STAGE4_ORDER_SETS: readonly DtStage4OrderSet[] = [
  {
    id: 'dt-s4-01',
    promptText: '按時間從早到晚排一排！',
    steps: [
      { id: 'dt-s4-01-a', orderIndex: 0, label: '7點鐘吃早餐', visualKey: 'breakfast-700' },
      { id: 'dt-s4-01-b', orderIndex: 1, label: '7點半搭校車', visualKey: 'bus-730' },
      { id: 'dt-s4-01-c', orderIndex: 2, label: '9點鐘上體育課', visualKey: 'pe-900' },
    ],
    wrongHint: '比比看幾點最早喔！先吃早餐、再搭車、最後上課！',
  },
  {
    id: 'dt-s4-02',
    promptText: '按湊十法步驟排一排！',
    steps: [
      { id: 'dt-s4-02-a', orderIndex: 0, label: '先看上排滿5顆', visualKey: 'ten-top5' },
      { id: 'dt-s4-02-b', orderIndex: 1, label: '再補蛋湊滿10顆', visualKey: 'ten-fill10' },
      { id: 'dt-s4-02-c', orderIndex: 2, label: '寫出合起來總數', visualKey: 'ten-total' },
    ],
    wrongHint: '先看已有幾顆、再補蛋湊滿10顆，最後才寫總數喔！',
  },
  {
    id: 'dt-s4-03',
    promptText: '按比多少解題步驟排一排！',
    steps: [
      { id: 'dt-s4-03-a', orderIndex: 0, label: '紅藍球排隊對齊', visualKey: 'cmp-align' },
      { id: 'dt-s4-03-b', orderIndex: 1, label: '把一樣多的扣掉', visualKey: 'cmp-cancel' },
      { id: 'dt-s4-03-c', orderIndex: 2, label: '數出多出來幾顆', visualKey: 'cmp-count' },
    ],
    wrongHint: '要比多少要先排隊對齊，扣掉一樣多，再數多幾顆喔！',
  },
  {
    id: 'dt-s4-04',
    promptText: '按罐頭積木疊高步驟排一排！',
    steps: [
      { id: 'dt-s4-04-a', orderIndex: 0, label: '先試試躺著會滾', visualKey: 'can-roll' },
      { id: 'dt-s4-04-b', orderIndex: 1, label: '轉成平平的面立著', visualKey: 'can-stand' },
      { id: 'dt-s4-04-c', orderIndex: 2, label: '穩穩把積木疊高', visualKey: 'can-stack' },
    ],
    wrongHint: '先發現躺著會滾，改用平平的面立起來，就能疊高喔！',
  },
  {
    id: 'dt-s4-05',
    promptText: '按立體積木蓋印步驟排一排！',
    steps: [
      { id: 'dt-s4-05-a', orderIndex: 0, label: '找平平的底面', visualKey: 'stamp-base' },
      { id: 'dt-s4-05-b', orderIndex: 1, label: '沾印泥輕輕壓下', visualKey: 'stamp-press' },
      { id: 'dt-s4-05-c', orderIndex: 2, label: '印出圓圓的圖形', visualKey: 'stamp-circle' },
    ],
    wrongHint: '先找到平平的面、再沾印泥壓下去，最後出現圖形喔！',
  },
  {
    id: 'dt-s4-06',
    promptText: '按逆向找原本數量排一排！',
    steps: [
      { id: 'dt-s4-06-a', orderIndex: 0, label: '先看現在共有8顆', visualKey: 'rev-now8' },
      { id: 'dt-s4-06-b', orderIndex: 1, label: '扣掉後來多的3顆', visualKey: 'rev-cut3' },
      { id: 'dt-s4-06-c', orderIndex: 2, label: '算出原本有5顆', visualKey: 'rev-orig5' },
    ],
    wrongHint: '倒推要先看現在共有多少，再扣掉多出來的，才算原本喔！',
  },
] as const;

export function generateStage4OrderRound(rng: Rng = Math.random): DtStage4Question[] {
  const picked = pickWithCooldown('dt:math:s4', DT_STAGE4_ORDER_SETS, 2, (s) => s.id, rng);
  return picked.map((set) => {
    const deranged = derangedShuffle(set.steps, rng);
    const intro = pickDtStage4Intro(set.id as DtStage4IntroSkin['setId'], { rng });
    return {
      id: set.id,
      promptText: intro.promptText,
      shuffledSteps: [deranged[0], deranged[1], deranged[2]],
      wrongHint: set.wrongHint,
    };
  });
}

// ============================================================================
// STAGE 5: 迷糊小助手大法庭 (8 cases, 3-part courtroom text, 3 per round)
// ============================================================================

export type DtCourtEvidenceKey =
  | 'reverse-add-3-to-8'
  | 'compare-red8-blue5'
  | 'rotated-square'
  | 'standing-can'
  | 'clock-530'
  | 'clock-230-hand6'
  | 'cars-9-minus-0'
  | 'dual-clock-plus2';

export interface DtStage5CourtTemplate {
  readonly id: string;
  readonly evidenceKey: DtCourtEvidenceKey;
  readonly sillyQuote: string;
  readonly truthfulStatement: string;
  readonly sillyReasoning: string;
  readonly wrongHint: string;
}

export interface DtStage5CourtCard {
  readonly id: string;
  readonly neutralTag: string;
  readonly statement: string;
  readonly isSilly: boolean;
  readonly misconceptionOnWrong: MathDeepThinkingMisconceptionCode;
  readonly wrongHint: string;
}

export interface DtStage5Question {
  readonly id: string;
  readonly evidenceKey: DtCourtEvidenceKey;
  readonly promptText: string;
  readonly sillyQuote: string;
  readonly cards: readonly [DtStage5CourtCard, DtStage5CourtCard];
}

export const DT_STAGE5_COURT_PROMPT = '迷糊小助手說錯了！小法官請選對的糾正卡！';

export const DT_STAGE5_COURT_BANK: readonly DtStage5CourtTemplate[] = [
  {
    id: 'dt-s5-01',
    evidenceKey: 'reverse-add-3-to-8',
    sillyQuote: '原本有幾顆加3變8，看到加就8加3變11！',
    truthfulStatement: '要從8減掉3，才知道原本有5顆',
    sillyReasoning: '只要看到加字就全部加起來',
    wrongHint: '不能只看「加」字就相加喔！想想原本數量會比8少還是多？',
  },
  {
    id: 'dt-s5-02',
    evidenceKey: 'compare-red8-blue5',
    sillyQuote: '紅球8顆藍球5顆，問多幾顆就8加5等於13！',
    truthfulStatement: '比多少要排隊對齊，用8減5多3顆',
    sillyReasoning: '看到多幾顆就一定要用加法',
    wrongHint: '比多少不是把兩堆合起來喔！想想排隊對齊後要怎麼算？',
  },
  {
    id: 'dt-s5-03',
    evidenceKey: 'rotated-square',
    sillyQuote: '正方形轉斜尖尖朝上，就變成三角形了！',
    truthfulStatement: '正方形轉個方向還是四邊一樣長',
    sillyReasoning: '只要尖尖朝上就叫三角形',
    wrongHint: '把頭歪一下數數看有幾條邊！轉方向不會改變形狀喔！',
  },
  {
    id: 'dt-s5-04',
    evidenceKey: 'standing-can',
    sillyQuote: '罐頭積木躺著會滾，所以怎麼放都不能疊高！',
    truthfulStatement: '罐頭立起來用平平的面就能疊高',
    sillyReasoning: '會滾的東西永遠不能疊高',
    wrongHint: '摸摸看罐頭的上面跟下面，是不是有平平的面可以站穩呢？',
  },
  {
    id: 'dt-s5-05',
    evidenceKey: 'clock-530',
    sillyQuote: '短針在 5 和 6 中間、長針指6，現在是6點半！',
    truthfulStatement: '短針剛過5還沒到6，是5點半',
    sillyReasoning: '長針指6都要看比較大的數字',
    wrongHint: '看看鐘面上的短針喔！它剛剛走過5，還沒走到6呢！',
  },
  {
    id: 'dt-s5-06',
    evidenceKey: 'clock-230-hand6',
    sillyQuote: '現在長針指著6，所以一定是6點鐘！',
    truthfulStatement: '長針指6是半點，幾點要看短針',
    sillyReasoning: '長針指哪個數字就是幾點鐘',
    wrongHint: '長針指著6代表半點喔！要看短短胖胖的短針才知道幾點！',
  },
  {
    id: 'dt-s5-07',
    evidenceKey: 'cars-9-minus-0',
    sillyQuote: '9台車開走0台，有減號又有0所以剩0台！',
    truthfulStatement: '減0是沒開走，原本9台車都還在',
    sillyReasoning: '只要算式有0答案就會變0',
    wrongHint: '開走0台就是一台都沒開走喔！數數看車格裡的車還在嗎？',
  },
  {
    id: 'dt-s5-08',
    evidenceKey: 'dual-clock-plus2',
    sillyQuote: '3點鐘過2小時，和3點半過2小時時間一樣！',
    truthfulStatement: '3點鐘變5點鐘，3點半會變5點半',
    sillyReasoning: '只要都過2小時結果都一樣',
    wrongHint: '起始時間一個是整點、一個是半點，都過2小時會一樣嗎？',
  },
] as const;

export function generateStage5CourtRound(rng: Rng = Math.random): DtStage5Question[] {
  const picked = pickWithCooldown('dt:math:s5', DT_STAGE5_COURT_BANK, 3, (q) => q.id, rng);
  const usedScriptIds = new Set<string>();

  return picked.map((tpl) => {
    const script = pickDtStage5CourtScript({ rng, excludeIds: usedScriptIds });
    usedScriptIds.add(script.id);

    const truthfulCard: DtStage5CourtCard = {
      id: `${tpl.id}-truth`,
      neutralTag: '',
      statement: tpl.truthfulStatement,
      isSilly: false,
      misconceptionOnWrong: 'dt_court_trap_mix',
      wrongHint: tpl.wrongHint,
    };
    const sillyCard: DtStage5CourtCard = {
      id: `${tpl.id}-silly`,
      neutralTag: '',
      statement: tpl.sillyReasoning,
      isSilly: true,
      misconceptionOnWrong: 'dt_court_trap_mix',
      wrongHint: tpl.wrongHint,
    };
    const shuffled = shuffleArray([truthfulCard, sillyCard], rng);
    const taggedA: DtStage5CourtCard = { ...shuffled[0], neutralTag: script.judgeCardTagA };
    const taggedB: DtStage5CourtCard = { ...shuffled[1], neutralTag: script.judgeCardTagB };
    return {
      id: tpl.id,
      evidenceKey: tpl.evidenceKey,
      promptText: script.courtPromptText,
      sillyQuote: tpl.sillyQuote,
      cards: [taggedA, taggedB],
    };
  });
}
