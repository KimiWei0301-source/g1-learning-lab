import { describe, expect, it } from 'vitest';
import {
  generateL06Stage1Round,
  generateL06Stage2Round,
  generateL06Stage3Round,
  generateL06Stage4Round,
  generateL06Stage5Round,
  L06_CHAR_STRUCTURE_META,
  L06_STAGE1_CHAR_BANK,
  L06_STAGE2_PUZZLE_BANK,
  L06_STAGE3_SCENE_BANK,
  L06_STAGE4_PATTERN_FILL_POOL,
  L06_STAGE4_SENTENCE_POOL,
  L06_STAGE5_ORDER_SETS,
  L06_STAGE5_QUADRANTS,
  L06_STAGE5_SILLY_POOL,
  LESSON06_ALL_CHARS,
  type Lesson06Char,
} from '../engine/mandarinL06Engine';
import { countChineseChars } from '../../../components/zhuyin/polyphoneDict';

/** Deterministic linear congruential generator for reproducible 100-round stress tests */
function makeSeededRng(seed = 20260606): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('mandarinL06Engine — Pure TS Engine, 100-Round Stress & 192/192 Quadrant Proof', () => {
  it('covers all 11 official Lesson 6 characters with zero self-char leakage in Stage 1 hints and isolates 子 & 空', () => {
    expect(LESSON06_ALL_CHARS).toHaveLength(11);
    expect(L06_STAGE1_CHAR_BANK).toHaveLength(11);

    const bankChars = new Set(L06_STAGE1_CHAR_BANK.map((s) => s.char));
    expect(bankChars.size).toBe(11);
    for (const ch of LESSON06_ALL_CHARS) {
      expect(bankChars.has(ch)).toBe(true);
    }

    // Balanced 3+3+3+2 group partition
    expect(L06_STAGE1_CHAR_BANK.filter((s) => s.group === 1)).toHaveLength(3);
    expect(L06_STAGE1_CHAR_BANK.filter((s) => s.group === 2)).toHaveLength(3);
    expect(L06_STAGE1_CHAR_BANK.filter((s) => s.group === 3)).toHaveLength(3);
    expect(L06_STAGE1_CHAR_BANK.filter((s) => s.group === 4)).toHaveLength(2);

    for (const spec of L06_STAGE1_CHAR_BANK) {
      expect(spec.wrongHint, `Self-char spoiler in Stage 1 hint for ${spec.char}`).not.toContain(
        spec.char,
      );
      expect(countChineseChars(spec.promptText)).toBeLessThanOrEqual(30);
      expect(countChineseChars(spec.wrongHint)).toBeLessThanOrEqual(30);
      expect(countChineseChars(spec.successNote)).toBeLessThanOrEqual(30);

      const uniqueReadings = new Set([spec.correctZhuyin, ...spec.distractors]);
      expect(uniqueReadings.size).toBe(3);

      if (spec.char === '子') {
        expect(spec.plainTargetChars).toContain('子');
        expect(spec.correctZhuyin).toBe('ㄗ˙');
      }
      if (spec.char === '空') {
        expect(spec.plainTargetChars).toContain('空');
        expect(spec.correctZhuyin).toBe('ㄎㄨㄥ');
      }
    }

    const rng = makeSeededRng(6101);
    const seenChars = new Set<Lesson06Char>();
    for (let round = 0; round < 100; round += 1) {
      const qs = generateL06Stage1Round(rng);
      expect(qs).toHaveLength(4);
      const roundChars = new Set(qs.map((q) => q.char));
      expect(roundChars.size).toBe(4);
      for (const q of qs) {
        seenChars.add(q.char);
        expect(q.options).toHaveLength(3);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(new Set(q.options.map((o) => o.zhuyin)).size).toBe(3);
      }
    }
    expect(seenChars.size).toBe(11);
  });

  it('passes 100-round stress test for Stage 2 Word Family Puzzle (4-group coverage, 8/8 specs, ZERO answer leakage)', () => {
    expect(L06_STAGE2_PUZZLE_BANK).toHaveLength(8);
    for (const spec of L06_STAGE2_PUZZLE_BANK) {
      expect(
        spec.promptText,
        `Answer "${spec.answerChar}" leaked in prompt: ${spec.promptText}`,
      ).not.toContain(spec.answerChar);
      expect(
        spec.wrongHint,
        `Answer "${spec.answerChar}" leaked in hint: ${spec.wrongHint}`,
      ).not.toContain(spec.answerChar);
      expect(countChineseChars(spec.promptText)).toBeLessThanOrEqual(30);
      expect(countChineseChars(spec.wrongHint)).toBeLessThanOrEqual(30);
      expect(countChineseChars(spec.revealSuccessText)).toBeLessThanOrEqual(30);
      expect(new Set([spec.answerChar, ...spec.distractors]).size).toBe(3);
    }

    const rng = makeSeededRng(6202);
    const seenIds = new Set<string>();
    for (let round = 0; round < 100; round += 1) {
      const qs = generateL06Stage2Round(rng);
      expect(qs).toHaveLength(4);
      const groups = new Set(qs.map((q) => q.group));
      expect(groups).toEqual(new Set(['ideograph', 'yan-family', 'person-field', 'top-bottom']));
      for (const q of qs) {
        seenIds.add(q.id);
        expect(q.options).toHaveLength(3);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(new Set(q.options.map((o) => o.char)).size).toBe(3);
      }
    }
    expect(seenIds.size).toBe(8);
  });

  it('passes 100-round stress test for Stage 3 Cloud Swing Match (all 6 scenes covered, 3 mutually exclusive choices)', () => {
    expect(L06_STAGE3_SCENE_BANK).toHaveLength(6);
    for (const spec of L06_STAGE3_SCENE_BANK) {
      expect(countChineseChars(spec.promptText)).toBeLessThanOrEqual(30);
      expect(countChineseChars(spec.wrongHint)).toBeLessThanOrEqual(30);
      expect(countChineseChars(spec.successNote)).toBeLessThanOrEqual(30);
      expect(new Set([spec.correctPhrase, ...spec.distractors]).size).toBe(3);
    }

    const rng = makeSeededRng(6303);
    const seenScenes = new Set<string>();
    for (let round = 0; round < 100; round += 1) {
      const qs = generateL06Stage3Round(rng);
      expect(qs).toHaveLength(4);
      expect(new Set(qs.map((q) => q.sceneId)).size).toBe(4);
      for (const q of qs) {
        seenScenes.add(q.sceneId);
        expect(q.options).toHaveLength(3);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(new Set(q.options.map((o) => o.text)).size).toBe(3);
      }
    }
    expect(seenScenes.size).toBe(6);
  });

  it('passes 100-round stress test for Stage 4 (interleaved 2 pattern-fill + 2 strictly-deranged 3-card sentences)', () => {
    expect(L06_STAGE4_PATTERN_FILL_POOL).toHaveLength(4);
    expect(L06_STAGE4_SENTENCE_POOL).toHaveLength(4);

    const rng = makeSeededRng(6404);
    const seenFill = new Set<string>();
    const seenSent = new Set<string>();
    for (let round = 0; round < 100; round += 1) {
      const qs = generateL06Stage4Round(rng);
      expect(qs).toHaveLength(4);
      expect(qs.map((q) => q.kind)).toEqual([
        'pattern-fill',
        'sentence-order',
        'pattern-fill',
        'sentence-order',
      ]);
      for (const q of qs) {
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(30);
        expect(countChineseChars(q.wrongHint)).toBeLessThanOrEqual(30);
        if (q.kind === 'pattern-fill') {
          seenFill.add(q.id);
          expect(q.options).toHaveLength(3);
          expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
          expect(new Set(q.options.map((o) => o.label)).size).toBe(3);
        } else {
          seenSent.add(q.id);
          const order = q.cards.map((c) => c.orderIndex);
          expect(order).not.toEqual([0, 1, 2]);
          expect([...order].sort()).toEqual([0, 1, 2]);
        }
      }
    }
    expect(seenFill.size).toBe(4);
    expect(seenSent.size).toBe(4);
  });

  it('proves exhaustive 192/192 unique lock across all 48 four-quadrant combinations for Stage 5 Two-Question Guess', () => {
    const q1 = L06_STAGE5_QUADRANTS.leftRightFirst;
    const q2 = L06_STAGE5_QUADRANTS.leftRightOther;
    const q3 = L06_STAGE5_QUADRANTS.nonLeftRightFirst;
    const q4 = L06_STAGE5_QUADRANTS.nonLeftRightOther;

    // Partition covers all 11 official Lesson 6 characters with zero overlap
    const combined = [...q1, ...q2, ...q3, ...q4];
    expect(combined).toHaveLength(11);
    expect(new Set(combined).size).toBe(11);
    expect(q1.length * q2.length * q3.length * q4.length).toBe(48);

    let totalVerifiedLocks = 0;
    for (const c1 of q1) {
      for (const c2 of q2) {
        for (const c3 of q3) {
          for (const c4 of q4) {
            const quartet = [c1, c2, c3, c4];
            for (const target of quartet) {
              const tMeta = L06_CHAR_STRUCTURE_META[target];
              const matches = quartet.filter((ch) => {
                const m = L06_CHAR_STRUCTURE_META[ch];
                return m.isLeftRight === tMeta.isLeftRight && m.isFirstTone === tMeta.isFirstTone;
              });
              expect(matches).toEqual([target]);
              totalVerifiedLocks += 1;
            }
          }
        }
      }
    }
    expect(totalVerifiedLocks).toBe(192);
  });

  it('passes 100-round stress test for Stage 5 (192-lock game, neutral-tag Silly Assistant with anti-spoiler, deranged 3-step order)', () => {
    expect(L06_STAGE5_SILLY_POOL).toHaveLength(4);
    expect(L06_STAGE5_ORDER_SETS).toHaveLength(3);

    const rng = makeSeededRng(6505);
    const seenSilly = new Set<string>();
    const seenOrder = new Set<string>();

    for (let round = 0; round < 100; round += 1) {
      const challenges = generateL06Stage5Round(rng);
      expect(challenges).toHaveLength(3);
      expect(challenges.map((c) => c.kind)).toEqual([
        'two-question-guess',
        'silly-assistant',
        'three-step-order',
      ]);

      const g1 = challenges[0];
      if (g1.kind === 'two-question-guess') {
        expect(g1.candidates).toHaveLength(4);
        const signatures = new Set(
          g1.candidates.map((c) => `${c.isLeftRight ? 'LR' : 'NL'}-${c.isFirstTone ? '1' : 'O'}`),
        );
        expect(signatures.size).toBe(4);
        expect(g1.candidates.some((c) => c.id === g1.targetId)).toBe(true);
      }

      const g2 = challenges[1];
      if (g2.kind === 'silly-assistant') {
        seenSilly.add(g2.id);
        expect(g2.cards).toHaveLength(2);
        expect(g2.cards.map((c) => c.neutralTag)).toEqual(['秋千牌 A', '秋千牌 B']);
        expect(g2.cards.filter((c) => c.isSilly)).toHaveLength(1);
        if (g2.id === 'l06-silly-zi-tone') {
          for (const card of g2.cards) {
            expect(card.plainTargetChars).toContain('子');
          }
        }
        if (g2.id === 'l06-silly-kong-tone') {
          for (const card of g2.cards) {
            expect(card.plainTargetChars).toContain('空');
          }
        }
        if (g2.id === 'l06-silly-yan-radical') {
          for (const card of g2.cards) {
            expect(card.plainTargetChars).toContain('說');
            expect(card.plainTargetChars).toContain('誰');
          }
        }
      }

      const g3 = challenges[2];
      if (g3.kind === 'three-step-order') {
        seenOrder.add(g3.id);
        const order = g3.items.map((item) => item.orderIndex);
        expect(order).not.toEqual([0, 1, 2]);
        expect([...order].sort()).toEqual([0, 1, 2]);
      }
    }

    expect(seenSilly.size).toBe(4);
    expect(seenOrder.size).toBe(3);
  });
});
