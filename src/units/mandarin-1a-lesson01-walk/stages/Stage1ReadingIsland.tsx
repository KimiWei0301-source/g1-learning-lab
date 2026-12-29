import { useState } from 'react';
import {
  generateL01Stage1Round,
  type L01Stage1Question,
} from '../engine/mandarinL01Engine';
import type { MisconceptionCode } from '../../../types/learning';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { PromptHeading } from '../../../components/layout/PromptHeading';
import {
  CONFIRM_SELECT_PROMPT,
  ConfirmAnswerBar,
} from '../../../components/shared/ConfirmAnswerBar';

export interface MandarinL01StageRunProps {
  roundKey: number;
  onProgressChange: (current: number, total: number) => void;
  onMisconception: (code: MisconceptionCode) => void;
  onStageComplete: () => void;
}

/**
 * Stage 1 【生字讀音探險島】
 * Anti-spoiler isolation: central target Hanzi card uses `.font-parent-plain`
 * (`data-anti-spoiler="plain-hanzi"`) so BpmfGenSenRounded-M never leaks Zhuyin answers.
 * Special `和` prompt also isolates literal `和` via PromptHeading `plainTargetChars`.
 */
export function Stage1ReadingIsland({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: MandarinL01StageRunProps) {
  const [questions] = useState<L01Stage1Question[]>(() => generateL01Stage1Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '看看中間的大生字卡，點出正確的注音符號喔！',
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
      onMisconception('tone_or_reading_mix');
      setFeedback({
        tone: 'hint',
        message: opt.wrongHint ?? currentQ.wrongHint,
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
      message: '看看中間的大生字卡，點出正確的注音符號喔！',
    });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 xl:gap-4 max-w-[1360px] w-full mx-auto"
      data-testid="m1l1-stage-1-view"
      data-target-char={currentQ.targetChar}
    >
      <PromptHeading
        text={currentQ.promptText}
        plainTargetChars={currentQ.plainTargetChars}
      />

      {/* Central anti-spoiler plain Hanzi flashcard */}
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 xl:gap-6">
        <div
          className={`w-44 h-44 xl:w-56 xl:h-56 rounded-3xl border-4 shadow-md flex flex-col items-center justify-center transition-all ${
            solved
              ? 'bg-emerald-50 border-emerald-500 ring-4 ring-emerald-200 scale-[1.03]'
              : 'bg-white border-emerald-400'
          }`}
          data-testid="stage1-target-card"
        >
          <span
            className="font-parent-plain text-[72px] xl:text-[88px] font-extrabold text-[#0F172A] leading-none select-none"
            data-testid="stage1-target-hanzi"
            data-anti-spoiler="plain-hanzi"
          >
            {currentQ.targetChar}
          </span>
        </div>

        {/* 3 large Zhuyin reading buttons (>= 56x56px, full BpmfGenSenRounded-M) */}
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
