import { useState } from 'react';
import type { MisconceptionCode, StageDescriptor } from '../../types/learning';
import { StageLayout } from '../../components/layout/StageLayout';
import { TouchButton } from '../../components/layout/TouchButton';
import { ZhuyinText } from '../../components/zhuyin/ZhuyinText';
import { SportsRaceBadge } from './components/SportsRaceBadges';
import { Stage1F1PitTakeAway } from './stages/Stage1F1PitTakeAway';
import { Stage2BaseballCompare } from './stages/Stage2BaseballCompare';
import { Stage3ZeroAndEquation } from './stages/Stage3ZeroAndEquation';
import { Stage4AddSubReferee } from './stages/Stage4AddSubReferee';
import { Stage5SportsThinkingLab } from './stages/Stage5SportsThinkingLab';

export interface Unit08SubtractionModuleProps {
  stage: StageDescriptor;
  onBackToLobby: () => void;
  onOpenParentNotes: () => void;
  onMisconception: (code: MisconceptionCode) => void;
  onStageCompleted: (stageNumber: 1 | 2 | 3 | 4 | 5) => void;
  onReplayStage: (stageNumber: 1 | 2 | 3 | 4 | 5) => void;
  onNextStage?: (nextStageNumber: 1 | 2 | 3 | 4 | 5) => void;
}

export function Unit08SubtractionModule({
  stage,
  onBackToLobby,
  onOpenParentNotes,
  onMisconception,
  onStageCompleted,
  onReplayStage,
  onNextStage,
}: Unit08SubtractionModuleProps) {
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
      backLabel="回賽場"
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
              <SportsRaceBadge badgeId={stage.badgeId} unlocked sizeClass="w-24 h-24 xl:w-28 xl:h-28" />
            </div>

            <div className="space-y-1.5">
              <p className="text-[24px] xl:text-[26px] font-bold text-orange-600 leading-[1.28]">
                <ZhuyinText text="恭喜極速小選手通關！" />
              </p>
              <h2
                className="text-[30px] xl:text-[34px] font-extrabold text-[#0F172A] leading-[1.28]"
                data-role="core-prompt"
              >
                <ZhuyinText text={`獲得「${stage.badgeName}」`} />
              </h2>
              <p className="text-[22px] xl:text-[24px] font-bold text-slate-700 leading-[1.3]">
                <ZhuyinText text="加減對決超精彩！再挑戰一輪或前往下一關！" />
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
            <Stage1F1PitTakeAway
              key={`u8-s1-${roundKey}`}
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
            <Stage2BaseballCompare
              key={`u8-s2-${roundKey}`}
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
              key={`u8-s3-${roundKey}`}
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
            <Stage4AddSubReferee
              key={`u8-s4-${roundKey}`}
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
            <Stage5SportsThinkingLab
              key={`u8-s5-${roundKey}`}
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
