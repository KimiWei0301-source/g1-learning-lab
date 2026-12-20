import { useState } from 'react';
import {
  generateStage4Round,
  PLANE_SHAPE_LABELS,
  type ClassifyRule,
  type Stage4ShapeQuestion,
  type U7ChoiceOption,
} from '../engine/shapesEngine';
import { getUnit07MisconceptionHint } from '../data/shapesData';
import type { U7StageRunProps } from './Stage1RollAndStack';
import { CollageCountingPad } from '../components/ShapeStampAndTangramPad';
import { ClassifyPilesBoard } from '../components/ShapeClassifyCard';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';

function getIdleMessage(q: Stage4ShapeQuestion): string {
  return q.kind === 'collage'
    ? '點圖案上的形狀做金色記號，自己數完再選右邊答案！'
    : '看看每一堆裡面的精靈哪裡一樣，選出對的分堆法！';
}

export function Stage4CollageAndClassify({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: U7StageRunProps) {
  const [questions] = useState<Stage4ShapeQuestion[]>(() => generateStage4Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>(
    () => ({
      tone: 'idle',
      message: getIdleMessage(questions[0]),
    }),
  );

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const handleChooseCollage = (opt: U7ChoiceOption<number>) => {
    if (solved || currentQ.kind !== 'collage') return;
    if (opt.isCorrect) {
      setSolved(true);
      setSelectedWrongId(null);
      setFeedback({
        tone: 'success',
        message: `答對了！總共有 ${currentQ.targetCount} 個${PLANE_SHAPE_LABELS[currentQ.targetShape]}，數得好準！`,
      });
    } else {
      setSelectedWrongId(opt.id);
      const code = opt.misconception ?? 'collage_count_miss';
      onMisconception(code);
      setFeedback({
        tone: 'hint',
        message: getUnit07MisconceptionHint(code),
      });
    }
  };

  const handleChooseClassify = (opt: U7ChoiceOption<ClassifyRule>) => {
    if (solved || currentQ.kind !== 'classify') return;
    if (opt.isCorrect) {
      setSolved(true);
      setSelectedWrongId(null);
      setFeedback({
        tone: 'success',
        message: `答對了！這組精靈卡是「${opt.label}」喔！`,
      });
    } else {
      setSelectedWrongId(opt.id);
      const code = opt.misconception ?? 'classify_rule_mix';
      onMisconception(code);
      setFeedback({
        tone: 'hint',
        message: getUnit07MisconceptionHint(code),
      });
    }
  };

  const advance = () => {
    if (isLast) {
      onStageComplete();
      return;
    }
    const nextIdx = qIndex + 1;
    const nextQ = questions[nextIdx];
    setQIndex(nextIdx);
    setSolved(false);
    setSelectedWrongId(null);
    setFeedback({ tone: 'idle', message: getIdleMessage(nextQ) });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 max-w-[1360px] w-full mx-auto"
      data-testid="u7-stage-4-view"
      data-question-kind={currentQ.kind}
    >
      <PromptHeading text={currentQ.promptText} />

      {currentQ.kind === 'collage' ? (
        <div className="flex-1 min-h-0 grid grid-cols-12 gap-4 xl:gap-6 items-center">
          <div className="col-span-8 flex items-center justify-center">
            <CollageCountingPad
              key={currentQ.id}
              blueprint={currentQ.blueprint}
              disabled={solved}
            />
          </div>

          <div className="col-span-4 flex flex-col gap-3 justify-center">
            {currentQ.options.map((opt) => {
              const isWinner = solved && opt.isCorrect;
              const isWrongPicked = selectedWrongId === opt.id;
              return (
                <TouchButton
                  key={opt.id}
                  variant={isWinner ? 'success' : isWrongPicked ? 'amber' : 'neutral'}
                  onClick={() => handleChooseCollage(opt)}
                  disabled={solved}
                  className="w-full min-h-[70px] xl:min-h-[80px] text-[28px] xl:text-[32px]"
                  data-testid={`choice-option-${opt.id}`}
                  data-correct={opt.isCorrect ? 'true' : 'false'}
                >
                  <ZhuyinText text={opt.label} className="leading-[1.2]" />
                </TouchButton>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 grid grid-cols-12 gap-4 xl:gap-6 items-center">
          <div className="col-span-8 flex items-center justify-center">
            <ClassifyPilesBoard piles={currentQ.piles} />
          </div>

          <div className="col-span-4 flex flex-col gap-3 justify-center">
            {currentQ.options.map((opt) => {
              const isWinner = solved && opt.isCorrect;
              const isWrongPicked = selectedWrongId === opt.id;
              return (
                <TouchButton
                  key={opt.id}
                  variant={isWinner ? 'success' : isWrongPicked ? 'amber' : 'neutral'}
                  onClick={() => handleChooseClassify(opt)}
                  disabled={solved}
                  className="w-full min-h-[70px] xl:min-h-[80px] text-[26px] xl:text-[30px]"
                  data-testid={`choice-option-${opt.id}`}
                  data-correct={opt.isCorrect ? 'true' : 'false'}
                >
                  <ZhuyinText text={opt.label} className="leading-[1.2]" />
                </TouchButton>
              );
            })}
          </div>
        </div>
      )}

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
