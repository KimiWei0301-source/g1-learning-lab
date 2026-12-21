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
import { VISUAL_ATLAS_CATALOG } from '../components/atlas/visualAtlasEngine';
import { FEYNMAN_MISSIONS } from '../components/feynman/feynmanEngine';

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

  it('enforces ZERO upper-grade out-of-scope geometry terms across Unit 7, Visual Atlas & Feynman Lab production files', () => {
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
    const targetFiles = PRODUCTION_FILES.filter(
      (f) =>
        f.includes('math-1a-unit07-shapes') ||
        f.includes(`${path.sep}atlas${path.sep}`) ||
        f.includes(`${path.sep}feynman${path.sep}`),
    );
    expect(targetFiles.length).toBeGreaterThanOrEqual(20);
    for (const file of targetFiles) {
      const code = stripComments(fs.readFileSync(file, 'utf-8'));
      for (const term of forbiddenTerms) {
        expect(code, `Out-of-scope term "${term}" found in ${file}`).not.toContain(term);
      }
      if (file.includes(`${path.sep}atlas${path.sep}`) || file.includes(`${path.sep}feynman${path.sep}`)) {
        expect(code, `Grade-2 clock term "幾時幾分" found in ${file}`).not.toContain('幾時幾分');
      }
    }
  });

  it('keeps all 4 unit engines, visualAtlasEngine, and feynmanEngine 100% pure TypeScript with ZERO React imports', () => {
    const enginePaths = [
      path.join(SRC_ROOT, 'units/math-1a-unit06-addition/engine/additionEngine.ts'),
      path.join(SRC_ROOT, 'units/math-1a-unit07-shapes/engine/shapesEngine.ts'),
      path.join(SRC_ROOT, 'units/math-1a-unit08-subtraction/engine/subtractionEngine.ts'),
      path.join(SRC_ROOT, 'units/math-1a-unit09-clock/engine/clockEngine.ts'),
      path.join(SRC_ROOT, 'components/atlas/visualAtlasEngine.ts'),
      path.join(SRC_ROOT, 'components/feynman/feynmanEngine.ts'),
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

  it('enforces <= 30 Chinese characters on all Unit 6-9 prompts/hints, Visual Atlas mnemonics, and Feynman Lab missions', () => {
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
    for (const atlas of VISUAL_ATLAS_CATALOG) {
      for (const slot of atlas.slots) {
        expect(slot.stickerLabel.length, `Sticker > 7 chars: ${slot.stickerLabel}`).toBeLessThanOrEqual(7);
        expect(slot.mnemonic.length, `Mnemonic > 24 chars: ${slot.mnemonic}`).toBeLessThanOrEqual(24);
        expect(countChineseChars(slot.spatialHint), `Spatial hint > 30 chars: ${slot.spatialHint}`).toBeLessThanOrEqual(30);
      }
    }
    for (const mission of FEYNMAN_MISSIONS) {
      expect(
        countChineseChars(mission.starFoxSillyQuote),
        `Feynman silly quote > 24 Hanzi: ${mission.starFoxSillyQuote}`,
      ).toBeLessThanOrEqual(24);
      expect(
        countChineseChars(mission.step2FoxQuote),
        `Feynman step2 quote > 24 Hanzi: ${mission.step2FoxQuote}`,
      ).toBeLessThanOrEqual(24);
      expect(
        countChineseChars(mission.step3SpeakTask),
        `Feynman step3 speak task > 30 Hanzi: ${mission.step3SpeakTask}`,
      ).toBeLessThanOrEqual(30);
      for (const opt of [...mission.step1Options, ...mission.step2Options]) {
        expect(countChineseChars(opt.label), `Feynman option > 30 Hanzi: ${opt.label}`).toBeLessThanOrEqual(30);
        if (opt.amberHint) {
          expect(countChineseChars(opt.amberHint), `Feynman hint > 30 Hanzi: ${opt.amberHint}`).toBeLessThanOrEqual(30);
        }
      }
    }
  });

  it('covers all 20 high-frequency Grade-1 polyphones plus U6/U7/U8/U9, Visual Atlas, and Feynman Lab phrases without blank U+E01E0', () => {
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

    // Visual Atlas verified IVS checks
    expect(convertToZhuyinIvs('不用從1重數喔！')).toBe(
      `不用從1重${String.fromCodePoint(0xe01e1)}數${String.fromCodePoint(0xe01e1)}喔！`,
    );
    expect(convertToZhuyinIvs('裝得滿滿的')).toBe(`裝得${String.fromCodePoint(0xe01e1)}滿滿的`);
    expect(convertToZhuyinIvs('平平的面蓋印')).toBe('平平的面蓋印');
    expect(convertToZhuyinIvs('正方形轉斜、三角形倒立，名字都一樣！')).toBe(
      '正方形轉斜、三角形倒立，名字都一樣！',
    );
    expect(convertToZhuyinIvs('找找看哪一格的賽車通通留著沒開走！')).toBe(
      '找找看哪一格的賽車通通留著沒開走！',
    );
    expect(convertToZhuyinIvs('短針在3和4中間，剛過3就是3點半！')).toBe(
      '短針在3和4中間，剛過3就是3點半！',
    );

    // StarFox Feynman Lab verified IVS checks (verb 教 = ㄐㄧㄠ U+E01E1, 挑一題 = ㄊㄧㄠ U+E01E1)
    expect(convertToZhuyinIvs('我教會星狐和爸媽了！')).toBe(
      `我教${String.fromCodePoint(0xe01e1)}會星狐和爸媽了！`,
    );
    expect(convertToZhuyinIvs('換下一題教星狐')).toBe(
      `換下一題教${String.fromCodePoint(0xe01e1)}星狐`,
    );
    expect(convertToZhuyinIvs('2 教小撇步')).toBe(
      `2 教${String.fromCodePoint(0xe01e1)}小撇步`,
    );
    expect(convertToZhuyinIvs('挑一題當小老師')).toBe(
      `挑${String.fromCodePoint(0xe01e1)}一題當小老師`,
    );
    expect(convertToZhuyinIvs('★ 已教')).toBe(`★ 已教${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('去教')).toBe(`去教${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('數看看')).toBe(`數${String.fromCodePoint(0xe01e1)}看看`);
    expect(convertToZhuyinIvs('短針靠近哪個數字就唸哪個')).toBe('短針靠近哪個數字就唸哪個');
    expect(convertToZhuyinIvs('正方形轉斜尖尖朝上')).toBe('正方形轉斜尖尖朝上');
    expect(convertToZhuyinIvs('有0的算式答案都是0')).toBe('有0的算式答案都是0');
    expect(convertToZhuyinIvs('為什麼短針在3和4中間是3點半？')).toBe(
      `為${String.fromCodePoint(0xe01e1)}什麼短針在3和4中間是3點半？`,
    );

    // NEVER emit U+E01E0 (which strips Zhuyin blank in BpmfGenSenRounded-M!)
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
      '考前 3 分鐘：圖像記憶圖鑑',
      '星狐小老師：費曼特訓室',
      '挑一題當小老師，幫星狐抓錯！',
      '我教會星狐和爸媽了！',
      '換下一題教星狐',
      '回特訓室大廳',
      '豎耳認真聽講',
      ...VISUAL_ATLAS_CATALOG.flatMap((a) => [
        a.title,
        ...a.slots.flatMap((s) => [s.stickerLabel, s.mnemonic, s.spatialHint]),
      ]),
      ...FEYNMAN_MISSIONS.flatMap((m) => [
        m.cardTitle,
        m.starFoxSillyQuote,
        m.step2FoxQuote,
        m.step3SpeakTask,
        ...m.step1Options.flatMap((o) => [o.label, o.amberHint ?? '']),
        ...m.step2Options.flatMap((o) => [o.label, o.amberHint ?? '']),
      ]),
    ];
    for (const s of sampleAll) {
      expect(convertToZhuyinIvs(s)).not.toContain(String.fromCodePoint(0xe01e0));
    }
  });

  it('enforces ZERO nested <button> across Home 2x2, U6/U7/U8/U9 Lobbies, all 20 Stages, Visual Atlas Hub & 4 Dual-Mode Stages, StarFox Feynman Lab Hub & Step 1-3, and 2x2 Parent Notes DOM', async () => {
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

    // Visit Visual Atlas Hub + all 4 Atlases (Study & Puzzle modes)
    await user.click(screen.getByTestId('enter-visual-atlas-button'));
    assertDomClean('VisualAtlasHub 2x2');
    for (const atlas of VISUAL_ATLAS_CATALOG) {
      await user.click(screen.getByTestId(`atlas-card-${atlas.id}`));
      assertDomClean(`VisualAtlas ${atlas.id} Study`);
      await user.click(screen.getByTestId('atlas-mode-puzzle'));
      assertDomClean(`VisualAtlas ${atlas.id} Puzzle`);
      await user.click(screen.getByTestId('back-button'));
    }
    await user.click(screen.getByTestId('back-button'));

    // Visit StarFox Feynman Lab Hub (all 5 filters) + Step 1 -> Step 2 -> Step 3
    await user.click(screen.getByTestId('enter-feynman-lab-button'));
    assertDomClean('FeynmanHub All 4x2');
    await user.click(screen.getByTestId('feynman-filter-U9'));
    assertDomClean('FeynmanHub Filter U9');
    await user.click(screen.getByTestId('feynman-card-math-u9-half-next-hour'));
    assertDomClean('FeynmanStage Step 1');
    const step1Correct = container.querySelector<HTMLButtonElement>(
      '[data-testid="feynman-options-grid"] button[data-correct="true"]',
    );
    expect(step1Correct).not.toBeNull();
    await user.click(step1Correct!);
    assertDomClean('FeynmanStage Step 2');
    const step2Correct = container.querySelector<HTMLButtonElement>(
      '[data-testid="feynman-options-grid"] button[data-correct="true"]',
    );
    expect(step2Correct).not.toBeNull();
    await user.click(step2Correct!);
    assertDomClean('FeynmanStage Step 3');
    await user.click(screen.getByTestId('feynman-complete-button'));
    assertDomClean('FeynmanStage Step 3 Star Earned');
    await user.click(screen.getByTestId('feynman-back-hub-button'));
    await user.click(screen.getByTestId('back-button'));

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
