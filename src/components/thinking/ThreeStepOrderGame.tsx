import { useState } from 'react';
import type { ThreeStepOrderProps } from '../../types/thinking';
import { ZhuyinText } from '../zhuyin/ZhuyinText';
import { TouchButton } from '../layout/TouchButton';
import { FeedbackBanner } from '../layout/FeedbackBanner';
import { PromptHeading } from '../layout/PromptHeading';

/**
 * Shared Grade-1 Thinking Game 3: 【3 格生活小順序】
 * Tap-first (NO drag-and-drop): tap a card to place it into the next open train car (1 -> 2 -> 3);
 * tap a filled train car to return it for re-ordering. Validates only when Submit is pressed.
 */
export function ThreeStepOrderGame({
  promptText,
  items,
  submitLabel,
  wrongHint,
  onAttemptWrong,
  onSolved,
  slotUnitLabel = '號車廂',
  idleMessage = '點圖卡放進車廂，點已放的車廂可以退回重排！',
  readyMessage = '排好三節車廂後，按「開車檢查！」',
  successMessage = '班車順序排得完全正確！準時出發！',
  wrongMisconception = 'order_reversed',
  solvedAction,
}: ThreeStepOrderProps) {
  const [slots, setSlots] = useState<[string | null, string | null, string | null]>([
    null,
    null,
    null,
  ]);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: idleMessage,
  });

  const placedIds = new Set(slots.filter((id): id is string => id !== null));
  const allFilled = slots.every((id) => id !== null);

  const handlePlaceItem = (itemId: string) => {
    if (solved || placedIds.has(itemId)) return;
    const nextEmptyIdx = slots.findIndex((s) => s === null);
    if (nextEmptyIdx === -1) return;
    const nextSlots: [string | null, string | null, string | null] = [...slots];
    nextSlots[nextEmptyIdx] = itemId;
    setSlots(nextSlots);
    if (feedback.tone === 'hint') {
      setFeedback({ tone: 'idle', message: readyMessage });
    }
  };

  const handleReturnSlot = (slotIdx: 0 | 1 | 2) => {
    if (solved || slots[slotIdx] === null) return;
    const nextSlots: [string | null, string | null, string | null] = [...slots];
    nextSlots[slotIdx] = null;
    setSlots(nextSlots);
    setFeedback({ tone: 'idle', message: '圖卡已退回，再試試看怎麼排順序！' });
  };

  const handleSubmit = () => {
    if (solved || !allFilled) return;
    const ordered = slots.map((id) => items.find((item) => item.id === id));
    const isCorrect = ordered.every((item, idx) => item?.orderIndex === idx);

    if (isCorrect) {
      setSolved(true);
      setFeedback({ tone: 'success', message: successMessage });
      onSolved();
    } else {
      onAttemptWrong(wrongMisconception);
      setFeedback({ tone: 'hint', message: wrongHint });
    }
  };

  return (
    <div
      className="flex-1 min-h-0 flex flex-col justify-between gap-1.5 xl:gap-2.5 max-w-[1360px] w-full mx-auto"
      data-testid="three-step-order-game"
    >
      <PromptHeading text={promptText} />

      {/* Top row: 3 shuffled event cards */}
      <div className="shrink-0 grid grid-cols-3 gap-2.5 xl:gap-3.5 max-w-6xl w-full mx-auto">
        {items.map((item) => {
          const isPlaced = placedIds.has(item.id);
          return (
            <button
              key={item.id}
              type="button"
              disabled={isPlaced || solved}
              onClick={() => handlePlaceItem(item.id)}
              data-testid={`order-card-${item.orderIndex}`}
              className={`min-w-[56px] min-h-[106px] xl:min-h-[126px] rounded-2xl border-2 px-2.5 py-1.5 xl:px-3 xl:py-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                isPlaced
                  ? 'bg-slate-100/80 border-dashed border-slate-300 opacity-40 cursor-not-allowed'
                  : 'bg-white border-amber-300 hover:border-orange-500 hover:bg-amber-50/60 shadow-sm'
              }`}
            >
              <div className="flex items-center justify-center scale-85 xl:scale-95">
                {item.visual}
              </div>
              <span className="text-[22px] xl:text-[26px] font-bold text-[#0F172A] leading-[1.24] text-center">
                <ZhuyinText text={item.label} className="leading-[1.24]" />
              </span>
            </button>
          );
        })}
      </div>

      {/* Middle row: 3 slots (1 -> 2 -> 3) */}
      <div className="flex-1 min-h-0 flex items-center justify-center max-w-6xl w-full mx-auto">
        <div className="w-full grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-1.5 xl:gap-2.5">
          {([0, 1, 2] as const).map((slotIdx) => {
            const placedId = slots[slotIdx];
            const placedItem = placedId ? items.find((i) => i.id === placedId) : null;
            return (
              <div key={slotIdx} className="contents">
                <button
                  type="button"
                  disabled={!placedItem || solved}
                  onClick={() => handleReturnSlot(slotIdx)}
                  data-testid={`order-slot-${slotIdx}`}
                  className={`min-w-[56px] min-h-[118px] xl:min-h-[144px] rounded-2xl border-2 px-2.5 py-1.5 xl:px-3 xl:py-2 flex flex-col items-center justify-center gap-1 transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                    solved
                      ? 'bg-emerald-50 border-emerald-500 shadow-md'
                      : placedItem
                        ? 'bg-sky-50 border-sky-400 hover:bg-sky-100/80 cursor-pointer shadow-sm'
                        : 'bg-white/75 border-dashed border-amber-400 cursor-default'
                  }`}
                >
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-200/90 px-2.5 py-0.5 text-[22px] xl:text-[24px] font-extrabold text-amber-950 leading-[1.2] whitespace-nowrap">
                    <span className="font-clock-num">{slotIdx + 1}</span>
                    <ZhuyinText text={slotUnitLabel} className="leading-[1.2]" />
                  </span>
                  {placedItem ? (
                    <>
                      <div className="flex items-center justify-center scale-75 xl:scale-90 -my-1">
                        {placedItem.visual}
                      </div>
                      <span className="text-[22px] xl:text-[24px] font-bold text-[#0F172A] leading-[1.24] text-center">
                        <ZhuyinText text={placedItem.label} className="leading-[1.24]" />
                      </span>
                    </>
                  ) : (
                    <span className="text-[22px] xl:text-[24px] text-slate-500 font-bold py-2 leading-[1.25]">
                      <ZhuyinText text="點上方放入" className="leading-[1.25]" />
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

      {/* Bottom row: submit (swaps in-place to solvedAction once solved) + gentle feedback */}
      <div className="shrink-0 max-w-6xl w-full mx-auto flex items-center gap-2.5">
        <div className="flex-1 min-w-0">
          <FeedbackBanner tone={feedback.tone} message={feedback.message} compact />
        </div>
        {solved && solvedAction ? (
          solvedAction
        ) : (
          <TouchButton
            variant="primary"
            disabled={!allFilled || solved}
            onClick={handleSubmit}
            className="px-5 text-[26px] xl:text-[28px] shrink-0 whitespace-nowrap"
            data-testid="order-submit-button"
          >
            <ZhuyinText text={submitLabel} className="leading-[1.2]" />
          </TouchButton>
        )}
      </div>
    </div>
  );
}
