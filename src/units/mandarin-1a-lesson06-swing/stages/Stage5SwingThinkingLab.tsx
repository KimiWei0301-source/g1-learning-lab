import { useState } from 'react';
import {
  generateL06Stage5Round,
  type L06Stage5Challenge,
} from '../engine/mandarinL06Engine';
import type { MandarinL06StageRunProps } from './Stage1SwingReading';
import {
  L06SillyEvidenceVisual,
  L06StoryStepVisual,
  L06WordCardVisual,
} from '../components/L06ThinkingVisuals';
import { TwoQuestionGuessGame } from '../../../components/thinking/TwoQuestionGuessGame';
import { SillyAssistantCourtGame } from '../../../components/thinking/SillyAssistantCourtGame';
import { ThreeStepOrderGame } from '../../../components/thinking/ThreeStepOrderGame';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';

/**
 * Stage 5 【秋千思維挑戰室】
 * Directly reuses all three shared Grade-1 thinking games from `src/components/thinking/`:
 * 1. TwoQuestionGuessGame (PR #9 no-auto-elimination; 192/192 uniquely locked 4-quadrant pool)
 * 2. SillyAssistantCourtGame (4 neutral-tag pairs isolating 子/空/說/誰)
 * 3. ThreeStepOrderGame (3 chronological 3-step sets with strict derangement shuffle)
 */
export function Stage5SwingThinkingLab({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: MandarinL06StageRunProps) {
  const [challenges] = useState<L06Stage5Challenge[]>(() => generateL06Stage5Round());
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
      data-testid="m1l6-stage-5-view"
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
                id: 'l06-q-leftright',
                questionText: '是「左邊＋右邊」的字嗎？',
                predicate: (item) => item.isLeftRight,
              },
              {
                id: 'l06-q-first-tone',
                questionText: '讀音是一聲（沒標符號）嗎？',
                predicate: (item) => item.isFirstTone,
              },
            ]}
            renderCandidate={(cand) => <L06WordCardVisual char={cand.data.char} />}
            idleMessage="先點上方兩張問題卡問精靈，再選出對的字卡！"
            yesFollowupMessage="精靈說「是喔！」再點另一張問題卡吧！"
            noFollowupMessage="精靈說「不是喔！」再點另一張問題卡吧！"
            readyToPickMessage="兩題都問完了！對照線索選出對的字卡！"
            successMessage="太棒了！你用兩題就找出秋千藏的字卡！"
            askFirstHint="先點上面兩張問題卡問完精靈，再對照線索喔！"
            wrongChoiceHint="再對照上面兩題線索看看字卡喔！"
            wrongMisconception="l06_thinking_logic_mix"
            onAttemptWrong={onMisconception}
            onSolved={() => setSolved(true)}
          />
        )}

        {current.kind === 'silly-assistant' && (
          <SillyAssistantCourtGame
            key={current.id}
            promptText={current.promptText}
            evidenceVisual={
              <L06SillyEvidenceVisual
                evidenceKind={current.evidenceKind}
                evidenceCaption={current.evidenceCaption}
              />
            }
            cards={current.cards}
            idleMessage="看看左邊的秋千線索，點出說錯的那張秋千牌！"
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
                visual: <L06StoryStepVisual visualId={current.items[0].visualId} />,
              },
              {
                id: current.items[1].id,
                orderIndex: current.items[1].orderIndex,
                label: current.items[1].label,
                visual: <L06StoryStepVisual visualId={current.items[1].visualId} />,
              },
              {
                id: current.items[2].id,
                orderIndex: current.items[2].orderIndex,
                label: current.items[2].label,
                visual: <L06StoryStepVisual visualId={current.items[2].visualId} />,
              },
            ]}
            submitLabel="秋千排好檢查！"
            wrongHint={current.wrongHint}
            slotUnitLabel="號雲格"
            idleMessage="點故事卡放進雲格，點已放的雲格可以退回重排！"
            readyMessage="排好三格雲格後，按「秋千排好檢查！」"
            successMessage="順敘順序排得完全正確！雲朵秋千起飛囉！"
            wrongMisconception="l06_thinking_logic_mix"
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
              text={isLast ? '領取雲朵秋千金盃！' : '下一個挑戰 ▶'}
              className="leading-[1.2]"
            />
          </TouchButton>
        </div>
      )}
    </div>
  );
}
