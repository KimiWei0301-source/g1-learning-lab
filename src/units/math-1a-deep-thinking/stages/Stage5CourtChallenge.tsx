import { useEffect, useState } from 'react';
import type { MisconceptionCode } from '../../../types/learning';
import {
  generateStage5CourtRound,
  type DtStage5Question,
} from '../engine/mathDeepThinkingEngine';
import { SillyAssistantCourtGame } from '../../../components/thinking/SillyAssistantCourtGame';
import { TouchButton } from '../../../components/layout/TouchButton';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { DtStage5CourtEvidence } from '../components/DeepThinkingVisuals';

export interface Stage5CourtChallengeProps {
  roundKey: number;
  onProgressChange: (current: number, total: number) => void;
  onMisconception: (code: MisconceptionCode) => void;
  onStageComplete: () => void;
}

export function Stage5CourtChallenge({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: Stage5CourtChallengeProps) {
  const [questions] = useState<DtStage5Question[]>(() => generateStage5CourtRound());
  const [index, setIndex] = useState(0);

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
  };

  const nextAction = (
    <TouchButton
      variant="primary"
      onClick={handleAdvance}
      className="px-5 text-[26px] xl:text-[28px] shrink-0 whitespace-nowrap"
      data-testid="next-question-button"
    >
      <ZhuyinText text={isLast ? '領取金槌徽章！' : '下一案 ▶'} className="leading-[1.2]" />
    </TouchButton>
  );

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 max-w-[1360px] w-full mx-auto"
      data-testid="dt-stage-5-view"
      data-court-id={current.id}
    >
      <div className="flex-1 min-h-0 flex flex-col">
        <SillyAssistantCourtGame
          key={current.id}
          promptText={current.promptText}
          selectionMode="pick-truthful"
          evidenceVisual={
            <DtStage5CourtEvidence
              evidenceKey={current.evidenceKey}
              sillyQuote={current.sillyQuote}
            />
          }
          cards={current.cards}
          idleMessage="看看左邊圖示和小助手的話，點出對的糾正說法！"
          successMessage="判決正確！你成功糾正迷糊小助手囉！"
          onAttemptWrong={onMisconception}
          onSolved={() => undefined}
          solvedAction={nextAction}
        />
      </div>
    </div>
  );
}
