import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { deflateSync, strToU8 } from 'fflate';
import {
  EXCLUDED_STORAGE_KEYS,
  SYNCABLE_STORAGE_KEYS,
  SYNC_CODE_PREFIX,
  SYNC_UNDO_SESSION_KEY,
  applySyncImport,
  computeCrc32Hex,
  exportProgressBackupJson,
  exportProgressSyncCode,
  getExcludedStorageKeys,
  getSyncableStorageDescriptors,
  hasSyncUndoSnapshot,
  parseSyncInput,
  previewSyncImport,
  undoLastSyncImport,
} from '../progressSync';
import { SEMESTER_PACKS } from '../../semesters/registry';
import {
  ACTIVE_SEMESTER_STORAGE_KEY,
  ALL_SEMESTER_STORAGE_SLOTS,
  resolveSemesterStorageKey,
} from '../../semesters/semesterStorage';
import {
  PROGRESS_STORAGE_KEY,
  createEmptyProgress,
  type G1LearningProgress,
} from '../../storage/progressStorage';
import {
  VISUAL_ATLAS_STORAGE_KEY,
  createEmptyVisualAtlasProgress,
} from '../../storage/visualAtlasStorage';
import {
  FEYNMAN_STORAGE_KEY,
  createEmptyFeynmanProgress,
} from '../../storage/feynmanStorage';
import {
  MANDARIN_VISUAL_ATLAS_STORAGE_KEY,
  createEmptyMandarinVisualAtlasProgress,
} from '../../components/mandarinAtlas/mandarinVisualAtlasStorage';
import {
  MANDARIN_FEYNMAN_STORAGE_KEY,
  createEmptyMandarinFeynmanProgress,
} from '../../components/mandarinFeynman/mandarinFeynmanStorage';
import {
  MOCK_EXAM_STORAGE_KEY,
  createEmptyMockExamProgress,
} from '../../components/mockExam/mockExamStorage';
import { RECENT_POOL_STORAGE_KEY } from '../recentQuestionPool';

class MemoryStorage implements Storage {
  private map = new Map<string, string>();

  get length(): number {
    return this.map.size;
  }

  clear(): void {
    this.map.clear();
  }

  getItem(key: string): string | null {
    return this.map.has(key) ? this.map.get(key)! : null;
  }

  key(index: number): string | null {
    return Array.from(this.map.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }

  setItem(key: string, value: string): void {
    this.map.set(key, String(value));
  }

  allKeys(): string[] {
    return Array.from(this.map.keys());
  }
}

function encodeRawToG1SyncCode(rawJson: string): string {
  const compressed = deflateSync(strToU8(rawJson), { level: 6 });
  const crc = computeCrc32Hex(compressed);
  const b64 = Buffer.from(compressed)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
  return `${SYNC_CODE_PREFIX}.${crc}.${b64}`;
}

function seedDeviceA(storage: MemoryStorage): void {
  const progress = createEmptyProgress();
  progress.units['math-1a-unit06-addition'].unlockedStages = [1, 2];
  progress.units['math-1a-unit06-addition'].stagePlayCounts[1] = 3;
  progress.units['math-1a-unit06-addition'].stagePlayCounts[2] = 1;
  progress.units['math-1a-unit06-addition'].misconceptionCounts.add_zero_trap = 2;
  progress.units['math-1a-unit06-addition'].lastPlayedAt = '2026-06-01T10:00:00.000Z';
  progress.units['mandarin-1a-lesson01-walk'].unlockedStages = [1];
  progress.units['mandarin-1a-lesson01-walk'].stagePlayCounts[1] = 2;
  progress.units['mandarin-1a-lesson01-walk'].lastPlayedAt = '2026-06-01T10:15:00.000Z';
  storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));

  const mathAtlas = createEmptyVisualAtlasProgress();
  mathAtlas.cards['math-u6-ten-frame-dino'] = {
    exploredSlotIds: ['u6-combine', 'u6-add-zero'],
    puzzleCompleted: false,
    puzzleCompletions: 0,
    lastVisitedAt: '2026-06-01T10:20:00.000Z',
  };
  storage.setItem(VISUAL_ATLAS_STORAGE_KEY, JSON.stringify(mathAtlas));

  const mathFeynman = createEmptyFeynmanProgress();
  mathFeynman.missions['math-u6-add-zero'] = {
    completed: true,
    completions: 2,
    lastTaughtAt: '2026-06-01T10:25:00.000Z',
  };
  storage.setItem(FEYNMAN_STORAGE_KEY, JSON.stringify(mathFeynman));

  const mockExam = createEmptyMockExamProgress();
  mockExam.math = {
    attemptCount: 2,
    bestScore: 7,
    lastScore: 6,
    lastElapsedSec: 120,
    lastWeakBucketKey: 'u9',
    lastTakenAt: '2026-06-01T10:30:00.000Z',
  };
  storage.setItem(MOCK_EXAM_STORAGE_KEY, JSON.stringify(mockExam));

  storage.setItem(
    ACTIVE_SEMESTER_STORAGE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      activeSemesterId: 'g1s1',
      updatedAt: '2026-06-01T10:00:00.000Z',
    }),
  );

  // Device A local recentPool (must NEVER be exported or touched)
  storage.setItem(RECENT_POOL_STORAGE_KEY, JSON.stringify({ deviceAOnly: ['q1', 'q2'] }));
}

function seedDeviceB(storage: MemoryStorage): void {
  const progress = createEmptyProgress();
  progress.units['math-1a-unit06-addition'].unlockedStages = [2, 3];
  progress.units['math-1a-unit06-addition'].stagePlayCounts[1] = 1;
  progress.units['math-1a-unit06-addition'].stagePlayCounts[3] = 2;
  progress.units['math-1a-unit06-addition'].misconceptionCounts.add_zero_trap = 1;
  progress.units['math-1a-unit06-addition'].misconceptionCounts.make_ten_gap_error = 3;
  progress.units['math-1a-unit06-addition'].lastPlayedAt = '2026-06-02T12:00:00.000Z';
  progress.units['math-1a-deep-thinking'].unlockedStages = [1, 5];
  progress.units['math-1a-deep-thinking'].stagePlayCounts[1] = 1;
  progress.units['math-1a-deep-thinking'].lastPlayedAt = '2026-06-02T12:10:00.000Z';
  storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));

  const mathAtlas = createEmptyVisualAtlasProgress();
  mathAtlas.cards['math-u6-ten-frame-dino'] = {
    exploredSlotIds: ['u6-add-zero', 'u6-make-ten', 'u6-commutative'],
    puzzleCompleted: true,
    puzzleCompletions: 1,
    lastVisitedAt: '2026-06-02T12:20:00.000Z',
  };
  storage.setItem(VISUAL_ATLAS_STORAGE_KEY, JSON.stringify(mathAtlas));

  const mandarinAtlas = createEmptyMandarinVisualAtlasProgress();
  mandarinAtlas.cards['mandarin-atlas-lookalikes'] = {
    exploredSlotIds: ['m-look-left-right', 'm-look-da-tai'],
    puzzleCompleted: true,
    puzzleCompletions: 2,
    lastVisitedAt: '2026-06-02T12:25:00.000Z',
  };
  storage.setItem(MANDARIN_VISUAL_ATLAS_STORAGE_KEY, JSON.stringify(mandarinAtlas));

  const mathFeynman = createEmptyFeynmanProgress();
  mathFeynman.missions['math-u6-add-zero'] = {
    completed: true,
    completions: 1,
    lastTaughtAt: '2026-06-02T12:30:00.000Z',
  };
  mathFeynman.missions['math-u9-half-next-hour'] = {
    completed: true,
    completions: 1,
    lastTaughtAt: '2026-06-02T12:35:00.000Z',
  };
  storage.setItem(FEYNMAN_STORAGE_KEY, JSON.stringify(mathFeynman));

  const mandarinFeynman = createEmptyMandarinFeynmanProgress();
  mandarinFeynman.missions['mandarin-feynman-he-sound'] = {
    completed: true,
    completions: 1,
    lastTaughtAt: '2026-06-02T12:40:00.000Z',
  };
  storage.setItem(MANDARIN_FEYNMAN_STORAGE_KEY, JSON.stringify(mandarinFeynman));

  const mockExam = createEmptyMockExamProgress();
  mockExam.math = {
    attemptCount: 1,
    bestScore: 8,
    lastScore: 8,
    lastElapsedSec: 95,
    lastWeakBucketKey: null,
    lastTakenAt: '2026-06-02T12:45:00.000Z',
  };
  mockExam.mandarin = {
    attemptCount: 1,
    bestScore: 7,
    lastScore: 7,
    lastElapsedSec: 110,
    lastWeakBucketKey: 'tones',
    lastTakenAt: '2026-06-02T12:50:00.000Z',
  };
  storage.setItem(MOCK_EXAM_STORAGE_KEY, JSON.stringify(mockExam));

  // Device B local recentPool (must remain untouched!)
  storage.setItem(RECENT_POOL_STORAGE_KEY, JSON.stringify({ deviceBOnly: ['q9', 'q10'] }));
}

describe('G1SYNC1 Cross-Device Progress Sync Engine (src/utils/progressSync.ts)', () => {
  it('keeps progressSync.ts and pwa.ts 100% pure TypeScript with ZERO React imports', () => {
    const utilsDir = path.resolve(__dirname, '..');
    for (const file of ['progressSync.ts', 'pwa.ts']) {
      const src = fs.readFileSync(path.join(utilsDir, file), 'utf-8');
      expect(src, `React import found in ${file}`).not.toMatch(/from\s+['"]react['"]/);
    }
  });

  it('dynamically generates exactly 37 syncable keys and 6 excluded recentPool keys (43 unique, strictly disjoint)', () => {
    const descriptors = getSyncableStorageDescriptors();
    const excluded = getExcludedStorageKeys();

    expect(descriptors).toHaveLength(37);
    expect(SYNCABLE_STORAGE_KEYS).toHaveLength(37);
    expect(excluded).toHaveLength(6);
    expect(EXCLUDED_STORAGE_KEYS).toHaveLength(6);

    const syncSet = new Set(SYNCABLE_STORAGE_KEYS);
    const exclSet = new Set(EXCLUDED_STORAGE_KEYS);
    expect(syncSet.size).toBe(37);
    expect(exclSet.size).toBe(6);

    // Strictly disjoint
    for (const key of exclSet) {
      expect(syncSet.has(key)).toBe(false);
    }

    // Union equals all 43 keys defined by SEMESTER_PACKS x ALL_SEMESTER_STORAGE_SLOTS + ACTIVE_SEMESTER_STORAGE_KEY
    const expectedAll = new Set<string>([ACTIVE_SEMESTER_STORAGE_KEY]);
    for (const pack of SEMESTER_PACKS) {
      for (const slot of ALL_SEMESTER_STORAGE_SLOTS) {
        expectedAll.add(resolveSemesterStorageKey(pack.id, slot));
      }
    }
    const combined = new Set([...SYNCABLE_STORAGE_KEYS, ...EXCLUDED_STORAGE_KEYS]);
    expect(combined.size).toBe(43);
    expect(combined).toEqual(expectedAll);

    // All 6 g1s1 legacy learning keys are included byte-for-byte; g1s1 recentPool is excluded
    expect(syncSet.has(PROGRESS_STORAGE_KEY)).toBe(true);
    expect(syncSet.has(VISUAL_ATLAS_STORAGE_KEY)).toBe(true);
    expect(syncSet.has(FEYNMAN_STORAGE_KEY)).toBe(true);
    expect(syncSet.has(MANDARIN_VISUAL_ATLAS_STORAGE_KEY)).toBe(true);
    expect(syncSet.has(MANDARIN_FEYNMAN_STORAGE_KEY)).toBe(true);
    expect(syncSet.has(MOCK_EXAM_STORAGE_KEY)).toBe(true);
    expect(syncSet.has(ACTIVE_SEMESTER_STORAGE_KEY)).toBe(true);
    expect(exclSet.has(RECENT_POOL_STORAGE_KEY)).toBe(true);
  });

  it('round-trips G1SYNC1 codes with whitespace/newline cleaning and excludes recentPool from export', () => {
    const storageA = new MemoryStorage();
    seedDeviceA(storageA);

    const exported = exportProgressSyncCode(storageA);
    expect(exported.code.startsWith('G1SYNC1.')).toBe(true);
    expect(exported.code.split('.')).toHaveLength(3);
    expect(exported.code.split('.')[1]).toMatch(/^[0-9A-F]{8}$/);
    expect(exported.envelope.keys[RECENT_POOL_STORAGE_KEY]).toBeUndefined();
    expect(exported.summary.totalBadges).toBe(3);
    expect(exported.summary.mathBadges).toBe(2);
    expect(exported.summary.mandarinBadges).toBe(1);
    expect(exported.summary.atlasExploredSlots).toBe(2);
    expect(exported.summary.feynmanCompletedMissions).toBe(1);
    expect(exported.summary.mockExamAttempts).toBe(2);

    // Simulate LINE / SMS / AirDrop auto line-wrapping & spaces
    const wrapped = `  ${exported.code.slice(0, 24)}\n  ${exported.code.slice(24, 90)}\r\n\t${exported.code.slice(90)}  `;
    const parsed = parseSyncInput(wrapped);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.sourceFormat).toBe('sync-code');
      expect(parsed.envelope.app).toBe('g1-learning-lab');
      expect(parsed.envelope.v).toBe(1);
      expect(parsed.envelope.keys[PROGRESS_STORAGE_KEY]).toEqual(
        exported.envelope.keys[PROGRESS_STORAGE_KEY],
      );
      expect(parsed.envelope.keys[RECENT_POOL_STORAGE_KEY]).toBeUndefined();
    }
  });

  it('rejects empty, G4SYNC1, invalid prefix/format, tampered CRC32, corrupt payloads, prototype pollution, and empty payloads with friendly messages', () => {
    // EMPTY_INPUT
    const emptyRes = parseSyncInput('   \n\t  ');
    expect(emptyRes.ok).toBe(false);
    if (!emptyRes.ok) {
      expect(emptyRes.errorCode).toBe('EMPTY_INPUT');
      expect(emptyRes.errorMessage).toContain('請先貼上同步碼');
    }

    // WRONG_APP_G4 (sync code & JSON backup)
    const g4CodeRes = parseSyncInput('G4SYNC1.AABBCCDD.eJzLSM3JyQcAAf8BFA');
    expect(g4CodeRes.ok).toBe(false);
    if (!g4CodeRes.ok) {
      expect(g4CodeRes.errorCode).toBe('WRONG_APP_G4');
      expect(g4CodeRes.errorMessage).toContain('四年級以上網站');
    }
    const g4JsonRes = parseSyncInput(
      JSON.stringify({ v: 1, app: 'g4-math-lab', exportedAt: '2026-06-01T00:00:00Z', keys: {} }),
    );
    expect(g4JsonRes.ok).toBe(false);
    if (!g4JsonRes.ok) {
      expect(g4JsonRes.errorCode).toBe('WRONG_APP_G4');
    }

    // INVALID_PREFIX & INVALID_FORMAT
    const badPrefix = parseSyncInput('OTHER1.AABBCCDD.AAAA');
    expect(badPrefix.ok).toBe(false);
    if (!badPrefix.ok) expect(badPrefix.errorCode).toBe('INVALID_PREFIX');

    const badFormat = parseSyncInput('G1SYNC1.SHORT.AAAA');
    expect(badFormat.ok).toBe(false);
    if (!badFormat.ok) expect(badFormat.errorCode).toBe('INVALID_FORMAT');

    // CHECKSUM_MISMATCH (1-character tamper in payload & 1-character tamper in CRC)
    const storageA = new MemoryStorage();
    seedDeviceA(storageA);
    const { code } = exportProgressSyncCode(storageA);
    const parts = code.split('.');
    const flippedChar = parts[2][0] === 'A' ? 'B' : 'A';
    const tamperedPayload = `${parts[0]}.${parts[1]}.${flippedChar}${parts[2].slice(1)}`;
    const tamperRes = parseSyncInput(tamperedPayload);
    expect(tamperRes.ok).toBe(false);
    if (!tamperRes.ok) expect(tamperRes.errorCode).toBe('CHECKSUM_MISMATCH');

    const flippedCrcChar = parts[1][0] === '0' ? '1' : '0';
    const tamperedCrc = `${parts[0]}.${flippedCrcChar}${parts[1].slice(1)}.${parts[2]}`;
    const tamperCrcRes = parseSyncInput(tamperedCrc);
    expect(tamperCrcRes.ok).toBe(false);
    if (!tamperCrcRes.ok) expect(tamperCrcRes.errorCode).toBe('CHECKSUM_MISMATCH');

    // DECOMPRESS_FAILED (valid CRC32 over garbage bytes)
    const junkBytes = new Uint8Array([1, 2, 3, 4, 5, 6, 7]);
    const junkCrc = computeCrc32Hex(junkBytes);
    const junkB64 = Buffer.from(junkBytes)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/g, '');
    const decompRes = parseSyncInput(`G1SYNC1.${junkCrc}.${junkB64}`);
    expect(decompRes.ok).toBe(false);
    if (!decompRes.ok) expect(decompRes.errorCode).toBe('DECOMPRESS_FAILED');

    // Prototype pollution rejection (__proto__, constructor, prototype)
    const protoJson =
      '{"v":1,"app":"g1-learning-lab","exportedAt":"2026-06-01T00:00:00Z","keys":{"__proto__":{"polluted":true}}}';
    const protoRes = parseSyncInput(protoJson);
    expect(protoRes.ok).toBe(false);
    if (!protoRes.ok) expect(protoRes.errorCode).toBe('INVALID_JSON');

    const ctorCode = encodeRawToG1SyncCode(
      '{"v":1,"app":"g1-learning-lab","exportedAt":"2026-06-01T00:00:00Z","keys":{"g1_learning_lab_progress_v1":{"constructor":{"bad":1}}}}',
    );
    const ctorRes = parseSyncInput(ctorCode);
    expect(ctorRes.ok).toBe(false);
    if (!ctorRes.ok) expect(ctorRes.errorCode).toBe('INVALID_JSON');

    // UNSUPPORTED_SCHEMA
    const badVer = parseSyncInput(
      encodeRawToG1SyncCode(
        JSON.stringify({ v: 99, app: 'g1-learning-lab', exportedAt: '2026-06-01', keys: {} }),
      ),
    );
    expect(badVer.ok).toBe(false);
    if (!badVer.ok) expect(badVer.errorCode).toBe('UNSUPPORTED_SCHEMA');

    // EMPTY_PAYLOAD (empty keys or only non-learning / excluded keys)
    const emptyPayloadCode = encodeRawToG1SyncCode(
      JSON.stringify({
        v: 1,
        app: 'g1-learning-lab',
        exportedAt: '2026-06-01T00:00:00Z',
        keys: {
          [RECENT_POOL_STORAGE_KEY]: { hacked: true },
          [ACTIVE_SEMESTER_STORAGE_KEY]: { schemaVersion: 1, activeSemesterId: 'g1s1', updatedAt: null },
        },
      }),
    );
    const emptyPayloadRes = parseSyncInput(emptyPayloadCode);
    expect(emptyPayloadRes.ok).toBe(false);
    if (!emptyPayloadRes.ok) expect(emptyPayloadRes.errorCode).toBe('EMPTY_PAYLOAD');
  });

  it('performs monotonic, idempotent Smart Union Merge across all 6 schemas while leaving recentPool untouched', () => {
    const storageA = new MemoryStorage();
    const storageB = new MemoryStorage();
    const sessionA = new MemoryStorage();
    seedDeviceA(storageA);
    seedDeviceB(storageB);

    const { code: codeFromB } = exportProgressSyncCode(storageB);
    const recentBeforeA = storageA.getItem(RECENT_POOL_STORAGE_KEY);
    const rawProgressBeforeA = storageA.getItem(PROGRESS_STORAGE_KEY);

    // Dry-run preview must be 100% read-only
    const preview = previewSyncImport(codeFromB, 'merge', storageA);
    expect(preview.ok).toBe(true);
    expect(storageA.getItem(PROGRESS_STORAGE_KEY)).toBe(rawProgressBeforeA);
    expect(sessionA.length).toBe(0);

    if (preview.ok) {
      expect(preview.current.totalBadges).toBe(3); // U6 [1,2] + L1 [1]
      expect(preview.incoming.totalBadges).toBe(4); // U6 [2,3] + DT [1,5]
      expect(preview.projected.totalBadges).toBe(6); // U6 [1,2,3] + DT [1,5] + L1 [1]
      expect(preview.delta.badges).toBe(3);
      expect(preview.projected.atlasExploredSlots).toBe(6); // 4 math slots + 2 mandarin slots
      expect(preview.projected.atlasCompletedCards).toBe(2); // 1 math + 1 mandarin
      expect(preview.projected.feynmanCompletedMissions).toBe(3); // 2 math + 1 mandarin
      expect(preview.projected.mockExamAttempts).toBe(3); // math max(2,1)=2 + mandarin max(0,1)=1
    }

    // Apply merge
    const applied = applySyncImport(codeFromB, 'merge', storageA, sessionA);
    expect(applied.ok).toBe(true);
    if (applied.ok && preview.ok) {
      expect(applied.applied).toEqual(preview.projected);
      expect(applied.undoAvailable).toBe(true);
    }

    // Verify 0 new localStorage keys beyond existing whitelist + recentPool
    for (const k of storageA.allKeys()) {
      expect(k).not.toBe(SYNC_UNDO_SESSION_KEY);
      expect(SYNCABLE_STORAGE_KEYS.includes(k) || k === RECENT_POOL_STORAGE_KEY).toBe(true);
    }
    expect(storageA.getItem(RECENT_POOL_STORAGE_KEY)).toBe(recentBeforeA);

    // Verify exact merged fields across all 6 schemas
    const mergedProgress = JSON.parse(storageA.getItem(PROGRESS_STORAGE_KEY)!) as G1LearningProgress;
    expect(mergedProgress.units['math-1a-unit06-addition'].unlockedStages).toEqual([1, 2, 3]);
    expect(mergedProgress.units['math-1a-unit06-addition'].stagePlayCounts[1]).toBe(3); // max(3,1)
    expect(mergedProgress.units['math-1a-unit06-addition'].stagePlayCounts[2]).toBe(1);
    expect(mergedProgress.units['math-1a-unit06-addition'].stagePlayCounts[3]).toBe(2);
    expect(mergedProgress.units['math-1a-unit06-addition'].misconceptionCounts.add_zero_trap).toBe(2);
    expect(
      mergedProgress.units['math-1a-unit06-addition'].misconceptionCounts.make_ten_gap_error,
    ).toBe(3);
    expect(mergedProgress.units['math-1a-unit06-addition'].lastPlayedAt).toBe(
      '2026-06-02T12:00:00.000Z',
    );
    expect(mergedProgress.units['math-1a-deep-thinking'].unlockedStages).toEqual([1, 5]);
    expect(mergedProgress.units['mandarin-1a-lesson01-walk'].unlockedStages).toEqual([1]);

    const mergedMathAtlas = JSON.parse(storageA.getItem(VISUAL_ATLAS_STORAGE_KEY)!);
    expect(new Set(mergedMathAtlas.cards['math-u6-ten-frame-dino'].exploredSlotIds)).toEqual(
      new Set(['u6-combine', 'u6-add-zero', 'u6-make-ten', 'u6-commutative']),
    );
    expect(mergedMathAtlas.cards['math-u6-ten-frame-dino'].puzzleCompleted).toBe(true);
    expect(mergedMathAtlas.cards['math-u6-ten-frame-dino'].puzzleCompletions).toBe(1);

    const mergedMandarinAtlas = JSON.parse(storageA.getItem(MANDARIN_VISUAL_ATLAS_STORAGE_KEY)!);
    expect(mergedMandarinAtlas.cards['mandarin-atlas-lookalikes'].puzzleCompleted).toBe(true);

    const mergedMathFeynman = JSON.parse(storageA.getItem(FEYNMAN_STORAGE_KEY)!);
    expect(mergedMathFeynman.missions['math-u6-add-zero'].completions).toBe(2); // max(2,1)
    expect(mergedMathFeynman.missions['math-u6-add-zero'].lastTaughtAt).toBe(
      '2026-06-02T12:30:00.000Z',
    );
    expect(mergedMathFeynman.missions['math-u9-half-next-hour'].completed).toBe(true);

    const mergedMandarinFeynman = JSON.parse(storageA.getItem(MANDARIN_FEYNMAN_STORAGE_KEY)!);
    expect(mergedMandarinFeynman.missions['mandarin-feynman-he-sound'].completed).toBe(true);

    const mergedMock = JSON.parse(storageA.getItem(MOCK_EXAM_STORAGE_KEY)!);
    expect(mergedMock.math.attemptCount).toBe(2); // max(2,1)
    expect(mergedMock.math.bestScore).toBe(8); // max(7,8)
    expect(mergedMock.math.lastScore).toBe(8); // newer timestamp (2026-06-02 > 2026-06-01)
    expect(mergedMock.math.lastWeakBucketKey).toBeNull();
    expect(mergedMock.mandarin.attemptCount).toBe(1);
    expect(mergedMock.mandarin.bestScore).toBe(7);
    expect(mergedMock.mandarin.lastWeakBucketKey).toBe('tones');

    // Re-importing the exact same code is 100% idempotent (0 counter inflation!)
    const snapshotAfterFirst = Object.fromEntries(
      SYNCABLE_STORAGE_KEYS.map((k) => [k, storageA.getItem(k)]),
    );
    const secondApply = applySyncImport(codeFromB, 'merge', storageA, sessionA);
    expect(secondApply.ok).toBe(true);
    if (secondApply.ok) {
      expect(secondApply.delta).toEqual({
        badges: 0,
        atlasExploredSlots: 0,
        atlasCompletedCards: 0,
        feynmanCompletedMissions: 0,
        mockExamAttempts: 0,
      });
    }
    for (const k of SYNCABLE_STORAGE_KEYS) {
      expect(storageA.getItem(k)).toBe(snapshotAfterFirst[k]);
    }
  });

  it('replaces whitelisted keys in replace mode while preserving recentPool and sanitizing coming-soon semester', () => {
    const storageLocal = new MemoryStorage();
    const sessionLocal = new MemoryStorage();
    seedDeviceB(storageLocal); // has mandarinAtlas & mandarinFeynman

    const storageSource = new MemoryStorage();
    seedDeviceA(storageSource); // does NOT have mandarinAtlas or mandarinFeynman
    // Craft coming-soon semester into source to verify sanitization
    storageSource.setItem(
      ACTIVE_SEMESTER_STORAGE_KEY,
      JSON.stringify({ schemaVersion: 1, activeSemesterId: 'g1s2', updatedAt: '2026-06-03T00:00:00Z' }),
    );
    const { code } = exportProgressSyncCode(storageSource);

    const recentBefore = storageLocal.getItem(RECENT_POOL_STORAGE_KEY);
    const res = applySyncImport(code, 'replace', storageLocal, sessionLocal);
    expect(res.ok).toBe(true);

    // Local keys absent in source were removed
    expect(storageLocal.getItem(MANDARIN_VISUAL_ATLAS_STORAGE_KEY)).toBeNull();
    expect(storageLocal.getItem(MANDARIN_FEYNMAN_STORAGE_KEY)).toBeNull();

    // Active semester safely fell back to g1s1
    const savedSem = JSON.parse(storageLocal.getItem(ACTIVE_SEMESTER_STORAGE_KEY)!);
    expect(savedSem.activeSemesterId).toBe('g1s1');

    // recentPool 100% preserved
    expect(storageLocal.getItem(RECENT_POOL_STORAGE_KEY)).toBe(recentBefore);
  });

  it('supports 1-Step Undo via sessionStorage only, accurately removing newly created keys and restoring original values', () => {
    const storageA = new MemoryStorage();
    const storageB = new MemoryStorage();
    const sessionA = new MemoryStorage();
    seedDeviceA(storageA); // lacks mandarinAtlas & mandarinFeynman
    seedDeviceB(storageB); // adds mandarinAtlas & mandarinFeynman

    const preState = new Map<string, string | null>(
      [...SYNCABLE_STORAGE_KEYS, RECENT_POOL_STORAGE_KEY].map((k) => [k, storageA.getItem(k)]),
    );
    expect(preState.get(MANDARIN_VISUAL_ATLAS_STORAGE_KEY)).toBeNull();
    expect(preState.get(MANDARIN_FEYNMAN_STORAGE_KEY)).toBeNull();
    expect(hasSyncUndoSnapshot(sessionA)).toBe(false);

    const { code } = exportProgressSyncCode(storageB);
    const applyRes = applySyncImport(code, 'merge', storageA, sessionA);
    expect(applyRes.ok).toBe(true);
    expect(hasSyncUndoSnapshot(sessionA)).toBe(true);
    expect(sessionA.getItem(SYNC_UNDO_SESSION_KEY)).not.toBeNull();
    expect(storageA.getItem(SYNC_UNDO_SESSION_KEY)).toBeNull();
    expect(storageA.getItem(MANDARIN_VISUAL_ATLAS_STORAGE_KEY)).not.toBeNull();

    // Undo restores exact pre-import state including removing newly added keys
    const undone = undoLastSyncImport(storageA, sessionA);
    expect(undone).toBe(true);
    expect(hasSyncUndoSnapshot(sessionA)).toBe(false);
    expect(undoLastSyncImport(storageA, sessionA)).toBe(false);

    for (const [k, expectedVal] of preState.entries()) {
      expect(storageA.getItem(k), `Key ${k} mismatch after undo`).toBe(expectedVal);
    }
  });

  it('exports and re-imports .json backup files with standard timestamped filename', () => {
    const storageA = new MemoryStorage();
    seedDeviceA(storageA);

    const fixedDate = new Date(2026, 5, 15, 9, 7, 0); // 2026-06-15 09:07 local
    const backup = exportProgressBackupJson(storageA, fixedDate);
    expect(backup.filename).toBe('g1-learning-lab-backup-20260615-0907.json');
    expect(backup.summary.totalBadges).toBe(3);

    const parsed = parseSyncInput(backup.jsonText);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.sourceFormat).toBe('json');
      expect(parsed.envelope.keys[RECENT_POOL_STORAGE_KEY]).toBeUndefined();
    }

    const freshTarget = new MemoryStorage();
    const freshSession = new MemoryStorage();
    const applied = applySyncImport(backup.jsonText, 'merge', freshTarget, freshSession);
    expect(applied.ok).toBe(true);
    if (applied.ok) {
      expect(applied.sourceFormat).toBe('json');
      expect(applied.applied.totalBadges).toBe(3);
      expect(applied.applied.mockExamAttempts).toBe(2);
    }
  });
});
