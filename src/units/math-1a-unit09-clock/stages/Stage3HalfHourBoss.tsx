import { useState } from 'react';
import {
  generateStage3Round,
  type ChoiceOption,
  type Stage3Question,
} from '../engine/clockEngine';
import { getMisconceptionHint } from '../data/clockData';
import type { StageRunProps } from './Stage1ClockTechnician';
import { InteractiveTrainClock, type ClockHintMode } from '../components/InteractiveTrainClock';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';

export function Stage3HalfHourBoss({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: StageRunProps) {
  const [questions] = useState<Stage3Question[]>(() => generateStage3Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [hintMode, setHintMode] = useState<ClockHintMode>('none');
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '看看短針剛走過哪個數字，再選出對的時刻！',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const handleChooseOption = (option: ChoiceOption) => {
    if (solved) return;
    if (option.isCorrect) {
      setSolved(true);
      setSelectedWrongId(null);
      setHintMode('half_next_hour');
      setFeedback({
        tone: 'success',
        message: `破關成功！短針剛過 ${currentQ.time.hour}，現在是 ${currentQ.time.hour} 點半！`,
      });
    } else {
      setSelectedWrongId(option.id);
      const code = option.misconception ?? 'half_next_hour';
      onMisconception(code);
      setHintMode(code === 'half_next_hour' ? 'half_next_hour' : 'hand_pulse');
      setFeedback({
        tone: 'hint',
        message: getMisconceptionHint(code, currentQ.time.hour),
      });
    }
  };

  const advanceQuestion = () => {
    if (isLast) {
      onStageComplete();
      return;
    }
    const nextIdx = qIndex + 1;
    setQIndex(nextIdx);
    setSolved(false);
    setSelectedWrongId(null);
    setHintMode('none');
    setFeedback({ tone: 'idle', message: '看看短針剛走過哪個數字，再選出對的時刻！' });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 max-w-[1360px] w-full mx-auto"
      data-testid="stage-3-view"
    >
      <PromptHeading text={currentQ.promptText} />

      <div className="flex-1 min-h-0 grid grid-cols-12 gap-4 xl:gap-6 items-center">
        <div className="col-span-6 flex items-center justify-center">
          <div className="rounded-3xl bg-white/90 border-2 border-amber-300 shadow-md p-3 xl:p-4 flex items-center justify-center">
            <InteractiveTrainClock time={currentQ.time} hintMode={hintMode} />
          </div>
        </div>

        <div className="col-span-6 flex flex-col gap-3 justify-center">
          {currentQ.options.map((opt) => {
            const isWinner = solved && opt.isCorrect;
            const isWrongPicked = selectedWrongId === opt.id;
            return (
              <TouchButton
                key={opt.id}
                variant={isWinner ? 'success' : isWrongPicked ? 'amber' : 'neutral'}
                onClick={() => handleChooseOption(opt)}
                disabled={solved}
                className="w-full min-h-[72px] xl:min-h-[82px] text-[28px] xl:text-[32px]"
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
            onClick={advanceQuestion}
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
