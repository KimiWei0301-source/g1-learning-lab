import { useEffect, useState } from 'react';
import type { MisconceptionGuide, StageDescriptor, SubjectId, UnitId } from '../../types/learning';
import type { UnitProgressRecord } from '../../storage/progressStorage';
import type { MandarinParentCheatSheet } from '../../units/mandarin-1a-lesson01-walk/data/mandarinL01Data';
import {
  countCompletedAtlases,
  countTotalAtlasPuzzleCompletions,
  createEmptyVisualAtlasProgress,
  type G1VisualAtlasProgress,
} from '../../storage/visualAtlasStorage';
import {
  countCompletedFeynmanByUnit,
  countCompletedFeynmanMissions,
  countTotalFeynmanCompletions,
  createEmptyFeynmanProgress,
  type G1FeynmanProgress,
} from '../../storage/feynmanStorage';
import { ALL_ATLAS_IDS, VISUAL_ATLAS_CATALOG } from '../atlas/visualAtlasEngine';
import {
  ALL_FEYNMAN_IDS,
  getFeynmanMissionsByUnitId,
  type FeynmanShortCode,
} from '../feynman/feynmanEngine';
import {
  ALL_MANDARIN_ATLAS_IDS,
  MANDARIN_VISUAL_ATLAS_CATALOG,
} from '../mandarinAtlas/mandarinVisualAtlasEngine';
import {
  countCompletedMandarinAtlases,
  countTotalMandarinAtlasPuzzleCompletions,
  createEmptyMandarinVisualAtlasProgress,
  type G1MandarinVisualAtlasProgress,
} from '../mandarinAtlas/mandarinVisualAtlasStorage';
import {
  ALL_MANDARIN_FEYNMAN_IDS,
  MANDARIN_FEYNMAN_CATEGORY_TAGS,
  getMandarinFeynmanMissionsForLesson,
} from '../mandarinFeynman/mandarinFeynmanEngine';
import {
  countCompletedMandarinFeynmanByCategory,
  countCompletedMandarinFeynmanMissions,
  countTotalMandarinFeynmanCompletions,
  createEmptyMandarinFeynmanProgress,
  type G1MandarinFeynmanProgress,
} from '../mandarinFeynman/mandarinFeynmanStorage';
import {
  createEmptyMockExamProgress,
  type G1MockExamProgress,
} from '../mockExam/mockExamStorage';
import {
  getMockBucketLabel,
  MOCK_EXAM_QUESTION_COUNT,
} from '../mockExam/mockExamEngine';
import { TouchButton } from '../layout/TouchButton';
import { getSemesterPack } from '../../semesters/registry';
import type { SemesterPack } from '../../semesters/types';
import { ParentSyncPanel } from './ParentSyncPanel';

const FEYNMAN_SHORT_CODES: readonly FeynmanShortCode[] = ['U6', 'U7', 'U8', 'U9'] as const;

export interface ParentNotesUnitEntry {
  unitId: UnitId;
  subject: SubjectId;
  tabLabel: string;
  unitTitle: string;
  stages: readonly StageDescriptor[];
  progress: UnitProgressRecord;
  misconceptionGuides: readonly MisconceptionGuide[];
  mandarinCheatSheet?: MandarinParentCheatSheet;
}

export interface ParentNotesDrawerProps {
  open: boolean;
  onClose: () => void;
  units: readonly ParentNotesUnitEntry[];
  defaultUnitId: UnitId;
  activePack?: SemesterPack;
  atlasProgress?: G1VisualAtlasProgress;
  feynmanProgress?: G1FeynmanProgress;
  mandarinAtlasProgress?: G1MandarinVisualAtlasProgress;
  mandarinFeynmanProgress?: G1MandarinFeynmanProgress;
  mockExamProgress?: G1MockExamProgress;
  onClearProgress: () => void;
  onProgressSynced?: () => void;
}

/**
 * Parent Notes Drawer strictly isolated to plain Traditional Chinese sans-serif
 * (`.font-parent-plain`, NO Zhuyin font, NO IVS characters).
 * Provides a top-level [數學 | 國語 | 跨裝置同步與離線] switcher scalable to Math U6–U9 +
 * Mandarin L1–L7 while staying single-screen zero-scroll at 1024x768 & 1440x900 with >=56x56 touch targets.
 */
export function ParentNotesDrawer({
  open,
  onClose,
  units,
  defaultUnitId,
  activePack,
  atlasProgress,
  feynmanProgress,
  mandarinAtlasProgress,
  mandarinFeynmanProgress,
  mockExamProgress,
  onClearProgress,
  onProgressSynced,
}: ParentNotesDrawerProps) {
  const resolvedPack = activePack ?? getSemesterPack('g1s1');
  const resolveSubject = (unitId: UnitId): 'math' | 'mandarin' => {
    const found = units.find((u) => u.unitId === unitId);
    return found?.subject === 'mandarin' ? 'mandarin' : 'math';
  };

  const [activeSubject, setActiveSubject] = useState<'math' | 'mandarin' | 'sync'>(() =>
    resolveSubject(defaultUnitId),
  );
  const [selectedUnitId, setSelectedUnitId] = useState<UnitId>(defaultUnitId);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (open) {
      setSelectedUnitId(defaultUnitId);
      setActiveSubject(resolveSubject(defaultUnitId));
      setConfirmClear(false);
    }
  }, [open, defaultUnitId]);

  if (!open) return null;

  const mathUnits = units.filter((u) => u.subject === 'math');
  const mandarinUnits = units.filter((u) => u.subject === 'mandarin');
  const visibleUnits = activeSubject === 'mandarin' ? mandarinUnits : mathUnits;

  const activeUnit =
    visibleUnits.find((u) => u.unitId === selectedUnitId) ?? visibleUnits[0] ?? units[0];
  if (!activeUnit) return null;

  const mathUnlocked = mathUnits.reduce((sum, u) => sum + u.progress.unlockedStages.length, 0);
  const mathCapacity = mathUnits.reduce((sum, u) => sum + u.stages.length, 0);
  const mandarinUnlocked = mandarinUnits.reduce(
    (sum, u) => sum + u.progress.unlockedStages.length,
    0,
  );
  const mandarinCapacity = mandarinUnits.reduce((sum, u) => sum + u.stages.length, 0);

  const totalUnlockedAll = units.reduce((sum, u) => sum + u.progress.unlockedStages.length, 0);
  const totalCapacityAll = units.reduce((sum, u) => sum + u.stages.length, 0);
  const resolvedAtlasProgress = atlasProgress ?? createEmptyVisualAtlasProgress();
  const atlasCompletedCount = countCompletedAtlases(resolvedAtlasProgress);
  const atlasTotalRuns = countTotalAtlasPuzzleCompletions(resolvedAtlasProgress);

  const resolvedFeynmanProgress = feynmanProgress ?? createEmptyFeynmanProgress();
  const feynmanCompletedCount = countCompletedFeynmanMissions(resolvedFeynmanProgress);
  const feynmanTotalRuns = countTotalFeynmanCompletions(resolvedFeynmanProgress);
  const activeUnitFeynmanMissions = getFeynmanMissionsByUnitId(activeUnit.unitId);

  const resolvedMandarinAtlasProgress =
    mandarinAtlasProgress ?? createEmptyMandarinVisualAtlasProgress();
  const mandarinAtlasCompletedCount = countCompletedMandarinAtlases(resolvedMandarinAtlasProgress);
  const mandarinAtlasTotalRuns = countTotalMandarinAtlasPuzzleCompletions(
    resolvedMandarinAtlasProgress,
  );

  const resolvedMandarinFeynmanProgress =
    mandarinFeynmanProgress ?? createEmptyMandarinFeynmanProgress();
  const mandarinFeynmanCompletedCount = countCompletedMandarinFeynmanMissions(
    resolvedMandarinFeynmanProgress,
  );
  const mandarinFeynmanTotalRuns = countTotalMandarinFeynmanCompletions(
    resolvedMandarinFeynmanProgress,
  );
  const activeLessonFeynmanMissions = getMandarinFeynmanMissionsForLesson(activeUnit.unitId);

  const resolvedMockExamProgress = mockExamProgress ?? createEmptyMockExamProgress();
  const mathMockRecord = resolvedMockExamProgress.math;
  const mandarinMockRecord = resolvedMockExamProgress.mandarin;
  const mathWeakLabel = getMockBucketLabel('math', mathMockRecord.lastWeakBucketKey);
  const mandarinWeakLabel = getMockBucketLabel('mandarin', mandarinMockRecord.lastWeakBucketKey);

  const unitPlays = Object.values(activeUnit.progress.stagePlayCounts).reduce(
    (sum, n) => sum + n,
    0,
  );
  const unitMisconceptions = activeUnit.misconceptionGuides.reduce(
    (sum, g) => sum + (activeUnit.progress.misconceptionCounts[g.code] ?? 0),
    0,
  );

  const sortedGuides = [...activeUnit.misconceptionGuides].sort(
    (a, b) =>
      (activeUnit.progress.misconceptionCounts[b.code] ?? 0) -
      (activeUnit.progress.misconceptionCounts[a.code] ?? 0),
  );

  const handleSwitchSubject = (subj: 'math' | 'mandarin' | 'sync') => {
    setActiveSubject(subj);
    if (subj === 'sync') {
      setConfirmClear(false);
      return;
    }
    const pool = subj === 'mandarin' ? mandarinUnits : mathUnits;
    if (pool.length > 0 && !pool.some((u) => u.unitId === selectedUnitId)) {
      setSelectedUnitId(pool[0].unitId);
    }
  };

  const handleClose = () => {
    setConfirmClear(false);
    onClose();
  };

  const handleConfirmClear = () => {
    onClearProgress();
    setConfirmClear(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-[2px] font-parent-plain"
      role="dialog"
      aria-modal="true"
      aria-label="家長小筆記"
      data-testid="parent-notes-drawer"
      data-parent-subject={activeSubject}
    >
      <div className="flex-1 cursor-pointer" onClick={handleClose} aria-hidden="true" />

      <aside className="w-full max-w-[600px] h-full bg-white shadow-2xl border-l border-slate-200 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="shrink-0 px-5 py-1.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base xl:text-lg font-bold text-slate-900 leading-tight">
              家長小筆記（全站徽章 {totalUnlockedAll} / {totalCapacityAll}）
            </h2>
            <p className="text-xs text-slate-600 leading-tight mt-0.5">
              {activeSubject === 'sync'
                ? '跨裝置同步與離線｜無注音家長管理介面'
                : `${activeUnit.unitTitle}｜無注音家長閱讀介面`}
            </p>
            <p
              className="text-[11px] font-semibold text-sky-800 leading-tight mt-0.5"
              data-testid="parent-semester-banner"
            >
              目前學期：{resolvedPack.fullLabel}（{resolvedPack.id}）｜小一～小三注音版多學期架構已就緒
            </p>
          </div>
          <TouchButton
            variant="ghost"
            onClick={handleClose}
            className="text-sm px-4 shrink-0"
            data-testid="close-parent-notes-button"
          >
            關閉
          </TouchButton>
        </div>

        <div
          className={`flex-1 min-h-0 px-5 flex flex-col overflow-hidden ${
            activeSubject === 'mandarin' ? 'py-1 gap-1' : 'py-1.5 gap-1.5'
          }`}
        >
          {/* Top-level switcher: Math | Mandarin | Cross-Device Sync & Offline (>= 56x56 each) */}
          <div
            className="shrink-0 grid grid-cols-3 gap-1.5"
            role="tablist"
            aria-label="科目與同步切換"
          >
            <TouchButton
              role="tab"
              aria-selected={activeSubject === 'math'}
              variant={activeSubject === 'math' ? 'primary' : 'ghost'}
              onClick={() => handleSwitchSubject('math')}
              className="w-full text-xs xl:text-sm px-2 whitespace-nowrap"
              data-testid="parent-subject-math"
            >
              數學（{mathUnlocked} / {mathCapacity}）
            </TouchButton>
            <TouchButton
              role="tab"
              aria-selected={activeSubject === 'mandarin'}
              variant={activeSubject === 'mandarin' ? 'success' : 'ghost'}
              onClick={() => handleSwitchSubject('mandarin')}
              className="w-full text-xs xl:text-sm px-2 whitespace-nowrap"
              data-testid="parent-subject-mandarin"
            >
              國語（{mandarinUnlocked} / {mandarinCapacity}）
            </TouchButton>
            <TouchButton
              role="tab"
              aria-selected={activeSubject === 'sync'}
              variant={activeSubject === 'sync' ? 'indigo' : 'ghost'}
              onClick={() => handleSwitchSubject('sync')}
              className="w-full text-xs xl:text-sm px-1.5 whitespace-nowrap"
              data-testid="parent-subject-sync"
            >
              跨裝置同步與離線
            </TouchButton>
          </div>

          {activeSubject === 'sync' ? (
            <ParentSyncPanel onProgressSynced={onProgressSynced} />
          ) : (
            <>
              {/* Unit / Lesson tabs row within active subject (1-row 5 Math tabs; 1-row scalable L1-L7 grid for Mandarin) */}
              <div
            className={`shrink-0 grid ${
              visibleUnits.length >= 5 ? 'gap-1' : 'gap-1.5'
            } ${
              activeSubject === 'math'
                ? visibleUnits.length >= 5
                  ? 'grid-cols-5'
                  : 'grid-cols-4'
                : visibleUnits.length <= 2
                  ? 'grid-cols-2'
                  : visibleUnits.length === 3
                    ? 'grid-cols-3'
                    : visibleUnits.length === 4
                      ? 'grid-cols-4'
                      : visibleUnits.length === 5
                        ? 'grid-cols-5'
                        : visibleUnits.length === 6
                          ? 'grid-cols-6'
                          : 'grid-cols-7'
            }`}
            role="tablist"
            aria-label="單元切換"
          >
            {visibleUnits.map((u) => {
              const isSelected = u.unitId === activeUnit.unitId;
              const isStackedMandarin = activeSubject === 'mandarin' && visibleUnits.length >= 5;
              const isCompactMath = activeSubject === 'math' && visibleUnits.length >= 5;
              const spaceIdx = u.tabLabel.indexOf(' ');
              const codePart = spaceIdx > 0 ? u.tabLabel.slice(0, spaceIdx) : u.tabLabel;
              const titlePart = spaceIdx > 0 ? u.tabLabel.slice(spaceIdx + 1) : '';
              return (
                <TouchButton
                  key={u.unitId}
                  role="tab"
                  aria-selected={isSelected}
                  variant={
                    isSelected
                      ? activeSubject === 'mandarin'
                        ? 'success'
                        : 'secondary'
                      : 'ghost'
                  }
                  onClick={() => setSelectedUnitId(u.unitId)}
                  className={
                    isStackedMandarin
                      ? 'w-full px-1 py-1 flex-col gap-0.5 leading-tight'
                      : isCompactMath
                        ? 'w-full text-xs px-1 whitespace-nowrap'
                        : 'w-full text-xs xl:text-sm px-2 whitespace-nowrap'
                  }
                  data-testid={`parent-tab-${u.unitId}`}
                >
                  {isStackedMandarin && titlePart ? (
                    <>
                      <span className="text-[11px] font-extrabold leading-none">{codePart}</span>
                      <span className="text-[11px] font-bold leading-tight whitespace-nowrap">
                        {titlePart}
                      </span>
                    </>
                  ) : (
                    u.tabLabel
                  )}
                </TouchButton>
              );
            })}
          </div>

          {activeSubject === 'math' ? (
            <>
              {/* Compact Math Mock Exam summary (7th isolated key, plain Chinese) */}
              <section
                className="shrink-0 rounded-xl bg-sky-50 border border-sky-200 px-3 py-0.5 flex items-center justify-between gap-2"
                data-testid="parent-math-mock-exam-summary"
              >
                <div className="text-xs font-bold text-sky-950 leading-tight">
                  {mathMockRecord.attemptCount > 0
                    ? `數學期末模擬考：最高 ${mathMockRecord.bestScore} / ${MOCK_EXAM_QUESTION_COUNT}（已考 ${mathMockRecord.attemptCount} 次）`
                    : `數學期末模擬考：尚未作答（U6–U9 每次 ${MOCK_EXAM_QUESTION_COUNT} 題）`}
                </div>
                {mathMockRecord.attemptCount > 0 && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border shrink-0 ${
                      mathWeakLabel
                        ? 'bg-amber-100 border-amber-300 text-amber-950'
                        : 'bg-emerald-100 border-emerald-300 text-emerald-900'
                    }`}
                  >
                    {mathWeakLabel ? `最近待加強：${mathWeakLabel}` : '最近滿分過關 ★'}
                  </span>
                )}
              </section>

              {/* Compact Visual Atlas completion summary (isolated key, plain Chinese) */}
              <section
                className="shrink-0 rounded-xl bg-violet-50 border border-violet-200 px-3 py-1 flex items-center justify-between gap-2"
                data-testid="parent-atlas-summary"
              >
                <div className="text-xs font-bold text-violet-950 leading-tight">
                  考前 3 分鐘圖像圖鑑：{atlasCompletedCount} / {ALL_ATLAS_IDS.length} 張完成（拼圖 {atlasTotalRuns} 次）
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {VISUAL_ATLAS_CATALOG.map((item) => {
                    const done = resolvedAtlasProgress.cards[item.id]?.puzzleCompleted ?? false;
                    return (
                      <span
                        key={item.id}
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${
                          done
                            ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                            : 'bg-white border-violet-200 text-slate-500'
                        }`}
                      >
                        {item.shortCode} {done ? '✓' : '○'}
                      </span>
                    );
                  })}
                </div>
              </section>

              {/* Compact StarFox Feynman Lab summary (X ∕ 8) + Active Unit 15-sec Listening Checkpoints */}
              <section
                className="shrink-0 rounded-xl bg-amber-50/90 border border-amber-300 px-3 py-1 flex flex-col gap-0.5"
                data-testid="parent-feynman-summary"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-amber-950 leading-tight">
                    星狐費曼特訓室：{feynmanCompletedCount} ∕ {ALL_FEYNMAN_IDS.length} 題完成（教學 {feynmanTotalRuns} 次）
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {FEYNMAN_SHORT_CODES.map((code) => {
                      const unitDone = countCompletedFeynmanByUnit(resolvedFeynmanProgress, code);
                      return (
                        <span
                          key={code}
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${
                            unitDone === 2
                              ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                              : unitDone > 0
                                ? 'bg-amber-200 border-amber-400 text-amber-950'
                                : 'bg-white border-amber-200 text-slate-500'
                          }`}
                        >
                          {code} {unitDone}/2
                        </span>
                      );
                    })}
                  </div>
                </div>
                {activeUnitFeynmanMissions.length > 0 && (
                  <div className="flex flex-col gap-0.5">
                    {activeUnitFeynmanMissions.map((mission) => {
                      const done = resolvedFeynmanProgress.missions[mission.id]?.completed ?? false;
                      return (
                        <p
                          key={mission.id}
                          className="text-[11px] text-slate-700 leading-tight"
                          data-testid={`parent-feynman-checkpoint-${mission.id}`}
                        >
                          <span
                            className={`font-bold mr-1 ${done ? 'text-emerald-700' : 'text-amber-700'}`}
                          >
                            {done ? '★' : '○'} {mission.cardTitle}（15秒聽講）：
                          </span>
                          {mission.parentCheckPoint}
                        </p>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          ) : (
            <>
              {/* Compact Mandarin Mock Exam summary (7th isolated key, plain Chinese) */}
              <section
                className="shrink-0 rounded-xl bg-sky-50 border border-sky-200 px-2.5 py-0.5 flex items-center justify-between gap-2"
                data-testid="parent-mandarin-mock-exam-summary"
              >
                <div className="text-[11px] font-bold text-sky-950 leading-tight">
                  {mandarinMockRecord.attemptCount > 0
                    ? `國語期末模擬考：最高 ${mandarinMockRecord.bestScore} / ${MOCK_EXAM_QUESTION_COUNT}（已考 ${mandarinMockRecord.attemptCount} 次）`
                    : `國語期末模擬考：尚未作答（L1–L7 每次 ${MOCK_EXAM_QUESTION_COUNT} 題）`}
                </div>
                {mandarinMockRecord.attemptCount > 0 && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border shrink-0 ${
                      mandarinWeakLabel
                        ? 'bg-amber-100 border-amber-300 text-amber-950'
                        : 'bg-emerald-100 border-emerald-300 text-emerald-900'
                    }`}
                  >
                    {mandarinWeakLabel ? `最近待加強：${mandarinWeakLabel}` : '最近滿分過關 ★'}
                  </span>
                )}
              </section>

              {/* Compact Mandarin Visual Atlas completion summary (isolated key, plain Chinese) */}
              <section
                className="shrink-0 rounded-xl bg-violet-50 border border-violet-200 px-2.5 py-0.5 flex items-center justify-between gap-2"
                data-testid="parent-mandarin-atlas-summary"
              >
                <div className="text-[11px] font-bold text-violet-950 leading-tight">
                  國語圖像記憶圖鑑：{mandarinAtlasCompletedCount} / {ALL_MANDARIN_ATLAS_IDS.length} 張完成（拼圖 {mandarinAtlasTotalRuns} 次）
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {MANDARIN_VISUAL_ATLAS_CATALOG.map((item) => {
                    const done = resolvedMandarinAtlasProgress.cards[item.id]?.puzzleCompleted ?? false;
                    return (
                      <span
                        key={item.id}
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${
                          done
                            ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                            : 'bg-white border-violet-200 text-slate-500'
                        }`}
                      >
                        {item.shortTag} {done ? '✓' : '○'}
                      </span>
                    );
                  })}
                </div>
              </section>

              {/* Compact StarFox Mandarin Feynman Lab summary (X ∕ 8) + Active Lesson 15-sec Listening Checkpoints */}
              <section
                className="shrink-0 rounded-xl bg-amber-50/90 border border-amber-300 px-2.5 py-0.5 flex flex-col gap-0.5"
                data-testid="parent-mandarin-feynman-summary"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <div className="text-[11px] font-bold text-amber-950 leading-tight">
                    星狐國語費曼特訓室：{mandarinFeynmanCompletedCount} ∕ {ALL_MANDARIN_FEYNMAN_IDS.length} 題完成（教學 {mandarinFeynmanTotalRuns} 次）
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {MANDARIN_FEYNMAN_CATEGORY_TAGS.map(({ category, shortTag }) => {
                      const catDone = countCompletedMandarinFeynmanByCategory(
                        resolvedMandarinFeynmanProgress,
                        category,
                      );
                      return (
                        <span
                          key={category}
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${
                            catDone === 2
                              ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                              : catDone > 0
                                ? 'bg-amber-200 border-amber-400 text-amber-950'
                                : 'bg-white border-amber-200 text-slate-500'
                          }`}
                        >
                          {shortTag} {catDone}/2
                        </span>
                      );
                    })}
                  </div>
                </div>
                {activeLessonFeynmanMissions.length > 0 && (
                  <div className="flex flex-col gap-0.5">
                    {activeLessonFeynmanMissions.map((mission) => {
                      const done = resolvedMandarinFeynmanProgress.missions[mission.id]?.completed ?? false;
                      return (
                        <p
                          key={mission.id}
                          className="text-[10.5px] text-slate-700 leading-tight"
                          data-testid={`parent-mandarin-feynman-checkpoint-${mission.id}`}
                        >
                          <span
                            className={`font-bold mr-1 ${done ? 'text-emerald-700' : 'text-amber-700'}`}
                          >
                            {done ? '★' : '○'} {mission.cardTitle}（15秒）：
                          </span>
                          {mission.parentCheckPoint}
                        </p>
                      );
                    })}
                  </div>
                )}
              </section>

              {activeUnit.mandarinCheatSheet && (
                <section
                  className="shrink-0 rounded-xl bg-emerald-50/90 border border-emerald-300 px-2.5 py-0.5 flex flex-col gap-0.5"
                  data-testid="parent-mandarin-cheatsheet"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-emerald-950">
                      本課 {activeUnit.mandarinCheatSheet.chars.length} 生字（{activeUnit.mandarinCheatSheet.lessonCode}）
                    </span>
                    <div
                      className={`flex items-center shrink-0 ${
                        activeUnit.mandarinCheatSheet.chars.length >= 12 ? 'gap-0.5' : 'gap-1'
                      }`}
                    >
                      {activeUnit.mandarinCheatSheet.chars.map((ch) => (
                        <span
                          key={ch}
                          className="inline-flex h-[18px] w-[18px] items-center justify-center rounded bg-white border border-emerald-300 text-[11px] font-extrabold text-emerald-950"
                        >
                          {ch}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-[10.5px] text-slate-800 leading-tight">
                    <span className="font-bold text-emerald-800">部首部件口訣：</span>
                    {activeUnit.mandarinCheatSheet.radicalChant}
                  </p>
                  <p className="text-[10.5px] text-slate-800 leading-tight">
                    <span className="font-bold text-amber-800">標準讀音提醒：</span>
                    {activeUnit.mandarinCheatSheet.polyphoneTip}
                  </p>
                  <p className="text-[10.5px] text-slate-800 leading-tight">
                    <span className="font-bold text-sky-800">親子 15 秒共玩練習：</span>
                    {activeUnit.mandarinCheatSheet.fifteenSecActivity}
                  </p>
                </section>
              )}
            </>
          )}

          {/* Summary KPI strip for active unit */}
          <section className="shrink-0 grid grid-cols-3 gap-2">
            <div
              className={`rounded-xl bg-amber-50 border border-amber-200 px-2.5 text-center ${
                activeSubject === 'mandarin' ? 'py-0.5' : 'py-1'
              }`}
            >
              <div className="text-[10.5px] text-slate-600 leading-tight">本單元徽章</div>
              <div
                className="text-sm xl:text-lg font-extrabold text-amber-700 leading-tight"
                data-testid="parent-unit-badges"
              >
                {activeUnit.progress.unlockedStages.length} / {activeUnit.stages.length}
              </div>
            </div>
            <div
              className={`rounded-xl bg-sky-50 border border-sky-200 px-2.5 text-center ${
                activeSubject === 'mandarin' ? 'py-0.5' : 'py-1'
              }`}
            >
              <div className="text-[10.5px] text-slate-600 leading-tight">累計挑戰次數</div>
              <div className="text-sm xl:text-lg font-extrabold text-sky-700 leading-tight">
                {unitPlays}
              </div>
            </div>
            <div
              className={`rounded-xl bg-orange-50 border border-orange-200 px-2.5 text-center ${
                activeSubject === 'mandarin' ? 'py-0.5' : 'py-1'
              }`}
            >
              <div className="text-[10.5px] text-slate-600 leading-tight">迷思試錯提示</div>
              <div className="text-sm xl:text-lg font-extrabold text-orange-700 leading-tight">
                {unitMisconceptions}
              </div>
            </div>
          </section>

          {/* Stage badges & play count strip */}
          <section className="shrink-0">
            <div className="grid grid-cols-5 gap-1.5">
              {activeUnit.stages.map((stage) => {
                const unlocked = activeUnit.progress.unlockedStages.includes(stage.stageNumber);
                const plays = activeUnit.progress.stagePlayCounts[stage.stageNumber] ?? 0;
                return (
                  <div
                    key={stage.id}
                    className={`rounded-xl border px-1.5 py-0.5 text-center leading-tight ${
                      unlocked
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    <div className="text-[11px] font-bold">第 {stage.stageNumber} 關</div>
                    <div className="text-[10px] font-semibold">
                      {unlocked ? '已通關' : '未解鎖'}
                    </div>
                    <div className="text-[10px] text-slate-500">玩 {plays} 次</div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 5 Misconceptions & plain-text parent chat tips */}
          <section className="flex-1 min-h-0 flex flex-col">
            <h3
              className={`text-[11px] font-bold text-slate-500 tracking-wider shrink-0 ${
                activeSubject === 'mandarin' ? 'mb-0.5' : 'mb-1'
              }`}
            >
              常見迷思紀錄與親子陪聊句
            </h3>
            <div
              className={`flex-1 min-h-0 flex flex-col justify-between ${
                activeSubject === 'mandarin' ? 'gap-0.5' : 'gap-1'
              }`}
            >
              {sortedGuides.map((guide) => {
                const count = activeUnit.progress.misconceptionCounts[guide.code] ?? 0;
                return (
                  <div
                    key={guide.code}
                    className={`rounded-xl border px-2.5 flex flex-col justify-center ${
                      activeSubject === 'mandarin' ? 'py-0.5' : 'py-1'
                    } ${
                      count > 0
                        ? 'bg-amber-50/90 border-amber-300'
                        : 'bg-slate-50/80 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-bold text-slate-800 ${
                          activeSubject === 'mandarin'
                            ? 'text-[11px] leading-tight'
                            : 'text-xs leading-snug'
                        }`}
                      >
                        {guide.studentErrorLabel}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 leading-none ${
                          count > 0
                            ? 'bg-amber-200 text-amber-950'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        試錯 {count} 次
                      </span>
                    </div>
                    <p
                      className={`text-slate-700 ${
                        activeSubject === 'mandarin'
                          ? 'text-[10.5px] leading-tight'
                          : 'text-[11px] leading-snug'
                      }`}
                    >
                      陪聊建議：{guide.parentChatTip}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
            </>
          )}
        </div>

        {/* Footer: clear progress (Math/Mandarin tabs) or compact privacy note (Sync tab) */}
        {activeSubject === 'sync' ? (
          <div className="shrink-0 px-5 py-1.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500">
              同步碼僅於本機編碼與還原，不上傳任何資料至雲端伺服器。
            </span>
          </div>
        ) : (
          <div className="shrink-0 px-5 py-2 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
            {!confirmClear ? (
              <>
                <span className="text-xs text-slate-500">
                  僅儲存於此裝置瀏覽器，不上傳任何資料。
                </span>
                <TouchButton
                  variant="ghost"
                  onClick={() => setConfirmClear(true)}
                  className="text-sm text-rose-700 border-rose-300 hover:bg-rose-50 px-4 shrink-0"
                  data-testid="clear-progress-button"
                >
                  一鍵清除紀錄
                </TouchButton>
              </>
            ) : (
              <div className="w-full flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-rose-700">
                  確定清除全站所有單元徽章與迷思紀錄？
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <TouchButton
                    variant="ghost"
                    onClick={() => setConfirmClear(false)}
                    className="text-sm px-3"
                  >
                    取消
                  </TouchButton>
                  <TouchButton
                    variant="primary"
                    onClick={handleConfirmClear}
                    className="text-sm bg-rose-600 hover:bg-rose-700 border-rose-700 px-3"
                    data-testid="confirm-clear-progress-button"
                  >
                    確認清除
                  </TouchButton>
                </div>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
