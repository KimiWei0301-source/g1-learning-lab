import { useState } from 'react';
import {
  generateStage4Round,
  type Stage4AddQuestion,
  type U6ExpressionOption,
  type U6NumericOption,
} from '../engine/additionEngine';
import { getUnit06MisconceptionHint } from '../data/additionData';
import type { U6StageRunProps } from './Stage1CombineEggs';
import { DinoEggTenFrame } from '../components/DinoEggTenFrame';
import { DinoNestScenarioCard } from '../components/DinoSceneCard';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';

function getIdleMessage(q: Stage4AddQuestion): string {
  return q.kind === 'commutative'
    ? '想想看：把兩個數換位子，哪張卡合起來一樣多？'
    : '把空著的格子一格一格點滿橘蛋，再選還差幾顆！';
}

export function Stage4CommutativeMakeTen({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: U6StageRunProps) {
  const [questions] = useState<Stage4AddQuestion[]>(() => generateStage4Round());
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

  const handleChooseExpression = (opt: U6ExpressionOption) => {
    if (solved || currentQ.kind !== 'commutative') return;
    if (opt.isCorrect) {
      setSolved(true);
      setSelectedWrongId(null);
      setFeedback({
        tone: 'success',
        message: `答對了！${currentQ.left} + ${currentQ.right} 和 ${opt.label} 合起來都是 ${currentQ.sum}！`,
      });
    } else {
      setSelectedWrongId(opt.id);
      const code = opt.misconception ?? 'commutative_confusion';
      onMisconception(code);
      setFeedback({
        tone: 'hint',
        message: getUnit06MisconceptionHint(code),
      });
    }
  };

  const handleChooseMakeTen = (opt: U6NumericOption) => {
    if (solved || currentQ.kind !== 'make-ten') return;
    if (opt.isCorrect) {
      setSolved(true);
      setSelectedWrongId(null);
      setFeedback({
        tone: 'success',
        message: `答對了！${currentQ.initialCount} + ${currentQ.needCount} = 10，剛好湊滿 10 格破殼！`,
      });
    } else {
      setSelectedWrongId(opt.id);
      const code = opt.misconception ?? 'make_ten_gap_error';
      onMisconception(code);
      setFeedback({
        tone: 'hint',
        message: getUnit06MisconceptionHint(code),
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
      data-testid="u6-stage-4-view"
      data-question-kind={currentQ.kind}
    >
      <PromptHeading text={currentQ.promptText} />

      {currentQ.kind === 'commutative' ? (
        <div className="flex-1 min-h-0 grid grid-cols-12 gap-4 xl:gap-6 items-center">
          <div className="col-span-6 flex items-center justify-center">
            <DinoNestScenarioCard
              kind="commutative"
              left={currentQ.left}
              right={currentQ.right}
              swapped={solved}
            />
          </div>

          <div className="col-span-6 flex flex-col gap-3 justify-center">
            {currentQ.options.map((opt) => {
              const isWinner = solved && opt.isCorrect;
              const isWrongPicked = selectedWrongId === opt.id;
              return (
                <TouchButton
                  key={opt.id}
                  variant={isWinner ? 'success' : isWrongPicked ? 'amber' : 'neutral'}
                  onClick={() => handleChooseExpression(opt)}
                  disabled={solved}
                  className="w-full min-h-[72px] xl:min-h-[82px] text-[28px] xl:text-[32px] font-clock-num tracking-wider"
                  data-testid={`choice-option-${opt.id}`}
                  data-correct={opt.isCorrect ? 'true' : 'false'}
                >
                  {opt.label}
                </TouchButton>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 grid grid-cols-12 gap-4 xl:gap-6 items-center">
          <div className="col-span-8 flex items-center justify-center">
            <DinoEggTenFrame
              key={currentQ.id}
              mode="add-on"
              lockedGreenCount={currentQ.initialCount}
              disabled={solved}
              celebrateFullTen={solved}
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
                  onClick={() => handleChooseMakeTen(opt)}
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
