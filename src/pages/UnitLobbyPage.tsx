import type { StageDescriptor, UnitManifest } from '../types/learning';
import type { UnitProgressRecord } from '../storage/progressStorage';
import { StageLayout } from '../components/layout/StageLayout';
import { ZhuyinText } from '../components/zhuyin/ZhuyinText';
import { UnitBadgeIcon } from '../components/layout/UnitBadgeIcon';

export interface UnitLobbyPageProps {
  unit: UnitManifest;
  progress: UnitProgressRecord;
  onBackHome: () => void;
  onSelectStage: (stage: StageDescriptor) => void;
  onOpenParentNotes: () => void;
}

export function UnitLobbyPage({
  unit,
  progress,
  onBackHome,
  onSelectStage,
  onOpenParentNotes,
}: UnitLobbyPageProps) {
  const unlockedSet = new Set(progress.unlockedStages);
  const topStages = unit.stages.slice(0, 3);
  const bottomStages = unit.stages.slice(3, 5);

  const renderStageCard = (stage: StageDescriptor) => {
    const unlocked = unlockedSet.has(stage.stageNumber);
    return (
      <button
        key={stage.id}
        type="button"
        onClick={() => onSelectStage(stage)}
        data-testid={`lobby-stage-${stage.stageNumber}`}
        className={`min-w-[56px] min-h-[126px] xl:min-h-[164px] rounded-3xl border-2 px-3.5 py-3 xl:px-5 xl:py-4 text-left flex items-center gap-3 xl:gap-4 transition-all cursor-pointer shadow-sm hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
          unlocked
            ? 'bg-emerald-50/90 border-emerald-400 hover:bg-emerald-50'
            : 'bg-white/95 border-amber-300 hover:border-orange-500 hover:bg-amber-50/70'
        }`}
      >
        <UnitBadgeIcon
          unitId={unit.id}
          badgeId={stage.badgeId}
          unlocked={unlocked}
          sizeClass="w-14 h-14 xl:w-20 xl:h-20"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-xl bg-orange-500 px-2.5 py-0.5 text-[22px] xl:text-[24px] font-extrabold text-white leading-[1.2] whitespace-nowrap">
              <ZhuyinText text={`第 ${stage.stageNumber} 關`} className="leading-[1.2]" />
            </span>
            {unlocked && (
              <span className="inline-flex items-center rounded-xl bg-emerald-600 px-2.5 py-0.5 text-[22px] font-bold text-white leading-[1.2] whitespace-nowrap">
                <ZhuyinText text="已通關" className="leading-[1.2]" />
              </span>
            )}
          </div>
          <div className="text-[24px] xl:text-[28px] font-extrabold text-[#0F172A] leading-[1.28] mt-1.5">
            <ZhuyinText text={stage.title} className="leading-[1.28]" />
          </div>
        </div>
      </button>
    );
  };

  return (
    <StageLayout
      title={`${unit.unitNumberLabel}《${unit.title}》`}
      backLabel="回首頁"
      onBack={onBackHome}
      onOpenParentNotes={onOpenParentNotes}
    >
      <div
        className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 xl:gap-4 max-w-[1360px] w-full mx-auto"
        data-testid="unit-lobby-page"
        data-unit-id={unit.id}
      >
        {/* Top Badge Collection Shelf (0 / 5) */}
        <section
          className="shrink-0 rounded-2xl xl:rounded-3xl bg-white/95 border-2 border-amber-300 shadow-sm px-4 py-2 xl:px-5 xl:py-3 flex flex-col gap-2"
          data-testid="badge-collection-shelf"
        >
          <div className="flex items-center justify-between gap-3">
            <h2
              className="text-[30px] xl:text-[34px] font-extrabold text-[#0F172A] leading-[1.25]"
              data-role="core-prompt"
            >
              <ZhuyinText text={unit.badgeShelfTitle} className="leading-[1.25]" />
            </h2>
            <p className="text-[24px] xl:text-[28px] font-extrabold text-orange-600 font-clock-num leading-none">
              {progress.unlockedStages.length} ∕ {unit.stages.length}
            </p>
          </div>

          <div className="grid grid-cols-5 gap-2 xl:gap-3">
            {unit.stages.map((stage) => {
              const unlocked = unlockedSet.has(stage.stageNumber);
              return (
                <div
                  key={stage.badgeId}
                  className={`rounded-2xl px-2 py-1.5 xl:py-2 flex flex-col items-center text-center border ${
                    unlocked
                      ? 'bg-amber-50 border-amber-300'
                      : 'bg-slate-50/85 border-slate-200'
                  }`}
                  data-testid={`badge-slot-${stage.stageNumber}`}
                  data-unlocked={unlocked ? 'true' : 'false'}
                >
                  <UnitBadgeIcon
                    unitId={unit.id}
                    badgeId={stage.badgeId}
                    unlocked={unlocked}
                    sizeClass="w-11 h-11 xl:w-14 xl:h-14"
                  />
                  <span className="text-[22px] xl:text-[24px] font-bold text-[#0F172A] leading-[1.24] mt-1">
                    <ZhuyinText text={stage.badgeName} className="leading-[1.24]" />
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5 Stage Cards (3 top + 2 bottom centered) */}
        <section className="flex-1 min-h-0 flex flex-col justify-center gap-3 xl:gap-4">
          <div className="grid grid-cols-3 gap-3 xl:gap-4">{topStages.map(renderStageCard)}</div>
          <div className="grid grid-cols-2 gap-3 xl:gap-4 max-w-4xl xl:max-w-5xl w-full mx-auto">
            {bottomStages.map(renderStageCard)}
          </div>
        </section>
      </div>
    </StageLayout>
  );
}
