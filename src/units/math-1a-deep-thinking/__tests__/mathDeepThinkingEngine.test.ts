import { beforeEach, describe, expect, it } from 'vitest';
import {
  DT_STAGE1_DETECTIVE_SETS,
  DT_STAGE2_REVERSE_BANK,
  DT_STAGE3_TIME_BANK,
  DT_STAGE4_ORDER_SETS,
  DT_STAGE5_COURT_BANK,
  DT_STAGE5_COURT_PROMPT,
  generateStage1DetectiveRound,
  generateStage2ReverseRound,
  generateStage3TimeRound,
  generateStage4OrderRound,
  generateStage5CourtRound,
} from '../engine/mathDeepThinkingEngine';
import { DEEP_THINKING_MISCONCEPTION_GUIDES } from '../data/mathDeepThinkingData';
import {
  convertToZhuyinIvs,
  countChineseChars,
} from '../../../components/zhuyin/polyphoneDict';
import {
  clearRecentPool,
  RECENT_POOL_STORAGE_KEY,
} from '../../../utils/recentQuestionPool';
import {
  DT_STAGE5_COURT_SCRIPTS,
  resetDtSkinGuard,
} from '../../../utils/g1s1DeepThinkingSkins';
import {
  FUTURE_EXTENSION_STORAGE_KEYS,
  PROGRESS_STORAGE_KEY,
} from '../../../storage/progressStorage';
import { MANDARIN_VISUAL_ATLAS_STORAGE_KEY } from '../../../components/mandarinAtlas/mandarinVisualAtlasStorage';
import { MANDARIN_FEYNMAN_STORAGE_KEY } from '../../../components/mandarinFeynman/mandarinFeynmanStorage';
import { MOCK_EXAM_STORAGE_KEY } from '../../../components/mockExam/mockExamStorage';
import { ACTIVE_SEMESTER_STORAGE_KEY } from '../../../semesters/semesterStorage';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('mathDeepThinkingEngine — Cross-Unit 40-Question Bank, 16/16 Four-Quadrant Lock & Isolation', () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearRecentPool();
    resetDtSkinGuard();
  });

  it('guarantees Stage 1 four-quadrant 16/16 unique lock across all 4 detective sets', () => {
    expect(DT_STAGE1_DETECTIVE_SETS).toHaveLength(4);
    let totalUniqueCells = 0;

    for (const set of DT_STAGE1_DETECTIVE_SETS) {
      expect(set.candidates).toHaveLength(4);
      const signatures = new Set<string>();
      for (const cand of set.candidates) {
        const sig = `${cand.q1Answer ? 'T' : 'F'}|${cand.q2Answer ? 'T' : 'F'}`;
        signatures.add(sig);

        // Verify arithmetic / visual invariants align 100% with predicates
        if (cand.visual.kind === 'solid-count') {
          expect(cand.q1Answer).toBe(cand.visual.solid === 'ball');
          expect(cand.q2Answer).toBe(cand.visual.count > 5);
        } else if (cand.visual.kind === 'clock') {
          expect(cand.q1Answer).toBe(cand.visual.minute === 30);
          expect(cand.q2Answer).toBe(cand.visual.hour > 6);
        } else if (cand.visual.kind === 'equation') {
          expect(cand.q1Answer).toBe(cand.visual.result === 10);
          expect(cand.q2Answer).toBe(cand.visual.operator === '-');
        } else if (cand.visual.kind === 'plane-count') {
          expect(cand.q1Answer).toBe(cand.visual.shape === 'square');
          expect(cand.q2Answer).toBe(cand.visual.count > 5);
        }
      }
      expect(signatures.size).toBe(4);
      expect(signatures).toEqual(new Set(['T|T', 'T|F', 'F|T', 'F|F']));
      totalUniqueCells += signatures.size;
    }

    expect(totalUniqueCells).toBe(16);
  });

  it('verifies Stage 2 (12 questions) exact reverse arithmetic within 0..10 and Stage 3 (10 questions) exact whole/half-hour shifts', () => {
    expect(DT_STAGE2_REVERSE_BANK).toHaveLength(12);
    for (const q of DT_STAGE2_REVERSE_BANK) {
      expect(q.answerValue).toBeGreaterThanOrEqual(0);
      expect(q.answerValue).toBeLessThanOrEqual(10);
      for (const d of q.distractorValues) {
        expect(d).toBeGreaterThanOrEqual(0);
        expect(d).toBeLessThanOrEqual(10);
        expect(d).not.toBe(q.answerValue);
      }
      expect(new Set([q.answerValue, ...q.distractorValues]).size).toBe(3);

      // Verify exact arithmetic relation
      if (q.visualKind === 'unknown-start-add') {
        expect(q.answerValue + q.knownA).toBe(q.knownB);
      } else if (q.visualKind === 'unknown-addend') {
        expect(q.knownA + q.answerValue).toBe(q.knownB);
      } else if (q.visualKind === 'unknown-subtrahend') {
        expect(q.knownA - q.answerValue).toBe(q.knownB);
      } else if (q.visualKind === 'unknown-start-sub') {
        expect(q.answerValue - q.knownA).toBe(q.knownB);
      } else if (q.visualKind === 'compare-less') {
        expect(q.knownA - q.knownB).toBe(q.answerValue);
      } else if (q.visualKind === 'compare-more') {
        expect(q.knownA + q.knownB).toBe(q.answerValue);
      }
    }

    expect(DT_STAGE3_TIME_BANK).toHaveLength(10);
    for (const q of DT_STAGE3_TIME_BANK) {
      expect([0, 30]).toContain(q.startMinute);
      expect([0, 30]).toContain(q.answerMinute);
      expect(q.startMinute).toBe(q.answerMinute);
      expect(Math.abs(q.deltaHours)).toBeGreaterThanOrEqual(1);
      expect(Math.abs(q.deltaHours)).toBeLessThanOrEqual(3);
      const expectedHour = (((q.startHour - 1 + q.deltaHours) % 12) + 12) % 12 + 1;
      expect(q.answerHour).toBe(expectedHour);
      const expectedLabel = q.answerMinute === 0 ? `${q.answerHour}點鐘` : `${q.answerHour}點半`;
      expect(q.answerLabel).toBe(expectedLabel);
      expect(new Set([q.answerLabel, ...q.distractorLabels]).size).toBe(3);
    }
  });

  it('passes 100-round stress test across Stages 1..5 with deranged Stage 4 order, mutually exclusive choices, and cooldown variety', () => {
    const rng = createSeededRng(20261229);
    const seenS1Sets = new Set<string>();
    const seenS2Ids = new Set<string>();
    const seenS3Ids = new Set<string>();
    const seenS4Ids = new Set<string>();
    const seenS5Ids = new Set<string>();
    const seenS5Scripts = new Set<string>();

    for (let round = 0; round < 100; round += 1) {
      const s1 = generateStage1DetectiveRound(rng);
      expect(s1).toHaveLength(2);
      expect(s1[0].setId).not.toBe(s1[1].setId);
      for (const q of s1) {
        seenS1Sets.add(q.setId);
        expect(q.candidates).toHaveLength(4);
        expect(q.candidates.some((c) => c.id === q.targetId)).toBe(true);
      }

      const s2 = generateStage2ReverseRound(rng);
      expect(s2).toHaveLength(4);
      expect(new Set(s2.map((q) => q.id)).size).toBe(4);
      for (const q of s2) {
        seenS2Ids.add(q.id);
        expect(q.options).toHaveLength(3);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(3);
      }

      const s3 = generateStage3TimeRound(rng);
      expect(s3).toHaveLength(4);
      expect(new Set(s3.map((q) => q.id)).size).toBe(4);
      for (const q of s3) {
        seenS3Ids.add(q.id);
        expect(q.options).toHaveLength(3);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(3);
      }

      const s4 = generateStage4OrderRound(rng);
      expect(s4).toHaveLength(2);
      expect(s4[0].id).not.toBe(s4[1].id);
      for (const q of s4) {
        seenS4Ids.add(q.id);
        expect(q.shuffledSteps).toHaveLength(3);
        const orderTuple = q.shuffledSteps.map((s) => s.orderIndex);
        // Strict derangement: NEVER starts already sorted [0, 1, 2]
        expect(orderTuple).not.toEqual([0, 1, 2]);
        expect([...orderTuple].sort()).toEqual([0, 1, 2]);
      }

      const s5 = generateStage5CourtRound(rng);
      expect(s5).toHaveLength(3);
      expect(new Set(s5.map((q) => q.id)).size).toBe(3);
      for (const q of s5) {
        seenS5Ids.add(q.id);
        seenS5Scripts.add(q.promptText);
        expect(q.cards).toHaveLength(2);
        expect(q.cards.filter((c) => c.isSilly)).toHaveLength(1);
        expect(q.cards.filter((c) => !c.isSilly)).toHaveLength(1);
      }
    }

    expect(seenS1Sets.size).toBe(4);
    expect(seenS2Ids.size).toBe(12);
    expect(seenS3Ids.size).toBe(10);
    expect(seenS4Ids.size).toBe(6);
    expect(seenS5Ids.size).toBe(8);
    expect(seenS5Scripts.size).toBe(DT_STAGE5_COURT_SCRIPTS.length);
  });

  it('enforces <= 30 Hanzi, Stage 4 steps <= 16 Hanzi, zero out-of-scope terms, zero PR #9 copy, zero ❌, and accurate IVS polyphone locking', () => {
    const forbiddenTerms = [
      '亮著的',
      '❌',
      '圓柱',
      '角柱',
      '角錐',
      '直角',
      '銳角',
      '鈍角',
      '周長',
      '直徑',
      '面積',
      '平行',
      '垂直',
      '幾時幾分',
      '乘法',
      '除法',
    ];

    const allChildStrings: string[] = [
      DT_STAGE5_COURT_PROMPT,
      ...DEEP_THINKING_MISCONCEPTION_GUIDES.map((g) => g.childHint),
      ...DT_STAGE1_DETECTIVE_SETS.flatMap((s) => [
        s.promptText,
        s.q1Text,
        s.q2Text,
        ...s.candidates.map((c) => c.label),
      ]),
      ...DT_STAGE2_REVERSE_BANK.flatMap((q) => [q.promptText, q.wrongHint]),
      ...DT_STAGE3_TIME_BANK.flatMap((q) => [
        q.promptText,
        q.answerLabel,
        ...q.distractorLabels,
        q.wrongHint,
      ]),
      ...DT_STAGE4_ORDER_SETS.flatMap((s) => [
        s.promptText,
        s.wrongHint,
        ...s.steps.map((st) => st.label),
      ]),
      ...DT_STAGE5_COURT_BANK.flatMap((c) => [
        c.sillyQuote,
        c.truthfulStatement,
        c.sillyReasoning,
        c.wrongHint,
      ]),
    ];

    for (const text of allChildStrings) {
      expect(countChineseChars(text), `Text exceeds 30 Hanzi: ${text}`).toBeLessThanOrEqual(30);
      for (const term of forbiddenTerms) {
        expect(text, `Forbidden term "${term}" found in: ${text}`).not.toContain(term);
      }
      const ivs = convertToZhuyinIvs(text);
      expect(ivs, `Forbidden U+E01E0 emitted for: ${text}`).not.toContain('\u{E01E0}');
    }

    for (const set of DT_STAGE4_ORDER_SETS) {
      for (const st of set.steps) {
        expect(
          countChineseChars(st.label),
          `Stage 4 step exceeds 16 Hanzi: ${st.label}`,
        ).toBeLessThanOrEqual(16);
      }
    }

    // Verify new tail-only polyphone locks
    expect(convertToZhuyinIvs('因果排序金冠徽章')).toContain(`冠\u{E01E1}`);
    expect(convertToZhuyinIvs('這個物品放在斜坡上會滾動嗎？')).toContain(`個\u{E01E1}`);
    expect(convertToZhuyinIvs('3點鐘過2小時，和3點半過2小時時間一樣！')).toContain(`和\u{E01E1}`);
  });

  it('reuses recentQuestionPool.ts with ZERO new localStorage keys and 0% mutation of the 7 other keys', () => {
    const sentinel = JSON.stringify({ sentinel: 'untouched' });
    const otherKeys = [
      PROGRESS_STORAGE_KEY,
      FUTURE_EXTENSION_STORAGE_KEYS.visualAtlas,
      FUTURE_EXTENSION_STORAGE_KEYS.feynmanLab,
      MANDARIN_VISUAL_ATLAS_STORAGE_KEY,
      MANDARIN_FEYNMAN_STORAGE_KEY,
      MOCK_EXAM_STORAGE_KEY,
      ACTIVE_SEMESTER_STORAGE_KEY,
    ];
    for (const k of otherKeys) {
      window.localStorage.setItem(k, sentinel);
    }

    const rng = createSeededRng(42);
    generateStage1DetectiveRound(rng);
    generateStage2ReverseRound(rng);
    generateStage3TimeRound(rng);
    generateStage4OrderRound(rng);
    generateStage5CourtRound(rng);

    const allowedKeys = new Set([...otherKeys, RECENT_POOL_STORAGE_KEY]);
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i)!;
      expect(allowedKeys.has(key), `Unexpected new localStorage key: ${key}`).toBe(true);
    }
    for (const k of otherKeys) {
      expect(window.localStorage.getItem(k)).toBe(sentinel);
    }
    const rawPool = window.localStorage.getItem(RECENT_POOL_STORAGE_KEY);
    expect(rawPool).toContain('dt:math:s1');
    expect(rawPool).toContain('dt:math:s5');
  });
});
