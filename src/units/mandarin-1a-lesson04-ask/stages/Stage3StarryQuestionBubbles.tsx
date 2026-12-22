import { useState } from 'react';
import {
  generateL04Stage3Round,
  type L04Stage3Option,
  type L04Stage3Question,
} from '../engine/mandarinL04Engine';
import type { MandarinL04StageRunProps } from './Stage1StarryReading';
import { StarryQuestionScene } from '../components/StarryQuestionScene';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';

/**
 * Stage 3 【星空問句泡泡配對】
 * Pairs StarryQuestionScene (6 night-sky / morning nature scenes + `?` bubble)
 * with 3 polite question choices. Solving fills the bubble with Zhuyin celebration.
 */
export function Stage3StarryQuestionBubbles({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: MandarinL04StageRunProps) {
  const [questions] = useState<L04Stage3Question[]>(() => generateL04Stage3Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '看星空圖畫，幫小偵探的問號泡泡選對問句！',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const handleChoose = (opt: L04Stage3Option) => {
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
      onMisconception('l04_question_scene_mix');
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
      message: '看星空圖畫，幫小偵探的問號泡泡選對問句！',
    });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 xl:gap-3.5 max-w-[1360px] w-full mx-auto"
      data-testid="m1l4-stage-3-view"
      data-scene-id={currentQ.sceneId}
    >
      <PromptHeading text={currentQ.promptText} />

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3.5 xl:gap-5">
        <StarryQuestionScene
          sceneId={currentQ.sceneId}
          filledBubbleText={solved ? currentQ.correctBubble : null}
        />

        <div className="grid grid-cols-3 gap-3.5 xl:gap-5 max-w-5xl w-full mx-auto">
          {currentQ.options.map((opt) => {
            const isWinner = solved && opt.isCorrect;
            const isWrongPicked = selectedWrongId === opt.id;
            return (
              <TouchButton
                key={opt.id}
                variant={isWinner ? 'success' : isWrongPicked ? 'amber' : 'neutral'}
                onClick={() => handleChoose(opt)}
                disabled={solved}
                className="w-full min-h-[82px] xl:min-h-[94px] px-3 text-[24px] xl:text-[28px]"
                data-testid={`bubble-choice-${opt.id}`}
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
