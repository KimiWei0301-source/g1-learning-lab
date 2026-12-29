import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../../App';
import {
  createEmptyProgress,
  PROGRESS_STORAGE_KEY,
  FUTURE_EXTENSION_STORAGE_KEYS,
} from '../../../storage/progressStorage';
import { MANDARIN_VISUAL_ATLAS_STORAGE_KEY } from '../../../components/mandarinAtlas/mandarinVisualAtlasStorage';
import { MANDARIN_FEYNMAN_STORAGE_KEY } from '../../../components/mandarinFeynman/mandarinFeynmanStorage';
import { MOCK_EXAM_STORAGE_KEY } from '../../../components/mockExam/mockExamStorage';
import { ACTIVE_SEMESTER_STORAGE_KEY } from '../../../semesters/semesterStorage';
import {
  clearRecentPool,
  RECENT_POOL_STORAGE_KEY,
} from '../../../utils/recentQuestionPool';

describe('Math Deep Thinking Hall (math-1a-deep-thinking): Full 5-Stage Flow, 3x2 Home Grid, PR #9 Equal Brightness & 8-Key Isolation', () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearRecentPool();
  });

  it('completes all 5 stages end-to-end, upgrades Math badges 6/25 -> 11/25, verifies ParentNotes 5th Math tab, and preserves all existing 8 localStorage keys 100%', async () => {
    const user = userEvent.setup();

    // Seed existing U6-U9 progress (6 badges) + Mandarin L1 progress (2 badges) + all 6 other non-progress keys
    const seeded = createEmptyProgress();
    seeded.units['math-1a-unit06-addition'].unlockedStages = [1, 2];
    seeded.units['math-1a-unit07-shapes'].unlockedStages = [1];
    seeded.units['math-1a-unit08-subtraction'].unlockedStages = [1];
    seeded.units['math-1a-unit09-clock'].unlockedStages = [1, 2];
    seeded.units['mandarin-1a-lesson01-walk'].unlockedStages = [1, 2];
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(seeded));

    const atlasSentinel = JSON.stringify({ schemaVersion: 1, cards: {} });
    const feynmanSentinel = JSON.stringify({ schemaVersion: 1, missions: {} });
    const mandAtlasSentinel = JSON.stringify({ schemaVersion: 1, cards: {} });
    const mandFeynmanSentinel = JSON.stringify({ schemaVersion: 1, missions: {} });
    const mockSentinel = JSON.stringify({ schemaVersion: 1, math: { attemptCount: 1 }, mandarin: { attemptCount: 0 } });
    const semesterSentinel = JSON.stringify({ schemaVersion: 1, activeSemesterId: 'g1s1' });

    window.localStorage.setItem(FUTURE_EXTENSION_STORAGE_KEYS.visualAtlas, atlasSentinel);
    window.localStorage.setItem(FUTURE_EXTENSION_STORAGE_KEYS.feynmanLab, feynmanSentinel);
    window.localStorage.setItem(MANDARIN_VISUAL_ATLAS_STORAGE_KEY, mandAtlasSentinel);
    window.localStorage.setItem(MANDARIN_FEYNMAN_STORAGE_KEY, mandFeynmanSentinel);
    window.localStorage.setItem(MOCK_EXAM_STORAGE_KEY, mockSentinel);
    window.localStorage.setItem(ACTIVE_SEMESTER_STORAGE_KEY, semesterSentinel);

    const { container } = render(<App />);

    // Home Page shows 3x2 Math grid with all 5 Math cards (including col-span-2 flagship Deep Thinking card) and 6 ∕ 25 badges
    expect(screen.getByTestId('math-units-grid')).toHaveClass('grid-cols-3', 'grid-rows-2');
    expect(screen.getByTestId('home-card-unit06')).toBeInTheDocument();
    expect(screen.getByTestId('home-card-unit07')).toBeInTheDocument();
    expect(screen.getByTestId('home-card-unit08')).toBeInTheDocument();
    expect(screen.getByTestId('home-card-unit09')).toBeInTheDocument();
    expect(screen.getByTestId('home-card-deep-thinking')).toHaveClass('col-span-2');
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('6 ∕ 25');
    expect(screen.getByTestId('subject-tab-math')).toHaveTextContent('5 館');

    // Enter Math Deep Thinking Hall Lobby
    await user.click(screen.getByTestId('enter-deep-thinking-button'));
    expect(screen.getByTestId('unit-lobby-page')).toHaveAttribute('data-unit-id', 'math-1a-deep-thinking');

    // ==================== STAGE 1: TwoQuestionGuessGame (2 questions, PR #9 equal brightness) ====================
    await user.click(screen.getByTestId('lobby-stage-1'));
    expect(screen.getByTestId('dt-stage-1-view')).toBeInTheDocument();

    for (let q = 0; q < 2; q += 1) {
      await user.click(screen.getByTestId('two-q-ask-0'));
      await user.click(screen.getByTestId('two-q-ask-1'));
      const candidates = container.querySelectorAll<HTMLButtonElement>(
        'button[data-testid^="two-q-candidate-"]',
      );
      expect(candidates).toHaveLength(4);
      for (const c of candidates) {
        expect(c.disabled).toBe(false);
        expect(c.getAttribute('data-eliminated')).toBeNull();
      }
      if (q === 0) {
        // Trigger gentle amber hint on first wrong via Select-Then-Confirm
        const wrongCand = container.querySelector<HTMLButtonElement>(
          'button[data-testid^="two-q-candidate-"][data-correct="false"]',
        )!;
        await user.click(wrongCand);
        expect(screen.queryByTestId('gentle-amber-hint')).toBeNull();
        await user.click(screen.getByTestId('confirm-answer-button'));
        expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
      }
      const rightCand = container.querySelector<HTMLButtonElement>(
        'button[data-testid^="two-q-candidate-"][data-correct="true"]',
      )!;
      await user.click(rightCand);
      await user.click(screen.getByTestId('confirm-answer-button'));
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // ==================== STAGE 2: Reverse Thinking (4 questions) ====================
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('dt-stage-2-view')).toBeInTheDocument();
    for (let q = 0; q < 4; q += 1) {
      if (q === 0) {
        const wrongBtn = container.querySelector<HTMLButtonElement>(
          '[data-testid="dt-stage-2-view"] button[data-correct="false"]',
        )!;
        await user.click(wrongBtn);
        expect(screen.queryByTestId('gentle-amber-hint')).toBeNull();
        await user.click(screen.getByTestId('confirm-answer-button'));
        expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
      }
      const rightBtn = container.querySelector<HTMLButtonElement>(
        '[data-testid="dt-stage-2-view"] button[data-correct="true"]',
      )!;
      await user.click(rightBtn);
      await user.click(screen.getByTestId('confirm-answer-button'));
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // ==================== STAGE 3: Time Arithmetic (4 questions) ====================
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('dt-stage-3-view')).toBeInTheDocument();
    for (let q = 0; q < 4; q += 1) {
      if (q === 0) {
        const wrongBtn = container.querySelector<HTMLButtonElement>(
          '[data-testid="dt-stage-3-view"] button[data-correct="false"]',
        )!;
        await user.click(wrongBtn);
        expect(screen.queryByTestId('gentle-amber-hint')).toBeNull();
        await user.click(screen.getByTestId('confirm-answer-button'));
        expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
      }
      const rightBtn = container.querySelector<HTMLButtonElement>(
        '[data-testid="dt-stage-3-view"] button[data-correct="true"]',
      )!;
      await user.click(rightBtn);
      await user.click(screen.getByTestId('confirm-answer-button'));
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // ==================== STAGE 4: ThreeStepOrderGame (2 puzzles) ====================
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('dt-stage-4-view')).toBeInTheDocument();
    for (let q = 0; q < 2; q += 1) {
      await user.click(screen.getByTestId('order-card-0'));
      await user.click(screen.getByTestId('order-card-1'));
      await user.click(screen.getByTestId('order-card-2'));
      await user.click(screen.getByTestId('order-submit-button'));
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // ==================== STAGE 5: SillyAssistantCourtGame (3 courtroom cases, pick-truthful) ====================
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('dt-stage-5-view')).toBeInTheDocument();
    for (let q = 0; q < 3; q += 1) {
      expect(screen.getByTestId('dt-silly-quote')).toBeInTheDocument();
      if (q === 0) {
        const wrongCard = container.querySelector<HTMLButtonElement>(
          'button[data-is-silly="true"]',
        )!;
        await user.click(wrongCard);
        expect(screen.queryByTestId('gentle-amber-hint')).toBeNull();
        await user.click(screen.getByTestId('confirm-answer-button'));
        expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
      }
      const truthfulCard = container.querySelector<HTMLButtonElement>(
        'button[data-is-silly="false"]',
      )!;
      await user.click(truthfulCard);
      await user.click(screen.getByTestId('confirm-answer-button'));
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // Return to Lobby -> verify 5/5 unlocked -> Return Home -> verify 11 ∕ 25 badges
    await user.click(screen.getByTestId('back-to-lobby-after-clear'));
    for (const s of [1, 2, 3, 4, 5]) {
      expect(screen.getByTestId(`badge-slot-${s}`)).toHaveAttribute('data-unlocked', 'true');
    }
    await user.click(screen.getByTestId('back-button'));
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('11 ∕ 25');

    // Open Parent Notes Drawer -> verify 5 Math tabs, total 13 / 60, and 5th Deep Thinking tab
    await user.click(screen.getByTestId('open-parent-notes-button'));
    const drawer = screen.getByTestId('parent-notes-drawer');
    expect(drawer).toHaveTextContent('13 / 60');
    expect(within(drawer).getByTestId('parent-subject-math')).toHaveTextContent('11 / 25');
    await user.click(within(drawer).getByTestId('parent-tab-math-1a-deep-thinking'));
    expect(within(drawer).getByTestId('parent-unit-badges')).toHaveTextContent('5 / 5');
    expect(drawer).toHaveTextContent('2 問邏輯排除漏看其中一條線索');
    await user.click(within(drawer).getByTestId('close-parent-notes-button'));

    // Strict 8-key localStorage isolation & preservation of existing U6-U9 + Mandarin L1 progress
    const finalProgress = JSON.parse(window.localStorage.getItem(PROGRESS_STORAGE_KEY)!);
    expect(finalProgress.units['math-1a-unit06-addition'].unlockedStages).toEqual([1, 2]);
    expect(finalProgress.units['math-1a-unit07-shapes'].unlockedStages).toEqual([1]);
    expect(finalProgress.units['math-1a-unit08-subtraction'].unlockedStages).toEqual([1]);
    expect(finalProgress.units['math-1a-unit09-clock'].unlockedStages).toEqual([1, 2]);
    expect(finalProgress.units['mandarin-1a-lesson01-walk'].unlockedStages).toEqual([1, 2]);
    expect(finalProgress.units['math-1a-deep-thinking'].unlockedStages).toEqual([1, 2, 3, 4, 5]);

    expect(window.localStorage.getItem(FUTURE_EXTENSION_STORAGE_KEYS.visualAtlas)).toBe(atlasSentinel);
    expect(window.localStorage.getItem(FUTURE_EXTENSION_STORAGE_KEYS.feynmanLab)).toBe(feynmanSentinel);
    expect(window.localStorage.getItem(MANDARIN_VISUAL_ATLAS_STORAGE_KEY)).toBe(mandAtlasSentinel);
    expect(window.localStorage.getItem(MANDARIN_FEYNMAN_STORAGE_KEY)).toBe(mandFeynmanSentinel);
    expect(window.localStorage.getItem(MOCK_EXAM_STORAGE_KEY)).toBe(mockSentinel);
    expect(window.localStorage.getItem(ACTIVE_SEMESTER_STORAGE_KEY)).toBe(semesterSentinel);

    const allowedKeys = new Set([
      PROGRESS_STORAGE_KEY,
      FUTURE_EXTENSION_STORAGE_KEYS.visualAtlas,
      FUTURE_EXTENSION_STORAGE_KEYS.feynmanLab,
      MANDARIN_VISUAL_ATLAS_STORAGE_KEY,
      MANDARIN_FEYNMAN_STORAGE_KEY,
      MOCK_EXAM_STORAGE_KEY,
      ACTIVE_SEMESTER_STORAGE_KEY,
      RECENT_POOL_STORAGE_KEY,
    ]);
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i)!;
      expect(allowedKeys.has(k), `Unexpected localStorage key created: ${k}`).toBe(true);
    }
  }, 30_000);
});
