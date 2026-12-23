import { describe, expect, it } from 'vitest';
import {
  COLLAGE_BLUEPRINTS,
  derangedShuffle,
  EVERYDAY_SHAPE_OBJECTS,
  generateStage1Round,
  generateStage2Round,
  generateStage3Round,
  generateStage4Round,
  generateStage5Round,
  generateU7SillyAssistantChallenge,
  generateU7ThreeStepOrderChallenge,
  generateU7TwoQuestionChallenge,
  genPlaneShapeOptions,
  genStage1SolidOptions,
  genStage4ClassifyOptions,
  genStage4CollageCountOptions,
  hasSpiritStraightEdges,
  isSpiritRed,
  U7_STAGE5_ORDER_SETS,
  U7_STAGE5_SILLY_TEMPLATES,
} from '../engine/shapesEngine';
import { countChineseChars } from '../../../components/zhuyin/polyphoneDict';
import { clearRecentPool } from '../../../utils/recentQuestionPool';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

const FORBIDDEN_UPPER_GRADE_TERMS = [
  '圓柱',
  '角柱',
  '角錐',
  '圓錐',
  '直角',
  '銳角',
  '鈍角',
  '周長',
  '平行',
  '直徑',
  '半徑',
  '圓心',
] as const;

function assertGrade1OnlyVocabulary(text: string): void {
  for (const term of FORBIDDEN_UPPER_GRADE_TERMS) {
    expect(text, `Forbidden upper-grade term "${term}" found in "${text}"`).not.toContain(term);
  }
}

describe('shapesEngine — Exhaustive Mutual Exclusion & Blueprint Integrity', () => {
  it('verifies all 4/4 Stage 1 solid options are strictly mutually exclusive with unique answer', () => {
    const rng = createSeededRng(701);
    for (const solid of ['ball', 'can', 'cube', 'box'] as const) {
      const opts = genStage1SolidOptions(solid, rng);
      expect(opts).toHaveLength(3);
      expect(opts.filter((o) => o.isCorrect)).toHaveLength(1);
      expect(new Set(opts.map((o) => o.value)).size).toBe(3);
      expect(new Set(opts.map((o) => o.label)).size).toBe(3);
      for (const opt of opts) assertGrade1OnlyVocabulary(opt.label);
    }
  });

  it('verifies all 4/4 Stage 2 & Stage 3 plane shape options are strictly mutually exclusive', () => {
    const rng = createSeededRng(702);
    for (const shape of ['square', 'rectangle', 'triangle', 'circle'] as const) {
      const opts = genPlaneShapeOptions(shape, 'stamp_face_error', 'u7-test', rng);
      expect(opts).toHaveLength(3);
      expect(opts.filter((o) => o.isCorrect)).toHaveLength(1);
      expect(new Set(opts.map((o) => o.value)).size).toBe(3);
      expect(new Set(opts.map((o) => o.label)).size).toBe(3);
    }
  });

  it('verifies all collage blueprints have 6..10 pieces, non-overlapping grid coords, and valid counts 1..4', () => {
    expect(COLLAGE_BLUEPRINTS.length).toBeGreaterThanOrEqual(6);
    for (const bp of COLLAGE_BLUEPRINTS) {
      expect(bp.pieces.length).toBeGreaterThanOrEqual(6);
      expect(bp.pieces.length).toBeLessThanOrEqual(10);
      const coordKeys = new Set(bp.pieces.map((p) => `${p.row}-${p.col}`));
      expect(coordKeys.size).toBe(bp.pieces.length);
      assertGrade1OnlyVocabulary(bp.title);
    }

    const rng = createSeededRng(703);
    for (let cnt = 1; cnt <= 4; cnt += 1) {
      const opts = genStage4CollageCountOptions(cnt, rng);
      expect(opts).toHaveLength(3);
      expect(opts.filter((o) => o.isCorrect)).toHaveLength(1);
      expect(new Set(opts.map((o) => o.value)).size).toBe(3);
      for (const opt of opts) {
        expect(opt.value).toBeGreaterThanOrEqual(1);
      }
    }

    for (const rule of ['by-shape', 'by-color'] as const) {
      const opts = genStage4ClassifyOptions(rule, rng);
      expect(opts).toHaveLength(3);
      expect(opts.filter((o) => o.isCorrect)).toHaveLength(1);
      expect(new Set(opts.map((o) => o.value)).size).toBe(3);
    }
  });
});

describe('shapesEngine — 100-Round Continuous Random Stress Tests (Stages 1..5)', () => {
  it('passes 100 random rounds across Stages 1–4 with full coverage, zero out-of-scope terms, and <=30 Chinese chars', () => {
    const rng = createSeededRng(202607);

    for (let round = 0; round < 100; round += 1) {
      // Stage 1: 4 solids covered, never canonical order
      const s1 = generateStage1Round(rng);
      expect(s1).toHaveLength(4);
      expect(new Set(s1.map((q) => q.targetSolid)).size).toBe(4);
      expect(s1.map((q) => q.targetSolid)).not.toEqual(['ball', 'cube', 'can', 'box']);
      for (const q of s1) {
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(30);
        assertGrade1OnlyVocabulary(q.promptText);
        expect(new Set(q.options.map((o) => o.value)).size).toBe(3);
      }

      // Stage 2: 4 3D->2D stamps covered, never canonical order
      const s2 = generateStage2Round(rng);
      expect(s2).toHaveLength(4);
      expect(new Set(s2.map((q) => q.targetShape)).size).toBe(4);
      expect(s2.map((q) => q.solid)).not.toEqual(['cube', 'box', 'can', 'roof']);
      for (const q of s2) {
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(30);
        assertGrade1OnlyVocabulary(q.promptText);
        expect(new Set(q.options.map((o) => o.value)).size).toBe(3);
      }

      // Stage 3: 4 rotated/contrast shapes covered, rotated non-circle angles != 0
      const s3 = generateStage3Round(rng);
      expect(s3).toHaveLength(4);
      expect(new Set(s3.map((q) => q.targetShape)).size).toBe(4);
      for (const q of s3) {
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(30);
        assertGrade1OnlyVocabulary(q.promptText);
        if (q.targetShape !== 'circle') {
          expect(q.angleDeg).not.toBe(0);
        }
        expect(new Set(q.options.map((o) => o.value)).size).toBe(3);
      }

      // Stage 4: 2 collage + 2 classify (1 by-shape + 1 by-color), unambiguous piles
      const s4 = generateStage4Round(rng);
      expect(s4).toHaveLength(4);
      const collages = s4.filter((q) => q.kind === 'collage');
      const classifies = s4.filter((q) => q.kind === 'classify');
      expect(collages).toHaveLength(2);
      expect(classifies).toHaveLength(2);

      for (const q of collages) {
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(30);
        assertGrade1OnlyVocabulary(q.promptText);
        expect(q.targetCount).toBeGreaterThanOrEqual(1);
        expect(q.targetCount).toBeLessThanOrEqual(4);
        expect(new Set(q.options.map((o) => o.value)).size).toBe(3);
      }

      for (const q of classifies) {
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(30);
        assertGrade1OnlyVocabulary(q.promptText);
        expect(q.piles.length).toBeGreaterThanOrEqual(2);
        const totalCards = q.piles.reduce((sum, p) => sum + p.items.length, 0);
        expect(totalCards).toBe(6);

        if (q.correctRule === 'by-shape') {
          for (const pile of q.piles) {
            expect(new Set(pile.items.map((it) => it.shape)).size).toBe(1);
            expect(new Set(pile.items.map((it) => it.color)).size).toBeGreaterThan(1);
          }
        } else {
          for (const pile of q.piles) {
            expect(new Set(pile.items.map((it) => it.color)).size).toBe(1);
            expect(new Set(pile.items.map((it) => it.shape)).size).toBeGreaterThan(1);
          }
        }
      }
    }
  });

  it('passes 100 random rounds of Stage 5 (4-quadrant 2-question unique lock, 2-card silly court, deranged 3-step stamp order)', () => {
    const rng = createSeededRng(777888);

    for (let round = 0; round < 100; round += 1) {
      const s5 = generateStage5Round(rng);
      expect(s5).toHaveLength(3);

      // 1. Two-Question Guess: exact 4-quadrant partition guarantees unique target lock
      const twoQ = s5[0];
      expect(twoQ.kind).toBe('two-question-guess');
      if (twoQ.kind === 'two-question-guess') {
        expect(countChineseChars(twoQ.promptText)).toBeLessThanOrEqual(30);
        assertGrade1OnlyVocabulary(twoQ.promptText);
        expect(twoQ.candidates).toHaveLength(4);
        const target = twoQ.candidates.find((c) => c.id === twoQ.targetId);
        expect(target).toBeDefined();

        const tStraight = hasSpiritStraightEdges(target!);
        const tRed = isSpiritRed(target!);
        const survivors = twoQ.candidates.filter(
          (c) => hasSpiritStraightEdges(c) === tStraight && isSpiritRed(c) === tRed,
        );
        expect(survivors).toHaveLength(1);
        expect(survivors[0].id).toBe(twoQ.targetId);
      }

      // 2. Silly Assistant Court: 1 silly + 1 truthful, zero upper-grade terms, <=30 chars
      const silly = s5[1];
      expect(silly.kind).toBe('silly-assistant');
      if (silly.kind === 'silly-assistant') {
        expect(countChineseChars(silly.promptText)).toBeLessThanOrEqual(30);
        assertGrade1OnlyVocabulary(silly.promptText);
        assertGrade1OnlyVocabulary(silly.evidenceCaption);
        expect(silly.cards.filter((c) => c.isSilly)).toHaveLength(1);
        for (const card of silly.cards) {
          expect(countChineseChars(card.statement)).toBeLessThanOrEqual(30);
          expect(countChineseChars(card.wrongHint)).toBeLessThanOrEqual(30);
          assertGrade1OnlyVocabulary(card.statement);
        }
      }

      // 3. Three-Step Order: deranged (never [0, 1, 2])
      const order = s5[2];
      expect(order.kind).toBe('three-step-order');
      if (order.kind === 'three-step-order') {
        expect(countChineseChars(order.promptText)).toBeLessThanOrEqual(30);
        assertGrade1OnlyVocabulary(order.promptText);
        expect(order.items).toHaveLength(3);
        const indices = order.items.map((it) => it.orderIndex);
        expect(indices).not.toEqual([0, 1, 2]);
        expect(new Set(indices)).toEqual(new Set([0, 1, 2]));
        for (const step of order.items) {
          expect(countChineseChars(step.label)).toBeLessThanOrEqual(30);
          assertGrade1OnlyVocabulary(step.label);
        }
      }
    }
  });

  it('derangedShuffle never leaves 3-element arrays in identity order across 100 runs', () => {
    const rng = createSeededRng(77);
    const input = ['x', 'y', 'z'] as const;
    for (let i = 0; i < 100; i += 1) {
      expect(derangedShuffle(input, rng)).not.toEqual(['x', 'y', 'z']);
    }
  });
});

describe('shapesEngine — Variety Expansion & Cooldown Anti-Repetition', () => {
  it('provides 6-8 everyday objects per 2D shape, >= 8 collage blueprints, 8/8 Silly Assistant zero-repeat, 6/6 Three-Step Order zero-repeat, and 4/4 Two-Question quadrant rotation', () => {
    clearRecentPool();
    for (const shape of ['square', 'rectangle', 'triangle', 'circle'] as const) {
      const objs = EVERYDAY_SHAPE_OBJECTS[shape];
      expect(objs.length).toBeGreaterThanOrEqual(6);
      expect(objs.length).toBeLessThanOrEqual(8);
      for (const obj of objs) {
        assertGrade1OnlyVocabulary(obj.name);
        expect(obj.name).not.toContain('對稱軸');
        expect(obj.name).not.toContain('平行四邊形');
      }
    }
    expect(COLLAGE_BLUEPRINTS.length).toBeGreaterThanOrEqual(8);
    expect(U7_STAGE5_SILLY_TEMPLATES).toHaveLength(8);
    expect(U7_STAGE5_ORDER_SETS).toHaveLength(6);

    const rng = createSeededRng(70707);

    // 8 consecutive Silly Assistant plays -> 0 repeats
    const sillyIds: string[] = [];
    for (let i = 0; i < 8; i += 1) {
      const ch = generateU7SillyAssistantChallenge(rng);
      sillyIds.push(ch.templateId);
      assertGrade1OnlyVocabulary(ch.evidenceCaption);
      expect(countChineseChars(ch.evidenceCaption)).toBeLessThanOrEqual(30);
      for (const card of ch.cards) {
        assertGrade1OnlyVocabulary(card.statement);
        expect(countChineseChars(card.statement)).toBeLessThanOrEqual(30);
        expect(countChineseChars(card.wrongHint)).toBeLessThanOrEqual(30);
      }
    }
    expect(new Set(sillyIds).size).toBe(8);

    // 6 consecutive Three-Step Order plays -> 0 repeats
    const orderIds: string[] = [];
    for (let i = 0; i < 6; i += 1) {
      const ch = generateU7ThreeStepOrderChallenge(rng);
      orderIds.push(ch.setId);
      assertGrade1OnlyVocabulary(ch.promptText);
      expect(countChineseChars(ch.promptText)).toBeLessThanOrEqual(30);
      for (const step of ch.items) {
        assertGrade1OnlyVocabulary(step.label);
        expect(countChineseChars(step.label)).toBeLessThanOrEqual(30);
      }
    }
    expect(new Set(orderIds).size).toBe(6);

    // 4 consecutive Two-Question plays -> cycles all 4 quadrants without repeating
    const targetIds: string[] = [];
    for (let i = 0; i < 4; i += 1) {
      const ch = generateU7TwoQuestionChallenge(rng);
      targetIds.push(ch.targetId);
    }
    expect(new Set(targetIds).size).toBe(4);

    // 4 consecutive Stage 4 rounds cover all 8 collage blueprints cleanly
    const seenBlueprints = new Set<string>();
    for (let i = 0; i < 4; i += 1) {
      const round = generateStage4Round(rng);
      for (const q of round) {
        if (q.kind === 'collage') seenBlueprints.add(q.blueprint.id);
      }
    }
    expect(seenBlueprints.size).toBe(8);
  });
});
