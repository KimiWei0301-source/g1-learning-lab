import { describe, expect, it } from 'vitest';
import {
  ALL_HOURS,
  ALL_VALID_CLOCK_TIMES,
  clockTimesEqual,
  derangedShuffle,
  generateSillyAssistantChallenge,
  generateStage1Round,
  generateStage2Round,
  generateStage3Round,
  generateStage4Round,
  generateStage5Round,
  generateThreeStepOrderChallenge,
  generateTwoQuestionGuessChallenge,
  genStage1Options,
  genStage3HalfHourOptions,
  getClockAngles,
  isHourHandPastSix,
  isMinuteHandAtSix,
  stepClockHalfHour,
  U9_LIFE_SCHEDULE_SKINS,
  U9_STAGE5_ORDER_SETS,
  U9_STAGE5_SILLY_TEMPLATES,
  type ClockTime,
} from '../engine/clockEngine';
import { DAILY_ACTIVITY_POOL } from '../data/clockData';
import { countChineseChars } from '../../../components/zhuyin/polyphoneDict';
import { clearRecentPool } from '../../../utils/recentQuestionPool';

function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

describe('clockEngine: 24 valid times & angle formulas', () => {
  it('defines strictly 24 valid Grade-1 clock times (only minute 0 or 30)', () => {
    expect(ALL_VALID_CLOCK_TIMES).toHaveLength(24);
    for (const t of ALL_VALID_CLOCK_TIMES) {
      expect(t.hour).toBeGreaterThanOrEqual(1);
      expect(t.hour).toBeLessThanOrEqual(12);
      expect([0, 30]).toContain(t.minute);
    }
  });

  it('matches all 5 verified boundary angle cases exactly', () => {
    expect(getClockAngles({ hour: 12, minute: 0 })).toEqual({ hourDeg: 0, minuteDeg: 0 });
    expect(getClockAngles({ hour: 12, minute: 30 })).toEqual({ hourDeg: 15, minuteDeg: 180 });
    expect(getClockAngles({ hour: 3, minute: 30 })).toEqual({ hourDeg: 105, minuteDeg: 180 });
    expect(getClockAngles({ hour: 6, minute: 30 })).toEqual({ hourDeg: 195, minuteDeg: 180 });
    expect(getClockAngles({ hour: 11, minute: 30 })).toEqual({ hourDeg: 345, minuteDeg: 180 });
  });

  it('places half-hour short hand exactly halfway (+15 deg) for all 12 hours', () => {
    for (const hour of ALL_HOURS) {
      const whole = getClockAngles({ hour, minute: 0 });
      const half = getClockAngles({ hour, minute: 30 });
      expect(whole.minuteDeg).toBe(0);
      expect(half.minuteDeg).toBe(180);
      expect(half.hourDeg - whole.hourDeg).toBe(15);
    }
  });

  it('wraps half-hour dialing cleanly across 12:00 / 11:30 boundary', () => {
    expect(stepClockHalfHour({ hour: 12, minute: 0 }, -1)).toEqual({ hour: 11, minute: 30 });
    expect(stepClockHalfHour({ hour: 12, minute: 0 }, 1)).toEqual({ hour: 12, minute: 30 });
    expect(stepClockHalfHour({ hour: 11, minute: 30 }, 1)).toEqual({ hour: 12, minute: 0 });
    expect(stepClockHalfHour({ hour: 11, minute: 30 }, 2)).toEqual({ hour: 12, minute: 30 });
    expect(stepClockHalfHour({ hour: 6, minute: 30 }, -1)).toEqual({ hour: 6, minute: 0 });
  });
});

describe('clockEngine: mutually-exclusive distractors (all 12 whole + 12 half hours)', () => {
  it('generates 3 strictly unique options for all 12 whole hours in Stage 1', () => {
    for (const hour of ALL_HOURS) {
      const opts = genStage1Options(hour, createSeededRng(hour * 17));
      expect(opts).toHaveLength(3);
      const labels = opts.map((o) => o.label);
      expect(new Set(labels).size).toBe(3);
      expect(opts.filter((o) => o.isCorrect)).toHaveLength(1);
      expect(opts.find((o) => o.isCorrect)?.label).toBe(`${hour} 點鐘`);

      if (hour === 12) {
        expect(labels).toEqual(expect.arrayContaining(['12 點鐘', '1 點鐘', '6 點鐘']));
      } else if (hour === 11) {
        expect(labels).toEqual(expect.arrayContaining(['11 點鐘', '10 點鐘', '12 點鐘']));
      } else {
        expect(labels).toEqual(
          expect.arrayContaining([`${hour} 點鐘`, `${hour + 1} 點鐘`, '12 點鐘']),
        );
      }
    }
  });

  it('generates 3 strictly unique options for all 12 half hours in Stage 3', () => {
    for (const hour of ALL_HOURS) {
      const opts = genStage3HalfHourOptions(hour, createSeededRng(hour * 31));
      expect(opts).toHaveLength(3);
      const labels = opts.map((o) => o.label);
      expect(new Set(labels).size).toBe(3);
      expect(opts.filter((o) => o.isCorrect)).toHaveLength(1);
      expect(opts.find((o) => o.isCorrect)?.label).toBe(`${hour} 點半`);

      const nextHour = (hour % 12) + 1;
      const secondDistractor = hour !== 6 ? '6 點鐘' : '12 點半';
      expect(labels).toEqual(
        expect.arrayContaining([`${hour} 點半`, `${nextHour} 點半`, secondDistractor]),
      );
    }
  });
});

describe('clockEngine: 100-round continuous random stress test across all 5 stages', () => {
  const ROUNDS = 100;

  function assertValidGrade1Time(t: ClockTime) {
    expect(Number.isInteger(t.hour)).toBe(true);
    expect(t.hour).toBeGreaterThanOrEqual(1);
    expect(t.hour).toBeLessThanOrEqual(12);
    expect([0, 30]).toContain(t.minute);
  }

  it('passes 100 rounds of Stage 1 with boundary coverage, unique options, and <= 30 chars', () => {
    for (let r = 0; r < ROUNDS; r += 1) {
      const round = generateStage1Round(createSeededRng(1000 + r));
      expect(round).toHaveLength(4);
      expect(round[0].kind).toBe('pick-hand');
      expect(countChineseChars(round[0].promptText)).toBeLessThanOrEqual(30);

      const readQuestions = round.slice(1);
      const hours: number[] = [];
      for (const q of readQuestions) {
        expect(q.kind).toBe('read-whole-hour');
        if (q.kind === 'read-whole-hour') {
          assertValidGrade1Time(q.time);
          expect(q.time.minute).toBe(0);
          hours.push(q.time.hour);
          expect(new Set(q.options.map((o) => o.label)).size).toBe(3);
          expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
          expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(30);
        }
      }
      expect(new Set(hours).size).toBe(3);
      expect(hours.includes(12) || hours.includes(6)).toBe(true);
    }
  });

  it('passes 100 rounds of Stage 2 with 2 whole + 2 half, boundary coverage, and initial !== target', () => {
    for (let r = 0; r < ROUNDS; r += 1) {
      const round = generateStage2Round(createSeededRng(2000 + r));
      expect(round).toHaveLength(4);
      let wholeCount = 0;
      let halfCount = 0;
      let hasBoundaryHalf = false;
      const seenKeys = new Set<string>();

      for (const q of round) {
        assertValidGrade1Time(q.targetTime);
        assertValidGrade1Time(q.initialTime);
        expect(clockTimesEqual(q.initialTime, q.targetTime)).toBe(false);
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(30);

        const key = `${q.targetTime.hour}:${q.targetTime.minute}`;
        seenKeys.add(key);

        if (q.targetTime.minute === 0) wholeCount += 1;
        if (q.targetTime.minute === 30) {
          halfCount += 1;
          if (q.targetTime.hour === 12 || q.targetTime.hour === 6) {
            hasBoundaryHalf = true;
          }
        }
      }
      expect(wholeCount).toBe(2);
      expect(halfCount).toBe(2);
      expect(hasBoundaryHalf).toBe(true);
      expect(seenKeys.size).toBe(4);
    }
  });

  it('passes 100 rounds of Stage 3 guaranteeing both 12:30 and 6:30 and 4 distinct half-hours', () => {
    for (let r = 0; r < ROUNDS; r += 1) {
      const round = generateStage3Round(createSeededRng(3000 + r));
      expect(round).toHaveLength(4);
      const hours = round.map((q) => {
        assertValidGrade1Time(q.time);
        expect(q.time.minute).toBe(30);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(3);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(30);
        return q.time.hour;
      });
      expect(new Set(hours).size).toBe(4);
      expect(hours).toContain(12);
      expect(hours).toContain(6);
    }
  });

  it('passes 100 rounds of Stage 4 covering all 4 periods with deranged order', () => {
    for (let r = 0; r < ROUNDS; r += 1) {
      const round = generateStage4Round(createSeededRng(4000 + r));
      expect(round).toHaveLength(4);
      const periods = round.map((q) => q.template.period);
      expect(new Set(periods).size).toBe(4);
      expect(periods).not.toEqual(['morning', 'noon', 'afternoon', 'evening']);
      for (const q of round) {
        assertValidGrade1Time(q.time);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(3);
        expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(30);
      }
    }
  });

  it('passes 100 rounds of Stage 5: TwoQuestionGuess uniquely locks target in 2 questions', () => {
    for (let r = 0; r < ROUNDS; r += 1) {
      const challenge = generateTwoQuestionGuessChallenge(createSeededRng(5000 + r));
      expect(challenge.candidates).toHaveLength(4);
      expect(countChineseChars(challenge.promptText)).toBeLessThanOrEqual(30);

      const quadrants = new Set(challenge.candidates.map((c) => c.quadrant));
      expect(quadrants.size).toBe(4);

      const target = challenge.candidates.find((c) => c.id === challenge.targetId);
      expect(target).toBeDefined();
      if (!target) continue;

      for (const c of challenge.candidates) {
        assertValidGrade1Time(c.time);
      }

      const ans1 = isMinuteHandAtSix(target.time);
      const ans2 = isHourHandPastSix(target.time);

      const afterQ1 = challenge.candidates.filter(
        (c) => isMinuteHandAtSix(c.time) === ans1,
      );
      expect(afterQ1).toHaveLength(2);

      const afterQ2 = afterQ1.filter((c) => isHourHandPastSix(c.time) === ans2);
      expect(afterQ2).toHaveLength(1);
      expect(afterQ2[0].id).toBe(target.id);
    }
  });

  it('passes 100 rounds of Stage 5: SillyAssistantCourt and ThreeStepOrder derangement', () => {
    for (let r = 0; r < ROUNDS; r += 1) {
      const round = generateStage5Round(createSeededRng(6000 + r));
      expect(round).toHaveLength(3);
      expect(round.map((c) => c.kind)).toEqual([
        'two-question-guess',
        'silly-assistant',
        'three-step-order',
      ]);

      const silly = generateSillyAssistantChallenge(createSeededRng(7000 + r));
      assertValidGrade1Time(silly.time);
      expect(silly.cards).toHaveLength(2);
      expect(silly.cards.filter((c) => c.isSilly)).toHaveLength(1);
      expect(countChineseChars(silly.promptText)).toBeLessThanOrEqual(30);
      for (const card of silly.cards) {
        expect(countChineseChars(card.statement)).toBeLessThanOrEqual(30);
      }

      const order = generateThreeStepOrderChallenge(createSeededRng(8000 + r));
      expect(order.items).toHaveLength(3);
      expect(countChineseChars(order.promptText)).toBeLessThanOrEqual(30);
      const initialIndices = order.items.map((i) => i.orderIndex);
      expect(initialIndices).not.toEqual([0, 1, 2]);
      expect([...initialIndices].sort()).toEqual([0, 1, 2]);

      const sorted = [...order.items].sort((a, b) => a.orderIndex - b.orderIndex);
      expect(sorted[0].template.minutesFromMidnight).toBeLessThan(
        sorted[1].template.minutesFromMidnight,
      );
      expect(sorted[1].template.minutesFromMidnight).toBeLessThan(
        sorted[2].template.minutesFromMidnight,
      );
    }
  });

  it('derangedShuffle never returns identity order across 100 runs', () => {
    const base = ['a', 'b', 'c', 'd'];
    for (let r = 0; r < ROUNDS; r += 1) {
      const res = derangedShuffle(base, createSeededRng(9000 + r));
      expect(res).not.toEqual(base);
      expect([...res].sort()).toEqual(base);
    }
  });
});

describe('clockEngine — Variety Expansion & Cooldown Anti-Repetition', () => {
  it('provides >= 6 life schedule skins, strictly whole/half-hour daily activities, 8/8 Silly Assistant zero-repeat, 6/6 Three-Step Order zero-repeat, and 4/4 Two-Question quadrant rotation', () => {
    clearRecentPool();
    expect(U9_LIFE_SCHEDULE_SKINS.length).toBeGreaterThanOrEqual(6);
    expect(DAILY_ACTIVITY_POOL.length).toBeGreaterThanOrEqual(16);
    for (const act of DAILY_ACTIVITY_POOL) {
      expect([0, 30]).toContain(act.minute);
      expect(act.promptText).not.toContain('幾時幾分');
      expect(countChineseChars(act.promptText)).toBeLessThanOrEqual(30);
    }
    expect(U9_STAGE5_SILLY_TEMPLATES).toHaveLength(8);
    expect(U9_STAGE5_ORDER_SETS).toHaveLength(6);

    const rng = createSeededRng(90909);

    // 8 consecutive Silly Assistant plays -> 0 repeats
    const sillyIds: string[] = [];
    for (let i = 0; i < 8; i += 1) {
      const ch = generateSillyAssistantChallenge(rng);
      sillyIds.push(ch.templateId);
      expect([0, 30]).toContain(ch.time.minute);
      for (const card of ch.cards) {
        expect(card.statement).not.toContain('幾時幾分');
        expect(countChineseChars(card.statement)).toBeLessThanOrEqual(30);
        expect(countChineseChars(card.wrongHint)).toBeLessThanOrEqual(30);
      }
    }
    expect(new Set(sillyIds).size).toBe(8);

    // 6 consecutive Three-Step Order plays -> 0 repeats & strictly ascending minutesFromMidnight
    const orderIds: string[] = [];
    for (let i = 0; i < 6; i += 1) {
      const ch = generateThreeStepOrderChallenge(rng);
      orderIds.push(ch.setId);
      expect(countChineseChars(ch.promptText)).toBeLessThanOrEqual(30);
      const sorted = [...ch.items].sort((a, b) => a.orderIndex - b.orderIndex);
      expect(sorted[0].template.minutesFromMidnight).toBeLessThan(
        sorted[1].template.minutesFromMidnight,
      );
      expect(sorted[1].template.minutesFromMidnight).toBeLessThan(
        sorted[2].template.minutesFromMidnight,
      );
    }
    expect(new Set(orderIds).size).toBe(6);

    // 4 consecutive Two-Question plays -> cycles all 4 quadrants without repeating
    const targetIds: string[] = [];
    for (let i = 0; i < 4; i += 1) {
      const ch = generateTwoQuestionGuessChallenge(rng);
      targetIds.push(ch.targetId);
    }
    expect(new Set(targetIds).size).toBe(4);
  });
});
