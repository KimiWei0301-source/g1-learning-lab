import { useState } from 'react';
import {
  areDinoOperandsEqual,
  generateStage5Round,
  isDinoSumOverFive,
  type U6Stage5Challenge,
} from '../engine/additionEngine';
import type { U6StageRunProps } from './Stage1CombineEggs';
import {
  DinoEquationNestVisual,
  DinoNestScenarioCard,
  DinoStoryVisual,
} from '../components/DinoSceneCard';
import { TwoQuestionGuessGame } from '../../../components/thinking/TwoQuestionGuessGame';
import { SillyAssistantCourtGame } from '../../../components/thinking/SillyAssistantCourtGame';
import { ThreeStepOrderGame } from '../../../components/thinking/ThreeStepOrderGame';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';

export function Stage5DinoThinkingLab({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: U6StageRunProps) {
  const [challenges] = useState<U6Stage5Challenge[]>(() => generateStage5Round());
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
      data-testid="u6-stage-5-view"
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
              label: c.nestName,
            }))}
            targetId={current.targetId}
            questions={[
              {
                id: 'u6-q-over-five',
                questionText: '合起來比 5 大嗎？',
                predicate: (item) => isDinoSumOverFive(item),
              },
              {
                id: 'u6-q-equal-pair',
                questionText: '兩個數字一樣嗎？',
                predicate: (item) => areDinoOperandsEqual(item),
              },
            ]}
            renderCandidate={(cand) => (
              <DinoEquationNestVisual expression={cand.data.expression} />
            )}
            idleMessage="先點下方兩張問題卡問博士，再選出對的蛋窩！"
            yesFollowupMessage="博士說「是喔！」再點另一張問題卡吧！"
            noFollowupMessage="博士說「不是喔！」再點另一張問題卡吧！"
            readyToPickMessage="兩題都問完了！請點亮著的那個蛋窩！"
            successMessage="太棒了！你用兩題就找出要孵化的蛋窩！"
            askFirstHint="先點上面兩張問題卡問完博士，就能鎖定答案喔！"
            wrongChoiceHint="再算算看亮著的蛋窩合起來有幾顆喔！"
            wrongMisconception="ten_frame_count_error"
            onAttemptWrong={onMisconception}
            onSolved={() => setSolved(true)}
          />
        )}

        {current.kind === 'silly-assistant' && (
          <SillyAssistantCourtGame
            key={current.id}
            promptText={current.promptText}
            evidenceVisual={
              <div className="flex flex-col items-center gap-1.5 w-full">
                <DinoNestScenarioCard
                  kind={current.visualKind}
                  left={current.leftCount}
                  right={current.rightCount}
                />
                <span className="text-[22px] xl:text-[24px] font-bold text-[#0F172A] leading-[1.24] text-center">
                  <ZhuyinText text={current.evidenceCaption} className="leading-[1.24]" />
                </span>
              </div>
            }
            cards={current.cards}
            idleMessage="看看左邊蛋巢圖，點出說錯的那張恐龍牌！"
            successMessage="抓到迷糊小助手了！你的加法觀念超清楚！"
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
                id: current.items[0].id,
                orderIndex: current.items[0].orderIndex,
                label: current.items[0].label,
                visual: <DinoStoryVisual />,
              },
              {
                id: current.items[1].id,
                orderIndex: current.items[1].orderIndex,
                label: current.items[1].label,
                visual: <DinoStoryVisual />,
              },
              {
                id: current.items[2].id,
                orderIndex: current.items[2].orderIndex,
                label: current.items[2].label,
                visual: <DinoStoryVisual />,
              },
            ]}
            submitLabel="孵化檢查！"
            wrongHint="想一想：原本有蛋 ➔ 又生新蛋 ➔ 合起來最多喔！"
            slotUnitLabel="號蛋巢"
            idleMessage="點故事卡放進蛋巢，點已放的格子可以退回重排！"
            readyMessage="排好三個蛋巢後，按「孵化檢查！」"
            successMessage="恐龍蛋孵化順序全對！準備破殼囉！"
            wrongMisconception="ten_frame_count_error"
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
            <ZhuyinText text={isLast ? '領取恐龍大博士金盃！' : '下一個挑戰 ▶'} className="leading-[1.2]" />
          </TouchButton>
        </div>
      )}
    </div>
  );
}
