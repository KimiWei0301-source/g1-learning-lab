import { useState } from 'react';
import {
  generateStage3Round,
  type Stage3EquationQuestion,
} from '../engine/subtractionEngine';
import { getUnit08MisconceptionHint } from '../data/subtractionData';
import type { U8StageRunProps } from './Stage1F1PitTakeAway';
import { ScenarioPicture } from '../components/StoryBeatIllustration';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { PromptHeading } from '../../../components/layout/PromptHeading';
import {
  CONFIRM_SELECT_PROMPT,
  ConfirmAnswerBar,
} from '../../../components/shared/ConfirmAnswerBar';

export function Stage3ZeroAndEquation({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: U8StageRunProps) {
  const [questions] = useState<Stage3EquationQuestion[]>(() => generateStage3Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '看左邊情境圖，選出最正確的減法算式！',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const handleSelect = (optId: string) => {
    if (solved || optId === selectedWrongId) return;
    setPendingId(optId);
    setSelectedWrongId(null);
    setFeedback({ tone: 'idle', message: CONFIRM_SELECT_PROMPT });
  };

  const handleConfirm = () => {
    if (solved || !pendingId) return;
    const opt = currentQ.options.find((o) => o.id === pendingId);
    if (!opt) return;

    if (opt.isCorrect) {
      setSolved(true);
      setPendingId(null);
      setSelectedWrongId(null);
      setFeedback({
        tone: 'success',
        message: `答對了！正確的算式就是 ${opt.label}！`,
      });
    } else {
      setSelectedWrongId(opt.id);
      setPendingId(null);
      const code = opt.misconception ?? 'sub_zero_trap';
      onMisconception(code);
      const zeroVar =
        currentQ.scenarioKind === 'minus-zero'
          ? 'minus-zero'
          : currentQ.scenarioKind === 'minus-self'
            ? 'minus-self'
            : undefined;
      setFeedback({
        tone: 'hint',
        message: getUnit08MisconceptionHint(code, zeroVar),
      });
    }
  };

  const advance = () => {
    if (isLast) {
      onStageComplete();
      return;
    }
    const nextIdx = qIndex + 1;
    setQIndex(nextIdx);
    setSolved(false);
    setPendingId(null);
    setSelectedWrongId(null);
    setFeedback({ tone: 'idle', message: '看左邊情境圖，選出最正確的減法算式！' });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 max-w-[1360px] w-full mx-auto"
      data-testid="u8-stage-3-view"
    >
      <PromptHeading text={currentQ.promptText} />

      <div className="flex-1 min-h-0 grid grid-cols-12 gap-4 xl:gap-6 items-center">
        <div className="col-span-6 flex items-center justify-center">
          <ScenarioPicture
            kind={currentQ.scenarioKind}
            left={currentQ.left}
            right={currentQ.right}
          />
        </div>

        <div className="col-span-6 flex flex-col gap-3 justify-center">
          {currentQ.options.map((opt) => {
            const isWinner = solved && opt.isCorrect;
            const isSelected = !solved && pendingId === opt.id;
            const isWrongPicked = !solved && selectedWrongId === opt.id;
            return (
              <TouchButton
                key={opt.id}
                variant={
                  isWinner ? 'success' : isSelected ? 'selected' : isWrongPicked ? 'amber' : 'neutral'
                }
                aria-pressed={isSelected}
                onClick={() => handleSelect(opt.id)}
                disabled={solved}
                className="w-full min-h-[72px] xl:min-h-[82px] text-[28px] xl:text-[32px] font-clock-num tracking-wide"
                data-testid={`choice-option-${opt.id}`}
                data-correct={opt.isCorrect ? 'true' : 'false'}
                data-selected={isSelected ? 'true' : 'false'}
              >
                {opt.label}
              </TouchButton>
            );
          })}
        </div>
      </div>

      <ConfirmAnswerBar
        feedback={feedback}
        canConfirm={Boolean(pendingId)}
        solved={solved}
        onConfirm={handleConfirm}
        nextAction={
          <TouchButton
            variant="primary"
            onClick={advance}
            className="px-5 text-[26px] xl:text-[28px] shrink-0 whitespace-nowrap"
            data-testid="next-question-button"
          >
            <ZhuyinText text={isLast ? '領取徽章！' : '下一題 ▶'} className="leading-[1.2]" />
          </TouchButton>
        }
      />
    </div>
  );
}
