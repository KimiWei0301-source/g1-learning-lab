import { useState } from 'react';
import {
  generateL02Stage2Round,
  type L02ChoiceOption,
  type L02Stage2Question,
} from '../engine/mandarinL02Engine';
import type { MandarinL02StageRunProps } from './Stage1NeutralToneWind';
import { WindRadicalClueCard } from '../components/WindRadicalClueCard';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';

/**
 * Stage 2 【口足人部首偵探】
 * Anti-spoiler isolation: all 3 single-Hanzi choice buttons strictly use `.font-parent-plain`
 * (`data-anti-spoiler="plain-hanzi"`, 54px–64px bold).
 */
export function Stage2ActionRadicalDetective({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: MandarinL02StageRunProps) {
  const [questions] = useState<L02Stage2Question[]>(() => generateL02Stage2Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '用精靈偵探鏡看清楚左邊部首與部件，選出正確生字！',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const handleChoose = (opt: L02ChoiceOption) => {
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
      onMisconception('l02_action_radical_swap');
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
      message: '用精靈偵探鏡看清楚左邊部首與部件，選出正確生字！',
    });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 xl:gap-4 max-w-[1360px] w-full mx-auto"
      data-testid="m1l2-stage-2-view"
      data-spec-id={currentQ.specId}
    >
      <PromptHeading text={currentQ.promptText} />

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 xl:gap-6">
        <WindRadicalClueCard clueVisual={currentQ.clueVisual} />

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
                className="w-full min-h-[104px] xl:min-h-[124px]"
                data-testid={`choice-option-${opt.id}`}
                data-correct={opt.isCorrect ? 'true' : 'false'}
              >
                <span
                  className="font-parent-plain text-[54px] xl:text-[64px] font-extrabold leading-none select-none"
                  data-testid={`stage2-plain-char-${opt.label}`}
                  data-anti-spoiler="plain-hanzi"
                >
                  {opt.label}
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
