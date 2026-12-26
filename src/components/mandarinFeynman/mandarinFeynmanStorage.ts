import {
  ALL_MANDARIN_FEYNMAN_IDS,
  MANDARIN_FEYNMAN_MISSIONS,
  type MandarinFeynmanCategory,
  type MandarinFeynmanMissionId,
} from './mandarinFeynmanEngine';

export const MANDARIN_FEYNMAN_STORAGE_KEY = 'g1_learning_lab_mandarin_feynman_v1';
export const MANDARIN_FEYNMAN_SCHEMA_VERSION = 1;

export interface MandarinFeynmanMissionProgress {
  completed: boolean;
  completions: number;
  lastTaughtAt: string | null;
}

export interface G1MandarinFeynmanProgress {
  schemaVersion: 1;
  missions: Record<MandarinFeynmanMissionId, MandarinFeynmanMissionProgress>;
}

export function createEmptyMandarinFeynmanMissionProgress(): MandarinFeynmanMissionProgress {
  return {
    completed: false,
    completions: 0,
    lastTaughtAt: null,
  };
}

export function createEmptyMandarinFeynmanProgress(): G1MandarinFeynmanProgress {
  return {
    schemaVersion: MANDARIN_FEYNMAN_SCHEMA_VERSION,
    missions: {
      'mandarin-feynman-left-right': createEmptyMandarinFeynmanMissionProgress(),
      'mandarin-feynman-da-tai-tian': createEmptyMandarinFeynmanMissionProgress(),
      'mandarin-feynman-ye-family': createEmptyMandarinFeynmanMissionProgress(),
      'mandarin-feynman-mouth-speech': createEmptyMandarinFeynmanMissionProgress(),
      'mandarin-feynman-he-sound': createEmptyMandarinFeynmanMissionProgress(),
      'mandarin-feynman-neutral-tone': createEmptyMandarinFeynmanMissionProgress(),
      'mandarin-feynman-punct-qe': createEmptyMandarinFeynmanMissionProgress(),
      'mandarin-feynman-echo-story': createEmptyMandarinFeynmanMissionProgress(),
    },
  };
}

function sanitizeMissionRecord(raw: unknown): MandarinFeynmanMissionProgress {
  const base = createEmptyMandarinFeynmanMissionProgress();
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
 * Loads isolated Mandarin StarFox Feynman Lab progress from `g1_learning_lab_mandarin_feynman_v1`.
 * 100% isolated from all 5 existing localStorage keys.
 */
export function loadMandarinFeynmanProgress(): G1MandarinFeynmanProgress {
  try {
    const raw = window.localStorage.getItem(MANDARIN_FEYNMAN_STORAGE_KEY);
    if (!raw) return createEmptyMandarinFeynmanProgress();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return createEmptyMandarinFeynmanProgress();
    const record = parsed as Record<string, unknown>;
    if (record.schemaVersion !== MANDARIN_FEYNMAN_SCHEMA_VERSION) {
      return createEmptyMandarinFeynmanProgress();
    }
    const missionsRaw = (record.missions ?? {}) as Record<string, unknown>;
    return {
      schemaVersion: MANDARIN_FEYNMAN_SCHEMA_VERSION,
      missions: {
        'mandarin-feynman-left-right': sanitizeMissionRecord(
          missionsRaw['mandarin-feynman-left-right'],
        ),
        'mandarin-feynman-da-tai-tian': sanitizeMissionRecord(
          missionsRaw['mandarin-feynman-da-tai-tian'],
        ),
        'mandarin-feynman-ye-family': sanitizeMissionRecord(
          missionsRaw['mandarin-feynman-ye-family'],
        ),
        'mandarin-feynman-mouth-speech': sanitizeMissionRecord(
          missionsRaw['mandarin-feynman-mouth-speech'],
        ),
        'mandarin-feynman-he-sound': sanitizeMissionRecord(
          missionsRaw['mandarin-feynman-he-sound'],
        ),
        'mandarin-feynman-neutral-tone': sanitizeMissionRecord(
          missionsRaw['mandarin-feynman-neutral-tone'],
        ),
        'mandarin-feynman-punct-qe': sanitizeMissionRecord(
          missionsRaw['mandarin-feynman-punct-qe'],
        ),
        'mandarin-feynman-echo-story': sanitizeMissionRecord(
          missionsRaw['mandarin-feynman-echo-story'],
        ),
      },
    };
  } catch {
    return createEmptyMandarinFeynmanProgress();
  }
}

export function saveMandarinFeynmanProgress(progress: G1MandarinFeynmanProgress): void {
  try {
    window.localStorage.setItem(MANDARIN_FEYNMAN_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota / private-browsing failures silently
  }
}

export function recordMandarinFeynmanMissionCompleted(
  missionId: MandarinFeynmanMissionId,
): G1MandarinFeynmanProgress {
  const current = loadMandarinFeynmanProgress();
  const entry = current.missions[missionId];
  entry.completed = true;
  entry.completions += 1;
  entry.lastTaughtAt = new Date().toISOString();
  saveMandarinFeynmanProgress(current);
  return current;
}

export function clearMandarinFeynmanProgress(): G1MandarinFeynmanProgress {
  const fresh = createEmptyMandarinFeynmanProgress();
  try {
    window.localStorage.removeItem(MANDARIN_FEYNMAN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return fresh;
}

export function countCompletedMandarinFeynmanMissions(
  progress: G1MandarinFeynmanProgress,
): number {
  return ALL_MANDARIN_FEYNMAN_IDS.reduce(
    (sum, id) => sum + (progress.missions[id]?.completed ? 1 : 0),
    0,
  );
}

export function countTotalMandarinFeynmanCompletions(
  progress: G1MandarinFeynmanProgress,
): number {
  return ALL_MANDARIN_FEYNMAN_IDS.reduce(
    (sum, id) => sum + (progress.missions[id]?.completions ?? 0),
    0,
  );
}

export function countCompletedMandarinFeynmanByCategory(
  progress: G1MandarinFeynmanProgress,
  category: MandarinFeynmanCategory,
): number {
  return MANDARIN_FEYNMAN_MISSIONS.reduce(
    (sum, m) => sum + (m.category === category && progress.missions[m.id]?.completed ? 1 : 0),
    0,
  );
}
