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

  it('keeps both clockEngine.ts and subtractionEngine.ts 100% pure TypeScript with ZERO React imports', () => {
    const enginePaths = [
      path.join(SRC_ROOT, 'units/math-1a-unit09-clock/engine/clockEngine.ts'),
      path.join(SRC_ROOT, 'units/math-1a-unit08-subtraction/engine/subtractionEngine.ts'),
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

  it('enforces <= 30 Chinese characters on all Unit 8 & Unit 9 prompts and child amber hints', () => {
    for (const guide of [...UNIT08_MISCONCEPTION_GUIDES, ...UNIT09_MISCONCEPTION_GUIDES]) {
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

  it('covers all 20 high-frequency Grade-1 polyphones plus Unit 8 phrases without blank U+E01E0', () => {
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

    // NEVER emit U+E01E0 (which strips Zhuyin blank in BpmfIansui!)
    const sampleAll = [
      '準點火車小站長',
      '棒球 × F1 極速對決場',
      '比一比不是合起來喔！把兩排對齊，數數看多出來幾顆。',
      '慢慢指著圖再數一次喔！數過的要記好才不會漏掉。',
      '兩隊相差幾顆，計分板少幾分？還剩幾台賽車？',
      '特級火車調度員徽章與雙冠王金盃徽章',
    ];
    for (const s of sampleAll) {
      expect(convertToZhuyinIvs(s)).not.toContain(String.fromCodePoint(0xe01e0));
    }
  });

  it('enforces ZERO nested <button> across Home, U8 & U9 Lobbies, all 10 Stages, and Parent Notes DOM', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    const assertDomClean = (label: string) => {
      expect(container.querySelectorAll('button button').length, `Nested <button> in ${label}`).toBe(
        0,
      );
      expect(container.querySelectorAll('svg title').length, `SVG <title> in ${label}`).toBe(0);
      expect(container.querySelectorAll('ruby, rt').length, `<ruby>/<rt> in ${label}`).toBe(0);
    };

    assertDomClean('HomePage');

    // Open Parent Notes & switch both unit tabs
    await user.click(screen.getByTestId('open-parent-notes-button'));
    assertDomClean('ParentNotesDrawer U8');
    await user.click(screen.getByTestId('parent-tab-math-1a-unit09-clock'));
    assertDomClean('ParentNotesDrawer U9');
    await user.click(screen.getByTestId('close-parent-notes-button'));

    // Visit Unit 8 Lobby + Stages 1..5
    await user.click(screen.getByTestId('enter-unit08-button'));
    assertDomClean('Unit 8 Lobby');
    for (let s = 1; s <= 5; s += 1) {
      await user.click(screen.getByTestId(`lobby-stage-${s}`));
      assertDomClean(`Unit 8 Stage ${s}`);
      await user.click(screen.getByTestId('back-button'));
    }
    await user.click(screen.getByTestId('back-button'));

    // Visit Unit 9 Lobby + Stages 1..5
    await user.click(screen.getByTestId('enter-unit09-button'));
    assertDomClean('Unit 9 Lobby');
    for (let s = 1; s <= 5; s += 1) {
      await user.click(screen.getByTestId(`lobby-stage-${s}`));
      assertDomClean(`Unit 9 Stage ${s}`);
      await user.click(screen.getByTestId('back-button'));
    }
  });
});
