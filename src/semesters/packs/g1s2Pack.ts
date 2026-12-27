/**
 * Plug-and-play slot for Grade 1 Semester 2 (g1s2).
 * Currently marked 'coming-soon'; when G1S2 units are added later, populate unitIds
 * and flip status to 'active' to enable seamlessly without touching the shell.
 * ZERO React dependencies.
 */
import type { SemesterPack } from '../types';

export const G1S2_PACK: SemesterPack = {
  id: 'g1s2',
  grade: 1,
  term: 2,
  shortLabel: '一下',
  fullLabel: '一年級下學期',
  status: 'coming-soon',
  bopomofoPolicy: 'always',
  subjects: [
    {
      id: 'math',
      label: '數學',
      publisher: '南一一下',
      enabled: false,
      unitIds: [],
      atlasCount: 0,
      feynmanCount: 0,
      mockExamEnabled: false,
    },
    {
      id: 'mandarin',
      label: '國語',
      publisher: '翰林一下',
      enabled: false,
      unitIds: [],
      atlasCount: 0,
      feynmanCount: 0,
      mockExamEnabled: false,
    },
    {
      id: 'life',
      label: '生活',
      publisher: '一下',
      enabled: false,
      unitIds: [],
      atlasCount: 0,
      feynmanCount: 0,
      mockExamEnabled: false,
    },
  ],
  summaryBadges: ['數學', '國語', '生活'],
  cardTagline: '下學期籌備中',
  previewMessage: '預計：南一數學、翰林國語、生活，全程附注音，敬請期待！',
} as const;
