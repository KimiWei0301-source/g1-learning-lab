import { useState } from 'react';
import {
  generateStage5Round,
  isScoreboardAnswerOverFive,
  isSubtractionScoreboard,
  type U8Stage5Challenge,
} from '../engine/subtractionEngine';
import { getUnit08MisconceptionHint } from '../data/subtractionData';
import type { U8StageRunProps } from './Stage1F1PitTakeAway';
import {
  ScenarioPicture,
  ScoreboardVisual,
  StoryStepVisual,
} from '../components/StoryBeatIllustration';
import { TwoQuestionGuessGame } from '../../../components/thinking/TwoQuestionGuessGame';
import { SillyAssistantCourtGame } from '../../../components/thinking/SillyAssistantCourtGame';
import { ThreeStepOrderGame } from '../../../components/thinking/ThreeStepOrderGame';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';

export function Stage5SportsThinkingLab({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: U8StageRunProps) {
  const [challenges] = useState<U8Stage5Challenge[]>(() => generateStage5Round());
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
      data-testid="u8-stage-5-view"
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
              label: c.boardName,
            }))}
            targetId={current.targetId}
            questions={[
              {
                id: 'u8-q-sub',
                questionText: '這是減法算式嗎？',
                predicate: (item) => isSubtractionScoreboard(item),
              },
              {
                id: 'u8-q-over-five',
                questionText: '答案比 5 大嗎？',
                predicate: (item) => isScoreboardAnswerOverFive(item),
              },
            ]}
            renderCandidate={(cand) => <ScoreboardVisual expression={cand.data.expression} />}
            idleMessage="先點下方兩張問題卡問裁判，再選出對的計分板！"
            yesFollowupMessage="裁判說「是喔！」再點另一張問題卡吧！"
            noFollowupMessage="裁判說「不是喔！」再點另一張問題卡吧！"
            readyToPickMessage="兩題都問完了！請點亮著的那張計分板！"
            successMessage="太厲害了！你用兩題就找出對的計分板！"
            askFirstHint="先點上面兩張問題卡問完裁判，就能鎖定答案喔！"
            wrongChoiceHint="再算算看亮著的計分板答案喔！"
            wrongMisconception="wrong_op_add_sub"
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
                <ScenarioPicture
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
            idleMessage="看看左邊圖卡，點出說錯的那張計分牌！"
            successMessage="抓到迷糊小助手了！你的加減觀念超清楚！"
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
                visual: (
                  <StoryStepVisual
                    beatKind={current.items[0].beatKind}
                    theme={current.items[0].theme}
                  />
                ),
              },
              {
                id: current.items[1].id,
                orderIndex: current.items[1].orderIndex,
                label: current.items[1].label,
                visual: (
                  <StoryStepVisual
                    beatKind={current.items[1].beatKind}
                    theme={current.items[1].theme}
                  />
                ),
              },
              {
                id: current.items[2].id,
                orderIndex: current.items[2].orderIndex,
                label: current.items[2].label,
                visual: (
                  <StoryStepVisual
                    beatKind={current.items[2].beatKind}
                    theme={current.items[2].theme}
                  />
                ),
              },
            ]}
            submitLabel="檢查順序！"
            wrongHint={getUnit08MisconceptionHint('story_order_mix')}
            slotUnitLabel="號故事格"
            idleMessage="點圖卡放進故事格，點已放的格子可以退回重排！"
            readyMessage="排好三格故事後，按「檢查順序！」"
            successMessage="比賽故事排得完全正確！準備衝過終點！"
            wrongMisconception="story_order_mix"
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
            <ZhuyinText text={isLast ? '領取雙冠王金盃！' : '下一個挑戰 ▶'} className="leading-[1.2]" />
          </TouchButton>
        </div>
      )}
    </div>
  );
}
