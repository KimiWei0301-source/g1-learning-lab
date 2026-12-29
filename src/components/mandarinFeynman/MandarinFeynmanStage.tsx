import { Fragment, useState } from 'react';
import { StageLayout } from '../layout/StageLayout';
import { TouchButton } from '../layout/TouchButton';
import { AntiSpoilerZhuyinText, ZhuyinText } from '../zhuyin/ZhuyinText';
import { countChineseChars } from '../zhuyin/polyphoneDict';
import { StarFoxMascotSvg } from '../feynman/StarFoxMascotSvg';
import {
  CONFIRM_SELECT_PROMPT,
  ConfirmAnswerBar,
} from '../shared/ConfirmAnswerBar';
import {
  evaluateMandarinFeynmanChoice,
  getNextMandarinFeynmanMissionId,
  preResolveMandarinFeynmanIvs,
  shuffleMandarinFeynmanOptions,
  type MandarinFeynmanChoiceOption,
  type MandarinFeynmanMissionDescriptor,
  type MandarinFeynmanMissionId,
} from './mandarinFeynmanEngine';
import { MandarinFeynmanMiniVisual } from './MandarinFeynmanMiniVisual';

/** Matches contiguous Bopomofo syllables (e.g. ㄏㄜˊ, ㄏㄢˋ, ㄇㄚˇ) or short quoted tokens (e.g. 「和」). */
const ATOMIC_TOKEN_REGEX = /([\u3105-\u312F\u02C7\u02CB\u02CA\u02D9]+|「[^」]{1,3}」)/g;

export interface MandarinFeynmanStageProps {
  mission: MandarinFeynmanMissionDescriptor;
  onBackToHub: () => void;
  onSelectNextMission: (nextMissionId: MandarinFeynmanMissionId) => void;
  onMissionCompleted: (missionId: MandarinFeynmanMissionId) => void;
  onOpenParentNotes: () => void;
}

type FeynmanStep = 1 | 2 | 3;

const STEP_LABELS: readonly { step: FeynmanStep; label: string }[] = [
  { step: 1, label: '1 抓出搞錯' },
  { step: 2, label: '2 教小撇步' },
  { step: 3, label: '3 說給爸媽聽' },
] as const;

/**
 * Single-screen 3-step Grade-1 Mandarin StarFox Feynman Teaching Stage:
 * - Directly reuses StarFoxMascotSvg (confused / thinking / celebrate) & AntiSpoilerZhuyinText
 * - Applies preResolveMandarinFeynmanIvs + plainTargetChars across Step 1-3 so target Hanzi
 *   (especially #5 「和」 & #6 「嗎」 and #1-4 lookalikes/radicals) NEVER leak Zhuyin spoilers
 * - Step 1-2 use Select-Then-Confirm via ConfirmAnswerBar while preserving anti-spoiler banners
 * - Keeps Bopomofo syllables (ㄏㄜˊ / ㄏㄢˋ / ㄇㄚˇ) & short quoted Hanzi (「和」) unbroken across line wraps
 * - Header uses spoiler-free `國語費曼特訓室｜${categoryLabel}`
 */
export function MandarinFeynmanStage({
  mission,
  onBackToHub,
  onSelectNextMission,
  onMissionCompleted,
  onOpenParentNotes,
}: MandarinFeynmanStageProps) {
  const [step, setStep] = useState<FeynmanStep>(1);
  const [step1Choices] = useState<[MandarinFeynmanChoiceOption, MandarinFeynmanChoiceOption]>(() =>
    shuffleMandarinFeynmanOptions(mission.step1Options),
  );
  const [step2Choices] = useState<[MandarinFeynmanChoiceOption, MandarinFeynmanChoiceOption]>(() =>
    shuffleMandarinFeynmanOptions(mission.step2Options),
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

  const nextMissionId = getNextMandarinFeynmanMissionId(mission.id);
  const correctStep2Option =
    mission.step2Options.find((o) => o.isCorrect) ?? mission.step2Options[0];
  const plainChars = mission.plainTargetChars;

  const renderAntiSpoiler = (
    text: string,
    className = 'leading-[1.28]',
    activePlainChars: readonly string[] = plainChars,
  ) => {
    const resolved = preResolveMandarinFeynmanIvs(text, activePlainChars);
    const segments = resolved.split(ATOMIC_TOKEN_REGEX).filter((seg) => seg.length > 0);
    return segments.map((seg, idx) => {
      const isAtomic =
        /^(?:[\u3105-\u312F\u02C7\u02CB\u02CA\u02D9]+|「[^」]{1,3}」)$/.test(seg);
      const content =
        activePlainChars.length > 0 ? (
          <AntiSpoilerZhuyinText
            text={seg}
            plainChars={activePlainChars}
            className={className}
          />
        ) : (
          <ZhuyinText text={seg} className={className} />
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

  const renderCorePrompt = (rawText: string, activePlainChars: readonly string[]) => {
    const hanziCount = countChineseChars(rawText);
    const sizeClass =
      hanziCount >= 21 ? 'text-[30px] xl:text-[34px]' : 'text-[32px] xl:text-[34px]';
    return (
      <div className="shrink-0 text-center">
        <p
          className={`${sizeClass} font-bold text-[#0F172A] leading-[1.30]`}
          data-testid="mandarin-feynman-core-prompt"
          data-role="core-prompt"
        >
          {renderAntiSpoiler(rawText, 'leading-[1.30]', activePlainChars)}
        </p>
      </div>
    );
  };

  const handleSelectOption = (optionId: string) => {
    if (step === 3 || optionId === selectedWrongId) return;
    setPendingOptionId(optionId);
    setSelectedWrongId(null);
    setFeedback({ tone: 'idle', message: CONFIRM_SELECT_PROMPT });
  };

  const handleConfirmOption = () => {
    if (step === 3 || !pendingOptionId) return;
    const evaluation = evaluateMandarinFeynmanChoice(mission.id, step, pendingOptionId);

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
      // Preserve child's wrong choice highlight + show option-specific gentle amber hint (ZERO red X, ZERO answer leak)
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

  const antiSpoilerBanner =
    feedback.tone === 'hint' ? (
      <div
        role="status"
        aria-live="polite"
        data-testid="gentle-amber-hint"
        className="min-h-[56px] w-full rounded-2xl border-2 border-amber-400 bg-amber-100/95 px-3.5 py-1.5 flex items-center justify-center gap-2.5 text-amber-950 text-[24px] xl:text-[28px] font-bold leading-[1.28] shadow-sm text-center"
      >
        <span
          aria-hidden="true"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-400 text-amber-950 text-lg font-extrabold"
        >
          !
        </span>
        <span>{renderAntiSpoiler(feedback.message)}</span>
      </div>
    ) : feedback.tone === 'success' ? (
      <div
        role="status"
        aria-live="polite"
        data-testid="success-feedback"
        className="min-h-[56px] w-full rounded-2xl border-2 border-emerald-400 bg-emerald-100/95 px-3.5 py-1.5 flex items-center justify-center gap-2.5 text-emerald-950 text-[24px] xl:text-[28px] font-bold leading-[1.28] shadow-sm text-center"
      >
        <span
          aria-hidden="true"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white text-lg font-extrabold"
        >
          ★
        </span>
        <span>{renderAntiSpoiler(feedback.message)}</span>
      </div>
    ) : (
      <div
        aria-live="polite"
        className="min-h-[56px] w-full rounded-2xl border-2 border-dashed border-amber-300/90 bg-white/75 px-3.5 py-1.5 flex items-center justify-center text-slate-700 text-[24px] xl:text-[28px] font-bold leading-[1.28] text-center"
      >
        <ZhuyinText text={feedback.message} className="leading-[1.28]" />
      </div>
    );

  return (
    <StageLayout
      title={`國語費曼特訓室｜${mission.categoryLabel}`}
      backLabel="回特訓室"
      onBack={onBackToHub}
      onOpenParentNotes={onOpenParentNotes}
      progressCurrent={step}
      progressTotal={3}
    >
      <div
        className="flex-1 min-h-0 flex flex-col justify-between gap-2 xl:gap-3 max-w-[1280px] w-full mx-auto"
        data-testid="mandarin-feynman-stage"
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
                        ? 'bg-emerald-600 border-emerald-700 text-white shadow-sm'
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

        {/* STEP 1 & STEP 2: StarFox Speech Bubble + Mini Visual + 2 Shuffled Choice Cards + Anti-Spoiler ConfirmAnswerBar */}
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
                  {step === 1
                    ? renderCorePrompt(mission.starFoxSillyQuote, plainChars)
                    : renderCorePrompt(mission.step2FoxQuote, [])}
                </div>
              </div>

              {/* Mission Pure-Vector Visual Cue (zero Step 1 spoiler) */}
              <div className="col-span-5 rounded-3xl bg-white/95 border-2 border-emerald-200 shadow-sm p-2.5 xl:p-4 flex items-center justify-center overflow-hidden">
                <MandarinFeynmanMiniVisual
                  missionId={mission.id}
                  step={step}
                  className="h-full max-h-[280px] xl:max-h-[350px] w-auto max-w-full"
                />
              </div>
            </section>

            {/* 2 Large Shuffled Neutral Choice Cards (>= 56x56px, 24-28px, anti-spoiler protected) */}
            <section
              className="shrink-0 grid grid-cols-2 gap-3 xl:gap-4"
              data-testid="mandarin-feynman-options-grid"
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
                    data-testid={`mandarin-feynman-option-${idx}`}
                    data-option-id={opt.id}
                    data-correct={opt.isCorrect ? 'true' : 'false'}
                    data-selected={isSelected ? 'true' : 'false'}
                    data-picked-wrong={isPickedWrong ? 'true' : 'false'}
                    className={`min-w-[56px] min-h-[96px] xl:min-h-[112px] w-full rounded-2xl xl:rounded-3xl border-2 px-4 py-3 xl:px-6 xl:py-4 flex items-center justify-center text-center transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                      isSelected
                        ? 'bg-indigo-50 border-indigo-600 ring-4 ring-indigo-200 shadow-md'
                        : isPickedWrong
                          ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-300 shadow-sm'
                          : 'bg-white border-slate-300 hover:border-emerald-500 hover:bg-emerald-50/40 shadow-sm hover:shadow-md'
                    }`}
                  >
                    <span className="text-[24px] xl:text-[28px] font-extrabold text-[#0F172A] leading-[1.28]">
                      {renderAntiSpoiler(opt.label)}
                    </span>
                  </button>
                );
              })}
            </section>

            {/* Anti-Spoiler Gentle Feedback + Confirm Answer Bar (ZERO red X, ZERO Zhuyin leak) */}
            <section className="shrink-0">
              <ConfirmAnswerBar
                feedbackNode={antiSpoilerBanner}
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
              className="flex-1 min-h-0 rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-amber-50 border-2 border-emerald-400 shadow-md px-5 py-3 xl:px-7 xl:py-5 grid grid-cols-12 gap-4 items-center"
              data-testid="mandarin-feynman-step3-card"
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
                      <span>
                        <ZhuyinText text="小撇步：" className="leading-[1.24]" />
                        {renderAntiSpoiler(correctStep2Option.label, 'leading-[1.24]')}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="w-full rounded-2xl bg-white/95 border-2 border-amber-300 px-4 py-3 xl:px-6 xl:py-4 shadow-xs">
                  {renderCorePrompt(mission.step3SpeakTask, plainChars)}
                </div>
              </div>

              {/* Large visual for child to point at while explaining to parents */}
              <div className="col-span-5 h-full rounded-2xl xl:rounded-3xl bg-white/95 border-2 border-emerald-200 shadow-xs p-3 xl:p-4 flex items-center justify-center overflow-hidden">
                <MandarinFeynmanMiniVisual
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
                  data-testid="mandarin-feynman-complete-button"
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
                  data-testid="mandarin-feynman-star-earned"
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
                      data-testid="mandarin-feynman-back-hub-button"
                    >
                      <ZhuyinText text="回特訓室大廳" className="leading-[1.2]" />
                    </TouchButton>
                    <TouchButton
                      variant="primary"
                      onClick={() => onSelectNextMission(nextMissionId)}
                      className="text-[22px] xl:text-[24px] px-4 whitespace-nowrap"
                      data-testid="mandarin-feynman-next-mission-button"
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
