import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  DT_STAGE1_INTRO_SKINS,
  DT_STAGE2_ADD_SKINS,
  DT_STAGE2_REVERSE_SKINS,
  DT_STAGE2_SUB_SKINS,
  DT_STAGE3_TIME_SKINS,
  DT_STAGE4_INTRO_SKINS,
  DT_STAGE5_COURT_SCRIPTS,
  G1S1_DEEP_THINKING_SKINS,
  getDtSkinPoolKey,
  pickDtStage1Intro,
  pickDtStage2AddSkin,
  pickDtStage2ReverseSkin,
  pickDtStage2SubSkin,
  pickDtStage3TimeSkin,
  pickDtStage4Intro,
  pickDtStage5CourtScript,
  resetDtSkinGuard,
} from '../g1s1DeepThinkingSkins';
import { clearRecentPool, RECENT_POOL_STORAGE_KEY } from '../recentQuestionPool';
import { convertToZhuyinIvs, countChineseChars } from '../../components/zhuyin/polyphoneDict';
import { PROGRESS_STORAGE_KEY, recordStageCleared } from '../../storage/progressStorage';
import {
  VISUAL_ATLAS_STORAGE_KEY,
  recordAtlasPuzzleCompleted,
} from '../../storage/visualAtlasStorage';
import {
  FEYNMAN_STORAGE_KEY,
  recordFeynmanMissionCompleted,
} from '../../storage/feynmanStorage';
import {
  MANDARIN_VISUAL_ATLAS_STORAGE_KEY,
  recordMandarinAtlasPuzzleCompleted,
} from '../../components/mandarinAtlas/mandarinVisualAtlasStorage';
import {
  MANDARIN_FEYNMAN_STORAGE_KEY,
  recordMandarinFeynmanMissionCompleted,
} from '../../components/mandarinFeynman/mandarinFeynmanStorage';
import {
  MOCK_EXAM_STORAGE_KEY,
  recordMockExamAttempt,
} from '../../components/mockExam/mockExamStorage';
import {
  ACTIVE_SEMESTER_STORAGE_KEY,
  clearActiveSemesterPreference,
  saveActiveSemesterId,
} from '../../semesters/semesterStorage';
import {
  DT_STAGE1_DETECTIVE_SETS,
  DT_STAGE2_REVERSE_BANK,
  generateStage1DetectiveRound,
  generateStage2ReverseRound,
  generateStage3TimeRound,
  generateStage4OrderRound,
  generateStage5CourtRound,
} from '../../units/math-1a-deep-thinking/engine/mathDeepThinkingEngine';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

const COMMERCIAL_TRADEMARK_BLACKLIST = [
  'Minecraft',
  '樂高',
  'LEGO',
  'Brawl Stars',
  '荒野亂鬥',
  '瑪利歐',
  'Mario',
  '鋼彈',
  'Gundam',
  '多美',
  'Tomica',
  '部落衝突',
  '皇室戰爭',
  'Clash',
  '排球少年',
  'Haikyuu',
  '寶可夢',
  'Pokemon',
  '皮卡丘',
  'F1',
  'Formula',
  '名偵探柯南',
  '屁屁偵探',
  '哆啦A夢',
] as const;

const UPPER_GRADE_FORBIDDEN_TERMS = [
  '亮著的',
  '❌',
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
  '垂直',
  '對稱軸',
  '梯形',
  '菱形',
  '直徑',
  '半徑',
  '圓心',
  '幾時幾分',
  '乘法',
  '除法',
] as const;

function collectAllWorstCasePrompts(): string[] {
  const prompts: string[] = [];

  for (const intro of DT_STAGE1_INTRO_SKINS) {
    prompts.push(intro.promptText);
  }

  for (const skin of DT_STAGE2_ADD_SKINS) {
    prompts.push(
      skin.maxPromptPreview,
      skin.formatUnknownStartAdd(10, 10),
      skin.formatUnknownAddend(9, 10),
    );
  }

  for (const skin of DT_STAGE2_SUB_SKINS) {
    prompts.push(
      skin.maxPromptPreview,
      skin.formatUnknownSubtrahend(10, 10),
      skin.formatUnknownStartSub(10, 10),
    );
  }

  for (const skin of DT_STAGE3_TIME_SKINS) {
    prompts.push(
      skin.maxPromptPreview,
      skin.formatForward('12點半', 3),
      skin.formatBackward('12點半', 3),
      skin.formatHandReading(3),
    );
  }

  for (const intro of DT_STAGE4_INTRO_SKINS) {
    prompts.push(intro.promptText);
  }

  for (const script of DT_STAGE5_COURT_SCRIPTS) {
    prompts.push(
      script.sillyRoleLabel,
      script.openingIntro,
      script.judgeRebuttalTag,
      script.judgeCardTagA,
      script.judgeCardTagB,
      script.courtPromptText,
      script.maxPromptPreview,
    );
  }

  return prompts;
}

function collectAllRenderedHints(): string[] {
  const hints: string[] = [];
  for (const skin of DT_STAGE2_ADD_SKINS) {
    hints.push(
      skin.formatUnknownStartAddHint(5, 10),
      skin.formatUnknownAddendHint(7, 10),
    );
  }
  for (const skin of DT_STAGE2_SUB_SKINS) {
    hints.push(
      skin.formatUnknownSubtrahendHint(10, 4),
      skin.formatUnknownStartSubHint(4, 6),
    );
  }
  return hints;
}

describe('g1s1DeepThinkingSkins — 20-Skin Soft Pool & Stage 5 4-Script Crossover Theater', () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearRecentPool();
    clearActiveSemesterPreference();
    resetDtSkinGuard();
  });

  it('covers all 20 unique zero-trademark skins (8 Stage 2 + 8 Stage 3 + 4 Stage 5) plus Stage 1 & 4 intros in pure TypeScript (0 React imports)', () => {
    const srcPath = path.resolve(__dirname, '../g1s1DeepThinkingSkins.ts');
    const source = fs.readFileSync(srcPath, 'utf-8');
    expect(source).not.toMatch(/from\s+['"]react['"]/);

    expect(G1S1_DEEP_THINKING_SKINS).toHaveLength(20);
    expect(new Set(G1S1_DEEP_THINKING_SKINS.map((s) => s.id)).size).toBe(20);
    expect(DT_STAGE2_REVERSE_SKINS).toHaveLength(8);
    expect(DT_STAGE2_ADD_SKINS).toHaveLength(4);
    expect(DT_STAGE2_SUB_SKINS).toHaveLength(4);
    expect(DT_STAGE3_TIME_SKINS).toHaveLength(8);
    expect(DT_STAGE5_COURT_SCRIPTS).toHaveLength(4);

    // Stage 1 (4 sets x 3) and Stage 4 (6 sets x 2) soft intro pools
    expect(DT_STAGE1_INTRO_SKINS).toHaveLength(12);
    expect(DT_STAGE4_INTRO_SKINS).toHaveLength(12);
    for (const set of DT_STAGE1_DETECTIVE_SETS) {
      expect(DT_STAGE1_INTRO_SKINS.filter((s) => s.setId === set.id)).toHaveLength(3);
    }
    for (const id of ['dt-s4-01', 'dt-s4-02', 'dt-s4-03', 'dt-s4-04', 'dt-s4-05', 'dt-s4-06'] as const) {
      expect(DT_STAGE4_INTRO_SKINS.filter((s) => s.setId === id)).toHaveLength(2);
    }
  });

  it('enforces <= 24 Hanzi (zero orphan wraps) across all 20 skins & intros, ZERO trademarks, ZERO out-of-scope terms, anti-spoiler dt-s3-08, and accurate IVS without U+E01E0', () => {
    const prompts = collectAllWorstCasePrompts();
    const hints = collectAllRenderedHints();
    expect(prompts.length).toBeGreaterThanOrEqual(80);

    for (const text of prompts) {
      expect(
        countChineseChars(text),
        `Prompt exceeded 24 Hanzi single-line limit: "${text}"`,
      ).toBeLessThanOrEqual(24);
    }

    for (const text of [...prompts, ...hints, ...G1S1_DEEP_THINKING_SKINS.map((s) => s.themeName)]) {
      expect(
        countChineseChars(text),
        `Child text exceeded 30 Hanzi global limit: "${text}"`,
      ).toBeLessThanOrEqual(30);

      const lower = text.toLowerCase();
      for (const trademark of COMMERCIAL_TRADEMARK_BLACKLIST) {
        expect(
          lower,
          `Commercial trademark "${trademark}" leaked into "${text}"`,
        ).not.toContain(trademark.toLowerCase());
      }

      for (const forbidden of UPPER_GRADE_FORBIDDEN_TERMS) {
        expect(
          text,
          `Forbidden out-of-scope term "${forbidden}" found in "${text}"`,
        ).not.toContain(forbidden);
      }

      const ivs = convertToZhuyinIvs(text);
      expect(ivs, `Blank U+E01E0 emitted for "${text}"`).not.toContain(
        String.fromCodePoint(0xe01e0),
      );
    }

    // Stage 3 dt-s3-08 hand-reading prompts MUST NEVER leak 7點半 or 8點半
    for (const skin of DT_STAGE3_TIME_SKINS) {
      const handPrompt = skin.formatHandReading(1);
      expect(handPrompt).not.toContain('7點半');
      expect(handPrompt).not.toContain('8點半');
      expect(handPrompt).toContain('短針過7');
    }

    // Tail-only polyphone IVS checks
    expect(convertToZhuyinIvs('化石營數恐龍蛋！按湊十順序排一排！')).toContain(
      `數${String.fromCodePoint(0xe01e1)}恐龍蛋`,
    );
    expect(convertToZhuyinIvs('方塊工坊倒推解密！按步驟排一排！')).not.toContain(
      String.fromCodePoint(0xe01e0),
    );
  });

  it('guarantees 0 adjacent repeats across 100 consecutive draws per pool, full coverage, and resilience after pool reset', () => {
    const assert100NoAdjacent = <T extends { readonly id: string }>(
      label: string,
      expectedUnique: number,
      poolStage: 's1' | 's2' | 's3' | 's4' | 's5',
      draw: (rng: () => number) => T,
      seed: number,
    ) => {
      const rng = createSeededRng(seed);
      const drawn: string[] = [];
      for (let i = 0; i < 100; i += 1) {
        const picked = draw(rng);
        if (drawn.length > 0) {
          expect(
            picked.id,
            `Adjacent repeat "${picked.id}" in ${label} at draw #${i}`,
          ).not.toBe(drawn[drawn.length - 1]);
        }
        drawn.push(picked.id);
      }
      expect(new Set(drawn).size, `Full coverage check failed for ${label}`).toBe(expectedUnique);

      // Wipe recent pool mid-session -> in-memory guard STILL prevents adjacent repeat
      const lastId = drawn[drawn.length - 1];
      clearRecentPool(getDtSkinPoolKey(poolStage));
      const afterWipe = draw(rng);
      expect(afterWipe.id, `Adjacent repeat after pool wipe in ${label}`).not.toBe(lastId);
    };

    assert100NoAdjacent('Stage 2 All (8)', 8, 's2', (rng) => pickDtStage2ReverseSkin({ rng }), 101);
    assert100NoAdjacent('Stage 2 Add (4)', 4, 's2', (rng) => pickDtStage2AddSkin({ rng }), 202);
    assert100NoAdjacent('Stage 2 Sub (4)', 4, 's2', (rng) => pickDtStage2SubSkin({ rng }), 303);
    assert100NoAdjacent('Stage 3 Time (8)', 8, 's3', (rng) => pickDtStage3TimeSkin({ rng }), 404);
    assert100NoAdjacent('Stage 5 Court (4)', 4, 's5', (rng) => pickDtStage5CourtScript({ rng }), 505);
    assert100NoAdjacent(
      'Stage 1 Intro shape-count (3)',
      3,
      's1',
      (rng) => pickDtStage1Intro('dt-s1-shape-count', { rng }),
      606,
    );
    assert100NoAdjacent(
      'Stage 4 Intro dt-s4-01 (2)',
      2,
      's4',
      (rng) => pickDtStage4Intro('dt-s4-01', { rng }),
      707,
    );
  });

  it('keeps Stage 1 16/16 lock, Stage 2 SVG/unit consistency & dt-s2-09..12 protection, Stage 3 arithmetic, Stage 4 derangement, and Stage 5 4-script theater intact across 50 rounds', () => {
    const rng = createSeededRng(202620);
    const seenS1Prompts = new Set<string>();
    const seenS2Prompts = new Set<string>();
    const seenS3Prompts = new Set<string>();
    const seenS4Prompts = new Set<string>();
    const seenS5Prompts = new Set<string>();

    const originalById = new Map(DT_STAGE2_REVERSE_BANK.map((q) => [q.id, q]));

    for (let r = 0; r < 50; r += 1) {
      // Stage 1: 4 candidates with 4 unique (q1, q2) quadrant signatures
      const s1 = generateStage1DetectiveRound(rng);
      for (const q of s1) {
        seenS1Prompts.add(q.promptText);
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(24);
        const sigs = new Set(q.candidates.map((c) => `${c.q1Answer}|${c.q2Answer}`));
        expect(sigs.size).toBe(4);
      }

      // Stage 2: exact arithmetic, synced option unitLabel + SVG tokenKind, dt-s2-09..12 untouched
      const s2 = generateStage2ReverseRound(rng);
      for (const q of s2) {
        seenS2Prompts.add(q.promptText);
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(24);
        const correctOpt = q.options.find((o) => o.isCorrect)!;
        expect(correctOpt.label).toBe(`${q.template.answerValue}${q.template.unitLabel}`);
        for (const opt of q.options) {
          expect(opt.label.endsWith(q.template.unitLabel)).toBe(true);
        }
        if (['dt-s2-09', 'dt-s2-10', 'dt-s2-11', 'dt-s2-12'].includes(q.id)) {
          const orig = originalById.get(q.id)!;
          expect(q.promptText).toBe(orig.promptText);
          expect(q.template.tokenKind).toBe(orig.tokenKind);
          expect(q.template.unitLabel).toBe(orig.unitLabel);
        }
      }

      // Stage 3: exact time shift, 4 distinct team schedules per round, anti-spoiler dt-s3-08
      const s3 = generateStage3TimeRound(rng);
      expect(new Set(s3.map((q) => q.promptText)).size).toBe(4);
      for (const q of s3) {
        seenS3Prompts.add(q.promptText);
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(24);
        const correctOpt = q.options.find((o) => o.isCorrect)!;
        expect(correctOpt.label).toBe(q.template.answerLabel);
        if (q.id === 'dt-s3-08') {
          expect(q.promptText).not.toContain('7點半');
          expect(q.promptText).not.toContain('8點半');
        }
      }

      // Stage 4: strict derangement + soft intros
      const s4 = generateStage4OrderRound(rng);
      for (const q of s4) {
        seenS4Prompts.add(q.promptText);
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(24);
        expect(q.shuffledSteps.map((s) => s.orderIndex)).not.toEqual([0, 1, 2]);
      }

      // Stage 5: 3 distinct crossover scripts per round + matching judge card tags
      const s5 = generateStage5CourtRound(rng);
      expect(new Set(s5.map((q) => q.promptText)).size).toBe(3);
      for (const q of s5) {
        seenS5Prompts.add(q.promptText);
        expect(countChineseChars(q.promptText)).toBeLessThanOrEqual(24);
        const matchedScript = DT_STAGE5_COURT_SCRIPTS.find(
          (sc) => sc.courtPromptText === q.promptText,
        );
        expect(matchedScript).toBeDefined();
        expect(q.cards[0].neutralTag).toBe(matchedScript!.judgeCardTagA);
        expect(q.cards[1].neutralTag).toBe(matchedScript!.judgeCardTagB);
      }
    }

    expect(seenS1Prompts.size).toBe(12);
    expect(seenS2Prompts.size).toBeGreaterThanOrEqual(24);
    expect(seenS3Prompts.size).toBeGreaterThanOrEqual(32);
    expect(seenS4Prompts.size).toBe(12);
    expect(seenS5Prompts.size).toBe(4);
  });

  it('preserves strict 8-key localStorage isolation with ZERO new keys when picking skins and generating all 5 Deep Thinking stages', () => {
    recordStageCleared('math-1a-deep-thinking', 1);
    recordAtlasPuzzleCompleted('math-u6-ten-frame-dino');
    recordFeynmanMissionCompleted('math-u6-add-zero');
    recordMandarinAtlasPuzzleCompleted('mandarin-atlas-lookalikes');
    recordMandarinFeynmanMissionCompleted('mandarin-feynman-he-sound');
    recordMockExamAttempt('math', 8, 90, 'u6');
    saveActiveSemesterId('g1s1');

    const isolatedNonPoolKeys = [
      PROGRESS_STORAGE_KEY,
      VISUAL_ATLAS_STORAGE_KEY,
      FEYNMAN_STORAGE_KEY,
      MANDARIN_VISUAL_ATLAS_STORAGE_KEY,
      MANDARIN_FEYNMAN_STORAGE_KEY,
      MOCK_EXAM_STORAGE_KEY,
      ACTIVE_SEMESTER_STORAGE_KEY,
    ];
    const beforeSnapshots = Object.fromEntries(
      isolatedNonPoolKeys.map((k) => [k, window.localStorage.getItem(k)]),
    );

    const rng = createSeededRng(99920);
    for (let i = 0; i < 4; i += 1) {
      generateStage1DetectiveRound(rng);
      generateStage2ReverseRound(rng);
      generateStage3TimeRound(rng);
      generateStage4OrderRound(rng);
      generateStage5CourtRound(rng);
    }

    const expectedEightKeys = new Set([...isolatedNonPoolKeys, RECENT_POOL_STORAGE_KEY]);
    expect(new Set(Object.keys(window.localStorage))).toEqual(expectedEightKeys);

    for (const key of isolatedNonPoolKeys) {
      expect(window.localStorage.getItem(key)).toBe(beforeSnapshots[key]);
    }

    const parsedPool = JSON.parse(window.localStorage.getItem(RECENT_POOL_STORAGE_KEY)!) as {
      schemaVersion: number;
      pools: Record<string, string[]>;
    };
    expect(parsedPool.schemaVersion).toBe(1);
    for (const stage of ['s1', 's2', 's3', 's4', 's5'] as const) {
      expect(
        parsedPool.pools[getDtSkinPoolKey(stage)]?.length,
        `Expected cooldown history for ${getDtSkinPoolKey(stage)}`,
      ).toBeGreaterThan(0);
    }
  });
});
