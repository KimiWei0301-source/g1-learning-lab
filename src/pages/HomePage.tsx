import { useState } from 'react';
import {
  EXTENSION_REGISTRY,
  SUBJECT_CATALOG,
  UNIT_REGISTRY,
} from '../registry/unitRegistry';
import type { SubjectId, UnitId } from '../types/learning';
import type { G1LearningProgress } from '../storage/progressStorage';
import { ZhuyinText } from '../components/zhuyin/ZhuyinText';
import { TouchButton } from '../components/layout/TouchButton';
import { UnitBadgeIcon } from '../components/layout/UnitBadgeIcon';
import { TrainBadge } from '../units/math-1a-unit09-clock/components/TrainBadges';

export interface HomePageProps {
  progress: G1LearningProgress;
  onEnterUnit: (unitId: UnitId) => void;
  onOpenParentNotes: () => void;
}

export function HomePage({
  progress,
  onEnterUnit,
  onOpenParentNotes,
}: HomePageProps) {
  const [activeSubject, setActiveSubject] = useState<SubjectId>('math');
  const g4LabUrl = (import.meta.env.VITE_G4_LAB_URL ?? '').trim();

  const totalCapacity = UNIT_REGISTRY.reduce((sum, u) => sum + u.stages.length, 0);
  const totalUnlocked = UNIT_REGISTRY.reduce(
    (sum, u) => sum + (progress.units[u.id]?.unlockedStages.length ?? 0),
    0,
  );

  const subjectUnits = UNIT_REGISTRY.filter((u) => u.subject === activeSubject);
  const currentSubjectInfo =
    SUBJECT_CATALOG.find((s) => s.id === activeSubject) ?? SUBJECT_CATALOG[0];

  return (
    <div
      className="h-dvh max-h-dvh w-screen overflow-hidden flex flex-col bg-gradient-to-br from-amber-50 via-orange-50/70 to-sky-50/80"
      data-testid="home-page"
    >
      {/* Top navigation bar */}
      <header className="shrink-0 h-[66px] xl:h-[72px] px-5 xl:px-8 flex items-center justify-between gap-3 bg-white/90 border-b-2 border-amber-200 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center shadow-sm">
            <TrainBadge badgeId="locomotive" unlocked sizeClass="w-10 h-10" />
          </div>
          <div>
            <h1 className="text-xl xl:text-2xl font-extrabold text-slate-900 leading-tight">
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
      <main className="flex-1 min-h-0 overflow-hidden px-5 xl:px-8 py-2 xl:py-3 flex flex-col justify-between gap-2 xl:gap-3 max-w-6xl w-full mx-auto">
        {/* Welcome banner + Global Badge Counter (0 / 20) */}
        <section className="shrink-0 rounded-2xl xl:rounded-3xl bg-white/90 border-2 border-amber-300 shadow-sm px-4 xl:px-5 py-1.5 xl:py-2.5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-base xl:text-2xl font-extrabold text-slate-900 leading-snug">
              <ZhuyinText text="歡迎來到小一樂園！今天想挑戰哪一座學習館？" />
            </p>
            <p className="text-xs xl:text-base text-slate-600 leading-snug">
              <ZhuyinText text="自己看注音、動手點一點，收集全部閃亮徽章！" />
            </p>
          </div>
          <div
            className="shrink-0 rounded-2xl bg-amber-100 border border-amber-300 px-3.5 py-1 text-center"
            data-testid="total-badge-count"
          >
            <div className="text-[11px] xl:text-xs font-bold text-amber-900">
              <ZhuyinText text="全站總徽章" />
            </div>
            <div className="text-xl xl:text-2xl font-extrabold text-orange-600 font-clock-num leading-tight">
              {totalUnlocked} ∕ {totalCapacity}
            </div>
          </div>
        </section>

        {/* Subject Tabs Row: Math / Mandarin / Life */}
        <section
          className="shrink-0 grid grid-cols-3 gap-2.5 xl:gap-3"
          role="tablist"
          aria-label="學習科目分頁"
        >
          {SUBJECT_CATALOG.map((subject) => {
            const isSelected = activeSubject === subject.id;
            const unitCount = UNIT_REGISTRY.filter(
              (u) => u.subject === subject.id && u.available,
            ).length;
            return (
              <TouchButton
                key={subject.id}
                role="tab"
                aria-selected={isSelected}
                variant={isSelected ? 'primary' : 'neutral'}
                onClick={() => setActiveSubject(subject.id)}
                className="w-full justify-between px-4 text-base xl:text-lg"
                data-testid={`subject-tab-${subject.id}`}
              >
                <ZhuyinText text={subject.title} />
                <span
                  className={`rounded-xl px-2.5 py-0.5 text-xs font-bold ${
                    isSelected
                      ? 'bg-white/25 text-white'
                      : unitCount > 0
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <ZhuyinText text={unitCount > 0 ? `開放 ${unitCount} 館` : '籌備中'} />
                </span>
              </TouchButton>
            );
          })}
        </section>

        {/* Active Subject Units Arena: 2x2 four-unit grid for Math (U6, U7, U8, U9) */}
        <section className="flex-1 min-h-0 flex flex-col">
          {subjectUnits.length > 0 ? (
            <div className="flex-1 min-h-0 grid grid-cols-2 grid-rows-2 gap-2.5 xl:gap-3.5 items-stretch">
              {subjectUnits.map((unit) => {
                const unitProgress = progress.units[unit.id];
                const unlockedCount = unitProgress?.unlockedStages.length ?? 0;

                const theme =
                  unit.id === 'math-1a-unit06-addition'
                    ? {
                        cardTestId: 'home-card-unit06',
                        btnTestId: 'enter-unit06-button',
                        cardClass:
                          'bg-gradient-to-br from-emerald-50/95 via-white to-lime-50/80 border-emerald-300',
                        metaClass: 'text-emerald-700',
                        pillClass: 'border-emerald-300 text-emerald-700',
                        stripClass: 'border-emerald-200',
                        btnVariant: 'success' as const,
                      }
                    : unit.id === 'math-1a-unit07-shapes'
                      ? {
                          cardTestId: 'home-card-unit07',
                          btnTestId: 'enter-unit07-button',
                          cardClass:
                            'bg-gradient-to-br from-indigo-50/95 via-white to-violet-50/85 border-indigo-300',
                          metaClass: 'text-indigo-700',
                          pillClass: 'border-indigo-300 text-indigo-700',
                          stripClass: 'border-indigo-200',
                          btnVariant: 'indigo' as const,
                        }
                      : unit.id === 'math-1a-unit08-subtraction'
                        ? {
                            cardTestId: 'home-card-unit08',
                            btnTestId: 'enter-unit08-button',
                            cardClass:
                              'bg-gradient-to-br from-rose-50/90 via-white to-orange-50/80 border-rose-300',
                            metaClass: 'text-rose-600',
                            pillClass: 'border-rose-300 text-rose-600',
                            stripClass: 'border-rose-200',
                            btnVariant: 'secondary' as const,
                          }
                        : {
                            cardTestId: 'home-card-unit09',
                            btnTestId: 'enter-unit09-button',
                            cardClass:
                              'bg-gradient-to-br from-amber-50/90 via-white to-sky-50/80 border-amber-300',
                            metaClass: 'text-orange-600',
                            pillClass: 'border-amber-300 text-orange-600',
                            stripClass: 'border-amber-200',
                            btnVariant: 'primary' as const,
                          };

                return (
                  <div
                    key={unit.id}
                    data-testid={theme.cardTestId}
                    className={`rounded-2xl xl:rounded-3xl border-2 px-3.5 py-2.5 xl:p-3.5 flex flex-col justify-between gap-1.5 xl:gap-2 shadow-sm min-w-0 min-h-0 ${theme.cardClass}`}
                  >
                    {/* Hero row: badge icon + meta + full title + right badge counter pill */}
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <div className="flex items-center gap-2.5 xl:gap-3 min-w-0">
                        <UnitBadgeIcon
                          unitId={unit.id}
                          badgeId={unit.heroBadgeId}
                          unlocked
                          sizeClass="w-11 h-11 xl:w-14 xl:h-14"
                        />
                        <div className="min-w-0">
                          <div className={`text-[11px] xl:text-xs font-bold leading-snug ${theme.metaClass}`}>
                            <ZhuyinText
                              text={`${unit.publisherLabel} ${unit.gradeLabel}・${unit.unitNumberLabel}`}
                            />
                          </div>
                          <h2 className="text-[15px] xl:text-lg font-extrabold text-slate-900 leading-snug">
                            <ZhuyinText text={`《${unit.title}》`} />
                          </h2>
                          <p className="text-xs xl:text-sm font-bold text-slate-600 leading-snug">
                            <ZhuyinText text={unit.themeTitle} />
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 self-start rounded-xl bg-white border px-2.5 py-0.5 text-xs xl:text-sm font-extrabold font-clock-num ${theme.pillClass}`}
                      >
                        {unlockedCount} ∕ {unit.stages.length}
                      </span>
                    </div>

                    {/* 5-badge preview strip */}
                    <div
                      className={`rounded-xl xl:rounded-2xl bg-white/90 border px-2.5 py-1 xl:py-1.5 flex items-center justify-around ${theme.stripClass}`}
                    >
                      {unit.stages.map((st) => (
                        <UnitBadgeIcon
                          key={st.badgeId}
                          unitId={unit.id}
                          badgeId={st.badgeId}
                          unlocked={unitProgress?.unlockedStages.includes(st.stageNumber) ?? false}
                          sizeClass="w-9 h-9 xl:w-12 xl:h-12"
                        />
                      ))}
                    </div>

                    <TouchButton
                      variant={theme.btnVariant}
                      onClick={() => onEnterUnit(unit.id)}
                      className="w-full text-base xl:text-lg"
                      data-testid={theme.btnTestId}
                    >
                      <ZhuyinText text={unit.enterButtonLabel} />
                    </TouchButton>
                  </div>
                );
              })}
            </div>
          ) : (
            <div
              className={`flex-1 min-h-0 rounded-3xl border-2 border-dashed p-6 flex flex-col items-center justify-center text-center gap-2 ${currentSubjectInfo.accentClass}`}
            >
              <p className="text-2xl font-extrabold text-slate-700">
                <ZhuyinText text={`${currentSubjectInfo.title}正在蓋新館喔！`} />
              </p>
              <p className="text-base text-slate-500">
                <ZhuyinText text={currentSubjectInfo.tagline} />
              </p>
            </div>
          )}
        </section>

        {/* Future Extensions Row: Visual Atlas & Star Fox Feynman Lab */}
        <section className="shrink-0 grid grid-cols-2 gap-3 xl:gap-4">
          {EXTENSION_REGISTRY.map((ext) => (
            <div
              key={ext.id}
              className="rounded-2xl bg-white/80 border-2 border-dashed border-amber-300/90 px-4 xl:px-5 py-1.5 xl:py-2 flex items-center justify-between gap-3"
              data-testid={`extension-slot-${ext.id}`}
            >
              <div>
                <div className="text-sm xl:text-base font-extrabold text-slate-800 leading-snug">
                  <ZhuyinText text={ext.title} />
                </div>
                <div className="text-[11px] xl:text-xs text-slate-500 leading-snug">
                  <ZhuyinText text={ext.description} />
                </div>
              </div>
              <span className="shrink-0 rounded-xl bg-slate-100 border border-slate-300 px-2.5 py-0.5 text-xs font-bold text-slate-500">
                <ZhuyinText text="未來擴充館" />
              </span>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
