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

  it('keeps clockEngine.ts 100% pure TypeScript with ZERO React imports', () => {
    const enginePath = path.join(SRC_ROOT, 'units/math-1a-unit09-clock/engine/clockEngine.ts');
    const content = fs.readFileSync(enginePath, 'utf-8');
    expect(content).not.toMatch(/from\s+['"]react['"]/);
  });

  it('ensures every SVG component defining <defs> isolates IDs via React useId()', () => {
    for (const file of PRODUCTION_FILES) {
      const content = fs.readFileSync(file, 'utf-8');
      if (content.includes('<defs>')) {
        expect(content, `SVG <defs> without useId() in ${file}`).toContain('useId');
      }
    }
  });

  it('enforces <= 30 Chinese characters on all Unit 9 prompts and child amber hints', () => {
    for (const guide of UNIT09_MISCONCEPTION_GUIDES) {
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

  it('covers all 20 high-frequency Grade-1 polyphones and emits exact BpmfIansui IVS selectors without blank U+E01E0', () => {
    for (const ch of HIGH_FREQUENCY_POLYPHONES) {
      expect(POLYPHONE_READINGS[ch], `Missing polyphone ${ch}`).toBeDefined();
      expect(POLYPHONE_READINGS[ch].length).toBeGreaterThanOrEqual(1);
    }

    // Verify exact IVS conversion matches BpmfIansui cmap format 14:
    // 長 (ㄔㄤˊ = default plain, ㄓㄤˇ = U+E01E1)
    expect(convertToZhuyinIvs('小站長')).toBe(`小站長${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('長針')).toBe('長針');

    // 調 (ㄊㄧㄠˊ = default, ㄉㄧㄠˋ = U+E01E1)
    expect(convertToZhuyinIvs('特級火車調度員')).toBe(
      `特級火車調${String.fromCodePoint(0xe01e1)}度員`,
    );

    // 數 (ㄕㄨˋ = default, ㄕㄨˇ = U+E01E1)
    expect(convertToZhuyinIvs('數一數')).toBe(
      `數${String.fromCodePoint(0xe01e1)}一數${String.fromCodePoint(0xe01e1)}`,
    );
    expect(convertToZhuyinIvs('數字')).toBe('數字');

    // 覺 (ㄐㄩㄝˊ = default, ㄐㄧㄠˋ = U+E01E1)
    expect(convertToZhuyinIvs('睡覺')).toBe(`睡覺${String.fromCodePoint(0xe01e1)}`);

    // 重 (ㄓㄨㄥˋ = default, ㄔㄨㄥˊ = U+E01E1)
    expect(convertToZhuyinIvs('重排')).toBe(`重${String.fromCodePoint(0xe01e1)}排`);

    // Explicit override with both trailing and leading neutral dot
    expect(convertToZhuyinIvs('指著[ㄓㄜ˙]')).toBe('指著');
    expect(convertToZhuyinIvs('音[ㄧㄣ]樂[ㄩㄝˋ]')).toBe(
      `音樂${String.fromCodePoint(0xe01e1)}`,
    );

    // NEVER emit U+E01E0 (which strips Zhuyin blank in BpmfIansui!)
    const sampleAll = [
      '準點火車小站長',
      '長針指著 6 代表半點喔',
      '特級火車調度員徽章',
      '點已放的車廂可以退回重排',
      '睡前看繪本準備睡覺',
      '數一數有幾個數字',
    ];
    for (const s of sampleAll) {
      expect(convertToZhuyinIvs(s)).not.toContain(String.fromCodePoint(0xe01e0));
    }
  });

  it('enforces ZERO nested <button> across Home, Lobby, all 5 Stages, and Parent Notes DOM', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    const assertNoNestedButtons = (label: string) => {
      expect(container.querySelectorAll('button button').length, `Nested <button> in ${label}`).toBe(
        0,
      );
      expect(container.querySelectorAll('svg title').length, `SVG <title> in ${label}`).toBe(0);
      expect(container.querySelectorAll('ruby, rt').length, `<ruby>/<rt> in ${label}`).toBe(0);
    };

    assertNoNestedButtons('HomePage');

    // Open Parent Notes
    await user.click(screen.getByTestId('open-parent-notes-button'));
    assertNoNestedButtons('ParentNotesDrawer');
    await user.click(screen.getByTestId('close-parent-notes-button'));

    // Enter Lobby
    await user.click(screen.getByTestId('enter-unit09-button'));
    assertNoNestedButtons('UnitLobbyPage');

    // Visit every stage 1..5
    for (let s = 1; s <= 5; s += 1) {
      await user.click(screen.getByTestId(`lobby-stage-${s}`));
      assertNoNestedButtons(`Stage ${s}`);
      await user.click(screen.getByTestId('back-button'));
    }
  });
});
