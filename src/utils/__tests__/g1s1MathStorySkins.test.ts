import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  G1S1_MATH_STORY_SKINS,
  getG1MathStorySkinPoolKey,
  getG1MathStorySkinsByUnit,
  pickG1MathStorySkin,
  resetG1MathStorySkinGuard,
  U6_MATH_STORY_SKINS,
  U7_MATH_STORY_SKINS,
  U8_MATH_STORY_SKINS,
  U9_MATH_STORY_SKINS,
  type G1MathUnitId,
} from '../g1s1MathStorySkins';
import { clearRecentPool, RECENT_POOL_STORAGE_KEY } from '../recentQuestionPool';
import { convertToZhuyinIvs, countChineseChars } from '../../components/zhuyin/polyphoneDict';
import { PROGRESS_STORAGE_KEY, recordStageCleared } from '../../storage/progressStorage';
import { VISUAL_ATLAS_STORAGE_KEY, recordAtlasPuzzleCompleted } from '../../storage/visualAtlasStorage';
import { FEYNMAN_STORAGE_KEY, recordFeynmanMissionCompleted } from '../../storage/feynmanStorage';
import {
  MANDARIN_VISUAL_ATLAS_STORAGE_KEY,
  recordMandarinAtlasPuzzleCompleted,
} from '../../components/mandarinAtlas/mandarinVisualAtlasStorage';
import {
  MANDARIN_FEYNMAN_STORAGE_KEY,
  recordMandarinFeynmanMissionCompleted,
} from '../../components/mandarinFeynman/mandarinFeynmanStorage';
import { MOCK_EXAM_STORAGE_KEY, recordMockExamAttempt } from '../../components/mockExam/mockExamStorage';
import {
  ACTIVE_SEMESTER_STORAGE_KEY,
  clearActiveSemesterPreference,
  saveActiveSemesterId,
} from '../../semesters/semesterStorage';
import {
  generateStage1Round as generateU6Stage1,
  generateStage2Round as generateU6Stage2,
  generateStage3Round as generateU6Stage3,
  generateStage4Round as generateU6Stage4,
} from '../../units/math-1a-unit06-addition/engine/additionEngine';
import {
  generateStage1Round as generateU7Stage1,
  generateStage2Round as generateU7Stage2,
  generateStage3Round as generateU7Stage3,
  generateStage4Round as generateU7Stage4,
  SOLID_LABELS,
} from '../../units/math-1a-unit07-shapes/engine/shapesEngine';
import {
  generateStage1Round as generateU8Stage1,
  generateStage3Round as generateU8Stage3,
  generateStage4Round as generateU8Stage4,
} from '../../units/math-1a-unit08-subtraction/engine/subtractionEngine';
import {
  generateStage1Round as generateU9Stage1,
  generateStage2Round as generateU9Stage2,
  generateStage3Round as generateU9Stage3,
  generateStage4Round as generateU9Stage4,
} from '../../units/math-1a-unit09-clock/engine/clockEngine';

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
] as const;

function collectAllRenderedSkinStrings(): string[] {
  const texts: string[] = [];

  for (const skin of G1S1_MATH_STORY_SKINS) {
    texts.push(skin.themeName, skin.shortPlace, skin.samplePrompt, skin.maxPromptPreview);
  }

  for (const skin of U6_MATH_STORY_SKINS) {
    texts.push(
      skin.formatWordProblem(10, 10),
      skin.formatCombine(10, 10),
      skin.formatAddTo(10, 10),
      skin.formatPlusZero(10),
      skin.formatZeroPlus(10),
      skin.formatEquationCombine(10, 10),
      skin.formatEquationAddTo(10, 10),
      skin.formatEquationPlusZero(10),
      skin.formatEquationZeroPlus(10),
      skin.formatCommutative(10, 10),
      skin.formatMakeTen(9),
    );
  }

  for (const skin of U7_MATH_STORY_SKINS) {
    for (const solid of ['ball', 'cube', 'can', 'box'] as const) {
      texts.push(skin.formatStage1RollStack(solid));
    }
    for (const solid of ['cube', 'box', 'can', 'roof'] as const) {
      texts.push(skin.formatStage2Stamp(solid, SOLID_LABELS[solid]));
    }
    for (const shape of ['square', 'rectangle', 'triangle', 'circle'] as const) {
      texts.push(skin.formatStage3Rotated(shape, shape === 'circle' ? 0 : 45));
    }
    texts.push(skin.formatStage4Classify());
  }

  for (const skin of U8_MATH_STORY_SKINS) {
    texts.push(
      skin.formatWordProblem(10, 10),
      skin.formatStage3MinusSelf(10),
      skin.formatStage3TakeAway(10, 9),
      skin.formatStage3Compare(10, 9),
      skin.formatStage4AddTo(5, 5),
      skin.formatStage4TakeAway(10, 9),
      skin.formatStage4CompareMore(10, 9),
    );
    if (skin.formatStage1Car) {
      texts.push(
        skin.formatStage1Car(10, 9, 'general'),
        skin.formatStage1Car(10, 0, 'minus-zero'),
        skin.formatStage1Car(10, 10, 'minus-self'),
      );
    }
    if (skin.formatStage3MinusZero) {
      texts.push(skin.formatStage3MinusZero(10));
    }
  }

  for (const skin of U9_MATH_STORY_SKINS) {
    texts.push(
      skin.formatSamplePrompt('12 點半'),
      skin.stage1Prompt,
      skin.formatStage2('恐龍號', '12 點半'),
      skin.stage3Prompt,
      skin.stage4Activity.activityName,
      skin.stage4Activity.promptText,
      skin.stage4Activity.shortOrderLabel,
    );
  }

  return texts;
}

describe('g1s1MathStorySkins — 16-Theme Soft Story Skin Pool (Math U6–U9)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearRecentPool();
    clearActiveSemesterPreference();
    resetG1MathStorySkinGuard();
  });

  it('covers all 16 unique zero-trademark skins evenly across U6–U9 (4 per unit) with pure TypeScript (0 React imports)', () => {
    const srcPath = path.resolve(__dirname, '../g1s1MathStorySkins.ts');
    const source = fs.readFileSync(srcPath, 'utf-8');
    expect(source).not.toMatch(/from\s+['"]react['"]/);

    expect(G1S1_MATH_STORY_SKINS).toHaveLength(16);
    expect(new Set(G1S1_MATH_STORY_SKINS.map((s) => s.id)).size).toBe(16);
    expect(U6_MATH_STORY_SKINS).toHaveLength(4);
    expect(U7_MATH_STORY_SKINS).toHaveLength(4);
    expect(U8_MATH_STORY_SKINS).toHaveLength(4);
    expect(U9_MATH_STORY_SKINS).toHaveLength(4);

    for (const unit of ['u6', 'u7', 'u8', 'u9'] as const) {
      const unitSkins = getG1MathStorySkinsByUnit(unit);
      expect(unitSkins).toHaveLength(4);
      expect(unitSkins.every((s) => s.unit === unit)).toBe(true);
    }

    // Verify U9 Stage 4 soft activities cover all 4 distinct day periods
    const u9Periods = U9_MATH_STORY_SKINS.map((s) => s.stage4Activity.period);
    expect(new Set(u9Periods)).toEqual(new Set(['morning', 'noon', 'afternoon', 'evening']));

    // Verify U8 Stage 1 / Stage 3 minus-zero visual guards (ONLY car city supports car-specific slots)
    expect(U8_MATH_STORY_SKINS.filter((s) => s.supportsStage1Car).map((s) => s.id)).toEqual([
      'u8-mini-car-city',
    ]);
    expect(U8_MATH_STORY_SKINS.filter((s) => s.supportsStage3MinusZero).map((s) => s.id)).toEqual([
      'u8-mini-car-city',
    ]);
  });

  it('enforces <= 30 Chinese chars, ZERO commercial trademarks, ZERO out-of-scope terms, anti-spoiler rules, and ZERO U+E01E0 across all 16 skins', () => {
    const allTexts = collectAllRenderedSkinStrings();
    expect(allTexts.length).toBeGreaterThanOrEqual(140);

    for (const text of allTexts) {
      expect(
        countChineseChars(text),
        `Skin text exceeded 30 Chinese chars: "${text}"`,
      ).toBeLessThanOrEqual(30);

      const lower = text.toLowerCase();
      for (const trademark of COMMERCIAL_TRADEMARK_BLACKLIST) {
        expect(
          lower,
          `Forbidden trademark "${trademark}" leaked into "${text}"`,
        ).not.toContain(trademark.toLowerCase());
      }

      for (const forbiddenTerm of UPPER_GRADE_FORBIDDEN_TERMS) {
        expect(
          text,
          `Out-of-scope upper-grade term "${forbiddenTerm}" found in "${text}"`,
        ).not.toContain(forbiddenTerm);
      }

      const ivs = convertToZhuyinIvs(text);
      expect(ivs, `Blank U+E01E0 emitted for "${text}"`).not.toContain(
        String.fromCodePoint(0xe01e0),
      );
    }

    // Anti-spoiler checks: U7 Stage 3 circle prompts must never leak "圓"
    for (const skin of U7_MATH_STORY_SKINS) {
      const circlePrompt = skin.formatStage3Rotated('circle', 0);
      expect(circlePrompt, `Circle prompt leaked "圓": ${circlePrompt}`).not.toContain('圓');
    }

    // Anti-spoiler checks: U9 Stage 1 & Stage 3 clock-reading prompts must never reveal target hour digits
    for (const skin of U9_MATH_STORY_SKINS) {
      expect(skin.stage1Prompt).not.toMatch(/\d+\s*點/);
      expect(skin.stage3Prompt).not.toMatch(/\d+\s*點/);
    }
  });

  it('guarantees 0 adjacent repeats across 100 consecutive draws per unit, full 4/4 coverage, and resilience after pool reset', () => {
    const units: readonly G1MathUnitId[] = ['u6', 'u7', 'u8', 'u9'];

    for (let uIdx = 0; uIdx < units.length; uIdx += 1) {
      const unit = units[uIdx];
      const rng = createSeededRng(202616 + uIdx * 97);
      const drawn: string[] = [];

      for (let step = 0; step < 100; step += 1) {
        const skin = pickG1MathStorySkin(unit, { rng });
        expect(skin.unit).toBe(unit);
        if (drawn.length > 0) {
          expect(
            skin.id,
            `Adjacent duplicate skin "${skin.id}" for ${unit} at draw #${step}`,
          ).not.toBe(drawn[drawn.length - 1]);
        }
        drawn.push(skin.id);
      }

      // Every unit must cover all 4 distinct skins within the first 4 draws and across 100 draws
      expect(new Set(drawn.slice(0, 4)).size).toBe(4);
      expect(new Set(drawn).size).toBe(4);

      // Even if recent pool storage is wiped mid-session, in-memory guard still blocks adjacent repeat
      const lastId = drawn[drawn.length - 1];
      clearRecentPool(getG1MathStorySkinPoolKey(unit));
      const afterWipe = pickG1MathStorySkin(unit, { rng });
      expect(afterWipe.id).not.toBe(lastId);

      // Explicit excludeId is always honored
      const afterExclude = pickG1MathStorySkin(unit, { rng, excludeId: afterWipe.id });
      expect(afterExclude.id).not.toBe(afterWipe.id);
    }
  });

  it('preserves strict 8-key localStorage isolation with ZERO new keys when picking skins and generating U6–U9 rounds', () => {
    // Seed all 8 existing g1s1 localStorage keys
    recordStageCleared('math-1a-unit06-addition', 1);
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

    const rng = createSeededRng(88816);
    for (const unit of ['u6', 'u7', 'u8', 'u9'] as const) {
      for (let i = 0; i < 6; i += 1) {
        pickG1MathStorySkin(unit, { rng });
      }
    }

    // Exercise all skin-integrated U6–U9 stage generators
    generateU6Stage1(rng);
    generateU6Stage2(rng);
    generateU6Stage3(rng);
    generateU6Stage4(rng);
    generateU7Stage1(rng);
    generateU7Stage2(rng);
    generateU7Stage3(rng);
    generateU7Stage4(rng);
    generateU8Stage1(rng);
    generateU8Stage3(rng);
    generateU8Stage4(rng);
    generateU9Stage1(rng);
    generateU9Stage2(rng);
    generateU9Stage3(rng);
    generateU9Stage4(rng);

    const expectedEightKeys = new Set([
      ...isolatedNonPoolKeys,
      RECENT_POOL_STORAGE_KEY,
    ]);
    const actualKeys = new Set(Object.keys(window.localStorage));
    expect(actualKeys).toEqual(expectedEightKeys);

    // Every non-pool key must remain 100% byte-for-byte untouched
    for (const key of isolatedNonPoolKeys) {
      expect(window.localStorage.getItem(key)).toBe(beforeSnapshots[key]);
    }

    // Cooldown namespaces skin:g1s1:math:u6..u9 are stored inside RECENT_POOL_STORAGE_KEY
    const rawPool = window.localStorage.getItem(RECENT_POOL_STORAGE_KEY);
    expect(rawPool).not.toBeNull();
    const parsedPool = JSON.parse(rawPool!) as { schemaVersion: number; pools: Record<string, string[]> };
    expect(parsedPool.schemaVersion).toBe(1);
    for (const unit of ['u6', 'u7', 'u8', 'u9'] as const) {
      expect(parsedPool.pools[getG1MathStorySkinPoolKey(unit)]?.length).toBeGreaterThan(0);
    }
  });
});
