import {
  ALL_FEYNMAN_IDS,
  FEYNMAN_MISSIONS,
  type FeynmanMissionId,
  type FeynmanShortCode,
} from '../components/feynman/feynmanEngine';

export const FEYNMAN_STORAGE_KEY = 'g1_learning_lab_feynman_v1';
export const FEYNMAN_SCHEMA_VERSION = 1;

export interface FeynmanMissionProgress {
  completed: boolean;
  completions: number;
  lastTaughtAt: string | null;
}

export interface G1FeynmanProgress {
  schemaVersion: 1;
  missions: Record<FeynmanMissionId, FeynmanMissionProgress>;
}

export function createEmptyFeynmanMissionProgress(): FeynmanMissionProgress {
  return {
    completed: false,
    completions: 0,
    lastTaughtAt: null,
  };
}

export function createEmptyFeynmanProgress(): G1FeynmanProgress {
  return {
    schemaVersion: FEYNMAN_SCHEMA_VERSION,
    missions: {
      'math-u6-add-zero': createEmptyFeynmanMissionProgress(),
      'math-u6-commutative': createEmptyFeynmanMissionProgress(),
      'math-u7-rotated-square': createEmptyFeynmanMissionProgress(),
      'math-u7-can-stack': createEmptyFeynmanMissionProgress(),
      'math-u8-more-keyword': createEmptyFeynmanMissionProgress(),
      'math-u8-sub-zero': createEmptyFeynmanMissionProgress(),
      'math-u9-half-next-hour': createEmptyFeynmanMissionProgress(),
      'math-u9-long-hand-six': createEmptyFeynmanMissionProgress(),
    },
  };
}

function sanitizeMissionRecord(raw: unknown): FeynmanMissionProgress {
  const base = createEmptyFeynmanMissionProgress();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  if (
    typeof obj.completions === 'number' &&
    Number.isFinite(obj.completions) &&
    obj.completions >= 0
  ) {
    base.completions = Math.floor(obj.completions);
  }

  if (typeof obj.completed === 'boolean') {
    base.completed = obj.completed || base.completions > 0;
  } else if (base.completions > 0) {
    base.completed = true;
  }

  if (typeof obj.lastTaughtAt === 'string') {
    base.lastTaughtAt = obj.lastTaughtAt;
  }

  return base;
}

/**
 * Loads isolated StarFox Feynman Lab progress from `g1_learning_lab_feynman_v1`.
 * 100% isolated from `g1_learning_lab_progress_v1` and `g1_learning_lab_visual_atlas_v1`.
 */
export function loadFeynmanProgress(): G1FeynmanProgress {
  try {
    const raw = window.localStorage.getItem(FEYNMAN_STORAGE_KEY);
    if (!raw) return createEmptyFeynmanProgress();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return createEmptyFeynmanProgress();
    const record = parsed as Record<string, unknown>;
    if (record.schemaVersion !== FEYNMAN_SCHEMA_VERSION) {
      return createEmptyFeynmanProgress();
    }
    const missionsRaw = (record.missions ?? {}) as Record<string, unknown>;
    return {
      schemaVersion: FEYNMAN_SCHEMA_VERSION,
      missions: {
        'math-u6-add-zero': sanitizeMissionRecord(missionsRaw['math-u6-add-zero']),
        'math-u6-commutative': sanitizeMissionRecord(missionsRaw['math-u6-commutative']),
        'math-u7-rotated-square': sanitizeMissionRecord(missionsRaw['math-u7-rotated-square']),
        'math-u7-can-stack': sanitizeMissionRecord(missionsRaw['math-u7-can-stack']),
        'math-u8-more-keyword': sanitizeMissionRecord(missionsRaw['math-u8-more-keyword']),
        'math-u8-sub-zero': sanitizeMissionRecord(missionsRaw['math-u8-sub-zero']),
        'math-u9-half-next-hour': sanitizeMissionRecord(missionsRaw['math-u9-half-next-hour']),
        'math-u9-long-hand-six': sanitizeMissionRecord(missionsRaw['math-u9-long-hand-six']),
      },
    };
  } catch {
    return createEmptyFeynmanProgress();
  }
}

export function saveFeynmanProgress(progress: G1FeynmanProgress): void {
  try {
    window.localStorage.setItem(FEYNMAN_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota / private-browsing failures silently
  }
}

export function recordFeynmanMissionCompleted(missionId: FeynmanMissionId): G1FeynmanProgress {
  const current = loadFeynmanProgress();
  const entry = current.missions[missionId];
  entry.completed = true;
  entry.completions += 1;
  entry.lastTaughtAt = new Date().toISOString();
  saveFeynmanProgress(current);
  return current;
}

export function clearFeynmanProgress(): G1FeynmanProgress {
  const fresh = createEmptyFeynmanProgress();
  try {
    window.localStorage.removeItem(FEYNMAN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return fresh;
}

export function countCompletedFeynmanMissions(progress: G1FeynmanProgress): number {
  return ALL_FEYNMAN_IDS.reduce(
    (sum, id) => sum + (progress.missions[id]?.completed ? 1 : 0),
    0,
  );
}

export function countTotalFeynmanCompletions(progress: G1FeynmanProgress): number {
  return ALL_FEYNMAN_IDS.reduce(
    (sum, id) => sum + (progress.missions[id]?.completions ?? 0),
    0,
  );
}

export function countCompletedFeynmanByUnit(
  progress: G1FeynmanProgress,
  shortCode: FeynmanShortCode,
): number {
  return FEYNMAN_MISSIONS.reduce(
    (sum, m) => sum + (m.shortCode === shortCode && progress.missions[m.id]?.completed ? 1 : 0),
    0,
  );
}
