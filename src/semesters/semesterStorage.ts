/**
 * Pure TypeScript 8th localStorage preference key & zero-migration key resolver.
 * ZERO React dependencies.
 *
 * Zero-Migration Invariant:
 * - For `g1s1`, `resolveSemesterStorageKey` returns the EXACT 7 legacy production keys
 *   byte-for-byte without migrating or touching existing Grade-1 Semester-1 records.
 * - For `g1s2`–`g3s2`, keys are namespaced as `g1_learning_lab_${semesterId}_${slot}_v1`,
 *   yielding 6 * 7 + 1 = 43 strictly unique keys with ZERO collisions.
 * - Active semester preference is stored exclusively in `g1_learning_lab_active_semester_v1`
 *   (schemaVersion: 1), safely falling back to `'g1s1'` on corrupted JSON, unknown IDs,
 *   or `'coming-soon'` semesters, and gracefully degrading to in-memory state when
 *   `localStorage` is unavailable or throws.
 */
import type { SemesterId, SemesterPack, SemesterStorageSlot } from './types';
import { G1S1_PACK } from './packs/g1s1Pack';
import { G1S2_PACK } from './packs/g1s2Pack';
import { G2_G3_ROADMAP_PACKS } from './packs/g2g3RoadmapPacks';

export const ACTIVE_SEMESTER_STORAGE_KEY = 'g1_learning_lab_active_semester_v1' as const;
export const ACTIVE_SEMESTER_SCHEMA_VERSION = 1 as const;
export const DEFAULT_SEMESTER_ID: SemesterId = 'g1s1';

export const ALL_SEMESTER_STORAGE_SLOTS: readonly SemesterStorageSlot[] = [
  'progress',
  'mathAtlas',
  'mathFeynman',
  'recentPool',
  'mandarinAtlas',
  'mandarinFeynman',
  'mockExam',
] as const;

/** Exact 7 existing production localStorage keys preserved byte-for-byte for g1s1. */
export const G1S1_LEGACY_STORAGE_KEYS: Readonly<Record<SemesterStorageSlot, string>> = {
  progress: 'g1_learning_lab_progress_v1',
  mathAtlas: 'g1_learning_lab_visual_atlas_v1',
  mathFeynman: 'g1_learning_lab_feynman_v1',
  recentPool: 'g1_learning_lab_recent_pool_v1',
  mandarinAtlas: 'g1_learning_lab_mandarin_visual_atlas_v1',
  mandarinFeynman: 'g1_learning_lab_mandarin_feynman_v1',
  mockExam: 'g1_learning_lab_mock_exam_v1',
} as const;

export interface ActiveSemesterPreference {
  schemaVersion: typeof ACTIVE_SEMESTER_SCHEMA_VERSION;
  activeSemesterId: SemesterId;
  updatedAt: string | null;
}

const KNOWN_PACKS: readonly SemesterPack[] = [
  G1S1_PACK,
  G1S2_PACK,
  ...G2_G3_ROADMAP_PACKS,
];

let memoryActiveSemesterId: SemesterId = DEFAULT_SEMESTER_ID;
let memoryFallbackActive = false;

function getSafeLocalStorage(): Storage | null {
  try {
    if (typeof globalThis === 'undefined' || !('localStorage' in globalThis)) {
      return null;
    }
    const storage = globalThis.localStorage;
    if (
      !storage ||
      typeof storage.getItem !== 'function' ||
      typeof storage.setItem !== 'function' ||
      typeof storage.removeItem !== 'function'
    ) {
      return null;
    }
    return storage;
  } catch {
    return null;
  }
}

/**
 * Resolves the localStorage key for a given semester and storage slot.
 * Strictly returns the 7 legacy keys byte-for-byte when `semesterId === 'g1s1'`.
 */
export function resolveSemesterStorageKey(
  semesterId: SemesterId,
  slot: SemesterStorageSlot,
): string {
  if (semesterId === 'g1s1') {
    return G1S1_LEGACY_STORAGE_KEYS[slot];
  }
  return `g1_learning_lab_${semesterId}_${slot}_v1`;
}

/**
 * Validates a saved or candidate semester ID and falls back to `'g1s1'` whenever
 * the value is missing, unknown, or points to a `'coming-soon'` semester.
 */
export function resolveActiveSemesterId(savedId: unknown): SemesterId {
  if (typeof savedId !== 'string') {
    return DEFAULT_SEMESTER_ID;
  }
  const matched = KNOWN_PACKS.find((pack) => pack.id === savedId);
  if (!matched || matched.status !== 'active') {
    return DEFAULT_SEMESTER_ID;
  }
  return matched.id;
}

/**
 * Loads the persisted active semester ID from `g1_learning_lab_active_semester_v1`.
 * Never modifies or reads any of the 7 progress/extension/pool/mock keys.
 */
export function loadActiveSemesterId(): SemesterId {
  if (memoryFallbackActive) {
    return resolveActiveSemesterId(memoryActiveSemesterId);
  }

  const storage = getSafeLocalStorage();
  if (!storage) {
    return resolveActiveSemesterId(memoryActiveSemesterId);
  }

  try {
    const raw = storage.getItem(ACTIVE_SEMESTER_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_SEMESTER_ID;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return DEFAULT_SEMESTER_ID;
    }
    const record = parsed as Record<string, unknown>;
    if (record.schemaVersion !== ACTIVE_SEMESTER_SCHEMA_VERSION) {
      return DEFAULT_SEMESTER_ID;
    }
    return resolveActiveSemesterId(record.activeSemesterId);
  } catch {
    return resolveActiveSemesterId(memoryActiveSemesterId);
  }
}

/**
 * Persists a validated active semester ID into `g1_learning_lab_active_semester_v1`.
 * Any `'coming-soon'` or invalid ID safely resolves to `'g1s1'` before saving.
 */
export function saveActiveSemesterId(semesterId: SemesterId): SemesterId {
  const resolved = resolveActiveSemesterId(semesterId);
  memoryActiveSemesterId = resolved;

  const payload: ActiveSemesterPreference = {
    schemaVersion: ACTIVE_SEMESTER_SCHEMA_VERSION,
    activeSemesterId: resolved,
    updatedAt: new Date().toISOString(),
  };

  const storage = getSafeLocalStorage();
  if (!storage) {
    memoryFallbackActive = true;
    return resolved;
  }

  try {
    storage.setItem(ACTIVE_SEMESTER_STORAGE_KEY, JSON.stringify(payload));
    memoryFallbackActive = false;
  } catch {
    // QuotaExceededError / Private-browsing / disabled storage -> in-memory fallback
    memoryFallbackActive = true;
  }
  return resolved;
}

/**
 * Clears ONLY `g1_learning_lab_active_semester_v1` and resets in-memory fallback.
 * Strictly leaves all 7 existing progress/extension/pool/mock keys untouched.
 */
export function clearActiveSemesterPreference(): SemesterId {
  memoryActiveSemesterId = DEFAULT_SEMESTER_ID;
  memoryFallbackActive = false;

  const storage = getSafeLocalStorage();
  if (storage) {
    try {
      storage.removeItem(ACTIVE_SEMESTER_STORAGE_KEY);
    } catch {
      // Ignore storage errors silently
    }
  }
  return DEFAULT_SEMESTER_ID;
}
