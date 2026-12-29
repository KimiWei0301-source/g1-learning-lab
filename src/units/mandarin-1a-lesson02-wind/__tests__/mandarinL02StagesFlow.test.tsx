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

describe('Mandarin 1A Lesson 2 《大風吹》: Full 5-stage flow, anti-spoiler plain font, PR #9 no-auto-elimination, Math/L1/Atlas/Feynman isolation, and Dual-Subject Parent Notes', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('completes L2 5/5 beside L1 on Mandarin tab, preserves Math U6-U9 + L1 + Atlas + Feynman 100%, enforces PR #9 equal brightness, and verifies Dual-Subject Parent Notes', async () => {
    // Seed existing Math U6-U9 (6 / 20), Mandarin L1 (2 / 5), Visual Atlas (1 / 4), and Feynman Lab (1 / 8)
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
            misconceptionCounts: { l01_left_right_swap: 1 },
            lastPlayedAt: '2026-12-20T10:00:00.000Z',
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

    // Default Math tab maintains 6 ∕ 25
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('6 ∕ 25');

    // Switch to Mandarin tab -> displays 2 ∕ 10 (dynamic) with L1 & L2 side-by-side single-<button> cards
    await user.click(screen.getByTestId('subject-tab-mandarin'));
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent(
      `2 ∕ ${MANDARIN_BADGE_CAPACITY}`,
    );
    const l01Btn = screen.getByTestId('enter-mandarin-l01-button');
    const l02Btn = screen.getByTestId('enter-mandarin-l02-button');
    expect(l01Btn.tagName).toBe('BUTTON');
    expect(l02Btn.tagName).toBe('BUTTON');
    expect(container.querySelectorAll('button button').length).toBe(0);

    // Enter Mandarin L2 Lobby
    await user.click(l02Btn);
    expect(screen.getByTestId('unit-lobby-page')).toHaveAttribute(
      'data-unit-id',
      'mandarin-1a-lesson02-wind',
    );
    for (let s = 1; s <= 5; s += 1) {
      expect(screen.getByTestId(`badge-slot-${s}`)).toHaveAttribute('data-unlocked', 'false');
    }

    // ---------------- Stage 1: Neutral Tone Wind Station (plain-font anti-spoiler target card) ----------------
    await user.click(screen.getByTestId('lobby-stage-1'));
    expect(screen.getByTestId('m1l2-stage-1-view')).toBeInTheDocument();
    const targetHanzi = screen.getByTestId('stage1-target-hanzi');
    expect(targetHanzi).toHaveClass('font-parent-plain');
    expect(targetHanzi).toHaveAttribute('data-anti-spoiler', 'plain-hanzi');

    // Trigger first wrong choice -> pre-selects without grading until confirming
    const s1Wrong = screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-correct') === 'false')!;
    await user.click(s1Wrong);
    expect(screen.queryByTestId('gentle-amber-hint')).not.toBeInTheDocument();
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
    expect(screen.queryByTestId('next-question-button')).not.toBeInTheDocument();

    for (let q = 0; q < 4; q += 1) {
      const correctBtn = screen
        .getAllByRole('button')
        .find((b) => b.getAttribute('data-correct') === 'true')!;
      await user.click(correctBtn);
      await user.click(screen.getByTestId('confirm-answer-button'));
      expect(screen.getByTestId('success-feedback')).toBeInTheDocument();
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // ---------------- Stage 2: Action Radical Detective (3 plain-font single-Hanzi buttons) ----------------
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('m1l2-stage-2-view')).toBeInTheDocument();
    expect(screen.getByTestId('wind-radical-clue-card')).toBeInTheDocument();

    const plainOptions = container.querySelectorAll(
      '[data-testid="m1l2-stage-2-view"] button [data-anti-spoiler="plain-hanzi"]',
    );
    expect(plainOptions).toHaveLength(3);
    for (const el of plainOptions) {
      expect(el).toHaveClass('font-parent-plain');
    }

    const s2Wrong = screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-correct') === 'false')!;
    await user.click(s2Wrong);
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();

    for (let q = 0; q < 4; q += 1) {
      const correctBtn = screen
        .getAllByRole('button')
        .find((b) => b.getAttribute('data-correct') === 'true')!;
      await user.click(correctBtn);
      await user.click(screen.getByTestId('confirm-answer-button'));
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // ---------------- Stage 3: Sprite Wind Field Vocabulary ----------------
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('m1l2-stage-3-view')).toBeInTheDocument();
    expect(screen.getByTestId('sprite-wind-field')).toBeInTheDocument();

    const s3Wrong = screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-correct') === 'false')!;
    await user.click(s3Wrong);
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();

    for (let q = 0; q < 4; q += 1) {
      const correctBtn = screen
        .getAllByRole('button')
        .find((b) => b.getAttribute('data-correct') === 'true')!;
      await user.click(correctBtn);
      await user.click(screen.getByTestId('confirm-answer-button'));
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // ---------------- Stage 4: Sentence Ordering + Phrase/Punctuation Fill ----------------
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('m1l2-stage-4-view')).toBeInTheDocument();

    let sawSentenceOrder = false;
    let sawFillPunct = false;

    for (let q = 0; q < 4; q += 1) {
      const kind = screen.getByTestId('m1l2-stage-4-view').getAttribute('data-question-kind');
      if (kind === 'sentence-order') {
        sawSentenceOrder = true;
        // Tap reversed order first -> gentle amber hint -> return slots -> place 0, 1, 2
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
        expect(screen.getByTestId('success-feedback')).toBeInTheDocument();
        await user.click(screen.getByTestId('next-question-button'));
      } else {
        sawFillPunct = true;
        expect(screen.getByTestId('fill-sentence-board')).toBeInTheDocument();
        const fWrong = screen
          .getAllByRole('button')
          .find((b) => b.getAttribute('data-correct') === 'false')!;
        await user.click(fWrong);
        await user.click(screen.getByTestId('confirm-answer-button'));
        expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();

        const fRight = screen
          .getAllByRole('button')
          .find((b) => b.getAttribute('data-correct') === 'true')!;
        await user.click(fRight);
        await user.click(screen.getByTestId('confirm-answer-button'));
        await user.click(screen.getByTestId('next-question-button'));
      }
    }
    expect(sawSentenceOrder).toBe(true);
    expect(sawFillPunct).toBe(true);
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // ---------------- Stage 5: Shared Thinking Games (PR #9 no-auto-elimination) ----------------
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('m1l2-stage-5-view')).toBeInTheDocument();

    // Game 1: TwoQuestionGuessGame (all 4 cards remain equally bright & enabled after 2 clues and wrong pick)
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
    const hintAfterWrong = screen.getByTestId('gentle-amber-hint');
    expect(hintAfterWrong).toBeInTheDocument();
    expect(hintAfterWrong.textContent).not.toContain('亮著的');
    for (const card of guessCandidates) {
      expect(card).not.toBeDisabled();
      expect(card).not.toHaveAttribute('data-eliminated');
    }

    await user.click(guessCandidates.find((b) => b.getAttribute('data-correct') === 'true')!);
    await user.click(screen.getByTestId('confirm-answer-button'));
    await user.click(screen.getByTestId('next-question-button'));

    // Game 2: SillyAssistantCourtGame
    expect(screen.getByTestId('silly-assistant-court-game')).toBeInTheDocument();
    const truthful = screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-is-silly') === 'false')!;
    await user.click(truthful);
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
    const silly = screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-is-silly') === 'true')!;
    await user.click(silly);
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

    // Clear -> Lobby shows all 5 L2 badges unlocked
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();
    await user.click(screen.getByTestId('back-to-lobby-after-clear'));
    for (let s = 1; s <= 5; s += 1) {
      expect(screen.getByTestId(`badge-slot-${s}`)).toHaveAttribute('data-unlocked', 'true');
    }

    // Verify localStorage saved L2 5/5 AND preserved Math U6-U9, Mandarin L1, Visual Atlas, and Feynman 100%
    const stored = JSON.parse(window.localStorage.getItem(PROGRESS_STORAGE_KEY)!);
    expect(stored.schemaVersion).toBe(1);
    expect(stored.units['mandarin-1a-lesson02-wind'].unlockedStages).toEqual([1, 2, 3, 4, 5]);
    expect(stored.units['mandarin-1a-lesson01-walk'].unlockedStages).toEqual([1, 2]);
    expect(stored.units['math-1a-unit06-addition'].unlockedStages).toEqual([1, 2]);
    expect(stored.units['math-1a-unit07-shapes'].unlockedStages).toEqual([1]);
    expect(stored.units['math-1a-unit08-subtraction'].unlockedStages).toEqual([1]);
    expect(stored.units['math-1a-unit09-clock'].unlockedStages).toEqual([1, 2]);
    expect(window.localStorage.getItem(VISUAL_ATLAS_STORAGE_KEY)).toBe(seededAtlas);
    expect(window.localStorage.getItem(FEYNMAN_STORAGE_KEY)).toBe(seededFeynman);

    // Open Parent Notes from L2 Lobby -> auto-focuses Mandarin subject & L2 tab, plain font, zero IVS
    await user.click(screen.getByTestId('open-parent-notes-button'));
    const drawer = screen.getByTestId('parent-notes-drawer');
    expect(drawer).toHaveClass('font-parent-plain');
    expect(drawer).toHaveAttribute('data-parent-subject', 'mandarin');
    expect(drawer.textContent).not.toMatch(/[\u{E01E0}-\u{E01EF}]/u);
    expect(within(drawer).getByTestId('parent-tab-mandarin-1a-lesson01-walk')).toBeInTheDocument();
    expect(within(drawer).getByTestId('parent-tab-mandarin-1a-lesson02-wind')).toBeInTheDocument();
    expect(within(drawer).getByTestId('parent-unit-badges')).toHaveTextContent('5 / 5');
    const cheatSheet = within(drawer).getByTestId('parent-mandarin-cheatsheet');
    expect(cheatSheet).toHaveTextContent('口吹足跑');
    expect(cheatSheet).toHaveTextContent('ㄇㄣ˙');
    expect(cheatSheet).toHaveTextContent('ㄉㄜ˙');
    expect(cheatSheet).toHaveTextContent('大風吹');

    // Switch to L1 tab -> shows preserved 2 / 5
    await user.click(within(drawer).getByTestId('parent-tab-mandarin-1a-lesson01-walk'));
    expect(within(drawer).getByTestId('parent-unit-badges')).toHaveTextContent('2 / 5');

    // Switch to Math subject -> Math 4 single-row tabs & Atlas/Feynman summaries intact
    await user.click(within(drawer).getByTestId('parent-subject-math'));
    expect(drawer).toHaveAttribute('data-parent-subject', 'math');
    expect(within(drawer).getByTestId('parent-atlas-summary')).toBeInTheDocument();
    expect(within(drawer).getByTestId('parent-feynman-summary')).toBeInTheDocument();
    await user.click(screen.getByTestId('close-parent-notes-button'));

    // Back Home -> Mandarin tab displays 7 ∕ 10 (L1 2 + L2 5); switching to Math still shows 6 ∕ 25
    await user.click(screen.getByTestId('back-button'));
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent(
      `7 ∕ ${MANDARIN_BADGE_CAPACITY}`,
    );
    await user.click(screen.getByTestId('subject-tab-math'));
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('6 ∕ 25');
  }, 20_000);
});
