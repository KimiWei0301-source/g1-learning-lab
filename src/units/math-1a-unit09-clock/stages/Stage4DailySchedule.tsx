import { useState } from 'react';
import {
  formatClockLabel,
  generateStage4Round,
  type Stage4Question,
} from '../engine/clockEngine';
import { getMisconceptionHint } from '../data/clockData';
import type { StageRunProps } from './Stage1ClockTechnician';
import { InteractiveTrainClock, type ClockHintMode } from '../components/InteractiveTrainClock';
import { SkySceneBanner } from '../components/SkySceneBanner';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { PromptHeading } from '../../../components/layout/PromptHeading';
import {
  CONFIRM_SELECT_PROMPT,
  ConfirmAnswerBar,
} from '../../../components/shared/ConfirmAnswerBar';

export function Stage4DailySchedule({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: StageRunProps) {
  const [questions] = useState<Stage4Question[]>(() => generateStage4Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [hintMode, setHintMode] = useState<ClockHintMode>('none');
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '同時看看天空顏色和時鐘，選出正確時刻！',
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
    const option = currentQ.options.find((o) => o.id === pendingId);
    if (!option) return;

    if (option.isCorrect) {
      setSolved(true);
      setPendingId(null);
      setSelectedWrongId(null);
      setHintMode('none');
      setFeedback({
        tone: 'success',
        message: `太準了！${currentQ.template.periodLabel} ${formatClockLabel(currentQ.time)}，準備${currentQ.template.activityName}！`,
      });
    } else {
      setSelectedWrongId(option.id);
      setPendingId(null);
      const code = option.misconception ?? 'period_mismatch';
      onMisconception(code);
      setHintMode(
        code === 'half_next_hour'
          ? 'half_next_hour'
          : code === 'hand_swap'
            ? 'hand_pulse'
            : 'none',
      );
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
    setPendingId(null);
    setSelectedWrongId(null);
    setHintMode('none');
    setFeedback({ tone: 'idle', message: '同時看看天空顏色和時鐘，選出正確時刻！' });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 max-w-[1360px] w-full mx-auto"
      data-testid="stage-4-view"
    >
      <PromptHeading text={currentQ.promptText} />

      <div className="flex-1 min-h-0 grid grid-cols-12 gap-4 xl:gap-6 items-center">
        {/* Left 7 cols: Sky Scene + Activity label + Clock side by side */}
        <div className="col-span-7 rounded-3xl bg-white/90 border-2 border-amber-300 shadow-md p-3 xl:p-4 flex items-center justify-around gap-3.5">
          <div className="flex flex-col items-center gap-2 max-w-[240px]">
            <SkySceneBanner period={currentQ.template.period} />
            <div className="rounded-2xl bg-amber-50 border border-amber-300 px-3.5 py-1 text-[24px] xl:text-[26px] font-bold text-amber-950 text-center leading-[1.24]">
              <ZhuyinText text={currentQ.template.activityName} className="leading-[1.24]" />
            </div>
          </div>

          <InteractiveTrainClock
            time={currentQ.time}
            hintMode={hintMode}
            sizeClass="w-[196px] h-[196px] xl:w-[242px] xl:h-[242px]"
          />
        </div>

        {/* Right 5 cols: 3 mutually exclusive Period + Time choices */}
        <div className="col-span-5 flex flex-col gap-3 justify-center">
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
                className="w-full min-h-[72px] xl:min-h-[82px] text-[26px] xl:text-[30px]"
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
            onClick={advanceQuestion}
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
