import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CONFIRM_SELECT_PROMPT } from '../ConfirmAnswerBar';
import { Stage3RotatedShapes } from '../../../units/math-1a-unit07-shapes/stages/Stage3RotatedShapes';
import { Stage2LookAlikeMagnifier } from '../../../units/mandarin-1a-lesson04-ask/stages/Stage2LookAlikeMagnifier';
import { TwoQuestionGuessGame } from '../../thinking/TwoQuestionGuessGame';
import { SillyAssistantCourtGame } from '../../thinking/SillyAssistantCourtGame';
import { FeynmanStage } from '../../feynman/FeynmanStage';
import { FEYNMAN_MISSIONS } from '../../feynman/feynmanEngine';
import { MandarinFeynmanStage } from '../../mandarinFeynman/MandarinFeynmanStage';
import { MANDARIN_FEYNMAN_MISSIONS } from '../../mandarinFeynman/mandarinFeynmanEngine';
import { App } from '../../../App';
import { PROGRESS_STORAGE_KEY } from '../../../storage/progressStorage';
import { VISUAL_ATLAS_STORAGE_KEY } from '../../../storage/visualAtlasStorage';
import { FEYNMAN_STORAGE_KEY } from '../../../storage/feynmanStorage';
import { MANDARIN_VISUAL_ATLAS_STORAGE_KEY } from '../../mandarinAtlas/mandarinVisualAtlasStorage';
import { MANDARIN_FEYNMAN_STORAGE_KEY } from '../../mandarinFeynman/mandarinFeynmanStorage';
import { MOCK_EXAM_STORAGE_KEY } from '../../mockExam/mockExamStorage';
import { ACTIVE_SEMESTER_STORAGE_KEY } from '../../../semesters/semesterStorage';
import { RECENT_POOL_STORAGE_KEY } from '../../../utils/recentQuestionPool';

const ALLOWED_LOCAL_STORAGE_KEYS = new Set<string>([
  PROGRESS_STORAGE_KEY,
  VISUAL_ATLAS_STORAGE_KEY,
  FEYNMAN_STORAGE_KEY,
  MANDARIN_VISUAL_ATLAS_STORAGE_KEY,
  MANDARIN_FEYNMAN_STORAGE_KEY,
  MOCK_EXAM_STORAGE_KEY,
  ACTIVE_SEMESTER_STORAGE_KEY,
  RECENT_POOL_STORAGE_KEY,
]);

describe('Unified Select-Then-Confirm Answer Gate (先點選預選 ➔ 再按確認答案)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('enforces idle -> pre-selected -> switchable -> wrong-locked -> solved in Math U7 Stage 3 (delays straightening until confirmed wrong and preserves it while switching)', async () => {
    const user = userEvent.setup();
    const onMisconception = vi.fn();
    const { container } = render(
      <Stage3RotatedShapes
        roundKey={1}
        onProgressChange={vi.fn()}
        onMisconception={onMisconception}
        onStageComplete={vi.fn()}
      />,
    );

    const confirmBtn = screen.getByTestId('confirm-answer-button');
    expect(confirmBtn).toBeDisabled();
    expect(screen.getByTestId('rotated-shape-pad')).toHaveAttribute('data-straightened', 'false');

    const wrongBtns = Array.from(
      container.querySelectorAll<HTMLButtonElement>('button[data-correct="false"]'),
    );
    const correctBtn = container.querySelector<HTMLButtonElement>('button[data-correct="true"]')!;
    expect(wrongBtns.length).toBeGreaterThanOrEqual(2);

    // Pre-select wrong option #1 -> NO grading, NO misconception, NO straightening
    await user.click(wrongBtns[0]);
    expect(wrongBtns[0]).toHaveAttribute('aria-pressed', 'true');
    expect(wrongBtns[0]).toHaveAttribute('data-selected', 'true');
    expect(confirmBtn).toBeEnabled();
    expect(container.textContent).toContain(CONFIRM_SELECT_PROMPT);
    expect(screen.queryByTestId('gentle-amber-hint')).toBeNull();
    expect(screen.getByTestId('rotated-shape-pad')).toHaveAttribute('data-straightened', 'false');
    expect(onMisconception).not.toHaveBeenCalled();

    // Freely switch to wrong option #2 before confirming -> still NO grading
    await user.click(wrongBtns[1]);
    expect(wrongBtns[0]).toHaveAttribute('aria-pressed', 'false');
    expect(wrongBtns[1]).toHaveAttribute('aria-pressed', 'true');
    expect(onMisconception).not.toHaveBeenCalled();
    expect(screen.queryByTestId('gentle-amber-hint')).toBeNull();

    // Confirm wrong option #2 -> misconception recorded once, amber hint + shape straightens, confirm disables
    await user.click(confirmBtn);
    expect(onMisconception).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
    expect(screen.getByTestId('rotated-shape-pad')).toHaveAttribute('data-straightened', 'true');
    expect(confirmBtn).toBeDisabled();

    // Re-clicking the same wrong option is ignored (cannot re-submit same mistake)
    await user.click(wrongBtns[1]);
    expect(confirmBtn).toBeDisabled();
    expect(wrongBtns[1]).toHaveAttribute('aria-pressed', 'false');

    // Switch to correct option -> shape STAYS straightened, confirm re-enables, still not solved yet
    await user.click(correctBtn);
    expect(correctBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('rotated-shape-pad')).toHaveAttribute('data-straightened', 'true');
    expect(confirmBtn).toBeEnabled();
    expect(screen.queryByTestId('next-question-button')).toBeNull();

    // Confirm correct option -> swaps to next-question-button in place
    await user.click(confirmBtn);
    expect(screen.queryByTestId('confirm-answer-button')).toBeNull();
    expect(screen.getByTestId('next-question-button')).toBeInTheDocument();
  });

  it('preserves Mandarin L4 Stage 2 anti-spoiler plain-hanzi isolation while requiring Select-Then-Confirm', async () => {
    const user = userEvent.setup();
    const onMisconception = vi.fn();
    const { container } = render(
      <Stage2LookAlikeMagnifier
        roundKey={1}
        onProgressChange={vi.fn()}
        onMisconception={onMisconception}
        onStageComplete={vi.fn()}
      />,
    );

    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();
    expect(screen.getByTestId('magnifier-mystery-box')).toBeInTheDocument();
    expect(
      container.querySelectorAll('button .font-parent-plain[data-anti-spoiler="plain-hanzi"]'),
    ).toHaveLength(3);

    const wrongBtn = container.querySelector<HTMLButtonElement>('button[data-correct="false"]')!;
    const correctBtn = container.querySelector<HTMLButtonElement>('button[data-correct="true"]')!;

    // Pre-select wrong -> mystery box stays hidden, zero misconception, zero hint
    await user.click(wrongBtn);
    expect(wrongBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('confirm-answer-button')).toBeEnabled();
    expect(screen.getByTestId('magnifier-mystery-box')).toBeInTheDocument();
    expect(screen.queryByTestId('gentle-amber-hint')).toBeNull();
    expect(onMisconception).not.toHaveBeenCalled();

    // Confirm wrong -> amber hint + misconception once + confirm disabled
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(onMisconception).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();

    // Pre-select correct -> still mystery box until confirmed
    await user.click(correctBtn);
    expect(screen.getByTestId('magnifier-mystery-box')).toBeInTheDocument();
    expect(screen.getByTestId('confirm-answer-button')).toBeEnabled();

    // Confirm correct -> reveals golden hanzi and next-question-button
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('magnifier-revealed-hanzi')).toBeInTheDocument();
    expect(screen.getByTestId('next-question-button')).toBeInTheDocument();
  });

  it('keeps TwoQuestionGuessGame PR #9 equal brightness across pre-select, switch, wrong confirm, and solve', async () => {
    const user = userEvent.setup();
    const onAttemptWrong = vi.fn();
    const onSolved = vi.fn();

    render(
      <TwoQuestionGuessGame
        promptText="問完兩題後，猜出神祕卡片！"
        candidates={[
          { id: 'c1', label: '甲', data: { isRound: false, isBlue: false } },
          { id: 'c2', label: '乙', data: { isRound: true, isBlue: false } },
          { id: 'c3', label: '丙', data: { isRound: true, isBlue: true } },
          { id: 'c4', label: '丁', data: { isRound: false, isBlue: true } },
        ]}
        targetId="c3"
        questions={[
          { id: 'q1', questionText: '是圓形嗎？', predicate: (d) => d.isRound },
          { id: 'q2', questionText: '是藍色嗎？', predicate: (d) => d.isBlue },
        ]}
        renderCandidate={(candidate) => <span>{candidate.label}</span>}
        wrongChoiceHint="再核對兩個線索喔！"
        askFirstHint="先按上面發問鈕看線索喔！"
        onAttemptWrong={onAttemptWrong}
        onSolved={onSolved}
        solvedAction={
          <button type="button" data-testid="custom-solved-next">
            下一關
          </button>
        }
      />,
    );

    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();
    await user.click(screen.getByTestId('two-q-ask-0'));
    await user.click(screen.getByTestId('two-q-ask-1'));

    const c1 = screen.getByTestId('two-q-candidate-c1');
    const c2 = screen.getByTestId('two-q-candidate-c2');
    const c3 = screen.getByTestId('two-q-candidate-c3');
    const c4 = screen.getByTestId('two-q-candidate-c4');
    const allCards = [c1, c2, c3, c4];

    // All 4 cards equally bright & un-eliminated after both clues
    expect(new Set(allCards.map((c) => c.className)).size).toBe(1);
    for (const card of allCards) {
      expect(card).toHaveClass('opacity-100');
      expect(card).not.toHaveAttribute('data-eliminated');
    }

    // Pre-select wrong c1 -> no grading yet, still opacity-100
    await user.click(c1);
    expect(c1).toHaveAttribute('aria-pressed', 'true');
    expect(c1).toHaveClass('opacity-100');
    expect(onAttemptWrong).not.toHaveBeenCalled();

    // Switch to wrong c2 before confirming -> still no grading
    await user.click(c2);
    expect(c1).toHaveAttribute('aria-pressed', 'false');
    expect(c2).toHaveAttribute('aria-pressed', 'true');
    expect(onAttemptWrong).not.toHaveBeenCalled();

    // Confirm wrong c2 -> calls onAttemptWrong once, disables confirm, keeps all 4 cards enabled & opacity-100
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(onAttemptWrong).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();
    for (const card of allCards) {
      expect(card).not.toBeDisabled();
      expect(card).toHaveClass('opacity-100');
      expect(card).not.toHaveAttribute('data-eliminated');
    }

    // Re-click same wrong c2 -> ignored
    await user.click(c2);
    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();

    // Select target c3 -> confirm -> solved & renders solvedAction in place
    await user.click(c3);
    expect(screen.getByTestId('confirm-answer-button')).toBeEnabled();
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(onSolved).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('confirm-answer-button')).toBeNull();
    expect(screen.getByTestId('custom-solved-next')).toBeInTheDocument();
  });

  it('enforces Select-Then-Confirm in SillyAssistantCourtGame for both pick-silly and pick-truthful modes', async () => {
    const user = userEvent.setup();
    const cards = [
      {
        id: 'card-truth',
        neutralTag: '廣播牌甲',
        statement: '正方形轉斜還是正方形。',
        isSilly: false,
        misconceptionOnWrong: 'thinking_logic_mix' as const,
        wrongHint: '這張說得對，請找說錯的牌！',
      },
      {
        id: 'card-silly',
        neutralTag: '廣播牌乙',
        statement: '正方形轉斜就變成圓形。',
        isSilly: true,
        misconceptionOnWrong: 'thinking_logic_mix' as const,
        wrongHint: '這張說錯了，請找說得對的牌！',
      },
    ] as const;

    // 1. Default mode: pick-silly
    const onWrong1 = vi.fn();
    const onSolved1 = vi.fn();
    const { unmount } = render(
      <SillyAssistantCourtGame
        promptText="點出說錯的牌！"
        evidenceVisual={<div>證據</div>}
        cards={[cards[0], cards[1]]}
        onAttemptWrong={onWrong1}
        onSolved={onSolved1}
        solvedAction={<button type="button" data-testid="court-next-1">下一題</button>}
      />,
    );

    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();
    await user.click(screen.getByTestId('silly-card-card-truth'));
    expect(onWrong1).not.toHaveBeenCalled();
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(onWrong1).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();

    await user.click(screen.getByTestId('silly-card-card-silly'));
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(onSolved1).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('court-next-1')).toBeInTheDocument();
    unmount();

    // 2. Deep Thinking mode: pick-truthful
    const onWrong2 = vi.fn();
    const onSolved2 = vi.fn();
    render(
      <SillyAssistantCourtGame
        promptText="點出理由說得對的牌！"
        evidenceVisual={<div>證據</div>}
        cards={[cards[0], cards[1]]}
        selectionMode="pick-truthful"
        onAttemptWrong={onWrong2}
        onSolved={onSolved2}
        solvedAction={<button type="button" data-testid="court-next-2">過關</button>}
      />,
    );

    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();
    await user.click(screen.getByTestId('silly-card-card-silly'));
    expect(onWrong2).not.toHaveBeenCalled();
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(onWrong2).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();

    await user.click(screen.getByTestId('silly-card-card-truth'));
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(onSolved2).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('court-next-2')).toBeInTheDocument();
  });

  it('enforces Select-Then-Confirm in Dual-Subject StarFox Feynman Labs Step 1 & Step 2 and keeps Step 3 untouched', async () => {
    const user = userEvent.setup();

    // Math FeynmanStage
    const mathMission = FEYNMAN_MISSIONS[0];
    const { container: mathContainer, unmount: unmountMath } = render(
      <FeynmanStage
        mission={mathMission}
        onBackToHub={vi.fn()}
        onSelectNextMission={vi.fn()}
        onMissionCompleted={vi.fn()}
        onOpenParentNotes={vi.fn()}
      />,
    );

    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-step', '1');
    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();

    const m1Wrong = mathContainer.querySelector<HTMLButtonElement>('button[data-correct="false"]')!;
    const m1Right = mathContainer.querySelector<HTMLButtonElement>('button[data-correct="true"]')!;
    await user.click(m1Wrong);
    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-step', '1');
    expect(screen.queryByTestId('gentle-amber-hint')).toBeNull();
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();
    // Re-clicking same wrong option stays locked
    await user.click(m1Wrong);
    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();

    await user.click(m1Right);
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-step', '2');
    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();

    const m2Right = mathContainer.querySelector<HTMLButtonElement>('button[data-correct="true"]')!;
    await user.click(m2Right);
    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-step', '2');
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-step', '3');
    expect(screen.queryByTestId('confirm-answer-button')).toBeNull();
    expect(screen.getByTestId('feynman-complete-button')).toBeInTheDocument();
    unmountMath();

    // Mandarin FeynmanStage (Mission #5 「和」 anti-spoiler check)
    const mandarinMission = MANDARIN_FEYNMAN_MISSIONS.find(
      (m) => m.id === 'mandarin-feynman-he-sound',
    )!;
    const { container: zhContainer } = render(
      <MandarinFeynmanStage
        mission={mandarinMission}
        onBackToHub={vi.fn()}
        onSelectNextMission={vi.fn()}
        onMissionCompleted={vi.fn()}
        onOpenParentNotes={vi.fn()}
      />,
    );

    expect(screen.getByTestId('mandarin-feynman-stage')).toHaveAttribute('data-step', '1');
    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();

    const z1Wrong = zhContainer.querySelector<HTMLButtonElement>('button[data-correct="false"]')!;
    const z1Right = zhContainer.querySelector<HTMLButtonElement>('button[data-correct="true"]')!;
    await user.click(z1Wrong);
    expect(screen.queryByTestId('gentle-amber-hint')).toBeNull();
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();
    // Anti-spoiler plain Hanzi preserved inside feedback/options
    expect(
      zhContainer.querySelectorAll('.font-parent-plain[data-anti-spoiler="plain-hanzi"]').length,
    ).toBeGreaterThanOrEqual(3);

    await user.click(z1Right);
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('mandarin-feynman-stage')).toHaveAttribute('data-step', '2');
    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();

    const z2Right = zhContainer.querySelector<HTMLButtonElement>('button[data-correct="true"]')!;
    await user.click(z2Right);
    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('mandarin-feynman-stage')).toHaveAttribute('data-step', '3');
    expect(screen.queryByTestId('confirm-answer-button')).toBeNull();
    expect(screen.getByTestId('mandarin-feynman-complete-button')).toBeInTheDocument();
  });

  it('adds ZERO new localStorage keys when exercising Select-Then-Confirm flows in App', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    // Enter Math U6 Stage 1 -> pre-select wrong -> confirm -> select correct -> confirm
    await user.click(screen.getByTestId('enter-unit06-button'));
    await user.click(screen.getByTestId('lobby-stage-1'));
    const wrongBtn = container.querySelector<HTMLButtonElement>('button[data-correct="false"]')!;
    await user.click(wrongBtn);
    await user.click(screen.getByTestId('confirm-answer-button'));
    const rightBtn = container.querySelector<HTMLButtonElement>('button[data-correct="true"]')!;
    await user.click(rightBtn);
    await user.click(screen.getByTestId('confirm-answer-button'));

    for (const key of Object.keys(window.localStorage)) {
      expect(ALLOWED_LOCAL_STORAGE_KEYS.has(key), `Unexpected localStorage key: ${key}`).toBe(true);
    }
  });
});
