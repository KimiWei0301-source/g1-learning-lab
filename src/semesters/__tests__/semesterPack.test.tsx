import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../App';
import {
  SEMESTER_PACKS,
  getActiveSemesterPacks,
  getSemesterPack,
  getSemesterStorageKeys,
  resolveActiveSemesterId,
} from '../registry';
import {
  ACTIVE_SEMESTER_SCHEMA_VERSION,
  ACTIVE_SEMESTER_STORAGE_KEY,
  ALL_SEMESTER_STORAGE_SLOTS,
  DEFAULT_SEMESTER_ID,
  G1S1_LEGACY_STORAGE_KEYS,
  clearActiveSemesterPreference,
  loadActiveSemesterId,
  resolveSemesterStorageKey,
  saveActiveSemesterId,
} from '../semesterStorage';
import type { SemesterId } from '../types';
import {
  PROGRESS_STORAGE_KEY,
  clearProgress,
  loadProgress,
  recordStageCleared,
} from '../../storage/progressStorage';
import {
  VISUAL_ATLAS_STORAGE_KEY,
  recordAtlasPuzzleCompleted,
} from '../../storage/visualAtlasStorage';
import {
  FEYNMAN_STORAGE_KEY,
  recordFeynmanMissionCompleted,
} from '../../storage/feynmanStorage';
import {
  RECENT_POOL_STORAGE_KEY,
  clearRecentPool,
  pickWithCooldown,
} from '../../utils/recentQuestionPool';
import {
  MANDARIN_VISUAL_ATLAS_STORAGE_KEY,
  recordMandarinAtlasPuzzleCompleted,
} from '../../components/mandarinAtlas/mandarinVisualAtlasStorage';
import {
  MANDARIN_FEYNMAN_STORAGE_KEY,
  recordMandarinFeynmanMissionCompleted,
} from '../../components/mandarinFeynman/mandarinFeynmanStorage';
import {
  MOCK_EXAM_STORAGE_KEY,
  recordMockExamAttempt,
} from '../../components/mockExam/mockExamStorage';

const SEMESTERS_DIR = path.resolve(__dirname, '..');

describe('Pluggable G1-G3 SemesterPack Architecture (g1s1-g3s2)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearRecentPool();
    clearActiveSemesterPreference();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('keeps every file in src/semesters/ (excluding tests) 100% pure TypeScript with ZERO React imports', () => {
    const pureFiles = [
      path.join(SEMESTERS_DIR, 'types.ts'),
      path.join(SEMESTERS_DIR, 'semesterStorage.ts'),
      path.join(SEMESTERS_DIR, 'registry.ts'),
      path.join(SEMESTERS_DIR, 'packs/g1s1Pack.ts'),
      path.join(SEMESTERS_DIR, 'packs/g1s2Pack.ts'),
      path.join(SEMESTERS_DIR, 'packs/g2g3RoadmapPacks.ts'),
    ];
    for (const filePath of pureFiles) {
      const source = fs.readFileSync(filePath, 'utf-8');
      expect(source, `React import leaked into ${filePath}`).not.toMatch(/from\s+['"]react['"]/);
    }
  });

  it('registers all 6 semesters (g1s1-g3s2) with 108-curriculum subjects and bopomofoPolicy transition roadmap', () => {
    expect(SEMESTER_PACKS.map((p) => p.id)).toEqual([
      'g1s1',
      'g1s2',
      'g2s1',
      'g2s2',
      'g3s1',
      'g3s2',
    ]);
    expect(SEMESTER_PACKS.map((p) => p.shortLabel)).toEqual([
      '一上',
      '一下',
      '二上',
      '二下',
      '三上',
      '三下',
    ]);

    const activePacks = getActiveSemesterPacks();
    expect(activePacks.map((p) => p.id)).toEqual(['g1s1']);

    const g1s1 = getSemesterPack('g1s1');
    expect(g1s1.grade).toBe(1);
    expect(g1s1.term).toBe(1);
    expect(g1s1.fullLabel).toBe('一年級上學期');
    expect(g1s1.status).toBe('active');
    expect(g1s1.bopomofoPolicy).toBe('always');
    expect(g1s1.summaryBadges).toEqual(['數學＋國語', '60 徽章', '雙科模擬考']);

    const g1s1Math = g1s1.subjects.find((s) => s.id === 'math');
    const g1s1Mandarin = g1s1.subjects.find((s) => s.id === 'mandarin');
    const g1s1Life = g1s1.subjects.find((s) => s.id === 'life');
    expect(g1s1Math?.enabled).toBe(true);
    expect(g1s1Math?.unitIds).toHaveLength(5);
    expect(g1s1Math?.atlasCount).toBe(4);
    expect(g1s1Math?.feynmanCount).toBe(8);
    expect(g1s1Math?.mockExamEnabled).toBe(true);
    expect(g1s1Mandarin?.enabled).toBe(true);
    expect(g1s1Mandarin?.unitIds).toHaveLength(7);
    expect(g1s1Mandarin?.atlasCount).toBe(4);
    expect(g1s1Mandarin?.feynmanCount).toBe(8);
    expect(g1s1Mandarin?.mockExamEnabled).toBe(true);
    expect(g1s1Life?.enabled).toBe(false);

    const g1s2 = getSemesterPack('g1s2');
    expect(g1s2.status).toBe('coming-soon');
    expect(g1s2.bopomofoPolicy).toBe('always');
    expect(g1s2.subjects.map((s) => s.id)).toEqual(['math', 'mandarin', 'life']);
    expect(g1s2.subjects.every((s) => !s.enabled && s.unitIds.length === 0)).toBe(true);

    for (const id of ['g2s1', 'g2s2'] as const) {
      const pack = getSemesterPack(id);
      expect(pack.grade).toBe(2);
      expect(pack.status).toBe('coming-soon');
      expect(pack.bopomofoPolicy).toBe('toggleable');
      expect(pack.subjects.map((s) => s.id)).toEqual(['math', 'mandarin', 'life']);
    }

    for (const id of ['g3s1', 'g3s2'] as const) {
      const pack = getSemesterPack(id);
      expect(pack.grade).toBe(3);
      expect(pack.status).toBe('coming-soon');
      expect(pack.bopomofoPolicy).toBe('toggleable');
      expect(pack.subjects.map((s) => s.id)).toEqual([
        'math',
        'mandarin',
        'science',
        'social',
        'english',
      ]);
    }
  });

  it('preserves all 7 existing g1s1 localStorage keys 100% byte-for-byte with ZERO migration', () => {
    expect(resolveSemesterStorageKey('g1s1', 'progress')).toBe(PROGRESS_STORAGE_KEY);
    expect(resolveSemesterStorageKey('g1s1', 'mathAtlas')).toBe(VISUAL_ATLAS_STORAGE_KEY);
    expect(resolveSemesterStorageKey('g1s1', 'mathFeynman')).toBe(FEYNMAN_STORAGE_KEY);
    expect(resolveSemesterStorageKey('g1s1', 'recentPool')).toBe(RECENT_POOL_STORAGE_KEY);
    expect(resolveSemesterStorageKey('g1s1', 'mandarinAtlas')).toBe(
      MANDARIN_VISUAL_ATLAS_STORAGE_KEY,
    );
    expect(resolveSemesterStorageKey('g1s1', 'mandarinFeynman')).toBe(
      MANDARIN_FEYNMAN_STORAGE_KEY,
    );
    expect(resolveSemesterStorageKey('g1s1', 'mockExam')).toBe(MOCK_EXAM_STORAGE_KEY);

    expect(getSemesterStorageKeys('g1s1')).toEqual(G1S1_LEGACY_STORAGE_KEYS);
    expect(ACTIVE_SEMESTER_STORAGE_KEY).toBe('g1_learning_lab_active_semester_v1');
    expect(ACTIVE_SEMESTER_SCHEMA_VERSION).toBe(1);
  });

  it('guarantees ZERO collisions across all 43 localStorage keys (6 semesters x 7 slots + 1 active preference key)', () => {
    const allKeys: string[] = [ACTIVE_SEMESTER_STORAGE_KEY];
    const legacyKeySet = new Set(Object.values(G1S1_LEGACY_STORAGE_KEYS));

    for (const pack of SEMESTER_PACKS) {
      const keysForSemester = getSemesterStorageKeys(pack.id);
      for (const slot of ALL_SEMESTER_STORAGE_SLOTS) {
        const resolved = resolveSemesterStorageKey(pack.id, slot);
        expect(keysForSemester[slot]).toBe(resolved);
        if (pack.id !== 'g1s1') {
          expect(resolved).toBe(`g1_learning_lab_${pack.id}_${slot}_v1`);
          expect(legacyKeySet.has(resolved)).toBe(false);
          expect(resolved).not.toBe(ACTIVE_SEMESTER_STORAGE_KEY);
        }
        allKeys.push(resolved);
      }
    }

    expect(allKeys).toHaveLength(43);
    expect(new Set(allKeys).size).toBe(43);
  });

  it('safely falls back to g1s1 for unknown, coming-soon, malformed JSON, wrong schemaVersion, and storage exceptions', () => {
    expect(resolveActiveSemesterId(undefined)).toBe(DEFAULT_SEMESTER_ID);
    expect(resolveActiveSemesterId(null)).toBe(DEFAULT_SEMESTER_ID);
    expect(resolveActiveSemesterId(123)).toBe(DEFAULT_SEMESTER_ID);
    expect(resolveActiveSemesterId('g4s1')).toBe(DEFAULT_SEMESTER_ID);
    expect(resolveActiveSemesterId('unknown')).toBe(DEFAULT_SEMESTER_ID);
    expect(resolveActiveSemesterId('g1s1')).toBe('g1s1');

    // All coming-soon packs safely fall back to g1s1
    for (const comingSoonId of ['g1s2', 'g2s1', 'g2s2', 'g3s1', 'g3s2'] as const) {
      expect(resolveActiveSemesterId(comingSoonId)).toBe('g1s1');
      expect(saveActiveSemesterId(comingSoonId)).toBe('g1s1');
      expect(loadActiveSemesterId()).toBe('g1s1');
    }

    // Corrupted JSON
    window.localStorage.setItem(ACTIVE_SEMESTER_STORAGE_KEY, '{not-valid-json');
    expect(loadActiveSemesterId()).toBe('g1s1');

    // Wrong schemaVersion
    window.localStorage.setItem(
      ACTIVE_SEMESTER_STORAGE_KEY,
      JSON.stringify({ schemaVersion: 99, activeSemesterId: 'g1s1', updatedAt: null }),
    );
    expect(loadActiveSemesterId()).toBe('g1s1');

    // Coming-soon stored manually by external mutation
    window.localStorage.setItem(
      ACTIVE_SEMESTER_STORAGE_KEY,
      JSON.stringify({ schemaVersion: 1, activeSemesterId: 'g1s2', updatedAt: null }),
    );
    expect(loadActiveSemesterId()).toBe('g1s1');

    // Graceful in-memory fallback when localStorage throws QuotaExceededError / SecurityError
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });
    expect(saveActiveSemesterId('g1s1')).toBe('g1s1');
    expect(loadActiveSemesterId()).toBe('g1s1');

    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });
    expect(loadActiveSemesterId()).toBe('g1s1');
  });

  it('enforces complete 8-key localStorage isolation across progress, 4 extensions, cooldown pool, mock exam, and active semester', () => {
    // Seed all 8 isolated keys
    recordStageCleared('math-1a-unit06-addition', 1);
    recordAtlasPuzzleCompleted('math-u6-ten-frame-dino');
    recordFeynmanMissionCompleted('math-u6-add-zero');
    pickWithCooldown('test-pool-iso', ['q1', 'q2', 'q3'], 2, (x) => x, () => 0.1);
    recordMandarinAtlasPuzzleCompleted('mandarin-atlas-lookalikes');
    recordMandarinFeynmanMissionCompleted('mandarin-feynman-he-sound');
    recordMockExamAttempt('math', 7, 95, 'u6');
    saveActiveSemesterId('g1s1');

    const eightKeys = [
      PROGRESS_STORAGE_KEY,
      VISUAL_ATLAS_STORAGE_KEY,
      FEYNMAN_STORAGE_KEY,
      RECENT_POOL_STORAGE_KEY,
      MANDARIN_VISUAL_ATLAS_STORAGE_KEY,
      MANDARIN_FEYNMAN_STORAGE_KEY,
      MOCK_EXAM_STORAGE_KEY,
      ACTIVE_SEMESTER_STORAGE_KEY,
    ];
    expect(new Set(eightKeys).size).toBe(8);
    for (const key of eightKeys) {
      expect(window.localStorage.getItem(key), `Missing seeded key ${key}`).not.toBeNull();
    }

    const beforeSnapshots = Object.fromEntries(
      eightKeys.map((k) => [k, window.localStorage.getItem(k)]),
    );

    // Clearing active semester key touches ONLY the 8th key
    clearActiveSemesterPreference();
    expect(window.localStorage.getItem(ACTIVE_SEMESTER_STORAGE_KEY)).toBeNull();
    for (const key of eightKeys.slice(0, 7)) {
      expect(window.localStorage.getItem(key)).toBe(beforeSnapshots[key]);
    }

    // Re-seed 8th key, then clear mainline progress -> leaves all other 7 keys untouched
    saveActiveSemesterId('g1s1');
    const activeSnapshot = window.localStorage.getItem(ACTIVE_SEMESTER_STORAGE_KEY);
    clearProgress();
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem(ACTIVE_SEMESTER_STORAGE_KEY)).toBe(activeSnapshot);
    for (const key of eightKeys.slice(1, 7)) {
      expect(window.localStorage.getItem(key)).toBe(beforeSnapshots[key]);
    }
  });

  it('opens 2x3 SemesterPickerModal from top pill, gently previews g1s2/g3s1 without mutating g1s1 progress, and shows semester info in ParentNotesDrawer', async () => {
    const user = userEvent.setup();

    // Pre-populate g1s1 progress to verify zero mutation while previewing coming-soon semesters
    recordStageCleared('math-1a-unit09-clock', 2);
    const legacyProgressBefore = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    expect(legacyProgressBefore).not.toBeNull();

    render(<App />);

    // Home top header contains inline 一上 ▾ semester pill
    const homePage = screen.getByTestId('home-page');
    expect(homePage).toHaveAttribute('data-active-semester', 'g1s1');
    const trigger = screen.getByTestId('semester-picker-trigger');
    expect(trigger).toHaveTextContent('一上');
    expect(trigger).toHaveTextContent('▾');

    // Open 2x3 SemesterPickerModal
    await user.click(trigger);
    const modal = screen.getByTestId('semester-picker-modal');
    expect(modal).toBeInTheDocument();
    expect(modal).toHaveAttribute('data-active-semester', 'g1s1');
    expect(modal).toHaveAttribute('data-preview-semester', 'g1s1');
    expect(within(modal).getByTestId('semester-picker-title')).toHaveTextContent(
      '小一～小三注音學習館',
    );

    // All 6 cards render in the 2x3 grid
    for (const id of ['g1s1', 'g1s2', 'g2s1', 'g2s2', 'g3s1', 'g3s2'] as SemesterId[]) {
      expect(within(modal).getByTestId(`semester-card-${id}`)).toBeInTheDocument();
    }
    expect(within(modal).getByTestId('semester-card-g1s1')).toHaveTextContent('使用中');
    expect(within(modal).getByTestId('semester-card-g1s1')).toHaveTextContent('60 徽章');
    expect(within(modal).getByTestId('semester-card-g1s2')).toHaveTextContent('即將推出');

    // Click 一下 (g1s2): stays in modal & HomePage, displays gentle preview, ZERO mutation to g1s1 progress
    await user.click(within(modal).getByTestId('semester-card-g1s2'));
    expect(screen.getByTestId('semester-picker-modal')).toHaveAttribute(
      'data-preview-semester',
      'g1s2',
    );
    expect(screen.getByTestId('home-page')).toHaveAttribute('data-active-semester', 'g1s1');
    const previewPanel = screen.getByTestId('semester-preview-panel');
    expect(previewPanel).toHaveTextContent('一年級下學期');
    expect(previewPanel).toHaveTextContent('南一數學');
    expect(previewPanel).toHaveTextContent('翰林國語');
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBe(legacyProgressBefore);
    expect(loadProgress().units['math-1a-unit09-clock'].unlockedStages).toEqual([2]);

    // Click 三上 (g3s1): displays 5 subjects & bopomofo toggleable hint
    await user.click(within(modal).getByTestId('semester-card-g3s1'));
    expect(screen.getByTestId('semester-preview-panel')).toHaveTextContent('自然');
    expect(screen.getByTestId('semester-preview-panel')).toHaveTextContent('社會');
    expect(screen.getByTestId('semester-preview-panel')).toHaveTextContent('英語');
    expect(screen.getByTestId('semester-preview-panel')).toHaveTextContent('未來支援注音開關');

    // Click 一上 (g1s1): retains active g1s1, persists 8th key, and closes modal
    await user.click(within(modal).getByTestId('semester-card-g1s1'));
    expect(screen.queryByTestId('semester-picker-modal')).not.toBeInTheDocument();
    expect(screen.getByTestId('home-page')).toHaveAttribute('data-active-semester', 'g1s1');
    const savedPrefRaw = window.localStorage.getItem(ACTIVE_SEMESTER_STORAGE_KEY);
    expect(savedPrefRaw).not.toBeNull();
    expect(JSON.parse(savedPrefRaw!).activeSemesterId).toBe('g1s1');

    // Open ParentNotesDrawer: plain Chinese semester banner renders & clear progress keeps 8th key intact
    await user.click(screen.getByTestId('open-parent-notes-button'));
    const drawer = screen.getByTestId('parent-notes-drawer');
    const banner = within(drawer).getByTestId('parent-semester-banner');
    expect(banner).toHaveTextContent('一年級上學期（g1s1）');
    expect(banner).toHaveTextContent('小一～小三注音版多學期架構已就緒');

    await user.click(within(drawer).getByTestId('clear-progress-button'));
    await user.click(within(drawer).getByTestId('confirm-clear-progress-button'));
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem(ACTIVE_SEMESTER_STORAGE_KEY)).toBe(savedPrefRaw);
  });
});
