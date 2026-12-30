import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../../App';
import { ParentSyncPanel } from '../ParentSyncPanel';
import {
  PROGRESS_STORAGE_KEY,
  createEmptyProgress,
  loadProgress,
  recordStageCleared,
} from '../../../storage/progressStorage';
import {
  VISUAL_ATLAS_STORAGE_KEY,
  createEmptyVisualAtlasProgress,
} from '../../../storage/visualAtlasStorage';
import {
  FEYNMAN_STORAGE_KEY,
  createEmptyFeynmanProgress,
} from '../../../storage/feynmanStorage';
import {
  MOCK_EXAM_STORAGE_KEY,
  createEmptyMockExamProgress,
} from '../../../components/mockExam/mockExamStorage';
import {
  RECENT_POOL_STORAGE_KEY,
  clearRecentPool,
} from '../../../utils/recentQuestionPool';
import {
  SYNC_UNDO_SESSION_KEY,
  exportProgressBackupJson,
  exportProgressSyncCode,
} from '../../../utils/progressSync';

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
}

function buildRemoteSyncPayload(): { code: string; jsonText: string } {
  const remote = new MemoryStorage();
  const progress = createEmptyProgress();
  progress.units['math-1a-unit06-addition'].unlockedStages = [1, 2, 3];
  progress.units['math-1a-unit06-addition'].stagePlayCounts[1] = 2;
  progress.units['math-1a-unit09-clock'].unlockedStages = [1, 2];
  progress.units['mandarin-1a-lesson01-walk'].unlockedStages = [1];
  remote.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));

  const atlas = createEmptyVisualAtlasProgress();
  atlas.cards['math-u6-ten-frame-dino'] = {
    exploredSlotIds: ['u6-combine', 'u6-add-zero', 'u6-make-ten'],
    puzzleCompleted: true,
    puzzleCompletions: 1,
    lastVisitedAt: '2026-06-10T08:00:00.000Z',
  };
  remote.setItem(VISUAL_ATLAS_STORAGE_KEY, JSON.stringify(atlas));

  const feynman = createEmptyFeynmanProgress();
  feynman.missions['math-u6-add-zero'] = {
    completed: true,
    completions: 1,
    lastTaughtAt: '2026-06-10T08:05:00.000Z',
  };
  remote.setItem(FEYNMAN_STORAGE_KEY, JSON.stringify(feynman));

  const mock = createEmptyMockExamProgress();
  mock.math = {
    attemptCount: 1,
    bestScore: 8,
    lastScore: 8,
    lastElapsedSec: 88,
    lastWeakBucketKey: null,
    lastTakenAt: '2026-06-10T08:10:00.000Z',
  };
  remote.setItem(MOCK_EXAM_STORAGE_KEY, JSON.stringify(mock));

  return {
    code: exportProgressSyncCode(remote).code,
    jsonText: exportProgressBackupJson(remote).jsonText,
  };
}

describe('ParentSyncPanel & App Live Reload Integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    clearRecentPool();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('generates a G1SYNC1 sync code, copies via clipboard, and falls back to readonly input when clipboard is unavailable', async () => {
    const user = userEvent.setup();
    recordStageCleared('math-1a-unit06-addition', 1);

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<ParentSyncPanel />);
    expect(screen.getByTestId('parent-sync-panel')).toHaveClass('font-parent-plain');

    await user.click(screen.getByTestId('sync-export-code-button'));
    expect(writeText).toHaveBeenCalledTimes(1);
    const copiedCode = writeText.mock.calls[0][0] as string;
    expect(copiedCode.startsWith('G1SYNC1.')).toBe(true);
    expect(screen.getByTestId('sync-export-feedback')).toHaveTextContent('已複製！');

    // Clipboard failure fallback renders selectable readonly input
    writeText.mockRejectedValueOnce(new Error('Permission denied'));
    await user.click(screen.getByTestId('sync-export-code-button'));
    const fallbackInput = screen.getByTestId('sync-export-fallback-input') as HTMLInputElement;
    expect(fallbackInput.readOnly).toBe(true);
    expect(fallbackInput.value.startsWith('G1SYNC1.')).toBe(true);
  });

  it('displays friendly validation messages for empty input, G4SYNC1 cross-site code, and tampered checksum', async () => {
    const user = userEvent.setup();
    render(<ParentSyncPanel />);

    // Empty input
    await user.click(screen.getByTestId('sync-preview-button'));
    expect(screen.getByTestId('sync-import-error')).toHaveTextContent('請先貼上同步碼');

    // G4SYNC1 sister-site guard
    const textarea = screen.getByTestId('sync-import-textarea');
    await user.type(textarea, 'G4SYNC1.AABBCCDD.eJzLSM3JyQcAAf8BFA');
    await user.click(screen.getByTestId('sync-preview-button'));
    expect(screen.getByTestId('sync-import-error')).toHaveTextContent('四年級以上網站');
    expect(screen.queryByTestId('sync-dry-run-preview')).not.toBeInTheDocument();

    // Tampered checksum
    const { code } = buildRemoteSyncPayload();
    const parts = code.split('.');
    const badCode = `${parts[0]}.${parts[1][0] === '0' ? '1' : '0'}${parts[1].slice(1)}.${parts[2]}`;
    fireEvent.change(textarea, { target: { value: badCode } });
    await user.click(screen.getByTestId('sync-preview-button'));
    expect(screen.getByTestId('sync-import-error')).toHaveTextContent('驗證失敗');
  });

  it('shows read-only dry-run preview without mutating storage, applies merge with instant App reload, and rolls back cleanly on 1-Step Undo', async () => {
    const user = userEvent.setup();

    // Local device starts with 1 math badge (U7 stage 1) and a local recentPool
    recordStageCleared('math-1a-unit07-shapes', 1);
    const localRecentSentinel = JSON.stringify({ keepMe: ['local-only'] });
    window.localStorage.setItem(RECENT_POOL_STORAGE_KEY, localRecentSentinel);
    const progressBefore = window.localStorage.getItem(PROGRESS_STORAGE_KEY);

    const { code: remoteCode } = buildRemoteSyncPayload(); // adds U6 [1,2,3], U9 [1,2], L1 [1] + atlas + feynman + mock

    render(<App />);

    // HomePage initially shows 1 / 25 Math badges
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('1 ∕ 25');

    // Open ParentNotesDrawer -> switch to "跨裝置同步與離線" tab
    await user.click(screen.getByTestId('open-parent-notes-button'));
    const drawer = screen.getByTestId('parent-notes-drawer');
    await user.click(within(drawer).getByTestId('parent-subject-sync'));
    expect(within(drawer).getByTestId('parent-sync-panel')).toBeInTheDocument();

    // Paste valid G1SYNC1 code and click Preview
    fireEvent.change(within(drawer).getByTestId('sync-import-textarea'), {
      target: { value: remoteCode },
    });
    await user.click(within(drawer).getByTestId('sync-preview-button'));

    // Dry-run preview renders accurately AND localStorage has NOT been mutated yet
    const previewCard = within(drawer).getByTestId('sync-dry-run-preview');
    expect(previewCard).toHaveTextContent('1 ➔ 7'); // 1 local (U7) + 6 remote (U6*3, U9*2, L1*1)
    expect(within(drawer).getByTestId('sync-preview-summary-text')).toHaveTextContent('+6 枚徽章');
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBe(progressBefore);
    expect(window.sessionStorage.getItem(SYNC_UNDO_SESSION_KEY)).toBeNull();

    // Confirm apply -> immediately reloads App state (HomePage + ParentNotesDrawer header & subject tabs)
    await user.click(within(drawer).getByTestId('sync-confirm-apply-button'));
    expect(within(drawer).getByTestId('sync-apply-feedback')).toHaveTextContent('已完成智慧合併');
    expect(within(drawer).getByTestId('sync-undo-banner')).toBeInTheDocument();
    expect(within(drawer).getByTestId('parent-subject-math')).toHaveTextContent('6 / 25');
    expect(within(drawer).getByTestId('parent-subject-mandarin')).toHaveTextContent('1 / 35');
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('6 ∕ 25');

    // Undo snapshot lives strictly in sessionStorage (0 new localStorage keys) & recentPool untouched
    expect(window.sessionStorage.getItem(SYNC_UNDO_SESSION_KEY)).not.toBeNull();
    expect(window.localStorage.getItem(SYNC_UNDO_SESSION_KEY)).toBeNull();
    expect(window.localStorage.getItem(RECENT_POOL_STORAGE_KEY)).toBe(localRecentSentinel);

    // Click "復原剛剛的匯入" -> rolls back storage AND immediately refreshes UI back to 1 / 25
    await user.click(within(drawer).getByTestId('sync-undo-button'));
    expect(within(drawer).queryByTestId('sync-undo-banner')).not.toBeInTheDocument();
    expect(within(drawer).getByTestId('parent-subject-math')).toHaveTextContent('1 / 25');
    expect(within(drawer).getByTestId('parent-subject-mandarin')).toHaveTextContent('0 / 35');
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('1 ∕ 25');
    expect(loadProgress().units['math-1a-unit07-shapes'].unlockedStages).toEqual([1]);
    expect(loadProgress().units['math-1a-unit06-addition'].unlockedStages).toEqual([]);
    expect(window.localStorage.getItem(RECENT_POOL_STORAGE_KEY)).toBe(localRecentSentinel);
  });

  it('supports .json backup file import preview and triggers onProgressSynced callback on apply', async () => {
    const user = userEvent.setup();
    const onProgressSynced = vi.fn();
    const { jsonText } = buildRemoteSyncPayload();

    render(<ParentSyncPanel onProgressSynced={onProgressSynced} />);

    const fileInput = screen.getByTestId('sync-import-file-input') as HTMLInputElement;
    const mockFile = {
      name: 'g1-learning-lab-backup-20260610-0815.json',
      type: 'application/json',
      text: vi.fn().mockResolvedValue(jsonText),
    };
    fireEvent.change(fileInput, { target: { files: [mockFile] } });

    const preview = await screen.findByTestId('sync-dry-run-preview');
    expect(preview).toHaveTextContent('0 ➔ 6');

    await user.click(screen.getByTestId('sync-confirm-apply-button'));
    expect(onProgressSynced).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('sync-undo-button')).toBeInTheDocument();
  });
});
