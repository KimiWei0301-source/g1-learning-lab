import { useState } from 'react';
import {
  generateStage1Round,
  type ChoiceOption,
  type Stage1Question,
} from '../engine/clockEngine';
import { getMisconceptionHint } from '../data/clockData';
import type { MisconceptionCode } from '../../../types/learning';
import { InteractiveTrainClock } from '../components/InteractiveTrainClock';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';

export interface StageRunProps {
  roundKey: number;
  onProgressChange: (current: number, total: number) => void;
  onMisconception: (code: MisconceptionCode) => void;
  onStageComplete: () => void;
}

export function Stage1ClockTechnician({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: StageRunProps) {
  const [questions] = useState<Stage1Question[]>(() => generateStage1Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [showHandPulse, setShowHandPulse] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '仔細看看時鐘上的長針和短針喔！',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const advanceQuestion = () => {
    if (isLast) {
      onStageComplete();
      return;
    }
    const nextIdx = qIndex + 1;
    setQIndex(nextIdx);
    setSolved(false);
    setSelectedWrongId(null);
    setShowHandPulse(false);
    setFeedback({ tone: 'idle', message: '仔細看看時鐘上的長針和短針喔！' });
    onProgressChange(nextIdx + 1, questions.length);
  };

  const handlePickHand = (picked: 'hour' | 'minute') => {
    if (solved || currentQ.kind !== 'pick-hand') return;
    if (picked === currentQ.targetHand) {
      setSolved(true);
      setShowHandPulse(false);
      setSelectedWrongId(null);
      setFeedback({
        tone: 'success',
        message:
          picked === 'hour'
            ? '答對了！橘紅色的短針就是看幾點的時針！'
            : '答對了！深藍色的長針就是分針！',
      });
    } else {
      setSelectedWrongId(picked);
      setShowHandPulse(true);
      onMisconception('hand_swap');
      setFeedback({ tone: 'hint', message: getMisconceptionHint('hand_swap') });
    }
  };

  const handleChooseOption = (option: ChoiceOption) => {
    if (solved || currentQ.kind !== 'read-whole-hour') return;
    if (option.isCorrect) {
      setSolved(true);
      setShowHandPulse(false);
      setSelectedWrongId(null);
      setFeedback({
        tone: 'success',
        message: `好棒！短針指著 ${currentQ.time.hour}，現在是 ${currentQ.time.hour} 點鐘！`,
      });
    } else {
      setSelectedWrongId(option.id);
      setShowHandPulse(true);
      const code = option.misconception ?? 'hand_swap';
      onMisconception(code);
      setFeedback({ tone: 'hint', message: getMisconceptionHint(code) });
    }
  };

  const displayTime = currentQ.kind === 'pick-hand' ? currentQ.displayTime : currentQ.time;

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 max-w-[1360px] w-full mx-auto"
      data-testid="stage-1-view"
      data-question-kind={currentQ.kind}
    >
      <PromptHeading text={currentQ.promptText} />

      <div className="flex-1 min-h-0 grid grid-cols-12 gap-4 xl:gap-6 items-center">
        <div className="col-span-6 flex items-center justify-center">
          <div className="rounded-3xl bg-white/90 border-2 border-amber-300 shadow-md p-3 xl:p-4 flex items-center justify-center">
            <InteractiveTrainClock
              time={displayTime}
              hintMode={showHandPulse ? 'hand_pulse' : 'none'}
              onPickHand={currentQ.kind === 'pick-hand' ? handlePickHand : undefined}
              highlightedHand={solved && currentQ.kind === 'pick-hand' ? currentQ.targetHand : null}
            />
          </div>
        </div>

        <div className="col-span-6 flex flex-col gap-3 justify-center">
          {currentQ.kind === 'pick-hand' ? (
            <>
              <p className="text-[22px] xl:text-[26px] text-[#0F172A] font-bold text-center leading-[1.28]">
                <ZhuyinText text="可以直接點時鐘上的針，或點下方按鈕！" className="leading-[1.28]" />
              </p>
              <TouchButton
                variant={
                  solved && currentQ.targetHand === 'hour'
                    ? 'success'
                    : selectedWrongId === 'hour'
                      ? 'amber'
                      : 'neutral'
                }
                onClick={() => handlePickHand('hour')}
                disabled={solved}
                className="w-full min-h-[72px] xl:min-h-[82px] text-[26px] xl:text-[30px] justify-start px-6 gap-4"
                data-testid="pick-hand-hour"
                data-correct={currentQ.targetHand === 'hour' ? 'true' : 'false'}
              >
                <span
                  aria-hidden="true"
                  className="inline-block h-4 w-10 rounded-full bg-orange-600 shrink-0"
                />
                <ZhuyinText text="點橘紅色的針" className="leading-[1.2]" />
              </TouchButton>
              <TouchButton
                variant={
                  solved && currentQ.targetHand === 'minute'
                    ? 'success'
                    : selectedWrongId === 'minute'
                      ? 'amber'
                      : 'neutral'
                }
                onClick={() => handlePickHand('minute')}
                disabled={solved}
                className="w-full min-h-[72px] xl:min-h-[82px] text-[26px] xl:text-[30px] justify-start px-6 gap-4"
                data-testid="pick-hand-minute"
                data-correct={currentQ.targetHand === 'minute' ? 'true' : 'false'}
              >
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-14 rounded-full bg-blue-700 shrink-0"
                />
                <ZhuyinText text="點深藍色的針" className="leading-[1.2]" />
              </TouchButton>
            </>
          ) : (
            currentQ.options.map((opt) => {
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
            })
          )}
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
