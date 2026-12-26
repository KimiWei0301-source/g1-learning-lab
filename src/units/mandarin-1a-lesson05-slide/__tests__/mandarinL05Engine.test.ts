import { describe, expect, it } from 'vitest';
import {
  generateL05Stage1Round,
  generateL05Stage2Round,
  generateL05Stage3Round,
  generateL05Stage4Round,
  generateL05Stage5Round,
  L05_CHAR_STRUCTURE_META,
  L05_STAGE1_CHAR_BANK,
  L05_STAGE2_PALETTE_BANK,
  L05_STAGE3_SCENE_BANK,
  L05_STAGE4_PATTERN_FILL_POOL,
  L05_STAGE4_SENTENCE_POOL,
  L05_STAGE5_ORDER_SETS,
  L05_STAGE5_QUADRANTS,
  L05_STAGE5_SILLY_POOL,
  LESSON05_ALL_CHARS,
  type Lesson05Char,
} from '../engine/mandarinL05Engine';
import { countChineseChars } from '../../../components/zhuyin/polyphoneDict';
import { clearRecentPool } from '../../../utils/recentQuestionPool';

/** Deterministic linear congruential generator for reproducible 100-round stress tests */
function makeSeededRng(seed = 20260505): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('mandarinL05Engine — Pure TS Engine, 100-Round Stress & 180/180 Quadrant Proof', () => {
  it('covers all 12 official Lesson 5 characters with zero self-char leakage in Stage 1 hints and isolates 好, 看 & 沒', () => {
    expect(LESSON05_ALL_CHARS).toHaveLength(12);
    expect(L05_STAGE1_CHAR_BANK).toHaveLength(12);

    const bankChars = new Set(L05_STAGE1_CHAR_BANK.map((s) => s.char));
    expect(bankChars.size).toBe(12);
    for (const ch of LESSON05_ALL_CHARS) {
      expect(bankChars.has(ch)).toBe(true);
    }

    // Balanced 3+3+3+3 group partition
    for (const grp of [1, 2, 3, 4] as const) {
      expect(L05_STAGE1_CHAR_BANK.filter((s) => s.group === grp)).toHaveLength(3);
    }

    for (const spec of L05_STAGE1_CHAR_BANK) {
      expect(spec.wrongHint, `Self-char spoiler in Stage 1 hint for ${spec.char}`).not.toContain(
        spec.char,
      );
      expect(countChineseChars(spec.promptText)).toBeLessThanOrEqual(30);
      expect(countChineseChars(spec.wrongHint)).toBeLessThanOrEqual(30);
      expect(countChineseChars(spec.successNote)).toBeLessThanOrEqual(30);

      const uniqueReadings = new Set([spec.correctZhuyin, ...spec.distractors]);
      expect(uniqueReadings.size).toBe(3);

      if (spec.char === '好') {
        expect(spec.plainTargetChars).toContain('好');
        expect(spec.correctZhuyin).toBe('ㄏㄠˇ');
      }
      if (spec.char === '看') {
        expect(spec.plainTargetChars).toContain('看');
        expect(spec.correctZhuyin).toBe('ㄎㄢˋ');
      }
      if (spec.char === '沒') {
        expect(spec.plainTargetChars).toContain('沒');
        expect(spec.correctZhuyin).toBe('ㄇㄟˊ');
      }
    }

    const rng = makeSeededRng(5101);
    const seenChars = new Set<Lesson05Char>();
    for (let round = 0; round < 100; round += 1) {
      const qs = generateL05Stage1Round(rng);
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
    expect(seenChars.size).toBe(12);
  });

  it('passes 100-round stress test for Stage 2 Rainbow Radical Palette (4-group coverage, 8/8 specs, ZERO answer leakage)', () => {
    expect(L05_STAGE2_PALETTE_BANK).toHaveLength(8);
    for (const spec of L05_STAGE2_PALETTE_BANK) {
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

    const rng = makeSeededRng(5202);
    const seenIds = new Set<string>();
    for (let round = 0; round < 100; round += 1) {
      const qs = generateL05Stage2Round(rng);
      expect(qs).toHaveLength(4);
      const groups = new Set(qs.map((q) => q.group));
      expect(groups).toEqual(new Set(['water', 'plant', 'updown', 'meaning']));
      for (const q of qs) {
        seenIds.add(q.id);
        expect(q.options).toHaveLength(3);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(new Set(q.options.map((o) => o.char)).size).toBe(3);
      }
    }
    expect(seenIds.size).toBe(8);
  });

  it('passes 100-round stress test for Stage 3 Rainbow Slide Adventure (all 6 scenes & 12 variants covered, 3 mutually exclusive choices)', () => {
    expect(L05_STAGE3_SCENE_BANK).toHaveLength(12);
    for (const spec of L05_STAGE3_SCENE_BANK) {
      expect(countChineseChars(spec.promptText)).toBeLessThanOrEqual(30);
      expect(countChineseChars(spec.wrongHint)).toBeLessThanOrEqual(30);
      expect(countChineseChars(spec.successNote)).toBeLessThanOrEqual(30);
      expect(new Set([spec.correctPhrase, ...spec.distractors]).size).toBe(3);
    }

    const rng = makeSeededRng(5303);
    const seenScenes = new Set<string>();
    const seenIds = new Set<string>();
    for (let round = 0; round < 100; round += 1) {
      const qs = generateL05Stage3Round(rng);
      expect(qs).toHaveLength(4);
      expect(new Set(qs.map((q) => q.sceneId)).size).toBe(4);
      for (const q of qs) {
        seenScenes.add(q.sceneId);
        seenIds.add(q.id);
        expect(q.options).toHaveLength(3);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(new Set(q.options.map((o) => o.text)).size).toBe(3);
      }
    }
    expect(seenScenes.size).toBe(6);
    expect(seenIds.size).toBe(12);
  });

  it('passes 100-round stress test for Stage 4 (interleaved 2 pattern-fill + 2 strictly-deranged 3-card sentences)', () => {
    expect(L05_STAGE4_PATTERN_FILL_POOL).toHaveLength(8);
    expect(L05_STAGE4_SENTENCE_POOL).toHaveLength(8);

    const rng = makeSeededRng(5404);
    const seenFill = new Set<string>();
    const seenSent = new Set<string>();
    for (let round = 0; round < 100; round += 1) {
      const qs = generateL05Stage4Round(rng);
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
    expect(seenFill.size).toBe(8);
    expect(seenSent.size).toBe(8);
  });

  it('proves exhaustive 180/180 unique lock across all 45 four-quadrant combinations for Stage 5 Two-Question Guess', () => {
    const q1 = L05_STAGE5_QUADRANTS.leftRightFourth;
    const q2 = L05_STAGE5_QUADRANTS.leftRightOther;
    const q3 = L05_STAGE5_QUADRANTS.nonLeftRightFourth;
    const q4 = L05_STAGE5_QUADRANTS.nonLeftRightOther;

    // Partition covers all 12 official Lesson 5 characters with zero overlap
    const combined = [...q1, ...q2, ...q3, ...q4];
    expect(combined).toHaveLength(12);
    expect(new Set(combined).size).toBe(12);
    expect(q1.length * q2.length * q3.length * q4.length).toBe(45);

    let totalVerifiedLocks = 0;
    for (const c1 of q1) {
      for (const c2 of q2) {
        for (const c3 of q3) {
          for (const c4 of q4) {
            const quartet = [c1, c2, c3, c4];
            for (const target of quartet) {
              const tMeta = L05_CHAR_STRUCTURE_META[target];
              const matches = quartet.filter((ch) => {
                const m = L05_CHAR_STRUCTURE_META[ch];
                return m.isLeftRight === tMeta.isLeftRight && m.isFourthTone === tMeta.isFourthTone;
              });
              expect(matches).toEqual([target]);
              totalVerifiedLocks += 1;
            }
          }
        }
      }
    }
    expect(totalVerifiedLocks).toBe(180);
  });

  it('passes 100-round stress test for Stage 5 (180-lock game, neutral-tag Silly Assistant with anti-spoiler, deranged 3-step order)', () => {
    expect(L05_STAGE5_SILLY_POOL).toHaveLength(8);
    expect(L05_STAGE5_ORDER_SETS).toHaveLength(6);

    const rng = makeSeededRng(5505);
    const seenSilly = new Set<string>();
    const seenOrder = new Set<string>();

    for (let round = 0; round < 100; round += 1) {
      const challenges = generateL05Stage5Round(rng);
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
          g1.candidates.map((c) => `${c.isLeftRight ? 'LR' : 'NL'}-${c.isFourthTone ? '4' : 'O'}`),
        );
        expect(signatures.size).toBe(4);
        expect(g1.candidates.some((c) => c.id === g1.targetId)).toBe(true);
      }

      const g2 = challenges[1];
      if (g2.kind === 'silly-assistant') {
        seenSilly.add(g2.id);
        expect(g2.cards).toHaveLength(2);
        expect(g2.cards.map((c) => c.neutralTag)).toEqual(['彩虹牌 A', '彩虹牌 B']);
        expect(g2.cards.filter((c) => c.isSilly)).toHaveLength(1);
        if (g2.id === 'l05-silly-mei-tone' || g2.id === 'l05-silly-mei-radical') {
          for (const card of g2.cards) expect(card.plainTargetChars).toContain('沒');
        }
        if (g2.id === 'l05-silly-chi-radical' || g2.id === 'l05-silly-chi-reading') {
          for (const card of g2.cards) expect(card.plainTargetChars).toContain('池');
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

    expect(seenSilly.size).toBe(8);
    expect(seenOrder.size).toBe(6);
  });

  it('enforces multi-round cooldown across Stages 1-5 including independent outer/inner Stage 3 variant switching', () => {
    clearRecentPool();
    const rng = makeSeededRng(5999);

    // Stage 1: 3 consecutive rounds cover all 12 chars with 0 overlap across 3 rounds
    const s1Chars: Lesson05Char[] = [
      ...generateL05Stage1Round(rng).map((q) => q.char),
      ...generateL05Stage1Round(rng).map((q) => q.char),
      ...generateL05Stage1Round(rng).map((q) => q.char),
    ];
    expect(new Set(s1Chars).size).toBe(12);

    // Stage 2: 2 consecutive rounds cover all 8 specs with 0 overlap
    const s2r1 = generateL05Stage2Round(rng).map((q) => q.id);
    const s2r2 = generateL05Stage2Round(rng).map((q) => q.id);
    expect(new Set([...s2r1, ...s2r2]).size).toBe(8);

    // Stage 3: two-level cooldown -> 2 rounds 0 overlapping specIds, and repeated scenes switch variants
    const s3r1 = generateL05Stage3Round(rng);
    const s3r2 = generateL05Stage3Round(rng);
    expect(new Set([...s3r1.map((q) => q.id), ...s3r2.map((q) => q.id)]).size).toBe(8);
    const r1ByScene = new Map(s3r1.map((q) => [q.sceneId, q.id]));
    let repeatedSceneCount = 0;
    for (const q of s3r2) {
      if (r1ByScene.has(q.sceneId)) {
        repeatedSceneCount += 1;
        expect(q.id).not.toBe(r1ByScene.get(q.sceneId));
      }
    }
    expect(repeatedSceneCount).toBe(2);

    // Stage 4: 4 consecutive rounds cover all 8 pattern-fills + all 8 sentences with 0 repeats
    const s4Fill: string[] = [];
    const s4Sent: string[] = [];
    for (let r = 0; r < 4; r += 1) {
      for (const q of generateL05Stage4Round(rng)) {
        if (q.kind === 'pattern-fill') s4Fill.push(q.id);
        else s4Sent.push(q.id);
      }
    }
    expect(new Set(s4Fill).size).toBe(8);
    expect(new Set(s4Sent).size).toBe(8);

    // Stage 5: Silly 8-in-8, Order 6-in-6, Two-Question non-consecutive target char
    const sillyIds: string[] = [];
    const orderIds: string[] = [];
    let prevTarget = '';
    for (let r = 0; r < 8; r += 1) {
      const [g1, g2, g3] = generateL05Stage5Round(rng);
      if (g1.kind === 'two-question-guess') {
        const target = g1.candidates.find((c) => c.id === g1.targetId)!;
        expect(target.char).not.toBe(prevTarget);
        prevTarget = target.char;
      }
      if (g2.kind === 'silly-assistant') sillyIds.push(g2.id);
      if (g3.kind === 'three-step-order' && r < 6) orderIds.push(g3.id);
    }
    expect(new Set(sillyIds).size).toBe(8);
    expect(new Set(orderIds).size).toBe(6);

    // Anti-spoiler check on reading/radical Silly items
    for (const spec of L05_STAGE5_SILLY_POOL) {
      if (spec.sillyPlainTargetChars) {
        for (const ch of spec.sillyPlainTargetChars) {
          expect(spec.evidenceCaption).not.toContain(ch);
        }
      }
    }
  });
});
