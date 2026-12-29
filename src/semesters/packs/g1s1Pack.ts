/**
 * Active SemesterPack for Grade 1 Semester 1 (g1s1).
 * Pure read-only wrapper referencing existing Math U6-U9, Mandarin L1-L7,
 * dual-subject Visual Atlas, StarFox Feynman Lab, and Final Mock Exam registries.
 * ZERO React dependencies; ZERO modifications to existing engines or banks.
 */
import { UNIT_REGISTRY } from '../../registry/unitRegistry';
import { ALL_ATLAS_IDS } from '../../components/atlas/visualAtlasEngine';
import { ALL_FEYNMAN_IDS } from '../../components/feynman/feynmanEngine';
import { ALL_MANDARIN_ATLAS_IDS } from '../../components/mandarinAtlas/mandarinVisualAtlasEngine';
import { ALL_MANDARIN_FEYNMAN_IDS } from '../../components/mandarinFeynman/mandarinFeynmanEngine';
import type { SemesterPack } from '../types';

export const G1S1_MATH_UNIT_IDS: readonly string[] = UNIT_REGISTRY.filter(
  (unit) => unit.subject === 'math',
).map((unit) => unit.id);

export const G1S1_MANDARIN_UNIT_IDS: readonly string[] = UNIT_REGISTRY.filter(
  (unit) => unit.subject === 'mandarin',
).map((unit) => unit.id);

export const G1S1_TOTAL_BADGES: number = UNIT_REGISTRY.reduce(
  (sum, unit) => sum + unit.stages.length,
  0,
);

export const G1S1_PACK: SemesterPack = {
  id: 'g1s1',
  grade: 1,
  term: 1,
  shortLabel: '一上',
  fullLabel: '一年級上學期',
  status: 'active',
  bopomofoPolicy: 'always',
  subjects: [
    {
      id: 'math',
      label: '數學',
      publisher: '南一版',
      enabled: true,
      unitIds: G1S1_MATH_UNIT_IDS,
      atlasCount: ALL_ATLAS_IDS.length,
      feynmanCount: ALL_FEYNMAN_IDS.length,
      mockExamEnabled: true,
    },
    {
      id: 'mandarin',
      label: '國語',
      publisher: '翰林版',
      enabled: true,
      unitIds: G1S1_MANDARIN_UNIT_IDS,
      atlasCount: ALL_MANDARIN_ATLAS_IDS.length,
      feynmanCount: ALL_MANDARIN_FEYNMAN_IDS.length,
      mockExamEnabled: true,
    },
    {
      id: 'life',
      label: '生活',
      publisher: '預留',
      enabled: false,
      unitIds: [],
      atlasCount: 0,
      feynmanCount: 0,
      mockExamEnabled: false,
    },
  ],
  summaryBadges: ['數學＋國語', `${G1S1_TOTAL_BADGES} 徽章`, '雙科模擬考'],
  cardTagline: '雙科模擬考',
  previewMessage: '已開放數學 5 館、國語 7 課與雙科模擬考，全程附注音！',
} as const;
