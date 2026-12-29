import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TwoQuestionGuessGame } from '../TwoQuestionGuessGame';
import type { TwoQuestionCandidate, TwoQuestionPrompt } from '../../../types/thinking';

interface TestCardData {
  isRed: boolean;
  isRound: boolean;
}

const TEST_CANDIDATES: readonly TwoQuestionCandidate<TestCardData>[] = [
  { id: 'red-round', data: { isRed: true, isRound: true }, label: '紅圓卡' },
  { id: 'blue-round', data: { isRed: false, isRound: true }, label: '藍圓卡' },
  { id: 'red-square', data: { isRed: true, isRound: false }, label: '紅方卡' },
  { id: 'blue-square', data: { isRed: false, isRound: false }, label: '藍方卡' },
];

const TEST_QUESTIONS: readonly [TwoQuestionPrompt<TestCardData>, TwoQuestionPrompt<TestCardData>] = [
  { id: 'q-red', questionText: '是紅色的嗎？', predicate: (item) => item.isRed },
  { id: 'q-round', questionText: '是圓形的嗎？', predicate: (item) => item.isRound },
];

describe('TwoQuestionGuessGame (no auto-elimination reasoning)', () => {
  it('keeps all 4 candidate cards enabled, identically bright, and unmarked after asking both questions', async () => {
    const user = userEvent.setup();
    const renderCandidateSpy = vi.fn((cand: TwoQuestionCandidate<TestCardData>, eliminated: boolean) => (
      <span data-testid={`visual-${cand.id}`} data-render-eliminated={String(eliminated)}>
        {cand.label}
      </span>
    ));
    const onAttemptWrong = vi.fn();
    const onSolved = vi.fn();

    render(
      <TwoQuestionGuessGame
        promptText="問 2 個問題，找出目標卡片！"
        candidates={TEST_CANDIDATES}
        targetId="blue-round"
        questions={TEST_QUESTIONS}
        renderCandidate={renderCandidateSpy}
        askFirstHint="先問完兩題再選喔！"
        wrongChoiceHint="再對照上面線索看看喔！"
        readyToPickMessage="兩題都問完了！對照線索選出正確卡片！"
        onAttemptWrong={onAttemptWrong}
        onSolved={onSolved}
      />,
    );

    const getCandidateButtons = () =>
      TEST_CANDIDATES.map((c) => screen.getByTestId(`two-q-candidate-${c.id}`));

    // Clicking a candidate before asking 2 questions shows amber askFirstHint without recording error
    await user.click(screen.getByTestId('two-q-candidate-red-round'));
    expect(screen.getByTestId('gentle-amber-hint')).toHaveTextContent('先問完兩題再選喔！');
    expect(onAttemptWrong).not.toHaveBeenCalled();
    expect(onSolved).not.toHaveBeenCalled();

    // Ask Question 1 -> target is blue-round -> "不是喔！"
    await user.click(screen.getByTestId('two-q-ask-0'));
    expect(screen.getByTestId('two-q-answer-0')).toHaveTextContent('不是喔！');
    expect(screen.getByTestId('two-q-ask-0')).toHaveAttribute('data-asked', 'true');
    expect(screen.getByTestId('two-q-ask-0').className).toContain('opacity-100');
    expect(screen.getByTestId('two-q-ask-0').className).not.toContain('opacity-50');

    // Still requires asking Question 2 before picking
    await user.click(screen.getByTestId('two-q-candidate-blue-round'));
    expect(screen.getByTestId('gentle-amber-hint')).toHaveTextContent('先問完兩題再選喔！');
    expect(onSolved).not.toHaveBeenCalled();

    // Ask Question 2 -> target is blue-round -> "是喔！"
    await user.click(screen.getByTestId('two-q-ask-1'));
    expect(screen.getByTestId('two-q-answer-0')).toHaveTextContent('不是喔！');
    expect(screen.getByTestId('two-q-answer-1')).toHaveTextContent('是喔！');
    expect(screen.getByTestId('two-q-ask-1')).toHaveAttribute('data-asked', 'true');
    expect(screen.getByTestId('two-q-ask-1').className).toContain('opacity-100');

    // Core requirement: ALL 4 candidate cards stay enabled, unmarked, full brightness, 100% identical style
    const buttons = getCandidateButtons();
    expect(buttons).toHaveLength(4);
    const classSet = new Set<string>();
    for (const btn of buttons) {
      expect(btn).not.toBeDisabled();
      expect(btn).not.toHaveAttribute('data-eliminated');
      expect(btn.className).not.toMatch(/opacity-35|grayscale|cursor-not-allowed/);
      classSet.add(btn.className);
    }
    expect(classSet.size).toBe(1);
    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();

    // renderCandidate backward-compatible 2nd arg is ALWAYS false
    expect(renderCandidateSpy.mock.calls.every(([, eliminated]) => eliminated === false)).toBe(true);
  });

  it('requires Select-Then-Confirm, guides wrong choices with zero-red-X amber clue-contradiction hints without graying out cards, and allows retrying until solved', async () => {
    const user = userEvent.setup();
    const onAttemptWrong = vi.fn();
    const onSolved = vi.fn();

    render(
      <TwoQuestionGuessGame
        promptText="問 2 個問題，找出目標卡片！"
        candidates={TEST_CANDIDATES}
        targetId="red-round"
        questions={TEST_QUESTIONS}
        renderCandidate={(cand) => <span>{cand.label}</span>}
        askFirstHint="先問完兩題喔！"
        wrongChoiceHint="再對照上面看看喔！"
        wrongMisconception="classify_rule_mix"
        onAttemptWrong={onAttemptWrong}
        onSolved={onSolved}
      />,
    );

    await user.click(screen.getByTestId('two-q-ask-0'));
    await user.click(screen.getByTestId('two-q-ask-1'));

    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();

    // 1. Pre-select card contradicting Clue 1 only (blue-round) -> NO grading until confirming
    await user.click(screen.getByTestId('two-q-candidate-blue-round'));
    expect(screen.getByTestId('two-q-candidate-blue-round')).toHaveAttribute('data-selected', 'true');
    expect(screen.getByTestId('confirm-answer-button')).not.toBeDisabled();
    expect(onAttemptWrong).not.toHaveBeenCalled();
    expect(screen.queryByTestId('gentle-amber-hint')).toBeNull();

    // Confirm wrong choice -> triggers amber clue hint & locks same wrong card until switching
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(onAttemptWrong).toHaveBeenCalledTimes(1);
    expect(onAttemptWrong).toHaveBeenLastCalledWith('classify_rule_mix');
    expect(onSolved).not.toHaveBeenCalled();
    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();

    const hint1 = screen.getByTestId('gentle-amber-hint');
    expect(hint1).toHaveTextContent('第 1 題線索');
    expect(hint1).toHaveTextContent('再對照上面看看喔！');
    expect(hint1.textContent).not.toContain('❌');

    // Re-clicking same wrong card does not re-enable confirm button
    await user.click(screen.getByTestId('two-q-candidate-blue-round'));
    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();

    // All 4 cards remain clickable & non-grayed
    for (const c of TEST_CANDIDATES) {
      const btn = screen.getByTestId(`two-q-candidate-${c.id}`);
      expect(btn).not.toBeDisabled();
      expect(btn).not.toHaveAttribute('data-eliminated');
      expect(btn.className).not.toMatch(/opacity-35|grayscale|cursor-not-allowed/);
    }

    // 2. Select & confirm card contradicting Clue 2 only (red-square) — previous wrong card returns to white
    await user.click(screen.getByTestId('two-q-candidate-red-square'));
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(onAttemptWrong).toHaveBeenCalledTimes(2);
    expect(screen.getByTestId('gentle-amber-hint')).toHaveTextContent('第 2 題線索');
    expect(screen.getByTestId('two-q-candidate-blue-round').className).toContain('bg-white');

    // 3. Select & confirm card contradicting BOTH clues (blue-square)
    await user.click(screen.getByTestId('two-q-candidate-blue-square'));
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(onAttemptWrong).toHaveBeenCalledTimes(3);
    expect(screen.getByTestId('gentle-amber-hint')).toHaveTextContent('兩題線索都不符合');

    // 4. Deduce, select & confirm the correct card (red-round) -> solved!
    await user.click(screen.getByTestId('two-q-candidate-red-round'));
    expect(onSolved).not.toHaveBeenCalled();
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(onSolved).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('success-feedback')).toBeInTheDocument();
    expect(screen.getByTestId('two-q-candidate-red-round').className).toContain('bg-emerald-50');
    for (const c of TEST_CANDIDATES) {
      expect(screen.getByTestId(`two-q-candidate-${c.id}`)).toBeDisabled();
    }
  });

  it('preserves default Unit 9 copy compatibility without obsolete auto-dim wording', async () => {
    const user = userEvent.setup();
    render(
      <TwoQuestionGuessGame
        promptText="猜猜哪班列車要發車？"
        candidates={TEST_CANDIDATES}
        targetId="red-round"
        questions={TEST_QUESTIONS}
        renderCandidate={(cand) => <span>{cand.label}</span>}
        askFirstHint="先點上面兩張問題卡問完站長喔！"
        wrongChoiceHint="再對照上面看看列車時鐘喔！"
        onAttemptWrong={() => {}}
        onSolved={() => {}}
      />,
    );

    await user.click(screen.getByTestId('two-q-ask-0'));
    await user.click(screen.getByTestId('two-q-ask-1'));

    const game = screen.getByTestId('two-question-guess-game');
    expect(game.textContent).toContain('對照線索選出對的列車');
    expect(game.textContent).not.toContain('亮著');
  });
});
