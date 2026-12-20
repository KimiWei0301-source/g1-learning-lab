import { useState } from 'react';
import {
  generateStage2Round,
  type PlaneShapeKind,
  type Stage2StampQuestion,
  type U7ChoiceOption,
} from '../engine/shapesEngine';
import { getUnit07MisconceptionHint } from '../data/shapesData';
import type { U7StageRunProps } from './Stage1RollAndStack';
import { StampPadVisual } from '../components/ShapeStampAndTangramPad';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';

export function Stage2StampFaces({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: U7StageRunProps) {
  const [questions] = useState<Stage2StampQuestion[]>(() => generateStage2Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '點「壓印看看！」觀察紙上的印記，再選出右邊形狀！',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const handleChoose = (opt: U7ChoiceOption<PlaneShapeKind>) => {
    if (solved) return;
    if (opt.isCorrect) {
      setSolved(true);
      setSelectedWrongId(null);
      setFeedback({
        tone: 'success',
        message: `答對了！平平壓在紙上印出來的就是「${opt.label}」！`,
      });
    } else {
      setSelectedWrongId(opt.id);
      const code = opt.misconception ?? 'stamp_face_error';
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
    setSelectedWrongId(null);
    setFeedback({
      tone: 'idle',
      message: '點「壓印看看！」觀察紙上的印記，再選出右邊形狀！',
    });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 max-w-5xl w-full mx-auto"
      data-testid="u7-stage-2-view"
    >
      <div className="shrink-0 text-center">
        <p className="text-xl xl:text-3xl font-bold text-slate-900" data-testid="question-prompt">
          <ZhuyinText text={currentQ.promptText} />
        </p>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-12 gap-5 items-center">
        <div className="col-span-7 flex items-center justify-center">
          <StampPadVisual
            key={currentQ.id}
            solid={currentQ.solid}
            targetShape={currentQ.targetShape}
            solved={solved}
          />
        </div>

        <div className="col-span-5 flex flex-col gap-3.5 justify-center">
          {currentQ.options.map((opt) => {
            const isWinner = solved && opt.isCorrect;
            const isWrongPicked = selectedWrongId === opt.id;
            return (
              <TouchButton
                key={opt.id}
                variant={isWinner ? 'success' : isWrongPicked ? 'amber' : 'neutral'}
                onClick={() => handleChoose(opt)}
                disabled={solved}
                className="w-full min-h-[74px] text-2xl xl:text-3xl"
                data-testid={`choice-option-${opt.id}`}
                data-correct={opt.isCorrect ? 'true' : 'false'}
              >
                <ZhuyinText text={opt.label} />
              </TouchButton>
            );
          })}
        </div>
      </div>

      <div className="shrink-0 flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <FeedbackBanner tone={feedback.tone} message={feedback.message} />
        </div>
        {solved && (
          <TouchButton
            variant="primary"
            onClick={advance}
            className="px-6 text-xl shrink-0"
            data-testid="next-question-button"
          >
            <ZhuyinText text={isLast ? '領取徽章！' : '下一題 ▶'} />
          </TouchButton>
        )}
      </div>
    </div>
  );
}
