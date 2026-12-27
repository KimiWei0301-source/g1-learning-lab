/**
 * Pure TypeScript type contracts for the pluggable G1–G3 SemesterPack architecture (g1s1–g3s2).
 * ZERO React dependencies.
 */

export type SemesterId = 'g1s1' | 'g1s2' | 'g2s1' | 'g2s2' | 'g3s1' | 'g3s2';

export type SubjectId = 'math' | 'mandarin' | 'life' | 'science' | 'social' | 'english';

export type BopomofoPolicy = 'always' | 'toggleable';

export type SemesterStatus = 'active' | 'coming-soon';

export type SemesterStorageSlot =
  | 'progress'
  | 'mathAtlas'
  | 'mathFeynman'
  | 'recentPool'
  | 'mandarinAtlas'
  | 'mandarinFeynman'
  | 'mockExam';

export interface SemesterSubjectConfig {
  readonly id: SubjectId;
  readonly label: string;
  readonly publisher: string;
  readonly enabled: boolean;
  readonly unitIds: readonly string[];
  readonly atlasCount: number;
  readonly feynmanCount: number;
  readonly mockExamEnabled: boolean;
}

export interface SemesterPack {
  readonly id: SemesterId;
  readonly grade: 1 | 2 | 3;
  readonly term: 1 | 2;
  readonly shortLabel: string;
  readonly fullLabel: string;
  readonly status: SemesterStatus;
  readonly bopomofoPolicy: BopomofoPolicy;
  readonly subjects: readonly SemesterSubjectConfig[];
  readonly summaryBadges: readonly string[];
  readonly cardTagline: string;
  readonly previewMessage: string;
}
