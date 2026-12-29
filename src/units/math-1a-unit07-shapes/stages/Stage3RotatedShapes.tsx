import { useState } from 'react';
import {
  generateStage3Round,
  type Stage3RotatedShapeQuestion,
} from '../engine/shapesEngine';
import { getUnit07MisconceptionHint } from '../data/shapesData';
import type { U7StageRunProps } from './Stage1RollAndStack';
import { RotatedShapeVisual } from '../components/ShapeStampAndTangramPad';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { PromptHeading } from '../../../components/layout/PromptHeading';
import {
  CONFIRM_SELECT_PROMPT,
  ConfirmAnswerBar,
} from '../../../components/shared/ConfirmAnswerBar';

export function Stage3RotatedShapes({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: U7StageRunProps) {
  const [questions] = useState<Stage3RotatedShapeQuestion[]>(() => generateStage3Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [showStraightHint, setShowStraightHint] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '觀察左邊旋轉後的形狀，選出它真正的名字！',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;
  const straightened = solved || showStraightHint;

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
        message: `答對了！轉正後看更清楚，它就是「${opt.label}」！`,
      });
    } else {
      setSelectedWrongId(opt.id);
      setPendingId(null);
      setShowStraightHint(true);
      const code = opt.misconception ?? 'rotated_shape_trap';
      onMisconception(code);
      setFeedback({
        tone: 'hint',
        message: getUnit07MisconceptionHint(code),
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
    setShowStraightHint(false);
    setFeedback({
      tone: 'idle',
      message: '觀察左邊旋轉後的形狀，選出它真正的名字！',
    });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 max-w-[1360px] w-full mx-auto"
      data-testid="u7-stage-3-view"
    >
      <PromptHeading text={currentQ.promptText} />

      <div className="flex-1 min-h-0 grid grid-cols-12 gap-4 xl:gap-6 items-center">
        <div className="col-span-6 flex items-center justify-center">
          <RotatedShapeVisual
            key={currentQ.id}
            shape={currentQ.targetShape}
            angleDeg={currentQ.angleDeg}
            sizeScale={currentQ.sizeScale}
            color={currentQ.color}
            straightened={straightened}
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
                className="w-full min-h-[72px] xl:min-h-[82px] text-[28px] xl:text-[32px]"
                data-testid={`choice-option-${opt.id}`}
                data-correct={opt.isCorrect ? 'true' : 'false'}
                data-selected={isSelected ? 'true' : 'false'}
              >
                <ZhuyinText text={opt.label} className="leading-[1.2]" />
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
