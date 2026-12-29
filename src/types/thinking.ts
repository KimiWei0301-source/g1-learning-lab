import type { ReactNode } from 'react';
import type { MisconceptionCode } from './learning';

export interface TwoQuestionCandidate<T> {
  id: string;
  data: T;
  label: string;
}

export interface TwoQuestionPrompt<T> {
  id: string;
  questionText: string;
  predicate: (item: T) => boolean;
}

export interface TwoQuestionGuessProps<T> {
  promptText: string;
  candidates: readonly TwoQuestionCandidate<T>[];
  targetId: string;
  questions: readonly [TwoQuestionPrompt<T>, TwoQuestionPrompt<T>];
  renderCandidate: (candidate: TwoQuestionCandidate<T>, eliminated: boolean) => ReactNode;
  wrongChoiceHint: string;
  askFirstHint: string;
  onAttemptWrong: (misconception: MisconceptionCode) => void;
  onSolved: () => void;
  /** Optional unit-themed feedback overrides (defaults preserve Unit 9 behavior) */
  idleMessage?: string;
  yesFollowupMessage?: string;
  noFollowupMessage?: string;
  readyToPickMessage?: string;
  successMessage?: string;
  wrongMisconception?: MisconceptionCode;
  /** Optional in-place next-step action rendered in the bottom bar once solved */
  solvedAction?: ReactNode;
}

export interface SillyAssistantCard {
  id: string;
  neutralTag: string;
  statement: string;
  isSilly: boolean;
  misconceptionOnWrong: MisconceptionCode;
  wrongHint: string;
  /** Optional target Hanzi characters rendered in plain font (.font-parent-plain) to prevent Zhuyin spoilers */
  plainTargetChars?: readonly string[];
}

export interface SillyAssistantCourtProps {
  promptText: string;
  evidenceVisual: ReactNode;
  cards: readonly [SillyAssistantCard, SillyAssistantCard];
  onAttemptWrong: (misconception: MisconceptionCode) => void;
  onSolved: () => void;
  /** Default 'pick-silly' preserves all existing 11 units; 'pick-truthful' selects the correct rebuttal card */
  selectionMode?: 'pick-silly' | 'pick-truthful';
  idleMessage?: string;
  successMessage?: string;
  /** Optional in-place next-step action rendered in the bottom bar once solved */
  solvedAction?: ReactNode;
}

export interface ThreeStepOrderItem {
  id: string;
  orderIndex: 0 | 1 | 2;
  label: string;
  visual: ReactNode;
}

export interface ThreeStepOrderProps {
  promptText: string;
  /** Pre-shuffled with derangement guarantee (initial order !== [0, 1, 2]) */
  items: readonly [ThreeStepOrderItem, ThreeStepOrderItem, ThreeStepOrderItem];
  submitLabel: string;
  wrongHint: string;
  onAttemptWrong: (misconception: MisconceptionCode) => void;
  onSolved: () => void;
  /** Optional unit-themed label & misconception overrides (defaults preserve Unit 9 behavior) */
  slotUnitLabel?: string;
  idleMessage?: string;
  readyMessage?: string;
  successMessage?: string;
  wrongMisconception?: MisconceptionCode;
  /** Optional in-place next-step action rendered in the bottom bar once solved */
  solvedAction?: ReactNode;
}
