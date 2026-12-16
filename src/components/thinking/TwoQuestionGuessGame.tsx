import { useState } from 'react';
import type { TwoQuestionGuessProps } from '../../types/thinking';
import { ZhuyinText } from '../zhuyin/ZhuyinText';
import { TouchButton } from '../layout/TouchButton';
import { FeedbackBanner } from '../layout/FeedbackBanner';

/**
 * Shared Grade-1 Thinking Game 1: 【2 問猜猜看】
 * Data-driven across subjects (Math / Mandarin / Life).
 * Players ask 2 yes/no questions; eliminated candidates dim automatically until 1 unique target remains.
 */
export function TwoQuestionGuessGame<T>({
  promptText,
  candidates,
  targetId,
  questions,
  renderCandidate,
  wrongChoiceHint,
  askFirstHint,
  onAttemptWrong,
  onSolved,
  idleMessage = '先點下方兩張問題卡問站長，再選出對的列車！',
  yesFollowupMessage = '站長說「是喔！」再點另一張問題卡吧！',
  noFollowupMessage = '站長說「不是喔！」再點另一張問題卡吧！',
  readyToPickMessage = '兩題都問完了！請點亮著的那班列車！',
  successMessage = '太棒了！你用兩題就找到準點列車！',
  wrongMisconception = 'hand_swap',
}: TwoQuestionGuessProps<T>) {
  const [askedIds, setAskedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: idleMessage,
  });
  const [solved, setSolved] = useState(false);

  const targetCandidate = candidates.find((c) => c.id === targetId);

  const isEliminated = (candidateData: T): boolean => {
    if (!targetCandidate) return false;
    return askedIds.some((qId) => {
      const q = questions.find((item) => item.id === qId);
      if (!q) return false;
      return q.predicate(candidateData) !== q.predicate(targetCandidate.data);
    });
  };

  const handleAsk = (qId: string) => {
    if (solved || askedIds.includes(qId) || !targetCandidate) return;
    const nextAsked = [...askedIds, qId];
    setAskedIds(nextAsked);

    const q = questions.find((item) => item.id === qId);
    if (!q) return;
    const answerIsYes = q.predicate(targetCandidate.data);
    if (nextAsked.length < 2) {
      setFeedback({
        tone: 'idle',
        message: answerIsYes ? yesFollowupMessage : noFollowupMessage,
      });
    } else {
      setFeedback({
        tone: 'idle',
        message: readyToPickMessage,
      });
    }
  };

  const handleSelectCandidate = (candidateId: string) => {
    if (solved) return;
    if (askedIds.length < 2) {
      setFeedback({ tone: 'hint', message: askFirstHint });
      return;
    }

    if (candidateId === targetId) {
      setSolved(true);
      setFeedback({ tone: 'success', message: successMessage });
      onSolved();
    } else {
      onAttemptWrong(wrongMisconception);
      setFeedback({ tone: 'hint', message: wrongChoiceHint });
    }
  };

  return (
    <div
      className="flex-1 min-h-0 flex flex-col justify-between gap-2.5"
      data-testid="two-question-guess-game"
    >
      <div className="shrink-0 text-center">
        <p className="text-xl lg:text-2xl font-bold text-slate-900">
          <ZhuyinText text={promptText} />
        </p>
      </div>

      {/* 2 yes/no question cards */}
      <div className="shrink-0 grid grid-cols-2 gap-3 max-w-4xl w-full mx-auto">
        {questions.map((q, idx) => {
          const asked = askedIds.includes(q.id);
          const answerYes = targetCandidate ? q.predicate(targetCandidate.data) : false;
          return (
            <TouchButton
              key={q.id}
              variant={asked ? 'amber' : 'secondary'}
              onClick={() => handleAsk(q.id)}
              disabled={asked || solved}
              className="w-full justify-between px-4 py-2.5 text-base lg:text-lg"
              data-testid={`two-q-ask-${idx}`}
            >
              <span className="flex items-center gap-2 text-left">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/90 text-sky-800 text-sm font-extrabold font-clock-num">
                  {idx + 1}
                </span>
                <ZhuyinText text={q.questionText} />
              </span>
              {asked && (
                <span
                  data-testid={`two-q-answer-${idx}`}
                  className="shrink-0 rounded-xl bg-white px-2.5 py-0.5 text-sm lg:text-base font-extrabold text-amber-900 border border-amber-400"
                >
                  <ZhuyinText text={answerYes ? '是喔！' : '不是喔！'} />
                </span>
              )}
            </TouchButton>
          );
        })}
      </div>

      {/* 4 candidate train clock cards */}
      <div className="flex-1 min-h-0 grid grid-cols-4 gap-3 max-w-5xl w-full mx-auto items-stretch">
        {candidates.map((cand) => {
          const eliminated = isEliminated(cand.data);
          const isWinner = solved && cand.id === targetId;
          return (
            <button
              key={cand.id}
              type="button"
              disabled={eliminated || solved}
              onClick={() => handleSelectCandidate(cand.id)}
              data-testid={`two-q-candidate-${cand.id}`}
              data-eliminated={eliminated ? 'true' : 'false'}
              className={`min-w-[56px] min-h-[56px] rounded-2xl border-2 p-2.5 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                isWinner
                  ? 'bg-emerald-50 border-emerald-500 ring-4 ring-emerald-200 shadow-md scale-[1.02]'
                  : eliminated
                    ? 'bg-slate-200/70 border-slate-300 opacity-35 grayscale cursor-not-allowed'
                    : 'bg-white border-amber-300 hover:border-orange-500 hover:bg-amber-50/70 shadow-sm'
              }`}
            >
              {renderCandidate(cand, eliminated)}
              <span className="text-sm lg:text-base font-bold text-slate-800">
                <ZhuyinText text={cand.label} />
              </span>
            </button>
          );
        })}
      </div>

      <div className="shrink-0 max-w-4xl w-full mx-auto">
        <FeedbackBanner tone={feedback.tone} message={feedback.message} />
      </div>
    </div>
  );
}
