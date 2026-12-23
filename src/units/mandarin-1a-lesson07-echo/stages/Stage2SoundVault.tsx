import { useState } from 'react';
import {
  generateL07Stage2Round,
  type L07Stage2Option,
  type L07Stage2Question,
} from '../engine/mandarinL07Engine';
import type { MandarinL07StageRunProps } from './Stage1ValleyReading';
import { SoundRadicalVault } from '../components/SoundRadicalVault';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';

/**
 * Stage 2 【口部聲音密碼鎖】
 * Pairs SoundRadicalVault (wooden sound-vault clues -> mystery ? -> golden echo reveal)
 * with 3 anti-spoiler `.font-parent-plain` Hanzi choice buttons (52px).
 */
export function Stage2SoundVault({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: MandarinL07StageRunProps) {
  const [questions] = useState<L07Stage2Question[]>(() => generateL07Stage2Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '看密碼盒裡的部件和聲波提示，選出對的國字！',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const handleChoose = (opt: L07Stage2Option) => {
    if (solved) return;
    if (opt.isCorrect) {
      setSolved(true);
      setSelectedWrongId(null);
      setFeedback({
        tone: 'success',
        message: currentQ.revealSuccessText,
      });
    } else {
      setSelectedWrongId(opt.id);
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
    setSelectedWrongId(null);
    setFeedback({
      tone: 'idle',
      message: '看密碼盒裡的部件和聲波提示，選出對的國字！',
    });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 xl:gap-3.5 max-w-[1360px] w-full mx-auto"
      data-testid="m1l7-stage-2-view"
      data-target-char={currentQ.answerChar}
    >
      <PromptHeading text={currentQ.promptText} />

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3.5 xl:gap-5">
        <SoundRadicalVault
          visualId={currentQ.visualId}
          answerChar={currentQ.answerChar}
          revealed={solved}
        />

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
                className="w-full min-h-[84px] xl:min-h-[96px]"
                data-testid={`vault-choice-${opt.char}`}
                data-correct={opt.isCorrect ? 'true' : 'false'}
              >
                <span
                  className="font-parent-plain text-[48px] xl:text-[56px] font-extrabold leading-none select-none"
                  data-anti-spoiler="plain-hanzi"
                >
                  {opt.char}
                </span>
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
