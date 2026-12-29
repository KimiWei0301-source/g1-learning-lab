/**
 * Pure TypeScript core engine for Nanyi Grade 1 Sem 1 Unit 7 《認識形狀》.
 * ZERO React dependencies. Strictly adheres to Taiwan 108 Curriculum s-I-1, S-1-2, D-1-1:
 * - Solid blocks use Grade-1 everyday vocabulary only (球、罐頭積木、正方盒子、長方盒子、三角屋頂積木)
 * - 2D shapes use the 4 Grade-1 formal names only (正方形、長方形、三角形、圓形)
 * - ZERO out-of-scope upper-grade geometry terminology
 */

import type { Unit07MisconceptionCode } from '../../../types/learning';
import { pickWithCooldown } from '../../../utils/recentQuestionPool';
import { pickG1MathStorySkin } from '../../../utils/g1s1MathStorySkins';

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

// ---------------------------------------------------------------------------
// Everyday Real-World Shape Object Catalog (7 everyday objects per 2D shape)
// Strictly Grade-1 everyday vocabulary; zero upper-grade geometry jargon.
// ---------------------------------------------------------------------------

export interface EverydayShapeObject {
  id: string;
  name: string;
  shape: PlaneShapeKind;
}

export const EVERYDAY_SHAPE_OBJECTS: Readonly<Record<PlaneShapeKind, readonly EverydayShapeObject[]>> = {
  square: [
    { id: 'sq-biscuit', name: '方塊餅乾', shape: 'square' },
    { id: 'sq-magic-cube', name: '魔術方塊面', shape: 'square' },
    { id: 'sq-origami', name: '方色紙', shape: 'square' },
    { id: 'sq-handkerchief', name: '方手帕', shape: 'square' },
    { id: 'sq-chess-tile', name: '棋盤方格', shape: 'square' },
    { id: 'sq-sticky-note', name: '便利貼', shape: 'square' },
    { id: 'sq-coaster', name: '方杯墊', shape: 'square' },
  ],
  rectangle: [
    { id: 'rect-book', name: '故事繪本', shape: 'rectangle' },
    { id: 'rect-door', name: '教室門板', shape: 'rectangle' },
    { id: 'rect-board', name: '大黑板', shape: 'rectangle' },
    { id: 'rect-envelope', name: '長信封', shape: 'rectangle' },
    { id: 'rect-pencilbox', name: '鉛筆盒蓋', shape: 'rectangle' },
    { id: 'rect-ticket', name: '火車票', shape: 'rectangle' },
    { id: 'rect-towel', name: '長毛巾', shape: 'rectangle' },
  ],
  triangle: [
    { id: 'tri-pizza', name: '披薩片', shape: 'triangle' },
    { id: 'tri-onigiri', name: '三角飯糰', shape: 'triangle' },
    { id: 'tri-sandwich', name: '三明治', shape: 'triangle' },
    { id: 'tri-flag', name: '三角旗', shape: 'triangle' },
    { id: 'tri-roadsign', name: '山峰路標', shape: 'triangle' },
    { id: 'tri-hanger', name: '衣架框', shape: 'triangle' },
    { id: 'tri-sail', name: '小船帆', shape: 'triangle' },
  ],
  circle: [
    { id: 'cir-wheel', name: '小車輪', shape: 'circle' },
    { id: 'cir-coin', name: '亮硬幣', shape: 'circle' },
    { id: 'cir-clock', name: '大時鐘面', shape: 'circle' },
    { id: 'cir-steering', name: '方向盤', shape: 'circle' },
    { id: 'cir-plate', name: '圓餐盤', shape: 'circle' },
    { id: 'cir-button', name: '圓扣子', shape: 'circle' },
    { id: 'cir-moon', name: '大滿月', shape: 'circle' },
  ],
} as const;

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

const STAGE1_PROMPTS_BY_SOLID: Readonly<
  Record<RampSolidKind, ReadonlyArray<{ id: string; text: string }>>
> = {
  ball: [
    { id: 'ball-slope', text: '哪一種積木放上斜坡最容易滾動，也沒辦法疊高高？' },
    { id: 'ball-baseball', text: '哪一種積木像棒球一樣圓滾滾，最會滾又疊不穩？' },
    { id: 'ball-marble', text: '哪一種積木像小彈珠沒有平平的面，一推就滾走？' },
  ],
  cube: [
    { id: 'cube-six', text: '哪一種積木六面都平平一樣大，最適合疊高高？' },
    { id: 'cube-dice', text: '哪一種積木像骰子一樣方方正正，每一面都一樣大？' },
    { id: 'cube-magic', text: '哪一種積木像魔術方塊，四面八方都平平好堆疊？' },
  ],
  can: [
    { id: 'can-roll-stack', text: '哪一種積木躺著會滾動，站著平平的也能疊高高？' },
    { id: 'can-drink', text: '哪一種積木像飲料罐，躺著滾走、站起來卻疊得穩？' },
    { id: 'can-bottle', text: '哪一種積木像圓水壺，有平平底面也能躺著滾動？' },
  ],
  box: [
    { id: 'box-long', text: '哪一種積木有長長平平的面，好堆疊又不會滾？' },
    { id: 'box-milk', text: '哪一種積木像牛奶盒，有長長的面、疊起來很穩？' },
    { id: 'box-tissue', text: '哪一種積木像面紙盒，放斜坡不會滾、疊起來穩？' },
  ],
};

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
  const canonicalSolids: readonly RampSolidKind[] = ['ball', 'cube', 'can', 'box'];
  const orderedSolids = derangedShuffle(canonicalSolids, rng);
  return orderedSolids.map((solid, idx) => {
    if (idx % 2 === 0) {
      const softSkin = pickG1MathStorySkin('u7', { rng });
      return {
        id: `u7-s1-${solid}-${softSkin.id}`,
        targetSolid: solid,
        promptText: softSkin.formatStage1RollStack(solid),
        options: genStage1SolidOptions(solid, rng),
      };
    }
    const [prompt] = pickWithCooldown(
      `u7-s1-prompt-${solid}`,
      STAGE1_PROMPTS_BY_SOLID[solid],
      1,
      (p) => p.id,
      rng,
    );
    return {
      id: `u7-s1-${solid}-${prompt.id}`,
      targetSolid: solid,
      promptText: prompt.text,
      options: genStage1SolidOptions(solid, rng),
    };
  });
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

const STAGE2_STAMP_PROMPTS: Readonly<
  Record<StampSolidKind, { targetShape: PlaneShapeKind; prompts: ReadonlyArray<{ id: string; text: string }> }>
> = {
  cube: {
    targetShape: 'square',
    prompts: [
      { id: 'cube-pad', text: '把正方盒子平平壓在印泥上，會印出哪種形狀？' },
      { id: 'cube-biscuit', text: '像魔術方塊壓在畫紙上，印出像餅乾的哪種形狀？' },
      { id: 'cube-dice', text: '把骰子形狀的正方盒子蓋印，會出現哪種形狀？' },
    ],
  },
  box: {
    targetShape: 'rectangle',
    prompts: [
      { id: 'box-pad', text: '把長方盒子長長的面壓在紙上，會印出哪種形狀？' },
      { id: 'box-book', text: '像牛奶盒長長的面壓印，印出像繪本的哪種形狀？' },
      { id: 'box-door', text: '把長方盒子蓋印在紙上，印出像門板的哪種形狀？' },
    ],
  },
  can: {
    targetShape: 'circle',
    prompts: [
      { id: 'can-pad', text: '把罐頭積木平平的底面壓在紙上，會印出哪種形狀？' },
      { id: 'can-wheel', text: '把罐頭積木站著蓋印，印出像車輪的哪種形狀？' },
      { id: 'can-coin', text: '罐頭底面壓在畫紙上，印出像硬幣的哪種形狀？' },
    ],
  },
  roof: {
    targetShape: 'triangle',
    prompts: [
      { id: 'roof-pad', text: '把三角屋頂積木壓在印泥上，會印出哪種形狀？' },
      { id: 'roof-pizza', text: '屋頂積木尖尖的面蓋印，印出像披薩片的哪種形狀？' },
      { id: 'roof-onigiri', text: '屋頂積木壓在畫紙上，印出像飯糰的哪種形狀？' },
    ],
  },
};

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
  const canonicalSolids: readonly StampSolidKind[] = ['cube', 'box', 'can', 'roof'];
  const orderedSolids = derangedShuffle(canonicalSolids, rng);
  return orderedSolids.map((solid, idx) => {
    const spec = STAGE2_STAMP_PROMPTS[solid];
    if (idx % 2 === 0) {
      const softSkin = pickG1MathStorySkin('u7', { rng });
      return {
        id: `u7-s2-${solid}-${spec.targetShape}-${softSkin.id}`,
        solid,
        targetShape: spec.targetShape,
        promptText: softSkin.formatStage2Stamp(solid, SOLID_LABELS[solid]),
        options: genPlaneShapeOptions(spec.targetShape, 'stamp_face_error', 'u7-s2', rng),
      };
    }
    const [prompt] = pickWithCooldown(
      `u7-s2-prompt-${solid}`,
      spec.prompts,
      1,
      (p) => p.id,
      rng,
    );
    return {
      id: `u7-s2-${solid}-${spec.targetShape}-${prompt.id}`,
      solid,
      targetShape: spec.targetShape,
      promptText: prompt.text,
      options: genPlaneShapeOptions(spec.targetShape, 'stamp_face_error', 'u7-s2', rng),
    };
  });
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
  everydayObjectName?: string;
  promptText: string;
  options: readonly U7ChoiceOption<PlaneShapeKind>[];
}

const SQUARE_ANGLES = [45, 135, 30, 60] as const;
const TRIANGLE_ANGLES = [180, 90, 270, 135] as const;
const RECT_ANGLES = [90, 30, 60, 120] as const;
const CIRCLE_SCALES = ['large', 'small', 'normal'] as const;

export function generateStage3Round(rng: Rng = Math.random): Stage3RotatedShapeQuestion[] {
  const [squareAngle] = pickWithCooldown(
    'u7-s3-sq-angle',
    SQUARE_ANGLES,
    1,
    (a) => String(a),
    rng,
  );
  const [triAngle] = pickWithCooldown(
    'u7-s3-tri-angle',
    TRIANGLE_ANGLES,
    1,
    (a) => String(a),
    rng,
  );
  const [rectAngle] = pickWithCooldown(
    'u7-s3-rect-angle',
    RECT_ANGLES,
    1,
    (a) => String(a),
    rng,
  );
  const [circleScale] = pickWithCooldown(
    'u7-s3-cir-scale',
    CIRCLE_SCALES,
    1,
    (s) => s,
    rng,
  );

  const [sqObj] = pickWithCooldown(
    'u7-s3-obj-square',
    EVERYDAY_SHAPE_OBJECTS.square,
    1,
    (o) => o.id,
    rng,
  );
  const [triObj] = pickWithCooldown(
    'u7-s3-obj-triangle',
    EVERYDAY_SHAPE_OBJECTS.triangle,
    1,
    (o) => o.id,
    rng,
  );
  const [rectObj] = pickWithCooldown(
    'u7-s3-obj-rectangle',
    EVERYDAY_SHAPE_OBJECTS.rectangle,
    1,
    (o) => o.id,
    rng,
  );
  const [cirObj] = pickWithCooldown(
    'u7-s3-obj-circle',
    EVERYDAY_SHAPE_OBJECTS.circle,
    1,
    (o) => o.id,
    rng,
  );

  const colors = shuffleArray<SpiritColor>(['purple', 'blue', 'red', 'green'], rng);

  const canonical: Stage3RotatedShapeQuestion[] = [
    {
      id: `u7-s3-sq-${squareAngle}-${sqObj.id}`,
      targetShape: 'square',
      angleDeg: squareAngle,
      sizeScale: 'normal',
      color: colors[0],
      everydayObjectName: sqObj.name,
      promptText: `這個圖形像斜放的${sqObj.name}，它是哪一種形狀？`,
      options: genPlaneShapeOptions('square', 'rotated_shape_trap', 'u7-s3-sq', rng),
    },
    {
      id: `u7-s3-tri-${triAngle}-${triObj.id}`,
      targetShape: 'triangle',
      angleDeg: triAngle,
      sizeScale: 'normal',
      color: colors[1],
      everydayObjectName: triObj.name,
      promptText:
        triAngle === 180
          ? `這個圖形像倒放的${triObj.name}，它是哪一種形狀？`
          : `這個圖形像側放的${triObj.name}，它是哪一種形狀？`,
      options: genPlaneShapeOptions('triangle', 'rotated_shape_trap', 'u7-s3-tri', rng),
    },
    {
      id: `u7-s3-rect-${rectAngle}-${rectObj.id}`,
      targetShape: 'rectangle',
      angleDeg: rectAngle,
      sizeScale: 'normal',
      color: colors[2],
      everydayObjectName: rectObj.name,
      promptText: `這個圖形像轉個方向放的${rectObj.name}，它是哪種形狀？`,
      options: genPlaneShapeOptions('rectangle', 'rotated_shape_trap', 'u7-s3-rect', rng),
    },
    {
      id: `u7-s3-cir-${circleScale}-${cirObj.id}`,
      targetShape: 'circle',
      angleDeg: 0,
      sizeScale: circleScale,
      color: colors[3],
      everydayObjectName: cirObj.name,
      promptText: `這個彎彎沒尖角的圖形像${cirObj.name}，它是哪種形狀？`,
      options: genPlaneShapeOptions('circle', 'rotated_shape_trap', 'u7-s3-cir', rng),
    },
  ];

  const ordered = derangedShuffle(canonical, rng);
  return ordered.map((q, idx) => {
    if (idx % 2 !== 0) return q;
    const softSkin = pickG1MathStorySkin('u7', { rng });
    return {
      ...q,
      promptText: softSkin.formatStage3Rotated(q.targetShape, q.angleDeg),
    };
  });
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
  {
    id: 'dino-spirit',
    title: '恐龍積木精靈',
    pieces: [
      { id: 'dn-0', shape: 'square', color: 'green', row: 0, col: 0 },
      { id: 'dn-1', shape: 'triangle', color: 'yellow', row: 0, col: 1 },
      { id: 'dn-2', shape: 'triangle', color: 'yellow', row: 0, col: 2 },
      { id: 'dn-3', shape: 'rectangle', color: 'green', row: 1, col: 1 },
      { id: 'dn-4', shape: 'rectangle', color: 'green', row: 1, col: 2 },
      { id: 'dn-5', shape: 'triangle', color: 'red', row: 1, col: 3 },
      { id: 'dn-6', shape: 'circle', color: 'blue', row: 2, col: 1 },
      { id: 'dn-7', shape: 'square', color: 'purple', row: 2, col: 2 },
    ],
  },
  {
    id: 'racecar-spirit',
    title: '極速賽車精靈',
    pieces: [
      { id: 'rc-0', shape: 'triangle', color: 'red', row: 0, col: 1 },
      { id: 'rc-1', shape: 'square', color: 'blue', row: 0, col: 2 },
      { id: 'rc-2', shape: 'rectangle', color: 'red', row: 1, col: 0 },
      { id: 'rc-3', shape: 'rectangle', color: 'red', row: 1, col: 1 },
      { id: 'rc-4', shape: 'rectangle', color: 'yellow', row: 1, col: 2 },
      { id: 'rc-5', shape: 'triangle', color: 'purple', row: 1, col: 3 },
      { id: 'rc-6', shape: 'circle', color: 'green', row: 2, col: 0 },
      { id: 'rc-7', shape: 'circle', color: 'green', row: 2, col: 3 },
    ],
  },
];

const CLASSIFY_PROMPT_VARIANTS: ReadonlyArray<{ id: string; text: string }> = [
  { id: 'cls-1', text: '觀察這組能量精靈卡，它們是怎麼分堆的呢？' },
  { id: 'cls-2', text: '看看這組分好的精靈卡，它是照什麼來分堆？' },
  { id: 'cls-3', text: '道館主把精靈排好隊了，這是照哪種方法分堆？' },
  { id: 'cls-4', text: '比比看每一堆裡面的精靈，它們是照什麼分類？' },
  { id: 'cls-5', text: '小幫手整理好精靈卡片了，是照哪種規則分堆？' },
  { id: 'cls-6', text: '仔細看這幾堆能量精靈，它們是照什麼分在一起？' },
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
  const chosenBlueprints = pickWithCooldown(
    'u7-s4-collage-blueprints',
    COLLAGE_BLUEPRINTS,
    2,
    (bp) => bp.id,
    rng,
  );

  const collageQs: Stage4ShapeQuestion[] = chosenBlueprints.map((bp, idx) => {
    const validTargets = ALL_PLANE_SHAPES.filter((sh) => {
      const cnt = bp.pieces.filter((p) => p.shape === sh).length;
      return cnt >= 1 && cnt <= 4;
    });
    const [targetShape] = pickWithCooldown(
      `u7-s4-bp-shape-${bp.id}`,
      validTargets,
      1,
      (sh) => sh,
      rng,
    );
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

  const [shapePileCount] = pickWithCooldown(
    'u7-s4-pile-count',
    [2, 3] as const,
    1,
    (n) => String(n),
    rng,
  );
  const colorPileCount = shapePileCount === 2 ? 3 : 2;
  const [clsPrompt] = pickWithCooldown(
    'u7-s4-cls-prompts',
    CLASSIFY_PROMPT_VARIANTS,
    1,
    (p) => p.id,
    rng,
  );
  const softClassifyPrompt = pickG1MathStorySkin('u7', { rng }).formatStage4Classify();

  const classifyQs: Stage4ShapeQuestion[] = [
    {
      id: `u7-s4-cls-shape-${shapePileCount}`,
      kind: 'classify',
      correctRule: 'by-shape',
      piles: buildClassifyPiles('by-shape', shapePileCount, rng),
      promptText: softClassifyPrompt,
      options: genStage4ClassifyOptions('by-shape', rng),
    },
    {
      id: `u7-s4-cls-color-${colorPileCount}`,
      kind: 'classify',
      correctRule: 'by-color',
      piles: buildClassifyPiles('by-color', colorPileCount, rng),
      promptText: clsPrompt.text,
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

export type U7SillyEvidenceKind =
  | 'rotated-square'
  | 'ball-stack'
  | 'can-stamp'
  | 'dual-classify'
  | 'circle-corners'
  | 'triangle-sides'
  | 'square-equal-sides'
  | 'rectangle-equal-sides';

export interface U7SillyAssistantChallenge {
  kind: 'silly-assistant';
  id: string;
  templateId: string;
  promptText: string;
  evidenceKind: U7SillyEvidenceKind;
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
  setId: string;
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

const U7_QUADRANTS: readonly ShapeSpiritCandidate['quadrant'][] = [
  'red-round',
  'blue-round',
  'red-straight',
  'blue-straight',
] as const;

export function generateU7TwoQuestionChallenge(rng: Rng = Math.random): U7TwoQuestionChallenge {
  const [redStraightShape] = pickWithCooldown(
    'u7-s5-2q-red-shape',
    STRAIGHT_SHAPES,
    1,
    (s) => s,
    rng,
  );
  const [blueStraightShape] = pickWithCooldown(
    'u7-s5-2q-blue-shape',
    STRAIGHT_SHAPES,
    1,
    (s) => s,
    rng,
  );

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
  const [targetQuadrant] = pickWithCooldown('u7-s5-2q-target', U7_QUADRANTS, 1, (q) => q, rng);
  const target = candidates.find((c) => c.quadrant === targetQuadrant) ?? candidates[0];

  return {
    kind: 'two-question-guess',
    id: `u7-s5-2q-${target.id}-${redStraightShape}-${blueStraightShape}`,
    promptText: '猜猜哪隻能量精靈要出場？問道館主兩題！',
    candidates,
    targetId: target.id,
  };
}

export interface U7SillyTemplateSpec {
  id: string;
  evidenceKind: U7SillyEvidenceKind;
  evidenceCaption: string;
  trueStatement: string;
  sillyStatement: string;
  misconception: Unit07MisconceptionCode;
  wrongHint: string;
}

/** 8 distinct Grade-1 Shapes misconception templates (cooldown guarantees 8 consecutive plays with 0 repeats). */
export const U7_STAGE5_SILLY_TEMPLATES: readonly U7SillyTemplateSpec[] = [
  {
    id: 'u7-silly-rotated-square',
    evidenceKind: 'rotated-square',
    evidenceCaption: '四邊一樣長的正方形轉斜放著',
    trueStatement: '轉斜放著還是正方形，名字沒有變',
    sillyStatement: '尖尖朝上就變三角形，不是正方形',
    misconception: 'rotated_shape_trap',
    wrongHint: '這張牌說得對喔！形狀轉身名字還是一樣。',
  },
  {
    id: 'u7-silly-ball-stack',
    evidenceKind: 'ball-stack',
    evidenceCaption: '圓滾滾的球在疊疊樂平台上',
    trueStatement: '球沒有平平的面，沒辦法疊高高',
    sillyStatement: '球可以穩穩疊出五層高塔',
    misconception: 'roll_stack_mix',
    wrongHint: '這張牌說得對喔！球會滾走疊不起來。',
  },
  {
    id: 'u7-silly-can-stamp',
    evidenceKind: 'can-stamp',
    evidenceCaption: '罐頭積木平平的底面壓在白紙上',
    trueStatement: '罐頭平平的底面壓印出來是圓形',
    sillyStatement: '罐頭平平的底面壓印出來是正方形',
    misconception: 'stamp_face_error',
    wrongHint: '這張牌說得對喔！罐頭底面是圓圓的。',
  },
  {
    id: 'u7-silly-dual-classify',
    evidenceKind: 'dual-classify',
    evidenceCaption: '一組不同顏色與形狀的精靈卡',
    trueStatement: '同一組精靈卡可以照顏色分，也能照形狀分',
    sillyStatement: '同一組精靈卡只能照顏色分，不能照形狀分',
    misconception: 'classify_rule_mix',
    wrongHint: '這張牌說得對喔！同一組卡片有不同分法。',
  },
  {
    id: 'u7-silly-circle-corners',
    evidenceKind: 'circle-corners',
    evidenceCaption: '像小車輪和亮硬幣一樣的圓形',
    trueStatement: '圓形邊緣彎彎的，沒有尖尖的角',
    sillyStatement: '圓形有尖尖的角，和三角形一樣',
    misconception: 'rotated_shape_trap',
    wrongHint: '這張牌說得對喔！圓形彎彎的沒有尖角。',
  },
  {
    id: 'u7-silly-triangle-sides',
    evidenceKind: 'triangle-sides',
    evidenceCaption: '像披薩片和三角飯糰的三角形',
    trueStatement: '三角形有 3 條直直的邊和 3 個尖角',
    sillyStatement: '三角形有 4 條直直的邊，像盒子一樣',
    misconception: 'stamp_face_error',
    wrongHint: '這張牌說得對喔！數數看三角形只有 3 條邊。',
  },
  {
    id: 'u7-silly-square-sides',
    evidenceKind: 'square-equal-sides',
    evidenceCaption: '像方塊餅乾和魔術方塊面的正方形',
    trueStatement: '正方形的 4 條直邊全都一樣長',
    sillyStatement: '正方形的邊一長一短，不一樣長',
    misconception: 'rotated_shape_trap',
    wrongHint: '這張牌說得對喔！正方形四條邊一樣長。',
  },
  {
    id: 'u7-silly-rect-sides',
    evidenceKind: 'rectangle-equal-sides',
    evidenceCaption: '像故事繪本和門板的長方形',
    trueStatement: '長方形的邊有長有短，長長扁扁的',
    sillyStatement: '長方形的 4 條邊全都一樣長',
    misconception: 'rotated_shape_trap',
    wrongHint: '這張牌說得對喔！長方形的邊有長也有短。',
  },
] as const;

export function generateU7SillyAssistantChallenge(
  rng: Rng = Math.random,
): U7SillyAssistantChallenge {
  const [template] = pickWithCooldown(
    'u7-s5-silly',
    U7_STAGE5_SILLY_TEMPLATES,
    1,
    (t) => t.id,
    rng,
  );

  const sillyFirst = rng() < 0.5;
  const first = sillyFirst
    ? { statement: template.sillyStatement, isSilly: true }
    : { statement: template.trueStatement, isSilly: false };
  const second = sillyFirst
    ? { statement: template.trueStatement, isSilly: false }
    : { statement: template.sillyStatement, isSilly: true };

  return {
    kind: 'silly-assistant',
    id: `u7-s5-silly-${template.id}-${sillyFirst ? 'a' : 'b'}`,
    templateId: template.id,
    promptText: '有一張精靈牌說錯了！請幫道館主抓出它。',
    evidenceKind: template.evidenceKind,
    evidenceCaption: template.evidenceCaption,
    cards: [
      {
        id: 'card-a',
        neutralTag: '精靈牌 A',
        statement: first.statement,
        isSilly: first.isSilly,
        misconceptionOnWrong: template.misconception,
        wrongHint: template.wrongHint,
      },
      {
        id: 'card-b',
        neutralTag: '精靈牌 B',
        statement: second.statement,
        isSilly: second.isSilly,
        misconceptionOnWrong: template.misconception,
        wrongHint: template.wrongHint,
      },
    ],
  };
}

export interface U7OrderStorySet {
  id: string;
  solid: StampSolidKind;
  shape: PlaneShapeKind;
  promptText: string;
  labels: readonly [string, string, string];
}

/** 6 distinct 3-step stamping order sets (cooldown guarantees 6 consecutive plays with 0 repeats). */
export const U7_STAGE5_ORDER_SETS: readonly U7OrderStorySet[] = [
  {
    id: 'u7-order-cube',
    solid: 'cube',
    shape: 'square',
    promptText: '照「挑積木 ➔ 壓在紙上 ➔ 印出圖形」排順序！',
    labels: ['先挑出正方盒子', '平平的面壓在紙上', '拿起來印出正方形'],
  },
  {
    id: 'u7-order-box',
    solid: 'box',
    shape: 'rectangle',
    promptText: '照「挑積木 ➔ 壓在紙上 ➔ 印出圖形」排順序！',
    labels: ['先挑出長方盒子', '長長的面壓在紙上', '拿起來印出長方形'],
  },
  {
    id: 'u7-order-can',
    solid: 'can',
    shape: 'circle',
    promptText: '照「挑積木 ➔ 壓在紙上 ➔ 印出圖形」排順序！',
    labels: ['先挑出罐頭積木', '圓圓底面壓在紙上', '拿起來印出圓形'],
  },
  {
    id: 'u7-order-roof',
    solid: 'roof',
    shape: 'triangle',
    promptText: '照「挑積木 ➔ 壓在紙上 ➔ 印出圖形」排順序！',
    labels: ['先挑出三角屋頂積木', '平平的面壓在紙上', '拿起來印出三角形'],
  },
  {
    id: 'u7-order-magic-cube',
    solid: 'cube',
    shape: 'square',
    promptText: '照「挑魔術方塊 ➔ 蓋印 ➔ 看到方塊」排順序！',
    labels: ['先挑出魔術方塊', '沾印泥平壓在畫紙上', '印出像餅乾的正方形'],
  },
  {
    id: 'u7-order-drink-can',
    solid: 'can',
    shape: 'circle',
    promptText: '照「挑飲料罐 ➔ 蓋印 ➔ 看到圓輪」排順序！',
    labels: ['先挑出飲料罐積木', '站著平壓在畫紙上', '印出像車輪的圓形'],
  },
] as const;

export function generateU7ThreeStepOrderChallenge(
  rng: Rng = Math.random,
): U7ThreeStepOrderChallenge {
  const [chosen] = pickWithCooldown(
    'u7-s5-order',
    U7_STAGE5_ORDER_SETS,
    1,
    (s) => s.id,
    rng,
  );

  const ordered: U7StampStoryStep[] = [
    {
      id: `u7-order-${chosen.id}-0`,
      orderIndex: 0,
      solid: chosen.solid,
      targetShape: chosen.shape,
      phase: 'pick',
      label: chosen.labels[0],
    },
    {
      id: `u7-order-${chosen.id}-1`,
      orderIndex: 1,
      solid: chosen.solid,
      targetShape: chosen.shape,
      phase: 'press',
      label: chosen.labels[1],
    },
    {
      id: `u7-order-${chosen.id}-2`,
      orderIndex: 2,
      solid: chosen.solid,
      targetShape: chosen.shape,
      phase: 'reveal',
      label: chosen.labels[2],
    },
  ];

  const shuffled = derangedShuffle(ordered, rng);

  return {
    kind: 'three-step-order',
    id: `u7-s5-order-${chosen.id}`,
    setId: chosen.id,
    promptText: chosen.promptText,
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
