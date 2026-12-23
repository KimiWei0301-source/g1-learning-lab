import { useState } from 'react';
import {
  generateL07Stage3Round,
  type L07Stage3Option,
  type L07Stage3Question,
} from '../engine/mandarinL07Engine';
import type { MandarinL07StageRunProps } from './Stage1ValleyReading';
import { CanyonEchoStage } from '../components/CanyonEchoStage';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';

/**
 * Stage 3 【山谷回音傳聲筒】
 * Pairs CanyonEchoStage (6 dynamic canyon echo scenes + golden rebounding wave burst)
 * with 3 dialogue/inference choices.
 */
export function Stage3CanyonEchoMatch({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: MandarinL07StageRunProps) {
  const [questions] = useState<L07Stage3Question[]>(() => generateL07Stage3Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '看看山谷裡的聲波和場景，選出最貼切的回音答案！',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const handleChoose = (opt: L07Stage3Option) => {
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
      message: '看看山谷裡的聲波和場景，選出最貼切的回音答案！',
    });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 xl:gap-3.5 max-w-[1360px] w-full mx-auto"
      data-testid="m1l7-stage-3-view"
      data-scene-id={currentQ.sceneId}
    >
      <PromptHeading text={currentQ.promptText} />

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3.5 xl:gap-5">
        <CanyonEchoStage sceneId={currentQ.sceneId} solved={solved} />

        <div className="grid grid-cols-3 gap-3 xl:gap-5 max-w-5xl w-full mx-auto">
          {currentQ.options.map((opt) => {
            const isWinner = solved && opt.isCorrect;
            const isWrongPicked = selectedWrongId === opt.id;
            return (
              <TouchButton
                key={opt.id}
                variant={isWinner ? 'success' : isWrongPicked ? 'amber' : 'neutral'}
                onClick={() => handleChoose(opt)}
                disabled={solved}
                className="w-full min-h-[82px] xl:min-h-[94px] px-2.5 text-[22px] xl:text-[26px]"
                data-testid={`echo-choice-${opt.id}`}
                data-correct={opt.isCorrect ? 'true' : 'false'}
              >
                <ZhuyinText text={opt.text} className="leading-[1.24]" />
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
