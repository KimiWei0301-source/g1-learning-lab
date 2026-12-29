import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../../App';
import { PROGRESS_STORAGE_KEY } from '../../../storage/progressStorage';
import { VISUAL_ATLAS_STORAGE_KEY } from '../../../storage/visualAtlasStorage';
import { FEYNMAN_STORAGE_KEY } from '../../../storage/feynmanStorage';
import { UNIT_REGISTRY } from '../../../registry/unitRegistry';

const MANDARIN_BADGE_CAPACITY = UNIT_REGISTRY.filter((u) => u.subject === 'mandarin').reduce(
  (sum, u) => sum + u.stages.length,
  0,
);

describe('Mandarin 1A Lesson 6 《秋千》: Full 5-stage flow, Word Family Puzzle, Cloud Swing Stage, PR #9 equal brightness, Math/L1-L5/Atlas/Feynman isolation, and 6-tab Parent Notes', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('completes L6 5/5 filling 2x3 slot 6 beside L1-L5 (6/30 -> 11/30), verifies Word Family Puzzle + Cloud Swing + PR #9 equal brightness, preserves all existing storage 100%, and verifies Parent Notes L6 tab (11 chars)', async () => {
    // Seed existing Math U6-U9 (6 / 20), Mandarin L1 (2/5) + L2 (1/5) + L3 (1/5) + L4 (1/5) + L5 (1/5), Visual Atlas (1/4), Feynman Lab (1/8)
    window.localStorage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        schemaVersion: 1,
        units: {
          'math-1a-unit06-addition': {
            unlockedStages: [1, 2],
            stagePlayCounts: { 1: 2, 2: 1, 3: 0, 4: 0, 5: 0 },
            misconceptionCounts: { add_zero_trap: 1 },
            lastPlayedAt: '2026-12-20T08:00:00.000Z',
          },
          'math-1a-unit07-shapes': {
            unlockedStages: [1],
            stagePlayCounts: { 1: 1, 2: 0, 3: 0, 4: 0, 5: 0 },
            misconceptionCounts: { stamp_face_error: 1 },
            lastPlayedAt: '2026-12-20T08:10:00.000Z',
          },
          'math-1a-unit08-subtraction': {
            unlockedStages: [1],
            stagePlayCounts: { 1: 1, 2: 0, 3: 0, 4: 0, 5: 0 },
            misconceptionCounts: { keyword_more_add: 1 },
            lastPlayedAt: '2026-12-20T08:20:00.000Z',
          },
          'math-1a-unit09-clock': {
            unlockedStages: [1, 2],
            stagePlayCounts: { 1: 1, 2: 1, 3: 0, 4: 0, 5: 0 },
            misconceptionCounts: { hand_swap: 1 },
            lastPlayedAt: '2026-12-20T08:30:00.000Z',
          },
          'mandarin-1a-lesson01-walk': {
            unlockedStages: [1, 2],
            stagePlayCounts: { 1: 1, 2: 1, 3: 0, 4: 0, 5: 0 },
            misconceptionCounts: { left_right_radical_swap: 1 },
            lastPlayedAt: '2026-12-20T10:00:00.000Z',
          },
          'mandarin-1a-lesson02-wind': {
            unlockedStages: [1],
            stagePlayCounts: { 1: 1, 2: 0, 3: 0, 4: 0, 5: 0 },
            misconceptionCounts: { l02_neutral_tone_mix: 1 },
            lastPlayedAt: '2026-12-20T11:00:00.000Z',
          },
          'mandarin-1a-lesson03-train': {
            unlockedStages: [1],
            stagePlayCounts: { 1: 1, 2: 0, 3: 0, 4: 0, 5: 0 },
            misconceptionCounts: { l03_pictograph_shape_mix: 1 },
            lastPlayedAt: '2026-12-21T12:00:00.000Z',
          },
          'mandarin-1a-lesson04-ask': {
            unlockedStages: [1],
            stagePlayCounts: { 1: 1, 2: 0, 3: 0, 4: 0, 5: 0 },
            misconceptionCounts: { l04_lookalike_stroke_mix: 1 },
            lastPlayedAt: '2026-12-22T12:00:00.000Z',
          },
          'mandarin-1a-lesson05-slide': {
            unlockedStages: [1],
            stagePlayCounts: { 1: 1, 2: 0, 3: 0, 4: 0, 5: 0 },
            misconceptionCounts: { l05_radical_structure_mix: 1 },
            lastPlayedAt: '2026-12-22T20:00:00.000Z',
          },
        },
      }),
    );

    const seededAtlas = JSON.stringify({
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
    window.localStorage.setItem(VISUAL_ATLAS_STORAGE_KEY, seededAtlas);
    window.localStorage.setItem(FEYNMAN_STORAGE_KEY, seededFeynman);

    const user = userEvent.setup();
    const { container } = render(<App />);

    // Math tab keeps 6 ∕ 25
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('6 ∕ 25');

    // Switch to Mandarin tab -> 6 ∕ 30 (dynamic) with full 2x3 (6 single-<button> cards)
    await user.click(screen.getByTestId('subject-tab-mandarin'));
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent(
      `6 ∕ ${MANDARIN_BADGE_CAPACITY}`,
    );
    expect(screen.getByTestId('enter-mandarin-l01-button')).toBeInTheDocument();
    expect(screen.getByTestId('enter-mandarin-l02-button')).toBeInTheDocument();
    expect(screen.getByTestId('enter-mandarin-l03-button')).toBeInTheDocument();
    expect(screen.getByTestId('enter-mandarin-l04-button')).toBeInTheDocument();
    expect(screen.getByTestId('enter-mandarin-l05-button')).toBeInTheDocument();
    expect(screen.getByTestId('enter-mandarin-l06-button')).toBeInTheDocument();
    expect(screen.getByTestId('mandarin-l06-card-progress')).toHaveTextContent('0 ∕ 5');
    expect(container.querySelectorAll('button button').length).toBe(0);

    // Enter L6 Lobby
    await user.click(screen.getByTestId('enter-mandarin-l06-button'));
    expect(screen.getByTestId('unit-lobby-page')).toBeInTheDocument();

    // ---------- Stage 1: 【秋千微風認字站】 ----------
    await user.click(screen.getByTestId('lobby-stage-1'));
    expect(screen.getByTestId('m1l6-stage-1-view')).toBeInTheDocument();
    for (let q = 0; q < 4; q += 1) {
      const targetChar = screen.getByTestId('m1l6-stage-1-view').getAttribute('data-target-char')!;
      const plainHanzi = screen.getByTestId('stage1-target-hanzi');
      expect(plainHanzi).toHaveClass('font-parent-plain');
      expect(plainHanzi).toHaveAttribute('data-anti-spoiler', 'plain-hanzi');
      if (q === 0) {
        const wrongBtn = container.querySelector<HTMLButtonElement>('button[data-correct="false"]')!;
        await user.click(wrongBtn);
        expect(screen.queryByTestId('gentle-amber-hint')).toBeNull();
        expect(screen.getByTestId('confirm-answer-button')).toBeEnabled();
        await user.click(screen.getByTestId('confirm-answer-button'));
        const hintEl = screen.getByTestId('gentle-amber-hint');
        expect(hintEl).toBeInTheDocument();
        expect(hintEl.textContent).not.toContain(targetChar);
      }
      const correctBtn = container.querySelector<HTMLButtonElement>('button[data-correct="true"]')!;
      await user.click(correctBtn);
      await user.click(screen.getByTestId('confirm-answer-button'));
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // ---------- Stage 2: 【字族會意拼圖板】 ----------
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('m1l6-stage-2-view')).toBeInTheDocument();
    for (let q = 0; q < 4; q += 1) {
      const stage2 = screen.getByTestId('m1l6-stage-2-view');
      const answerChar = stage2.getAttribute('data-target-char')!;
      // Mystery ? visible pre-solve; answerChar NEVER leaked inside the puzzle clue well
      expect(screen.getByTestId('puzzle-mystery-box')).toBeInTheDocument();
      expect(screen.getByTestId('puzzle-clue-well').textContent).not.toContain(answerChar);
      // All 3 choice buttons must use plain font anti-spoiler
      const plainButtons = stage2.querySelectorAll(
        'button .font-parent-plain[data-anti-spoiler="plain-hanzi"]',
      );
      expect(plainButtons).toHaveLength(3);

      if (q === 0) {
        const wrongBtn = container.querySelector<HTMLButtonElement>('button[data-correct="false"]')!;
        await user.click(wrongBtn);
        await user.click(screen.getByTestId('confirm-answer-button'));
        const hintEl = screen.getByTestId('gentle-amber-hint');
        expect(hintEl).toBeInTheDocument();
        expect(hintEl.textContent).not.toContain(answerChar);
      }

      const correctBtn = container.querySelector<HTMLButtonElement>('button[data-correct="true"]')!;
      await user.click(correctBtn);
      await user.click(screen.getByTestId('confirm-answer-button'));
      // Post-solve: golden-teal reveal appears with answerChar
      expect(screen.getByTestId('puzzle-revealed-hanzi')).toHaveTextContent(answerChar);
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // ---------- Stage 3: 【雲朵秋千高低配】 ----------
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('m1l6-stage-3-view')).toBeInTheDocument();
    for (let q = 0; q < 4; q += 1) {
      expect(screen.getByTestId('cloud-swing-stage')).toHaveAttribute('data-solved', 'false');
      if (q === 0) {
        const wrongBtn = container.querySelector<HTMLButtonElement>('button[data-correct="false"]')!;
        await user.click(wrongBtn);
        await user.click(screen.getByTestId('confirm-answer-button'));
        expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
      }
      const correctBtn = container.querySelector<HTMLButtonElement>('button[data-correct="true"]')!;
      await user.click(correctBtn);
      await user.click(screen.getByTestId('confirm-answer-button'));
      expect(screen.getByTestId('cloud-swing-stage')).toHaveAttribute('data-solved', 'true');
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // ---------- Stage 4: 【「一下子」句型機】 ----------
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('m1l6-stage-4-view')).toBeInTheDocument();
    for (let q = 0; q < 4; q += 1) {
      const kind = screen.getByTestId('m1l6-stage-4-view').getAttribute('data-question-kind');
      if (kind === 'pattern-fill') {
        if (q === 0) {
          const wrongBtn = container.querySelector<HTMLButtonElement>('button[data-correct="false"]')!;
          await user.click(wrongBtn);
          await user.click(screen.getByTestId('confirm-answer-button'));
          expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
        }
        const correctBtn = container.querySelector<HTMLButtonElement>('button[data-correct="true"]')!;
        await user.click(correctBtn);
        await user.click(screen.getByTestId('confirm-answer-button'));
      } else {
        // Click-to-place & click-slot-to-return + wrong order amber hint
        await user.click(screen.getByTestId('sent-card-2'));
        await user.click(screen.getByTestId('sent-card-1'));
        await user.click(screen.getByTestId('sent-card-0'));
        await user.click(screen.getByTestId('sentence-submit-button'));
        expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();

        await user.click(screen.getByTestId('sent-slot-0'));
        await user.click(screen.getByTestId('sent-slot-1'));
        await user.click(screen.getByTestId('sent-slot-2'));

        await user.click(screen.getByTestId('sent-card-0'));
        await user.click(screen.getByTestId('sent-card-1'));
        await user.click(screen.getByTestId('sent-card-2'));
        await user.click(screen.getByTestId('sentence-submit-button'));
      }
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // ---------- Stage 5: 【秋千思維挑戰室】 (PR #9 Equal Brightness Verified) ----------
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('m1l6-stage-5-view')).toBeInTheDocument();

    // Game 1: Two-Question Guess -> ask Q1 & Q2 -> verify ALL 4 cards stay enabled & equally bright (PR #9)
    expect(screen.getByTestId('two-question-guess-game')).toBeInTheDocument();
    await user.click(screen.getByTestId('two-q-ask-0'));
    await user.click(screen.getByTestId('two-q-ask-1'));

    const guessCandidates = screen
      .getAllByRole('button')
      .filter((b) => (b.getAttribute('data-testid') ?? '').startsWith('two-q-candidate-'));
    expect(guessCandidates).toHaveLength(4);
    for (const card of guessCandidates) {
      expect(card).not.toBeDisabled();
      expect(card).not.toHaveAttribute('data-eliminated');
    }
    expect(new Set(guessCandidates.map((c) => c.className)).size).toBe(1);
    expect(screen.getByTestId('two-question-guess-game').textContent).not.toContain('亮著的');

    // Pick wrong candidate -> confirm -> gentle amber hint -> all 4 cards remain enabled & un-eliminated -> pick target -> confirm
    await user.click(guessCandidates.find((b) => b.getAttribute('data-correct') === 'false')!);
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
    expect(screen.getByTestId('gentle-amber-hint').textContent).not.toContain('亮著的');
    for (const card of guessCandidates) {
      expect(card).not.toBeDisabled();
      expect(card).not.toHaveAttribute('data-eliminated');
    }
    await user.click(guessCandidates.find((b) => b.getAttribute('data-correct') === 'true')!);
    await user.click(screen.getByTestId('confirm-answer-button'));
    await user.click(screen.getByTestId('next-question-button'));

    // Game 2: Silly Assistant Court
    expect(screen.getByTestId('silly-assistant-court-game')).toBeInTheDocument();
    const truthfulCard = container.querySelector<HTMLButtonElement>('button[data-is-silly="false"]')!;
    await user.click(truthfulCard);
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
    const sillyCard = container.querySelector<HTMLButtonElement>('button[data-is-silly="true"]')!;
    await user.click(sillyCard);
    await user.click(screen.getByTestId('confirm-answer-button'));
    await user.click(screen.getByTestId('next-question-button'));

    // Game 3: Three-Step Chronological Order
    expect(screen.getByTestId('three-step-order-game')).toBeInTheDocument();
    await user.click(screen.getByTestId('order-card-2'));
    await user.click(screen.getByTestId('order-card-1'));
    await user.click(screen.getByTestId('order-card-0'));
    await user.click(screen.getByTestId('order-submit-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();

    await user.click(screen.getByTestId('order-slot-0'));
    await user.click(screen.getByTestId('order-slot-1'));
    await user.click(screen.getByTestId('order-slot-2'));

    await user.click(screen.getByTestId('order-card-0'));
    await user.click(screen.getByTestId('order-card-1'));
    await user.click(screen.getByTestId('order-card-2'));
    await user.click(screen.getByTestId('order-submit-button'));
    await user.click(screen.getByTestId('next-question-button'));

    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // Return to Lobby -> Home -> verify Mandarin total badges upgraded 6/30 -> 11/30
    await user.click(screen.getByTestId('back-to-lobby-after-clear'));
    await user.click(screen.getByTestId('back-button'));
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent(
      `11 ∕ ${MANDARIN_BADGE_CAPACITY}`,
    );
    expect(screen.getByTestId('mandarin-l06-card-progress')).toHaveTextContent('5 ∕ 5');

    // Open Parent Notes Drawer -> Mandarin -> L6 秋千 -> verify 11 Hanzi, plain font, 5/5 badges
    await user.click(screen.getByTestId('open-parent-notes-button'));
    const drawer = screen.getByTestId('parent-notes-drawer');
    expect(drawer).toHaveClass('font-parent-plain');
    await user.click(within(drawer).getByTestId('parent-subject-mandarin'));
    await user.click(within(drawer).getByTestId('parent-tab-mandarin-1a-lesson06-swing'));
    const sheet = within(drawer).getByTestId('parent-mandarin-cheatsheet');
    expect(sheet).toHaveTextContent('本課 11 生字');
    expect(sheet).toHaveTextContent('翰林國語一上 L6《秋千》');
    expect(within(drawer).getByTestId('parent-unit-badges')).toHaveTextContent('5 / 5');
    await user.click(within(drawer).getByTestId('close-parent-notes-button'));

    // Verify 100% isolation of Math U6-U9, Mandarin L1-L5, Visual Atlas, and Feynman Lab storage
    const saved = JSON.parse(window.localStorage.getItem(PROGRESS_STORAGE_KEY)!);
    expect(saved.units['math-1a-unit06-addition'].unlockedStages).toEqual([1, 2]);
    expect(saved.units['math-1a-unit07-shapes'].unlockedStages).toEqual([1]);
    expect(saved.units['math-1a-unit08-subtraction'].unlockedStages).toEqual([1]);
    expect(saved.units['math-1a-unit09-clock'].unlockedStages).toEqual([1, 2]);
    expect(saved.units['mandarin-1a-lesson01-walk'].unlockedStages).toEqual([1, 2]);
    expect(saved.units['mandarin-1a-lesson02-wind'].unlockedStages).toEqual([1]);
    expect(saved.units['mandarin-1a-lesson03-train'].unlockedStages).toEqual([1]);
    expect(saved.units['mandarin-1a-lesson04-ask'].unlockedStages).toEqual([1]);
    expect(saved.units['mandarin-1a-lesson05-slide'].unlockedStages).toEqual([1]);
    expect(saved.units['mandarin-1a-lesson06-swing'].unlockedStages).toEqual([1, 2, 3, 4, 5]);
    expect(window.localStorage.getItem(VISUAL_ATLAS_STORAGE_KEY)).toBe(seededAtlas);
    expect(window.localStorage.getItem(FEYNMAN_STORAGE_KEY)).toBe(seededFeynman);
  }, 20_000);
});
