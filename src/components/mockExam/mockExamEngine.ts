import type { AtlasId } from '../atlas/visualAtlasEngine';
import type { FeynmanMissionId } from '../feynman/feynmanEngine';
import type { MandarinAtlasId } from '../mandarinAtlas/mandarinVisualAtlasEngine';
import type { MandarinFeynmanMissionId } from '../mandarinFeynman/mandarinFeynmanEngine';
import { convertToZhuyinIvs } from '../zhuyin/polyphoneDict';
import { pickWithCooldown, type PoolRng } from '../../utils/recentQuestionPool';
import {
  MATH_MOCK_BANK,
  MATH_MOCK_BUCKETS,
  type MathMockBucketKey,
  type MathMockQuestion,
  type MathMockUnitId,
  type MockExamChoiceOption,
} from './mathMockBank';
import {
  MANDARIN_MOCK_BANK,
  MANDARIN_MOCK_BUCKETS,
  type MandarinMockBucketKey,
  type MandarinMockQuestion,
  type MandarinMockUnitId,
} from './mandarinMockBank';

export type MockExamSubject = 'math' | 'mandarin';

export type MockExamBucketKey = MathMockBucketKey | MandarinMockBucketKey;

export type MockExamQuestion = MathMockQuestion | MandarinMockQuestion;

export const MOCK_EXAM_QUESTION_COUNT = 8 as const;
export const MOCK_EXAM_PER_BUCKET_COUNT = 2 as const;

export interface MockExamPaperItem {
  question: MockExamQuestion;
  shuffledOptions: readonly [MockExamChoiceOption, MockExamChoiceOption, MockExamChoiceOption];
}

export interface MockExamPaper {
  subject: MockExamSubject;
  items: readonly MockExamPaperItem[];
}

export interface MockExamBucketScore {
  bucketKey: MockExamBucketKey;
  label: string;
  correctCount: number;
  totalCount: number;
  wrongCount: number;
}

export interface MockExamWrongItem {
  questionIndex: number;
  question: MockExamQuestion;
  selectedOption: MockExamChoiceOption | null;
  correctOption: MockExamChoiceOption;
}

export type MockExamPortalTarget =
  | {
      subject: 'math';
      bucketKey: MathMockBucketKey;
      bucketLabel: string;
      feynmanId: FeynmanMissionId;
      atlasId: AtlasId;
      unitId: MathMockUnitId;
    }
  | {
      subject: 'mandarin';
      bucketKey: MandarinMockBucketKey;
      bucketLabel: string;
      feynmanId: MandarinFeynmanMissionId;
      atlasId: MandarinAtlasId;
      unitId: MandarinMockUnitId;
    };

export interface MockExamDiagnosis {
  subject: MockExamSubject;
  correctCount: number;
  totalCount: number;
  elapsedSec: number;
  isPerfect: boolean;
  bucketScores: readonly MockExamBucketScore[];
  wrongItems: readonly MockExamWrongItem[];
  weakestBucketKey: MockExamBucketKey | null;
  weakestBucketLabel: string | null;
  recommendedPortal: MockExamPortalTarget | null;
}

function shuffleArray<T>(items: readonly T[], rng: PoolRng): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Randomly shuffles 3 choice options without mutating the source tuple.
 */
export function shuffleMockOptions(
  options: readonly [MockExamChoiceOption, MockExamChoiceOption, MockExamChoiceOption],
  rng: PoolRng = Math.random,
): [MockExamChoiceOption, MockExamChoiceOption, MockExamChoiceOption] {
  const arr = shuffleArray(options, rng);
  return [arr[0], arr[1], arr[2]];
}

/**
 * Returns the human-readable bucket label for a given subject and bucket key.
 * Strictly isolated per subject (returns null if bucketKey does not belong to subject).
 */
export function getMockBucketLabel(
  subject: MockExamSubject,
  bucketKey: string | null | undefined,
): string | null {
  if (!bucketKey) return null;
  if (subject === 'math') {
    return MATH_MOCK_BUCKETS.find((b) => b.key === bucketKey)?.label ?? null;
  }
  return MANDARIN_MOCK_BUCKETS.find((b) => b.key === bucketKey)?.label ?? null;
}

/**
 * Generates an 8-question strictly single-subject balanced mock exam paper (2+2+2+2 across 4 buckets).
 * Directly reuses `pickWithCooldown` (`recentQuestionPool.ts`) under isolated namespaces:
 * - Math: `mock:math:u6`, `mock:math:u7`, `mock:math:u8`, `mock:math:u9` (6 pick 2 -> 3 consecutive papers 0 overlap)
 * - Mandarin: `mock:mandarin:tones`, `mock:mandarin:forms`, `mock:mandarin:reading`, `mock:mandarin:sentences` (7 pick 2 -> 3 consecutive papers 0 overlap)
 */
export function generateMockExamPaper(
  subject: MockExamSubject,
  rng: PoolRng = Math.random,
): MockExamPaper {
  const picked: MockExamQuestion[] = [];

  if (subject === 'math') {
    for (const bucket of MATH_MOCK_BUCKETS) {
      const pool = MATH_MOCK_BANK.filter((q) => q.bucketKey === bucket.key);
      const chosen = pickWithCooldown(
        bucket.poolNamespace,
        pool,
        MOCK_EXAM_PER_BUCKET_COUNT,
        (q) => q.id,
        rng,
      );
      picked.push(...chosen);
    }
  } else {
    for (const bucket of MANDARIN_MOCK_BUCKETS) {
      const pool = MANDARIN_MOCK_BANK.filter((q) => q.bucketKey === bucket.key);
      const chosen = pickWithCooldown(
        bucket.poolNamespace,
        pool,
        MOCK_EXAM_PER_BUCKET_COUNT,
        (q) => q.id,
        rng,
      );
      picked.push(...chosen);
    }
  }

  const shuffledQuestions = shuffleArray(picked, rng);
  const items: MockExamPaperItem[] = shuffledQuestions.map((question) => ({
    question,
    shuffledOptions: shuffleMockOptions(question.options, rng),
  }));

  return {
    subject,
    items,
  };
}

/**
 * Evaluates a submitted 8-question mock exam paper and builds the post-exam diagnosis:
 * - Counts score per bucket (4 buckets x 2 questions)
 * - Identifies the weakest bucket (most wrong; tie-breaker = bucket of the first wrong question)
 * - Resolves strict same-subject 3-in-1 portal targets (Feynman + Visual Atlas + Mainline Unit)
 */
export function evaluateMockExam(
  paper: MockExamPaper,
  answersByQuestionId: Readonly<Record<string, string | undefined>>,
  elapsedSec: number,
): MockExamDiagnosis {
  const safeElapsed = Number.isFinite(elapsedSec) && elapsedSec >= 0 ? Math.floor(elapsedSec) : 0;
  const buckets = paper.subject === 'math' ? MATH_MOCK_BUCKETS : MANDARIN_MOCK_BUCKETS;

  const bucketCorrect = new Map<MockExamBucketKey, number>();
  const bucketTotal = new Map<MockExamBucketKey, number>();
  const bucketWrong = new Map<MockExamBucketKey, number>();
  const firstWrongIndexByBucket = new Map<MockExamBucketKey, number>();

  for (const b of buckets) {
    bucketCorrect.set(b.key, 0);
    bucketTotal.set(b.key, 0);
    bucketWrong.set(b.key, 0);
  }

  const wrongItems: MockExamWrongItem[] = [];
  let correctCount = 0;

  paper.items.forEach((item, idx) => {
    const { question } = item;
    const selectedId = answersByQuestionId[question.id];
    const selectedOption = question.options.find((o) => o.id === selectedId) ?? null;
    const correctOption = question.options.find((o) => o.isCorrect) ?? question.options[0];
    const isCorrect = selectedOption !== null && selectedOption.isCorrect;

    bucketTotal.set(question.bucketKey, (bucketTotal.get(question.bucketKey) ?? 0) + 1);

    if (isCorrect) {
      correctCount += 1;
      bucketCorrect.set(question.bucketKey, (bucketCorrect.get(question.bucketKey) ?? 0) + 1);
    } else {
      bucketWrong.set(question.bucketKey, (bucketWrong.get(question.bucketKey) ?? 0) + 1);
      if (!firstWrongIndexByBucket.has(question.bucketKey)) {
        firstWrongIndexByBucket.set(question.bucketKey, idx);
      }
      wrongItems.push({
        questionIndex: idx,
        question,
        selectedOption,
        correctOption,
      });
    }
  });

  const bucketScores: MockExamBucketScore[] = buckets.map((b) => {
    const c = bucketCorrect.get(b.key) ?? 0;
    const t = bucketTotal.get(b.key) ?? 0;
    const w = bucketWrong.get(b.key) ?? 0;
    return {
      bucketKey: b.key,
      label: b.label,
      correctCount: c,
      totalCount: t,
      wrongCount: w,
    };
  });

  const totalCount = paper.items.length;
  const isPerfect = wrongItems.length === 0 && correctCount === totalCount;

  if (isPerfect) {
    return {
      subject: paper.subject,
      correctCount,
      totalCount,
      elapsedSec: safeElapsed,
      isPerfect: true,
      bucketScores,
      wrongItems: [],
      weakestBucketKey: null,
      weakestBucketLabel: null,
      recommendedPortal: null,
    };
  }

  // Pick bucket with highest wrongCount; tie-breaker = earliest first wrong question index
  let weakest = bucketScores[0];
  let bestWrong = -1;
  let bestFirstIdx = Number.POSITIVE_INFINITY;

  for (const score of bucketScores) {
    if (score.wrongCount <= 0) continue;
    const firstIdx = firstWrongIndexByBucket.get(score.bucketKey) ?? Number.POSITIVE_INFINITY;
    if (
      score.wrongCount > bestWrong ||
      (score.wrongCount === bestWrong && firstIdx < bestFirstIdx)
    ) {
      bestWrong = score.wrongCount;
      bestFirstIdx = firstIdx;
      weakest = score;
    }
  }

  const representativeWrong =
    wrongItems.find((w) => w.question.bucketKey === weakest.bucketKey) ?? wrongItems[0];

  let recommendedPortal: MockExamPortalTarget;
  if (paper.subject === 'math') {
    const q = representativeWrong.question as MathMockQuestion;
    recommendedPortal = {
      subject: 'math',
      bucketKey: q.bucketKey,
      bucketLabel: weakest.label,
      feynmanId: q.feynmanId,
      atlasId: q.atlasId,
      unitId: q.unitId,
    };
  } else {
    const q = representativeWrong.question as MandarinMockQuestion;
    recommendedPortal = {
      subject: 'mandarin',
      bucketKey: q.bucketKey,
      bucketLabel: weakest.label,
      feynmanId: q.feynmanId,
      atlasId: q.atlasId,
      unitId: q.unitId,
    };
  }

  return {
    subject: paper.subject,
    correctCount,
    totalCount,
    elapsedSec: safeElapsed,
    isPerfect: false,
    bucketScores,
    wrongItems,
    weakestBucketKey: weakest.bucketKey,
    weakestBucketLabel: weakest.label,
    recommendedPortal,
  };
}

/**
 * Pre-resolves full-sentence Zhuyin IVS before AntiSpoilerZhuyinText splits around plainTargetChars.
 * Preserves multi-character phrase rules (e.g. 你和我, 和問好) while stripping any variation selector
 * immediately following an isolated plain Hanzi so zero stray IVS leaks.
 */
export function preResolveMockExamIvs(
  text: string,
  plainTargetChars: readonly string[],
): string {
  const resolved = convertToZhuyinIvs(text);
  if (plainTargetChars.length === 0) return resolved;

  const plainSet = new Set(plainTargetChars);
  const chars = Array.from(resolved);
  let out = '';
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    out += ch;
    if (plainSet.has(ch) && i + 1 < chars.length) {
      const nextCp = chars[i + 1].codePointAt(0) ?? 0;
      if (nextCp >= 0xe01e0 && nextCp <= 0xe01ef) {
        i += 1;
      }
    }
  }
  return out;
}

/**
 * Formats gentle count-up elapsed seconds into `MM:SS` (never countdown).
 */
export function formatElapsedTimer(elapsedSec: number): string {
  const safe = Number.isFinite(elapsedSec) && elapsedSec >= 0 ? Math.floor(elapsedSec) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
