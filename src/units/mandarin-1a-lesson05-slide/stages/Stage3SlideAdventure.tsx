import { useState } from 'react';
import {
  generateL05Stage3Round,
  type L05Stage3Option,
  type L05Stage3Question,
} from '../engine/mandarinL05Engine';
import type { MandarinL05StageRunProps } from './Stage1RainbowReading';
import { RainbowSlideAdventure } from '../components/RainbowSlideAdventure';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';

/**
 * Stage 3 【彩虹滑梯大冒險】
 * Pairs RainbowSlideAdventure (6 scenes with sprite action & direction cues) with 3 phrase options.
 */
export function Stage3SlideAdventure({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: MandarinL05StageRunProps) {
  const [questions] = useState<L05Stage3Question[]>(() => generateL05Stage3Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '看小精靈在彩虹滑梯上的位置和動作，選出對的語詞！',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const handleChoose = (opt: L05Stage3Option) => {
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
      onMisconception('l05_slide_direction_mix');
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
      message: '看小精靈在彩虹滑梯上的位置和動作，選出對的語詞！',
    });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 xl:gap-3.5 max-w-[1360px] w-full mx-auto"
      data-testid="m1l5-stage-3-view"
      data-scene-id={currentQ.sceneId}
    >
      <PromptHeading text={currentQ.promptText} />

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3.5 xl:gap-5">
        <RainbowSlideAdventure sceneId={currentQ.sceneId} solved={solved} />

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
                data-testid={`slide-choice-${opt.id}`}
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
