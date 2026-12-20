/**
 * Pure TypeScript core engine for Nanyi Grade 1 Sem 1 Unit 7 《認識形狀》.
 * ZERO React dependencies. Strictly adheres to Taiwan 108 Curriculum s-I-1, S-1-2, D-1-1:
 * - Solid blocks use Grade-1 everyday vocabulary only (球、罐頭積木、正方盒子、長方盒子、三角屋頂積木)
 * - 2D shapes use the 4 Grade-1 formal names only (正方形、長方形、三角形、圓形)
 * - ZERO out-of-scope upper-grade geometry terminology
 */

import type { Unit07MisconceptionCode } from '../../../types/learning';

export type Rng = () => number;

export type SolidBlockKind = 'ball' | 'can' | 'cube' | 'box' | 'roof';
export type RampSolidKind = 'ball' | 'can' | 'cube' | 'box';
export type PlaneShapeKind = 'square' | 'rectangle' | 'triangle' | 'circle';
export type SpiritColor = 'red' | 'blue' | 'yellow' | 'green' | 'purple';

export const SOLID_LABELS: Readonly<Record<SolidBlockKind, string>> = {
  ball: '球',
  can: '罐頭積木',
  cube: '正方盒子',
  box: '長方盒子',
  roof: '三角屋頂積木',
};

export const PLANE_SHAPE_LABELS: Readonly<Record<PlaneShapeKind, string>> = {
  square: '正方形',
  rectangle: '長方形',
  triangle: '三角形',
  circle: '圓形',
};

export interface U7ChoiceOption<T extends string | number = string> {
  id: string;
  value: T;
  label: string;
  isCorrect: boolean;
  misconception: Unit07MisconceptionCode | null;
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

// ---------------------------------------------------------------------------
// Stage 1: 【積木滾滾試車場】 — 3D block rolling & stacking features (4/4 verified)
// ---------------------------------------------------------------------------

export interface Stage1RollStackQuestion {
  id: string;
  targetSolid: RampSolidKind;
  promptText: string;
  options: readonly U7ChoiceOption<RampSolidKind>[];
}

const ALL_RAMP_SOLIDS: readonly RampSolidKind[] = ['ball', 'can', 'cube', 'box'];

export function genStage1SolidOptions(
  target: RampSolidKind,
  rng: Rng = Math.random,
): U7ChoiceOption<RampSolidKind>[] {
  const distractors = shuffleArray(
    ALL_RAMP_SOLIDS.filter((s) => s !== target),
    rng,
  ).slice(0, 2);

  return shuffleArray<U7ChoiceOption<RampSolidKind>>(
    [
      {
        id: `u7-s1-${target}-ok`,
        value: target,
        label: SOLID_LABELS[target],
        isCorrect: true,
        misconception: null,
      },
      {
        id: `u7-s1-${target}-d1-${distractors[0]}`,
        value: distractors[0],
        label: SOLID_LABELS[distractors[0]],
        isCorrect: false,
        misconception: 'roll_stack_mix',
      },
      {
        id: `u7-s1-${target}-d2-${distractors[1]}`,
        value: distractors[1],
        label: SOLID_LABELS[distractors[1]],
        isCorrect: false,
        misconception: 'roll_stack_mix',
      },
    ],
    rng,
  );
}

export function generateStage1Round(rng: Rng = Math.random): Stage1RollStackQuestion[] {
  const canonical: Stage1RollStackQuestion[] = [
    {
      id: 'u7-s1-ball',
      targetSolid: 'ball',
      promptText: '哪一種積木放上斜坡最容易滾動，也沒辦法疊高高？',
      options: genStage1SolidOptions('ball', rng),
    },
    {
      id: 'u7-s1-cube',
      targetSolid: 'cube',
      promptText: '哪一種積木六面都平平一樣大，最適合疊高高？',
      options: genStage1SolidOptions('cube', rng),
    },
    {
      id: 'u7-s1-can',
      targetSolid: 'can',
      promptText: '哪一種積木躺著會滾動，站著平平的也能疊高高？',
      options: genStage1SolidOptions('can', rng),
    },
    {
      id: 'u7-s1-box',
      targetSolid: 'box',
      promptText: '哪一種積木有長長平平的面，好堆疊又不會滾？',
      options: genStage1SolidOptions('box', rng),
    },
  ];
  return derangedShuffle(canonical, rng);
}

// ---------------------------------------------------------------------------
// Stage 2: 【形狀蓋印道館】 — 3D solid faces stamped to 4 plane shapes (4/4 verified)
// ---------------------------------------------------------------------------

export type StampSolidKind = 'cube' | 'box' | 'can' | 'roof';

export interface Stage2StampQuestion {
  id: string;
  solid: StampSolidKind;
  targetShape: PlaneShapeKind;
  promptText: string;
  options: readonly U7ChoiceOption<PlaneShapeKind>[];
}

const ALL_PLANE_SHAPES: readonly PlaneShapeKind[] = ['square', 'rectangle', 'triangle', 'circle'];

export function genPlaneShapeOptions(
  target: PlaneShapeKind,
  misconception: Unit07MisconceptionCode,
  prefix: string,
  rng: Rng = Math.random,
): U7ChoiceOption<PlaneShapeKind>[] {
  const distractors = shuffleArray(
    ALL_PLANE_SHAPES.filter((s) => s !== target),
    rng,
  ).slice(0, 2);

  return shuffleArray<U7ChoiceOption<PlaneShapeKind>>(
    [
      {
        id: `${prefix}-${target}-ok`,
        value: target,
        label: PLANE_SHAPE_LABELS[target],
        isCorrect: true,
        misconception: null,
      },
      {
        id: `${prefix}-${target}-d1-${distractors[0]}`,
        value: distractors[0],
        label: PLANE_SHAPE_LABELS[distractors[0]],
        isCorrect: false,
        misconception,
      },
      {
        id: `${prefix}-${target}-d2-${distractors[1]}`,
        value: distractors[1],
        label: PLANE_SHAPE_LABELS[distractors[1]],
        isCorrect: false,
        misconception,
      },
    ],
    rng,
  );
}

export function generateStage2Round(rng: Rng = Math.random): Stage2StampQuestion[] {
  const canonical: Stage2StampQuestion[] = [
    {
      id: 'u7-s2-cube-square',
      solid: 'cube',
      targetShape: 'square',
      promptText: '把正方盒子平平壓在印泥上，會印出哪種形狀？',
      options: genPlaneShapeOptions('square', 'stamp_face_error', 'u7-s2', rng),
    },
    {
      id: 'u7-s2-box-rect',
      solid: 'box',
      targetShape: 'rectangle',
      promptText: '把長方盒子長長的面壓在紙上，會印出哪種形狀？',
      options: genPlaneShapeOptions('rectangle', 'stamp_face_error', 'u7-s2', rng),
    },
    {
      id: 'u7-s2-can-circle',
      solid: 'can',
      targetShape: 'circle',
      promptText: '把罐頭積木平平的底面壓在紙上，會印出哪種形狀？',
      options: genPlaneShapeOptions('circle', 'stamp_face_error', 'u7-s2', rng),
    },
    {
      id: 'u7-s2-roof-tri',
      solid: 'roof',
      targetShape: 'triangle',
      promptText: '把三角屋頂積木壓在印泥上，會印出哪種形狀？',
      options: genPlaneShapeOptions('triangle', 'stamp_face_error', 'u7-s2', rng),
    },
  ];
  return derangedShuffle(canonical, rng);
}

// ---------------------------------------------------------------------------
// Stage 3: 【旋轉變身認形大師】 — Anti-rotation shape recognition (4/4 verified)
// ---------------------------------------------------------------------------

export interface Stage3RotatedShapeQuestion {
  id: string;
  targetShape: PlaneShapeKind;
  angleDeg: number;
  sizeScale: 'normal' | 'large' | 'small';
  color: SpiritColor;
  promptText: string;
  options: readonly U7ChoiceOption<PlaneShapeKind>[];
}

export function generateStage3Round(rng: Rng = Math.random): Stage3RotatedShapeQuestion[] {
  const squareAngle = pickRandom([45, 135] as const, rng);
  const triAngle = pickRandom([180, 90] as const, rng);
  const rectAngle = pickRandom([90, 30] as const, rng);
  const circleScale = pickRandom(['large', 'small'] as const, rng);
  const colors = shuffleArray<SpiritColor>(['purple', 'blue', 'red', 'green'], rng);

  const canonical: Stage3RotatedShapeQuestion[] = [
    {
      id: `u7-s3-sq-${squareAngle}`,
      targetShape: 'square',
      angleDeg: squareAngle,
      sizeScale: 'normal',
      color: colors[0],
      promptText: '這個形狀斜斜放著，它是哪一種形狀呢？',
      options: genPlaneShapeOptions('square', 'rotated_shape_trap', 'u7-s3-sq', rng),
    },
    {
      id: `u7-s3-tri-${triAngle}`,
      targetShape: 'triangle',
      angleDeg: triAngle,
      sizeScale: 'normal',
      color: colors[1],
      promptText:
        triAngle === 180
          ? '這個形狀倒立著放，它是哪一種形狀呢？'
          : '這個形狀側著放，它是哪一種形狀呢？',
      options: genPlaneShapeOptions('triangle', 'rotated_shape_trap', 'u7-s3-tri', rng),
    },
    {
      id: `u7-s3-rect-${rectAngle}`,
      targetShape: 'rectangle',
      angleDeg: rectAngle,
      sizeScale: 'normal',
      color: colors[2],
      promptText: '這個形狀轉個方向放，它是哪一種形狀呢？',
      options: genPlaneShapeOptions('rectangle', 'rotated_shape_trap', 'u7-s3-rect', rng),
    },
    {
      id: `u7-s3-cir-${circleScale}`,
      targetShape: 'circle',
      angleDeg: 0,
      sizeScale: circleScale,
      color: colors[3],
      promptText: '看看這個彎彎沒有尖角的圖形，它是哪一種形狀？',
      options: genPlaneShapeOptions('circle', 'rotated_shape_trap', 'u7-s3-cir', rng),
    },
  ];

  return derangedShuffle(canonical, rng);
}

// ---------------------------------------------------------------------------
// Stage 4: 【精靈拼貼＆雙標準分類】 — S-1-2 Collage Counting + D-1-1 Classification
// ---------------------------------------------------------------------------

export interface CollagePiece {
  id: string;
  shape: PlaneShapeKind;
  color: SpiritColor;
  /** Grid coordinates (4 cols x 3 rows) keeping every clickable piece >= 56x56 with zero overlap */
  row: 0 | 1 | 2;
  col: 0 | 1 | 2 | 3;
}

export interface CollageBlueprint {
  id: string;
  title: string;
  pieces: readonly CollagePiece[];
}

export const COLLAGE_BLUEPRINTS: readonly CollageBlueprint[] = [
  {
    id: 'rocket-spirit',
    title: '星光火箭精靈',
    pieces: [
      { id: 'rk-0', shape: 'triangle', color: 'red', row: 0, col: 1 },
      { id: 'rk-1', shape: 'triangle', color: 'red', row: 0, col: 2 },
      { id: 'rk-2', shape: 'square', color: 'blue', row: 1, col: 1 },
      { id: 'rk-3', shape: 'circle', color: 'yellow', row: 1, col: 2 },
      { id: 'rk-4', shape: 'triangle', color: 'purple', row: 2, col: 0 },
      { id: 'rk-5', shape: 'rectangle', color: 'blue', row: 2, col: 1 },
      { id: 'rk-6', shape: 'rectangle', color: 'blue', row: 2, col: 2 },
      { id: 'rk-7', shape: 'triangle', color: 'purple', row: 2, col: 3 },
    ],
  },
  {
    id: 'castle-spirit',
    title: '能量城堡精靈',
    pieces: [
      { id: 'cs-0', shape: 'triangle', color: 'purple', row: 0, col: 0 },
      { id: 'cs-1', shape: 'circle', color: 'yellow', row: 0, col: 1 },
      { id: 'cs-2', shape: 'triangle', color: 'purple', row: 0, col: 3 },
      { id: 'cs-3', shape: 'square', color: 'blue', row: 1, col: 0 },
      { id: 'cs-4', shape: 'rectangle', color: 'green', row: 1, col: 1 },
      { id: 'cs-5', shape: 'rectangle', color: 'green', row: 1, col: 2 },
      { id: 'cs-6', shape: 'square', color: 'blue', row: 1, col: 3 },
      { id: 'cs-7', shape: 'square', color: 'red', row: 2, col: 1 },
      { id: 'cs-8', shape: 'circle', color: 'yellow', row: 2, col: 2 },
    ],
  },
  {
    id: 'train-spirit',
    title: '能量小火車精靈',
    pieces: [
      { id: 'tr-0', shape: 'triangle', color: 'red', row: 0, col: 0 },
      { id: 'tr-1', shape: 'square', color: 'purple', row: 1, col: 0 },
      { id: 'tr-2', shape: 'rectangle', color: 'blue', row: 1, col: 1 },
      { id: 'tr-3', shape: 'rectangle', color: 'green', row: 1, col: 2 },
      { id: 'tr-4', shape: 'square', color: 'purple', row: 1, col: 3 },
      { id: 'tr-5', shape: 'circle', color: 'yellow', row: 2, col: 0 },
      { id: 'tr-6', shape: 'circle', color: 'yellow', row: 2, col: 1 },
      { id: 'tr-7', shape: 'circle', color: 'yellow', row: 2, col: 2 },
      { id: 'tr-8', shape: 'circle', color: 'yellow', row: 2, col: 3 },
    ],
  },
  {
    id: 'robot-spirit',
    title: '積木機器人精靈',
    pieces: [
      { id: 'rb-0', shape: 'circle', color: 'yellow', row: 0, col: 1 },
      { id: 'rb-1', shape: 'square', color: 'blue', row: 0, col: 2 },
      { id: 'rb-2', shape: 'triangle', color: 'green', row: 1, col: 0 },
      { id: 'rb-3', shape: 'rectangle', color: 'purple', row: 1, col: 1 },
      { id: 'rb-4', shape: 'rectangle', color: 'purple', row: 1, col: 2 },
      { id: 'rb-5', shape: 'triangle', color: 'green', row: 1, col: 3 },
      { id: 'rb-6', shape: 'square', color: 'red', row: 2, col: 1 },
      { id: 'rb-7', shape: 'square', color: 'red', row: 2, col: 2 },
    ],
  },
  {
    id: 'flower-spirit',
    title: '太陽花精靈',
    pieces: [
      { id: 'fl-0', shape: 'circle', color: 'red', row: 0, col: 1 },
      { id: 'fl-1', shape: 'circle', color: 'red', row: 0, col: 2 },
      { id: 'fl-2', shape: 'circle', color: 'yellow', row: 1, col: 1 },
      { id: 'fl-3', shape: 'triangle', color: 'green', row: 1, col: 2 },
      { id: 'fl-4', shape: 'rectangle', color: 'green', row: 2, col: 1 },
      { id: 'fl-5', shape: 'square', color: 'purple', row: 2, col: 2 },
      { id: 'fl-6', shape: 'triangle', color: 'blue', row: 2, col: 3 },
    ],
  },
  {
    id: 'ship-spirit',
    title: '彩虹飛船精靈',
    pieces: [
      { id: 'sh-0', shape: 'triangle', color: 'yellow', row: 0, col: 1 },
      { id: 'sh-1', shape: 'triangle', color: 'yellow', row: 0, col: 2 },
      { id: 'sh-2', shape: 'circle', color: 'blue', row: 1, col: 0 },
      { id: 'sh-3', shape: 'square', color: 'purple', row: 1, col: 1 },
      { id: 'sh-4', shape: 'square', color: 'purple', row: 1, col: 2 },
      { id: 'sh-5', shape: 'circle', color: 'blue', row: 1, col: 3 },
      { id: 'sh-6', shape: 'rectangle', color: 'red', row: 2, col: 1 },
      { id: 'sh-7', shape: 'rectangle', color: 'red', row: 2, col: 2 },
    ],
  },
];

export function genStage4CollageCountOptions(
  targetCount: number,
  rng: Rng = Math.random,
): U7ChoiceOption<number>[] {
  if (targetCount < 1 || targetCount > 4) {
    throw new Error(`Collage target count out of [1..4]: ${targetCount}`);
  }
  const d1 = targetCount + 1;
  const d2 = targetCount >= 2 ? targetCount - 1 : targetCount + 2;

  return shuffleArray<U7ChoiceOption<number>>(
    [
      {
        id: `u7-s4-cnt-ok-${targetCount}`,
        value: targetCount,
        label: `${targetCount} 個`,
        isCorrect: true,
        misconception: null,
      },
      {
        id: `u7-s4-cnt-d1-${d1}`,
        value: d1,
        label: `${d1} 個`,
        isCorrect: false,
        misconception: 'collage_count_miss',
      },
      {
        id: `u7-s4-cnt-d2-${d2}`,
        value: d2,
        label: `${d2} 個`,
        isCorrect: false,
        misconception: 'collage_count_miss',
      },
    ],
    rng,
  );
}

export type ClassifyRule = 'by-shape' | 'by-color' | 'by-size';

export interface ClassifyCardItem {
  id: string;
  shape: Exclude<PlaneShapeKind, 'rectangle'>;
  color: 'red' | 'blue' | 'yellow';
}

export interface ClassifyPile {
  id: string;
  items: readonly ClassifyCardItem[];
}

export type Stage4ShapeQuestion =
  | {
      id: string;
      kind: 'collage';
      blueprint: CollageBlueprint;
      targetShape: PlaneShapeKind;
      targetCount: number;
      promptText: string;
      options: readonly U7ChoiceOption<number>[];
    }
  | {
      id: string;
      kind: 'classify';
      correctRule: 'by-shape' | 'by-color';
      piles: readonly ClassifyPile[];
      promptText: string;
      options: readonly U7ChoiceOption<ClassifyRule>[];
    };

export function genStage4ClassifyOptions(
  correctRule: 'by-shape' | 'by-color',
  rng: Rng = Math.random,
): U7ChoiceOption<ClassifyRule>[] {
  const all: Array<{ value: ClassifyRule; label: string }> = [
    { value: 'by-shape', label: '照形狀分' },
    { value: 'by-color', label: '照顏色分' },
    { value: 'by-size', label: '照大小分' },
  ];

  return shuffleArray(
    all.map((opt) => ({
      id: `u7-s4-cls-${opt.value}`,
      value: opt.value,
      label: opt.label,
      isCorrect: opt.value === correctRule,
      misconception: opt.value === correctRule ? null : ('classify_rule_mix' as const),
    })),
    rng,
  );
}

function buildClassifyPiles(
  rule: 'by-shape' | 'by-color',
  pileCount: 2 | 3,
  rng: Rng,
): ClassifyPile[] {
  const shapes: Array<'square' | 'triangle' | 'circle'> = shuffleArray(
    ['square', 'triangle', 'circle'],
    rng,
  );
  const colors: Array<'red' | 'blue' | 'yellow'> = shuffleArray(['red', 'blue', 'yellow'], rng);

  if (rule === 'by-shape') {
    if (pileCount === 2) {
      // 2 piles x 3 cards (all 3 colors in each shape pile -> unambiguously grouped by shape!)
      return [0, 1].map((pIdx) => ({
        id: `pile-s-${pIdx}`,
        items: colors.map((c, i) => ({
          id: `c-${pIdx}-${i}`,
          shape: shapes[pIdx],
          color: c,
        })),
      }));
    }
    // 3 piles x 2 cards (2 distinct colors per shape pile)
    return [0, 1, 2].map((pIdx) => ({
      id: `pile-s-${pIdx}`,
      items: [colors[0], colors[1]].map((c, i) => ({
        id: `c-${pIdx}-${i}`,
        shape: shapes[pIdx],
        color: c,
      })),
    }));
  }

  // rule === 'by-color'
  if (pileCount === 2) {
    // 2 piles x 3 cards (all 3 shapes in each color pile -> unambiguously grouped by color!)
    return [0, 1].map((pIdx) => ({
      id: `pile-c-${pIdx}`,
      items: shapes.map((s, i) => ({
        id: `c-${pIdx}-${i}`,
        shape: s,
        color: colors[pIdx],
      })),
    }));
  }
  // 3 piles x 2 cards (2 distinct shapes per color pile)
  return [0, 1, 2].map((pIdx) => ({
    id: `pile-c-${pIdx}`,
    items: [shapes[0], shapes[1]].map((s, i) => ({
      id: `c-${pIdx}-${i}`,
      shape: s,
      color: colors[pIdx],
    })),
  }));
}

export function generateStage4Round(rng: Rng = Math.random): Stage4ShapeQuestion[] {
  const chosenBlueprints = shuffleArray(COLLAGE_BLUEPRINTS, rng).slice(0, 2);

  const collageQs: Stage4ShapeQuestion[] = chosenBlueprints.map((bp, idx) => {
    const validTargets = ALL_PLANE_SHAPES.filter((sh) => {
      const cnt = bp.pieces.filter((p) => p.shape === sh).length;
      return cnt >= 1 && cnt <= 4;
    });
    const targetShape = pickRandom(validTargets, rng);
    const targetCount = bp.pieces.filter((p) => p.shape === targetShape).length;

    return {
      id: `u7-s4-col-${idx}-${bp.id}-${targetShape}`,
      kind: 'collage',
      blueprint: bp,
      targetShape,
      targetCount,
      promptText: `這隻${bp.title}身上有幾個${PLANE_SHAPE_LABELS[targetShape]}？`,
      options: genStage4CollageCountOptions(targetCount, rng),
    };
  });

  const shapePileCount = pickRandom([2, 3] as const, rng);
  const colorPileCount = shapePileCount === 2 ? 3 : 2;

  const classifyQs: Stage4ShapeQuestion[] = [
    {
      id: `u7-s4-cls-shape-${shapePileCount}`,
      kind: 'classify',
      correctRule: 'by-shape',
      piles: buildClassifyPiles('by-shape', shapePileCount, rng),
      promptText: '觀察這組能量精靈卡，它們是怎麼分堆的呢？',
      options: genStage4ClassifyOptions('by-shape', rng),
    },
    {
      id: `u7-s4-cls-color-${colorPileCount}`,
      kind: 'classify',
      correctRule: 'by-color',
      piles: buildClassifyPiles('by-color', colorPileCount, rng),
      promptText: '看看這組分好的精靈卡，它是照什麼來分堆？',
      options: genStage4ClassifyOptions('by-color', rng),
    },
  ];

  return derangedShuffle([...collageQs, ...classifyQs], rng);
}

// ---------------------------------------------------------------------------
// Stage 5: 【能量精靈思維挑戰室】 — Direct reuse of 3 shared thinking games
// ---------------------------------------------------------------------------

export interface ShapeSpiritCandidate {
  id: string;
  spiritName: string;
  shape: PlaneShapeKind;
  color: 'red' | 'blue';
  quadrant: 'red-round' | 'blue-round' | 'red-straight' | 'blue-straight';
}

export interface U7TwoQuestionChallenge {
  kind: 'two-question-guess';
  id: string;
  promptText: string;
  candidates: readonly ShapeSpiritCandidate[];
  targetId: string;
}

export interface U7SillyCard {
  id: string;
  neutralTag: string;
  statement: string;
  isSilly: boolean;
  misconceptionOnWrong: Unit07MisconceptionCode;
  wrongHint: string;
}

export interface U7SillyAssistantChallenge {
  kind: 'silly-assistant';
  id: string;
  promptText: string;
  evidenceKind: 'rotated-square' | 'ball-stack' | 'can-stamp' | 'dual-classify';
  evidenceCaption: string;
  cards: readonly [U7SillyCard, U7SillyCard];
}

export interface U7StampStoryStep {
  id: string;
  orderIndex: 0 | 1 | 2;
  solid: StampSolidKind;
  targetShape: PlaneShapeKind;
  phase: 'pick' | 'press' | 'reveal';
  label: string;
}

export interface U7ThreeStepOrderChallenge {
  kind: 'three-step-order';
  id: string;
  promptText: string;
  items: readonly [U7StampStoryStep, U7StampStoryStep, U7StampStoryStep];
}

export type U7Stage5Challenge =
  | U7TwoQuestionChallenge
  | U7SillyAssistantChallenge
  | U7ThreeStepOrderChallenge;

export function hasSpiritStraightEdges(c: ShapeSpiritCandidate): boolean {
  return c.shape !== 'circle';
}

export function isSpiritRed(c: ShapeSpiritCandidate): boolean {
  return c.color === 'red';
}

const STRAIGHT_SHAPES: readonly Exclude<PlaneShapeKind, 'circle'>[] = [
  'square',
  'rectangle',
  'triangle',
];

export function generateU7TwoQuestionChallenge(rng: Rng = Math.random): U7TwoQuestionChallenge {
  const redStraightShape = pickRandom(STRAIGHT_SHAPES, rng);
  const blueStraightShape = pickRandom(STRAIGHT_SHAPES, rng);

  const raw: ShapeSpiritCandidate[] = [
    {
      id: 'q-red-round',
      spiritName: '火光圓精靈',
      shape: 'circle',
      color: 'red',
      quadrant: 'red-round',
    },
    {
      id: 'q-blue-round',
      spiritName: '水波圓精靈',
      shape: 'circle',
      color: 'blue',
      quadrant: 'blue-round',
    },
    {
      id: 'q-red-straight',
      spiritName: `火光${PLANE_SHAPE_LABELS[redStraightShape]}`,
      shape: redStraightShape,
      color: 'red',
      quadrant: 'red-straight',
    },
    {
      id: 'q-blue-straight',
      spiritName: `水波${PLANE_SHAPE_LABELS[blueStraightShape]}`,
      shape: blueStraightShape,
      color: 'blue',
      quadrant: 'blue-straight',
    },
  ];

  const candidates = shuffleArray(raw, rng);
  const target = pickRandom(candidates, rng);

  return {
    kind: 'two-question-guess',
    id: `u7-s5-2q-${target.id}-${redStraightShape}-${blueStraightShape}`,
    promptText: '猜猜哪隻能量精靈要出場？問道館主兩題！',
    candidates,
    targetId: target.id,
  };
}

export function generateU7SillyAssistantChallenge(
  rng: Rng = Math.random,
): U7SillyAssistantChallenge {
  const templateIdx = Math.floor(rng() * 4);
  let evidenceKind: U7SillyAssistantChallenge['evidenceKind'];
  let evidenceCaption: string;
  let trueStatement: string;
  let sillyStatement: string;
  let misconception: Unit07MisconceptionCode;
  let wrongHint: string;

  if (templateIdx === 0) {
    evidenceKind = 'rotated-square';
    evidenceCaption = '四邊一樣長的正方形轉斜放著';
    trueStatement = '轉斜放著還是正方形，名字沒有變';
    sillyStatement = '尖尖朝上就變三角形，不是正方形';
    misconception = 'rotated_shape_trap';
    wrongHint = '這張牌說得對喔！形狀轉身名字還是一樣。';
  } else if (templateIdx === 1) {
    evidenceKind = 'ball-stack';
    evidenceCaption = '圓滾滾的球在疊疊樂平台上';
    trueStatement = '球沒有平平的面，沒辦法疊高高';
    sillyStatement = '球可以穩穩疊出五層高塔';
    misconception = 'roll_stack_mix';
    wrongHint = '這張牌說得對喔！球會滾走疊不起來。';
  } else if (templateIdx === 2) {
    evidenceKind = 'can-stamp';
    evidenceCaption = '罐頭積木平平的底面壓在白紙上';
    trueStatement = '罐頭平平的底面壓印出來是圓形';
    sillyStatement = '罐頭平平的底面壓印出來是正方形';
    misconception = 'stamp_face_error';
    wrongHint = '這張牌說得對喔！罐頭底面是圓圓的。';
  } else {
    evidenceKind = 'dual-classify';
    evidenceCaption = '一組不同顏色與形狀的精靈卡';
    trueStatement = '同一組精靈卡可以照顏色分，也能照形狀分';
    sillyStatement = '同一組精靈卡只能照顏色分，不能照形狀分';
    misconception = 'classify_rule_mix';
    wrongHint = '這張牌說得對喔！同一組卡片有不同分法。';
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
    id: `u7-s5-silly-${evidenceKind}-${sillyFirst ? 'a' : 'b'}`,
    promptText: '有一張精靈牌說錯了！請幫道館主抓出它。',
    evidenceKind,
    evidenceCaption,
    cards: [
      {
        id: 'card-a',
        neutralTag: '精靈牌 A',
        statement: first.statement,
        isSilly: first.isSilly,
        misconceptionOnWrong: misconception,
        wrongHint,
      },
      {
        id: 'card-b',
        neutralTag: '精靈牌 B',
        statement: second.statement,
        isSilly: second.isSilly,
        misconceptionOnWrong: misconception,
        wrongHint,
      },
    ],
  };
}

export function generateU7ThreeStepOrderChallenge(
  rng: Rng = Math.random,
): U7ThreeStepOrderChallenge {
  const templates: ReadonlyArray<{ solid: StampSolidKind; shape: PlaneShapeKind }> = [
    { solid: 'cube', shape: 'square' },
    { solid: 'box', shape: 'rectangle' },
    { solid: 'can', shape: 'circle' },
    { solid: 'roof', shape: 'triangle' },
  ];
  const chosen = pickRandom(templates, rng);
  const solidName = SOLID_LABELS[chosen.solid];
  const shapeName = PLANE_SHAPE_LABELS[chosen.shape];

  const ordered: U7StampStoryStep[] = [
    {
      id: `u7-order-0-${chosen.solid}`,
      orderIndex: 0,
      solid: chosen.solid,
      targetShape: chosen.shape,
      phase: 'pick',
      label: `先挑出${solidName}`,
    },
    {
      id: `u7-order-1-${chosen.solid}`,
      orderIndex: 1,
      solid: chosen.solid,
      targetShape: chosen.shape,
      phase: 'press',
      label: '平平的面壓在紙上',
    },
    {
      id: `u7-order-2-${chosen.solid}`,
      orderIndex: 2,
      solid: chosen.solid,
      targetShape: chosen.shape,
      phase: 'reveal',
      label: `拿起來印出${shapeName}`,
    },
  ];

  const shuffled = derangedShuffle(ordered, rng);

  return {
    kind: 'three-step-order',
    id: `u7-s5-order-${chosen.solid}`,
    promptText: '照「挑積木 ➔ 壓在紙上 ➔ 印出圖形」排順序！',
    items: [shuffled[0], shuffled[1], shuffled[2]],
  };
}

export function generateStage5Round(rng: Rng = Math.random): U7Stage5Challenge[] {
  return [
    generateU7TwoQuestionChallenge(rng),
    generateU7SillyAssistantChallenge(rng),
    generateU7ThreeStepOrderChallenge(rng),
  ];
}
