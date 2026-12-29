import { useEffect, useState } from 'react';
import type { MisconceptionCode } from '../../../types/learning';
import {
  generateStage3TimeRound,
  type DtStage3Question,
} from '../engine/mathDeepThinkingEngine';
import { PromptHeading } from '../../../components/layout/PromptHeading';
import { TouchButton } from '../../../components/layout/TouchButton';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { DtAnalogClockSvg } from '../components/DeepThinkingVisuals';
import {
  CONFIRM_SELECT_PROMPT,
  ConfirmAnswerBar,
} from '../../../components/shared/ConfirmAnswerBar';

export interface Stage3TimeArithmeticProps {
  roundKey: number;
  onProgressChange: (current: number, total: number) => void;
  onMisconception: (code: MisconceptionCode) => void;
  onStageComplete: () => void;
}

export function Stage3TimeArithmetic({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: Stage3TimeArithmeticProps) {
  const [questions] = useState<DtStage3Question[]>(() => generateStage3TimeRound());
  const [index, setIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [showArcHint, setShowArcHint] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '先看起始時鐘，再算算過幾小時或早幾小時！',
  });

  const current = questions[index];
  const isLast = index === questions.length - 1;

  useEffect(() => {
    onProgressChange(index + 1, questions.length);
  }, [index, questions.length, onProgressChange]);

  const handleSelect = (optId: string) => {
    if (solved || optId === selectedWrongId) return;
    setPendingId(optId);
    setSelectedWrongId(null);
    setFeedback({ tone: 'idle', message: CONFIRM_SELECT_PROMPT });
  };

  const handleConfirm = () => {
    if (solved || !pendingId) return;
    const opt = current.options.find((o) => o.id === pendingId);
    if (!opt) return;

    if (opt.isCorrect) {
      setSolved(true);
      setPendingId(null);
      setSelectedWrongId(null);
      setFeedback({
        tone: 'success',
        message: `答對了！行程時間是 ${opt.label}，小隊準時出發！`,
      });
    } else {
      setSelectedWrongId(opt.id);
      setPendingId(null);
      setShowArcHint(true);
      if (opt.misconception) {
        onMisconception(opt.misconception);
      }
      setFeedback({
        tone: 'hint',
        message: current.wrongHint,
      });
    }
  };

  const handleNext = () => {
    if (isLast) {
      onStageComplete();
      return;
    }
    setIndex((i) => i + 1);
    setSolved(false);
    setPendingId(null);
    setSelectedWrongId(null);
    setShowArcHint(false);
    setFeedback({
      tone: 'idle',
      message: '先看起始時鐘，再算算過幾小時或早幾小時！',
    });
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 max-w-[1360px] w-full mx-auto"
      data-testid="dt-stage-3-view"
      data-question-id={current.id}
    >
      <PromptHeading text={current.promptText} />

      <div className="flex-1 min-h-0 grid grid-cols-12 gap-4 xl:gap-6 items-center max-w-6xl w-full mx-auto">
        {/* Left 7 cols: Start-time analog clock + shift pill (strictly zero target time spoiler) */}
        <div className="col-span-7 rounded-3xl bg-white/95 border-2 border-amber-300 shadow-sm p-4 xl:p-5 flex items-center justify-around gap-4">
          <div className="flex flex-col items-center gap-2">
            <DtAnalogClockSvg
              hour={current.template.startHour}
              minute={current.template.startMinute}
              sizeClass="w-[196px] h-[196px] xl:w-[236px] xl:h-[236px]"
              showHalfArcHint={showArcHint && current.template.startMinute === 30}
              highlightShiftHours={showArcHint ? current.template.deltaHours : 0}
            />
          </div>

          <div className="flex flex-col items-center gap-3">
            <span className="inline-flex items-center rounded-2xl bg-slate-100 border-2 border-slate-300 px-4 py-1.5 text-[22px] xl:text-[24px] font-bold text-[#0F172A]">
              <ZhuyinText text="起始鐘面" className="leading-[1.2]" />
            </span>
            <span
              className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-100 border-2 border-amber-400 px-5 py-2 text-[26px] xl:text-[30px] font-extrabold text-amber-950 shadow-xs"
              data-testid="dt-time-shift-badge"
            >
              <ZhuyinText text={current.template.badgeHintText} className="leading-[1.2]" />
            </span>
            <span className="inline-flex items-center rounded-2xl bg-sky-50 border border-sky-300 px-4 py-1 text-[22px] xl:text-[24px] font-bold text-sky-950">
              <ZhuyinText text="目標：？點" className="leading-[1.2]" />
            </span>
          </div>
        </div>

        {/* Right 5 cols: 3 mutually exclusive whole/half-hour choices */}
        <div className="col-span-5 flex flex-col gap-3 justify-center">
          {current.options.map((opt) => {
            const isWinner = solved && opt.isCorrect;
            const isSelected = !solved && pendingId === opt.id;
            const isWrong = !solved && selectedWrongId === opt.id;
            return (
              <TouchButton
                key={opt.id}
                variant={
                  isWinner ? 'success' : isSelected ? 'selected' : isWrong ? 'amber' : 'neutral'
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
        className="max-w-6xl mx-auto"
        feedback={feedback}
        canConfirm={Boolean(pendingId)}
        solved={solved}
        onConfirm={handleConfirm}
        nextAction={
          <TouchButton
            variant="primary"
            onClick={handleNext}
            className="px-5 text-[26px] xl:text-[28px] shrink-0 whitespace-nowrap"
            data-testid="next-question-button"
          >
            <ZhuyinText text={isLast ? '領取金錶徽章！' : '下一題 ▶'} className="leading-[1.2]" />
          </TouchButton>
        }
      />
    </div>
  );
}
