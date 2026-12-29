import { useEffect, useState } from 'react';
import type { MisconceptionCode } from '../../../types/learning';
import {
  generateStage1DetectiveRound,
  type DtStage1Candidate,
  type DtStage1Question,
} from '../engine/mathDeepThinkingEngine';
import { TwoQuestionGuessGame } from '../../../components/thinking/TwoQuestionGuessGame';
import { TouchButton } from '../../../components/layout/TouchButton';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { DtStage1CandidateVisualCard } from '../components/DeepThinkingVisuals';

export interface Stage1DetectiveTwoQProps {
  roundKey: number;
  onProgressChange: (current: number, total: number) => void;
  onMisconception: (code: MisconceptionCode) => void;
  onStageComplete: () => void;
}

export function Stage1DetectiveTwoQ({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: Stage1DetectiveTwoQProps) {
  const [questions] = useState<DtStage1Question[]>(() => generateStage1DetectiveRound());
  const [index, setIndex] = useState(0);
  const [solved, setSolved] = useState(false);

  const current = questions[index];
  const isLast = index === questions.length - 1;

  useEffect(() => {
    onProgressChange(index + 1, questions.length);
  }, [index, questions.length, onProgressChange]);

  const handleAdvance = () => {
    if (isLast) {
      onStageComplete();
      return;
    }
    setIndex((i) => i + 1);
    setSolved(false);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 max-w-[1360px] w-full mx-auto"
      data-testid="dt-stage-1-view"
      data-set-id={current.setId}
    >
      <div className="flex-1 min-h-0 flex flex-col">
        <TwoQuestionGuessGame<DtStage1Candidate>
          key={current.id}
          promptText={current.promptText}
          candidates={current.candidates.map((cand) => ({
            id: cand.id,
            data: cand,
            label: cand.label,
          }))}
          targetId={current.targetId}
          questions={[
            {
              id: `${current.id}-q1`,
              questionText: current.q1Text,
              predicate: (item) => item.q1Answer,
            },
            {
              id: `${current.id}-q2`,
              questionText: current.q2Text,
              predicate: (item) => item.q2Answer,
            },
          ]}
          renderCandidate={(cand) => <DtStage1CandidateVisualCard visual={cand.data.visual} />}
          askFirstHint="要先問完上面兩張問題卡，才能選出目標卡喔！"
          wrongChoiceHint="再比對上面兩張線索卡，找全都符合的喔！"
          idleMessage="先點上方兩張問題卡拿線索，再選出目標卡！"
          yesFollowupMessage="偵探回報「是喔！」再點另一張問題卡吧！"
          noFollowupMessage="偵探回報「不是喔！」再點另一張問題卡吧！"
          readyToPickMessage="兩題都問完了！對照線索選出唯一目標！"
          successMessage="太棒了！你用兩題線索就鎖定唯一目標！"
          wrongMisconception={current.misconception}
          onAttemptWrong={onMisconception}
          onSolved={() => setSolved(true)}
        />
      </div>

      {solved && (
        <div className="shrink-0 flex justify-end max-w-6xl w-full mx-auto">
          <TouchButton
            variant="primary"
            onClick={handleAdvance}
            className="px-6 text-[26px] xl:text-[28px] whitespace-nowrap"
            data-testid="next-question-button"
          >
            <ZhuyinText text={isLast ? '領取金星徽章！' : '下一題 ▶'} className="leading-[1.2]" />
          </TouchButton>
        </div>
      )}
    </div>
  );
}
