import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../../App';
import { PROGRESS_STORAGE_KEY } from '../../../storage/progressStorage';

describe('Unit 9 Clock: Full 5-stage interaction flow, gentle hints, badges, and Parent Notes', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('completes all 5 stages with first-wrong gentle amber guidance, unlocks 5 badges, persists in g1_learning_lab_progress_v1, and clears via Parent Notes', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Home page checks: G4 link hidden when VITE_G4_LAB_URL unset
    expect(screen.getByTestId('home-page')).toBeInTheDocument();
    expect(screen.queryByTestId('g4-external-link')).not.toBeInTheDocument();

    // Enter Unit 9 Lobby
    await user.click(screen.getByTestId('enter-unit09-button'));
    expect(screen.getByTestId('unit-lobby-page')).toBeInTheDocument();
    for (let s = 1; s <= 5; s += 1) {
      expect(screen.getByTestId(`badge-slot-${s}`)).toHaveAttribute('data-unlocked', 'false');
    }

    // ---------------- Stage 1 ----------------
    await user.click(screen.getByTestId('lobby-stage-1'));
    expect(screen.getByTestId('stage-1-view')).toBeInTheDocument();

    // Q1: trigger wrong hand first -> pre-selects without grading until confirming
    const wrongHandBtn = screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-correct') === 'false');
    expect(wrongHandBtn).toBeDefined();
    await user.click(wrongHandBtn!);
    expect(screen.queryByTestId('gentle-amber-hint')).not.toBeInTheDocument();
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
    expect(screen.queryByTestId('next-question-button')).not.toBeInTheDocument();

    // Now pick correct hand and finish Q1..Q4
    for (let q = 0; q < 4; q += 1) {
      const correctBtn = screen
        .getAllByRole('button')
        .find((b) => b.getAttribute('data-correct') === 'true');
      expect(correctBtn).toBeDefined();
      await user.click(correctBtn!);
      await user.click(screen.getByTestId('confirm-answer-button'));
      expect(screen.getByTestId('success-feedback')).toBeInTheDocument();
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // ---------------- Stage 2 ----------------
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('stage-2-view')).toBeInTheDocument();

    // Wrong dial submit on Q1 (initialTime is guaranteed != targetTime)
    await user.click(screen.getByTestId('depart-submit-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
    expect(screen.getByTestId('train-platform-feedback')).toHaveAttribute(
      'data-train-status',
      'wiggle',
    );

    // Dial each of the 4 trains to its targetTime
    for (let q = 0; q < 4; q += 1) {
      const view = screen.getByTestId('stage-2-view');
      let guard = 0;
      while (
        (view.getAttribute('data-current-hour') !== view.getAttribute('data-target-hour') ||
          view.getAttribute('data-current-minute') !== view.getAttribute('data-target-minute')) &&
        guard < 26
      ) {
        await user.click(screen.getByTestId('dial-plus-half'));
        guard += 1;
      }
      await user.click(screen.getByTestId('depart-submit-button'));
      expect(screen.getByTestId('train-platform-feedback')).toHaveAttribute(
        'data-train-status',
        'depart',
      );
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // ---------------- Stage 3 ----------------
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('stage-3-view')).toBeInTheDocument();

    // Trigger wrong half-hour choice on Q1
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

    // ---------------- Stage 4 ----------------
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('stage-4-view')).toBeInTheDocument();

    // Trigger wrong period/clock choice on Q1
    const s4Wrong = screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-correct') === 'false');
    await user.click(s4Wrong!);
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

    // ---------------- Stage 5 (All 3 shared thinking games) ----------------
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('stage-5-view')).toBeInTheDocument();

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

    // Game 2: SillyAssistantCourtGame (select & confirm wrong card first, then silly card)
    expect(screen.getByTestId('silly-assistant-court-game')).toBeInTheDocument();
    const truthfulCard = screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-is-silly') === 'false');
    await user.click(truthfulCard!);
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();

    const sillyCard = screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-is-silly') === 'true');
    await user.click(sillyCard!);
    await user.click(screen.getByTestId('confirm-answer-button'));
    await user.click(screen.getByTestId('next-question-button'));

    // Game 3: ThreeStepOrderGame (place reversed -> hint -> return & place 0, 1, 2 -> solved)
    expect(screen.getByTestId('three-step-order-game')).toBeInTheDocument();
    await user.click(screen.getByTestId('order-card-2'));
    await user.click(screen.getByTestId('order-card-1'));
    await user.click(screen.getByTestId('order-card-0'));
    await user.click(screen.getByTestId('order-submit-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();

    // Return all 3 slots by tapping them
    await user.click(screen.getByTestId('order-slot-0'));
    await user.click(screen.getByTestId('order-slot-1'));
    await user.click(screen.getByTestId('order-slot-2'));

    // Place in correct chronological order: 0 -> 1 -> 2
    await user.click(screen.getByTestId('order-card-0'));
    await user.click(screen.getByTestId('order-card-1'));
    await user.click(screen.getByTestId('order-card-2'));
    await user.click(screen.getByTestId('order-submit-button'));
    await user.click(screen.getByTestId('next-question-button'));

    // Stage 5 Clear -> return to lobby and check all 5 badges unlocked
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();
    await user.click(screen.getByTestId('back-to-lobby-after-clear'));
    for (let s = 1; s <= 5; s += 1) {
      expect(screen.getByTestId(`badge-slot-${s}`)).toHaveAttribute('data-unlocked', 'true');
    }

    // Verify isolated localStorage key
    const storedRaw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    expect(storedRaw).not.toBeNull();
    const stored = JSON.parse(storedRaw!);
    expect(stored.schemaVersion).toBe(1);
    expect(stored.units['math-1a-unit09-clock'].unlockedStages).toEqual([1, 2, 3, 4, 5]);
    expect(stored.units['math-1a-unit09-clock'].misconceptionCounts.order_reversed).toBeGreaterThanOrEqual(1);

    // Open Parent Notes drawer -> isolated plain font + no IVS characters + one-click clear
    await user.click(screen.getByTestId('open-parent-notes-button'));
    const drawer = screen.getByTestId('parent-notes-drawer');
    expect(drawer).toHaveClass('font-parent-plain');
    expect(within(drawer).getByText('5 / 5')).toBeInTheDocument();
    expect(drawer.textContent).not.toMatch(/[\u{E01E0}-\u{E01EF}]/u);

    // Clear progress via Parent Notes
    await user.click(screen.getByTestId('clear-progress-button'));
    await user.click(screen.getByTestId('confirm-clear-progress-button'));
    expect(within(drawer).getByText('0 / 5')).toBeInTheDocument();
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBeNull();
  }, 20_000);
});
