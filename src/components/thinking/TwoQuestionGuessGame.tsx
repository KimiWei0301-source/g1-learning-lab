import { useState } from 'react';
import type { TwoQuestionGuessProps } from '../../types/thinking';
import { ZhuyinText } from '../zhuyin/ZhuyinText';
import { PromptHeading } from '../layout/PromptHeading';
import { CONFIRM_SELECT_PROMPT, ConfirmAnswerBar } from '../shared/ConfirmAnswerBar';

/**
 * Shared Grade-1 Thinking Game 1: 【2 問猜猜看】
 * Data-driven across subjects (Math / Mandarin / Life).
 * Players ask 2 yes/no questions; both clue results stay clearly visible at the top while all
 * 4 candidate cards remain identically bright and clickable so children deduce the answer themselves.
 * Candidate selection uses Select-Then-Confirm (pre-select -> press 「確認答案」 to grade).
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
  readyToPickMessage = '兩題都問完了！對照線索選出對的列車！',
  successMessage = '太棒了！你用兩題就找到準點列車！',
  wrongMisconception = 'hand_swap',
  solvedAction,
}: TwoQuestionGuessProps<T>) {
  const [askedIds, setAskedIds] = useState<string[]>([]);
  const [pendingCandidateId, setPendingCandidateId] = useState<string | null>(null);
  const [lastWrongId, setLastWrongId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'idle' | 'hint' | 'success'; message: string }>({
    tone: 'idle',
    message: idleMessage,
  });
  const [solved, setSolved] = useState(false);

  const targetCandidate = candidates.find((c) => c.id === targetId);

  const buildWrongChoiceMessage = (candidateId: string): string => {
    const clickedCandidate = candidates.find((c) => c.id === candidateId);
    if (!clickedCandidate || !targetCandidate) {
      return wrongChoiceHint;
    }

    const mismatchedIndices = questions
      .map((q, idx) =>
        q.predicate(clickedCandidate.data) !== q.predicate(targetCandidate.data) ? idx + 1 : null,
      )
      .filter((n): n is number => n !== null);

    if (mismatchedIndices.length === 1) {
      return `這張不符合第 ${mismatchedIndices[0]} 題線索！${wrongChoiceHint}`;
    }
    if (mismatchedIndices.length >= 2) {
      return `這張兩題線索都不符合！${wrongChoiceHint}`;
    }
    return wrongChoiceHint;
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
    if (candidateId === lastWrongId) return;

    setPendingCandidateId(candidateId);
    setLastWrongId(null);
    setFeedback({ tone: 'idle', message: CONFIRM_SELECT_PROMPT });
  };

  const handleConfirm = () => {
    if (solved || askedIds.length < 2 || !pendingCandidateId) return;

    if (pendingCandidateId === targetId) {
      setSolved(true);
      setLastWrongId(null);
      setPendingCandidateId(null);
      setFeedback({ tone: 'success', message: successMessage });
      onSolved();
    } else {
      const wrongId = pendingCandidateId;
      setLastWrongId(wrongId);
      setPendingCandidateId(null);
      onAttemptWrong(wrongMisconception);
      setFeedback({ tone: 'hint', message: buildWrongChoiceMessage(wrongId) });
    }
  };

  return (
    <div
      className="flex-1 min-h-0 flex flex-col justify-between gap-2 max-w-[1360px] w-full mx-auto"
      data-testid="two-question-guess-game"
    >
      <PromptHeading text={promptText} />

      {/* 2 yes/no question clue cards — remain at 100% opacity after asking for clear comparison */}
      <div className="shrink-0 grid grid-cols-2 gap-2.5 xl:gap-3.5 max-w-6xl w-full mx-auto">
        {questions.map((q, idx) => {
          const asked = askedIds.includes(q.id);
          const answerYes = targetCandidate ? q.predicate(targetCandidate.data) : false;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => handleAsk(q.id)}
              disabled={asked || solved}
              data-testid={`two-q-ask-${idx}`}
              data-asked={asked ? 'true' : 'false'}
              className={`min-w-[56px] min-h-[56px] w-full inline-flex items-center justify-between gap-2 rounded-2xl border-2 px-3.5 py-2 text-[22px] xl:text-[26px] font-bold leading-[1.28] transition-all select-none focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 opacity-100 ${
                asked
                  ? 'bg-amber-100 text-amber-950 border-amber-400 shadow-sm cursor-default'
                  : solved
                    ? 'bg-sky-600/80 text-white border-sky-700 shadow-sm cursor-default'
                    : 'bg-sky-600 hover:bg-sky-700 active:scale-[0.98] text-white border-sky-700 shadow-md cursor-pointer'
              }`}
            >
              <span className="flex items-center gap-2 text-left">
                <span
                  className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[20px] font-extrabold font-clock-num ${
                    asked ? 'bg-amber-500 text-white shadow-xs' : 'bg-white/90 text-sky-800'
                  }`}
                >
                  {idx + 1}
                </span>
                <ZhuyinText text={q.questionText} className="leading-[1.25]" />
              </span>
              {asked && (
                <span
                  data-testid={`two-q-answer-${idx}`}
                  className={`shrink-0 rounded-xl px-2.5 py-0.5 text-[22px] xl:text-[24px] font-extrabold border-2 whitespace-nowrap ${
                    answerYes
                      ? 'bg-emerald-50 text-emerald-950 border-emerald-500'
                      : 'bg-white text-amber-950 border-amber-500'
                  }`}
                >
                  <ZhuyinText text={answerYes ? '是喔！' : '不是喔！'} className="leading-[1.2]" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 4 candidate cards — never auto-eliminate, dim, or disable based on asked clues (PR #9) */}
      <div className="flex-1 min-h-0 grid grid-cols-4 gap-2.5 xl:gap-3.5 max-w-6xl w-full mx-auto items-stretch">
        {candidates.map((cand) => {
          const isWinner = solved && cand.id === targetId;
          const isSelected = !solved && pendingCandidateId === cand.id;
          const isLastWrong = !solved && lastWrongId === cand.id;
          return (
            <button
              key={cand.id}
              type="button"
              disabled={solved}
              aria-pressed={isSelected}
              onClick={() => handleSelectCandidate(cand.id)}
              data-testid={`two-q-candidate-${cand.id}`}
              data-correct={cand.id === targetId ? 'true' : 'false'}
              data-selected={isSelected ? 'true' : 'false'}
              className={`min-w-[56px] min-h-[56px] rounded-2xl border-2 p-2 xl:p-3 flex flex-col items-center justify-center gap-1.5 transition-all opacity-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                isWinner
                  ? 'bg-emerald-50 border-emerald-500 ring-4 ring-emerald-200 shadow-md scale-[1.02] cursor-default'
                  : isSelected
                    ? 'bg-indigo-50 border-indigo-600 ring-4 ring-indigo-200 shadow-md cursor-pointer'
                    : isLastWrong
                      ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-200 shadow-sm cursor-pointer'
                      : solved
                        ? 'bg-white border-amber-300 shadow-sm cursor-default'
                        : 'bg-white border-amber-300 hover:border-orange-500 hover:bg-amber-50/70 shadow-sm cursor-pointer'
              }`}
            >
              {renderCandidate(cand, false)}
              <span className="text-[22px] xl:text-[26px] font-bold text-[#0F172A] leading-[1.24]">
                <ZhuyinText text={cand.label} className="leading-[1.24]" />
              </span>
            </button>
          );
        })}
      </div>

      <ConfirmAnswerBar
        className="max-w-6xl mx-auto"
        feedback={feedback}
        canConfirm={askedIds.length >= 2 && Boolean(pendingCandidateId)}
        solved={solved}
        onConfirm={handleConfirm}
        nextAction={solvedAction}
      />
    </div>
  );
}
