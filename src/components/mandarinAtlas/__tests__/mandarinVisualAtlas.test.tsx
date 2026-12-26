import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../../App';
import {
  ALL_MANDARIN_ATLAS_IDS,
  MANDARIN_VISUAL_ATLAS_CATALOG,
  evaluateMandarinStickerPlacement,
  getMandarinVisualAtlasById,
  getNextMandarinVisualAtlasId,
  shuffleMandarinAtlasStickers,
} from '../mandarinVisualAtlasEngine';
import {
  MANDARIN_VISUAL_ATLAS_SCHEMA_VERSION,
  MANDARIN_VISUAL_ATLAS_STORAGE_KEY,
  loadMandarinVisualAtlasProgress,
} from '../mandarinVisualAtlasStorage';
import { PROGRESS_STORAGE_KEY } from '../../../storage/progressStorage';
import { VISUAL_ATLAS_STORAGE_KEY } from '../../../storage/visualAtlasStorage';
import { FEYNMAN_STORAGE_KEY } from '../../../storage/feynmanStorage';
import { RECENT_POOL_STORAGE_KEY } from '../../../utils/recentQuestionPool';
import { countChineseChars, stripZhuyinAnnotations } from '../../zhuyin/polyphoneDict';

const FORBIDDEN_MANDARIN_OUT_OF_SCOPE_TERMS = [
  '動詞',
  '名詞',
  '形容詞',
  '副詞',
  '助詞',
  '連詞',
  '譬喻',
  '擬人',
  '排比',
  '類疊',
  '回文',
  '疊字',
  '聲母',
  '韻母',
  '前鼻',
  '後鼻',
  '複句',
  '倒敘',
  '多音字',
  '量詞',
  '疑問詞',
  '設問',
  '修辭',
  '代詞',
  '對偶',
  '語氣助詞',
  '狀聲詞',
  '亮著的',
];

describe('Mandarin Visual Memory Atlas (Hanlin 1A L1-L7): Pure Engine, SVG Anti-Spoiler & 5-Key Isolation', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('validates 4 atlases / 16 slots data integrity, strict length caps, and zero Grade-1 out-of-scope Mandarin terms', () => {
    expect(MANDARIN_VISUAL_ATLAS_CATALOG).toHaveLength(4);
    expect(ALL_MANDARIN_ATLAS_IDS).toEqual([
      'mandarin-atlas-lookalikes',
      'mandarin-atlas-radicals',
      'mandarin-atlas-tones',
      'mandarin-atlas-sentences',
    ]);

    const seenSlotIds = new Set<string>();
    for (const atlas of MANDARIN_VISUAL_ATLAS_CATALOG) {
      expect(atlas.slots).toHaveLength(4);
      for (const slot of atlas.slots) {
        expect(seenSlotIds.has(slot.id)).toBe(false);
        seenSlotIds.add(slot.id);

        expect(slot.stickerLabel.length, `Sticker > 7 chars: ${slot.stickerLabel}`).toBeLessThanOrEqual(7);
        expect(slot.mnemonic.length, `Mnemonic > 24 chars: ${slot.mnemonic}`).toBeLessThanOrEqual(24);
        expect(countChineseChars(slot.mnemonic)).toBeLessThanOrEqual(24);
        expect(slot.spatialHint.length, `Hint > 24 chars: ${slot.spatialHint}`).toBeLessThanOrEqual(24);

        const combined = `${atlas.title} ${slot.stickerLabel} ${slot.mnemonic} ${slot.spatialHint}`;
        expect(combined).not.toContain('❌');
        for (const term of FORBIDDEN_MANDARIN_OUT_OF_SCOPE_TERMS) {
          expect(combined, `Forbidden out-of-scope term "${term}" in ${slot.id}`).not.toContain(term);
        }
      }
    }
    expect(seenSlotIds.size).toBe(16);

    expect(getNextMandarinVisualAtlasId('mandarin-atlas-lookalikes')).toBe('mandarin-atlas-radicals');
    expect(getNextMandarinVisualAtlasId('mandarin-atlas-radicals')).toBe('mandarin-atlas-tones');
    expect(getNextMandarinVisualAtlasId('mandarin-atlas-tones')).toBe('mandarin-atlas-sentences');
    expect(getNextMandarinVisualAtlasId('mandarin-atlas-sentences')).toBe('mandarin-atlas-lookalikes');
  });

  it('passes 100-round anti-identity shuffle stress test for all 4 Mandarin atlases (400 runs + fallback)', () => {
    for (const atlas of MANDARIN_VISUAL_ATLAS_CATALOG) {
      const canonicalOrder = atlas.slots.map((s) => s.id);
      for (let round = 0; round < 100; round += 1) {
        const shuffled = shuffleMandarinAtlasStickers(atlas.slots);
        expect(shuffled).toHaveLength(4);
        expect(new Set(shuffled.map((s) => s.id))).toEqual(new Set(canonicalOrder));
        expect(
          shuffled.map((s) => s.id),
          `Identity permutation returned on ${atlas.id} round ${round}`,
        ).not.toEqual(canonicalOrder);
      }

      const fallback = shuffleMandarinAtlasStickers(atlas.slots, () => 0.9999);
      expect(fallback.map((s) => s.id)).not.toEqual(canonicalOrder);
    }
  });

  it('evaluates sticker placement accurately and returns non-spoiler spatial hint on mismatch', () => {
    const atlas = getMandarinVisualAtlasById('mandarin-atlas-tones');
    const [slot0, , slot2] = atlas.slots;

    const wrong = evaluateMandarinStickerPlacement(atlas.id, slot0.id, slot2.id);
    expect(wrong.matched).toBe(false);
    expect(wrong.feedbackText).toBe(slot2.spatialHint);
    expect(wrong.feedbackText).not.toContain('❌');

    const right = evaluateMandarinStickerPlacement(atlas.id, slot2.id, slot2.id);
    expect(right.matched).toBe(true);
    expect(right.feedbackText).toContain(slot2.mnemonic);
  });

  it('enforces STRICT ZERO SVG <text> anti-spoiler on unsolved puzzle slots across all 4 Mandarin atlases', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Switch to Mandarin tab on Home -> verify Subject-Aware extension bar
    await user.click(screen.getByTestId('subject-tab-mandarin'));
    expect(screen.getByTestId('mandarin-extensions-row')).toBeInTheDocument();
    expect(screen.getByTestId('home-mandarin-atlas-progress')).toHaveTextContent('0 ∕ 4');
    expect(screen.getByTestId('extension-slot-mandarin-feynman-lab')).toHaveTextContent('0 ∕ 8');

    // Enter Mandarin Visual Atlas Hub
    await user.click(screen.getByTestId('enter-mandarin-atlas-button'));
    expect(screen.getByTestId('mandarin-visual-atlas-hub')).toBeInTheDocument();

    for (const atlas of MANDARIN_VISUAL_ATLAS_CATALOG) {
      await user.click(screen.getByTestId(`mandarin-atlas-card-${atlas.id}`));
      expect(screen.getByTestId('mandarin-visual-atlas-stage')).toHaveAttribute('data-atlas-id', atlas.id);

      // Switch to Puzzle mode
      await user.click(screen.getByTestId('mandarin-atlas-mode-puzzle'));
      expect(screen.getByTestId('mandarin-visual-atlas-stage')).toHaveAttribute('data-mode', 'puzzle');

      const svgStage = screen.getByTestId('mandarin-atlas-svg-stage');
      const svgEl = screen.getByTestId(`mandarin-atlas-svg-${atlas.id}`);

      // IRON ANTI-SPOILER GATE: ZERO <text> inside SVG when all 4 slots are unsolved!
      expect(
        svgEl.querySelectorAll('text').length,
        `Unexpected SVG <text> found in unsolved puzzle mode of ${atlas.id}`,
      ).toBe(0);

      const plainStageText = stripZhuyinAnnotations(svgStage.textContent ?? '');
      for (const slot of atlas.slots) {
        expect(
          plainStageText,
          `Spoiler label "${slot.stickerLabel}" leaked in puzzle stage of ${atlas.id}`,
        ).not.toContain(slot.stickerLabel);
        expect(
          screen.queryByTestId(`mandarin-atlas-reveal-${slot.id}`),
          `Reveal tile leaked for unsolved ${slot.id}`,
        ).not.toBeInTheDocument();
        expect(screen.getByTestId(`mandarin-atlas-slot-empty-badge-${slot.id}`)).toBeInTheDocument();
      }

      // Solve slot[0] -> confirm ONLY slot[0] dynamically reveals while slots 1..3 stay completely hidden
      const firstSlot = atlas.slots[0];
      await user.click(screen.getByTestId(`mandarin-atlas-sticker-${firstSlot.id}`));
      await user.click(screen.getByTestId(`mandarin-atlas-slot-${firstSlot.id}`));

      expect(screen.getByTestId(`mandarin-atlas-reveal-${firstSlot.id}`)).toBeInTheDocument();
      expect(
        stripZhuyinAnnotations(
          screen.getByTestId(`mandarin-atlas-slot-solved-badge-${firstSlot.id}`).textContent ?? '',
        ),
      ).toContain(firstSlot.stickerLabel);

      for (const otherSlot of atlas.slots.slice(1)) {
        expect(screen.getByTestId(`mandarin-atlas-slot-empty-badge-${otherSlot.id}`)).toBeInTheDocument();
        expect(screen.queryByTestId(`mandarin-atlas-reveal-${otherSlot.id}`)).not.toBeInTheDocument();
      }

      await user.click(screen.getByTestId('back-button'));
      expect(screen.getByTestId('mandarin-visual-atlas-hub')).toBeInTheDocument();
    }
  });

  it('supports bidirectional single-tap placement, first-wrong amber hint, 4/4 completion, isolated 5th localStorage key, and 0% mutation of all 4 existing keys', async () => {
    // Seed ALL 4 existing localStorage keys before touching Mandarin Visual Atlas
    const seededMainProgress = JSON.stringify({
      schemaVersion: 1,
      units: {
        'math-1a-unit06-addition': {
          unlockedStages: [1, 2],
          stagePlayCounts: { 1: 1, 2: 1, 3: 0, 4: 0, 5: 0 },
          misconceptionCounts: {},
          lastPlayedAt: '2026-12-20T08:00:00.000Z',
        },
        'mandarin-1a-lesson01-walk': {
          unlockedStages: [1, 2, 3],
          stagePlayCounts: { 1: 2, 2: 1, 3: 1, 4: 0, 5: 0 },
          misconceptionCounts: {},
          lastPlayedAt: '2026-12-22T08:00:00.000Z',
        },
      },
    });
    const seededMathAtlas = JSON.stringify({
      schemaVersion: 1,
      cards: {
        'math-u6-ten-frame-dino': {
          exploredSlotIds: ['u6-top-five'],
          puzzleCompleted: true,
          puzzleCompletions: 2,
          lastVisitedAt: '2026-12-20T09:00:00.000Z',
        },
      },
    });
    const seededFeynman = JSON.stringify({
      schemaVersion: 1,
      missions: {
        'math-u9-half-next-hour': {
          completed: true,
          completions: 1,
          lastCompletedAt: '2026-12-20T09:30:00.000Z',
        },
      },
    });
    const seededRecentPool = JSON.stringify({
      schemaVersion: 1,
      buckets: {
        'mandarin-l01-s1': ['左', '右'],
      },
    });

    window.localStorage.setItem(PROGRESS_STORAGE_KEY, seededMainProgress);
    window.localStorage.setItem(VISUAL_ATLAS_STORAGE_KEY, seededMathAtlas);
    window.localStorage.setItem(FEYNMAN_STORAGE_KEY, seededFeynman);
    window.localStorage.setItem(RECENT_POOL_STORAGE_KEY, seededRecentPool);

    const user = userEvent.setup();
    render(<App />);

    // Math tab untouched (2 / 20 badges, 1 / 4 Math Atlas, 1 / 8 Feynman)
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('2 ∕ 20');
    expect(screen.getByTestId('home-visual-atlas-progress')).toHaveTextContent('1 ∕ 4');
    expect(screen.getByTestId('home-feynman-progress')).toHaveTextContent('1 ∕ 8');

    // Switch to Mandarin tab -> 3 / 35 badges & 0 / 4 Mandarin Atlas
    await user.click(screen.getByTestId('subject-tab-mandarin'));
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('3 ∕ 35');
    expect(screen.getByTestId('home-mandarin-atlas-progress')).toHaveTextContent('0 ∕ 4');

    // Enter Mandarin Visual Atlas Hub -> Sentences Atlas
    await user.click(screen.getByTestId('enter-mandarin-atlas-button'));
    expect(screen.getByTestId('mandarin-atlas-hub-progress')).toHaveTextContent('0 ∕ 4');

    const sentAtlas = getMandarinVisualAtlasById('mandarin-atlas-sentences');
    await user.click(screen.getByTestId(`mandarin-atlas-card-${sentAtlas.id}`));

    // Study mode: click slot[2] -> mnemonic updates
    await user.click(screen.getByTestId(`mandarin-atlas-slot-${sentAtlas.slots[2].id}`));
    expect(
      stripZhuyinAnnotations(screen.getByTestId('mandarin-atlas-mnemonic-text').textContent ?? ''),
    ).toBe(sentAtlas.slots[2].mnemonic);

    // Switch to Puzzle mode -> trigger first-wrong mismatch (sticker[1] -> slot[0])
    await user.click(screen.getByTestId('mandarin-atlas-mode-puzzle'));
    await user.click(screen.getByTestId(`mandarin-atlas-sticker-${sentAtlas.slots[1].id}`));
    await user.click(screen.getByTestId(`mandarin-atlas-slot-${sentAtlas.slots[0].id}`));

    const amberHint = screen.getByTestId('gentle-amber-hint');
    expect(amberHint).toBeInTheDocument();
    expect(stripZhuyinAnnotations(amberHint.textContent ?? '')).toContain(
      sentAtlas.slots[1].spatialHint,
    );
    expect(amberHint.textContent).not.toContain('❌');

    // Path A (sticker -> slot) for slots 0 & 1
    await user.click(screen.getByTestId(`mandarin-atlas-sticker-${sentAtlas.slots[0].id}`));
    await user.click(screen.getByTestId(`mandarin-atlas-slot-${sentAtlas.slots[0].id}`));
    await user.click(screen.getByTestId(`mandarin-atlas-sticker-${sentAtlas.slots[1].id}`));
    await user.click(screen.getByTestId(`mandarin-atlas-slot-${sentAtlas.slots[1].id}`));

    // Path B (slot -> sticker) for slots 2 & 3
    await user.click(screen.getByTestId(`mandarin-atlas-slot-${sentAtlas.slots[2].id}`));
    await user.click(screen.getByTestId(`mandarin-atlas-sticker-${sentAtlas.slots[2].id}`));
    await user.click(screen.getByTestId(`mandarin-atlas-slot-${sentAtlas.slots[3].id}`));
    await user.click(screen.getByTestId(`mandarin-atlas-sticker-${sentAtlas.slots[3].id}`));

    // 4/4 Celebration rendered
    expect(screen.getByTestId('mandarin-atlas-puzzle-complete')).toBeInTheDocument();
    expect(screen.getByTestId('mandarin-atlas-replay-puzzle-button')).toBeInTheDocument();
    expect(screen.getByTestId('mandarin-atlas-next-button')).toBeInTheDocument();

    // Verify isolated 5th localStorage key
    const rawMandarinAtlas = window.localStorage.getItem(MANDARIN_VISUAL_ATLAS_STORAGE_KEY);
    expect(rawMandarinAtlas).not.toBeNull();
    const parsedMandarinAtlas = loadMandarinVisualAtlasProgress();
    expect(parsedMandarinAtlas.schemaVersion).toBe(MANDARIN_VISUAL_ATLAS_SCHEMA_VERSION);
    expect(parsedMandarinAtlas.cards['mandarin-atlas-sentences'].puzzleCompleted).toBe(true);
    expect(parsedMandarinAtlas.cards['mandarin-atlas-sentences'].puzzleCompletions).toBe(1);
    expect(parsedMandarinAtlas.cards['mandarin-atlas-sentences'].exploredSlotIds).toContain(
      sentAtlas.slots[2].id,
    );

    // STRICT 100% ISOLATION: ALL 4 existing localStorage keys are byte-for-byte untouched!
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBe(seededMainProgress);
    expect(window.localStorage.getItem(VISUAL_ATLAS_STORAGE_KEY)).toBe(seededMathAtlas);
    expect(window.localStorage.getItem(FEYNMAN_STORAGE_KEY)).toBe(seededFeynman);
    expect(window.localStorage.getItem(RECENT_POOL_STORAGE_KEY)).toBe(seededRecentPool);

    // Click "換下一張圖" -> cycles sentences -> lookalikes
    await user.click(screen.getByTestId('mandarin-atlas-next-button'));
    expect(screen.getByTestId('mandarin-visual-atlas-stage')).toHaveAttribute(
      'data-atlas-id',
      'mandarin-atlas-lookalikes',
    );

    // Return to Hub -> Return to Home (stays on Mandarin tab!) -> verify 1 / 4
    await user.click(screen.getByTestId('back-button'));
    expect(screen.getByTestId('mandarin-atlas-hub-progress')).toHaveTextContent('1 ∕ 4');
    await user.click(screen.getByTestId('back-button'));
    expect(screen.getByTestId('home-page')).toHaveAttribute('data-active-subject', 'mandarin');
    expect(screen.getByTestId('home-mandarin-atlas-progress')).toHaveTextContent('1 ∕ 4');
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('3 ∕ 35');

    // Open ParentNotesDrawer -> opens on Mandarin tab with plain-Chinese summary & clear does NOT wipe Mandarin Atlas
    await user.click(screen.getByTestId('open-parent-notes-button'));
    const drawer = screen.getByTestId('parent-notes-drawer');
    expect(drawer).toHaveClass('font-parent-plain');
    expect(drawer).toHaveAttribute('data-parent-subject', 'mandarin');
    expect(within(drawer).getByTestId('parent-mandarin-atlas-summary')).toHaveTextContent(
      '國語圖像記憶圖鑑：1 / 4 張完成（拼圖 1 次）',
    );
    expect(within(drawer).getByTestId('parent-mandarin-atlas-summary')).toHaveTextContent('標點 ✓');

    // Clear main progress via ParentNotes -> main Mandarin badges become 0 / 35, Mandarin Atlas stays 1 / 4!
    await user.click(within(drawer).getByTestId('clear-progress-button'));
    await user.click(within(drawer).getByTestId('confirm-clear-progress-button'));
    await user.click(within(drawer).getByTestId('close-parent-notes-button'));

    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('0 ∕ 35');
    expect(screen.getByTestId('home-mandarin-atlas-progress')).toHaveTextContent('1 ∕ 4');
    expect(loadMandarinVisualAtlasProgress().cards['mandarin-atlas-sentences'].puzzleCompleted).toBe(
      true,
    );
    expect(window.localStorage.getItem(VISUAL_ATLAS_STORAGE_KEY)).toBe(seededMathAtlas);
    expect(window.localStorage.getItem(FEYNMAN_STORAGE_KEY)).toBe(seededFeynman);
    expect(window.localStorage.getItem(RECENT_POOL_STORAGE_KEY)).toBe(seededRecentPool);
  });
});
