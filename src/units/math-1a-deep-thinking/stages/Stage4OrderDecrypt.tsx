import { useEffect, useState } from 'react';
import type { MisconceptionCode } from '../../../types/learning';
import {
  generateStage4OrderRound,
  type DtStage4Question,
} from '../engine/mathDeepThinkingEngine';
import { ThreeStepOrderGame } from '../../../components/thinking/ThreeStepOrderGame';
import { TouchButton } from '../../../components/layout/TouchButton';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { DtOrderStepVisualSvg } from '../components/DeepThinkingVisuals';

export interface Stage4OrderDecryptProps {
  roundKey: number;
  onProgressChange: (current: number, total: number) => void;
  onMisconception: (code: MisconceptionCode) => void;
  onStageComplete: () => void;
}

export function Stage4OrderDecrypt({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: Stage4OrderDecryptProps) {
  const [questions] = useState<DtStage4Question[]>(() => generateStage4OrderRound());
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
      data-testid="dt-stage-4-view"
      data-order-id={current.id}
    >
      <div className="flex-1 min-h-0 flex flex-col">
        <ThreeStepOrderGame
          key={current.id}
          promptText={current.promptText}
          items={[
            {
              id: current.shuffledSteps[0].id,
              orderIndex: current.shuffledSteps[0].orderIndex,
              label: current.shuffledSteps[0].label,
              visual: <DtOrderStepVisualSvg visualKey={current.shuffledSteps[0].visualKey} />,
            },
            {
              id: current.shuffledSteps[1].id,
              orderIndex: current.shuffledSteps[1].orderIndex,
              label: current.shuffledSteps[1].label,
              visual: <DtOrderStepVisualSvg visualKey={current.shuffledSteps[1].visualKey} />,
            },
            {
              id: current.shuffledSteps[2].id,
              orderIndex: current.shuffledSteps[2].orderIndex,
              label: current.shuffledSteps[2].label,
              visual: <DtOrderStepVisualSvg visualKey={current.shuffledSteps[2].visualKey} />,
            },
          ]}
          slotUnitLabel="號步驟"
          submitLabel="排好檢查！"
          idleMessage="點上方步驟卡放進格子，點已放的格子可退回重排！"
          readyMessage="排好三個步驟後，按「排好檢查！」"
          successMessage="步驟順序完全正確！你解開因果密碼了！"
          wrongHint={current.wrongHint}
          wrongMisconception="dt_causal_order_mix"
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
            <ZhuyinText text={isLast ? '領取金冠徽章！' : '下一題 ▶'} className="leading-[1.2]" />
          </TouchButton>
        </div>
      )}
    </div>
  );
}
