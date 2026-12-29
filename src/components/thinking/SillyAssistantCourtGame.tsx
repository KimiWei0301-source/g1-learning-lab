import { useState } from 'react';
import type { SillyAssistantCourtProps } from '../../types/thinking';
import { AntiSpoilerZhuyinText, ZhuyinText } from '../zhuyin/ZhuyinText';
import { FeedbackBanner } from '../layout/FeedbackBanner';
import { PromptHeading } from '../layout/PromptHeading';

/**
 * Shared Grade-1 Thinking Game 2: 【迷糊小助手抓錯】
 * Shows 1 piece of visual evidence + 2 completely neutral cards (no color spoilers).
 * Child taps the card that made a mistake (2-choice).
 */
export function SillyAssistantCourtGame({
  promptText,
  evidenceVisual,
  cards,
  onAttemptWrong,
  onSolved,
  selectionMode = 'pick-silly',
  idleMessage = '看看時鐘，點出說錯的那張廣播牌！',
  successMessage = '抓到迷糊小助手了！你看得真仔細！',
}: SillyAssistantCourtProps) {
  const [selectedWrongId, setSelectedWrongId] = useState<string | null>(null);
  const [solvedId, setSolvedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: idleMessage,
  });

  const isTargetCard = (card: SillyAssistantCourtProps['cards'][number]): boolean =>
    selectionMode === 'pick-truthful' ? !card.isSilly : card.isSilly;

  const handleChoose = (cardId: string) => {
    if (solvedId) return;
    const card = cards.find((c) => c.id === cardId);
    if (!card) return;

    if (isTargetCard(card)) {
      setSolvedId(card.id);
      setSelectedWrongId(null);
      setFeedback({ tone: 'success', message: successMessage });
      onSolved();
    } else {
      setSelectedWrongId(card.id);
      onAttemptWrong(card.misconceptionOnWrong);
      setFeedback({ tone: 'hint', message: card.wrongHint });
    }
  };

  return (
    <div
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 max-w-[1360px] w-full mx-auto"
      data-testid="silly-assistant-court-game"
    >
      <PromptHeading text={promptText} />

      <div className="flex-1 min-h-0 grid grid-cols-12 gap-4 max-w-6xl w-full mx-auto items-center">
        {/* Visual evidence */}
        <div className="col-span-5 h-full flex items-center justify-center">
          <div className="rounded-3xl bg-white/90 border-2 border-amber-300 shadow-sm p-2.5 xl:p-3 flex items-center justify-center max-h-full w-full">
            {evidenceVisual}
          </div>
        </div>

        {/* 2 completely neutral broadcast cards */}
        <div className="col-span-7 flex flex-col gap-3 justify-center">
          {cards.map((card) => {
            const isSolvedCard = solvedId === card.id;
            const isPickedWrong = selectedWrongId === card.id;
            const isCorrectChoice = isTargetCard(card);
            return (
              <button
                key={card.id}
                type="button"
                disabled={Boolean(solvedId)}
                onClick={() => handleChoose(card.id)}
                data-testid={`silly-card-${card.id}`}
                data-is-silly={card.isSilly ? 'true' : 'false'}
                data-correct={isCorrectChoice ? 'true' : 'false'}
                className={`min-w-[56px] min-h-[104px] w-full rounded-2xl border-2 px-4 py-3 xl:px-5 xl:py-4 text-left flex flex-col justify-center gap-1.5 transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                  isSolvedCard
                    ? 'bg-emerald-50 border-emerald-500 ring-4 ring-emerald-200 shadow-md'
                    : isPickedWrong
                      ? 'bg-amber-50 border-amber-400 shadow-sm'
                      : 'bg-white border-slate-300 hover:border-orange-400 hover:bg-amber-50/50 shadow-sm'
                }`}
              >
                <span className="inline-flex self-start items-center rounded-xl bg-slate-100 border border-slate-300 px-3 py-0.5 text-[22px] xl:text-[24px] font-bold text-[#0F172A] leading-[1.2]">
                  <ZhuyinText text={card.neutralTag} className="leading-[1.2]" />
                </span>
                <span className="text-[26px] xl:text-[28px] font-bold text-[#0F172A] leading-[1.28]">
                  {card.plainTargetChars && card.plainTargetChars.length > 0 ? (
                    <AntiSpoilerZhuyinText
                      text={card.statement}
                      plainChars={card.plainTargetChars}
                      className="leading-[1.28]"
                    />
                  ) : (
                    <ZhuyinText text={card.statement} className="leading-[1.28]" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="shrink-0 max-w-6xl w-full mx-auto">
        <FeedbackBanner tone={feedback.tone} message={feedback.message} />
      </div>
    </div>
  );
}
