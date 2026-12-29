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
import {
  countCompletedMandarinAtlases,
  createEmptyMandarinVisualAtlasProgress,
  type G1MandarinVisualAtlasProgress,
} from '../components/mandarinAtlas/mandarinVisualAtlasStorage';
import {
  countCompletedMandarinFeynmanMissions,
  createEmptyMandarinFeynmanProgress,
  type G1MandarinFeynmanProgress,
} from '../components/mandarinFeynman/mandarinFeynmanStorage';
import { ALL_ATLAS_IDS } from '../components/atlas/visualAtlasEngine';
import { ALL_FEYNMAN_IDS } from '../components/feynman/feynmanEngine';
import { ALL_MANDARIN_ATLAS_IDS } from '../components/mandarinAtlas/mandarinVisualAtlasEngine';
import { ALL_MANDARIN_FEYNMAN_IDS } from '../components/mandarinFeynman/mandarinFeynmanEngine';
import {
  createEmptyMockExamProgress,
  type G1MockExamProgress,
} from '../components/mockExam/mockExamStorage';
import { MOCK_EXAM_QUESTION_COUNT } from '../components/mockExam/mockExamEngine';
import { MockExamTrophySvg } from '../components/mockExam/MockExamMiniVisual';
import { ZhuyinText } from '../components/zhuyin/ZhuyinText';
import { TouchButton } from '../components/layout/TouchButton';
import { UnitBadgeIcon } from '../components/layout/UnitBadgeIcon';
import { TrainBadge } from '../units/math-1a-unit09-clock/components/TrainBadges';
import { DinoDirectionTrail } from '../units/mandarin-1a-lesson01-walk/components/DinoDirectionTrail';
import { SpriteWindField } from '../units/mandarin-1a-lesson02-wind/components/SpriteWindField';
import { TrainTunnelTrack } from '../units/mandarin-1a-lesson03-train/components/TrainTunnelTrack';
import { StarryQuestionScene } from '../units/mandarin-1a-lesson04-ask/components/StarryQuestionScene';
import { RainbowSlideAdventure } from '../units/mandarin-1a-lesson05-slide/components/RainbowSlideAdventure';
import { CloudSwingStage } from '../units/mandarin-1a-lesson06-swing/components/CloudSwingStage';
import { CanyonEchoStage } from '../units/mandarin-1a-lesson07-echo/components/CanyonEchoStage';
import { getSemesterPack, SEMESTER_PACKS } from '../semesters/registry';
import type { SemesterId, SemesterPack } from '../semesters/types';
import { SemesterPickerModal } from '../components/semesters/SemesterPickerModal';

export interface HomePageProps {
  progress: G1LearningProgress;
  atlasProgress: G1VisualAtlasProgress;
  feynmanProgress: G1FeynmanProgress;
  mandarinAtlasProgress?: G1MandarinVisualAtlasProgress;
  mandarinFeynmanProgress?: G1MandarinFeynmanProgress;
  mockExamProgress?: G1MockExamProgress;
  activePack?: SemesterPack;
  onSelectSemester?: (semesterId: SemesterId) => void;
  activeSubject?: SubjectId;
  onChangeSubject?: (subject: SubjectId) => void;
  onEnterUnit: (unitId: UnitId) => void;
  onEnterVisualAtlas: () => void;
  onEnterFeynmanLab: () => void;
  onEnterMandarinAtlas?: () => void;
  onEnterMandarinFeynman?: () => void;
  onEnterMathMockExam?: () => void;
  onEnterMandarinMockExam?: () => void;
  onOpenParentNotes: () => void;
}

export function HomePage({
  progress,
  atlasProgress,
  feynmanProgress,
  mandarinAtlasProgress,
  mandarinFeynmanProgress,
  mockExamProgress,
  activePack,
  onSelectSemester,
  activeSubject: controlledSubject,
  onChangeSubject,
  onEnterUnit,
  onEnterVisualAtlas,
  onEnterFeynmanLab,
  onEnterMandarinAtlas,
  onEnterMandarinFeynman,
  onEnterMathMockExam,
  onEnterMandarinMockExam,
  onOpenParentNotes,
}: HomePageProps) {
  const [internalSubject, setInternalSubject] = useState<SubjectId>('math');
  const [semesterPickerOpen, setSemesterPickerOpen] = useState(false);
  const resolvedPack = activePack ?? getSemesterPack('g1s1');
  const activeSubject = controlledSubject ?? internalSubject;
  const resolvedMockExamProgress = mockExamProgress ?? createEmptyMockExamProgress();
  const handleSelectSubject = (subject: SubjectId) => {
    setInternalSubject(subject);
    onChangeSubject?.(subject);
  };
  const g4LabUrl = (import.meta.env.VITE_G4_LAB_URL ?? '').trim();

  const activeSubjectPack = resolvedPack.subjects.find((s) => s.id === activeSubject);
  const activePackUnitIds = activeSubjectPack ? new Set(activeSubjectPack.unitIds) : null;
  const subjectUnits = UNIT_REGISTRY.filter(
    (u) => u.subject === activeSubject && (activePackUnitIds ? activePackUnitIds.has(u.id) : true),
  );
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
      data-active-semester={resolvedPack.id}
    >
      {/* Top navigation bar */}
      <header
        className="shrink-0 h-[64px] xl:h-[72px] px-4 xl:px-8 flex items-center justify-between gap-3 bg-white/90 border-b-2 border-amber-200 shadow-xs"
        data-testid="home-header"
      >
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center shadow-sm">
            <TrainBadge badgeId="locomotive" unlocked sizeClass="w-10 h-10" />
          </div>
          <h1 className="text-[26px] xl:text-[30px] font-extrabold text-[#0F172A] leading-[1.2] whitespace-nowrap">
            <ZhuyinText text="小一互動學習樂園" className="leading-[1.2]" />
          </h1>
          <button
            type="button"
            onClick={() => setSemesterPickerOpen(true)}
            data-testid="semester-picker-trigger"
            aria-label={`切換學期（目前：${resolvedPack.shortLabel}）`}
            aria-haspopup="dialog"
            aria-expanded={semesterPickerOpen}
            className="min-w-[56px] min-h-[56px] h-[56px] inline-flex items-center justify-center gap-1.5 rounded-2xl px-3.5 py-1 text-[22px] xl:text-[24px] font-extrabold text-[#0F172A] bg-sky-50 hover:bg-sky-100 active:scale-[0.98] border-2 border-sky-400 shadow-xs transition-all cursor-pointer select-none whitespace-nowrap focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
          >
            <ZhuyinText text={resolvedPack.shortLabel} className="leading-[1.2]" />
            <span aria-hidden="true" className="text-[22px] font-sans leading-none text-sky-800">
              ▾
            </span>
          </button>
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
        {/* Welcome banner + Per-Subject Badge Counter (Math X ∕ 25, Mandarin X ∕ 35) */}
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
          {activeSubject === 'mandarin' && subjectUnits.length > 0 ? (
            <div
              className={`flex-1 min-h-0 grid ${
                subjectUnits.length >= 7
                  ? 'grid-cols-8 grid-rows-2 gap-2 xl:gap-3'
                  : subjectUnits.length >= 5
                    ? 'grid-cols-3 grid-rows-2 gap-2 xl:gap-3'
                    : subjectUnits.length === 3
                      ? 'grid-cols-3 gap-2.5 xl:gap-3.5'
                      : subjectUnits.length === 4
                        ? 'grid-cols-2 grid-rows-2 gap-2.5 xl:gap-3.5'
                        : 'grid-cols-2 gap-2.5 xl:gap-3.5'
              } items-stretch`}
            >
              {subjectUnits.map((unit, index) => {
                const unitProgress = progress.units[unit.id];
                const unlockedCount = unitProgress?.unlockedStages.length ?? 0;
                const isFourGrid = subjectUnits.length === 4;
                const isSixGrid = subjectUnits.length >= 5 && subjectUnits.length < 7;
                const isSevenGrid = subjectUnits.length >= 7;
                const sevenGridPosClass = isSevenGrid
                  ? index < 4
                    ? 'col-span-2'
                    : index === 4
                      ? 'row-start-2 col-start-2 col-span-2'
                      : index === 5
                        ? 'row-start-2 col-start-4 col-span-2'
                        : 'row-start-2 col-start-6 col-span-2'
                  : '';
                const theme =
                  unit.id === 'mandarin-1a-lesson01-walk'
                    ? {
                        btnTestId: 'enter-mandarin-l01-button',
                        cardId: 'home-card-mandarin-l01',
                        progressTestId: 'mandarin-l01-card-progress',
                        cardClass:
                          'border-emerald-400 bg-gradient-to-br from-emerald-50/95 via-white to-amber-50/85 hover:border-emerald-500',
                        metaClass: 'border-emerald-300 bg-emerald-100 text-emerald-950',
                        pillClass: 'border-emerald-300 text-emerald-700',
                        themeTextClass: 'text-emerald-900',
                        frameClass: 'border-emerald-200',
                        ctaClass: 'bg-emerald-600 border-emerald-700',
                      }
                    : unit.id === 'mandarin-1a-lesson02-wind'
                      ? {
                          btnTestId: 'enter-mandarin-l02-button',
                          cardId: 'home-card-mandarin-l02',
                          progressTestId: 'mandarin-l02-card-progress',
                          cardClass:
                            'border-sky-400 bg-gradient-to-br from-sky-50/95 via-white to-amber-50/85 hover:border-sky-500',
                          metaClass: 'border-sky-300 bg-sky-100 text-sky-950',
                          pillClass: 'border-sky-300 text-sky-700',
                          themeTextClass: 'text-sky-900',
                          frameClass: 'border-sky-200',
                          ctaClass: 'bg-sky-600 border-sky-700',
                        }
                      : unit.id === 'mandarin-1a-lesson03-train'
                        ? {
                            btnTestId: 'enter-mandarin-l03-button',
                            cardId: 'home-card-mandarin-l03',
                            progressTestId: 'mandarin-l03-card-progress',
                            cardClass:
                              'border-orange-400 bg-gradient-to-br from-orange-50/95 via-white to-amber-50/85 hover:border-orange-500',
                            metaClass: 'border-orange-300 bg-orange-100 text-orange-950',
                            pillClass: 'border-orange-300 text-orange-700',
                            themeTextClass: 'text-orange-900',
                            frameClass: 'border-orange-200',
                            ctaClass: 'bg-orange-600 border-orange-700',
                          }
                        : unit.id === 'mandarin-1a-lesson04-ask'
                          ? {
                              btnTestId: 'enter-mandarin-l04-button',
                              cardId: 'home-card-mandarin-l04',
                              progressTestId: 'mandarin-l04-card-progress',
                              cardClass:
                                'border-indigo-400 bg-gradient-to-br from-indigo-50/95 via-white to-amber-50/85 hover:border-indigo-500',
                              metaClass: 'border-indigo-300 bg-indigo-100 text-indigo-950',
                              pillClass: 'border-indigo-300 text-indigo-700',
                              themeTextClass: 'text-indigo-900',
                              frameClass: 'border-indigo-200',
                              ctaClass: 'bg-indigo-600 border-indigo-700',
                            }
                          : unit.id === 'mandarin-1a-lesson05-slide'
                            ? {
                                btnTestId: 'enter-mandarin-l05-button',
                                cardId: 'home-card-mandarin-l05',
                                progressTestId: 'mandarin-l05-card-progress',
                                cardClass:
                                  'border-pink-400 bg-gradient-to-br from-pink-50/95 via-white to-amber-50/85 hover:border-pink-500',
                                metaClass: 'border-pink-300 bg-pink-100 text-pink-950',
                                pillClass: 'border-pink-300 text-pink-700',
                                themeTextClass: 'text-pink-900',
                                frameClass: 'border-pink-200',
                                ctaClass: 'bg-pink-600 border-pink-700',
                              }
                            : unit.id === 'mandarin-1a-lesson06-swing'
                              ? {
                                  btnTestId: 'enter-mandarin-l06-button',
                                  cardId: 'home-card-mandarin-l06',
                                  progressTestId: 'mandarin-l06-card-progress',
                                  cardClass:
                                    'border-teal-400 bg-gradient-to-br from-teal-50/95 via-white to-amber-50/85 hover:border-teal-500',
                                  metaClass: 'border-teal-300 bg-teal-100 text-teal-950',
                                  pillClass: 'border-teal-300 text-teal-700',
                                  themeTextClass: 'text-teal-900',
                                  frameClass: 'border-teal-200',
                                  ctaClass: 'bg-teal-600 border-teal-700',
                                }
                              : {
                                  btnTestId: 'enter-mandarin-l07-button',
                                  cardId: 'home-card-mandarin-l07',
                                  progressTestId: 'mandarin-l07-card-progress',
                                  cardClass:
                                    'border-amber-400 bg-gradient-to-br from-amber-50/95 via-white to-emerald-50/85 hover:border-amber-500',
                                  metaClass: 'border-amber-300 bg-amber-100 text-amber-950',
                                  pillClass: 'border-amber-400 text-amber-800',
                                  themeTextClass: 'text-amber-900',
                                  frameClass: 'border-amber-200',
                                  ctaClass: 'bg-amber-700 border-amber-800',
                                };

                const previewEl =
                  unit.id === 'mandarin-1a-lesson01-walk' ? (
                    <DinoDirectionTrail highlight="together" compact />
                  ) : unit.id === 'mandarin-1a-lesson02-wind' ? (
                    <SpriteWindField scene="playing" compact />
                  ) : unit.id === 'mandarin-1a-lesson03-train' ? (
                    <TrainTunnelTrack compact />
                  ) : unit.id === 'mandarin-1a-lesson04-ask' ? (
                    <StarryQuestionScene compact />
                  ) : unit.id === 'mandarin-1a-lesson05-slide' ? (
                    <RainbowSlideAdventure compact />
                  ) : unit.id === 'mandarin-1a-lesson06-swing' ? (
                    <CloudSwingStage compact />
                  ) : (
                    <CanyonEchoStage compact />
                  );

                return (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => onEnterUnit(unit.id)}
                    data-testid={theme.btnTestId}
                    data-card-id={theme.cardId}
                    className={`w-full h-full min-w-[56px] min-h-[56px] rounded-2xl xl:rounded-3xl border-2 ${sevenGridPosClass} ${
                      isSevenGrid
                        ? 'px-2 py-1.5 xl:px-3 xl:py-2 gap-1 xl:gap-1.5'
                        : isSixGrid
                          ? 'px-2.5 py-1.5 xl:px-3.5 xl:py-2 gap-1 xl:gap-1.5'
                          : 'px-3 py-1.5 xl:px-4 xl:py-2.5 gap-1 xl:gap-2'
                    } flex flex-col justify-between text-left shadow-sm hover:shadow-md transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${theme.cardClass}`}
                  >
                    {/* Top meta row */}
                    <div className="flex items-center justify-between gap-1.5 w-full">
                      <span
                        className={`inline-flex items-center rounded-xl border ${
                          isSevenGrid ? 'px-2 py-0.5' : 'px-2.5 py-0.5'
                        } text-[22px] font-bold leading-[1.2] whitespace-nowrap ${theme.metaClass}`}
                      >
                        <ZhuyinText text={unit.unitNumberLabel} className="leading-[1.2]" />
                      </span>
                      <span
                        className={`shrink-0 rounded-xl bg-white border ${
                          isSevenGrid ? 'px-2 py-0.5' : 'px-2.5 py-0.5'
                        } text-[22px] xl:text-[24px] font-extrabold font-clock-num leading-none ${theme.pillClass}`}
                        data-testid={theme.progressTestId}
                      >
                        {unlockedCount} ∕ {unit.stages.length}
                      </span>
                    </div>

                    {isSevenGrid ? (
                      <>
                        {/* Symmetrical 8-col (4 top + 3 centered bottom) title & hero badge */}
                        <div className="flex items-center gap-1.5 xl:gap-2 min-w-0 w-full">
                          <UnitBadgeIcon
                            unitId={unit.id}
                            badgeId={unit.heroBadgeId}
                            unlocked
                            sizeClass="w-8 h-8 xl:w-9 xl:h-9"
                          />
                          <div className="min-w-0 flex-1">
                            <h2 className="text-[22px] xl:text-[24px] font-extrabold text-[#0F172A] leading-[1.2] whitespace-nowrap">
                              <ZhuyinText text={unit.title} className="leading-[1.2]" />
                            </h2>
                            <p
                              className={`hidden xl:block text-[22px] font-bold leading-[1.2] whitespace-nowrap ${theme.themeTextClass}`}
                            >
                              <ZhuyinText text={unit.themeTitle} className="leading-[1.2]" />
                            </p>
                          </div>
                        </div>

                        {/* Compact height-capped vector manipulative preview */}
                        <div
                          className={`w-full h-[56px] xl:h-[60px] rounded-xl bg-white/90 border px-1.5 py-0.5 flex items-center justify-center overflow-hidden [&_svg]:max-h-[48px] xl:[&_svg]:max-h-[52px] [&_svg]:w-auto ${theme.frameClass}`}
                        >
                          {previewEl}
                        </div>
                      </>
                    ) : isFourGrid ? (
                      /* Symmetrical 2x2 middle row: Left title + hero badge, Right compact vector manipulative */
                      <div className="flex items-center justify-between gap-2 xl:gap-3 min-w-0 w-full">
                        <div className="flex items-center gap-2 xl:gap-3 min-w-0 flex-1">
                          <UnitBadgeIcon
                            unitId={unit.id}
                            badgeId={unit.heroBadgeId}
                            unlocked
                            sizeClass="w-10 h-10 xl:w-12 xl:h-12"
                          />
                          <div className="min-w-0 flex-1">
                            <h2 className="text-[22px] xl:text-[26px] font-extrabold text-[#0F172A] leading-[1.22]">
                              <ZhuyinText text={`《${unit.title}》`} className="leading-[1.22]" />
                            </h2>
                            <p className={`text-[22px] font-bold leading-[1.22] ${theme.themeTextClass}`}>
                              <ZhuyinText text={unit.themeTitle} className="leading-[1.22]" />
                            </p>
                          </div>
                        </div>
                        <div
                          className={`shrink-0 w-[148px] xl:w-[220px] rounded-xl bg-white/90 border p-0.5 xl:p-1 ${theme.frameClass}`}
                        >
                          {previewEl}
                        </div>
                      </div>
                    ) : isSixGrid ? (
                      <>
                        {/* Compact 2x3 title & hero badge row */}
                        <div className="flex items-center gap-2 xl:gap-2.5 min-w-0 w-full">
                          <UnitBadgeIcon
                            unitId={unit.id}
                            badgeId={unit.heroBadgeId}
                            unlocked
                            sizeClass="w-8 h-8 xl:w-10 xl:h-10"
                          />
                          <div className="min-w-0 flex-1">
                            <h2 className="text-[22px] xl:text-[24px] font-extrabold text-[#0F172A] leading-[1.22] whitespace-nowrap">
                              <ZhuyinText text={`《${unit.title}》`} className="leading-[1.22]" />
                            </h2>
                            <p
                              className={`text-[22px] font-bold leading-[1.22] whitespace-nowrap ${theme.themeTextClass}`}
                            >
                              <ZhuyinText text={unit.themeTitle} className="leading-[1.22]" />
                            </p>
                          </div>
                        </div>

                        {/* Compact height-capped manipulative preview (preserves L1-L4 SVGs untouched) */}
                        <div
                          className={`w-full h-[46px] xl:h-[66px] rounded-xl bg-white/90 border px-1.5 py-0.5 flex items-center justify-center overflow-hidden [&_svg]:max-h-[40px] xl:[&_svg]:max-h-[58px] [&_svg]:w-auto ${theme.frameClass}`}
                        >
                          {previewEl}
                        </div>
                      </>
                    ) : (
                      <>
                        {/* Title & hero badge */}
                        <div className="flex items-center gap-2 xl:gap-3 min-w-0 w-full">
                          <UnitBadgeIcon
                            unitId={unit.id}
                            badgeId={unit.heroBadgeId}
                            unlocked
                            sizeClass="w-11 h-11 xl:w-14 xl:h-14"
                          />
                          <div className="min-w-0 flex-1">
                            <h2 className="text-[22px] xl:text-[26px] font-extrabold text-[#0F172A] leading-[1.24]">
                              <ZhuyinText text={`《${unit.title}》`} className="leading-[1.24]" />
                            </h2>
                            <p className={`text-[22px] font-bold leading-[1.24] ${theme.themeTextClass}`}>
                              <ZhuyinText text={unit.themeTitle} className="leading-[1.24]" />
                            </p>
                          </div>
                        </div>

                        {/* Compact manipulative preview */}
                        <div className={`w-full rounded-2xl bg-white/85 border p-1 ${theme.frameClass}`}>
                          {previewEl}
                        </div>
                      </>
                    )}

                    {/* 5-badge preview strip */}
                    <div
                      className={`w-full rounded-xl xl:rounded-2xl bg-white/95 border px-1.5 py-0.5 xl:py-1 flex items-center justify-around ${theme.frameClass}`}
                    >
                      {unit.stages.map((st) => (
                        <UnitBadgeIcon
                          key={st.badgeId}
                          unitId={unit.id}
                          badgeId={st.badgeId}
                          unlocked={unitProgress?.unlockedStages.includes(st.stageNumber) ?? false}
                          sizeClass={
                            isSevenGrid || isSixGrid
                              ? 'w-7 h-7 xl:w-9 xl:h-9'
                              : 'w-8 h-8 xl:w-10 xl:h-10'
                          }
                        />
                      ))}
                    </div>

                    {/* Visual CTA strip (styled span, zero nested button) */}
                    <span
                      className={`w-full rounded-xl xl:rounded-2xl text-white border-2 px-2 py-0.5 xl:py-1 text-center ${
                        isSevenGrid || isSixGrid
                          ? 'text-[22px] xl:text-[24px]'
                          : 'text-[22px] xl:text-[26px]'
                      } font-extrabold leading-[1.2] shadow-sm whitespace-nowrap ${theme.ctaClass}`}
                    >
                      <ZhuyinText
                        text={
                          isSevenGrid
                            ? '開始挑戰！'
                            : isSixGrid
                              ? '進入挑戰出發！'
                              : unit.enterButtonLabel
                        }
                        className="leading-[1.2]"
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          ) : subjectUnits.length > 0 ? (
            <div
              className={`flex-1 min-h-0 grid ${
                subjectUnits.length >= 5
                  ? 'grid-cols-3 grid-rows-2 gap-2.5 xl:gap-3.5'
                  : 'grid-cols-2 grid-rows-2 gap-2.5 xl:gap-3.5'
              } items-stretch`}
              data-testid="math-units-grid"
            >
              {subjectUnits.map((unit) => {
                const unitProgress = progress.units[unit.id];
                const unlockedCount = unitProgress?.unlockedStages.length ?? 0;
                const isThreeColMath = subjectUnits.length >= 5;
                const isDeepThinking = unit.id === 'math-1a-deep-thinking';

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
                        : isDeepThinking
                          ? {
                              cardTestId: 'home-card-deep-thinking',
                              btnTestId: 'enter-deep-thinking-button',
                              cardClass:
                                'bg-gradient-to-br from-amber-100/95 via-yellow-50/95 to-orange-100/85 border-amber-400 shadow-md',
                              metaClass: 'bg-amber-400/90 text-amber-950 border-amber-500',
                              pillClass: 'border-amber-400 text-amber-800',
                              stripClass: 'border-amber-300 bg-white/95',
                              btnVariant: 'primary' as const,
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
                    className={`${
                      isDeepThinking && isThreeColMath ? 'col-span-2' : ''
                    } rounded-2xl xl:rounded-3xl border-2 ${
                      isThreeColMath && !isDeepThinking
                        ? 'px-3 py-1.5 xl:px-4 xl:py-2.5 gap-1 xl:gap-1.5'
                        : 'px-3.5 py-1.5 xl:px-5 xl:py-2.5 gap-1.5 xl:gap-2'
                    } flex flex-col justify-between shadow-sm min-w-0 min-h-0 ${theme.cardClass}`}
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

                    {/* Hero row: badge icon + title (+ themeTitle on flagship wide card & xl+) */}
                    <div className="flex items-center gap-2 xl:gap-3 min-w-0">
                      <UnitBadgeIcon
                        unitId={unit.id}
                        badgeId={unit.heroBadgeId}
                        unlocked
                        sizeClass={
                          isDeepThinking
                            ? 'w-11 h-11 xl:w-14 xl:h-14'
                            : isThreeColMath
                              ? 'w-9 h-9 xl:w-12 xl:h-12'
                              : 'w-11 h-11 xl:w-14 xl:h-14'
                        }
                      />
                      <div className="min-w-0 flex-1">
                        <h2
                          className={`${
                            isDeepThinking
                              ? 'text-[24px] xl:text-[28px]'
                              : isThreeColMath
                                ? 'text-[22px] xl:text-[23px]'
                                : 'text-[24px] xl:text-[28px]'
                          } font-extrabold text-[#0F172A] leading-[1.22]`}
                        >
                          <ZhuyinText text={`《${unit.title}》`} className="leading-[1.22]" />
                        </h2>
                        <p
                          className={`${
                            isThreeColMath && !isDeepThinking ? 'hidden xl:block' : 'block'
                          } text-[22px] xl:text-[23px] font-bold ${
                            isDeepThinking ? 'text-amber-950' : 'text-slate-700'
                          } leading-[1.22]`}
                        >
                          <ZhuyinText text={unit.themeTitle} className="leading-[1.22]" />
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
                          sizeClass={
                            isThreeColMath && !isDeepThinking
                              ? 'w-8 h-8 xl:w-11 xl:h-11'
                              : 'w-9 h-9 xl:w-12 xl:h-12'
                          }
                        />
                      ))}
                    </div>

                    <TouchButton
                      variant={theme.btnVariant}
                      onClick={() => onEnterUnit(unit.id)}
                      className={`w-full ${
                        isDeepThinking
                          ? 'text-[24px] xl:text-[28px]'
                          : isThreeColMath
                            ? 'text-[22px] xl:text-[25px] px-2'
                            : 'text-[24px] xl:text-[28px]'
                      } whitespace-nowrap`}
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

        {/* Subject-Aware 3-Column Extensions Row (strict 56px height = 0px vertical delta at 1024x768) */}
        {activeSubject === 'mandarin' ? (
          <section
            className="shrink-0 grid grid-cols-3 gap-2 xl:gap-3"
            data-testid="mandarin-extensions-row"
          >
            {/* Col 1 (Active): Mandarin Visual Memory Atlas (X ∕ 4) */}
            <div
              data-testid="extension-slot-mandarin-visual-atlas"
              className="min-w-0"
            >
              <button
                type="button"
                onClick={onEnterMandarinAtlas}
                data-testid="enter-mandarin-atlas-button"
                className="w-full min-w-[56px] min-h-[56px] h-[56px] xl:h-[60px] rounded-2xl bg-gradient-to-r from-emerald-100 via-white to-amber-100 hover:from-emerald-200 hover:to-amber-200 border-2 border-emerald-500 px-2 xl:px-4 py-1 flex items-center justify-between gap-1.5 shadow-sm hover:shadow-md transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
              >
                <span className="text-[22px] xl:text-[24px] font-extrabold text-[#0F172A] leading-[1.2] whitespace-nowrap">
                  <ZhuyinText text="國語圖像圖鑑" className="leading-[1.2] tracking-normal" />
                </span>
                <span
                  data-testid="home-mandarin-atlas-progress"
                  className="shrink-0 rounded-xl bg-emerald-600 text-white px-2 xl:px-2.5 py-0.5 text-[22px] xl:text-[24px] font-extrabold font-clock-num leading-none whitespace-nowrap"
                >
                  {countCompletedMandarinAtlases(
                    mandarinAtlasProgress ?? createEmptyMandarinVisualAtlasProgress(),
                  )}{' '}
                  ∕ {ALL_MANDARIN_ATLAS_IDS.length}
                </span>
              </button>
            </div>

            {/* Col 2 (Active): StarFox Mandarin Feynman Lab (X ∕ 8) */}
            <div
              data-testid="extension-slot-mandarin-feynman-lab"
              className="min-w-0"
            >
              <button
                type="button"
                onClick={onEnterMandarinFeynman}
                data-testid="enter-mandarin-feynman-button"
                className="w-full min-w-[56px] min-h-[56px] h-[56px] xl:h-[60px] rounded-2xl bg-gradient-to-r from-orange-100 via-white to-amber-100 hover:from-orange-200 hover:to-amber-200 border-2 border-orange-400 px-2 xl:px-4 py-1 flex items-center justify-between gap-1.5 shadow-sm hover:shadow-md transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
              >
                <span className="text-[22px] xl:text-[24px] font-extrabold text-[#0F172A] leading-[1.2] whitespace-nowrap">
                  <ZhuyinText text="星狐國語費曼" className="leading-[1.2] tracking-normal" />
                </span>
                <span
                  data-testid="home-mandarin-feynman-progress"
                  className="shrink-0 rounded-xl bg-orange-600 text-white px-2 xl:px-2.5 py-0.5 text-[22px] xl:text-[24px] font-extrabold font-clock-num leading-none whitespace-nowrap"
                >
                  {countCompletedMandarinFeynmanMissions(
                    mandarinFeynmanProgress ?? createEmptyMandarinFeynmanProgress(),
                  )}{' '}
                  ∕ {ALL_MANDARIN_FEYNMAN_IDS.length}
                </span>
              </button>
            </div>

            {/* Col 3 (Active): Mandarin Final Mock Exam & Diagnosis */}
            <div
              data-testid="extension-slot-mandarin-mock-exam"
              className="min-w-0"
            >
              <button
                type="button"
                onClick={onEnterMandarinMockExam}
                data-testid="enter-mandarin-mock-exam-button"
                className="w-full min-w-[56px] min-h-[56px] h-[56px] xl:h-[60px] rounded-2xl bg-gradient-to-r from-amber-100 via-yellow-50 to-orange-100 hover:from-amber-200 hover:to-orange-200 border-2 border-amber-500 px-2 xl:px-3.5 py-1 flex items-center justify-between gap-1 shadow-sm hover:shadow-md transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
              >
                <span className="inline-flex items-center gap-1.5 text-[22px] xl:text-[24px] font-extrabold text-[#0F172A] leading-[1.2] whitespace-nowrap">
                  <MockExamTrophySvg className="hidden xl:inline-block w-6 h-6" />
                  <ZhuyinText text="國語模擬考" className="leading-[1.2] tracking-normal" />
                </span>
                <span
                  data-testid="home-mandarin-mock-exam-progress"
                  className="shrink-0 rounded-xl bg-amber-600 text-white px-1.5 xl:px-2.5 py-0.5 text-[22px] xl:text-[23px] font-extrabold leading-[1.2] whitespace-nowrap inline-flex items-center gap-0.5"
                >
                  {resolvedMockExamProgress.mandarin.attemptCount > 0 ? (
                    <>
                      <ZhuyinText text="最高" className="leading-[1.2] tracking-normal" />
                      <span className="font-clock-num leading-none">
                        {resolvedMockExamProgress.mandarin.bestScore} ∕ {MOCK_EXAM_QUESTION_COUNT}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="font-clock-num leading-none">
                        {MOCK_EXAM_QUESTION_COUNT}
                      </span>
                      <ZhuyinText text="題挑戰" className="leading-[1.2] tracking-normal" />
                    </>
                  )}
                </span>
              </button>
            </div>
          </section>
        ) : (
          <section
            className="shrink-0 grid grid-cols-3 gap-2 xl:gap-3"
            data-testid="math-extensions-row"
          >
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
                      className="w-full min-w-[56px] min-h-[56px] h-[56px] xl:h-[60px] rounded-2xl bg-gradient-to-r from-amber-100 via-white to-violet-100 hover:from-amber-200 hover:to-violet-200 border-2 border-violet-400 px-2 xl:px-4 py-1 flex items-center justify-between gap-1.5 shadow-sm hover:shadow-md transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
                    >
                      <span className="text-[22px] xl:text-[24px] font-extrabold text-[#0F172A] leading-[1.2] whitespace-nowrap">
                        <ZhuyinText text="圖像記憶圖鑑" className="leading-[1.2] tracking-normal" />
                      </span>
                      <span
                        data-testid="home-visual-atlas-progress"
                        className="shrink-0 rounded-xl bg-violet-600 text-white px-2 xl:px-2.5 py-0.5 text-[22px] xl:text-[24px] font-extrabold font-clock-num leading-none whitespace-nowrap"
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
                      className="w-full min-w-[56px] min-h-[56px] h-[56px] xl:h-[60px] rounded-2xl bg-gradient-to-r from-orange-100 via-white to-amber-100 hover:from-orange-200 hover:to-amber-200 border-2 border-orange-400 px-2 xl:px-4 py-1 flex items-center justify-between gap-1.5 shadow-sm hover:shadow-md transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
                    >
                      <span className="text-[22px] xl:text-[24px] font-extrabold text-[#0F172A] leading-[1.2] whitespace-nowrap">
                        <ZhuyinText text="星狐費曼特訓室" className="leading-[1.2] tracking-normal" />
                      </span>
                      <span
                        data-testid="home-feynman-progress"
                        className="shrink-0 rounded-xl bg-orange-600 text-white px-2 xl:px-2.5 py-0.5 text-[22px] xl:text-[24px] font-extrabold font-clock-num leading-none whitespace-nowrap"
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
                  className="min-h-[56px] h-[56px] xl:h-[60px] rounded-2xl bg-white/85 border-2 border-dashed border-amber-300/90 px-2 xl:px-4 py-1 flex items-center justify-between gap-2"
                  data-testid={`extension-slot-${ext.id}`}
                >
                  <div className="text-[22px] xl:text-[24px] font-extrabold text-[#0F172A] leading-[1.2]">
                    <ZhuyinText text={ext.title} className="leading-[1.2]" />
                  </div>
                  <span className="shrink-0 rounded-xl bg-slate-100 border border-slate-300 px-2.5 py-0.5 text-[22px] font-bold text-slate-700 leading-[1.2] whitespace-nowrap">
                    <ZhuyinText text="未來擴充館" className="leading-[1.2]" />
                  </span>
                </div>
              );
            })}

            {/* Col 3 (Active): Math Final Mock Exam & Diagnosis */}
            <div
              data-testid="extension-slot-math-mock-exam"
              className="min-w-0"
            >
              <button
                type="button"
                onClick={onEnterMathMockExam}
                data-testid="enter-math-mock-exam-button"
                className="w-full min-w-[56px] min-h-[56px] h-[56px] xl:h-[60px] rounded-2xl bg-gradient-to-r from-amber-100 via-yellow-50 to-orange-100 hover:from-amber-200 hover:to-orange-200 border-2 border-amber-500 px-2 xl:px-3.5 py-1 flex items-center justify-between gap-1 shadow-sm hover:shadow-md transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
              >
                <span className="inline-flex items-center gap-1.5 text-[22px] xl:text-[24px] font-extrabold text-[#0F172A] leading-[1.2] whitespace-nowrap">
                  <MockExamTrophySvg className="hidden xl:inline-block w-6 h-6" />
                  <ZhuyinText text="期末模擬考" className="leading-[1.2] tracking-normal" />
                </span>
                <span
                  data-testid="home-math-mock-exam-progress"
                  className="shrink-0 rounded-xl bg-amber-600 text-white px-1.5 xl:px-2.5 py-0.5 text-[22px] xl:text-[23px] font-extrabold leading-[1.2] whitespace-nowrap inline-flex items-center gap-0.5"
                >
                  {resolvedMockExamProgress.math.attemptCount > 0 ? (
                    <>
                      <ZhuyinText text="最高" className="leading-[1.2] tracking-normal" />
                      <span className="font-clock-num leading-none">
                        {resolvedMockExamProgress.math.bestScore} ∕ {MOCK_EXAM_QUESTION_COUNT}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="font-clock-num leading-none">
                        {MOCK_EXAM_QUESTION_COUNT}
                      </span>
                      <ZhuyinText text="題挑戰" className="leading-[1.2] tracking-normal" />
                    </>
                  )}
                </span>
              </button>
            </div>
          </section>
        )}
      </main>

      <SemesterPickerModal
        open={semesterPickerOpen}
        activePack={resolvedPack}
        packs={SEMESTER_PACKS}
        onSelectSemester={(semesterId) => {
          onSelectSemester?.(semesterId);
        }}
        onClose={() => setSemesterPickerOpen(false)}
      />
    </div>
  );
}
