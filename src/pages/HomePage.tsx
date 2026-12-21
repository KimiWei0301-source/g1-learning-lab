import { useState } from 'react';
import {
  EXTENSION_REGISTRY,
  SUBJECT_CATALOG,
  UNIT_REGISTRY,
} from '../registry/unitRegistry';
import type { SubjectId, UnitId } from '../types/learning';
import type { G1LearningProgress } from '../storage/progressStorage';
import {
  countCompletedAtlases,
  type G1VisualAtlasProgress,
} from '../storage/visualAtlasStorage';
import {
  countCompletedFeynmanMissions,
  type G1FeynmanProgress,
} from '../storage/feynmanStorage';
import { ALL_ATLAS_IDS } from '../components/atlas/visualAtlasEngine';
import { ALL_FEYNMAN_IDS } from '../components/feynman/feynmanEngine';
import { ZhuyinText } from '../components/zhuyin/ZhuyinText';
import { TouchButton } from '../components/layout/TouchButton';
import { UnitBadgeIcon } from '../components/layout/UnitBadgeIcon';
import { TrainBadge } from '../units/math-1a-unit09-clock/components/TrainBadges';
import { DinoDirectionTrail } from '../units/mandarin-1a-lesson01-walk/components/DinoDirectionTrail';

export interface HomePageProps {
  progress: G1LearningProgress;
  atlasProgress: G1VisualAtlasProgress;
  feynmanProgress: G1FeynmanProgress;
  activeSubject?: SubjectId;
  onChangeSubject?: (subject: SubjectId) => void;
  onEnterUnit: (unitId: UnitId) => void;
  onEnterVisualAtlas: () => void;
  onEnterFeynmanLab: () => void;
  onOpenParentNotes: () => void;
}

export function HomePage({
  progress,
  atlasProgress,
  feynmanProgress,
  activeSubject: controlledSubject,
  onChangeSubject,
  onEnterUnit,
  onEnterVisualAtlas,
  onEnterFeynmanLab,
  onOpenParentNotes,
}: HomePageProps) {
  const [internalSubject, setInternalSubject] = useState<SubjectId>('math');
  const activeSubject = controlledSubject ?? internalSubject;
  const handleSelectSubject = (subject: SubjectId) => {
    setInternalSubject(subject);
    onChangeSubject?.(subject);
  };
  const g4LabUrl = (import.meta.env.VITE_G4_LAB_URL ?? '').trim();

  const subjectUnits = UNIT_REGISTRY.filter((u) => u.subject === activeSubject);
  const subjectCapacity = subjectUnits.reduce((sum, u) => sum + u.stages.length, 0);
  const subjectUnlocked = subjectUnits.reduce(
    (sum, u) => sum + (progress.units[u.id]?.unlockedStages.length ?? 0),
    0,
  );

  const currentSubjectInfo =
    SUBJECT_CATALOG.find((s) => s.id === activeSubject) ?? SUBJECT_CATALOG[0];

  return (
    <div
      className="h-dvh max-h-dvh w-screen overflow-hidden flex flex-col bg-gradient-to-br from-amber-50 via-orange-50/70 to-sky-50/80"
      data-testid="home-page"
      data-active-subject={activeSubject}
    >
      {/* Top navigation bar */}
      <header className="shrink-0 h-[64px] xl:h-[72px] px-4 xl:px-8 flex items-center justify-between gap-3 bg-white/90 border-b-2 border-amber-200 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center shadow-sm">
            <TrainBadge badgeId="locomotive" unlocked sizeClass="w-10 h-10" />
          </div>
          <h1 className="text-[26px] xl:text-[30px] font-extrabold text-[#0F172A] leading-[1.2] whitespace-nowrap">
            <ZhuyinText text="小一互動學習樂園" className="leading-[1.2]" />
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {g4LabUrl.length > 0 && (
            <a
              href={g4LabUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-[56px] min-h-[56px] inline-flex items-center justify-center rounded-2xl px-4 py-1.5 text-[22px] font-bold text-[#0F172A] bg-slate-100 hover:bg-slate-200 border border-slate-300 transition-colors whitespace-nowrap"
              data-testid="g4-external-link"
            >
              <ZhuyinText text="切換小四站" className="leading-[1.2]" />
            </a>
          )}

          <TouchButton
            variant="amber"
            onClick={onOpenParentNotes}
            className="text-[22px] xl:text-[24px] px-4 whitespace-nowrap"
            data-testid="open-parent-notes-button"
          >
            <ZhuyinText text="家長小筆記" className="leading-[1.2]" />
          </TouchButton>
        </div>
      </header>

      {/* Main single-screen dashboard */}
      <main className="flex-1 min-h-0 overflow-hidden px-4 xl:px-8 py-1.5 xl:py-2.5 flex flex-col justify-between gap-1.5 xl:gap-2.5 max-w-[1360px] w-full mx-auto">
        {/* Welcome banner + Per-Subject Badge Counter (Math X ∕ 20, Mandarin X ∕ 5) */}
        <section className="shrink-0 rounded-2xl xl:rounded-3xl bg-white/90 border-2 border-amber-300 shadow-sm px-4 xl:px-5 py-1.5 xl:py-2 flex items-center justify-between gap-3">
          <p
            className="min-w-0 text-[30px] xl:text-[34px] font-extrabold text-[#0F172A] leading-[1.28]"
            data-role="core-prompt"
          >
            <ZhuyinText text="今天想挑戰哪一座學習館？" className="leading-[1.28]" />
          </p>
          <div
            className="shrink-0 rounded-2xl bg-amber-100 border border-amber-300 px-3.5 py-1 flex items-center gap-2.5"
            data-testid="total-badge-count"
          >
            <span className="text-[22px] xl:text-[24px] font-bold text-amber-950 whitespace-nowrap">
              <ZhuyinText text="總徽章" className="leading-[1.2]" />
            </span>
            <span className="text-[24px] xl:text-[28px] font-extrabold text-orange-600 font-clock-num leading-none whitespace-nowrap">
              {subjectUnlocked} ∕ {subjectCapacity}
            </span>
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
                onClick={() => handleSelectSubject(subject.id)}
                className="w-full justify-between px-3.5 xl:px-5 text-[22px] xl:text-[24px] whitespace-nowrap"
                data-testid={`subject-tab-${subject.id}`}
              >
                <ZhuyinText text={subject.title} className="leading-[1.2]" />
                <span
                  className={`rounded-xl px-2.5 py-0.5 text-[22px] font-bold leading-[1.2] ${
                    isSelected
                      ? 'bg-white/25 text-white'
                      : unitCount > 0
                        ? 'bg-amber-100 text-amber-950'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <ZhuyinText text={unitCount > 0 ? `${unitCount} 館` : '籌備中'} className="leading-[1.2]" />
                </span>
              </TouchButton>
            );
          })}
        </section>

        {/* Active Subject Units Arena */}
        <section className="flex-1 min-h-0 flex flex-col">
          {subjectUnits.length === 1 && activeSubject === 'mandarin' ? (
            (() => {
              const unit = subjectUnits[0];
              const unitProgress = progress.units[unit.id];
              const unlockedCount = unitProgress?.unlockedStages.length ?? 0;
              return (
                <div className="flex-1 min-h-0 flex items-center justify-center py-0.5">
                  <button
                    type="button"
                    onClick={() => onEnterUnit(unit.id)}
                    data-testid="enter-mandarin-l01-button"
                    data-card-id="home-card-mandarin-l01"
                    className="w-full max-w-5xl h-full min-w-[56px] min-h-[56px] rounded-3xl border-2 border-emerald-400 bg-gradient-to-br from-emerald-50/95 via-white to-amber-50/85 hover:border-emerald-500 hover:shadow-md px-5 py-3 xl:px-7 xl:py-4 flex flex-col justify-between gap-2 xl:gap-3 text-left shadow-sm transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
                  >
                    {/* Top meta row */}
                    <div className="flex items-center justify-between gap-3 w-full">
                      <span className="inline-flex items-center rounded-xl border border-emerald-300 bg-emerald-100 px-3 py-0.5 text-[22px] xl:text-[24px] font-bold text-emerald-950 leading-[1.2] whitespace-nowrap">
                        <ZhuyinText text={`${unit.unitNumberLabel}・首發課次`} className="leading-[1.2]" />
                      </span>
                      <span
                        className="shrink-0 rounded-xl bg-white border border-emerald-300 px-3 py-0.5 text-[22px] xl:text-[26px] font-extrabold font-clock-num text-emerald-700 leading-none"
                        data-testid="mandarin-l01-card-progress"
                      >
                        {unlockedCount} ∕ {unit.stages.length}
                      </span>
                    </div>

                    {/* Hero showcase: Lesson info + 5-badge strip on left, Dino trail preview on right */}
                    <div className="flex-1 min-h-0 grid grid-cols-12 gap-4 xl:gap-6 items-center w-full">
                      <div className="col-span-6 flex flex-col justify-center gap-2.5 xl:gap-3.5 min-w-0">
                        <div className="flex items-center gap-3 min-w-0">
                          <UnitBadgeIcon
                            unitId={unit.id}
                            badgeId={unit.heroBadgeId}
                            unlocked
                            sizeClass="w-14 h-14 xl:w-18 xl:h-18"
                          />
                          <div className="min-w-0 flex-1">
                            <h2 className="text-[28px] xl:text-[34px] font-extrabold text-[#0F172A] leading-[1.24]">
                              <ZhuyinText text={`《${unit.title}》`} className="leading-[1.24]" />
                            </h2>
                            <p className="text-[22px] xl:text-[26px] font-bold text-emerald-900 leading-[1.24]">
                              <ZhuyinText text={unit.themeTitle} className="leading-[1.24]" />
                            </p>
                          </div>
                        </div>

                        {/* 5-badge preview strip */}
                        <div className="rounded-2xl bg-white/95 border border-emerald-200 px-3 py-1.5 xl:py-2 flex items-center justify-around">
                          {unit.stages.map((st) => (
                            <UnitBadgeIcon
                              key={st.badgeId}
                              unitId={unit.id}
                              badgeId={st.badgeId}
                              unlocked={unitProgress?.unlockedStages.includes(st.stageNumber) ?? false}
                              sizeClass="w-10 h-10 xl:w-13 xl:h-13"
                            />
                          ))}
                        </div>
                      </div>

                      <div className="col-span-6 flex items-center justify-center">
                        <div className="w-full rounded-2xl bg-white/80 border border-emerald-200 p-1.5 xl:p-2">
                          <DinoDirectionTrail highlight="together" compact />
                        </div>
                      </div>
                    </div>

                    {/* Visual CTA strip (styled span, NOT nested button) */}
                    <span className="w-full rounded-2xl bg-emerald-600 text-white border-2 border-emerald-700 py-2 xl:py-2.5 text-center text-[24px] xl:text-[28px] font-extrabold leading-[1.2] shadow-sm">
                      <ZhuyinText text={unit.enterButtonLabel} className="leading-[1.2]" />
                    </span>
                  </button>
                </div>
              );
            })()
          ) : subjectUnits.length > 0 ? (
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
                        metaClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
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
                          metaClass: 'bg-indigo-100 text-indigo-900 border-indigo-300',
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
                            metaClass: 'bg-rose-100 text-rose-900 border-rose-300',
                            pillClass: 'border-rose-300 text-rose-600',
                            stripClass: 'border-rose-200',
                            btnVariant: 'secondary' as const,
                          }
                        : {
                            cardTestId: 'home-card-unit09',
                            btnTestId: 'enter-unit09-button',
                            cardClass:
                              'bg-gradient-to-br from-amber-50/90 via-white to-sky-50/80 border-amber-300',
                            metaClass: 'bg-amber-100 text-amber-950 border-amber-300',
                            pillClass: 'border-amber-300 text-orange-600',
                            stripClass: 'border-amber-200',
                            btnVariant: 'primary' as const,
                          };

                return (
                  <div
                    key={unit.id}
                    data-testid={theme.cardTestId}
                    className={`rounded-2xl xl:rounded-3xl border-2 px-3.5 py-2 xl:px-4 xl:py-3 flex flex-col justify-between gap-1.5 xl:gap-2 shadow-sm min-w-0 min-h-0 ${theme.cardClass}`}
                  >
                    {/* Top row: unit number pill + badge counter pill */}
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <span
                        className={`inline-flex items-center rounded-xl border px-2.5 py-0.5 text-[22px] font-bold leading-[1.2] whitespace-nowrap ${theme.metaClass}`}
                      >
                        <ZhuyinText text={unit.unitNumberLabel} className="leading-[1.2]" />
                      </span>
                      <span
                        className={`shrink-0 rounded-xl bg-white border px-2.5 py-0.5 text-[22px] font-extrabold font-clock-num leading-none ${theme.pillClass}`}
                      >
                        {unlockedCount} ∕ {unit.stages.length}
                      </span>
                    </div>

                    {/* Hero row: badge icon + title + themeTitle */}
                    <div className="flex items-center gap-2.5 xl:gap-3 min-w-0">
                      <UnitBadgeIcon
                        unitId={unit.id}
                        badgeId={unit.heroBadgeId}
                        unlocked
                        sizeClass="w-11 h-11 xl:w-14 xl:h-14"
                      />
                      <div className="min-w-0 flex-1">
                        <h2 className="text-[24px] xl:text-[28px] font-extrabold text-[#0F172A] leading-[1.24]">
                          <ZhuyinText text={`《${unit.title}》`} className="leading-[1.24]" />
                        </h2>
                        <p className="text-[22px] xl:text-[24px] font-bold text-slate-700 leading-[1.24]">
                          <ZhuyinText text={unit.themeTitle} className="leading-[1.24]" />
                        </p>
                      </div>
                    </div>

                    {/* 5-badge preview strip */}
                    <div
                      className={`rounded-xl xl:rounded-2xl bg-white/90 border px-2 py-0.5 xl:py-1.5 flex items-center justify-around ${theme.stripClass}`}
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
                      className="w-full text-[24px] xl:text-[28px]"
                      data-testid={theme.btnTestId}
                    >
                      <ZhuyinText text={unit.enterButtonLabel} className="leading-[1.2]" />
                    </TouchButton>
                  </div>
                );
              })}
            </div>
          ) : (
            <div
              className={`flex-1 min-h-0 rounded-3xl border-2 border-dashed p-6 flex flex-col items-center justify-center text-center gap-3 ${currentSubjectInfo.accentClass}`}
            >
              <p className="text-[30px] xl:text-[34px] font-extrabold text-[#0F172A] leading-[1.3]">
                <ZhuyinText text={`${currentSubjectInfo.title}正在蓋新館喔！`} />
              </p>
              <p className="text-[24px] xl:text-[26px] font-bold text-slate-700">
                <ZhuyinText text={currentSubjectInfo.tagline} />
              </p>
            </div>
          )}
        </section>

        {/* Extensions Row: Visual Atlas (Active) & Star Fox Feynman Lab (Active) */}
        <section className="shrink-0 grid grid-cols-2 gap-3 xl:gap-4">
          {EXTENSION_REGISTRY.map((ext) => {
            if (ext.id === 'visual-atlas' && ext.available) {
              const atlasCompletedCount = countCompletedAtlases(atlasProgress);
              return (
                <div
                  key={ext.id}
                  data-testid={`extension-slot-${ext.id}`}
                  className="min-w-0"
                >
                  <button
                    type="button"
                    onClick={onEnterVisualAtlas}
                    data-testid="enter-visual-atlas-button"
                    className="w-full min-w-[56px] min-h-[56px] rounded-2xl bg-gradient-to-r from-amber-100 via-white to-violet-100 hover:from-amber-200 hover:to-violet-200 border-2 border-violet-400 px-3 xl:px-5 py-1.5 flex items-center justify-between gap-2 shadow-sm hover:shadow-md transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
                  >
                    <span className="text-[22px] xl:text-[24px] font-extrabold text-[#0F172A] leading-[1.24] whitespace-nowrap">
                      <ZhuyinText text={ext.title} className="leading-[1.24]" />
                    </span>
                    <span
                      data-testid="home-visual-atlas-progress"
                      className="shrink-0 rounded-xl bg-violet-600 text-white px-2.5 xl:px-3 py-0.5 text-[22px] xl:text-[24px] font-extrabold font-clock-num leading-none whitespace-nowrap"
                    >
                      {atlasCompletedCount} ∕ {ALL_ATLAS_IDS.length}
                    </span>
                  </button>
                </div>
              );
            }

            if (ext.id === 'feynman-lab' && ext.available) {
              const feynmanCompletedCount = countCompletedFeynmanMissions(feynmanProgress);
              return (
                <div
                  key={ext.id}
                  data-testid={`extension-slot-${ext.id}`}
                  className="min-w-0"
                >
                  <button
                    type="button"
                    onClick={onEnterFeynmanLab}
                    data-testid="enter-feynman-lab-button"
                    className="w-full min-w-[56px] min-h-[56px] rounded-2xl bg-gradient-to-r from-orange-100 via-white to-amber-100 hover:from-orange-200 hover:to-amber-200 border-2 border-orange-400 px-3 xl:px-5 py-1.5 flex items-center justify-between gap-2 shadow-sm hover:shadow-md transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
                  >
                    <span className="text-[22px] xl:text-[24px] font-extrabold text-[#0F172A] leading-[1.24] whitespace-nowrap">
                      <ZhuyinText text={ext.title} className="leading-[1.24]" />
                    </span>
                    <span
                      data-testid="home-feynman-progress"
                      className="shrink-0 rounded-xl bg-orange-600 text-white px-2.5 xl:px-3 py-0.5 text-[22px] xl:text-[24px] font-extrabold font-clock-num leading-none whitespace-nowrap"
                    >
                      {feynmanCompletedCount} ∕ {ALL_FEYNMAN_IDS.length}
                    </span>
                  </button>
                </div>
              );
            }

            return (
              <div
                key={ext.id}
                className="min-h-[56px] rounded-2xl bg-white/85 border-2 border-dashed border-amber-300/90 px-4 xl:px-5 py-1.5 xl:py-2 flex items-center justify-between gap-3"
                data-testid={`extension-slot-${ext.id}`}
              >
                <div className="text-[22px] xl:text-[24px] font-extrabold text-[#0F172A] leading-[1.25]">
                  <ZhuyinText text={ext.title} className="leading-[1.25]" />
                </div>
                <span className="shrink-0 rounded-xl bg-slate-100 border border-slate-300 px-3 py-0.5 text-[22px] font-bold text-slate-700 leading-[1.2] whitespace-nowrap">
                  <ZhuyinText text="未來擴充館" className="leading-[1.2]" />
                </span>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}
