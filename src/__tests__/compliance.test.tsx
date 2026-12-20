import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../App';
import {
  convertToZhuyinIvs,
  countChineseChars,
  HIGH_FREQUENCY_POLYPHONES,
  POLYPHONE_READINGS,
} from '../components/zhuyin/polyphoneDict';
import {
  DAILY_ACTIVITY_POOL,
  UNIT09_MISCONCEPTION_GUIDES,
} from '../units/math-1a-unit09-clock/data/clockData';
import { UNIT06_MISCONCEPTION_GUIDES } from '../units/math-1a-unit06-addition/data/additionData';
import { UNIT07_MISCONCEPTION_GUIDES } from '../units/math-1a-unit07-shapes/data/shapesData';
import { UNIT08_MISCONCEPTION_GUIDES } from '../units/math-1a-unit08-subtraction/data/subtractionData';

const SRC_ROOT = path.resolve(__dirname, '..');

function walkSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkSourceFiles(full));
    } else if (/\.(ts|tsx|css)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

const PRODUCTION_FILES = walkSourceFiles(SRC_ROOT).filter(
  (file) => !file.includes('__tests__') && !file.endsWith('.test.ts') && !file.endsWith('.test.tsx'),
);

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

describe('Global Compliance Gate (design_principles.md)', () => {
  it('enforces ZERO speechSynthesis / SpeechSynthesisUtterance across entire codebase', () => {
    for (const file of PRODUCTION_FILES) {
      const content = fs.readFileSync(file, 'utf-8');
      expect(content, `Forbidden speechSynthesis found in ${file}`).not.toMatch(
        /speechSynthesis|SpeechSynthesisUtterance/i,
      );
    }
  });

  it('enforces ZERO HTML <ruby> or <rt> replacement tags across entire codebase', () => {
    for (const file of PRODUCTION_FILES) {
      const code = stripComments(fs.readFileSync(file, 'utf-8'));
      expect(code, `Forbidden <ruby> tag found in ${file}`).not.toMatch(/<\s*ruby\b/i);
      expect(code, `Forbidden <rt> tag found in ${file}`).not.toMatch(/<\s*rt\b/i);
    }
  });

  it('enforces ZERO SVG <title> tooltips across all components', () => {
    for (const file of PRODUCTION_FILES) {
      const code = stripComments(fs.readFileSync(file, 'utf-8'));
      expect(code, `Forbidden <title> tooltip found in ${file}`).not.toMatch(/<\s*title\b/i);
    }
  });

  it('enforces ZERO cold red cross emoji (❌) in child-facing UI or data', () => {
    for (const file of PRODUCTION_FILES) {
      const content = fs.readFileSync(file, 'utf-8');
      expect(content, `Forbidden ❌ found in ${file}`).not.toContain('❌');
    }
  });

  it('enforces ZERO upper-grade out-of-scope geometry terms across Unit 7 production files', () => {
    const forbiddenTerms = [
      '圓柱',
      '角柱',
      '角錐',
      '圓錐',
      '直角',
      '銳角',
      '鈍角',
      '周長',
      '平行',
      '直徑',
      '半徑',
      '圓心',
    ];
    const u7Files = PRODUCTION_FILES.filter((f) => f.includes('math-1a-unit07-shapes'));
    expect(u7Files.length).toBeGreaterThanOrEqual(8);
    for (const file of u7Files) {
      const code = stripComments(fs.readFileSync(file, 'utf-8'));
      for (const term of forbiddenTerms) {
        expect(code, `Out-of-scope term "${term}" found in ${file}`).not.toContain(term);
      }
    }
  });

  it('keeps all 4 unit engines 100% pure TypeScript with ZERO React imports', () => {
    const enginePaths = [
      path.join(SRC_ROOT, 'units/math-1a-unit06-addition/engine/additionEngine.ts'),
      path.join(SRC_ROOT, 'units/math-1a-unit07-shapes/engine/shapesEngine.ts'),
      path.join(SRC_ROOT, 'units/math-1a-unit08-subtraction/engine/subtractionEngine.ts'),
      path.join(SRC_ROOT, 'units/math-1a-unit09-clock/engine/clockEngine.ts'),
    ];
    for (const enginePath of enginePaths) {
      const content = fs.readFileSync(enginePath, 'utf-8');
      expect(content, `React import found in pure engine ${enginePath}`).not.toMatch(
        /from\s+['"]react['"]/,
      );
    }
  });

  it('ensures every SVG component defining <defs> isolates IDs via React useId()', () => {
    for (const file of PRODUCTION_FILES) {
      const content = fs.readFileSync(file, 'utf-8');
      if (content.includes('<defs>')) {
        expect(content, `SVG <defs> without useId() in ${file}`).toContain('useId');
      }
    }
  });

  it('enforces <= 30 Chinese characters on all Unit 6, 7, 8 & 9 prompts and child amber hints', () => {
    for (const guide of [
      ...UNIT06_MISCONCEPTION_GUIDES,
      ...UNIT07_MISCONCEPTION_GUIDES,
      ...UNIT08_MISCONCEPTION_GUIDES,
      ...UNIT09_MISCONCEPTION_GUIDES,
    ]) {
      expect(
        countChineseChars(guide.childHint),
        `Hint too long: ${guide.childHint}`,
      ).toBeLessThanOrEqual(30);
    }
    for (const item of DAILY_ACTIVITY_POOL) {
      expect(
        countChineseChars(item.promptText),
        `Prompt too long: ${item.promptText}`,
      ).toBeLessThanOrEqual(30);
    }
  });

  it('covers all 20 high-frequency Grade-1 polyphones plus U6/U7/U8/U9 phrases without blank U+E01E0', () => {
    for (const ch of HIGH_FREQUENCY_POLYPHONES) {
      expect(POLYPHONE_READINGS[ch], `Missing polyphone ${ch}`).toBeDefined();
      expect(POLYPHONE_READINGS[ch].length).toBeGreaterThanOrEqual(1);
    }

    // Unit 9 verified IVS checks
    expect(convertToZhuyinIvs('小站長')).toBe(`小站長${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('長針')).toBe('長針');
    expect(convertToZhuyinIvs('特級火車調度員')).toBe(
      `特級火車調${String.fromCodePoint(0xe01e1)}度員`,
    );
    expect(convertToZhuyinIvs('數一數')).toBe(
      `數${String.fromCodePoint(0xe01e1)}一數${String.fromCodePoint(0xe01e1)}`,
    );
    expect(convertToZhuyinIvs('睡覺')).toBe(`睡覺${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('重排')).toBe(`重${String.fromCodePoint(0xe01e1)}排`);

    // Unit 8 verified IVS checks
    expect(convertToZhuyinIvs('減一減與加減應用')).toBe(
      `減一減與加減應${String.fromCodePoint(0xe01e1)}用`,
    );
    expect(convertToZhuyinIvs('相差')).toBe(`相${String.fromCodePoint(0xe01e1)}差`);
    expect(convertToZhuyinIvs('數數看')).toBe(
      `數${String.fromCodePoint(0xe01e1)}數${String.fromCodePoint(0xe01e1)}看`,
    );
    expect(convertToZhuyinIvs('再數一次')).toBe(`再數${String.fromCodePoint(0xe01e1)}一次`);
    expect(convertToZhuyinIvs('還剩幾台')).toBe('還剩幾台');
    expect(convertToZhuyinIvs('紅隊多幾分')).toBe('紅隊多幾分');
    expect(convertToZhuyinIvs('少幾顆')).toBe('少幾顆');
    expect(convertToZhuyinIvs('雙冠王')).toBe('雙冠王');

    // Unit 6 verified IVS checks
    expect(convertToZhuyinIvs('空格')).toBe(`空${String.fromCodePoint(0xe01e1)}格`);
    expect(convertToZhuyinIvs('空著的格子')).toBe(`空${String.fromCodePoint(0xe01e1)}著的格子`);
    expect(convertToZhuyinIvs('空巢')).toBe('空巢');
    expect(convertToZhuyinIvs('清空新蛋')).toBe('清空新蛋');
    expect(convertToZhuyinIvs('重放')).toBe(`重${String.fromCodePoint(0xe01e1)}放`);
    expect(convertToZhuyinIvs('重數')).toBe(
      `重${String.fromCodePoint(0xe01e1)}數${String.fromCodePoint(0xe01e1)}`,
    );
    expect(convertToZhuyinIvs('往後數')).toBe(`往後數${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('數完')).toBe(`數${String.fromCodePoint(0xe01e1)}完`);
    expect(convertToZhuyinIvs('數得好準')).toBe(
      `數${String.fromCodePoint(0xe01e1)}得${String.fromCodePoint(0xe01e1)}好準`,
    );
    expect(convertToZhuyinIvs('說得對')).toBe(`說得${String.fromCodePoint(0xe01e1)}對`);
    expect(convertToZhuyinIvs('還差幾顆')).toBe('還差幾顆');
    expect(convertToZhuyinIvs('總數')).toBe('總數');

    // Unit 7 verified IVS checks
    expect(convertToZhuyinIvs('長方形')).toBe('長方形');
    expect(convertToZhuyinIvs('長得一樣')).toBe(
      `長${String.fromCodePoint(0xe01e1)}得${String.fromCodePoint(0xe01e1)}一樣`,
    );
    expect(convertToZhuyinIvs('疊得穩')).toBe(`疊得${String.fromCodePoint(0xe01e1)}穩`);
    expect(convertToZhuyinIvs('旋轉')).toBe('旋轉');
    expect(convertToZhuyinIvs('旋風三角精靈徽章')).toBe(
      `旋${String.fromCodePoint(0xe01e1)}風三角精靈徽章`,
    );
    expect(convertToZhuyinIvs('轉身')).toBe('轉身');
    expect(convertToZhuyinIvs('轉個方向')).toBe('轉個方向');
    expect(convertToZhuyinIvs('倒立')).toBe('倒立');
    expect(convertToZhuyinIvs('騙倒')).toBe(`騙倒${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('重疊')).toBe(`重${String.fromCodePoint(0xe01e1)}疊`);
    expect(convertToZhuyinIvs('重複數')).toBe(
      `重${String.fromCodePoint(0xe01e1)}複數${String.fromCodePoint(0xe01e1)}`,
    );
    expect(convertToZhuyinIvs('慢慢數一次')).toBe(`慢慢數${String.fromCodePoint(0xe01e1)}一次`);
    expect(convertToZhuyinIvs('自己數')).toBe(`自己數${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('挑出')).toBe(`挑${String.fromCodePoint(0xe01e1)}出`);
    expect(convertToZhuyinIvs('挑積木')).toBe(`挑${String.fromCodePoint(0xe01e1)}積木`);
    expect(convertToZhuyinIvs('三角形')).toBe('三角形');

    // NEVER emit U+E01E0 (which strips Zhuyin blank in BpmfIansui!)
    const sampleAll = [
      '能量精靈形狀道館',
      '摸摸看有沒有平平的面喔！平平的面才疊得穩喔。',
      '把頭歪一下看看！形狀轉個方向，名字還是一樣喔。',
      '點一下數過的形狀做記號，再慢慢數一次會更準喔！',
      '比比看同一堆裡面的精靈，大家哪裡長得一樣呢？',
      '旋風三角精靈徽章與印泥方方精靈徽章',
      '恐龍蛋孵化十格陣',
      '準點火車小站長',
      '棒球 × F1 極速對決場',
    ];
    for (const s of sampleAll) {
      expect(convertToZhuyinIvs(s)).not.toContain(String.fromCodePoint(0xe01e0));
    }
  });

  it('enforces ZERO nested <button> across Home 2x2, U6/U7/U8/U9 Lobbies, all 20 Stages, and 2x2 Parent Notes DOM', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    const assertDomClean = (label: string) => {
      expect(container.querySelectorAll('button button').length, `Nested <button> in ${label}`).toBe(
        0,
      );
      expect(container.querySelectorAll('svg title').length, `SVG <title> in ${label}`).toBe(0);
      expect(container.querySelectorAll('ruby, rt').length, `<ruby>/<rt> in ${label}`).toBe(0);
    };

    assertDomClean('HomePage 2x2');

    // Open Parent Notes & switch all 4 unit tabs
    await user.click(screen.getByTestId('open-parent-notes-button'));
    assertDomClean('ParentNotesDrawer U6');
    await user.click(screen.getByTestId('parent-tab-math-1a-unit07-shapes'));
    assertDomClean('ParentNotesDrawer U7');
    await user.click(screen.getByTestId('parent-tab-math-1a-unit08-subtraction'));
    assertDomClean('ParentNotesDrawer U8');
    await user.click(screen.getByTestId('parent-tab-math-1a-unit09-clock'));
    assertDomClean('ParentNotesDrawer U9');
    await user.click(screen.getByTestId('close-parent-notes-button'));

    // Visit all 4 Unit Lobbies + all 20 Stages
    for (const unitBtn of [
      { testId: 'enter-unit06-button', name: 'Unit 6' },
      { testId: 'enter-unit07-button', name: 'Unit 7' },
      { testId: 'enter-unit08-button', name: 'Unit 8' },
      { testId: 'enter-unit09-button', name: 'Unit 9' },
    ]) {
      await user.click(screen.getByTestId(unitBtn.testId));
      assertDomClean(`${unitBtn.name} Lobby`);
      for (let s = 1; s <= 5; s += 1) {
        await user.click(screen.getByTestId(`lobby-stage-${s}`));
        assertDomClean(`${unitBtn.name} Stage ${s}`);
        await user.click(screen.getByTestId('back-button'));
      }
      await user.click(screen.getByTestId('back-button'));
    }
  });
});
