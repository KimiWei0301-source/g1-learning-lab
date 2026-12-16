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
        className={`min-w-[56px] min-h-[120px] rounded-3xl border-2 px-3.5 py-3 text-left flex items-center gap-3 transition-all cursor-pointer shadow-sm hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
          unlocked
            ? 'bg-emerald-50/90 border-emerald-400 hover:bg-emerald-50'
            : 'bg-white/95 border-amber-300 hover:border-orange-500 hover:bg-amber-50/70'
        }`}
      >
        <UnitBadgeIcon
          unitId={unit.id}
          badgeId={stage.badgeId}
          unlocked={unlocked}
          sizeClass="w-14 h-14 lg:w-20 lg:h-20"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-xl bg-orange-500 px-2.5 py-0.5 text-xs lg:text-sm font-extrabold text-white">
              <ZhuyinText text={`第 ${stage.stageNumber} 關`} />
            </span>
            {unlocked && (
              <span className="inline-flex items-center rounded-xl bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white">
                <ZhuyinText text="已通關" />
              </span>
            )}
          </div>
          <div className="text-[15px] lg:text-xl font-extrabold text-slate-900 mt-1">
            <ZhuyinText text={stage.title} />
          </div>
          <div className="text-xs lg:text-base text-slate-600">
            <ZhuyinText text={stage.subtitle} />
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
        className="flex-1 min-h-0 flex flex-col justify-between gap-3.5 max-w-6xl w-full mx-auto"
        data-testid="unit-lobby-page"
        data-unit-id={unit.id}
      >
        {/* Top Badge Collection Shelf (0 / 5) */}
        <section
          className="shrink-0 rounded-3xl bg-white/95 border-2 border-amber-300 shadow-sm px-5 py-3 flex items-center justify-between gap-4"
          data-testid="badge-collection-shelf"
        >
          <div className="shrink-0">
            <h2 className="text-lg lg:text-xl font-extrabold text-slate-900">
              <ZhuyinText text={unit.badgeShelfTitle} />
            </h2>
            <p className="text-sm font-bold text-orange-600 font-clock-num">
              {progress.unlockedStages.length} ∕ {unit.stages.length}
            </p>
          </div>

          <div className="flex-1 grid grid-cols-5 gap-2">
            {unit.stages.map((stage) => {
              const unlocked = unlockedSet.has(stage.stageNumber);
              return (
                <div
                  key={stage.badgeId}
                  className={`rounded-2xl px-2 py-1.5 flex flex-col items-center text-center border ${
                    unlocked
                      ? 'bg-amber-50 border-amber-300'
                      : 'bg-slate-50/80 border-slate-200'
                  }`}
                  data-testid={`badge-slot-${stage.stageNumber}`}
                  data-unlocked={unlocked ? 'true' : 'false'}
                >
                  <UnitBadgeIcon
                    unitId={unit.id}
                    badgeId={stage.badgeId}
                    unlocked={unlocked}
                    sizeClass="w-12 h-12 lg:w-14 lg:h-14"
                  />
                  <span className="text-[11px] lg:text-xs font-bold text-slate-700 leading-snug mt-0.5">
                    <ZhuyinText text={stage.badgeName} />
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5 Stage Cards (3 top + 2 bottom centered) */}
        <section className="flex-1 min-h-0 flex flex-col justify-center gap-3.5">
          <div className="grid grid-cols-3 gap-4">{topStages.map(renderStageCard)}</div>
          <div className="grid grid-cols-2 gap-4 max-w-4xl w-full mx-auto">
            {bottomStages.map(renderStageCard)}
          </div>
        </section>
      </div>
    </StageLayout>
  );
}
