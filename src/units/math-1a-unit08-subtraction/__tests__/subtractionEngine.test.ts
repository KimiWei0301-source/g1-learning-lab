import { describe, expect, it } from 'vitest';
import {
  derangedShuffle,
  generateStage1Round,
  generateStage2Round,
  generateStage3Round,
  generateStage4Round,
  generateStage5Round,
  generateU8SillyAssistantChallenge,
  generateU8ThreeStepOrderChallenge,
  generateU8TwoQuestionChallenge,
  genStage1TakeAwayOptions,
  genStage2CompareOptions,
  genStage3EquationOptions,
  isScoreboardAnswerOverFive,
  isSubtractionScoreboard,
  U8_STAGE5_ORDER_SETS,
  U8_STAGE5_SILLY_TEMPLATES,
  U8_STORY_THEMES,
  type EquationOption,
} from '../engine/subtractionEngine';
import { countChineseChars } from '../../../components/zhuyin/polyphoneDict';
import { clearRecentPool } from '../../../utils/recentQuestionPool';

function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function assertEquationInGrade1Range(opt: EquationOption) {
  expect(opt.left).toBeGreaterThanOrEqual(0);
  expect(opt.left).toBeLessThanOrEqual(10);
  expect(opt.right).toBeGreaterThanOrEqual(0);
  expect(opt.right).toBeLessThanOrEqual(10);
  expect(opt.result).toBeGreaterThanOrEqual(0);
  expect(opt.result).toBeLessThanOrEqual(10);
}

describe('subtractionEngine: exhaustive mutual exclusion (65 + 45 + 65 combinations)', () => {
  it('verifies all 65/65 Stage 1 combinations (1 <= a <= 10, 0 <= b <= a) have 3 unique options in [0..10]', () => {
    let comboCount = 0;
    for (let a = 1; a <= 10; a += 1) {
      for (let b = 0; b <= a; b += 1) {
        comboCount += 1;
        const opts = genStage1TakeAwayOptions(a, b, '台', createSeededRng(a * 31 + b));
        expect(opts).toHaveLength(3);
        expect(new Set(opts.map((o) => o.value)).size).toBe(3);
        expect(new Set(opts.map((o) => o.label)).size).toBe(3);
        expect(opts.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(opts.find((o) => o.isCorrect)?.value).toBe(a - b);
        for (const o of opts) {
          expect(o.value).toBeGreaterThanOrEqual(0);
          expect(o.value).toBeLessThanOrEqual(10);
        }
      }
    }
    expect(comboCount).toBe(65);
  });

  it('verifies all 45/45 Stage 2 compare combinations (1 <= low < high <= 10) have 3 unique options in [1..10]', () => {
    let comboCount = 0;
    for (let high = 2; high <= 10; high += 1) {
      for (let low = 1; low < high; low += 1) {
        comboCount += 1;
        const opts = genStage2CompareOptions(high, low, createSeededRng(high * 19 + low));
        expect(opts).toHaveLength(3);
        expect(new Set(opts.map((o) => o.value)).size).toBe(3);
        expect(opts.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(opts.find((o) => o.isCorrect)?.value).toBe(high - low);
        for (const o of opts) {
          expect(o.value).toBeGreaterThanOrEqual(1);
          expect(o.value).toBeLessThanOrEqual(10);
        }
      }
    }
    expect(comboCount).toBe(45);
  });

  it('verifies all 65/65 Stage 3 equation combinations have 3 unique equations strictly within [0..10]', () => {
    let comboCount = 0;
    for (let a = 1; a <= 10; a += 1) {
      for (let b = 0; b <= a; b += 1) {
        comboCount += 1;
        const kind = b === 0 ? 'minus-zero' : b === a ? 'minus-self' : 'take-away';
        const opts = genStage3EquationOptions(a, b, kind, createSeededRng(a * 41 + b));
        expect(opts).toHaveLength(3);
        expect(new Set(opts.map((o) => o.label)).size).toBe(3);
        expect(opts.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(opts.find((o) => o.isCorrect)?.label).toBe(`${a} - ${b} = ${a - b}`);
        for (const o of opts) {
          assertEquationInGrade1Range(o);
        }
      }
    }
    expect(comboCount).toBe(65);
  });
});

describe('subtractionEngine: 100-round continuous random stress test across all 5 stages', () => {
  const ROUNDS = 100;

  it('passes 100 rounds of Stage 1 (3 general + 1 zero-boundary, 0..10, <= 30 chars)', () => {
    for (let r = 0; r < ROUNDS; r += 1) {
      const round = generateStage1Round(createSeededRng(1000 + r));
      expect(round).toHaveLength(4);
      let zeroBoundaryCount = 0;
      for (const q of round) {
        expect(q.initialCount).toBeGreaterThanOrEqual(2);
        expect(q.initialCount).toBeLessThanOrEqual(10);
        expect(q.takeAwayCount).toBeGreaterThanOrEqual(0);
        expect(q.takeAwayCount).toBeLessThanOrEqual(q.initialCount);
        expect(q.answer).toBe(q.initialCount - q.takeAwayCount);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThanOrEqual(10);
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(30);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(3);
        if (q.takeAwayCount === 0 || q.takeAwayCount === q.initialCount) {
          zeroBoundaryCount += 1;
        }
      }
      expect(zeroBoundaryCount).toBe(1);
    }
  });

  it('passes 100 rounds of Stage 2 (2 more + 2 less, deranged order, 1..10, <= 30 chars)', () => {
    for (let r = 0; r < ROUNDS; r += 1) {
      const round = generateStage2Round(createSeededRng(2000 + r));
      expect(round).toHaveLength(4);
      const types = round.map((q) => q.askType);
      expect(types.filter((t) => t === 'more')).toHaveLength(2);
      expect(types.filter((t) => t === 'less')).toHaveLength(2);
      expect(types).not.toEqual(['more', 'more', 'less', 'less']);
      for (const q of round) {
        expect(q.low).toBeGreaterThanOrEqual(1);
        expect(q.high).toBeLessThanOrEqual(10);
        expect(q.high).toBeGreaterThan(q.low);
        expect(q.diff).toBe(q.high - q.low);
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(30);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(3);
      }
    }
  });

  it('passes 100 rounds of Stage 3 (covers a-0, a-a, take-away, compare; all values 0..10)', () => {
    for (let r = 0; r < ROUNDS; r += 1) {
      const round = generateStage3Round(createSeededRng(3000 + r));
      expect(round).toHaveLength(4);
      const kinds = new Set(round.map((q) => q.scenarioKind));
      expect(kinds).toEqual(new Set(['minus-zero', 'minus-self', 'take-away', 'compare']));
      for (const q of round) {
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(30);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(3);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        for (const o of q.options) {
          assertEquationInGrade1Range(o);
        }
      }
    }
  });

  it('passes 100 rounds of Stage 4 (covers all 4 N-1-2 contexts, deranged, all values 0..10)', () => {
    for (let r = 0; r < ROUNDS; r += 1) {
      const round = generateStage4Round(createSeededRng(4000 + r));
      expect(round).toHaveLength(4);
      const contexts = round.map((q) => q.contextKind);
      expect(new Set(contexts)).toEqual(
        new Set(['add-to', 'take-away', 'compare-more', 'compare-less']),
      );
      expect(contexts).not.toEqual(['add-to', 'take-away', 'compare-more', 'compare-less']);
      for (const q of round) {
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(30);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(3);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        for (const o of q.options) {
          assertEquationInGrade1Range(o);
        }
      }
    }
  });

  it('passes 100 rounds of Stage 5: TwoQuestionGuess uniquely locks target scoreboard in 2 questions', () => {
    for (let r = 0; r < ROUNDS; r += 1) {
      const challenge = generateU8TwoQuestionChallenge(createSeededRng(5000 + r));
      expect(challenge.candidates).toHaveLength(4);
      expect(countChineseChars(challenge.promptText)).toBeLessThanOrEqual(30);
      expect(new Set(challenge.candidates.map((c) => c.quadrant)).size).toBe(4);

      const target = challenge.candidates.find((c) => c.id === challenge.targetId);
      expect(target).toBeDefined();
      if (!target) continue;

      for (const c of challenge.candidates) {
        expect(c.left).toBeGreaterThanOrEqual(0);
        expect(c.left).toBeLessThanOrEqual(10);
        expect(c.right).toBeGreaterThanOrEqual(0);
        expect(c.right).toBeLessThanOrEqual(10);
        expect(c.answer).toBeGreaterThanOrEqual(0);
        expect(c.answer).toBeLessThanOrEqual(10);
        expect(c.answer).not.toBe(5);
      }

      const ans1 = isSubtractionScoreboard(target);
      const ans2 = isScoreboardAnswerOverFive(target);
      const afterQ1 = challenge.candidates.filter((c) => isSubtractionScoreboard(c) === ans1);
      expect(afterQ1).toHaveLength(2);
      const afterQ2 = afterQ1.filter((c) => isScoreboardAnswerOverFive(c) === ans2);
      expect(afterQ2).toHaveLength(1);
      expect(afterQ2[0].id).toBe(target.id);
    }
  });

  it('passes 100 rounds of Stage 5: SillyAssistantCourt & ThreeStepOrder derangement', () => {
    for (let r = 0; r < ROUNDS; r += 1) {
      const round = generateStage5Round(createSeededRng(6000 + r));
      expect(round.map((c) => c.kind)).toEqual([
        'two-question-guess',
        'silly-assistant',
        'three-step-order',
      ]);

      const silly = generateU8SillyAssistantChallenge(createSeededRng(7000 + r));
      expect(silly.cards).toHaveLength(2);
      expect(silly.cards.filter((c) => c.isSilly)).toHaveLength(1);
      expect(countChineseChars(silly.promptText)).toBeLessThanOrEqual(30);
      for (const card of silly.cards) {
        expect(countChineseChars(card.statement)).toBeLessThanOrEqual(30);
      }

      const order = generateU8ThreeStepOrderChallenge(createSeededRng(8000 + r));
      expect(order.items).toHaveLength(3);
      expect(countChineseChars(order.promptText)).toBeLessThanOrEqual(30);
      const indices = order.items.map((i) => i.orderIndex);
      expect(indices).not.toEqual([0, 1, 2]);
      expect([...indices].sort()).toEqual([0, 1, 2]);
    }
  });

  it('derangedShuffle never produces identity order across 100 runs', () => {
    const base = [1, 2, 3, 4];
    for (let r = 0; r < ROUNDS; r += 1) {
      const out = derangedShuffle(base, createSeededRng(9000 + r));
      expect(out).not.toEqual(base);
      expect([...out].sort()).toEqual(base);
    }
  });
});

describe('subtractionEngine — Variety Expansion & Cooldown Anti-Repetition', () => {
  it('provides >= 6 story themes, 8 Silly Assistant templates (8/8 consecutive 0 repeats), 6 Three-Step Order sets (6/6 consecutive 0 repeats), and 4/4 Two-Question quadrant rotation', () => {
    clearRecentPool();
    expect(U8_STORY_THEMES.length).toBeGreaterThanOrEqual(6);
    expect(U8_STAGE5_SILLY_TEMPLATES).toHaveLength(8);
    expect(U8_STAGE5_ORDER_SETS).toHaveLength(6);

    const rng = createSeededRng(80808);

    // 8 consecutive Silly Assistant plays -> 0 repeats
    const sillyIds: string[] = [];
    for (let i = 0; i < 8; i += 1) {
      const ch = generateU8SillyAssistantChallenge(rng);
      sillyIds.push(ch.templateId);
      expect(ch.leftCount).toBeGreaterThanOrEqual(0);
      expect(ch.leftCount).toBeLessThanOrEqual(10);
      expect(ch.rightCount).toBeGreaterThanOrEqual(0);
      expect(ch.rightCount).toBeLessThanOrEqual(10);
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
      const ch = generateU8ThreeStepOrderChallenge(rng);
      orderIds.push(ch.setId);
      expect(countChineseChars(ch.promptText)).toBeLessThanOrEqual(30);
      for (const step of ch.items) {
        expect(step.countA).toBeGreaterThanOrEqual(0);
        expect(step.countA).toBeLessThanOrEqual(10);
        expect(countChineseChars(step.label)).toBeLessThanOrEqual(30);
      }
    }
    expect(new Set(orderIds).size).toBe(6);

    // 4 consecutive Two-Question plays -> cycles all 4 quadrants without repeating
    const targetIds: string[] = [];
    for (let i = 0; i < 4; i += 1) {
      const ch = generateU8TwoQuestionChallenge(rng);
      targetIds.push(ch.targetId);
    }
    expect(new Set(targetIds).size).toBe(4);
  });
});
