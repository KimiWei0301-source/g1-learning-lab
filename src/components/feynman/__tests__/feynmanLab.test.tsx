import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../../App';
import {
  ALL_FEYNMAN_IDS,
  FEYNMAN_MISSIONS,
  FEYNMAN_UNIT_FILTERS,
  evaluateFeynmanChoice,
  filterFeynmanMissions,
  getFeynmanMissionById,
  getNextFeynmanMissionId,
  shuffleFeynmanOptions,
} from '../feynmanEngine';
import {
  FEYNMAN_SCHEMA_VERSION,
  FEYNMAN_STORAGE_KEY,
  countCompletedFeynmanMissions,
  loadFeynmanProgress,
} from '../../../storage/feynmanStorage';
import { PROGRESS_STORAGE_KEY } from '../../../storage/progressStorage';
import {
  VISUAL_ATLAS_STORAGE_KEY,
  loadVisualAtlasProgress,
} from '../../../storage/visualAtlasStorage';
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

describe('StarFox Feynman Lab (U6-U9): Pure Engine, 3-Step Flow, Filters & Isolated Storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('validates all 8 U6-U9 missions (<=30 Hanzi, silly quote <=24, zero out-of-scope terms, zero red X)', () => {
    expect(FEYNMAN_MISSIONS).toHaveLength(8);
    expect(ALL_FEYNMAN_IDS).toHaveLength(8);
    expect(FEYNMAN_UNIT_FILTERS.map((f) => f.label)).toEqual([
      '全部 8',
      'U6 加法 2',
      'U7 形狀 2',
      'U8 減法 2',
      'U9 鐘錶 2',
    ]);

    expect(filterFeynmanMissions('all')).toHaveLength(8);
    expect(filterFeynmanMissions('U6')).toHaveLength(2);
    expect(filterFeynmanMissions('U7')).toHaveLength(2);
    expect(filterFeynmanMissions('U8')).toHaveLength(2);
    expect(filterFeynmanMissions('U9')).toHaveLength(2);

    const seenIds = new Set<string>();
    for (const mission of FEYNMAN_MISSIONS) {
      expect(seenIds.has(mission.id)).toBe(false);
      seenIds.add(mission.id);

      // Copy length bounds
      expect(
        countChineseChars(mission.starFoxSillyQuote),
        `Silly quote > 24 Hanzi: ${mission.starFoxSillyQuote}`,
      ).toBeLessThanOrEqual(24);
      expect(
        countChineseChars(mission.step2FoxQuote),
        `Step2 fox quote > 24 Hanzi: ${mission.step2FoxQuote}`,
      ).toBeLessThanOrEqual(24);
      expect(
        countChineseChars(mission.step3SpeakTask),
        `Step3 speak task > 30 Hanzi: ${mission.step3SpeakTask}`,
      ).toBeLessThanOrEqual(30);

      for (const [stepNum, opts] of [
        [1, mission.step1Options],
        [2, mission.step2Options],
      ] as const) {
        expect(opts).toHaveLength(2);
        const correctCount = opts.filter((o) => o.isCorrect).length;
        expect(correctCount, `${mission.id} step ${stepNum} must have exactly 1 correct choice`).toBe(
          1,
        );

        const correctOpt = opts.find((o) => o.isCorrect)!;
        const wrongOpt = opts.find((o) => !o.isCorrect)!;

        expect(countChineseChars(correctOpt.label)).toBeLessThanOrEqual(30);
        expect(countChineseChars(wrongOpt.label)).toBeLessThanOrEqual(30);
        expect(wrongOpt.amberHint, `Missing amberHint for ${wrongOpt.id}`).toBeTruthy();
        expect(countChineseChars(wrongOpt.amberHint!)).toBeLessThanOrEqual(30);
        // Non-spoiler check: wrong amber hint must not contain the exact correct option text
        expect(wrongOpt.amberHint!).not.toContain(correctOpt.label);

        const wrongEval = evaluateFeynmanChoice(mission.id, stepNum, wrongOpt.id);
        expect(wrongEval.isCorrect).toBe(false);
        expect(wrongEval.feedbackText).toBe(wrongOpt.amberHint);
        expect(wrongEval.feedbackText).not.toContain('❌');

        const rightEval = evaluateFeynmanChoice(mission.id, stepNum, correctOpt.id);
        expect(rightEval.isCorrect).toBe(true);
        expect(rightEval.feedbackText).not.toContain('❌');
      }

      const combined = [
        mission.cardTitle,
        mission.starFoxSillyQuote,
        mission.step2FoxQuote,
        mission.step3SpeakTask,
        mission.parentCheckPoint,
        ...mission.step1Options.flatMap((o) => [o.label, o.amberHint ?? '']),
        ...mission.step2Options.flatMap((o) => [o.label, o.amberHint ?? '']),
      ].join(' ');

      expect(combined).not.toContain('❌');
      for (const term of FORBIDDEN_UPPER_GRADE_TERMS) {
        expect(combined, `Forbidden term "${term}" in ${mission.id}`).not.toContain(term);
      }
    }

    // Cycling order covers all 8 missions and wraps back to first
    expect(getNextFeynmanMissionId('math-u6-add-zero')).toBe('math-u6-commutative');
    expect(getNextFeynmanMissionId('math-u9-long-hand-six')).toBe('math-u6-add-zero');
  });

  it('passes 100-round option shuffle stress test across all 8 missions without mutating source options', () => {
    for (const mission of FEYNMAN_MISSIONS) {
      for (const options of [mission.step1Options, mission.step2Options] as const) {
        const originalIds = options.map((o) => o.id);
        let sawNormal = false;
        let sawSwapped = false;

        for (let round = 0; round < 100; round += 1) {
          const shuffled = shuffleFeynmanOptions(options);
          expect(shuffled).toHaveLength(2);
          expect(new Set(shuffled.map((o) => o.id))).toEqual(new Set(originalIds));
          if (shuffled[0].id === originalIds[0]) sawNormal = true;
          if (shuffled[0].id === originalIds[1]) sawSwapped = true;
        }

        expect(sawNormal).toBe(true);
        expect(sawSwapped).toBe(true);
        // Deterministic boundary tests
        expect(shuffleFeynmanOptions(options, () => 0.1)[0].id).toBe(originalIds[1]);
        expect(shuffleFeynmanOptions(options, () => 0.9)[0].id).toBe(originalIds[0]);
        // Original array unchanged
        expect(options.map((o) => o.id)).toEqual(originalIds);
      }
    }
  });

  it('handles corrupted or outdated localStorage payloads cleanly in feynmanStorage', () => {
    window.localStorage.setItem(FEYNMAN_STORAGE_KEY, '{invalid-json');
    expect(countCompletedFeynmanMissions(loadFeynmanProgress())).toBe(0);

    window.localStorage.setItem(
      FEYNMAN_STORAGE_KEY,
      JSON.stringify({ schemaVersion: 99, missions: {} }),
    );
    expect(countCompletedFeynmanMissions(loadFeynmanProgress())).toBe(0);
  });

  it('switches 5 unit filter capsules cleanly between 4x2 all-8 grid and 2-card single-unit views', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByTestId('enter-feynman-lab-button'));
    expect(screen.getByTestId('feynman-hub')).toBeInTheDocument();

    const grid = screen.getByTestId('feynman-mission-grid');
    expect(grid).toHaveAttribute('data-layout', '4x2');
    expect(within(grid).getAllByRole('button')).toHaveLength(8);

    for (const unitCode of ['U6', 'U7', 'U8', 'U9'] as const) {
      await user.click(screen.getByTestId(`feynman-filter-${unitCode}`));
      expect(screen.getByTestId('feynman-hub')).toHaveAttribute('data-filter', unitCode);
      expect(screen.getByTestId('feynman-mission-grid')).toHaveAttribute('data-layout', '2x1');
      expect(within(screen.getByTestId('feynman-mission-grid')).getAllByRole('button')).toHaveLength(
        2,
      );
    }

    await user.click(screen.getByTestId('feynman-filter-all'));
    expect(screen.getByTestId('feynman-mission-grid')).toHaveAttribute('data-layout', '4x2');
    expect(within(screen.getByTestId('feynman-mission-grid')).getAllByRole('button')).toHaveLength(
      8,
    );
  });

  it('completes Step 1 -> Step 2 -> Step 3 with first-wrong amber hints, persists in isolated g1_learning_lab_feynman_v1, and has 0% impact on main U6-U9 & Visual Atlas keys', async () => {
    // Seed existing U6–U9 main progress (6 / 20 badges) AND Visual Atlas progress (1 / 4 completed)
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
          lastPlayedAt: '2026-12-20T08:00:00.000Z',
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
          lastPlayedAt: '2026-12-20T08:10:00.000Z',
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
          lastPlayedAt: '2026-12-20T08:20:00.000Z',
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
          lastPlayedAt: '2026-12-20T08:30:00.000Z',
        },
      },
    });
    const seededAtlasPayload = JSON.stringify({
      schemaVersion: 1,
      cards: {
        'math-u6-ten-frame-dino': {
          exploredSlotIds: ['u6-top-five'],
          puzzleCompleted: true,
          puzzleCompletions: 1,
          lastVisitedAt: '2026-12-20T09:00:00.000Z',
        },
      },
    });
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, seededMainPayload);
    window.localStorage.setItem(VISUAL_ATLAS_STORAGE_KEY, seededAtlasPayload);

    const user = userEvent.setup();
    render(<App />);

    // Home page shows 6 / 20 main badges, 1 / 4 Visual Atlas, and 0 / 8 Feynman Lab
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('6 ∕ 25');
    expect(screen.getByTestId('home-visual-atlas-progress')).toHaveTextContent('1 ∕ 4');
    expect(screen.getByTestId('home-feynman-progress')).toHaveTextContent('0 ∕ 8');

    // Enter Feynman Hub -> click U9 half-next-hour mission
    await user.click(screen.getByTestId('enter-feynman-lab-button'));
    expect(screen.getByTestId('feynman-hub-progress')).toHaveTextContent('0 ∕ 8');

    const mission = getFeynmanMissionById('math-u9-half-next-hour');
    await user.click(screen.getByTestId(`feynman-card-${mission.id}`));

    // Step 1: confused StarFox + silly quote
    const stage = screen.getByTestId('feynman-stage');
    expect(stage).toHaveAttribute('data-step', '1');
    expect(screen.getByTestId('starfox-mascot')).toHaveAttribute('data-mood', 'confused');
    expect(stripZhuyinAnnotations(screen.getByTestId('feynman-core-prompt').textContent ?? '')).toBe(
      mission.starFoxSillyQuote,
    );

    // Tap WRONG option first -> pre-selects without grading until confirming
    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();
    const step1WrongBtn = within(screen.getByTestId('feynman-options-grid'))
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-correct') === 'false')!;
    await user.click(step1WrongBtn);
    expect(step1WrongBtn).toHaveAttribute('data-selected', 'true');
    expect(screen.queryByTestId('gentle-amber-hint')).toBeNull();
    expect(screen.getByTestId('confirm-answer-button')).not.toBeDisabled();

    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-step', '1');
    expect(step1WrongBtn).toHaveAttribute('data-picked-wrong', 'true');
    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();
    const step1Hint = screen.getByTestId('gentle-amber-hint');
    expect(stripZhuyinAnnotations(step1Hint.textContent ?? '')).toContain(
      mission.step1Options[1].amberHint!,
    );
    expect(step1Hint.textContent).not.toContain('❌');

    // Select & confirm CORRECT option -> smoothly enters Step 2 (thinking StarFox)
    const step1RightBtn = within(screen.getByTestId('feynman-options-grid'))
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-correct') === 'true')!;
    await user.click(step1RightBtn);
    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-step', '1');
    await user.click(screen.getByTestId('confirm-answer-button'));

    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-step', '2');
    expect(screen.getByTestId('starfox-mascot')).toHaveAttribute('data-mood', 'thinking');
    expect(stripZhuyinAnnotations(screen.getByTestId('feynman-core-prompt').textContent ?? '')).toBe(
      mission.step2FoxQuote,
    );

    // Step 2: select & confirm WRONG option first -> stays on Step 2, amber hint, zero red X
    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();
    const step2WrongBtn = within(screen.getByTestId('feynman-options-grid'))
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-correct') === 'false')!;
    await user.click(step2WrongBtn);
    expect(screen.queryByTestId('gentle-amber-hint')).toBeNull();
    await user.click(screen.getByTestId('confirm-answer-button'));

    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-step', '2');
    expect(step2WrongBtn).toHaveAttribute('data-picked-wrong', 'true');
    const step2Hint = screen.getByTestId('gentle-amber-hint');
    expect(stripZhuyinAnnotations(step2Hint.textContent ?? '')).toContain(
      mission.step2Options[1].amberHint!,
    );
    expect(step2Hint.textContent).not.toContain('❌');

    // Select & confirm CORRECT Step 2 option -> smoothly enters Step 3 (celebrate StarFox + 15s speaking task)
    const step2RightBtn = within(screen.getByTestId('feynman-options-grid'))
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-correct') === 'true')!;
    await user.click(step2RightBtn);
    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-step', '2');
    await user.click(screen.getByTestId('confirm-answer-button'));

    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-step', '3');
    expect(screen.getByTestId('starfox-mascot')).toHaveAttribute('data-mood', 'celebrate');
    expect(screen.getByTestId('feynman-step3-card')).toBeInTheDocument();
    expect(stripZhuyinAnnotations(screen.getByTestId('feynman-core-prompt').textContent ?? '')).toBe(
      mission.step3SpeakTask,
    );

    // Click "我教會星狐和爸媽了！" -> earns golden teacher star & persists in isolated key
    await user.click(screen.getByTestId('feynman-complete-button'));
    expect(screen.getByTestId('feynman-star-earned')).toBeInTheDocument();
    expect(screen.getByTestId('feynman-next-mission-button')).toBeInTheDocument();
    expect(screen.getByTestId('feynman-back-hub-button')).toBeInTheDocument();

    // Verify isolated localStorage key g1_learning_lab_feynman_v1
    const rawFeynman = window.localStorage.getItem(FEYNMAN_STORAGE_KEY);
    expect(rawFeynman).not.toBeNull();
    const parsedFeynman = loadFeynmanProgress();
    expect(parsedFeynman.schemaVersion).toBe(FEYNMAN_SCHEMA_VERSION);
    expect(parsedFeynman.missions['math-u9-half-next-hour'].completed).toBe(true);
    expect(parsedFeynman.missions['math-u9-half-next-hour'].completions).toBe(1);

    // Verify 100% ZERO mutation of main U6–U9 key and Visual Atlas key
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBe(seededMainPayload);
    expect(window.localStorage.getItem(VISUAL_ATLAS_STORAGE_KEY)).toBe(seededAtlasPayload);

    // Click "換下一題教星狐" -> cycles to math-u9-long-hand-six
    await user.click(screen.getByTestId('feynman-next-mission-button'));
    expect(screen.getByTestId('feynman-stage')).toHaveAttribute(
      'data-mission-id',
      'math-u9-long-hand-six',
    );
    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-step', '1');

    // Open Parent Notes directly from U9 Feynman mission -> auto-focuses U9, plain Chinese, shows 1 ∕ 8 and U9 15s checkpoints
    await user.click(screen.getByTestId('open-parent-notes-button'));
    const drawer = screen.getByTestId('parent-notes-drawer');
    expect(drawer).toHaveClass('font-parent-plain');
    expect(within(drawer).getByTestId('parent-feynman-summary')).toHaveTextContent(
      '星狐費曼特訓室：1 ∕ 8 題完成（教學 1 次）',
    );
    expect(within(drawer).getByTestId('parent-feynman-summary')).toHaveTextContent('U9 1/2');
    expect(
      within(drawer).getByTestId('parent-feynman-checkpoint-math-u9-half-next-hour'),
    ).toHaveTextContent(mission.parentCheckPoint);

    // Click "一鍵清除紀錄" in Parent Notes -> clears ONLY main progress, keeps BOTH Visual Atlas & Feynman Lab intact
    await user.click(within(drawer).getByTestId('clear-progress-button'));
    await user.click(within(drawer).getByTestId('confirm-clear-progress-button'));
    await user.click(within(drawer).getByTestId('close-parent-notes-button'));

    // Return to Hub -> verify 1 / 8 & completed card -> Return to Home -> verify 0 / 20 main, 1 / 4 atlas, 1 / 8 feynman
    await user.click(screen.getByTestId('back-button'));
    expect(screen.getByTestId('feynman-hub-progress')).toHaveTextContent('1 ∕ 8');
    expect(screen.getByTestId('feynman-card-math-u9-half-next-hour')).toHaveAttribute(
      'data-completed',
      'true',
    );
    await user.click(screen.getByTestId('back-button'));
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('0 ∕ 25');
    expect(screen.getByTestId('home-visual-atlas-progress')).toHaveTextContent('1 ∕ 4');
    expect(screen.getByTestId('home-feynman-progress')).toHaveTextContent('1 ∕ 8');
    expect(loadVisualAtlasProgress().cards['math-u6-ten-frame-dino'].puzzleCompleted).toBe(true);
    expect(loadFeynmanProgress().missions['math-u9-half-next-hour'].completed).toBe(true);
  });
});
