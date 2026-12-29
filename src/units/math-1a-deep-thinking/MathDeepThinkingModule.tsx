import { useState } from 'react';
import type { MisconceptionCode, StageDescriptor } from '../../types/learning';
import { StageLayout } from '../../components/layout/StageLayout';
import { TouchButton } from '../../components/layout/TouchButton';
import { ZhuyinText } from '../../components/zhuyin/ZhuyinText';
import { DeepThinkingBadge } from './components/DeepThinkingBadges';
import { Stage1DetectiveTwoQ } from './stages/Stage1DetectiveTwoQ';
import { Stage2ReverseThinking } from './stages/Stage2ReverseThinking';
import { Stage3TimeArithmetic } from './stages/Stage3TimeArithmetic';
import { Stage4OrderDecrypt } from './stages/Stage4OrderDecrypt';
import { Stage5CourtChallenge } from './stages/Stage5CourtChallenge';

export interface MathDeepThinkingModuleProps {
  stage: StageDescriptor;
  onBackToLobby: () => void;
  onOpenParentNotes: () => void;
  onMisconception: (code: MisconceptionCode) => void;
  onStageCompleted: (stageNumber: 1 | 2 | 3 | 4 | 5) => void;
  onReplayStage: (stageNumber: 1 | 2 | 3 | 4 | 5) => void;
  onNextStage?: (nextStageNumber: 1 | 2 | 3 | 4 | 5) => void;
}

export function MathDeepThinkingModule({
  stage,
  onBackToLobby,
  onOpenParentNotes,
  onMisconception,
  onStageCompleted,
  onReplayStage,
  onNextStage,
}: MathDeepThinkingModuleProps) {
  const [roundKey, setRoundKey] = useState(1);
  const [progressCurrent, setProgressCurrent] = useState(1);
  const [progressTotal, setProgressTotal] = useState(stage.questionCount);
  const [cleared, setCleared] = useState(false);

  const handleStageComplete = () => {
    setCleared(true);
    onStageCompleted(stage.stageNumber);
  };

  const handlePlayNewRound = () => {
    setCleared(false);
    setProgressCurrent(1);
    setProgressTotal(stage.questionCount);
    setRoundKey((k) => k + 1);
    onReplayStage(stage.stageNumber);
  };

  const stageTitle = `第 ${stage.stageNumber} 關・${stage.title}`;

  return (
    <StageLayout
      title={stageTitle}
      backLabel="回思維館"
      onBack={onBackToLobby}
      onOpenParentNotes={onOpenParentNotes}
      progressCurrent={cleared ? progressTotal : progressCurrent}
      progressTotal={progressTotal}
    >
      {cleared ? (
        <div
          className="flex-1 min-h-0 flex items-center justify-center"
          data-testid="stage-clear-view"
        >
          <div className="max-w-3xl w-full rounded-3xl bg-white/95 border-4 border-amber-400 shadow-xl px-6 py-5 xl:px-8 xl:py-7 flex flex-col items-center text-center gap-3.5">
            <div className="rounded-full bg-amber-100 p-2.5 shadow-inner">
              <DeepThinkingBadge
                badgeId={stage.badgeId}
                unlocked
                sizeClass="w-24 h-24 xl:w-28 xl:h-28"
              />
            </div>

            <div className="space-y-1.5">
              <p className="text-[24px] xl:text-[26px] font-bold text-orange-600 leading-[1.28]">
                <ZhuyinText text="恭喜思維小達人通關！" />
              </p>
              <h2
                className="text-[30px] xl:text-[34px] font-extrabold text-[#0F172A] leading-[1.28]"
                data-role="core-prompt"
              >
                <ZhuyinText text={`獲得「${stage.badgeName}」`} />
              </h2>
              <p className="text-[22px] xl:text-[24px] font-bold text-slate-700 leading-[1.3]">
                <ZhuyinText
                  text={
                    stage.stageNumber < 5
                      ? '思維挑戰成功！再挑戰一輪或去下一關！'
                      : '思維挑戰成功！再挑戰一輪或看徽章架！'
                  }
                />
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1 w-full">
              <TouchButton
                variant="neutral"
                onClick={handlePlayNewRound}
                className="px-5 text-[24px] xl:text-[26px]"
                data-testid="replay-new-round-button"
              >
                <ZhuyinText text="再挑戰一輪新題目" />
              </TouchButton>

              {stage.stageNumber < 5 && onNextStage ? (
                <TouchButton
                  variant="primary"
                  onClick={() => onNextStage((stage.stageNumber + 1) as 1 | 2 | 3 | 4 | 5)}
                  className="px-6 text-[24px] xl:text-[26px]"
                  data-testid="go-next-stage-button"
                >
                  <ZhuyinText text={`前往第 ${stage.stageNumber + 1} 關 ▶`} />
                </TouchButton>
              ) : (
                <TouchButton
                  variant="primary"
                  onClick={onBackToLobby}
                  className="px-6 text-[24px] xl:text-[26px]"
                  data-testid="back-to-lobby-after-clear"
                >
                  <ZhuyinText text="看徽章收藏架" />
                </TouchButton>
              )}
            </div>
          </div>
        </div>
      ) : (
        <>
          {stage.stageNumber === 1 && (
            <Stage1DetectiveTwoQ
              key={`dt-s1-${roundKey}`}
              roundKey={roundKey}
              onProgressChange={(cur, tot) => {
                setProgressCurrent(cur);
                setProgressTotal(tot);
              }}
              onMisconception={onMisconception}
              onStageComplete={handleStageComplete}
            />
          )}
          {stage.stageNumber === 2 && (
            <Stage2ReverseThinking
              key={`dt-s2-${roundKey}`}
              roundKey={roundKey}
              onProgressChange={(cur, tot) => {
                setProgressCurrent(cur);
                setProgressTotal(tot);
              }}
              onMisconception={onMisconception}
              onStageComplete={handleStageComplete}
            />
          )}
          {stage.stageNumber === 3 && (
            <Stage3TimeArithmetic
              key={`dt-s3-${roundKey}`}
              roundKey={roundKey}
              onProgressChange={(cur, tot) => {
                setProgressCurrent(cur);
                setProgressTotal(tot);
              }}
              onMisconception={onMisconception}
              onStageComplete={handleStageComplete}
            />
          )}
          {stage.stageNumber === 4 && (
            <Stage4OrderDecrypt
              key={`dt-s4-${roundKey}`}
              roundKey={roundKey}
              onProgressChange={(cur, tot) => {
                setProgressCurrent(cur);
                setProgressTotal(tot);
              }}
              onMisconception={onMisconception}
              onStageComplete={handleStageComplete}
            />
          )}
          {stage.stageNumber === 5 && (
            <Stage5CourtChallenge
              key={`dt-s5-${roundKey}`}
              roundKey={roundKey}
              onProgressChange={(cur, tot) => {
                setProgressCurrent(cur);
                setProgressTotal(tot);
              }}
              onMisconception={onMisconception}
              onStageComplete={handleStageComplete}
            />
          )}
        </>
      )}
    </StageLayout>
  );
}
