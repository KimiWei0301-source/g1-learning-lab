import { useState } from 'react';
import {
  generateStage1Round,
  type Stage1CombineQuestion,
} from '../engine/additionEngine';
import { getUnit06MisconceptionHint } from '../data/additionData';
import type { MisconceptionCode } from '../../../types/learning';
import { DinoEggTenFrame } from '../components/DinoEggTenFrame';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { PromptHeading } from '../../../components/layout/PromptHeading';
import {
  CONFIRM_SELECT_PROMPT,
  ConfirmAnswerBar,
} from '../../../components/shared/ConfirmAnswerBar';

export interface U6StageRunProps {
  roundKey: number;
  onProgressChange: (current: number, total: number) => void;
  onMisconception: (code: MisconceptionCode) => void;
  onStageComplete: () => void;
}

export function Stage1CombineEggs({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: U6StageRunProps) {
  const [questions] = useState<Stage1CombineQuestion[]>(() => generateStage1Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '先選綠蛋和橘蛋點進十格巢，自己數完再選右邊答案！',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const handleSelect = (optId: string) => {
    if (solved || optId === selectedWrongId) return;
    setPendingId(optId);
    setSelectedWrongId(null);
    setFeedback({ tone: 'idle', message: CONFIRM_SELECT_PROMPT });
  };

  const handleConfirm = () => {
    if (solved || !pendingId) return;
    const opt = currentQ.options.find((o) => o.id === pendingId);
    if (!opt) return;

    if (opt.isCorrect) {
      setSolved(true);
      setPendingId(null);
      setSelectedWrongId(null);
      setFeedback({
        tone: 'success',
        message:
          currentQ.sum === 10
            ? `答對了！${currentQ.greenCount} + ${currentQ.orangeCount} = 10，十格巢放滿破殼囉！`
            : `答對了！${currentQ.greenCount} + ${currentQ.orangeCount} = ${currentQ.sum}，數得好準！`,
      });
    } else {
      setSelectedWrongId(opt.id);
      setPendingId(null);
      const code = opt.misconception ?? 'ten_frame_count_error';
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
    setQIndex(nextIdx);
    setSolved(false);
    setPendingId(null);
    setSelectedWrongId(null);
    setFeedback({
      tone: 'idle',
      message: '先選綠蛋和橘蛋點進十格巢，自己數完再選右邊答案！',
    });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 max-w-[1360px] w-full mx-auto"
      data-testid="u6-stage-1-view"
    >
      <PromptHeading text={currentQ.promptText} />

      <div className="flex-1 min-h-0 grid grid-cols-12 gap-4 xl:gap-6 items-center">
        <div className="col-span-8 flex items-center justify-center">
          <DinoEggTenFrame
            key={currentQ.id}
            mode="two-color"
            disabled={solved}
            celebrateFullTen={solved && currentQ.sum === 10}
          />
        </div>

        <div className="col-span-4 flex flex-col gap-3 justify-center">
          {currentQ.options.map((opt) => {
            const isWinner = solved && opt.isCorrect;
            const isSelected = !solved && pendingId === opt.id;
            const isWrongPicked = !solved && selectedWrongId === opt.id;
            return (
              <TouchButton
                key={opt.id}
                variant={
                  isWinner ? 'success' : isSelected ? 'selected' : isWrongPicked ? 'amber' : 'neutral'
                }
                aria-pressed={isSelected}
                onClick={() => handleSelect(opt.id)}
                disabled={solved}
                className="w-full min-h-[70px] xl:min-h-[80px] text-[28px] xl:text-[32px]"
                data-testid={`choice-option-${opt.id}`}
                data-correct={opt.isCorrect ? 'true' : 'false'}
                data-selected={isSelected ? 'true' : 'false'}
              >
                <ZhuyinText text={opt.label} className="leading-[1.2]" />
              </TouchButton>
            );
          })}
        </div>
      </div>

      <ConfirmAnswerBar
        feedback={feedback}
        canConfirm={Boolean(pendingId)}
        solved={solved}
        onConfirm={handleConfirm}
        nextAction={
          <TouchButton
            variant="primary"
            onClick={advance}
            className="px-5 text-[26px] xl:text-[28px] shrink-0 whitespace-nowrap"
            data-testid="next-question-button"
          >
            <ZhuyinText text={isLast ? '領取徽章！' : '下一題 ▶'} className="leading-[1.2]" />
          </TouchButton>
        }
      />
    </div>
  );
}
