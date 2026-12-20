import { useState } from 'react';
import {
  generateStage1Round,
  type NumericOption,
  type Stage1TakeAwayQuestion,
} from '../engine/subtractionEngine';
import { getUnit08MisconceptionHint } from '../data/subtractionData';
import type { MisconceptionCode } from '../../../types/learning';
import { F1PitTakeAwayBoard } from '../components/F1PitTakeAwayBoard';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';

export interface U8StageRunProps {
  roundKey: number;
  onProgressChange: (current: number, total: number) => void;
  onMisconception: (code: MisconceptionCode) => void;
  onStageComplete: () => void;
}

export function Stage1F1PitTakeAway({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: U8StageRunProps) {
  const [questions] = useState<Stage1TakeAwayQuestion[]>(() => generateStage1Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '先點開走幾台車，自己數完再選右邊答案！',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const handleChoose = (opt: NumericOption) => {
    if (solved) return;
    if (opt.isCorrect) {
      setSolved(true);
      setSelectedWrongId(null);
      setFeedback({
        tone: 'success',
        message: `答對了！${currentQ.initialCount} - ${currentQ.takeAwayCount} = ${currentQ.answer}，算得好準！`,
      });
    } else {
      setSelectedWrongId(opt.id);
      const code = opt.misconception ?? 'count_off_by_one';
      onMisconception(code);
      setFeedback({
        tone: 'hint',
        message: getUnit08MisconceptionHint(code, currentQ.zeroVariant),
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
    setFeedback({ tone: 'idle', message: '先點開走幾台車，自己數完再選右邊答案！' });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 max-w-[1360px] w-full mx-auto"
      data-testid="u8-stage-1-view"
    >
      <PromptHeading text={currentQ.promptText} />

      <div className="flex-1 min-h-0 grid grid-cols-12 gap-4 xl:gap-6 items-center">
        <div className="col-span-8 flex items-center justify-center">
          <F1PitTakeAwayBoard
            key={currentQ.id}
            initialCount={currentQ.initialCount}
            itemKind={currentQ.itemKind}
            disabled={solved}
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
