import { useState } from 'react';
import {
  generateL04Stage5Round,
  type L04Stage5Challenge,
} from '../engine/mandarinL04Engine';
import type { MandarinL04StageRunProps } from './Stage1StarryReading';
import {
  L04SillyEvidenceVisual,
  L04StoryStepVisual,
  L04WordCardVisual,
} from '../components/L04ThinkingVisuals';
import { TwoQuestionGuessGame } from '../../../components/thinking/TwoQuestionGuessGame';
import { SillyAssistantCourtGame } from '../../../components/thinking/SillyAssistantCourtGame';
import { ThreeStepOrderGame } from '../../../components/thinking/ThreeStepOrderGame';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';

/**
 * Stage 5 【星空思維挑戰室】
 * Directly reuses all three shared Grade-1 thinking games from `src/components/thinking/`:
 * 1. TwoQuestionGuessGame (PR #9 no-auto-elimination; 224/224 uniquely locked 4-quadrant pool)
 * 2. SillyAssistantCourtGame (4 neutral-tag pairs isolating 大/太/天/了)
 * 3. ThreeStepOrderGame (3 chronological 3-step sets with derangement shuffle)
 */
export function Stage5StarryThinkingLab({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: MandarinL04StageRunProps) {
  const [challenges] = useState<L04Stage5Challenge[]>(() => generateL04Stage5Round());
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
      data-testid="m1l4-stage-5-view"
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
                id: 'l04-q-topbottom',
                questionText: '是「上面＋下面」的字嗎？',
                predicate: (item) => item.isTopBottom,
              },
              {
                id: 'l04-q-first-tone',
                questionText: '讀音是一聲（沒標符號）嗎？',
                predicate: (item) => item.isFirstTone,
              },
            ]}
            renderCandidate={(cand) => <L04WordCardVisual char={cand.data.char} />}
            idleMessage="先點上方兩張問題卡問小草，再選出對的字卡！"
            yesFollowupMessage="小草說「是喔！」再點另一張問題卡吧！"
            noFollowupMessage="小草說「不是喔！」再點另一張問題卡吧！"
            readyToPickMessage="兩題都問完了！對照線索選出對的字卡！"
            successMessage="太棒了！你用兩題就找出星空藏的字卡！"
            askFirstHint="先點上面兩張問題卡問完小草，再對照線索喔！"
            wrongChoiceHint="再對照上面兩題線索看看字卡喔！"
            wrongMisconception="l04_thinking_logic_mix"
            onAttemptWrong={onMisconception}
            onSolved={() => setSolved(true)}
          />
        )}

        {current.kind === 'silly-assistant' && (
          <SillyAssistantCourtGame
            key={current.id}
            promptText={current.promptText}
            evidenceVisual={
              <L04SillyEvidenceVisual
                evidenceKind={current.evidenceKind}
                evidenceCaption={current.evidenceCaption}
              />
            }
            cards={current.cards}
            idleMessage="看看左邊的星空線索，點出說錯的那張星空牌！"
            successMessage="抓到迷糊小助手了！你觀察得又快又準！"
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
                visual: <L04StoryStepVisual visualId={current.items[0].visualId} />,
              },
              {
                id: current.items[1].id,
                orderIndex: current.items[1].orderIndex,
                label: current.items[1].label,
                visual: <L04StoryStepVisual visualId={current.items[1].visualId} />,
              },
              {
                id: current.items[2].id,
                orderIndex: current.items[2].orderIndex,
                label: current.items[2].label,
                visual: <L04StoryStepVisual visualId={current.items[2].visualId} />,
              },
            ]}
            submitLabel="星空排好檢查！"
            wrongHint={current.wrongHint}
            slotUnitLabel="號星格"
            idleMessage="點故事卡放進星格，點已放的星格可以退回重排！"
            readyMessage="排好三格星格後，按「星空排好檢查！」"
            successMessage="順敘順序排得完全正確！小偵探太厲害了！"
            wrongMisconception="l04_thinking_logic_mix"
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
              text={isLast ? '領取星空偵探金盃！' : '下一個挑戰 ▶'}
              className="leading-[1.2]"
            />
          </TouchButton>
        </div>
      )}
    </div>
  );
}
