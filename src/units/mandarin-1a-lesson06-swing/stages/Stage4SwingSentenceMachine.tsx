import { useState } from 'react';
import {
  generateL06Stage4Round,
  type L06SentenceCard,
  type L06Stage4Question,
} from '../engine/mandarinL06Engine';
import type { MandarinL06StageRunProps } from './Stage1SwingReading';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';
import {
  CONFIRM_SELECT_PROMPT,
  ConfirmAnswerBar,
} from '../../../components/shared/ConfirmAnswerBar';

/**
 * Stage 4 【「一下子」句型機】
 * Interleaves 2 pattern-fill questions (Select-Then-Confirm) + 2 strictly-deranged 3-card sentence ordering questions.
 * Single-tap place & tap-slot-to-return (ZERO drag-and-drop).
 */
export function Stage4SwingSentenceMachine({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: MandarinL06StageRunProps) {
  const [questions] = useState<L06Stage4Question[]>(() => generateL06Stage4Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [placedSlots, setPlacedSlots] = useState<Array<L06SentenceCard | null>>([null, null, null]);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '念念看句子，選出對的字或標點！',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const handleSelectFill = (optId: string) => {
    if (solved || currentQ.kind !== 'pattern-fill' || optId === selectedWrongId) return;
    setPendingId(optId);
    setSelectedWrongId(null);
    setFeedback({ tone: 'idle', message: CONFIRM_SELECT_PROMPT });
  };

  const handleConfirmFill = () => {
    if (solved || currentQ.kind !== 'pattern-fill' || !pendingId) return;
    const opt = currentQ.options.find((o) => o.id === pendingId);
    if (!opt) return;

    if (opt.isCorrect) {
      setSolved(true);
      setPendingId(null);
      setSelectedWrongId(null);
      setFeedback({ tone: 'success', message: currentQ.successNote });
    } else {
      setSelectedWrongId(opt.id);
      setPendingId(null);
      onMisconception(currentQ.misconceptionOnWrong);
      setFeedback({ tone: 'hint', message: currentQ.wrongHint });
    }
  };

  const handlePlaceCard = (card: L06SentenceCard) => {
    if (solved || currentQ.kind !== 'sentence-order') return;
    if (placedSlots.some((s) => s?.id === card.id)) return;
    const nextEmpty = placedSlots.findIndex((s) => s === null);
    if (nextEmpty === -1) return;
    const next = [...placedSlots];
    next[nextEmpty] = card;
    setPlacedSlots(next);
    if (next.every((s) => s !== null)) {
      setFeedback({
        tone: 'idle',
        message: '三張秋千詞卡排好了！按「排好檢查！」看看順不順！',
      });
    }
  };

  const handleReturnSlot = (slotIdx: number) => {
    if (solved || currentQ.kind !== 'sentence-order') return;
    if (!placedSlots[slotIdx]) return;
    const next = [...placedSlots];
    next[slotIdx] = null;
    setPlacedSlots(next);
  };

  const handleSubmitSentence = () => {
    if (solved || currentQ.kind !== 'sentence-order') return;
    if (placedSlots.some((s) => s === null)) {
      setFeedback({
        tone: 'hint',
        message: '先把三張秋千詞卡都放進格子裡再檢查喔！',
      });
      return;
    }
    const isOrderCorrect =
      placedSlots[0]?.orderIndex === 0 &&
      placedSlots[1]?.orderIndex === 1 &&
      placedSlots[2]?.orderIndex === 2;
    if (isOrderCorrect) {
      setSolved(true);
      setFeedback({ tone: 'success', message: currentQ.successNote });
    } else {
      onMisconception(currentQ.misconceptionOnWrong);
      setFeedback({ tone: 'hint', message: currentQ.wrongHint });
    }
  };

  const advance = () => {
    if (isLast) {
      onStageComplete();
      return;
    }
    const nextIdx = qIndex + 1;
    const nextQ = questions[nextIdx];
    setQIndex(nextIdx);
    setSolved(false);
    setPendingId(null);
    setSelectedWrongId(null);
    setPlacedSlots([null, null, null]);
    setFeedback({
      tone: 'idle',
      message:
        nextQ.kind === 'pattern-fill'
          ? '念念看句子，選出對的字或標點！'
          : '點上方秋千詞卡放進格子，點已放的格子可退回重排！',
    });
    onProgressChange(nextIdx + 1, questions.length);
  };

  const allSlotsFilled = placedSlots.every((s) => s !== null);

  const nextActionButton = (
    <TouchButton
      variant="primary"
      onClick={advance}
      className="px-5 text-[26px] xl:text-[28px] shrink-0 whitespace-nowrap"
      data-testid="next-question-button"
    >
      <ZhuyinText text={isLast ? '領取徽章！' : '下一題 ▶'} className="leading-[1.2]" />
    </TouchButton>
  );

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 xl:gap-4 max-w-[1360px] w-full mx-auto"
      data-testid="m1l6-stage-4-view"
      data-question-kind={currentQ.kind}
    >
      <PromptHeading text={currentQ.promptText} />

      {currentQ.kind === 'pattern-fill' ? (
        <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5 xl:gap-7">
          <div className="max-w-4xl w-full rounded-3xl border-3 border-teal-300 bg-white/95 shadow-sm px-6 py-5 xl:px-8 xl:py-7 text-center">
            <p className="text-[28px] xl:text-[34px] font-extrabold text-[#0F172A] leading-[1.4]">
              <ZhuyinText
                text={
                  solved
                    ? currentQ.sentenceDisplay.replace('（　）', `（${currentQ.correctChoice}）`)
                    : currentQ.sentenceDisplay
                }
                className="leading-[1.4]"
              />
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 xl:gap-6 max-w-4xl w-full mx-auto">
            {currentQ.options.map((opt) => {
              const isWinner = solved && opt.isCorrect;
              const isSelected = !solved && pendingId === opt.id;
              const isWrongPicked = !solved && selectedWrongId === opt.id;
              return (
                <TouchButton
                  key={opt.id}
                  variant={
                    isWinner ? 'success' : isSelected ? 'selected' : isWrongPicked ? 'amber' : 'neutral'
                  }
                  aria-pressed={isSelected}
                  onClick={() => handleSelectFill(opt.id)}
                  disabled={solved}
                  className="w-full min-h-[84px] xl:min-h-[98px] text-[28px] xl:text-[34px]"
                  data-testid={`fill-choice-${opt.id}`}
                  data-correct={opt.isCorrect ? 'true' : 'false'}
                  data-selected={isSelected ? 'true' : 'false'}
                >
                  <ZhuyinText text={opt.label} className="leading-[1.24]" />
                </TouchButton>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 xl:gap-6 max-w-5xl w-full mx-auto">
          {/* Source word cards */}
          <div className="grid grid-cols-3 gap-3.5 xl:gap-5 w-full">
            {currentQ.cards.map((card) => {
              const isUsed = placedSlots.some((s) => s?.id === card.id);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handlePlaceCard(card)}
                  disabled={solved || isUsed}
                  data-testid={`sent-card-${card.orderIndex}`}
                  className={`min-h-[78px] xl:min-h-[90px] rounded-2xl border-2 px-3 py-2 text-[24px] xl:text-[28px] font-extrabold transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                    isUsed
                      ? 'bg-slate-100 border-dashed border-slate-300 text-slate-400 opacity-50 cursor-default'
                      : 'bg-white border-teal-400 text-[#0F172A] shadow-sm hover:-translate-y-0.5 hover:bg-teal-50/70'
                  }`}
                >
                  <ZhuyinText text={card.text} className="leading-[1.28]" />
                </button>
              );
            })}
          </div>

          {/* 3 target slots */}
          <div className="w-full flex items-center gap-2 xl:gap-3">
            {[0, 1, 2].map((slotIdx) => {
              const placed = placedSlots[slotIdx];
              return (
                <div key={slotIdx} className="flex-1 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleReturnSlot(slotIdx)}
                    disabled={solved || !placed}
                    data-testid={`sent-slot-${slotIdx}`}
                    className={`w-full min-h-[96px] xl:min-h-[110px] rounded-2xl border-2 px-3 py-2 flex flex-col items-center justify-center gap-1 transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                      solved
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                        : placed
                          ? 'bg-teal-50/90 border-teal-400 text-[#0F172A] cursor-pointer hover:bg-teal-100/70 shadow-sm'
                          : 'bg-white/90 border-dashed border-amber-400 text-slate-400'
                    }`}
                  >
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[22px] font-bold text-amber-950 leading-[1.2]">
                      <ZhuyinText text={`${slotIdx + 1} 號格`} className="leading-[1.2]" />
                    </span>
                    <span className="text-[22px] xl:text-[26px] font-extrabold leading-[1.28]">
                      <ZhuyinText
                        text={placed ? placed.text : '點上方詞卡'}
                        className="leading-[1.28]"
                      />
                    </span>
                  </button>
                  {slotIdx < 2 && (
                    <span className="text-[24px] font-extrabold text-amber-500 shrink-0" aria-hidden="true">
                      ➔
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {currentQ.kind === 'sentence-order' ? (
        <div className="shrink-0 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <FeedbackBanner tone={feedback.tone} message={feedback.message} compact />
          </div>
          {!solved ? (
            <TouchButton
              variant="primary"
              onClick={handleSubmitSentence}
              disabled={!allSlotsFilled}
              className="px-5 text-[24px] xl:text-[26px] shrink-0 whitespace-nowrap"
              data-testid="sentence-submit-button"
            >
              <ZhuyinText text="排好檢查！" className="leading-[1.2]" />
            </TouchButton>
          ) : (
            nextActionButton
          )}
        </div>
      ) : (
        <ConfirmAnswerBar
          feedback={feedback}
          canConfirm={Boolean(pendingId)}
          solved={solved}
          onConfirm={handleConfirmFill}
          nextAction={nextActionButton}
        />
      )}
    </div>
  );
}
