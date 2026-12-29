import { useState } from 'react';
import {
  generateL04Stage4Round,
  type L04SentenceCard,
  type L04Stage4Question,
} from '../engine/mandarinL04Engine';
import type { MandarinL04StageRunProps } from './Stage1StarryReading';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';
import {
  CONFIRM_SELECT_PROMPT,
  ConfirmAnswerBar,
} from '../../../components/shared/ConfirmAnswerBar';

/**
 * Stage 4 【問號句號與禮貌排句】
 * Interleaves 2 Punctuation/Fill-in questions (`？` vs `。`, `多`, `高`) with Select-Then-Confirm and
 * 2 single-tap 3-card starry question ordering challenges (zero drag-and-drop).
 */
export function Stage4PunctSentenceStars({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: MandarinL04StageRunProps) {
  const [questions] = useState<L04Stage4Question[]>(() => generateL04Stage4Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [slots, setSlots] = useState<(L04SentenceCard | null)[]>([null, null, null]);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '讀一讀句子，選出最適合的標點或語詞！',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const getIdleMsg = (q: L04Stage4Question) =>
    q.kind === 'punct-fill'
      ? '讀一讀句子，選出最適合的標點或語詞！'
      : '點上方星空詞卡放進格子，點已放的格子可退回重排！';

  const handleSelectPunct = (optId: string) => {
    if (solved || currentQ.kind !== 'punct-fill' || optId === selectedWrongId) return;
    setPendingId(optId);
    setSelectedWrongId(null);
    setFeedback({ tone: 'idle', message: CONFIRM_SELECT_PROMPT });
  };

  const handleConfirmPunct = () => {
    if (solved || currentQ.kind !== 'punct-fill' || !pendingId) return;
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
      onMisconception('l04_punct_sentence_mix');
      setFeedback({ tone: 'hint', message: currentQ.wrongHint });
    }
  };

  const handleTapSentenceCard = (card: L04SentenceCard) => {
    if (solved || currentQ.kind !== 'sentence-order') return;
    if (slots.some((s) => s?.id === card.id)) return;
    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;
    const next = [...slots];
    next[emptyIdx] = card;
    setSlots(next);
    if (next.every((s) => s !== null)) {
      setFeedback({ tone: 'idle', message: '三張詞卡都排好囉，按「排好檢查！」' });
    }
  };

  const handleClearSlot = (slotIdx: number) => {
    if (solved || !slots[slotIdx]) return;
    const next = [...slots];
    next[slotIdx] = null;
    setSlots(next);
    setFeedback({ tone: 'idle', message: getIdleMsg(currentQ) });
  };

  const handleCheckSentence = () => {
    if (solved || currentQ.kind !== 'sentence-order') return;
    if (slots.some((s) => s === null)) {
      setFeedback({ tone: 'hint', message: '先把三張星空詞卡都放進格子裡喔！' });
      return;
    }
    const isCorrect = slots[0]!.orderIndex === 0 && slots[1]!.orderIndex === 1 && slots[2]!.orderIndex === 2;
    if (isCorrect) {
      setSolved(true);
      setFeedback({ tone: 'success', message: currentQ.successNote });
    } else {
      onMisconception('l04_punct_sentence_mix');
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
    setSlots([null, null, null]);
    setFeedback({ tone: 'idle', message: getIdleMsg(nextQ) });
    onProgressChange(nextIdx + 1, questions.length);
  };

  const allSlotsFilled = slots.every((s) => s !== null);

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
      data-testid="m1l4-stage-4-view"
      data-question-kind={currentQ.kind}
    >
      <PromptHeading text={currentQ.promptText} />

      {currentQ.kind === 'punct-fill' ? (
        <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5 xl:gap-7">
          <div className="rounded-3xl bg-white/95 border-4 border-indigo-300 shadow-sm px-8 py-6 xl:px-12 xl:py-8 max-w-3xl w-full text-center">
            <p className="text-[32px] xl:text-[40px] font-extrabold text-[#0F172A] leading-[1.3]">
              <ZhuyinText
                text={
                  solved
                    ? currentQ.sentenceDisplay.replace('（　）', currentQ.correctChoice)
                    : currentQ.sentenceDisplay
                }
                className="leading-[1.3]"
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
                  onClick={() => handleSelectPunct(opt.id)}
                  disabled={solved}
                  className="w-full min-h-[88px] xl:min-h-[104px] text-[32px] xl:text-[38px]"
                  data-testid={`punct-choice-${opt.id}`}
                  data-correct={opt.isCorrect ? 'true' : 'false'}
                  data-selected={isSelected ? 'true' : 'false'}
                >
                  <ZhuyinText text={opt.label} className="leading-[1.2]" />
                </TouchButton>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 xl:gap-6 max-w-5xl w-full mx-auto">
          {/* Top pool: 3 shuffled sentence chunks */}
          <div className="grid grid-cols-3 gap-3.5 xl:gap-5 w-full">
            {currentQ.cards.map((card) => {
              const isPlaced = slots.some((s) => s?.id === card.id);
              return (
                <button
                  key={card.id}
                  type="button"
                  disabled={isPlaced || solved}
                  onClick={() => handleTapSentenceCard(card)}
                  data-testid={`sent-card-${card.orderIndex}`}
                  className={`min-w-[56px] min-h-[82px] xl:min-h-[96px] rounded-2xl border-2 px-3 py-2.5 flex items-center justify-center text-center transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                    isPlaced
                      ? 'bg-slate-100 border-dashed border-slate-300 text-slate-400 opacity-50 cursor-default'
                      : 'bg-white border-indigo-400 text-[#0F172A] shadow-sm hover:bg-indigo-50 hover:border-indigo-500 cursor-pointer'
                  }`}
                >
                  <span className="text-[24px] xl:text-[28px] font-extrabold leading-[1.24]">
                    <ZhuyinText text={card.text} className="leading-[1.24]" />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Lower 3 ordered sentence slots */}
          <div className="flex items-center justify-center gap-2 xl:gap-3 w-full">
            {([0, 1, 2] as const).map((slotIdx) => {
              const placed = slots[slotIdx];
              return (
                <div key={slotIdx} className="flex-1 min-w-0 flex items-center gap-2 xl:gap-3">
                  <button
                    type="button"
                    disabled={!placed || solved}
                    onClick={() => handleClearSlot(slotIdx)}
                    data-testid={`sent-slot-${slotIdx}`}
                    className={`w-full min-w-[56px] min-h-[96px] xl:min-h-[112px] rounded-2xl border-2 px-2.5 py-2 flex flex-col items-center justify-center gap-1 transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                      solved && placed
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-sm'
                        : placed
                          ? 'bg-indigo-50/80 border-indigo-400 text-[#0F172A] cursor-pointer hover:bg-indigo-100/70 shadow-sm'
                          : 'bg-white/85 border-dashed border-amber-400 text-slate-500 cursor-default'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[22px] font-extrabold text-amber-950 leading-[1.15] whitespace-nowrap">
                      <span className="font-clock-num">{slotIdx + 1}</span>
                      <ZhuyinText text="號格" className="leading-[1.15]" />
                    </span>
                    {placed ? (
                      <span className="text-[24px] xl:text-[28px] font-extrabold leading-[1.2]">
                        <ZhuyinText text={placed.text} className="leading-[1.2]" />
                      </span>
                    ) : (
                      <span className="text-[22px] font-bold text-slate-400 leading-[1.2]">
                        <ZhuyinText text="點上方詞卡" className="leading-[1.2]" />
                      </span>
                    )}
                  </button>
                  {slotIdx < 2 && (
                    <span
                      className="shrink-0 text-[24px] font-extrabold text-amber-500"
                      aria-hidden="true"
                    >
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
              onClick={handleCheckSentence}
              disabled={!allSlotsFilled}
              className="px-5 text-[26px] xl:text-[28px] shrink-0 whitespace-nowrap"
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
          onConfirm={handleConfirmPunct}
          nextAction={nextActionButton}
        />
      )}
    </div>
  );
}
