import { useState } from 'react';
import {
  generateL01Stage5Round,
  type L01Stage5Challenge,
} from '../engine/mandarinL01Engine';
import type { MandarinL01StageRunProps } from './Stage1ReadingIsland';
import {
  L01SillyEvidenceVisual,
  L01StoryStepVisual,
  L01WordCardVisual,
} from '../components/L01ThinkingVisuals';
import { TwoQuestionGuessGame } from '../../../components/thinking/TwoQuestionGuessGame';
import { SillyAssistantCourtGame } from '../../../components/thinking/SillyAssistantCourtGame';
import { ThreeStepOrderGame } from '../../../components/thinking/ThreeStepOrderGame';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';

/**
 * Stage 5 【一起走思維挑戰室】
 * Directly reuses all three shared Grade-1 thinking games from `src/components/thinking/`:
 * 1. TwoQuestionGuessGame (4 disjoint quadrants, 80/80 uniquely identifiable)
 * 2. SillyAssistantCourtGame (4 neutral-tag dynamic pairs, anti-spoiler isolation for `和`)
 * 3. ThreeStepOrderGame (3 chronological 3-step sets with derangement shuffle)
 */
export function Stage5WalkThinkingLab({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: MandarinL01StageRunProps) {
  const [challenges] = useState<L01Stage5Challenge[]>(() => generateL01Stage5Round());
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
      data-testid="m1l1-stage-5-view"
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
              label: c.cardTag,
            }))}
            targetId={current.targetId}
            questions={[
              {
                id: 'l01-q-mouth',
                questionText: '字裡面有「口」嗎？',
                predicate: (item) => item.hasMouth,
              },
              {
                id: 'l01-q-direction',
                questionText: '是表示方向的字嗎？',
                predicate: (item) => item.isDirection,
              },
            ]}
            renderCandidate={(cand) => (
              <L01WordCardVisual zhuyinDisplay={cand.data.zhuyinDisplay} />
            )}
            idleMessage="先點上方兩張問題卡問恐龍，再選出對的字卡！"
            yesFollowupMessage="恐龍說「是喔！」再點另一張問題卡吧！"
            noFollowupMessage="恐龍說「不是喔！」再點另一張問題卡吧！"
            readyToPickMessage="兩題都問完了！請點亮著的那張字卡！"
            successMessage="太棒了！你用兩題就鎖定恐龍藏的字卡！"
            askFirstHint="先點上面兩張問題卡問完恐龍，就能鎖定答案喔！"
            wrongChoiceHint="再仔細看看亮著的字卡，有沒有符合兩個線索喔！"
            wrongMisconception="thinking_logic_mix"
            onAttemptWrong={onMisconception}
            onSolved={() => setSolved(true)}
          />
        )}

        {current.kind === 'silly-assistant' && (
          <SillyAssistantCourtGame
            key={current.id}
            promptText={current.promptText}
            evidenceVisual={
              <L01SillyEvidenceVisual
                evidenceKind={current.evidenceKind}
                evidenceCaption={current.evidenceCaption}
              />
            }
            cards={current.cards}
            idleMessage="看看左邊的探險線索，點出說錯的那張探險牌！"
            successMessage="抓到迷糊小助手了！你看得又快又準！"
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
                visual: <L01StoryStepVisual visualId={current.items[0].visualId} />,
              },
              {
                id: current.items[1].id,
                orderIndex: current.items[1].orderIndex,
                label: current.items[1].label,
                visual: <L01StoryStepVisual visualId={current.items[1].visualId} />,
              },
              {
                id: current.items[2].id,
                orderIndex: current.items[2].orderIndex,
                label: current.items[2].label,
                visual: <L01StoryStepVisual visualId={current.items[2].visualId} />,
              },
            ]}
            submitLabel="踏步檢查！"
            wrongHint={current.wrongHint}
            slotUnitLabel="號步格"
            idleMessage="點故事卡放進步格，點已放的步格可以退回重排！"
            readyMessage="排好三個步格後，按「踏步檢查！」"
            successMessage="順敘順序排得完全正確！大家一起向前走！"
            wrongMisconception="thinking_logic_mix"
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
            <ZhuyinText
              text={isLast ? '領取探險小隊長金盃！' : '下一個挑戰 ▶'}
              className="leading-[1.2]"
            />
          </TouchButton>
        </div>
      )}
    </div>
  );
}
