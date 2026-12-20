import { useState } from 'react';
import {
  generateStage2Round,
  type Stage2AddToQuestion,
  type U6NumericOption,
} from '../engine/additionEngine';
import { getUnit06MisconceptionHint } from '../data/additionData';
import type { U6StageRunProps } from './Stage1CombineEggs';
import { DinoEggTenFrame } from '../components/DinoEggTenFrame';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';

export function Stage2AddMoreEggs({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: U6StageRunProps) {
  const [questions] = useState<Stage2AddToQuestion[]>(() => generateStage2Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '點空著的格子放進新生的橘蛋，數完再選右邊答案！',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const handleChoose = (opt: U6NumericOption) => {
    if (solved) return;
    if (opt.isCorrect) {
      setSolved(true);
      setSelectedWrongId(null);
      setFeedback({
        tone: 'success',
        message:
          currentQ.sum === 10
            ? `答對了！${currentQ.initialCount} + ${currentQ.addedCount} = 10，滿巢孵化成功！`
            : `答對了！${currentQ.initialCount} + ${currentQ.addedCount} = ${currentQ.sum}，算得好準！`,
      });
    } else {
      setSelectedWrongId(opt.id);
      const code = opt.misconception ?? 'ten_frame_count_error';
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
    setFeedback({
      tone: 'idle',
      message: '點空著的格子放進新生的橘蛋，數完再選右邊答案！',
    });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 max-w-[1360px] w-full mx-auto"
      data-testid="u6-stage-2-view"
      data-zero-boundary={currentQ.isZeroBoundary ? 'true' : 'false'}
    >
      <PromptHeading text={currentQ.promptText} />

      <div className="flex-1 min-h-0 grid grid-cols-12 gap-4 xl:gap-6 items-center">
        <div className="col-span-8 flex items-center justify-center">
          <DinoEggTenFrame
            key={currentQ.id}
            mode="add-on"
            lockedGreenCount={currentQ.initialCount}
            disabled={solved}
            celebrateFullTen={solved && currentQ.sum === 10}
          />
        </div>

        <div className="col-span-4 flex flex-col gap-3 justify-center">
          {currentQ.options.map((opt) => {
            const isWinner = solved && opt.isCorrect;
            const isWrongPicked = selectedWrongId === opt.id;
            return (
              <TouchButton
                key={opt.id}
                variant={isWinner ? 'success' : isWrongPicked ? 'amber' : 'neutral'}
                onClick={() => handleChoose(opt)}
                disabled={solved}
                className="w-full min-h-[70px] xl:min-h-[80px] text-[28px] xl:text-[32px]"
                data-testid={`choice-option-${opt.id}`}
                data-correct={opt.isCorrect ? 'true' : 'false'}
              >
                <ZhuyinText text={opt.label} className="leading-[1.2]" />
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
            className="px-5 text-[26px] xl:text-[28px] shrink-0 whitespace-nowrap"
            data-testid="next-question-button"
          >
            <ZhuyinText text={isLast ? '領取徽章！' : '下一題 ▶'} className="leading-[1.2]" />
          </TouchButton>
        )}
      </div>
    </div>
  );
}
