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
}

export interface SillyAssistantCard {
  id: string;
  neutralTag: string;
  statement: string;
  isSilly: boolean;
  misconceptionOnWrong: MisconceptionCode;
  wrongHint: string;
}

export interface SillyAssistantCourtProps {
  promptText: string;
  evidenceVisual: ReactNode;
  cards: readonly [SillyAssistantCard, SillyAssistantCard];
  onAttemptWrong: (misconception: MisconceptionCode) => void;
  onSolved: () => void;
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
}
