/**
 * Pure TypeScript core engine for Nanyi Grade 1 Sem 1 Unit 9 《讀鐘錶》.
 * ZERO React dependencies. Strictly adheres to Taiwan 108 Curriculum N-1-6:
 * - Only whole hours (minute = 0) and half hours (minute = 30)
 * - Strictly NO Grade 2 N-2-13 content (no 3:15/7:40, no elapsed time arithmetic)
 */

import type { MisconceptionCode } from '../../../types/learning';
import {
  DAILY_ACTIVITY_POOL,
  DAY_PERIOD_LABELS,
  TRAIN_NAMES,
  type DailyActivityTemplate,
  type DayPeriod,
} from '../data/clockData';

export type ClockHour = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type ClockMinute = 0 | 30;

export interface ClockTime {
  hour: ClockHour;
  minute: ClockMinute;
}

export interface ClockHandAngles {
  hourDeg: number;
  minuteDeg: number;
}

export type Rng = () => number;

export const ALL_HOURS: readonly ClockHour[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const ALL_VALID_CLOCK_TIMES: readonly ClockTime[] = ALL_HOURS.flatMap((hour) => [
  { hour, minute: 0 as const },
  { hour, minute: 30 as const },
]);

/**
 * Python-verified hand angle formula (12 o'clock = 0 deg, clockwise positive):
 * - minuteDeg = minute === 0 ? 0 : 180
 * - hourDeg = ((hour % 12) * 30) + (minute === 30 ? 15 : 0)
 */
export function getClockAngles(time: ClockTime): ClockHandAngles {
  const minuteDeg = time.minute === 0 ? 0 : 180;
  const hourDeg = (time.hour % 12) * 30 + (time.minute === 30 ? 15 : 0);
  return { hourDeg, minuteDeg };
}

export function formatClockLabel(time: ClockTime): string {
  return time.minute === 0 ? `${time.hour} 點鐘` : `${time.hour} 點半`;
}

export function clockTimesEqual(a: ClockTime, b: ClockTime): boolean {
  return a.hour === b.hour && a.minute === b.minute;
}

/**
 * Steps a valid Grade-1 clock time by integer half-hours (-1 = -30m, +1 = +30m, +2 = +1h).
 * Always stays within the 24 legal whole/half-hour times.
 */
export function stepClockHalfHour(time: ClockTime, deltaHalfHours: number): ClockTime {
  const currentIdx = (time.hour % 12) * 2 + (time.minute === 30 ? 1 : 0);
  const nextIdx = (((currentIdx + deltaHalfHours) % 24) + 24) % 24;
  const hourNum = Math.floor(nextIdx / 2);
  const hour = (hourNum === 0 ? 12 : hourNum) as ClockHour;
  const minute: ClockMinute = nextIdx % 2 === 1 ? 30 : 0;
  return { hour, minute };
}

export function shuffleArray<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Deranged shuffle: guarantees output order is NEVER identical to original input order
 * whenever items.length >= 2.
 */
export function derangedShuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  if (items.length < 2) return [...items];
  for (let attempt = 0; attempt < 24; attempt += 1) {
    const candidate = shuffleArray(items, rng);
    const sameOrder = candidate.every((item, idx) => item === items[idx]);
    if (!sameOrder) return candidate;
  }
  // Deterministic rotation fallback guaranteeing derangement
  return [...items.slice(1), items[0]];
}

function pickRandom<T>(items: readonly T[], rng: Rng): T {
  return items[Math.floor(rng() * items.length)];
}

export interface ChoiceOption {
  id: string;
  label: string;
  isCorrect: boolean;
  misconception: MisconceptionCode | null;
}

// ---------------------------------------------------------------------------
// Stage 1: 【鐘面小技師】 — Hand identification + Whole-hour reading
// ---------------------------------------------------------------------------

export type Stage1Question =
  | {
      id: string;
      kind: 'pick-hand';
      targetHand: 'hour' | 'minute';
      displayTime: ClockTime;
      promptText: string;
    }
  | {
      id: string;
      kind: 'read-whole-hour';
      time: ClockTime;
      promptText: string;
      options: readonly ChoiceOption[];
    };

/**
 * Verified mutually-exclusive 3-choice distractor generator for Stage 1 whole hours.
 * - hour === 12 -> 1點鐘, 6點鐘
 * - hour === 11 -> 10點鐘, 12點鐘
 * - hour in [1..10] -> (hour+1)點鐘, 12點鐘
 */
export function genStage1Options(hour: ClockHour, rng: Rng = Math.random): ChoiceOption[] {
  let distractors: [ClockHour, ClockHour];
  if (hour === 12) {
    distractors = [1, 6];
  } else if (hour === 11) {
    distractors = [10, 12];
  } else {
    distractors = [(hour + 1) as ClockHour, 12];
  }

  const raw: ChoiceOption[] = [
    {
      id: `h-${hour}`,
      label: `${hour} 點鐘`,
      isCorrect: true,
      misconception: null,
    },
    {
      id: `h-${distractors[0]}`,
      label: `${distractors[0]} 點鐘`,
      isCorrect: false,
      misconception: 'hand_swap',
    },
    {
      id: `h-${distractors[1]}`,
      label: `${distractors[1]} 點鐘`,
      isCorrect: false,
      misconception: 'hand_swap',
    },
  ];
  return shuffleArray(raw, rng);
}

const CLEAR_HAND_PICK_HOURS: readonly ClockHour[] = [2, 3, 4, 8, 9, 10];

export function generateStage1Round(rng: Rng = Math.random): Stage1Question[] {
  const targetHand: 'hour' | 'minute' = rng() < 0.5 ? 'hour' : 'minute';
  const pickDisplayHour = pickRandom(CLEAR_HAND_PICK_HOURS, rng);
  const handQuestion: Stage1Question = {
    id: 's1-hand',
    kind: 'pick-hand',
    targetHand,
    displayTime: { hour: pickDisplayHour, minute: 0 },
    promptText:
      targetHand === 'hour'
        ? '請找出看幾點的「短針（時針）」！'
        : '請找出指著 12 的「長針（分針）」！',
  };

  // Must include boundary 12 or 6, plus 2 other unique whole hours
  const boundaryHour: ClockHour = rng() < 0.5 ? 12 : 6;
  const remainingPool = ALL_HOURS.filter((h) => h !== boundaryHour);
  const extras = shuffleArray(remainingPool, rng).slice(0, 2);
  const readingHours = shuffleArray([boundaryHour, ...extras], rng);

  const readPrompts = [
    '月台時鐘亮燈了！請問現在是幾點鐘？',
    '火車準備進站！請問現在是幾點鐘？',
    '小站長看看鐘面，現在是幾點鐘？',
  ];

  const readingQuestions: Stage1Question[] = readingHours.map((hour, idx) => ({
    id: `s1-read-${idx}-${hour}`,
    kind: 'read-whole-hour',
    time: { hour, minute: 0 },
    promptText: readPrompts[idx],
    options: genStage1Options(hour, rng),
  }));

  return [handQuestion, ...readingQuestions];
}

// ---------------------------------------------------------------------------
// Stage 2: 【火車準點發車】 — Interactive dialing of whole & half hours
// ---------------------------------------------------------------------------

export interface Stage2Question {
  id: string;
  trainName: string;
  targetTime: ClockTime;
  initialTime: ClockTime;
  promptText: string;
}

export function generateStage2Round(rng: Rng = Math.random): Stage2Question[] {
  // 2 whole hours + 2 half hours (guaranteed to include 12:30 or 6:30)
  const wholeHours = shuffleArray(ALL_HOURS, rng).slice(0, 2);
  const boundaryHalf: ClockHour = rng() < 0.5 ? 12 : 6;
  const otherHalfPool = ALL_HOURS.filter((h) => h !== boundaryHalf);
  const otherHalf = pickRandom(otherHalfPool, rng);

  const targets: ClockTime[] = shuffleArray(
    [
      { hour: wholeHours[0], minute: 0 as const },
      { hour: wholeHours[1], minute: 0 as const },
      { hour: boundaryHalf, minute: 30 as const },
      { hour: otherHalf, minute: 30 as const },
    ],
    rng,
  );

  const trains = shuffleArray(TRAIN_NAMES, rng).slice(0, 4);

  return targets.map((targetTime, idx) => {
    // Choose an initial time guaranteed != targetTime (offset by 2..7 half-hours)
    const offsets = [2, 3, 4, 5, 6, -2, -3, -4];
    const delta = pickRandom(offsets, rng);
    const initialTime = stepClockHalfHour(targetTime, delta);
    const trainName = trains[idx];
    return {
      id: `s2-${idx}-${targetTime.hour}-${targetTime.minute}`,
      trainName,
      targetTime,
      initialTime,
      promptText: `${trainName} ${formatClockLabel(targetTime)}出發！請幫站長撥好時鐘。`,
    };
  });
}

export function diagnoseStage2WrongDial(
  current: ClockTime,
  target: ClockTime,
): MisconceptionCode {
  if (target.minute === 30) {
    const nextHour = ((target.hour % 12) + 1) as ClockHour;
    if (current.hour === nextHour && current.minute === 30) {
      return 'half_next_hour';
    }
    if (current.minute === 0 && current.hour === 6) {
      return 'half_read_as_six';
    }
    if (current.minute === 0) {
      return 'half_read_as_six';
    }
    return 'half_next_hour';
  }
  return 'hand_swap';
}

// ---------------------------------------------------------------------------
// Stage 3: 【半點大魔王破關】 — Half-hour misconception destroyer
// ---------------------------------------------------------------------------

export interface Stage3Question {
  id: string;
  time: ClockTime;
  promptText: string;
  options: readonly ChoiceOption[];
}

/**
 * Verified mutually-exclusive 3-choice distractor generator for Stage 3 half hours.
 * - Correct: {hour} 點半
 * - Distractor 1 (half_next_hour): {(hour % 12) + 1} 點半
 * - Distractor 2 (half_read_as_six): hour !== 6 ? "6 點鐘" : "12 點半"
 */
export function genStage3HalfHourOptions(
  hour: ClockHour,
  rng: Rng = Math.random,
): ChoiceOption[] {
  const nextHour = ((hour % 12) + 1) as ClockHour;
  const secondDistractorLabel = hour !== 6 ? '6 點鐘' : '12 點半';

  const raw: ChoiceOption[] = [
    {
      id: `s3-correct-${hour}`,
      label: `${hour} 點半`,
      isCorrect: true,
      misconception: null,
    },
    {
      id: `s3-next-${nextHour}`,
      label: `${nextHour} 點半`,
      isCorrect: false,
      misconception: 'half_next_hour',
    },
    {
      id: `s3-six-${hour}`,
      label: secondDistractorLabel,
      isCorrect: false,
      misconception: 'half_read_as_six',
    },
  ];
  return shuffleArray(raw, rng);
}

export function generateStage3Round(rng: Rng = Math.random): Stage3Question[] {
  // Must include BOTH 12:30 and 6:30 + 2 unique remaining half-hours
  const remaining = ALL_HOURS.filter((h) => h !== 12 && h !== 6);
  const extras = shuffleArray(remaining, rng).slice(0, 2);
  const hours = shuffleArray([12 as ClockHour, 6 as ClockHour, ...extras], rng);

  const prompts = [
    '長針指著 6 囉！請問現在是幾點半？',
    '仔細看短針剛走過哪個數字？現在是幾點？',
    '半點列車進站了！現在時鐘是幾點？',
    '小站長眼力考驗！請問現在是幾點？',
  ];

  return hours.map((hour, idx) => ({
    id: `s3-${idx}-${hour}`,
    time: { hour, minute: 30 },
    promptText: prompts[idx],
    options: genStage3HalfHourOptions(hour, rng),
  }));
}

// ---------------------------------------------------------------------------
// Stage 4: 【一日班表小站長】 — Morning / Noon / Afternoon / Evening
// ---------------------------------------------------------------------------

export interface Stage4Question {
  id: string;
  template: DailyActivityTemplate;
  time: ClockTime;
  promptText: string;
  options: readonly ChoiceOption[];
}

const OPPOSITE_PERIODS: Readonly<Record<DayPeriod, readonly DayPeriod[]>> = {
  morning: ['evening', 'afternoon'],
  noon: ['evening', 'morning'],
  afternoon: ['morning', 'evening'],
  evening: ['morning', 'afternoon'],
};

export function genStage4Options(
  template: DailyActivityTemplate,
  rng: Rng = Math.random,
): ChoiceOption[] {
  const time: ClockTime = { hour: template.hour, minute: template.minute };
  const correctTimeText = formatClockLabel(time);
  const wrongPeriod = pickRandom(OPPOSITE_PERIODS[template.period], rng);

  // Clock-reading distractor keeping the same period
  let wrongTimeText: string;
  let clockMisconception: MisconceptionCode;
  if (template.minute === 30) {
    const nextHour = ((template.hour % 12) + 1) as ClockHour;
    wrongTimeText = `${nextHour} 點半`;
    clockMisconception = 'half_next_hour';
  } else {
    const altHour = (template.hour === 12 ? 6 : template.hour + 1) as ClockHour;
    wrongTimeText = `${altHour} 點鐘`;
    clockMisconception = 'hand_swap';
  }

  const raw: ChoiceOption[] = [
    {
      id: `s4-correct-${template.id}`,
      label: `${template.periodLabel} ${correctTimeText}`,
      isCorrect: true,
      misconception: null,
    },
    {
      id: `s4-period-${template.id}`,
      label: `${DAY_PERIOD_LABELS[wrongPeriod]} ${correctTimeText}`,
      isCorrect: false,
      misconception: 'period_mismatch',
    },
    {
      id: `s4-clock-${template.id}`,
      label: `${template.periodLabel} ${wrongTimeText}`,
      isCorrect: false,
      misconception: clockMisconception,
    },
  ];
  return shuffleArray(raw, rng);
}

export function generateStage4Round(rng: Rng = Math.random): Stage4Question[] {
  const canonicalOrder: readonly DayPeriod[] = ['morning', 'noon', 'afternoon', 'evening'];
  const picked = canonicalOrder.map((period) => {
    const candidates = DAILY_ACTIVITY_POOL.filter((item) => item.period === period);
    return pickRandom(candidates, rng);
  });

  // Deranged shuffle so questions don't always appear morning -> noon -> afternoon -> evening
  const shuffled = derangedShuffle(picked, rng);

  return shuffled.map((template, idx) => ({
    id: `s4-${idx}-${template.id}`,
    template,
    time: { hour: template.hour, minute: template.minute },
    promptText: template.promptText,
    options: genStage4Options(template, rng),
  }));
}

// ---------------------------------------------------------------------------
// Stage 5: 【小站長思維挑戰室】 — 3 shared thinking games
// ---------------------------------------------------------------------------

export interface TwoQuestionClockCandidate {
  id: string;
  trainName: string;
  time: ClockTime;
  quadrant: 'low-whole' | 'low-half' | 'high-whole' | 'high-half';
}

export interface Stage5TwoQuestionChallenge {
  kind: 'two-question-guess';
  id: string;
  promptText: string;
  candidates: readonly TwoQuestionClockCandidate[];
  targetId: string;
}

export interface Stage5SillyCardData {
  id: string;
  neutralTag: string;
  statement: string;
  isSilly: boolean;
  misconceptionOnWrong: MisconceptionCode;
  wrongHint: string;
}

export interface Stage5SillyAssistantChallenge {
  kind: 'silly-assistant';
  id: string;
  promptText: string;
  time: ClockTime;
  cards: readonly [Stage5SillyCardData, Stage5SillyCardData];
}

export interface Stage5OrderChallenge {
  kind: 'three-step-order';
  id: string;
  promptText: string;
  /** Pre-shuffled with derangement guarantee */
  items: readonly [
    { orderIndex: 0 | 1 | 2; template: DailyActivityTemplate },
    { orderIndex: 0 | 1 | 2; template: DailyActivityTemplate },
    { orderIndex: 0 | 1 | 2; template: DailyActivityTemplate },
  ];
}

export type Stage5Challenge =
  | Stage5TwoQuestionChallenge
  | Stage5SillyAssistantChallenge
  | Stage5OrderChallenge;

const LOW_HOURS: readonly ClockHour[] = [1, 2, 3, 4, 5];
const HIGH_HOURS: readonly ClockHour[] = [7, 8, 9, 10, 11];

/** Predicates for Stage 5 TwoQuestionGuessGame (mathematically guaranteed unique lock). */
export function isMinuteHandAtSix(time: ClockTime): boolean {
  return time.minute === 30;
}

export function isHourHandPastSix(time: ClockTime): boolean {
  return time.hour >= 7 && time.hour <= 11;
}

export function generateTwoQuestionGuessChallenge(
  rng: Rng = Math.random,
): Stage5TwoQuestionChallenge {
  const trainLabels = shuffleArray(TRAIN_NAMES, rng).slice(0, 4);
  const lowWholeHour = pickRandom(LOW_HOURS, rng);
  const lowHalfHour = pickRandom(LOW_HOURS, rng);
  const highWholeHour = pickRandom(HIGH_HOURS, rng);
  const highHalfHour = pickRandom(HIGH_HOURS, rng);

  const rawCandidates: TwoQuestionClockCandidate[] = [
    {
      id: 'q-low-whole',
      trainName: trainLabels[0],
      time: { hour: lowWholeHour, minute: 0 },
      quadrant: 'low-whole',
    },
    {
      id: 'q-low-half',
      trainName: trainLabels[1],
      time: { hour: lowHalfHour, minute: 30 },
      quadrant: 'low-half',
    },
    {
      id: 'q-high-whole',
      trainName: trainLabels[2],
      time: { hour: highWholeHour, minute: 0 },
      quadrant: 'high-whole',
    },
    {
      id: 'q-high-half',
      trainName: trainLabels[3],
      time: { hour: highHalfHour, minute: 30 },
      quadrant: 'high-half',
    },
  ];

  const candidates = shuffleArray(rawCandidates, rng);
  const target = pickRandom(candidates, rng);

  return {
    kind: 'two-question-guess',
    id: `s5-2q-${target.id}-${target.time.hour}-${target.time.minute}`,
    promptText: '猜猜哪班列車要發車？問站長兩題找出它！',
    candidates,
    targetId: target.id,
  };
}

export function generateSillyAssistantChallenge(
  rng: Rng = Math.random,
): Stage5SillyAssistantChallenge {
  const mode = Math.floor(rng() * 3); // 0: half_read_as_six, 1: half_next_hour, 2: hand_swap
  let time: ClockTime;
  let trueStatement: string;
  let sillyStatement: string;
  let misconception: MisconceptionCode;
  let wrongHint: string;

  if (mode === 0) {
    const h = pickRandom([1, 2, 3, 4, 5, 8, 9, 10, 11] as const, rng);
    const nextH = ((h % 12) + 1) as ClockHour;
    time = { hour: h, minute: 30 };
    trueStatement = `短針在 ${h} 和 ${nextH} 中間，是 ${h} 點半。`;
    sillyStatement = '長針指著 6，所以現在是 6 點鐘。';
    misconception = 'half_read_as_six';
    wrongHint = '這張牌說得沒錯喔！長針指 6 是半點，不是 6 點鐘。';
  } else if (mode === 1) {
    const h = pickRandom([1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12] as const, rng);
    const nextH = ((h % 12) + 1) as ClockHour;
    time = { hour: h, minute: 30 };
    trueStatement = `短針剛走過 ${h} 還沒到 ${nextH}，是 ${h} 點半。`;
    sillyStatement = `短針靠近 ${nextH}，所以現在是 ${nextH} 點半。`;
    misconception = 'half_next_hour';
    wrongHint = `這張牌說得對喔！短針還沒走到 ${nextH}，不能算 ${nextH} 點半。`;
  } else {
    const h = pickRandom([2, 3, 4, 5, 7, 8, 9, 10] as const, rng);
    time = { hour: h, minute: 0 };
    trueStatement = `短針指著 ${h}、長針指 12，是 ${h} 點鐘。`;
    sillyStatement = '長針指著 12，所以現在是 12 點鐘。';
    misconception = 'hand_swap';
    wrongHint = '這張牌說得對喔！要看短短胖胖的時針才是幾點。';
  }

  const sillyFirst = rng() < 0.5;
  const firstRaw = sillyFirst
    ? { statement: sillyStatement, isSilly: true }
    : { statement: trueStatement, isSilly: false };
  const secondRaw = sillyFirst
    ? { statement: trueStatement, isSilly: false }
    : { statement: sillyStatement, isSilly: true };

  const cards: [Stage5SillyCardData, Stage5SillyCardData] = [
    {
      id: 'card-a',
      neutralTag: '廣播牌 A',
      statement: firstRaw.statement,
      isSilly: firstRaw.isSilly,
      misconceptionOnWrong: misconception,
      wrongHint,
    },
    {
      id: 'card-b',
      neutralTag: '廣播牌 B',
      statement: secondRaw.statement,
      isSilly: secondRaw.isSilly,
      misconceptionOnWrong: misconception,
      wrongHint,
    },
  ];

  return {
    kind: 'silly-assistant',
    id: `s5-silly-${mode}-${time.hour}-${time.minute}`,
    promptText: '有一張廣播牌說錯了！請幫站長抓出它。',
    time,
    cards,
  };
}

export function generateThreeStepOrderChallenge(
  rng: Rng = Math.random,
): Stage5OrderChallenge {
  const mornings = DAILY_ACTIVITY_POOL.filter((a) => a.period === 'morning');
  const middays = DAILY_ACTIVITY_POOL.filter(
    (a) => a.period === 'noon' || a.period === 'afternoon',
  );
  const evenings = DAILY_ACTIVITY_POOL.filter((a) => a.period === 'evening');

  const first = pickRandom(mornings, rng);
  const second = pickRandom(middays, rng);
  const third = pickRandom(evenings, rng);

  const canonical: Array<{ orderIndex: 0 | 1 | 2; template: DailyActivityTemplate }> = [
    { orderIndex: 0, template: first },
    { orderIndex: 1, template: second },
    { orderIndex: 2, template: third },
  ];

  const shuffled = derangedShuffle(canonical, rng);

  return {
    kind: 'three-step-order',
    id: `s5-order-${first.id}-${second.id}-${third.id}`,
    promptText: '照一天的先後順序，把圖卡放進三節車廂！',
    items: [shuffled[0], shuffled[1], shuffled[2]],
  };
}

export function generateStage5Round(rng: Rng = Math.random): Stage5Challenge[] {
  return [
    generateTwoQuestionGuessChallenge(rng),
    generateSillyAssistantChallenge(rng),
    generateThreeStepOrderChallenge(rng),
  ];
}
