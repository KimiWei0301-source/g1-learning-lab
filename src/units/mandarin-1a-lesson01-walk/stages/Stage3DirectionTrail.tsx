import { useState } from 'react';
import {
  generateL01Stage3Round,
  type L01ChoiceOption,
  type L01Stage3Question,
} from '../engine/mandarinL01Engine';
import type { MandarinL01StageRunProps } from './Stage1ReadingIsland';
import { DinoDirectionTrail } from '../components/DinoDirectionTrail';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';

/**
 * Stage 3 【恐龍小隊走哪邊】
 * Pairs the live DinoDirectionTrail vector stage with 3-choice full-Zhuyin spatial phrases.
 */
export function Stage3DirectionTrail({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: MandarinL01StageRunProps) {
  const [questions] = useState<L01Stage3Question[]>(() => generateL01Stage3Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '看一看恐龍探險步道發光的位置，選出正確語詞！',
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
      onMisconception('direction_word_swap');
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
      message: '看一看恐龍探險步道發光的位置，選出正確語詞！',
    });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 xl:gap-3 max-w-[1360px] w-full mx-auto"
      data-testid="m1l1-stage-3-view"
      data-category={currentQ.category}
    >
      <PromptHeading text={currentQ.promptText} />

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 xl:gap-5">
        <div className="w-full max-w-4xl rounded-3xl bg-white/90 border-2 border-emerald-300 shadow-sm p-2 xl:p-3">
          <DinoDirectionTrail highlight={currentQ.highlight} celebrate={solved} />
        </div>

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
                className="w-full min-h-[76px] xl:min-h-[88px] text-[28px] xl:text-[32px]"
                data-testid={`choice-option-${opt.id}`}
                data-correct={opt.isCorrect ? 'true' : 'false'}
              >
                <ZhuyinText text={opt.label} className="leading-[1.24]" />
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
