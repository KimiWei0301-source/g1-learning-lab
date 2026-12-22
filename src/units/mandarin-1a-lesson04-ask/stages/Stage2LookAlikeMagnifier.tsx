import { useState } from 'react';
import {
  generateL04Stage2Round,
  type L04Stage2Option,
  type L04Stage2Question,
} from '../engine/mandarinL04Engine';
import type { MandarinL04StageRunProps } from './Stage1StarryReading';
import { LookAlikeMagnifierCard } from '../components/LookAlikeMagnifierCard';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';

/**
 * Stage 2 【跨課形近字放大鏡】
 * Pairs LookAlikeMagnifierCard with 3 plain-font (`.font-parent-plain`, `data-anti-spoiler="plain-hanzi"`)
 * character choice buttons. Zero pre-solve spoilers; golden comparison reveal on solve.
 */
export function Stage2LookAlikeMagnifier({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: MandarinL04StageRunProps) {
  const [questions] = useState<L04Stage2Question[]>(() => generateL04Stage2Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '用放大鏡看清筆畫變化，點出正確的生字卡！',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const handleChoose = (opt: L04Stage2Option) => {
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
      onMisconception('l04_lookalike_stroke_mix');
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
      message: '用放大鏡看清筆畫變化，點出正確的生字卡！',
    });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 xl:gap-3.5 max-w-[1360px] w-full mx-auto"
      data-testid="m1l4-stage-2-view"
      data-target-char={currentQ.answerChar}
    >
      <PromptHeading
        text={currentQ.promptText}
        plainTargetChars={currentQ.plainTargetChars}
      />

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3.5 xl:gap-5">
        <LookAlikeMagnifierCard
          visualId={currentQ.visualId}
          compareBase={currentQ.compareBase}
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
                data-testid={`lookalike-choice-${opt.char}`}
                data-correct={opt.isCorrect ? 'true' : 'false'}
              >
                <span
                  className="font-parent-plain text-[48px] xl:text-[54px] font-extrabold leading-none"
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
