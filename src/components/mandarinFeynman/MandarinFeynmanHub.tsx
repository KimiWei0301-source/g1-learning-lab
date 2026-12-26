import { useState } from 'react';
import { StageLayout } from '../layout/StageLayout';
import { TouchButton } from '../layout/TouchButton';
import { AntiSpoilerZhuyinText, ZhuyinText } from '../zhuyin/ZhuyinText';
import { StarFoxMascotSvg } from '../feynman/StarFoxMascotSvg';
import {
  ALL_MANDARIN_FEYNMAN_IDS,
  MANDARIN_FEYNMAN_FILTERS,
  filterMandarinFeynmanMissions,
  preResolveMandarinFeynmanIvs,
  type MandarinFeynmanAccentTheme,
  type MandarinFeynmanFilterKey,
  type MandarinFeynmanMissionId,
} from './mandarinFeynmanEngine';
import {
  countCompletedMandarinFeynmanMissions,
  type G1MandarinFeynmanProgress,
} from './mandarinFeynmanStorage';
import { MandarinFeynmanMiniVisual } from './MandarinFeynmanMiniVisual';

export interface MandarinFeynmanHubProps {
  feynmanProgress: G1MandarinFeynmanProgress;
  onBackHome: () => void;
  onSelectMission: (missionId: MandarinFeynmanMissionId) => void;
  onOpenParentNotes: () => void;
}

const THEME_STYLES: Record<
  MandarinFeynmanAccentTheme,
  { card: string; pill: string; previewBorder: string }
> = {
  emerald: {
    card: 'bg-gradient-to-br from-emerald-50/95 via-white to-lime-50/85 border-emerald-300 hover:border-emerald-500',
    pill: 'bg-emerald-100 text-emerald-950 border-emerald-300',
    previewBorder: 'border-emerald-200',
  },
  sky: {
    card: 'bg-gradient-to-br from-sky-50/95 via-white to-indigo-50/85 border-sky-300 hover:border-sky-500',
    pill: 'bg-sky-100 text-sky-950 border-sky-300',
    previewBorder: 'border-sky-200',
  },
  amber: {
    card: 'bg-gradient-to-br from-amber-50/95 via-white to-orange-50/85 border-amber-300 hover:border-orange-500',
    pill: 'bg-amber-100 text-amber-950 border-amber-300',
    previewBorder: 'border-amber-200',
  },
  rose: {
    card: 'bg-gradient-to-br from-rose-50/95 via-white to-pink-50/85 border-rose-300 hover:border-rose-500',
    pill: 'bg-rose-100 text-rose-950 border-rose-300',
    previewBorder: 'border-rose-200',
  },
};

/**
 * Single-screen Grade-1 Mandarin StarFox Feynman Lab Hub:
 * - 5 single-row category filter capsules (全部 8 | 形近字 2 | 部首族 2 | 讀音輕聲 2 | 標點文意 2)
 * - 4x2 grid for "全部 8" and 2 spacious side-by-side cards for single-category filter
 * - Reuses StarFoxMascotSvg & AntiSpoilerZhuyinText (target Hanzi stay spoiler-free even on Hub)
 * - Every card is a single <button> (>= 56x56px, zero nested buttons)
 */
export function MandarinFeynmanHub({
  feynmanProgress,
  onBackHome,
  onSelectMission,
  onOpenParentNotes,
}: MandarinFeynmanHubProps) {
  const [activeFilter, setActiveFilter] = useState<MandarinFeynmanFilterKey>('all');

  const completedCount = countCompletedMandarinFeynmanMissions(feynmanProgress);
  const visibleMissions = filterMandarinFeynmanMissions(activeFilter);
  const isAllView = activeFilter === 'all';

  return (
    <StageLayout
      title="星狐國語費曼特訓室"
      backLabel="回首頁"
      onBack={onBackHome}
      onOpenParentNotes={onOpenParentNotes}
    >
      <div
        className="flex-1 min-h-0 flex flex-col gap-2 xl:gap-3 max-w-[1360px] w-full mx-auto"
        data-testid="mandarin-feynman-hub"
        data-filter={activeFilter}
      >
        {/* Top eye-care prompt banner + X ∕ 8 gold star progress */}
        <section className="shrink-0 rounded-2xl xl:rounded-3xl bg-white/95 border-2 border-emerald-300 shadow-sm px-3.5 xl:px-5 py-1.5 xl:py-2 flex items-center justify-between gap-3">
          <div className="min-w-0 flex items-center gap-2.5 xl:gap-3">
            <div aria-hidden="true" className="shrink-0">
              <StarFoxMascotSvg
                mood={
                  completedCount === ALL_MANDARIN_FEYNMAN_IDS.length ? 'celebrate' : 'confused'
                }
                className="w-11 h-11 xl:w-13 xl:h-13"
              />
            </div>
            <p
              className="min-w-0 text-[30px] xl:text-[34px] font-extrabold text-[#0F172A] leading-[1.26]"
              data-role="core-prompt"
              data-testid="mandarin-feynman-hub-prompt"
            >
              <ZhuyinText text="挑一題當小老師，幫星狐抓錯！" className="leading-[1.26]" />
            </p>
          </div>

          <div
            className="shrink-0 rounded-2xl bg-amber-100 border border-amber-300 px-3 xl:px-4 py-1 flex items-center gap-2"
            data-testid="mandarin-feynman-hub-progress"
          >
            <span className="text-[22px] xl:text-[24px] font-bold text-amber-950 whitespace-nowrap">
              <ZhuyinText text="金星章" className="leading-[1.2]" />
            </span>
            <span className="text-[24px] xl:text-[28px] font-extrabold text-orange-600 font-clock-num leading-none whitespace-nowrap">
              {completedCount} ∕ {ALL_MANDARIN_FEYNMAN_IDS.length}
            </span>
          </div>
        </section>

        {/* 5 Single-Row Category Filter Capsules (>= 56x56px, >= 22px) */}
        <section
          className="shrink-0 grid grid-cols-5 gap-2 xl:gap-3"
          role="tablist"
          aria-label="國語考點分類篩選"
          data-testid="mandarin-feynman-filter-bar"
        >
          {MANDARIN_FEYNMAN_FILTERS.map((filterItem) => {
            const isSelected = activeFilter === filterItem.key;
            return (
              <TouchButton
                key={filterItem.key}
                role="tab"
                aria-selected={isSelected}
                variant={isSelected ? 'success' : 'neutral'}
                onClick={() => setActiveFilter(filterItem.key)}
                className="w-full px-2 xl:px-4 text-[22px] xl:text-[24px] whitespace-nowrap"
                data-testid={`mandarin-feynman-filter-${filterItem.key}`}
              >
                <ZhuyinText text={filterItem.label} className="leading-[1.2]" />
              </TouchButton>
            );
          })}
        </section>

        {/* Mission Grid: 4x2 for "全部 8" OR 2 spacious cards side-by-side for single category */}
        <section
          className={
            isAllView
              ? 'flex-1 min-h-0 grid grid-cols-4 grid-rows-2 gap-2.5 xl:gap-3.5 items-stretch'
              : 'flex-1 min-h-0 grid grid-cols-2 gap-4 xl:gap-6 items-stretch max-w-[1060px] w-full mx-auto py-1 xl:py-2'
          }
          data-testid="mandarin-feynman-mission-grid"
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
                data-testid={`mandarin-feynman-card-${mission.id}`}
                data-completed={isCompleted ? 'true' : 'false'}
                className={`min-w-[56px] min-h-[56px] rounded-2xl xl:rounded-3xl border-2 flex flex-col justify-between text-left shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${theme.card} ${
                  isAllView
                    ? 'px-2 py-2 xl:px-3.5 xl:py-2.5 gap-1.5'
                    : 'px-5 py-3.5 xl:px-6 xl:py-5 gap-3'
                }`}
              >
                {/* Top Meta Row: Category Tag + Gold Star Status */}
                <div className="w-full shrink-0 flex items-center justify-between gap-1.5">
                  <span
                    className={`inline-flex items-center rounded-xl border px-2 py-0.5 text-[22px] font-extrabold leading-[1.2] whitespace-nowrap ${theme.pill}`}
                  >
                    <ZhuyinText
                      text={
                        isAllView
                          ? mission.categoryShortTag
                          : `${mission.categoryLabel}｜${mission.lessonBadgeLabel}`
                      }
                      className="leading-[1.2]"
                    />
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

                {/* Pure-Vector Mini Illustration (spoiler-free on unfinished missions) */}
                <div
                  aria-hidden="true"
                  className={`flex-1 min-h-0 w-full rounded-xl xl:rounded-2xl bg-white/95 border px-1.5 py-1 flex items-center justify-center overflow-hidden ${theme.previewBorder}`}
                >
                  <MandarinFeynmanMiniVisual
                    missionId={mission.id}
                    step={isCompleted ? 3 : 1}
                    className="h-full max-w-full w-auto"
                  />
                </div>

                {/* Card Short Title (+ Anti-Spoiler Teaser Quote on 2-card single-category view) */}
                <div className="w-full shrink-0 flex flex-col items-center gap-1 text-center">
                  <span
                    className={`font-extrabold text-[#0F172A] leading-[1.22] ${
                      isAllView
                        ? 'text-[22px] xl:text-[24px] tracking-normal whitespace-nowrap'
                        : 'text-[26px] xl:text-[30px]'
                    }`}
                  >
                    <AntiSpoilerZhuyinText
                      text={preResolveMandarinFeynmanIvs(
                        mission.cardTitle,
                        mission.plainTargetChars,
                      )}
                      plainChars={mission.plainTargetChars}
                      className={isAllView ? 'leading-[1.22] tracking-normal' : 'leading-[1.22]'}
                    />
                  </span>

                  {!isAllView && (
                    <span className="text-[22px] xl:text-[24px] font-bold text-slate-700 leading-[1.28]">
                      <AntiSpoilerZhuyinText
                        text={preResolveMandarinFeynmanIvs(
                          mission.starFoxSillyQuote,
                          mission.plainTargetChars,
                        )}
                        plainChars={mission.plainTargetChars}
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
