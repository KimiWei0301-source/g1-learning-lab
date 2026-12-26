import { describe, expect, it } from 'vitest';
import {
  LESSON03_CHARS,
  LESSON03_TEXT_LINES,
  L03_STAGE1_CHAR_BANK,
  L03_STAGE2_PICTOGRAPH_BANK,
  L03_STAGE3_COUPLING_BANK,
  L03_STAGE4_RHYTHM_POOL,
  L03_STAGE4_SENTENCE_POOL,
  L03_STAGE5_FOUR_QUADRANTS,
  L03_STAGE5_ORDER_SETS,
  L03_STAGE5_SILLY_POOL,
  derangeThreeL03,
  generateL03Stage1Round,
  generateL03Stage2Round,
  generateL03Stage3Round,
  generateL03Stage4Round,
  generateL03Stage5Round,
  isFirstToneCharL03,
  isLeftRightStructureL03,
  type Lesson03Char,
} from '../engine/mandarinL03Engine';
import { MANDARIN_L03_MISCONCEPTION_GUIDES } from '../data/mandarinL03Data';
import { countChineseChars } from '../../../components/zhuyin/polyphoneDict';
import { clearRecentPool } from '../../../utils/recentQuestionPool';

const FORBIDDEN_MANDARIN_TERMS = [
  '量詞',
  '動詞',
  '副詞',
  '名詞',
  '形容詞',
  '譬喻',
  '擬人',
  '類疊',
  '排比',
  '倒敘',
  '複句',
  '多音字',
  '亮著的',
];

const FORBIDDEN_RARE_RADICALS = ['\u{20087}', '\u4EBB'];

function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

describe('Mandarin 1A Lesson 3 《火車過山洞》 Pure Engine (100-round stress, 12/12 coupling & 120/120 quadrant proof)', () => {
  it('locks official 11 characters and 4 lesson text lines with zero out-of-scope terms or rare radicals', () => {
    expect(LESSON03_CHARS).toEqual(['火', '車', '山', '洞', '個', '又', '出', '小', '堆', '開', '心']);
    expect(LESSON03_TEXT_LINES).toHaveLength(4);
    expect(L03_STAGE1_CHAR_BANK).toHaveLength(11);
    expect(L03_STAGE2_PICTOGRAPH_BANK).toHaveLength(8);
    expect(L03_STAGE3_COUPLING_BANK).toHaveLength(12);
    expect(L03_STAGE4_RHYTHM_POOL).toHaveLength(8);
    expect(L03_STAGE4_SENTENCE_POOL).toHaveLength(8);
    expect(L03_STAGE5_SILLY_POOL).toHaveLength(8);
    expect(L03_STAGE5_ORDER_SETS).toHaveLength(6);

    const allChildStrings: string[] = [
      ...L03_STAGE1_CHAR_BANK.flatMap((c) => [c.promptText, c.wrongHint, c.successNote]),
      ...L03_STAGE2_PICTOGRAPH_BANK.flatMap((q) => [q.promptText, q.wrongHint, q.successNote]),
      ...L03_STAGE3_COUPLING_BANK.flatMap((q) => [
        q.promptText,
        q.firstCar,
        q.secondCar,
        q.distractorCar,
        q.fullPhrase,
        q.wrongOrderHint,
        q.wrongDistractorHint,
        q.successNote,
      ]),
      ...L03_STAGE4_RHYTHM_POOL.flatMap((q) => [
        q.promptText,
        q.correctLabel,
        ...q.distractors,
        q.wrongHint,
        q.successNote,
      ]),
      ...L03_STAGE4_SENTENCE_POOL.flatMap((q) => [...q.tokens, q.fullSentence, q.wrongHint]),
      ...L03_STAGE5_SILLY_POOL.flatMap((q) => [
        q.evidenceCaption,
        q.sillyStatement,
        q.truthfulStatement,
        q.wrongHintOnTruthful,
      ]),
      ...L03_STAGE5_ORDER_SETS.flatMap((q) => [
        q.promptText,
        ...q.steps.map((s) => s.label),
        q.wrongHint,
      ]),
      ...MANDARIN_L03_MISCONCEPTION_GUIDES.map((g) => g.childHint),
    ];

    for (const text of allChildStrings) {
      expect(countChineseChars(text), `Child string > 30 Hanzi: ${text}`).toBeLessThanOrEqual(30);
      expect(text, `Forbidden red X in: ${text}`).not.toContain('❌');
      for (const term of FORBIDDEN_MANDARIN_TERMS) {
        expect(text, `Out-of-scope term "${term}" in: ${text}`).not.toContain(term);
      }
      for (const rare of FORBIDDEN_RARE_RADICALS) {
        expect(text, `Forbidden rare radical in: ${text}`).not.toContain(rare);
      }
    }
  });

  it('passes 100-round Stage 1 stress test: 4 balanced groups (3+3+3+2), full 11-char coverage, exclusive readings, and 個 anti-spoiler', () => {
    const rng = createSeededRng(20260301);
    const seenChars = new Set<Lesson03Char>();

    for (let round = 0; round < 100; round += 1) {
      const qs = generateL03Stage1Round(rng);
      expect(qs).toHaveLength(4);
      const groups = new Set(qs.map((q) => q.group));
      expect(groups).toEqual(
        new Set(['pictograph-trio', 'tunnel-ge-trio', 'action-trio', 'happy-pair']),
      );

      for (const q of qs) {
        seenChars.add(q.targetChar);
        expect(q.options).toHaveLength(3);
        const labels = new Set(q.options.map((o) => o.label));
        expect(labels.size, `Duplicate readings for ${q.targetChar}`).toBe(3);
        const correct = q.options.filter((o) => o.isCorrect);
        expect(correct).toHaveLength(1);
        expect(correct[0].label).toBe(q.correctReading);
        expect(q.wrongHint, `Stage 1 wrongHint leaked ${q.targetChar}`).not.toContain(q.targetChar);

        if (q.targetChar === '個') {
          expect(q.promptText).toBe('「一個」的「個」怎麼念？');
          expect(q.plainTargetChars).toEqual(['個']);
          expect(q.correctReading).toBe('ㄍㄜ˙');
        }
      }
    }

    expect(seenChars).toEqual(new Set(LESSON03_CHARS));

    // Zero self-char leakage across ALL 11 Stage 1 & ALL 8 Stage 2 specs
    for (const spec of L03_STAGE1_CHAR_BANK) {
      expect(spec.wrongHint, `Stage 1 spec leaked ${spec.char}`).not.toContain(spec.char);
    }
    for (const spec of L03_STAGE2_PICTOGRAPH_BANK) {
      expect(spec.wrongHint, `Stage 2 spec leaked ${spec.correctChar}`).not.toContain(
        spec.correctChar,
      );
      expect(spec.promptText, `Stage 2 prompt leaked ${spec.correctChar}`).not.toContain(
        spec.correctChar,
      );
    }
  });

  it('passes 100-round Stage 2 stress test: 2 core pictographs + 2 structure images with 3 exclusive Hanzi choices', () => {
    const rng = createSeededRng(20260302);
    const seenSpecs = new Set<string>();

    for (let round = 0; round < 100; round += 1) {
      const qs = generateL03Stage2Round(rng);
      expect(qs).toHaveLength(4);
      expect(qs.filter((q) => q.group === 'core-pictograph')).toHaveLength(2);
      expect(qs.filter((q) => q.group === 'structure-image')).toHaveLength(2);
      expect(new Set(qs.map((q) => q.specId)).size).toBe(4);

      for (const q of qs) {
        seenSpecs.add(q.specId);
        expect(q.options).toHaveLength(3);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(3);
        const correct = q.options.filter((o) => o.isCorrect);
        expect(correct).toHaveLength(1);
        expect(correct[0].label).toBe(q.correctChar);
      }
    }

    expect(seenSpecs.size).toBe(8);
  });

  it('passes 100-round Stage 3 stress test & verifies all 6/6 dual-carriage coupling tasks have exclusive non-trivial derangement', () => {
    // 6/6 bank integrity check
    for (const spec of L03_STAGE3_COUPLING_BANK) {
      expect(new Set([spec.firstCar, spec.secondCar, spec.distractorCar]).size).toBe(3);
      expect(spec.firstCar + spec.secondCar).toBe(spec.fullPhrase);
    }

    const rng = createSeededRng(20260303);
    const seenSpecs = new Set<string>();

    for (let round = 0; round < 100; round += 1) {
      const qs = generateL03Stage3Round(rng);
      expect(qs).toHaveLength(4);
      expect(new Set(qs.map((q) => q.specId)).size).toBe(4);

      for (const q of qs) {
        seenSpecs.add(q.specId);
        expect(q.cars).toHaveLength(3);
        const roles = q.cars.map((c) => c.role);
        expect(roles).not.toEqual(['first', 'second', 'distractor']);
        expect(new Set(roles)).toEqual(new Set(['first', 'second', 'distractor']));
        expect(new Set(q.cars.map((c) => c.text)).size).toBe(3);
      }
    }

    expect(seenSpecs.size).toBe(12);
  });

  it('passes 100-round Stage 4 stress test: 2 rhythm/reduplication + 2 deranged 3-card sentence ordering', () => {
    const rng = createSeededRng(20260304);

    for (let round = 0; round < 100; round += 1) {
      const qs = generateL03Stage4Round(rng);
      expect(qs).toHaveLength(4);
      expect(qs.map((q) => q.kind)).toEqual(['rhythm', 'sentence-order', 'rhythm', 'sentence-order']);

      const rhythmQs = qs.filter((q) => q.kind === 'rhythm');
      const sentQs = qs.filter((q) => q.kind === 'sentence-order');
      expect(rhythmQs).toHaveLength(2);
      expect(sentQs).toHaveLength(2);

      for (const rq of rhythmQs) {
        expect(rq.options).toHaveLength(3);
        expect(new Set(rq.options.map((o) => o.label)).size).toBe(3);
        expect(rq.options.filter((o) => o.isCorrect)).toHaveLength(1);
      }

      for (const sq of sentQs) {
        expect(sq.shuffledCards).toHaveLength(3);
        const order = sq.shuffledCards.map((c) => c.orderIndex);
        expect(order).not.toEqual([0, 1, 2]);
        expect(new Set(order)).toEqual(new Set([0, 1, 2]));
      }
    }
  });

  it('exhaustively proves ALL 120/120 Stage 5 four-quadrant combinations uniquely lock every target in 2 questions', () => {
    const q1 = L03_STAGE5_FOUR_QUADRANTS.leftRightAndFirstTone; // 1: 堆
    const q2 = L03_STAGE5_FOUR_QUADRANTS.leftRightOnly; // 2: 洞, 個
    const q3 = L03_STAGE5_FOUR_QUADRANTS.firstToneOnly; // 5: 車, 山, 出, 開, 心
    const q4 = L03_STAGE5_FOUR_QUADRANTS.neither; // 3: 火, 又, 小

    // Partition covers all 11 official characters without overlap
    const allPartitioned = [...q1, ...q2, ...q3, ...q4];
    expect(allPartitioned).toHaveLength(11);
    expect(new Set(allPartitioned)).toEqual(new Set(LESSON03_CHARS));

    let quartetCount = 0;
    let targetCaseCount = 0;

    for (const c1 of q1) {
      for (const c2 of q2) {
        for (const c3 of q3) {
          for (const c4 of q4) {
            quartetCount += 1;
            const quartet: Lesson03Char[] = [c1, c2, c3, c4];
            expect(new Set(quartet).size).toBe(4);

            // For every possible target in this quartet (30 quartets x 4 targets = 120 cases),
            // applying Q1 (isLeftRightStructureL03) & Q2 (isFirstToneCharL03) MUST uniquely lock target.
            for (const target of quartet) {
              targetCaseCount += 1;
              const targetLR = isLeftRightStructureL03(target);
              const targetTone1 = isFirstToneCharL03(target);
              const survivors = quartet.filter(
                (cand) =>
                  isLeftRightStructureL03(cand) === targetLR &&
                  isFirstToneCharL03(cand) === targetTone1,
              );
              expect(survivors).toEqual([target]);
            }
          }
        }
      }
    }

    expect(quartetCount).toBe(30);
    expect(targetCaseCount).toBe(120);
  });

  it('passes 100-round Stage 5 stress test across all 3 shared thinking games', () => {
    const rng = createSeededRng(20260305);

    for (let round = 0; round < 100; round += 1) {
      const challenges = generateL03Stage5Round(rng);
      expect(challenges).toHaveLength(3);
      expect(challenges.map((c) => c.kind)).toEqual([
        'two-question-guess',
        'silly-assistant',
        'three-step-order',
      ]);

      const twoQ = challenges[0];
      if (twoQ.kind === 'two-question-guess') {
        expect(twoQ.candidates).toHaveLength(4);
        const signatures = new Set(
          twoQ.candidates.map((c) => `${c.isLeftRight}-${c.isFirstTone}`),
        );
        expect(signatures.size).toBe(4);
        expect(twoQ.candidates.some((c) => c.id === twoQ.targetId)).toBe(true);
      }

      const silly = challenges[1];
      if (silly.kind === 'silly-assistant') {
        expect(silly.cards).toHaveLength(2);
        expect(silly.cards.filter((c) => c.isSilly)).toHaveLength(1);
        expect(new Set(silly.cards.map((c) => c.neutralTag))).toEqual(
          new Set(['車廂牌 A', '車廂牌 B']),
        );
        if (silly.id.includes('silly-dui-')) {
          for (const card of silly.cards) expect(card.plainTargetChars).toEqual(['堆']);
        }
        if (silly.id.includes('silly-dong-')) {
          for (const card of silly.cards) expect(card.plainTargetChars).toEqual(['洞']);
        }
        if (silly.id.includes('silly-ge-neutral')) {
          for (const card of silly.cards) expect(card.plainTargetChars).toEqual(['個']);
        }
      }

      const order = challenges[2];
      if (order.kind === 'three-step-order') {
        const seq = order.items.map((i) => i.orderIndex);
        expect(seq).not.toEqual([0, 1, 2]);
        expect(new Set(seq)).toEqual(new Set([0, 1, 2]));
      }
    }

    for (let i = 0; i < 50; i += 1) {
      const out = derangeThreeL03(
        [
          { orderIndex: 0 },
          { orderIndex: 1 },
          { orderIndex: 2 },
        ],
        rng,
      );
      expect(out.map((x) => x.orderIndex)).not.toEqual([0, 1, 2]);
    }
  });

  it('enforces multi-round anti-repetition cooldown across Stages 1-5 and anti-spoiler isolation on Stage 5 Silly reading cards', () => {
    clearRecentPool();
    const rng = createSeededRng(20260399);

    // Stage 1: 3 consecutive rounds cover all 11 chars with zero per-group consecutive repeats
    const s1Seen = new Set<Lesson03Char>();
    let prevByGroup: Record<string, Lesson03Char> = {};
    for (let r = 0; r < 3; r += 1) {
      const qs = generateL03Stage1Round(rng);
      const currByGroup: Record<string, Lesson03Char> = {};
      for (const q of qs) {
        s1Seen.add(q.targetChar);
        currByGroup[q.group] = q.targetChar;
        if (r > 0) expect(q.targetChar).not.toBe(prevByGroup[q.group]);
      }
      prevByGroup = currByGroup;
    }
    expect(s1Seen.size).toBe(11);

    // Stage 2: 2 consecutive rounds cover all 8 specs with 0 overlap
    const s2r1 = generateL03Stage2Round(rng).map((q) => q.specId);
    const s2r2 = generateL03Stage2Round(rng).map((q) => q.specId);
    expect(new Set([...s2r1, ...s2r2]).size).toBe(8);

    // Stage 3: 3 consecutive rounds cover all 12 coupling tasks with 0 repeats
    const s3Ids = [
      ...generateL03Stage3Round(rng).map((q) => q.specId),
      ...generateL03Stage3Round(rng).map((q) => q.specId),
      ...generateL03Stage3Round(rng).map((q) => q.specId),
    ];
    expect(new Set(s3Ids).size).toBe(12);

    // Stage 4: 4 consecutive rounds cover all 8 rhythm and all 8 sentence tasks with 0 repeats
    const s4RhyIds: string[] = [];
    const s4SentIds: string[] = [];
    for (let r = 0; r < 4; r += 1) {
      for (const q of generateL03Stage4Round(rng)) {
        if (q.kind === 'rhythm') s4RhyIds.push(q.specId);
        else s4SentIds.push(q.specId);
      }
    }
    expect(new Set(s4RhyIds).size).toBe(8);
    expect(new Set(s4SentIds).size).toBe(8);

    // Stage 5: Silly 8-in-8 zero repeats, Order 6-in-6 zero repeats, Two-Question never consecutive repeat
    const sillyIds: string[] = [];
    const orderIds: string[] = [];
    let prevTargetChar = '';
    for (let r = 0; r < 8; r += 1) {
      const [twoQ, silly, order] = generateL03Stage5Round(rng);
      if (twoQ.kind === 'two-question-guess') {
        const target = twoQ.candidates.find((c) => c.id === twoQ.targetId)!;
        expect(target.char).not.toBe(prevTargetChar);
        prevTargetChar = target.char;
      }
      if (silly.kind === 'silly-assistant') sillyIds.push(silly.id);
      if (order.kind === 'three-step-order' && r < 6) orderIds.push(order.id);
    }
    expect(new Set(sillyIds).size).toBe(8);
    expect(new Set(orderIds).size).toBe(6);

    // Anti-spoiler check: reading/neutral Silly captions never leak tested target char
    const readingSilly = L03_STAGE5_SILLY_POOL.filter(
      (p) => p.id.includes('reading') || p.id.includes('neutral'),
    );
    for (const pair of readingSilly) {
      expect(pair.plainTargetChars?.length).toBeGreaterThan(0);
      for (const ch of pair.plainTargetChars ?? []) {
        expect(pair.evidenceCaption).not.toContain(ch);
      }
    }
  });
});
