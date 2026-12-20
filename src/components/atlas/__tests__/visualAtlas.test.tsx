import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../../App';
import {
  ALL_ATLAS_IDS,
  VISUAL_ATLAS_CATALOG,
  evaluateStickerPlacement,
  getNextVisualAtlasId,
  getVisualAtlasById,
  shuffleAtlasStickers,
} from '../visualAtlasEngine';
import {
  VISUAL_ATLAS_STORAGE_KEY,
  VISUAL_ATLAS_SCHEMA_VERSION,
  loadVisualAtlasProgress,
} from '../../../storage/visualAtlasStorage';
import { PROGRESS_STORAGE_KEY } from '../../../storage/progressStorage';
import { countChineseChars, stripZhuyinAnnotations } from '../../zhuyin/polyphoneDict';

const FORBIDDEN_UPPER_GRADE_TERMS = [
  '圓柱',
  '角柱',
  '角錐',
  '圓錐',
  '直角',
  '銳角',
  '鈍角',
  '周長',
  '平行',
  '直徑',
  '半徑',
  '圓心',
  '幾時幾分',
];

describe('Visual Memory Atlas (U6-U9): Pure Engine, Anti-Spoiler Puzzle & Isolated Storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('validates 4 atlases / 16 slots data integrity, short copy limits, and zero out-of-scope terms', () => {
    expect(VISUAL_ATLAS_CATALOG).toHaveLength(4);
    expect(ALL_ATLAS_IDS).toEqual([
      'math-u6-ten-frame-dino',
      'math-u7-shapes-gym',
      'math-u8-sub-compare',
      'math-u9-clock-station',
    ]);

    const seenSlotIds = new Set<string>();
    for (const atlas of VISUAL_ATLAS_CATALOG) {
      expect(atlas.slots).toHaveLength(4);
      for (const slot of atlas.slots) {
        expect(seenSlotIds.has(slot.id)).toBe(false);
        seenSlotIds.add(slot.id);

        // Sticker <= 7 chars; mnemonic <= 24 chars; spatial hint <= 24 chars
        expect(slot.stickerLabel.length, `Sticker too long: ${slot.stickerLabel}`).toBeLessThanOrEqual(7);
        expect(slot.mnemonic.length, `Mnemonic too long: ${slot.mnemonic}`).toBeLessThanOrEqual(24);
        expect(countChineseChars(slot.mnemonic)).toBeLessThanOrEqual(24);
        expect(slot.spatialHint.length, `Spatial hint too long: ${slot.spatialHint}`).toBeLessThanOrEqual(24);

        const combined = `${atlas.title} ${slot.stickerLabel} ${slot.mnemonic} ${slot.spatialHint}`;
        expect(combined).not.toContain('❌');
        for (const term of FORBIDDEN_UPPER_GRADE_TERMS) {
          expect(combined, `Forbidden term "${term}" in ${slot.id}`).not.toContain(term);
        }
      }
    }
    expect(seenSlotIds.size).toBe(16);

    // Next atlas cycling
    expect(getNextVisualAtlasId('math-u6-ten-frame-dino')).toBe('math-u7-shapes-gym');
    expect(getNextVisualAtlasId('math-u7-shapes-gym')).toBe('math-u8-sub-compare');
    expect(getNextVisualAtlasId('math-u8-sub-compare')).toBe('math-u9-clock-station');
    expect(getNextVisualAtlasId('math-u9-clock-station')).toBe('math-u6-ten-frame-dino');
  });

  it('passes 100-round anti-identity shuffle stress test for every atlas (400 runs + fallback)', () => {
    for (const atlas of VISUAL_ATLAS_CATALOG) {
      const canonicalOrder = atlas.slots.map((s) => s.id);
      for (let round = 0; round < 100; round += 1) {
        const shuffled = shuffleAtlasStickers(atlas.slots);
        expect(shuffled).toHaveLength(4);
        expect(new Set(shuffled.map((s) => s.id))).toEqual(new Set(canonicalOrder));
        expect(
          shuffled.map((s) => s.id),
          `Identity permutation returned on ${atlas.id} round ${round}`,
        ).not.toEqual(canonicalOrder);
      }

      // Deterministic RNG always returning 0.9999 (identity in Fisher-Yates) must still avoid identity
      const fallback = shuffleAtlasStickers(atlas.slots, () => 0.9999);
      expect(fallback.map((s) => s.id)).not.toEqual(canonicalOrder);
    }
  });

  it('evaluates placement accurately and returns gentle non-spoiler spatial hint on mismatch', () => {
    const atlas = getVisualAtlasById('math-u9-clock-station');
    const [slot0, , slot2] = atlas.slots;

    const wrong = evaluateStickerPlacement(atlas.id, slot0.id, slot2.id);
    expect(wrong.matched).toBe(false);
    expect(wrong.feedbackText).toBe(slot2.spatialHint);
    expect(wrong.feedbackText).not.toContain('❌');

    const right = evaluateStickerPlacement(atlas.id, slot2.id, slot2.id);
    expect(right.matched).toBe(true);
    expect(right.feedbackText).toContain(slot2.mnemonic);
  });

  it('enforces strict anti-spoiler in Puzzle mode across all 4 atlases until each slot is solved', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByTestId('enter-visual-atlas-button'));
    expect(screen.getByTestId('visual-atlas-hub')).toBeInTheDocument();

    for (const atlas of VISUAL_ATLAS_CATALOG) {
      await user.click(screen.getByTestId(`atlas-card-${atlas.id}`));
      expect(screen.getByTestId('visual-atlas-stage')).toHaveAttribute('data-atlas-id', atlas.id);

      // Switch to Puzzle mode
      await user.click(screen.getByTestId('atlas-mode-puzzle'));
      expect(screen.getByTestId('visual-atlas-stage')).toHaveAttribute('data-mode', 'puzzle');

      const svgStage = screen.getByTestId('atlas-svg-stage');
      const plainStageText = stripZhuyinAnnotations(svgStage.textContent ?? '');

      // STRICT ANTI-SPOILER: None of the 4 sticker labels or reveal tags appear on unsolved slots
      for (const slot of atlas.slots) {
        expect(
          plainStageText,
          `Spoiler label "${slot.stickerLabel}" leaked in puzzle stage of ${atlas.id}`,
        ).not.toContain(slot.stickerLabel);
        expect(
          screen.queryByTestId(`atlas-reveal-${slot.id}`),
          `Spoiler reveal graphic leaked for ${slot.id}`,
        ).not.toBeInTheDocument();
        expect(screen.getByTestId(`atlas-slot-empty-badge-${slot.id}`)).toBeInTheDocument();
      }

      // Solve the first slot and confirm ONLY that slot reveals while the other 3 stay hidden
      const firstSlot = atlas.slots[0];
      await user.click(screen.getByTestId(`atlas-sticker-${firstSlot.id}`));
      await user.click(screen.getByTestId(`atlas-slot-${firstSlot.id}`));

      expect(screen.getByTestId(`atlas-slot-solved-badge-${firstSlot.id}`)).toBeInTheDocument();
      expect(
        stripZhuyinAnnotations(screen.getByTestId(`atlas-slot-solved-badge-${firstSlot.id}`).textContent ?? ''),
      ).toContain(firstSlot.stickerLabel);

      for (const otherSlot of atlas.slots.slice(1)) {
        expect(screen.getByTestId(`atlas-slot-empty-badge-${otherSlot.id}`)).toBeInTheDocument();
        expect(screen.queryByTestId(`atlas-reveal-${otherSlot.id}`)).not.toBeInTheDocument();
      }

      await user.click(screen.getByTestId('back-button'));
      expect(screen.getByTestId('visual-atlas-hub')).toBeInTheDocument();
    }
  });

  it('supports bidirectional single-tap placement, first-wrong amber hint, 4/4 completion, isolated storage key, and 0% impact on U6-U9 progress', async () => {
    // Seed existing U6–U9 main progress (6 / 20 badges)
    const seededMainPayload = JSON.stringify({
      schemaVersion: 1,
      units: {
        'math-1a-unit06-addition': {
          unlockedStages: [1, 2],
          stagePlayCounts: { 1: 2, 2: 1, 3: 0, 4: 0, 5: 0 },
          misconceptionCounts: {
            add_zero_trap: 1,
            add_used_sub: 0,
            ten_frame_count_error: 0,
            commutative_confusion: 0,
            make_ten_gap_error: 0,
          },
          lastPlayedAt: '2026-12-19T08:00:00.000Z',
        },
        'math-1a-unit07-shapes': {
          unlockedStages: [1],
          stagePlayCounts: { 1: 1, 2: 0, 3: 0, 4: 0, 5: 0 },
          misconceptionCounts: {
            roll_stack_mix: 0,
            stamp_face_error: 1,
            rotated_shape_trap: 0,
            collage_count_miss: 0,
            classify_rule_mix: 0,
          },
          lastPlayedAt: '2026-12-19T08:10:00.000Z',
        },
        'math-1a-unit08-subtraction': {
          unlockedStages: [1],
          stagePlayCounts: { 1: 1, 2: 0, 3: 0, 4: 0, 5: 0 },
          misconceptionCounts: {
            keyword_more_add: 1,
            sub_zero_trap: 0,
            wrong_op_add_sub: 0,
            count_off_by_one: 0,
            story_order_mix: 0,
          },
          lastPlayedAt: '2026-12-19T08:20:00.000Z',
        },
        'math-1a-unit09-clock': {
          unlockedStages: [1, 2],
          stagePlayCounts: { 1: 1, 2: 1, 3: 0, 4: 0, 5: 0 },
          misconceptionCounts: {
            hand_swap: 1,
            half_next_hour: 0,
            half_read_as_six: 0,
            period_mismatch: 0,
            order_reversed: 0,
          },
          lastPlayedAt: '2026-12-19T08:30:00.000Z',
        },
      },
    });
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, seededMainPayload);

    const user = userEvent.setup();
    render(<App />);

    // Home page shows main 6 / 20 badges AND active Visual Atlas 0 / 4
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('6 ∕ 20');
    expect(screen.getByTestId('home-visual-atlas-progress')).toHaveTextContent('0 ∕ 4');

    // Enter Visual Atlas Hub -> U9 Clock Atlas
    await user.click(screen.getByTestId('enter-visual-atlas-button'));
    expect(screen.getByTestId('atlas-hub-progress')).toHaveTextContent('0 ∕ 4');

    const u9Atlas = getVisualAtlasById('math-u9-clock-station');
    await user.click(screen.getByTestId(`atlas-card-${u9Atlas.id}`));

    // Study mode: click slot 3 and verify mnemonic card updates
    await user.click(screen.getByTestId(`atlas-slot-${u9Atlas.slots[2].id}`));
    expect(
      stripZhuyinAnnotations(screen.getByTestId('atlas-mnemonic-text').textContent ?? ''),
    ).toBe(u9Atlas.slots[2].mnemonic);

    // Switch to Puzzle mode
    await user.click(screen.getByTestId('atlas-mode-puzzle'));

    // First-wrong placement: tap sticker[2] -> tap slot[0] => amber spatial hint, zero red X
    await user.click(screen.getByTestId(`atlas-sticker-${u9Atlas.slots[2].id}`));
    await user.click(screen.getByTestId(`atlas-slot-${u9Atlas.slots[0].id}`));

    const amberHint = screen.getByTestId('gentle-amber-hint');
    expect(amberHint).toBeInTheDocument();
    expect(stripZhuyinAnnotations(amberHint.textContent ?? '')).toContain(u9Atlas.slots[2].spatialHint);
    expect(amberHint.textContent).not.toContain('❌');
    expect(screen.getByTestId(`atlas-slot-${u9Atlas.slots[0].id}`)).toHaveAttribute(
      'data-slot-solved',
      'false',
    );

    // Path A (sticker -> slot) for slots 0 & 1
    await user.click(screen.getByTestId(`atlas-sticker-${u9Atlas.slots[0].id}`));
    await user.click(screen.getByTestId(`atlas-slot-${u9Atlas.slots[0].id}`));
    await user.click(screen.getByTestId(`atlas-sticker-${u9Atlas.slots[1].id}`));
    await user.click(screen.getByTestId(`atlas-slot-${u9Atlas.slots[1].id}`));

    // Path B (slot -> sticker) for slots 2 & 3
    await user.click(screen.getByTestId(`atlas-slot-${u9Atlas.slots[2].id}`));
    await user.click(screen.getByTestId(`atlas-sticker-${u9Atlas.slots[2].id}`));
    await user.click(screen.getByTestId(`atlas-slot-${u9Atlas.slots[3].id}`));
    await user.click(screen.getByTestId(`atlas-sticker-${u9Atlas.slots[3].id}`));

    // Celebration controls visible
    expect(screen.getByTestId('atlas-puzzle-complete')).toBeInTheDocument();
    expect(screen.getByTestId('atlas-replay-puzzle-button')).toBeInTheDocument();
    expect(screen.getByTestId('atlas-next-button')).toBeInTheDocument();

    // Verify isolated localStorage persistence in g1_learning_lab_visual_atlas_v1
    const rawAtlas = window.localStorage.getItem(VISUAL_ATLAS_STORAGE_KEY);
    expect(rawAtlas).not.toBeNull();
    const parsedAtlas = loadVisualAtlasProgress();
    expect(parsedAtlas.schemaVersion).toBe(VISUAL_ATLAS_SCHEMA_VERSION);
    expect(parsedAtlas.cards['math-u9-clock-station'].puzzleCompleted).toBe(true);
    expect(parsedAtlas.cards['math-u9-clock-station'].puzzleCompletions).toBe(1);
    expect(parsedAtlas.cards['math-u9-clock-station'].exploredSlotIds).toContain(
      u9Atlas.slots[2].id,
    );

    // Verify 100% ZERO mutation of g1_learning_lab_progress_v1
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBe(seededMainPayload);

    // Click "換下一張圖" -> cycles U9 -> U6
    await user.click(screen.getByTestId('atlas-next-button'));
    expect(screen.getByTestId('visual-atlas-stage')).toHaveAttribute(
      'data-atlas-id',
      'math-u6-ten-frame-dino',
    );

    // Return to Hub -> Return to Home -> Verify 1 / 4 on Home and unchanged 6 / 20 main badges
    await user.click(screen.getByTestId('back-button'));
    expect(screen.getByTestId('atlas-hub-progress')).toHaveTextContent('1 ∕ 4');
    expect(screen.getByTestId('atlas-card-math-u9-clock-station')).toHaveAttribute(
      'data-completed',
      'true',
    );
    await user.click(screen.getByTestId('back-button'));
    expect(screen.getByTestId('home-visual-atlas-progress')).toHaveTextContent('1 ∕ 4');
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('6 ∕ 20');

    // Open Parent Notes -> verify plain-text atlas summary & clearing main progress does NOT wipe atlas key
    await user.click(screen.getByTestId('open-parent-notes-button'));
    const drawer = screen.getByTestId('parent-notes-drawer');
    expect(drawer).toHaveClass('font-parent-plain');
    expect(within(drawer).getByTestId('parent-atlas-summary')).toHaveTextContent(
      '考前 3 分鐘圖像圖鑑：1 / 4 張完成（拼圖 1 次）',
    );
    expect(within(drawer).getByTestId('parent-atlas-summary')).toHaveTextContent('U9 ✓');

    // Clear main progress via Parent Notes -> main badges become 0 / 20, atlas remains 1 / 4
    await user.click(within(drawer).getByTestId('clear-progress-button'));
    await user.click(within(drawer).getByTestId('confirm-clear-progress-button'));
    await user.click(within(drawer).getByTestId('close-parent-notes-button'));

    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('0 ∕ 20');
    expect(screen.getByTestId('home-visual-atlas-progress')).toHaveTextContent('1 ∕ 4');
    expect(loadVisualAtlasProgress().cards['math-u9-clock-station'].puzzleCompleted).toBe(true);
  });
});
