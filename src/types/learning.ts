export type SubjectId = 'math' | 'mandarin' | 'life';

export type ExtensionId = 'visual-atlas' | 'feynman-lab';

export type MisconceptionCode =
  | 'hand_swap'
  | 'half_next_hour'
  | 'half_read_as_six'
  | 'period_mismatch'
  | 'order_reversed';

export type UnitId = 'math-1a-unit09-clock';

export interface MisconceptionGuide {
  code: MisconceptionCode;
  studentErrorLabel: string;
  /** Child-facing gentle amber prompt (<= 30 Chinese chars, rendered via ZhuyinText) */
  childHint: string;
  /** Parent-facing plain text conversation tip (NO Zhuyin, NO IVS) */
  parentChatTip: string;
}

export interface StageDescriptor {
  stageNumber: 1 | 2 | 3 | 4 | 5;
  id: string;
  title: string;
  subtitle: string;
  badgeId: string;
  badgeName: string;
  questionCount: number;
}

export interface UnitManifest {
  id: string;
  subject: SubjectId;
  gradeLabel: string;
  publisherLabel: string;
  unitNumberLabel: string;
  title: string;
  themeTitle: string;
  available: boolean;
  stages: readonly StageDescriptor[];
}

export interface ExtensionManifest {
  id: ExtensionId;
  title: string;
  description: string;
  storageKey: string;
  available: boolean;
}
