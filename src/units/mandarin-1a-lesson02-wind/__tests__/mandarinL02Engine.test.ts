import { describe, expect, it } from 'vitest';
import {
  LESSON02_CHARS,
  LESSON02_TEXT_LINES,
  L02_STAGE1_CHAR_BANK,
  L02_STAGE2_RADICAL_BANK,
  L02_STAGE3_SCENE_BANK,
  L02_STAGE4_FILL_POOL,
  L02_STAGE4_SENTENCE_POOL,
  L02_STAGE5_FOUR_QUADRANTS,
  L02_STAGE5_ORDER_SETS,
  L02_STAGE5_SILLY_POOL,
  derangeThreeL02,
  generateL02Stage1Round,
  generateL02Stage2Round,
  generateL02Stage3Round,
  generateL02Stage4Round,
  generateL02Stage5Round,
  isLeftRightStructure,
  isSecondToneChar,
  type Lesson02Char,
} from '../engine/mandarinL02Engine';
import { MANDARIN_L02_MISCONCEPTION_GUIDES } from '../data/mandarinL02Data';
import { countChineseChars } from '../../../components/zhuyin/polyphoneDict';
import { clearRecentPool } from '../../../utils/recentQuestionPool';

const FORBIDDEN_MANDARIN_TERMS = [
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

describe('Mandarin 1A Lesson 2 《大風吹》 Pure Engine (100-round stress & 96/96 quadrant proof)', () => {
  it('locks official 10 characters and 3 lesson text lines with zero out-of-scope terms or rare radicals', () => {
    expect(LESSON02_CHARS).toEqual(['大', '風', '吹', '們', '來', '玩', '不', '停', '的', '跑']);
    expect(LESSON02_TEXT_LINES).toHaveLength(3);
    expect(L02_STAGE1_CHAR_BANK).toHaveLength(10);
    expect(L02_STAGE2_RADICAL_BANK).toHaveLength(8);
    expect(L02_STAGE3_SCENE_BANK).toHaveLength(12);
    expect(L02_STAGE4_SENTENCE_POOL).toHaveLength(8);
    expect(L02_STAGE4_FILL_POOL).toHaveLength(8);
    expect(L02_STAGE5_SILLY_POOL).toHaveLength(8);
    expect(L02_STAGE5_ORDER_SETS).toHaveLength(6);

    const allChildStrings: string[] = [
      ...L02_STAGE1_CHAR_BANK.flatMap((c) => [c.promptText, c.wrongHint, c.successNote]),
      ...L02_STAGE2_RADICAL_BANK.flatMap((q) => [q.promptText, q.wrongHint, q.successNote]),
      ...L02_STAGE3_SCENE_BANK.flatMap((q) => [
        q.promptText,
        q.correctLabel,
        ...q.distractors,
        q.wrongHint,
        q.successNote,
      ]),
      ...L02_STAGE4_SENTENCE_POOL.flatMap((q) => [...q.tokens, q.fullSentence, q.wrongHint]),
      ...L02_STAGE4_FILL_POOL.flatMap((q) => [
        q.promptText,
        q.beforeBlank,
        q.afterBlank,
        q.correctOptionLabel,
        ...q.distractorLabels,
        q.wrongHint,
        q.successNote,
      ]),
      ...L02_STAGE5_SILLY_POOL.flatMap((q) => [
        q.evidenceCaption,
        q.sillyStatement,
        q.truthfulStatement,
        q.wrongHintOnTruthful,
      ]),
      ...L02_STAGE5_ORDER_SETS.flatMap((q) => [
        q.promptText,
        ...q.steps.map((s) => s.label),
        q.wrongHint,
      ]),
      ...MANDARIN_L02_MISCONCEPTION_GUIDES.map((g) => g.childHint),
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

  it('passes 100-round Stage 1 stress test: 4 balanced groups, guaranteed neutral-tone, full 10-char coverage, and anti-spoiler isolation', () => {
    const rng = createSeededRng(20260201);
    const seenChars = new Set<Lesson02Char>();

    for (let round = 0; round < 100; round += 1) {
      const qs = generateL02Stage1Round(rng);
      expect(qs).toHaveLength(4);
      const groups = new Set(qs.map((q) => q.group));
      expect(groups).toEqual(new Set(['neutral-tone', 'wind-core', 'action-pair', 'play-trio']));

      // Guaranteed neutral-tone question (們 or 的) every round
      const neutralQs = qs.filter((q) => q.group === 'neutral-tone');
      expect(neutralQs).toHaveLength(1);
      expect(['們', '的']).toContain(neutralQs[0].targetChar);

      for (const q of qs) {
        seenChars.add(q.targetChar);
        expect(q.options).toHaveLength(3);
        const labels = new Set(q.options.map((o) => o.label));
        expect(labels.size, `Duplicate readings for ${q.targetChar}`).toBe(3);
        const correct = q.options.filter((o) => o.isCorrect);
        expect(correct).toHaveLength(1);
        expect(correct[0].label).toBe(q.correctReading);

        // Anti-spoiler: wrongHint must NEVER contain the target Hanzi itself
        expect(q.wrongHint, `Stage 1 wrongHint leaked ${q.targetChar}`).not.toContain(q.targetChar);

        if (q.targetChar === '們') {
          expect(q.promptText).toBe('「我們」的「們」怎麼念？');
          expect(q.plainTargetChars).toEqual(['們']);
          expect(q.correctReading).toBe('ㄇㄣ˙');
        }
        if (q.targetChar === '的') {
          expect(q.promptText).toBe('「不停的」的「的」怎麼念？');
          expect(q.plainTargetChars).toEqual(['的']);
          expect(q.correctReading).toBe('ㄉㄜ˙');
        }
      }
    }

    expect(seenChars).toEqual(new Set(LESSON02_CHARS));

    // Also verify ALL 10 Stage 1 & ALL 8 Stage 2 specs never leak their target character in wrongHint
    for (const spec of L02_STAGE1_CHAR_BANK) {
      expect(spec.wrongHint, `Stage 1 spec wrongHint leaked ${spec.char}`).not.toContain(spec.char);
    }
    for (const spec of L02_STAGE2_RADICAL_BANK) {
      expect(spec.wrongHint, `Stage 2 spec wrongHint leaked ${spec.correctChar}`).not.toContain(
        spec.correctChar,
      );
    }
  });

  it('passes 100-round Stage 2 stress test: stratified radical sampling (mouth-foot + person-radical + 2 other) and 3 exclusive Hanzi choices', () => {
    const rng = createSeededRng(20260202);
    const seenSpecs = new Set<string>();

    for (let round = 0; round < 100; round += 1) {
      const qs = generateL02Stage2Round(rng);
      expect(qs).toHaveLength(4);
      expect(qs.filter((q) => q.group === 'mouth-foot')).toHaveLength(1);
      expect(qs.filter((q) => q.group === 'person-radical')).toHaveLength(1);
      expect(qs.filter((q) => q.group === 'other')).toHaveLength(2);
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

  it('passes 100-round Stage 3 stress test: all 4 playground scenes covered every round with exclusive choices', () => {
    const rng = createSeededRng(20260203);
    const seenSpecs = new Set<string>();

    for (let round = 0; round < 100; round += 1) {
      const qs = generateL02Stage3Round(rng);
      expect(qs).toHaveLength(4);
      expect(new Set(qs.map((q) => q.scene))).toEqual(
        new Set(['blowing', 'running', 'stopped', 'playing']),
      );

      for (const q of qs) {
        seenSpecs.add(q.specId);
        expect(q.options).toHaveLength(3);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(3);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
      }
    }

    expect(seenSpecs.size).toBe(12);
  });

  it('passes 100-round Stage 4 stress test: 2 deranged sentence-ordering + 1 phrase fill + 1 punctuation fill', () => {
    const rng = createSeededRng(20260204);
    const allowedPhrases = new Set(['不停的', '一起來', '停下來']);
    const allowedMarks = new Set(['，', '。', '？', '！']);

    for (let round = 0; round < 100; round += 1) {
      const qs = generateL02Stage4Round(rng);
      expect(qs).toHaveLength(4);
      expect(qs.map((q) => q.kind)).toEqual([
        'sentence-order',
        'fill-punct',
        'sentence-order',
        'fill-punct',
      ]);

      const sentenceQs = qs.filter((q) => q.kind === 'sentence-order');
      const fillQs = qs.filter((q) => q.kind === 'fill-punct');
      expect(sentenceQs).toHaveLength(2);
      expect(fillQs).toHaveLength(2);
      expect(new Set(fillQs.map((q) => q.subtype))).toEqual(new Set(['phrase', 'punct']));

      for (const sq of sentenceQs) {
        expect(sq.shuffledCards).toHaveLength(3);
        const order = sq.shuffledCards.map((c) => c.orderIndex);
        expect(order).not.toEqual([0, 1, 2]);
        expect(new Set(order)).toEqual(new Set([0, 1, 2]));
      }

      for (const fq of fillQs) {
        if (fq.subtype === 'phrase') {
          expect(allowedPhrases.has(fq.correctFill)).toBe(true);
        } else {
          expect(allowedMarks.has(fq.correctFill)).toBe(true);
        }
        expect(fq.options).toHaveLength(3);
        expect(new Set(fq.options.map((o) => o.label)).size).toBe(3);
        expect(fq.options.filter((o) => o.isCorrect)).toHaveLength(1);
      }
    }
  });

  it('exhaustively proves ALL 96/96 Stage 5 four-quadrant combinations uniquely lock every target in 2 questions', () => {
    const q1 = L02_STAGE5_FOUR_QUADRANTS.leftRightAndSecondTone; // 2: 玩, 停
    const q2 = L02_STAGE5_FOUR_QUADRANTS.leftRightOnly; // 4: 吹, 們, 的, 跑
    const q3 = L02_STAGE5_FOUR_QUADRANTS.secondToneOnly; // 1: 來
    const q4 = L02_STAGE5_FOUR_QUADRANTS.neither; // 3: 大, 風, 不

    // Partition covers all 10 lesson characters without overlap
    const allPartitioned = [...q1, ...q2, ...q3, ...q4];
    expect(allPartitioned).toHaveLength(10);
    expect(new Set(allPartitioned)).toEqual(new Set(LESSON02_CHARS));

    let quartetCount = 0;
    let targetCaseCount = 0;

    for (const c1 of q1) {
      for (const c2 of q2) {
        for (const c3 of q3) {
          for (const c4 of q4) {
            quartetCount += 1;
            const quartet: Lesson02Char[] = [c1, c2, c3, c4];
            expect(new Set(quartet).size).toBe(4);

            // For every possible target in this quartet (24 quartets x 4 targets = 96 cases),
            // applying Q1 (isLeftRightStructure) & Q2 (isSecondToneChar) MUST uniquely lock the target itself.
            for (const target of quartet) {
              targetCaseCount += 1;
              const targetLR = isLeftRightStructure(target);
              const targetTone2 = isSecondToneChar(target);
              const survivors = quartet.filter(
                (cand) =>
                  isLeftRightStructure(cand) === targetLR &&
                  isSecondToneChar(cand) === targetTone2,
              );
              expect(survivors).toEqual([target]);
            }
          }
        }
      }
    }

    expect(quartetCount).toBe(24);
    expect(targetCaseCount).toBe(96);
  });

  it('passes 100-round Stage 5 stress test across all 3 shared thinking games', () => {
    const rng = createSeededRng(20260205);

    for (let round = 0; round < 100; round += 1) {
      const challenges = generateL02Stage5Round(rng);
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
          twoQ.candidates.map((c) => `${c.isLeftRight}-${c.isSecondTone}`),
        );
        expect(signatures.size).toBe(4);
        expect(twoQ.candidates.some((c) => c.id === twoQ.targetId)).toBe(true);
      }

      const silly = challenges[1];
      if (silly.kind === 'silly-assistant') {
        expect(silly.cards).toHaveLength(2);
        expect(silly.cards.filter((c) => c.isSilly)).toHaveLength(1);
        expect(new Set(silly.cards.map((c) => c.neutralTag))).toEqual(
          new Set(['操場牌 A', '操場牌 B']),
        );
        if (silly.id.includes('silly-men-neutral')) {
          for (const card of silly.cards) expect(card.plainTargetChars).toEqual(['們']);
        }
        if (silly.id.includes('silly-de-neutral')) {
          for (const card of silly.cards) expect(card.plainTargetChars).toEqual(['的']);
        }
        if (silly.id.includes('silly-pao-')) {
          for (const card of silly.cards) expect(card.plainTargetChars).toEqual(['跑']);
        }
        if (silly.id.includes('silly-chui-')) {
          for (const card of silly.cards) expect(card.plainTargetChars).toEqual(['吹']);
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
      const out = derangeThreeL02(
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
    const rng = createSeededRng(20260299);

    // Stage 1: 3 consecutive rounds cover all 10 chars with zero per-group consecutive repeats
    const s1Seen = new Set<Lesson02Char>();
    let prevByGroup: Record<string, Lesson02Char> = {};
    for (let r = 0; r < 3; r += 1) {
      const qs = generateL02Stage1Round(rng);
      const currByGroup: Record<string, Lesson02Char> = {};
      for (const q of qs) {
        s1Seen.add(q.targetChar);
        currByGroup[q.group] = q.targetChar;
        if (r > 0) expect(q.targetChar).not.toBe(prevByGroup[q.group]);
      }
      prevByGroup = currByGroup;
    }
    expect(s1Seen.size).toBe(10);

    // Stage 2: 2 consecutive rounds cover all 8 specs with 0 overlap
    const s2r1 = generateL02Stage2Round(rng).map((q) => q.specId);
    const s2r2 = generateL02Stage2Round(rng).map((q) => q.specId);
    expect(new Set([...s2r1, ...s2r2]).size).toBe(8);

    // Stage 3: 3 consecutive rounds cover all 12 scene specs with 0 repeats
    const s3Ids = [
      ...generateL02Stage3Round(rng).map((q) => q.specId),
      ...generateL02Stage3Round(rng).map((q) => q.specId),
      ...generateL02Stage3Round(rng).map((q) => q.specId),
    ];
    expect(new Set(s3Ids).size).toBe(12);

    // Stage 4: 4 consecutive rounds cover all 8 sentences and all 8 fills with 0 repeats
    const s4SentIds: string[] = [];
    const s4FillIds: string[] = [];
    for (let r = 0; r < 4; r += 1) {
      for (const q of generateL02Stage4Round(rng)) {
        if (q.kind === 'sentence-order') s4SentIds.push(q.specId);
        else s4FillIds.push(q.specId);
      }
    }
    expect(new Set(s4SentIds).size).toBe(8);
    expect(new Set(s4FillIds).size).toBe(8);

    // Stage 5: Silly 8-in-8 zero repeats, Order 6-in-6 zero repeats, Two-Question never consecutive repeat
    const sillyIds: string[] = [];
    const orderIds: string[] = [];
    let prevTargetChar = '';
    for (let r = 0; r < 8; r += 1) {
      const [twoQ, silly, order] = generateL02Stage5Round(rng);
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

    // Anti-spoiler check: reading/neutral-tone Silly captions never leak tested target char
    const readingSilly = L02_STAGE5_SILLY_POOL.filter(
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
