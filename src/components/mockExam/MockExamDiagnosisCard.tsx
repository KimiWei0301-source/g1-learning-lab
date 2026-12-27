import { useState } from 'react';
import type { AtlasId } from '../atlas/visualAtlasEngine';
import type { FeynmanMissionId } from '../feynman/feynmanEngine';
import type { MandarinAtlasId } from '../mandarinAtlas/mandarinVisualAtlasEngine';
import type { MandarinFeynmanMissionId } from '../mandarinFeynman/mandarinFeynmanEngine';
import type { UnitId } from '../../types/learning';
import { StageLayout } from '../layout/StageLayout';
import { TouchButton } from '../layout/TouchButton';
import { ZhuyinText } from '../zhuyin/ZhuyinText';
import {
  formatElapsedTimer,
  getMockBucketLabel,
  type MockExamDiagnosis,
} from './mockExamEngine';
import { MockExamMiniVisual, MockExamTrophySvg } from './MockExamMiniVisual';

export interface MockExamDiagnosisCardProps {
  diagnosis: MockExamDiagnosis;
  onRetakeExam: () => void;
  onBackHome: () => void;
  onOpenParentNotes: () => void;
  onGoMathFeynman: (missionId: FeynmanMissionId) => void;
  onGoMathAtlas: (atlasId: AtlasId) => void;
  onGoMandarinFeynman: (missionId: MandarinFeynmanMissionId) => void;
  onGoMandarinAtlas: (atlasId: MandarinAtlasId) => void;
  onGoUnitLobby: (unitId: UnitId) => void;
  onOpenAtlasHub: () => void;
}

/**
 * Single-screen 2-column Post-Exam Diagnosis Card + Wrong-Question Gentle Review:
 * - Strictly ZERO red X; uses emerald stars for mastery and warm amber for review items.
 * - Left column: Total score (X ∕ 8), gentle elapsed time, and 4 bucket mastery bars (X ∕ 2).
 * - Right column: Same-subject 3-in-1 direct portal (Feynman / Visual Atlas / Mainline Unit)
 *   plus Wrong-Question Review toggle (restores full Zhuyin on answer + gentle reminder).
 * - When 8/8 perfect: displays Golden Trophy celebration + Retake & Visual Atlas Hub buttons.
 */
export function MockExamDiagnosisCard({
  diagnosis,
  onRetakeExam,
  onBackHome,
  onOpenParentNotes,
  onGoMathFeynman,
  onGoMathAtlas,
  onGoMandarinFeynman,
  onGoMandarinAtlas,
  onGoUnitLobby,
  onOpenAtlasHub,
}: MockExamDiagnosisCardProps) {
  const [viewMode, setViewMode] = useState<'summary' | 'review'>('summary');
  const [reviewIdx, setReviewIdx] = useState(0);

  const isMath = diagnosis.subject === 'math';
  const stageTitle = isMath ? '數學模擬考診斷卡' : '國語模擬考診斷卡';
  const currentWrong = diagnosis.wrongItems[reviewIdx] ?? diagnosis.wrongItems[0] ?? null;

  const handleGoFeynman = () => {
    const portal = diagnosis.recommendedPortal;
    if (!portal) return;
    if (portal.subject === 'math') {
      onGoMathFeynman(portal.feynmanId);
    } else {
      onGoMandarinFeynman(portal.feynmanId);
    }
  };

  const handleGoAtlas = () => {
    const portal = diagnosis.recommendedPortal;
    if (!portal) return;
    if (portal.subject === 'math') {
      onGoMathAtlas(portal.atlasId);
    } else {
      onGoMandarinAtlas(portal.atlasId);
    }
  };

  const handleGoUnit = () => {
    const portal = diagnosis.recommendedPortal;
    if (!portal) return;
    onGoUnitLobby(portal.unitId);
  };

  return (
    <StageLayout
      title={stageTitle}
      backLabel="回首頁"
      onBack={onBackHome}
      onOpenParentNotes={onOpenParentNotes}
    >
      {viewMode === 'summary' || !currentWrong ? (
        <div
          className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 xl:gap-3.5 max-w-[1280px] w-full mx-auto"
          data-testid="mock-exam-diagnosis-card"
          data-subject={diagnosis.subject}
          data-score={diagnosis.correctCount}
        >
          {/* Core Prompt Heading (>=30px at 1024x768, 34px at 1440x900) */}
          <div className="shrink-0 text-center">
            <p
              className="text-[30px] xl:text-[34px] font-extrabold text-[#0F172A] leading-[1.28]"
              data-role="core-prompt"
              data-testid="diagnosis-headline"
            >
              <ZhuyinText
                text={
                  diagnosis.isPerfect
                    ? '太棒了！期末模擬考滿分過關！'
                    : '考完囉！看看各考點掌握度與推薦特訓！'
                }
                className="leading-[1.28]"
              />
            </p>
          </div>

          {/* 2-Column Single-Screen Diagnosis Body */}
          <section className="flex-1 min-h-0 grid grid-cols-12 gap-3 xl:gap-5 items-stretch">
            {/* LEFT COLUMN: Score Summary + 4 Bucket Mastery Bars */}
            <div
              className="col-span-6 rounded-3xl bg-white/95 border-2 border-amber-300 shadow-sm px-4 py-3 xl:px-6 xl:py-4 flex flex-col justify-between gap-2.5 xl:gap-3.5 min-w-0"
              data-testid="diagnosis-left-column"
            >
              {/* Top Score & Gentle Elapsed Time KPI Row */}
              <div className="shrink-0 grid grid-cols-2 gap-2.5 xl:gap-3">
                <div
                  className={`rounded-2xl border-2 px-3 py-2 xl:px-4 xl:py-2.5 flex items-center justify-between gap-2 ${
                    diagnosis.isPerfect
                      ? 'bg-emerald-50 border-emerald-400'
                      : 'bg-amber-50 border-amber-300'
                  }`}
                  data-testid="diagnosis-score-kpi"
                >
                  <span className="text-[22px] xl:text-[24px] font-bold text-[#0F172A] leading-[1.2] whitespace-nowrap">
                    <ZhuyinText text="答對" className="leading-[1.2]" />
                  </span>
                  <span
                    className={`text-[26px] xl:text-[32px] font-extrabold font-clock-num leading-none whitespace-nowrap ${
                      diagnosis.isPerfect ? 'text-emerald-700' : 'text-orange-600'
                    }`}
                  >
                    {diagnosis.correctCount} ∕ {diagnosis.totalCount}
                  </span>
                </div>

                <div
                  className="rounded-2xl border-2 border-sky-200 bg-sky-50/90 px-3 py-2 xl:px-4 xl:py-2.5 flex items-center justify-between gap-2"
                  data-testid="diagnosis-time-kpi"
                >
                  <span className="text-[22px] xl:text-[24px] font-bold text-[#0F172A] leading-[1.2] whitespace-nowrap">
                    <ZhuyinText text="用時" className="leading-[1.2]" />
                  </span>
                  <span className="text-[24px] xl:text-[30px] font-extrabold font-clock-num text-sky-700 leading-none whitespace-nowrap">
                    {formatElapsedTimer(diagnosis.elapsedSec)}
                  </span>
                </div>
              </div>

              {/* 4 Bucket Mastery Progress Rows */}
              <div
                className="flex-1 min-h-0 flex flex-col justify-between gap-2 xl:gap-2.5"
                data-testid="diagnosis-bucket-list"
              >
                {diagnosis.bucketScores.map((bucket) => {
                  const mastered = bucket.correctCount === bucket.totalCount;
                  const pct =
                    bucket.totalCount > 0
                      ? Math.round((bucket.correctCount / bucket.totalCount) * 100)
                      : 0;
                  return (
                    <div
                      key={bucket.bucketKey}
                      data-testid={`diagnosis-bucket-${bucket.bucketKey}`}
                      className={`rounded-2xl border-2 px-3 py-2 xl:px-4 xl:py-2.5 flex flex-col justify-center gap-1.5 ${
                        mastered
                          ? 'bg-emerald-50/85 border-emerald-300'
                          : 'bg-amber-50/85 border-amber-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[22px] xl:text-[24px] font-extrabold text-[#0F172A] leading-[1.2] whitespace-nowrap">
                          <ZhuyinText text={bucket.label} className="leading-[1.2]" />
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-0.5 text-[22px] font-extrabold leading-[1.2] whitespace-nowrap ${
                            mastered
                              ? 'bg-emerald-600 text-white'
                              : 'bg-amber-200 text-amber-950'
                          }`}
                        >
                          <span aria-hidden="true">{mastered ? '★' : '●'}</span>
                          <span className="font-clock-num">
                            {bucket.correctCount} ∕ {bucket.totalCount}
                          </span>
                        </span>
                      </div>

                      <div className="h-3 w-full rounded-full bg-white/90 border border-slate-200 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            mastered ? 'bg-emerald-500' : 'bg-amber-400'
                          }`}
                          style={{ width: `${Math.max(pct, 10)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* RIGHT COLUMN: 3-in-1 Weak-Point Portals OR 8/8 Perfect Gold Trophy */}
            <div
              className="col-span-6 rounded-3xl bg-white/95 border-2 border-indigo-200 shadow-sm px-4 py-3 xl:px-6 xl:py-4 flex flex-col justify-between gap-2.5 xl:gap-3 min-w-0"
              data-testid="diagnosis-right-column"
            >
              {diagnosis.isPerfect || !diagnosis.recommendedPortal ? (
                <div
                  className="flex-1 min-h-0 flex flex-col items-center justify-between gap-3 py-1"
                  data-testid="diagnosis-perfect-trophy"
                >
                  <div className="flex flex-col items-center gap-2 text-center">
                    <MockExamTrophySvg className="w-28 h-28 xl:w-36 xl:h-36 animate-atlas-star-pop" />
                    <span className="inline-flex items-center rounded-2xl bg-amber-100 border-2 border-amber-400 px-4 py-1 text-[24px] xl:text-[26px] font-extrabold text-amber-950 leading-[1.2] whitespace-nowrap">
                      <ZhuyinText text="滿分金盃！全部答對！" className="leading-[1.2]" />
                    </span>
                    <p className="text-[22px] xl:text-[24px] font-bold text-slate-700 leading-[1.28]">
                      <ZhuyinText text="全部考點都穩穩掌握，太厲害了！" className="leading-[1.28]" />
                    </p>
                  </div>

                  <div className="w-full flex flex-col gap-2.5">
                    <TouchButton
                      variant="primary"
                      onClick={onRetakeExam}
                      className="w-full min-h-[60px] xl:min-h-[68px] text-[24px] xl:text-[26px]"
                      data-testid="diagnosis-perfect-retake-button"
                    >
                      <ZhuyinText text="再挑戰一份新試卷" className="leading-[1.2]" />
                    </TouchButton>
                    <TouchButton
                      variant="indigo"
                      onClick={onOpenAtlasHub}
                      className="w-full min-h-[60px] xl:min-h-[68px] text-[24px] xl:text-[26px]"
                      data-testid="diagnosis-perfect-atlas-button"
                    >
                      <ZhuyinText text="逛逛圖像記憶圖鑑" className="leading-[1.2]" />
                    </TouchButton>
                  </div>
                </div>
              ) : (
                <>
                  {/* Weakest Bucket Callout (Warm Amber, ZERO red X) */}
                  <div
                    className="shrink-0 rounded-2xl bg-amber-100/90 border-2 border-amber-400 px-3.5 py-2 xl:px-4 xl:py-2.5 flex items-center justify-between gap-2"
                    data-testid="diagnosis-weakest-callout"
                  >
                    <span className="text-[22px] xl:text-[24px] font-bold text-amber-950 leading-[1.2] whitespace-nowrap">
                      <ZhuyinText text="最需補強考點" className="leading-[1.2]" />
                    </span>
                    <span className="rounded-xl bg-white border border-amber-400 px-3 py-0.5 text-[22px] xl:text-[24px] font-extrabold text-amber-950 leading-[1.2] whitespace-nowrap">
                      <ZhuyinText
                        text={diagnosis.recommendedPortal.bucketLabel}
                        className="leading-[1.2]"
                      />
                    </span>
                  </div>

                  {/* 3-in-1 Direct Same-Subject Portals (>= 56x56px, >= 22px) */}
                  <div
                    className="flex-1 min-h-0 flex flex-col justify-center gap-2 xl:gap-3"
                    data-testid="diagnosis-portals-group"
                  >
                    <TouchButton
                      variant="primary"
                      onClick={handleGoFeynman}
                      className="w-full min-h-[58px] xl:min-h-[66px] justify-between px-4 text-[22px] xl:text-[25px]"
                      data-testid="diagnosis-portal-feynman"
                      data-target-feynman={diagnosis.recommendedPortal.feynmanId}
                    >
                      <ZhuyinText text="去星狐費曼特訓" className="leading-[1.2]" />
                      <span aria-hidden="true" className="text-[22px] font-extrabold">
                        ➔
                      </span>
                    </TouchButton>

                    <TouchButton
                      variant="indigo"
                      onClick={handleGoAtlas}
                      className="w-full min-h-[58px] xl:min-h-[66px] justify-between px-4 text-[22px] xl:text-[25px]"
                      data-testid="diagnosis-portal-atlas"
                      data-target-atlas={diagnosis.recommendedPortal.atlasId}
                    >
                      <ZhuyinText text="看圖像記憶圖鑑" className="leading-[1.2]" />
                      <span aria-hidden="true" className="text-[22px] font-extrabold">
                        ➔
                      </span>
                    </TouchButton>

                    <TouchButton
                      variant="success"
                      onClick={handleGoUnit}
                      className="w-full min-h-[58px] xl:min-h-[66px] justify-between px-4 text-[22px] xl:text-[25px]"
                      data-testid="diagnosis-portal-unit"
                      data-target-unit={diagnosis.recommendedPortal.unitId}
                    >
                      <ZhuyinText text="回主線單元再練" className="leading-[1.2]" />
                      <span aria-hidden="true" className="text-[22px] font-extrabold">
                        ➔
                      </span>
                    </TouchButton>
                  </div>

                  {/* Wrong-Question Gentle Review Toggle Button */}
                  <TouchButton
                    variant="amber"
                    onClick={() => {
                      setReviewIdx(0);
                      setViewMode('review');
                    }}
                    className="shrink-0 w-full min-h-[58px] xl:min-h-[64px] text-[22px] xl:text-[24px]"
                    data-testid="diagnosis-open-review-button"
                  >
                    <ZhuyinText text="看看待加強題目（" className="leading-[1.2]" />
                    <span className="font-clock-num">{diagnosis.wrongItems.length}</span>
                    <ZhuyinText text="題）" className="leading-[1.2]" />
                  </TouchButton>
                </>
              )}
            </div>
          </section>

          {/* Bottom Action Bar */}
          <section className="shrink-0 flex items-center justify-between gap-3">
            <TouchButton
              variant="ghost"
              onClick={onBackHome}
              className="min-h-[58px] px-5 text-[22px] xl:text-[24px] whitespace-nowrap"
              data-testid="diagnosis-back-home-button"
            >
              <ZhuyinText text="回首頁" className="leading-[1.2]" />
            </TouchButton>

            <TouchButton
              variant="primary"
              onClick={onRetakeExam}
              className="min-h-[58px] px-6 text-[24px] xl:text-[26px] whitespace-nowrap"
              data-testid="diagnosis-retake-button"
            >
              <ZhuyinText text="再考一份新試卷" className="leading-[1.2]" />
            </TouchButton>
          </section>
        </div>
      ) : (
        /* ==================== WRONG-QUESTION GENTLE REVIEW MODE (FULL ZHUYIN RESTORED) ==================== */
        <div
          className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 xl:gap-3.5 max-w-[1280px] w-full mx-auto"
          data-testid="mock-exam-wrong-review"
          data-review-index={reviewIdx}
          data-question-id={currentWrong.question.id}
        >
          {/* Full-Zhuyin Restored Prompt Heading */}
          <div className="shrink-0 text-center">
            <p
              className="text-[30px] xl:text-[34px] font-extrabold text-[#0F172A] leading-[1.28]"
              data-role="core-prompt"
              data-testid="review-question-prompt"
            >
              <ZhuyinText text={currentWrong.question.prompt} className="leading-[1.28]" />
            </p>
          </div>

          {/* 2-Column Review Content Card */}
          <section className="flex-1 min-h-0 grid grid-cols-12 gap-3 xl:gap-5 items-stretch">
            {/* Left: Visual & Bucket Tag */}
            <div className="col-span-5 rounded-3xl bg-white/95 border-2 border-amber-300 shadow-sm p-3 xl:p-5 flex flex-col items-center justify-between gap-2 overflow-hidden">
              <span className="shrink-0 inline-flex items-center rounded-xl bg-amber-100 border border-amber-300 px-3 py-0.5 text-[22px] font-bold text-amber-950 leading-[1.2] whitespace-nowrap">
                <ZhuyinText
                  text={
                    getMockBucketLabel(diagnosis.subject, currentWrong.question.bucketKey) ?? ''
                  }
                  className="leading-[1.2]"
                />
              </span>
              <div className="flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden">
                <MockExamMiniVisual
                  visualKey={currentWrong.question.visualKey}
                  questionId={currentWrong.question.id}
                  className="h-full max-h-[220px] xl:max-h-[280px] w-auto max-w-full"
                />
              </div>
              <span className="shrink-0 text-[22px] font-bold text-slate-600 leading-[1.2] whitespace-nowrap">
                <ZhuyinText text="原試卷第 " className="leading-[1.2]" />
                <span className="font-clock-num">{currentWrong.questionIndex + 1}</span>
                <ZhuyinText text=" 題" className="leading-[1.2]" />
              </span>
            </div>

            {/* Right: Selected Choice (Gentle Amber, ZERO Red X) + Correct Answer (Full Zhuyin) + Warm Reminder */}
            <div className="col-span-7 rounded-3xl bg-white/95 border-2 border-emerald-300 shadow-sm px-4 py-3 xl:px-6 xl:py-5 flex flex-col justify-between gap-3">
              <div
                className="rounded-2xl bg-amber-50 border-2 border-amber-300 px-4 py-2.5 flex items-center justify-between gap-3"
                data-testid="review-selected-answer"
              >
                <span className="shrink-0 rounded-xl bg-amber-200 px-3 py-0.5 text-[22px] font-bold text-amber-950 leading-[1.2] whitespace-nowrap">
                  <ZhuyinText text="原本選的" className="leading-[1.2]" />
                </span>
                <span className="text-[26px] xl:text-[30px] font-extrabold text-[#0F172A] leading-[1.24]">
                  <ZhuyinText
                    text={currentWrong.selectedOption?.label ?? '未作答'}
                    className="leading-[1.24]"
                  />
                </span>
              </div>

              <div
                className="rounded-2xl bg-emerald-50 border-2 border-emerald-400 px-4 py-2.5 flex items-center justify-between gap-3"
                data-testid="review-correct-answer"
              >
                <span className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-emerald-600 text-white px-3 py-0.5 text-[22px] font-extrabold leading-[1.2] whitespace-nowrap">
                  <span aria-hidden="true">★</span>
                  <ZhuyinText text="正確答案" className="leading-[1.2]" />
                </span>
                <span className="text-[28px] xl:text-[32px] font-extrabold text-emerald-950 leading-[1.24]">
                  <ZhuyinText
                    text={currentWrong.correctOption.label}
                    className="leading-[1.24]"
                  />
                </span>
              </div>

              <div
                className="rounded-2xl border-2 border-amber-400 bg-amber-100/95 px-4 py-3 flex items-center gap-3 text-amber-950"
                data-testid="review-gentle-reminder"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-400 text-amber-950 text-xl font-extrabold"
                >
                  !
                </span>
                <p className="text-[24px] xl:text-[26px] font-bold leading-[1.3]">
                  <ZhuyinText
                    text={currentWrong.question.gentleReminder}
                    className="leading-[1.3]"
                  />
                </p>
              </div>
            </div>
          </section>

          {/* Bottom Wrong-Question Switcher */}
          <section className="shrink-0 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <TouchButton
                variant="ghost"
                disabled={reviewIdx === 0}
                onClick={() => setReviewIdx((i) => Math.max(0, i - 1))}
                className="min-h-[58px] px-4 text-[22px] xl:text-[24px] whitespace-nowrap"
                data-testid="review-prev-button"
              >
                <ZhuyinText text="上一題" className="leading-[1.2]" />
              </TouchButton>

              <span className="rounded-2xl bg-amber-100 border border-amber-300 px-3.5 py-2 text-[22px] xl:text-[24px] font-extrabold text-amber-950 leading-[1.2] whitespace-nowrap">
                <ZhuyinText text="待加強 " className="leading-[1.2]" />
                <span className="font-clock-num">
                  {reviewIdx + 1} ∕ {diagnosis.wrongItems.length}
                </span>
              </span>

              <TouchButton
                variant="ghost"
                disabled={reviewIdx >= diagnosis.wrongItems.length - 1}
                onClick={() =>
                  setReviewIdx((i) => Math.min(diagnosis.wrongItems.length - 1, i + 1))
                }
                className="min-h-[58px] px-4 text-[22px] xl:text-[24px] whitespace-nowrap"
                data-testid="review-next-button"
              >
                <ZhuyinText text="下一題" className="leading-[1.2]" />
              </TouchButton>
            </div>

            <TouchButton
              variant="primary"
              onClick={() => setViewMode('summary')}
              className="min-h-[58px] px-5 text-[22px] xl:text-[24px] whitespace-nowrap"
              data-testid="diagnosis-close-review-button"
            >
              <ZhuyinText text="回到診斷卡" className="leading-[1.2]" />
            </TouchButton>
          </section>
        </div>
      )}
    </StageLayout>
  );
}
