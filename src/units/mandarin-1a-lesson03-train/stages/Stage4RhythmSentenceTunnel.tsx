import { useState } from 'react';
import {
  generateL03Stage4Round,
  type L03Stage4Question,
} from '../engine/mandarinL03Engine';
import type { MandarinL03StageRunProps } from './Stage1WhistleReading';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';
import {
  CONFIRM_SELECT_PROMPT,
  ConfirmAnswerBar,
} from '../../../components/shared/ConfirmAnswerBar';

/**
 * Stage 4 【疊詞節奏過山洞】
 * Dual sub-types (2 + 2 interleaved per round):
 * - Sub-type A (`rhythm`): 3-choice AABB reduplication & train whistle rhythm with Select-Then-Confirm.
 * - Sub-type B (`sentence-order`): tap-first 3-card carriage sentence ordering (ZERO drag-and-drop).
 */
export function Stage4RhythmSentenceTunnel({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: MandarinL03StageRunProps) {
  const [questions] = useState<L03Stage4Question[]>(() => generateL03Stage4Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);

  const [slots, setSlots] = useState<[string | null, string | null, string | null]>([
    null,
    null,
    null,
  ]);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const getIdleMessage = (q: L03Stage4Question): string =>
    q.kind === 'sentence-order'
      ? '點上方車廂詞卡放進句子格，點已放的格子可退回重排！'
      : '大聲念念看節奏，選出最正確的疊詞或火車聲音！';

  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>(
    () => ({
      tone: 'idle',
      message: getIdleMessage(questions[0]),
    }),
  );

  const placedIds = new Set(slots.filter((id): id is string => id !== null));
  const allFilled = slots.every((id) => id !== null);

  const handleSelectRhythm = (optId: string) => {
    if (solved || currentQ.kind !== 'rhythm' || optId === selectedWrongId) return;
    setPendingId(optId);
    setSelectedWrongId(null);
    setFeedback({ tone: 'idle', message: CONFIRM_SELECT_PROMPT });
  };

  const handleConfirmRhythm = () => {
    if (solved || currentQ.kind !== 'rhythm' || !pendingId) return;
    const opt = currentQ.options.find((o) => o.id === pendingId);
    if (!opt) return;

    if (opt.isCorrect) {
      setSolved(true);
      setPendingId(null);
      setSelectedWrongId(null);
      setFeedback({
        tone: 'success',
        message: currentQ.successNote,
      });
    } else {
      setSelectedWrongId(opt.id);
      setPendingId(null);
      onMisconception('l03_reduplication_order_mix');
      setFeedback({
        tone: 'hint',
        message: opt.wrongHint ?? currentQ.wrongHint,
      });
    }
  };

  const handlePlaceToken = (tokenId: string) => {
    if (solved || currentQ.kind !== 'sentence-order' || placedIds.has(tokenId)) return;
    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;
    const next: [string | null, string | null, string | null] = [...slots];
    next[emptyIdx] = tokenId;
    setSlots(next);
    if (feedback.tone === 'hint') {
      setFeedback({ tone: 'idle', message: '排好三節句子格後，按「排好檢查！」' });
    }
  };

  const handleReturnSlot = (slotIdx: 0 | 1 | 2) => {
    if (solved || slots[slotIdx] === null) return;
    const next: [string | null, string | null, string | null] = [...slots];
    next[slotIdx] = null;
    setSlots(next);
    setFeedback({ tone: 'idle', message: '詞卡已退回，再試試看怎麼排句子！' });
  };

  const handleSubmitSentence = () => {
    if (solved || currentQ.kind !== 'sentence-order' || !allFilled) return;
    const ordered = slots.map((id) => currentQ.shuffledCards.find((tok) => tok.id === id));
    const ok = ordered.every((tok, idx) => tok?.orderIndex === idx);
    if (ok) {
      setSolved(true);
      setFeedback({
        tone: 'success',
        message: `排得完全正確！「${currentQ.fullSentence}」`,
      });
    } else {
      onMisconception('l03_reduplication_order_mix');
      setFeedback({
        tone: 'hint',
        message: currentQ.wrongHint,
      });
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
    setSlots([null, null, null]);
    setPendingId(null);
    setSelectedWrongId(null);
    setFeedback({
      tone: 'idle',
      message: getIdleMessage(nextQ),
    });
    onProgressChange(nextIdx + 1, questions.length);
  };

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
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 xl:gap-3 max-w-[1360px] w-full mx-auto"
      data-testid="m1l3-stage-4-view"
      data-question-kind={currentQ.kind}
    >
      <PromptHeading text={currentQ.promptText} />

      {currentQ.kind === 'rhythm' ? (
        <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5 xl:gap-7 max-w-5xl w-full mx-auto">
          <div className="grid grid-cols-3 gap-4 xl:gap-6 w-full">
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
                  onClick={() => handleSelectRhythm(opt.id)}
                  disabled={solved}
                  className="w-full min-h-[116px] xl:min-h-[136px] text-[28px] xl:text-[34px]"
                  data-testid={`choice-option-${opt.id}`}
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
        <div className="flex-1 min-h-0 flex flex-col justify-center gap-4 xl:gap-6 max-w-5xl w-full mx-auto">
          <div className="grid grid-cols-3 gap-3 xl:gap-5">
            {currentQ.shuffledCards.map((tok) => {
              const isPlaced = placedIds.has(tok.id);
              return (
                <button
                  key={tok.id}
                  type="button"
                  disabled={isPlaced || solved}
                  onClick={() => handlePlaceToken(tok.id)}
                  data-testid={`sent-card-${tok.orderIndex}`}
                  className={`min-w-[56px] min-h-[88px] xl:min-h-[104px] rounded-2xl border-2 px-3 py-2 flex items-center justify-center text-[24px] xl:text-[28px] font-extrabold transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                    isPlaced
                      ? 'bg-slate-100/80 border-dashed border-slate-300 text-slate-400 opacity-45 cursor-not-allowed'
                      : 'bg-white border-orange-400 text-[#0F172A] hover:border-orange-500 hover:bg-amber-50/70 shadow-sm'
                  }`}
                >
                  <ZhuyinText text={tok.text} className="leading-[1.24]" />
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-2 xl:gap-3">
            {([0, 1, 2] as const).map((slotIdx) => {
              const placedId = slots[slotIdx];
              const placedTok = placedId
                ? currentQ.shuffledCards.find((t) => t.id === placedId)
                : null;
              return (
                <div key={slotIdx} className="contents">
                  <button
                    type="button"
                    disabled={!placedTok || solved}
                    onClick={() => handleReturnSlot(slotIdx)}
                    data-testid={`sent-slot-${slotIdx}`}
                    className={`min-w-[56px] min-h-[112px] xl:min-h-[132px] rounded-2xl border-2 px-3 py-2 flex flex-col items-center justify-center gap-1.5 transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                      solved
                        ? 'bg-emerald-50 border-emerald-500 shadow-md'
                        : placedTok
                          ? 'bg-orange-50 border-orange-400 hover:bg-orange-100/80 cursor-pointer shadow-sm'
                          : 'bg-white/80 border-dashed border-amber-400 cursor-default'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-200/90 px-2.5 py-0.5 text-[22px] font-extrabold text-amber-950 leading-[1.2] whitespace-nowrap">
                      <span className="font-clock-num">{slotIdx + 1}</span>
                      <ZhuyinText text="號格" className="leading-[1.2]" />
                    </span>
                    {placedTok ? (
                      <span className="text-[24px] xl:text-[28px] font-extrabold text-[#0F172A] leading-[1.24]">
                        <ZhuyinText text={placedTok.text} className="leading-[1.24]" />
                      </span>
                    ) : (
                      <span className="text-[22px] xl:text-[24px] font-bold text-slate-500 leading-[1.24]">
                        <ZhuyinText text="點上方詞卡" className="leading-[1.24]" />
                      </span>
                    )}
                  </button>
                  {slotIdx < 2 && (
                    <span
                      aria-hidden="true"
                      className="text-2xl font-extrabold text-amber-500 select-none"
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
              disabled={!allFilled}
              onClick={handleSubmitSentence}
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
          onConfirm={handleConfirmRhythm}
          nextAction={nextActionButton}
        />
      )}
    </div>
  );
}
