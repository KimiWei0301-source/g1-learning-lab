import { useState } from 'react';
import {
  generateL03Stage3Round,
  type L03Stage3Question,
  type L03TrainCarOption,
} from '../engine/mandarinL03Engine';
import type { MandarinL03StageRunProps } from './Stage1WhistleReading';
import { TrainTunnelTrack } from '../components/TrainTunnelTrack';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';
import { FeedbackBanner } from '../../../components/layout/FeedbackBanner';
import { PromptHeading } from '../../../components/layout/PromptHeading';

const CAR_BUTTON_STYLE: Record<L03TrainCarOption['carColor'], string> = {
  sky: 'bg-sky-50 border-sky-400 text-sky-950 hover:bg-sky-100 hover:border-sky-500',
  amber: 'bg-amber-50 border-amber-400 text-amber-950 hover:bg-amber-100 hover:border-amber-500',
  emerald: 'bg-emerald-50 border-emerald-400 text-emerald-950 hover:bg-emerald-100 hover:border-emerald-500',
};

/**
 * Stage 3 【小火車掛車廂】
 * Signature dual-slot coupling mechanic (ZERO drag-and-drop):
 * Tap 2 of 3 phrase carriages below to couple onto Slot 1 & Slot 2 behind the locomotive,
 * tap any coupled slot to detach & swap, then tap 「小火車出發！」 to verify.
 */
export function Stage3TrainCarCoupling({
  roundKey,
  onProgressChange,
  onMisconception,
  onStageComplete,
}: MandarinL03StageRunProps) {
  const [questions] = useState<L03Stage3Question[]>(() => generateL03Stage3Round());
  const [qIndex, setQIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [slots, setSlots] = useState<[L03TrainCarOption | null, L03TrainCarOption | null]>([
    null,
    null,
  ]);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: '依序點下方 2 節車廂掛上軌道，掛滿後按「小火車出發！」',
  });

  const currentQ = questions[qIndex];
  const isLast = qIndex === questions.length - 1;
  const coupledIds = new Set(slots.filter((c): c is L03TrainCarOption => c !== null).map((c) => c.id));
  const bothFilled = slots[0] !== null && slots[1] !== null;

  const handleCoupleCar = (car: L03TrainCarOption) => {
    if (solved || coupledIds.has(car.id)) return;
    const emptyIdx = slots[0] === null ? 0 : slots[1] === null ? 1 : -1;
    if (emptyIdx === -1) return;
    const next: [L03TrainCarOption | null, L03TrainCarOption | null] = [...slots];
    next[emptyIdx] = car;
    setSlots(next);
    if (next[0] && next[1]) {
      setFeedback({
        tone: 'idle',
        message: '兩節車廂都掛好了！點「小火車出發！」試試看吧！',
      });
    } else if (feedback.tone === 'hint') {
      setFeedback({
        tone: 'idle',
        message: '再點一節車廂掛上，掛滿後按「小火車出發！」',
      });
    }
  };

  const handleDetachSlot = (slotIdx: 0 | 1) => {
    if (solved || slots[slotIdx] === null) return;
    const next: [L03TrainCarOption | null, L03TrainCarOption | null] = [...slots];
    next[slotIdx] = null;
    setSlots(next);
    setFeedback({
      tone: 'idle',
      message: '車廂已拆下，可以從下方換掛別的車廂喔！',
    });
  };

  const handleDepart = () => {
    if (solved || !slots[0] || !slots[1]) return;
    const firstOk = slots[0].role === 'first';
    const secondOk = slots[1].role === 'second';
    if (firstOk && secondOk) {
      setSolved(true);
      setFeedback({
        tone: 'success',
        message: currentQ.successNote,
      });
    } else {
      onMisconception('l03_train_phrase_order_mix');
      const isSwappedPair = slots[0].role === 'second' && slots[1].role === 'first';
      setFeedback({
        tone: 'hint',
        message: isSwappedPair ? currentQ.wrongOrderHint : currentQ.wrongDistractorHint,
      });
    }
  };

  const advance = () => {
    if (isLast) {
      onStageComplete();
      return;
    }
    const nextIdx = qIndex + 1;
    setQIndex(nextIdx);
    setSolved(false);
    setSlots([null, null]);
    setFeedback({
      tone: 'idle',
      message: '依序點下方 2 節車廂掛上軌道，掛滿後按「小火車出發！」',
    });
    onProgressChange(nextIdx + 1, questions.length);
  };

  return (
    <div
      key={roundKey}
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 xl:gap-3 max-w-[1360px] w-full mx-auto"
      data-testid="m1l3-stage-3-view"
      data-spec-id={currentQ.specId}
    >
      <PromptHeading text={currentQ.promptText} />

      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 xl:gap-4">
        <TrainTunnelTrack
          slots={slots}
          departed={solved}
          locked={solved}
          onDetachSlot={handleDetachSlot}
        />

        {/* 3 candidate phrase train carriages below the track */}
        <div className="grid grid-cols-3 gap-3.5 xl:gap-5 max-w-4xl w-full mx-auto">
          {currentQ.cars.map((car) => {
            const isCoupled = coupledIds.has(car.id);
            return (
              <button
                key={car.id}
                type="button"
                disabled={isCoupled || solved || bothFilled}
                onClick={() => handleCoupleCar(car)}
                data-testid={`train-car-${car.role}`}
                data-car-role={car.role}
                className={`relative min-w-[56px] min-h-[78px] xl:min-h-[92px] rounded-2xl border-3 px-3 py-2 flex flex-col items-center justify-center transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                  isCoupled
                    ? 'bg-slate-100/80 border-dashed border-slate-300 text-slate-400 opacity-45 cursor-not-allowed'
                    : bothFilled || solved
                      ? 'bg-white/75 border-slate-300 text-slate-500 cursor-not-allowed'
                      : `${CAR_BUTTON_STYLE[car.carColor]} shadow-sm cursor-pointer`
                }`}
              >
                <span className="text-[26px] xl:text-[32px] font-extrabold leading-[1.24]">
                  <ZhuyinText text={car.text} className="leading-[1.24]" />
                </span>
                {/* Decorative miniature train wheels along bottom */}
                <span className="mt-1 flex items-center gap-8" aria-hidden="true">
                  <span className="w-3.5 h-3.5 rounded-full bg-slate-700 border-2 border-amber-300 inline-block" />
                  <span className="w-3.5 h-3.5 rounded-full bg-slate-700 border-2 border-amber-300 inline-block" />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="shrink-0 flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <FeedbackBanner tone={feedback.tone} message={feedback.message} />
        </div>

        {!solved && (
          <TouchButton
            variant="primary"
            disabled={!bothFilled}
            onClick={handleDepart}
            className="px-5 text-[24px] xl:text-[28px] shrink-0 whitespace-nowrap"
            data-testid="train-depart-button"
          >
            <ZhuyinText text="小火車出發！" className="leading-[1.2]" />
          </TouchButton>
        )}

        {solved && (
          <TouchButton
            variant="primary"
            onClick={advance}
            className="px-5 text-[26px] xl:text-[28px] shrink-0 whitespace-nowrap"
            data-testid="next-question-button"
          >
            <ZhuyinText text={isLast ? '領取徽章！' : '下一題 ▶'} className="leading-[1.2]" />
          </TouchButton>
        )}
      </div>
    </div>
  );
}
