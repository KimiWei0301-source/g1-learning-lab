import { useState } from 'react';
import {
  generateStage5Round,
  isHourHandPastSix,
  isMinuteHandAtSix,
  type Stage5Challenge,
} from '../engine/clockEngine';
import { getMisconceptionHint } from '../data/clockData';
import type { StageRunProps } from './Stage1ClockTechnician';
import { InteractiveTrainClock } from '../components/InteractiveTrainClock';
import { SkySceneBanner } from '../components/SkySceneBanner';
import { TwoQuestionGuessGame } from '../../../components/thinking/TwoQuestionGuessGame';
import { SillyAssistantCourtGame } from '../../../components/thinking/SillyAssistantCourtGame';
import { ThreeStepOrderGame } from '../../../components/thinking/ThreeStepOrderGame';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';

export function Stage5ThinkingLab({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: StageRunProps) {
  const [challenges] = useState<Stage5Challenge[]>(() => generateStage5Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);

  const current = challenges[qIndex];
  const isLast = qIndex === challenges.length - 1;

  const handleAdvance = () => {
    if (isLast) {
      onStageComplete();
      return;
    }
    const nextIdx = qIndex + 1;
    setQIndex(nextIdx);
    setSolved(false);
    onProgressChange(nextIdx + 1, challenges.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 w-full"
      data-testid="stage-5-view"
      data-challenge-kind={current.kind}
    >
      <div className="flex-1 min-h-0 flex flex-col">
        {current.kind === 'two-question-guess' && (
          <TwoQuestionGuessGame
            key={current.id}
            promptText={current.promptText}
            candidates={current.candidates.map((c) => ({
              id: c.id,
              data: c,
              label: c.trainName,
            }))}
            targetId={current.targetId}
            questions={[
              {
                id: 'q-minute-six',
                questionText: '長針指著 6 嗎？',
                predicate: (item) => isMinuteHandAtSix(item.time),
              },
              {
                id: 'q-hour-over-six',
                questionText: '短針超過 6 了嗎？',
                predicate: (item) => isHourHandPastSix(item.time),
              },
            ]}
            renderCandidate={(cand) => (
              <InteractiveTrainClock
                time={cand.data.time}
                sizeClass="w-[104px] h-[104px] xl:w-[140px] xl:h-[140px]"
                testId={`guess-clock-${cand.id}`}
              />
            )}
            askFirstHint="先點上面兩張問題卡問完站長，就能一眼看出答案喔！"
            wrongChoiceHint="再看看亮著的列車時鐘喔！"
            onAttemptWrong={onMisconception}
            onSolved={() => setSolved(true)}
          />
        )}

        {current.kind === 'silly-assistant' && (
          <SillyAssistantCourtGame
            key={current.id}
            promptText={current.promptText}
            evidenceVisual={
              <InteractiveTrainClock
                time={current.time}
                sizeClass="w-[206px] h-[206px] xl:w-[258px] xl:h-[258px]"
              />
            }
            cards={current.cards}
            onAttemptWrong={onMisconception}
            onSolved={() => setSolved(true)}
          />
        )}

        {current.kind === 'three-step-order' && (
          <ThreeStepOrderGame
            key={current.id}
            promptText={current.promptText}
            items={[
              {
                id: current.items[0].template.id,
                orderIndex: current.items[0].orderIndex,
                label: current.items[0].template.shortOrderLabel,
                visual: <SkySceneBanner period={current.items[0].template.period} compact />,
              },
              {
                id: current.items[1].template.id,
                orderIndex: current.items[1].orderIndex,
                label: current.items[1].template.shortOrderLabel,
                visual: <SkySceneBanner period={current.items[1].template.period} compact />,
              },
              {
                id: current.items[2].template.id,
                orderIndex: current.items[2].orderIndex,
                label: current.items[2].template.shortOrderLabel,
                visual: <SkySceneBanner period={current.items[2].template.period} compact />,
              },
            ]}
            submitLabel="開車檢查！"
            wrongHint={getMisconceptionHint('order_reversed')}
            onAttemptWrong={onMisconception}
            onSolved={() => setSolved(true)}
          />
        )}
      </div>

      {solved && (
        <div className="shrink-0 flex justify-end max-w-6xl w-full mx-auto">
          <TouchButton
            variant="primary"
            onClick={handleAdvance}
            className="px-6 text-[26px] xl:text-[28px] whitespace-nowrap"
            data-testid="next-question-button"
          >
            <ZhuyinText text={isLast ? '領取特級徽章！' : '下一個挑戰 ▶'} className="leading-[1.2]" />
          </TouchButton>
        </div>
      )}
    </div>
  );
}
