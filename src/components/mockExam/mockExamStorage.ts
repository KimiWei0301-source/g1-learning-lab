import {
  MOCK_EXAM_QUESTION_COUNT,
  type MockExamBucketKey,
  type MockExamSubject,
} from './mockExamEngine';
import { MATH_MOCK_BUCKETS } from './mathMockBank';
import { MANDARIN_MOCK_BUCKETS } from './mandarinMockBank';

/** 7th strictly isolated localStorage key for Grade-1 Final Mock Exam & Diagnosis */
export const MOCK_EXAM_STORAGE_KEY = 'g1_learning_lab_mock_exam_v1';
export const MOCK_EXAM_SCHEMA_VERSION = 1 as const;

export interface SubjectMockExamRecord {
  attemptCount: number;
  bestScore: number;
  lastScore: number | null;
  lastElapsedSec: number | null;
  lastWeakBucketKey: MockExamBucketKey | null;
  lastTakenAt: string | null;
}

export interface G1MockExamProgress {
  schemaVersion: typeof MOCK_EXAM_SCHEMA_VERSION;
  math: SubjectMockExamRecord;
  mandarin: SubjectMockExamRecord;
}

const VALID_MATH_BUCKETS = new Set<string>(MATH_MOCK_BUCKETS.map((b) => b.key));
const VALID_MANDARIN_BUCKETS = new Set<string>(MANDARIN_MOCK_BUCKETS.map((b) => b.key));

export function createEmptySubjectMockExamRecord(): SubjectMockExamRecord {
  return {
    attemptCount: 0,
    bestScore: 0,
    lastScore: null,
    lastElapsedSec: null,
    lastWeakBucketKey: null,
    lastTakenAt: null,
  };
}

export function createEmptyMockExamProgress(): G1MockExamProgress {
  return {
    schemaVersion: MOCK_EXAM_SCHEMA_VERSION,
    math: createEmptySubjectMockExamRecord(),
    mandarin: createEmptySubjectMockExamRecord(),
  };
}

function sanitizeScore(val: unknown): number | null {
  if (typeof val !== 'number' || !Number.isFinite(val)) return null;
  const clamped = Math.floor(val);
  if (clamped < 0 || clamped > MOCK_EXAM_QUESTION_COUNT) return null;
  return clamped;
}

function sanitizeSubjectRecord(
  subject: MockExamSubject,
  raw: unknown,
): SubjectMockExamRecord {
  const base = createEmptySubjectMockExamRecord();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  if (
    typeof obj.attemptCount === 'number' &&
    Number.isFinite(obj.attemptCount) &&
    obj.attemptCount >= 0
  ) {
    base.attemptCount = Math.floor(obj.attemptCount);
  }

  const parsedBest = sanitizeScore(obj.bestScore);
  if (parsedBest !== null) {
    base.bestScore = parsedBest;
  }

  const parsedLast = sanitizeScore(obj.lastScore);
  if (parsedLast !== null) {
    base.lastScore = parsedLast;
    if (parsedLast > base.bestScore) {
      base.bestScore = parsedLast;
    }
  }

  if (
    typeof obj.lastElapsedSec === 'number' &&
    Number.isFinite(obj.lastElapsedSec) &&
    obj.lastElapsedSec >= 0
  ) {
    base.lastElapsedSec = Math.floor(obj.lastElapsedSec);
  }

  const validSet = subject === 'math' ? VALID_MATH_BUCKETS : VALID_MANDARIN_BUCKETS;
  if (typeof obj.lastWeakBucketKey === 'string' && validSet.has(obj.lastWeakBucketKey)) {
    base.lastWeakBucketKey = obj.lastWeakBucketKey as MockExamBucketKey;
  }

  if (typeof obj.lastTakenAt === 'string' && obj.lastTakenAt.length > 0) {
    base.lastTakenAt = obj.lastTakenAt;
  }

  return base;
}

/**
 * Loads isolated Final Mock Exam progress from `g1_learning_lab_mock_exam_v1`.
 * 100% isolated from all 6 existing localStorage keys.
 */
export function loadMockExamProgress(): G1MockExamProgress {
  try {
    const raw = window.localStorage.getItem(MOCK_EXAM_STORAGE_KEY);
    if (!raw) return createEmptyMockExamProgress();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return createEmptyMockExamProgress();
    const record = parsed as Record<string, unknown>;
    if (record.schemaVersion !== MOCK_EXAM_SCHEMA_VERSION) {
      return createEmptyMockExamProgress();
    }
    return {
      schemaVersion: MOCK_EXAM_SCHEMA_VERSION,
      math: sanitizeSubjectRecord('math', record.math),
      mandarin: sanitizeSubjectRecord('mandarin', record.mandarin),
    };
  } catch {
    return createEmptyMockExamProgress();
  }
}

export function saveMockExamProgress(progress: G1MockExamProgress): void {
  try {
    window.localStorage.setItem(MOCK_EXAM_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota / private-browsing failures silently
  }
}

/**
 * Records a completed single-subject mock exam attempt without touching the other subject
 * or any of the 6 existing localStorage keys.
 */
export function recordMockExamAttempt(
  subject: MockExamSubject,
  score: number,
  elapsedSec: number,
  weakBucketKey: MockExamBucketKey | null,
): G1MockExamProgress {
  const current = loadMockExamProgress();
  const safeScore = Math.max(0, Math.min(MOCK_EXAM_QUESTION_COUNT, Math.floor(score)));
  const safeElapsed = Number.isFinite(elapsedSec) && elapsedSec >= 0 ? Math.floor(elapsedSec) : 0;
  const validSet = subject === 'math' ? VALID_MATH_BUCKETS : VALID_MANDARIN_BUCKETS;
  const safeWeak =
    weakBucketKey !== null && validSet.has(weakBucketKey) ? weakBucketKey : null;

  const entry = current[subject];
  entry.attemptCount += 1;
  entry.lastScore = safeScore;
  entry.bestScore = Math.max(entry.bestScore, safeScore);
  entry.lastElapsedSec = safeElapsed;
  entry.lastWeakBucketKey = safeWeak;
  entry.lastTakenAt = new Date().toISOString();

  saveMockExamProgress(current);
  return current;
}

export function clearMockExamProgress(): G1MockExamProgress {
  const fresh = createEmptyMockExamProgress();
  try {
    window.localStorage.removeItem(MOCK_EXAM_STORAGE_KEY);
  } catch {
    // Ignore storage errors silently
  }
  return fresh;
}
