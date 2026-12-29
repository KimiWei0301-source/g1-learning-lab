import { useState } from 'react';
import { StageLayout } from '../layout/StageLayout';
import { PromptHeading } from '../layout/PromptHeading';
import { TouchButton } from '../layout/TouchButton';
import { ZhuyinText } from '../zhuyin/ZhuyinText';
import {
  CONFIRM_SELECT_PROMPT,
  ConfirmAnswerBar,
} from '../shared/ConfirmAnswerBar';
import {
  evaluateFeynmanChoice,
  getNextFeynmanMissionId,
  shuffleFeynmanOptions,
  type FeynmanChoiceOption,
  type FeynmanMissionDescriptor,
  type FeynmanMissionId,
} from './feynmanEngine';
import { StarFoxMascotSvg } from './StarFoxMascotSvg';
import { FeynmanMiniVisual } from './FeynmanMiniVisual';

export interface FeynmanStageProps {
  mission: FeynmanMissionDescriptor;
  onBackToHub: () => void;
  onSelectNextMission: (nextMissionId: FeynmanMissionId) => void;
  onMissionCompleted: (missionId: FeynmanMissionId) => void;
  onOpenParentNotes: () => void;
}

type FeynmanStep = 1 | 2 | 3;

const STEP_LABELS: readonly { step: FeynmanStep; label: string }[] = [
  { step: 1, label: '1 抓出搞錯' },
  { step: 2, label: '2 教小撇步' },
  { step: 3, label: '3 說給爸媽聽' },
] as const;

/**
 * Single-screen 3-step Grade-1 StarFox Feynman Teaching Stage:
 * - Step 1: Spot where StarFox got confused (2 shuffled cards, Select-Then-Confirm, first-wrong amber guidance, zero red X)
 * - Step 2: Teach StarFox the right rule (2 shuffled cards, Select-Then-Confirm, first-wrong amber guidance, zero red X)
 * - Step 3: 15-second parent-child speaking task card -> earn golden teacher star
 */
export function FeynmanStage({
  mission,
  onBackToHub,
  onSelectNextMission,
  onMissionCompleted,
  onOpenParentNotes,
}: FeynmanStageProps) {
  const [step, setStep] = useState<FeynmanStep>(1);
  const [step1Choices] = useState<[FeynmanChoiceOption, FeynmanChoiceOption]>(() =>
    shuffleFeynmanOptions(mission.step1Options),
  );
  const [step2Choices] = useState<[FeynmanChoiceOption, FeynmanChoiceOption]>(() =>
    shuffleFeynmanOptions(mission.step2Options),
  );
  const [pendingOptionId, setPendingOptionId] = useState<string | null>(null);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    tone: 'idle' | 'hint' | 'success';
    message: string;
  }>({
    tone: 'idle',
    message: '點一張卡片，幫星狐找出哪裡搞錯了！',
  });
  const [starEarned, setStarEarned] = useState<boolean>(false);

  const nextMissionId = getNextFeynmanMissionId(mission.id);
  const correctStep2Option =
    mission.step2Options.find((o) => o.isCorrect) ?? mission.step2Options[0];

  const handleSelectOption = (optionId: string) => {
    if (step === 3 || optionId === selectedWrongId) return;
    setPendingOptionId(optionId);
    setSelectedWrongId(null);
    setFeedback({ tone: 'idle', message: CONFIRM_SELECT_PROMPT });
  };

  const handleConfirmOption = () => {
    if (step === 3 || !pendingOptionId) return;
    const evaluation = evaluateFeynmanChoice(mission.id, step, pendingOptionId);

    if (evaluation.isCorrect) {
      setPendingOptionId(null);
      setSelectedWrongId(null);
      if (step === 1) {
        setStep(2);
        setFeedback({
          tone: 'success',
          message: evaluation.feedbackText,
        });
      } else {
        setStep(3);
        setFeedback({
          tone: 'success',
          message: evaluation.feedbackText,
        });
      }
    } else {
      // Preserve child's wrong choice highlight + show gentle amber guidance (ZERO red X, ZERO answer leak)
      setSelectedWrongId(pendingOptionId);
      setPendingOptionId(null);
      setFeedback({
        tone: 'hint',
        message: evaluation.feedbackText,
      });
    }
  };

  const handleClaimStar = () => {
    if (!starEarned) {
      setStarEarned(true);
      onMissionCompleted(mission.id);
    }
  };

  const activeChoices = step === 1 ? step1Choices : step2Choices;

  return (
    <StageLayout
      title={`${mission.shortCode}｜${mission.cardTitle}`}
      backLabel="回特訓室"
      onBack={onBackToHub}
      onOpenParentNotes={onOpenParentNotes}
      progressCurrent={step}
      progressTotal={3}
    >
      <div
        className="flex-1 min-h-0 flex flex-col justify-between gap-2 xl:gap-3 max-w-[1280px] w-full mx-auto"
        data-testid="feynman-stage"
        data-mission-id={mission.id}
        data-step={step}
      >
        {/* Top 3-step visual progress chips */}
        <section
          className="shrink-0 flex items-center justify-center gap-2 xl:gap-3"
          aria-label="三步費曼流程"
        >
          {STEP_LABELS.map((item, idx) => {
            const isActive = step === item.step;
            const isDone = step > item.step || (item.step === 3 && starEarned);
            return (
              <div key={item.step} className="flex items-center gap-2 xl:gap-3">
                <span
                  className={`inline-flex items-center rounded-2xl border-2 px-3.5 py-1 text-[22px] xl:text-[24px] font-extrabold leading-[1.2] whitespace-nowrap transition-colors ${
                    isDone
                      ? 'bg-emerald-100 border-emerald-400 text-emerald-950'
                      : isActive
                        ? 'bg-orange-500 border-orange-600 text-white shadow-sm'
                        : 'bg-white/85 border-slate-300 text-slate-600'
                  }`}
                >
                  <ZhuyinText
                    text={isDone ? `★ ${item.label}` : item.label}
                    className="leading-[1.2]"
                  />
                </span>
                {idx < STEP_LABELS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="text-[22px] font-extrabold text-amber-500 leading-none"
                  >
                    ➔
                  </span>
                )}
              </div>
            );
          })}
        </section>

        {/* STEP 1 & STEP 2: StarFox Speech Bubble + Mini Visual + 2 Shuffled Choice Cards + ConfirmAnswerBar */}
        {step !== 3 ? (
          <>
            <section className="flex-1 min-h-0 grid grid-cols-12 gap-3 xl:gap-4 items-stretch">
              {/* StarFox Mascot & Speech Bubble */}
              <div
                className={`col-span-7 rounded-3xl bg-white/95 border-2 shadow-sm px-4 py-3 xl:px-6 xl:py-4 flex items-center gap-3 xl:gap-5 ${
                  step === 1 ? 'border-amber-300' : 'border-indigo-300'
                }`}
              >
                <StarFoxMascotSvg
                  mood={step === 1 ? 'confused' : 'thinking'}
                  className="w-36 h-36 xl:w-44 xl:h-44"
                />
                <div className="min-w-0 flex-1 flex flex-col items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-xl border px-3 py-0.5 text-[22px] xl:text-[24px] font-extrabold leading-[1.2] whitespace-nowrap ${
                      step === 1
                        ? 'bg-amber-100 border-amber-300 text-amber-950'
                        : 'bg-indigo-100 border-indigo-300 text-indigo-950'
                    }`}
                  >
                    <ZhuyinText
                      text={step === 1 ? '星狐迷糊說' : '星狐認真問'}
                      className="leading-[1.2]"
                    />
                  </span>
                  <PromptHeading
                    text={step === 1 ? mission.starFoxSillyQuote : mission.step2FoxQuote}
                    testId="feynman-core-prompt"
                  />
                </div>
              </div>

              {/* Mission Pure-Vector Visual Cue */}
              <div className="col-span-5 rounded-3xl bg-white/95 border-2 border-amber-200 shadow-sm p-2.5 xl:p-4 flex items-center justify-center overflow-hidden">
                <FeynmanMiniVisual
                  missionId={mission.id}
                  step={step}
                  className="h-full max-h-[280px] xl:max-h-[350px] w-auto max-w-full"
                />
              </div>
            </section>

            {/* 2 Large Shuffled Neutral Choice Cards (>= 56x56px, 24-28px) */}
            <section
              className="shrink-0 grid grid-cols-2 gap-3 xl:gap-4"
              data-testid="feynman-options-grid"
            >
              {activeChoices.map((opt, idx) => {
                const isSelected = pendingOptionId === opt.id;
                const isPickedWrong = selectedWrongId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectOption(opt.id)}
                    data-testid={`feynman-option-${idx}`}
                    data-option-id={opt.id}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    data-selected={isSelected ? 'true' : 'false'}
                    data-picked-wrong={isPickedWrong ? 'true' : 'false'}
                    className={`min-w-[56px] min-h-[96px] xl:min-h-[112px] w-full rounded-2xl xl:rounded-3xl border-2 px-4 py-3 xl:px-6 xl:py-4 flex items-center justify-center text-center transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                      isSelected
                        ? 'bg-indigo-50 border-indigo-600 ring-4 ring-indigo-200 shadow-md'
                        : isPickedWrong
                          ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-300 shadow-sm'
                          : 'bg-white border-slate-300 hover:border-orange-400 hover:bg-amber-50/50 shadow-sm hover:shadow-md'
                    }`}
                  >
                    <span className="text-[24px] xl:text-[28px] font-extrabold text-[#0F172A] leading-[1.28]">
                      <ZhuyinText text={opt.label} className="leading-[1.28]" />
                    </span>
                  </button>
                );
              })}
            </section>

            {/* Gentle Feedback + Confirm Answer Bar */}
            <section className="shrink-0">
              <ConfirmAnswerBar
                feedback={feedback}
                canConfirm={Boolean(pendingOptionId)}
                solved={false}
                onConfirm={handleConfirmOption}
              />
            </section>
          </>
        ) : (
          /* STEP 3: 15-Second Parent-Child Speaking Task Card */
          <>
            <section
              className="flex-1 min-h-0 rounded-3xl bg-gradient-to-br from-amber-50 via-white to-emerald-50 border-2 border-amber-400 shadow-md px-5 py-3 xl:px-7 xl:py-5 grid grid-cols-12 gap-4 items-center"
              data-testid="feynman-step3-card"
            >
              <div className="col-span-7 flex flex-col items-center justify-center gap-3 xl:gap-4">
                <div className="flex items-center gap-3 xl:gap-4">
                  <StarFoxMascotSvg
                    mood="celebrate"
                    className="w-28 h-28 xl:w-36 xl:h-36"
                  />
                  <div className="flex flex-col items-start gap-2">
                    <span className="inline-flex items-center rounded-2xl bg-amber-200 border border-amber-400 px-3.5 py-1 text-[22px] xl:text-[24px] font-extrabold text-amber-950 leading-[1.2] whitespace-nowrap">
                      <ZhuyinText text="15 秒小老師口說任務" className="leading-[1.2]" />
                    </span>
                    <span className="inline-flex items-center rounded-2xl bg-emerald-100 border border-emerald-300 px-3.5 py-1 text-[22px] xl:text-[24px] font-bold text-emerald-950 leading-[1.24]">
                      <ZhuyinText
                        text={`小撇步：${correctStep2Option.label}`}
                        className="leading-[1.24]"
                      />
                    </span>
                  </div>
                </div>

                <div className="w-full rounded-2xl bg-white/95 border-2 border-amber-300 px-4 py-3 xl:px-6 xl:py-4 shadow-xs">
                  <PromptHeading
                    text={mission.step3SpeakTask}
                    testId="feynman-core-prompt"
                  />
                </div>
              </div>

              {/* Large visual for child to point at while explaining to parents */}
              <div className="col-span-5 h-full rounded-2xl xl:rounded-3xl bg-white/95 border-2 border-emerald-200 shadow-xs p-3 xl:p-4 flex items-center justify-center overflow-hidden">
                <FeynmanMiniVisual
                  missionId={mission.id}
                  step={3}
                  className="h-full max-h-[300px] xl:max-h-[380px] w-auto max-w-full"
                />
              </div>
            </section>

            {/* Bottom Oversized Claim-Star CTA OR Gold Star Celebration Controls */}
            <section className="shrink-0">
              {!starEarned ? (
                <TouchButton
                  variant="success"
                  onClick={handleClaimStar}
                  data-testid="feynman-complete-button"
                  className="w-full min-h-[68px] xl:min-h-[76px] text-[26px] xl:text-[30px] rounded-2xl xl:rounded-3xl"
                >
                  <span aria-hidden="true" className="text-[28px] text-amber-200">
                    ★
                  </span>
                  <ZhuyinText text="我教會星狐和爸媽了！" className="leading-[1.2]" />
                </TouchButton>
              ) : (
                <div
                  className="rounded-2xl xl:rounded-3xl bg-emerald-50/95 border-2 border-emerald-400 px-4 xl:px-6 py-2 flex items-center justify-between gap-3 shadow-sm"
                  data-testid="feynman-star-earned"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="inline-block text-[30px] text-amber-500 animate-atlas-star-pop leading-none"
                    >
                      ★
                    </span>
                    <span className="text-[24px] xl:text-[28px] font-extrabold text-emerald-950 leading-[1.24] whitespace-nowrap">
                      <ZhuyinText text="獲得小老師金星章！" className="leading-[1.24]" />
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <TouchButton
                      variant="amber"
                      onClick={onBackToHub}
                      className="text-[22px] xl:text-[24px] px-4 whitespace-nowrap"
                      data-testid="feynman-back-hub-button"
                    >
                      <ZhuyinText text="回特訓室大廳" className="leading-[1.2]" />
                    </TouchButton>
                    <TouchButton
                      variant="primary"
                      onClick={() => onSelectNextMission(nextMissionId)}
                      className="text-[22px] xl:text-[24px] px-4 whitespace-nowrap"
                      data-testid="feynman-next-mission-button"
                    >
                      <ZhuyinText text="換下一題教星狐" className="leading-[1.2]" />
                    </TouchButton>
                  </div>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </StageLayout>
  );
}
