import { useState } from 'react';
import {
  generateStage5Round,
  hasSpiritStraightEdges,
  isSpiritRed,
  type U7Stage5Challenge,
} from '../engine/shapesEngine';
import type { U7StageRunProps } from './Stage1RollAndStack';
import {
  SillyShapeEvidenceVisual,
  SpiritGuessVisual,
  StampStoryVisual,
} from '../components/ShapeClassifyCard';
import { TwoQuestionGuessGame } from '../../../components/thinking/TwoQuestionGuessGame';
import { SillyAssistantCourtGame } from '../../../components/thinking/SillyAssistantCourtGame';
import { ThreeStepOrderGame } from '../../../components/thinking/ThreeStepOrderGame';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';

export function Stage5ShapeThinkingLab({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: U7StageRunProps) {
  const [challenges] = useState<U7Stage5Challenge[]>(() => generateStage5Round());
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
      data-testid="u7-stage-5-view"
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
              label: c.spiritName,
            }))}
            targetId={current.targetId}
            questions={[
              {
                id: 'u7-q-straight',
                questionText: '這隻精靈有直直的邊嗎？',
                predicate: (item) => hasSpiritStraightEdges(item),
              },
              {
                id: 'u7-q-red',
                questionText: '這隻精靈是紅色的嗎？',
                predicate: (item) => isSpiritRed(item),
              },
            ]}
            renderCandidate={(cand) => (
              <SpiritGuessVisual shape={cand.data.shape} color={cand.data.color} />
            )}
            idleMessage="先點下方兩張問題卡問道館主，再選出對的精靈！"
            yesFollowupMessage="道館主說「是喔！」再點另一張問題卡吧！"
            noFollowupMessage="道館主說「不是喔！」再點另一張問題卡吧！"
            readyToPickMessage="兩題都問完了！請點亮著的那隻精靈！"
            successMessage="太厲害了！你用兩題就找出這隻能量精靈！"
            askFirstHint="先點上面兩張問題卡問完道館主，就能鎖定答案喔！"
            wrongChoiceHint="再看看亮著的精靈顏色和邊是不是都對喔！"
            wrongMisconception="classify_rule_mix"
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
                <SillyShapeEvidenceVisual evidenceKind={current.evidenceKind} />
                <span className="text-[22px] xl:text-[24px] font-bold text-[#0F172A] leading-[1.24] text-center">
                  <ZhuyinText text={current.evidenceCaption} className="leading-[1.24]" />
                </span>
              </div>
            }
            cards={current.cards}
            idleMessage="看看左邊圖卡，點出說錯的那張精靈牌！"
            successMessage="抓到迷糊小助手了！你的形狀觀念超清楚！"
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
                visual: <StampStoryVisual />,
              },
              {
                id: current.items[1].id,
                orderIndex: current.items[1].orderIndex,
                label: current.items[1].label,
                visual: <StampStoryVisual />,
              },
              {
                id: current.items[2].id,
                orderIndex: current.items[2].orderIndex,
                label: current.items[2].label,
                visual: <StampStoryVisual />,
              },
            ]}
            submitLabel="印出檢查！"
            wrongHint="想一想：先挑積木 ➔ 壓在紙上 ➔ 拿起來看到圖形喔！"
            slotUnitLabel="號步驟格"
            idleMessage="點圖卡放進步驟格，點已放的格子可以退回重排！"
            readyMessage="排好三格步驟後，按「印出檢查！」"
            successMessage="蓋印實驗順序全對！形狀道館挑戰成功！"
            wrongMisconception="stamp_face_error"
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
            <ZhuyinText text={isLast ? '領取道館冠軍金星！' : '下一個挑戰 ▶'} className="leading-[1.2]" />
          </TouchButton>
        </div>
      )}
    </div>
  );
}
