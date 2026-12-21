import { useState } from 'react';
import {
  generateL02Stage5Round,
  type L02Stage5Challenge,
} from '../engine/mandarinL02Engine';
import type { MandarinL02StageRunProps } from './Stage1NeutralToneWind';
import {
  L02SillyEvidenceVisual,
  L02StoryStepVisual,
  L02WordCardVisual,
} from '../components/L02ThinkingVisuals';
import { TwoQuestionGuessGame } from '../../../components/thinking/TwoQuestionGuessGame';
import { SillyAssistantCourtGame } from '../../../components/thinking/SillyAssistantCourtGame';
import { ThreeStepOrderGame } from '../../../components/thinking/ThreeStepOrderGame';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';

/**
 * Stage 5 【大風吹思維挑戰室】
 * Directly reuses all three shared Grade-1 thinking games from `src/components/thinking/`:
 * 1. TwoQuestionGuessGame (PR #9 no-auto-elimination; 96/96 uniquely locked four-quadrant pool)
 * 2. SillyAssistantCourtGame (4 neutral-tag dynamic pairs, plainTargetChars=['們'] on pair 1)
 * 3. ThreeStepOrderGame (3 chronological 3-step sets with derangement shuffle)
 */
export function Stage5WindThinkingLab({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: MandarinL02StageRunProps) {
  const [challenges] = useState<L02Stage5Challenge[]>(() => generateL02Stage5Round());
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
      data-testid="m1l2-stage-5-view"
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
                id: 'l02-q-leftright',
                questionText: '是「左邊＋右邊」的字嗎？',
                predicate: (item) => item.isLeftRight,
              },
              {
                id: 'l02-q-second-tone',
                questionText: '讀音是二聲（ˊ）嗎？',
                predicate: (item) => item.isSecondTone,
              },
            ]}
            renderCandidate={(cand) => <L02WordCardVisual char={cand.data.char} />}
            idleMessage="先點上方兩張問題卡問精靈，再選出對的字卡！"
            yesFollowupMessage="精靈說「是喔！」再點另一張問題卡吧！"
            noFollowupMessage="精靈說「不是喔！」再點另一張問題卡吧！"
            readyToPickMessage="兩題都問完了！對照線索選出對的字卡！"
            successMessage="太棒了！你用兩題就找出精靈藏的字卡！"
            askFirstHint="先點上面兩張問題卡問完精靈，再對照線索喔！"
            wrongChoiceHint="再對照上面看看字卡喔！"
            wrongMisconception="l02_thinking_logic_mix"
            onAttemptWrong={onMisconception}
            onSolved={() => setSolved(true)}
          />
        )}

        {current.kind === 'silly-assistant' && (
          <SillyAssistantCourtGame
            key={current.id}
            promptText={current.promptText}
            evidenceVisual={
              <L02SillyEvidenceVisual
                evidenceKind={current.evidenceKind}
                evidenceCaption={current.evidenceCaption}
              />
            }
            cards={current.cards}
            idleMessage="看看左邊的操場線索，點出說錯的那張操場牌！"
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
                visual: <L02StoryStepVisual visualId={current.items[0].visualId} />,
              },
              {
                id: current.items[1].id,
                orderIndex: current.items[1].orderIndex,
                label: current.items[1].label,
                visual: <L02StoryStepVisual visualId={current.items[1].visualId} />,
              },
              {
                id: current.items[2].id,
                orderIndex: current.items[2].orderIndex,
                label: current.items[2].label,
                visual: <L02StoryStepVisual visualId={current.items[2].visualId} />,
              },
            ]}
            submitLabel="大風吹檢查！"
            wrongHint={current.wrongHint}
            slotUnitLabel="號跑道"
            idleMessage="點故事卡放進跑道，點已放的跑道可以退回重排！"
            readyMessage="排好三格跑道後，按「大風吹檢查！」"
            successMessage="順敘順序排得完全正確！精靈一起追風吧！"
            wrongMisconception="l02_thinking_logic_mix"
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
              text={isLast ? '領取追風精靈金盃！' : '下一個挑戰 ▶'}
              className="leading-[1.2]"
            />
          </TouchButton>
        </div>
      )}
    </div>
  );
}
