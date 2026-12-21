import { describe, expect, it } from 'vitest';
import {
  LESSON01_CHARS,
  LESSON01_TEXT_LINES,
  STAGE1_CHAR_BANK,
  STAGE2_RADICAL_BANK,
  STAGE3_DIRECTION_BANK,
  STAGE4_PUNCT_POOL,
  STAGE4_SENTENCE_POOL,
  STAGE5_FOUR_QUADRANTS,
  STAGE5_ORDER_SETS,
  STAGE5_SILLY_POOL,
  derangeThree,
  generateL01Stage1Round,
  generateL01Stage2Round,
  generateL01Stage3Round,
  generateL01Stage4Round,
  generateL01Stage5Round,
  hasMouthComponent,
  isDirectionChar,
  type Lesson01Char,
} from '../engine/mandarinL01Engine';
import { MANDARIN_L01_MISCONCEPTION_GUIDES } from '../data/mandarinL01Data';
import { countChineseChars } from '../../../components/zhuyin/polyphoneDict';

const FORBIDDEN_MANDARIN_TERMS = [
  '動詞',
  '名詞',
  '形容詞',
  '譬喻',
  '擬人',
  '排比',
  '倒敘',
  '複句',
  '多音字',
];

const FORBIDDEN_RARE_RADICALS = ['\u{20087}', '\u4EBB'];

function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

describe('Mandarin 1A Lesson 1 《一起走》 Pure Engine (100-round stress & 80/80 quadrant proof)', () => {
  it('locks official 10 characters and 4 lesson text lines with zero out-of-scope terms or rare radicals', () => {
    expect(LESSON01_CHARS).toEqual(['起', '走', '你', '在', '左', '我', '右', '和', '向', '前']);
    expect(LESSON01_TEXT_LINES).toHaveLength(4);
    expect(STAGE1_CHAR_BANK).toHaveLength(10);
    expect(STAGE2_RADICAL_BANK).toHaveLength(8);
    expect(STAGE3_DIRECTION_BANK).toHaveLength(8);
    expect(STAGE4_SENTENCE_POOL).toHaveLength(4);
    expect(STAGE4_PUNCT_POOL).toHaveLength(4);
    expect(STAGE5_SILLY_POOL).toHaveLength(4);
    expect(STAGE5_ORDER_SETS).toHaveLength(3);

    const allChildStrings: string[] = [
      ...STAGE1_CHAR_BANK.flatMap((c) => [c.promptText, c.wrongHint, c.successNote]),
      ...STAGE2_RADICAL_BANK.flatMap((q) => [q.promptText, q.wrongHint, q.successNote]),
      ...STAGE3_DIRECTION_BANK.flatMap((q) => [
        q.promptText,
        q.correctLabel,
        ...q.distractors,
        q.wrongHint,
        q.successNote,
      ]),
      ...STAGE4_SENTENCE_POOL.flatMap((q) => [...q.tokens, q.fullSentence, q.wrongHint]),
      ...STAGE4_PUNCT_POOL.flatMap((q) => [q.beforeBlank, q.afterBlank, q.wrongHint, q.successNote]),
      ...STAGE5_SILLY_POOL.flatMap((q) => [
        q.evidenceCaption,
        q.sillyStatement,
        q.truthfulStatement,
        q.wrongHintOnTruthful,
      ]),
      ...STAGE5_ORDER_SETS.flatMap((q) => [
        q.promptText,
        ...q.steps.map((s) => s.label),
        q.wrongHint,
      ]),
      ...MANDARIN_L01_MISCONCEPTION_GUIDES.map((g) => g.childHint),
    ];

    for (const text of allChildStrings) {
      expect(countChineseChars(text), `Child string > 30 Hanzi: ${text}`).toBeLessThanOrEqual(30);
      expect(text, `Forbidden red X in: ${text}`).not.toContain('❌');
      for (const term of FORBIDDEN_MANDARIN_TERMS) {
        expect(text, `Out-of-scope Mandarin term "${term}" in: ${text}`).not.toContain(term);
      }
      for (const rare of FORBIDDEN_RARE_RADICALS) {
        expect(text, `Forbidden rare radical in: ${text}`).not.toContain(rare);
      }
    }
  });

  it('passes 100-round Stage 1 stress test: 4-group coverage, full 10-char coverage, exclusive readings, and 和 anti-spoiler', () => {
    const rng = createSeededRng(20260101);
    const seenChars = new Set<Lesson01Char>();

    for (let round = 0; round < 100; round += 1) {
      const qs = generateL01Stage1Round(rng);
      expect(qs).toHaveLength(4);
      const groups = new Set(qs.map((q) => q.group));
      expect(groups).toEqual(new Set(['left-right', 'qi-zou', 'xiang-qian', 'core-four']));

      for (const q of qs) {
        seenChars.add(q.targetChar);
        expect(q.options).toHaveLength(3);
        const labels = new Set(q.options.map((o) => o.label));
        expect(labels.size, `Duplicate readings for ${q.targetChar}`).toBe(3);
        const correct = q.options.filter((o) => o.isCorrect);
        expect(correct).toHaveLength(1);
        expect(correct[0].label).toBe(q.correctReading);
        // Anti-spoiler: wrongHint must NEVER contain the target Hanzi itself (which would leak Zhuyin)
        expect(q.wrongHint, `Stage 1 wrongHint leaked ${q.targetChar}`).not.toContain(q.targetChar);

        if (q.targetChar === '和') {
          expect(q.promptText).toBe('「你和我」的「和」怎麼念？');
          expect(q.plainTargetChars).toEqual(['和']);
          expect(q.correctReading).toBe('ㄏㄢˋ');
        }
      }
    }

    expect(seenChars).toEqual(new Set(LESSON01_CHARS));
    for (const spec of STAGE2_RADICAL_BANK) {
      expect(spec.wrongHint, `Stage 2 wrongHint leaked ${spec.correctChar}`).not.toContain(
        spec.correctChar,
      );
    }
  });

  it('passes 100-round Stage 2 stress test: stratified radical sampling and 3 mutually exclusive Hanzi choices', () => {
    const rng = createSeededRng(20260202);
    const seenSpecs = new Set<string>();

    for (let round = 0; round < 100; round += 1) {
      const qs = generateL01Stage2Round(rng);
      expect(qs).toHaveLength(4);
      expect(qs.filter((q) => q.group === 'left-right')).toHaveLength(1);
      expect(qs.filter((q) => q.group === 'qi-zou')).toHaveLength(1);
      expect(qs.filter((q) => q.group === 'other')).toHaveLength(2);
      // Distinct specs within one round
      expect(new Set(qs.map((q) => q.specId)).size).toBe(4);

      for (const q of qs) {
        seenSpecs.add(q.specId);
        expect(q.options).toHaveLength(3);
        const labels = new Set(q.options.map((o) => o.label));
        expect(labels.size).toBe(3);
        const correct = q.options.filter((o) => o.isCorrect);
        expect(correct).toHaveLength(1);
        expect(correct[0].label).toBe(q.correctChar);
      }
    }

    expect(seenSpecs.size).toBe(8);
  });

  it('passes 100-round Stage 3 stress test: 4 spatial categories covered every round with exclusive choices', () => {
    const rng = createSeededRng(20260303);
    const seenSpecs = new Set<string>();

    for (let round = 0; round < 100; round += 1) {
      const qs = generateL01Stage3Round(rng);
      expect(qs).toHaveLength(4);
      expect(new Set(qs.map((q) => q.category))).toEqual(
        new Set(['left', 'right', 'forward', 'together']),
      );

      for (const q of qs) {
        seenSpecs.add(q.specId);
        expect(q.options).toHaveLength(3);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(3);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
      }
    }

    expect(seenSpecs.size).toBe(8);
  });

  it('passes 100-round Stage 4 stress test: 2 deranged sentence-ordering + 2 Stage-I punctuation questions', () => {
    const rng = createSeededRng(20260404);
    const allowedMarks = new Set(['，', '。', '？', '！']);

    for (let round = 0; round < 100; round += 1) {
      const qs = generateL01Stage4Round(rng);
      expect(qs).toHaveLength(4);

      const sentenceQs = qs.filter((q) => q.kind === 'sentence-order');
      const punctQs = qs.filter((q) => q.kind === 'punctuation');
      expect(sentenceQs).toHaveLength(2);
      expect(punctQs).toHaveLength(2);

      for (const sq of sentenceQs) {
        expect(sq.shuffledCards).toHaveLength(3);
        const order = sq.shuffledCards.map((c) => c.orderIndex);
        expect(order).not.toEqual([0, 1, 2]);
        expect(new Set(order)).toEqual(new Set([0, 1, 2]));
      }

      for (const pq of punctQs) {
        expect(allowedMarks.has(pq.correctMark)).toBe(true);
        expect(pq.options).toHaveLength(3);
        const marks = new Set(pq.options.map((o) => o.mark));
        expect(marks.size).toBe(3);
        for (const m of marks) {
          expect(allowedMarks.has(m)).toBe(true);
        }
        expect(pq.options.filter((o) => o.isCorrect)).toHaveLength(1);
      }
    }
  });

  it('exhaustively proves ALL 80/80 Stage 5 four-quadrant combinations uniquely lock every target in 2 questions', () => {
    const q1 = STAGE5_FOUR_QUADRANTS.mouthAndDirection; // 2
    const q2 = STAGE5_FOUR_QUADRANTS.mouthOnly; // 1
    const q3 = STAGE5_FOUR_QUADRANTS.directionOnly; // 2
    const q4 = STAGE5_FOUR_QUADRANTS.neither; // 5

    let quartetCount = 0;
    let targetCaseCount = 0;
    for (const c1 of q1) {
      for (const c2 of q2) {
        for (const c3 of q3) {
          for (const c4 of q4) {
            quartetCount += 1;
            const quartet: Lesson01Char[] = [c1, c2, c3, c4];
            expect(new Set(quartet).size).toBe(4);

            // For every possible target in this quartet (20 quartets x 4 targets = 80 cases),
            // applying Q1 (hasMouth) & Q2 (isDirection) MUST uniquely lock the target itself.
            for (const target of quartet) {
              targetCaseCount += 1;
              const targetMouth = hasMouthComponent(target);
              const targetDir = isDirectionChar(target);
              const survivors = quartet.filter(
                (cand) =>
                  hasMouthComponent(cand) === targetMouth && isDirectionChar(cand) === targetDir,
              );
              expect(survivors).toEqual([target]);
            }
          }
        }
      }
    }

    expect(quartetCount).toBe(20);
    expect(targetCaseCount).toBe(80);
  });

  it('passes 100-round Stage 5 stress test across all 3 shared thinking games', () => {
    const rng = createSeededRng(20260505);

    for (let round = 0; round < 100; round += 1) {
      const challenges = generateL01Stage5Round(rng);
      expect(challenges).toHaveLength(3);
      expect(challenges.map((c) => c.kind)).toEqual([
        'two-question-guess',
        'silly-assistant',
        'three-step-order',
      ]);

      const twoQ = challenges[0];
      if (twoQ.kind === 'two-question-guess') {
        expect(twoQ.candidates).toHaveLength(4);
        const signatures = new Set(twoQ.candidates.map((c) => `${c.hasMouth}-${c.isDirection}`));
        expect(signatures.size).toBe(4);
        expect(twoQ.candidates.some((c) => c.id === twoQ.targetId)).toBe(true);
      }

      const silly = challenges[1];
      if (silly.kind === 'silly-assistant') {
        expect(silly.cards).toHaveLength(2);
        expect(silly.cards.filter((c) => c.isSilly)).toHaveLength(1);
        expect(new Set(silly.cards.map((c) => c.neutralTag))).toEqual(
          new Set(['探險牌 A', '探險牌 B']),
        );
        if (silly.id.includes('silly-he-reading')) {
          for (const card of silly.cards) {
            expect(card.plainTargetChars).toEqual(['和']);
          }
        }
      }

      const order = challenges[2];
      if (order.kind === 'three-step-order') {
        const seq = order.items.map((i) => i.orderIndex);
        expect(seq).not.toEqual([0, 1, 2]);
        expect(new Set(seq)).toEqual(new Set([0, 1, 2]));
      }
    }

    // Direct derangement helper boundary check
    for (let i = 0; i < 50; i += 1) {
      const out = derangeThree(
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
});
