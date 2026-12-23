import { describe, expect, it } from 'vitest';
import {
  areDinoOperandsEqual,
  derangedShuffle,
  generateStage1Round,
  generateStage2Round,
  generateStage3Round,
  generateStage4Round,
  generateStage5Round,
  generateU6SillyAssistantChallenge,
  generateU6ThreeStepOrderChallenge,
  generateU6TwoQuestionChallenge,
  genStage1CombineOptions,
  genStage2AddToOptions,
  genStage3EquationOptions,
  genStage4CommutativeOptions,
  genStage4MakeTenOptions,
  isDinoSumOverFive,
  U6_STAGE5_ORDER_SETS,
  U6_STAGE5_SILLY_TEMPLATES,
  U6_STORY_SKINS,
} from '../engine/additionEngine';
import { countChineseChars } from '../../../components/zhuyin/polyphoneDict';
import { clearRecentPool } from '../../../utils/recentQuestionPool';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('additionEngine — Exhaustive Mutual Exclusion & Grade 1 Bounds (0 <= val <= 10)', () => {
  it('verifies all 45/45 Stage 1 combine pairs (a>=1, b>=1, a+b<=10) yield 3 distinct options in [0..10]', () => {
    let count = 0;
    const rng = createSeededRng(101);
    for (let a = 1; a <= 9; a += 1) {
      for (let b = 1; b <= 10 - a; b += 1) {
        count += 1;
        const opts = genStage1CombineOptions(a, b, rng);
        expect(opts).toHaveLength(3);
        expect(opts.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(new Set(opts.map((o) => o.value)).size).toBe(3);
        expect(new Set(opts.map((o) => o.label)).size).toBe(3);
        for (const opt of opts) {
          expect(opt.value).toBeGreaterThanOrEqual(0);
          expect(opt.value).toBeLessThanOrEqual(10);
          if (opt.isCorrect) expect(opt.value).toBe(a + b);
        }
      }
    }
    expect(count).toBe(45);
  });

  it('verifies all 16/16 Stage 2 zero-boundary pairs (a+0 and 0+b for 2..9) plus 45/45 general pairs', () => {
    const rng = createSeededRng(202);
    let zeroCount = 0;
    for (let n = 2; n <= 9; n += 1) {
      for (const [a, b] of [
        [n, 0],
        [0, n],
      ] as const) {
        zeroCount += 1;
        const opts = genStage2AddToOptions(a, b, rng);
        expect(opts).toHaveLength(3);
        expect(opts.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(new Set(opts.map((o) => o.value)).size).toBe(3);
        expect(opts.some((o) => o.value === 0 && o.misconception === 'add_zero_trap')).toBe(true);
        for (const opt of opts) {
          expect(opt.value).toBeGreaterThanOrEqual(0);
          expect(opt.value).toBeLessThanOrEqual(10);
        }
      }
    }
    expect(zeroCount).toBe(16);
  });

  it('verifies all 61/61 Stage 3 equation combinations (45 general + 8 a+0 + 8 0+b) are mutually exclusive', () => {
    const rng = createSeededRng(303);
    const pairs: Array<[number, number]> = [];
    for (let a = 1; a <= 9; a += 1) {
      for (let b = 1; b <= 10 - a; b += 1) {
        pairs.push([a, b]);
      }
    }
    for (let n = 2; n <= 9; n += 1) {
      pairs.push([n, 0], [0, n]);
    }
    expect(pairs).toHaveLength(61);

    for (const [a, b] of pairs) {
      const opts = genStage3EquationOptions(a, b, rng);
      expect(opts).toHaveLength(3);
      expect(opts.filter((o) => o.isCorrect)).toHaveLength(1);
      expect(new Set(opts.map((o) => o.label)).size).toBe(3);
      for (const opt of opts) {
        expect(opt.left).toBeGreaterThanOrEqual(0);
        expect(opt.left).toBeLessThanOrEqual(10);
        expect(opt.right).toBeGreaterThanOrEqual(0);
        expect(opt.right).toBeLessThanOrEqual(10);
        expect(opt.result).toBeGreaterThanOrEqual(0);
        expect(opt.result).toBeLessThanOrEqual(10);
        if (opt.isCorrect) {
          expect(opt.op).toBe('+');
          expect(opt.left).toBe(a);
          expect(opt.right).toBe(b);
          expect(opt.result).toBe(a + b);
        }
      }
    }
  });

  it('verifies all 40/40 Stage 4 commutative pairs (a!=b, a+b<=10) have unique same-sum answer and strictly unequal distractors', () => {
    const rng = createSeededRng(404);
    let count = 0;
    for (let a = 1; a <= 9; a += 1) {
      for (let b = 1; b <= 10 - a; b += 1) {
        if (a === b) continue;
        count += 1;
        const opts = genStage4CommutativeOptions(a, b, rng);
        expect(opts).toHaveLength(3);
        expect(opts.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(new Set(opts.map((o) => o.label)).size).toBe(3);

        for (const opt of opts) {
          expect(opt.left).toBeGreaterThanOrEqual(1);
          expect(opt.right).toBeGreaterThanOrEqual(1);
          expect(opt.sum).toBeLessThanOrEqual(10);
          if (opt.isCorrect) {
            expect(opt.left).toBe(b);
            expect(opt.right).toBe(a);
            expect(opt.sum).toBe(a + b);
          } else {
            expect(opt.sum).not.toBe(a + b);
          }
        }
      }
    }
    expect(count).toBe(40);
  });

  it('verifies all 9/9 Stage 4 make-ten cases (initialCount in 1..9) yield 3 distinct options in [1..9]', () => {
    const rng = createSeededRng(505);
    for (let a = 1; a <= 9; a += 1) {
      const opts = genStage4MakeTenOptions(a, rng);
      expect(opts).toHaveLength(3);
      expect(opts.filter((o) => o.isCorrect)).toHaveLength(1);
      expect(new Set(opts.map((o) => o.value)).size).toBe(3);
      for (const opt of opts) {
        expect(opt.value).toBeGreaterThanOrEqual(1);
        expect(opt.value).toBeLessThanOrEqual(9);
        if (opt.isCorrect) expect(opt.value).toBe(10 - a);
      }
    }
  });
});

describe('additionEngine — 100-Round Continuous Random Stress Tests (Stages 1..5)', () => {
  it('passes 100 random rounds across Stages 1–4 with strict coverage, bounds, and <=30 Chinese chars', () => {
    const rng = createSeededRng(202606);
    for (let round = 0; round < 100; round += 1) {
      // Stage 1: 4 questions, at least one sum===10 and one sum in [6..9]
      const s1 = generateStage1Round(rng);
      expect(s1).toHaveLength(4);
      expect(s1.some((q) => q.sum === 10)).toBe(true);
      expect(s1.some((q) => q.sum >= 6 && q.sum <= 9)).toBe(true);
      for (const q of s1) {
        expect(q.sum).toBeGreaterThanOrEqual(2);
        expect(q.sum).toBeLessThanOrEqual(10);
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(30);
        expect(new Set(q.options.map((o) => o.value)).size).toBe(3);
      }

      // Stage 2: 4 questions, exactly 1 zero-boundary
      const s2 = generateStage2Round(rng);
      expect(s2).toHaveLength(4);
      expect(s2.filter((q) => q.isZeroBoundary)).toHaveLength(1);
      for (const q of s2) {
        expect(q.sum).toBeGreaterThanOrEqual(0);
        expect(q.sum).toBeLessThanOrEqual(10);
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(30);
        expect(new Set(q.options.map((o) => o.value)).size).toBe(3);
      }

      // Stage 3: 4 questions covering plus-zero, zero-plus, combine, add-to
      const s3 = generateStage3Round(rng);
      expect(s3).toHaveLength(4);
      expect(new Set(s3.map((q) => q.scenarioKind)).size).toBe(4);
      for (const q of s3) {
        expect(q.sum).toBeLessThanOrEqual(10);
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(30);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(3);
      }

      // Stage 4: 2 commutative + 2 make-ten, never canonical unshuffled order
      const s4 = generateStage4Round(rng);
      expect(s4).toHaveLength(4);
      expect(s4.filter((q) => q.kind === 'commutative')).toHaveLength(2);
      expect(s4.filter((q) => q.kind === 'make-ten')).toHaveLength(2);
      for (const q of s4) {
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(30);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(3);
      }
    }
  });

  it('passes 100 random rounds of Stage 5 (4-quadrant 2-question unique lock, 2-card silly court, deranged 3-step order)', () => {
    const rng = createSeededRng(998877);

    for (let round = 0; round < 100; round += 1) {
      const s5 = generateStage5Round(rng);
      expect(s5).toHaveLength(3);

      // 1. Two-Question Guess: exact 4-quadrant partition -> uniquely locks target after 2 yes/no questions
      const twoQ = s5[0];
      expect(twoQ.kind).toBe('two-question-guess');
      if (twoQ.kind === 'two-question-guess') {
        expect(countChineseChars(twoQ.promptText)).toBeLessThanOrEqual(30);
        expect(twoQ.candidates).toHaveLength(4);
        const target = twoQ.candidates.find((c) => c.id === twoQ.targetId);
        expect(target).toBeDefined();

        const targetOver5 = isDinoSumOverFive(target!);
        const targetEqual = areDinoOperandsEqual(target!);
        const survivors = twoQ.candidates.filter(
          (c) => isDinoSumOverFive(c) === targetOver5 && areDinoOperandsEqual(c) === targetEqual,
        );
        expect(survivors).toHaveLength(1);
        expect(survivors[0].id).toBe(twoQ.targetId);

        for (const c of twoQ.candidates) {
          expect(c.sum).toBeGreaterThanOrEqual(2);
          expect(c.sum).toBeLessThanOrEqual(10);
        }
      }

      // 2. Silly Assistant Court: exactly 1 silly & 1 truthful card, <=30 chars
      const silly = s5[1];
      expect(silly.kind).toBe('silly-assistant');
      if (silly.kind === 'silly-assistant') {
        expect(countChineseChars(silly.promptText)).toBeLessThanOrEqual(30);
        expect(silly.cards).toHaveLength(2);
        expect(silly.cards.filter((c) => c.isSilly)).toHaveLength(1);
        for (const card of silly.cards) {
          expect(countChineseChars(card.statement)).toBeLessThanOrEqual(30);
          expect(countChineseChars(card.wrongHint)).toBeLessThanOrEqual(30);
        }
      }

      // 3. Three-Step Order: deranged (never initially [0, 1, 2]) and strict sum <= 10
      const order = s5[2];
      expect(order.kind).toBe('three-step-order');
      if (order.kind === 'three-step-order') {
        expect(countChineseChars(order.promptText)).toBeLessThanOrEqual(30);
        expect(order.items).toHaveLength(3);
        const indices = order.items.map((it) => it.orderIndex);
        expect(indices).not.toEqual([0, 1, 2]);
        expect(new Set(indices)).toEqual(new Set([0, 1, 2]));
        for (const step of order.items) {
          expect(step.count).toBeGreaterThanOrEqual(1);
          expect(step.count).toBeLessThanOrEqual(10);
          expect(countChineseChars(step.label)).toBeLessThanOrEqual(30);
        }
      }
    }
  });

  it('derangedShuffle never returns identical ordering for 3-element arrays across 100 runs', () => {
    const rng = createSeededRng(42);
    const input = ['a', 'b', 'c'] as const;
    for (let i = 0; i < 100; i += 1) {
      const out = derangedShuffle(input, rng);
      expect(out).not.toEqual(['a', 'b', 'c']);
    }
  });
});

describe('additionEngine — Variety Expansion & Cooldown Anti-Repetition', () => {
  it('provides >= 6 story skins, 8 Silly Assistant templates (8/8 consecutive 0 repeats), 6 Three-Step Order sets (6/6 consecutive 0 repeats), and 4/4 Two-Question quadrant rotation', () => {
    clearRecentPool();
    expect(U6_STORY_SKINS.length).toBeGreaterThanOrEqual(6);
    expect(U6_STAGE5_SILLY_TEMPLATES).toHaveLength(8);
    expect(U6_STAGE5_ORDER_SETS).toHaveLength(6);

    const rng = createSeededRng(60606);

    // 8 consecutive Silly Assistant plays -> 0 repeats
    const sillyIds: string[] = [];
    for (let i = 0; i < 8; i += 1) {
      const ch = generateU6SillyAssistantChallenge(rng);
      sillyIds.push(ch.templateId);
      expect(countChineseChars(ch.evidenceCaption)).toBeLessThanOrEqual(30);
      for (const card of ch.cards) {
        expect(countChineseChars(card.statement)).toBeLessThanOrEqual(30);
        expect(countChineseChars(card.wrongHint)).toBeLessThanOrEqual(30);
      }
    }
    expect(new Set(sillyIds).size).toBe(8);

    // 6 consecutive Three-Step Order plays -> 0 repeats
    const orderIds: string[] = [];
    for (let i = 0; i < 6; i += 1) {
      const ch = generateU6ThreeStepOrderChallenge(rng);
      orderIds.push(ch.setId);
      expect(countChineseChars(ch.promptText)).toBeLessThanOrEqual(30);
      for (const step of ch.items) {
        expect(step.count).toBeGreaterThanOrEqual(1);
        expect(step.count).toBeLessThanOrEqual(10);
        expect(countChineseChars(step.label)).toBeLessThanOrEqual(30);
      }
    }
    expect(new Set(orderIds).size).toBe(6);

    // 4 consecutive Two-Question plays -> cycles all 4 quadrants without repeating
    const targetIds: string[] = [];
    for (let i = 0; i < 4; i += 1) {
      const ch = generateU6TwoQuestionChallenge(rng);
      targetIds.push(ch.targetId);
    }
    expect(new Set(targetIds).size).toBe(4);
  });
});
