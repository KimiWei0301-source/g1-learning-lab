import { useState } from 'react';
import {
  generateL01Stage4Round,
  type L01Stage4Question,
} from '../engine/mandarinL01Engine';
import type { MandarinL01StageRunProps } from './Stage1ReadingIsland';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';
import {
  CONFIRM_SELECT_PROMPT,
  ConfirmAnswerBar,
} from '../../../components/shared/ConfirmAnswerBar';

/**
 * Stage 4 【短句拼圖與小標點】
 * Dual sub-types (2 + 2 per round):
 * - Sub-type A (`sentence-order`): tap-first 3-card sentence ordering + 「排好檢查！」 submit button.
 * - Sub-type B (`punctuation`): 3-choice Stage-I punctuation (`，。？！`) with Select-Then-Confirm.
 */
export function Stage4SentenceAndPunct({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: MandarinL01StageRunProps) {
  const [questions] = useState<L01Stage4Question[]>(() => generateL01Stage4Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);

  // Sub-type A state (tap-to-place 3 slots)
  const [slots, setSlots] = useState<[string | null, string | null, string | null]>([
    null,
    null,
    null,
  ]);
  // Sub-type B state (pre-selected & wrong option)
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;

  const getIdleMessage = (q: L01Stage4Question): string =>
    q.kind === 'sentence-order'
      ? '點上方詞卡放進句子格，點已放的格子可以退回重排！'
      : '念念看整句話的語氣，幫小標點找回正確的家！';

  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>(
    () => ({
      tone: 'idle',
      message: getIdleMessage(questions[0]),
    }),
  );

  // Sub-type A handlers
  const placedIds = new Set(slots.filter((id): id is string => id !== null));
  const allFilled = slots.every((id) => id !== null);

  const handlePlaceToken = (tokenId: string) => {
    if (solved || currentQ.kind !== 'sentence-order' || placedIds.has(tokenId)) return;
    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;
    const next: [string | null, string | null, string | null] = [...slots];
    next[emptyIdx] = tokenId;
    setSlots(next);
    if (feedback.tone === 'hint') {
      setFeedback({ tone: 'idle', message: '排好三個句子格後，按「排好檢查！」' });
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
      onMisconception('sentence_or_punct_mix');
      setFeedback({
        tone: 'hint',
        message: currentQ.wrongHint,
      });
    }
  };

  // Sub-type B handlers (Select-Then-Confirm)
  const handleSelectPunct = (optId: string) => {
    if (solved || currentQ.kind !== 'punctuation' || optId === selectedWrongId) return;
    setPendingId(optId);
    setSelectedWrongId(null);
    setFeedback({ tone: 'idle', message: CONFIRM_SELECT_PROMPT });
  };

  const handleConfirmPunct = () => {
    if (solved || currentQ.kind !== 'punctuation' || !pendingId) return;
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
      onMisconception('sentence_or_punct_mix');
      setFeedback({
        tone: 'hint',
        message: opt.wrongHint ?? currentQ.wrongHint,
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
      data-testid="m1l1-stage-4-view"
      data-question-kind={currentQ.kind}
    >
      <PromptHeading text={currentQ.promptText} />

      {currentQ.kind === 'sentence-order' ? (
        <div className="flex-1 min-h-0 flex flex-col justify-center gap-4 xl:gap-6 max-w-5xl w-full mx-auto">
          {/* Top row: 3 shuffled phrase cards */}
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
                  className={`min-w-[56px] min-h-[88px] xl:min-h-[104px] rounded-2xl border-2 px-4 py-2 flex items-center justify-center text-[28px] xl:text-[32px] font-extrabold transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                    isPlaced
                      ? 'bg-slate-100/80 border-dashed border-slate-300 text-slate-400 opacity-45 cursor-not-allowed'
                      : 'bg-white border-emerald-400 text-[#0F172A] hover:border-orange-500 hover:bg-amber-50/70 shadow-sm'
                  }`}
                >
                  <ZhuyinText text={tok.text} className="leading-[1.24]" />
                </button>
              );
            })}
          </div>

          {/* Middle row: 3 target sentence slots (1 -> 2 -> 3) */}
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
                          ? 'bg-sky-50 border-sky-400 hover:bg-sky-100/80 cursor-pointer shadow-sm'
                          : 'bg-white/80 border-dashed border-amber-400 cursor-default'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-200/90 px-2.5 py-0.5 text-[22px] font-extrabold text-amber-950 leading-[1.2] whitespace-nowrap">
                      <span className="font-clock-num">{slotIdx + 1}</span>
                      <ZhuyinText text="號格" className="leading-[1.2]" />
                    </span>
                    {placedTok ? (
                      <span className="text-[26px] xl:text-[30px] font-extrabold text-[#0F172A] leading-[1.24]">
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
      ) : (
        <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-5 xl:gap-7 max-w-4xl w-full mx-auto">
          {/* Sentence board with empty punctuation box (zero question-mark spoiler!) */}
          <div
            className="w-full rounded-3xl bg-white/95 border-4 border-emerald-300 shadow-sm px-6 py-6 xl:px-8 xl:py-8 flex flex-wrap items-center justify-center gap-2 text-[30px] xl:text-[38px] font-extrabold text-[#0F172A] leading-[1.32]"
            data-testid="punct-sentence-board"
          >
            <ZhuyinText text={currentQ.beforeBlank} className="leading-[1.32]" />
            <span
              className={`inline-flex min-w-[60px] h-[56px] xl:min-w-[68px] xl:h-[64px] items-center justify-center rounded-2xl border-3 px-2 transition-all ${
                solved
                  ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                  : 'bg-amber-50 border-dashed border-amber-500 text-amber-700'
              }`}
              data-testid="punct-blank-slot"
            >
              {solved ? currentQ.correctMark : '　'}
            </span>
            {currentQ.afterBlank && (
              <ZhuyinText text={currentQ.afterBlank} className="leading-[1.32]" />
            )}
          </div>

          {/* 3 Stage-I punctuation choices */}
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
                  onClick={() => handleSelectPunct(opt.id)}
                  disabled={solved}
                  className="w-full min-h-[84px] xl:min-h-[96px] text-[28px] xl:text-[32px]"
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
      )}

      {/* Bottom row: sentence-order keeps 「排好檢查！」; choice sub-type uses ConfirmAnswerBar */}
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
          onConfirm={handleConfirmPunct}
          nextAction={nextActionButton}
        />
      )}
    </div>
  );
}
