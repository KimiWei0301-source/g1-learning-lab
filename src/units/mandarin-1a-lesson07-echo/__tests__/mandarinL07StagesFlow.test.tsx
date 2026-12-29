import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../../App';
import { UNIT_REGISTRY } from '../../../registry/unitRegistry';
import {
  FUTURE_EXTENSION_STORAGE_KEYS,
  PROGRESS_STORAGE_KEY,
} from '../../../storage/progressStorage';
import { LESSON07_OFFICIAL_CHARS } from '../engine/mandarinL07Engine';

describe('Mandarin 1A Lesson 7 《回音》 Full 5-Stage Flow & Isolation', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('shows all 7 Mandarin lessons on HomePage, expands ParentNotesDrawer to 7 tabs, and completes all 5 stages with PR #9 equal brightness & storage isolation', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    const mandarinUnits = UNIT_REGISTRY.filter((u) => u.subject === 'mandarin' && u.available);
    const expectedMandarinCapacity = mandarinUnits.reduce((sum, u) => sum + u.stages.length, 0);
    expect(mandarinUnits).toHaveLength(7);
    expect(expectedMandarinCapacity).toBe(35);

    // 1. Switch to Mandarin tab and confirm 7 cards + dynamic badge counter
    await user.click(screen.getByTestId('subject-tab-mandarin'));
    expect(screen.getByTestId('total-badge-count').textContent).toContain(
      `0 ∕ ${expectedMandarinCapacity}`,
    );
    expect(screen.getByTestId('enter-mandarin-l07-button')).toBeInTheDocument();

    // 2. Verify ParentNotesDrawer auto-expands to 7 Mandarin tabs with L7 10 chars in plain font
    await user.click(screen.getByTestId('open-parent-notes-button'));
    expect(screen.getByTestId('parent-notes-drawer')).toHaveClass('font-parent-plain');
    await user.click(screen.getByTestId('parent-subject-mandarin'));
    const l7Tab = screen.getByTestId('parent-tab-mandarin-1a-lesson07-echo');
    expect(l7Tab).toBeInTheDocument();
    await user.click(l7Tab);
    const cheatsheet = screen.getByTestId('parent-mandarin-cheatsheet');
    expect(cheatsheet.textContent).toContain('本課 10 生字');
    for (const ch of LESSON07_OFFICIAL_CHARS) {
      expect(cheatsheet.textContent).toContain(ch);
    }
    await user.click(screen.getByTestId('close-parent-notes-button'));

    // 3. Enter L7 Lobby
    await user.click(screen.getByTestId('enter-mandarin-l07-button'));
    expect(screen.getByTestId('unit-lobby-page')).toHaveAttribute(
      'data-unit-id',
      'mandarin-1a-lesson07-echo',
    );

    // 4. Stage 1: Valley Reading (verify anti-spoiler plain Hanzi card + wrong amber hint + 4-question clear)
    await user.click(screen.getByTestId('lobby-stage-1'));
    expect(screen.getByTestId('m1l7-stage-1-view')).toBeInTheDocument();
    for (let q = 0; q < 4; q += 1) {
      const targetHanzi = screen.getByTestId('stage1-target-hanzi');
      expect(targetHanzi).toHaveClass('font-parent-plain');
      expect(targetHanzi).toHaveAttribute('data-anti-spoiler', 'plain-hanzi');
      if (q === 0) {
        const wrongBtn = container.querySelector<HTMLButtonElement>('button[data-correct="false"]');
        expect(wrongBtn).not.toBeNull();
        await user.click(wrongBtn!);
        expect(screen.queryByTestId('gentle-amber-hint')).toBeNull();
        expect(screen.getByTestId('confirm-answer-button')).toBeEnabled();
        await user.click(screen.getByTestId('confirm-answer-button'));
        expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
      }
      const correctBtn = container.querySelector<HTMLButtonElement>('button[data-correct="true"]');
      expect(correctBtn).not.toBeNull();
      await user.click(correctBtn!);
      await user.click(screen.getByTestId('confirm-answer-button'));
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // 5. Stage 2: SoundRadicalVault (verify mystery ? pre-solve, 3 plain buttons, golden reveal post-solve)
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('m1l7-stage-2-view')).toBeInTheDocument();
    for (let q = 0; q < 4; q += 1) {
      expect(screen.getByTestId('vault-mystery-box')).toBeInTheDocument();
      const plainChoiceBtns = container.querySelectorAll(
        '[data-testid="m1l7-stage-2-view"] button .font-parent-plain[data-anti-spoiler="plain-hanzi"]',
      );
      expect(plainChoiceBtns).toHaveLength(3);
      if (q === 0) {
        const wrongBtn = container.querySelector<HTMLButtonElement>('button[data-correct="false"]');
        await user.click(wrongBtn!);
        await user.click(screen.getByTestId('confirm-answer-button'));
        expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
      }
      const correctBtn = container.querySelector<HTMLButtonElement>('button[data-correct="true"]');
      await user.click(correctBtn!);
      await user.click(screen.getByTestId('confirm-answer-button'));
      expect(screen.getByTestId('vault-revealed-hanzi')).toBeInTheDocument();
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // 6. Stage 3: CanyonEchoStage (verify data-solved false -> true + celebratory golden wave)
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('m1l7-stage-3-view')).toBeInTheDocument();
    for (let q = 0; q < 4; q += 1) {
      expect(screen.getByTestId('canyon-echo-stage')).toHaveAttribute('data-solved', 'false');
      if (q === 0) {
        const wrongBtn = container.querySelector<HTMLButtonElement>('button[data-correct="false"]');
        await user.click(wrongBtn!);
        await user.click(screen.getByTestId('confirm-answer-button'));
        expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
      }
      const correctBtn = container.querySelector<HTMLButtonElement>('button[data-correct="true"]');
      await user.click(correctBtn!);
      await user.click(screen.getByTestId('confirm-answer-button'));
      expect(screen.getByTestId('canyon-echo-stage')).toHaveAttribute('data-solved', 'true');
      expect(screen.getByTestId('canyon-echo-celebration')).toBeInTheDocument();
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // 7. Stage 4: Pattern-fill & 3-card Sentence Ordering
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('m1l7-stage-4-view')).toBeInTheDocument();
    for (let q = 0; q < 4; q += 1) {
      const kind = screen.getByTestId('m1l7-stage-4-view').getAttribute('data-question-kind');
      if (kind === 'pattern-fill') {
        const correctBtn = container.querySelector<HTMLButtonElement>('button[data-correct="true"]');
        await user.click(correctBtn!);
        await user.click(screen.getByTestId('confirm-answer-button'));
      } else {
        await user.click(screen.getByTestId('sent-card-0'));
        await user.click(screen.getByTestId('sent-card-1'));
        await user.click(screen.getByTestId('sent-card-2'));
        await user.click(screen.getByTestId('sentence-submit-button'));
      }
      await user.click(screen.getByTestId('next-question-button'));
    }
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // 8. Stage 5: Three Shared Thinking Games (PR #9 equal brightness verified!)
    await user.click(screen.getByTestId('go-next-stage-button'));
    expect(screen.getByTestId('m1l7-stage-5-view')).toBeInTheDocument();

    // Game 1: TwoQuestionGuessGame — ask both questions, verify ALL 4 cards remain equally bright & enabled (PR #9)
    await user.click(screen.getByTestId('two-q-ask-0'));
    await user.click(screen.getByTestId('two-q-ask-1'));
    const allCandCards = screen
      .getAllByRole('button')
      .filter((b) => (b.getAttribute('data-testid') ?? '').startsWith('two-q-candidate-'));
    expect(allCandCards).toHaveLength(4);
    for (const card of allCandCards) {
      expect(card).not.toBeDisabled();
      expect(card).not.toHaveAttribute('data-eliminated');
    }
    expect(new Set(allCandCards.map((c) => c.className)).size).toBe(1);
    expect(screen.getByTestId('two-question-guess-game').textContent).not.toContain('亮著的');

    const targetCard = allCandCards.find((b) => b.getAttribute('data-correct') === 'true');
    expect(targetCard).toBeDefined();
    await user.click(targetCard!);
    await user.click(screen.getByTestId('confirm-answer-button'));
    await user.click(screen.getByTestId('next-question-button'));

    // Game 2: SillyAssistantCourtGame — click truthful first -> confirm for amber hint, then silly card -> confirm
    const truthCard = container.querySelector<HTMLButtonElement>('button[data-is-silly="false"]');
    await user.click(truthCard!);
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
    const sillyCard = container.querySelector<HTMLButtonElement>('button[data-is-silly="true"]');
    await user.click(sillyCard!);
    await user.click(screen.getByTestId('confirm-answer-button'));
    await user.click(screen.getByTestId('next-question-button'));

    // Game 3: ThreeStepOrderGame
    await user.click(screen.getByTestId('order-card-0'));
    await user.click(screen.getByTestId('order-card-1'));
    await user.click(screen.getByTestId('order-card-2'));
    await user.click(screen.getByTestId('order-submit-button'));
    await user.click(screen.getByTestId('next-question-button'));
    expect(screen.getByTestId('stage-clear-view')).toBeInTheDocument();

    // 9. Confirm g1_learning_lab_progress_v1 updated cleanly & Visual Atlas / Feynman keys untouched
    const savedRaw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    expect(savedRaw).not.toBeNull();
    const saved = JSON.parse(savedRaw!);
    expect(saved.units['mandarin-1a-lesson07-echo'].unlockedStages).toEqual([1, 2, 3, 4, 5]);
    expect(saved.units['mandarin-1a-lesson07-echo'].misconceptionCounts.l07_reading_tone_mix).toBe(1);
    expect(saved.units['mandarin-1a-lesson07-echo'].misconceptionCounts.l07_sound_radical_mix).toBe(1);
    expect(saved.units['mandarin-1a-lesson07-echo'].misconceptionCounts.l07_echo_scene_mix).toBe(1);
    expect(saved.units['mandarin-1a-lesson07-echo'].misconceptionCounts.l07_thinking_logic_mix).toBe(1);
    expect(window.localStorage.getItem(FUTURE_EXTENSION_STORAGE_KEYS.visualAtlas)).toBeNull();
    expect(window.localStorage.getItem(FUTURE_EXTENSION_STORAGE_KEYS.feynmanLab)).toBeNull();
  }, 30_000);
});
