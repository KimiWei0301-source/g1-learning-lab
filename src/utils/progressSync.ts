/**
 * Pure TypeScript cross-device progress sync code engine (`G1SYNC1`) for g1-learning-lab.
 * ZERO React dependencies. ZERO new localStorage keys (1-Step Undo stored exclusively in sessionStorage).
 *
 * Wire format:
 *   G1SYNC1.<CRC32-8-UPPER-HEX>.<Base64URL(deflateSync(UTF8(JSON)))>
 *
 * Dynamic key governance:
 *   - 36 learning progress keys derived dynamically from SEMESTER_PACKS x (6 learning slots)
 *     via resolveSemesterStorageKey() (preserving all 6 g1s1 legacy keys byte-for-byte)
 *   - + 1 active semester preference key (`g1_learning_lab_active_semester_v1`)
 *   = 37 whitelisted syncable keys
 *   - Strictly excludes all 6 `recentPool` keys across export, merge, replace, and undo.
 */
import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate';
import { SEMESTER_PACKS } from '../semesters/registry';
import {
  ACTIVE_SEMESTER_SCHEMA_VERSION,
  ACTIVE_SEMESTER_STORAGE_KEY,
  ALL_SEMESTER_STORAGE_SLOTS,
  resolveActiveSemesterId,
  resolveSemesterStorageKey,
} from '../semesters/semesterStorage';
import type { SemesterId, SemesterStorageSlot } from '../semesters/types';

export const SYNC_CODE_PREFIX = 'G1SYNC1' as const;
export const SISTER_G4_SYNC_PREFIX = 'G4SYNC1' as const;
export const SYNC_APP_ID = 'g1-learning-lab' as const;
export const SISTER_G4_APP_ID = 'g4-math-lab' as const;
export const SYNC_SCHEMA_VERSION = 1 as const;
export const SYNC_UNDO_SESSION_KEY = 'g1_learning_lab_sync_undo_v1' as const;
export const PROGRESS_SYNCED_EVENT = 'g1-learning-lab:progress-synced' as const;

export type SyncableLearningSlot = Exclude<SemesterStorageSlot, 'recentPool'>;
export type SyncStorageSlot = SyncableLearningSlot | 'activeSemester';
export type SyncImportMode = 'merge' | 'replace';
export type SyncSourceFormat = 'sync-code' | 'json';

export interface SyncStorageDescriptor {
  readonly key: string;
  readonly semesterId: SemesterId | null;
  readonly semesterShortLabel: string | null;
  readonly slot: SyncStorageSlot;
}

export interface ProgressSyncEnvelope {
  v: 1;
  app: typeof SYNC_APP_ID;
  exportedAt: string;
  keys: Record<string, unknown>;
}

export type SyncErrorCode =
  | 'EMPTY_INPUT'
  | 'WRONG_APP_G4'
  | 'INVALID_PREFIX'
  | 'INVALID_FORMAT'
  | 'CHECKSUM_MISMATCH'
  | 'DECOMPRESS_FAILED'
  | 'INVALID_JSON'
  | 'UNSUPPORTED_SCHEMA'
  | 'EMPTY_PAYLOAD';

export const SYNC_ERROR_MESSAGES: Readonly<Record<SyncErrorCode, string>> = {
  EMPTY_INPUT: '請先貼上同步碼再進行預覽。',
  WRONG_APP_G4: '這是「四年級以上網站（G4）」的同步碼，無法匯入低年級網站，請確認複製來源。',
  INVALID_PREFIX: '同步碼格式不正確，請確認是否完整複製開頭的 G1SYNC1. 與全部字元。',
  INVALID_FORMAT: '同步碼格式不正確，請確認是否完整複製開頭的 G1SYNC1. 與全部字元。',
  CHECKSUM_MISMATCH: '同步碼驗證失敗（可能漏複製頭尾幾個字元），請重新複製完整同步碼。',
  DECOMPRESS_FAILED: '無法解析這組同步碼，請確認是否由最新版的「小一學習室」匯出。',
  INVALID_JSON: '無法解析這組同步碼，請確認是否由最新版的「小一學習室」匯出。',
  UNSUPPORTED_SCHEMA: '無法解析這組同步碼，請確認是否由最新版的「小一學習室」匯出。',
  EMPTY_PAYLOAD: '這組同步碼內目前沒有可匯入的學習紀錄。',
};

export interface SyncSummary {
  totalBadges: number;
  mathBadges: number;
  mandarinBadges: number;
  atlasExploredSlots: number;
  atlasCompletedCards: number;
  feynmanCompletedMissions: number;
  mockExamAttempts: number;
  mockExamMathBest: number | null;
  mockExamMandarinBest: number | null;
  semesters: string[];
  hasAnyProgress: boolean;
}

export interface SyncDelta {
  badges: number;
  atlasExploredSlots: number;
  atlasCompletedCards: number;
  feynmanCompletedMissions: number;
  mockExamAttempts: number;
}

export interface ExportSyncCodeResult {
  code: string;
  summary: SyncSummary;
  envelope: ProgressSyncEnvelope;
}

export interface ExportBackupJsonResult {
  filename: string;
  jsonText: string;
  summary: SyncSummary;
  envelope: ProgressSyncEnvelope;
}

export type ParseSyncResult =
  | {
      ok: true;
      sourceFormat: SyncSourceFormat;
      envelope: ProgressSyncEnvelope;
    }
  | {
      ok: false;
      errorCode: SyncErrorCode;
      errorMessage: string;
    };

export type PreviewSyncResult =
  | {
      ok: true;
      sourceFormat: SyncSourceFormat;
      mode: SyncImportMode;
      exportedAt: string;
      semesters: string[];
      current: SyncSummary;
      incoming: SyncSummary;
      projected: SyncSummary;
      delta: SyncDelta;
    }
  | {
      ok: false;
      errorCode: SyncErrorCode;
      errorMessage: string;
    };

export type ApplySyncResult =
  | {
      ok: true;
      sourceFormat: SyncSourceFormat;
      mode: SyncImportMode;
      exportedAt: string;
      applied: SyncSummary;
      delta: SyncDelta;
      undoAvailable: boolean;
    }
  | {
      ok: false;
      errorCode: SyncErrorCode;
      errorMessage: string;
    };

interface UndoSnapshotPayload {
  schemaVersion: 1;
  savedAt: string;
  mode: SyncImportMode;
  values: Record<string, string | null>;
}

const FORBIDDEN_OBJECT_KEYS: ReadonlySet<string> = new Set([
  '__proto__',
  'constructor',
  'prototype',
]);

const SYNCABLE_LEARNING_SLOTS: readonly SyncableLearningSlot[] = ALL_SEMESTER_STORAGE_SLOTS.filter(
  (slot): slot is SyncableLearningSlot => slot !== 'recentPool',
);

const SYNCABLE_DESCRIPTORS: readonly SyncStorageDescriptor[] = [
  ...SEMESTER_PACKS.flatMap((pack) =>
    SYNCABLE_LEARNING_SLOTS.map((slot) => ({
      key: resolveSemesterStorageKey(pack.id, slot),
      semesterId: pack.id,
      semesterShortLabel: pack.shortLabel,
      slot,
    })),
  ),
  {
    key: ACTIVE_SEMESTER_STORAGE_KEY,
    semesterId: null,
    semesterShortLabel: null,
    slot: 'activeSemester' as const,
  },
];

const EXCLUDED_KEYS: readonly string[] = SEMESTER_PACKS.map((pack) =>
  resolveSemesterStorageKey(pack.id, 'recentPool'),
);

const DESCRIPTOR_BY_KEY: ReadonlyMap<string, SyncStorageDescriptor> = new Map(
  SYNCABLE_DESCRIPTORS.map((d) => [d.key, d]),
);

const LEARNING_KEY_SET: ReadonlySet<string> = new Set(
  SYNCABLE_DESCRIPTORS.filter((d) => d.slot !== 'activeSemester').map((d) => d.key),
);

export const SYNCABLE_STORAGE_KEYS: readonly string[] = SYNCABLE_DESCRIPTORS.map((d) => d.key);
export const EXCLUDED_STORAGE_KEYS: readonly string[] = EXCLUDED_KEYS;

export function getSyncableStorageDescriptors(): readonly SyncStorageDescriptor[] {
  return SYNCABLE_DESCRIPTORS;
}

export function getExcludedStorageKeys(): readonly string[] {
  return EXCLUDED_STORAGE_KEYS;
}

// ---------------------------------------------------------------------------
// Pure IEEE 802.3 CRC32 & RFC 4648 Base64URL helpers (zero platform quirks)
// ---------------------------------------------------------------------------

const CRC32_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function computeCrc32Hex(bytes: Uint8Array): string {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).toUpperCase().padStart(8, '0');
}

const BASE64URL_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const BASE64URL_DECODE = (() => {
  const map = new Int16Array(128).fill(-1);
  for (let i = 0; i < BASE64URL_ALPHABET.length; i += 1) {
    map[BASE64URL_ALPHABET.charCodeAt(i)] = i;
  }
  return map;
})();

function encodeBase64Url(bytes: Uint8Array): string {
  let out = '';
  let i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    const triple = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out +=
      BASE64URL_ALPHABET[(triple >>> 18) & 63] +
      BASE64URL_ALPHABET[(triple >>> 12) & 63] +
      BASE64URL_ALPHABET[(triple >>> 6) & 63] +
      BASE64URL_ALPHABET[triple & 63];
  }
  const rem = bytes.length - i;
  if (rem === 1) {
    const b0 = bytes[i];
    out += BASE64URL_ALPHABET[(b0 >>> 2) & 63] + BASE64URL_ALPHABET[(b0 << 4) & 63];
  } else if (rem === 2) {
    const b0 = bytes[i];
    const b1 = bytes[i + 1];
    out +=
      BASE64URL_ALPHABET[(b0 >>> 2) & 63] +
      BASE64URL_ALPHABET[((b0 << 4) | (b1 >>> 4)) & 63] +
      BASE64URL_ALPHABET[(b1 << 2) & 63];
  }
  return out;
}

function decodeBase64Url(input: string): Uint8Array | null {
  const len = input.length;
  if (len === 0 || len % 4 === 1) {
    return null;
  }
  const fullGroups = Math.floor(len / 4);
  const rem = len % 4;
  const outLen = fullGroups * 3 + (rem === 2 ? 1 : rem === 3 ? 2 : 0);
  const out = new Uint8Array(outLen);

  let outIdx = 0;
  let inIdx = 0;

  for (let g = 0; g < fullGroups; g += 1) {
    const c0 = input.charCodeAt(inIdx++);
    const c1 = input.charCodeAt(inIdx++);
    const c2 = input.charCodeAt(inIdx++);
    const c3 = input.charCodeAt(inIdx++);
    if (c0 >= 128 || c1 >= 128 || c2 >= 128 || c3 >= 128) return null;
    const v0 = BASE64URL_DECODE[c0];
    const v1 = BASE64URL_DECODE[c1];
    const v2 = BASE64URL_DECODE[c2];
    const v3 = BASE64URL_DECODE[c3];
    if (v0 < 0 || v1 < 0 || v2 < 0 || v3 < 0) return null;
    const triple = (v0 << 18) | (v1 << 12) | (v2 << 6) | v3;
    out[outIdx++] = (triple >>> 16) & 0xff;
    out[outIdx++] = (triple >>> 8) & 0xff;
    out[outIdx++] = triple & 0xff;
  }

  if (rem === 2) {
    const c0 = input.charCodeAt(inIdx++);
    const c1 = input.charCodeAt(inIdx++);
    if (c0 >= 128 || c1 >= 128) return null;
    const v0 = BASE64URL_DECODE[c0];
    const v1 = BASE64URL_DECODE[c1];
    if (v0 < 0 || v1 < 0) return null;
    out[outIdx++] = ((v0 << 2) | (v1 >>> 4)) & 0xff;
  } else if (rem === 3) {
    const c0 = input.charCodeAt(inIdx++);
    const c1 = input.charCodeAt(inIdx++);
    const c2 = input.charCodeAt(inIdx++);
    if (c0 >= 128 || c1 >= 128 || c2 >= 128) return null;
    const v0 = BASE64URL_DECODE[c0];
    const v1 = BASE64URL_DECODE[c1];
    const v2 = BASE64URL_DECODE[c2];
    if (v0 < 0 || v1 < 0 || v2 < 0) return null;
    out[outIdx++] = ((v0 << 2) | (v1 >>> 4)) & 0xff;
    out[outIdx++] = (((v1 & 0x0f) << 4) | (v2 >>> 2)) & 0xff;
  }

  return out;
}

// ---------------------------------------------------------------------------
// Safe Storage & Prototype-Pollution Guards
// ---------------------------------------------------------------------------

function resolveDefaultLocalStorage(storage?: Storage): Storage | null {
  if (storage) return storage;
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
      return globalThis.localStorage ?? null;
    }
  } catch {
    return null;
  }
  return null;
}

function resolveDefaultSessionStorage(session?: Storage): Storage | null {
  if (session) return session;
  try {
    if (typeof globalThis !== 'undefined' && 'sessionStorage' in globalThis) {
      return globalThis.sessionStorage ?? null;
    }
  } catch {
    return null;
  }
  return null;
}

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function hasForbiddenKeysDeep(value: unknown, depth = 0): boolean {
  if (depth > 16 || !value || typeof value !== 'object') {
    return false;
  }
  if (Array.isArray(value)) {
    return value.some((item) => hasForbiddenKeysDeep(item, depth + 1));
  }
  const ownNames = Object.getOwnPropertyNames(value);
  for (const name of ownNames) {
    if (FORBIDDEN_OBJECT_KEYS.has(name)) {
      return true;
    }
    const child = (value as Record<string, unknown>)[name];
    if (hasForbiddenKeysDeep(child, depth + 1)) {
      return true;
    }
  }
  return false;
}

function safeNonNegInt(val: unknown): number {
  if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) {
    return 0;
  }
  return Math.floor(val);
}

function safeNullableNonNegInt(val: unknown): number | null {
  if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) {
    return null;
  }
  return Math.floor(val);
}

function safeIsoString(val: unknown): string | null {
  return typeof val === 'string' && val.trim().length > 0 ? val : null;
}

function parseTimestampMs(iso: string | null): number {
  if (!iso) return -1;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : -1;
}

function pickNewerIso(a: unknown, b: unknown): string | null {
  const isoA = safeIsoString(a);
  const isoB = safeIsoString(b);
  if (!isoA) return isoB;
  if (!isoB) return isoA;
  const msA = parseTimestampMs(isoA);
  const msB = parseTimestampMs(isoB);
  if (msA < 0 && msB < 0) return isoA;
  return msB > msA ? isoB : isoA;
}

function ownSafeEntries(obj: Record<string, unknown>): Array<[string, unknown]> {
  const entries: Array<[string, unknown]> = [];
  for (const key of Object.keys(obj)) {
    if (FORBIDDEN_OBJECT_KEYS.has(key)) continue;
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      entries.push([key, obj[key]]);
    }
  }
  return entries;
}

function readWhitelistedKeysFromStorage(storage: Storage | null): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  if (!storage) return result;

  for (const key of SYNCABLE_STORAGE_KEYS) {
    try {
      const raw = storage.getItem(key);
      if (raw === null) continue;
      const parsed: unknown = JSON.parse(raw);
      if (!isPlainRecord(parsed) || hasForbiddenKeysDeep(parsed)) continue;
      result[key] = parsed;
    } catch {
      // Skip malformed local entries gracefully
    }
  }
  return result;
}

// ---------------------------------------------------------------------------
// Schema-Aware Smart Union Merge (aligned 100% with repo's 6 real schemas + activeSemester)
// ---------------------------------------------------------------------------

function mergeUnitProgressRecord(
  localRaw: unknown,
  incomingRaw: unknown,
): Record<string, unknown> {
  const local = isPlainRecord(localRaw) ? localRaw : {};
  const incoming = isPlainRecord(incomingRaw) ? incomingRaw : {};

  // 1. unlockedStages: Set Union sorted ascending
  const stageSet = new Set<number>();
  for (const src of [local.unlockedStages, incoming.unlockedStages]) {
    if (Array.isArray(src)) {
      for (const n of src) {
        if (typeof n === 'number' && Number.isInteger(n) && n >= 1) {
          stageSet.add(n);
        }
      }
    }
  }
  const unlockedStages = Array.from(stageSet).sort((a, b) => a - b);

  // 2. stagePlayCounts: Math.max per stage (monotonic & idempotent)
  const localPlays = isPlainRecord(local.stagePlayCounts) ? local.stagePlayCounts : {};
  const incomingPlays = isPlainRecord(incoming.stagePlayCounts) ? incoming.stagePlayCounts : {};
  const stagePlayCounts: Record<string, number> = {};
  const playKeySet = new Set<string>([
    ...ownSafeEntries(localPlays).map(([k]) => k),
    ...ownSafeEntries(incomingPlays).map(([k]) => k),
  ]);
  for (const stageKey of playKeySet) {
    stagePlayCounts[stageKey] = Math.max(
      safeNonNegInt(localPlays[stageKey]),
      safeNonNegInt(incomingPlays[stageKey]),
    );
  }

  // 3. misconceptionCounts: Math.max per misconception code (monotonic & idempotent)
  const localMisc = isPlainRecord(local.misconceptionCounts) ? local.misconceptionCounts : {};
  const incomingMisc = isPlainRecord(incoming.misconceptionCounts)
    ? incoming.misconceptionCounts
    : {};
  const misconceptionCounts: Record<string, number> = {};
  const miscKeySet = new Set<string>([
    ...ownSafeEntries(localMisc).map(([k]) => k),
    ...ownSafeEntries(incomingMisc).map(([k]) => k),
  ]);
  for (const code of miscKeySet) {
    misconceptionCounts[code] = Math.max(
      safeNonNegInt(localMisc[code]),
      safeNonNegInt(incomingMisc[code]),
    );
  }

  // 4. lastPlayedAt: newer ISO timestamp
  const lastPlayedAt = pickNewerIso(local.lastPlayedAt, incoming.lastPlayedAt);

  return {
    unlockedStages,
    stagePlayCounts,
    misconceptionCounts,
    lastPlayedAt,
  };
}

function mergeProgressSchema(localRaw: unknown, incomingRaw: unknown): Record<string, unknown> {
  const local = isPlainRecord(localRaw) ? localRaw : {};
  const incoming = isPlainRecord(incomingRaw) ? incomingRaw : {};
  const localUnits = isPlainRecord(local.units) ? local.units : {};
  const incomingUnits = isPlainRecord(incoming.units) ? incoming.units : {};

  const mergedUnits: Record<string, unknown> = {};
  const unitIdSet = new Set<string>([
    ...ownSafeEntries(localUnits).map(([k]) => k),
    ...ownSafeEntries(incomingUnits).map(([k]) => k),
  ]);

  for (const unitId of unitIdSet) {
    mergedUnits[unitId] = mergeUnitProgressRecord(localUnits[unitId], incomingUnits[unitId]);
  }

  return {
    schemaVersion: 1,
    units: mergedUnits,
  };
}

function mergeAtlasCardRecord(localRaw: unknown, incomingRaw: unknown): Record<string, unknown> {
  const local = isPlainRecord(localRaw) ? localRaw : {};
  const incoming = isPlainRecord(incomingRaw) ? incomingRaw : {};

  const slotSet = new Set<string>();
  for (const src of [local.exploredSlotIds, incoming.exploredSlotIds]) {
    if (Array.isArray(src)) {
      for (const id of src) {
        if (typeof id === 'string' && id.length > 0) {
          slotSet.add(id);
        }
      }
    }
  }

  const puzzleCompletions = Math.max(
    safeNonNegInt(local.puzzleCompletions),
    safeNonNegInt(incoming.puzzleCompletions),
  );
  const puzzleCompleted =
    local.puzzleCompleted === true || incoming.puzzleCompleted === true || puzzleCompletions > 0;
  const lastVisitedAt = pickNewerIso(local.lastVisitedAt, incoming.lastVisitedAt);

  return {
    exploredSlotIds: Array.from(slotSet),
    puzzleCompleted,
    puzzleCompletions,
    lastVisitedAt,
  };
}

function mergeAtlasSchema(localRaw: unknown, incomingRaw: unknown): Record<string, unknown> {
  const local = isPlainRecord(localRaw) ? localRaw : {};
  const incoming = isPlainRecord(incomingRaw) ? incomingRaw : {};
  const localCards = isPlainRecord(local.cards) ? local.cards : {};
  const incomingCards = isPlainRecord(incoming.cards) ? incoming.cards : {};

  const mergedCards: Record<string, unknown> = {};
  const cardIdSet = new Set<string>([
    ...ownSafeEntries(localCards).map(([k]) => k),
    ...ownSafeEntries(incomingCards).map(([k]) => k),
  ]);

  for (const cardId of cardIdSet) {
    mergedCards[cardId] = mergeAtlasCardRecord(localCards[cardId], incomingCards[cardId]);
  }

  return {
    schemaVersion: 1,
    cards: mergedCards,
  };
}

function mergeFeynmanMissionRecord(
  localRaw: unknown,
  incomingRaw: unknown,
): Record<string, unknown> {
  const local = isPlainRecord(localRaw) ? localRaw : {};
  const incoming = isPlainRecord(incomingRaw) ? incomingRaw : {};

  const completions = Math.max(
    safeNonNegInt(local.completions),
    safeNonNegInt(incoming.completions),
  );
  const completed =
    local.completed === true || incoming.completed === true || completions > 0;
  const lastTaughtAt = pickNewerIso(local.lastTaughtAt, incoming.lastTaughtAt);

  return {
    completed,
    completions,
    lastTaughtAt,
  };
}

function mergeFeynmanSchema(localRaw: unknown, incomingRaw: unknown): Record<string, unknown> {
  const local = isPlainRecord(localRaw) ? localRaw : {};
  const incoming = isPlainRecord(incomingRaw) ? incomingRaw : {};
  const localMissions = isPlainRecord(local.missions) ? local.missions : {};
  const incomingMissions = isPlainRecord(incoming.missions) ? incoming.missions : {};

  const mergedMissions: Record<string, unknown> = {};
  const missionIdSet = new Set<string>([
    ...ownSafeEntries(localMissions).map(([k]) => k),
    ...ownSafeEntries(incomingMissions).map(([k]) => k),
  ]);

  for (const missionId of missionIdSet) {
    mergedMissions[missionId] = mergeFeynmanMissionRecord(
      localMissions[missionId],
      incomingMissions[missionId],
    );
  }

  return {
    schemaVersion: 1,
    missions: mergedMissions,
  };
}

function mergeSubjectMockExamRecord(
  localRaw: unknown,
  incomingRaw: unknown,
): Record<string, unknown> {
  const local = isPlainRecord(localRaw) ? localRaw : {};
  const incoming = isPlainRecord(incomingRaw) ? incomingRaw : {};

  const localAttempts = safeNonNegInt(local.attemptCount);
  const incomingAttempts = safeNonNegInt(incoming.attemptCount);
  const attemptCount = Math.max(localAttempts, incomingAttempts);

  const localBest = safeNonNegInt(local.bestScore);
  const incomingBest = safeNonNegInt(incoming.bestScore);

  const localLastTaken = safeIsoString(local.lastTakenAt);
  const incomingLastTaken = safeIsoString(incoming.lastTakenAt);
  const localMs = parseTimestampMs(localLastTaken);
  const incomingMs = parseTimestampMs(incomingLastTaken);

  const localHasAttempt = localAttempts > 0 || localLastTaken !== null || local.lastScore !== null;
  const incomingHasAttempt =
    incomingAttempts > 0 || incomingLastTaken !== null || incoming.lastScore !== null;

  let pickIncomingLatest = false;
  if (!localHasAttempt && incomingHasAttempt) {
    pickIncomingLatest = true;
  } else if (localHasAttempt && incomingHasAttempt) {
    if (incomingMs > localMs) {
      pickIncomingLatest = true;
    } else if (incomingMs === localMs && local.lastScore === null && incoming.lastScore !== null) {
      pickIncomingLatest = true;
    }
  }

  const latest = pickIncomingLatest ? incoming : local;
  const lastScore = safeNullableNonNegInt(latest.lastScore);
  const lastElapsedSec = safeNullableNonNegInt(latest.lastElapsedSec);
  const lastWeakBucketKey =
    typeof latest.lastWeakBucketKey === 'string' && latest.lastWeakBucketKey.length > 0
      ? latest.lastWeakBucketKey
      : null;
  const lastTakenAt = safeIsoString(latest.lastTakenAt);

  const bestScore = Math.max(localBest, incomingBest, lastScore ?? 0);

  return {
    attemptCount,
    bestScore,
    lastScore,
    lastElapsedSec,
    lastWeakBucketKey,
    lastTakenAt,
  };
}

function mergeMockExamSchema(localRaw: unknown, incomingRaw: unknown): Record<string, unknown> {
  const local = isPlainRecord(localRaw) ? localRaw : {};
  const incoming = isPlainRecord(incomingRaw) ? incomingRaw : {};

  const merged: Record<string, unknown> = { schemaVersion: 1 };
  const subjectKeySet = new Set<string>(['math', 'mandarin']);
  for (const src of [local, incoming]) {
    for (const [k, v] of ownSafeEntries(src)) {
      if (k !== 'schemaVersion' && isPlainRecord(v)) {
        subjectKeySet.add(k);
      }
    }
  }

  for (const subject of subjectKeySet) {
    merged[subject] = mergeSubjectMockExamRecord(local[subject], incoming[subject]);
  }
  return merged;
}

function isValidActiveSemesterId(candidate: unknown): candidate is SemesterId {
  if (typeof candidate !== 'string') return false;
  const pack = SEMESTER_PACKS.find((p) => p.id === candidate);
  return Boolean(pack && pack.status === 'active');
}

function sanitizeActiveSemesterValue(raw: unknown): Record<string, unknown> {
  const obj = isPlainRecord(raw) ? raw : {};
  const resolved = resolveActiveSemesterId(obj.activeSemesterId);
  return {
    schemaVersion: ACTIVE_SEMESTER_SCHEMA_VERSION,
    activeSemesterId: resolved,
    updatedAt: safeIsoString(obj.updatedAt) ?? new Date().toISOString(),
  };
}

function mergeActiveSemesterSchema(
  localRaw: unknown,
  incomingRaw: unknown,
): Record<string, unknown> | null {
  if (isPlainRecord(localRaw) && isValidActiveSemesterId(localRaw.activeSemesterId)) {
    return {
      schemaVersion: ACTIVE_SEMESTER_SCHEMA_VERSION,
      activeSemesterId: localRaw.activeSemesterId,
      updatedAt: safeIsoString(localRaw.updatedAt),
    };
  }
  if (isPlainRecord(incomingRaw)) {
    return sanitizeActiveSemesterValue(incomingRaw);
  }
  return null;
}

function mergeValueBySlot(
  slot: SyncStorageSlot,
  localVal: unknown,
  incomingVal: unknown,
): unknown {
  if (slot === 'activeSemester') {
    return mergeActiveSemesterSchema(localVal, incomingVal);
  }
  if (localVal === undefined) return incomingVal;
  if (incomingVal === undefined) return localVal;

  switch (slot) {
    case 'progress':
      return mergeProgressSchema(localVal, incomingVal);
    case 'mathAtlas':
    case 'mandarinAtlas':
      return mergeAtlasSchema(localVal, incomingVal);
    case 'mathFeynman':
    case 'mandarinFeynman':
      return mergeFeynmanSchema(localVal, incomingVal);
    case 'mockExam':
      return mergeMockExamSchema(localVal, incomingVal);
  }
}

function computeProjectedKeys(
  localKeys: Record<string, unknown>,
  incomingKeys: Record<string, unknown>,
  mode: SyncImportMode,
): Record<string, unknown> {
  const projected: Record<string, unknown> = {};

  for (const desc of SYNCABLE_DESCRIPTORS) {
    const localVal = Object.prototype.hasOwnProperty.call(localKeys, desc.key)
      ? localKeys[desc.key]
      : undefined;
    const incomingVal = Object.prototype.hasOwnProperty.call(incomingKeys, desc.key)
      ? incomingKeys[desc.key]
      : undefined;

    if (mode === 'replace') {
      if (incomingVal !== undefined) {
        projected[desc.key] =
          desc.slot === 'activeSemester' ? sanitizeActiveSemesterValue(incomingVal) : incomingVal;
      }
    } else {
      if (localVal === undefined && incomingVal === undefined) continue;
      const merged = mergeValueBySlot(desc.slot, localVal, incomingVal);
      if (merged !== null && merged !== undefined) {
        projected[desc.key] = merged;
      }
    }
  }

  return projected;
}

// ---------------------------------------------------------------------------
// Summary & Delta Calculation (for Export & Dry-Run Preview)
// ---------------------------------------------------------------------------

export function summarizeSyncKeys(keysMap: Record<string, unknown>): SyncSummary {
  let mathBadges = 0;
  let mandarinBadges = 0;
  let otherBadges = 0;
  let atlasExploredSlots = 0;
  let atlasCompletedCards = 0;
  let feynmanCompletedMissions = 0;
  let mockExamAttempts = 0;
  let mockExamMathBest: number | null = null;
  let mockExamMandarinBest: number | null = null;
  const semesterLabels = new Set<string>();

  for (const desc of SYNCABLE_DESCRIPTORS) {
    if (desc.slot === 'activeSemester') continue;
    const val = keysMap[desc.key];
    if (!isPlainRecord(val)) continue;

    let keyHasData = false;

    if (desc.slot === 'progress') {
      const units = isPlainRecord(val.units) ? val.units : {};
      for (const [unitId, unitVal] of ownSafeEntries(units)) {
        if (!isPlainRecord(unitVal)) continue;
        const stages = Array.isArray(unitVal.unlockedStages)
          ? new Set(
              unitVal.unlockedStages.filter(
                (n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1,
              ),
            ).size
          : 0;
        if (stages > 0) {
          keyHasData = true;
          if (unitId.startsWith('math-')) {
            mathBadges += stages;
          } else if (unitId.startsWith('mandarin-')) {
            mandarinBadges += stages;
          } else {
            otherBadges += stages;
          }
        }
        if (!keyHasData && isPlainRecord(unitVal.stagePlayCounts)) {
          for (const [, cnt] of ownSafeEntries(unitVal.stagePlayCounts)) {
            if (safeNonNegInt(cnt) > 0) {
              keyHasData = true;
              break;
            }
          }
        }
      }
    } else if (desc.slot === 'mathAtlas' || desc.slot === 'mandarinAtlas') {
      const cards = isPlainRecord(val.cards) ? val.cards : {};
      for (const [, cardVal] of ownSafeEntries(cards)) {
        if (!isPlainRecord(cardVal)) continue;
        const explored = Array.isArray(cardVal.exploredSlotIds)
          ? new Set(
              cardVal.exploredSlotIds.filter((s): s is string => typeof s === 'string' && s.length > 0),
            ).size
          : 0;
        const completed =
          cardVal.puzzleCompleted === true || safeNonNegInt(cardVal.puzzleCompletions) > 0;
        atlasExploredSlots += explored;
        if (completed) atlasCompletedCards += 1;
        if (explored > 0 || completed) keyHasData = true;
      }
    } else if (desc.slot === 'mathFeynman' || desc.slot === 'mandarinFeynman') {
      const missions = isPlainRecord(val.missions) ? val.missions : {};
      for (const [, mVal] of ownSafeEntries(missions)) {
        if (!isPlainRecord(mVal)) continue;
        const completed = mVal.completed === true || safeNonNegInt(mVal.completions) > 0;
        if (completed) {
          feynmanCompletedMissions += 1;
          keyHasData = true;
        }
      }
    } else if (desc.slot === 'mockExam') {
      for (const [subj, rec] of ownSafeEntries(val)) {
        if (subj === 'schemaVersion' || !isPlainRecord(rec)) continue;
        const attempts = safeNonNegInt(rec.attemptCount);
        const best = safeNonNegInt(rec.bestScore);
        mockExamAttempts += attempts;
        if (attempts > 0) {
          keyHasData = true;
          if (subj === 'math') {
            mockExamMathBest =
              mockExamMathBest === null ? best : Math.max(mockExamMathBest, best);
          } else if (subj === 'mandarin') {
            mockExamMandarinBest =
              mockExamMandarinBest === null ? best : Math.max(mockExamMandarinBest, best);
          }
        }
      }
    }

    if (keyHasData && desc.semesterShortLabel) {
      semesterLabels.add(desc.semesterShortLabel);
    }
  }

  const totalBadges = mathBadges + mandarinBadges + otherBadges;
  const hasAnyProgress =
    totalBadges > 0 ||
    atlasExploredSlots > 0 ||
    atlasCompletedCards > 0 ||
    feynmanCompletedMissions > 0 ||
    mockExamAttempts > 0 ||
    semesterLabels.size > 0;

  return {
    totalBadges,
    mathBadges,
    mandarinBadges,
    atlasExploredSlots,
    atlasCompletedCards,
    feynmanCompletedMissions,
    mockExamAttempts,
    mockExamMathBest,
    mockExamMandarinBest,
    semesters: Array.from(semesterLabels),
    hasAnyProgress,
  };
}

function computeDelta(current: SyncSummary, projected: SyncSummary): SyncDelta {
  return {
    badges: projected.totalBadges - current.totalBadges,
    atlasExploredSlots: projected.atlasExploredSlots - current.atlasExploredSlots,
    atlasCompletedCards: projected.atlasCompletedCards - current.atlasCompletedCards,
    feynmanCompletedMissions:
      projected.feynmanCompletedMissions - current.feynmanCompletedMissions,
    mockExamAttempts: projected.mockExamAttempts - current.mockExamAttempts,
  };
}

// ---------------------------------------------------------------------------
// Envelope Validation & Wire Codec
// ---------------------------------------------------------------------------

function makeError(errorCode: SyncErrorCode): {
  ok: false;
  errorCode: SyncErrorCode;
  errorMessage: string;
} {
  return {
    ok: false,
    errorCode,
    errorMessage: SYNC_ERROR_MESSAGES[errorCode],
  };
}

function validateAndSanitizeEnvelope(
  parsed: unknown,
  sourceFormat: SyncSourceFormat,
): ParseSyncResult {
  if (!isPlainRecord(parsed) || hasForbiddenKeysDeep(parsed)) {
    return makeError('INVALID_JSON');
  }

  if (parsed.app === SISTER_G4_APP_ID) {
    return makeError('WRONG_APP_G4');
  }

  if (
    parsed.v !== SYNC_SCHEMA_VERSION ||
    parsed.app !== SYNC_APP_ID ||
    typeof parsed.exportedAt !== 'string' ||
    !isPlainRecord(parsed.keys)
  ) {
    return makeError('UNSUPPORTED_SCHEMA');
  }

  const sanitizedKeys: Record<string, unknown> = {};
  let learningKeyCount = 0;

  for (const [key, val] of ownSafeEntries(parsed.keys)) {
    if (!DESCRIPTOR_BY_KEY.has(key)) {
      // Strictly ignore any key outside the dynamic 37-key whitelist (including recentPool)
      continue;
    }
    if (!isPlainRecord(val)) {
      return makeError('UNSUPPORTED_SCHEMA');
    }
    sanitizedKeys[key] = val;
    if (LEARNING_KEY_SET.has(key)) {
      learningKeyCount += 1;
    }
  }

  if (learningKeyCount === 0) {
    return makeError('EMPTY_PAYLOAD');
  }

  return {
    ok: true,
    sourceFormat,
    envelope: {
      v: SYNC_SCHEMA_VERSION,
      app: SYNC_APP_ID,
      exportedAt: parsed.exportedAt,
      keys: sanitizedKeys,
    },
  };
}

function encodeEnvelopeToSyncCode(envelope: ProgressSyncEnvelope): string {
  const jsonBytes = strToU8(JSON.stringify(envelope));
  const compressed = deflateSync(jsonBytes, { level: 6 });
  const crcHex = computeCrc32Hex(compressed);
  const payload = encodeBase64Url(compressed);
  return `${SYNC_CODE_PREFIX}.${crcHex}.${payload}`;
}

function formatBackupTimestamp(date: Date): string {
  const pad2 = (n: number) => String(n).padStart(2, '0');
  const yyyy = date.getFullYear();
  const mm = pad2(date.getMonth() + 1);
  const dd = pad2(date.getDate());
  const hh = pad2(date.getHours());
  const min = pad2(date.getMinutes());
  return `${yyyy}${mm}${dd}-${hh}${min}`;
}

function dispatchProgressSyncedEvent(): void {
  try {
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent(PROGRESS_SYNCED_EVENT));
    }
  } catch {
    // Ignore CustomEvent failures in non-browser environments
  }
}

// ---------------------------------------------------------------------------
// Public API (all accept optional Storage / Session injection for Vitest)
// ---------------------------------------------------------------------------

export function exportProgressSyncCode(storage?: Storage): ExportSyncCodeResult {
  const store = resolveDefaultLocalStorage(storage);
  const keys = readWhitelistedKeysFromStorage(store);
  const envelope: ProgressSyncEnvelope = {
    v: SYNC_SCHEMA_VERSION,
    app: SYNC_APP_ID,
    exportedAt: new Date().toISOString(),
    keys,
  };
  const code = encodeEnvelopeToSyncCode(envelope);
  const summary = summarizeSyncKeys(keys);
  return { code, summary, envelope };
}

export function exportProgressBackupJson(
  storage?: Storage,
  now: Date = new Date(),
): ExportBackupJsonResult {
  const store = resolveDefaultLocalStorage(storage);
  const keys = readWhitelistedKeysFromStorage(store);
  const envelope: ProgressSyncEnvelope = {
    v: SYNC_SCHEMA_VERSION,
    app: SYNC_APP_ID,
    exportedAt: now.toISOString(),
    keys,
  };
  const summary = summarizeSyncKeys(keys);
  const filename = `g1-learning-lab-backup-${formatBackupTimestamp(now)}.json`;
  const jsonText = JSON.stringify(envelope, null, 2);
  return { filename, jsonText, summary, envelope };
}

export function parseSyncInput(rawText: string): ParseSyncResult {
  if (typeof rawText !== 'string' || rawText.trim().length === 0) {
    return makeError('EMPTY_INPUT');
  }

  const trimmed = rawText.trim();

  // Auto-detect JSON backup file input
  if (trimmed.startsWith('{')) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      return makeError('INVALID_JSON');
    }
    return validateAndSanitizeEnvelope(parsed, 'json');
  }

  // Tolerant whitespace & newline cleaning for LINE / SMS / AirDrop pastes
  const cleaned = rawText.replace(/\s+/g, '');

  // Explicit friendly guard for sister-site G4SYNC1 codes
  if (/^G4SYNC1(\.|$)/i.test(cleaned)) {
    return makeError('WRONG_APP_G4');
  }

  const parts = cleaned.split('.');
  if (parts[0] !== SYNC_CODE_PREFIX) {
    return makeError('INVALID_PREFIX');
  }
  if (parts.length !== 3 || !/^[0-9A-F]{8}$/.test(parts[1]) || parts[2].length === 0) {
    return makeError('INVALID_FORMAT');
  }

  const compressed = decodeBase64Url(parts[2]);
  if (!compressed) {
    return makeError('CHECKSUM_MISMATCH');
  }

  const actualCrc = computeCrc32Hex(compressed);
  if (actualCrc !== parts[1]) {
    return makeError('CHECKSUM_MISMATCH');
  }

  let jsonText: string;
  try {
    const decompressed = inflateSync(compressed);
    jsonText = strFromU8(decompressed);
  } catch {
    return makeError('DECOMPRESS_FAILED');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return makeError('INVALID_JSON');
  }

  return validateAndSanitizeEnvelope(parsed, 'sync-code');
}

export function previewSyncImport(
  rawText: string,
  mode: SyncImportMode,
  storage?: Storage,
): PreviewSyncResult {
  const parsed = parseSyncInput(rawText);
  if (!parsed.ok) {
    return parsed;
  }

  const store = resolveDefaultLocalStorage(storage);
  const localKeys = readWhitelistedKeysFromStorage(store);
  const incomingKeys = parsed.envelope.keys;
  const projectedKeys = computeProjectedKeys(localKeys, incomingKeys, mode);

  const current = summarizeSyncKeys(localKeys);
  const incoming = summarizeSyncKeys(incomingKeys);
  const projected = summarizeSyncKeys(projectedKeys);
  const delta = computeDelta(current, projected);

  return {
    ok: true,
    sourceFormat: parsed.sourceFormat,
    mode,
    exportedAt: parsed.envelope.exportedAt,
    semesters: incoming.semesters.length > 0 ? incoming.semesters : ['一上'],
    current,
    incoming,
    projected,
    delta,
  };
}

export function applySyncImport(
  rawText: string,
  mode: SyncImportMode,
  storage?: Storage,
  session?: Storage,
): ApplySyncResult {
  const parsed = parseSyncInput(rawText);
  if (!parsed.ok) {
    return parsed;
  }

  const store = resolveDefaultLocalStorage(storage);
  const sess = resolveDefaultSessionStorage(session);

  const localKeys = readWhitelistedKeysFromStorage(store);
  const projectedKeys = computeProjectedKeys(localKeys, parsed.envelope.keys, mode);
  const current = summarizeSyncKeys(localKeys);
  const applied = summarizeSyncKeys(projectedKeys);
  const delta = computeDelta(current, applied);

  // 1. Capture exact pre-import 37-key snapshot to sessionStorage (ZERO new localStorage keys)
  let undoAvailable = false;
  if (sess && store) {
    const previousValues: Record<string, string | null> = {};
    for (const key of SYNCABLE_STORAGE_KEYS) {
      try {
        previousValues[key] = store.getItem(key);
      } catch {
        previousValues[key] = null;
      }
    }
    const snapshot: UndoSnapshotPayload = {
      schemaVersion: 1,
      savedAt: new Date().toISOString(),
      mode,
      values: previousValues,
    };
    try {
      sess.setItem(SYNC_UNDO_SESSION_KEY, JSON.stringify(snapshot));
      undoAvailable = true;
    } catch {
      undoAvailable = false;
    }
  }

  // 2. Write projected 37 whitelisted keys to localStorage (recentPool keys are NEVER touched)
  if (store) {
    for (const key of SYNCABLE_STORAGE_KEYS) {
      try {
        if (Object.prototype.hasOwnProperty.call(projectedKeys, key)) {
          store.setItem(key, JSON.stringify(projectedKeys[key]));
        } else if (mode === 'replace') {
          store.removeItem(key);
        }
      } catch {
        // Ignore storage quota / private-browsing failures gracefully
      }
    }
  }

  dispatchProgressSyncedEvent();

  return {
    ok: true,
    sourceFormat: parsed.sourceFormat,
    mode,
    exportedAt: parsed.envelope.exportedAt,
    applied,
    delta,
    undoAvailable,
  };
}

export function hasSyncUndoSnapshot(session?: Storage): boolean {
  const sess = resolveDefaultSessionStorage(session);
  if (!sess) return false;
  try {
    const raw = sess.getItem(SYNC_UNDO_SESSION_KEY);
    if (!raw) return false;
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainRecord(parsed) || hasForbiddenKeysDeep(parsed)) return false;
    return parsed.schemaVersion === 1 && isPlainRecord(parsed.values);
  } catch {
    return false;
  }
}

export function undoLastSyncImport(storage?: Storage, session?: Storage): boolean {
  const store = resolveDefaultLocalStorage(storage);
  const sess = resolveDefaultSessionStorage(session);
  if (!store || !sess) return false;

  let snapshotValues: Record<string, unknown>;
  try {
    const raw = sess.getItem(SYNC_UNDO_SESSION_KEY);
    if (!raw) return false;
    const parsed: unknown = JSON.parse(raw);
    if (
      !isPlainRecord(parsed) ||
      hasForbiddenKeysDeep(parsed) ||
      parsed.schemaVersion !== 1 ||
      !isPlainRecord(parsed.values)
    ) {
      return false;
    }
    snapshotValues = parsed.values;
  } catch {
    return false;
  }

  for (const key of SYNCABLE_STORAGE_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(snapshotValues, key)) continue;
    const prev = snapshotValues[key];
    try {
      if (prev === null) {
        store.removeItem(key);
      } else if (typeof prev === 'string') {
        store.setItem(key, prev);
      }
    } catch {
      // Ignore storage errors gracefully
    }
  }

  try {
    sess.removeItem(SYNC_UNDO_SESSION_KEY);
  } catch {
    // Ignore sessionStorage cleanup error
  }

  dispatchProgressSyncedEvent();
  return true;
}

export function getLocalProgressSummary(storage?: Storage): SyncSummary {
  const store = resolveDefaultLocalStorage(storage);
  const localKeys = readWhitelistedKeysFromStorage(store);
  return summarizeSyncKeys(localKeys);
}
