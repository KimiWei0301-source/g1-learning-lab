import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../../App';
import { PROGRESS_STORAGE_KEY } from '../../../storage/progressStorage';

describe('Unit 7 Shapes: Full 5-stage flow, manipulatives, U6/U8/U9 backward compatibility, and 2x2 Parent Notes', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('preserves existing U6+U8+U9 localStorage records, completes all 5 U7 stages, upgrades global badges to 11/20, and verifies 2x2 Parent Notes', async () => {
    // Seed a LEGACY U6 + U8 + U9 payload (NO math-1a-unit07-shapes entry)
    window.localStorage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({
        schemaVersion: 1,
        units: {
          'math-1a-unit06-addition': {
            unlockedStages: [1, 2],
            stagePlayCounts: { 1: 1, 2: 1, 3: 0, 4: 0, 5: 0 },
            misconceptionCounts: {
              add_zero_trap: 1,
              add_used_sub: 0,
              ten_frame_count_error: 0,
              commutative_confusion: 0,
              make_ten_gap_error: 0,
            },
            lastPlayedAt: '2026-12-18T10:00:00.000Z',
          },
          'math-1a-unit08-subtraction': {
            unlockedStages: [1],
            stagePlayCounts: { 1: 2, 2: 0, 3: 0, 4: 0, 5: 0 },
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

    // Home page shows ALL FOUR Math cards (2x2: U6, U7, U8, U9) and global 6 / 20 badges
    expect(screen.getByTestId('home-page')).toBeInTheDocument();
    expect(screen.getByTestId('home-card-unit06')).toBeInTheDocument();
    expect(screen.getByTestId('home-card-unit07')).toBeInTheDocument();
    expect(screen.getByTestId('home-card-unit08')).toBeInTheDocument();
    expect(screen.getByTestId('home-card-unit09')).toBeInTheDocument();
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('6 ∕ 25');

    // From Home, Parent Notes defaults to Unit 6 (2 / 5) per confirmed preference
    await user.click(screen.getByTestId('open-parent-notes-button'));
    const homeDrawer = screen.getByTestId('parent-notes-drawer');
    expect(within(homeDrawer).getByTestId('parent-tab-math-1a-unit06-addition')).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(within(homeDrawer).getByTestId('parent-unit-badges')).toHaveTextContent('2 / 5');
    await user.click(screen.getByTestId('close-parent-notes-button'));

    // Enter Unit 7 Lobby
    await user.click(screen.getByTestId('enter-unit07-button'));
    expect(screen.getByTestId('unit-lobby-page')).toHaveAttribute(
      'data-unit-id',
      'math-1a-unit07-shapes',
    );
    for (let s = 1; s <= 5; s += 1) {
      expect(screen.getByTestId(`badge-slot-${s}`)).toHaveAttribute('data-unlocked', 'false');
    }

    // ---------------- Stage 1: Ramp & Stack Lab ----------------
    await user.click(screen.getByTestId('lobby-stage-1'));
    expect(screen.getByTestId('u7-stage-1-view')).toBeInTheDocument();
    expect(screen.getByTestId('shape-ramp-stack-lab')).toBeInTheDocument();

    // Test selecting a solid and trying both roll & stack experiments
    await user.click(screen.getByTestId('lab-solid-can'));
    await user.click(screen.getByTestId('lab-test-roll-button'));
    expect(screen.getByTestId('shape-ramp-stack-lab')).toHaveAttribute('data-test-action', 'roll');
    await user.click(screen.getByTestId('lab-test-stack-button'));
    expect(screen.getByTestId('shape-ramp-stack-lab')).toHaveAttribute('data-test-action', 'stack');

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

    // ---------------- Stage 2: Shape Stamp Pad ----------------
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('u7-stage-2-view')).toBeInTheDocument();
    expect(screen.getByTestId('shape-stamp-pad')).toHaveAttribute('data-stamped', 'false');

    await user.click(screen.getByTestId('stamp-press-button'));
    expect(screen.getByTestId('shape-stamp-pad')).toHaveAttribute('data-stamped', 'true');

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

    // ---------------- Stage 3: Anti-Rotation Recognition ----------------
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('u7-stage-3-view')).toBeInTheDocument();
    expect(screen.getByTestId('rotated-shape-pad')).toHaveAttribute('data-straightened', 'false');

    // First wrong smoothly straightens the shape to 0 deg ONLY after confirming + gentle amber hint
    const s3Wrong = screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-correct') === 'false');
    await user.click(s3Wrong!);
    expect(screen.getByTestId('rotated-shape-pad')).toHaveAttribute('data-straightened', 'false');
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
    expect(screen.getByTestId('rotated-shape-pad')).toHaveAttribute('data-straightened', 'true');

    for (let q = 0; q < 4; q += 1) {
      const correctBtn = screen
        .getAllByRole('button')
        .find((b) => b.getAttribute('data-correct') === 'true');
      await user.click(correctBtn!);
      await user.click(screen.getByTestId('confirm-answer-button'));
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // ---------------- Stage 4: Collage Counting & Dual Classification ----------------
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('u7-stage-4-view')).toBeInTheDocument();

    let sawCollage = false;
    let sawClassify = false;
    for (let q = 0; q < 4; q += 1) {
      const kind = screen.getByTestId('u7-stage-4-view').getAttribute('data-question-kind');
      if (kind === 'collage') {
        sawCollage = true;
        const firstPiece = screen
          .getAllByRole('button')
          .find((b) => (b.getAttribute('data-testid') ?? '').startsWith('collage-piece-'));
        expect(firstPiece).toBeDefined();
        expect(firstPiece).toHaveAttribute('data-marked', 'false');
        await user.click(firstPiece!);
        expect(firstPiece).toHaveAttribute('data-marked', 'true');
      } else {
        sawClassify = true;
        expect(screen.getByTestId('classify-piles-board')).toBeInTheDocument();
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
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(sawCollage).toBe(true);
    expect(sawClassify).toBe(true);
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // ---------------- Stage 5: Reused Thinking Games ----------------
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('u7-stage-5-view')).toBeInTheDocument();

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

    // Clear -> Lobby shows all 5 U7 badges unlocked
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();
    await user.click(screen.getByTestId('back-to-lobby-after-clear'));
    for (let s = 1; s <= 5; s += 1) {
      expect(screen.getByTestId(`badge-slot-${s}`)).toHaveAttribute('data-unlocked', 'true');
    }

    // Verify localStorage preserved U6, U8, U9 100% AND saved U7 5/5 + misconceptions
    const stored = JSON.parse(window.localStorage.getItem(PROGRESS_STORAGE_KEY)!);
    expect(stored.schemaVersion).toBe(1);
    expect(stored.units['math-1a-unit07-shapes'].unlockedStages).toEqual([1, 2, 3, 4, 5]);
    expect(stored.units['math-1a-unit07-shapes'].misconceptionCounts.roll_stack_mix).toBeGreaterThanOrEqual(1);
    expect(stored.units['math-1a-unit06-addition'].unlockedStages).toEqual([1, 2]);
    expect(stored.units['math-1a-unit06-addition'].misconceptionCounts.add_zero_trap).toBe(1);
    expect(stored.units['math-1a-unit08-subtraction'].unlockedStages).toEqual([1]);
    expect(stored.units['math-1a-unit08-subtraction'].misconceptionCounts.keyword_more_add).toBe(1);
    expect(stored.units['math-1a-unit09-clock'].unlockedStages).toEqual([1, 2, 3]);
    expect(stored.units['math-1a-unit09-clock'].misconceptionCounts.hand_swap).toBe(2);

    // Open Parent Notes from U7 Lobby -> auto-focused on U7 (5 / 5), plain font, zero IVS
    await user.click(screen.getByTestId('open-parent-notes-button'));
    const drawer = screen.getByTestId('parent-notes-drawer');
    expect(drawer).toHaveClass('font-parent-plain');
    expect(within(drawer).getByTestId('parent-unit-badges')).toHaveTextContent('5 / 5');
    expect(drawer.textContent).not.toMatch(/[\u{E01E0}-\u{E01EF}]/u);

    // Switch across U6 (2/5), U8 (1/5), U9 (3/5) tabs inside 2x2 Parent Notes
    await user.click(screen.getByTestId('parent-tab-math-1a-unit06-addition'));
    expect(within(drawer).getByTestId('parent-unit-badges')).toHaveTextContent('2 / 5');
    await user.click(screen.getByTestId('parent-tab-math-1a-unit08-subtraction'));
    expect(within(drawer).getByTestId('parent-unit-badges')).toHaveTextContent('1 / 5');
    await user.click(screen.getByTestId('parent-tab-math-1a-unit09-clock'));
    expect(within(drawer).getByTestId('parent-unit-badges')).toHaveTextContent('3 / 5');
    await user.click(screen.getByTestId('close-parent-notes-button'));

    // Return Home -> global badge counter shows 11 / 20 (2 U6 + 5 U7 + 1 U8 + 3 U9)
    await user.click(screen.getByTestId('back-button'));
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('11 ∕ 25');
  }, 20_000);
});
