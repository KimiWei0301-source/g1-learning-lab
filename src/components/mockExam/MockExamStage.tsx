import { Fragment, useEffect, useState } from 'react';
import type { AtlasId } from '../atlas/visualAtlasEngine';
import type { FeynmanMissionId } from '../feynman/feynmanEngine';
import type { MandarinAtlasId } from '../mandarinAtlas/mandarinVisualAtlasEngine';
import type { MandarinFeynmanMissionId } from '../mandarinFeynman/mandarinFeynmanEngine';
import type { UnitId } from '../../types/learning';
import { StageLayout } from '../layout/StageLayout';
import { TouchButton } from '../layout/TouchButton';
import { AntiSpoilerZhuyinText, ZhuyinText } from '../zhuyin/ZhuyinText';
import { countChineseChars } from '../zhuyin/polyphoneDict';
import {
  evaluateMockExam,
  formatElapsedTimer,
  generateMockExamPaper,
  preResolveMockExamIvs,
  type MockExamDiagnosis,
  type MockExamPaper,
  type MockExamSubject,
} from './mockExamEngine';
import { MockExamMiniVisual } from './MockExamMiniVisual';
import { MockExamDiagnosisCard } from './MockExamDiagnosisCard';

/** Keeps Bopomofo syllables (e.g. ㄏㄢˋ, ˙ㄍㄜ) and short quoted Hanzi (e.g. 「和」) unbroken across lines */
const ATOMIC_TOKEN_REGEX = /([\u3105-\u312F\u02C7\u02CB\u02CA\u02D9]+|「[^」]{1,3}」)/g;
const PURE_BOPOMOFO_REGEX = /^[\u3105-\u312F\u02C7\u02CB\u02CA\u02D9]+$/;
const PURE_PUNCT_REGEX = /^[。？！，、；：]+$/;

export interface MockExamStageProps {
  subject: MockExamSubject;
  onBackHome: () => void;
  onOpenParentNotes: () => void;
  onExamCompleted: (diagnosis: MockExamDiagnosis) => void;
  onGoMathFeynman: (missionId: FeynmanMissionId) => void;
  onGoMathAtlas: (atlasId: AtlasId) => void;
  onGoMandarinFeynman: (missionId: MandarinFeynmanMissionId) => void;
  onGoMandarinAtlas: (atlasId: MandarinAtlasId) => void;
  onGoUnitLobby: (unitId: UnitId) => void;
  onOpenAtlasHub: () => void;
  onRetakeExam: () => void;
}

/**
 * Single-screen Grade-1 Final Mock Exam Stage (strictly Math OR Mandarin, never mixed):
 * - Completely hides unit / lesson tags during the exam so the child identifies question types independently.
 * - Gentle count-up elapsed timer (MM:SS) — strictly ZERO red countdown anxiety timer.
 * - Reuses preResolveMockExamIvs + AntiSpoilerZhuyinText for all 14 Mandarin tones/forms questions,
 *   and renders all 3 single-Hanzi options of forms questions in `.font-parent-plain` (`data-anti-spoiler="plain-hanzi"`).
 * - Zero mid-exam red X or interruption; allows reviewing previous questions before final submission.
 */
export function MockExamStage({
  subject,
  onBackHome,
  onOpenParentNotes,
  onExamCompleted,
  onGoMathFeynman,
  onGoMathAtlas,
  onGoMandarinFeynman,
  onGoMandarinAtlas,
  onGoUnitLobby,
  onOpenAtlasHub,
  onRetakeExam,
}: MockExamStageProps) {
  const [paper] = useState<MockExamPaper>(() => generateMockExamPaper(subject));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [needPickNotice, setNeedPickNotice] = useState(false);
  const [diagnosis, setDiagnosis] = useState<MockExamDiagnosis | null>(null);

  useEffect(() => {
    if (diagnosis !== null) return undefined;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [diagnosis]);

  if (diagnosis !== null) {
    return (
      <MockExamDiagnosisCard
        diagnosis={diagnosis}
        onRetakeExam={onRetakeExam}
        onBackHome={onBackHome}
        onOpenParentNotes={onOpenParentNotes}
        onGoMathFeynman={onGoMathFeynman}
        onGoMathAtlas={onGoMathAtlas}
        onGoMandarinFeynman={onGoMandarinFeynman}
        onGoMandarinAtlas={onGoMandarinAtlas}
        onGoUnitLobby={onGoUnitLobby}
        onOpenAtlasHub={onOpenAtlasHub}
      />
    );
  }

  const currentItem = paper.items[currentIdx];
  const { question, shuffledOptions } = currentItem;
  const selectedOptionId = answers[question.id];
  const answeredCount = Object.keys(answers).length;
  const isLastQuestion = currentIdx === paper.items.length - 1;
  const hanziCount = countChineseChars(question.prompt);
  const promptSizeClass =
    hanziCount >= 21 ? 'text-[30px] xl:text-[34px]' : 'text-[32px] xl:text-[34px]';

  const renderPromptWithAntiSpoiler = (
    rawText: string,
    plainTargetChars: readonly string[],
  ) => {
    const resolved = preResolveMockExamIvs(rawText, plainTargetChars);
    const segments = resolved.split(ATOMIC_TOKEN_REGEX).filter((seg) => seg.length > 0);
    return segments.map((seg, idx) => {
      const isAtomic =
        /^(?:[\u3105-\u312F\u02C7\u02CB\u02CA\u02D9]+|「[^」]{1,3}」)$/.test(seg);
      const content =
        plainTargetChars.length > 0 ? (
          <AntiSpoilerZhuyinText
            text={seg}
            plainChars={plainTargetChars}
            className="leading-[1.30]"
          />
        ) : (
          <ZhuyinText text={seg} className="leading-[1.30]" />
        );

      return isAtomic ? (
        <span key={idx} className="whitespace-nowrap inline-block">
          {content}
        </span>
      ) : (
        <Fragment key={idx}>{content}</Fragment>
      );
    });
  };

  const handleSelectOption = (optionId: string) => {
    setNeedPickNotice(false);
    setAnswers((prev) => ({
      ...prev,
      [question.id]: optionId,
    }));
  };

  const handlePrev = () => {
    setNeedPickNotice(false);
    setCurrentIdx((idx) => Math.max(0, idx - 1));
  };

  const handleNextOrSubmit = () => {
    if (!selectedOptionId) {
      setNeedPickNotice(true);
      return;
    }
    setNeedPickNotice(false);

    if (!isLastQuestion) {
      setCurrentIdx((idx) => idx + 1);
      return;
    }

    const result = evaluateMockExam(paper, answers, elapsedSec);
    setDiagnosis(result);
    onExamCompleted(result);
  };

  const gentleTimerBadge = (
    <div
      className="inline-flex items-center gap-1.5 rounded-2xl bg-sky-100/90 border border-sky-300 px-3 py-1 text-sky-950"
      data-testid="mock-exam-timer"
      aria-label={`已經作答 ${formatElapsedTimer(elapsedSec)}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="w-5 h-5 text-sky-700 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M 12 7 L 12 12 L 15.5 14" />
      </svg>
      <span className="text-[22px] font-extrabold font-clock-num leading-none whitespace-nowrap">
        {formatElapsedTimer(elapsedSec)}
      </span>
    </div>
  );

  return (
    <StageLayout
      title={subject === 'math' ? '數學期末模擬考' : '國語期末模擬考'}
      backLabel="回首頁"
      onBack={onBackHome}
      onOpenParentNotes={onOpenParentNotes}
      progressCurrent={currentIdx + 1}
      progressTotal={paper.items.length}
      headerExtra={gentleTimerBadge}
    >
      <div
        className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 xl:gap-3.5 max-w-[1220px] w-full mx-auto"
        data-testid="mock-exam-stage"
        data-subject={subject}
        data-question-index={currentIdx}
        data-question-id={question.id}
        data-bucket={question.bucketKey}
      >
        {/* Main Question Card (Strictly hides unit/lesson labels during exam) */}
        <section className="flex-1 min-h-0 rounded-3xl bg-white/95 border-2 border-amber-300 shadow-sm px-4 py-3 xl:px-7 xl:py-4 flex flex-col items-center justify-between gap-2 overflow-hidden">
          <div className="shrink-0 text-center">
            <p
              className={`${promptSizeClass} font-bold text-[#0F172A] leading-[1.30]`}
              data-role="core-prompt"
              data-testid="mock-exam-prompt"
            >
              {renderPromptWithAntiSpoiler(question.prompt, question.plainTargetChars)}
            </p>
          </div>

          <div className="flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden">
            <MockExamMiniVisual
              visualKey={question.visualKey}
              questionId={question.id}
              className="h-full max-h-[210px] xl:max-h-[270px] w-auto max-w-full"
            />
          </div>

          {/* Gentle status / nudge strip (ZERO red X, constant height) */}
          <div
            role="status"
            aria-live="polite"
            data-testid={needPickNotice ? 'gentle-amber-hint' : 'mock-exam-status-bar'}
            className={`shrink-0 min-h-[48px] w-full rounded-2xl border-2 px-3.5 py-1 flex items-center justify-center text-center text-[22px] xl:text-[24px] font-bold leading-[1.24] ${
              needPickNotice
                ? 'border-amber-400 bg-amber-100/95 text-amber-950'
                : selectedOptionId
                  ? 'border-sky-300 bg-sky-50/90 text-sky-950'
                  : 'border-dashed border-amber-300/90 bg-amber-50/40 text-slate-700'
            }`}
          >
            <ZhuyinText
              text={
                needPickNotice
                  ? '先點選一張答案卡，再繼續下一題喔！'
                  : selectedOptionId
                    ? isLastQuestion
                      ? '選好了！按右下角交卷看診斷！'
                      : '選好了！可以按下一題或改選別張卡！'
                    : '仔細看看題目，點選一張答案卡！'
              }
              className="leading-[1.24]"
            />
          </div>
        </section>

        {/* 3 Large Neutral Shuffled Option Cards (>= 56x56px, >= 24px) */}
        <section
          className="shrink-0 grid grid-cols-3 gap-3 xl:gap-4"
          data-testid="mock-exam-options-grid"
        >
          {shuffledOptions.map((opt, idx) => {
            const isSelected = selectedOptionId === opt.id;
            const isPureBopomofo = PURE_BOPOMOFO_REGEX.test(opt.label);
            const isPurePunct = PURE_PUNCT_REGEX.test(opt.label);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectOption(opt.id)}
                data-testid={`mock-exam-option-${idx}`}
                data-option-id={opt.id}
                data-correct={opt.isCorrect ? 'true' : 'false'}
                data-selected={isSelected ? 'true' : 'false'}
                className={`min-w-[56px] min-h-[82px] xl:min-h-[102px] w-full rounded-2xl xl:rounded-3xl border-2 px-3 py-2.5 xl:px-5 xl:py-3.5 flex items-center justify-center text-center transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                  isSelected
                    ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-300 shadow-md'
                    : 'bg-white border-slate-300 hover:border-amber-400 hover:bg-amber-50/40 shadow-sm hover:shadow-md'
                }`}
              >
                {question.plainOptions ? (
                  <span
                    className="font-parent-plain font-extrabold text-[36px] xl:text-[42px] text-[#0F172A] leading-none"
                    data-anti-spoiler="plain-hanzi"
                  >
                    {opt.label}
                  </span>
                ) : isPureBopomofo ? (
                  <span className="font-zhuyin font-extrabold text-[30px] xl:text-[34px] text-[#0F172A] leading-[1.2] whitespace-nowrap">
                    {opt.label}
                  </span>
                ) : isPurePunct ? (
                  <span className="font-zhuyin font-extrabold text-[36px] xl:text-[42px] text-[#0F172A] leading-none whitespace-nowrap">
                    {opt.label}
                  </span>
                ) : (
                  <span className="text-[24px] xl:text-[28px] font-extrabold text-[#0F172A] leading-[1.26]">
                    <ZhuyinText text={opt.label} className="leading-[1.26]" />
                  </span>
                )}
              </button>
            );
          })}
        </section>

        {/* Bottom Navigation Bar (Previous / Progress Counter / Next or Submit) */}
        <section className="shrink-0 flex items-center justify-between gap-3">
          <TouchButton
            variant="ghost"
            disabled={currentIdx === 0}
            onClick={handlePrev}
            className="min-h-[58px] px-5 text-[22px] xl:text-[24px] whitespace-nowrap"
            data-testid="mock-exam-prev-button"
          >
            <ZhuyinText text="上一題" className="leading-[1.2]" />
          </TouchButton>

          <div
            className="rounded-2xl bg-white/90 border border-amber-300 px-4 py-2 text-[22px] xl:text-[24px] font-bold text-[#0F172A] leading-[1.2] whitespace-nowrap"
            data-testid="mock-exam-answered-counter"
          >
            <ZhuyinText text="已作答 " className="leading-[1.2]" />
            <span className="font-clock-num font-extrabold text-orange-600">
              {answeredCount} ∕ {paper.items.length}
            </span>
            <ZhuyinText text=" 題" className="leading-[1.2]" />
          </div>

          <TouchButton
            variant={isLastQuestion ? 'success' : 'primary'}
            onClick={handleNextOrSubmit}
            className="min-h-[58px] px-6 text-[24px] xl:text-[26px] whitespace-nowrap"
            data-testid="mock-exam-next-button"
          >
            <ZhuyinText
              text={isLastQuestion ? '交卷看診斷！' : '下一題'}
              className="leading-[1.2]"
            />
          </TouchButton>
        </section>
      </div>
    </StageLayout>
  );
}
