import {
  EXTENSION_REGISTRY,
  SUBJECT_CATALOG,
  UNIT_REGISTRY,
} from '../registry/unitRegistry';
import type { UnitProgressRecord } from '../storage/progressStorage';
import { ZhuyinText } from '../components/zhuyin/ZhuyinText';
import { TouchButton } from '../components/layout/TouchButton';
import { TrainBadge } from '../units/math-1a-unit09-clock/components/TrainBadges';

export interface HomePageProps {
  unit09Progress: UnitProgressRecord;
  onEnterUnit: (unitId: string) => void;
  onOpenParentNotes: () => void;
}

export function HomePage({
  unit09Progress,
  onEnterUnit,
  onOpenParentNotes,
}: HomePageProps) {
  const g4LabUrl = (import.meta.env.VITE_G4_LAB_URL ?? '').trim();
  const unit09 = UNIT_REGISTRY[0];
  const unlockedCount = unit09Progress.unlockedStages.length;

  return (
    <div
      className="h-dvh max-h-dvh w-screen overflow-hidden flex flex-col bg-gradient-to-br from-amber-50 via-orange-50/70 to-sky-50/80"
      data-testid="home-page"
    >
      {/* Top navigation bar */}
      <header className="shrink-0 h-[72px] px-5 lg:px-8 flex items-center justify-between gap-3 bg-white/90 border-b-2 border-amber-200 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center shadow-sm">
            <TrainBadge badgeId="locomotive" unlocked sizeClass="w-10 h-10" />
          </div>
          <div>
            <h1 className="text-xl lg:text-2xl font-extrabold text-slate-900 leading-tight">
              <ZhuyinText text="小一互動學習樂園" />
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {g4LabUrl.length > 0 && (
            <a
              href={g4LabUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-[56px] min-h-[56px] inline-flex items-center justify-center rounded-2xl px-4 py-2 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-300 transition-colors"
              data-testid="g4-external-link"
            >
              <ZhuyinText text="切換小四站" />
            </a>
          )}

          <TouchButton
            variant="amber"
            onClick={onOpenParentNotes}
            className="text-base px-4"
            data-testid="open-parent-notes-button"
          >
            <ZhuyinText text="家長小筆記" />
          </TouchButton>
        </div>
      </header>

      {/* Main single-screen dashboard */}
      <main className="flex-1 min-h-0 overflow-hidden px-5 lg:px-8 py-4 flex flex-col justify-between gap-3.5 max-w-6xl w-full mx-auto">
        {/* Welcome banner */}
        <section className="shrink-0 rounded-3xl bg-white/90 border-2 border-amber-300 shadow-sm px-6 py-3.5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xl lg:text-2xl font-extrabold text-slate-900">
              <ZhuyinText text="歡迎來到小一車站！今天想玩哪個單元？" />
            </p>
            <p className="text-sm lg:text-base text-slate-600 mt-0.5">
              <ZhuyinText text="自己看注音、動手點一點，收集閃亮火車徽章！" />
            </p>
          </div>
          <div className="shrink-0 rounded-2xl bg-amber-100 border border-amber-300 px-4 py-2 text-center">
            <div className="text-xs font-bold text-amber-900">
              <ZhuyinText text="已收集徽章" />
            </div>
            <div className="text-2xl font-extrabold text-orange-600 font-clock-num">
              {unlockedCount} ∕ 5
            </div>
          </div>
        </section>

        {/* 3 Subjects Row: Math / Mandarin / Life */}
        <section className="flex-1 min-h-0 grid grid-cols-3 gap-4 items-stretch">
          {SUBJECT_CATALOG.map((subject) => {
            const units = UNIT_REGISTRY.filter((u) => u.subject === subject.id);
            const hasActiveUnit = units.some((u) => u.available);
            return (
              <div
                key={subject.id}
                className={`rounded-3xl border-2 p-4 flex flex-col justify-between gap-3 shadow-sm ${subject.accentClass}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xl lg:text-2xl font-extrabold text-slate-900">
                      <ZhuyinText text={subject.title} />
                    </h2>
                    <span
                      className={`rounded-xl px-2.5 py-0.5 text-xs font-bold ${
                        hasActiveUnit ? subject.badgeBgClass : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      <ZhuyinText text={hasActiveUnit ? '開放挑戰' : '籌備中'} />
                    </span>
                  </div>
                  <p className="text-sm lg:text-base text-slate-600 mt-1">
                    <ZhuyinText text={subject.tagline} />
                  </p>
                </div>

                {subject.id === 'math' && unit09 ? (
                  <div className="flex-1 rounded-2xl bg-white border-2 border-amber-300 p-3.5 flex flex-col justify-between gap-2.5 shadow-xs">
                    <div className="flex items-center gap-3">
                      <TrainBadge badgeId="station-clock" unlocked sizeClass="w-14 h-14" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-orange-600 whitespace-nowrap">
                          <ZhuyinText
                            text={`${unit09.publisherLabel} ${unit09.gradeLabel}・${unit09.unitNumberLabel}`}
                          />
                        </div>
                        <div className="text-base lg:text-lg font-extrabold text-slate-900">
                          <ZhuyinText text={`《${unit09.title}》${unit09.themeTitle}`} />
                        </div>
                      </div>
                    </div>

                    {/* Mini 5-badge preview row filling the Math card gracefully */}
                    <div className="rounded-xl bg-amber-50/80 border border-amber-200 px-2.5 py-2 flex items-center justify-around">
                      {unit09.stages.map((st) => (
                        <TrainBadge
                          key={st.badgeId}
                          badgeId={st.badgeId}
                          unlocked={unit09Progress.unlockedStages.includes(st.stageNumber)}
                          sizeClass="w-9 h-9 lg:w-11 lg:h-11"
                        />
                      ))}
                    </div>

                    <TouchButton
                      variant="primary"
                      onClick={() => onEnterUnit(unit09.id)}
                      className="w-full text-base lg:text-lg whitespace-nowrap"
                      data-testid="enter-unit09-button"
                    >
                      <ZhuyinText text="進入車站出發！" />
                    </TouchButton>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-white/75 border-2 border-dashed border-slate-300 p-4 flex flex-col items-center justify-center text-center gap-1 flex-1">
                    <p className="text-base font-bold text-slate-500">
                      <ZhuyinText text="新單元正在蓋車站喔！" />
                    </p>
                    <p className="text-xs text-slate-400">
                      <ZhuyinText text="敬請期待更多小一互動單元" />
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* Future Extensions Row: Visual Atlas & Star Fox Feynman Lab */}
        <section className="shrink-0 grid grid-cols-2 gap-4">
          {EXTENSION_REGISTRY.map((ext) => (
            <div
              key={ext.id}
              className="rounded-2xl bg-white/80 border-2 border-dashed border-amber-300/90 px-5 py-3 flex items-center justify-between gap-3"
              data-testid={`extension-slot-${ext.id}`}
            >
              <div>
                <div className="text-lg font-extrabold text-slate-800">
                  <ZhuyinText text={ext.title} />
                </div>
                <div className="text-sm text-slate-500">
                  <ZhuyinText text={ext.description} />
                </div>
              </div>
              <span className="shrink-0 rounded-xl bg-slate-100 border border-slate-300 px-3 py-1 text-xs font-bold text-slate-500">
                <ZhuyinText text="未來擴充館" />
              </span>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
