import { useState } from 'react';
import { StageLayout } from '../layout/StageLayout';
import { TouchButton } from '../layout/TouchButton';
import { ZhuyinText } from '../zhuyin/ZhuyinText';
import {
  ALL_FEYNMAN_IDS,
  FEYNMAN_UNIT_FILTERS,
  filterFeynmanMissions,
  type FeynmanAccentTheme,
  type FeynmanFilterKey,
  type FeynmanMissionId,
} from './feynmanEngine';
import {
  countCompletedFeynmanMissions,
  type G1FeynmanProgress,
} from '../../storage/feynmanStorage';
import { StarFoxMascotSvg } from './StarFoxMascotSvg';
import { FeynmanMiniVisual } from './FeynmanMiniVisual';

export interface FeynmanHubProps {
  feynmanProgress: G1FeynmanProgress;
  onBackHome: () => void;
  onSelectMission: (missionId: FeynmanMissionId) => void;
  onOpenParentNotes: () => void;
}

const THEME_STYLES: Record<
  FeynmanAccentTheme,
  { card: string; pill: string; previewBorder: string }
> = {
  emerald: {
    card: 'bg-gradient-to-br from-emerald-50/95 via-white to-lime-50/85 border-emerald-300 hover:border-emerald-500',
    pill: 'bg-emerald-100 text-emerald-950 border-emerald-300',
    previewBorder: 'border-emerald-200',
  },
  indigo: {
    card: 'bg-gradient-to-br from-indigo-50/95 via-white to-violet-50/85 border-indigo-300 hover:border-indigo-500',
    pill: 'bg-indigo-100 text-indigo-950 border-indigo-300',
    previewBorder: 'border-indigo-200',
  },
  rose: {
    card: 'bg-gradient-to-br from-rose-50/95 via-white to-orange-50/85 border-rose-300 hover:border-rose-500',
    pill: 'bg-rose-100 text-rose-950 border-rose-300',
    previewBorder: 'border-rose-200',
  },
  amber: {
    card: 'bg-gradient-to-br from-amber-50/95 via-white to-sky-50/85 border-amber-300 hover:border-orange-500',
    pill: 'bg-amber-100 text-amber-950 border-amber-300',
    previewBorder: 'border-amber-200',
  },
};

/**
 * Single-screen Grade-1 StarFox Feynman Lab Hub:
 * - 5 single-row unit filter capsules (全部 8 | U6 加法 2 | U7 形狀 2 | U8 減法 2 | U9 鐘錶 2)
 * - 4x2 grid for "全部 8" and 2 spacious side-by-side cards for single-unit filter
 * - Every mission card is a single <button> (>= 56x56px, zero nested buttons)
 * - Core prompt 30px (1024x768) / 34px (1440x900), all child Zhuyin text >= 22px
 */
export function FeynmanHub({
  feynmanProgress,
  onBackHome,
  onSelectMission,
  onOpenParentNotes,
}: FeynmanHubProps) {
  const [activeFilter, setActiveFilter] = useState<FeynmanFilterKey>('all');

  const completedCount = countCompletedFeynmanMissions(feynmanProgress);
  const visibleMissions = filterFeynmanMissions(activeFilter);
  const isAllView = activeFilter === 'all';

  return (
    <StageLayout
      title="星狐小老師：費曼特訓室"
      backLabel="回首頁"
      onBack={onBackHome}
      onOpenParentNotes={onOpenParentNotes}
    >
      <div
        className="flex-1 min-h-0 flex flex-col gap-2 xl:gap-3 max-w-[1360px] w-full mx-auto"
        data-testid="feynman-hub"
        data-filter={activeFilter}
      >
        {/* Top eye-care prompt banner + X / 8 gold star progress */}
        <section className="shrink-0 rounded-2xl xl:rounded-3xl bg-white/95 border-2 border-amber-300 shadow-sm px-3.5 xl:px-5 py-1.5 xl:py-2 flex items-center justify-between gap-3">
          <div className="min-w-0 flex items-center gap-2.5 xl:gap-3">
            <div aria-hidden="true" className="shrink-0">
              <StarFoxMascotSvg
                mood={completedCount === ALL_FEYNMAN_IDS.length ? 'celebrate' : 'confused'}
                className="w-11 h-11 xl:w-13 xl:h-13"
              />
            </div>
            <p
              className="min-w-0 text-[30px] xl:text-[34px] font-extrabold text-[#0F172A] leading-[1.26]"
              data-role="core-prompt"
              data-testid="feynman-hub-prompt"
            >
              <ZhuyinText text="挑一題當小老師，幫星狐抓錯！" className="leading-[1.26]" />
            </p>
          </div>

          <div
            className="shrink-0 rounded-2xl bg-amber-100 border border-amber-300 px-3 xl:px-4 py-1 flex items-center gap-2"
            data-testid="feynman-hub-progress"
          >
            <span className="text-[22px] xl:text-[24px] font-bold text-amber-950 whitespace-nowrap">
              <ZhuyinText text="金星章" className="leading-[1.2]" />
            </span>
            <span className="text-[24px] xl:text-[28px] font-extrabold text-orange-600 font-clock-num leading-none whitespace-nowrap">
              {completedCount} ∕ {ALL_FEYNMAN_IDS.length}
            </span>
          </div>
        </section>

        {/* 5 Single-Row Unit Filter Capsules (>= 56x56px, >= 22px) */}
        <section
          className="shrink-0 grid grid-cols-5 gap-2 xl:gap-3"
          role="tablist"
          aria-label="單元篩選"
          data-testid="feynman-filter-bar"
        >
          {FEYNMAN_UNIT_FILTERS.map((filterItem) => {
            const isSelected = activeFilter === filterItem.key;
            return (
              <TouchButton
                key={filterItem.key}
                role="tab"
                aria-selected={isSelected}
                variant={isSelected ? 'primary' : 'neutral'}
                onClick={() => setActiveFilter(filterItem.key)}
                className="w-full px-2 xl:px-4 text-[22px] xl:text-[24px] whitespace-nowrap"
                data-testid={`feynman-filter-${filterItem.key}`}
              >
                <ZhuyinText text={filterItem.label} className="leading-[1.2]" />
              </TouchButton>
            );
          })}
        </section>

        {/* Mission Grid: 4x2 for "全部 8" OR 2 spacious cards side-by-side for single unit */}
        <section
          className={
            isAllView
              ? 'flex-1 min-h-0 grid grid-cols-4 grid-rows-2 gap-2.5 xl:gap-3.5 items-stretch'
              : 'flex-1 min-h-0 grid grid-cols-2 gap-4 xl:gap-6 items-stretch max-w-[1060px] w-full mx-auto py-1 xl:py-2'
          }
          data-testid="feynman-mission-grid"
          data-layout={isAllView ? '4x2' : '2x1'}
        >
          {visibleMissions.map((mission) => {
            const record = feynmanProgress.missions[mission.id];
            const isCompleted = record?.completed ?? false;
            const theme = THEME_STYLES[mission.accentTheme];

            return (
              <button
                key={mission.id}
                type="button"
                onClick={() => onSelectMission(mission.id)}
                data-testid={`feynman-card-${mission.id}`}
                data-completed={isCompleted ? 'true' : 'false'}
                className={`min-w-[56px] min-h-[56px] rounded-2xl xl:rounded-3xl border-2 flex flex-col justify-between text-left shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${theme.card} ${
                  isAllView
                    ? 'px-2.5 py-2 xl:px-3.5 xl:py-2.5 gap-1.5'
                    : 'px-5 py-3.5 xl:px-6 xl:py-5 gap-3'
                }`}
              >
                {/* Top Meta Row: Unit Pill + Gold Star Status */}
                <div className="w-full shrink-0 flex items-center justify-between gap-1.5">
                  <span
                    className={`inline-flex items-center rounded-xl border px-2 py-0.5 text-[22px] font-extrabold leading-[1.2] whitespace-nowrap ${theme.pill}`}
                  >
                    {isAllView ? (
                      <span className="font-clock-num">{mission.shortCode}</span>
                    ) : (
                      <ZhuyinText text={mission.unitBadgeLabel} className="leading-[1.2]" />
                    )}
                  </span>

                  <span
                    className={`shrink-0 inline-flex items-center rounded-xl px-2 py-0.5 text-[22px] font-bold leading-[1.2] whitespace-nowrap ${
                      isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white border border-amber-300 text-amber-950'
                    }`}
                  >
                    <ZhuyinText
                      text={isCompleted ? '★ 已教' : '去教'}
                      className="leading-[1.2]"
                    />
                  </span>
                </div>

                {/* Pure-Vector Mini Illustration */}
                <div
                  aria-hidden="true"
                  className={`flex-1 min-h-0 w-full rounded-xl xl:rounded-2xl bg-white/95 border px-1.5 py-1 flex items-center justify-center overflow-hidden ${theme.previewBorder}`}
                >
                  <FeynmanMiniVisual
                    missionId={mission.id}
                    step={isCompleted ? 3 : 1}
                    className="h-full max-w-full w-auto"
                  />
                </div>

                {/* Card Short Title (+ Silly Quote Preview on 2-card single-unit view) */}
                <div className="w-full shrink-0 flex flex-col items-center gap-1 text-center">
                  <span
                    className={`font-extrabold text-[#0F172A] leading-[1.22] ${
                      isAllView
                        ? 'text-[22px] xl:text-[24px]'
                        : 'text-[26px] xl:text-[30px]'
                    }`}
                  >
                    <ZhuyinText text={mission.cardTitle} className="leading-[1.22]" />
                  </span>

                  {!isAllView && (
                    <span className="text-[22px] xl:text-[24px] font-bold text-slate-700 leading-[1.28]">
                      <ZhuyinText
                        text={`「${mission.starFoxSillyQuote}」`}
                        className="leading-[1.28]"
                      />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </section>
      </div>
    </StageLayout>
  );
}
