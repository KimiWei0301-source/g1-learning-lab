import { useState } from 'react';
import type { MisconceptionCode, StageDescriptor } from '../../types/learning';
import { StageLayout } from '../../components/layout/StageLayout';
import { TouchButton } from '../../components/layout/TouchButton';
import { ZhuyinText } from '../../components/zhuyin/ZhuyinText';
import { DinoBadge } from './components/DinoBadges';
import { Stage1CombineEggs } from './stages/Stage1CombineEggs';
import { Stage2AddMoreEggs } from './stages/Stage2AddMoreEggs';
import { Stage3ZeroAndEquation } from './stages/Stage3ZeroAndEquation';
import { Stage4CommutativeMakeTen } from './stages/Stage4CommutativeMakeTen';
import { Stage5DinoThinkingLab } from './stages/Stage5DinoThinkingLab';

export interface Unit06AdditionModuleProps {
  stage: StageDescriptor;
  onBackToLobby: () => void;
  onOpenParentNotes: () => void;
  onMisconception: (code: MisconceptionCode) => void;
  onStageCompleted: (stageNumber: 1 | 2 | 3 | 4 | 5) => void;
  onReplayStage: (stageNumber: 1 | 2 | 3 | 4 | 5) => void;
  onNextStage?: (nextStageNumber: 1 | 2 | 3 | 4 | 5) => void;
}

export function Unit06AdditionModule({
  stage,
  onBackToLobby,
  onOpenParentNotes,
  onMisconception,
  onStageCompleted,
  onReplayStage,
  onNextStage,
}: Unit06AdditionModuleProps) {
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
      backLabel="回孵化巢"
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
          <div className="max-w-xl w-full rounded-3xl bg-white/95 border-4 border-emerald-400 shadow-xl px-8 py-7 flex flex-col items-center text-center gap-4">
            <div className="rounded-full bg-emerald-100 p-3 shadow-inner">
              <DinoBadge badgeId={stage.badgeId} unlocked sizeClass="w-28 h-28" />
            </div>

            <div className="space-y-1">
              <p className="text-base font-bold text-emerald-700">
                <ZhuyinText text="恭喜恐龍孵化小博士通關！" />
              </p>
              <h2 className="text-2xl lg:text-3xl font-extrabold text-slate-900">
                <ZhuyinText text={`獲得「${stage.badgeName}」`} />
              </h2>
              <p className="text-base lg:text-lg text-slate-600">
                <ZhuyinText text="十格孵化巢表現太棒了！再挑戰一輪新題目，或前往下一關。" />
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2 w-full">
              <TouchButton
                variant="neutral"
                onClick={handlePlayNewRound}
                className="px-5 text-lg"
                data-testid="replay-new-round-button"
              >
                <ZhuyinText text="再挑戰一輪新題目" />
              </TouchButton>

              {stage.stageNumber < 5 && onNextStage ? (
                <TouchButton
                  variant="primary"
                  onClick={() => onNextStage((stage.stageNumber + 1) as 1 | 2 | 3 | 4 | 5)}
                  className="px-6 text-lg"
                  data-testid="go-next-stage-button"
                >
                  <ZhuyinText text={`前往第 ${stage.stageNumber + 1} 關 ▶`} />
                </TouchButton>
              ) : (
                <TouchButton
                  variant="primary"
                  onClick={onBackToLobby}
                  className="px-6 text-lg"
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
            <Stage1CombineEggs
              key={`u6-s1-${roundKey}`}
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
            <Stage2AddMoreEggs
              key={`u6-s2-${roundKey}`}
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
            <Stage3ZeroAndEquation
              key={`u6-s3-${roundKey}`}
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
            <Stage4CommutativeMakeTen
              key={`u6-s4-${roundKey}`}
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
            <Stage5DinoThinkingLab
              key={`u6-s5-${roundKey}`}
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
