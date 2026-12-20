import { useState } from 'react';
import {
  generateStage3Round,
  type Stage3AddEquationQuestion,
  type U6EquationOption,
} from '../engine/additionEngine';
import { getUnit06MisconceptionHint } from '../data/additionData';
import type { U6StageRunProps } from './Stage1CombineEggs';
import { DinoNestScenarioCard } from '../components/DinoSceneCard';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';

export function Stage3ZeroAndEquation({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: U6StageRunProps) {
  const [questions] = useState<Stage3AddEquationQuestion[]>(() => generateStage3Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '看左邊蛋巢情境圖，選出最正確的加法算式！',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const handleChoose = (opt: U6EquationOption) => {
    if (solved) return;
    if (opt.isCorrect) {
      setSolved(true);
      setSelectedWrongId(null);
      setFeedback({
        tone: 'success',
        message: `答對了！正確的加法算式就是 ${opt.label}！`,
      });
    } else {
      setSelectedWrongId(opt.id);
      const code = opt.misconception ?? 'add_zero_trap';
      onMisconception(code);
      setFeedback({
        tone: 'hint',
        message: getUnit06MisconceptionHint(code),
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
    setFeedback({ tone: 'idle', message: '看左邊蛋巢情境圖，選出最正確的加法算式！' });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-3 max-w-5xl w-full mx-auto"
      data-testid="u6-stage-3-view"
    >
      <div className="shrink-0 text-center">
        <p className="text-2xl lg:text-3xl font-bold text-slate-900" data-testid="question-prompt">
          <ZhuyinText text={currentQ.promptText} />
        </p>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-12 gap-5 items-center">
        <div className="col-span-6 flex items-center justify-center">
          <DinoNestScenarioCard
            kind={currentQ.scenarioKind}
            left={currentQ.left}
            right={currentQ.right}
          />
        </div>

        <div className="col-span-6 flex flex-col gap-3.5 justify-center">
          {currentQ.options.map((opt) => {
            const isWinner = solved && opt.isCorrect;
            const isWrongPicked = selectedWrongId === opt.id;
            return (
              <TouchButton
                key={opt.id}
                variant={isWinner ? 'success' : isWrongPicked ? 'amber' : 'neutral'}
                onClick={() => handleChoose(opt)}
                disabled={solved}
                className="w-full min-h-[74px] text-2xl lg:text-3xl font-clock-num tracking-wide"
                data-testid={`choice-option-${opt.id}`}
                data-correct={opt.isCorrect ? 'true' : 'false'}
              >
                {opt.label}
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
