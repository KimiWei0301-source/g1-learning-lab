import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../../../App';
import {
  ALL_MANDARIN_FEYNMAN_IDS,
  MANDARIN_FEYNMAN_FILTERS,
  MANDARIN_FEYNMAN_MISSIONS,
  evaluateMandarinFeynmanChoice,
  filterMandarinFeynmanMissions,
  getMandarinFeynmanMissionById,
  getMandarinFeynmanMissionsForLesson,
  getNextMandarinFeynmanMissionId,
  preResolveMandarinFeynmanIvs,
  shuffleMandarinFeynmanOptions,
} from '../mandarinFeynmanEngine';
import {
  MANDARIN_FEYNMAN_SCHEMA_VERSION,
  MANDARIN_FEYNMAN_STORAGE_KEY,
  countCompletedMandarinFeynmanByCategory,
  countCompletedMandarinFeynmanMissions,
  loadMandarinFeynmanProgress,
} from '../mandarinFeynmanStorage';
import { MandarinFeynmanMiniVisual } from '../MandarinFeynmanMiniVisual';
import { PROGRESS_STORAGE_KEY } from '../../../storage/progressStorage';
import {
  VISUAL_ATLAS_STORAGE_KEY,
  loadVisualAtlasProgress,
} from '../../../storage/visualAtlasStorage';
import { FEYNMAN_STORAGE_KEY, loadFeynmanProgress } from '../../../storage/feynmanStorage';
import { RECENT_POOL_STORAGE_KEY } from '../../../utils/recentQuestionPool';
import {
  MANDARIN_VISUAL_ATLAS_STORAGE_KEY,
  loadMandarinVisualAtlasProgress,
} from '../../mandarinAtlas/mandarinVisualAtlasStorage';
import { countChineseChars, stripZhuyinAnnotations } from '../../zhuyin/polyphoneDict';
import type { UnitId } from '../../../types/learning';

const FORBIDDEN_UPPER_GRADE_MANDARIN_TERMS = [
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

const MANDARIN_LESSON_IDS: readonly UnitId[] = [
  'mandarin-1a-lesson01-walk',
  'mandarin-1a-lesson02-wind',
  'mandarin-1a-lesson03-train',
  'mandarin-1a-lesson04-ask',
  'mandarin-1a-lesson05-slide',
  'mandarin-1a-lesson06-swing',
  'mandarin-1a-lesson07-echo',
];

describe('StarFox Mandarin Feynman Lab (L1-L7): Pure Engine, Anti-Spoiler, 3-Step Flow & 6-Key Isolation', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('validates all 8 L1-L7 missions (<=30 Hanzi, silly quote <=26, zero out-of-scope terms, zero red X, full L1-L7 checkpoint coverage)', () => {
    expect(MANDARIN_FEYNMAN_MISSIONS).toHaveLength(8);
    expect(ALL_MANDARIN_FEYNMAN_IDS).toHaveLength(8);
    expect(MANDARIN_FEYNMAN_FILTERS.map((f) => f.label)).toEqual([
      '全部 8',
      '形近字 2',
      '部首族 2',
      '讀音輕聲 2',
      '標點文意 2',
    ]);

    expect(filterMandarinFeynmanMissions('all')).toHaveLength(8);
    expect(filterMandarinFeynmanMissions('lookalike')).toHaveLength(2);
    expect(filterMandarinFeynmanMissions('radical')).toHaveLength(2);
    expect(filterMandarinFeynmanMissions('tones')).toHaveLength(2);
    expect(filterMandarinFeynmanMissions('punct')).toHaveLength(2);

    const seenIds = new Set<string>();
    for (const mission of MANDARIN_FEYNMAN_MISSIONS) {
      expect(seenIds.has(mission.id)).toBe(false);
      seenIds.add(mission.id);

      expect(
        countChineseChars(mission.starFoxSillyQuote),
        `Silly quote > 26 Hanzi: ${mission.starFoxSillyQuote}`,
      ).toBeLessThanOrEqual(26);
      expect(
        countChineseChars(mission.step2FoxQuote),
        `Step2 quote > 24 Hanzi: ${mission.step2FoxQuote}`,
      ).toBeLessThanOrEqual(24);
      expect(
        countChineseChars(mission.step3SpeakTask),
        `Step3 speak task > 30 Hanzi: ${mission.step3SpeakTask}`,
      ).toBeLessThanOrEqual(30);

      for (const [stepNum, opts] of [
        [1, mission.step1Options],
        [2, mission.step2Options],
      ] as const) {
        expect(opts).toHaveLength(2);
        const correctCount = opts.filter((o) => o.isCorrect).length;
        expect(
          correctCount,
          `${mission.id} step ${stepNum} must have exactly 1 correct choice`,
        ).toBe(1);

        const correctOpt = opts.find((o) => o.isCorrect)!;
        const wrongOpt = opts.find((o) => !o.isCorrect)!;

        expect(countChineseChars(correctOpt.label)).toBeLessThanOrEqual(30);
        expect(countChineseChars(wrongOpt.label)).toBeLessThanOrEqual(30);
        expect(wrongOpt.amberHint, `Missing amberHint for ${wrongOpt.id}`).toBeTruthy();
        expect(countChineseChars(wrongOpt.amberHint!)).toBeLessThanOrEqual(30);
        expect(wrongOpt.amberHint!).not.toContain(correctOpt.label);

        const wrongEval = evaluateMandarinFeynmanChoice(mission.id, stepNum, wrongOpt.id);
        expect(wrongEval.isCorrect).toBe(false);
        expect(wrongEval.feedbackText).toBe(wrongOpt.amberHint);
        expect(wrongEval.feedbackText).not.toContain('❌');

        const rightEval = evaluateMandarinFeynmanChoice(mission.id, stepNum, correctOpt.id);
        expect(rightEval.isCorrect).toBe(true);
        expect(rightEval.feedbackText).not.toContain('❌');
      }

      const combined = [
        mission.cardTitle,
        mission.starFoxSillyQuote,
        mission.step2FoxQuote,
        mission.step3SpeakTask,
        mission.parentCheckPoint,
        ...mission.step1Options.flatMap((o) => [o.label, o.amberHint ?? '']),
        ...mission.step2Options.flatMap((o) => [o.label, o.amberHint ?? '']),
      ].join(' ');

      expect(combined).not.toContain('❌');
      for (const term of FORBIDDEN_UPPER_GRADE_MANDARIN_TERMS) {
        expect(combined, `Forbidden Mandarin term "${term}" in ${mission.id}`).not.toContain(term);
      }
    }

    // Missions 1-6 carry non-empty plainTargetChars for anti-spoiler protection
    for (const id of ALL_MANDARIN_FEYNMAN_IDS.slice(0, 6)) {
      expect(getMandarinFeynmanMissionById(id).plainTargetChars.length).toBeGreaterThanOrEqual(1);
    }

    // Cycling order wraps cleanly across all 8 missions
    expect(getNextMandarinFeynmanMissionId('mandarin-feynman-left-right')).toBe(
      'mandarin-feynman-da-tai-tian',
    );
    expect(getNextMandarinFeynmanMissionId('mandarin-feynman-echo-story')).toBe(
      'mandarin-feynman-left-right',
    );

    // Every L1-L7 lesson has >= 1 checkpoint and union covers all 8 missions
    const coveredByLessons = new Set<string>();
    for (const lessonId of MANDARIN_LESSON_IDS) {
      const list = getMandarinFeynmanMissionsForLesson(lessonId);
      expect(list.length).toBeGreaterThanOrEqual(1);
      for (const m of list) {
        coveredByLessons.add(m.id);
      }
    }
    expect(coveredByLessons).toEqual(new Set(ALL_MANDARIN_FEYNMAN_IDS));
  });

  it('pre-resolves multi-character polyphone context before plain-char splitting while stripping IVS on isolated plainTargetChars', () => {
    const ivs1 = String.fromCodePoint(0xe01e1);

    // Mission 1: 左 & 右 are plain, but 和 between them still resolves to ㄏㄢˋ (U+E01E1)
    expect(preResolveMandarinFeynmanIvs('左和右裡面全部都藏著口字', ['左', '右'])).toBe(
      `左和${ivs1}右裡面全部都藏著口字`,
    );

    // Mission 4: 請/叫/哈 are plain, but 叫和哈 still keeps 和=ㄏㄢˋ
    expect(preResolveMandarinFeynmanIvs('請是言字旁，叫和哈才是口字旁', ['請', '叫', '哈'])).toBe(
      `請是言字旁，叫和${ivs1}哈才是口字旁`,
    );

    // Mission 5: 和 itself is plain-isolated -> its IVS MUST be stripped so zero stray variation selector leaks
    const resolvedM5 = preResolveMandarinFeynmanIvs('「你和我」裡面的「和」，要念成ㄏㄜˊ才對！', [
      '和',
    ]);
    expect(resolvedM5).toBe('「你和我」裡面的「和」，要念成ㄏㄜˊ才對！');
    expect(resolvedM5).not.toContain(ivs1);
    expect(resolvedM5).not.toContain(String.fromCodePoint(0xe01e0));
  });

  it('renders pure-vector MandarinFeynmanMiniVisual across all 8 missions with zero <title>, aria-hidden, and zero Step 1 answer spoilers', () => {
    for (const missionId of ALL_MANDARIN_FEYNMAN_IDS) {
      const { container, unmount } = render(
        <MandarinFeynmanMiniVisual missionId={missionId} step={1} />,
      );
      const svg = container.querySelector('svg');
      expect(svg).not.toBeNull();
      expect(svg).toHaveAttribute('aria-hidden', 'true');
      expect(container.querySelectorAll('title')).toHaveLength(0);

      // Step 1 visual must NEVER leak answer spoilers such as ㄏㄢˋ or ˙ㄇㄚ
      const svgText = svg?.textContent ?? '';
      expect(svgText).not.toContain('ㄏㄢˋ');
      expect(svgText).not.toContain('˙ㄇㄚ');
      expect(svgText).not.toContain('左=工');
      unmount();
    }
  });

  it('passes 100-round option shuffle stress test across all 8 missions without mutating source options', () => {
    for (const mission of MANDARIN_FEYNMAN_MISSIONS) {
      for (const options of [mission.step1Options, mission.step2Options] as const) {
        const originalIds = options.map((o) => o.id);
        let sawNormal = false;
        let sawSwapped = false;

        for (let round = 0; round < 100; round += 1) {
          const shuffled = shuffleMandarinFeynmanOptions(options);
          expect(shuffled).toHaveLength(2);
          expect(new Set(shuffled.map((o) => o.id))).toEqual(new Set(originalIds));
          if (shuffled[0].id === originalIds[0]) sawNormal = true;
          if (shuffled[0].id === originalIds[1]) sawSwapped = true;
        }

        expect(sawNormal).toBe(true);
        expect(sawSwapped).toBe(true);
        expect(shuffleMandarinFeynmanOptions(options, () => 0.1)[0].id).toBe(originalIds[1]);
        expect(shuffleMandarinFeynmanOptions(options, () => 0.9)[0].id).toBe(originalIds[0]);
        expect(options.map((o) => o.id)).toEqual(originalIds);
      }
    }
  });

  it('handles corrupted or outdated localStorage payloads cleanly in mandarinFeynmanStorage', () => {
    window.localStorage.setItem(MANDARIN_FEYNMAN_STORAGE_KEY, '{broken-json');
    expect(countCompletedMandarinFeynmanMissions(loadMandarinFeynmanProgress())).toBe(0);

    window.localStorage.setItem(
      MANDARIN_FEYNMAN_STORAGE_KEY,
      JSON.stringify({ schemaVersion: 99, missions: {} }),
    );
    expect(countCompletedMandarinFeynmanMissions(loadMandarinFeynmanProgress())).toBe(0);
  });

  it('switches 5 category filter capsules cleanly between 4x2 all-8 grid and 2-card single-category views', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByTestId('subject-tab-mandarin'));
    await user.click(screen.getByTestId('enter-mandarin-feynman-button'));
    expect(screen.getByTestId('mandarin-feynman-hub')).toBeInTheDocument();

    const grid = screen.getByTestId('mandarin-feynman-mission-grid');
    expect(grid).toHaveAttribute('data-layout', '4x2');
    expect(within(grid).getAllByRole('button')).toHaveLength(8);

    for (const cat of ['lookalike', 'radical', 'tones', 'punct'] as const) {
      await user.click(screen.getByTestId(`mandarin-feynman-filter-${cat}`));
      expect(screen.getByTestId('mandarin-feynman-hub')).toHaveAttribute('data-filter', cat);
      expect(screen.getByTestId('mandarin-feynman-mission-grid')).toHaveAttribute(
        'data-layout',
        '2x1',
      );
      expect(
        within(screen.getByTestId('mandarin-feynman-mission-grid')).getAllByRole('button'),
      ).toHaveLength(2);
    }

    await user.click(screen.getByTestId('mandarin-feynman-filter-all'));
    expect(screen.getByTestId('mandarin-feynman-mission-grid')).toHaveAttribute(
      'data-layout',
      '4x2',
    );
    expect(
      within(screen.getByTestId('mandarin-feynman-mission-grid')).getAllByRole('button'),
    ).toHaveLength(8);
  });

  it('completes Mission #5 (你和我怎麼念) Step 1->2->3 with plain anti-spoiler 「和」, persists in 6th key, leaves all 5 existing keys 0% mutated, and survives ParentNotes clear-progress', async () => {
    // Seed ALL 5 existing localStorage keys before touching Mandarin Feynman Lab
    const seededMainPayload = JSON.stringify({
      schemaVersion: 1,
      units: {
        'math-1a-unit06-addition': {
          unlockedStages: [1],
          stagePlayCounts: { 1: 1, 2: 0, 3: 0, 4: 0, 5: 0 },
          misconceptionCounts: {
            add_zero_trap: 0,
            add_used_sub: 0,
            ten_frame_count_error: 0,
            commutative_confusion: 0,
            make_ten_gap_error: 0,
          },
          lastPlayedAt: '2026-12-25T08:00:00.000Z',
        },
        'mandarin-1a-lesson01-walk': {
          unlockedStages: [1, 2],
          stagePlayCounts: { 1: 2, 2: 1, 3: 0, 4: 0, 5: 0 },
          misconceptionCounts: {
            m1l1_he_read_he2: 1,
            m1l1_left_right_swap: 0,
            m1l1_radical_mix: 0,
            m1l1_punct_miss: 0,
            m1l1_order_swap: 0,
          },
          lastPlayedAt: '2026-12-25T08:15:00.000Z',
        },
      },
    });
    const seededMathAtlasPayload = JSON.stringify({
      schemaVersion: 1,
      cards: {
        'math-u6-ten-frame-dino': {
          exploredSlotIds: ['u6-top-five'],
          puzzleCompleted: true,
          puzzleCompletions: 1,
          lastVisitedAt: '2026-12-25T08:20:00.000Z',
        },
      },
    });
    const seededMathFeynmanPayload = JSON.stringify({
      schemaVersion: 1,
      missions: {
        'math-u9-half-next-hour': {
          completed: true,
          completions: 1,
          lastCompletedAt: '2026-12-25T08:25:00.000Z',
        },
      },
    });
    const seededRecentPoolPayload = JSON.stringify({
      schemaVersion: 1,
      pools: {
        'mandarin-l01-s1': ['q1', 'q2'],
      },
    });
    const seededMandarinAtlasPayload = JSON.stringify({
      schemaVersion: 1,
      cards: {
        'mandarin-atlas-lookalikes': {
          exploredSlotIds: ['m-look-left-right'],
          puzzleCompleted: true,
          puzzleCompletions: 1,
          lastVisitedAt: '2026-12-25T08:30:00.000Z',
        },
      },
    });

    window.localStorage.setItem(PROGRESS_STORAGE_KEY, seededMainPayload);
    window.localStorage.setItem(VISUAL_ATLAS_STORAGE_KEY, seededMathAtlasPayload);
    window.localStorage.setItem(FEYNMAN_STORAGE_KEY, seededMathFeynmanPayload);
    window.localStorage.setItem(RECENT_POOL_STORAGE_KEY, seededRecentPoolPayload);
    window.localStorage.setItem(MANDARIN_VISUAL_ATLAS_STORAGE_KEY, seededMandarinAtlasPayload);

    const user = userEvent.setup();
    const { container } = render(<App />);

    // Switch to Mandarin tab: 2 / 35 main badges, 1 / 4 Mandarin Atlas, 0 / 8 Mandarin Feynman
    await user.click(screen.getByTestId('subject-tab-mandarin'));
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('2 ∕ 35');
    expect(screen.getByTestId('home-mandarin-atlas-progress')).toHaveTextContent('1 ∕ 4');
    expect(screen.getByTestId('home-mandarin-feynman-progress')).toHaveTextContent('0 ∕ 8');

    // Enter Mandarin Feynman Hub -> pick Mission #5 (mandarin-feynman-he-sound)
    await user.click(screen.getByTestId('enter-mandarin-feynman-button'));
    expect(screen.getByTestId('mandarin-feynman-hub-progress')).toHaveTextContent('0 ∕ 8');

    const mission5 = getMandarinFeynmanMissionById('mandarin-feynman-he-sound');
    await user.click(screen.getByTestId(`mandarin-feynman-card-${mission5.id}`));

    // Step 1: confused StarFox, spoiler-free header, and 「和」 strictly isolated via AntiSpoilerZhuyinText
    const stage = screen.getByTestId('mandarin-feynman-stage');
    expect(stage).toHaveAttribute('data-step', '1');
    expect(screen.getByTestId('starfox-mascot')).toHaveAttribute('data-mood', 'confused');
    expect(
      stripZhuyinAnnotations(screen.getByTestId('mandarin-feynman-core-prompt').textContent ?? ''),
    ).toBe(mission5.starFoxSillyQuote);

    const headerTitle = container.querySelector('header h1')?.textContent ?? '';
    expect(stripZhuyinAnnotations(headerTitle)).toBe('國語費曼特訓室｜讀音輕聲');
    expect(headerTitle).not.toContain('和');

    const step1AllHe = within(stage).getAllByText('和');
    const step1HtmlHe = step1AllHe.filter((el) => el.tagName === 'SPAN');
    expect(step1HtmlHe.length).toBeGreaterThanOrEqual(3);
    for (const el of step1AllHe) {
      expect(el).toHaveClass('font-parent-plain');
      if (el.tagName === 'SPAN') {
        expect(el).toHaveAttribute('data-anti-spoiler', 'plain-hanzi');
      }
    }

    // Tap WRONG option first -> pre-selects without grading until confirming
    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();
    const step1WrongBtn = within(screen.getByTestId('mandarin-feynman-options-grid'))
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-correct') === 'false')!;
    await user.click(step1WrongBtn);
    expect(step1WrongBtn).toHaveAttribute('data-selected', 'true');
    expect(screen.queryByTestId('gentle-amber-hint')).toBeNull();

    await user.click(screen.getByTestId('confirm-answer-button'));
    expect(screen.getByTestId('mandarin-feynman-stage')).toHaveAttribute('data-step', '1');
    expect(step1WrongBtn).toHaveAttribute('data-picked-wrong', 'true');
    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();
    const step1Hint = screen.getByTestId('gentle-amber-hint');
    expect(stripZhuyinAnnotations(step1Hint.textContent ?? '')).toContain(
      mission5.step1Options[1].amberHint!,
    );
    expect(step1Hint.textContent).not.toContain('❌');
    const hintPlainHe = within(step1Hint).getByText('和');
    expect(hintPlainHe).toHaveClass('font-parent-plain');
    expect(hintPlainHe).toHaveAttribute('data-anti-spoiler', 'plain-hanzi');

    // Select & confirm CORRECT option -> Step 2 (thinking StarFox)
    const step1RightBtn = within(screen.getByTestId('mandarin-feynman-options-grid'))
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-correct') === 'true')!;
    await user.click(step1RightBtn);
    expect(screen.getByTestId('mandarin-feynman-stage')).toHaveAttribute('data-step', '1');
    await user.click(screen.getByTestId('confirm-answer-button'));

    expect(screen.getByTestId('mandarin-feynman-stage')).toHaveAttribute('data-step', '2');
    expect(screen.getByTestId('starfox-mascot')).toHaveAttribute('data-mood', 'thinking');
    expect(
      stripZhuyinAnnotations(screen.getByTestId('mandarin-feynman-core-prompt').textContent ?? ''),
    ).toBe(mission5.step2FoxQuote);

    // Step 2: select & confirm WRONG first -> stays on Step 2, amber hint, zero red X
    expect(screen.getByTestId('confirm-answer-button')).toBeDisabled();
    const step2WrongBtn = within(screen.getByTestId('mandarin-feynman-options-grid'))
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-correct') === 'false')!;
    await user.click(step2WrongBtn);
    expect(screen.queryByTestId('gentle-amber-hint')).toBeNull();
    await user.click(screen.getByTestId('confirm-answer-button'));

    expect(screen.getByTestId('mandarin-feynman-stage')).toHaveAttribute('data-step', '2');
    expect(step2WrongBtn).toHaveAttribute('data-picked-wrong', 'true');
    expect(stripZhuyinAnnotations(screen.getByTestId('gentle-amber-hint').textContent ?? '')).toContain(
      mission5.step2Options[1].amberHint!,
    );

    // Step 2: select & confirm CORRECT -> Step 3 (celebrate StarFox + 15s speaking task with plain 「和」)
    const step2RightBtn = within(screen.getByTestId('mandarin-feynman-options-grid'))
      .getAllByRole('button')
      .find((b) => b.getAttribute('data-correct') === 'true')!;
    await user.click(step2RightBtn);
    expect(screen.getByTestId('mandarin-feynman-stage')).toHaveAttribute('data-step', '2');
    await user.click(screen.getByTestId('confirm-answer-button'));

    expect(screen.getByTestId('mandarin-feynman-stage')).toHaveAttribute('data-step', '3');
    expect(screen.getByTestId('starfox-mascot')).toHaveAttribute('data-mood', 'celebrate');
    const step3Card = screen.getByTestId('mandarin-feynman-step3-card');
    expect(step3Card).toBeInTheDocument();
    expect(
      stripZhuyinAnnotations(screen.getByTestId('mandarin-feynman-core-prompt').textContent ?? ''),
    ).toBe(mission5.step3SpeakTask);
    const step3AllHe = within(step3Card).getAllByText('和');
    const step3HtmlHe = step3AllHe.filter((el) => el.tagName === 'SPAN');
    expect(step3HtmlHe.length).toBeGreaterThanOrEqual(4);
    for (const el of step3AllHe) {
      expect(el).toHaveClass('font-parent-plain');
      if (el.tagName === 'SPAN') {
        expect(el).toHaveAttribute('data-anti-spoiler', 'plain-hanzi');
      }
    }

    // Claim golden star -> persists exclusively in 6th key g1_learning_lab_mandarin_feynman_v1
    await user.click(screen.getByTestId('mandarin-feynman-complete-button'));
    expect(screen.getByTestId('mandarin-feynman-star-earned')).toBeInTheDocument();
    expect(screen.getByTestId('mandarin-feynman-next-mission-button')).toBeInTheDocument();
    expect(screen.getByTestId('mandarin-feynman-back-hub-button')).toBeInTheDocument();

    const parsedMandarinFeynman = loadMandarinFeynmanProgress();
    expect(parsedMandarinFeynman.schemaVersion).toBe(MANDARIN_FEYNMAN_SCHEMA_VERSION);
    expect(parsedMandarinFeynman.missions['mandarin-feynman-he-sound'].completed).toBe(true);
    expect(parsedMandarinFeynman.missions['mandarin-feynman-he-sound'].completions).toBe(1);
    expect(countCompletedMandarinFeynmanByCategory(parsedMandarinFeynman, 'tones')).toBe(1);

    // Assert 100% ZERO mutation of ALL 5 existing localStorage keys!
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBe(seededMainPayload);
    expect(window.localStorage.getItem(VISUAL_ATLAS_STORAGE_KEY)).toBe(seededMathAtlasPayload);
    expect(window.localStorage.getItem(FEYNMAN_STORAGE_KEY)).toBe(seededMathFeynmanPayload);
    expect(window.localStorage.getItem(RECENT_POOL_STORAGE_KEY)).toBe(seededRecentPoolPayload);
    expect(window.localStorage.getItem(MANDARIN_VISUAL_ATLAS_STORAGE_KEY)).toBe(
      seededMandarinAtlasPayload,
    );

    // Cycle to next mission (#6 mandarin-feynman-neutral-tone) -> verify 「嗎」 is plain anti-spoiler
    await user.click(screen.getByTestId('mandarin-feynman-next-mission-button'));
    expect(screen.getByTestId('mandarin-feynman-stage')).toHaveAttribute(
      'data-mission-id',
      'mandarin-feynman-neutral-tone',
    );
    const m6PlainMa = within(screen.getByTestId('mandarin-feynman-core-prompt')).getAllByText('嗎');
    expect(m6PlainMa.length).toBeGreaterThanOrEqual(2);
    for (const span of m6PlainMa) {
      expect(span).toHaveClass('font-parent-plain');
      expect(span).toHaveAttribute('data-anti-spoiler', 'plain-hanzi');
    }

    // Open Parent Notes -> plain Chinese, Mandarin subject active, 1 ∕ 8 summary + 讀音 1/2 + L1 checkpoint
    await user.click(screen.getByTestId('open-parent-notes-button'));
    const drawer = screen.getByTestId('parent-notes-drawer');
    expect(drawer).toHaveClass('font-parent-plain');
    expect(drawer).toHaveAttribute('data-parent-subject', 'mandarin');
    const summary = within(drawer).getByTestId('parent-mandarin-feynman-summary');
    expect(summary).toHaveTextContent('星狐國語費曼特訓室：1 ∕ 8 題完成（教學 1 次）');
    expect(summary).toHaveTextContent('讀音 1/2');

    // Switch to L1 tab -> verify Mission #5 15-sec listening checkpoint
    await user.click(within(drawer).getByTestId('parent-tab-mandarin-1a-lesson01-walk'));
    expect(
      within(drawer).getByTestId('parent-mandarin-feynman-checkpoint-mandarin-feynman-he-sound'),
    ).toHaveTextContent(mission5.parentCheckPoint);

    // Click "一鍵清除紀錄" -> clears ONLY g1_learning_lab_progress_v1; preserves ALL 5 other keys!
    await user.click(within(drawer).getByTestId('clear-progress-button'));
    await user.click(within(drawer).getByTestId('confirm-clear-progress-button'));
    await user.click(within(drawer).getByTestId('close-parent-notes-button'));

    expect(window.localStorage.getItem(VISUAL_ATLAS_STORAGE_KEY)).toBe(seededMathAtlasPayload);
    expect(window.localStorage.getItem(FEYNMAN_STORAGE_KEY)).toBe(seededMathFeynmanPayload);
    expect(window.localStorage.getItem(RECENT_POOL_STORAGE_KEY)).toBe(seededRecentPoolPayload);
    expect(window.localStorage.getItem(MANDARIN_VISUAL_ATLAS_STORAGE_KEY)).toBe(
      seededMandarinAtlasPayload,
    );
    expect(loadVisualAtlasProgress().cards['math-u6-ten-frame-dino'].puzzleCompleted).toBe(true);
    expect(loadFeynmanProgress().missions['math-u9-half-next-hour'].completed).toBe(true);
    expect(
      loadMandarinVisualAtlasProgress().cards['mandarin-atlas-lookalikes'].puzzleCompleted,
    ).toBe(true);
    expect(
      loadMandarinFeynmanProgress().missions['mandarin-feynman-he-sound'].completed,
    ).toBe(true);

    // Return to Hub -> verify 1 / 8 & completed card -> Return to Mandarin Home -> 0/35 main, 1/4 atlas, 1/8 feynman
    await user.click(screen.getByTestId('back-button'));
    expect(screen.getByTestId('mandarin-feynman-hub-progress')).toHaveTextContent('1 ∕ 8');
    expect(screen.getByTestId('mandarin-feynman-card-mandarin-feynman-he-sound')).toHaveAttribute(
      'data-completed',
      'true',
    );
    await user.click(screen.getByTestId('back-button'));
    expect(screen.getByTestId('total-badge-count')).toHaveTextContent('0 ∕ 35');
    expect(screen.getByTestId('home-mandarin-atlas-progress')).toHaveTextContent('1 ∕ 4');
    expect(screen.getByTestId('home-mandarin-feynman-progress')).toHaveTextContent('1 ∕ 8');
  });
});
