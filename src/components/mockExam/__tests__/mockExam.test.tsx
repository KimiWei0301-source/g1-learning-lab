import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../../App';
import { ALL_ATLAS_IDS } from '../../atlas/visualAtlasEngine';
import { ALL_FEYNMAN_IDS } from '../../feynman/feynmanEngine';
import { ALL_MANDARIN_ATLAS_IDS } from '../../mandarinAtlas/mandarinVisualAtlasEngine';
import { ALL_MANDARIN_FEYNMAN_IDS } from '../../mandarinFeynman/mandarinFeynmanEngine';
import {
  MATH_MOCK_BANK,
  MATH_MOCK_BUCKETS,
  type MathMockUnitId,
} from '../mathMockBank';
import {
  MANDARIN_MOCK_BANK,
  MANDARIN_MOCK_BUCKETS,
  type MandarinMockUnitId,
} from '../mandarinMockBank';
import {
  MOCK_EXAM_QUESTION_COUNT,
  evaluateMockExam,
  formatElapsedTimer,
  generateMockExamPaper,
  getMockBucketLabel,
  preResolveMockExamIvs,
  shuffleMockOptions,
  type MockExamPaper,
} from '../mockExamEngine';
import {
  MOCK_EXAM_SCHEMA_VERSION,
  MOCK_EXAM_STORAGE_KEY,
  clearMockExamProgress,
  loadMockExamProgress,
  recordMockExamAttempt,
} from '../mockExamStorage';
import { MockExamMiniVisual, MockExamTrophySvg } from '../MockExamMiniVisual';
import { PROGRESS_STORAGE_KEY } from '../../../storage/progressStorage';
import { VISUAL_ATLAS_STORAGE_KEY } from '../../../storage/visualAtlasStorage';
import { FEYNMAN_STORAGE_KEY } from '../../../storage/feynmanStorage';
import {
  RECENT_POOL_STORAGE_KEY,
  clearRecentPool,
} from '../../../utils/recentQuestionPool';
import { MANDARIN_VISUAL_ATLAS_STORAGE_KEY } from '../../mandarinAtlas/mandarinVisualAtlasStorage';
import { MANDARIN_FEYNMAN_STORAGE_KEY } from '../../mandarinFeynman/mandarinFeynmanStorage';
import { countChineseChars } from '../../zhuyin/polyphoneDict';

const FORBIDDEN_MATH_TERMS = [
  '圓柱',
  '角柱',
  '角錐',
  '圓錐',
  '直角',
  '銳角',
  '鈍角',
  '周長',
  '面積',
  '平行',
  '對稱軸',
  '梯形',
  '菱形',
  '直徑',
  '半徑',
  '圓心',
  '幾時幾分',
];

const FORBIDDEN_MANDARIN_TERMS = [
  '動詞',
  '副詞',
  '名詞',
  '形容詞',
  '助詞',
  '連詞',
  '譬喻',
  '擬人',
  '類疊',
  '排比',
  '回文',
  '疊字',
  '聲母',
  '韻母',
  '前鼻',
  '後鼻',
  '倒敘',
  '複句',
  '多音字',
  '量詞',
  '疑問詞',
  '設問',
  '修辭',
  '代詞',
  '對偶',
  '語氣助詞',
  '狀聲詞',
  '亮著的',
];

const VALID_MATH_UNIT_IDS = new Set<MathMockUnitId>([
  'math-1a-unit06-addition',
  'math-1a-unit07-shapes',
  'math-1a-unit08-subtraction',
  'math-1a-unit09-clock',
]);

const VALID_MANDARIN_UNIT_IDS = new Set<MandarinMockUnitId>([
  'mandarin-1a-lesson01-walk',
  'mandarin-1a-lesson02-wind',
  'mandarin-1a-lesson03-train',
  'mandarin-1a-lesson04-ask',
  'mandarin-1a-lesson05-slide',
  'mandarin-1a-lesson06-swing',
  'mandarin-1a-lesson07-echo',
]);

function makeSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

describe('Grade-1 Final Mock Exam & Post-Exam Diagnosis (Math 24Q + Mandarin 28Q, Strict Subject Isolation & 7-Key Isolation)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearRecentPool();
  });

  it('validates all 52 questions (Math 24Q U6-U9 + Mandarin 28Q L1-L7): <=30 Hanzi, 3 mutually exclusive options, zero out-of-scope terms, valid same-subject portals, and 14-question Mandarin anti-spoiler', () => {
    expect(MATH_MOCK_BANK).toHaveLength(24);
    expect(MANDARIN_MOCK_BANK).toHaveLength(28);
    expect(MATH_MOCK_BANK.length + MANDARIN_MOCK_BANK.length).toBe(52);

    const mathAtlasSet = new Set<string>(ALL_ATLAS_IDS);
    const mathFeynmanSet = new Set<string>(ALL_FEYNMAN_IDS);
    const mandarinAtlasSet = new Set<string>(ALL_MANDARIN_ATLAS_IDS);
    const mandarinFeynmanSet = new Set<string>(ALL_MANDARIN_FEYNMAN_IDS);

    const seenIds = new Set<string>();

    // Math 24Q (6 per unit U6-U9)
    const mathBucketCounts: Record<string, number> = {};
    for (const q of MATH_MOCK_BANK) {
      expect(seenIds.has(q.id), `Duplicate ID ${q.id}`).toBe(false);
      seenIds.add(q.id);
      expect(q.subject).toBe('math');
      expect(VALID_MATH_UNIT_IDS.has(q.unitId)).toBe(true);
      expect(mathAtlasSet.has(q.atlasId)).toBe(true);
      expect(mathFeynmanSet.has(q.feynmanId)).toBe(true);
      mathBucketCounts[q.bucketKey] = (mathBucketCounts[q.bucketKey] ?? 0) + 1;

      expect(countChineseChars(q.prompt), `Prompt >30 Hanzi: ${q.prompt}`).toBeLessThanOrEqual(30);
      expect(
        countChineseChars(q.gentleReminder),
        `Reminder >30 Hanzi: ${q.gentleReminder}`,
      ).toBeLessThanOrEqual(30);

      expect(q.options).toHaveLength(3);
      expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
      expect(new Set(q.options.map((o) => o.label)).size).toBe(3);

      const combined = [q.prompt, q.gentleReminder, ...q.options.map((o) => o.label)].join(' ');
      expect(combined).not.toContain('❌');
      for (const term of FORBIDDEN_MATH_TERMS) {
        expect(combined, `Forbidden math term "${term}" in ${q.id}`).not.toContain(term);
      }
    }
    expect(mathBucketCounts).toEqual({ u6: 6, u7: 6, u8: 6, u9: 6 });

    // Mandarin 28Q (7 per bucket, 4 per lesson L1-L7)
    const mandarinBucketCounts: Record<string, number> = {};
    const mandarinLessonCounts: Record<string, number> = {};
    for (const q of MANDARIN_MOCK_BANK) {
      expect(seenIds.has(q.id), `Duplicate ID ${q.id}`).toBe(false);
      seenIds.add(q.id);
      expect(q.subject).toBe('mandarin');
      expect(VALID_MANDARIN_UNIT_IDS.has(q.unitId)).toBe(true);
      expect(mandarinAtlasSet.has(q.atlasId)).toBe(true);
      expect(mandarinFeynmanSet.has(q.feynmanId)).toBe(true);
      mandarinBucketCounts[q.bucketKey] = (mandarinBucketCounts[q.bucketKey] ?? 0) + 1;
      mandarinLessonCounts[q.unitId] = (mandarinLessonCounts[q.unitId] ?? 0) + 1;

      expect(countChineseChars(q.prompt), `Prompt >30 Hanzi: ${q.prompt}`).toBeLessThanOrEqual(30);
      expect(
        countChineseChars(q.gentleReminder),
        `Reminder >30 Hanzi: ${q.gentleReminder}`,
      ).toBeLessThanOrEqual(30);

      expect(q.options).toHaveLength(3);
      expect(q.options.filter((o) => o.isCorrect)).toHaveLength(1);
      expect(new Set(q.options.map((o) => o.label)).size).toBe(3);

      const correctOpt = q.options.find((o) => o.isCorrect)!;

      if (q.bucketKey === 'tones') {
        expect(q.plainTargetChars.length).toBeGreaterThanOrEqual(1);
        expect(q.plainOptions).toBe(false);
        // Zero Bopomofo answer spoiler in prompt
        expect(q.prompt).not.toContain(correctOpt.label);
      } else if (q.bucketKey === 'forms') {
        expect(q.plainTargetChars.length).toBeGreaterThanOrEqual(1);
        expect(q.plainOptions).toBe(true);
        // Zero target answer Hanzi spoiler in prompt
        expect(q.prompt).not.toContain(correctOpt.label);
      } else {
        expect(q.plainOptions).toBe(false);
      }

      const combined = [q.prompt, q.gentleReminder, ...q.options.map((o) => o.label)].join(' ');
      expect(combined).not.toContain('❌');
      for (const term of FORBIDDEN_MANDARIN_TERMS) {
        expect(combined, `Forbidden mandarin term "${term}" in ${q.id}`).not.toContain(term);
      }
    }
    expect(mandarinBucketCounts).toEqual({ tones: 7, forms: 7, reading: 7, sentences: 7 });
    expect(Object.keys(mandarinLessonCounts)).toHaveLength(7);
    for (const lessonCount of Object.values(mandarinLessonCounts)) {
      expect(lessonCount).toBe(4);
    }
  });

  it('draws strictly single-subject balanced 2+2+2+2 papers with 0% overlap across 3 consecutive exams and passes 100-round stress test', () => {
    for (const subject of ['math', 'mandarin'] as const) {
      clearRecentPool();
      const rng = makeSeededRng(subject === 'math' ? 202601 : 202602);

      // 3 consecutive exams -> 3 x 8 = 24 unique question IDs, STRICT 0 overlap!
      const seenAcross3 = new Set<string>();
      for (let paperIdx = 0; paperIdx < 3; paperIdx += 1) {
        const paper = generateMockExamPaper(subject, rng);
        expect(paper.subject).toBe(subject);
        expect(paper.items).toHaveLength(MOCK_EXAM_QUESTION_COUNT);

        const bucketCounts: Record<string, number> = {};
        for (const item of paper.items) {
          expect(item.question.subject).toBe(subject);
          expect(
            seenAcross3.has(item.question.id),
            `Overlap detected on ${subject} paper #${paperIdx + 1}: ${item.question.id}`,
          ).toBe(false);
          seenAcross3.add(item.question.id);
          bucketCounts[item.question.bucketKey] = (bucketCounts[item.question.bucketKey] ?? 0) + 1;
        }
        const expectedKeys =
          subject === 'math'
            ? MATH_MOCK_BUCKETS.map((b) => b.key)
            : MANDARIN_MOCK_BUCKETS.map((b) => b.key);
        for (const k of expectedKeys) {
          expect(bucketCounts[k]).toBe(2);
        }
      }
      expect(seenAcross3.size).toBe(24);

      // 100-round continuous random stress test
      const positionHits = new Set<number>();
      for (let round = 0; round < 100; round += 1) {
        const paper = generateMockExamPaper(subject, rng);
        expect(paper.items).toHaveLength(8);
        const ids = new Set(paper.items.map((it) => it.question.id));
        expect(ids.size).toBe(8);
        for (const item of paper.items) {
          expect(item.question.subject).toBe(subject);
          const correctPos = item.shuffledOptions.findIndex((o) => o.isCorrect);
          expect(correctPos).toBeGreaterThanOrEqual(0);
          positionHits.add(correctPos);
        }
      }
      expect(positionHits).toEqual(new Set([0, 1, 2]));
    }

    // Verify shuffleMockOptions never mutates original tuple
    const sampleOpts = MATH_MOCK_BANK[0].options;
    const origIds = sampleOpts.map((o) => o.id);
    shuffleMockOptions(sampleOpts, makeSeededRng(42));
    expect(sampleOpts.map((o) => o.id)).toEqual(origIds);
  });

  it('evaluates diagnosis accuracy, weakest-bucket tie-breaking, perfect 8/8 state, and strict same-subject 3-in-1 portals', () => {
    // Build a deterministic Math paper (2 each from u6, u7, u8, u9)
    const mathPaper: MockExamPaper = {
      subject: 'math',
      items: [
        MATH_MOCK_BANK[0], // u6
        MATH_MOCK_BANK[1], // u6
        MATH_MOCK_BANK[6], // u7
        MATH_MOCK_BANK[7], // u7
        MATH_MOCK_BANK[12], // u8
        MATH_MOCK_BANK[13], // u8
        MATH_MOCK_BANK[18], // u9
        MATH_MOCK_BANK[19], // u9
      ].map((q) => ({ question: q, shuffledOptions: q.options })),
    };

    // Case 1: Perfect 8/8
    const allRight: Record<string, string> = {};
    for (const item of mathPaper.items) {
      allRight[item.question.id] = item.question.options.find((o) => o.isCorrect)!.id;
    }
    const perfectDiag = evaluateMockExam(mathPaper, allRight, 95);
    expect(perfectDiag.isPerfect).toBe(true);
    expect(perfectDiag.correctCount).toBe(8);
    expect(perfectDiag.wrongItems).toHaveLength(0);
    expect(perfectDiag.weakestBucketKey).toBeNull();
    expect(perfectDiag.recommendedPortal).toBeNull();
    expect(formatElapsedTimer(perfectDiag.elapsedSec)).toBe('01:35');

    // Case 2: Clear weakest bucket (2 wrong in u9, 1 wrong in u6)
    const u9WeakAnswers = { ...allRight };
    u9WeakAnswers[mathPaper.items[0].question.id] = mathPaper.items[0].question.options[1].id; // u6 wrong
    u9WeakAnswers[mathPaper.items[6].question.id] = mathPaper.items[6].question.options[1].id; // u9 wrong
    u9WeakAnswers[mathPaper.items[7].question.id] = mathPaper.items[7].question.options[1].id; // u9 wrong
    const u9Diag = evaluateMockExam(mathPaper, u9WeakAnswers, 125);
    expect(u9Diag.isPerfect).toBe(false);
    expect(u9Diag.correctCount).toBe(5);
    expect(u9Diag.weakestBucketKey).toBe('u9');
    expect(u9Diag.weakestBucketLabel).toBe('U9 讀鐘錶');
    expect(u9Diag.recommendedPortal).toEqual({
      subject: 'math',
      bucketKey: 'u9',
      bucketLabel: 'U9 讀鐘錶',
      feynmanId: mathPaper.items[6].question.feynmanId,
      atlasId: mathPaper.items[6].question.atlasId,
      unitId: 'math-1a-unit09-clock',
    });

    // Case 3: Tie-breaker -> picks bucket of earliest wrong question (u7 before u8)
    const tieAnswers = { ...allRight };
    tieAnswers[mathPaper.items[3].question.id] = mathPaper.items[3].question.options[1].id; // u7 idx 3
    tieAnswers[mathPaper.items[5].question.id] = mathPaper.items[5].question.options[1].id; // u8 idx 5
    const tieDiag = evaluateMockExam(mathPaper, tieAnswers, 60);
    expect(tieDiag.weakestBucketKey).toBe('u7');
    expect(tieDiag.recommendedPortal?.unitId).toBe('math-1a-unit07-shapes');

    // Bucket label isolation across subjects
    expect(getMockBucketLabel('math', 'tones')).toBeNull();
    expect(getMockBucketLabel('mandarin', 'u6')).toBeNull();
    expect(getMockBucketLabel('mandarin', 'tones')).toBe('讀音輕聲');
  });

  it('pre-resolves multi-character IVS before plain-char splitting and strips IVS on isolated plainTargetChars', () => {
    const ivs1 = String.fromCodePoint(0xe01e1);

    // c-tone-l1: 和 is plain-isolated -> its IVS MUST be stripped (zero stray variation selector)
    const toneL1 = preResolveMockExamIvs('「你和我，一起向前走」的「和」怎麼念？', ['和']);
    expect(toneL1).toBe('「你和我，一起向前走」的「和」怎麼念？');
    expect(toneL1).not.toContain(ivs1);
    expect(toneL1).not.toContain(String.fromCodePoint(0xe01e0));

    // c-form-l6: 說/吹/叫 are plain, while 和問好 keeps 和=ㄏㄢˋ (U+E01E1)
    const formL6 = preResolveMockExamIvs('哪一個字左邊是「言字旁」，和問好聊天有關？', [
      '說',
      '吹',
      '叫',
    ]);
    expect(formL6).toBe(`哪一個字左邊是「言字旁」，和${ivs1}問好聊天有關？`);
  });

  it('renders MockExamMiniVisual for all 52 questions & MockExamTrophySvg with aria-hidden, zero <title>, and zero Mandarin answer spoilers', () => {
    const { container: trophyContainer, unmount: unmountTrophy } = render(<MockExamTrophySvg />);
    expect(trophyContainer.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(trophyContainer.querySelectorAll('title')).toHaveLength(0);
    unmountTrophy();

    for (const q of [...MATH_MOCK_BANK, ...MANDARIN_MOCK_BANK]) {
      const { container, unmount } = render(
        <MockExamMiniVisual visualKey={q.visualKey} questionId={q.id} />,
      );
      const svg = container.querySelector('svg');
      expect(svg, `Missing SVG for ${q.id}`).not.toBeNull();
      expect(svg).toHaveAttribute('aria-hidden', 'true');
      expect(container.querySelectorAll('title')).toHaveLength(0);

      if (q.subject === 'mandarin' && (q.bucketKey === 'tones' || q.bucketKey === 'forms')) {
        const correctLabel = q.options.find((o) => o.isCorrect)!.label;
        expect(svg?.textContent ?? '', `Spoiler "${correctLabel}" in SVG for ${q.id}`).not.toContain(
          correctLabel,
        );
      }
      unmount();
    }
  });

  it('handles corrupted/outdated localStorage cleanly in mockExamStorage (7th key)', () => {
    window.localStorage.setItem(MOCK_EXAM_STORAGE_KEY, '{broken-json');
    expect(loadMockExamProgress().math.attemptCount).toBe(0);

    window.localStorage.setItem(
      MOCK_EXAM_STORAGE_KEY,
      JSON.stringify({ schemaVersion: 99, math: { attemptCount: 5, bestScore: 8 } }),
    );
    expect(loadMockExamProgress().math.attemptCount).toBe(0);

    const updated = recordMockExamAttempt('math', 7, 88, 'u9');
    expect(updated.schemaVersion).toBe(MOCK_EXAM_SCHEMA_VERSION);
    expect(updated.math.bestScore).toBe(7);
    expect(updated.math.lastWeakBucketKey).toBe('u9');
    expect(updated.mandarin.attemptCount).toBe(0);

    const cleared = clearMockExamProgress();
    expect(cleared.math.attemptCount).toBe(0);
    expect(window.localStorage.getItem(MOCK_EXAM_STORAGE_KEY)).toBeNull();
  });

  it('completes Math & Mandarin Mock Exams end-to-end with anti-spoiler, 2-col Diagnosis, 3-in-1 portals, ParentNotes summaries, and strict 7-key byte-for-byte isolation', async () => {
    // Seed ALL 6 existing localStorage keys before running any mock exam
    const seededMain = JSON.stringify({
      schemaVersion: 1,
      units: {
        'math-1a-unit06-addition': {
          unlockedStages: [1, 2],
          stagePlayCounts: { 1: 1, 2: 1, 3: 0, 4: 0, 5: 0 },
          misconceptionCounts: {},
          lastPlayedAt: '2026-12-25T08:00:00.000Z',
        },
      },
    });
    const seededMathAtlas = JSON.stringify({
      schemaVersion: 1,
      cards: {
        'math-u6-ten-frame-dino': {
          exploredSlotIds: ['u6-top-five'],
          puzzleCompleted: true,
          puzzleCompletions: 1,
          lastVisitedAt: '2026-12-25T08:10:00.000Z',
        },
      },
    });
    const seededMathFeynman = JSON.stringify({
      schemaVersion: 1,
      missions: {
        'math-u6-add-zero': {
          completed: true,
          completions: 1,
          lastCompletedAt: '2026-12-25T08:15:00.000Z',
        },
      },
    });
    const seededRecentPool = JSON.stringify({
      schemaVersion: 1,
      pools: {
        'mandarin-l01-s1': ['q1', 'q2'],
      },
    });
    const seededMandarinAtlas = JSON.stringify({
      schemaVersion: 1,
      cards: {
        'mandarin-atlas-tones': {
          exploredSlotIds: ['m-tone-he-han'],
          puzzleCompleted: true,
          puzzleCompletions: 1,
          lastVisitedAt: '2026-12-25T08:20:00.000Z',
        },
      },
    });
    const seededMandarinFeynman = JSON.stringify({
      schemaVersion: 1,
      missions: {
        'mandarin-feynman-he-sound': {
          completed: true,
          completions: 1,
          lastTaughtAt: '2026-12-25T08:25:00.000Z',
        },
      },
    });

    window.localStorage.setItem(PROGRESS_STORAGE_KEY, seededMain);
    window.localStorage.setItem(VISUAL_ATLAS_STORAGE_KEY, seededMathAtlas);
    window.localStorage.setItem(FEYNMAN_STORAGE_KEY, seededMathFeynman);
    window.localStorage.setItem(RECENT_POOL_STORAGE_KEY, seededRecentPool);
    window.localStorage.setItem(MANDARIN_VISUAL_ATLAS_STORAGE_KEY, seededMandarinAtlas);
    window.localStorage.setItem(MANDARIN_FEYNMAN_STORAGE_KEY, seededMandarinFeynman);

    const user = userEvent.setup();
    const { container } = render(<App />);

    // Home Math 3-col bar shows 8題挑戰 initially
    expect(screen.getByTestId('math-extensions-row')).toBeInTheDocument();
    expect(screen.getByTestId('home-math-mock-exam-progress')).toHaveTextContent('8題挑戰');

    // ==================== 1. MATH MOCK EXAM (6/8 -> Diagnosis -> Review -> Feynman Portal) ====================
    await user.click(screen.getByTestId('enter-math-mock-exam-button'));
    expect(screen.getByTestId('mock-exam-stage')).toHaveAttribute('data-subject', 'math');
    expect(screen.getByTestId('mock-exam-timer')).toHaveTextContent('00:00');

    // Clicking Next before selecting shows gentle amber nudge (zero red X)
    await user.click(screen.getByTestId('mock-exam-next-button'));
    expect(screen.getByTestId('gentle-amber-hint')).toBeInTheDocument();

    for (let i = 0; i < 8; i += 1) {
      const selector =
        i < 2
          ? '[data-testid="mock-exam-options-grid"] button[data-correct="false"]'
          : '[data-testid="mock-exam-options-grid"] button[data-correct="true"]';
      const btn = container.querySelector<HTMLButtonElement>(selector);
      expect(btn).not.toBeNull();
      await user.click(btn!);
      await user.click(screen.getByTestId('mock-exam-next-button'));
    }

    // 2-Column Diagnosis Card (6 / 8, ZERO red X)
    expect(screen.getByTestId('mock-exam-diagnosis-card')).toHaveAttribute('data-score', '6');
    expect(screen.getByTestId('diagnosis-score-kpi')).toHaveTextContent('6 ∕ 8');
    expect(screen.getByTestId('diagnosis-bucket-u6')).toBeInTheDocument();
    expect(screen.getByTestId('diagnosis-bucket-u7')).toBeInTheDocument();
    expect(screen.getByTestId('diagnosis-bucket-u8')).toBeInTheDocument();
    expect(screen.getByTestId('diagnosis-bucket-u9')).toBeInTheDocument();

    // Open Wrong-Question Gentle Review (2 items)
    await user.click(screen.getByTestId('diagnosis-open-review-button'));
    expect(screen.getByTestId('mock-exam-wrong-review')).toBeInTheDocument();
    expect(screen.getByTestId('review-gentle-reminder')).toBeInTheDocument();
    await user.click(screen.getByTestId('review-next-button'));
    expect(screen.getByTestId('mock-exam-wrong-review')).toHaveAttribute('data-review-index', '1');
    await user.click(screen.getByTestId('diagnosis-close-review-button'));

    // Verify Math 3-in-1 Feynman Portal jumps directly to Math Feynman Stage (same subject!)
    const targetMathFeynman = screen
      .getByTestId('diagnosis-portal-feynman')
      .getAttribute('data-target-feynman');
    expect(ALL_FEYNMAN_IDS).toContain(targetMathFeynman);
    await user.click(screen.getByTestId('diagnosis-portal-feynman'));
    expect(screen.getByTestId('feynman-stage')).toHaveAttribute('data-mission-id', targetMathFeynman!);

    // Return back to Home (Math tab shows 最高 6 ∕ 8)
    await user.click(screen.getByTestId('back-button')); // Feynman Hub
    await user.click(screen.getByTestId('back-button')); // Home
    expect(screen.getByTestId('home-math-mock-exam-progress')).toHaveTextContent('最高6 ∕ 8');

    // ==================== 2. MANDARIN MOCK EXAM (7/8, Anti-Spoiler -> Diagnosis -> Review) ====================
    await user.click(screen.getByTestId('subject-tab-mandarin'));
    expect(screen.getByTestId('mandarin-extensions-row')).toBeInTheDocument();
    expect(screen.getByTestId('home-mandarin-mock-exam-progress')).toHaveTextContent('8題挑戰');

    await user.click(screen.getByTestId('enter-mandarin-mock-exam-button'));
    expect(screen.getByTestId('mock-exam-stage')).toHaveAttribute('data-subject', 'mandarin');

    let sawTonesAntiSpoiler = false;
    let sawFormsPlainOptions = false;
    for (let i = 0; i < 8; i += 1) {
      const stageEl = screen.getByTestId('mock-exam-stage');
      const bucket = stageEl.getAttribute('data-bucket');
      if (bucket === 'tones') {
        const plainInPrompt = container.querySelectorAll(
          '[data-testid="mock-exam-prompt"] [data-anti-spoiler="plain-hanzi"]',
        );
        expect(plainInPrompt.length).toBeGreaterThanOrEqual(1);
        sawTonesAntiSpoiler = true;
      }
      if (bucket === 'forms') {
        const plainOpts = container.querySelectorAll(
          '[data-testid="mock-exam-options-grid"] [data-anti-spoiler="plain-hanzi"]',
        );
        expect(plainOpts).toHaveLength(3);
        sawFormsPlainOptions = true;
      }

      const selector =
        i === 0
          ? '[data-testid="mock-exam-options-grid"] button[data-correct="false"]'
          : '[data-testid="mock-exam-options-grid"] button[data-correct="true"]';
      await user.click(container.querySelector<HTMLButtonElement>(selector)!);
      await user.click(screen.getByTestId('mock-exam-next-button'));
    }
    expect(sawTonesAntiSpoiler).toBe(true);
    expect(sawFormsPlainOptions).toBe(true);

    // Mandarin Diagnosis Card (7 / 8)
    expect(screen.getByTestId('mock-exam-diagnosis-card')).toHaveAttribute('data-score', '7');
    expect(screen.getByTestId('diagnosis-bucket-tones')).toBeInTheDocument();
    expect(screen.getByTestId('diagnosis-bucket-forms')).toBeInTheDocument();
    expect(screen.getByTestId('diagnosis-bucket-reading')).toBeInTheDocument();
    expect(screen.getByTestId('diagnosis-bucket-sentences')).toBeInTheDocument();

    // Open Wrong Review -> full Zhuyin restored (ZERO data-anti-spoiler in review!)
    await user.click(screen.getByTestId('diagnosis-open-review-button'));
    expect(
      container.querySelectorAll('[data-testid="mock-exam-wrong-review"] [data-anti-spoiler]'),
    ).toHaveLength(0);
    await user.click(screen.getByTestId('diagnosis-close-review-button'));

    // ==================== 3. STRICT 7-KEY BYTE-FOR-BYTE ISOLATION (BEFORE ENTERING ATLAS) ====================
    // Keys 1, 2, 3, 5, 6 MUST be 100% byte-for-byte untouched by both mock exams!
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBe(seededMain);
    expect(window.localStorage.getItem(VISUAL_ATLAS_STORAGE_KEY)).toBe(seededMathAtlas);
    expect(window.localStorage.getItem(FEYNMAN_STORAGE_KEY)).toBe(seededMathFeynman);
    expect(window.localStorage.getItem(MANDARIN_VISUAL_ATLAS_STORAGE_KEY)).toBe(
      seededMandarinAtlas,
    );
    expect(window.localStorage.getItem(MANDARIN_FEYNMAN_STORAGE_KEY)).toBe(seededMandarinFeynman);

    // Key 4 (recentPool) MUST keep existing 'mandarin-l01-s1' untouched while adding mock:* pools
    const poolParsed = JSON.parse(window.localStorage.getItem(RECENT_POOL_STORAGE_KEY)!);
    expect(poolParsed.pools['mandarin-l01-s1']).toEqual(['q1', 'q2']);
    expect(poolParsed.pools['mock:math:u6']).toHaveLength(2);
    expect(poolParsed.pools['mock:mandarin:tones']).toHaveLength(2);

    // Key 7 (g1_learning_lab_mock_exam_v1) stores both subjects independently
    const mockExamRawBeforeClear = window.localStorage.getItem(MOCK_EXAM_STORAGE_KEY);
    expect(mockExamRawBeforeClear).not.toBeNull();
    const mockSaved = JSON.parse(mockExamRawBeforeClear!);
    expect(mockSaved.schemaVersion).toBe(1);
    expect(mockSaved.math.bestScore).toBe(6);
    expect(mockSaved.math.attemptCount).toBe(1);
    expect(mockSaved.mandarin.bestScore).toBe(7);
    expect(mockSaved.mandarin.attemptCount).toBe(1);

    // ==================== 4. PARENT NOTES SUMMARIES & CLEAR-PROGRESS ISOLATION ====================
    await user.click(screen.getByTestId('open-parent-notes-button'));
    const drawer = screen.getByTestId('parent-notes-drawer');
    expect(within(drawer).getByTestId('parent-mandarin-mock-exam-summary')).toHaveTextContent(
      '國語期末模擬考：最高 7 / 8（已考 1 次）',
    );
    await user.click(within(drawer).getByTestId('parent-subject-math'));
    expect(within(drawer).getByTestId('parent-math-mock-exam-summary')).toHaveTextContent(
      '數學期末模擬考：最高 6 / 8（已考 1 次）',
    );

    // Clicking "一鍵清除紀錄" clears ONLY main progress key, leaving Key 7 & other extension keys untouched!
    await user.click(within(drawer).getByTestId('clear-progress-button'));
    await user.click(within(drawer).getByTestId('confirm-clear-progress-button'));
    expect(window.localStorage.getItem(MOCK_EXAM_STORAGE_KEY)).toBe(mockExamRawBeforeClear);
    expect(window.localStorage.getItem(VISUAL_ATLAS_STORAGE_KEY)).toBe(seededMathAtlas);
    expect(window.localStorage.getItem(FEYNMAN_STORAGE_KEY)).toBe(seededMathFeynman);
    expect(window.localStorage.getItem(MANDARIN_VISUAL_ATLAS_STORAGE_KEY)).toBe(
      seededMandarinAtlas,
    );
    expect(window.localStorage.getItem(MANDARIN_FEYNMAN_STORAGE_KEY)).toBe(seededMandarinFeynman);
    await user.click(within(drawer).getByTestId('close-parent-notes-button'));

    // ==================== 5. MANDARIN 3-IN-1 ATLAS PORTAL & HOME PROGRESS ====================
    const targetMandarinAtlas = screen
      .getByTestId('diagnosis-portal-atlas')
      .getAttribute('data-target-atlas');
    expect(ALL_MANDARIN_ATLAS_IDS).toContain(targetMandarinAtlas);
    await user.click(screen.getByTestId('diagnosis-portal-atlas'));
    expect(screen.getByTestId('mandarin-visual-atlas-stage')).toHaveAttribute(
      'data-atlas-id',
      targetMandarinAtlas!,
    );

    // Return Home -> Mandarin tab displays 最高 7 ∕ 8
    await user.click(screen.getByTestId('back-button'));
    await user.click(screen.getByTestId('back-button'));
    expect(screen.getByTestId('home-mandarin-mock-exam-progress')).toHaveTextContent('最高7 ∕ 8');
  }, 30_000);
});
