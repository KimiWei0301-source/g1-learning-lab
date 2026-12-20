import { useState } from 'react';
import {
  clockTimesEqual,
  diagnoseStage2WrongDial,
  formatClockLabel,
  generateStage2Round,
  stepClockHalfHour,
  type ClockTime,
  type Stage2Question,
} from '../engine/clockEngine';
import { getMisconceptionHint } from '../data/clockData';
import type { StageRunProps } from './Stage1ClockTechnician';
import { InteractiveTrainClock, type ClockHintMode } from '../components/InteractiveTrainClock';
import { TrainPlatformFeedback } from '../components/TrainPlatformFeedback';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';

export function Stage2TrainDeparture({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: StageRunProps) {
  const [questions] = useState<Stage2Question[]>(() => generateStage2Round());
  const [qIndex, setQIndex] = useState(0);
  const [dialTime, setDialTime] = useState<ClockTime>(() => questions[0].initialTime);
  const [solved, setSolved] = useState(false);
  const [trainStatus, setTrainStatus] = useState<'idle' | 'wiggle' | 'depart'>('idle');
  const [hintMode, setHintMode] = useState<ClockHintMode>('none');
  const [wiggleTick, setWiggleTick] = useState(0);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '撥動時鐘指針，對準時刻後按「鳴笛發車！」',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const handleStep = (deltaHalfHours: number) => {
    if (solved) return;
    setDialTime((prev) => stepClockHalfHour(prev, deltaHalfHours));
    setTrainStatus('idle');
    setHintMode('none');
  };

  const handleDepart = () => {
    if (solved) return;
    if (clockTimesEqual(dialTime, currentQ.targetTime)) {
      setSolved(true);
      setTrainStatus('depart');
      setHintMode('none');
      setFeedback({
        tone: 'success',
        message: `嘟嘟！${currentQ.trainName}準時在 ${formatClockLabel(currentQ.targetTime)}出發囉！`,
      });
    } else {
      const code = diagnoseStage2WrongDial(dialTime, currentQ.targetTime);
      onMisconception(code);
      setTrainStatus('wiggle');
      setWiggleTick((t) => t + 1);
      setHintMode(code === 'half_next_hour' ? 'half_next_hour' : 'hand_pulse');
      setFeedback({
        tone: 'hint',
        message: getMisconceptionHint(
          code,
          code === 'half_next_hour' ? currentQ.targetTime.hour : undefined,
        ),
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
    setDialTime(questions[nextIdx].initialTime);
    setSolved(false);
    setTrainStatus('idle');
    setHintMode('none');
    setFeedback({ tone: 'idle', message: '撥動時鐘指針，對準時刻後按「鳴笛發車！」' });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 max-w-[1360px] w-full mx-auto"
      data-testid="stage-2-view"
      data-target-hour={currentQ.targetTime.hour}
      data-target-minute={currentQ.targetTime.minute}
      data-current-hour={dialTime.hour}
      data-current-minute={dialTime.minute}
    >
      <PromptHeading text={currentQ.promptText} />

      <div className="flex-1 min-h-0 grid grid-cols-12 gap-4 xl:gap-6 items-center">
        {/* Left: Interactive clock (NO digital current-time spoiler before submission!) */}
        <div className="col-span-5 flex items-center justify-center">
          <div className="rounded-3xl bg-white/90 border-2 border-amber-300 shadow-md p-3 xl:p-4 flex items-center justify-center">
            <InteractiveTrainClock
              time={dialTime}
              hintMode={hintMode}
              sizeClass="w-[218px] h-[218px] xl:w-[266px] xl:h-[266px]"
            />
          </div>
        </div>

        {/* Right: Train platform feedback + oversized tactile dial controls */}
        <div className="col-span-7 flex flex-col gap-2.5 xl:gap-3 justify-center">
          <div key={wiggleTick}>
            <TrainPlatformFeedback status={trainStatus} />
          </div>

          <div className="grid grid-cols-2 gap-2.5 xl:gap-3">
            <TouchButton
              variant="neutral"
              disabled={solved}
              onClick={() => handleStep(-1)}
              className="w-full min-h-[62px] xl:min-h-[68px] text-[24px] xl:text-[28px] whitespace-nowrap"
              data-testid="dial-minus-half"
            >
              <span aria-hidden="true" className="text-xl">
                ◀
              </span>
              <ZhuyinText text="倒退半小時" className="leading-[1.2]" />
            </TouchButton>
            <TouchButton
              variant="neutral"
              disabled={solved}
              onClick={() => handleStep(1)}
              className="w-full min-h-[62px] xl:min-h-[68px] text-[24px] xl:text-[28px] whitespace-nowrap"
              data-testid="dial-plus-half"
            >
              <ZhuyinText text="前進半小時" className="leading-[1.2]" />
              <span aria-hidden="true" className="text-xl">
                ▶
              </span>
            </TouchButton>
          </div>

          <div className="grid grid-cols-2 gap-2.5 xl:gap-3">
            <TouchButton
              variant="secondary"
              disabled={solved}
              onClick={() => handleStep(2)}
              className="w-full min-h-[62px] xl:min-h-[68px] text-[24px] xl:text-[28px] whitespace-nowrap"
              data-testid="dial-plus-hour"
            >
              <ZhuyinText text="＋1 小時" className="leading-[1.2]" />
            </TouchButton>
            <TouchButton
              variant="primary"
              disabled={solved}
              onClick={handleDepart}
              className="w-full min-h-[62px] xl:min-h-[68px] text-[26px] xl:text-[30px] whitespace-nowrap"
              data-testid="depart-submit-button"
            >
              <ZhuyinText text="鳴笛發車！" className="leading-[1.2]" />
            </TouchButton>
          </div>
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
            <ZhuyinText text={isLast ? '領取徽章！' : '下一班車 ▶'} className="leading-[1.2]" />
          </TouchButton>
        )}
      </div>
    </div>
  );
}
