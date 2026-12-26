import { describe, expect, it } from 'vitest';
import {
  generateL07Stage1Round,
  generateL07Stage2Round,
  generateL07Stage3Round,
  generateL07Stage4Round,
  generateL07Stage5Round,
  L07_QUADRANT_CHARS,
  L07_STAGE1_CHAR_BANK,
  L07_STAGE2_VAULT_BANK,
  L07_STAGE3_SCENE_BANK,
  L07_STAGE4_PATTERN_FILL_POOL,
  L07_STAGE4_SENTENCE_POOL,
  L07_STAGE5_ORDER_SETS,
  L07_STAGE5_SILLY_POOL,
  LESSON07_OFFICIAL_CHARS,
  type Lesson07Char,
} from '../engine/mandarinL07Engine';
import { clearRecentPool } from '../../../utils/recentQuestionPool';

function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function stripRoundIndexSuffix(id: string): string {
  return id.replace(/-\d+$/, '');
}

describe('Mandarin 1A Lesson 7 《回音》 Pure Engine (mandarinL07Engine)', () => {
  it('contains all 10 official Lesson 7 characters across 4 balanced Stage 1 groups (3+3+2+2) with zero hint leakage', () => {
    expect(LESSON07_OFFICIAL_CHARS).toHaveLength(10);
    expect(L07_STAGE1_CHAR_BANK).toHaveLength(10);
    const chars = L07_STAGE1_CHAR_BANK.map((c) => c.char);
    expect(new Set(chars)).toEqual(new Set(LESSON07_OFFICIAL_CHARS));

    const groupCounts: Record<string, number> = {};
    for (const spec of L07_STAGE1_CHAR_BANK) {
      groupCounts[spec.group] = (groupCounts[spec.group] ?? 0) + 1;
      expect(spec.distractors).toHaveLength(2);
      expect(spec.distractors).not.toContain(spec.correctZhuyin);
      expect(spec.distractors[0]).not.toBe(spec.distractors[1]);
      // Strict anti-spoiler: first-wrong amber hint must NEVER contain the target char itself
      expect(spec.wrongHint, `Stage 1 hint leaked target "${spec.char}"`).not.toContain(spec.char);
      if (spec.char === '嗎' || spec.char === '哈') {
        expect(spec.plainTargetChars).toContain(spec.char);
      } else {
        expect(spec.promptText).not.toContain(spec.char);
      }
    }
    expect(groupCounts).toEqual({
      valley: 3,
      'arrive-call': 3,
      'neutral-ye': 2,
      laugh: 2,
    });
  });

  it('contains 8 mutually exclusive Stage 2 SoundRadicalVault specs across 4 balanced groups (2+2+2+2) with ZERO spoiler leakage', () => {
    expect(L07_STAGE2_VAULT_BANK).toHaveLength(8);
    const groupCounts: Record<string, number> = {};
    for (const spec of L07_STAGE2_VAULT_BANK) {
      groupCounts[spec.group] = (groupCounts[spec.group] ?? 0) + 1;
      expect(spec.distractors).not.toContain(spec.answerChar);
      expect(spec.distractors[0]).not.toBe(spec.distractors[1]);
      expect(spec.promptText, `Stage 2 prompt leaked answer "${spec.answerChar}"`).not.toContain(
        spec.answerChar,
      );
      expect(spec.wrongHint, `Stage 2 hint leaked answer "${spec.answerChar}"`).not.toContain(
        spec.answerChar,
      );
    }
    expect(groupCounts).toEqual({
      'mouth-pair': 2,
      'mouth-enclosure': 2,
      'sound-smile': 2,
      'person-ye': 2,
    });
  });

  it('contains 12 mutually exclusive Stage 3 canyon echo scenes, 8+8 Stage 4 pools, and 8+6 Stage 5 pools', () => {
    expect(L07_STAGE3_SCENE_BANK).toHaveLength(12);
    for (const scene of L07_STAGE3_SCENE_BANK) {
      expect(new Set([scene.correctOption, ...scene.distractors]).size).toBe(3);
    }
    expect(L07_STAGE4_PATTERN_FILL_POOL).toHaveLength(8);
    expect(L07_STAGE4_SENTENCE_POOL).toHaveLength(8);
    expect(L07_STAGE5_SILLY_POOL).toHaveLength(8);
    expect(L07_STAGE5_ORDER_SETS).toHaveLength(6);
  });

  it('mathematically proves 80 / 80 (20 quartets x 4 targets) Stage 5 Game 1 4-quadrant combinations uniquely lock the target with 2 questions', () => {
    const q1 = L07_QUADRANT_CHARS.q1LeftRightFourth;
    const q2 = L07_QUADRANT_CHARS.q2LeftRightNotFourth;
    const q3 = L07_QUADRANT_CHARS.q3NotLeftRightFourth;
    const q4 = L07_QUADRANT_CHARS.q4NotLeftRightNotFourth;

    // Partition covers all 10 official Lesson 7 characters with zero overlap
    const allPartitioned: Lesson07Char[] = [...q1, ...q2, ...q3, ...q4];
    expect(allPartitioned).toHaveLength(10);
    expect(new Set(allPartitioned)).toEqual(new Set(LESSON07_OFFICIAL_CHARS));

    let checkedCases = 0;
    for (const c1 of q1) {
      for (const c2 of q2) {
        for (const c3 of q3) {
          for (const c4 of q4) {
            const quartet = [
              { char: c1, isLeftRight: true, isFourthTone: true },
              { char: c2, isLeftRight: true, isFourthTone: false },
              { char: c3, isLeftRight: false, isFourthTone: true },
              { char: c4, isLeftRight: false, isFourthTone: false },
            ];
            for (const target of quartet) {
              const matches = quartet.filter(
                (item) =>
                  item.isLeftRight === target.isLeftRight &&
                  item.isFourthTone === target.isFourthTone,
              );
              expect(matches).toHaveLength(1);
              expect(matches[0].char).toBe(target.char);
              checkedCases += 1;
            }
          }
        }
      }
    }
    expect(checkedCases).toBe(80);
  });

  it('passes 100-round stress test across all 5 stages (balanced sampling, strict derangement, anti-spoiler, PR #9 compliance)', () => {
    const rng = createSeededRng(20261223);
    const seenS1Chars = new Set<Lesson07Char>();
    const seenS2Chars = new Set<Lesson07Char>();
    const seenS3Scenes = new Set<string>();
    const seenS3Specs = new Set<string>();
    const seenS4Fills = new Set<string>();
    const seenS4Sents = new Set<string>();
    const seenS5Silly = new Set<string>();
    const seenS5Order = new Set<string>();

    for (let round = 0; round < 100; round += 1) {
      // Stage 1: 4 balanced questions covering all 4 groups
      const s1 = generateL07Stage1Round(rng);
      expect(s1).toHaveLength(4);
      expect(new Set(s1.map((q) => q.group)).size).toBe(4);
      expect(new Set(s1.map((q) => q.char)).size).toBe(4);
      for (const q of s1) {
        seenS1Chars.add(q.char);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(new Set(q.options.map((o) => o.zhuyin)).size).toBe(3);
      }

      // Stage 2: 4 balanced questions covering all 4 word-formation groups
      const s2 = generateL07Stage2Round(rng);
      expect(s2).toHaveLength(4);
      expect(new Set(s2.map((q) => q.group)).size).toBe(4);
      expect(new Set(s2.map((q) => q.answerChar)).size).toBe(4);
      for (const q of s2) {
        seenS2Chars.add(q.answerChar);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(new Set(q.options.map((o) => o.char)).size).toBe(3);
        expect(q.promptText).not.toContain(q.answerChar);
        expect(q.wrongHint).not.toContain(q.answerChar);
      }

      // Stage 3: 4 distinct canyon scenes
      const s3 = generateL07Stage3Round(rng);
      expect(s3).toHaveLength(4);
      expect(new Set(s3.map((q) => q.sceneId)).size).toBe(4);
      for (const q of s3) {
        seenS3Scenes.add(q.sceneId);
        seenS3Specs.add(stripRoundIndexSuffix(q.id));
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(new Set(q.options.map((o) => o.text)).size).toBe(3);
      }

      // Stage 4: interleaved 2 pattern-fill + 2 strictly deranged sentence-order
      const s4 = generateL07Stage4Round(rng);
      expect(s4).toHaveLength(4);
      expect(s4.map((q) => q.kind)).toEqual([
        'pattern-fill',
        'sentence-order',
        'pattern-fill',
        'sentence-order',
      ]);
      for (const q of s4) {
        if (q.kind === 'pattern-fill') {
          seenS4Fills.add(stripRoundIndexSuffix(q.id));
          expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
          expect(new Set(q.options.map((o) => o.label)).size).toBe(3);
        } else {
          seenS4Sents.add(stripRoundIndexSuffix(q.id));
          const indices = q.cards.map((c) => c.orderIndex);
          expect(indices).not.toEqual([0, 1, 2]);
          expect([...indices].sort()).toEqual([0, 1, 2]);
        }
      }

      // Stage 5: 3 shared thinking games
      const s5 = generateL07Stage5Round(rng);
      expect(s5).toHaveLength(3);
      expect(s5.map((c) => c.kind)).toEqual([
        'two-question-guess',
        'silly-assistant',
        'three-step-order',
      ]);

      const g1 = s5[0];
      if (g1.kind === 'two-question-guess') {
        expect(g1.candidates).toHaveLength(4);
        const sigs = new Set(g1.candidates.map((c) => `${c.isLeftRight}-${c.isFourthTone}`));
        expect(sigs.size).toBe(4);
        expect(g1.candidates.some((c) => c.id === g1.targetId)).toBe(true);
      }

      const g2 = s5[1];
      if (g2.kind === 'silly-assistant') {
        seenS5Silly.add(g2.id);
        expect(g2.cards).toHaveLength(2);
        expect(g2.cards.filter((c) => c.isSilly)).toHaveLength(1);
        expect(new Set(g2.cards.map((c) => c.neutralTag))).toEqual(
          new Set(['山谷牌 A', '山谷牌 B']),
        );
        for (const card of g2.cards) {
          expect(card.wrongHint.length).toBeGreaterThan(0);
          expect(card.misconceptionOnWrong).toBe('l07_thinking_logic_mix');
          expect(card.wrongHint).not.toContain('亮著的');
        }
        if (g2.id === 'l07-silly-ma' || g2.id === 'l07-silly-ma-right') {
          for (const card of g2.cards) expect(card.plainTargetChars).toContain('嗎');
        }
        if (g2.id === 'l07-silly-mouth' || g2.id === 'l07-silly-jiao-ha-tone') {
          for (const card of g2.cards) {
            expect(card.plainTargetChars).toContain('叫');
            expect(card.plainTargetChars).toContain('哈');
          }
        }
      }

      const g3 = s5[2];
      if (g3.kind === 'three-step-order') {
        seenS5Order.add(g3.id);
        const indices = g3.items.map((item) => item.orderIndex);
        expect(indices).not.toEqual([0, 1, 2]);
        expect([...indices].sort()).toEqual([0, 1, 2]);
      }
    }

    // All pool entries exercised across 100 rounds
    expect(seenS1Chars.size).toBe(10);
    expect(seenS2Chars.size).toBe(8);
    expect(seenS3Scenes.size).toBe(6);
    expect(seenS3Specs.size).toBe(12);
    expect(seenS4Fills.size).toBe(8);
    expect(seenS4Sents.size).toBe(8);
    expect(seenS5Silly.size).toBe(8);
    expect(seenS5Order.size).toBe(6);
  });

  it('enforces multi-round cooldown across Stages 1-5 including independent outer/inner Stage 3 variant switching', () => {
    clearRecentPool();
    const rng = createSeededRng(7999);

    // Stage 1: 3 consecutive rounds cover all 10 chars with zero per-group consecutive repeats
    const s1Seen = new Set<Lesson07Char>();
    let prevByGroup: Record<string, Lesson07Char> = {};
    for (let r = 0; r < 3; r += 1) {
      const qs = generateL07Stage1Round(rng);
      const currByGroup: Record<string, Lesson07Char> = {};
      for (const q of qs) {
        s1Seen.add(q.char);
        currByGroup[q.group] = q.char;
        if (r > 0) expect(q.char).not.toBe(prevByGroup[q.group]);
      }
      prevByGroup = currByGroup;
    }
    expect(s1Seen.size).toBe(10);

    // Stage 2: 2 consecutive rounds cover all 8 specs with 0 overlap
    const s2r1 = generateL07Stage2Round(rng).map((q) => stripRoundIndexSuffix(q.id));
    const s2r2 = generateL07Stage2Round(rng).map((q) => stripRoundIndexSuffix(q.id));
    expect(new Set([...s2r1, ...s2r2]).size).toBe(8);

    // Stage 3: two-level cooldown -> 2 rounds 0 overlapping specIds, and repeated scenes switch variants
    const s3r1 = generateL07Stage3Round(rng);
    const s3r2 = generateL07Stage3Round(rng);
    expect(
      new Set([
        ...s3r1.map((q) => stripRoundIndexSuffix(q.id)),
        ...s3r2.map((q) => stripRoundIndexSuffix(q.id)),
      ]).size,
    ).toBe(8);
    const r1ByScene = new Map(s3r1.map((q) => [q.sceneId, stripRoundIndexSuffix(q.id)]));
    let repeatedSceneCount = 0;
    for (const q of s3r2) {
      if (r1ByScene.has(q.sceneId)) {
        repeatedSceneCount += 1;
        expect(stripRoundIndexSuffix(q.id)).not.toBe(r1ByScene.get(q.sceneId));
      }
    }
    expect(repeatedSceneCount).toBe(2);

    // Stage 4: 4 consecutive rounds cover all 8 pattern-fills + all 8 sentences with 0 repeats
    const s4Fill: string[] = [];
    const s4Sent: string[] = [];
    for (let r = 0; r < 4; r += 1) {
      for (const q of generateL07Stage4Round(rng)) {
        if (q.kind === 'pattern-fill') s4Fill.push(stripRoundIndexSuffix(q.id));
        else s4Sent.push(stripRoundIndexSuffix(q.id));
      }
    }
    expect(new Set(s4Fill).size).toBe(8);
    expect(new Set(s4Sent).size).toBe(8);

    // Stage 5: Silly 8-in-8, Order 6-in-6, Two-Question non-consecutive target char
    const sillyIds: string[] = [];
    const orderIds: string[] = [];
    let prevTarget = '';
    for (let r = 0; r < 8; r += 1) {
      const [g1, g2, g3] = generateL07Stage5Round(rng);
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
  });
});
