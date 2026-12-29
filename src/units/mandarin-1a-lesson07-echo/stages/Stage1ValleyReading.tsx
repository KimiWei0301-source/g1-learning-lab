import { useState } from 'react';
import type { MisconceptionCode } from '../../../types/learning';
import {
  generateL07Stage1Round,
  type L07Stage1Question,
} from '../engine/mandarinL07Engine';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { PromptHeading } from '../../../components/layout/PromptHeading';
import {
  CONFIRM_SELECT_PROMPT,
  ConfirmAnswerBar,
} from '../../../components/shared/ConfirmAnswerBar';

export interface MandarinL07StageRunProps {
  roundKey: number;
  onProgressChange: (current: number, total: number) => void;
  onMisconception: (code: MisconceptionCode) => void;
  onStageComplete: () => void;
}

/**
 * Stage 1 【山谷聲波認字站】
 * Anti-spoiler plain target Hanzi card (68px/84px `.font-parent-plain`) + 3 Zhuyin options.
 * Isolates target chars `嗎` / `哈` inside prompts via `plainTargetChars`.
 */
export function Stage1ValleyReading({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: MandarinL07StageRunProps) {
  const [questions] = useState<L07Stage1Question[]>(() => generateL07Stage1Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '看清楚中間的生字，選出對的注音喔！',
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
    const opt = currentQ.options.find((o) => o.id === pendingId);
    if (!opt) return;

    if (opt.isCorrect) {
      setSolved(true);
      setPendingId(null);
      setSelectedWrongId(null);
      setFeedback({
        tone: 'success',
        message: currentQ.successNote,
      });
    } else {
      setSelectedWrongId(opt.id);
      setPendingId(null);
      onMisconception(currentQ.misconceptionOnWrong);
      setFeedback({
        tone: 'hint',
        message: currentQ.wrongHint,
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
    setFeedback({
      tone: 'idle',
      message: '看清楚中間的生字，選出對的注音喔！',
    });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 xl:gap-4 max-w-[1360px] w-full mx-auto"
      data-testid="m1l7-stage-1-view"
      data-target-char={currentQ.char}
    >
      <PromptHeading
        text={currentQ.promptText}
        plainTargetChars={currentQ.plainTargetChars}
      />

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 xl:gap-6">
        <div
          className={`w-44 h-44 xl:w-56 xl:h-56 rounded-3xl border-4 shadow-md flex flex-col items-center justify-center transition-all ${
            solved
              ? 'bg-emerald-50 border-emerald-500 ring-4 ring-emerald-200 scale-[1.03]'
              : 'bg-white border-amber-400'
          }`}
          data-testid="stage1-target-card"
        >
          <span
            className="font-parent-plain text-[68px] xl:text-[84px] font-extrabold text-[#0F172A] leading-none select-none"
            data-testid="stage1-target-hanzi"
            data-anti-spoiler="plain-hanzi"
          >
            {currentQ.char}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-4 xl:gap-6 max-w-4xl w-full mx-auto">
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
                className="w-full min-h-[84px] xl:min-h-[98px] text-[30px] xl:text-[36px]"
                data-testid={`choice-option-${opt.id}`}
                data-correct={opt.isCorrect ? 'true' : 'false'}
                data-selected={isSelected ? 'true' : 'false'}
              >
                <ZhuyinText text={opt.zhuyin} className="leading-[1.2]" />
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
