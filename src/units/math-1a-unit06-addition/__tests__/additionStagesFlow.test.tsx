import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../../App';
import { PROGRESS_STORAGE_KEY } from '../../../storage/progressStorage';

describe('Unit 6 Addition: Full 5-stage flow, ten-frame manipulative, U8/U9 backward compatibility, and 3-tab Parent Notes', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('preserves existing U8 + U9 localStorage records, completes all 5 U6 stages, upgrades global badges to 10/20, and verifies 2x2 Parent Notes', async () => {
    // Seed a LEGACY U8 + U9 payload (no math-1a-unit06-addition entry)
    window.localStorage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        schemaVersion: 1,
        units: {
          'math-1a-unit08-subtraction': {
            unlockedStages: [1, 2],
            stagePlayCounts: { 1: 2, 2: 1, 3: 0, 4: 0, 5: 0 },
            misconceptionCounts: {
              keyword_more_add: 1,
              sub_zero_trap: 0,
              count_off_by_one: 0,
              wrong_op_add_sub: 0,
              story_order_mix: 0,
            },
            lastPlayedAt: '2026-12-16T01:00:00.000Z',
          },
          'math-1a-unit09-clock': {
            unlockedStages: [1, 2, 3],
            stagePlayCounts: { 1: 1, 2: 1, 3: 1, 4: 0, 5: 0 },
            misconceptionCounts: {
              hand_swap: 2,
              half_next_hour: 1,
              half_read_as_six: 0,
              period_mismatch: 0,
              order_reversed: 0,
            },
            lastPlayedAt: '2026-12-15T12:00:00.000Z',
          },
        },
      }),
    );

    const user = userEvent.setup();
    render(<App />);

    // Home page shows ALL FOUR Math cards (U6 | U7 | U8 | U9) and global 5 / 20 badges
    expect(screen.getByTestId('home-page')).toBeInTheDocument();
    expect(screen.getByTestId('home-card-unit06')).toBeInTheDocument();
    expect(screen.getByTestId('home-card-unit07')).toBeInTheDocument();
    expect(screen.getByTestId('home-card-unit08')).toBeInTheDocument();
    expect(screen.getByTestId('home-card-unit09')).toBeInTheDocument();
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('5 ∕ 25');

    // Enter Unit 6 Lobby
    await user.click(screen.getByTestId('enter-unit06-button'));
    expect(screen.getByTestId('unit-lobby-page')).toHaveAttribute(
      'data-unit-id',
      'math-1a-unit06-addition',
    );
    for (let s = 1; s <= 5; s += 1) {
      expect(screen.getByTestId(`badge-slot-${s}`)).toHaveAttribute('data-unlocked', 'false');
    }

    // ---------------- Stage 1: Combine Two-Color Eggs ----------------
    await user.click(screen.getByTestId('lobby-stage-1'));
    expect(screen.getByTestId('u6-stage-1-view')).toBeInTheDocument();
    expect(screen.getByTestId('dino-ten-frame')).toBeInTheDocument();

    // Place a green egg in slot 0, switch to orange, place an orange egg in slot 1 (zero live count spoiler)
    await user.click(screen.getByTestId('ten-frame-slot-0'));
    expect(screen.getByTestId('ten-frame-slot-0')).toHaveAttribute('data-egg', 'green');
    await user.click(screen.getByTestId('ten-frame-color-orange'));
    await user.click(screen.getByTestId('ten-frame-slot-1'));
    expect(screen.getByTestId('ten-frame-slot-1')).toHaveAttribute('data-egg', 'orange');

    // Trigger first-wrong choice -> pre-selects without grading until confirming
    const s1Wrong = screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-correct') === 'false');
    await user.click(s1Wrong!);
    expect(screen.queryByTestId('gentle-amber-hint')).not.toBeInTheDocument();
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
    expect(screen.queryByTestId('next-question-button')).not.toBeInTheDocument();

    for (let q = 0; q < 4; q += 1) {
      const correctBtn = screen
        .getAllByRole('button')
        .find((b) => b.getAttribute('data-correct') === 'true');
      await user.click(correctBtn!);
      await user.click(screen.getByTestId('confirm-answer-button'));
      expect(screen.getByTestId('success-feedback')).toBeInTheDocument();
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // ---------------- Stage 2: Add-More Eggs & Zero Boundary ----------------
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('u6-stage-2-view')).toBeInTheDocument();
    expect(screen.getByTestId('dino-ten-frame')).toBeInTheDocument();

    // Click an unlocked empty slot to add an orange egg
    const emptySlot = screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-locked') === 'false' && b.getAttribute('data-egg') === 'empty');
    if (emptySlot) {
      await user.click(emptySlot);
      expect(emptySlot).toHaveAttribute('data-egg', 'orange');
    }

    const s2Wrong = screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-correct') === 'false');
    await user.click(s2Wrong!);
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();

    for (let q = 0; q < 4; q += 1) {
      const correctBtn = screen
        .getAllByRole('button')
        .find((b) => b.getAttribute('data-correct') === 'true');
      await user.click(correctBtn!);
      await user.click(screen.getByTestId('confirm-answer-button'));
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // ---------------- Stage 3: Zero & Addition Equations ----------------
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('u6-stage-3-view')).toBeInTheDocument();
    expect(screen.getByTestId('dino-scene-card')).toBeInTheDocument();

    const s3Wrong = screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-correct') === 'false');
    await user.click(s3Wrong!);
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();

    for (let q = 0; q < 4; q += 1) {
      const correctBtn = screen
        .getAllByRole('button')
        .find((b) => b.getAttribute('data-correct') === 'true');
      await user.click(correctBtn!);
      await user.click(screen.getByTestId('confirm-answer-button'));
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // ---------------- Stage 4: Commutative Swap & Make-Ten ----------------
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('u6-stage-4-view')).toBeInTheDocument();

    let sawCommutative = false;
    let sawMakeTen = false;
    for (let q = 0; q < 4; q += 1) {
      const kind = screen.getByTestId('u6-stage-4-view').getAttribute('data-question-kind');
      if (kind === 'commutative') {
        sawCommutative = true;
        expect(screen.getByTestId('dino-scene-card')).toHaveAttribute('data-swapped', 'false');
      } else {
        sawMakeTen = true;
        expect(screen.getByTestId('dino-ten-frame')).toBeInTheDocument();
      }

      if (q === 0) {
        const s4Wrong = screen
          .getAllByRole('button')
          .find((b) => b.getAttribute('data-correct') === 'false');
        await user.click(s4Wrong!);
        await user.click(screen.getByTestId('confirm-answer-button'));
        expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
      }

      const correctBtn = screen
        .getAllByRole('button')
        .find((b) => b.getAttribute('data-correct') === 'true');
      await user.click(correctBtn!);
      await user.click(screen.getByTestId('confirm-answer-button'));

      if (kind === 'commutative') {
        expect(screen.getByTestId('dino-scene-card')).toHaveAttribute('data-swapped', 'true');
      } else {
        expect(screen.getByTestId('dino-ten-frame')).toHaveAttribute('data-full-ten-glow', 'true');
      }

      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(sawCommutative).toBe(true);
    expect(sawMakeTen).toBe(true);
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // ---------------- Stage 5: Reused Thinking Games ----------------
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('u6-stage-5-view')).toBeInTheDocument();

    // Game 1: TwoQuestionGuessGame (no auto-elimination: all 4 cards remain enabled & unmarked)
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
    await user.click(guessCandidates.find((b) => b.getAttribute('data-correct') === 'false')!);
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
    for (const card of guessCandidates) {
      expect(card).not.toBeDisabled();
    }
    await user.click(guessCandidates.find((b) => b.getAttribute('data-correct') === 'true')!);
    await user.click(screen.getByTestId('confirm-answer-button'));
    await user.click(screen.getByTestId('next-question-button'));

    // Game 2: SillyAssistantCourtGame
    expect(screen.getByTestId('silly-assistant-court-game')).toBeInTheDocument();
    const truthful = screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-is-silly') === 'false');
    await user.click(truthful!);
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
    const silly = screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-is-silly') === 'true');
    await user.click(silly!);
    await user.click(screen.getByTestId('confirm-answer-button'));
    await user.click(screen.getByTestId('next-question-button'));

    // Game 3: ThreeStepOrderGame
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

    // Clear -> Lobby shows all 5 U6 badges unlocked
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();
    await user.click(screen.getByTestId('back-to-lobby-after-clear'));
    for (let s = 1; s <= 5; s += 1) {
      expect(screen.getByTestId(`badge-slot-${s}`)).toHaveAttribute('data-unlocked', 'true');
    }

    // Verify localStorage preserved U8 & U9 100% AND saved U6 5/5 + misconceptions
    const stored = JSON.parse(window.localStorage.getItem(PROGRESS_STORAGE_KEY)!);
    expect(stored.schemaVersion).toBe(1);
    expect(stored.units['math-1a-unit06-addition'].unlockedStages).toEqual([1, 2, 3, 4, 5]);
    expect(stored.units['math-1a-unit08-subtraction'].unlockedStages).toEqual([1, 2]);
    expect(stored.units['math-1a-unit08-subtraction'].misconceptionCounts.keyword_more_add).toBe(1);
    expect(stored.units['math-1a-unit09-clock'].unlockedStages).toEqual([1, 2, 3]);
    expect(stored.units['math-1a-unit09-clock'].misconceptionCounts.hand_swap).toBe(2);

    // Open Parent Notes drawer from U6 Lobby -> auto-focused on U6 (5 / 5), plain font, zero IVS
    await user.click(screen.getByTestId('open-parent-notes-button'));
    const drawer = screen.getByTestId('parent-notes-drawer');
    expect(drawer).toHaveClass('font-parent-plain');
    expect(within(drawer).getByTestId('parent-unit-badges')).toHaveTextContent('5 / 5');
    expect(drawer.textContent).not.toMatch(/[\u{E01E0}-\u{E01EF}]/u);

    // Switch across U8 (2 / 5) and U9 (3 / 5) tabs inside Parent Notes
    await user.click(screen.getByTestId('parent-tab-math-1a-unit08-subtraction'));
    expect(within(drawer).getByTestId('parent-unit-badges')).toHaveTextContent('2 / 5');
    await user.click(screen.getByTestId('parent-tab-math-1a-unit09-clock'));
    expect(within(drawer).getByTestId('parent-unit-badges')).toHaveTextContent('3 / 5');
    await user.click(screen.getByTestId('close-parent-notes-button'));

    // Return Home -> global badge counter shows 10 / 20 (5 U6 + 0 U7 + 2 U8 + 3 U9)
    await user.click(screen.getByTestId('back-button'));
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('10 ∕ 25');
  }, 20_000);
});
