import { useState } from 'react';
import {
  generateStage2Round,
  type NumericOption,
  type Stage2CompareQuestion,
} from '../engine/subtractionEngine';
import { getUnit08MisconceptionHint } from '../data/subtractionData';
import type { U8StageRunProps } from './Stage1F1PitTakeAway';
import { BaseballCompareBoard } from '../components/BaseballCompareBoard';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';

export function Stage2BaseballCompare({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: U8StageRunProps) {
  const [questions] = useState<Stage2CompareQuestion[]>(() => generateStage2Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [highlightExtras, setHighlightExtras] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '把紅隊和藍隊對齊連連看，數數看多出來幾顆！',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const handleChoose = (opt: NumericOption) => {
    if (solved) return;
    if (opt.isCorrect) {
      setSolved(true);
      setSelectedWrongId(null);
      setHighlightExtras(true);
      setFeedback({
        tone: 'success',
        message: `答對了！兩隊相差 ${currentQ.diff} 顆（${currentQ.high} - ${currentQ.low} = ${currentQ.diff}）！`,
      });
    } else {
      setSelectedWrongId(opt.id);
      setHighlightExtras(true);
      const code = opt.misconception ?? 'keyword_more_add';
      onMisconception(code);
      setFeedback({
        tone: 'hint',
        message: getUnit08MisconceptionHint(code),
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
    setHighlightExtras(false);
    setFeedback({ tone: 'idle', message: '把紅隊和藍隊對齊連連看，數數看多出來幾顆！' });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 max-w-[1360px] w-full mx-auto"
      data-testid="u8-stage-2-view"
    >
      <PromptHeading text={currentQ.promptText} />

      {/* Full-width 1-to-1 aligned compare board guaranteeing >= 60px column width even at 10 balls */}
      <div className="flex-1 min-h-0 flex items-center justify-center">
        <BaseballCompareBoard
          key={currentQ.id}
          redCount={currentQ.redCount}
          blueCount={currentQ.blueCount}
          disabled={solved}
          highlightExtras={highlightExtras}
        />
      </div>

      {/* 3 big horizontal choice buttons */}
      <div className="shrink-0 grid grid-cols-3 gap-3.5 max-w-4xl w-full mx-auto">
        {currentQ.options.map((opt) => {
          const isWinner = solved && opt.isCorrect;
          const isWrongPicked = selectedWrongId === opt.id;
          return (
            <TouchButton
              key={opt.id}
              variant={isWinner ? 'success' : isWrongPicked ? 'amber' : 'neutral'}
              onClick={() => handleChoose(opt)}
              disabled={solved}
              className="w-full min-h-[66px] xl:min-h-[76px] text-[28px] xl:text-[32px]"
              data-testid={`choice-option-${opt.id}`}
              data-correct={opt.isCorrect ? 'true' : 'false'}
            >
              <ZhuyinText text={opt.label} className="leading-[1.2]" />
            </TouchButton>
          );
        })}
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
