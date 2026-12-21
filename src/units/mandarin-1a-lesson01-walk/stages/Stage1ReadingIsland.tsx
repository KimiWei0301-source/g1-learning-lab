import { useState } from 'react';
import {
  generateL01Stage1Round,
  type L01ChoiceOption,
  type L01Stage1Question,
} from '../engine/mandarinL01Engine';
import type { MisconceptionCode } from '../../../types/learning';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';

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
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '看看中間的大生字卡，點出正確的注音符號喔！',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const handleChoose = (opt: L01ChoiceOption) => {
    if (solved) return;
    if (opt.isCorrect) {
      setSolved(true);
      setSelectedWrongId(null);
      setFeedback({
        tone: 'success',
        message: currentQ.successNote,
      });
    } else {
      setSelectedWrongId(opt.id);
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
            const isWrongPicked = selectedWrongId === opt.id;
            return (
              <TouchButton
                key={opt.id}
                variant={isWinner ? 'success' : isWrongPicked ? 'amber' : 'neutral'}
                onClick={() => handleChoose(opt)}
                disabled={solved}
                className="w-full min-h-[84px] xl:min-h-[98px] text-[30px] xl:text-[36px]"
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
